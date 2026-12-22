"""Prepare the three supplied A-pose GLBs for the London cast.

Optional, for re-import only. The game uses the resulting models and textures.
blender -b --factory-startup --python-exit-code 1 --python Game/tools/fit_cast.py -- doctor.glb ivory.glb rose.glb
"""
from pathlib import Path
import json
import struct
import sys

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
IDS = ('johnny', 'ivory', 'roseBell')


def load_glb(path, mime='image/jpeg', maps=None, *, with_normals=False):
    data = path.read_bytes()
    magic, version, total, n, kind = struct.unpack_from('<4sIII4s', data)
    assert (magic, version, total, kind) == (b'glTF', 2, len(data), b'JSON')
    doc = json.loads(data[20:20+n])
    assert len(doc['meshes']) == 1 and 'skins' not in doc
    mesh, = doc['meshes'][0]['primitives']

    def view(i):
        v = doc['bufferViews'][i]
        assert v['buffer'] == 0 and 'byteStride' not in v
        start = 28 + n + v.get('byteOffset', 0)
        return data[start:start + v['byteLength']]

    def values(i, width):
        a = doc['accessors'][i]
        dtype = {5125: '<u4', 5126: '<f4'}[a['componentType']]
        return np.frombuffer(view(a['bufferView']), dtype, a['count']*width,
                             a.get('byteOffset', 0)).reshape((-1, width))

    p = values(mesh['attributes']['POSITION'], 3)
    uv = values(mesh['attributes']['TEXCOORD_0'], 2)
    tri = values(mesh['indices'], 1).ravel().astype('i')
    material = doc['materials'][mesh['material']]
    mat = material['pbrMetallicRoughness']
    if maps is not None:
        for key, channel in [('Normal', material['normalTexture']), ('Roughness', mat['metallicRoughnessTexture'])]:
            image = doc['images'][doc['textures'][channel['index']]['source']]
            assert image['mimeType'] == 'image/png'
            maps[key] = view(image['bufferView'])
    img = doc['images'][doc['textures'][mat['baseColorTexture']['index']]['source']]
    assert img['mimeType'] == mime and len(p) == len(uv)
    result = p, uv, tri, view(img['bufferView'])
    if with_normals:
        return (*result, values(mesh['attributes']['NORMAL'], 3))
    return result


def simplify(p, uv, tri, name, budget=67000):
    import bpy
    # One welded surface for decimation and rigging. Blender stores the UV per corner.
    p, ix, cnt = np.unique(p, axis=0, return_inverse=True, return_counts=True)
    m = bpy.data.meshes.new(name)
    m.vertices.add(len(p))
    m.vertices.foreach_set('co', p.ravel())
    m.loops.add(len(tri))
    m.loops.foreach_set('vertex_index', ix.ravel()[tri].astype('i'))
    m.polygons.add(len(tri)//3)
    m.polygons.foreach_set('loop_start', np.arange(0, len(tri), 3, dtype='i'))
    m.update(calc_edges=True)
    layer = m.uv_layers.new(name='tex')
    layer.uv.foreach_set('vector', uv[tri].ravel())
    ob = bpy.data.objects.new(name, m)
    bpy.context.collection.objects.link(ob)
    wt = ob.vertex_groups.new(name='focus')
    x, y, z = p.T
    wt.add(np.where(cnt > 1)[0].tolist(), .24, 'REPLACE')
    wt.add(np.where((y > .625) & (z > -.025))[0].tolist(), .54, 'REPLACE')
    wt.add(np.where((y > .647) & (y < .838) & (z > .035) & (abs(x) < .097))[0].tolist(), .73, 'REPLACE')
    wt.add(np.where((abs(x) > .410) & (y < .18))[0].tolist(), .36, 'REPLACE')
    if budget > 67000:
        wt.add(np.where((y > .54) & (abs(x) < .195))[0].tolist(), .68, 'REPLACE')
        wt.add(np.where((y > .66) & (y < .842) & (z > .024) & (abs(x) < .106))[0].tolist(), .91, 'REPLACE')
        wt.add(np.where((abs(x) > .393) & (y < .206))[0].tolist(), .62, 'REPLACE')
    md = ob.modifiers.new('Simplify', 'DECIMATE')
    md.decimate_type = 'COLLAPSE'
    md.use_collapse_triangulate = True
    md.ratio = budget/(len(tri)//3)
    md.vertex_group = 'focus'
    md.invert_vertex_group = True
    md.vertex_group_factor = 3
    dep = bpy.context.evaluated_depsgraph_get()
    low = ob.evaluated_get(dep).data

    def array(n, dtype, collection, key):
        a = np.empty(n, dtype)
        collection.foreach_get(key, a.ravel())
        return a

    pos = array((len(low.vertices), 3), 'f', low.vertices, 'co')
    loops = array(len(low.loops), 'i', low.loops, 'vertex_index')
    uv = array((len(loops), 2), 'f', low.uv_layers[0].uv, 'vector')
    _, first, idx = np.unique(np.column_stack((loops, np.rint(uv*1e6).astype('i'))),
                              axis=0, return_index=True, return_inverse=True)
    bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.meshes.remove(m)
    return pos[loops[first]], uv[first], idx.reshape((-1, 3))


def ramp(x, lo, hi):
    t = np.clip((x-lo)/(hi-lo), 0., 1.)
    return t*t*(3-2*t)


def unit(v):
    return v / np.maximum(1e-10, np.linalg.norm(v, axis=-1, keepdims=True))


def rotate(u, v):
    a, b = unit(np.array(u)), unit(np.array(v))
    x, y, z = np.cross(a, b)
    k = np.array([[0., -z, y], [z, 0., -x], [-y, x, 0.]])
    return np.eye(3) + k + k @ k/(1.+np.dot(a, b))


def adjacency(p, tri):
    unique, ix = np.unique(p, axis=0, return_inverse=True)
    ix = ix.ravel()
    q = ix[tri]
    src = q.ravel()
    dst = np.roll(q, 1, axis=1).ravel()
    degree = np.maximum(1., np.bincount(src, minlength=len(unique)))
    first = np.zeros(len(unique), 'i')
    first[ix] = np.arange(len(ix))

    def relax(values, count, strength=.62):
        a = values[first]
        for _ in range(count):
            mean = np.bincount(src, weights=a[dst], minlength=len(unique))/degree
            a = a+(mean-a)*strength
        return a[ix]

    def normals(points):
        v = points[first]
        a, b, c = v[q.T]
        face = unit(np.cross(b-a, c-a))
        # Corner averaging keeps UV borders invisible in the ink pass.
        n = np.column_stack([np.bincount(src, weights=np.repeat(col, 3),
                                         minlength=len(v)) for col in face.T])
        return unit(n)[ix]

    return relax, normals


def bind(p, uv, tri, role):
    # All measurements below are in metres at the common 1.84 m bind height.
    p = p.astype('d')
    p[:, 1] -= p[:, 1].min()
    p *= 1.84/p[:, 1].max()
    relax, normals = adjacency(p, tri)
    sign = np.where(p[:, 0] < 0, -1., 1.)
    x, y, z = abs(p[:, 0]), p[:, 1], p[:, 2]
    doctor, ivory, silver = role == 0, role == 1, role == 2
    # Shoulder, elbow and wrist sampled independently on the three different sleeves.
    origin, elbow, wrist = np.array([
        [[.157, 1.453, -.046], [.309, 1.214, -.042], [.466, .991, .008]],
        [[.144, 1.454, -.013], [.281, 1.255, .016], [.422, 1.082, .125]],
        [[.15, 1.450, .021], [.312, 1.227, .035], [.465, 1.022, .113]]
    ][role])
    cut = (.174 if doctor else .162) + np.maximum(0., 1.311-y)*.70
    # Loose strands behind the upper arm travel with the hair, including
    # at the split between the back of the scrubs and the long silver fringe.
    hair = np.zeros(len(p))
    if not doctor:
        hair = ramp(-z, .066 if ivory else .04, .125 if ivory else .097)
        hair = np.maximum(hair, ramp(x, .158, .19)*ramp(-z, .026, .084))
        hair *= ramp(y, 1.04 if ivory else .899, 1.11 if ivory else 1.002)
        hair = relax(hair, 3)
    half = np.column_stack((x, y, z))
    width = .004+.054*ramp(y, 1.29, 1.459)
    arm = ramp(x, cut-width, cut+width)*ramp(y, .779, .84)*(1.-hair)
    arm = relax(arm, 5)
    arm = ramp(arm, .012, .988)
    towards = (half-elbow) @ unit(wrist-origin)
    bend = ramp(towards, -.068, .068)
    # Rotate the A pose down to the engine's relaxed bind before adding
    # the animated joint rotations. Preserve the cuff, thumb and finger contours.
    sh = np.array([origin[0], origin[1], 0.])
    elbow_out = np.array([[.228, 1.190, -.009], [.22, 1.216, -.017], [.218, 1.19, -.009]][role])
    target = np.array([[.262, .928, .021], [.267, .97, .016], [.27, .931, .014]][role])
    upper = rotate(elbow-origin, elbow_out-sh)
    fore = rotate(wrist-elbow, target-elbow_out)
    upper_pos = (half-elbow) @ upper.T + elbow_out
    fore_pos = (half-elbow) @ fore.T + elbow_out
    arms = upper_pos+(fore_pos-upper_pos)*bend[:, None]
    arms[:, 0] *= sign
    body = p.copy()
    body[:, 2] += np.interp(y, [.0, .15, .56, 1., 1.46, 1.72],
        [[.028, .028, .022, .018, .037, .032],
         [.02, .02, .015, 0., .008, .013],
         [-.02, -.02, -.037, -.047, -.035, -.045]][role])
    rest = body+(arms-body)*arm[:, None]
    w = np.zeros((len(p), 16))

    def pair(mask, a, b, t):
        sel = np.flatnonzero(mask)
        w[sel] = 0.
        w[sel, a] = 1.-t[sel]
        w[sel, b] = t[sel]

    pair(y >= 0, 0, 1, ramp(y, .984, 1.16))
    pair(y > 1.51, 1, 2, ramp(y, 1.538, 1.592))
    for s in [-1, 1]:
        side = sign == s
        leg, shoulder = (3, 9) if s < 0 else (6, 11)
        # The thighs are already separate below the fly. Weight the inside
        # seams fully there so that the fabric cannot bridge a long stride.
        crotch = ramp(y, .746, .903 if not silver else .87)
        leg_weight = ramp(y, 1., .811)*(1.-crotch*(1.-ramp(x, 0., .046)))
        pair(side & (y < .984), 0, leg, leg_weight)
        pair(side & (y < .648), leg, leg+1, ramp(y, .61, .448))
        pair(side & (y < .182), leg+1, leg+2, ramp(y, .166, .064))
        if ivory:
            # Long coat. Allow the fronts to follow the leading thigh, keeping
            # both sides of the centre back seam on a shared cloth joint.
            hem = (y < .994) & (y > .518) & side
            skirt = ramp(-z, .046, .135)*ramp(y, .52, .565)
            skirt = np.maximum(skirt, (1.-ramp(x, .0, .068))*ramp(-z, .06, .1))
            pair(hem, leg, 13, skirt)
            rear = (z < -.094) & (y > .864) & (y < 1.)
            pair(hem & (y > .864) & ~rear, 0, leg, leg_weight)
            pair(rear, 0, 13, ramp(y, 1., .814))
        if doctor:
            pair(side & (y > .828) & (y < 1.) & (z < -.098), 0, 13, ramp(y, 1., .841))
        if not doctor:
            # Keep a continuous strip around the nape. Hair below it can
            # trail a head turn without pulling the stethoscope or lapels.
            long = side & (hair > .4) & (y < 1.613)
            pair(long, 1, 14 if s < 0 else 15, ramp(hair, .35, .97))
            pair(long & (y > 1.465), 14 if s < 0 else 15, 2, ramp(y, 1.465, 1.611))
        pair(side & (arm > .0), 1, shoulder, arm)
        pair(side & (arm > .98) & (towards > -.068), shoulder, shoulder+1, bend)
    # Work on welded geometry so disconnected UV charts never separate in a pose.
    for j in range(16):
        w[:, j] = relax(w[:, j], 2, .38)
    top = np.argsort(w, axis=1)[:, -2:][:, ::-1]
    wt = np.take_along_axis(w, top, axis=1)
    t = wt[:, 1]/wt.sum(axis=1)
    a, b = top.T
    code = np.where(t < .001, a, 16+16*a+b+t)
    vertices = np.column_stack((rest, normals(rest), -2.*np.ones(len(p)), uv, code))
    assert np.isfinite(vertices).all() and tri.max() < len(p)
    return vertices.astype('<f4')


def save_mesh(name, v, tri):
    # Vertex count selects the on-disk index width for the shared reader.
    header = struct.pack('<II', len(v), tri.size)
    assert tri.max() < len(v) and tri.min() >= 0
    index = tri.astype('<u4' if len(v) >= 65536 else '<u2')
    (ROOT/'models'/(name+'.mesh')).write_bytes(header+v.astype('<f4').tobytes()+index.tobytes())
    print(name, len(v), 'vertices', len(tri), 'triangles', flush=True)


def run():
    paths = [arg for arg in sys.argv[sys.argv.index('--')+1:] if arg != '--detail-only']
    if len(paths) != 3:
        raise SystemExit('Pass the Doctor, Ivory Strategist and Rose GLBs in that order.')
    for i, (name, path) in enumerate(zip(IDS, paths)):
        maps = {}
        p, st, faces, tex = load_glb(Path(path), maps=maps)
        for suffix, budget in [('', 67000), ('Detail', 166000)]:
            if not suffix and '--detail-only' in sys.argv:
                continue
            pos, uv, tri = simplify(p, st, faces, name, budget)
            save_mesh(name+suffix, bind(pos, uv, tri, i), tri)
        (ROOT/'art'/(name+'.jpg')).write_bytes(tex)
        for channel, png in maps.items():
            (ROOT/'art'/(name+channel+'.png')).write_bytes(png)


if __name__ == '__main__':
    run()
