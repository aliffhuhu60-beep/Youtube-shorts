# ---------- score ----------
mus = Mix(TOTAL)
quiet_from, quiet_to = ST[11], ST[12]
section(mus, 0.0, ST[5], ["Dm", "Bb", "F", "C"], bpm=120)                                         # the town gathers
section(mus, ST[5], quiet_from, ["Dm", "Gm", "Bb", "A"], mel=True, bass=False, melg=-19, oct_=-12)  # the wish
section(mus, ST[13], ST[15], ["Dm", "Bb", "Gm", "A"], mel=False, bass=False, padg=-15, oct_=-12)   # quiet well
section(mus, ST[15], END + 0.3, ["F", "C", "Dm", "Bb", "F", "C", "Bb", "C"], bpm=110, mel=True, bass=True, melg=-14)  # joy + ending
mus.add(pad(mtof(53), 3.2), END - 0.4, -14)
for k, n in enumerate((77, 81, 84, 89)):
    mus.add(celesta(mtof(n), 2.0), END + 1.2 + k * 0.12, -11)
g = np.ones(len(mus.buf)); a, b = int(quiet_from * SR), int(quiet_to * SR)
g[a:b] = 0.03; g[a - int(0.2 * SR):a] = np.linspace(1, 0.03, int(0.2 * SR)); mus.buf *= g

# ---------- SFX ----------
fx = Mix(TOTAL)
fx.add(rev(whoosh(1.0, True)), 0.0, -6); fx.add(boom(1.6, 60), 0.05, -8)
for k in range(int(durs[1] / 0.5) + 1):
    fx.add(tick(), ST[1] + 0.1 + k * 0.5, -12)
fx.add(murmur(ST[5] - ST[2]), ST[2], -14)
fx.add(snort(), ST[3] + 0.1, -9)
fx.add(crinkle(0.5), word_time(4, "snacks"), -12); fx.add(pop(), word_time(4, "snacks") + 0.2, -14)
fx.add(chime(1.6), ST[5] + 0.1, -18)
fx.add(echo(vseg(6)) * 0.3, word_time(6, "don"), -16)
fx.add(scribble(durs[7]), ST[7], -12)
fx.add(boing(), word_time(8, "horse"), -16)
fx.add(scribble(durs[9] * 0.7), ST[9], -16)
fx.add(whistle_fall(durs[10]), ST[10], -12)
fx.add(splash(), ST[11] + 0.1, -8)
fx.add(boom(2.2, 60), ST[12], -3); fx.add(whoosh(0.5, True), ST[12] - 0.15, -10)
fx.add(bell(2.0, 700), ST[12] + 0.05, -8); fx.add(bell(2.0, 700), ST[12] + 0.9, -12)
fx.add(wind(durs[13] + 0.3), ST[13], -18)
fx.add(creak(0.9), ST[14] + 0.1, -10); fx.add(thump(0.4), ST[14] + 0.3, -12)
fx.add(murmur(durs[15] + 1.0) * 1.6, ST[15], -10)
for k in range(6):
    fx.add(pop(), ST[15] + 0.3 + k * 0.18, -16)
for k in range(3):
    fx.add(bird(0.25, 3000 + k * 400), ST[17] + 0.2 + k * 0.35, -16)
fx.add(snort(), word_time(18, "horse"), -10)
fx.add(boing(), word_time(19, "officially"), -16)
fx.add(rev(whoosh(1.0, True)), ST[20], -10)
fx.add(chime(1.6), word_time(21, "last"), -14)
fx.add(boom(3.0, 50), END - 0.05, -8)
fx.add(thump(), END + 0.6, -5)
fx.add(bell(1.4, 1800), END + 1.35, -14)
