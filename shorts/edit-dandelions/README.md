# Edit "Dandelions" (20 s, 1080×1920, 30 fps)

Edit muzik sinematik berdiri sendiri (bukan sebahagian mana-mana siri). Semua visual dari kod: bunga voxel, siluet, langit, benih dandelion.
Idea dari video rujukan (jambangan bunga daripada aksara kecil yang berputar di langit malam) dijadikan babak malam, dengan reka bentuk jambangan sendiri.

| Masa | Beat (78 BPM, 6/8) | Babak |
|---|---|---|
| 0.00 | 0 | Hook: dandelion makro, benih mula terbang, teks 1 |
| 3.08 | 4 | Meluncur atas padang ke arah matahari terbenam |
| 6.92 | 9 | Siluet mengangkat dandelion ke cahaya |
| 9.23 | 12 | Profil: dia meniup hajat |
| 12.31 | 16 | Langit malam, jambangan berputar, benih bercahaya, tahi bintang (beat 18) |
| 16.92 | 22 | Kembali ke padang, teks 2, pudar hingga 20.00 (beat 26) |

## Muzik
- Lagu asal **tidak** disertakan. `final.mp4` memakai muzik sementara asli (`sound.py`); `final-silent.mp4` tiada audio.
- Tambah lagu dari pustaka bunyi TikTok, dan mulakan klip lagu pada ketukan pertama satu bar.

## Bina semula
```
node render.js qa 1.5,8,14 540 8        # gambar semakan
node render.js frames 0 600 9           # bingkai penuh (boleh pecah julat dan jalan selari)
./build.sh                              # final.mp4 + final-silent.mp4
```
Fail: `voxel.js` (model), `film.js` (shot, cahaya, kamera, gred), `film.html` (tipografi). Fon Cormorant Garamond (OFL), three.js (MIT).
