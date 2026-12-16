"""Still Works | original score and Foley for the 42 second edit.
48 kHz stereo. No samples, soundfonts, recordings, external synths or services.
"""

import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.io.wavfile import write
from math import pi
import os

rng = np.random.default_rng(140617)
fs = 48000
beat = 0.75
tau = 2 * pi
length = 42
N = fs * length
clock = np.arange(N) / fs


def noise(n):
    return rng.standard_normal(n)


def time(d):
    return np.arange(int(d * fs)) / fs


def hz(n):
    return 440 * 2 ** ((n - 69) / 12)


def wave(cycles):
    return np.sin(tau * cycles)


def envelope(t, attack, tail):
    a = np.minimum(1, t / attack)
    b = np.minimum(1, (t[-1] - t) / tail)
    return (0.5 - 0.5 * np.cos(pi * a)) * (0.5 - 0.5 * np.cos(pi * b))


def filt(x, cutoff, mode="lowpass", order=2):
    return sosfilt(butter(order, cutoff, fs=fs, btype=mode, output="sos"), x, axis=0)


dry = np.zeros((N, 2))
aux = dry.copy()


def add(start, x, amp=1, pan=0, send=0.25):
    a = round(start * fs)
    b = min(a + len(x), N)
    if b <= 0 or a >= b:
        return
    l = max(0, -a)
    a = max(0, a)
    s = x[l : l + b - a] * amp
    if s.ndim == 1:
        s = s[:, None] * np.sqrt([0.5 - 0.5 * pan, 0.5 + 0.5 * pan])
    dry[a:b] += s
    aux[a:b] += s * send


def wash(start, notes, dur, amp, bright=0):
    t = time(dur + 1.32)
    for i, n in enumerate(notes):
        f = hz(n)
        u = wave(rng.uniform(0.092, 0.18) * t + rng.random()) * 0.003
        env = envelope(t, 0.96 if dur > 2.9 else 0.52, 1.58) * (
            0.83 + 0.17 * wave(t * 0.24 + i * 0.2)
        )
        for j, spread in enumerate([-0.78, 0.12, 0.76]):
            p = (
                f * t * (1 + (j - 1) * 0.0019)
                + u
                + (0.031 + bright * 0.012) * wave(t * (0.39 + j * 0.048) + i * 0.12)
            )
            x = 0
            for k in range(1, 7):
                phase = rng.random()
                v = wave(p * k + phase)
                x = x + v * (1 / k ** (1.38 - bright * 0.16)) * np.exp(-k * f / 2650.0) * (
                    1 + (0.09 if k > 2 else 0.025) * wave(t * 0.37 + phase)
                )
            add(start - 0.61 + (0.052 * j + 0.029 * i), x * env, amp * 0.212, spread, 0.67)


def bass(start, n, dur, amp):
    t = time(dur + 0.55)
    p = t * hz(n)
    a = wave(p + 0.015 * wave(t * 0.5)) + 0.26 * wave(p * 2) + 0.087 * wave(p * 3 + 0.07)
    add(start - 0.08, a * envelope(t, 0.26, 0.65), amp, 0, 0.048)


def hammer(start, n, v, pan=0, dur=3.65, soft=0.85):
    t = time(dur)
    f = hz(n)
    x = 0
    for h, s in enumerate([1, 0.49, 0.263, 0.164, 0.1, 0.041, 0.046, 0.023, 0.02], 1):
        ph = f * (h + 0.000148 * h**3) * t
        a = np.exp(-(1.44 + h * 0.26) * t * (f / 470) ** 0.3)
        x += s * a * soft**h * (0.67 * wave(ph) + 0.33 * wave(ph * 1.00186))
    air = filt(noise(len(t)), [380, min(9000, f * 7)], "bandpass")
    x += 0.062 * air * np.exp(-t * 45)
    x *= envelope(t, 0.006, 0.42)
    add(start, x, v, pan, 0.55)
    add(start + 0.375, x, v * 0.16, -pan, 0.56)


def chime(start, n, amp, pos):
    t = time(3.65)
    f = hz(n)
    x = wave(f * t + 0.53 * np.exp(-10 * t) * wave(t * f * 2.01)) * np.exp(-1.51 * t)
    for r, a in [(2.002, 0.272), (4.06, 0.153), (6.16, 0.128), (8.44, 0.084)]:
        x += wave(f * r * t) * a * np.exp(-t * r * 1.54)
    add(start, x * envelope(t, 0.0016, 0.65), amp, pos, 0.64)


def pulse(start, amp):
    t = time(0.72)
    p = t * 49 + 2.42 * (1 - np.exp(-t * 32))
    body = wave(p) * np.exp(-t * 7.7) + 0.21 * wave(p * 2) * np.exp(-t * 15)
    hit = filt(noise(len(t)), 1100) * 0.35 * np.exp(-t * 68)
    add(start, (body + hit) * envelope(t, 0.002, 0.1), amp, 0, 0.08)


def tick(start, v, pan, pitch):
    t = time(0.31)
    n = filt(noise(len(t)), [1350, 8800], "bandpass")
    x = n * 0.49 * np.exp(-t * 98)
    for i, r in enumerate([1, 1.503, 2.77, 3.54, 5.88]):
        x += wave(pitch * r * t) * np.exp(-t * (44 + i * 22)) / (2 + i)
    add(start, x * envelope(t, 0.0009, 0.03), v, pan, 0.32)


def metal(start, pitch, v, pan):
    # Damped, inharmonic resonator struck twice, plus low contact and high attack.
    t = time(1.68)
    x = 0
    for i, r in enumerate([1, 1.42, 2.67, 3.95, 5.46, 7.77, 8.48, 10.923, 13.964]):
        x += wave(pitch * r * t + rng.random()) * np.exp(-t * (6.85 + r * 0.69)) / (1 + i * 0.36)
    x += filt(noise(len(t)), 6800) * 2 * np.exp(-68 * t) + wave(
        89 * t + 0.18 * wave(9 * t)
    ) * 1.12 * np.exp(-22 * t)
    x *= envelope(t, 0.00078, 0.49)
    add(start, x, v * 1.14, pan, 0.48)
    add(start + 0.049, x, v * 0.23, pan - 0.17, 0.225)


def rise(end, d, v, pan):
    t = time(d)
    x = noise(len(t))
    env = (t / d) ** 2.4 * envelope(t, 0.2, 0.11)
    x = filt(x, [165, 1640], "bandpass") * 0.92 + filt(x, 310) * 1.1
    add(end - d + 0.036, x * env, v, pan, 0.5)


# Far-off machinery enters under the first shot and returns quietly under the logo.
for pos in [-0.82, 0.82]:
    a = time(8)
    hum = (
        filt(noise(len(a)), [53, 242], "bandpass")
        + 0.065 * wave(a * 73.42 + 0.028 * wave(0.35 * a))
        + 0.024 * wave(a * 220 + 0.4 * wave(0.5 * a))
    )
    add(-0.08, hum * envelope(a, 0.85, 3.6), 0.61, pos, 0.28)
    add(34.15, hum * envelope(a, 2.5, 2.81), 0.27, pos, 0.46)
# Sustained string choir over a measured bass line, with a major resolution.
changes = [
    (0, 38, [45, 50, 53, 60, 64, 69]),
    (4.5, 34, [46, 53, 57, 60, 65]),
    (7.5, 41, [48, 53, 57, 60, 67]),
    (10.5, 36, [48, 55, 60, 62, 64]),
    (13.5, 31, [46, 50, 55, 57, 62]),
    (16.5, 34, [46, 53, 57, 60, 65]),
    (19.5, 38, [45, 50, 53, 57, 64]),
    (22.5, 36, [48, 52, 55, 60, 62]),
    (25.5, 31, [46, 50, 53, 57, 62]),
    (28.5, 34, [46, 53, 57, 60, 65]),
    (31.5, 36, [48, 53, 55, 60, 64]),
    (34.5, 38, [45, 50, 57, 62, 64]),
    (37.5, 33, [45, 52, 57, 62, 64]),
    (39, 38, [45, 50, 54, 57, 64, 69]),
]
for i, (s, root, notes) in enumerate(changes):
    dur = (changes[i + 1][0] if i < len(changes) - 1 else length) - s
    env = np.interp(
        s,
        [0, 4.5, 13.5, 19.5, 28.5, 34.5, 37.5, 39],
        [0.85, 0.86, 1.08, 0.96, 1.18, 1.21, 0.67, 1.02],
    )
    wash(s, notes, dur, 0.164 * env, env)
    bass(s, root, dur, 0.268 * env)
    if 1 <= i <= 11:
        multiple = 0.77 if i in (1, 2, 6, 7) else 1
        for k, index in enumerate([1, 3, 2, 4, 0, 3, 2, 3]):
            if i < 4 and k % 2:
                continue
            if i == 11 and k > 3:
                continue
            note = notes[index] + (12 if k % 2 else 0)
            hammer(
                s + k * beat / 2 + rng.uniform(-0.006, 0.008),
                note,
                0.085 * multiple * (1 if k % 3 == 0 else 0.54),
                (-1) ** k * 0.41,
                1.18,
                0.79,
            )
        for off, gain in [(0, 1), (2, 0.6), (3.5, 0.23)]:
            if off == 3.5 and i < 4:
                continue
            pulse(s + off * beat, 0.375 * gain * multiple)
        if i > 2:
            for j in [1, 3, 4, 6, 7, 9, 11, 14, 15]:
                tick(
                    s + j * beat / 4,
                    0.027 if j not in (4, 11) else 0.064,
                    rng.uniform(-0.62, 0.62),
                    rng.uniform(500, 1560),
                )
        if i in [3, 5, 8, 9, 10]:
            for k in [0, 1.5, 2.5]:
                at = s + beat * k
                t = time(0.91)
                a = hz(root + 12) * t
                add(
                    at,
                    (wave(a) + 0.48 * wave(2 * a) + 0.24 * wave(3 * a))
                    * envelope(t, 0.072, 0.63)
                    * np.exp(-t * 1.4),
                    0.123,
                    0,
                    0.19,
                )
# The motif uses different voicings on each return.
for t, n, v in [
    (1.5, 69, 0.15),
    (2.625, 76, 0.12),
    (3, 72, 0.107),
    (4.5, 65, 0.135),
    (6.75, 69, 0.127),
    (7.5, 72, 0.155),
    (8.625, 76, 0.128),
    (9.75, 77, 0.105),
    (10.5, 74, 0.15),
    (12.75, 67, 0.084),
    (13.5, 69, 0.122),
    (15, 70, 0.084),
    (16.5, 72, 0.148),
    (17.625, 69, 0.1),
    (18, 65, 0.1),
    (19.5, 64, 0.094),
    (21, 69, 0.11),
    (22.5, 67, 0.138),
    (24, 74, 0.13),
    (24.75, 76, 0.12),
    (25.5, 77, 0.165),
    (27, 81, 0.128),
    (28.125, 79, 0.1),
    (28.5, 77, 0.125),
    (30, 72, 0.128),
    (31.5, 76, 0.14),
    (33, 74, 0.105),
    (34.5, 69, 0.16),
    (35.625, 76, 0.143),
    (36, 74, 0.125),
    (37.5, 69, 0.09),
    (38.25, 64, 0.095),
    (39, 62, 0.162),
    (39.03, 69, 0.122),
    (39.08, 78, 0.071),
]:
    hammer(t, n, v, rng.uniform(-0.33, 0.33))
for s, n in [
    (1.5, 81),
    (7.5, 84),
    (13.5, 81),
    (19.5, 76),
    (22.5, 79),
    (28.5, 89),
    (34.5, 81),
    (39.03, 81),
]:
    chime(s, n, 0.045, 0.36)
for s, p, v, pan in [
    (4.5, 298, 0.097, -0.29),
    (7.5, 174, 0.063, 0.17),
    (10.5, 390, 0.072, -0.42),
    (13.5, 204, 0.061, 0.16),
    (16.5, 567, 0.035, -0.09),
    (19.5, 372, 0.053, 0.27),
    (22.5, 414, 0.046, -0.25),
    (25.5, 248, 0.098, -0.48),
    (28.5, 137, 0.09, 0.38),
    (31.5, 161, 0.061, 0.28),
    (34.5, 212, 0.084, 0.03),
]:
    metal(s, p, v, pan)
    for j in range(6):
        tick(s - 0.21 + j * 0.032, 0.035 * (0.54 + 0.1 * j), pan, 900 - j * 60)
for i, t in enumerate([4.5, 7.5, 13.5, 16.5, 22.5, 25.5, 28.5, 34.5, 39]):
    rise(
        t,
        [1.16, 0.52, 0.71, 1.14, 0.79, 1.42, 0.65, 2.4, 1.93][i],
        [0.22, 0.07, 0.095, 0.15, 0.085, 0.19, 0.05, 0.22, 0.097][i],
        (-1) ** i * 0.42,
    )
# Synthetic early reflections and an exponentially damped stereo tail.
for ch in range(2):
    t = time(2.84)
    tail = (
        filt(noise(len(t)), [245, 6400], "bandpass") * np.exp(-t * 3.3) * envelope(t, 0.078, 0.54)
    )
    tail /= np.linalg.norm(tail)
    for j in range(9):
        tail[int(fs * rng.uniform(0.028, 0.114))] += 0.066
    dry[:, ch] += 0.51 * oaconvolve(aux[:, ch], tail)[:N]
x = filt(dry, 32, "highpass", 3)
x = np.tanh(0.98 * x) * envelope(clock, 0.45, 2.21)[:, None]
write("raw.wav", fs, x.astype("float32"))
