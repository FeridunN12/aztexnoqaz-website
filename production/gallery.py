"""Export the six film models, plus the three independent conceptual interior studies."""

import argparse
import io
import json
import struct
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image

MODELS = [
    (1, "erg-h1", "ESKA_ERG_H1"),
    (3, "macbat-5", "PLUM_MACBAT_5"),
    (4, "ek280", "HONEYWELL_ELSTER_EK280"),
    (5, "egv", "ESKA_EGV"),
    (6, "ballomax-dn65", "BROEN_BALLOMAX_REFERENCE"),
    (2, "ag4tc", "NATEK_AG4TC_CATALOG_REFERENCE"),
]
FINISHES = [
    "paint",
    "alloy",
    "steel",
    "brass",
    "dullgold",
    "red",
    "rubber",
    "graphite",
    "hole",
    "ivory",
    "enamel",
    "black",
    "lcd",
    "blue",
    "chrome",
    "grip",
    "softgrey",
    "blacksteel",
    "yellow",
    "deck",
    "metal",
    "brightSteel",
    "iron",
    "lamp",
    "sodium",
    "copper",
    "safety",
    "steel2",
    "seal",
    "nickel",
]
STUDIES = Path("../assets/3d/aztexnoqaz-six-product-studies.glb")


class GLB:
    def __init__(self):
        self.binary = bytearray()
        self.g = {
            "asset": {"version": "2.0", "generator": "AzTexnoQaz studio"},
            "scene": 0,
            "scenes": [{"nodes": [0]}],
            "nodes": [],
            "meshes": [],
            "materials": [],
            "bufferViews": [],
            "accessors": [],
        }

    def add(self, table, **v):
        items = self.g.setdefault(table, [])
        items.append(v)
        return len(items) - 1

    def view(self, data, **extra):
        i = self.add(
            "bufferViews",
            buffer=0,
            byteLength=len(data),
            byteOffset=len(self.binary),
            **extra,
        )
        self.binary.extend(data)
        self.binary.extend(b"\0" * (-len(data) % 4))
        return i

    def save(self, file):
        self.g["buffers"] = [{"byteLength": len(self.binary)}]
        data = json.dumps(self.g, separators=(",", ":"), allow_nan=False).encode()
        data += b" " * (-len(data) % 4)
        head = struct.pack(
            "<4sIII4s",
            b"glTF",
            2,
            28 + len(data) + len(self.binary),
            len(data),
            b"JSON",
        )
        file.write_bytes(
            head + data + struct.pack("<I4s", len(self.binary), b"BIN\0") + self.binary
        )
        print(file.name, file.stat().st_size)


def texture(out, i):
    with open(f"plate{i}.rgb", "rb") as f:
        w, h = struct.unpack("<II", f.read(8))
        data = np.fromfile(f, "<f4").reshape(h, w, 3)
    im = Image.fromarray(np.rint(np.clip(data, 0, 1) ** (1 / 2.2) * 255).astype("u1"))
    im.thumbnail((1536, 1536), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "PNG", optimize=True)
    view = out.view(buf.getvalue())
    source = out.add(
        "images", mimeType="image/png", bufferView=view, name=f"Film plate {i}"
    )
    return out.add("textures", source=source, sampler=0)


def film_model(folder, target, model, slug, name):
    with (folder / f"{model}.mesh").open("rb") as f:
        n, t, m = struct.unpack("<III", f.read(12))

        def array(kind, rows, cols):
            return np.fromfile(f, kind, rows * cols).reshape(rows, cols)

        def gltf_axes(a):
            b = a[:, [0, 2, 1]]
            b[:, 2] *= -1
            return b

        xyz = gltf_axes(array("<f4", n, 3))
        normal = gltf_axes(array("<f4", n, 3))
        uv = array("<f4", n, 2)
        faces = array("<i4", t, 4)
        finishes = array("<f4", m, 6)
        assert f.read() == b"" and len(faces) > 0
    # Match the cinematic two-sided shader. Align winding with authored normals.
    a, b, c = faces[:, :3].T
    reverse = (
        np.cross(xyz[b] - xyz[a], xyz[c] - xyz[a]) * (normal[a] + normal[b] + normal[c])
    ).sum(1) < 0
    faces[reverse, 1:3] = faces[reverse, 2:0:-1]
    out = GLB()
    out.g.update(
        extensionsUsed=["KHR_mesh_quantization"],
        extensionsRequired=["KHR_mesh_quantization"],
    )
    # One shared isotropic grid per product keeps adjoining pieces coincident.
    lo = xyz.min(0).astype(float)
    span = float((xyz.max(0) - lo).max())
    p = np.rint((xyz - lo) * (65535 / span)).astype("<u2")
    assert abs(p.astype(float) * (span / 65535) + lo - xyz).max() < 0.004
    ns = np.rint(127 * np.clip(normal, -1, 1)).astype("i1")
    coords = np.rint(65535 * uv).astype("<u2")
    out.add(
        "nodes",
        name=name,
        mesh=0,
        scale=[span / 1000] * 3,
        translation=(lo / 1000).tolist(),
    )
    primitives = []
    out.add("meshes", name=slug, primitives=primitives)
    for k in sorted(map(int, np.unique(faces[:, 3]))):
        ids = faces[faces[:, 3] == k, :3].ravel()
        mapped = k >= 40
        if mapped:
            out.g["samplers"] = [
                {"wrapS": 33071, "wrapT": 33071, "minFilter": 9987, "magFilter": 9729}
            ]
            finish = f"Plate_{k - 40}"
            props = {
                "metallicFactor": 0,
                "roughnessFactor": 0.34 if k in (42, 43) else 0.44,
                "baseColorTexture": {"index": texture(out, k - 40)},
            }
        else:
            finish = FINISHES[k]
            r, g, b, metal, rough, _ = map(float, finishes[k])
            props = {
                "baseColorFactor": [r, g, b, 1],
                "metallicFactor": metal,
                "roughnessFactor": rough,
            }
        mat = out.add(
            "materials", name=finish, doubleSided=True, pbrMetallicRoughness=props
        )
        # 4-byte alignment for all vertex attributes. Weld identical tuples only.
        stride = 16 if mapped else 12
        packed = np.zeros((len(ids), stride), dtype="u1")
        packed[:, :6] = p[ids].view("u1").reshape(-1, 6)
        packed[:, 8:11] = ns[ids].view("u1")
        if mapped:
            packed[:, 12:] = coords[ids].view("u1").reshape(-1, 4)
        _, first, remap = np.unique(
            packed.view("V" + str(stride)).ravel(),
            return_index=True,
            return_inverse=True,
        )
        order = np.argsort(first)
        verts = packed[first[order]]
        indices = np.argsort(order)[remap].ravel()
        assert np.array_equal(verts[indices], packed) and len(verts) < 65535
        v = out.view(verts.tobytes(), byteStride=stride, target=34962)

        vertex_count = len(verts)

        def attribute(at, comp, dims, view=v, count=vertex_count, **extra):
            return out.add(
                "accessors",
                bufferView=view,
                byteOffset=at,
                componentType=comp,
                count=count,
                type=dims,
                normalized=True,
                **extra,
            )

        q = p[ids]
        attr = {
            "POSITION": attribute(
                0, 5123, "VEC3", min=q.min(0).tolist(), max=q.max(0).tolist()
            ),
            "NORMAL": attribute(8, 5120, "VEC3"),
        }
        if mapped:
            attr["TEXCOORD_0"] = attribute(12, 5123, "VEC2")
        ix = out.view(indices.astype("<u2").tobytes(), target=34963)
        ca = out.add(
            "accessors",
            bufferView=ix,
            componentType=5123,
            type="SCALAR",
            count=len(indices),
        )
        primitives.append({"material": mat, "attributes": attr, "indices": ca})
    out.save(target / (slug + ".glb"))


def interior(target, slug, name):
    """Prune the other five studies without changing transforms, hooks or surfaces."""
    src = STUDIES.read_bytes()
    length = struct.unpack_from("<I", src, 12)[0]
    g = json.loads(src[20 : 20 + length])
    data = src[28 + length :]
    out = GLB()
    out.g["extensionsUsed"] = g["extensionsUsed"]

    @lru_cache(None)
    def remap(table, index):
        entry = g[table][index].copy()
        if table == "nodes":
            if "children" in entry:
                entry["children"] = [remap("nodes", i) for i in entry["children"]]
            if "mesh" in entry:
                entry["mesh"] = remap("meshes", entry["mesh"])
        elif table == "meshes":
            for p in entry["primitives"]:
                p["attributes"] = {
                    k: remap("accessors", v) for k, v in p["attributes"].items()
                }
                p["indices"] = remap("accessors", p["indices"])
                p["material"] = remap("materials", p["material"])
        elif table == "accessors":
            entry["bufferView"] = remap("bufferViews", entry["bufferView"])
        elif table == "bufferViews":
            o = entry.pop("byteOffset", 0)
            s = entry.pop("byteLength")
            entry.pop("buffer")
            return out.view(data[o : o + s], **entry)
        return out.add(table, **entry)

    root = next(
        i for i in g["scenes"][g["scene"]]["nodes"] if g["nodes"][i]["name"] == name
    )
    out.g["scenes"][0]["nodes"] = [remap("nodes", root)]
    out.save(target / (slug + "-interior.glb"))


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    args.add_argument("meshes", type=Path)
    args.add_argument("output", type=Path)
    opts = args.parse_args()
    opts.output.mkdir(exist_ok=True, parents=True)
    for model, slug, name in MODELS:
        film_model(opts.meshes, opts.output, model, slug, name)
        if model in (1, 3, 4):
            interior(opts.output, slug, name)
