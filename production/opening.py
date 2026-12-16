import os
from lens import *
from pathlib import Path

Path("rushes").mkdir(exist_ok=True)


def write(name, i, frame):
    cv.imwrite(
        "rushes/%s-%04d.jpg" % (name, i),
        frame,
        [
            cv.IMWRITE_JPEG_QUALITY,
            97,
            cv.IMWRITE_JPEG_SAMPLING_FACTOR,
            cv.IMWRITE_JPEG_SAMPLING_FACTOR_444,
        ],
    )


def aperture(t, mode=0, preview=False):
    start = np.array([0.5, -52.7, 5.3])
    stop = np.array([5.1, -48.3, 6.6])
    target0 = np.array([-0.65, 0, 13.3])
    target1 = np.array([1.37, 0, 13.84])
    size = [(1920, 1080), (1536, 768), (720, 536)][mode]
    lens = [27.8, 24.3, 34.8][mode]
    if mode == 1:
        target0[0] -= 3.4
        target1[0] -= 3.4
        target0[2] += 1.45
        target1[2] += 1.45
    if mode == 2:
        start[0] += 5.5
        stop[0] += 5.5
        target0[0] += 14.4
        target1[0] += 14.4
    if preview:
        size = tuple(x // 2 for x in size)
    s = t * (0.96 + 0.04 * t)
    im = shoot(
        0,
        start + (stop - start) * s,
        target0 + (target1 - target0) * s,
        lens,
        w=size[0],
        h=size[1],
        aa=2 if preview else [4, 4, 3][mode],
        exposure=0.52,
        quiet=True,
    )
    return cv.convertScaleAbs(im, alpha=1.09, beta=-6)


if __name__ == "__main__":
    for mode in [1, 0, 2]:
        for i in range(108):
            if i % 12 == 0:
                print(mode, i, time.ctime(), flush=True)
            write("opening" + str(mode), i, aperture(i / 108, mode))
