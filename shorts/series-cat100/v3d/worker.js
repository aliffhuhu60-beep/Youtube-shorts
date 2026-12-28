#!/usr/bin/env node
// Browser worker for studio.py. node worker.js job.json — job: { html, data, mode: 'scan' | 'draw', n, fps, q, todo: [{ f, scene, out, cached }] }
// Every worker walks all frames from 0 in order (undrawn ones cost ~5 ms), so a frame rendered alone is identical to the same frame in a full render.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); let bad = 0;
  p.on('pageerror', e => { console.error('PAGE ERROR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' ')); bad = 1; }); p.on('console', m => { if (m.type() === 'error' || m.type() === 'log') console.error('console:', m.text().slice(0, 700)); });
  await p.addInitScript(q => { window.QUALITY = q; }, J.q); await p.goto('file://' + path.resolve(J.html)); await p.evaluate(() => document.fonts.ready); await p.evaluate(d => window.setup(d), J.data);
  if (bad) { await b.close(); process.exit(2); }
  try {
    if (J.mode === 'cues') console.log(JSON.stringify(await p.evaluate(() => ({ cues: cueTimes(), shots: shotTable() }))));
    if (J.mode === 'scan') console.log(JSON.stringify(await p.evaluate(({ n, fps }) => { const F = []; for (let f = 0; f < n; f++) F.push(fpFrame(f / fps)); return { cues: cueTimes(), shots: shotTable(), fp: F }; }, J)));
    if (J.mode === 'draw') { let at = 0; const t0 = Date.now(); let k = 0; for (const j of J.todo) {
      if (j.f > at) await p.evaluate(({ a, z, fps }) => { for (let f = a; f < z; f++) skipFrame(f / fps); }, { a: at, z: j.f, fps: J.fps }); at = j.f + 1; const t = j.f / J.fps;
      if (j.scene && fs.existsSync(j.scene) && !j.force) { await p.evaluate(async ({ t, u }) => { skipFrame(t); await layer(u); }, { t, u: 'file://' + path.resolve(j.scene) }); }
      else { const d = await p.evaluate(async ({ t, keep }) => { layer(null); FX.mode = 'draw'; window.renderFrame(t); return keep ? FX.R.domElement.toDataURL('image/jpeg', .97) : null; }, { t, keep: !!j.scene }); if (d) { fs.writeFileSync(j.scene + '.tmp', Buffer.from(d.split(',')[1], 'base64')); fs.renameSync(j.scene + '.tmp', j.scene); } }
      const tmp = j.out + '.tmp.jpg'; await p.screenshot({ path: tmp, type: 'jpeg', quality: 93 }); fs.renameSync(tmp, j.out); k++; console.log(`done ${k}/${J.todo.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`); } }
  } catch (e) { console.error('ERROR', e.message.split('\n').slice(0, 4).join(' | ')); bad = 1; }
  await b.close(); process.exit(bad ? 2 : 0);
})();
