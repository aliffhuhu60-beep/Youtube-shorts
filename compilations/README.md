# Video panjang: siri lengkap digabung (arahan Aliff, 25 Dis 2026)

- Hanya siri yang **sudah tamat** digabungkan. Siri yang masih berjalan (contoh: Cat Apocalypse) tidak digabung.
- Semua episod siri yang sama jadi satu video bersambung **tanpa jeda**: buang kad akhir, "subscribe", ulasan "Last time..." dan skrin hitam antara episod.
- Di-render semula dalam 1920x1080 sebenar (bukan video menegak bertampal), supaya dikira video panjang dan bukan Short.
- Terbit selang 2 hari, 4:10 petang MYT, Private + `publishAt`, dan hanya selepas episod akhir siri itu terbit.

Cara buat: salin folder siri, `patch` dengan `tools/widescreen.patch`, tetapkan potongan dalam `tools/plan.json` (bingkai 30 fps), jalankan `tools/queue.py`, kemudian `tools/join.py <siri> video`. Thumbnail: `tools/th.js`, `tools/mk.js`.
