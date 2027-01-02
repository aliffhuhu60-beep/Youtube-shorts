"""Day 30 sound (Clean mix, real recordings): Moss comes up the tunnel, the light dies, teeth, Biscuit puffs up, the dog sits, the radio. Every effect sits on a cue from shots.js. Dry and short; no reverb, no added tails."""
import sys
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parent / "v3d"))
from sound3d import *  # noqa
S = Clean(H)
jingle = lambda st=5, d=.22, lo=1800: rec("chain-1", st, d=d, lo=lo, r=.1)
def pads(i):  # big soft paws, closer every step; the buckle jingles on every other one
    L = [(rec(f"footstep_concrete_00{i % 5}", -3, lo=110, hi=3500), 0, 0), (rec(f"footstep_carpet_00{(i + 2) % 5}", -2, lo=110), .012, -2), (rec(f"impactSoft_medium_00{i % 4}", -3, lo=130, hi=1600), .005, -4)]
    claw = rec("footstep_wood_00%d" % (i % 5), 2, d=.09, lo=1500, hi=8000)
    return layer(*L, (claw, .02, -2), (rec("metalClick", -1 + i % 2, d=.12, lo=2000, hi=9000), .05, -4 if i % 2 else -6))
paws = lambda i: layer((rec(f"footstep_wood_00{i % 5}", 5, d=.12), 0, 0), (rec(f"footstep_carpet_00{(i + 1) % 5}", 3, d=.12), .045, -3))

# ---- beds and music: tense and dark 1-4, light for the fact, held breath, warm and funny, uneasy, one playful sting
S.bed(rec("bass-rumble-long", hi=400), 0, 4, -4); S.bed(rec("wind-4", hi=900), 0, 4, -14)
for k in range(int(S.s[4] / .84)): S.m.add(rec("drum-4" if k % 2 else "drum-3", -3, hi=900), k * .84, -8)
S.mu(warm(float(S.d[4]), (261.6, 329.6, 392)), 4, 0, -10)
S.bed(rec("wind-2", -5, hi=450), 5, 6, -15)
S.mu(warm(float(S.s[8] - S.s[6]), (196, 246.9, 293.7)), 6, 0, -9); S.mu(rec("sting-warm-short"), 6, .5, -9)
for i in (6, 7):
    for k in range(int(S.d[i] / .62)): S.mu(rec("drum-2" if k % 2 else "drum-1", 2, d=.3, hi=1500), i, .1 + k * .62, -13)
S.bed(rec("bass-rumble-medium", -2, hi=350), 8, 11, -7); S.bed(rec("wind-3", -4, hi=600), 8, 11, -15)
S.mu(rec("riser-2s-soft"), 9, max(0, S.d[9] - 2.0), -11); S.mu(rec("sting-playful-short"), 11, 0, 0)
# music drops out just before the two shocks
for name, lead in (("growl", .45), ("roar", .55)):
    t = S.cues(name)[0]; S.hush(0, t - lead, 0, t + .1)

# ---- effects on the cues
S.cue("pad", pads, -5, soft=True)
S.cue("heart", rec("heartbeat-1"), 1)
S.cue("out", layer((rec("mechanical-switch-heavy", -2), 0, 0), (rec("click-toggle-on-firm", -5), .05, -5)), -1)
S.act("dog", "growl", "growl", 0)
S.cue("eyes", layer((rec("impact-medium-soft", -2, d=.7, lo=120, r=.2), 0, 0), (rec("click-toggle-on-firm", -7), 0, -6)), -1)
S.act("dog", "bark", "roar", 2, st=-7); S.cue("roar", rec("roar-4", -2, d=.9, r=.2, hi=4500), 0)
S.cue("snap", layer((rec("impactPlank_medium_001", 1, d=.14), 0, 0), (rec("knock-1", -2, d=.14), .005, -2), (rec("metalClick", -6, d=.08, hi=4000), 0, -9)), 2)
S.act("pickles", "yowl", "yelp", -3, d=.45)
S.cue("scurry", paws, -3)
S.cue("puff", layer((rec("whoosh-fast-medium", -2), 0, 0), (rec("foley-fabric-slide", 2, d=.45), 0, -3), (rec("cloth3"), .08, -4)), 0)
S.act("biscuit", "hiss", "hiss", -1)
S.cue("factpop", rec("pop-medium-in"), -4)
S.act("biscuit", "hiss", "spit", -4, d=.4, seed=2)
S.cue("breath", rec("breath-3", -6, d=1.2, lo=100, hi=4000, a=.08, r=.25), -2)
S.cue("sit", layer((rec("impactSoft_heavy_002", -4), 0, 0), (rec("cloth2", -3), 0, -5), (rec("impactWood_heavy_001", -5, hi=700), .02, -7), (jingle(4, .3), .09, -9)), 1, dt=.12)
S.act("dog", "whine", "whine", -2)
S.act("dog", "bark", "bark", 0, st=-4)
S.cue("wag", lambda i: layer((rec(f"impactSoft_medium_00{i + 1}", -2), 0, 0), (rec(f"footstep_carpet_00{i + 2}"), .16, -2), (rec("cloth4", d=.2), 0, -8)), 0)
S.act("dog", "pant", "pant", -4)
S.cue("lamp", lambda i: rec("click-toggle-on-firm", (2, 4, 1)[i % 3]), -3)
S.cue("tag", layer((jingle(7, .3), 0, 0), (rec("bell-1", 9, d=.35, r=.2), .04, -8), (rec("metalClick", 3, d=.12), 0, -6)), -2)
S.cue("crackle", rec("digital-static", d=.55, lo=500, hi=5000, r=.12), -5)
S.cue("led", rec("digital-radio", d=.6, lo=600, hi=4500, r=.15), -8)
S.act("pickles", "ask", "gasp", -1, d=.4); S.act("bean", "ask", "gasp", -5, dt=.07, d=.35, seed=4)
S.cue("boom", layer((rec("boom-hit-medium", lo=110), 0, 0), (rec("impactWood_heavy_000", -4, lo=120, hi=2000), 0, -3)), 0)
S.cue("pulse", layer((rec("impact-deep-hard", lo=120, d=.8, r=.25), 0, 0), (rec("heartbeat-1", 3, lo=100), .02, -2)), 0)
S.cue("card", rec("boom-hit-medium"), 0); S.cue("pill", rec("pop-large-in"), -3)
S.cue("leap", rec("swish-medium"), -4); S.cue("press", rec("click-button-firm"), 0); S.cue("ding", rec("bell-3"), -2)
_t = S.cues('crackle')[0]; S.m.add(loop(rec('digital-static', lo=700, hi=4200, at=.1), float(S.s[10]) - _t, .2), _t, -15)  # the radio stays open under the voice
S.write()
