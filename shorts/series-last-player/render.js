#!/usr/bin/env node
// The Last Player Online renderer (WebGL via SwiftShader). Usage (from the series folder):
//   node render.js <episode_dir> qa [i,j,...]                     -> <ep>/qa/shotNN.jpg (one frame per line + black + end card)
//   node render.js <episode_dir> at t1,t2,...                     -> <ep>/qa/t_<t>.jpg
//   node render.js <episode_dir> frames [fps=30] [start=0] [end]  -> <ep>/frames/%05d.jpg
const { chromium } = require(process.env.PW || '/home/claude/.npm-global/lib/node_modules/playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [ep, mode, fpsA, sA, eA] = process.argv.slice(2);
  const dir = path.resolve(ep);
  const durations = fs.readFileSync(path.join(dir, 'durations.txt'), 'utf8').trim().split(',').map(Number);
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'lines.json'), 'utf8'));
  const gaps = fs.readFileSync(path.join(dir, 'script.txt'), 'utf8').split('\n').filter(l => l.trim()).map(l => { const m = l.match(/gap=([\d.]+)/); return m ? Number(m[1]) : 0.15; });
  meta.forEach((m, i) => { m.gap = gaps[i]; if (m.caption === '-') m.caption = ''; });
  const wf = path.join(dir, 'words.json'); if (fs.existsSync(wf)) JSON.parse(fs.readFileSync(wf, 'utf8')).forEach((w, i) => { meta[i].times = w; });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 2; });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('console:', m.text().slice(0, 300)); });
  await page.goto('file://' + path.join(dir, 'scene.html'));
  await page.evaluate(() => document.fonts.load('900 40px Nunito'));
  await page.evaluate((a) => window.setup(a), { durations, meta });
  const total = await page.evaluate(() => window.TOTAL());
  const shot = async (t, file, q) => { await page.evaluate((t) => window.renderFrame(t), t); await page.screenshot({ path: file, type: 'jpeg', quality: q }); };
  const out = path.join(dir, mode === 'frames' ? 'frames' : 'qa'); fs.mkdirSync(out, { recursive: true });
  if (mode === 'qa') {
    const only = fpsA ? fpsA.split(',').map(Number) : null; let acc = 0;
    for (let i = 0; i < durations.length; i++) {
      const t = acc + durations[i] * 0.6; acc += durations[i];
      if (!only || only.includes(i)) { const t0 = Date.now(); await shot(t, path.join(out, `shot${String(i).padStart(2, '0')}.jpg`), 75); console.log(i, ((Date.now() - t0) / 1000).toFixed(2) + 's'); }
    }
    if (!only) { await shot(acc + 0.6, path.join(out, `black.jpg`), 75); await shot(total - 0.3, path.join(out, `end.jpg`), 75); }
  } else if (mode === 'at') {
    for (const t of fpsA.split(',').map(Number)) await shot(t, path.join(out, `t_${t.toFixed(2)}.jpg`), 75);
  } else {
    const fps = Number(fpsA || 30), n = Math.ceil(total * fps);
    const s0 = Number(sA || 0), s1 = Math.min(n, Number(eA || n)); const t0 = Date.now();
    for (let f = s0; f < s1; f++) {
      await shot(f / fps, path.join(out, String(f).padStart(5, '0') + '.jpg'), 90);
      if ((f - s0) % 60 === 0) console.log(`frame ${f}/${s1} ${((Date.now() - t0) / 1000 / (f - s0 + 1)).toFixed(2)}s/f`);
    }
  }
  console.log('TOTAL', total.toFixed(3));
  await browser.close();
})();
