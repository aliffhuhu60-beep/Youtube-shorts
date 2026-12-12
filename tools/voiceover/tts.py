#!/usr/bin/env python
"""Penjana voice over AI tempatan (Bahasa Melayu & Inggeris).

Enjin:
  voxcpm  - VoxCPM2 (openbmb/VoxCPM2): ekspresif, BM + EN, voice design & clone. Guna .venv-voxcpm
  mms     - Meta MMS-TTS Melayu (facebook/mms-tts-zlm): ringan, BM sahaja. Guna .venv
  kokoro  - Kokoro-82M: ringan, EN sahaja. Guna .venv

Contoh:
  .venv-voxcpm/bin/python tools/voiceover/tts.py -e voxcpm -t "Selamat datang!" --style "Suara lelaki mesra" -o out.wav
  .venv-voxcpm/bin/python tools/voiceover/tts.py -e voxcpm -f skrip.txt --ref suara_saya.wav -o narasi.mp3
  .venv/bin/python tools/voiceover/tts.py -e mms -f skrip.txt -o narasi_bm.wav
  .venv/bin/python tools/voiceover/tts.py -e kokoro -t "Hello world" --voice am_michael --speed 1.1 -o en.wav
"""
import argparse, os, re, subprocess, sys, tempfile
import numpy as np
import soundfile as sf


def split_paragraphs(text):
    """Pecah skrip panjang kepada perenggan/ayat supaya model tak terpotong."""
    parts = []
    for para in re.split(r"\n\s*\n", text.strip()):
        para = " ".join(para.split())
        if not para:
            continue
        if len(para) <= 300:
            parts.append(para)
            continue
        buf = ""
        for s in re.split(r"(?<=[.!?])\s+", para):
            if len(buf) + len(s) > 300 and buf:
                parts.append(buf.strip()); buf = ""
            buf += s + " "
        if buf.strip():
            parts.append(buf.strip())
    return parts


def run_voxcpm(chunks, a):
    from voxcpm import VoxCPM
    m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device=a.device)
    sr = m.tts_model.sample_rate
    out = []
    for c in chunks:
        txt = f"({a.style}){c}" if a.style else c
        kw = dict(text=txt, cfg_value=a.cfg, inference_timesteps=a.steps)
        if a.ref:
            kw["reference_wav_path"] = a.ref
            if a.ref_text:
                kw.update(prompt_wav_path=a.ref, prompt_text=a.ref_text)
        out.append(m.generate(**kw))
        print(f"  [{len(out)}/{len(chunks)}] {c[:60]}", file=sys.stderr)
    return out, sr


def run_mms(chunks, a):
    import torch
    from transformers import AutoTokenizer, VitsModel
    tok = AutoTokenizer.from_pretrained("facebook/mms-tts-zlm")
    m = VitsModel.from_pretrained("facebook/mms-tts-zlm")
    m.config.speaking_rate = a.speed
    out = []
    for c in chunks:
        with torch.no_grad():
            out.append(m(**tok(c, return_tensors="pt")).waveform[0].numpy())
        print(f"  [{len(out)}/{len(chunks)}] {c[:60]}", file=sys.stderr)
    return out, m.config.sampling_rate


def run_kokoro(chunks, a):
    from kokoro import KPipeline
    p = KPipeline(lang_code=a.lang or "a", repo_id="hexgrad/Kokoro-82M")
    out = []
    for c in chunks:
        out.append(np.concatenate([r.audio.numpy() for r in p(c, voice=a.voice or "af_heart", speed=a.speed)]))
        print(f"  [{len(out)}/{len(chunks)}] {c[:60]}", file=sys.stderr)
    return out, 24000


ENGINES = {"voxcpm": run_voxcpm, "mms": run_mms, "kokoro": run_kokoro}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("-e", "--engine", choices=ENGINES, default="voxcpm")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("-t", "--text"); g.add_argument("-f", "--file", help="fail skrip .txt (perenggan dipisah baris kosong)")
    ap.add_argument("-o", "--out", default="output.wav", help=".wav atau .mp3")
    ap.add_argument("--pause", type=float, default=0.5, help="jeda antara perenggan (saat)")
    ap.add_argument("--speed", type=float, default=1.0, help="mms/kokoro sahaja")
    ap.add_argument("--style", help="voxcpm: huraian suara/gaya, cth 'Wanita muda, ceria dan laju'")
    ap.add_argument("--ref", help="voxcpm: audio rujukan untuk klon suara (milik anda / ada izin)")
    ap.add_argument("--ref-text", help="voxcpm: transkrip audio rujukan (klon lebih tepat)")
    ap.add_argument("--cfg", type=float, default=2.0); ap.add_argument("--steps", type=int, default=10)
    ap.add_argument("--voice", help="kokoro: af_heart, af_bella, am_michael, bm_george ...")
    ap.add_argument("--lang", help="kokoro: a=US English, b=UK English")
    ap.add_argument("--device", default=None, help="voxcpm: cpu / cuda / mps (auto jika kosong)")
    a = ap.parse_args()

    text = open(a.file, encoding="utf-8").read() if a.file else a.text
    chunks = split_paragraphs(text)
    print(f"{a.engine}: {len(chunks)} bahagian", file=sys.stderr)
    wavs, sr = ENGINES[a.engine](chunks, a)
    gap = np.zeros(int(sr * a.pause), dtype=np.float32)
    audio = np.concatenate([x for w in wavs for x in (w.astype(np.float32), gap)][:-1])

    if a.out.lower().endswith(".mp3"):
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            sf.write(tmp.name, audio, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp.name, "-b:a", "192k", a.out], check=True)
        os.unlink(tmp.name)
    else:
        sf.write(a.out, audio, sr)
    print(f"Siap: {a.out} ({len(audio)/sr:.1f}s, {sr} Hz)", file=sys.stderr)


if __name__ == "__main__":
    main()
