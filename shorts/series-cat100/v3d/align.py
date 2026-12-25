"""Word-level caption timing: sentences are pinned to the real pauses in the voice, words spread inside. Writes caps.json."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
E = Path(sys.argv[1]); SR = 16000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(E / "voice.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
D = [float(v) for v in (E / "durations.txt").read_text().split(",")]; L = [l.strip() for l in (E / "script.txt").read_text().splitlines() if l.strip()]
caps, t0 = [], 0.0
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
        cur = []
        for k in range(len(w)):
            cur.append(k)
            if (len(cur) >= 4 and len(w) - k > 2) or (re.search(r"[.,?!;:]\"?$", w[k]) and len(cur) >= 2) or k == len(w) - 1 or (re.search(r"[.?!]\"?$", w[k])):
                caps.append({"a": round(t0 + T[cur[0]], 3), "z": round(t0 + Z[k] + .1, 3), "w": [[w[j].upper(), round(t0 + T[j], 3)] for j in cur]}); cur = []
    t0 += d
for p, n in zip(caps, caps[1:]): p["z"] = min(max(p["z"], n["a"] - .04 if n["a"] - p["z"] < .5 else p["z"]), n["a"] - .03)
(E / "caps.json").write_text(json.dumps(caps, ensure_ascii=False)); print(E.name, len(caps), "captions")
