---
name: voiceover
description: Jana voice over AI (Bahasa Melayu / Inggeris) dari teks atau fail skrip menggunakan enjin TTS tempatan (VoxCPM2, MMS-TTS, Kokoro). Guna bila pengguna minta "buat voice over", "jana suara", "narasi", "TTS".
---
# Voice over

1. Dapatkan skrip (teks atau fail .txt; perenggan dipisah baris kosong), bahasa, gaya suara, format output.
2. Pilih enjin:
   - Lalai: `voxcpm` (BM + EN, ekspresif). `--style "huraian suara"` untuk reka suara, `--ref fail.wav` untuk klon (hanya suara milik pengguna / ada izin).
   - `mms` hanya untuk draf BM pantas; lemah pada angka/singkatan (cth RM5).
   - `kokoro` untuk EN ringan (`--voice af_heart|am_michael|bf_emma|bm_george`).
3. Jana sampel pendek dulu (1-2 ayat), minta pengguna dengar, kemudian jana penuh:
   - `.venv-voxcpm/bin/python tools/voiceover/tts.py -e voxcpm -f skrip.txt --style "..." -o narasi.mp3`
   - `.venv/bin/python tools/voiceover/tts.py -e mms|kokoro -f skrip.txt -o out.wav`
4. Semak hasil dengan Whisper jika perlu (sebutan nama, angka, istilah). Tukar angka/singkatan ke perkataan dalam skrip jika tersalah sebut.
