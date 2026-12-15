"""No Mirrors Allowed — Part 1 sound design. Everything synthesised here (no samples).
Series sound: a slightly-out-of-tune music box (E minor) over a low cold drone. Mirror moments get glassy tones."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import SR, Mix, boom, chime, click, creak, drone, footstep, heartbeat, lowpass_fast, pop, riser, sting, t_, thunder, tick, whoosh  # noqa: E402

rng = np.random.default_rng(41)
durs = [float(x) for x in (HERE / "durations.txt").read_text().split(",")]
meta = json.loads((HERE / "lines.json").read_text())
gaps = []
for l in (HERE / "script.txt").read_text().splitlines():
    if l.strip():
        m = [p for p in l.replace("{", " ").replace("}", " ").split() if p.startswith("gap=")]
        gaps.append(float(m[0][4:]) if m else 0.15)
ST = np.concatenate([[0], np.cumsum(durs)[:-1]])
END = float(sum(durs))
BLACK, ENDC = 1.2, 2.4
TOTAL = END + BLACK + ENDC


def word_time(i, prefix):
    """Same caption timing rule as engine.js."""
    cap = meta[i]["caption"]
    ws = [w.replace("*", "") for w in cap.split()]
    wt = [len(w) + 2 for w in ws]
    span = max(0.3, durs[i] - gaps[i] - 0.22)
    t = ST[i] + 0.08
    for w, k in zip(ws, wt):
        if w.lower().startswith(prefix):
            return float(t)
        t += span * k / sum(wt)
    return float(ST[i])


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------- instruments ----------
def musicbox(f, d=1.8, detune=0.0):
    t = t_(d)
    f = f * (1 + detune)
    x = sum(a * np.sin(2 * np.pi * f * h * t + h) * np.exp(-t * (3.2 + h * 2.2)) for h, a in [(1, 1), (3.0, .22), (5.4, .08), (2.0, .12)])
    x *= 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t)
    return x * np.minimum(1, t / 0.002)


def glass(f, d=2.5):
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) for r, a in [(1, 1), (2.76, .5), (5.4, .25), (8.93, .12)]) * np.exp(-t * 1.4)
    return x * np.minimum(1, t / 0.01) * (1 + 0.3 * np.sin(2 * np.pi * 4.3 * t))


def hum(d, f=98.0):
    t = t_(d)
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t) + 0.25 * np.sin(2 * np.pi * f * 3.02 * t)) * trem
    a = min(0.4, d / 3)
    return x * np.clip(np.minimum(t / a, (d - t) / a), 0, 1) / 1.7


def knock(d=0.35):
    t = t_(d)
    n = lowpass_fast(rng.standard_normal(len(t)), 900) * np.exp(-t * 40)
    th = np.sin(2 * np.pi * (140 * np.exp(-t * 8) + 60) * t) * np.exp(-t * 22)
    return (n * 1.4 + th) * 0.8


def tone(f, d):
    t = t_(d)
    a = min(0.3, d / 4)
    return np.sin(2 * np.pi * f * t) * np.clip(np.minimum(t / a, (d - t) / a), 0, 1)


def rev(x):
    return x[::-1].copy()


def sub(d, f=41.0):
    t = t_(d)
    a = min(0.8, d / 3)
    return np.sin(2 * np.pi * f * t) * np.clip(np.minimum(t / a, (d - t) / a), 0, 1)


# lullaby (E minor), 4 bars of 3/4, music box with a slight drift out of tune
MEL = [76, 79, 83, 81, 79, 76, 74, 76, 78, 79, 78, 74, 76, 79, 83, 86, 84, 83, 81, 79, 78, 76, -1, -1]
BASS = [52, 48, 50, 47]


def lullaby(m, t0, t1, bpm=96, g=-14, drift=0.0, oct_=0):
    beat = 60 / bpm
    k, t = 0, t0
    while t < t1 - 0.05:
        n = MEL[k % len(MEL)]
        if n > 0:
            m.add(musicbox(mtof(n + oct_), 1.6, detune=drift * rng.uniform(-1, 1)), t, g)
        if k % 3 == 0:
            m.add(musicbox(mtof(BASS[(k // 6) % 4] + oct_), 2.2) * 0.8, t, g - 6)
        k += 1
        t += beat


mus, fx = Mix(TOTAL), Mix(TOTAL)

# ---- bed: cold drone under the whole story ----
mus.add(drone(END + 1.0, 41.2) * 0.9, 0, -15)

# 0 hook
fx.add(sub(1.7, 36), 0, -10)
fx.add(click(), ST[0] + 0.25, -18)
fx.add(glass(mtof(91), 1.4), ST[0] + 1.05, -16)
fx.add(rev(whoosh(0.9, True)), ST[1] - 0.85, -12)
fx.add(boom(1.6, 60), ST[1], -12)
# 1–5 town: the lullaby
lullaby(mus, ST[1] + 0.1, ST[6] - 0.15, g=-15)
for i in range(3):
    fx.add(footstep(0.4, 0.4), ST[1] + 0.4 + i * 0.45, -26)
fx.add(glass(mtof(84), 1.0), word_time(2, "frosted"), -22)
fx.add(pop(), word_time(2, "wooden") + 0.05, -16)
fx.add(musicbox(mtof(88), 0.8), word_time(3, "blanket"), -18)
for i in range(3):  # quacks
    tq = ST[4] + 0.2 + i * 0.22
    q = np.sin(2 * np.pi * (650 + 120 * np.sin(np.linspace(0, 9, int(0.12 * SR)))) * t_(0.12)) * np.exp(-t_(0.12) * 14)
    fx.add(np.sign(q) * np.abs(q) ** 0.6, tq, -22)
fx.add(whoosh(0.5, False), ST[5] + 0.9, -18)  # heads turn
fx.add(tone(mtof(64), 1.2) * 0.6, ST[5] + 0.95, -22)
# 6 the rule + thunder
fx.add(riser(1.6), ST[6] - 0.2, -18)
fx.add(thunder(3.0), word_time(6, "after"), -6)
fx.add(boom(2.0, 45), word_time(6, "after"), -9)
# 7–8 Arlo + Mom: lighter, plucky
lullaby(mus, ST[7] + 0.15, ST[9] - 0.1, bpm=112, g=-17, oct_=12)
fx.add(pop(), word_time(7, "arlo"), -20)
fx.add(musicbox(mtof(72), 0.6), word_time(7, "never") - 0.05, -18)
fx.add(tick(0.06, 2600), word_time(8, "nose"), -16)
fx.add(musicbox(mtof(67), 0.9, 0.03), word_time(8, "word"), -18)
# 9 the attic hums
fx.add(hum(durs[9] + durs[10] + 0.5, 98), word_time(9, "attic") - 0.2, -13)
# 10–12 climbing up, the sheet
fx.add(creak(0.9), ST[10] + 0.05, -10)
fx.add(creak(0.9), ST[10] + 0.7, -14)
fx.add(click(), ST[10] + 0.2, -16)  # torch on
for i in range(3):
    fx.add(footstep(0.45, 0.6), ST[11] + 0.15 + i * 0.4, -18)
fx.add(riser(durs[11] + 0.3), ST[11], -14)
fx.add(rev(whoosh(0.8, True)), ST[12] - 0.2, -10)
fx.add(boom(2.6, 55), word_time(12, "mirror"), -8)
fx.add(glass(mtof(88), 3.0), word_time(12, "mirror"), -12)
fx.add(glass(mtof(95), 3.0), word_time(12, "mirror") + 0.02, -16)
# 13–15 sync: sweet and silly
lullaby(mus, ST[13] + 0.1, ST[16] - 0.05, bpm=120, g=-18, oct_=12)
fx.add(pop(), ST[14] + 0.1, -18)
fx.add(pop(), word_time(14, "it") + 0.05, -18)
fx.add(tick(0.06, 2000), ST[15] + 0.25, -16)
fx.add(tick(0.06, 2000), word_time(15, "so") + 0.05, -16)
# 16–21 the late blink
fx.add(click(), ST[16] + 0.25, -12)
mus.buf *= mus.duck(ST[16], ST[22], -40, 0.3)
fx.add(heartbeat(0.6), ST[17] + 0.05, -6)
fx.add(heartbeat(0.6), ST[17] + 0.55, -6)
fx.add(tone(4800, durs[18] + 0.3) * 0.25, ST[18], -24)   # tinnitus
fx.add(sub(durs[18] + durs[19], 33), ST[18], -10)
fx.add(click(), ST[19] + 0.3, -10)
fx.add(glass(mtof(90), 1.5) * 0.7, ST[19] + 0.32, -16)
for k, n in enumerate([83, 81, 79, 75]):  # the smile: a music box going wrong
    fx.add(musicbox(mtof(n), 1.6, detune=0.03 * k), word_time(20, "smiled") + k * 0.2, -14)
fx.add(sting(2.5), ST[21] - 0.05, -10)
fx.add(rev(glass(mtof(76), 1.6)), ST[21] - 1.55, -14)
fx.add(sub(2.4, 30), ST[21], -8)
# 22 clocks
for k in range(int((word_time(22, "stopped") - ST[22]) / 0.18)):
    fx.add(tick(0.05, 3400 - (k % 2) * 900), ST[22] + k * 0.18, -16)
fx.add(boom(2.2, 42), word_time(22, "stopped"), -8)
fx.add(glass(mtof(67), 2.0) * 0.8, word_time(22, "stopped"), -14)
# 23 knocks
for k in range(7):
    fx.add(knock(), ST[23] + 0.4 + k * 0.23 + rng.uniform(0, 0.08), -14 - (k % 3) * 2)
kt = word_time(23, "knocked")
for k in range(3):
    fx.add(knock(0.4) * 1.3, kt + k * 0.17, -5)
# 24 loop: the hook again
fx.add(rev(whoosh(0.7, True)), ST[24] - 0.6, -12)
fx.add(sub(1.7, 36), ST[24], -10)
fx.add(glass(mtof(91), 1.4), ST[24] + 1.05 * durs[24] / durs[0], -16)
# 25 the phone screen line
lullaby(mus, ST[25] + 0.05, END + 0.4, bpm=80, g=-16, drift=0.035)
mus.add(drone(durs[25] + 1.5, 38.9) * 0.9, ST[25], -14)
fx.add(riser(durs[25]), ST[25], -14)
fx.add(glass(mtof(96), 2.0), word_time(25, "mirror"), -14)
# black: almost silence (you see yourself), one soft heartbeat
fx.add(heartbeat(0.6), END + 0.35, -14)
# end card
fx.add(boom(1.8, 50), END + BLACK, -10)
fx.add(pop(), END + BLACK + 0.55, -10)
fx.add(chime(1.4), END + BLACK + 1.3, -12)
mus.add(musicbox(mtof(76), 2.0), END + BLACK + 0.05, -14)
mus.add(musicbox(mtof(83), 2.0), END + BLACK + 0.05, -16)

# ---------- voice + mix ----------
vw = HERE / "voice48.wav"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "voice.mp3"), "-ac", "1", "-ar", str(SR), str(vw)], check=True)
voice, _ = sf.read(vw)
vw.unlink()
vm = Mix(TOTAL)
vm.add(voice, 0.0, 0)
win = int(0.25 * SR)
env_v = np.convolve(np.abs(vm.buf), np.ones(win) / win, mode="same")
duck = 10 ** (-9 / 20 * np.clip(env_v / (env_v.max() * 0.15), 0, 1))
mix = vm.buf + mus.buf * duck * 0.55 + fx.buf * 0.6
mix /= np.abs(mix).max() * 1.05
sf.write(HERE / "mix.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5",
                "-ar", "48000", "-b:a", "192k", str(HERE / "mix.mp3")], check=True)
(HERE / "mix.wav").unlink()
print(f"mix.mp3: {TOTAL:.2f}s")
