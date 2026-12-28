# The Night Janitor: arahan khas

> Video tunggal (diluluskan Aliff 28 Dis 2026: premis + "satu video dahulu"). Gaya ini milik video ini sahaja; jangan bawa ke siri lain (CLAUDE.md Bahagian 4).
> Teknik diambil daripada `docs/rujukan/analisis-2d-gotik-pemburu.md`. Watak, cerita, set, muzik dan ayat semuanya asal.

## Cerita
Penjaga muzium memburu sesuatu yang mengalihkan patung setiap malam. Dia sendiri salah satu patung; patung lain hanya mahu memulangkannya.
Twist **tidak pernah disebut**. Petunjuk: tidak ingat bila mula bekerja · pelawat tidak bercakap, hanya ambil gambar · tidak pernah lapar · tangan sejuk dan retak · tapak kosong "MARBLE, 1924". Dia menafikan setiap satu. Ayat pusingan: "I put them back" → "They just put me back"; "Nice people." diulang.

## Gaya
- 9:16, 1080×1920, 24 fps; pose watak 12 kali sesaat, kamera lancar.
- **Watak kartun:** warna rata, garis tebal `#16202B`, satu bayang keras, rim light. **Latar:** dilukis semula dengan sapuan berus (`paint()`), tiada garis luar.
- **Patung:** marmar bertekstur, garis nipis, bayang lembut. Tukar gaya kartun → marmar ialah twist visualnya (`ST` dalam `engine.js`). Bingkai akhir: mata kartun hidup dalam muka marmar.
- **Anatomi (teguran Aliff):** lengan dan kaki guna `tube()` + `bones()`: panjang tulang tetap, siku sebenar, lengan mengecil ke pergelangan, tiada bulatan pada bahu (sendi bersambung dengan baju). Lengan yang dekat dengan kamera dilukis di depan badan, yang jauh di belakang. Tangan ada ibu jari dan jari; bila memegang barang, jari mesti membalut barang itu. Semak `node sheet.js` sebelum render.
- Penjaga: baju kerja hijau kebiruan, skaf merah, sarung tangan kuning, cermin mata bulat, rambut kerinting kelabu di sisi, anak kunci, mop.
- Palet: malam hijau kebiruan · siang ambar · bilik stor coklat hangat · subuh krem pucat (babak paling cerah, sebelum pendedahan). Kuning/merah hanya untuk penjaga.
- Impak: bintang putih 2 bingkai → jarum → serpihan batu.

## Audio
- Narator: suara rekaan VoxCPM2 (Apache-2.0) daripada huraian teks: "Elderly British night watchman, low husky voice, weary, gentle, quiet, unhurried". Bukan klon orang sebenar. Rujukan tetap: `voice_ref.wav`.
- Suara 5–10 dB di atas muzik (>140 Hz); LRA ~6.5.
- Muzik (`sound.py`, disintesis): dron A minor + lagu kotak muzik 8 nota → petikan → senyap pada retak tangan → jam → 144 bpm taiko/ostinato → **senyap penuh** → lagu yang sama dalam nada hangat → pagi, nota akhir hilang.
- Hentakan bes hanya untuk pendedahan. Master -14 LUFS.
- Sari kata: satu perkataan, Outfit 800, perkataan akhir ayat emas `#FFCB47`.

## Bina semula
1. `python voice.py lines voice_ref.wav <kerja>/lines` (venv dengan voxcpm, torch 2.8) → `python align.py <kerja>/lines`
2. `node render.js json <kerja>` → `python sound.py <kerja>/lines <kerja>` (menulis `mix.wav` dan `words.json`)
3. `node render.js qa <kerja>/qa` → `node render.js frames <kerja>/frames [mula] [akhir]` (selari) → ffmpeg
