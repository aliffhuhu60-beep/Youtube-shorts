# Daily automation — 100 Days: Cat Apocalypse

> **2 JAN 2027 (arahan Aliff) - MENGATASI SEMUA NOTA UNDIAN DI BAWAH:**
> 1. **Tiada undian lagi** mulai Day 29. Jangan baca komen untuk memilih cerita. Ketua menentukan jalan cerita (SERIES_PROMPT §7 dan benang terbuka §10). Penutup = kad teori.
> 2. **Pasukan:** ketua `claude-opus-5-6` (cerita, skrip, koreografi, kelulusan); `cat-animator`, `cat-sound`, `cat-qa` Sonnet 5.6; `cat-render` Haiku.
> 3. **Model kucing v2, bunyi rakaman sebenar (CC0), campuran Clean**: contoh lengkap `day29/sound.py`, `day31/shots.js`.
> 4. **Berkelompok:** bila tugasan 18:37 ET berjalan dan tiada episod yang masih menunggu terbit, hasilkan **3 episod** sekali gus dan jadualkan satu setiap hari 00:00 ET. Satu render pada satu masa (~17 min seepisod).
> 5. `upload.json` dengan `status: PENDING_UPLOAD` = sesi lain sedang menguruskannya: berhenti senyap.

> **26 Dis 2026:** versi baharu Day 23, 24, 25 dijadualkan 27, 28, 29 Dis 00:00 ET (versi lama dipadam atas arahan Aliff). (Undian Day 25 dibatalkan 28 Dis: lihat nota di bawah.)

> **29 Dis 2026: DAY 26, 27, 28 SUDAH DIUPLOAD DAN DIJADUALKAN** (30 Dis, 31 Dis, 1 Jan 00:00 ET; ID dalam `upload.json`). Tanpa undian, atas arahan Aliff: jalan cerita ditentukan sendiri. Tugasan 18:37 ET berhenti senyap sehingga Day 28 public.
> **Day 29 (tugasan 18:37 ET pada 1 Jan 2027):** pilih sendiri siapa yang mendapat tempat dalam lif (tanpa lencana undian, tanpa mengira komen Day 28), dan tutup dengan kad A/B biasa supaya undian bersambung untuk Day 30, melainkan Aliff berkata sebaliknya.
> **1 Jan 2027 18:37 ET: Day 29 SUDAH SIAP tetapi BELUM DIUPLOAD** (`quotaExceeded` pada semua panggilan YouTube; tiada video dibuat). Skrip, `shots.js`, `sound.py` dan `durations.txt`/`caps.json` dalam `day29/` ialah versi yang diluluskan QA. Sandaran 03:07 ET: **jangan tulis semula cerita**; jalankan `python3 shorts/series-cat100/studio.py build 29` (~10 min, bekas baharu) dan upload `day29/final.mp4` mengikut langkah biasa (tajuk "Day 29/100: She Threw Him Into The Lift 🐱🧟", deskripsi dalam `day29/upload_meta.json`), kemudian tulis `upload.json` + baris C29.
> Render penuh pada 2 teras mengambil kira-kira 10-15 minit; jalankan di latar belakang. Jika terputus, jalankan arahan yang sama semula.

Series rules: `SERIES_PROMPT.md` (this series only). Branch: `claude/cool-goldberg-8xy8t5`.
Channel: Wondrift (`UCO8v8jQ9nmlJ-igC-THuZdw`), playlist `PLZNG7U0wk7sY`.

> **JADUAL AS (mulai Day 14, atas arahan Aliff 9 Dis 2026; Day 13 diterbitkan terus 9 Dis 20:41 MYT):** audiens sasaran di luar negara, jadi episod diterbitkan
> **00:00 tengah malam waktu New York (America/New_York)** setiap hari = 05:00 UTC (13:00 MYT) musim sejuk; 04:00 UTC (12:00 MYT) semasa DST.
> Dua tugasan berjadual (sesi baharu dalam Project "YOUTUBE", jam ikut `CRON_TZ=America/New_York`):
> - **18:37 ET — hasilkan & jadualkan:** kira undian episod terkini, hasilkan Day N+1, upload **private** sekali dengan
>   `status.publishAt` = 00:00 America/New_York yang akan datang (kira dengan `zoneinfo`, jangan hardcode offset),
>   tambah ke playlist, tambah baris tracker (tarikh = tarikh terbit di New York), simpan `upload.json`
>   (`video_id`, `title`, `uploaded_at`, `publish_at`, `playlist_added: true`, `votes`), commit dan push.
> - **00:13 ET — semak terbit:** pastikan episod yang dijadualkan malam ini sudah public; jika belum, tukar public.
>   Senyap jika semuanya baik; notifikasi Aliff jika episod tiada atau gagal.
> Undian: episod keluar 00:00 ET, undian dikira ~18.5 jam kemudian (18:37 ET) untuk episod esoknya.
> Tugasan lama 5 petang / 7:07 malam MYT sudah diganti. Kelompok pra-buat Day 8–12 (3 Dis) sudah selesai; kad undian episod
> yang ikut undian sebenar guna `card.title: 'WHAT SHOULD THEY DO?'` dan lencana "YOU CHOSE: A/B ..." (atau "NOBODY VOTED... BISCUIT DECIDED").
> Kod episod kongsi: `ep-common.js`; set dalam `world.js` (Day 13 tambah `lighthouseHall`, `lighthouseMapRoom`).
> Penjadualan: `PUT /videos?part=status` (Composio proxy, toolkit youtube) dengan `status.publishAt`, `privacyStatus: private`,
> `selfDeclaredMadeForKids: false`. Playlist: `POST /playlistItems?part=snippet`.

## PENGELUARAN (mulai Day 26): guna `studio.py` - MENGATASI semua langkah pengeluaran di bawah
Baca `STUDIO.md`. Ringkas: tulis `script.txt` → `studio.py voice NN` → `shots.js` (aksi diikat dengan `T('PERKATAAN')`, setiap aksi berbunyi ada `cues`) → `studio.py grid NN` → `sound.py` → `studio.py build NN` → `studio.py fix NN <saat>` jika perlu. `scene.html` disalin dari day26 (tukar nombor). `window.LEFT = 100 - hari` untuk papan kiraan.

## PENGELUARAN 3D LAMA (Day 23-25)
Day 23, 24, 25 dibuat sekali gus atas arahan Aliff (tanpa undian) dan dijadualkan 27, 28, 29 Dis 00:00 ET (versi semakan). 
1. `E=shorts/series-cat100/dayNN`. Salin `scene.html` dari day25 (tukar nombor) dan tulis `shots.js` baharu: satu entri `shots` bagi setiap baris skrip (`set`, `cam` keyframe `[k, x,y,z, tx,ty,tz, fov, roll]`, `act(s,t,lt,k,d)`, `parts` untuk potongan dalam satu baris, `fact: saat kad muncul`, `card`). Rujuk day25/shots.js untuk kad A/B, day23 untuk kad teori.
2. Suara: `.venv/bin/python shorts/series-cat100/v3d/voice3d.py $E/script.txt --out $E --voice af_heart --lang en-us --speed 0.95` (baris `@am_onyx teks` = suara radio), kemudian `.venv/bin/python shorts/series-cat100/v3d/align.py $E` -> `caps.json`.
3. Bunyi: `sound.py` guna `v3d/sound3d.py` (kelas Sound).
4. QA: `node shorts/series-cat100/v3d/render.js $E/scene.html at 1.5,4,... $E/qa` (satu bingkai setiap shot/part), betulkan, kemudian render.
5. Render (24 fps, ~1-2 s sebingkai; jalankan 2 proses serentak dengan julat berbeza di latar belakang): `node shorts/series-cat100/v3d/render.js $E/scene.html frames $E/frames 0 <ceil(jumlah saat*24)>`. Bingkai yang sudah ada dilangkau.
6. Gabung (kekal 24 fps, jangan guna make_short): `ffmpeg -framerate 24 -i $E/frames/%05d.jpg -i $E/mix.mp3 -c:v libx264 -preset veryfast -crf 20 -maxrate 18M -bufsize 30M -pix_fmt yuv420p -r 24 -c:a aac -b:a 192k -shortest -movflags +faststart $E/final.mp4`.
   **Semakan 25 Dis (Aliff):** suara narator baharu `--voice am_fenrir --speed 1.08` (diluluskan Aliff 25 Dis; menggantikan af_heart), garis dakwat pada kucing, leher/lengan zombie bersendi, suara watak.
   - Skrip: `~1.12+0.4 teks` = laju 1.12 + ruang 0.4 s untuk reaksi watak; `{af_nicole:0.95:ghost} teks {}` = suara watak dalam baris (fx ghost/mask/radio).
   - `sound.py`: `say('biscuit','yowl', baris, dt, dB)`; jenis: meow ask sad yowl trill growl strain sigh hiss purr nom; `woman`/`shambler`: groan roar scream hum. Ia menulis `vox.json`, dan mulut watak bergerak ikut bunyi. Jalankan sound.py SEBELUM render.
   - `nominal.txt` = tempoh asal baris yang dipakai koreografi shots.js; episod baharu tidak memerlukannya.
   - Tangan memegang sesuatu: kira sasaran dari objek (`cat.tailAt`), `ears: 1` untuk tekap telinga. Zombie di belakang ambang: z <= -3.35 supaya pinggang terlindung.
7. `upload.json` dengan `status: PENDING_UPLOAD` bermaksud episod sudah siap dan sesi lain akan upload: berhenti senyap.

## Sandaran 03:07 ET (mulai 11 Dis 2026, atas arahan Aliff)
Jika tugasan 18:37 ET gagal (biasanya `quotaExceeded`; kuota dikira semula 03:00 ET / 16:00 MYT), tugasan berjadual
**03:07 ET** mengambil alih tanpa bertanya: kira undian sebaik kuota pulih, hasilkan Day N+1 dan **jadualkan** ke 00:00 ET yang akan datang.
Ia berhenti senyap jika episod sudah dijadualkan (`publish_at` C<N> pada masa hadapan), `day<N+1>/upload.json` sudah wujud, atau tracker sudah ada C<N+1>.
**Juga berhenti senyap jika C<N> terbit pada 00:00 ET hari ini (tarikh New York sama dengan hari ini).** Pada 03:07 ET episod
00:00 ET itu sentiasa sudah lepas, jadi semakan `publish_at` sahaja tidak cukup: episod yang terbit hari ini bermaksud slot
hari ini sudah diisi, undiannya baru ~3 jam, dan C<N+1> ialah kerja tugasan 18:37 ET hari ini. Sandaran hanya bertindak bila
episod terkini terbit **sebelum** hari ini di New York (tugasan 18:37 ET semalam benar-benar gagal).
(Ditambah 13 Dis 2026 oleh sandaran 03:07 ET: C16 terbit 13 Dis 00:00 ET, jadi C17 ditinggalkan untuk 18:37 ET.)
Selepas ia berjalan, tugasan 18:37 ET hari itu akan berhenti senyap (C<N+1> belum public), dan jadual biasa bersambung keesokannya.

## 18:37 ET — decide & produce Day N+1
0. **SEMAK DAHULU (wajib):** BERHENTI senyap tanpa upload jika `day<N>/upload.json` episod terkini masih mempunyai `publish_at` pada masa hadapan
   (belum public, undian belum wujud), atau `day<N+1>/upload.json` sudah wujud, atau tracker sudah ada `C<N+1>`.
1. `git fetch origin claude/cool-goldberg-8xy8t5 && git checkout claude/cool-goldberg-8xy8t5 && git pull`.
2. Find the latest episode `C<N>` in `tracker/video-tracker.csv` (video id in `notes`).
3. **Votes:** read the latest episode's comments (Composio `YOUTUBE` comment-threads list for that video id).
   Count one vote per author: comment text that is (or starts with) `A` or `B` (e.g. "A", "a!", "B 🔥", "option B").
   Ignore the channel owner. Majority wins. **No votes or a tie → choose the more dramatic option yourself** and
   note "decided by Wondrift" in the tracker.
4. Write `shorts/series-cat100/day<NN>/script.txt` following `SERIES.md` (35–50 s, open with
   `DAY N. You chose: <option>` — or `DAY N.` when decided by Wondrift — one real cat fact, cliffhanger, A/B choice line
   with `|| -`, and the subscribe line `Subscribe, so you don't miss day <N+1>. ... || -`).
   Keep continuity with previous episodes (characters, Bean's bell, Biscuit's colander, the missing humans).
   **Pace it with the Modern Story Arc** (`SERIES_PROMPT.md` §9): danger in the first 5 s, a shock before 15 s, cat fact as the
   release (15–28 s), a re-hook around 25–32 s, and a tight ending (A/B line ≤ 4 s, subscribe ≤ 4 s). Report each beat's timestamp.
5. Tooling (fresh container): `python3 -m venv .venv && .venv/bin/pip install -q kokoro-onnx soundfile`, then download
   `kokoro-v1.0.onnx` + `voices-v1.0.bin` from https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 into `models/`.
6. Voice: `.venv/bin/python tools/voice_kokoro.py $E/script.txt --out $E --voice af_heart --lang en-us --speed 0.92`.
7. Sound: copy the previous `sound.py`, retime the SFX to the new lines, run it → `mix.mp3`.
8. Scene: new `scene.html` reusing `cats.js` + `world.js` (add new sets to `world.js`); one shot per line with its own
   camera keyframes; end with the A/B card and the subscribe scene (copy from Day 2, update the day number).
9. QA: preview one frame per shot (no overlaps with captions/HUD, characters on screen, no JS errors) before the full
   render; then `node tools/render_frames.js` and `python3 tools/make_short.py --frames ... --caption-style paper
   --caption-size 17 --caption-margin 44`.
10. Commit + push (frames/mp4 are git-ignored). Report the vote count and the plot in the conversation.

## Upload & jadual (bahagian akhir tugasan 18:37 ET)
1. Upload `day<NN>/final.mp4`: stage through vidIQ `vidiq_video_upload` (localFile) → Composio workbench `upload_local_file`
   → `YOUTUBE_MULTIPART_UPLOAD_VIDEO` (**private**, then `publishAt` = next 00:00 America/New_York; category 1, title `Day N/100: <hook> 🐱🧟`, description: vote recap,
   A/B question, cat fact, credits, hashtags `#shorts #cats #zombieapocalypse #100days #catapocalypse #animation #wondrift`).
2. `YOUTUBE_ADD_VIDEO_TO_PLAYLIST` → `PLZNG7U0wk7sY`.
3. Add row `C<N>` to the tracker, commit + push, post the link in the conversation.
4. Quota note: ~1,600 units per upload, resets 16:00 MYT (= 03:00 ET). If `quotaExceeded`, retry once after 30 min, else report.
   Leave the rest of the daily quota for the second series.

## Staging fallback (sejak Day 6)
vidIQ `vidiq_video_upload` (localFile) kini menolak sandbox cloud ("cannot reach vidIQ storage"). Laluan yang berjaya:
1. Composio workbench: `requests.post(os.environ.get("BACKEND_URL", "https://backend.composio.dev") + "/api/v3/tool_router/internal/presigned_url", json={"operation": "upload"})` → `upload_url` + `key`.
2. Dari bekas ini: `curl -X PUT -H "Content-Type: video/mp4" --upload-file final.mp4 "<upload_url>"` (HTTP 200).
3. `YOUTUBE_MULTIPART_UPLOAD_VIDEO` dengan `videoFile.s3key = <key>`.
