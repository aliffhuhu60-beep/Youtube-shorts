"""Word-level caption timing: sentences are pinned to the real pauses in the voice, words spread inside. Writes caps.json."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
E = Path(sys.argv[1]); SR = 16000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(E / "voice.flac"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
RAW = Path(__file__).resolve().parents[3] / f".cache/cat100/voice/raw-{E.resolve().name}.npy"
if RAW.exists():
    r = np.load(RAW); n = int(len(r) / 24000 * SR)
    if abs(n - len(x)) < SR * .3: x = (np.interp(np.arange(n) * 24000 / SR, np.arange(len(r)), r)).astype(np.float32); x = x / .5  # fixed gain, same for every vote version
D = [float(v) for v in (E / "durations.txt").read_text().split(",")]; L = [l.strip() for l in (E / "script.txt").read_text().splitlines() if l.strip()]
VAR = (E / "variant.txt").read_text().strip() if (E / "variant.txt").exists() else ""
L = [re.sub(r"^\[[A-Z]\] ", "", l) for l in L if not re.match(r"\[[A-Z]\] ", l) or l.startswith(f"[{VAR}] ")]; assert len(L) == len(D), f"{len(L)} lines vs {len(D)} durations"
caps, t0 = [], 0.0
try:  # local Whisper gives the real start of every word; without it, words are spread between the pauses
    from faster_whisper import WhisperModel
    W = WhisperModel("small.en", compute_type="int8")
except Exception: W = None
import difflib
def heard(s, words):
    """Start/end of each script word as heard in s, or None when recognition disagrees too much."""
    if W is None: return None
    pad = SR // 5; y = np.concatenate([np.zeros(pad, np.float32), s, np.zeros(SR // 3, np.float32)]); q = [w for g in W.transcribe(y, language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False, initial_prompt=" ".join(words))[0] for w in g.words]
    n = lambda v: re.sub(r"[^a-z0-9]", "", v.lower()); m = difflib.SequenceMatcher(None, [n(v) for v in words], [n(v.word) for v in q], autojunk=False); r = [None] * len(words)
    for i, j, k in m.get_matching_blocks():
        for e in range(k): r[i + e] = (q[j + e].start - pad / SR, q[j + e].end - pad / SR)
    return r if sum(v is not None for v in r) >= .6 * len(words) else None
for d, line in zip(D, L):
    a, _, c = line.partition("||"); a = re.sub(r"^@\S+ |^~\S+ |\{[^}]*\}", "", a.strip()); c = c.strip() or a
    if c != "-" and not a.startswith("[pause"):
        s = x[int(t0 * SR):int((t0 + d) * SR)]; h = int(.01 * SR); e = np.sqrt(np.convolve(s ** 2, np.ones(3 * h) / (3 * h), "same"))[::h]; q = e < max(.012, e.max() * .05)
        on = np.where(~q)[0]; b0, b1 = on[0] * .01, on[-1] * .01 + .03; runs, i = [], on[0]
        while i < on[-1]:
            if q[i]:
                j = i
                while q[j]: j += 1
                runs.append((i * .01, j * .01)); i = j
            i += 1
        w = c.split(); sp = a.split(); br = [k for k in range(len(w) - 1) if re.search(r"[.,?!;:]\"?$", w[k])]
        # weight = spoken length (numbers are read as words)
        wt = [len(re.sub(r"\W", "", v)) + 1.5 for v in w]
        if w[0] == "DAY": wt[1] = 13
        if "75" in w: wt[w.index("75")] = 12
        pau = sorted(sorted([r for r in runs if r[1] - r[0] > .07], key=lambda r: r[0] - r[1])[:len(br)])
        if len(pau) < len(br):  # weak commas: keep the strongest breaks nearest to the pauses found
            cum = np.cumsum(wt) / sum(wt); keep = []
            for r in pau: f = (r[0] - b0) / (b1 - b0); k = min((k for k in br if k not in keep), key=lambda k: abs(cum[k] - f)); keep.append(k)
            br = sorted(keep)
        segs, st, ta = [], 0, b0
        for k, r in zip(br, pau): segs.append((st, k + 1, ta, r[0])); st, ta = k + 1, r[1]
        segs.append((st, len(w), ta, b1)); T = [0] * len(w); Z = [0] * len(w)
        for i0, i1, ta, tb in segs:
            tot, u = sum(wt[i0:i1]), 0
            for k in range(i0, i1): T[k] = ta + (tb - ta) * u / tot; u += wt[k]; Z[k] = ta + (tb - ta) * u / tot
        H = heard(s, w)
        if H:  # keep the heard times, fill the gaps by spoken length
            T2 = [h[0] if h else None for h in H]; T2[0] = b0; anchors = [k for k in range(len(w)) if T2[k] is not None] + [len(w)]; end = b1
            for a0, a1 in zip(anchors, anchors[1:]):
                z = T2[a1] if a1 < len(w) else end; tot = sum(wt[a0:a1]); u = 0
                for k in range(a0, a1): T2[k] = T2[a0] + (z - T2[a0]) * u / tot; u += wt[k]
            # a word that follows a pause starts when the voice comes back
            for k in range(1, len(w)):
                for ra, rb in runs:
                    if rb - ra > .1 and ra - .06 <= T2[k] < rb: T2[k] = rb
            T = [max(b0, min(b1 - .04, v)) for v in T2]
            for k in range(1, len(w)): T[k] = max(T[k], T[k - 1] + .04)
            Z = [min(T[k + 1], next((ra for ra, rb in runs if rb - ra > .15 and T[k] < ra < T[k + 1]), T[k + 1])) for k in range(len(w) - 1)] + [b1]
        else: print("  line", D.index(d) + 1, "timed by pauses")
        cur = []
        for k in range(len(w)):
            cur.append(k)
            if (len(cur) >= 4 and len(w) - k > 2) or (re.search(r"[.,?!;:]\"?$", w[k]) and len(cur) >= 2) or k == len(w) - 1 or (re.search(r"[.?!]\"?$", w[k])):
                caps.append({"a": round(t0 + T[cur[0]], 3), "z": round(t0 + Z[k] + .1, 3), "w": [[w[j].upper(), round(t0 + T[j], 3)] for j in cur]}); cur = []
    t0 += d
for p, n in zip(caps, caps[1:]): p["z"] = min(max(p["z"], n["a"] - .04 if n["a"] - p["z"] < .5 else p["z"]), n["a"] - .03)
(E / "caps.json").write_text(json.dumps(caps, ensure_ascii=False)); print(E.name, len(caps), "captions")
