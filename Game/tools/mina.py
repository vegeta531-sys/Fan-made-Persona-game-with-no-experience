"""Mina's face from the supplied GLB and two WebP maps.

Build with Python 3, standard library only. Only the facial primitives and
their expression targets are decoded. The London rig supplies the neck,
hair, body and costume separately. Units are metres, +Y up and +Z forwards.
"""
import collections
import json
import math
from pathlib import Path
import struct
import zipfile

GAME = Path(__file__).resolve().parents[1]
SRC = GAME.parent / "Model-References"
FACE = {
    "pupil_L", "pupil_R", "highlight_L", "highlight_R", "eyebrows",
    "eyelashes", "eye crease", "upper face", "lower face", "sclera",
    "teeth", "tongue", "mouth"
}
# A slight asymmetric smile, wider eyes and one raised brow.
EXPRESSION = {7: .135, 21: .58, 34: .49, 35: .27, 57: .33}


def unpack():
    with zipfile.ZipFile(SRC / "Bikini.zip") as archive:
        raw = archive.read("Bikini.glb")
    assert struct.unpack_from("<4sII", raw) == (b"glTF", 2, len(raw))
    n, tag = struct.unpack_from("<I4s", raw, 12)
    assert tag == b"JSON"
    glb = json.loads(raw[20:20+n])
    size, tag = struct.unpack_from("<I4s", raw, 20+n)
    assert tag == b"BIN\0"
    binary = memoryview(raw)[28+n:28+n+size]

    def read(index):
        a = glb["accessors"][index]
        view = glb["bufferViews"][a["bufferView"]]
        start = a.get("byteOffset", 0) + view.get("byteOffset", 0)
        num = {"VEC3": 3, "VEC2": 2, "SCALAR": 1}[a["type"]]
        t = {5126: "f", 5125: "I", 5123: "H", 5121: "B"}[a["componentType"]]
        entry = struct.Struct("<%d%s" % (num, t))
        stride = view.get("byteStride", entry.size)
        return [entry.unpack_from(binary, start+i*stride) for i in range(a["count"])]

    for p in glb["meshes"][0]["primitives"]:
        name = glb["materials"][p["material"]]["name"]
        if name not in FACE:
            continue
        attr = p["attributes"]
        xyz = read(attr["POSITION"])
        for idx, amount in EXPRESSION.items():
            delta = read(p["targets"][idx]["POSITION"])
            xyz = [tuple(u + v*amount for u,v in zip(row,d)) for row,d in zip(xyz,delta)]
        yield (name, xyz, read(attr["NORMAL"]), read(attr["TEXCOORD_0"]),
               [i for i, in read(p["indices"])])


def unit(v):
    length = math.sqrt(sum(t*t for t in v))
    return tuple(t/length for t in v) if length > 1e-9 else (0., 0., 1.)


def fit(x, y, z):
    # Match the brow, cheek, ear and nasal planes under Mina's own hair.
    # Continuous mapping keeps eyelashes, irises and lids concentric.
    forehead = min(1., max(0., (y-20.29)/.5))
    forehead *= forehead * (3-2*forehead)
    bridge = math.exp(-((y-19.605)/.325)**2)
    return (x*(.0917 - .0082*x*x),
            1.5749 + .0859*(y-18.96293) + .0033*bridge,
            .0355 + .0808*z + .0089*forehead + .00145*math.exp(-((y-20.031)/.26)**2)
            - .0021*bridge)


def normal(pos, n):
    # Transform the normal by the inverse transpose of the fitted surface.
    x, y, z = pos
    nx, ny, nz = n
    ax = .0917 - .0246*x*x
    lo, hi = fit(x, y-.001, z), fit(x, y+.001, z)
    yy, zy = (hi[1]-lo[1])*500, (hi[2]-lo[2])*500
    return unit((nx/ax, (ny-zy*nz/.0808)/yy, nz/.0808))


def close_seam(rows, indices, border):
    # The authored front shell has an open perimeter behind the ears and
    # under the chin. Roll it into the scalp so it meets the London neck
    # in profile. Never bridge the eyes or lips.
    ring = collections.defaultdict(list)
    for (a,b), count in border.items():
        if count == 1 and all(p[2] < .402 or p[1] > 21 for p in (a,b)):
            ring[a].append(b)
            ring[b].append(a)
    assert len(ring) == 32, len(ring)
    # Walk the actual edge loop so the ear notches remain stitched to
    # the temple even when the contour turns back on itself.
    assert all(len(v) == 2 for v in ring.values())
    cursor = min(ring, key=lambda p:p[1])
    seen = [cursor]
    while len(seen) < len(ring):
        candidates = [p for p in ring[seen[-1]] if p not in seen]
        seen.append(max(candidates, key=lambda p:p[0]))
    assert seen[0] in ring[seen[-1]]
    rim = [fit(*p) for p in seen]
    prev = None
    for r,back in ((1.,None), (1.,-.008), (.86,-.048), (.45,-.064)):
        start = len(rows)
        for x,y,z in rim:
            a,b = x*r, 1.67 + r*(y-1.67)
            if back is not None:
                if y < 1.632:
                    b += (1.632-y)*.29
                z = back
            n = unit((a,b-1.67,min(-.009,z)))
            rows.append((a,b,z,*n,-4,.082,.81,2))
        if prev is not None:
            for i in range(len(rim)):
                j = (i+1)%len(rim)
                indices.extend((prev+i, start+i, prev+j, prev+j, start+i, start+j))
        prev = start
    tip = len(rows)
    rows.append((0,1.67,-.069,0,0,-1,-4,.082,.81,2))
    for i in range(len(rim)):
        indices.extend((prev+i, tip, prev+(i+1)%len(rim)))


def build():
    rows, indices, used = [], [], set()
    border = collections.Counter()
    for name, xyz, normals, uv, idx in unpack():
        used.add(name)
        mat = -7 if name.startswith(("pupil_", "highlight_")) else -4
        base = len(rows)
        for pos, n, (u,v) in zip(xyz, normals, uv):
            x,y,z = fit(*pos)
            if name.startswith("highlight_"):
                z += .00035
            rows.append((x,y,z,*normal(pos,n),mat,u,v,2))
        indices.extend(base+i for i in idx)
        if name in ("upper face", "lower face"):
            for k in range(0,len(idx),3):
                tri = [tuple(round(c,4) for c in xyz[i]) for i in idx[k:k+3]]
                for a,b in zip(tri, tri[1:]+tri[:1]):
                    border[tuple(sorted((a,b)))] += 1
    assert used == FACE
    close_seam(rows, indices, border)
    assert len(rows) < 65536 and 0 <= min(indices) <= max(indices) < len(rows)
    assert len(indices)%3 == 0 and all(math.isfinite(x) for row in rows for x in row)
    assert all(1.574 <= row[1] <= 1.76 and row[9]==2 for row in rows)
    assert all(0 <= row[7] <= 1 and 0 <= row[8] <= 1 for row in rows)
    with (GAME/"models"/"mina.mesh").open("wb") as f:
        f.write(struct.pack("<II",len(rows),len(indices)))
        for row in rows:
            f.write(struct.pack("<10f", *row))
        f.write(struct.pack("<%dH"%len(indices), *indices))
    for short, name in (("f1","minaFace"), ("e1","minaEye")):
        data = (SRC/("pc105_"+short+"_tex00.webp")).read_bytes()
        assert data[8:12] == b"WEBP"
        (GAME/"art"/(name+".webp")).write_bytes(data)
    print("Mina",len(rows),"vertices and",len(indices)//3,"triangles")


if __name__ == "__main__":
    build()
