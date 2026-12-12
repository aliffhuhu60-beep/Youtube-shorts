# ---------- score ----------
mus = Mix(TOTAL)
quiet_from, quiet_to = ST[14], ST[15]
section(mus, 0.0, ST[8], ["Dm", "Bb", "F", "C"])                                                   # night walk, playful
section(mus, ST[8], quiet_from, ["Dm", "Gm", "Bb", "A"], mel=True, bass=False, melg=-20, oct_=-12)  # creeping
section(mus, ST[15], END + 0.3, ["Dm", "Bb", "Gm", "A"], mel=False, bass=False, padg=-14, oct_=-12)  # dark
mus.add(pad(mtof(50), 3.2), END - 0.4, -14)
mus.add(celesta(mtof(74), 2.0), END + 1.35, -10); mus.add(celesta(mtof(81), 2.0), END + 1.45, -13)
g = np.ones(len(mus.buf)); a, b = int(quiet_from * SR), int(quiet_to * SR)
g[a:b] = 0.03; g[a - int(0.2 * SR):a] = np.linspace(1, 0.03, int(0.2 * SR)); mus.buf *= g

# ---------- SFX ----------
fx = Mix(TOTAL)
fx.add(rev(whoosh(1.0, True)), 0.0, -6); fx.add(boom(1.6, 60), 0.05, -8)
for k in range(int(durs[1] / 0.5) + 1):
    fx.add(tick(), ST[1] + 0.1 + k * 0.5, -14)
for k in range(int(durs[2] / 0.4)):
    fx.add(step(), ST[2] + 0.1 + k * 0.4, -16)
fx.add(wind(ST[8] - ST[2]), ST[2], -16)
fx.add(bell(1.0, 2400), word_time(3, "alone"), -20)
for k in range(int(durs[4] / 0.35)):
    fx.add(step(0.2), ST[4] + 0.1 + k * 0.35, -20)
fx.add(pop(), word_time(5, "waved"), -14); fx.add(snort(), word_time(5, "horse"), -10); fx.add(boing(), word_time(5, "didn"), -16)
fx.add(buzz(), word_time(6, "no"), -13); fx.add(buzz(), word_time(7, "not"), -13)
fx.add(murmur(1.6), ST[8], -16)
fx.add(rev(splash(1.0)), ST[9] - 0.6, -14); fx.add(chime(1.4), ST[9] + 0.15, -18)
fx.add(boom(1.0, 50), word_time(10, "voice"), -12)
fx.add(echo(vseg(11)) * 0.5, word_time(11, "look"), -10)   # the well repeats it
for k in range(int((ST[15] - ST[12]) / 0.7)):
    fx.add(heartbeat(0.6), ST[12] + 0.1 + k * 0.7, -13 + k * 0.6)
fx.add(boom(2.0, 60), ST[15], -3); fx.add(whoosh(0.5, True), ST[15] - 0.15, -10)
fx.add(creak(0.9), ST[16], -12); fx.add(splash(1.2), ST[16] + 0.2, -20)
fx.add(chime(1.6), ST[17] + 0.1, -18); fx.add(boom(1.4, 45), word_time(18, "my"), -8)
fx.add(echo(vseg(19)) * 0.4, ST[19] + 0.2, -14)
fx.add(boom(1.8, 40), word_time(20, "1926"), -9)
for k in range(int(END - ST[21]) + 1):
    fx.add(tick(), ST[21] + 0.3 + k, -14)
fx.add(boom(3.0, 50), END - 0.05, -6)
fx.add(thump(), END + 0.6, -5)
fx.add(bell(1.4, 1800), END + 1.35, -14)
