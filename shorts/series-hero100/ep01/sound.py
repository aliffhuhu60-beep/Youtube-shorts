"""My 100 Hours ep01: sound design. Builds the full long-form mix (VO + synthesised score + SFX).

The VO (vo_source.mp3) is split at three pauses and silent beats are inserted, matching
scene.html: vt(vo) = vo + PAD + sum(inserts before vo). All music and SFX are synthesised (no samples).
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import (SR, Mix, bell, boom, chime, clang, drone, groan, heartbeat, jingle, lowpass_fast,  # noqa: E402
                     pop, pulse_track, riser, rng, siren, sting, t_, thunder, tick, whoosh, windrush, env)

PAD, INSERTS, VO_END = 1.0, [(140.5, 8), (157.8, 4), (205.0, 4)], 259.13
END = VO_END + PAD + 16 + 10.5


def vt(vo):
    return vo + PAD + sum(d for a, d in INSERTS if vo >= a)


# ---------- VO with inserted silences ----------
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(HERE / "vo_source.mp3"), "-ac", "1", "-ar", str(SR),
                      "-f", "f32le", "-"], capture_output=True, check=True).stdout
src = np.frombuffer(raw, np.float32).astype(float)
voice = np.zeros(int((END + 1) * SR))
cuts = [0.0] + [a for a, _ in INSERTS] + [len(src) / SR]
for a, b in zip(cuts[:-1], cuts[1:]):
    seg = src[int(a * SR):int(b * SR)]
    i = int(vt(a) * SR)
    voice[i:i + len(seg)] += seg[: len(voice) - i]


# ---------- extra synth voices ----------
def rain(d, level=1.0):
    n = lowpass_fast(rng.standard_normal(int(d * SR)), 5000) - lowpass_fast(rng.standard_normal(int(d * SR)), 600) * .3
    return n * .25 * level * env(int(d * SR), 1.5, 1.5)


def shatter(d=1.4):
    t = t_(d)
    x = np.zeros(len(t))
    for k in range(40):
        a = int(rng.uniform(0, .9) * SR)
        f = rng.uniform(2500, 7000)
        tt = t_(rng.uniform(.05, .25))
        g = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 30) * rng.uniform(.2, .6)
        x[a:a + len(g)] += g[: len(x) - a]
    return x + rng.standard_normal(len(t)) * np.exp(-t * 9) * .5


def melody(d, notes, bpm, gain=.25):
    """Soft bell-ish lead, one note per beat (0 = rest)."""
    out = np.zeros(int(d * SR))
    step = 60 / bpm
    for i in range(int(d / step)):
        f = notes[i % len(notes)]
        if not f:
            continue
        tt = t_(step * 1.4)
        nt = (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 3.5) * gain
        a = int(i * step * SR)
        out[a:a + len(nt)] += nt[: len(out) - a]
    return out


def sec(a, b):
    return a, b - a


# ---------- score ----------
mu = Mix(END)
# Prologue (hour 99, dread)
a, d = sec(0, 21.7)
mu.add(drone(d + 1, root=41.2), a, -6)
mu.add(pulse_track(d, bpm=100, notes=(41.2, 41.2, 49, 41.2, 36.7, 41.2, 55, 49), gain=.7), a, -9)
# Act I (comedy, sunny): bouncy major pulse + light lead
a, d = sec(21.7, 78.4)
mu.add(pulse_track(d, bpm=118, notes=(65.4, 82.4, 98, 82.4, 73.4, 87.3, 110, 87.3), gain=.55), a, -10)
mu.add(melody(d, (523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 440, 494, 523, 0, 0, 0), 118, .18), a, -14)
# Act I-b (mystery: tattoos, bounty)
a, d = sec(78.4, 113.3)
mu.add(drone(d + 1, root=49), a, -8)
mu.add(pulse_track(d, bpm=96, notes=(49, 58.3, 49, 46.2), gain=.6), a, -10)
# Act II (fight)
a, d = sec(113.3, 141.5)
mu.add(pulse_track(d, bpm=152), a, -6)
mu.add(drone(d + 1, root=55), a, -9)
# Act III (storm, betrayal, rooftops)
a, d = sec(141.5, 191.4)
mu.add(drone(d + 1, root=36.7), a, -5)
mu.add(pulse_track(d - 8, bpm=80, notes=(36.7, 0.001, 43.6, 36.7), gain=.6), a + 8, -11)
mu.add(melody(d - 16, (293, 0, 0, 0, 262, 0, 247, 0, 220, 0, 0, 0), 80, .16), a + 16, -15)
# Climax (spire) -> hard stop on "I froze"
a, d = sec(191.4, vt(204.3))
mu.add(pulse_track(d, bpm=166, notes=(55, 55, 65.4, 55, 49, 55, 73.4, 77.8)), a, -5)
mu.add(drone(d, root=55), a, -8)
mu.buf[int(vt(204.3) * SR):int((vt(204.3) + 4.5) * SR)] = 0
# Reveal + loop: low, sad
a, d = sec(vt(204.3) + 4.5, vt(VO_END))
mu.add(drone(d + 1, root=43.6, dark=True), a, -5)
mu.add(melody(d, (220, 0, 0, 262, 0, 0, 247, 0, 0, 196, 0, 0), 60, .2), a + 2, -13)
# End card
a, d = sec(vt(VO_END), END)
mu.add(drone(d, root=55, dark=False), a, -8)

# ---------- SFX ----------
fx = Mix(END)
fx.add(boom(2.2, 50), 0.0, 0)
fx.add(whoosh(.8, up=False), 0.2, -4)
for k in range(21):
    fx.add(tick(), k * 1.0 + .5, -12)                 # prologue clock
fx.add(thunder(3.0), 4.6, -6)
fx.add(sting(2.5), 14.0, -6)                          # the villain silhouette
fx.add(whoosh(.5), 18.5, -4)
fx.add(pop(), 22.0, -6); fx.add(pop(), 23.0, -8)      # scooter rattle
fx.add(chime(1.6), 26.5, -6)                          # capsule
for k in range(12):
    fx.add(tick(f=2600), 30.5 + k * .5, -10)
fx.add(boom(1.6, 60), 36.4, -4)
fx.add(jingle(2.4), 36.9, -6)                         # "won the lottery"
fx.add(windrush(3.0), 40.8, -3)
fx.add(whoosh(1.0), 44.0, -4)
fx.add(boom(1.4, 70), 47.4, -2); fx.add(clang(1.6), 47.4, -8)
fx.add(pop(), 51.5, -6)
fx.add(clang(1.6), 56.4, -4); fx.add(boom(1.2, 60), 56.6, -8)   # sedan
fx.add(whoosh(.6, up=False), 58.5, -4); fx.add(bell(2.0, 520), 59.6, -6)  # piano caught
fx.add(sting(2.5), 63.8, -6)                          # breaking news
fx.add(siren(3.0), 67.8, -12)
fx.add(pop(), 72.4, -8)
fx.add(clang(1.4), 78.6, -6)                          # bank robber
fx.add(chime(1.4), 83.6, -6)                          # glowing tattoo
for k in range(6):
    fx.add(pop(), 86.8 + k * .45, -8)                 # mugshots
for k in range(5):
    fx.add(heartbeat(), 91.2 + k * .9, -6)
for k in range(10):
    fx.add(tick(.03, 5000), 98.6 + k * .55 + (k % 3) * .1, -6)   # camera flashes
fx.add(sting(2.5), 103.7, -5)                         # bounty
fx.add(siren(3.0), 107.1, -10); fx.add(whoosh(.6), 108.5, -5); fx.add(whoosh(.6), 110.2, -5)
fx.add(boom(2.4, 40), 113.3, -2)                      # hour 60
fx.add(groan(2.2, 70, .3), 115.6, -6)
fx.add(riser(2.0), 123.3, -8)
fx.add(boom(2.0, 55), 125.3, 0); fx.add(thunder(2.0), 125.4, -8)   # asphalt shatters
for k in range(6):
    fx.add(whoosh(.35, up=k % 2 == 0), 129.8 + k * 1.0, -6)
for k in range(4):
    fx.add(boom(.8, 90), 130.3 + k * 1.0, -10)
fx.add(whoosh(.5, up=False), 136.3, -5)
fx.add(thunder(3.0), 141.6, 0); fx.add(thunder(3.0), 146.0, -4)
fx.add(siren(3.0), 155.9, -10); fx.add(clang(1.6), 156.5, -6)       # monorail
fx.add(riser(1.6), 160.2, -6)
fx.add(boom(2.4, 45), 162.9, 0); fx.add(clang(1.6), 163.0, -6); fx.add(thunder(3.0), 164.5, -4)  # bridge sliced
fx.add(sting(2.5), 170.8, -4)                         # TRAITOR screens
fx.add(thunder(3.0), 176.8, -6)
for k in range(8):
    fx.add(tick(.08, 1800), 181.5 + k * .6, -6)       # timer blinking red
fx.add(groan(2.4, 60, .5), 184.6, -4)                 # broadcast
fx.add(windrush(3.0), 191.4, -4)
fx.add(riser(3.0), vt(198.3) - 3.0, -3)
fx.add(boom(2.6, 40), vt(198.3) + .2, 2)
fx.add(shatter(1.6), vt(199.6), -2)                   # visor shatters
for k in range(5):
    fx.add(heartbeat(), vt(204.3) + .4 + k * 1.1, -2)  # the freeze
fx.add(sting(2.5), vt(208.8), -6)                     # own face
fx.add(bell(3.0, 880), vt(217.8), -10)
fx.add(whoosh(1.2, up=False), vt(222.8), -4)          # rewind
fx.add(boom(2.4, 45), vt(229.8), 0)                   # TIME LOOP
for k in range(6):
    fx.add(tick(.06, 2400), vt(243.8) + k * 1.0, -6)  # last seconds
fx.add(pop(), vt(250.8), -6); fx.add(pop(), vt(253.8), -6)
fx.add(boom(2.0, 50), vt(VO_END) + .3, -4)
fx.add(chime(1.6), END - 9, -10)

# rain bed under the storm act
r = rain(191.4 - 141.5)
fx.add(r, 141.5, -6)

# ---------- mix ----------
n = len(voice)
m = mu.buf[:n] / (np.abs(mu.buf).max() + 1e-9)
f = fx.buf[:n] / (np.abs(fx.buf).max() + 1e-9)
k = int(.2 * SR)
venv = np.convolve(np.abs(voice), np.ones(k) / k, mode="same")
duck = 1 - .55 * np.clip(venv / (venv.max() + 1e-9) * 5, 0, 1)
mix = voice / (np.abs(voice).max() + 1e-9) + m * .22 * duck + f * .5 * (.6 + .4 * duck)
mix = np.tanh(mix * 1.05) * .9
mix = mix[: int(END * SR)]
sf.write(HERE / "mix.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5",
                "-b:a", "192k", str(HERE / "mix.mp3")], check=True)
(HERE / "mix.wav").unlink()
print(f"mix.mp3 ({END:.1f}s)")
