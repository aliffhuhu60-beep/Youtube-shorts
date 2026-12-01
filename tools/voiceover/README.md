# Voice Over AI tempatan (BM + EN)

Hasil ujian dari PDF "Senarai Alternatif AI Voice Over" (CPU sahaja, tiada GPU, 4 teras):

| Enjin | Bahasa | Status | Kelajuan CPU | Catatan |
|---|---|---|---|---|
| **VoxCPM2** (openbmb/VoxCPM2, Apache-2.0) | BM + EN (+28 lagi) | Dipasang | ~3x masa sebenar | Terbaik. Sebut "AI", "RM5" → "5 ringgit" dengan betul. Voice design + klon suara. 48 kHz |
| Meta MMS-TTS (facebook/mms-tts-zlm) | BM | Dipasang | Sangat laju | Suara neutral/robotik; "AI"→"air", "RM5" gagal. Lesen CC-BY-NC (bukan komersial) |
| Kokoro-82M (Apache-2.0) | EN | Dipasang | Laju | Bagus untuk EN; tiada BM |
| Kecil-TTS Yati v0.2 | BM | Tidak dipasang | - | Pemasangan disekat dalam sesi ini; boleh pasang sendiri (lihat bawah) |
| MeloTTS | EN, ZH, JP, KR, ES, FR | Tidak dipasang | - | Tiada Bahasa Melayu, jadi tak berguna untuk BM |

> **Untuk channel Wondrift:** jangan guna MMS-TTS dalam video yang dimonetisasi (lesen CC-BY-NC). VoxCPM2 dan Kokoro (Apache-2.0) boleh digunakan secara komersial. Suara untuk setiap siri tetap ditentukan oleh `SERIES_PROMPT.md` siri itu. `tools/voice_kokoro.py` yang sedia ada tidak diubah.

## Pasang di komputer sendiri (Linux/macOS/Windows WSL)

Jalankan dari akar repo:

```bash
pip install uv
uv venv --python 3.12 .venv-voxcpm && uv pip install -p .venv-voxcpm voxcpm soundfile
uv venv --python 3.12 .venv && uv pip install -p .venv torch transformers soundfile "kokoro>=0.9"
```
Ada GPU NVIDIA → VoxCPM jauh lebih laju (`--device cuda`). Mac M-series → `--device mps`. Perlu `ffmpeg` untuk output MP3.

Kecil-TTS (pilihan):
```bash
uv pip install -p .venv onnxruntime https://huggingface.co/Suarify/kecil-tts-yati-v0.2/resolve/main/dist/kecil_tts_8m-0.3.0-py3-none-any.whl
```

## Guna
```bash
.venv-voxcpm/bin/python tools/voiceover/tts.py -e voxcpm -f tools/voiceover/contoh_skrip_bm.txt --style "Lelaki dewasa, suara mesra" -o narasi.mp3
.venv-voxcpm/bin/python tools/voiceover/tts.py -e voxcpm -f skrip.txt --ref suara_saya.wav --ref-text "transkrip rakaman" -o klon.wav
.venv/bin/python tools/voiceover/tts.py -e kokoro -f tools/voiceover/contoh_skrip_en.txt --voice am_michael -o en.mp3
```
Pilihan: `--pause 0.5` (jeda antara perenggan), `--speed` (mms/kokoro), `--cfg`/`--steps` (voxcpm; steps lebih tinggi = kualiti lebih baik, lebih perlahan).

Tip: klon suara hanya untuk suara sendiri atau dengan izin pemilik suara.
