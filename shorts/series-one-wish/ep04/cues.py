# ---------- score ----------
mus = Mix(TOTAL)
quiet_from, quiet_to = ST[14], ST[15]
section(mus, 0.0, ST[3], ["Dm", "Gm", "Bb", "A"], mel=True, bass=False, melg=-19, oct_=-12)   # eerie open
section(mus, ST[3], ST[7], ["Dm", "Bb", "Gm", "A"], mel=False, bass=False, padg=-15)            # 1926 memory
section(mus, ST[7], ST[10], ["Dm", "Bb", "F", "C"])                                              # dry joke, playful
section(mus, ST[10], quiet_from, ["Dm", "Gm", "Bb", "A"], bpm=132, mel=True, bass=True, melg=-17)  # the run
section(mus, ST[15], END + 0.3, ["F", "C", "Dm", "Bb"], mel=True, bass=False, padg=-15, melg=-16)  # hope
mus.add(pad(mtof(50), 3.2), END - 0.4, -14)
mus.add(celesta(mtof(74), 2.0), END + 1.35, -10); mus.add(celesta(mtof(81), 2.0), END + 1.45, -13)
g = np.ones(len(mus.buf)); a, b = int(quiet_from * SR), int(quiet_to * SR)
g[a:b] = 0.03; g[a - int(0.2 * SR):a] = np.linspace(1, 0.03, int(0.2 * SR)); mus.buf *= g

# ---------- SFX ----------
fx = Mix(TOTAL)
fx.add(rev(whoosh(1.0, True)), 0.0, -6); fx.add(boom(1.6, 60), 0.05, -8)
fx.add(echo(vseg(0)) * 0.35, ST[0] + 0.2, -14)
for k in range(int(durs[1] / 0.5) + 1):
    fx.add(tick(), ST[1] + 0.1 + k * 0.5, -14)
fx.add(chime(1.6), ST[2] + 0.1, -18)
fx.add(crinkle(0.6), ST[3], -12); fx.add(scribble(durs[4] * 0.8), ST[4] + 0.1, -16)
fx.add(splash(1.4), ST[5] + 0.3, -16)
for k in range(5):
    fx.add(crinkle(0.3), ST[6] + 0.1 + k * 0.3, -18)
fx.add(snort(), word_time(7, "horse"), -9)
fx.add(boing(), word_time(8, "horse"), -15)
fx.add(boom(0.8, 55), word_time(9, "note"), -10)
fx.add(scribble(0.9), ST[10] + durs[10] * 0.35, -14); fx.add(boom(1.6, 45), word_time(10, "milo"), -9)
fx.add(bell(1.6, 900), ST[11] + 0.05, -8); fx.add(bell(1.6, 900), ST[11] + 0.75, -11)
for k in range(int((ST[14] - ST[12]) / 0.22)):
    fx.add(step(0.15), ST[12] + 0.05 + k * 0.22, -15)
fx.add(whoosh(0.6, False), ST[13], -12); fx.add(wind(ST[15] - ST[12]), ST[12], -16)
for k in range(int(durs[14] / 0.5) + 1):
    fx.add(heartbeat(0.5), ST[14] + 0.05 + k * 0.5, -12)
fx.add(boom(2.0, 60), ST[15], -3); fx.add(whoosh(0.5, True), ST[15] - 0.15, -10)
fx.add(crinkle(0.5), ST[16] + 0.1, -12); fx.add(chime(1.4), word_time(16, "one"), -16)
fx.add(echo(vseg(17)) * 0.35, ST[17] + 0.2, -14)
for k in range(int(END - ST[18]) + 1):
    fx.add(tick(), ST[18] + 0.3 + k, -14)
fx.add(boom(3.0, 50), END - 0.05, -6)
fx.add(thump(), END + 0.6, -5)
fx.add(bell(1.4, 1800), END + 1.35, -14)
