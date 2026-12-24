"""The Last Player Online — Part 1 "Midnight Shutdown": score + sound effects (all synthesised)."""
import sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from sound_common import *  # noqa: F401,F403

ep = Ep(HERE); S, d, END = ep.ST, ep.durs, ep.END
mus, fx = Mix(ep.TOTAL), Mix(ep.TOTAL)
CUE = {}


def cue(name, t):
    CUE[name] = round(float(t), 2)
    return float(t)


# ---- score helpers ----
def full_theme(t0, t1, bars=4, leave=None):
    """Farewell party: chip lead + harp + bass + drums. leave = {part: time it drops out} (players logging off)."""
    e = (t1 - t0) / (bars * 8)
    on = lambda p, t: leave is None or t < leave.get(p, 1e9)
    for k in range(bars * 8):
        t, n, ch = t0 + k * e, THEME[k % 64], CHORDS[k // 8 % 8]
        if n > 0 and on("lead", t):
            mus.add(chip(mtof(n), e * 1.9, .25, 3.2), t, -11)
            mus.add(chip(mtof(n + 12), e * 1.2, .5, 7), t + .004, -23)
        if on("harp", t):
            mus.add(harp(mtof((ch[1:] + (ch[1] + 12,))[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]]), 1.2), t, -14)
        if k % 2 == 0 and on("bass", t):
            mus.add(bass(mtof(ch[0] - (0 if ch[0] < 45 else 12) + (7 if k % 8 == 6 else 0)), e * 1.8), t, -11)
        if on("drums", t):
            if k % 8 in (0, 3, 4):
                mus.add(kick(), t, -11)
            if k % 4 == 2:
                mus.add(snare(), t, -20)
            mus.add(hat(), t, -26 if k % 2 else -23)
        if k % 8 == 0 and on("pad", t):
            mus.add(pad(ch[1:], e * 8.6, a=.1), t, -18)


CH_B = [(47, 59, 62, 66), (43, 59, 62, 67), (50, 57, 62, 66), (45, 61, 64, 69)]
LEAD_B = [71, -1, 78, 76, -1, 74, 73, -1,   74, -1, 71, -1, 69, 71, -1, -1,
          69, -1, 74, 78, -1, 76, -1, 81,   -1, 79, 76, -1, 73, -1, 76, -1]


def chase(t0, t1, bars, lead=True, power=1.0):
    """B-minor engine: running sixteenth-feel bass, drums, theme motif bent into minor."""
    e = (t1 - t0) / (bars * 8)
    for k in range(bars * 8):
        t, ch = t0 + k * e, CH_B[k // 8 % 4]
        root = ch[0] - (12 if ch[0] > 46 else 0)
        mus.add(bass(mtof(root + (12 if k % 4 == 3 else 0)), e * .9), t, -10 + 3 * (power - 1))
        mus.add(chip(mtof(ch[1:][k % 3]), e * .8, .125, 12), t, -20)
        mus.add(chip(mtof(ch[1:][(k + 1) % 3] + 12), e * .5, .125, 16), t + e / 2, -26)
        if k % 4 == 0:
            mus.add(kick(), t, -8)
        if k % 8 == 4:
            mus.add(snare(), t, -14)
        mus.add(hat(), t + e / 2, -23)
        if lead and LEAD_B[k % 32] > 0:
            mus.add(chip(mtof(LEAD_B[k % 32]), e * 1.8, .25, 3.5), t, -13)
        if k % 8 == 0:
            mus.add(pad(ch[1:], e * 8.4, 1800, .06), t, -17)


def solo(notes, t0, step, g=-12, wet=.55, detune=0.0):
    """Lonely harp/bell line in a huge room."""
    for k, n in enumerate(notes):
        if n > 0:
            mus.add(room(harp(mtof(n), 2.2, detune * rng.uniform(-1, 1)) + .35 * bell(mtof(n + 12), 2.2), 2.8, wet), t0 + k * step, g)


# ---- 0  hook: the world switches off, one tiny voice left ----
t = cue("hook power-down", 0.0)
fx.add(boom(1.6, 80), t, -6)
fx.add(powerdown(.8), cue("hook 'shut' glide", ep.wt(0, "shut")), -12)
fx.add(pad([38, 45], 2.2, 500), .1, -14)
solo([69, 74, 78], ep.wt(0, "inside") - .05, .17, -15)

# ---- 1-4  farewell: full theme, party, fireworks; then instruments and friends leave one at a time ----
v = [cue(f"player vanish {k + 1}", x) for k, x in enumerate(
    [ep.wt(4, "one"), ep.wt(4, "by") + .12, ep.wt(4, "my") - .02, ep.wt(4, "friends") + .1, ep.wt(4, "vanished"), S[5] - .16])]
full_theme(cue("theme starts", S[1]), S[5], 4, {"drums": v[0], "pad": v[1], "bass": v[2], "harp": v[3], "lead": v[5]})
fx.add(chatter(S[4] - S[1] + .6, 16), S[1], -17)
for k, (x, f) in enumerate([(S[1] + .05, 1.0), (S[1] + 1.35, 1.2), (S[2] + .3, .9), (S[3] - .3, 1.1), (S[3] + .85, 1.25)]):
    fx.add(room(firework(1.8, f), 1.6, .35), x - .38, -13 if k else -10)
    cue(f"firework burst {k + 1}", x)
fx.add(bell(mtof(74), 2.0), cue("clock 'midnight' bell", ep.wt(2, "midnight")), -14)
fx.add(powerdown(.4), ep.wt(2, "off"), -18)
for k, x in enumerate(v):
    fx.add(vanish(1.25 - .1 * k), x, -11)

# ---- 5  countdown ----
beat = .62 / .95
for k, w in enumerate(("THREE", "TWO", "ONE")):
    x = cue(f"countdown {w}", S[5] + .06 + k * beat)
    fx.add(boom(.9, 90 + 14 * k), x, -8)
    fx.add(bell(mtof([69, 74, 78][k]), 1.0), x, -13)
    mus.add(kick(), x + beat / 2, -12)
mus.add(riser(S[6] - S[5]), S[5], -11)
mus.add(pad([57, 61, 64, 69], S[6] - S[5] + .3, 2500), S[5], -12)
fx.add(cheer(S[6] - S[5] - 1.6), S[5] + 1.6, -9)
fx.add(firework(1.8, 1.3), S[6] - .95, -9)

# ---- 6  SHUTDOWN: everything is cut dead, hit, then real silence ----
off = cue("SHUTDOWN hit", S[6] + .02)
for m in (mus, fx):
    m.buf[int(off * SR):] = 0
    a = int(.012 * SR)
    m.buf[int(off * SR) - a:int(off * SR)] *= np.linspace(1, 0, a)
fx.add(boom(.6, 120) * np.linspace(1, 0, int(.6 * SR)), off, -1)
fx.add(powerdown(.42), off, -7)
cue("silence from", off + .55); cue("silence until", S[7])

# ---- 7  log out does nothing ----
bed = drone(S[10] - S[7] + .6, 58.27)
mus.add(bed, S[7] + .3, -13)
fx.add(click(), cue("log-out tap", ep.wt(7, "out")), -8)
fx.add(errorbeep(), cue("error beep", ep.wt(7, "nothing") - .06), -9)
solo([69, 73], S[8] - .5, .24, -17, .6, .02)

# ---- 8  the sky cracks: the theme breaks with it ----
x = cue("SKY CRACK", ep.wt(8, "crack"))
fx.add(room(crack(), 2.4, .5), x, -4)
fx.add(thunder(2.2), x + .15, -14)
frag = np.zeros(int(3.4 * SR))
for k, n in enumerate([81, 78, 74, 81, 77, 74, 72, 68, 65, 61]):
    c = chip(mtof(n) * (1 - .012 * k), .3 + .02 * k, .25, 4)
    i = int(k * (.15 + .017 * k) * SR)
    frag[i:i + len(c)] += c[:len(frag) - i]
mus.add(crush(frag, 11, 4), x + .22, -13)

# ---- 9  the edge of the world disappears, tile by tile ----
L = S[10] - S[9]
fx.add(tiles(L, 5, 30), cue("tile deletion starts", S[9] + .1), -11)
fx.add(band(noise(L), hi=130) * np.linspace(.3, 1, int(L * SR)), S[9], -4)
mus.add(riser(L - .1), S[9], -12)
fx.add(boom(1.0, 60), cue("edge falls 'disappear'", ep.wt(9, "dis")), -9)

# ---- 10-13  Tuto: comic light over a ticking chase pulse ----
fx.add(boops("hi"), cue("Tuto appears (boops)", S[10] - .2), -7)
e = (S[12] - S[10]) / 24
for k in range(24):                                                            # plucky tiptoe figure
    n = [50, -1, 57, -1, 54, -1, 57, 62][k % 8] + (0 if k < 16 else -3)
    if n > 0 and k > 0:
        mus.add(chip(mtof(n), e * .8, .5, 14), S[10] + k * e, -13)
        mus.add(harp(mtof(n + 24), .5), S[10] + k * e, -19)
fx.add(boing(), cue("jump! boing", ep.wt(10, "jump!") + .02), -10)
fx.add(boops("sad"), ep.wt(11, "twelve") - .12, -16)
fx.add(boops("tip"), cue("Tuto tip boops", S[12] - .16), -10)
chase(cue("chase begins", S[12]), S[14], 2, lead=False, power=.8)
fx.add(tiles(S[14] - S[10], 6, 14), S[10], -23)

# ---- 14  shops, bridge, drained forest ----
br, fo = ep.wt(14, "over"), ep.wt(14, "through")
chase(S[14], cue("forest: music drains", fo), 1, power=1.2)
fx.add(whoosh(.5), cue("shops whoosh", S[14] + .02), -13)
for k in range(int((br - ep.wt(12, "run")) / .19)):
    fx.add(step(), ep.wt(12, "run") + k * .19, -13)
x, k = cue("bridge planks start", br), 0
while x < fo - .08:
    fx.add(plank(), x, -8)
    x, k = x + .165, k + 1
for q in range(7):                                                            # planks falling away behind
    fx.add(plank(420 - q * 34, .3), br + .35 + q * .1, -17)
fx.add(wind(S[15] - fo + .3, 520), fo, -11)
mus.add(pad([47, 54, 62, 66], S[15] - fo + .2, 700, .2), fo, -10)
colour = cue("colours gone", ep.wt(14, "colours"))
for k, n in enumerate([78, 76, 74, 71, 66]):                                  # colour leaking out of the tune
    mus.add(room(harp(mtof(n), 1.2, -.006 * k), 2.0, .5) * (1 - .13 * k), fo + .15 + k * .26, -13)
for k in range(int((S[15] - fo) / .22)):
    fx.add(step(.4), fo + k * .22, -18)

# ---- 15  castle: last sprint ----
top = ep.wt(15, "last", 1)
chase(cue("castle sprint", S[15]), cue("chase stops 'last'", top), 2, power=1.2)
for k in range(int((top - S[15]) / .18)):
    fx.add(step(), S[15] + k * .18, -14)
fx.add(tiles(top - S[15], 8, 34), S[15], -16)
mus.add(riser(top - S[15] - .9), S[15] + .9, -14)
fx.add(room(boom(1.6, 58), 2.5, .5), top, -5)
mus.add(room(pad([35, 47, 54], .9, 900, .02), 2.5, .6), top, -11)

# ---- 16-17  the throne room: door, sobs, lonely theme ----
fx.add(room(bigdoor(1.5), 2.6, .6), cue("castle door opens", ep.wt(16, "opened") - .1), -8)
fx.add(room(boom(1.2, 52), 2.6, .6), cue("door stops, hall opens", ep.wt(16, "and") - .02), -11)
cry = cue("first sob", ep.wt(16, "crying") - .46)
for x, L, f, g in [(cry, .36, 112, -12), (cry + .95, .5, 104, -10), (S[17] - .12, .3, 116, -17),
                   (ep.wt(17, "after") - .38, .3, 118, -17), (S[18] - .62, .55, 100, -9)]:
    fx.add(room(sob(L, f), 2.8, .6), x, g)
fx.add(wind(S[18] - S[16], 210), S[16] + .3, -17)
b = (S[18] - S[17]) / 8
cue("lonely theme solo", S[17] - .1)
solo([69, -1, 74, 78, 76, -1, 73, -1], S[17] - .1, b, -15, .45)
mus.add(room(pad([47, 54, 62], S[18] - S[16] - .4, 600, .8), 2.5, .4), S[16] + .8, -17)

# ---- 18-20  message panel, players online: two ----
fx.add(room(panel(1.3), 2.0, .4), cue("message panel ON", ep.wt(18, "lit") - .05), -10)
mus.add(pad([50, 57], S[21] - S[18], 420, 1.0), S[18] + .2, -13)
for k in range(4):
    fx.add(chip(mtof(86), .05, .5, 25), S[19] + .1 + k * .2, -21)
two = cue("TWO hit", ep.wt(19, "two"))
fx.add(room(boom(1.8, 55), 2.6, .5), two, -5)
fx.add(room(bell(mtof(81), 2.6) + .8 * bell(mtof(86), 2.6), 2.8, .6), two, -12)
mus.add(room(pad([50, 57, 64, 69], 1.6, 1500, .02), 2.4, .5), two, -13)
for k in range(2):
    fx.add(heartbeat(), cue(f"heartbeat {k + 1}", S[20] + .1 + k * .8), -7)
solo([69, 74], S[20] + .35, .5, -17)

# ---- 21  closing line answers the hook ----
fx.add(powerdown(.6), ep.wt(21, "shut"), -17)
al = cue("'alone' answer notes", ep.wt(21, "alone"))
solo([78, 76, 81], al - .06, .2, -11)
mus.add(room(harp(mtof(69), 2.0), 2.6, .7), cue("PLAYER 2 replies (motif from elsewhere)", END + .12), -13)
mus.add(room(harp(mtof(74), 2.0), 2.6, .7), END + .37, -13)
mus.add(room(harp(mtof(78), 2.0), 2.6, .7), END + .62, -13)
mus.add(pad([50, 57, 62, 66], ep.TOTAL - al - .1, 1100, .6), al, -13)

# ---- end card: warm bars of the theme ----
t0 = cue("end card", END + BLACK)
fx.add(boom(1.2, 62), t0, -10)
fx.add(pop(), cue("end-card pop", t0 + .55), -11)
fx.add(room(chime(1.2), 1.6, .3), cue("end-card chime", t0 + 1.3), -14)
e = (ENDC - .5) / 8
for k, n in enumerate(THEME[:8]):
    if n > 0:
        mus.add(chip(mtof(n), e * 1.9, .25, 3), t0 + k * e, -13)
        mus.add(harp(mtof(n + 12), 1.0), t0 + k * e, -17)
    mus.add(harp(mtof([50, 57, 62, 66, 69, 66, 62, 57][k]), 1.2), t0 + k * e, -14)
mus.add(bass(mtof(38), 1.6), t0, -11)

voice, bedmix = finish(ep, mus, fx, mus_db=-1.0, fx_db=-2.0, duck_mus=10.0, duck_fx=6.5)
if "-v" in sys.argv:
    np.savez("/tmp/lpo_stems.npz", voice=voice, bed=bedmix, mus=mus.buf, fx=fx.buf)
for k, x in sorted(CUE.items(), key=lambda c: c[1]):
    print(f"{x:6.2f}  {k}")
