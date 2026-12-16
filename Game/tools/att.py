"""Fit the supplied Stelle facial surfaces and gold eye atlas to the Attendant."""
import math
import shutil
import struct
from rose import ROOT, REFERENCES, load_fbx


def fitted(p, normal):
    x, d, h = p
    sx, sy, sz = .959, 1.09 if h < 1.575 else 1.017, .916
    nx, nd, nh = normal
    nx, ny, nz = nx / sx, nh / sy, -nd / sz
    length = math.hypot(nx, ny, nz) or 1.
    return (x*sx, 1.667 + (h-1.575)*sy, .0465 - d*sz, nx / length, ny / length, nz / length)


def extract(tree, names, adjust=fitted):
    """Preserve the supplied normals and UV seams of selected FBX materials."""
    o = tree.get('Objects')
    models = {x.values[0]: x for x in o.items('Model') if x.values[-1] == 'Mesh'}
    geom = next(m for m in o.items('Geometry') if m.values[-1] == 'Mesh')
    conns = [n.values for n in tree.get('Connections').items('C') if n.values[0] == 'OO']
    parent = next(c[2] for c in conns if c[1] == geom.values[0] and c[2] in models)
    materials = {m.values[0]: m.values[1] for m in o.items('Material')}
    order = [materials[c[1]] for c in conns if c[2] == parent and c[1] in materials]
    if set(names) - set(order):
        raise ValueError('Missing facial material in '+repr(order))
    normals = geom.get('LayerElementNormal')
    texture = geom.get('LayerElementUV')
    for layer in (normals, texture):
        if layer.value('MappingInformationType') != 'ByPolygonVertex' or layer.value('ReferenceInformationType') != 'IndexToDirect':
            raise ValueError('Unsupported layer type: '+layer.key)
    xyz = geom.value('Vertices')
    nrm = normals.value('Normals')
    n_idx = normals.value('NormalsIndex')
    uv = texture.value('UV')
    t_idx = texture.value('UVIndex')
    ids = geom.get('LayerElementMaterial').value('Materials')
    vertices, indices, unique = [], [], {}
    face, poly = [], 0
    for k, idx in enumerate(geom.value('PolygonVertexIndex')):
        name = order[ids[poly]]
        if name in names:
            start = (idx if idx >= 0 else ~idx) * 3
            n, t = 3*n_idx[k], 2*t_idx[k]
            fitted_vertex = adjust(xyz[start:start+3], nrm[n:n+3])
            data = (*fitted_vertex, names[name], uv[t], 1.-uv[t+1], 2)
            if data not in unique:
                unique[data] = len(vertices)
                vertices.append(data)
            face.append(unique[data])
        if idx < 0:
            for j in range(2,len(face)):
                indices.extend([face[0], face[j-1], face[j]])
            face.clear()
            poly += 1
    if not indices or len(vertices) > 65535 or not all(math.isfinite(x) for row in vertices for x in row):
        raise ValueError('Invalid facial mesh')
    return vertices, indices


def export():
    # Eye whites and iris highlights occupy separate islands of the same atlas.
    names = {'脸':-4, '眉毛':-4, '口腔':-4, '眼睛':-7, '眼白':-7, '眼睛1':-7}
    verts, ix = extract(load_fbx(REFERENCES / 'Stelle.fbx'), names)
    if not all(abs(x)<.083 and 1.573 < y < 1.76 and -.01 < z < .11 for x,y,z,*_ in verts):
        raise ValueError('Head joint fitted outside valid bounds')
    for dest in ('attFace.webp','attEye.webp'):
        shutil.copyfile(REFERENCES / '脸.webp', ROOT / 'art' / dest)
    out = ROOT / 'models' / 'att.mesh'
    with out.open('wb') as stream:
        stream.write(struct.pack('<II',len(verts),len(ix)))
        for row in verts:
            stream.write(struct.pack('<10f',*row))
        stream.write(struct.pack('<%dH' % len(ix), *ix))
    print(out.name, len(verts), 'vertices', len(ix)//3, 'triangles')


if __name__ == '__main__':
    export()
