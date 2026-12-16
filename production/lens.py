"""Linear RGB film pipeline. All scenes are rendered from triangles for each exposure."""

import os, ctypes as ct, math, time, sys
import cv2 as cv, numpy as np

cv.setNumThreads(3)
lib = ct.CDLL("./cinema.so")
vp = ct.c_void_p
lib.draw.argtypes = [ct.c_int, ct.c_int, vp, vp, vp]
last = -1


def prepare(which):
    global last
    if which != last:
        print("scene", which, "triangles", lib.prepare(which), flush=True)
        last = which


def filmcurve(x):
    x = np.clip(x, 0, 20)
    return np.clip(
        np.power(x * (2.25 * x + 0.105) / (x * (2.16 * x + 0.54) + 0.232), 0.465) * 252 + 2, 1, 255
    )


levels = np.arange(65536, dtype=np.float32)
lut = filmcurve(levels / 5461).astype("uint8")


def scale(im, w, h):
    return cv.resize(im, (int(w), int(h)), interpolation=cv.INTER_LINEAR)


def blur(im, r):
    return cv.GaussianBlur(im, (0, 0), r)


def glass(im, depth, focus, iris, w, h):
    # Disk kernels at a series of radii, combined in linear light.
    r = np.minimum(np.abs(depth - focus) * iris / np.maximum(depth, 0.1), 13) * (w / 1500)
    r = cv.erode(r, cv.getStructuringElement(cv.MORPH_ELLIPSE, (9, 9)))
    r = blur(r, 3.8)
    low = scale(im, w // 2, h // 2)
    for lo, hi in [(0, 1.5), (1.5, 4.4), (4.4, 10), (10, 22)]:
        if hi == 1.5:
            b = blur(im, 0.82)
        else:
            rad = round(hi * 0.5)
            grid = np.arange(-rad, rad + 1)
            kernel = np.clip(rad + 0.28 - np.hypot(grid[:, None], grid[None, :]), 0, 1).astype(
                np.float32
            )
            if rad > 6:
                b = scale(blur(scale(low, w // 4, h // 4), 2.65), w, h)
            else:
                b = scale(cv.filter2D(low, -1, kernel / kernel.sum()), w, h)
        alpha = np.clip((r - lo) / (hi - lo), 0, 1).astype(np.float32)
        im = cv.blendLinear(im, b, 1 - alpha, alpha)
    return im


def flare(im, g, w, h):
    # Small optical blooms on visible practical emitters.
    a = np.zeros((h // 2, w // 2, 3), "f")
    if len(g):
        x = np.clip((g[:, 0] / 2).astype(int), 0, w // 2 - 1)
        y = np.clip((g[:, 1] / 2).astype(int), 0, h // 2 - 1)
        dx = (g[:, 0] / 2 - x)[:, None]
        dy = (g[:, 1] / 2 - y)[:, None]
        for i, j, r in [
            (0, 0, (1 - dx) * (1 - dy)),
            (1, 0, dx * (1 - dy)),
            (0, 1, (1 - dx) * dy),
            (1, 1, dx * dy),
        ]:
            np.add.at(
                a,
                ((y + j).clip(0, h // 2 - 1), (x + i).clip(0, w // 2 - 1)),
                g[:, 3:6] * r * np.minimum(28, 2.75 * (g[:, 2:3]) ** 1.5),
            )
        r = blur(a, 1.32)
        b = scale(a, w // 8, h // 8)
        r += scale(blur(b, 2.4) * 0.75 + blur(b, 8) * 0.61, w // 2, h // 2)
        im += scale(r, w, h)


def halos(im, w, h):
    a = scale(im, w // 4, h // 4)
    b = np.maximum(a - 0.58, 0)
    t = blur(b, 1.65) * 0.13 + blur(b, 5.8) * 0.16 + blur(a, 9.3) * 0.035
    im += scale(t, w, h)


def shoot(
    model,
    cam,
    target,
    lens,
    t=0.5,
    w=960,
    h=540,
    style=0,
    anchor=0.5,
    aa=1,
    exposure=0.71,
    focus=None,
    iris=0,
    quiet=False,
):
    prepare(model)
    f = time.monotonic()
    frame = np.empty((h, w, 4), "f")
    g = np.empty((16000, 6), "f")
    params = np.array([*cam, *target, 36 / lens, t, style, anchor, aa], "f")
    n = lib.draw(w, h, params.ctypes.data, frame.ctypes.data, g.ctypes.data)
    t0 = time.monotonic()
    z = frame[:, :, 3]
    im = frame[:, :, :3].copy()
    if not model:
        flare(im, g[:n], w, h)
    if iris:
        if focus is None:
            focus = np.linalg.norm(np.subtract(cam, target))
        im = glass(im, z, focus, iris, w, h)
    halos(im, w, h)
    vg = np.linspace(-1, 1, w, dtype="f") ** 2 + np.linspace(-1, 1, h, dtype="f")[:, None] ** 2
    im *= ((1 - 0.20 * vg) * exposure)[:, :, None]
    a = lut[np.minimum(65535, np.maximum(0, im * 5461)).astype(np.uint16)]
    if not quiet:
        print("shade %.3fs finish %.3fs glows %d" % (t0 - f, time.monotonic() - t0, n), flush=True)
    return cv.cvtColor(a, cv.COLOR_RGB2BGR)


if __name__ == "__main__":
    for i, (cam, target, mm) in enumerate(
        [
            ((0, -54, 5), (0, 0, 13), 29),
            ((1, -48, 8), (3, 0, 13), 27),
            ((10, -38, 3), (12, 0, 13), 24),
        ]
    ):
        a = shoot(0, cam, target, mm, w=1280, h=720, aa=3, exposure=0.58)
        cv.imwrite("../qa/test%d.jpg" % i, a)
