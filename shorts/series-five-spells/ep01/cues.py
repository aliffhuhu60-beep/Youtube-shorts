# Silences are part of the story: BEFORE/AFTER are seconds around a line.
START, TAIL = 0.15, 2.4
BEFORE = {1: .25, 3: .35, 4: .5, 5: .9, 9: .5, 10: 2.2, 11: .7, 12: 1.0, 14: .3, 15: .5, 18: .2, 19: .8, 20: 3.0, 21: .6, 22: .5, 23: 1.4, 24: .8, 26: .9}
AFTER = {0: .55, 2: .6, 3: .35, 6: .2, 8: .5, 9: .25, 13: .35, 16: .12, 17: .3, 25: .5, 26: .35}
LEVEL = {5: -3, 10: -1, 12: 0, 23: -1, 26: -2}
DUCK = 5
def cues(s, a, b, end):
    # cold open: the dragon is already there
    s.sfx("bass-rumble-long", 0, -21, fo=1.5); s.sfx("roar-2", .0, -19, rate=.7, hi=2600, fo=.6)
    # the library: soft air high in the shelves, almost nothing
    s.bed("wind-4", a(1) - .4, a(9) + .6, -47, lo=120, hi=900)
    s.sfx("whoosh-slow-soft", a(2) + .5, -27); s.sfx("dropLeather", b(2) + .12, -20)
    for k in range(5): s.sfx(["cloth1", "cloth3", "cloth2", "cloth4", "cloth1"][k], a(3) - .3 + k * .62, -29, rate=.9 + .05 * (k % 3))   # broom strokes
    s.sfx("breath-3", b(4) + .05, -24, rate=.85, dur=1.0, fo=.3)
    s.sfx("paper-1", a(5) - .12, -25); s.sfx("dropLeather", b(5) + .08, -24); s.sfx("paper-2", a(7) - .1, -27); s.sfx("paper-1", a(8) + .5, -28, rate=.9)
    # roof comes off
    r = b(9) + .2
    s.sfx("creak3", r - .1, -21, rate=.7); s.sfx("boom-hit-strong", r + .42, -10); s.sfx("bass-rumble-long", r + .45, -15, fo=2)
    for k in range(7): s.sfx(f"impactMining_00{k % 5}", r + .5 + k * .19, -15 - k * 1.3, rate=.65 + .05 * (k % 4)); s.sfx(f"impactWood_heavy_00{k % 5}", r + .6 + k * .23, -19 - k)
    s.bed("wind-1", r + .5, a(19), -37, lo=90, hi=2400, fade=.8)
    for k in range(3): s.sfx("impact-deep-hard", a(11) - .5 + k * .8, -19, rate=.75)
    s.sfx("roar-3", b(11) + .1, -19, rate=.62, hi=2200, fo=.5); s.sfx("cloth2", a(12) - .5, -27, rate=.8)
    s.sfx("paper-2", b(15) - .2, -19); s.sfx("paper-1", b(15) + .02, -22)
    # the breath in, then silence, then toast
    s.sfx("breath-3", a(19) - .7, -15, rate=.5, hi=3000, fi=.4, fo=.4); s.sfx("heartbeat-1", b(19) + .1, -20)
    p = b(19) + .95
    s.sfx("whoosh-5", p - .15, -18, rate=.6); s.sfx("impactTin_medium_002", p, -12, rate=.8); s.sfx("boom-drop-soft", p + .05, -9); s.sfx("impactSoft_heavy_001", p + .08, -9, rate=.55); s.sfx("bell-2", p + .02, -25, fo=.4)
    for k in range(6): s.sfx("eat-1", p + .9 + k * .17, -26 - k, rate=.7 + .1 * (k % 3))   # crust crackling as it settles
    s.bed("wind-4", a(20) - .6, a(23), -42, lo=120, hi=1600, fade=.5)
    s.sfx("eat-2", a(22) + .5, -19, rate=.55); s.sfx("roar-4", a(22) + 1.1, -21, rate=.7)
    for k in range(16): s.sfx(f"footstep_wood_00{k % 5}", b(22) - .55 + k * .2, -19 - max(0, k - 6) * .8, rate=.95 + .03 * (k % 3))
    # the page burns; near silence for the last beat
    s.sfx("paper-1", a(23) - .2, -24, rate=.6); s.sfx("whoosh-slow-soft", a(23) + .5, -28, rate=.7)
    s.bed("wind-4", a(23) - .6, end, -48, lo=150, hi=800, fade=1)
    s.sfx("heartbeat-2", a(25) - .35, -25); s.sfx("heartbeat-2", b(25) + .05, -24); s.sfx("cloth3", a(26) - .3, -30); s.sfx("paper-2", a(27) - .1, -25)
    for k in range(8): s.sfx(f"footstep_wood_00{k % 5}", b(27) + .1 + k * .21, -22 - k * .6)
    s.sfx("bell-2", b(27) + 1.2, -30, rate=.7, fo=.6)
