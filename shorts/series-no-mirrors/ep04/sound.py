"""No Mirrors Allowed — Part 4 sound (all synthesised)."""
import sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from sound_common import *  # noqa: F401,F403

ep = Ep(HERE); S, d, END = ep.ST, ep.durs, ep.END
mus, fx = Mix(ep.TOTAL), Mix(ep.TOTAL)
mus.add(drone(END + 1.0, 41.2) * 0.9, 0, -15)
# 0 hook: pounding the glass from inside
fx.add(sub(d[0], 34), 0, -9)
for k in range(4):
    fx.add(knock(0.3) * 0.8, 0.25 + k * 0.42, -12)
    fx.add(glass(mtof(84 + k), 0.6) * 0.5, 0.27 + k * 0.42, -18)
# 1 pulled in
fx.add(rev(whoosh(0.9, True)), ep.wt(1, "pulled") - 0.5, -10)
fx.add(boom(1.8, 45), ep.wt(1, "in"), -9)
# 2-5 the backwards world: the lullaby played in reverse
for a, b in [(S[2], S[6])]:
    seg = Mix(b - a + 2.0)
    lullaby(seg, 0, b - a + 1.0, bpm=84, g=-14, drift=0.03)
    mus.add(rev(seg.buf[: int((b - a) * SR)]), a, -2)
for k in range(8):
    fx.add(rev(tick(0.06, 3000 - (k % 2) * 900)), S[3] + 0.1 + k * 0.17, -17)
fx.add(glass(mtof(72), 1.0) * 0.6, ep.wt(3, "wrong"), -16)
for i in range(3):
    q = np.sin(2 * np.pi * (650 + 120 * np.sin(np.linspace(0, 9, int(0.12 * SR)))) * t_(0.12)) * np.exp(-t_(0.12) * 14)
    fx.add(rev(np.sign(q) * np.abs(q) ** 0.6), S[4] + 0.2 + i * 0.25, -20)
fx.add(sting(2.0), ep.wt(5, "mirror"), -12)
# 6-8 home, warm (normal lullaby, a little too sweet)
lullaby(mus, S[6], S[9], bpm=108, g=-16, oct_=12)
fx.add(pop(), ep.wt(7, "hugging"), -16)
fx.add(tick(0.06, 2600), S[8] + 0.85, -14)   # wink
# 9-14 Grandpa
mus.buf *= mus.duck(S[9] - 0.1, S[11], -30, 0.2)
fx.add(whoosh(0.4, False), S[9] + 0.5, -18)
fx.add(boom(2.0, 52), S[10], -11)
fx.add(glass(mtof(76), 2.5) * 0.7, S[10] + 0.05, -14)
lullaby(mus, S[11], S[15], bpm=76, g=-16, drift=0.01)
fx.add(glass(mtof(88), 1.4), ep.wt(13, "thin"), -14)
fx.add(riser(d[14]), S[14], -16)
fx.add(boom(1.6, 50), ep.wt(14, "switch"), -10)
# 15-17 the problem + the plan
fx.add(tone(mtof(60), 0.8) * 0.4, S[15], -22)
for k in range(4):
    fx.add(footstep(0.4, 0.4), S[16] + 0.2 + k * 0.4, -20)
lullaby(mus, S[17], S[18], bpm=120, g=-17, oct_=12)
fx.add(pop(), ep.wt(17, "voice"), -12)
# 18 loop
fx.add(sub(d[18], 34), S[18], -9)
for k in range(3):
    fx.add(knock(0.3) * 0.8, S[18] + 0.25 + k * 0.42, -12)
# 19 clock: two minutes to midnight
for k in range(int(d[19] / 0.25)):
    fx.add(tick(0.05, 3400 - (k % 2) * 900), S[19] + k * 0.25, -14)
fx.add(riser(d[19]), S[19], -14)
fx.add(heartbeat(0.6), END + 0.35, -14)
fx.add(boom(1.8, 50), END + BLACK, -10)
fx.add(pop(), END + BLACK + 0.55, -10)
fx.add(chime(1.4), END + BLACK + 1.3, -12)
finish(ep, mus, fx)
