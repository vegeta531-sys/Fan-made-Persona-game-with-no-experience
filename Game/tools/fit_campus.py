"""Bind the four supplied campus GLBs at their original resolution.

Run with Python and NumPy, passing Winter Agent, Varsity Confidence,
Silver Scrubs Nurse and Ivory Sentinel in that order. Only bind positions,
normals at bends and joint weights are fitted. Never remesh the scans.
"""
from pathlib import Path
import sys

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fit_cast import ROOT, adjacency, load_glb, ramp, rotate, save_mesh, unit


# atlas, vertex and face counts, measured shoulder/elbow/wrist, relaxed
# elbow/wrist, armpit boundary and depth along the body's centreline.
FITS = {
    'winterAgent': (
        (441408, 779460),
        [[.165, 1.46, -.054], [.317, 1.218, -.028], [.466, 1.012, .088]],
        [[.241, 1.189, -.008], [.279, .917, .039]],
        (.174, .705, 1.306, .055, 1.286, 1.452),
        [.055, .065, .042, .024, .016, .017, .05, .011]),
    'varsityKit': (
        (416186, 746132),
        [[.176, 1.461, -.038], [.315, 1.196, -.061], [.437, .994, .017]],
        [[.269, 1.18, -.018], [.291, .935, .036]],
        (.185, .62, 1.268, .064, 1.24, 1.455),
        [.018, .035, .024, .007, .002, .003, .037, 0.]),
    'silverScrubs': (
        (422210, 754030),
        [[.15, 1.456, -.035], [.276, 1.224, -.016], [.406, 1.01, .108]],
        [[.225, 1.204, -.01], [.268, .945, .039]],
        (.157, .595, 1.312, .05, 1.311, 1.453),
        [0., .013, .009, -.005, 0., -.019, .029, .005]),
    'ivorySentinel': (
        (489675, 871004),
        [[.146, 1.46, .009], [.269, 1.238, .016], [.418, 1.034, .058]],
        [[.225, 1.226, -.009], [.269, .974, .035]],
        (.157, .63, 1.313, .053, 1.285, 1.457),
        [-.009, 0., -.016, -.035, -.028, -.029, -.01, -.032])
}


def bind(name, p, normals, uv, tri):
    _, measured, lowered, cut, depth = FITS[name]
    silver, ivory = name == 'silverScrubs', name == 'ivorySentinel'
    p = p.astype('d')
    p[:, 1] -= p[:, 1].min()
    p *= 1.84/p[:, 1].max()
    relax, recompute = adjacency(p, tri)
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    sign = np.where(p[:, 0] < 0, -1., 1.)
    half = np.column_stack((x, y, z))

    # Upper and lower sleeves use their own measured axes. Lower the arms
    # without changing the shape of the fingers, cuffs or shoulder seams.
    shoulder, elbow, wrist = np.array(measured)
    pivot, target = np.array(lowered)
    upper = rotate(elbow-shoulder, pivot-[*shoulder[:2], 0.])
    fore = rotate(wrist-elbow, target-pivot)
    offset, slope, height, pad, lo, hi = cut
    edge = offset+slope*np.maximum(0., height-y)
    width = .006+pad*ramp(y, lo, hi)
    arm = ramp(x, edge-width, edge+width)*ramp(y, .74, .825)*ramp(y, 1.54, 1.491)
    # Below the armpits, follow each sleeve to the hand along the actual
    # surface. This avoids catching a fold of fabric or a loose hair strand.
    _, vertex = np.unique(p, axis=0, return_inverse=True)
    vertex = vertex.ravel()

    def connected(region, seed):
        faces = vertex[tri[region[tri].all(axis=1)]]
        group = np.zeros(len(p), dtype=bool)
        group[vertex[region & seed]] = True
        while True:
            count = group.sum()
            group[faces[group[faces].any(axis=1)]] = True
            if group.sum() == count:
                return group[vertex] & region

    cap = {'winterAgent': 1.29, 'varsityKit': 1.265,
           'silverScrubs': 1.328, 'ivorySentinel': 1.327}[name]
    lower = connected((y < cap) & (y > .69) & (x > .095), x > .36)
    # Folds turn inward at the elbow. Blend up from the traced sleeve
    # rather than cutting a sharp line across it at the armpit.
    reach = ramp(y, cap-.023, cap)
    arm = lower*(1.-reach)+arm*reach
    if ivory or silver:
        # Trace the tips back up to the nape, where hair and coat meet.
        height = 1.28 if silver else 1.396
        tips = connected((y < height) & (y > 1.02) & (z < -.04) & (x < .224), z < -.18)
        hair = ramp(-z, .101, .127) if silver else ramp(-z, .074, .103)
        if silver:
            hair = np.maximum(hair, ramp(x, .114, .14)*ramp(-z, .093, .107))
            hair *= ramp(x, .20, .178)
        hair = np.where(y < height, tips, hair)
        hair = ramp(relax(hair, 5), .06, .94)
        arm *= 1.-hair
    arm = ramp(relax(arm, 19), .005, .995)
    bend = ramp((half-elbow) @ unit(wrist-shoulder), -.065, .065)

    def turn(v):
        a = v @ upper.T
        return a + (v @ fore.T-a)*bend[:, None]

    arms = turn(half-elbow)+pivot
    arms[:, 0] *= sign
    body = p.copy()
    body[:, 2] += np.interp(y, [0., .22, .53, .72, .96, 1.2, 1.46, 1.585], depth)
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

    pair(y >= 0, 0, 1, ramp(y, .984, 1.17))
    pair(y > 1.51, 1, 2, ramp(y, 1.535, 1.591))
    # Let each trouser leg move independently below the fly.
    leg_weight = ramp(y, 1.01, .837)*(1.-ramp(y, .775, .86)*ramp(x, .043, 0.))
    coat = ivory or name == 'winterAgent'
    if coat:
        # Keep the centre of the train on a common joint. Fade back to
        # the thigh on the side panels, following the cut of the fabric.
        hem = .805 if ivory else .879
        outside = connected((y < hem) & (y > .49) & (x < .26), x > .20)
        train = ramp(-z, .015, .104) if ivory else ramp(-z, .044, .137)
        # Continue following the fabric over the hip, avoiding the
        # trouser seat behind it even where the surfaces fuse.
        edge = ramp(-z, .082, .109) if ivory else ramp(-z, .126, .158)
        train *= np.where(y < hem, outside, edge)
        train = relax(train, 7)
        lapel = ramp(y, 1.018, .83)*ramp(z, .11, .154)
        leg_weight = np.maximum(leg_weight, lapel)
    for s in (-1, 1):
        side = sign == s
        thigh, sleeve, strand = (3, 9, 14) if s < 0 else (6, 11, 15)
        leg = side & (y < .984)
        pair(leg, 0, thigh, leg_weight)
        pair(leg & (y < .64), thigh, thigh+1, ramp(y, .608, .45))
        pair(leg & (y < .18), thigh+1, thigh+2, ramp(y, .166, .064))
        if coat:
            # Use two joints per vertex even along the waist seam.
            # Blend hip to thigh along the front and hip to train at back.
            panel = side & (train > 0.) & (y < .99)
            pair(panel & (y < .838), thigh, 13, train)
            waist = ramp(y, .99, .838)
            pair(panel & (y >= .838) & (train <= .5), 0, thigh, leg_weight*(1.-train))
            pair(panel & (y >= .838) & (train > .5), 0, 13, waist*train)
        if silver or ivory:
            long = side & (hair > .05) & (y < 1.614)
            pair(long, 1, strand, hair)
            pair(long & (y > 1.465), strand, 2, ramp(y, 1.465, 1.61))
        pair(side & (arm > 0), 1, sleeve, arm)
        pair(side & (arm > .98) & (bend > 0), sleeve, sleeve+1, bend)

    # Share influences across chart boundaries before packing two joints.
    for j in range(16):
        w[:, j] = relax(w[:, j], 5 if j in (0, 3, 6, 13) else 3, .49)
    top = np.argsort(w, axis=1)[:, -2:][:, ::-1]
    weights = np.take_along_axis(w, top, axis=1)
    t = weights[:, 1]/weights.sum(axis=1)
    a, b = top.T
    code = np.where(t < .001, a, 16+16*a+b+t)
    out = np.column_stack((rest, n, np.full(len(p), -2.), uv, code)).astype('<f4')
    assert np.isfinite(out).all() and np.array_equal(out[:, 7:9], uv)
    return out


def run(name, path):
    maps = {}
    p, uv, indices, colour, normals = load_glb(path, maps=maps, with_normals=True)
    tri = indices.reshape(-1, 3)
    if (len(p), len(tri)) != FITS[name][0]:
        raise ValueError(f'{path} does not match the full {name} mesh')
    fitted = bind(name, p, normals, uv, tri)
    save_mesh(name, fitted, tri)
    (ROOT/'art'/(name+'.jpg')).write_bytes(colour)
    for key, png in maps.items():
        (ROOT/'art'/(name+key+'.png')).write_bytes(png)


if __name__ == '__main__':
    if len(sys.argv) != 5:
        raise SystemExit('Pass Winter Agent, Varsity Confidence, Silver Scrubs Nurse and Ivory Sentinel GLBs.')
    for name, path in zip(FITS, sys.argv[1:]):
        run(name, Path(path))
