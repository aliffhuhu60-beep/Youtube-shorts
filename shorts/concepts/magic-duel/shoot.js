const fs = require('fs'), path = require('path'); const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');
(async () => { const ids = process.argv[2] ? process.argv[2].split(',') : ['w1', 'w2', 'w3', 'c1', 'c2', 'c3'];
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  for (const id of ids) { const [w, h] = id[0] === 'w' ? [1080, 1920] : [1600, 1200]; const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => console.error(id, 'PAGE', e.stack.slice(0, 400))); p.on('console', m => { if (m.type() === 'error') console.error(id, m.text().slice(0, 400)); });
    await p.goto('file://' + path.join(__dirname, 'page.html') + `#${id},${w},${h}`); await p.evaluate(() => document.fonts.load('900 40px Nunito')); const t = Date.now(); await p.evaluate(id => window.still(id), id);
    await p.screenshot({ path: path.join(__dirname, 'out', id + '.jpg'), type: 'jpeg', quality: 92 }); console.log(id, Date.now() - t, 'ms'); await p.close(); } await b.close(); })();
