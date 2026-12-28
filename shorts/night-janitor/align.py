"""Word timings for the captions: python align.py <lines_dir>  ->  align.json  (trim points + one start time per script word)"""
import json, pathlib, re, sys
import numpy as np, librosa
from faster_whisper import WhisperModel
LD = pathlib.Path(sys.argv[1]); L = [l.strip() for l in (pathlib.Path(__file__).parent / "script.txt").read_text().splitlines() if l.strip()]
m = WhisperModel("small", compute_type="int8"); out = []; norm = lambda s: re.sub(r"[^a-z']", "", s.lower())
for i, l in enumerate(L):
    y, _ = librosa.load(LD / f"line{i:02}.wav", sr=16000); r = librosa.feature.rms(y=y, frame_length=640, hop_length=160)[0]; on = np.where(r > .035 * r.max())[0]; a, b = max(0, on[0] / 100 - .03), min(len(y) / 16000, on[-1] / 100 + .08)
    seg, _ = m.transcribe(y, language="en", word_timestamps=True, initial_prompt=l); W = [w for s in seg for w in s.words]; S = l.split(); ok = [norm(w.word) for w in W] == [norm(x) for x in S]
    if ok: w = [max(a, x.start) for x in W]; w[0] = a
    else: c = np.cumsum([0] + [len(x) + 1.5 for x in S]); w = [float(a + (b - a) * q / c[-1]) for q in c[:-1]]
    out.append({"trim": [a, b], "w": [float(q) for q in w]}); print(i, round(b - a, 2), "OK " if ok else "EST", "|", " ".join(x.word.strip() for x in W))
(LD / "align.json").write_text(json.dumps(out))
