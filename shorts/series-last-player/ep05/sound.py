"""The Last Player Online — Part 5 "Log Out": score + sound effects (all synthesised)."""
import sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from sound_common import *  # noqa: F401,F403

ep = Ep(HERE); S, END, wt = ep.ST, ep.END, ep.wt
mus, fx, cue = Mix(ep.TOTAL), Mix(ep.TOTAL), Cues()

# ---- 0-2  the offer ----
x = cue("'stay' chord", wt(0, "stay"))
fx.add(boom(1.4, 60), 0, -10)
solo(mus, [69, 74, 78], 0, .2, -14)
mus.add(room(choir((50, 57, 62, 66), S[1] - x + .8, a=.2), 2.4, .4), x, -8)
fx.add(room(emptybell(mtof(74), 2.2), 2.6, .6), cue("'forever' bell", wt(0, "forever")), -13)
cue("offer: soft theme", S[1])
theme(mus, S[1], S[5], 4, {"harp": (0, 1e9), "pad": (0, 1e9), "box": (0, S[2]), "sing": (S[2], 1e9)}, g=-1)
for k in range(3):
    fx.add(room(glowstep(k, .7), 1.6, .3), cue(f"it learns to walk {k + 1}", wt(1, "walk") - .12 + k * .2), -14)
fx.add(keyclick(6, .09), cue("typing", wt(1, "type") - .02), -9)
hi = cue("'hi' two-note ping", wt(1, "hi"))
fx.add(chip(mtof(78), .12, .25, 8), hi, -12); fx.add(chip(mtof(83), .2, .25, 7), hi + .12, -12)

# ---- 3-4  and I wanted to; pancakes ----
x = cue("'really did' note", wt(3, "did"))
mus.add(room(harp(mtof(66), 2.2) + harp(mtof(74), 2.2), 2.4, .5), x, -14)
pk = cue("pancakes (home chord + sizzle)", wt(4, "pancakes"))
siz = band(noise(1.2), 3500, 9000) * (rng.random(int(1.2 * SR)) > .5) * np.exp(-t_(1.2) * 1.6)
fx.add(fade(siz, .06, .4), pk, -24)
for k, n in enumerate((62, 66, 69, 74)):
    mus.add(harp(mtof(n), 1.6), pk + k * .05, -14)

# ---- 5-8  one file; the choice ----
swell(mus, S[5] - .4, S[5], 0, -4)
fl = cue("file icon chime", wt(5, "file"))
fx.add(room(layer(bell(mtof(81), 1.6), chip(mtof(69), .2, .5, 10)), 2, .4), fl, -12)
e = (S[9] - S[5]) / 32
for k in range(32):                                                           # waiting figure: warm, undecided, no lead
    ch = [(43, 55, 59, 62), (45, 57, 61, 64), (47, 59, 62, 66), (43, 55, 59, 64)][k // 8]
    mus.add(harp(mtof(ch[1:][[0, 1, 2, 1][k % 4]] + (12 if k % 8 == 4 else 0)), 1.3), S[5] + k * e, -12)
    if k % 8 == 0:
        mus.add(bass(mtof(ch[0] - 12), 1.6), S[5] + k * e, -13)
        mus.add(pad(ch, e * 8.5, 1100, .2), S[5] + k * e, -13)
for k, x in enumerate(np.linspace(wt(6, "which"), wt(6, "friend") + .4, 4)):
    fx.add(pop(), cue(f"file option {k + 1}", x), -13)
fx.add(needles(6, .12), cue("knitting needles", wt(7, "knitting")), -10)
fx.add(stomp(.6), S[7], -13)
fx.add(boops("tip"), cue("Tuto tip boops", S[8] - .16), -10)

# ---- 9-10  he picks the map ----
swell(mus, S[9] - .01, S[9], 0, -1)
ch = wt(9, "and")
mus.add(pad([45, 52, 57, 61, 64], wt(9, "map") - S[9] + .1, 1500, .8), S[9], -12)
mus.add(riser(wt(9, "map") - ch), ch, -16)
mp = cue("THE MAP (globe chime, theme blooms)", wt(9, "map"))
cut(mp, mus, a=.04)
fx.add(room(bloom(.7), 2, .4), mp, -9)
fx.add(boom(1.2, 65), mp, -8)
fx.add(room(bell(mtof(86), 2), 2.4, .5), mp, -12)
lo = cue("LOG OUT", wt(12, "out"))
theme(mus, mp, S[12], 3, {"sing": (0, 1e9), "harp": (0, 1e9), "pad": (0, 1e9), "bass": (0, 1e9), "high": (S[10], 1e9), "drums": (S[10], S[11]), "counter": (S[11], 1e9)}, g=1, power=1.4)
for k in range(3):
    fx.add(chip(mtof([74, 78, 81][k]), .1, .5, 14), wt(10, "three") + k * .17, -15)
cue("'three megabytes' blips", wt(10, "three"))

# ---- 11-12  the Sweeper holds the door; log out ----
x = cue("broom put down", wt(11, "down"))
fx.add(room(plank(300, .3), 2, .4), x, -5); fx.add(room(plank(260, .3), 2, .4), x + .16, -10)
mus.add(room(bell(mtof(74), 2.4), 2.8, .6), x + .3, -14)                      # its bell is no longer empty
fx.add(room(bigdoor(1.2), 2.2, .5), cue("door held open", wt(11, "held") - .1), -11)
fx.add(room(bloom(1.0, 69), 2.4, .5), cue("door light", wt(11, "door")), -14)
mus.add(room(pad([45, 57, 62, 64], lo - S[12] + .1, 1200, .3), 2.4, .4), S[12] - .1, -11)
solo(mus, [69, 74, 78, 76], S[12], (lo - S[12]) / 4, -13)
cut(lo, mus, fx, a=.02)
fx.add(click(), lo, -5)
fx.add(powerdown(.4), lo + .03, -11)
cue("silence from", lo + .55)

# ---- 13-15  morning ----
am = cue("morning fades in (birds)", S[14] - .35)
fx.add(fade(band(noise(S[16] - am), 200, 900, 1), .6, .5), am, -33)
fx.add(birds(S[16] - am + .2), am, -21)
fx.add(fade(band(noise(1.0), 300, 1500, 1), .1, .4), cue("bed sheets", wt(14, "woke")), -23)
mus.add(room(harp(mtof(62), 2.4) + .7 * harp(mtof(69), 2.4), 1.4, .25), cue("'pancakes' warm chord", wt(14, "pancakes")), -13)
mus.add(harp(mtof(78), 2.0), wt(14, "pancakes") + .12, -14)
pl = cue("file plugged in", wt(15, "in"))
fx.add(click(), pl, -7); fx.add(plank(420, .15), pl + .02, -13)
st = cue("start key pressed", wt(15, "start"))
fx.add(keyclick(1), st, -3)
fx.add(startup(), cue("START-UP CHIME", st + .12), -8)

# ---- 16  Tuto is back ----
fx.add(boops("hi"), cue("Tuto wakes (boops)", S[16] - .14), -8)
kt = wt(16, "kit")
cue("'Kit!' joy (pop + bell)", kt + .28)
fx.add(pop(), kt + .28, -11); fx.add(bell(mtof(86), 1.2), kt + .28, -13)
mus.add(pad([50, 57, 62, 66], S[17] - S[16] + .2, 1600, .5), S[16], -13)

# ---- 17-18  everyone comes back ----
on = cue("ON (full arrangement hits)", wt(19, "on"))
th = cue("48 THOUSAND (burst)", wt(18, "thousand"))
sh = cue("'shut down' dip", wt(19, "shut"))
theme(mus, S[17], sh, 4, {"box": (0, th), "harp": (0, 1e9), "bass": (wt(17, "link"), 1e9), "pad": (wt(17, "everyone"), 1e9),
                          "drums": (S[18], 1e9), "lead": (th, 1e9), "sing": (th, 1e9), "high": (th, 1e9)}, g=0, power=1.5)
fx.add(whoosh(.5), cue("link sent", wt(17, "sent")), -13)
x, k, dt = cue("players return (pings start)", wt(17, "everyone")), 0, .26
while x < th:
    fx.add(room(joinping(k), 1.4, .3), x, -14)
    x, k, dt = x + dt, k + 1, max(.07, dt * .92)
cue("counter runs up", wt(18, "forty"))
fx.add(cheer(1.3), th, -15)
for k, (x, f) in enumerate(((th, 1.1), (th + .55, .9))):
    fx.add(room(firework(1.8, f), 1.8, .4), x - .38, -11)
    cue(f"firework {k + 1}", x)

# ---- 19  it went off; we turned it back on ----
cut(sh, mus, a=.06)
fx.add(powerdown(.55), sh, -14)
mus.add(room(harp(mtof(69), 1.6), 2, .5), sh + .35, -14)
mus.add(riser(on - wt(19, "we")), wt(19, "we"), -11)
for k, n in enumerate((69, 74, 78, 81)):
    mus.add(harp(mtof(n), 1.2), wt(19, "turned") + k * (on - wt(19, "turned")) / 4, -12)
fx.add(room(boom(1.6, 62), 2, .4), on, -4)
fx.add(cheer(1.8), on + .05, -14)
for k, (x, f) in enumerate(((on + .1, 1.0), (on + .8, 1.25), (END + BLACK - .15, .9))):
    fx.add(room(firework(1.8, f), 1.8, .4), x - .38, -11)
    cue(f"finale firework {k + 1}", x)
fin = ep.TOTAL - .75
theme(mus, on, fin, 2, ("lead", "sing", "high", "harp", "bass", "drums", "pad", "counter"), g=1, power=1.6)
f = cue("final chord", fin)
for n in (38, 50, 62, 66, 69, 74, 81):
    mus.add(harp(mtof(n), 1.6), f, -13)
mus.add(bass(mtof(38), .75), f, -9); mus.add(pad([50, 62, 66, 69], .75, 2000, .02), f, -12); mus.add(kick(), f, -9)
cue("end card", END + BLACK)
fx.add(pop(), cue("end-card pop", END + BLACK + .55), -11)
fx.add(room(chime(1.0), 1.6, .3), cue("end-card chime", END + BLACK + 1.3), -16)

v, bed = finish(ep, mus, fx, mus_db=-1.0, fx_db=-2.0, duck_mus=10.0, duck_fx=6.5)
report(cue, v, bed, mus, fx, "ep05")
