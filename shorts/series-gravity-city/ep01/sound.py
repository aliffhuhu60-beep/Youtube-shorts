"""Gravity City ep01 sound design (follows the storyboard's sound column). All synthesised, no samples."""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import (SR, Mix, boom, chime, drone, footstep, heartbeat, pop, pulse_track, riser, siren,  # noqa: E402
                     thunder, tick, whoosh, windrush)

durs = [float(x) for x in (HERE / "durations.txt").read_text().split(",")]
starts = np.concatenate([[0], np.cumsum(durs)[:-1]])
total = sum(durs) + 0.8
L = lambda i, dt=0.0: starts[i] + dt  # noqa: E731

music = Mix(total)
music.add(pulse_track(L(5) - L(0) + .2, bpm=150), L(0), -6)                                   # hook + peak: tense, fast
music.add(pulse_track(L(9) - L(5), bpm=92, notes=(55, 65.4, 73.4, 65.4), gain=.6), L(5), -9)   # release: slower
music.add(drone(L(9) - L(5) + 1, root=55), L(5), -10)
music.add(pulse_track(L(15) - L(9), bpm=128, notes=(49, 49, 58.3, 49, 46.2, 49, 65.4, 58.3)), L(9), -6)  # re-hook + resolution
music.add(drone(L(15) - L(9), root=49), L(9), -8)
music.buf[int(L(15) * SR):] = 0                                                                # hard cut

fx = Mix(total)
fx.add(whoosh(.6), L(0, .0), -2)                         # crash-zoom
for k in range(int(L(2) / .25)):                         # fast mechanical clock
    fx.add(tick(), k * .25, -10)
fx.add(boom(1.6, 45), L(1, .1), -3)                      # low bass hit: gravity drops
fx.add(chime(1.2), L(1, .2), -14)
fx.add(whoosh(.4, up=False), L(2, -.1), -6)              # split-screen
for k in range(4):
    fx.add(footstep(heavy=1.4), L(2, .3 + k * .6), -6)   # iron boots
for k in range(5):
    fx.add(pop(), L(3, .2 + k * .35), -6)                # cartoon pops (floating liars)
fx.add(whoosh(1.2), L(4, .0), -5)                        # zoom-out
fx.add(boom(2.4, 60), L(4, .1), -9)                      # dramatic echo
for k in range(5):
    fx.add(footstep(heavy=.5), L(5, .3 + k * .5), -12)   # squeaky careful steps
fx.add(windrush(3.5), L(6, .1), -6)                      # floating into the sky
for k in range(4):
    fx.add(heartbeat(), L(7, .2 + k * .9), -6)           # slow heartbeat
fx.add(chime(2.0), L(8, .1), -8)                         # the gravity pill
fx.add(thunder(3.0), L(9, .2), 0)                        # synth thunder, day -> night
fx.add(siren(3.0), L(10, .9), -10)                       # warning siren
fx.add(boom(1.4, 70), L(11, .2), -2)                     # prison bars slam
fx.add(riser(L(13) - L(12)), L(12), -4)                  # riser into the shout
fx.add(boom(2.2, 50), L(13, .45), 0)                     # cinematic boom on the shout
fx.add(windrush(3.0), L(14, .5), -2)                     # wind rushing up as the Mayor floats
fx.add(boom(2.0, 40), L(15, .0), -4)                     # freeze-frame hit

voice, vsr = sf.read(HERE / "voice.mp3")
if voice.ndim > 1:
    voice = voice.mean(axis=1)
voice = np.interp(np.arange(int(len(voice) * SR / vsr)) / SR, np.arange(len(voice)) / vsr, voice)
n = len(music.buf)
v = np.zeros(n)
v[:min(n, len(voice))] = voice[:n]
env = np.convolve(np.abs(v), np.ones(int(.15 * SR)) / int(.15 * SR), mode="same")
duck = 1 - 0.5 * np.clip(env / (env.max() + 1e-9) * 4, 0, 1)
mix = v + music.buf / (np.abs(music.buf).max() + 1e-9) * 0.2 * duck + fx.buf / (np.abs(fx.buf).max() + 1e-9) * 0.55
mix = np.tanh(mix * 1.1) * 0.9
sf.write(HERE / "mix.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5",
                "-b:a", "192k", str(HERE / "mix.mp3")], check=True)
(HERE / "mix.wav").unlink()
print(f"✅ mix.mp3 ({total:.1f}s)")
