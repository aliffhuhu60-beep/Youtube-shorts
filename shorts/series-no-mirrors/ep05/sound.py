"""No Mirrors Allowed — Part 5 (finale) sound (all synthesised)."""
import sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from sound_common import *  # noqa: F401,F403

ep = Ep(HERE); S, d, END = ep.ST, ep.durs, ep.END
mus, fx = Mix(ep.TOTAL), Mix(ep.TOTAL)
mus.add(drone(S[13] + 0.5, 41.2) * 0.9, 0, -15)


def bell(t, g=-8):
    x = sum(a * np.sin(2 * np.pi * 110 * r * t_(4.0)) for r, a in [(1, 1), (2.0, .6), (2.76, .4), (5.4, .2)]) * np.exp(-t_(4.0) * 1.1)
    fx.add(x, t, g)


# 0 hook
fx.add(sub(d[0], 34), 0, -9)
for k in range(3):
    fx.add(glass(mtof(86 + k * 2), 0.8) * 0.5, 0.1 + k * 0.5, -17)
fx.add(boom(1.4, 55), S[1], -13)
# 1 recap
lullaby(mus, S[1], S[3], bpm=84, g=-18)
# 2-4 the bedroom, the voice
fx.add(tone(mtof(64), 1.5) * 0.3, S[2] + 0.3, -24)
fx.add(hum(d[3] + d[4], 98), S[3], -15)
fx.add(sting(1.6), S[3] + 0.1, -16)
fx.add(glass(mtof(91), 1.4) * 0.5, S[4] + 0.1, -20)
# 5-8 up the ladder, closer
for k in range(3):
    fx.add(creak(0.6), S[5] + 0.1 + k * 0.45, -14 - k)
for k in range(4):
    fx.add(footstep(0.4, 0.6), S[6] + 0.1 + k * 0.35, -18)
fx.add(tone(4600, d[7] + d[8]) * 0.2, S[7], -26)
fx.add(riser(d[7] + d[8] + 0.2), S[7], -12)
fx.add(heartbeat(0.6), S[8] + 0.1, -8)
# 9 midnight bell
mus.buf *= mus.duck(S[7], S[13], -40, 0.2)
bell(S[9], -6)
fx.add(boom(2.0, 40), S[9], -9)
# 10-11 the slam, the scream, white
fx.add(knock(0.4) * 1.4, S[10] + 0.05, -4)
fx.add(boom(1.5, 60), S[10] + 0.05, -8)
for k in range(6):
    fx.add(glass(mtof(70 + k * 3), 0.6) * 0.6, S[10] + 0.1 + k * 0.08, -14)
fx.add(riser(d[11]), S[11], -8)
fx.add(rev(whoosh(1.0, True)), ep.wt(11, "white") - 0.6, -8)
fx.add(boom(3.0, 35), ep.wt(11, "white") + 0.3, -6)
# 12 silence. 13+ morning: the lullaby finally in tune
fx.add(heartbeat(0.6), S[13] + 0.2, -14)
fx.add(glass(mtof(76), 2.0) * 0.5, ep.wt(14, "on") + 0.1, -16)
fx.add(chime(1.6), ep.wt(14, "time"), -14)
lullaby(mus, S[14], S[21], bpm=96, g=-14)
fx.add(pop(), S[15] + 0.2, -16)
for k in range(5):
    fx.add(footstep(0.3, 0.3), ep.wt(16, "cold") + k * 0.22, -16)
bell(S[17] + 0.2, -16)
fx.add(glass(mtof(84), 2.0) * 0.6, S[18] + 0.4, -14)
fx.add(chime(1.6), ep.wt(19, "daylight"), -13)
# 21 ...Right?  the music box goes wrong again
mus.buf *= mus.duck(S[21] - 0.05, END + BLACK, -40, 0.1)
for k, n in enumerate([83, 81, 79, 75]):
    fx.add(musicbox(mtof(n), 1.6, detune=0.03 * k), S[21] + 0.1 + k * 0.15, -12)
fx.add(sting(2.0), S[21] + 0.55, -10)
fx.add(sub(2.4, 31), S[21], -9)
fx.add(heartbeat(0.6), END + 0.35, -14)
fx.add(boom(1.8, 50), END + BLACK, -10)
fx.add(pop(), END + BLACK + 0.55, -10)
fx.add(chime(1.4), END + BLACK + 1.3, -12)
mus.add(musicbox(mtof(76), 2.0), END + BLACK + 0.05, -14)
finish(ep, mus, fx)
