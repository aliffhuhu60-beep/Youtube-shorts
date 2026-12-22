"""Day 21 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import (SR, Mix, bell, boom, chime, clang, click, creak, drone, footstep, groan, heartbeat, leap,  # noqa: E402,F401
                     jingle, lowpass_fast, pop, sting, tummy, whoosh)

durs = [float(x) for x in (HERE / "durations.txt").read_text().split(",")]
starts = np.concatenate([[0], np.cumsum(durs)[:-1]])
total = sum(durs) + 0.6
L = lambda i, dt=0.0: starts[i] + dt  # noqa: E731


def hum(notes, d=0.5):
    """The soft hummed melody from Day 19 (pure sine voice)."""
    out = []
    for f in notes:
        n = int(d * SR); tt = np.arange(n) / SR
        out.append(np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / d) ** 2 * (1 + 0.3 * np.sin(2 * np.pi * 5 * tt)))
    return np.concatenate(out) * 0.4


music = Mix(total)
music.add(drone(L(9), root=43.65), 0, -4)
music.buf *= music.duck(L(2, 4.4), L(4, 0.0), depth_db=-30, fade=0.08)     # silence before the shock: "wouldn't let go"
music.buf *= music.duck(L(6, 0.0), L(9, 0.0), depth_db=-22, fade=0.1)      # hush under the porch
music.add(chime(3.0), L(5, 1.2), -8)                   # release: ear fact
music.add(jingle(2.4), L(10, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 21 stamp
fx.add(pop(), L(0, 0.55), -6)
for k in range(4):
    fx.add(bell(0.9, 2100), L(0, 0.3 + k * 0.6), -12)  # the bell still ringing in the green hand
for k in range(5):
    fx.add(groan(1.4, 55 + 6 * k), L(1, 0.2 + k * 0.5), -9)   # Shamblers lurch off the road
    fx.add(footstep(0.6, 1.0), L(1, 0.4 + k * 0.6), -12)
fx.add(heartbeat(), L(1, 2.0), -8)
for k in range(6):
    fx.add(footstep(0.3, 0.3), L(2, 0.2 + k * 0.32), -14)    # Bean charging
fx.add(leap(), L(2, 2.2), -4)
fx.add(whoosh(0.5), L(2, 2.3), -8)
fx.add(bell(1.0, 2100), L(2, 2.9), -6)
fx.add(sting(2.0), L(2, 4.9), -2)                      # it won't let go
fx.add(heartbeat(), L(3, 0.0), -3)
fx.add(creak(0.8), L(3, 0.1), -10)
for k in range(6):
    fx.add(whoosh(0.3), L(4, 0.2 + k * 0.28), -14)    # Biscuit rolling
fx.add(boom(1.2, 80), L(4, 1.9), 0)                    # bowling-ball hit
fx.add(clang(), L(4, 1.95), -4)
fx.add(bell(1.4, 2100), L(4, 2.2), -4)                 # the bell pops free
fx.add(tummy(), L(4, 3.2), -8)
fx.add(whoosh(0.8), L(5, 0.2), -6)                     # dive under the porch
for k in range(6):
    fx.add(footstep(0.6, 1.0), L(5, 1.0 + k * 0.9), -16)   # Shamblers passing outside
fx.add(groan(1.6, 60), L(5, 3.0), -16)
fx.add(bell(0.5, 2100), L(6, 0.8), -10)
for k in range(8):
    fx.add(click(), L(6, 1.4 + k * 0.12), -10)         # something rattling inside
fx.add(sting(1.4), L(7, 3.0), -6)                      # DON'T LET HER IN
fx.add(creak(1.2), L(8, 0.2), -1)                      # boards creak overhead
fx.add(creak(0.8), L(8, 1.3), -4)
fx.add(hum([392, 440, 392, 330, 349, 392], 0.5)[: int(2.0 * SR)], L(8, 2.3), -8)
fx.add(boom(2.0, 50), L(9, 0.0), -6)                   # A/B card
fx.add(click(), L(10, 1.1), 0)
fx.add(bell(1.4, 2100), L(10, 1.6), -5)

voice, vsr = sf.read(HERE / "voice.mp3")
if voice.ndim > 1:
    voice = voice.mean(axis=1)
voice = np.interp(np.arange(int(len(voice) * SR / vsr)) / SR, np.arange(len(voice)) / vsr, voice)
n = len(music.buf)
v = np.zeros(n)
v[:min(n, len(voice))] = voice[:n]
env = np.convolve(np.abs(v), np.ones(int(.15 * SR)) / int(.15 * SR), mode="same")
duck = 1 - 0.55 * np.clip(env / (env.max() + 1e-9) * 4, 0, 1)
mix = v + music.buf / (np.abs(music.buf).max() + 1e-9) * 0.17 * duck + fx.buf / (np.abs(fx.buf).max() + 1e-9) * 0.55
mix = np.tanh(mix * 1.1) * 0.9
sf.write(HERE / "mix.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5",
                "-b:a", "192k", str(HERE / "mix.mp3")], check=True)
(HERE / "mix.wav").unlink()
print(f"✅ mix.mp3 ({total:.1f}s)")
