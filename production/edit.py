"""Conform the camera negatives. Run in the directory containing rushes."""

from titles import caption
from pathlib import Path
import numpy as np, cv2 as cv, os, sys, subprocess as sp

cv.setNumThreads(1)
dest = Path(os.environ.get("SITE", "..")) / "film"
dest.mkdir(parents=True, exist_ok=True)
fps = 24
beats = [
    "opening",
    "union",
    "reg",
    "socket",
    "meter",
    "plumkey",
    "mac",
    "ek",
    "egv",
    "flange",
    "ball",
    "group",
]
web = ["reg", "meter", "mac", "ek", "egv", "ball"]


def read(n, m, i):
    p = Path("rushes") / ("%s%d-%04d.jpg" % (n, m, i))
    if not p.exists():
        raise FileNotFoundError(p)
    return cv.imread(str(p))


def ramp(x):
    x = max(0, min(1, x))
    return x * x * (3 - 2 * x)


def dissolve(im, alt, t):
    return cv.addWeighted(im, 1 - t, alt, t, 0)


def hero(m, trial=False):
    # Split a single continuous dolly at frame 36. No duplicated endpoints.
    for i in range(36, 108):
        yield read("opening", m, i)
    for name in web[:2] if trial else web:
        for i in range(72):
            yield read(name, m, i)
    for i in range(36):
        yield read("opening", m, i)


def brand():
    # Authentic, unmodified repository mark on a white field.
    logo = cv.imread(str(dest.parent / "assets/logo.png"), cv.IMREAD_COLOR)
    sheet = np.full((1080, 1920, 3), 255, "uint8")
    h, w = logo.shape[:2]
    w2 = 880
    h2 = round(h * w2 / w)
    x = (1920 - w2) // 2
    y = (1080 - h2) // 2
    sheet[y : y + h2, x : x + w2] = cv.resize(logo, (w2, h2), interpolation=cv.INTER_AREA)
    return sheet


def commercial():
    logo = brand()
    for n in beats:
        for i in range(108 if n in ["opening", "group"] else 72):
            im = caption(read(n, 0, i), n, i)
            if n == "group" and i >= 94:
                im = dissolve(im, logo, ramp((i - 94) / 15))
            yield im
    for i in range(72):
        yield logo


def export(frames, path, opts, audio=None):
    path = Path(path)
    first = next(frames)
    h, w = first.shape[:2]
    cmd = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-y",
        "-threads",
        "2",
        "-filter_threads",
        "1",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "bgr24",
        "-s",
        f"{w}x{h}",
        "-r",
        "24",
        "-i",
        "-",
    ]
    if audio:
        cmd += ["-i", audio, "-c:a", "aac", "-b:a", "224k", "-ar", "48000"]
    else:
        cmd += ["-an"]
    cmd += [
        "-vf",
        "scale=iw:ih:out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-g",
        "72",
        "-threads",
        "3",
    ] + opts
    if path.suffix == ".mp4":
        cmd += ["-movflags", "+faststart"]
    with sp.Popen(cmd + [str(path)], stdin=sp.PIPE) as enc:
        enc.stdin.write(first)
        for im in frames:
            enc.stdin.write(im)
        enc.stdin.close()
        if enc.wait():
            raise RuntimeError("encode failed")
    print(path, path.stat().st_size, flush=True)


def h264(q, speed="medium"):
    return ["-c:v", "libx264", "-preset", speed, "-crf", str(q), "-profile:v", "high"]


def vp9(q, speed="4"):
    return [
        "-c:v",
        "libvpx-vp9",
        "-row-mt",
        "1",
        "-tile-columns",
        "2",
        "-deadline",
        "good",
        "-cpu-used",
        speed,
        "-crf",
        str(q),
        "-b:v",
        "0",
    ]


def av1(q):
    return ["-c:v", "libsvtav1", "-preset", "8", "-crf", str(q), "-svtav1-params", "lp=3:tune=0"]


def asset(m):
    return dest / ("dusk-wide" if m == 1 else "dusk-compact")


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        if arg == "poster":
            for m in [1, 2]:
                cv.imwrite(
                    str(asset(m)) + ".webp", read("opening", m, 36), [cv.IMWRITE_WEBP_QUALITY, 88]
                )
            cv.imwrite("../qa/brand.png", brand())
        if arg == "trials":
            for q in (23, 26):
                export(hero(1, True), f"../qa/x{q}.mp4", h264(q, "fast"))
            for q in (32, 36):
                export(hero(1, True), f"../qa/v{q}.webm", vp9(q))
            export(hero(1, True), "../qa/a34.webm", av1(34))
        if arg == "full":
            export(commercial(), dest / "aztexnoqaz.mp4", h264(20), "mix.wav")
        if arg == "hero":
            for m in [2, 1]:
                export(hero(m), str(asset(m)) + ".mp4", h264(25))
                export(hero(m), str(asset(m)) + ".webm", av1(34))
