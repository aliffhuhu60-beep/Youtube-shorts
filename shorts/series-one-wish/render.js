#!/usr/bin/env node
// One Wish renderer (WebGL via SwiftShader). Usage (from the series folder):
//   node render.js <episode_dir> qa                                  -> <ep>/qa/shotNN.jpg (one frame per line)
//   node render.js <episode_dir> frames [fps=30] [start=0] [end=all] -> <ep>/frames/%05d.jpg
const { chromium } = require(process.env.PW || '/home/claude/.npm-global/lib/node_modules/playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [ep, mode, fpsA, sA, eA] = process.argv.slice(2);
  const dir = path.resolve(ep);
  const durations = fs.readFileSync(path.join(dir, 'durations.txt'), 'utf8').trim().split(',').map(Number);
  const lines = fs.readFileSync(path.join(dir, 'script.txt'), 'utf8').split('\n').filter(l => l.trim());
  const total = durations.reduce((a, b) => a + b, 0) + 2.2;
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 2; });
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto('file://' + path.join(dir, 'scene.html'));
  await page.evaluate(() => document.fonts.load('900 40px Nunito'));
  await page.evaluate(({ durations, lines }) => window.setup({ durations, lines }), { durations, lines });
  const shot = async (t, file, q) => { await page.evaluate((t) => window.renderFrame(t), t); await page.screenshot({ path: file, type: 'jpeg', quality: q }); };
  if (mode === 'qa') {
    const out = path.join(dir, 'qa'); fs.mkdirSync(out, { recursive: true });
    const only = fpsA ? fpsA.split(',').map(Number) : null;
    let acc = 0;
    for (let i = 0; i < durations.length; i++) {
      const t = acc + durations[i] * 0.6; acc += durations[i];
      if (!only || only.includes(i)) await shot(t, path.join(out, `shot${String(i).padStart(2, '0')}.jpg`), 75);
    }
    if (!only) await shot(total - 0.4, path.join(out, `shot${durations.length}.jpg`), 75);
  } else {
    const fps = Number(fpsA || 30), n = Math.ceil(total * fps);
    const s0 = Number(sA || 0), s1 = Math.min(n, Number(eA || n));
    const out = path.join(dir, 'frames'); fs.mkdirSync(out, { recursive: true });
    const t0 = Date.now();
    for (let f = s0; f < s1; f++) {
      await shot(f / fps, path.join(out, String(f).padStart(5, '0') + '.jpg'), 88);
      if ((f - s0) % 60 === 0) console.log(`frame ${f}/${s1} ${((Date.now() - t0) / 1000 / (f - s0 + 1)).toFixed(2)}s/f`);
    }
  }
  await browser.close();
})();
