#!/usr/bin/env python
"""Consistent character voices with Chatterbox Turbo (MIT), CPU only.

Run:  nice venv-cb/bin/python say.py lines.json
lines.json: [{"who": "PIM", "text": "...", "direction": "quiet", "out": "x.wav",
              "tts_text": "[sigh] ...",   # optional: what is sent to the model (tags, punctuation)
              "seed": 3,                   # optional; default derived from who+text
              "parts": ["A.", "B."], "pause": 0.35}]  # optional: speak sentences separately,
                                           # joined with real silence (slows a rushed line)
Tags the model knows include [laugh] [chuckle] [sigh] [gasp] [cough] [groan] [sniff] [clear throat].
"direction" is kept for the record only: Turbo takes no free-text direction.
Voices are references in voices/ made with Kokoro (Apache-2.0), see voices/voices.json.
No pitch shifting, time stretching, echo, reverb or compression: edge trim, 70 Hz high-pass,
peak safety only. Loudness is set at the mix. Output: 24 kHz mono 24-bit.
The model adds Resemble's inaudible PerTh watermark to every file.
"""
import os, sys, json, time, glob, zlib, warnings
warnings.filterwarnings("ignore")
ROOT = os.path.dirname(os.path.abspath(__file__))
os.environ["HF_HUB_OFFLINE"] = "1"
import numpy as np, soundfile as sf, torch
from scipy.signal import butter, sosfiltfilt

VOICES = json.load(open(os.path.join(ROOT, "voices", "voices.json")))

def clean(w, sr):
    w = sosfiltfilt(butter(2, 70, "highpass", fs=sr, output="sos"), w)
    n = int(sr * 0.02)
    db = np.array([10 * np.log10(np.mean(w[i:i + n] ** 2) + 1e-12) for i in range(0, len(w) - n, n)])
    on = np.where(db > max(db.max() - 45, -60))[0]
    if len(on):
        w = w[max(0, on[0] * n - int(sr * .05)):min(len(w), (on[-1] + 1) * n + int(sr * .15))]
    w = np.array(w)
    a, b = int(sr * .008), int(sr * .03)
    w[:a] *= np.linspace(0, 1, a); w[-b:] *= np.linspace(1, 0, b)
    return (w * min(1.0, 0.89 / (np.abs(w).max() + 1e-9))).astype(np.float32)

def main():
    jobs = json.load(open(sys.argv[1]))
    torch.set_num_threads(2)
    from chatterbox.tts_turbo import ChatterboxTurboTTS
    path = glob.glob(os.path.expanduser("~/.cache/huggingface/hub/models--ResembleAI--chatterbox-turbo/snapshots/*"))[0]
    m = ChatterboxTurboTTS.from_local(path, "cpu")
    conds = {}
    for j in jobs:
        who = j["who"].upper()
        if who not in conds:
            m.prepare_conditionals(os.path.join(ROOT, "voices", VOICES[who]["ref"]))
            conds[who] = m.conds
        m.conds = conds[who]
        torch.manual_seed(j.get("seed", zlib.crc32((who + j["text"]).encode()) % 10**6))
        t = time.time()
        ws = [clean(m.generate(p)[0].numpy().astype(np.float64), m.sr)
              for p in j.get("parts") or [j.get("tts_text", j["text"])]]
        gap = np.zeros(int(m.sr * j.get("pause", 0.35)), np.float32)
        w = np.concatenate([x for p in ws for x in (gap, p)][1:])
        el, d = time.time() - t, len(w) / m.sr
        os.makedirs(os.path.dirname(j["out"]) or ".", exist_ok=True)
        sf.write(j["out"], w, m.sr, subtype="PCM_24")
        print(f"DONE {j['out']}  audio {d:.2f}s  compute {el:.0f}s  ({el / d:.1f}x)", flush=True)

if __name__ == "__main__":
    main()
