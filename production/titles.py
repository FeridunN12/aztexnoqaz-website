"""Equipment identifiers are confined to the promotional edit."""

from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from io import BytesIO
from functools import lru_cache
import os, cv2 as cv, numpy as np
from pathlib import Path

src = Path(os.environ.get("SITE", "..")) / "assets/fonts/manrope-latin-wght-normal.woff2"
names = {
    "reg": ("ESKA", "ERG-H1"),
    "meter": ("NATEK", "AG4TC"),
    "mac": ("PLUM", "MacBAT 5"),
    "ek": ("ELSTER", "EK280"),
    "egv": ("ESKA", "EGV"),
    "ball": ("BROEN", "Ballomax DN65"),
}


@lru_cache(None)
def face(size, weight):
    font = instantiateVariableFont(TTFont(src), {"wght": weight})
    f = BytesIO()
    font.flavor = None
    font.save(f)
    f.seek(0)
    return ImageFont.truetype(f, size)


@lru_cache(None)
def label(n):
    img = Image.new("RGBA", (556, 130))
    draw = ImageDraw.Draw(img)
    name, model = names[n]
    draw.rectangle((0, 21, 46, 23), fill="#54def6")
    x = 63
    for c in name:
        draw.text((x, 21), c, fill="#d4ecfa", anchor="lm", font=face(21, 750))
        x += draw.textlength(c, font=face(21, 750)) + 3.6
    draw.text(
        (-1, 69), model, fill="#f8fbff", anchor="lm", font=face(43 if n == "ball" else 49, 650)
    )
    a = np.array(img)
    return cv.cvtColor(a[:, :, :3], cv.COLOR_RGB2BGR), a[:, :, 3:] / 255.0


def caption(im, n, i):
    if n not in names:
        return im
    t = np.clip(min((i - 3) / 10, (69 - i) / 10), 0, 1)
    if not t:
        return im
    t = t * t * (3 - 2 * t)
    rgb, mask = label(n)
    y, x = 866 + round(10 * (1 - t)), 107
    region = im[y : y + 130, x : x + 556]
    region[:] = region * (1 - mask * t) + rgb * mask * t
    return im
