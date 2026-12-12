"""One Wish — Part 4 sound design. Music and SFX are all synthesised here (no samples)."""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import SR, Mix, bell, boom, chime, creak, heartbeat, lowpass_fast, pop, t_, whoosh  # noqa: E402

rng = np.random.default_rng(23)
durs = [float(x) for x in (HERE / "durations.txt").read_text().split(",")]
lines = [l for l in (HERE / "script.txt").read_text().splitlines() if l.strip()]
ST = np.concatenate([[0], np.cumsum(durs)[:-1]])
END = float(sum(durs))  # end card starts here
TOTAL = END + 2.2


def word_time(i, prefix):
    """Same caption timing rule as scene.html."""
    sp, _, cap = lines[i].partition("||")
    cap = (cap.strip() or sp.strip()).lower()
    ws = [w.strip(".,!?;:") for w in cap.split()]
    wt = [len(w) + 2 for w in ws]
    span, t = durs[i] - 0.17, ST[i] + 0.03
    for w, k in zip(ws, wt):
        if w.startswith(prefix):
            return float(t)
        t += span * k / sum(wt)
    return float(ST[i])


# ---------- instruments (this series: plucked celesta + warm pad + pizzicato bass, D minor) ----------
def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def celesta(f, d=1.4):
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (2.5 + h * 1.6)) for h, a in [(1, 1), (2, .3), (4.1, .12)])
    return x * np.minimum(1, t / 0.003)


def pizz(f, d=0.5):
    t = t_(d)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 11) * np.minimum(1, t / 0.004)


def pad(f, d, bright=0.4):
    t = t_(d)
    x = sum(np.sin(2 * np.pi * f * (1 + det) * t + p) for det, p in [(-.005, 0), (0, 1.3), (.006, 2.1)])
    x += bright * 0.35 * np.sin(2 * np.pi * f * 2.003 * t)
    a = min(0.7, d / 3)
    return x * np.clip(np.minimum(t / a, (d - t) / a), 0, 1) / 3


CH = {"Dm": [62, 65, 69], "Bb": [58, 62, 65], "F": [60, 65, 69], "C": [60, 64, 67], "Gm": [62, 67, 70], "A": [61, 64, 69]}


def section(m, t0, t1, prog, bpm=110, mel=True, bass=True, padg=-17, melg=-15, oct_=0):
    beat = 60 / bpm
    bar = beat * 4
    t, k = t0, 0
    while t < t1 - 0.05:
        ch = CH[prog[k % len(prog)]]
        dur = min(bar, t1 - t)
        for n in ch:
            m.add(pad(mtof(n - 12 + oct_), dur + 0.5), t, padg)
        if bass:
            for j in (0, 2):
                if t + j * beat < t1:
                    m.add(pizz(mtof(ch[0] - 24)), t + j * beat, -9)
        if mel:
            pat = [ch[2] + 12, ch[1] + 12, ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24, ch[2] + 12, ch[1] + 12]
            for j, n in enumerate(pat):
                tt = t + j * beat / 2
                if tt < t1 and (j % 2 == 0 or k % 2):
                    m.add(celesta(mtof(n + oct_)), tt, melg - (3 if j % 2 else 0))
        t += bar
        k += 1


# ---------- extra SFX for this series ----------
def noise(d):
    return rng.standard_normal(int(d * SR))


def scribble(d=1.0, rate=11):
    t = t_(d)
    x = lowpass_fast(noise(d), 5000) - lowpass_fast(noise(d), 1500) * 0.5
    return x * (0.35 + 0.65 * np.abs(np.sin(np.pi * rate * t))) * np.minimum(1, np.minimum(t, d - t) / 0.05) * 0.5


def crinkle(d=0.6):
    x = np.zeros(int(d * SR))
    for _ in range(40):
        i = rng.integers(0, len(x) - 600)
        x[i:i + 600] += rng.standard_normal(600) * np.exp(-np.arange(600) / 90) * rng.uniform(0.2, 1)
    return lowpass_fast(x, 9000) - lowpass_fast(x, 1200)


def splash(d=1.6):
    t = t_(d)
    x = lowpass_fast(noise(d), 3500) * np.exp(-t * 6) + np.sin(2 * np.pi * (700 * np.exp(-t * 9) + 200) * t) * np.exp(-t * 14) * 0.6
    y = x.copy()
    for k, g in [(0.11, 0.5), (0.23, 0.33), (0.37, 0.2), (0.55, 0.12)]:  # stone-shaft echo
        i = int(k * SR)
        y[i:] += x[:len(x) - i] * g
    return y * 0.8


def whistle_fall(d=1.0):
    t = t_(d)
    f = 1800 * np.exp(-t * 1.2) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, np.minimum(t / 0.05, (d - t) / 0.15)) * 0.35


def boing(d=0.6):
    t = t_(d)
    f = 220 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)


def snort(d=0.5):
    t = t_(d)
    x = lowpass_fast(noise(d), 900) * (np.exp(-((t - 0.08) / 0.05) ** 2) + 0.8 * np.exp(-((t - 0.25) / 0.07) ** 2))
    return x * 2 + np.sin(2 * np.pi * 90 * t) * np.exp(-((t - 0.25) / 0.08) ** 2) * 0.3


def murmur(d=2.0):
    t = t_(d)
    x = lowpass_fast(noise(d), 700) - lowpass_fast(noise(d), 200)
    return x * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * t)) * np.minimum(1, np.minimum(t, d - t) / 0.3)


def bird(d=0.25, f=3200):
    t = t_(d)
    return np.sin(2 * np.pi * np.cumsum(f + 900 * np.sin(2 * np.pi * 18 * t)) / SR) * np.sin(np.pi * t / d) ** 2 * 0.3


def tick(d=0.06):
    t = t_(d)
    return (rng.standard_normal(len(t)) * 0.5 + np.sin(2 * np.pi * 2400 * t)) * np.exp(-t * 120)


def thump(d=0.5):  # rubber stamp
    t = t_(d)
    return np.sin(2 * np.pi * (140 * np.exp(-t * 18) + 60) * t) * np.exp(-t * 14) + lowpass_fast(noise(d), 2000) * np.exp(-t * 40) * 0.5


def rev(x):
    return x[::-1].copy()


def buzz(d=0.35):
    t = t_(d)
    x = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.5
    return lowpass_fast(x, 2500) * np.minimum(1, (d - t) / 0.05) * 0.5


def wind(d):
    t = t_(d)
    return lowpass_fast(noise(d), 600) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t)) * np.minimum(1, np.minimum(t, d - t) / 0.4)


def step(d=0.25):
    t = t_(d)
    return lowpass_fast(noise(d), 2500) * np.exp(-t * 30) + np.sin(2 * np.pi * 80 * t) * np.exp(-t * 25) * 0.5




def echo(x, taps=((0.09, .55), (0.19, .4), (0.31, .28), (0.47, .18))):
    y = np.concatenate([x, np.zeros(int(0.6 * SR))])
    for d, g in taps:
        i = int(d * SR); y[i:i + len(x)] += x * g
    return lowpass_fast(y, 3500)


def vseg(i):
    """Voice of one script line (for well echoes)."""
    a, b = int(ST[i] * SR), int((ST[i] + durs[i]) * SR)
    return VOICE[a:b]


vw0 = HERE / "voice_tmp.wav"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "voice.mp3"), "-ac", "1", "-ar", str(SR), str(vw0)], check=True)
VOICE, _ = sf.read(vw0)
vw0.unlink()

# ---------- score ----------
mus = Mix(TOTAL)
quiet_from, quiet_to = ST[14], ST[15]
section(mus, 0.0, ST[3], ["Dm", "Gm", "Bb", "A"], mel=True, bass=False, melg=-19, oct_=-12)   # eerie open
section(mus, ST[3], ST[7], ["Dm", "Bb", "Gm", "A"], mel=False, bass=False, padg=-15)            # 1926 memory
section(mus, ST[7], ST[10], ["Dm", "Bb", "F", "C"])                                              # dry joke, playful
section(mus, ST[10], quiet_from, ["Dm", "Gm", "Bb", "A"], bpm=132, mel=True, bass=True, melg=-17)  # the run
section(mus, ST[15], END + 0.3, ["F", "C", "Dm", "Bb"], mel=True, bass=False, padg=-15, melg=-16)  # hope
mus.add(pad(mtof(50), 3.2), END - 0.4, -14)
mus.add(celesta(mtof(74), 2.0), END + 1.35, -10); mus.add(celesta(mtof(81), 2.0), END + 1.45, -13)
g = np.ones(len(mus.buf)); a, b = int(quiet_from * SR), int(quiet_to * SR)
g[a:b] = 0.03; g[a - int(0.2 * SR):a] = np.linspace(1, 0.03, int(0.2 * SR)); mus.buf *= g

# ---------- SFX ----------
fx = Mix(TOTAL)
fx.add(rev(whoosh(1.0, True)), 0.0, -6); fx.add(boom(1.6, 60), 0.05, -8)
fx.add(echo(vseg(0)) * 0.35, ST[0] + 0.2, -14)
for k in range(int(durs[1] / 0.5) + 1):
    fx.add(tick(), ST[1] + 0.1 + k * 0.5, -14)
fx.add(chime(1.6), ST[2] + 0.1, -18)
fx.add(crinkle(0.6), ST[3], -12); fx.add(scribble(durs[4] * 0.8), ST[4] + 0.1, -16)
fx.add(splash(1.4), ST[5] + 0.3, -16)
for k in range(5):
    fx.add(crinkle(0.3), ST[6] + 0.1 + k * 0.3, -18)
fx.add(snort(), word_time(7, "horse"), -9)
fx.add(boing(), word_time(8, "horse"), -15)
fx.add(boom(0.8, 55), word_time(9, "note"), -10)
fx.add(scribble(0.9), ST[10] + durs[10] * 0.35, -14); fx.add(boom(1.6, 45), word_time(10, "milo"), -9)
fx.add(bell(1.6, 900), ST[11] + 0.05, -8); fx.add(bell(1.6, 900), ST[11] + 0.75, -11)
for k in range(int((ST[14] - ST[12]) / 0.22)):
    fx.add(step(0.15), ST[12] + 0.05 + k * 0.22, -15)
fx.add(whoosh(0.6, False), ST[13], -12); fx.add(wind(ST[15] - ST[12]), ST[12], -16)
for k in range(int(durs[14] / 0.5) + 1):
    fx.add(heartbeat(0.5), ST[14] + 0.05 + k * 0.5, -12)
fx.add(boom(2.0, 60), ST[15], -3); fx.add(whoosh(0.5, True), ST[15] - 0.15, -10)
fx.add(crinkle(0.5), ST[16] + 0.1, -12); fx.add(chime(1.4), word_time(16, "one"), -16)
fx.add(echo(vseg(17)) * 0.35, ST[17] + 0.2, -14)
for k in range(int(END - ST[18]) + 1):
    fx.add(tick(), ST[18] + 0.3 + k, -14)
fx.add(boom(3.0, 50), END - 0.05, -6)
fx.add(thump(), END + 0.6, -5)
fx.add(bell(1.4, 1800), END + 1.35, -14)

# ---------- voice + mix ----------
vw = HERE / "voice48.wav"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "voice.mp3"), "-ac", "1", "-ar", str(SR), str(vw)], check=True)
voice, _ = sf.read(vw)
vw.unlink()
vm = Mix(TOTAL)
vm.add(voice, 0.0, 0)
env_v = np.convolve(np.abs(vm.buf), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
duck = 10 ** (-8 / 20 * np.clip(env_v / (env_v.max() * 0.15), 0, 1))  # music ~8 dB under the voice
mix = vm.buf + mus.buf * duck * 0.5 + fx.buf * 0.6
mix /= np.abs(mix).max() * 1.05
sf.write(HERE / "mix.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5",
                "-ar", "48000", "-b:a", "192k", str(HERE / "mix.mp3")], check=True)
(HERE / "mix.wav").unlink()
print(f"mix.mp3: {TOTAL:.2f}s")
