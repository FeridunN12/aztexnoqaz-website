"""Recompose from the original full-resolution negatives with format-specific titles."""

from edit import read, beats, export, h264, ramp, brand, dissolve, cv, np, sys, Path
from titles import names, face, Image, ImageDraw, lru_cache

# Horizontal framing on the source negative at the head and tail of each travelling shot.
detail = {
    "opening": (1415, 1340),
    "union": (870, 690),
    "socket": (913, 788),
    "plumkey": (1167, 1005),
    "flange": (729, 895),
}
span = {
    "reg": 1160,
    "ek": 1370,
    "meter": 1178,
    "mac": 1190,
    "ball": 1350,
    "egv": 1180,
    "group": 1790,
}


@lru_cache(None)
def lockup(n, tall):
    img = Image.new("RGBA", (1080, 180))
    d = ImageDraw.Draw(img)
    maker, model = names[n]
    mark = "  ".join(maker)
    f = face(28 if tall else 21, 750)
    length = d.textlength(mark, font=f)
    d.text((540, 30), mark, fill="#bae4f7", anchor="mm", font=f)
    for side in (-1, 1):
        x = 540 + side * (length * 0.5 + 49)
        d.rectangle((x - 25, 29, x + 25, 31), fill="#5ae5fc")
    d.text(
        (540, 105 if tall else 90),
        model,
        fill="#f8fbff",
        anchor="mm",
        font=face(83 if tall else 62, 650),
    )
    a = np.array(img)
    return cv.cvtColor(a[:, :, :3], cv.COLOR_RGB2BGR), a[:, :, 3:] / 255.0


def compose(im, n, i, tall):
    H = 1920 if tall else 1080
    if n in detail:
        a, b = detail[n]
        x = round(a + (b - a) * i / (108 if n == "opening" else 72))
        s = 608 if tall else 1080
        l = int(np.clip(x - s // 2, 0, 1920 - s))
        return cv.resize(im[:, l : l + s], (1080, H), interpolation=cv.INTER_CUBIC)
    # Extend only empty studio cyclorama and floor tones into the type and platform safe areas.
    s = span[n] if tall or n == "group" else max(span[n], 1340)
    x = 960 - s // 2
    h = round(1080 * 1080 / s)
    y = (H - h) // 2 if n == "group" or tall else (H - h - 145) // 2
    if tall and n != "group":
        y += 35
    a = cv.resize(im[:, x : x + s], (1080, h), interpolation=cv.INTER_AREA)
    b = np.empty((H, 1080, 3), "uint8")
    b[y : y + h] = a
    for src, dst in [(a[0:1], b[:y][::-1]), (a[-1:], b[y + h :])]:
        c = cv.resize(
            cv.resize(src, (18, 1), interpolation=cv.INTER_AREA),
            (1080, 1),
            interpolation=cv.INTER_CUBIC,
        ).astype("f")
        t = np.linspace(0, 1, len(dst), dtype="f")[:, None, None]
        weight = np.clip(1 - t * (1.4 if tall else 1.8), 0, 1) ** 1.85
        dst[:] = weight * c + (1 - weight) * np.array([30, 13, 4], "f")
    if n in names:
        alpha = ramp(min((i - 3) / 10, (69 - i) / 10))
        c, m = lockup(n, tall)
        y = (268 if tall else 890) + round(9 * (1 - alpha))
        area = b[y : y + len(c)]
        area[:] = area * (1 - alpha * m) + c * (alpha * m)
    return b


def slate(tall):
    a = brand()[:, 420:1500]
    a = cv.resize(a, (900, 900), interpolation=cv.INTER_AREA)
    return cv.copyMakeBorder(
        a,
        510 if tall else 90,
        510 if tall else 90,
        90,
        90,
        cv.BORDER_CONSTANT,
        value=(255, 255, 255),
    )


def reel(tall):
    logo = slate(tall)
    for n in beats:
        for i in range(108 if n in ["opening", "group"] else 72):
            b = compose(read(n, 0, i), n, i, tall)
            if n == "group" and i >= 94:
                b = dissolve(b, logo, ramp((i - 94) / 15))
            yield b
    for i in range(72):
        yield logo


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        if arg == "check":
            for tall in [True, False]:
                imgs = [compose(read(n, 0, 36), n, 36, tall) for n in beats]
                imgs = [
                    cv.resize(im, (234, 416 if tall else 234), interpolation=cv.INTER_AREA)
                    for im in imgs
                ]
                cv.imwrite(
                    "../qa/social" + str(int(tall)) + ".jpg",
                    np.vstack([np.hstack(imgs[i : i + 6]) for i in (0, 6)]),
                )
        if arg in ["vertical", "square"]:
            folder = Path("../social")
            folder.mkdir(exist_ok=True)
            export(reel(arg == "vertical"), folder / (arg + ".mp4"), h264(20), "mix.wav")
