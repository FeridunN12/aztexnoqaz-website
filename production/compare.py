"""Measure five candidate encodes against identical source frames."""

import numpy as np
from pathlib import Path
import cv2 as cv
from edit import hero


def stats(f):
    v = cv.VideoCapture(str(f))
    all = []
    for i, im in enumerate(hero(1, True)):
        if i % 7:
            v.grab()
            continue
        ok, ref = v.read()
        if not ok:
            raise RuntimeError(f)

        # Local luma SSIM, 8x8 blocks, sampling every seventh frame.
        def blocks(a):
            return (
                cv.cvtColor(a, cv.COLOR_BGR2GRAY)
                .astype("float32")
                .reshape(96, 8, 192, 8)
                .transpose(0, 2, 1, 3)
                .reshape(-1, 64)
            )

        a, b = blocks(im), blocks(ref)
        x, y = a.mean(1), b.mean(1)
        ex, ey = a - x[:, None], b - y[:, None]
        s = (
            (2 * x * y + 6.5025)
            * (2 * (ex * ey).mean(1) + 58.5225)
            / ((x * x + y * y + 6.5025) * ((ex * ex + ey * ey).mean(1) + 58.5225))
        )
        all.append(s.mean())
    print(f, f.stat().st_size, len(all), round(float(np.mean(all)), 5), flush=True)


for path in ["x23.mp4", "x26.mp4", "v32.webm", "v36.webm", "a34.webm"]:
    stats(Path("../qa") / path)
