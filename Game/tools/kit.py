"""Adapt the face from the supplied Phainon FBX to Kit's head joint."""
import math
import shutil
import struct
from rose import load_fbx, ROOT, REFERENCES

# The opaque base and the shader effects are separate coincident meshes.
# Import the base once, retaining the lids, lashes, eye whites and glints.
SURFACES = {"颜", "口", "舌", "齿", "白目", "眉睫", "目", "目光"}
HEAD = 2


def smooth(t):
    t = max(0., min(1., t))
    return t*t*(3-2*t)


def fit(position, normal):
    # The FBX stores its face with the nose towards -Y. Register the pupils,
    # bridge, jaw and ears against the existing collar and chestnut hairstyle.
    x, d, h = position
    nx, nd, nh = normal
    ear = smooth((abs(x)-.059)/.027)
    brow = smooth((h-1.752)/.038)
    jaw = 1. - smooth((h-1.653)/.048)
    nose = math.exp(-((h-1.698)/.016)**2)
    corner = (smooth(abs(x)/.021) * (1.-smooth((abs(x)-.024)/.021))
              * math.exp(-((h-1.668)/.011)**2))
    ax = 1.045 - .136*ear + .046*jaw
    X = x*ax
    Y = (1.584 + .997*(h-1.636351) + .0054*brow - .0035*nose
         - .0049*ear + (.0028-.073*x)*corner)
    Z = .042 - .84*d - .0058*smooth((-d-.065)/.015) + .0057*brow
    nx, ny, nz = nx/ax, nh/.997, -nd/.84
    length = math.hypot(nx, ny, nz) or 1.
    return X, Y, Z, nx/length, ny/length, nz/length


def kit_mesh(fbx):
    objects = fbx.get("Objects")
    geometry, = [n for n in objects.items("Geometry") if n.values[-1] == "Mesh"]
    model, = [n for n in objects.items("Model") if n.values[-1] == "Mesh"]
    names = {n.values[0]: n.values[1] for n in objects.items("Material")}
    # Slot indices follow object connections rather than alphabetical order.
    slots = [names[src] for c in fbx.get("Connections").items("C")
             for mode, src, dst in [c.values[:3]]
             if mode == "OO" and dst == model.values[0] and src in names]
    if not SURFACES.issubset(slots):
        raise ValueError("Face materials are missing from this FBX")

    normal = geometry.get("LayerElementNormal")
    uv = geometry.get("LayerElementUV")
    for layer in (normal, uv):
        if (layer.value("ReferenceInformationType") != "IndexToDirect" or
                layer.value("MappingInformationType") != "ByPolygonVertex"):
            raise ValueError("Unsupported FBX attribute mapping")
    xyz = geometry.value("Vertices")
    normals = normal.value("Normals")
    coords = uv.value("UV")
    normal_i = normal.value("NormalsIndex")
    tex_i = uv.value("UVIndex")
    materials = geometry.get("LayerElementMaterial").value("Materials")
    vertices, indices, shared = [], [], {}
    polygon, m = [], 0
    for t, index in enumerate(geometry.value("PolygonVertexIndex")):
        name = slots[materials[m]]
        if name in SURFACES:
            p = 3*(index if index >= 0 else ~index)
            q, a = 3*normal_i[t], 2*tex_i[t]
            u, v = coords[a:a+2]
            material = -7 if name == "目" else -4
            vertex = (*fit(xyz[p:p+3], normals[q:q+3]), material, u, 1.-v, HEAD)
            if vertex not in shared:
                shared[vertex] = len(vertices)
                vertices.append(vertex)
            polygon.append(shared[vertex])
        if index < 0:
            for k in range(2, len(polygon)):
                indices.extend((polygon[0], polygon[k-1], polygon[k]))
            polygon = []
            m += 1
    assert all(math.isfinite(k) for p in vertices for k in p)
    assert 0 < len(vertices) < 65536 and len(indices) % 3 == 0
    assert all(abs(x)<.081 and 1.581<y<1.76 and -.018<z<.11
               for x, y, z, *_ in vertices)
    return vertices, indices


def export():
    vertices, indices = kit_mesh(load_fbx(REFERENCES / "Phainon.fbx"))
    dst = ROOT / "models" / "kit.mesh"
    dst.parent.mkdir(exist_ok=True)
    (ROOT/"art").mkdir(exist_ok=True)
    with dst.open("wb") as out:
        out.write(struct.pack("<II", len(vertices), len(indices)))
        for v in vertices:
            out.write(struct.pack("<10f", *v))
        out.write(struct.pack("<%dH" % len(indices), *indices))
    # Two sampler slots let the game tint Kit's irises independently of skin.
    for n in ("kitFace.webp", "kitEye.webp"):
        shutil.copyfile(REFERENCES / "颜.webp", ROOT / "art" / n)
    print(dst.name, len(vertices), "vertices,", len(indices)//3, "triangles")


if __name__ == "__main__":
    export()
