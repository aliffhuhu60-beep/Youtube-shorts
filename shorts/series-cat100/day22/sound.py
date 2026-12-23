"""Day 22 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.add(drone(L(9), root=41.2), 0, -4)
music.buf *= music.duck(L(1, 0.0), L(2, 1.3), depth_db=-20, fade=0.1)      # hush: nobody breathed
music.buf *= music.duck(L(2, 1.0), L(2, 1.3), depth_db=-35, fade=0.05)     # dead silence before the grab
music.add(chime(3.0), L(5, 1.0), -8)                   # release: night-vision fact
music.buf *= music.duck(L(8, 0.0), L(9, 0.0), depth_db=-18, fade=0.1)      # creep-in to the eyes
music.add(jingle(2.4), L(10, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 22 stamp
fx.add(pop(), L(0, 0.55), -6)
fx.add(creak(0.9), L(0, 0.3), -8)
fx.add(hum([392, 440, 392, 330, 349, 392], 0.45)[: int(2.4 * SR)], L(0, 0.2), -10)   # the humming above
for k in range(5):
    fx.add(footstep(0.5, 0.7), L(1, 0.3 + k * 0.6), -10)     # walking to the edge of the porch
fx.add(creak(0.6), L(1, 2.6), -6)
fx.add(heartbeat(), L(1, 3.0), -8)
fx.add(whoosh(0.4), L(2, 1.15), -2)                    # the hand shoots through
fx.add(sting(2.0), L(2, 1.3), -1)
fx.add(clang(), L(2, 1.35), -10)
fx.add(heartbeat(), L(3, 0.0), -3)
for k in range(3):
    fx.add(whoosh(0.3), L(3, 0.1 + k * 0.3), -16)     # groping
fx.add(whoosh(0.4), L(4, 0.2), -12)
for k in range(3):
    fx.add(clang(), L(4, 1.0 + k * 0.34), -8 - 3 * k)   # tink tink on the colander
fx.add(tummy(), L(4, 2.4), -12)
fx.add(heartbeat(), L(5, 0.4), -14)
for k in range(4):
    fx.add(whoosh(0.5), L(5, 1.5 + k * 1.4), -18)     # fingers drifting in the dark
fx.add(whoosh(0.6), L(6, 0.1), -10)                    # hand slides away
fx.add(chime(1.2), L(6, 1.6), -14)                     # the soft voice
fx.add(footstep(0.3, 0.3), L(7, 0.4), -14)
fx.add(footstep(0.3, 0.3), L(7, 0.9), -14)
fx.add(sting(1.2), L(7, 1.6), -6)                      # ears go flat
fx.add(groan(1.0, 70), L(7, 2.4), -16)
fx.add(drone(2.5, root=55), L(8, 0.4), -10)            # the eyes light up
fx.add(creak(1.4), L(8, 3.0), -2)                      # the lattice swings open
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
