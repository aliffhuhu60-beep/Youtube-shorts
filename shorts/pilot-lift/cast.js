// The Lift That Judges You — toy cast (original rig for this pilot only). One source for every character.
// Chunky block toys: big soft-cube head, white eyes with real lids and brows (side-eye comedy), bendy elbows, hip pop.
(function () {
  const T = THREE;
  if (T.ColorManagement) { T.ColorManagement.legacyMode = false; T.ColorManagement.enabled = true; }
  const mc = {}, gc = {};
  const mat = (color, o = {}) => { const k = color + JSON.stringify(o); return mc[k] || (mc[k] = new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0 }, o))); };
  function sbox(w, h, d, r = 0.08, seg = 5, taper = 1) { // soft box; taper < 1 narrows the top
    const k = [w, h, d, r, seg, taper].join(); if (gc[k]) return gc[k];
    r = Math.min(r, w / 2, h / 2, d / 2); const g = new T.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, v = new T.Vector3(), q = new T.Vector3();
    const c = (x, m) => Math.max(-m, Math.min(m, x));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); q.set(c(v.x, w / 2 - r), c(v.y, h / 2 - r), c(v.z, d / 2 - r)); const n = v.clone().sub(q);
      if (n.lengthSq() > 0) v.copy(q).add(n.normalize().multiplyScalar(r)); const s = 1 + (taper - 1) * (v.y / h + 0.5); p.setXYZ(i, v.x * s, v.y, v.z * s);
    }
    g.computeVertexNormals(); return (gc[k] = g);
  }
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const cbox = (w, h, d, col, x, y, z, r, o) => mesh(sbox(w, h, d, r === undefined ? 0.06 : r), typeof col === 'string' ? mat(col, o) : col, x, y, z);

  // ---------- faces: lx,ly look; lid 0..1 upper lid; bl,br brow raise; ba brow angle (+ = worried); m mouth; mo openness ----------
  const EX = {
    calm: { m: 'smile', mo: .3 }, happy: { m: 'grin', mo: .8, bl: .3, br: .3 }, joy: { m: 'grin', mo: 1, shut: 1, bl: .4, br: .4 },
    guilty: { m: 'teeth', bl: .5, br: .5, ba: .55 }, smug: { m: 'smirk', lid: .38, bl: .15, br: .15 }, judge: { m: 'side', lid: .46, bl: -.25, br: .1 },
    judgeUp: { m: 'side', lid: .4, bl: -.35, br: 1.1 }, shock: { m: 'o', bl: 1, br: 1, wide: 1 }, sad: { m: 'sad', lid: .22, ba: .8, bl: .1, br: .1 },
    flat: { m: 'flat', lid: .3 }, sorry: { m: 'wob', lid: .15, ba: .9, bl: .4, br: .4 }, talk: { m: 'open', mo: .6, bl: .2, br: .2 }, warm: { m: 'smile', mo: .5, lid: .12, ba: .25, bl: .25, br: .25 },
    cry: { m: 'grin', mo: .9, shut: 1, ba: .8, bl: .5, br: .5, tear: 1 }, sigh: { m: 'o', mo: .5, shut: 1, ba: .4 }, proud: { m: 'smirk', shut: 1, bl: .6, br: .6 },
  };
  function paint(cv, c, f) {
    const g = cv.getContext('2d'), S = cv.width / 512; g.save(); g.scale(S, S); g.clearRect(0, 0, 512, 512); g.fillStyle = c.skin; g.fillRect(0, 0, 512, 512);
    const ink = '#2b1a16', brow = c.brow || c.hair || ink; g.lineCap = g.lineJoin = 'round';
    g.fillStyle = 'rgba(240,96,88,.26)'; [88, 424].forEach(x => { g.beginPath(); g.ellipse(x, 322, 40, 24, 0, 0, 7); g.fill(); });
    const ey = 236, W = f.wide ? 1.16 : 1;
    [168, 344].forEach((x, i) => {
      const s = i ? 1 : -1, up = i ? f.br : f.bl, rx = 47 * W, ry = 60 * W;
      if (f.shut) { g.strokeStyle = ink; g.lineWidth = 15; g.beginPath(); g.arc(x, ey + 22, 38, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
      else {
        g.save(); g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fillStyle = '#fffdf7'; g.fill(); g.clip();
        const px = x + f.lx * 22, py = ey + 4 + f.ly * 24, pr = f.wide ? 20 : 29; g.fillStyle = ink; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px - 10, py - 11, 8, 0, 7); g.fill();
        const L = Math.max(f.lid || 0, f.blink || 0) * ry * 2.05; if (L > 2) { g.fillStyle = c.lid || shade(c.skin, .86); g.fillRect(x - 70, ey - ry - 4, 140, L + 4); g.fillStyle = ink; g.fillRect(x - 70, ey - ry + L - 5, 140, 10); }
        g.restore(); g.strokeStyle = 'rgba(43,26,22,.85)'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.stroke();
        if (c.lashes) { g.lineWidth = 8; g.strokeStyle = ink; [0, 1].forEach(k => { g.beginPath(); g.moveTo(x + s * (rx - 6 - k * 9), ey - 26 - k * 16); g.lineTo(x + s * (rx + 16 - k * 6), ey - 40 - k * 20); g.stroke(); }); }
      }
      const by = ey - 88 * W - (up || 0) * 34, a = (f.ba || 0) * 24; g.strokeStyle = brow; g.lineWidth = c.browW || 18;
      g.beginPath(); g.moveTo(x - 36, by + (i ? -a : a)); g.quadraticCurveTo(x, by - 14 - (up > .8 ? 14 : 0), x + 36, by + (i ? a : -a)); g.stroke();
      if (f.tear) { g.fillStyle = '#8fd3f0'; g.beginPath(); g.ellipse(x + s * 8, ey + 60 + ((f.tt || 0) * 90 + i * 40) % 100, 13, 20, 0, 0, 7); g.fill(); }
    });
    g.strokeStyle = ink; g.lineWidth = 14; const mx = 256, my = 372, o = f.mo === undefined ? .7 : f.mo; g.beginPath();
    if (f.m === 'smile') { g.moveTo(mx - 48, my - 8); g.quadraticCurveTo(mx, my + 22 + o * 30, mx + 48, my - 8); g.stroke(); }
    else if (f.m === 'grin') { const p = new Path2D(); p.moveTo(mx - 72, my - 20); p.quadraticCurveTo(mx, my + 30 + o * 90, mx + 72, my - 20); p.closePath(); g.fillStyle = '#7c2430'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#fff'; g.fillRect(mx - 80, my - 26, 160, 24); g.fillStyle = '#f0776f'; g.beginPath(); g.ellipse(mx, my + 34 + o * 30, 36, 22, 0, 0, 7); g.fill(); g.restore(); g.stroke(p); }
    else if (f.m === 'teeth') { const r = 20; g.roundRect(mx - 70, my - 24, 140, 46, r); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.lineWidth = 5; [-35, 0, 35].forEach(x => { g.beginPath(); g.moveTo(mx + x, my - 22); g.lineTo(mx + x, my + 20); g.stroke(); }); g.beginPath(); g.moveTo(mx - 66, my); g.lineTo(mx + 66, my); g.stroke(); }
    else if (f.m === 'o') { g.ellipse(mx, my + 6, 24 + o * 8, 28 + o * 16, 0, 0, 7); g.fillStyle = '#7c2430'; g.fill(); g.stroke(); }
    else if (f.m === 'open') { g.ellipse(mx, my, 42, 8 + o * 34, 0, 0, 7); g.fillStyle = '#7c2430'; g.fill(); g.stroke(); }
    else if (f.m === 'sad') { g.moveTo(mx - 42, my + 18); g.quadraticCurveTo(mx, my - 26, mx + 42, my + 18); g.stroke(); }
    else if (f.m === 'wob') { g.moveTo(mx - 50, my + 6); g.bezierCurveTo(mx - 20, my - 26, mx + 14, my + 30, mx + 50, my - 2); g.stroke(); }
    else if (f.m === 'smirk') { g.moveTo(mx - 40, my + 4); g.quadraticCurveTo(mx + 14, my + 24, mx + 56, my - 22); g.stroke(); }
    else if (f.m === 'side') { g.moveTo(mx - 14, my + 2); g.quadraticCurveTo(mx + 26, my - 10, mx + 60, my - 2); g.stroke(); }
    else { g.moveTo(mx - 38, my); g.lineTo(mx + 38, my); g.stroke(); }
    if (f.cream) { g.fillStyle = '#fff6ec'; [[392, 330, 30], [420, 350, 22], [368, 352, 20]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.fillStyle = '#e8506a'; g.beginPath(); g.arc(398, 324, 9, 0, 7); g.fill(); }
    g.restore();
  }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join(''); }

  // ---------- characters ----------
  const CAST = {
    pip: { h: .8, skin: '#c98a5e', hair: '#6b3a22', brow: '#4a2718', style: 'buns', top: '#fff4e2', dungaree: '#f2701d', bottom: '#f2701d', shoe: '#2f8f4e', boot: 1, lashes: 1, res: 512 },
    plum: { h: .98, skin: '#f0c4a4', hair: '#d9dbe2', brow: '#a9acb8', style: 'bob', top: '#7b3f8f', vest: '#f3e4f5', bottom: '#4c2f5e', skirt: 1, shoe: '#3b2348', glasses: '#e8506a', lashes: 1, res: 512 },
    dad: { h: 1.08, skin: '#bd7f55', hair: '#3a211a', style: 'short', band: '#ffffff', top: '#1f8a8c', stripe: '#ffffff', bottom: '#176a6c', shoe: '#f7f7f7', res: 512 },
    finch: { h: 1.04, skin: '#e9b594', hair: '#8b8b90', style: 'cap', cap: '#5b6b4a', top: '#b79a63', coat: '#a98b54', bottom: '#4d4a45', shoe: '#33261d', mus: '#8b8b90', belt: '#6b3f22', browW: 26, res: 512 },
    post: { h: 1, skin: '#8a5a3c', hair: '#1f1512', style: 'postcap', cap: '#27437e', top: '#3c62b0', bottom: '#27437e', shoe: '#1c1c22', bag: '#8a5a30', res: 512 },
    plumber: { h: 1, skin: '#f1c8a8', hair: '#c4562c', style: 'short', top: '#f0c33c', dungaree: '#4f6f93', bottom: '#4f6f93', shoe: '#5a3c26', beard: '#c4562c', res: 512 },
    gus: { h: .5, skin: '#f3cfb2', hair: '#d9a55a', style: 'beanie', cap: '#d8343f', top: '#fff4e2', bottom: '#fff4e2', shoe: '#fff', baby: 1, res: 512 },
  };
  const TOPS = ['#2e7f86', '#d8567a', '#e0b13a', '#6b9e5c', '#3f5fa8', '#c8574a', '#8a62ad', '#4d9fc4', '#a2653c', '#e58aa5'], SK = ['#f1c8a8', '#c98a5e', '#8a5a3c', '#f5d8bf', '#a8714a'], HR = ['#2b1a16', '#7a4524', '#d9a55a', '#1c1c24', '#a63d2a', '#cfd1d8'];
  const ST = ['short', 'bob', 'curl', 'top', 'long', 'bald'];
  const folk = i => ({ h: .94 + ((i * 7) % 5) * .035, skin: SK[(i * 3 + 1) % 5], hair: HR[(i * 5 + 2) % 6], style: ST[(i * 7 + 3) % 6], top: TOPS[(i * 3) % 10], vest: i % 4 === 1 ? '#fff4e2' : null, bottom: ['#3b4663', '#54433a', '#2f5a52', '#5a4a6e'][i % 4], shoe: '#2c2522', glasses: i % 5 === 2 ? '#2b2b33' : null, lashes: i % 2, mus: i % 6 === 4 ? HR[(i * 5 + 2) % 6] : null });

  function toy(c) {
    const root = new T.Group(), L = c.baby ? .3 : .78, body = new T.Group(); root.add(body);
    const hips = new T.Group(); hips.position.y = L; body.add(hips); const top = mat(c.top), bot = mat(c.bottom), skin = mat(c.skin);
    const legs = [-1, 1].map(s => {
      const p = new T.Group(); p.position.set(s * .24, 0, 0); hips.add(p); p.add(cbox(.42, L - .08, .44, bot, 0, -L / 2 + .06, 0, .1));
      p.add(cbox(.47, c.boot ? .42 : .2, c.boot ? .54 : .62, c.shoe, 0, -L + (c.boot ? .21 : .1), c.boot ? .03 : .07, .09)); return p;
    });
    const tor = new T.Group(); hips.add(tor); tor.add(mesh(sbox(1.02, 1.0, .62, .16, 6, .88), top, 0, .48, 0));
    if (c.skirt) hips.add(mesh(sbox(1.16, .66, .8, .16, 6, .8), bot, 0, -.16, 0));
    if (c.vest) tor.add(cbox(.34, .86, .06, c.vest, 0, .5, .29, .03));
    if (c.dungaree) { tor.add(mesh(sbox(1.06, .5, .67, .14, 6, .97), mat(c.dungaree), 0, .2, 0)); tor.add(cbox(.62, .46, .08, c.dungaree, 0, .6, .3, .04)); [-1, 1].forEach(s => { tor.add(cbox(.13, .5, .62, c.dungaree, s * .3, .78, 0, .04)); tor.add(cbox(.1, .1, .04, '#ffd65a', s * .24, .76, .35, .03)); }); tor.add(cbox(.3, .2, .04, shade(c.dungaree, .85), 0, .56, .35, .03)); }
    if (c.stripe) [-1, 1].forEach(s => tor.add(cbox(.07, .92, .5, c.stripe, s * .5, .48, 0, .02)));
    if (c.coat) { [-1, 1].forEach(s => tor.add(cbox(.44, 1.3, .7, c.coat, s * .33, .32, 0, .1))); }
    if (c.belt) { tor.add(cbox(1.12, .15, .78, c.belt, 0, .06, 0, .04)); [-.42, .42].forEach(x => tor.add(cbox(.22, .28, .16, shade(c.belt, .8), x, -.06, .4, .04))); }
    if (c.bag) { const st = cbox(.12, 1.3, .72, c.bag, 0, .5, 0, .03); st.rotation.z = .65; tor.add(st); tor.add(cbox(.3, .55, .62, c.bag, .62, -.05, 0, .08)); }
    const arms = [-1, 1].map(s => {
      const p = new T.Group(); p.position.set(s * .6, .84, 0); tor.add(p); p.add(cbox(.33, .5, .36, top, 0, -.18, 0, .12));
      const el = new T.Group(); el.position.y = -.4; p.add(el); el.add(cbox(.3, .42, .33, c.coat || c.stripe || c.long ? top : skin, 0, -.16, 0, .11)); const hd = cbox(.31, .27, .33, skin, 0, -.42, 0, .12); el.add(hd); p.userData = { el, hd }; return p;
    });
    const neck = new T.Group(); neck.position.y = .98; tor.add(neck); const head = new T.Group(); head.position.y = .52; neck.add(head); if (c.baby) head.scale.setScalar(1.55), head.position.y = .72;
    const cv = document.createElement('canvas'); cv.width = cv.height = c.res || 256; const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4;
    const hm = new T.Mesh(sbox(1.16, 1.06, 1.06, .24, 10), [skin, skin, skin, skin, new T.MeshStandardMaterial({ map: tx, roughness: .5 }), skin]); hm.castShadow = true; head.add(hm);
    [-1, 1].forEach(s => head.add(cbox(.12, .26, .24, skin, s * .6, -.04, 0, .06)));
    if (!c.baby) head.add(cbox(.17, .15, .16, shade(c.skin, .93), 0, -.1, .55, .07)); else head.add(cbox(.12, .1, .12, shade(c.skin, .93), 0, -.1, .55, .05));
    const H = mat(c.hair || '#222222', { roughness: .8 }), hb = (w, h, d, x, y, z, r) => { const m = cbox(w, h, d, H, x, y, z, r || .12); head.add(m); return m; };
    const st = c.style;
    if (st !== 'bald' && st !== 'beanie') { hb(1.24, .3, 1.14, 0, .46, -.02, .14); hb(1.24, .8, .3, 0, .16, -.46, .12); }
    if (st === 'buns') { hb(.6, .2, .22, -.24, .42, .5).rotation.z = .18; hb(.5, .18, .22, .3, .43, .5).rotation.z = -.2; [-1, 1].forEach(s => { const b = mesh(sbox(.36, .42, .4, .11, 5), H, s * .66, .56, -.12); b.rotation.z = -s * .5; head.add(b); const r = mesh(sbox(.16, .3, .3, .05), mat('#ffd65a'), s * .54, .47, -.12); r.rotation.z = -s * .5; head.add(r); }); }
    if (st === 'bob') { hb(1.2, .26, .22, 0, .44, .5); [-1, 1].forEach(s => hb(.24, .86, 1.0, s * .6, .06, -.08)); }
    if (st === 'long') { hb(1.16, .22, .2, .1, .46, .5); [-1, 1].forEach(s => hb(.2, 1.25, .5, s * .6, -.16, -.26)); hb(1.2, 1.3, .24, 0, -.18, -.5); }
    if (st === 'short') { hb(1.1, .24, .22, .06, .5, .48).rotation.z = -.06; [-1, 1].forEach(s => hb(.12, .4, .66, s * .59, .26, -.16, .05)); }
    if (st === 'top') { hb(.5, .5, .5, 0, .84, -.1, .2); hb(1.1, .16, .2, 0, .5, .5); }
    if (st === 'curl') for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .18 + (i % 4) * .12; const b = hb(.38, .38, .38, Math.cos(a) * r * 1.1, .62 - r * .2, Math.sin(a) * r, .17); b.rotation.set(i, i * 2, 0); }
    if (st === 'bald') [-1, 1].forEach(s => hb(.12, .34, .6, s * .59, .1, -.16, .05));
    if (st === 'cap') { head.add(cbox(1.3, .3, 1.24, c.cap, 0, .54, .02, .14)); const b = cbox(1.02, .09, .46, shade(c.cap, .85), 0, .45, .72, .04); b.rotation.x = .16; head.add(b); [-1, 1].forEach(s => hb(.12, .3, .5, s * .6, .2, -.2, .05)); }
    if (st === 'postcap') { head.add(cbox(1.26, .34, 1.2, c.cap, 0, .6, 0, .1)); const b = cbox(1.0, .07, .4, '#15233f', 0, .46, .68, .03); b.rotation.x = .22; head.add(b); head.add(cbox(.24, .18, .05, '#ffd65a', 0, .62, .61, .03)); }
    if (st === 'beanie') { head.add(cbox(1.26, .5, 1.16, c.cap, 0, .48, -.02, .24)); head.add(cbox(1.3, .2, 1.2, shade(c.cap, .84), 0, .32, 0, .08)); head.add(mesh(sbox(.34, .34, .34, .16), mat('#fff4e2'), 0, .86, 0)); }
    if (c.band) head.add(cbox(1.27, .17, 1.18, c.band, 0, .3, 0, .06)), head.add(cbox(.3, .05, .02, '#e8506a', 0, .3, .6, .01));
    if (c.mus) { [-1, 1].forEach(s => { const m = cbox(.44, .2, .16, c.mus, s * .19, -.21, .58, .08); m.rotation.z = -s * .28; head.add(m); }); }
    if (c.beard) { head.add(cbox(1.2, .36, .34, c.beard, 0, -.42, .42, .14)); }
    if (c.glasses) { [-1, 1].forEach(s => { const r = new T.Mesh(new T.TorusGeometry(.17, .03, 8, 28), mat(c.glasses)); r.position.set(s * .2, .04, .57); head.add(r); }); head.add(cbox(.1, .04, .04, c.glasses, 0, .06, .58, .015)); }
    root.scale.setScalar(c.h || 1); const u = root.userData; Object.assign(u, { c, body, hips, L, legs, tor, arms, neck, head, cv, tx, key: '', seed: (c.seed || 0) });
    face(root, 'calm', {}); return root;
  }
  function face(av, ex, o) {
    const f = Object.assign({ lx: 0, ly: 0, lid: 0, bl: 0, br: 0, ba: 0, blink: 0 }, typeof ex === 'string' ? EX[ex] : ex, o), u = av.userData;
    const k = Object.keys(f).map(a => a + (typeof f[a] === 'number' ? Math.round(f[a] * 12) : f[a])).join(); if (k === u.key) return; u.key = k; paint(u.cv, u.c, f); u.tx.needsUpdate = true;
  }
  // pose: hip [x, rotZ], tor [x,y,z], head [x,y,z], aL/aR [shoulderX, shoulderY, shoulderZ(out), elbowX, elbowZ(in)], walk (phase speed), y, sq (squash), ex, look [x,y], f (face extras)
  function pose(av, t, o = {}) {
    const u = av.userData, s = o.seed === undefined ? u.seed : o.seed, b = Math.sin(t * 2.6 + s * 1.7), q = o.sq || 0;
    u.body.scale.set(1 + q * .5, 1 - q, 1 + q * .5); u.body.position.y = o.y || 0;
    const h = o.hip || [0, 0], a = o.tor || [0, 0, 0], n = o.head || [0, 0, 0];
    u.hips.position.set(h[0], u.L + (o.walk ? Math.abs(Math.sin(o.walk)) * .07 : 0), 0); u.hips.rotation.z = h[1];
    u.tor.rotation.set(a[0], a[1], a[2]); u.tor.scale.y = 1 + b * .012;
    u.neck.rotation.set(n[0] + Math.sin(t * 1.3 + s) * .02, n[1] + Math.sin(t * .8 + s * 2) * .03, n[2] + Math.sin(t * 1.0 + s) * .025);
    [o.aL, o.aR].forEach((p, i) => { const g = i ? 1 : -1, ar = u.arms[i]; p = p || [0, 0, .1 + b * .02, -.18, 0]; let sx = p[0]; if (o.walk && !(i ? o.aR : o.aL)) sx = (i ? 1 : -1) * Math.sin(o.walk) * .6; ar.rotation.set(sx, g * (p[1] || 0), g * p[2]); ar.userData.el.rotation.set(p[3] || 0, 0, -g * (p[4] || 0)); });
    u.legs.forEach((l, i) => { const g = i ? 1 : -1; l.rotation.set(o.walk ? -g * Math.sin(o.walk) * .62 : (o.sit ? -1.5 : 0), 0, -h[1] + (o.wide || 0) * g); });
    const bl = (t + s * 1.37) % 3.6, blink = o.noBlink ? 0 : bl < .15 ? Math.sin(bl / .15 * Math.PI) : 0, k = o.look || [Math.sin(t * .7 + s) * .15, 0];
    face(av, o.ex || 'calm', Object.assign({ lx: k[0], ly: k[1], blink }, o.f || {}));
  }
  window.Cast = { CAST, folk, toy, pose, face, mat, sbox, mesh, cbox, shade, EX };
})();
