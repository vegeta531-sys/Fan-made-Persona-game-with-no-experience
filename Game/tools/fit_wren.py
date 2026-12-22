"""Fit the supplied Violet Streetwear Sprite to Wren's 16-joint rig.

Run with Python and NumPy. Retain each source vertex, triangle, UV and texture.
Only the rig's bind pose and skin data change.
"""
from pathlib import Path
import sys

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fit_cast import ROOT, adjacency, load_glb, ramp, rotate, save_mesh, unit


def legs_below_waist(p, tri):
    # Follow the stockings up inside the pleats. Stop below the point where
    # the scan joins the legs to the waistband. Merge UV borders for this walk
    # only, so the texture seams remain intact in the exported vertex array.
    x, y, _ = p.T
    region = (y > .76) & (y < 1.016) & (abs(x) < .24)
    pts, inverse = np.unique(p[region], axis=0, return_inverse=True)
    ids = np.zeros(len(p), dtype='i')
    ids[region] = inverse.ravel()
    faces = ids[tri[region[tri].all(axis=1)]]
    leg = pts[:, 1] < .82
    while True:
        count = leg.sum()
        leg[faces[leg[faces].any(axis=1)]] = True
        if leg.sum() == count:
            break
    return (y < .82) | (region & leg[ids])


def bind(p, normals, uv, tri):
    p = p.astype('d')
    p[:, 1] -= p[:, 1].min()
    p *= 1.84/p[:, 1].max()
    relax, recompute = adjacency(p, tri)
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    sign = np.where(p[:, 0] < 0, -1., 1.)
    half = np.column_stack((x, y, z))

    # Upper and lower sleeves use their own measured axes. Lower the arms
    # without changing the shape of the fingers, cuffs or shoulder seams.
    shoulder = np.array([.154, 1.436, -.017])
    elbow = np.array([.299, 1.242, -.017])
    wrist = np.array([.431, 1.073, .009])
    pivot = np.array([.221, 1.203, -.009])
    upper = rotate(elbow-shoulder, pivot-[.154, 1.436, 0.])
    fore = rotate(wrist-elbow, np.array([.263, .991, .024])-pivot)
    edge = .149 + .73*np.maximum(0., 1.342-y)
    width = .007+.051*ramp(y, 1.333, 1.454)
    arm = ramp(x, edge-width, edge+width)*ramp(y, .86, .92)
    arm *= (1.-ramp(-z, .073, .111))*(1.-ramp(y, 1.492, 1.54))
    arm = ramp(relax(arm, 6), .01, .99)
    bend = ramp((half-elbow) @ unit(wrist-shoulder), -.065, .065)

    def turn(v):
        a = v @ upper.T
        return a + (v @ fore.T-a)*bend[:, None]

    arms = turn(half-elbow)+pivot
    arms[:, 0] *= sign
    body = p.copy()
    body[:, 2] += np.interp(y, [0., .22, .53, .72, .97, 1.19, 1.44, 1.58],
                             [.018, .018, .019, 0., 0., -.013, .012, 0.])
    rest = body+(arms-body)*arm[:, None]
    # Retain the artist's normals on rigid regions, particularly the face.
    mirror = np.column_stack((sign, np.ones((len(p), 2))))
    sleeve_n = turn(normals*mirror)*mirror
    n = normals+(sleeve_n-normals)*arm[:, None]
    blend = 4*arm*(1-arm)
    n = unit(n+(recompute(rest)-n)*blend[:, None])

    w = np.zeros((len(p), 16), dtype='f')

    def pair(mask, a, b, t):
        idx = np.flatnonzero(mask)
        w[idx] = 0
        w[idx, a] = 1-t[idx]
        w[idx, b] = t[idx]

    pair(y >= 0, 0, 1, ramp(y, 1.04, 1.195))
    hood = ramp(-z, .068, .103)*ramp(y, 1.61, 1.59)
    pair(y > 1.51, 1, 2, ramp(y, 1.541, 1.582)*(1.-hood))
    # The tips turn with the head, with independent follow-through either side.
    fringe = ramp(x, .055, .086)*ramp(y, 1.723, 1.601)
    fringe *= ramp(y, 1.587, 1.61)*(1.-hood)
    lower = legs_below_waist(p, tri)
    pleats = (y > .82) & (y < 1.128) & (x < .24) & ~lower
    drape = ramp(y, 1.121, .956)*ramp(z, -.154, .063)
    # Let the centre of the hem settle between the knees when seated.
    drape *= 1.-.242*ramp(x, .093, .003)*ramp(y, .966, .843)
    pair(pleats, 0, 13, drape)
    for s in (-1, 1):
        side = sign == s
        thigh, sleeve, hair = (3, 9, 14) if s < 0 else (6, 11, 15)
        leg = side & lower
        leg_weight = ramp(y, 1.016, .904)*(1.-ramp(y, .92, .995)*ramp(x, .045, 0.))
        pair(leg, 0, thigh, leg_weight)
        pair(leg & (y < .64), thigh, thigh+1, ramp(y, .608, .45))
        pair(leg & (y < .18), thigh+1, thigh+2, ramp(y, .166, .064))
        pair(side & (fringe > 0), 2, hair, fringe)
        pair(side & (arm > 0), 1, sleeve, arm)
        pair(side & (arm > .98) & (bend > 0), sleeve, sleeve+1, bend)

    # Share influences across chart boundaries before packing two joints.
    for j in range(16):
        w[:, j] = relax(w[:, j], 2, .38)
    top = np.argsort(w, axis=1)[:, -2:][:, ::-1]
    weights = np.take_along_axis(w, top, axis=1)
    t = weights[:, 1]/weights.sum(axis=1)
    a, b = top.T
    code = np.where(t < .001, a, 16+16*a+b+t)
    out = np.column_stack((rest, n, np.full(len(p), -2.), uv, code)).astype('<f4')
    assert np.isfinite(out).all() and np.array_equal(out[:, 7:9], uv)
    return out


def run(path):
    maps = {}
    p, uv, indices, colour, normals = load_glb(path, maps=maps, with_normals=True)
    tri = indices.reshape(-1, 3)
    if (len(p), len(tri)) != (485708, 841318):
        raise ValueError('Expected the original Violet Streetwear Sprite GLB')
    fitted = bind(p, normals, uv, tri)
    save_mesh('wrenRadio', fitted, tri)
    (ROOT/'art/wrenRadio.jpg').write_bytes(colour)
    for key, png in maps.items():
        (ROOT/'art'/('wrenRadio'+key+'.png')).write_bytes(png)


if __name__ == '__main__':
    run(Path(sys.argv[-1]))
