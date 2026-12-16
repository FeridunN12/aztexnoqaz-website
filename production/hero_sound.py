"""Loop the original score, with the six reveals aligned on downbeats at 3, 6, 9, 12, 15, 18 s."""

from pathlib import Path
import numpy as np
from scipy.io.wavfile import read, write
import subprocess as sp
import os

fs, mix = read("mix.wav")
assert fs == 48000 and mix.shape == (42 * fs, 2)
mix = mix.astype("float64") / (2**31)
cut = int(10.5 * fs)
period = int(22.5 * fs)
out = mix[cut : cut + period].copy()
# The tail of one C chord and the attack of another meet inside the plant shot.
lead, tail = int(0.54 * fs), int(0.81 * fs)
i = np.arange(-lead, tail)
theta = np.linspace(0, np.pi / 2, len(i))[:, None]
out[i] = mix[cut + period + i] * np.cos(theta) + mix[cut + i] * np.sin(theta)
assert abs(out).max() < 1
write("hero-score.wav", fs, out.astype("float32"))
dest = Path(os.getenv("SITE", "..")) / "film" / "dusk-score.m4a"
sp.run(
    [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        "hero-score.wav",
        "-c:a",
        "aac",
        "-b:a",
        "144k",
        "-movflags",
        "+faststart",
        str(dest),
    ],
    check=True,
)
print(dest, dest.stat().st_size)
