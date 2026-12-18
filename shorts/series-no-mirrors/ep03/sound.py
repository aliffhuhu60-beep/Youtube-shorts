"""No Mirrors Allowed — Part 3 sound (all synthesised)."""
import sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from sound_common import *  # noqa: F401,F403

ep = Ep(HERE); S, d, END = ep.ST, ep.durs, ep.END
mus, fx = Mix(ep.TOTAL), Mix(ep.TOTAL)
mus.add(drone(END + 1.0, 41.2) * 0.9, 0, -15)


def eyes_open(t, g=-16):
    fx.add(glass(mtof(90), 1.2) * 0.6, t, g)
    fx.add(rev(whoosh(0.5, True)) * 0.6, t - 0.45, g - 2)


# 0 hook: the eyes
fx.add(sub(d[0], 35), 0, -10)
for k in range(5):
    fx.add(glass(mtof(84 + k * 2), 0.9) * 0.5, 0.2 + k * 0.28, -20)
fx.add(click(), 2.3, -14)
fx.add(boom(1.4, 55), S[1], -13)
# 1-2 attic
lullaby(mus, S[1], S[3], bpm=90, g=-19)
# 3-7 the legend: old music box, slower
lullaby(mus, S[3], S[8] - 0.1, bpm=70, g=-15, drift=0.04)
fx.add(rev(whoosh(1.0, True)), S[3] - 0.9, -14)
eyes_open(ep.wt(4, "awake"))
fx.add(tone(mtof(64), 1.5) * 0.5, S[5] + 0.3, -22)
fx.add(sting(2.0), ep.wt(5, "be"), -13)
for k in range(7):
    fx.add(glass(mtof(98 - k * 3), 0.6) * 0.5, S[6] + 0.2 + k * 0.16, -18)  # frost creeping
fx.add(boom(2.0, 44), ep.wt(6, "trapped"), -9)
fx.add(sub(d[7], 31), S[7], -11)
fx.add(knock(), S[7] + 1.2, -18)
fx.add(knock(), S[7] + 1.45, -20)
# 8 toaster gag
lullaby(mus, S[8], S[9], bpm=120, g=-18, oct_=12)
fx.add(pop(), ep.wt(8, "toaster"), -14)
# 9-10 Grandpa's offer
fx.add(glass(mtof(69), 3.0) * 0.6, S[9], -16)
fx.add(riser(d[9] + d[10]), S[9], -18)
fx.add(sting(2.0), ep.wt(10, "exactly"), -12)
# 11-14 footsteps behind
mus.buf *= mus.duck(S[11] - 0.2, S[18], -40, 0.3)
for k in range(4):
    fx.add(footstep(0.45, 0.8), S[11] + 0.25 + k * 0.42, -12 + k)
fx.add(creak(0.8), S[12] + 0.3, -14)
fx.add(whoosh(0.5, False), S[13] + 0.2, -16)
fx.add(heartbeat(0.6), S[14] + 0.05, -6)
fx.add(heartbeat(0.6), S[14] + 0.5, -6)
# 15-17 the reveal
fx.add(boom(2.6, 40), S[15], -7)
fx.add(sting(2.5), S[15] + 0.05, -10)
fx.add(sub(d[15] + d[16], 30), S[15], -9)
fx.add(rev(glass(mtof(76), 1.4)), S[16] - 1.3, -14)
fx.add(tone(4800, d[17]) * 0.25, S[17], -24)
fx.add(glass(mtof(60), 2.4) * 0.8, ep.wt(17, "empty"), -12)
# 18 clocks backwards
for k in range(14):
    tk = ep.wt(18, "backwards") + k * 0.16
    if tk < S[19]:
        fx.add(rev(tick(0.06, 3000 - (k % 2) * 900)), tk, -15)
fx.add(boom(2.0, 42), ep.wt(18, "backwards"), -10)
# 19-20 loop + look behind you
fx.add(sub(d[19], 35), S[19], -10)
for k in range(4):
    fx.add(glass(mtof(84 + k * 2), 0.9) * 0.5, S[19] + 0.2 + k * 0.3, -20)
fx.add(riser(d[20]), S[20], -16)
fx.add(boom(1.6, 50), ep.wt(20, "now"), -8)
fx.add(sting(1.6), ep.wt(20, "now"), -11)
fx.add(heartbeat(0.6), END + 0.35, -14)
fx.add(boom(1.8, 50), END + BLACK, -10)
fx.add(pop(), END + BLACK + 0.55, -10)
fx.add(chime(1.4), END + BLACK + 1.3, -12)
mus.add(musicbox(mtof(76), 2.0), END + BLACK + 0.05, -14)
finish(ep, mus, fx)
