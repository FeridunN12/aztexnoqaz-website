"""Generate controlled graphics, with no serial numbers, readings or inferred approvals."""

import numpy as np, struct, json, os
from pathlib import Path
from PIL import Image, ImageFont, ImageDraw

fonts = Path("/usr/share/fonts/truetype/liberation")


def start(w, h, c):
    global im, pen
    im = Image.new("RGB", (int(w * 10), int(h * 10)), c)
    pen = ImageDraw.Draw(im)


def text(x, y, s, size, col, bold=False, anchor="lm"):
    name = "LiberationSans-" + ("Bold" if bold else "Regular") + ".ttf"
    pen.text(
        (x * 10, y * 10),
        s,
        fill=col,
        font=ImageFont.truetype(str(fonts / name), round(size * 10)),
        anchor=anchor,
    )


def coords(pts):
    return [int(x * 10) for x in pts]


def oval(x, y, r, fill=None, outline=None, b=0.25):
    pen.ellipse(coords([x - r, y - r, x + r, y + r]), fill, outline, round(b * 10))


def save(i):
    a = np.array(im, dtype="f") / 255
    with open("plate%d.rgb" % i, "wb") as file:
        file.write(struct.pack("ii", *im.size))
        file.write((a**2.2).astype("f").tobytes())


grey = "#cdceca"
ink = "#101113"
paper = "#e8e8e6"
dark = "#28272a"
start(154, 170, grey)
pen.polygon(
    coords([0, 0, 154, 0, 154, 84, 95, 124, 86, 127, 81, 128, 73, 128, 68, 127, 60, 124, 0, 84]),
    fill=ink,
)
text(3, 6, "MacBAT 5", 6.9, paper, True)
text(3, 11.1, "volume conversion device", 3.3, paper)
text(149, 8, "PLUM", 5.3, paper, True, "rm")
oval(128, 8, 2.38, None, paper, 0.54)
pen.line(coords([128, 8, 130, 3.8]), fill=paper, width=6)
oval(32, 132, 17.4, None, ink, 0.5)
text(32, 118.6, "FLOW IN", 2.64, ink, True, "mm")
oval(32, 156, 4.6, None, dark, 0.24)
text(32, 156, "NFC", 2.4, dark, True, "mm")
text(143, 118, "MacBAT 5", 3, dark, True, "rm")
text(143, 122, "PLUM", 2.4, dark, False, "rm")
for y in [125, 129.2, 133.4, 137.6]:
    pen.line(coords([105, y, 143, y]), (141, 140, 142), width=2)
save(0)
start(178, 159, "#999a9a")
oval(63, 53.5, 102.8, "#dedede")
text(9, 12, "EK280", 6, ink, True)
text(30, 12, "Volume Conversion Device", 4.4, ink, True)
text(132, 38, "EK280", 4.5, ink, True)
text(132, 44, "Volume Conversion Device", 2.18, ink)
for y in [48, 52.4, 56.8, 61.2, 65.6]:
    pen.line(coords([132, y, 156, y]), "#8b8b8b", width=2)
text(154, 151, "elster", 5, dark, True, "mm")
for i, c in enumerate([2, 4, 6, 6, 4, 2]):
    for k in range(c):
        oval(154 + (k - (c - 1) * 0.5) * 1.38, 141 + i * 1.25, 0.62, dark)
save(1)
start(97, 68, "#ededea")
green = "#73b745"
pen.rectangle(coords([4, 4, 15, 15]), green)
text(9.5, 9.5, "N", 10, "white", True, "mm")
text(17, 7.3, "NATEK", 8.4, dark, True)
text(17, 13, "ENERJİ", 5.6, green, True)
text(4, 22, "AG4TC", 7, dark)
text(92, 34, "m³", 5, ink, True, "rm")
for x, y, s in [
    (4, 44, "Qmax    6 m³/h"),
    (4, 49, "Qmin    0,040 m³/h"),
    (35, 44, "pmax    0,5 bar"),
    (67, 44, "V    1,2 dm³"),
    (4, 59, "Class 1,5"),
]:
    text(x, y, s, 3.3, dark, y == 59)
save(2)
start(30, 23, "#151616")
text(1, 3, "ESKA", 4.45, "#ead9b7", True)
text(14, 3.4, "GAZ VALFİ", 2.48, "#ead9b7", True)
text(1, 7.4, "Model  EGV 1032", 2.75, "#e1ceac", True)
text(1, 11.2, "Üretici  ESKA VALVE A.Ş.", 2.34, "#e1ceac")
text(1, 14.4, "DN32    1 ¼″", 2.55, "#e1ceac", True)
text(1, 18, "www.eskavalve.com", 2.3, "#e1ceac")
save(3)
# Button symbols and directions
for i, (s, c, b) in enumerate(
    [
        ("esc", paper, 4.9),
        ("enter", paper, 3.65),
        ("▲", paper, 6.8),
        ("▼", paper, 6.8),
        ("◀", paper, 6.8),
        ("▶", paper, 6.8),
        ("esc", grey, 4),
        ("enter", grey, 3.5),
        ("↵", grey, 6),
    ]
):
    start(10, 9, "#d7d7d0" if i in range(2, 6) else c)
    if i in range(2, 6):
        tri = np.array(
            [
                [-3.9, 1.3],
                [0, -3.35],
                [3.9, 1.3],
                [1.35, 1.3],
                [1.35, 3.24],
                [-1.35, 3.24],
                [-1.35, 1.3],
            ]
        )
        a = [0, np.pi, -np.pi / 2, np.pi / 2][i - 2]
        tri = tri @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) + [5, 4.5]
        pen.polygon(coords(tri.ravel()), fill=ink)
    elif i == 8:
        pen.line(coords([2, 2, 8, 2, 8, 6, 2, 6, 2, 2]), fill=ink, width=5)
        pen.line(coords([4, 3.8, 6.6, 3.8]), fill=ink, width=4)
    else:
        text(5, 4.5, s, b, ink, True, "mm")
    save(4 + i)
# Load only the existing 29 BROEN exterior solids from the owner’s GLB.
asset = Path(os.environ.get("SITE", "..")) / "assets/3d/aztexnoqaz-six-product-studies.glb"
with asset.open("rb") as f:
    f.seek(12)
    (size,) = struct.unpack("<I", f.read(4))
    f.read(4)
    d = json.loads(f.read(size))
    f.read(8)
    raw = f.read()


def read(i):
    a = d["accessors"][i]
    v = d["bufferViews"][a["bufferView"]]
    k = 3 if a["type"] == "VEC3" else 1
    typ = {5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]]
    return np.frombuffer(
        raw, typ, count=a["count"] * k, offset=v.get("byteOffset", 0) + a.get("byteOffset", 0)
    ).reshape(-1, k)


root = next(n for n in d["nodes"] if n["name"] == "BROEN_BALLOMAX_REFERENCE")
with open("ball.bin", "wb") as f:
    for i in root["children"]:
        mesh = d["meshes"][d["nodes"][i]["mesh"]]["primitives"][0]
        P = read(mesh["attributes"]["POSITION"])
        N = read(mesh["attributes"]["NORMAL"])
        T = read(mesh["indices"]).reshape(-1, 3)
        f.write(struct.pack("iii", len(P), len(T), i))
        f.write(P.tobytes())
        f.write(N.tobytes())
        f.write(T.astype("i").tobytes())
