"""No Mirrors Allowed — Part 2 sound (all synthesised)."""
import sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from sound_common import *  # noqa: F401,F403

ep = Ep(HERE); S, d, END = ep.ST, ep.durs, ep.END
mus, fx = Mix(ep.TOTAL), Mix(ep.TOTAL)
mus.add(drone(END + 1.0, 41.2) * 0.9, 0, -15)

# 0 hook: hands on the glass
fx.add(sub(1.8, 34), 0, -9)
for k in range(3):
    fx.add(glass(mtof(86 + k), 0.8) * 0.6, S[0] + 0.45 + k * 0.7, -18)
fx.add(rev(whoosh(0.8, True)), S[1] - 0.7, -14)
fx.add(boom(1.4, 55), S[1], -13)
# 1-5 the conversation
fx.add(click(), S[1] + 0.35, -14)
fx.add(glass(mtof(91), 1.2) * 0.7, ep.wt(1, "name"), -16)
lullaby(mus, S[2], S[6], bpm=84, g=-19, drift=0.03)
fx.add(tone(mtof(64), 1.0) * 0.5, S[3], -22)
fx.add(rev(glass(mtof(79), 1.2)), S[4] - 0.9, -15)
fx.add(sub(2.0, 31), S[4], -10)
fx.add(whoosh(0.4, False), S[5] + 0.2, -18)
fx.add(sting(2.0), ep.wt(5, "outside"), -12)
# 6-7 soft glass, jelly
fx.add(riser(d[6]), S[6], -16)
for k in range(4):
    fx.add(glass(mtof(74 - k * 2), 0.7), ep.wt(6, "soft") + k * 0.12, -14)
t0 = S[7]
x = np.sin(2 * np.pi * (180 + 60 * np.sin(2 * np.pi * 9 * t_(0.7))) * t_(0.7)) * np.exp(-t_(0.7) * 4)
fx.add(x, t0 + 0.05, -12)   # boing
fx.add(pop(), t0 + 0.05, -16)
# 8-10 downstairs
for k in range(5):
    fx.add(footstep(0.35, 0.7), S[8] + 0.05 + k * 0.2, -16)
fx.add(creak(0.7), S[8] + 0.9, -18)
fx.add(sub(2.5, 38), S[9], -12)
fx.add(boom(2.2, 46), S[10], -9)
fx.add(hum(d[10] + 0.4, 98), S[10], -14)
# 11-15 flashback: the lullaby, slow and wonky
lullaby(mus, S[11], S[16] - 0.1, bpm=72, g=-15, drift=0.05)
fx.add(rev(whoosh(1.0, True)), S[11] - 0.9, -14)
fx.add(creak(0.8), S[11] + 0.3, -18)
fx.add(glass(mtof(88), 2.0) * 0.6, S[11] + 0.9, -18)
for k in range(4):
    fx.add(footstep(0.45, 0.6), S[13] + 0.3 + k * 0.35, -20)
fx.add(tone(4700, d[14]) * 0.2, S[14], -26)
for k, n in enumerate([79, 76, 72, 71]):
    fx.add(musicbox(mtof(n), 1.4, detune=0.03 * k), ep.wt(14, "never") + k * 0.15, -16)
for k in range(5):
    fx.add(footstep(0.4, 0.4), S[15] + 0.2 + k * 0.45, -22)
fx.add(boom(1.8, 40), ep.wt(15, "back"), -12)
# 16-18 Mom points up
fx.add(tone(mtof(62), 1.2) * 0.4, S[16], -22)
fx.add(whoosh(0.4, False), S[17] + 0.1, -20)
fx.add(hum(d[17] + d[18] + 0.3, 98), S[17] + 0.4, -12)
fx.add(heartbeat(0.6), S[18] + 0.05, -8)
# 19-21 the wave, Grandpa
fx.add(rev(whoosh(0.8, True)), S[19] - 0.7, -14)
lullaby(mus, S[19], S[21] - 0.2, bpm=120, g=-19, oct_=12, drift=0.02)
fx.add(sub(d[20] + 0.5, 33), S[20], -10)
fx.add(rev(glass(mtof(76), 1.4)), S[20] + d[20] - 1.4, -13)
fx.add(glass(mtof(69), 3.0) * 0.8, S[21], -14)
fx.add(sting(2.4), ep.wt(21, "trade"), -12)
# 22-23 loop + question
fx.add(sub(1.8, 34), S[22], -9)
for k in range(2):
    fx.add(glass(mtof(86 + k), 0.8) * 0.6, S[22] + 0.45 + k * 0.7, -18)
lullaby(mus, S[23], END + 0.4, bpm=80, g=-16, drift=0.04)
fx.add(riser(d[23]), S[23], -14)
fx.add(glass(mtof(96), 2.0), ep.wt(23, "me"), -13)
fx.add(heartbeat(0.6), END + 0.35, -14)
fx.add(boom(1.8, 50), END + BLACK, -10)
fx.add(pop(), END + BLACK + 0.55, -10)
fx.add(chime(1.4), END + BLACK + 1.3, -12)
mus.add(musicbox(mtof(76), 2.0), END + BLACK + 0.05, -14)
mus.buf *= mus.duck(S[18], S[19], -30, 0.2)
finish(ep, mus, fx)
