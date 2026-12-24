#!/usr/bin/env node
// node render.js qa [n,n..]  one frame per shot (55%) -> qa/  | node render.js at t1,t2 | node render.js frames start end [step] -> frames/%05d.jpg (30 fps)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [mode, a, b] = process.argv.slice(2), dir = __dirname, br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--ignore-gpu-blocklist'] });
  const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', e => { console.error('PAGE ERROR', e.stack); process.exitCode = 2; }); pg.on('console', m => { if (m.type() === 'error') console.error('console:', m.text().slice(0, 400)); });
  await pg.goto('file://' + path.join(dir, 'scene.html')); await pg.evaluate(() => document.fonts.load('700 60px Fredoka')); await pg.evaluate(x => window.setup(x), Object.assign(JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), { mm: JSON.parse(fs.readFileSync(path.join(dir, 'mm.json'))) }));
  const total = await pg.evaluate(() => getTotal()), sh = await pg.evaluate(() => getShots()); const out = path.join(dir, mode === 'frames' ? 'frames' : 'qa'); fs.mkdirSync(out, { recursive: true });
  const snap = async (t, f, q) => { await pg.evaluate(t => window.renderFrame(t), t); await pg.screenshot({ path: path.join(out, f), type: 'jpeg', quality: q }); };
  if (mode === 'qa') { const only = a && a.split(',').map(Number), k = Number(b || .55); for (let i = 0; i < sh.length; i++) if (!only || only.includes(i + 1)) { await snap(sh[i][0] + (sh[i][1] - sh[i][0]) * k, `s${String(i + 1).padStart(2, '0')}.jpg`, 72); } }
  else if (mode === 'at') for (const t of a.split(',')) await snap(Number(t), `t${Number(t).toFixed(2)}.jpg`, 75);
  else if (mode === 'times') console.log(JSON.stringify(sh.map(x => x.map(v => +v.toFixed(3)))));
  else { const n = Math.round(total * 30), e = Math.min(n, Number(b || n)), t0 = Date.now(); for (let f = Number(a || 0); f < e; f++) { const fn = String(f).padStart(5, '0') + '.jpg'; if (fs.existsSync(path.join(out, fn))) continue; await snap(f / 30, fn, 92); if (f % 60 === 0) console.log(f, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }
  console.log('TOTAL', total.toFixed(3)); await br.close();
})();
