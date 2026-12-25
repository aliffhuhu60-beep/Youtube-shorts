#!/usr/bin/env node
// Cat Apocalypse 3D renderer. node render.js page.html at t1,t2 outdir | frames outdir start end (24 fps, env FPS); durations.txt beside the page is used if present.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const FPS = Number(process.env.FPS || 24);
  const [html, mode, ...a] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error('PAGE ERROR', e.message, (e.stack || '').split('\n')[1]); process.exitCode = 2; }); p.on('console', m => { if (m.type() === 'error' || m.type() === 'log') console.error('console:', m.text().slice(0, 900)); });
  await p.goto('file://' + path.resolve(html)); await p.evaluate(() => document.fonts.ready);
  const dir = path.dirname(path.resolve(html)), df = path.join(dir, 'durations.txt');
  if (fs.existsSync(df)) await p.evaluate((d) => window.setup && window.setup(d), { durations: fs.readFileSync(df, 'utf8').trim().split(',').map(Number), caps: JSON.parse(fs.readFileSync(path.join(dir, 'caps.json'), 'utf8')), ...(fs.existsSync(path.join(dir, 'nominal.txt')) ? { nominal: fs.readFileSync(path.join(dir, 'nominal.txt'), 'utf8').trim().split(',').map(Number) } : {}), ...(fs.existsSync(path.join(dir, 'vox.json')) ? { vox: JSON.parse(fs.readFileSync(path.join(dir, 'vox.json'), 'utf8')) } : {}) });
  const shot = async (t, f, q) => { await p.evaluate((t) => { window.renderFrame(t); }, t); await p.screenshot({ path: f, type: 'jpeg', quality: q }); };
  if (mode === 'at') { fs.mkdirSync(a[1], { recursive: true }); for (const t of a[0].split(',').map(Number)) { const s = Date.now(); await shot(t, path.join(a[1], 't' + t.toFixed(2).padStart(5, '0') + '.jpg'), 85); console.log(t, Date.now() - s, 'ms'); } }
  else { fs.mkdirSync(a[0], { recursive: true }); const s0 = +a[1], s1 = +a[2], t0 = Date.now(); for (let f = s0; f < s1; f++) { const o = path.join(a[0], String(f).padStart(5, '0') + '.jpg'); if (fs.existsSync(o) && !process.env.FORCE) continue; await shot(f / FPS, o, 92); if (f % 60 === 0) console.log(f, s1, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }
  await b.close();
})();
