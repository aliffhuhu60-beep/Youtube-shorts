// node sheet.js <out.jpg> : character sheet (turnaround + poses), used to approve the rig before rendering
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + path.join(__dirname, 'scene.html')); await p.evaluate(() => document.fonts.load('800 40px Outfit'));
  await p.evaluate(() => { const c = document.getElementById('c').getContext('2d'); c.fillStyle = '#E9E4D6'; c.fillRect(0, 0, W, H); const J1 = q => janitor(c, q);
    J1({ x: 190, y: 600, s: .62 }); J1({ x: 460, y: 600, s: .62, yaw: .5 }); J1({ x: 710, y: 600, s: .62, yaw: .95 }); J1({ x: 940, y: 600, s: .62, back: 1 });
    J1({ x: 210, y: 1190, s: .62, mop: { x: -120, y: -390, a: .1, g1: 70, g2: -70, dn: 270, up: 190 }, face: { lid: .5, mouth: 'sad' } }); J1({ x: 540, y: 1190, s: .62, shrug: 1, aL: [-150, 74], aR: [150, 74], eL: -1, eR: 1, face: { lid: .4, brow: 1, mouth: 'sad' } }); J1({ x: 860, y: 1190, s: .62, yaw: .8, lean: .18, fd: 1, fL: [-150, 0], fR: [100, 0], crouch: 46, mop: { x: 150, y: -420, a: -2.2, g1: -100, g2: 50, dn: 220, up: 180 }, eL: -1, face: { lid: .2, bt: 1, mouth: 'grit' } });
    J1({ x: 300, y: 2330, s: 1.3, face: { lid: .42, mouth: 'smile' } }); ST = 1; J1({ x: 790, y: 2330, s: 1.3, face: { lid: .42, mouth: 'smile' } }); ST = 0; });
  await p.screenshot({ path: process.argv[2], type: 'jpeg', quality: 90 }); await b.close(); })();
