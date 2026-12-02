"""The Endless Train narrator (Tobi) with VoxCPM2 (Apache-2.0), CPU.
Every line is cloned from voice/tobi_ref.wav so the voice stays identical across lines and episodes.
Usage: .venv-voxcpm/bin/python shorts/series-endless-train/voice/voice_tobi.py <ep_dir>
Writes <ep>/voice.mp3 and <ep>/durations.txt (seconds per script line, gap included).
Script lines: "spoken || caption"; "[pause 1.0] || -" inserts silence.
"""
import re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from voxcpm import VoxCPM

HERE = Path(__file__).parent
REF = HERE / "tobi_ref.wav"
REF_TEXT = "On this train, nobody has ever gotten off. My name is Tobi."
STYLE = "Teenage boy, thirteen years old, voice not yet deep, soft and intimate, telling a secret"
SR, GAP = 48000, 0.22

ep = Path(sys.argv[1])
lines = [l for l in (ep / "script.txt").read_text().splitlines() if l.strip()]
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu")

def trim(x, th=0.012):
    idx = np.where(np.abs(x) > th)[0]
    if not len(idx): return x
    return x[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.08 * SR)]

out, durs = [], []
for i, ln in enumerate(lines):
    spoken = ln.split("||")[0].strip()
    p = re.match(r"\[pause ([\d.]+)\]", spoken)
    if p:
        seg = np.zeros(int(float(p.group(1)) * SR))
    else:
        limit = len(spoken.split()) / 1.6 + 1.5          # runaway guard
        for attempt in range(3):
            w = trim(np.asarray(m.generate(text=spoken, reference_wav_path=str(REF), cfg_value=2.0,
                                           inference_timesteps=10, max_len=int(limit * 9) + 10), dtype=np.float32))
            if len(w) / SR <= limit:
                break
            print(f"  retry {attempt + 1}: {len(w) / SR:.1f}s > {limit:.1f}s", flush=True)
        seg = np.concatenate([w, np.zeros(int(GAP * SR))])
    out.append(seg); durs.append(len(seg) / SR)
    print(f"[{i + 1}/{len(lines)}] {durs[-1]:.2f}s {spoken[:50]}", flush=True)

audio = np.concatenate(out)
audio = audio / (np.abs(audio).max() + 1e-9) * 0.9
sf.write(ep / "voice.wav", audio, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(ep / "voice.wav"), "-b:a", "192k", str(ep / "voice.mp3")], check=True)
(ep / "voice.wav").unlink()
(ep / "durations.txt").write_text(",".join(f"{d:.3f}" for d in durs))
print(f"done {sum(durs):.1f}s")
