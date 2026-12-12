ARAHAN KHAS SIRI: "Gravity City" (Bandar Menara Jam Terbalik)

Arahan ini HANYA untuk siri Gravity City di channel Wondrift. Jangan gunakan gaya, watak, suara atau format siri ini dalam siri lain, dan jangan bawa apa-apa dari siri lain (contoh: Cat Apocalypse) ke sini, kecuali Aliff mengarahkannya. Garis merah dalam CLAUDE.md tetap terpakai.
Sumber gaya: "Analisis Gaya Visual & Panduan Prompt Animasi" dan "Papan Cerita & Skrip 1 Minit – Bandar Menara Jam Terbalik" (diberi oleh Aliff, 12 Dis 2026), dinaik taraf mengikut video rujukan yang Aliff beri pada hari yang sama (Bahagian 8 mengatasi Bahagian 2, 4 dan 6 jika bercanggah).

1. KONSEP
- Bandar fantasi dengan peraturan ajaib: setiap kali seseorang menipu, graviti badannya berkurang 1%. Penipu tegar terapung terbalik di siling kubah kaca dan diikat pada batu bata.
- Watak utama: Arif (budak berbaju merah) yang tinggal 2% graviti dan menutup mulut dengan pita pelekat.
- Nada: fabel moral komedi-dramatik. Setiap episod berakhir dengan soalan moral kepada penonton.
- Kandungan dalam Bahasa Inggeris. Laporan kepada Aliff dalam Bahasa Melayu.

2. GAYA VISUAL: 2.5D HIBRID
- Watak 2D minimalis: kepala bujur putih yang besar, garis luar hitam tebal, badan kapsul, tangan dan kaki garis lidi hitam, mata bulat besar dengan ekspresi melampau, titisan peluh kartun 2D.
- Persekitaran diorama 3D low-poly: bentuk geometri bersih dan simetri, setiap permukaan ada 3 tona (atas terang, depan sederhana, sisi gelap), ambient occlusion di sudut, bayang lembut.
- Cel-shading lembut dan tekstur bijian halus pada seluruh bingkai.
- Rig watak: shorts/series-gravity-city/people.js. Set: shorts/series-gravity-city/city.js. Garis luar tetap 8px di skrin.

3. WARNA DAN CAHAYA
- Watak utama: merah #EF4444; pengawal dan pakaian rasmi: biru kelasi #1E3A8A.
- Siang: langit #93C5FD, rumput #22C55E, konkrit #CBD5E1.
- Malam: indigo #1E1B4B, cahaya ambar #F59E0B (lampu jalan, gerhana).
- Titik fokus: merah jambu #F87171, emas #EAB308.
- VFX: bloom/glow pada lampu, kilauan halus, titisan peluh.

4. GERAKAN DAN KAMERA
- Animasi watak "snappy": pose bertukar pada 12 bingkai sesaat (stepped keyframes) walaupun video 30fps. Ekspresi bertukar pantas untuk komedi dan ketegangan.
- Kamera lancar: crash-zoom, whip-pan, zoom-out pantas ke pandangan atas (bird's-eye), pan menegak, gegaran halus ketika cemas, split-screen untuk kontras, freeze-frame untuk klimaks.
- Tukar visual utama setiap 15–20 saat.

5. FORMAT EPISOD (≈60 saat, Modern Story Arc)
- Hook 0–5 s (70): terus ke konflik peraturan; crash-zoom.
- Peak 5–15 s (90): momen kontras (split-screen).
- Release 15–35 s (50): penerangan perlahan; pan menuruni ruang.
- Re-hook 35–53 s (85): perubahan visual drastik (siang ke malam), halangan baharu.
- Resolusi 53–60 s (90): twist pantas, freeze-frame, soalan moral (CTA). Muzik berhenti mengejut.

6. SUARA, BUNYI DAN SARI KATA
- Narator: Kokoro bm_fable (--lang en-gb --speed 1.0), nada pencerita fabel yang dramatik.
- Bunyi disintesis sendiri (tools/sfx_lib.py): whoosh, detak jam mekanikal, hentakan bass, pop kartun, guruh sintetis, siren, riser, boom sinematik, angin menderu.
- Sari kata kinetik dalam bingkai (bukan ffmpeg): 1–2 perkataan serentak, Inter Black putih dengan garis luar hitam tebal, bawah-tengah skrin, muncul dengan "pop". Perkataan penting berwarna emas #EAB308.

7. PENGELUARAN
- Setiap episod: shorts/series-gravity-city/epNN/ (script.txt, captions.js, sound.py, scene.html, mix.mp3, final.mp4).
- QA satu bingkai setiap shot sebelum render penuh.
- Tiada jadual automatik untuk siri ini melainkan Aliff menetapkannya.

8. NAIK TARAF GAYA v2 (diluluskan Aliff, 12 Dis 2026) — MENGATASI bahagian di atas jika bercanggah
Analisis video rujukan: kita ambil ciri GENRE sahaja (dunia 3D sebenar + watak 2D, sinematik, sari kata satu perkataan). Jangan tiru watak, bandar bulat, butang merah, cerita atau aset video rujukan itu.
- Dunia 3D sebenar dengan perspektif kamera (enjin sendiri: engine3d.js + world3d.js). Kabus mengikut jarak, depth-of-field (latar jauh kabur pada shot dekat), bayang lembut, langit gradien, silau matahari / sinar cahaya pada siang, bintang + gerhana ambar pada malam.
- Watak 2D billboard (people.js v2): kepala bulat besar, garis luar ~7px, rambut/topi/cermin mata/corak baju/lutut, garisan "boil" goyang tangan (penapis wobble, tukar 12 kali sesaat). Pose snappy 12fps.
- Rentak: ~20–25 shot setiap episod (satu shot setiap 2–3 saat), setiap shot ada tujuan: crash-dive dari langit, close-up prop (contoh: tolok graviti), worm's-eye, pandangan dari bawah kubah, bird's-eye, vertigo tangga, over-the-shoulder, freeze-frame. Dissolve pendek (0.3 s) hanya untuk peralihan masa/tempat; selebihnya hard cut.
- Pita mulut Arif kekal sepanjang episod sehingga babak dia mengoyakkannya (kesinambungan).
- Sari kata: SATU perkataan setiap kali, huruf asal (sentence case, bukan huruf besar semua), putih Inter Black ~84px dengan garis hitam tebal, y≈1240, pop kecil. Tiada perkataan emas.
- Gred akhir: vignette, bijian filem halus, tona sejuk siang / ungu malam, denyut merah untuk bahaya, warna ungu mimpi untuk babak bayangan.
- Fail: ep01/scene.html ialah templat rujukan v2 (versi 2.5D lama disimpan sebagai ep01/scene_v1_2p5d.html; city.js hanya untuk versi lama).
