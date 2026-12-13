# SERIES_PROMPT — "My 100 Hours" (siri video panjang)

> Arahan khas untuk siri ini sahaja. Jangan bawa gaya, rig, set atau palet siri ini ke siri lain (CLAUDE.md Bahagian 4).
> Sumber: *Visual & Motion Prompt Bible* dan narasi Aliff (`ep01/vo_source.mp3`). Storyboard Ep 1 diluluskan Aliff.

## 1. Format
- **Video panjang YouTube, 16:9 1920×1080, 30 fps**, maksimum 10 minit (Ep 1 ≈ 4:47).
- Narasi Bahasa Inggeris orang pertama (Zack), disediakan oleh Aliff. Tiada TTS baharu melainkan Aliff minta.
- Babak aksi tanpa suara disisip pada jeda narasi (`INSERTS` dalam `scene.html` dan `sound.py` mesti sama).
- **Tiada sari kata dibakar**; hasilkan `captions.srt` (Closed Captions). Teks dalam dunia sahaja: HUD jam, skrin TV, poster.
- Penutup: kad pilihan **A/B "What would you do?"** + kad akhir siri.

## 2. Gaya visual
- 2.5D hibrid: watak 2D (kepala **bujur** putih besar, garis luar hitam tebal, anggota lidi, goyang garisan 12 fps) di dalam bandar diorama 3D low-poly (`tools/engine3d.js`, `city.js`).
- Semua watak dari `rig.js`; semua set dari `city.js`. Jangan lukis watak/set secara ad-hoc.
- Bandar mesti **hidup**: kereta, monorel, pejalan kaki, burung, awan, dron, papan iklan, lampu jalan (`addLife`).
- Palet ikut masa (LOOKS): pagi/tengah hari cerah (Akta I) → keemasan/senja (Akta II) → ribut malam hujan (Akta III) → malam indigo + gerhana ambar (Jam 99).
- Merah Zack (#DC2626) dan ambar penjahat (#F59E0B) sentiasa subjek paling kontras; orang awam warna pastel pudar.
- HUD "HOUR NN" di penjuru kiri atas.

## 3. Watak
| Watak | Rupa tetap |
|---|---|
| Zack | Hoodie merah, topeng domino hitam, jam tangan bercahaya (hijau → kuning → merah). Mod awam: baju kelabu + topi penghantar oren. |
| Penjahat bertopeng (Zack masa depan) | Perisai hitam matte, retakan ambar bercahaya, topi keledar mata kuning sempit, aura ambar. |
| Datuk Bandar | Misai tebal, sut kelabu. |
| Konco | Tatu jam pasir biru di leher. |

## 4. Bunyi
- Skor sintetik ikut babak (`sound.py`): tegang → ceria → misteri → aksi → muram hujan → klimaks → **senyap pada "I froze"** → sedih → ambien kad akhir.
- SFX setiap aksi penting (`tools/sfx_lib.py`); muzik di-duck di bawah suara; loudnorm -14 LUFS.

## 5. Proses
storyboard (lulus Aliff) → `scene.html` → pratonton satu bingkai setiap shot → `sound.py` → `captions.srt` → render selari (`RF_W=1920 RF_H=1080 RF_START/RF_END`) → ffmpeg → QA → hantar kepada Aliff → upload hanya selepas kelulusan.
