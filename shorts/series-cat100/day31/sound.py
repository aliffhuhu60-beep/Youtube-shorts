"""Day 31 sound (Clean mix, real recordings): the radio, the green on his shoulder, Bean kneading, four cats purring, the green running out, the lift crash, the run, the white door.
Every effect sits on a cue from shots.js. Dry and short; no reverb, no added tails. The purr is the only synthesised voice."""
import sys
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parent / "v3d"))
from sound3d import *  # noqa
S = Clean(H)
T = lambda i: float(S.s[i])
knead = lambda g: lambda i: layer((rec("cloth%d" % (1 + i % 4), 4, d=.22, lo=1500), 0, 0), (rec(f"footstep_carpet_00{i % 5}", 2, d=.2, lo=300), .015, g))
paws = lambda i: layer(*[(rec(f"footstep_concrete_00{(i + k) % 5}", st, d=.14), t, g) for k, (st, t, g) in enumerate(((-4, 0, 0), (3, .07, -5), (5, .13, -6), (-2, .21, -2), (4, .29, -6)))])

# ---- beds and music: uneasy 1-3, tender 4-7, panic 8-9, held 10-12, playful on 13
S.bed(rec("bass-rumble-long", hi=400), 0, 3, -5); S.bed(rec("wind-4", hi=900), 0, 3, -15)
S.bed(rec("wind-2", -4, hi=600), 3, 7, -18); S.mu(warm(T(7) - T(3), (196, 246.9, 293.7)), 3, 0, -11); S.mu(rec("sting-warm-long"), 6, .1, -9)
S.bed(rec("bass-rumble-long", -2, hi=350), 7, 9, -4)
for k in range(int((T(9) - T(7) - .8) / .42)): S.m.add(rec("drum-4" if k % 2 else "drum-3", -3, hi=900), T(7) + .8 + k * .42, -6)
S.bed(rec("wind-3", -3, hi=1200), 9, 12, -13); S.bed(rec("bass-rumble-medium", hi=250), 9, 12, -11)
S.mu(rec("sting-playful-short"), 12, 0, 0)

# ---- effects and voices on the cues
S.cue("crackle", layer((rec("digital-static", d=.45, lo=600, hi=6000), 0, 0), (rec("digital-radio", d=.4, hi=6000), .05, -3)), 0)
S.cue("boom", layer((rec("boom-drop-soft", d=1.1, hi=900), 0, 0), (rec("boom-hit-medium", d=1.0), 0, -7)), 2)
S.cue("creep", layer((rec("creak3", -7, d=.7, hi=1800), 0, 0), (rec("drip-3", -8, d=.5), .15, -2), (rec("leaves-2", -6, d=.7, hi=2500), .05, -5)), -2)
S.cue("heart", rec("heartbeat-1"), 2)
S.cue("point", layer((rec("cloth2"), 0, 0), (rec("swish-soft"), .05, -5)), 0)
S.act("dog", "whine", "whine", -1)
S.cue("hop", layer((rec("swish-soft", 2), 0, 0), (rec("cloth4", d=.3), .02, -3)), -1)
S.cue("land", layer((rec("impactSoft_medium_001", 2), 0, 0), (rec("footstep_wood_002", 2, d=.2), .03, -2), (rec("cloth1", 4, d=.25, lo=1500), 0, -3)), 2)
S.cue("knead", knead(-4), 1)
S.cue("factpop", rec("pop-medium-in"), -4)
S.cue("knead2", knead(-6), 0)
S.cue("leapin", lambda i: layer((rec(f"impactSoft_medium_00{i + 2}", 3, d=.25), .08, 0), (rec("swish-soft", 1 + i, d=.25), 0, -6)), -2)
for j, (who, g) in enumerate((("biscuit", -3), ("sage", -5), ("pickles", -6), ("bean", -6))): S.act(who, "purr", "purr", g, j * .07, d=2.7, seed=11 + j)
S.cue("reverse", layer((rec("whoosh-slow-soft")[::-1].copy(), 0, 0), (rec("breath-2", -2, d=1.0), .3, -10)), -1)
S.cue("shimmer", rec("shimmer-short-soft"), -2)
S.cue("fall", layer((rec("faller-2s-strong", d=.45, at=.6, hi=5000), 0, 0), (rec("chain-3", -2, d=.45), 0, -3)), 0)
S.cue("crash", layer((rec("cinematic-slam-big", d=1.8), 0, 0), (rec("impactPlate_heavy_001", -4), 0, 0), (rec("impactMetal_heavy_004", -5), .02, -1), (rec("impactWood_heavy_002", -4), .05, -2),
                      (rec("impact-deep-hard", d=1.2), 0, -1), (rec("impactMetal_heavy_002", -2), .17, -4), (rec("chain-4", -3, d=.9), .2, -6), (rec("impactPlate_heavy_003", -6), .36, -7)), 5)
S.act("biscuit", "yowl", "yowl", -2)
S.act("shambler", "groan", "groan", 0, seed=2)
S.cue("claw", layer((rec("mechanical-slider-heavy", 3, d=.6), 0, 0), (rec("creak1", 2, d=.6), .05, -2), (rec("impactTin_medium_002", -3), .1, -3)), 0)
S.cue("gallop", paws, -1)
S.act("dog", "bark", "bark", -1)
S.cue("ring", rec("bell-1", 5, d=.6), -5)
S.act("shambler", "roar", "chase", -2, seed=1)
S.cue("door", layer((rec("mechanical-latch-heavy"), 0, 0), (rec("doorOpen_1", -3), .18, -2), (rec("creak2", -5, d=.8), .3, -6)), 1)
S.cue("light", layer((rec("whoosh-slow-soft", -2), 0, 0), (rec("wind-1", d=1.5, lo=300, a=.25, r=.6), .15, -6)), -2)
S.cue("sting", layer((rec("hitlow-1"), 0, 0), (rec("drum-1", -5), 0, -5)), 0)
S.cue("card", rec("boom-hit-medium"), 0); S.cue("pill", rec("pop-large-in"), -3)
S.cue("leap", rec("swish-medium"), -4); S.cue("press", rec("click-button-firm"), 0); S.cue("ding", rec("bell-3"), -2)
S.write()
