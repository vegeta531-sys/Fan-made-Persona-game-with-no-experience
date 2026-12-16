"""Extract the facial geometry from the supplied binary FBX into the game rig."""
from collections import defaultdict
from pathlib import Path
import shutil
import struct
import zlib
import math

ROOT = Path(__file__).resolve().parent.parent
REFERENCES = ROOT.parent / 'Model-References'


class Node:
    def __init__(self, key, values, children):
        self.key = key
        self.values = values
        self.children = children

    def items(self, key):
        return [c for c in self.children if c.key == key]

    def get(self, key, fallback=None):
        return next((c for c in self.children if c.key == key), fallback)

    def value(self, key, fallback=None):
        child = self.get(key)
        return child.values[0] if child and child.values else fallback


def load_fbx(path):
    data = path.read_bytes()
    if data[:23] != b'Kaydara FBX Binary  \0\x1a\0':
        raise ValueError('Expected binary FBX.')
    pos = 23

    def read(fmt):
        nonlocal pos
        value = struct.unpack_from('<'+fmt, data, pos)
        pos += struct.calcsize('<'+fmt)
        return value

    def take(count):
        nonlocal pos
        value = data[pos:pos+count]
        pos += count
        return value

    version, = read('I')
    header = 'QQQB' if version >= 7500 else 'IIIB'

    def prop():
        code = take(1).decode('ascii')
        if code in 'RS':
            raw = take(read('I')[0])
            return raw.split(b'\0')[0].decode('utf8', 'replace') if code == 'S' else raw
        if code in 'fdilbc':
            n, compressed, size = read('III')
            raw = take(size)
            return struct.unpack('<'+str(n)+dict(f='f',d='d',i='i',l='q',b='?',c='B')[code], zlib.decompress(raw) if compressed else raw)
        return read(dict(Y='h',C='?',I='i',F='f',D='d',L='q')[code])[0]

    def nodes(end):
        children = []
        while pos < end:
            offset, count, size, n = read(header)
            if not offset:
                break
            key = take(n).decode()
            target = pos + size
            values = tuple(prop() for _ in range(count))
            if pos != target or offset > len(data):
                raise ValueError('Invalid FBX table at '+key)
            children.append(Node(key, values, nodes(offset)))
        return children

    return Node('root', (), nodes(len(data)))


def fitted(p, normal):
    # Source is Z-up facing -Y. Align the inner eye corners, chin, earrings
    # and nasal bridge to Rose's head joint. Preserve the original lid curvature.
    x, depth, height = p
    ax, ay, az = 1.043, 1.069, 1.015
    y = 1.575 + (height - 1.409) * ay
    z = .01995 - depth * az
    # Subtle chin/forehead shifts disappear before reaching the lashes.
    z += .007 * max(0., 1. - (y - 1.575) / .048) ** 2
    z += .0017 * max(0., min(1., (y - 1.69) / .028))
    # Bring the lobes to the gold stud. Hair is parted above the right ear.
    ear = max(0., min(1., (abs(x) - .058) / .011)) * max(0., min(1., (depth + .012) / .013))
    z += .005 * ear
    y += .005 * ear
    x = x * (ax + .033 * ear)
    nx, nd, nh = normal
    nx, ny, nz = nx / ax, nh / ay, -nd / az
    length = math.hypot(nx, ny, nz) or 1.
    return (x, y, z, nx / length, ny / length, nz / length)


def rose_mesh(fbx):
    objects = fbx.get('Objects')
    attached = defaultdict(list)
    for link in fbx.get('Connections').items('C'):
        if link.values[0] == 'OO':
            attached[link.values[2]].append(link.values[1])
    meshes = {a.values[0]: a for a in objects.items('Geometry') if a.values[-1] == 'Mesh'}
    parts = {model.values[1]: meshes[child] for model in objects.items('Model')
             for child in attached[model.values[0]] if child in meshes}
    vertices, indices, shared = [], [], {}
    for name in ('face', 'mouth', 'pupil'):
        geom = parts[name]
        normals = geom.get('LayerElementNormal')
        texture = geom.get('LayerElementUV')
        for layer in (normals, texture):
            if layer.value('MappingInformationType') != 'ByPolygonVertex' or layer.value('ReferenceInformationType') != 'IndexToDirect':
                raise ValueError('Unsupported layer on '+name)
        xyz = geom.value('Vertices')
        nrm = normals.value('Normals')
        n_idx = normals.value('NormalsIndex')
        uv = texture.value('UV')
        t_idx = texture.value('UVIndex')
        poly = []
        for corner, idx in enumerate(geom.value('PolygonVertexIndex')):
            i = idx if idx >= 0 else ~idx
            pt = xyz[3*i:3*i+3]
            n = 3 * n_idx[corner]
            u, v = uv[2*t_idx[corner]:2*t_idx[corner]+2]
            poly.append((pt, nrm[n:n+3], u, 1 - v))
            if idx >= 0:
                continue
            corners, poly = poly, []
            # The supplied 'mouth' node combines the sclera with hidden teeth.
            # Retain only the eyeballs. Use the white catchlight texel from the
            # iris atlas so the renderer needs no third material for this layer.
            if name == 'mouth' and min(p[2] for p, *_ in corners) < 1.47:
                continue
            if name == 'pupil' and max(p[1] for p, *_ in corners) > -.046:
                continue  # Hidden triangles that close the back of each pupil
            material = -4 if name == 'face' else -7
            face = []
            for p, normal, u, v in corners:
                if name == 'mouth':
                    u, v = .06, .945
                data = (*fitted(p, normal), material, u, v, 2)
                if data not in shared:
                    shared[data] = len(vertices)
                    vertices.append(data)
                face.append(shared[data])
            for j in range(2, len(face)):
                indices.extend([face[0], face[j-1], face[j]])
    if len(vertices) > 65535 or not indices or not all(math.isfinite(f) for v in vertices for f in v):
        raise ValueError('Invalid face geometry')
    if not all(1.573 < y < 1.76 and abs(x) < .087 and -.055 < z < .11 for x,y,z,*_ in vertices):
        raise ValueError('Head joint fitted outside valid bounds')
    return vertices, indices


def export():
    verts, tris = rose_mesh(load_fbx(REFERENCES / 'makoto_strikers.fbx'))
    out = ROOT / 'models' / 'rose.mesh'
    for source, dest in [('13.webp','roseFace.webp'), ('8.webp','roseEye.webp')]:
        shutil.copyfile(REFERENCES / source, ROOT / 'art' / dest)
    with out.open('wb') as stream:
        stream.write(struct.pack('<II',len(verts),len(tris)))
        for row in verts:
            stream.write(struct.pack('<10f',*row))
        stream.write(struct.pack('<%dH' % len(tris), *tris))
    print(out.name, len(verts),'vertices',len(tris)//3,'triangles')


if __name__ == '__main__':
    export()
