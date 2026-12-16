from opening import *

# Each take moves between optical centres with separately directed focus.
# [id, eye A/B, aim A/B, lens mm, exposure, iris strength, focus compensation A/B]
plan = {
    "egv": (
        5,
        (-313, -198, 150),
        (-143, -373, 125),
        (-5, 0, 54),
        (1, 0, 56),
        48,
        0.63,
        15,
        -26,
        -17,
    ),
    "flange": (
        6,
        (-320, -161, 287),
        (-267, -274, 193),
        (-142, -26, 153),
        (-118, -29, 115),
        69,
        0.59,
        36,
        -10,
        -20,
    ),
    "ball": (
        6,
        (-586, -881, 388),
        (-268, -1021, 339),
        (37, 0, 133),
        (68, 0, 136),
        49,
        0.67,
        12,
        -95,
        -36,
    ),
    "group": (
        7,
        (-100, -1003, 323),
        (137, -1100, 251),
        (-2, 0, 90),
        (0, 0, 90),
        46,
        0.69,
        15,
        -34,
        -29,
    ),
    "socket": (
        2,
        (-187, -121, 294),
        (-102, -200, 276),
        (-64, -1, 233),
        (-57, -16, 227),
        75,
        0.405,
        61,
        -13,
        -2,
    ),
    "meter": (
        2,
        (316, -771, 260),
        (93, -776, 231),
        (0, -22, 121),
        (-8, -20, 121),
        50,
        0.65,
        19,
        -63,
        -65,
    ),
    "plumkey": (
        3,
        (-172, -195, 118),
        (-94, -244, 98),
        (-19, -42, 78),
        (-2, -42, 90),
        74,
        0.72,
        52,
        -7,
        0,
    ),
    "mac": (
        3,
        (-361, -656, 219),
        (-126, -696, 157),
        (-6, 0, 105),
        (-3, 0, 105),
        54,
        0.75,
        16,
        -42,
        -37,
    ),
    "ek": (
        4,
        (110, -570, 203),
        (290, -680, 180),
        (-9, -32, 95),
        (2, 0, 95),
        52,
        0.76,
        13,
        -13,
        -61,
    ),
    "union": (
        1,
        (40, -168, 87),
        (109, -196, 106),
        (2, -39, 57),
        (15, -31, 68),
        69,
        0.58,
        54,
        -7,
        4,
    ),
    "reg": (
        1,
        (462, -542, 230),
        (242, -751, 251),
        (24, 0, 95),
        (20, 0, 95),
        61,
        0.63,
        14,
        -37,
        -18,
    ),
}


def interp(a, b, t):
    return np.array(a) * (1 - t) + np.array(b) * t


def take(name, t, mode=0, preview=0):
    model, p, q, a, b, lens, exp, iris, fa, fb = plan[name]
    t = 0.55 * t + 0.45 * t * t * (3 - 2 * t)
    pos = interp(p, q, t)
    aim = interp(a, b, t)
    anchor = 0.5
    if mode == 1:
        lens *= 0.754
        anchor = 0.738
    if mode == 2:
        lens *= 1.065
        anchor = 0.511
    w, h = [(1920, 1080), (1536, 768), (720, 536)][mode]
    aa = [2, 2, 2][mode]
    if preview:
        w, h, aa = (896, 504, 1) if mode == 0 else (768, 384, 1) if mode == 1 else (540, 402, 1)
    adj = interp(fa, fb, min(1, max(0, (t - 0.12) * 1.28)))
    frame = shoot(
        model,
        pos,
        aim,
        lens,
        t,
        w,
        h,
        anchor=anchor,
        aa=aa,
        iris=iris,
        focus=np.linalg.norm(aim - pos) + adj,
        exposure=exp,
        quiet=True,
    )
    return np.clip((frame.astype("float32") - 19) * 1.057 + 16, 0, 255).astype("uint8")


def inspect(names):
    for n in names:
        ims = [take(n, t, m, 1) for m, t in [(0, 0.04), (0, 0.93), (1, 0.5), (2, 0.5)]]
        doc = np.vstack(
            [
                np.hstack([cv.resize(i, (624, 351), interpolation=cv.INTER_AREA) for i in ims[:2]]),
                np.hstack([cv.resize(ims[2], (746, 373)), cv.resize(ims[3], (502, 373))]),
            ]
        )
        cv.imwrite("../qa/shot-" + n + ".jpg", doc, [cv.IMWRITE_JPEG_QUALITY, 96])


def roll(names):
    for n in names:
        for m in (
            [0] if n in ["union", "socket", "plumkey", "flange", "cast", "group"] else [0, 1, 2]
        ):
            duration = 108 if n == "group" else 72
            for i in range(duration):
                if i % 18 == 0:
                    print(n, m, i, time.ctime(), flush=True)
                write(n + str(m), i, take(n, i / duration, m))


if __name__ == "__main__":
    (inspect if sys.argv[1] == "inspect" else roll)(sys.argv[2:])
