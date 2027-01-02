"""Day 29 sound (Clean mix, real recordings): the throw into the lift, the drop, Bean's meow and her hum, the jolt, the tunnel light. Every effect sits on a cue from shots.js.
This is the model for later days: rec() = one recording from tools/sfx_cc0, layer() = a few at once. Dry and short; no reverb, no added tails."""
import sys
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parent / "v3d"))
from sound3d import *  # noqa
S = Clean(H)
steps = lambda i: layer((rec(f"footstep_wood_00{i % 5}", -3), 0, 0), (rec(f"footstep_wood_00{(i + 2) % 5}", -5), .09, -3), (rec("cloth%d" % (1 + i % 4), -2), .04, -9))

# ---- beds and music: quiet, real air and low rumble, a few soft drums
S.bed(rec("bass-rumble-long", hi=400), 0, 4, -4); S.bed(rec("wind-4", hi=900), 4, 10, -13); S.bed(rec("wind-2", -4, hi=600), 8, 11, -9)
for k in range(int(S.s[4] / .84)): S.m.add(rec("drum-4" if k % 2 else "drum-3", -3, hi=900), k * .84, -7)
S.mu(warm(float(S.s[8] - S.s[6]) + .2, (196, 246.9, 293.7)), 6, 0, -9)
S.mu(rec("riser-2s-soft"), 8, .1, -8); S.mu(rec("sting-warm-short"), 9, S.d[9] - 1.2, -10); S.mu(rec("sting-playful-short"), 11, 0, 0)

# ---- effects on the cues
for j, g in enumerate((0, -3)): S.act("shambler", "groan", "horde", g, j * .25, seed=3 + j)
S.cue("steps", steps, 4, soft=True)
S.cue("heart", rec("heartbeat-1"), 2)
S.cue("hold", layer((rec("impactSoft_heavy_001", -3), 0, 0), (rec("impactWood_heavy_002", -2), .05, -3), (rec("creak2", -2), .15, -4)), 1)
S.act("shambler", "strain", "strain", -2, seed=2, st=3)
S.cue("beckon", lambda i: rec("swish-soft"), -3)
S.cue("turn", layer((rec("cloth3"), 0, 0), (rec("footstep_wood_003", -2), .18, -3)), 0)
S.cue("grab", layer((rec("cloth1"), 0, 0), (rec("impactSoft_medium_002"), .02, 0)), 1)
S.cue("throw", layer((rec("whoosh-medium-medium"), 0, 0), (rec("cloth4"), .05, -4)), 1)
S.cue("crash", layer((rec("cinematic-slam-big"), 0, 0), (rec("impactWood_heavy_001", -2), 0, -1), (rec("impactMetal_medium_002", -2), .05, -3)), 4)
S.act("biscuit", "yowl", "yowl", -2)
S.cue("breath", rec("breath-3", -2, d=1.1), -6, soft=True)
S.cue("drop", layer((rec("impactMetal_heavy_004", -5), 0, 0), (rec("mechanical-latch-heavy", -3), 0, -2), (rec("faller-2s-strong", -3, hi=5000), .1, -5), (rec("wind-3", 2), .1, -6)), 3)
S.act("pickles", "yowl", "yelp", -4)
S.cue("hum", hum(2.3), 0)
S.act("bean", "meow", "meow", 1)
S.cue("factpop", rec("pop-medium-in"), -4)
S.act("bean", "ask", "mew", -1)
S.cue("hum2", hum(2.0, seed=5), -1)
S.cue("jolt", layer((rec("impactMetal_heavy_000", -5), 0, 0), (rec("gate-2", -3, d=.8), .05, -3), (rec("chain-3", -2), .1, -4)), 3)
S.cue("stop", layer((rec("impactPlate_heavy_003", -5), 0, 0), (rec("hitlow-1"), 0, -2), (rec("chain-4", -3), .12, -5)), 3)
S.act("biscuit", "yowl", "yowl2", -3, st=1)
S.cue("heart2", rec("heartbeat-1"), 2)
S.cue("slide", layer((rec("mechanical-slider-heavy", -4), 0, 0), (rec("creak1", -3), .1, -4), (rec("impactMetal_medium_001", -4), .75, -4)), 2)
S.cue("blink", lambda i: rec("mechanical-switch-heavy", 2), 0)
S.cue("hush", rec("wind-3", -3, hi=2500), -6, soft=True)
S.cue("card", rec("boom-hit-medium"), 0); S.cue("pill", rec("pop-large-in"), -3)
S.cue("leap", rec("swish-medium"), -4); S.cue("press", rec("click-button-firm"), 0); S.cue("ding", rec("bell-3"), -2)
S.write()
