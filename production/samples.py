from lens import *


def test(i, cam, target, lens=62, exp=0.65, style=0, iris=12, of=0, w=960, scene=1, aa=2):
    f = np.linalg.norm(np.subtract(target, cam)) + of
    im = shoot(
        scene,
        cam,
        target,
        lens,
        w=w,
        h=w * 9 // 16,
        aa=aa,
        exposure=exp,
        style=style,
        iris=iris,
        focus=f,
    )
    cv.imwrite("../qa/" + i + ".jpg", im, [cv.IMWRITE_JPEG_QUALITY, 96])


if __name__ == "__main__":
    for i in range(3):
        test("erg" + str(i), (267, -430, 222), (16, 0, 96), 66, 0.655, i, 20, -28)
    test("erg3", (71, -183, 93), (3, -38, 61), 64, 0.64, 0, 58, -8, 1280, 1, 3)
