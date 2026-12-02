ARAHAN KHAS SIRI: "The Endless Train"

Arahan ini HANYA untuk siri The Endless Train di channel Wondrift. Jangan gunakan gaya, watak, suara, format atau elemen siri ini dalam siri lain, kecuali Aliff mengarahkannya secara jelas. Garis merah dalam CLAUDE.md tetap terpakai dan mengatasi arahan ini.
Diluluskan oleh Aliff pada 2 Dis 2026: video siap dari kod, premis The Endless Train, narasi English, dua episod seminggu.
Pakej gaya asal: skill "blocky-pov-story-shorts" (gaya penyampaian sahaja; jalan cerita sendiri).

1. KONSEP
- Semua orang lahir di atas sebuah kereta api yang tidak pernah berhenti. 144 gerabak. Tingkap hanya menunjukkan kabus. Tiada siapa pernah turun.
- Narator: Tobi (12), lahir di gerabak 62. Cerita POV orang pertama, tenang, misteri, jenaka kering.
- Setiap episod ialah "Part N" (~95–115 s) dan berakhir dengan misteri yang bersambung ke episod seterusnya.
- Nada: misteri ajaib + jenaka deadpan, untuk remaja dan dewasa. Bukan untuk kanak-kanak ("Not made for kids"). Tiada keganasan atau kengerian grafik.

2. WATAK (tetap, jangan ubah tanpa kelulusan Aliff; semua dalam blocky.js → CAST)
- Tobi: rambut tembaga berduri, hoodie teal, overall coklat, logo tiket kuning, kasut putih.
- Grandma Ines: rambut sanggul kelabu, kardigan ungu, cermin mata. Mengait satu skarf selama 40 tahun (kini 9 gerabak panjang).
- Mr. Pell: pemeriksa tiket, topi biru tua dengan lencana emas, misai. Tiada siapa ada tiket; dia periksa juga.
- Penumpang: B.passenger(i) — warna berbeza, rupa sama setiap episod untuk indeks yang sama.

3. DUNIA DAN KESINAMBUNGAN (kemas kini selepas setiap episod)
- Peraturan 1: "Never go past carriage 1."
- Part 1: kereta api berhenti buat kali pertama di platform tanpa nama (satu lampu, papan tanda kosong). Kabin enjin kosong: tiada pemandu, tiada enjin, tiada landasan di depan, hanya bintang. Tapak kaki saiz Tobi (kasut yang sama) keluar ke platform. Tiket "ONE WAY · TOBI · FROM: CARRIAGE 62" menunggu di bawah lampu.
- Misteri terbuka: siapa pemilik tapak kaki? Ke mana kereta api pergi? Siapa yang menulis tiket? Kenapa Grandma dan Mr. Pell tidak hairan?
- Rancangan arc (cadangan, boleh berubah): P2 Tobi mengambil tiket → P3 suara seperti suaranya di platform → P4 gerabak 145 muncul → P5 rahsia skarf Grandma (peta) → P6 Mr. Pell pernah turun.

4. GAYA VISUAL
- 3D blok mainan (watak avatar kepala kiub, badan dan anggota blok, muka dilukis ringkas), dirender dengan Three.js dari kod sendiri. Tiada logo atau aset permainan lain; jangan sebut nama permainan atau jenama lain dalam kandungan.
- Semua watak dari blocky.js; semua set dari world.js (carriage, trainExterior, platform, engineDoor, cab, aisle). Set baharu mesti ditambah ke world.js.
- Palet: dalam kereta api = beige/merah/teal + lampu tungsten dan lampu tali; luar malam = kabus biru-kelabu, tingkap kuning; "berhenti/salah" = kelabu-ungu + jalur lampu kuning; kabin = ungu gelap + cahaya bintang.
- Partikel habuk sentiasa ada. Watak sentiasa hidup (bernafas, berkelip, bergoyang).
- Satu ayat = satu shot (ayat panjang boleh dipecah 2–3 potongan pantas). Jenis shot dipelbagaikan: selfie, OTS, insert papan tanda, wide, extreme close-up, POV.

5. FORMAT SETIAP EPISOD (ikut formula skill)
- Hook ayat pelik + visual vertigo (0–3 s), tag kecil "THE ENDLESS TRAIN · PART N" di kiri atas.
- Fakta dunia bernombor → kehidupan harian + 3–4 jenaka kering → peraturan → CTA tengah (~30%: "this story has a part N+1. Subscribe, so you find it." + pil SUBSCRIBE kecil) → insiden → siasatan → ambang larangan → REVEAL ~60% (senyap → boom → white flash) → kebenaran → TWIST ~75% → eskalasi triplet → misteri akhir → GELUNG (ulang ayat hook ~92%) → sapaan terus kepada penonton.
- PENUTUP WAJIB: baris "Part N+1 is coming. Subscribe, so you don't miss it. || -" dengan babak butang SUBSCRIBE dilukis sendiri (tanpa logo YouTube): butang muncul, tangan blok menekan, bertukar "SUBSCRIBED ✓", loceng bergoyang; kemudian kad hitam "THE ENDLESS TRAIN · PART N+1".
- Episod baharu dibuka dengan sambungan terus dari misteri episod sebelumnya.

6. SUARA, BUNYI DAN KAPSYEN
- Narator (diubah atas permintaan Aliff, 2 Dis 2026): VoxCPM2 (Apache-2.0), suara budak remaja ~13 tahun (~220 Hz), diklon dari voice/tobi_ref.wav supaya sama dalam setiap ayat dan episod. Jana dengan: .venv-voxcpm/bin/python shorts/series-endless-train/voice/voice_tobi.py epNN (CPU, ~35 s setiap ayat; perlu ~7 GB RAM, tambah swap jika perlu). Jangan guna Kokoro atau ubah pitch untuk siri ini.
- Ayat sangat pendek (purata 4–6 perkataan). Nombor: "spoken || caption". Baris tanpa kapsyen: "|| -". Jeda: "[pause 1.0] || -".
- Muzik disintesis dalam sound.py: kotak muzik + pad (Ab major), versi gelap selepas insiden, versi bintang selepas reveal, pad sahaja semasa twist. Bunyi roda "tak-tak" berterusan selagi kereta api bergerak.
- SFX: whoosh+boom pada hook, pop pada fakta lucu, ding pada jenaka, 3 ketukan, creak pintu, senyap sebelum reveal, boom + shimmer pada reveal, sub-drop pada twist, degupan jantung, boom akhir, jingle subscribe.
- Mix: loudnorm -14 LUFS, muzik ~-8 dB di bawah suara.
- Kapsyen: satu perkataan, huruf kecil, tiada tanda baca, Nunito Black, #E0FF00, outline hitam, pop-in 80%→100%, kedudukan ~60% dari atas (dilukis dalam scene.html).

7. PENGELUARAN
- Folder: shorts/series-endless-train/epNN/: script.txt, voice.mp3, durations.txt, sound.py, mix.mp3, scene.html, final.mp4 (frames/ dan mp4 tidak masuk git).
- Render: node render.js epNN qa (satu bingkai setiap shot → qa/grid) → semak → node render.js epNN frames 30 [mula] [akhir] (boleh dipecah selari) → python3 tools/make_short.py --frames epNN/frames --audio epNN/mix.mp3 --out epNN/final.mp4.
- QA: watak dalam bingkai, muka kelihatan, tiada kamera di dalam objek, kapsyen tidak menutup subjek, tiada ralat JS.
- Jadual: 2 episod seminggu (hari ditetapkan bersama Aliff). Tajuk: "The Endless Train — Part N: <hook> 🚂". Kategori Film & Animation (1). Not made for kids. Hashtag: #shorts #story #mystery #animation #endlesstrain #wondrift.
- Catat setiap episod dalam tracker/video-tracker.csv (ID baris T<N>).
