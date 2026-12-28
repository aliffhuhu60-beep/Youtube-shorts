#!/usr/bin/env node
// node render.js qa [out] [shot,shot]      one or more frames per shot
// node render.js frames <out> [start] [end]  24 fps JPEG frames
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [mode, out, a, b] = process.argv.slice(2), br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 2; }); await p.goto('file://' + path.join(__dirname, 'scene.html')); await p.evaluate(() => document.fonts.load('800 40px Outfit'));
  const wf = path.join(__dirname, 'words.json'); if (fs.existsSync(wf)) await p.evaluate(w => window.setWords(w), JSON.parse(fs.readFileSync(wf)));
  fs.mkdirSync(out, { recursive: true });
  const shot = async (t, f, q) => { await p.evaluate(t => window.renderFrame(t), t); const u = await p.evaluate(q => document.getElementById('c').toDataURL('image/jpeg', q), q); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
  const S = await p.evaluate(() => SHOTS.map((s, i) => [s[0], START[i], s[1]]));
  if (mode === 'json') fs.writeFileSync(path.join(out, 'timeline.json'), JSON.stringify(S));
  else if (mode === 'list') { console.log(S.map((s, i) => `${i} ${s[0]} ${s[1].toFixed(2)} ${s[2]}`).join('\n'), await p.evaluate(() => TOTAL)); }
  else if (mode === 'qa') { const only = a ? a.split(',') : null; for (const [i, [n, t0, d]] of S.entries()) { if (only && !only.includes(n)) continue; for (const [j, k] of (b ? b.split(',').map(Number) : [.35, .8]).entries()) await shot(t0 + d * k, path.join(out, `${String(i).padStart(2, '0')}_${j}_${n}.jpg`), .75); } }
  else { const n = Math.ceil(await p.evaluate(() => TOTAL) * 24), s = +(a || 0), e = Math.min(n, +(b || n)); for (let f = s; f < e; f++) await shot(f / 24, path.join(out, String(f).padStart(5, '0') + '.jpg'), .93); console.log('done', s, e); }
  await br.close();
})();
