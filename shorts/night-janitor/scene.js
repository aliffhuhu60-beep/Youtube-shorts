// The Night Janitor: shot list. fn(c, t, T, d): t = local time, T = local time on twos, d = shot length.
const NJ = { mul: '#D4E7E3', rim: [6, 3, '#D8FBF1', .85] }, NS = { mul: '#8DBCC4', tex: .5, vol: 1, rim: [5, 3, '#D8FBF1', .7] }, SIL = { mul: '#2B5764', rim: [5, 0, '#BFF3EA', .75] }, SILJ = { mul: '#5F929C', rim: [6, 0, '#D8FBF1', .9] }, DS = { mul: '#EDE2CF', tex: .55, vol: 1.05, volc: '#FFFFFF' };
const jan = (c, p, o = NJ) => actor(c, c => janitor(c, p), o), sta = (c, k, p, o = NS) => actor(c, c => statue(c, k, p), o);
const blink = (T, ats, base) => ats.some(a => T >= a && T < a + .15) ? 1 : base;
const shake = (t, a) => { CAM.x += Math.sin(t * 91) * a; CAM.y += Math.cos(t * 77) * a; };
const fg = (c, fn, bl = 16, col = '#071722') => { c.save(); c.filter = `blur(${bl}px)`; c.fillStyle = col; layer(c, 1.7, fn); c.restore(); };
const crumbs = (c, x, y, t, n, seed, col = '#CFE0DE') => { const R = RNG(seed); for (let i = 0; i < n; i++) { const t0 = R() * .7, q = t - t0; const X = x + (R() - .5) * 110, r = 2 + R() * 5; if (q < 0) continue; c.fillStyle = rgba(col, clamp(1 - q * .9)); c.beginPath(); c.arc(X + q * 14 * (R() - .5), y + q * q * 620, r, 0, 7); c.fill(); } };
const lines = (c, t, col = 'rgba(216,251,241,.35)', ang = 0, n = 22) => { const R = RNG(Math.floor(t * 12) + 3); c.save(); c.translate(W / 2, H / 2); c.rotate(ang); c.fillStyle = col; for (let i = 0; i < n; i++) { const y = (R() - .5) * 2100, x = (R() - .5) * 1500, l = 200 + R() * 500; c.fillRect(x, y, l, 2 + R() * 5); } c.restore(); };
const beam = (c, x, y, a, len, w, al = .5) => { c.save(); c.globalCompositeOperation = 'screen'; c.translate(x, y); c.rotate(a); c.filter = 'blur(10px)'; const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, `rgba(255,236,170,${al})`); g.addColorStop(1, 'rgba(255,226,150,.06)'); poly(c, [[0, -14], [len, -w], [len, w], [0, 14]], g); c.restore(); };
const torch = (c, x, y, a, ol = 8) => { c.save(); c.translate(x, y); c.rotate(a); shp(c, P('M-70,-15H20V15H-70Z'), '#4A5260', ol); shp(c, P('M18,-18L48,-28V28L18,18Z'), '#F5BE3B', ol); c.restore(); };
function bucket(c, x, y, s = 1, a = 0, ol = 9) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.lineWidth = 7; c.strokeStyle = INK; c.beginPath(); c.arc(0, -150, 84, 3.3, 6.12); c.stroke(); shp(c, P('M-92,-160H92L70,0H-70Z'), '#D8433F', ol, [-24, 0, '#A32C35']); shp(c, ell(0, -160, 94, 20), '#8E2731', ol); line(c, 'M-84,-104Q0,-84 84,-104', ol * .6); c.restore(); }
const flash = (c, a) => { if (a > 0) { c.fillStyle = `rgba(255,255,255,${clamp(a)})`; c.fillRect(0, 0, W, H); } };
const walk = (T, st, h = 40, f = 1.6) => { const a = T * f * 6.283, L = [-Math.cos(a) * st, -Math.max(0, Math.sin(a)) * h], R = [Math.cos(a) * st, -Math.max(0, -Math.sin(a)) * h]; return [L, R]; };
const cam = (x, y, z, r = 0) => { CAM = { x, y, z, r }; };
function hallRow(c, T, look, o = NS, noQ) { sta(c, 'scholar', { x: 178, y: 1400, s: .5, yaw: look }, o); sta(c, 'girl', { x: 330, y: 1318, s: .42, yaw: look }, o); if (!noQ) sta(c, 'queen', { x: 905, y: 1400, s: .5, yaw: -look }, o); }
function plaque(c, o) { c.save(); c.translate(540, 900); shp(c, P('M-370,-230H370V230H-370Z'), '#A97F36', 12, [-26, -20, '#7D5A25']); const g = c.createLinearGradient(-360, -220, 360, 220); g.addColorStop(0, '#D9B25E'); g.addColorStop(.45, '#B4883C'); g.addColorStop(.55, '#E6C77A'); g.addColorStop(1, '#9A7030'); c.fillStyle = g; c.fillRect(-338, -198, 676, 396); for (const [x, y] of [[-300, -160], [300, -160], [-300, 160], [300, 160]]) { shp(c, ell(x, y, 16, 16), '#8A6529', 7); line(c, `M${x - 8},${y - 6}L${x + 8},${y + 6}`, 5); } c.textAlign = 'center'; c.textBaseline = 'middle'; const tx = (s, y, f) => { c.font = `800 ${f}px Outfit`; c.fillStyle = 'rgba(255,238,190,.7)'; c.fillText(s, 2, y + 4); c.fillStyle = '#3A2810'; c.fillText(s, 0, y); }; tx('THE NIGHT', -104, 88); tx('JANITOR', -8, 104); tx('MARBLE, 1924', 116, 62); c.restore(); }

// Shots with an entry in S3 (acting3d.js, fight3d.js) are drawn there in real 3D; the 2D version below stays as a fallback.
const SHOTS = [
  ['hook', 2.9, (c, t, T, d) => {
    cam(0, lerp(0, -10, io(t / d)), lerp(1.02, 1.1, io(t / d))); back0(c, 'night'); const yaw = key(T, [[.35, .8], [1.45, -.85]]);
    actor(c, c => { ST = 0; plinth(c, 800, 1470, 330, 230); statue(c, 'queen', { x: 800, y: 1436, s: .96, yaw, tilt: key(T, [[.35, .03], [1.45, -.13]]), hdx: key(T, [[.35, 6], [1.45, -20]]), open: T > 1.5 ? 1 : 0 }); }, NS); layer(c, 1, c => crumbs(c, 770, 640, t - .45, 26, 5));
    const m = Math.sin(T * 5.2), stop = seg(T, 1.7, 1.9), a = lerp(.16 * m, .1, stop); jan(c, { x: 345, y: 1690, s: .98, lean: .03 * m * (1 - stop), yaw: .1, tilt: .03 * m * (1 - stop), face: { lid: .5, mouth: 'sad', ly: key(T, [[1.7, .7], [1.9, 0]]), lx: key(T, [[1.8, 0], [2.05, 1]]), brow: key(T, [[1.9, 0], [2.1, .5]]) }, mop: { x: -150, y: -400, a: a + .1, g1: 70, g2: -70, dn: 270, up: 190, sw: -m * (1 - stop) } }, Object.assign({ shadow: [1690, .28, -.6, .45] }, NJ));
    dust(c, t); fg(c, c => { c.fillRect(-190, -200, 170, 2400); });
  }],
  ['face', 2.45, (c, t, T, d) => {
    cam(0, 0, lerp(1, 1.06, t / d)); back0(c, 'night', .7, 9); actor(c, c => statue(c, 'queen', { x: 850, y: 2260, s: 1.75, yaw: -.9, tilt: -.1, open: 1 }), Object.assign({ blur: 7 }, NS));
    jan(c, { x: 400, y: 2900, s: 2.55, yaw: key(T, [[.3, .25], [.55, 0]]), tilt: .02, face: { lid: blink(T, [.35, 1.45], key(T, [[.35, .3], [.6, .52]])), mouth: 'flat', lx: key(T, [[.3, 1], [.55, 0]]), brow: -.2 } }); dust(c, t, 26, '#DDF3EC', .4, 8);
  }],
  ['push', 1.7, (c, t, T, d) => {
    cam(lerp(-30, 40, t / d), 60, 1.06); back0(c, 'low'); const st = Math.floor(T * 3) / 3, k = lerp(0, 230, (st + .3 * eo((T - st) * 3)) / 1.7), sl = Math.sin(T * 19) * 12;
    sta(c, 'soldier', { x: 640 + k, y: 1530, s: .98, rot: .09 - .02 * Math.sin(T * 9), aL: [-30, 300], aR: [30, 300], yaw: -.6 }, Object.assign({ shadow: [1530, .2, -.5, .4] }, NS));
    jan(c, { x: 270 + k, y: 1540, s: .98, lean: .42, yaw: .92, hx: 10, crouch: 60, fL: [-190 + sl, 0], fR: [-20 - sl, 0], fd: 1, aL: [196, 20], aR: [84, 46], eL: -1, eR: 1, tilt: .1, face: { lid: .62, mouth: 'grit', bt: .5, sweat: 1 } }, Object.assign({ shadow: [1540, .2, -.5, .4] }, NJ)); layer(c, 1, c => crumbs(c, 640 + k, 1500, (t * 1.3) % 1, 10, 9));
  }],
  ['mop', 1.7, (c, t, T, d) => {
    cam(lerp(-24, 24, t / d), 0, 1.05); back0(c, 'low'); const m = Math.sin(T * 4.6), x = 560 + m * 300; c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(180,238,232,.28)'; c.filter = 'blur(6px)'; c.beginPath(); c.ellipse(560, 1660, 400, 60, 0, 0, 7); c.fill(); c.restore();
    actor(c, c => { bucket(c, 900, 1470, 1.2); }, Object.assign({ shadow: [1470, .25, -.5, .4] }, NJ)); jan(c, { x: 330 + m * 34, y: 1600, s: 2.7, yaw: .55, fL: [-46, 0], fR: [62, 0], mop: { x: 96 + m * 10, y: -400, a: -.12 - m * .34, g1: 60, g2: -110, dn: 250, up: 320, sw: -Math.cos(T * 4.6) }, eL: 1, eR: 1 }, Object.assign({ shadow: [1600, .2, -.6, .4] }, NJ));
  }],
  ['corridor', 2.1, (c, t, T, d) => {
    cam(0, 0, lerp(1.14, 1.02, t / d)); back0(c, 'night'); hallRow(c, T, .8, NS, 1); const w = walk(T, 26, 20, 1.4);
    jan(c, { x: 540, y: 1420, s: .42, back: 1, fL: [-46 + w[0][0] * .2, w[0][1]], fR: [46 + w[1][0] * .2, w[1][1]], mop: { x: 130, y: -330, a: -.15 + .1 * Math.sin(T * 6), g2: -40, dn: 260 } }, Object.assign({ shadow: [1420, .5, 0, .4] }, NJ));
    sta(c, 'soldier', { x: 960, y: 1960, s: 1.02, yaw: -.7 }, Object.assign({}, NS, { mul: '#4E7D88' })); dust(c, t, 46); fg(c, c => c.fillRect(-190, -200, 200, 2500));
  }],
  ['kids', 2.2, (c, t, T, d) => {
    cam(0, 0, lerp(1, 1.05, t / d)); back0(c, 'daywall', .5, 7); const b = Math.sin(T * 7) * 8;
    actor(c, c => { kid(c, { x: key(T, [[0, 60], [.35, 300, back]]), y: 1010 + b, s: 1.42, kind: 0, tilt: key(T, [[.7, -.05], [1.1, .12]]), lx: key(T, [[1, 0], [1.2, .8]]), blink: T > 1.5 && T < 1.65 }); kid(c, { x: key(T, [[.15, 1300], [.5, 800, back]]), y: 960 - b, s: 1.42, kind: 1, tilt: key(T, [[.5, .06], [1.4, -.08]]), ly: .2, blink: T > .9 && T < 1.05 }); }, { rim: [-7, 3, '#FFF3C8', .8] }); dust(c, t, 20, '#FFF0C0', .6);
  }],
  ['phone', 1.7, (c, t, T, d) => {
    cam(0, 0, lerp(1.04, 1.12, t / d)); back0(c, 'daywall', .5, 7); actor(c, c => { kid(c, { x: 830, y: 1090, s: 1.35, kind: 0, tilt: .08, ly: -.3 }); kid(c, { x: 400, y: 960, s: 1.7, kind: 1, tilt: -.04, phone: [key(T, [[0, 120], [.35, 60]]), key(T, [[0, 420], [.35, 150]])] }); }, { rim: [-7, 3, '#FFF3C8', .8] });
    const f = t - 1.05; if (f > 0) { glow(c, 560, 1060, 700 * (1 - f), '#FFFFFF', .9); flash(c, f < .09 ? 1 : 1 - (f - .09) * 2.2); }
  }],
  ['nice1', 1.5, (c, t, T, d) => {
    cam(0, 0, lerp(1.0, 1.05, t / d)); back0(c, 'night', .7, 10); jan(c, { x: 540, y: 2870, s: 2.6, yaw: -.12, tilt: -.03, face: { lid: blink(T, [.95], .46), mouth: 'smile', brow: .5, ly: -.4, lx: -.2 } }); flash(c, .55 - t * 2.4); dust(c, t, 26, '#DDF3EC', .4, 4);
  }],
  ['lunch', 1.9, (c, t, T, d) => {
    cam(0, 0, lerp(1.02, 1.1, t / d)); back0(c, 'closet', .7, 4); const op = key(T, [[.15, 0], [.5, 1, back]]);
    actor(c, c => {
      c.save(); c.translate(540, 1060 - 0); shp(c, P(`M-310,${-40 * 1}L-280,${-40 - 330 * op}H280L310,-40Z`), '#58727A', 11, [-26, -10, '#3D545C']); shp(c, P('M-330,-40H330V250Q330,280 300,280H-300Q-330,280 -330,250Z'), '#6D8B93', 11, [-34, -14, '#4C666E']); shp(c, P('M-296,-40H296V30H-296Z'), '#22343B', 8);
      shp(c, P('M-190,28L-150,-70H40L70,28Z'), '#B9A06A', 9, [-16, -6, '#8C7646']); shp(c, P('M-186,-6L70,-6L64,-26L-178,-26Z'), '#7E9A5E', 7); shp(c, ell(180, -10, 56, 50), '#7B4A3A', 9, [-10, -8, '#5C352B']); line(c, 'M178,-58q8,-26 24,-30', 8);
      c.strokeStyle = 'rgba(240,240,228,.75)'; c.lineWidth = 3.5; for (let i = 0; i < 6; i++) { const a = .12 + i * .28; c.beginPath(); c.moveTo(-292, -36); c.lineTo(-292 + Math.cos(-a) * 330, -36 + Math.sin(-a) * 300 * op); c.stroke(); } for (const r of [90, 160, 235, 300]) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = .12 + i * .28; c.lineTo(-292 + Math.cos(-a) * r, -36 + Math.sin(-a) * r * .91 * op); } c.stroke(); }
      shp(c, P('M-60,120H60V170H-60Z'), '#D9B24C', 9); c.restore(); const sy = key(T, [[.6, 560], [1.3, 830], [1.5, 800]]); c.strokeStyle = 'rgba(240,240,228,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(690, -200); c.lineTo(690, sy); c.stroke(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(c, `M690,${sy + 14}q${s * 34},${-34 + i * 16} ${s * 50},${6 + i * 15}`, 6); shp(c, ell(690, sy + 16, 24, 28), '#2A3342', 7); c.fillStyle = '#fff'; for (const s of [-8, 8]) { c.beginPath(); c.arc(690 + s, sy + 24, 6, 0, 7); c.fill(); }
    }, { rim: [5, 7, '#FFD694', .7] }); layer(c, 1, c => crumbs(c, 540, 1000, t - .2, 30, 4, '#EBDDB8')); dust(c, t, 30, '#FFE2A8', .6);
  }],
  ['shrug', 1.7, (c, t, T, d) => {
    cam(0, 0, lerp(1.04, 1.0, t / d)); back0(c, 'closet'); const s = key(T, [[.3, 0], [.5, 1, back], [1.0, 1], [1.25, 0]]);
    jan(c, { x: 540, y: 1900 - s * 10, s: 1.45, yaw: .1, hdy: s * 10, shrug: s, tilt: s * .1, aL: [lerp(-26, -150, s), lerp(246, 74, s)], aR: [lerp(26, 150, s), lerp(246, 74, s)], eL: s > .25 ? -1 : 1, eR: s > .25 ? 1 : -1, keys: Math.sin(T * 9) * .12, face: { lid: .5 - s * .1, brow: s * 1.1, mouth: s > .5 ? 'sad' : 'flat', lx: .3 * s } }, { rim: [4, 8, '#FFD694', .75], mul: '#FFE8CC' }); glow(c, 540, 60, 620, '#FFC46A', .5); dust(c, t, 26, '#FFE2A8', .5);
  }],
  ['hand', 3.3, (c, t, T, d) => {
    cam(0, 0, lerp(1.0, 1.07, io(t / d))); back0(c, 'night', .5, 12); const cr = seg(T, 1.62, 1.9), fx = [Math.sin(T * 3) * .02 * (T < 1.6 ? 1 : 0)];
    actor(c, c => {
      c.save(); c.translate(520, 1240); c.rotate(-.12 + fx[0]); c.scale(1.12, 1.12); tube(c, [-60, 1000], [-30, 600], [0, 240], [330, 270, 236], J.suit, J.suit2, 13, 1, { nocap: 1, inner: 0 });
      openHand(c);
      shp(c, P('M-124,196Q0,232 124,196L136,300Q0,340 -136,300Z'), J.suit, 12, [-28, 0, J.suit2]); line(c, 'M-128,276Q0,314 128,276', 6);
      if (cr > 0) { c.save(); const p = P('M44,-330L20,-190L66,-96L-22,-14L34,66L4,150'); c.beginPath(); c.rect(-300, -420, 600, 590 * cr); c.clip(); c.lineJoin = 'round'; c.lineWidth = 66; c.strokeStyle = '#C5D2D0'; c.stroke(p); c.lineWidth = 34; c.strokeStyle = '#E6EDE7'; c.stroke(p); c.lineWidth = 9; c.strokeStyle = '#3A525C'; c.stroke(p); c.lineWidth = 6; c.stroke(P('M20,-190L-40,-160M66,-96L112,-70M-22,-14L-84,18')); c.restore(); }
      c.restore();
    }, NJ);
    if (t > 1.62) layer(c, 1, c => crumbs(c, 540, 1130, t - 1.65, 44, 12)); if (t < 1.5) for (let i = 0; i < 3; i++) { const q = t * 1.1 - i * .25; if (q > 0 && q < 1) { c.save(); c.filter = 'blur(20px)'; c.fillStyle = `rgba(226,246,244,${.32 * (1 - q)})`; c.beginPath(); c.arc(160 + q * 300, 1500 - q * 340, 70 + q * 110, 0, 7); c.fill(); c.restore(); } }
  }],
  ['window', 1.8, (c, t, T, d) => {
    cam(lerp(-16, 16, t / d), 0, 1.03); back0(c, 'window'); shaft(c, 240, 600, 60, 900, 1300, 1950, '#BFEDE6', .3); jan(c, { x: 830, y: 2420, s: 1.75, yaw: -.9, face: { lid: blink(T, [.9], .55), mouth: 'flat', lx: -.4 } }, Object.assign({}, NJ, { rim: [8, 2, '#D8FBF1', .9] })); dust(c, 1.0, 18);
  }],
  ['empty', 3.05, (c, t, T, d) => {
    cam(0, lerp(40, 0, io(t / d)), lerp(1.12, 1.04, t / d)); back0(c, 'night'); shaft(c, 430, 150, 280, 520, -40, 1500, '#D8FBF1', .5); actor(c, c => plinth(c, 540, 1230, 380, 300, 1, 1), Object.assign({ shadow: [1530, .25, -.4, .4] }, NS)); dust(c, t, 40);
    jan(c, { x: 1010, y: 2160, s: 1.5, back: 1, tilt: -.06 }, Object.assign({}, NJ, { mul: '#5B8791' })); sta(c, 'scholar', { x: 60, y: 1720, s: .95, yaw: .9, tilt: .05 }, Object.assign({}, NS, { mul: '#5C8A94' }));
  }],
  ['plaque', 3.5, (c, t, T, d) => {
    cam(0, 0, lerp(1.0, 1.08, io(t / d))); back0(c, 'slab'); layer(c, 1, c => {
      plaque(c); const w = seg(T, .35, 1.15); const [D, x] = PLQ || (PLQ = (() => { const [D, x] = mk(760, 480), R = RNG(4); x.fillStyle = '#8E9C98'; x.fillRect(0, 0, 760, 480); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${R() > .5 ? '196,206,198' : '104,122,122'},.28)`; x.beginPath(); x.arc(R() * 760, R() * 480, 3 + R() * 16, 0, 7); x.fill(); } return [D, x]; })());
      const [E, y] = mk(760, 480); y.drawImage(D, 0, 0); y.globalCompositeOperation = 'destination-out'; y.lineCap = 'round'; y.lineWidth = 104; y.filter = 'blur(5px)'; if (w > 0) { y.beginPath(); y.moveTo(100, 356); y.quadraticCurveTo(100 + 270 * w, 366, 100 + 560 * w, 352); y.stroke(); } c.globalAlpha = .985; c.drawImage(E, 160, 660); c.globalAlpha = 1;
    });
    const w = key(T, [[.0, -.5], [.35, 0], [1.15, 1], [1.5, 1.7]]); actor(c, c => { c.save(); c.translate(270 + w * 560, 1080 + Math.abs(w - .5) * 20); c.scale(2.3, 2.3); c.rotate(-.35); limb(c, [150, 760], [60, 360], [0, 70], 74, J.suit, J.suit2, 5); glove(c, 0, 20, Math.PI, 5); c.restore(); }, Object.assign({ shadow: undefined }, NJ)); layer(c, 1, c => crumbs(c, 270 + clamp(w) * 560, 1090, (t - .35), 26, 6, '#B9C6C0'));
  }],
  ['tonight', 2.9, (c, t, T, d) => {
    if (t < 1.25) { cam(0, 0, lerp(1, 1.1, t / 1.25)); back0(c, 'night', .7, 9); jan(c, { x: 540, y: 2880, s: 2.6, yaw: 0, face: { lid: key(T, [[.2, .5], [.5, .36]]), bt: key(T, [[.2, 0], [.5, .9]]), brow: key(T, [[.2, 0], [.5, -.6]]), mouth: 'flat' } }); return; }
    const q = T - 1.25; cam(0, 0, lerp(1.1, 1.0, eo((t - 1.25) / .9))); back0(c, 'low'); shaft(c, 200, 260, 60, 900, -60, 1700, '#D8FBF1', .4); const k = back(seg(q, .1, .45));
    jan(c, { x: 540, y: 1640, s: 1.28, yaw: .15, fL: [-120, 0], fR: [120, 0], crouch: 22, mop: { x: lerp(210, 196, k), y: -400 - k * 20, a: lerp(-.7, -Math.PI + .1, k), g2: 0, dn: 300, up: 420 }, aL: [-34, 168], eL: 1, face: { lid: .36, bt: .9, brow: -.5, mouth: 'flat' } }, Object.assign({ shadow: [1640, .25, -.6, .45] }, NJ)); if (q > .42 && q < .62) shake(t, 5); actor(c, c => bucket(c, 220, 1700, 1.1), NJ);
  }],
  ['clock', 1.3, (c, t, T, d) => {
    cam(0, 0, lerp(1.05, 1.15, t / d)); back0(c, 'clock', 1); layer(c, 1, c => { c.save(); c.translate(540, 860); const k = seg(t, .5, .56), o = t > .56 && t < .75 ? Math.sin((t - .56) * 60) * .02 * (1 - (t - .56) / .19) : 0; c.save(); c.rotate(1.5708 - .009 * (1 - k)); shp(c, P('M-13,40L-9,-170L0,-196L9,-170L13,40Z'), '#1F2E38', 0); c.restore(); c.save(); c.rotate(-.1047 * (1 - k) + o); shp(c, P('M-9,50L-6,-250L0,-276L6,-250L9,50Z'), '#1F2E38', 0); c.restore(); c.fillStyle = '#D8433F'; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); c.restore(); });
  }],
  ['wait', 1.9, (c, t, T, d) => {
    cam(0, 0, lerp(1.0, 1.06, t / d)); back0(c, 'night'); hallRow(c, T, 0, NS, 1); sta(c, 'soldier', { x: 860, y: 1560, s: .74 }); const n = key(T, [[.4, 0], [1.4, 1]]), nod = Math.sin(T * 2.2) * .02;
    actor(c, c => { bucket(c, 400, 1640, 1.05, Math.PI); }, NJ); jan(c, { x: 400, y: 1690, s: .92, crouch: 128, fL: [-110, 0], fR: [96, 0], kL: 1, kR: -1, tilt: n * .22 + nod, hdy: n * 18, mop: { x: 178, y: -290, a: Math.PI + .06, g2: 0, dn: 330, up: 330 }, aL: [-24, 206], face: { lid: lerp(.5, 1, seg(n, .5, 1)), mouth: 'flat' } }, Object.assign({ shadow: [1690, .25, -.5, .4] }, NJ));
    actor(c, c => { c.save(); c.translate(180, 1600); c.lineWidth = 9; c.strokeStyle = INK; c.beginPath(); c.arc(0, -120, 46, 3.2, 6.2); c.stroke(); shp(c, P('M-40,-96H40V40H-40Z'), '#FFE9A8', 8); line(c, 'M0,-96V40', 6); shp(c, P('M-56,-96L-30,-128H30L56,-96Z'), '#D8433F', 8, [-10, -4, '#A32C35']); shp(c, P('M-56,36H56V66H-56Z'), '#D8433F', 8, [-10, -4, '#A32C35']); c.restore(); }, {});; glow(c, 180, 1580, 480 + 14 * Math.sin(T * 13), '#FFC46A', .55); dust(c, t, 30);
  }],
  ['drip', 1.1, (c, t, T, d) => {
    cam(0, 0, 1.06 + t * .03); back0(c, 'low', .7, 3); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgrad(c, 540, 1560, 420, 'rgba(190,240,236,.55)', 'rgba(120,200,205,.3)', 'rgba(60,140,150,0)'); c.beginPath(); c.ellipse(540, 1560, 430, 120, 0, 0, 7); c.fill(); c.restore(); actor(c, c => mop(c, 540, 300, 0, 5, { dn: 520, up: 700 }), NJ);
    const y = t < .5 ? lerp(955, 975, t / .5) : 975 + Math.pow((t - .5) * 5.2, 2) * 120; if (y < 1545) { c.fillStyle = '#E4FFFA'; c.beginPath(); c.moveTo(540, y - 34); c.quadraticCurveTo(566, y + 10, 540, y + 16); c.quadraticCurveTo(514, y + 10, 540, y - 34); c.fill(); } else { const q = t - .93; for (let i = 0; i < 3; i++) { const r = (q * 5 - i * .22); if (r > 0) { c.strokeStyle = `rgba(228,255,250,${clamp(1 - r * .6)})`; c.lineWidth = 6; c.beginPath(); c.ellipse(540, 1560, r * 240, r * 62, 0, 0, 7); c.stroke(); } } }
  }],
  ['eyes', 1.7, (c, t, T, d) => {
    cam(0, 0, lerp(1, 1.05, t / d)); back0(c, 'dark'); const E = [[250, 520, .35, 1], [830, 430, .7, 1.2], [600, 300, 1.0, .8], [960, 700, 1.15, .7], [90, 760, 1.25, .75]]; for (const [x, y, a, s] of E) if (T > a) { const o = T - a < .1 ? .4 : 1; layer(c, .6, c => { for (const q of [-1, 1]) { glow(c, x + q * 38 * s, y, 90 * s, '#D8FFF6', .7 * o); c.fillStyle = `rgba(236,255,250,${o})`; c.beginPath(); c.ellipse(x + q * 38 * s, y, 15 * s, 11 * s, 0, 0, 7); c.fill(); } }); }
    jan(c, { x: 540, y: 3090 + Math.sin(T * 2.4) * 8, s: 2.5, tilt: .16, hdy: 10, face: { lid: 1, mouth: 'o', brow: .2 } }, Object.assign({}, NJ, { mul: '#7FA9B0', rim: [-6, 6, '#FFD694', .8] }));
  }],
  ['wake', .8, (c, t, T, d) => {
    cam(0, 0, lerp(1.1, 1.2, eo(t / d))); back0(c, 'dark'); const o = T > .16; jan(c, { x: 540, y: 2950, s: 2.6, tilt: o ? 0 : .16, face: { lid: o ? 0 : 1, brow: o ? 1.6 : .2, mouth: o ? 'flat' : 'o', pupil: o ? 9 : 13 } }, Object.assign({}, NJ, { mul: '#9CC4C8', rim: [-6, 6, '#FFD694', .8] })); if (t > .66) { c.fillStyle = 'rgba(2,8,13,.96)'; c.fillRect(0, 0, W, H); }
  }],
  // ---- wordless action ----
  ['torch', 1.7, (c, t, T, d) => {
    const a = key(t, [[.15, .75], [.42, -.02, eo], [.8, -.02], [1.0, -.62, eo], [1.3, -.62], [1.5, .3, eo]]); cam(a * 60 + 40, 0, 1.05); back0(c, 'night'); c.fillStyle = 'rgba(3,12,18,.66)'; c.fillRect(0, 0, W, H);
    const lit = T < .8 ? 0 : 1; actor(c, c => { plinth(c, 860, 1090, 230, 190); plinth(c, 560, 1010, 150, 130); }, Object.assign({}, NS, { mul: '#49747E' })); beam(c, 520, 1166, a, 1200, 300, .62); c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(24px)'; c.fillStyle = 'rgba(255,232,170,.35)'; const r = 420; c.beginPath(); c.ellipse(520 + Math.cos(a) * r, 1166 + Math.sin(a) * r, 170, 150, 0, 0, 7); c.fill(); c.restore();
    jan(c, { x: 240, y: 1980, s: 1.35, back: 1, lean: .04, aR: [118, -50], eR: 1, gripR: a, aL: [-26, 240], tilt: a * .1 + .06 }, Object.assign({}, NJ, { mul: '#5E8A94', rim: [-5, 5, '#FFE9A8', .8] })); actor(c, c => { torch(c, 520, 1166, a, 8); glove(c, 512, 1166, a, 6, 1, 1, 1.3); }, Object.assign({}, NJ, { mul: '#7FA9B0' }));
  }],
  ['lens', 1.2, (c, t, T, d) => {
    cam(0, 0, lerp(1.02, 1.22, ei(t / d))); back0(c, 'dark'); shake(t, 2); const g = seg(T, 0, .1);
    const refl = (c, s) => { c.fillStyle = '#173B47'; const z = 1 + T * .5; c.save(); c.scale(z, z); for (const [x, h] of [[-24, 46], [0, 60], [24, 42]]) { c.beginPath(); c.moveTo(x - 10, 60); c.lineTo(x - 8, 60 - h); c.arc(x, 56 - h, 9, 3.1, 0); c.lineTo(x + 10, 60); c.fill(); c.fillStyle = '#F2FFFB'; c.fillRect(x - 6, 52 - h, 4, 3); c.fillRect(x + 2, 52 - h, 4, 3); c.fillStyle = '#173B47'; } c.restore(); };
    jan(c, { x: 540, y: 3330, s: 3.2, face: { glare: 1, refl, brow: 1.2, mouth: T > .5 ? 'grit' : 'flat', sweat: 1 } }, Object.assign({}, NJ, { mul: '#A9D0D2' }));
  }],
  ['ring', 2.4, (c, t, T, d) => {
    cam(0, lerp(-60, 0, eo(t / d)), lerp(1.3, 1.0, eo(t / 1.4))); back0(c, 'rose', 1); const e = a => T > a ? (T - a < .1 ? .4 : 1) : 0;
    actor(c, c => { statue(c, 'scholar', { x: 215, y: 1500, s: .74, yaw: .5, eyes: e(.9), nobook: 1 }); statue(c, 'queen', { x: 850, y: 1500, s: .8, yaw: -.4, eyes: e(1.05), aR: [110, 170] }); statue(c, 'soldier', { x: 530, y: 1490, s: .82, eyes: e(.7) }); statue(c, 'girl', { x: 985, y: 1580, s: .7, yaw: -.4, eyes: e(1.2) }); }, Object.assign({ shadow: [1500, -.5, 0, .5] }, SIL)); jan(c, { x: 540, y: 1870, s: .7, back: 1, fL: [-100, 0], fR: [100, 0], crouch: 40, mop: { x: 30, y: -410, a: Math.PI + .9, g1: -90, g2: 60, dn: 330 } }, Object.assign({ shadow: [1850, -.3, 0, .5] }, SILJ)); dust(c, t, 30);
  }],
  ['stomp', 1.0, (c, t, T, d) => {
    const h = T < .25 ? lerp(-900, -760, T * 4) : -760 + 760 * ei((T - .25) * 9); cam(0, 0, 1.04); if (t > .36) shake(t, 26 * Math.exp(-(t - .36) * 7)); back0(c, 'low');
    if (t > .36) layer(c, 1, c => { const k = clamp((t - .36) * 10), R = RNG(6); c.lineCap = 'round'; for (let i = 0; i < 10; i++) { let a = i * .63, x = 560, y = 1640; c.strokeStyle = '#0A1D28'; c.lineWidth = 12 * (1 - i * .03); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5 * k; j++) { a += (R() - .5) * .9; x += Math.cos(a) * 110; y += Math.sin(a) * 38; c.lineTo(x, y); } c.stroke(); } });
    actor(c, c => { ST = 1; limb(c, [520, h - 700], [545, h + 400], [560, h + 1420], 330, S0, S1, 8); shp(c, P(`M330,${h + 1640}V${h + 1400}Q560,${h + 1350} 760,${h + 1400}L840,${h + 1500}Q880,${h + 1560} 870,${h + 1640}Z`), S0, 8, [-40, -16, S1]); line(c, `M620,${h + 1636}V${h + 1570}M700,${h + 1636}V${h + 1570}M780,${h + 1636}V${h + 1580}`, 7, '#7F939B'); ST = 0; }, NS); if (t > .36) { impact(c, 560, 1630, Math.floor((t - .36) * 24) + 3, 360, 4, 16); }
  }],
  ['duck', 1.2, null],
  ['clash', 1.5, (c, t, T, d) => {
    const H1 = [.42, 1.0, 1.62], hit = H1.filter(a => t >= a).pop(), age = hit === undefined ? 99 : t - hit; cam(lerp(0, 40, t / d), 0, 1.02); if (age < .3) shake(t, 20 * Math.exp(-age * 10)); back0(c, 'rose', 1);
    const sw = key(T, [[0, 0], [.25, -.5], [.42, 1, ei], [.75, -.5], [1.0, 1, ei], [1.35, -.6], [1.62, 1, ei], [2.1, .7]]), n = T > .75 && T < 1.3, px = key(T, [[0, 760], [.42, 700], [.75, 740], [1, 670], [1.35, 730], [1.62, 650]]), jx = key(T, [[0, 300], [.42, 330], [1, 290], [1.62, 260], [2.1, 170]]);
    sta(c, 'soldier', { x: px, y: 1520, s: .95, rot: -.05 - sw * .06, yaw: -.8, eyes: 1, fL: [-150, 0], fR: [110, 0], aL: n ? [-90, 240] : [lerp(110, -210, clamp(sw)), lerp(-240, 60, clamp(sw))], eL: n ? 1 : 1, aR: n ? [lerp(40, -330, clamp(sw)), lerp(-240, 120, clamp(sw))] : [70, 230], eR: -1 }, SIL);
    const ma = n ? lerp(-2.4, -1.15, clamp(sw)) : lerp(-.5, -1.75, clamp(sw)); jan(c, { x: jx, y: 1540, s: .86, yaw: .85, fd: 1, lean: sw * .16, fL: [-150, 0], fR: [100, 0], crouch: 46, mop: { x: 150, y: -420, a: ma, g1: -100, g2: 50, dn: 300, up: 128, sw: -sw }, eL: -1, eR: -1, face: { lid: .2, bt: 1, mouth: 'grit' } }, SILJ);
    for (const a of H1) { const f = Math.floor((t - a) * 24); impact(c, lerp(520, 480, H1.indexOf(a) / 2), H1.indexOf(a) === 1 ? 930 : 1080, f, 300, H1.indexOf(a) + 2, 8); }
  }],
  ['smash', 1.25, null],
  ['spill', .9, (c, t, T, d) => {
    cam(0, 0, 1.05); back0(c, 'low'); const k = seg(T, .16, .42), w = eo(seg(t, .3, .85)); if (w > 0) { c.save(); c.fillStyle = 'rgba(150,226,226,.85)'; c.strokeStyle = '#E4FFFA'; c.lineWidth = 9; c.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, q = 1 + .12 * Math.sin(a * 5 + 1) + .06 * Math.sin(a * 9 + T * 12); c.lineTo(600 + Math.cos(a) * 640 * w * q + w * 120, 1640 + Math.sin(a) * 170 * w * q); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
    actor(c, c => bucket(c, 440 + k * 90, 1650 + k * 10, 1.75, k * 1.45), NJ); jan(c, { x: 30 + k * 130, y: 1640, s: 2.9, yaw: .8, fd: 1, fL: [-60, 0], fR: [lerp(20, 130, k), lerp(0, -70, k), -.5 * k] }, NJ); if (t > .3) { const R = RNG(3); for (let i = 0; i < 16; i++) { const q = t - .3, x = 560 + (R() * 700) * q * 1.6, y = 1480 - R() * 900 * q + 1500 * q * q; c.fillStyle = '#D8FFFA'; c.beginPath(); c.arc(x, y, 6 + R() * 14, 0, 7); c.fill(); } }
  }],
  ['slide', 1.8, (c, t, T, d) => {
    const k = t / d; cam(0, 0, 1.03); back0(c, 'rose', 1); lines(c, t); const slow = key(T, [[0, 0], [.5, .42], [.95, .56], [1.5, 1.1]]), x = lerp(-120, 1240, slow);
    actor(c, c => { statue(c, 'soldier', { x: 560, y: 1540, s: 1.18, eyes: 1, yaw: key(T, [[.4, -.9], [1.1, .9]]), tilt: .1, fL: [-230, 0], fR: [230, 0], aL: [-90 + Math.sin(T * 9) * 20, 360], aR: [60, 380], rot: Math.sin(T * 8) * .04 }); }, SIL); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(170,236,232,.35)'; c.filter = 'blur(5px)'; c.beginPath(); c.ellipse(560, 1590, 620, 46, 0, 0, 7); c.fill(); c.restore();
    jan(c, { x, y: 1600, s: .82, yaw: .85, rot: -.95, fL: [40, -30, -.2], fR: [90, -60, -.2], fd: 1, kL: 1, kR: -1, aL: [-190, 60], aR: [40, -210], eL: -1, eR: -1, face: { lid: 0, mouth: 'o', brow: 1.4, pupil: 9 } }, SILJ); c.strokeStyle = 'rgba(228,255,250,.8)'; c.lineWidth = 6; const R = RNG(Math.floor(T * 12)); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x - 60 - R() * 260, 1590 - R() * 110, 5 + R() * 12, 0, 7); c.stroke(); }
  }],
  ['leap', 2.2, (c, t, T, d) => {
    const hs = [.62, 1.3], age = Math.min(...hs.map(a => t >= a ? t - a : 99)); cam(0, 0, lerp(1.25, 1.1, t / d), lerp(-.05, .06, t / d)); if (age < .3) shake(t, 22 * Math.exp(-age * 9)); back0(c, 'rose', 1);
    const x = key(T, [[0, 130], [.62, 420, eo], [.9, 390], [1.3, 520, ei], [1.9, 300]]), y = key(T, [[0, 1700], [.62, 1210, eo], [.9, 1170], [1.3, 1230, ei], [1.9, 1390]]), sp = key(T, [[0, .3], [.62, -.15], [.9, -.4], [1.3, .3, ei], [1.9, -.9]]), ma = key(T, [[0, -2.7], [.45, -2.9], [.62, -1.4, ei], [.95, -3.2], [1.3, -1.2, ei], [1.9, .4]]);
    sta(c, 'queen', { x: key(T, [[0, 860], [.62, 800], [1.3, 760], [1.9, 800]]), y: 1560, s: 1.02, yaw: -.8, eyes: 1, rot: key(T, [[0, .1], [.62, -.1], [.9, .06], [1.3, -.12], [1.9, 0]]), aR: key(T, [[0, [60, -220]], [.62, [-210, -90], ei], [.95, [60, -240]], [1.3, [-230, -60], ei], [1.9, [40, 160]]]), eR: 1 }, SIL);
    layer(c, 1, c => { for (const [a, a0, a1] of [[.62, 2.4, 3.6], [1.3, 2.3, 3.7]]) { const q = T - a + .16; if (q > 0 && q < .34) { c.save(); c.translate(x, y - 380); c.strokeStyle = `rgba(255,214,90,${.9 - q * 2.2})`; c.lineWidth = 60 * (1 - q * 2); c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 360, -1.9, -.2); c.stroke(); c.strokeStyle = `rgba(255,255,255,${.9 - q * 2.2})`; c.lineWidth = 16; c.stroke(); c.restore(); } } });
    jan(c, { x, y, s: .74, yaw: .8, rot: sp, fL: [-90, -70, .5], fR: [90, -120, -.3], fd: 1, kL: 1, kR: -1, mop: { x: 130, y: -470, a: ma, g1: -90, g2: 50, dn: 300, up: 122, sw: .8 }, eL: -1, eR: -1, face: { lid: .15, bt: 1, mouth: 'grit' } }, SILJ); hs.forEach((a, i) => impact(c, 640, i ? 830 : 760, Math.floor((t - a) * 24), 330, i + 7, 10));
  }],
  ['top', 1.6, (c, t, T, d) => {
    cam(0, 0, lerp(.98, 1.2, t / d), t * .5); layer(c, 1, c => { c.save(); c.translate(540, 960); c.scale(1.25, 1.25); c.translate(-540, -960); c.drawImage(bg('floor'), -PAD, -PAD); c.restore(); }); const ta = st12(t), a = ta * 7.5 + ei(ta) * 2; c.fillStyle = 'rgba(3,12,18,.45)'; c.fillRect(0, 0, W, H); layer(c, 1, c => beam(c, 540 + Math.cos(a) * 170, 960 + Math.sin(a) * 170, a, 900, 300, .75)); const r = lerp(620, 250, io(T / d));
    actor(c, c => { ST = 1; for (let i = 0; i < 6; i++) { const q = i * 1.047 + .3 + T * .25, x = 540 + Math.cos(q) * r, y = 960 + Math.sin(q) * r * 1.15; c.save(); c.translate(x, y); c.rotate(q + Math.PI); limb(c, [0, -60], [70, -84], [130, -30], 44, S0, S1, 5); limb(c, [0, 60], [70, 84], [130, 30], 44, S0, S1, 5); shp(c, ell(0, 0, 58, 104), S0, 6, [-10, -20, S1]); shp(c, ell(12, 0, 46, 44), S2, 6, [-10, -10, S1]); if (i % 3 === 0) shp(c, P('M-40,-10H64V10H-40Z'), S1, 5); if (i % 3 === 1) for (let j = 0; j < 7; j++) shp(c, ell(12 + Math.cos(j * .9) * 46, Math.sin(j * .9) * 46, 9, 9), S2, 4); c.restore(); } ST = 0; }, Object.assign({}, NS, { shadow: [960, -1.02, .06, .5] }));
    jan(c, { x: 0, y: 0, s: .001 }, {}); actor(c, c => { c.save(); c.translate(540, 960); c.rotate(a); for (const q of [-1, 1]) tube(c, [4, q * 74], [72, q * 74], [112, q * 26], [50, 44, 38], J.suit, J.suit2, 8, -q); shp(c, P('M-34,-96Q-52,0 -34,96Q0,118 30,92Q44,0 30,-92Q0,-118 -34,-96Z'), J.suit, 9, [-8, -12, J.suit2]); torch(c, 150, 0, 0, 7); for (const q of [-1, 1]) shp(c, ell(122, q * 15, 22, 17), J.glove, 7, [-5, -4, J.glove2]);
      shp(c, P('M40,-15Q70,0 40,15Z'), J.skin, 7); shp(c, ell(0, 0, 50, 50), J.skin, 9, [-8, -8, J.skin2]); blobs(c, [[4, -46, 19], [-22, -42, 21], [-42, -22, 21], [-50, 0, 21], [-42, 22, 21], [-22, 42, 21], [4, 46, 19]], J.hair, J.hair2, 7); blobs(c, [[12, -8, 13], [8, 9, 12]], J.hair, J.hair2, 6); line(c, 'M45,-30Q56,-16 48,-4M45,30Q56,16 48,4', 8); c.restore(); }, NJ);
  }],
  ['snap', 1.2, (c, t, T, d) => {
    const a = .5; cam(0, 0, lerp(1.0, 1.12, t / d)); if (t > a && t < a + .4) shake(t, 26 * Math.exp(-(t - a) * 9)); else shake(t, t < a ? 3 : 0); back0(c, 'dark'); lines(c, t, 'rgba(216,251,241,.18)', .5); const br = t > a, q = Math.max(0, T - a);
    actor(c, c => { ST = 1; const y = lerp(250, 640, ei(clamp(T / .25))); limb(c, [960, y - 700], [880, y - 380], [640, y], 250, S0, S1, 8); shp(c, P(`M380,${y - 40}Q560,${y - 160} 760,${y - 60}Q830,${y + 100} 720,${y + 210}H440Q330,${y + 90} 380,${y - 40}Z`), S0, 8, [-40, -20, S1]); line(c, `M460,${y + 200}V${y + 90}M550,${y + 204}V${y + 80}M640,${y + 200}V${y + 90}`, 8, '#7F939B'); ST = 0; }, NS);
    actor(c, c => { if (!br) mop(c, 540, 880, Math.PI / 2 - .06, 11, { up: 900, dn: 900, stick: 1, sw: 0 }); else for (const s of [-1, 1]) { c.save(); c.translate(540 + s * (60 + q * 260), 880 + q * q * 900 - q * 200); c.rotate(s * q * 1.8); limb(c, [0, 0], [s * 350, 0], [s * 760, 0], 30, '#C98F5A', '#9A6238', 11); shp(c, P(`M0,-18L${-s * 40},-6L${-s * 10},2L${-s * 52},14L0,18Z`), '#F0D2A0', 8); c.restore(); } }, NJ);
    actor(c, c => { for (const s of [-1, 1]) { c.save(); c.translate(540 + s * 330, 890 + q * 260); c.scale(3.2, 3.2); limb(c, [s * 60, 420], [s * 44, 200], [0, 40], 70, J.suit, J.suit2, 4); glove(c, 0, 0, Math.PI, 4, 1); c.restore(); } }, NJ); impact(c, 540, 880, Math.floor((t - a) * 24), 470, 9, 14);
  }],
  ['grab', 1.0, (c, t, T, d) => {
    cam(0, 0, 1); shake(t, 4); back0(c, 'rose', 1, 6); const k = ei(seg(t, .1, .85)), s = lerp(1.1, 5.6, k); actor(c, c => { ST = 1; c.save(); c.translate(540, 1000); c.scale(s, s); tube(c, [190, 1300], [90, 760], [0, 200], [250, 220, 178], S0, S1, 9, 1, { nocap: 1, inner: 0 }); c.scale(1, lerp(1, .93, k)); openHand(c); line(c, 'M-60,40l34,-22l-8,-34M70,110l-30,30l10,34', 5, '#7F939B'); c.restore(); ST = 0; }, Object.assign({}, NS, { mul: mixc('#8DBCC4', '#1A3641', k) })); c.fillStyle = `rgba(2,8,13,${ei(seg(t, .45, .85))})`; c.fillRect(0, 0, W, H);
  }],
  ['black', .9, (c) => { c.fillStyle = '#02080D'; c.fillRect(0, 0, W, H); }],
  // ---- home ----
  ['carry', 3.1, (c, t, T, d) => {
    cam(lerp(-40, 40, t / d), 0, lerp(1.0, 1.05, t / d)); back0(c, 'rose', .9); const x = lerp(-60, 60, T / d), b = k => Math.abs(Math.sin(T * 3.4 + k)) * 12, w = walk(T, 60, 40, .54);
    actor(c, c => { statue(c, 'soldier', { x: 330 + x, y: 1530 - b(0), s: .84, eyes: 0, yaw: .7, fL: [w[0][0] - 60, w[0][1]], fR: [w[1][0] + 60, w[1][1]], aL: [40, -250], aR: [70, -250], eL: 1, eR: -1 }); statue(c, 'queen', { x: 780 + x, y: 1530 - b(1), s: .86, yaw: .5, aR: [-60, -250], eR: 1 }); }, SIL);
    actor(c, c => { c.save(); c.translate(870 + x, 720 - b(.5)); c.rotate(-Math.PI / 2 + .03); c.translate(0, -80); janitor(c, { x: 0, y: 0, s: .78, fL: [-40, 0], fR: [40, 6], tilt: .1, aL: [-150, 230], eL: -1, aR: [30, 250], keys: 1.4, face: { lid: 1, mouth: 'flat' } }); c.restore(); }, SILJ); actor(c, c => statue(c, 'girl', { x: 130 + x, y: 1610 - b(2), s: .8, yaw: .8, aR: [90, -120] }), SIL); dust(c, t, 46);
  }],
  ['putback', 3.4, (c, t, T, d) => {
    cam(0, lerp(-20, 0, t / d), lerp(1.12, 1.02, io(t / d))); back0(c, 'night'); shaft(c, 430, 150, 230, 620, -40, 1560, '#D8FBF1', .5); actor(c, c => plinth(c, 540, 1360, 400, 300, 1, 1), Object.assign({ shadow: [1660, .25, -.4, .4] }, NS)); const dn = key(T, [[0, -90], [.6, 0]]);
    jan(c, { x: 540, y: 1326 + dn, s: .92, face: { lid: key(T, [[1.0, .9], [1.3, .3]]), lx: key(T, [[1.4, 0], [1.6, 1], [2.3, 1], [2.6, 0]]), ly: .3, brow: key(T, [[1.0, 0], [1.3, .9]]), mouth: 'flat' }, mop: T > 2.5 ? { x: -120, y: -330, a: .04, g1: -30, dn: 200, up: 260 } : undefined }, NJ);
    sta(c, 'queen', { x: 930, y: 1660, s: .98, yaw: -.8, tilt: -.08, aR: key(T, [[.6, [-90, 40]], [1.5, [-300, -30]], [1.8, [-290, -10]], [2.0, [-300, -36]], [2.6, [-60, 200]]]), eR: 1 }); sta(c, 'soldier', { x: 120, y: 1720, s: .95, yaw: .8, tilt: .06, aR: key(T, [[1.6, [120, 60]], [2.4, [190, -40]], [2.8, [40, 280]]]), eR: 1 }); dust(c, t, 46);
  }],
  ['stone', 3.0, (c, t, T, d) => {
    const day = io(seg(t, .7, 2.7)); cam(0, 0, lerp(1, 1.06, t / d)); back0(c, 'night', .7, 9); c.save(); c.globalAlpha = day; back0(c, 'dawn', .7, 9); c.restore(); const y = lerp(1950, 160, io(seg(t, .5, 2.5))), mul = mixc('#D4E7E3', '#FFF6E6', day);
    const p = { x: 540, y: 2880, s: 2.55, face: { lid: T > 2.0 ? .5 : blink(T, [.9], .42), lx: 0, ly: key(T, [[.3, .8], [1.0, 0]]), brow: .3, mouth: T > 1.0 ? 'smile' : 'flat' } }, wav = (c, below) => { c.beginPath(); c.moveTo(-50, y); for (let x = -50; x <= 1130; x += 40) c.lineTo(x, y + Math.sin(x * .02 + 1) * 26 + Math.sin(x * .061) * 14); c.lineTo(1130, below ? 2000 : -50); c.lineTo(-50, below ? 2000 : -50); c.closePath(); c.clip(); };
    c.save(); wav(c, 0); jan(c, p, { mul, rim: [6, 3, '#FFF9E8', .85] }); c.restore(); c.save(); wav(c, 1); actor(c, c => { ST = 1; janitor(c, p); ST = 0; }, { mul, tex: .5, vol: .8, rim: [6, 3, '#FFFFFF', .7] }); c.restore(); if (y > 170 && y < 1900) { c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(12px)'; c.fillStyle = 'rgba(255,240,200,.35)'; c.fillRect(150, y - 16, 780, 36); c.restore(); crumbs(c, 540, y, (t * 1.6) % .9, 18, 31, '#FFFFFF'); } dust(c, t, 36, '#FFF6DC', .5);
  }],
  ['morning', 2.8, (c, t, T, d) => {
    cam(0, 0, lerp(1.1, 1.0, io(t / d))); back0(c, 'dawn'); const o = Object.assign({}, DS); sta(c, 'scholar', { x: 190, y: 1420, s: .56 }, o); sta(c, 'soldier', { x: 900, y: 1420, s: .56 }, o);
    actor(c, c => { plinth(c, 540, 1290, 330, 260, 1, 2); ST = 1; janitor(c, { x: 540, y: 1258, s: .72, mop: { x: -120, y: -330, a: .04, g1: -30, dn: 200, up: 260 }, face: { lid: .5, mouth: 'smile', brow: .3 } }); ST = 0; }, Object.assign({ shadow: [1550, .22, -.5, .25] }, DS));
    const V = [[-60, 1720, .9, '#5D7480', 1], [1190, 1760, 1, '#7A6A62', -1], [1300, 1650, .7, '#6B7F72', -1]]; for (const [x0, y, s, col, k] of V) { const x = x0 + k * lerp(0, 270, T / d), bb = Math.abs(Math.sin(T * 5 + x0)) * 10; c.save(); c.filter = 'blur(4px)'; c.translate(x, y - bb); c.scale(s, s); c.fillStyle = col; c.fill(P('M-92,320Q-110,-90 -60,-150Q0,-180 60,-150Q110,-90 92,320Z')); c.beginPath(); c.arc(0, -232, 74, 0, 7); c.fill(); c.fillStyle = mixc(col, '#2A2A30', .45); c.beginPath(); c.arc(-k * 8, -248, 78, 2.7, 6.7); c.fill(); c.restore(); } dust(c, t, 40, '#FFFFFF', .6);
  }],
  ['plaque2', 2.0, (c, t, T, d) => { cam(0, 0, lerp(1.0, 1.1, eo(t / d))); back0(c, 'slabday'); layer(c, 1, c => { plaque(c); c.save(); c.beginPath(); c.rect(202, 702, 676, 396); c.clip(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(10px)'; const x = lerp(0, 1200, seg(t, .3, 1.1)); poly(c, [[x, 680], [x + 90, 680], [x - 60, 1120], [x - 150, 1120]], 'rgba(255,255,240,.65)'); c.restore(); }); dust(c, t, 24, '#FFFFFF', .6); }],
  ['kids2', 1.9, (c, t, T, d) => {
    cam(0, 0, lerp(1.02, 1.08, t / d)); back0(c, 'dawn', .5, 9); actor(c, c => { kid(c, { x: 830, y: 1090, s: 1.35, kind: 0, tilt: key(T, [[.3, 0], [.7, .13]]), ly: -.4 }); kid(c, { x: 400, y: 960, s: 1.7, kind: 1, tilt: -.04, ly: -.2, phone: [60, key(T, [[0, 420], [.4, 150]])] }); }, { rim: [-7, 3, '#FFFFFF', .8] }); const f = t - 1.25; if (f > 0) flash(c, f < .1 ? 1 : 1 - (f - .1) * 2);
  }],
  ['end', 3.6, (c, t, T, d) => {
    cam(0, 0, lerp(1, 1.13, io(t / d))); back0(c, 'dawn', .7, 9); const mv = T > 1.75;  actor(c, c => { ST = 1; janitor(c, { x: 540, y: 2870, s: 2.6, face: { lid: mv ? key(T, [[1.75, .5], [1.92, .22]]) : .5, lx: mv ? 0 : -.75, ly: mv ? .1 : .1, brow: mv ? .9 : .3, mouth: 'smile', live: mv, pupil: 13 } }); ST = 0; }, Object.assign({}, DS, { rim: [6, 3, '#FFFFFF', .7] })); if (t > 1.75) crumbs(c, 540, 700, t - 1.78, 30, 14, '#8FA0A3'); flash(c, .7 - t * 2.6); dust(c, t, 36, '#FFFFFF', .6); if (t > 2.75) { c.fillStyle = '#02080D'; c.fillRect(0, 0, W, H); }
  }],
];
let PLQ, WORDS = []; const START = []; { let a = 0; for (const s of SHOTS) { START.push(a); a += s[1]; } window.TOTAL = a; }
window.setWords = w => { WORDS = w; };
window.renderFrame = t => {
  const c = document.getElementById('c').getContext('2d'); let i = START.length - 1; while (i > 0 && t < START[i] - 1e-6) i--; const l = t - START[i], [n, d, fn] = SHOTS[i];
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; ST = 0; (S3[n] || fn)(c, l, st12(l), d); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const dawn = ['morning', 'plaque2', 'kids2', 'end'].includes(n); finish(c, t, { vig: dawn ? .3 : .55 }); caption(c, WORDS.find(w => t >= w.a && t < w.b));
};
