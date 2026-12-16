"""Retarget the supplied OBJ head to Alfie's bind pose.

Run with Python 3 from any directory. The source files stay outside Game.
The OBJ uses +Y up, +Z out of the face, and bottom-origin texture v.
"""
from math import exp, hypot, isfinite
from pathlib import Path
from struct import pack
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
REFS = ROOT.parent / "Model-References"
HEAD = 2
# 0 includes the eye globes, irises and tiny catchlights. 2 and 3 include
# the teeth, ears, brows and lashes. 4 is an overlay for translucent eyelid
# shadows in the original shader and would obscure the pupils as opaque data.
SURFACES = {"part1-mesh0": -7, "part1-mesh2": -4, "part1-mesh3": -4}


def smooth(t):
    t = max(0., min(1., t))
    return t*t*(3-2*t)


def fit(position):
    """Register chin, ear tips, pupils, and the temple line under the beanie."""
    x, y, z = position
    # Broader eyes relative to the jaw, narrower temples, a small asymmetric smile.
    width = .0738 - .00615*x*x
    corner = smooth(abs(x)/.29) * exp(-((y-22.739)/.218)**2) * smooth((.64-abs(x))/.25)
    brow = exp(-((y-23.914)/.106)**2) * smooth((.77-abs(x))/.57)
    X = width*x
    Y = (1.575 + .066*(y-22.265217)
         + .0039*exp(-((y-23.068)/.307)**2)
         + .021*smooth((y-23.931)/.779)
         + (.0073 + .0042*x)*corner + .0044*brow)
    Z = (.024 + .082*z - .015*z*z
         + .010*smooth((.24-z)/.53)
         + .0021*exp(-((y-22.26)/.232)**2)
         + .0021*smooth((z-1.)/.228))
    return X, Y, Z


def convert(obj):
    positions, normals, texcoords = [None], [None], [None]
    source = {"v": positions, "vn": normals, "vt": texcoords}
    ids, vertices, triangles = {}, [], []
    material = None
    for line in obj.splitlines():
        if not line or line[0] == "#":
            continue
        field, *values = line.split()
        if field in source:
            source[field].append(tuple(map(float, values)))
        elif field == "usemtl":
            material = SURFACES.get(values[0])
        elif field == "f" and material is not None:
            polygon = []
            for ref in values:
                key = (material, ref)
                if key not in ids:
                    p, t, n = map(int, ref.split("/"))
                    uv, normal = texcoords[t], normals[n]
                    length = hypot(*normal) or 1.
                    v = (*fit(positions[p]), *(c/length for c in normal),
                         material, uv[0], 1.-uv[1], HEAD)
                    assert all(map(isfinite, v)) and 1.574 <= v[1] <= 1.76
                    ids[key] = len(vertices)
                    vertices.append(v)
                polygon.append(ids[key])
            for j in range(2, len(polygon)):
                triangles.extend((polygon[0], polygon[j-1], polygon[j]))
    assert 0 < len(vertices) <= 65535 and len(triangles) % 3 == 0
    assert {v[6] for v in vertices} == {-4, -7}
    return vertices, triangles


def main():
    with ZipFile(REFS/"Makoto Yuki.zip") as src:
        obj = src.read("Makoto Yuki.obj").decode("utf-8")
    vertices, indices = convert(obj)
    output = ROOT / "models" / "alfie.mesh"
    output.parent.mkdir(exist_ok=True)
    (ROOT/"art").mkdir(exist_ok=True)
    with output.open("wb") as out:
        out.write(pack("<II", len(vertices), len(indices)))
        for v in vertices:
            out.write(pack("<10f", *v))
        out.write(pack("<%dH" % len(indices), *indices))
    for tag, name in (("F", "alfieFace"), ("E", "alfieEye")):
        tex = (REFS/("T_PC0001_%s000_00_Col_final.webp" % tag)).read_bytes()
        assert tex[8:12] == b"WEBP"
        (ROOT/"art"/(name+".webp")).write_bytes(tex)
    print(output.name, len(vertices), "vertices,", len(indices)//3, "triangles")


if __name__ == "__main__":
    main()
