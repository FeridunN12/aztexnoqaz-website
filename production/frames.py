"""Decode every delivery frame, inspect all cuts and compare adjacent frames."""

import numpy as np, cv2 as cv, sys, os, json, subprocess as sp
from pathlib import Path

out = Path(os.environ.get("QA_DIR", "qa"))
out.mkdir(exist_ok=True)


def inspect(path):
    path = Path(path)
    info = json.loads(
        sp.check_output(
            ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)]
        )
    )
    hero = path.stem.startswith("dusk-")
    full = not hero
    cuts = ([108 + 72 * i for i in range(11)] + [936]) if full else [72 * i for i in range(1, 8)]
    count = 1008 if full else 540
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    assert v["r_frame_rate"] == "24/1" and v["pix_fmt"] == "yuv420p"
    assert [s["codec_name"] for s in info["streams"] if s["codec_type"] == "audio"] == (
        ["aac"] if full else []
    )
    assert abs(float(info["format"]["duration"]) - count / 24) < 0.05
    if path.suffix == ".mp4":
        b = path.read_bytes()
        assert 0 < b.find(b"moov") < b.find(b"mdat")
    w = 320 if v["width"] > v["height"] else 208
    h = round(w * v["height"] / v["width"])
    cmd = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-threads",
        "2",
        "-filter_threads",
        "1",
        "-i",
        str(path),
        "-map",
        "0:v",
        "-vf",
        f"scale={w}:{h}:in_color_matrix=bt709:flags=area",
        "-pix_fmt",
        "bgr24",
        "-f",
        "rawvideo",
        "-",
    ]
    stem = path.name.replace(".", "-")
    a = np.frombuffer(sp.check_output(cmd), np.uint8).reshape(-1, h, w, 3)
    assert len(a) == count and a.mean((1, 2, 3)).min() > 5

    def delta(i):
        return np.mean(cv.absdiff(a[i], a[i - 1]))

    d = np.array([delta(i) for i in range(count)])
    reg = np.array([i for i in range(1, count) if i not in cuts and (hero or i < 923)])
    print(
        path.name,
        path.stat().st_size,
        v["codec_name"],
        v["width"],
        v["height"],
        count,
        "duration",
        info["format"]["duration"],
        "max in shot",
        round(float(d[reg].max()), 2),
        "at",
        reg[np.argmax(d[reg])],
        "seam[-1,0,1]",
        d[[-1, 0, 1]].round(2),
        "cuts",
        d[cuts].round(1),
        flush=True,
    )

    def sheet(indices, n, name, k=1):
        rows = []
        for i in range(0, len(indices), n):
            ims = [a[j] for j in indices[i : i + n]]
            while len(ims) < n:
                ims.append(np.zeros_like(ims[0]))
            rows.append(np.hstack(ims))
        img = np.vstack(rows)
        if k != 1:
            img = cv.resize(img, None, fx=k, fy=k, interpolation=cv.INTER_AREA)
        cv.imwrite(str(out / (stem + "-" + name + ".jpg")), img, [cv.IMWRITE_JPEG_QUALITY, 92])

    sheet(
        [j % count for i in (cuts + ([] if full else [0])) for j in range(i - 2, i + 2)],
        4,
        "cuts",
        0.74,
    )
    sheet(list(range(12, count, 24)), 5 if hero else 6, "reel", 0.82 if w > h else 0.68)
    if path.stem == "aztexnoqaz" or hero and path.suffix == ".webm":
        for j in range(0, count, 252):
            sheet(list(range(j, min(count, j + 252), 4)), 7, "take" + str(j), 0.55)


for file in sys.argv[1:]:
    inspect(file)
