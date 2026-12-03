# Daily automation — 100 Days: Cat Apocalypse

Series rules: `SERIES_PROMPT.md` (this series only). Runbook followed by the scheduled tasks (Malaysia time, UTC+8). Branch: `claude/cool-goldberg-8xy8t5`.
Channel: Wondrift (`UCO8v8jQ9nmlJ-igC-THuZdw`), playlist `PLZNG7U0wk7sY`.

> **Sejak Day 6 (2 Dis 2026):** kedua-dua tugasan berjalan sebagai sesi baharu dalam Claude Project "YOUTUBE", jadi tiada fail yang dikongsi antara 5 petang dan 7:07 malam.
> 5 petang: hasilkan episod, kemudian upload **private** sekali sahaja dan simpan `day<NN>/upload.json` (`video_id`, `title`, `uploaded_at`), commit dan push.
> 7:07 malam: **jangan upload semula**. Baca `upload.json`, tukar video itu kepada public, tambah ke playlist, tambah baris tracker, commit dan push.

> **Kelompok pra-buat Day 8–12 (3 Dis 2026, atas permintaan Aliff):** Day 8–12 dihasilkan dan diupload sekali gus sebagai private dengan
> `publishAt` 19:00 MYT (4–8 Dis); semuanya sudah dalam playlist dan tracker (C8–C12). `upload.json` mempunyai `publish_at` dan `playlist_added`.
> Episod ini tidak ikut undian: lencana "BISCUIT DECIDED", kad "WHAT WOULD YOU DO?" (tidak menjanjikan undian menentukan hari esok).
> Selagi ada `dayNN/upload.json` dengan `publish_at` pada masa hadapan, tugasan 5 petang **tidak** menghasilkan episod baharu.
> Day 13 dihasilkan seperti biasa pada 9 Dis (undian dari komen Day 12). Kod episod kongsi sejak Day 8: `ep-common.js`; set baharu dalam `world.js`
> (`torchProp`, `alleyNight`, `beachNight`, `rowboat`, `lighthouseDoor`, `humanHand`). Penjadualan: `PUT /videos?part=status` (Composio proxy) dengan
> `status.publishAt`, `privacyStatus: private`, `selfDeclaredMadeForKids: false`.

## 17:00 MYT — decide & produce Day N+1
0. **SEMAK DAHULU (wajib):** jika mana-mana `shorts/series-cat100/day*/upload.json` mempunyai `publish_at` yang masih pada masa hadapan
   (episod pra-buat Day 8–12, dijadualkan public 4–8 Dis 2026), **BERHENTI**: jangan hasilkan, jangan upload, jangan hantar notifikasi.
   Day 13 dibuat pada 9 Dis 2026 (undian dari komen Day 12, `hlipKixv-ec`).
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

## 19:00 MYT — upload
1. Upload `day<NN>/final.mp4`: stage through vidIQ `vidiq_video_upload` (localFile) → Composio workbench `upload_local_file`
   → `YOUTUBE_MULTIPART_UPLOAD_VIDEO` (public, category 1, title `Day N/100: <hook> 🐱🧟`, description: vote recap,
   A/B question, cat fact, credits, hashtags `#shorts #cats #zombieapocalypse #100days #catapocalypse #animation #wondrift`).
2. `YOUTUBE_ADD_VIDEO_TO_PLAYLIST` → `PLZNG7U0wk7sY`.
3. Add row `C<N>` to the tracker, commit + push, post the link in the conversation.
4. Quota note: ~1,600 units per upload, resets 16:00 MYT. If `quotaExceeded`, retry once after 30 min, else report.
   Leave the rest of the daily quota for the second series.

## Staging fallback (sejak Day 6)
vidIQ `vidiq_video_upload` (localFile) kini menolak sandbox cloud ("cannot reach vidIQ storage"). Laluan yang berjaya:
1. Composio workbench: `requests.post(BACKEND_URL + "/api/v3/tool_router/internal/presigned_url", json={"operation": "upload"})` → `upload_url` + `key`.
2. Dari bekas ini: `curl -X PUT -H "Content-Type: video/mp4" --upload-file final.mp4 "<upload_url>"` (HTTP 200).
3. `YOUTUBE_MULTIPART_UPLOAD_VIDEO` dengan `videoFile.s3key = <key>`.
