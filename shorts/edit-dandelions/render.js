#!/usr/bin/env node
// node render.js qa 1.5,4,8 [w=540] [n=12]      -> qa/tXX.XX.jpg
// node render.js frames START END [n=16] [step] -> frames/%05d.jpg (30 fps, 1080x1920)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const [mode, a, b, c] = process.argv.slice(2), qa = mode === 'qa', w = qa ? +(b || 540) : 1080, n = +(c || (qa ? 12 : 16));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } }); let err = 0;
  pg.on('pageerror', e => { console.error('PAGE', e.message); err = 1; }); pg.on('console', m => { if (['error', 'warning'].includes(m.type())) console.error(m.text().slice(0, 900)); });
  await pg.goto(`file://${__dirname}/film.html?w=${w}&n=${n}`); await pg.evaluate(() => document.fonts.load('italic 500 88px Cormorant')); if (err) process.exit(1);
  const out = path.join(__dirname, qa ? 'qa' : 'frames'); fs.mkdirSync(out, { recursive: true });
  const shot = async (t, f) => { const T = Date.now(); await pg.evaluate(t => window.renderFrame(t), t); await pg.screenshot({ path: f, type: 'jpeg', quality: qa ? 90 : 96, timeout: 180000 }); return ((Date.now() - T) / 1000).toFixed(1); };
  if (qa) for (const t of a.split(',')) console.log(t, await shot(+t, path.join(out, `t${(+t).toFixed(2).padStart(5, '0')}.jpg`)), 's');
  else for (let f = +a; f < +b; f++) { const p = path.join(out, String(f).padStart(5, '0') + '.jpg'); if (fs.existsSync(p)) continue; const s = await shot(f / 30, p + '.tmp.jpg'); fs.renameSync(p + '.tmp.jpg', p); if (f % 10 === 0) console.log(f, s, 's'); }
  await br.close();
})();
