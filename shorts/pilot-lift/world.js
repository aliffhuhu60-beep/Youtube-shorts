// The Lift That Judges You — Marigold Court: every set and prop. Original, all geometry + canvas textures from code.
(function () {
  const T = THREE, { mat, sbox, mesh, cbox, shade, toy, folk } = Cast;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const box = (w, h, d, col, x, y, z, o) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), typeof col === 'string' ? mat(col, o) : col); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
  const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const tex = (c, rx, ry) => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  let seed = 5; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const glow = (col, k) => new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k) });
  const PAL = { wall: '#f3cf79', mint: '#62bd9a', mintD: '#2f7d66', cream: '#fff1d6', brass: '#e0a63c', brassD: '#a9701f', wood: '#8a4f2c' };
  let env = null; const brass = (col = PAL.brass, r = .32) => mat(col, { metalness: .55, roughness: r, envMap: env, envMapIntensity: 1.1 });
  function initEnv(renderer) {
    const s = new T.Scene(), g = new T.SphereGeometry(10, 24, 16);
    s.add(new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, map: tex(canvas(16, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fff6df'); q.addColorStop(.45, '#f7cf8a'); q.addColorStop(.55, '#a06a35'); q.addColorStop(1, '#3c2517'); c.fillStyle = q; c.fillRect(0, 0, w, h); })) })));
    [[-6, 4, 4], [6, 5, 2], [0, 7, 5]].forEach(p => { const m = new T.Mesh(new T.BoxGeometry(3, 3, .2), glow('#fff4dc', 5)); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); });
    const pm = new T.PMREMGenerator(renderer); env = pm.fromScene(s, .03).texture;
  }
  function label(text, w, h, o = {}) {
    const k = 256, c = canvas(Math.round(w * k), Math.round(h * k), (g, W, H) => {
      if (o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(0, 0, W, H, (o.r || .06) * k); g.fill(); } if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = .05 * k; g.beginPath(); g.roundRect(.03 * k, .03 * k, W - .06 * k, H - .06 * k, .05 * k); g.stroke(); }
      const L = text.split('\n'); let fs = H / L.length * .74; g.font = `700 ${fs}px Fredoka`; const mw = Math.max(...L.map(l => g.measureText(l).width)); fs *= Math.min(1, W * .86 / mw); g.font = `700 ${fs}px Fredoka`;
      g.fillStyle = o.fg || '#3a2418'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, W / 2, H * (i + .5) / L.length + fs * .04));
    });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), o.lit ? new T.MeshBasicMaterial({ map: tex(c), transparent: true }) : new T.MeshStandardMaterial({ map: tex(c), transparent: true, roughness: .7 })); m.receiveShadow = true; return m;
  }
  function lights(s, o = {}) {
    const hemi = new T.HemisphereLight(o.sky || '#fff3da', o.ground || '#b98a5c', o.hemi === undefined ? .75 : o.hemi); s.add(hemi);
    const key = new T.DirectionalLight(o.key || '#ffe2b0', o.keyI === undefined ? 1.9 : o.keyI); key.position.set(...(o.pos || [5, 9, 9])); key.target.position.set(...(o.at || [0, 1, 0])); s.add(key, key.target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const r = o.r || 8, c = key.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = .5; c.far = o.far || 40; key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 4;
    return { hemi, key, base: { hemi: hemi.intensity, key: key.intensity, hc: hemi.color.clone(), kc: key.color.clone() } };
  }
  const pt = (s, col, i, d, x, y, z) => { const l = new T.PointLight(col, i, d, 2); l.position.set(x, y, z); s.add(l); return l; };
  const terrazzo = (rx, ry, a = '#f1e3cc') => new T.MeshStandardMaterial({ roughness: .38, map: tex(canvas(512, 512, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); const C = ['#e58a5a', '#62bd9a', '#d9a441', '#c9b79a', '#8a5a48', '#ffffff']; for (let i = 0; i < 420; i++) { g.fillStyle = C[i % 6]; g.save(); g.translate(rnd() * w, rnd() * h); g.rotate(rnd() * 6); const r = 2 + rnd() * 7; g.fillRect(-r, -r * .6, r * 2, r * 1.2); g.restore(); } g.strokeStyle = 'rgba(150,110,70,.35)'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }), rx, ry) });
  const plant = (x, z, k = 1) => { const g = new T.Group(); g.add(mesh(sbox(.7, .7, .7, .14, 5, 1.2), mat('#d9683f'), 0, .35, 0)); for (let i = 0; i < 9; i++) { const l = cbox(.2, 1.2, .06, i % 2 ? '#3f9a5c' : '#58b46e', 0, 1.15, 0, .03), p = new T.Group(); p.add(l); p.rotation.set(.15 + (i % 3) * .22, i * .7, 0, 'YXZ'); l.position.y = .6; p.position.y = .7; g.add(p); } g.position.set(x, 0, z); g.scale.setScalar(k); return g; };
  const tree = (x, z, k = 1) => { const g = new T.Group(); g.add(cbox(.4, 2, .4, '#7a4a2a', 0, 1, 0, .08)); [[0, 2.7, 0, 1.9], [.5, 3.6, .1, 1.3], [-.55, 3.3, .2, 1.2]].forEach(([a, b, c, r], i) => g.add(mesh(sbox(r, r * .9, r, r * .3, 5), mat(['#4fa863', '#6cc07a', '#3f9458'][i]), a, b, c))); g.position.set(x, 0, z); g.scale.setScalar(k); return g; };

  // ---------- the lift: brass face (porthole eyes with lids), floor dial (needle = eyebrow), cabin ----------
  function eyeTex() {
    const c = canvas(256, 256, () => { }), t = tex(c); let key = '';
    t.draw = (o) => { // lid 0..1, lx, ly, p pupil alpha, on glow
      const k = [o.lid, o.lx, o.ly, o.p, o.on, o.sadness].map(v => Math.round((v || 0) * 24)).join(); if (k === key) return; key = k; const g = c.getContext('2d'); g.save(); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 126, 0, 7); g.clip();
      const q = g.createRadialGradient(128, 128, 10, 128, 128, 130), a = o.on; q.addColorStop(0, `rgb(${70 + 185 * a},${60 + 178 * a},${62 + 112 * a})`); q.addColorStop(1, `rgb(${46 + 200 * a},${40 + 130 * a},${46 + 20 * a})`); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
      if (o.p > .02) { g.globalAlpha = o.p; g.fillStyle = '#3a1f12'; g.beginPath(); g.arc(128 + o.lx * 58, 134 + o.ly * 54, 48, 0, 7); g.fill(); g.fillStyle = '#fff7df'; g.beginPath(); g.arc(112 + o.lx * 58, 114 + o.ly * 54, 14, 0, 7); g.fill(); g.globalAlpha = 1; }
      if (o.lid > .01) { const y = 256 * o.lid; g.fillStyle = '#b47a26'; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, y); g.quadraticCurveTo(128, y + 26, 0, y); g.fill(); g.strokeStyle = '#5e3510'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(128, y + 26, 256, y); g.stroke(); }
      g.restore(); t.needsUpdate = true;
    }; return t;
  }
  function dial() {
    const g = new T.Group(), c = canvas(1024, 560, () => { }), t = tex(c); let key = '';
    const face = new T.Mesh(new T.PlaneGeometry(2.3, 1.258), new T.MeshBasicMaterial({ map: t, transparent: true })); face.position.set(0, .54, .06); g.add(face);
    const back = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, .1, 48, 1, false, Math.PI / 2, Math.PI), brass()); back.rotation.x = Math.PI / 2; back.position.z = -.01; back.castShadow = true; g.add(back);
    const rim = new T.Mesh(new T.TorusGeometry(1.16, .065, 10, 48, Math.PI), brass('#f0bb52')); rim.position.z = .06; rim.castShadow = true; g.add(rim); const bar = mesh(sbox(2.46, .15, .2, .05), brass('#f0bb52'), 0, -.03, .05); g.add(bar);
    const nd = new T.Group(); nd.add(cbox(.075, .82, .05, '#d8343f', 0, .42, 0, .02)); nd.add(mesh(sbox(.24, .24, .1, .08), brass(PAL.brassD), 0, 0, .02)); nd.position.set(0, .06, .13); g.add(nd);
    g.userData = { set(o) { // n 0..6 floor number (needle), mm 0 none | 1 Mm | 2 Mm-HM, heart
      nd.rotation.z = Math.PI / 2 - .3 - (o.n || 0) / 6 * (Math.PI - .6) + (o.wob || 0); const k = [o.mm || 0, o.heart ? 1 : 0].join(); if (k === key) return; key = k; const x = c.getContext('2d'); x.clearRect(0, 0, 1024, 560); x.save(); x.beginPath(); x.arc(512, 520, 500, Math.PI, 0); x.closePath(); x.clip();
      const lit = o.mm || o.heart; x.fillStyle = lit ? '#3a1a10' : '#fff1d2'; x.fillRect(0, 0, 1024, 560); x.textAlign = 'center'; x.textBaseline = 'middle';
      if (o.heart) { x.fillStyle = '#ffb14a'; x.shadowColor = '#ff8a3a'; x.shadowBlur = 40; x.beginPath(); x.moveTo(512, 440); x.bezierCurveTo(300, 300, 380, 140, 512, 230); x.bezierCurveTo(644, 140, 724, 300, 512, 440); x.fill(); }
      else if (o.mm) { x.font = '700 236px Fredoka'; x.shadowColor = '#ff9a2e'; x.shadowBlur = 36; x.fillStyle = '#ffc25a'; x.fillText('MM', 318, 385); x.fillStyle = o.mm > 1 ? '#ffc25a' : '#6d3a1e'; x.shadowBlur = o.mm > 1 ? 36 : 0; x.fillText('-HM', 690, 385); }
      else { x.fillStyle = '#3a2418'; x.font = '700 84px Fredoka'; ['G', '1', '2', '3', '4', '5', '6'].forEach((s, i) => { const a = Math.PI - .3 - i / 6 * (Math.PI - .6); x.fillText(s, 512 + Math.cos(a) * 400, 520 - Math.sin(a) * 400); }); x.strokeStyle = '#d9a441'; x.lineWidth = 10; x.beginPath(); x.arc(512, 520, 310, Math.PI, 0); x.stroke(); }
      x.restore(); t.needsUpdate = true; } }; g.userData.set({ n: 0 }); return g;
  }
  function lift(s) {
    const L = { eyes: [], doors: [] }, W = 2.5, H = 3.6;
    [-1, 1].forEach(q => s.add(mesh(sbox(.24, H + .24, .34, .07), brass(), q * (W / 2 + .12), H / 2, .1))); s.add(mesh(sbox(W + .5, .26, .36, .07), brass(), 0, H + .12, .1));
    [-1, 1].forEach(q => { const d = new T.Group(); d.add(mesh(sbox(W / 2, H, .1, .03), brass('#d59a35', .38), 0, H / 2, 0)); d.add(mesh(sbox(W / 2 - .26, 1.15, .05, .03), brass('#c0852a', .4), 0, .85, .05));
      const e = eyeTex(), y = 2.5, r = .4, m = new T.Mesh(new T.CircleGeometry(r, 40), new T.MeshBasicMaterial({ map: e, transparent: true })); m.position.set(0, y, .075); d.add(m); const m2 = m.clone(); m2.rotation.y = Math.PI; m2.position.z = -.075; d.add(m2); const ring = new T.Mesh(new T.TorusGeometry(r + .02, .07, 12, 40), brass('#f3c25e', .25)); ring.position.set(0, y, .08); ring.castShadow = true; d.add(ring); d.position.set(q * W / 4, 0, -.22); d.userData.q = q; s.add(d); L.doors.push(d); L.eyes.push(e); });
    L.dial = dial(); L.dial.position.set(0, 4.05, .16); s.add(L.dial);
    const cb = new T.Group(); s.add(cb); const wd = mat('#a85f35'), up = mat('#f0c98a');
    cb.add(box(3.1, .1, 2.9, mat('#8c2f3a'), 0, .005, -1.85)); cb.add(box(3.1, .1, 2.9, mat('#f7e6c6'), 0, 4.15, -1.85));
    [[0, -3.3, 3.1, .1], [-1.55, -1.85, .1, 2.9], [1.55, -1.85, .1, 2.9]].forEach(([x, z, w, d]) => { cb.add(box(w, 1.5, d, wd, x, .75, z)); cb.add(box(w, 2.7, d, up, x, 2.85, z)); const n = x ? -Math.sign(x) * .07 : 0, zz = x ? 0 : .07; cb.add(mesh(sbox(w + (x ? 0 : -.1), .09, d + (x ? -.1 : 0), .03), brass(), x + n, 1.52, z + zz)); });
    for (let i = -1; i <= 1; i++) cb.add(box(.06, 1.3, .06, '#8a4a28', i * 1.02, .75, -3.24)); cb.add(mesh(sbox(2.6, .1, .1, .05), brass('#f3c25e'), 0, 1.2, -3.12));
    const lamp = new T.Group(); lamp.position.set(-1.0, 4.08, -1.8); const panel = new T.Mesh(sbox(2.0, .1, 1.5, .04), glow('#ffedc4', 1.7)); panel.position.set(1.0, -.05, 0); lamp.add(panel); const fr = mesh(sbox(2.16, .07, 1.66, .03), brass(), 1.0, 0, 0); lamp.add(fr); cb.add(lamp); L.lamp = lamp; L.panel = panel;
    const sp = new T.Group(); sp.add(mesh(sbox(.8, .8, .06, .08), brass(), 0, 0, 0)); for (let i = 0; i < 25; i++) { const h = new T.Mesh(new T.CircleGeometry(.045, 12), mat('#2c1a10')); h.position.set((i % 5 - 2) * .13, (Math.floor(i / 5) - 2) * .13, .035); sp.add(h); } sp.position.set(-.95, 2.9, -3.22); cb.add(sp); L.speaker = sp;
    const cam = new T.Group(); cam.add(mesh(sbox(.5, .5, .06, .04), mat('#cfc3ae'), 0, 0, 0)); [[-.17, .17], [.17, .17], [-.17, -.17], [.17, -.17]].forEach(([x, y]) => cam.add(cbox(.05, .05, .04, '#5a5048', x, y, .04, .02))); const w1 = cbox(.03, .34, .03, '#d8343f', .03, -.22, .08, .01), w2 = cbox(.03, .26, .03, '#3f7fd0', -.05, -.18, .08, .01); w1.rotation.z = .3; w2.rotation.z = -.4; cam.add(w1, w2); const cs = label('CAMERA\n(coming soon)', .74, .3, { bg: '#fff8e6', fg: '#a33' }); cs.position.set(0, -.56, .02); cam.add(cs); cam.position.set(.95, 3.2, -3.22); cb.add(cam); L.bracket = cam;
    L.light = pt(s, '#ffd79a', 1.5, 7, 0, 3.5, -1.5);
    const st = { open: 0, lid: .25, lx: 0, ly: 0, p: 1, on: 1, n: 0, mm: 0, wob: 0, heart: 0 };
    L.set = o => { const k = Object.assign({}, st, o); L.doors.forEach(d => { d.position.x = d.userData.q * (W / 4 + k.open * 1.2); d.visible = k.open < .985; }); L.eyes.forEach(e => e.draw(k)); L.dial.userData.set(k); L.light.intensity = (k.li === undefined ? 1.5 : k.li) * .55; lamp.rotation.z = k.drop ? -k.drop : 0; };
    L.set({}); return L;
  }
  // double swing doors with portholes ("STAIRS") — the staircase has eyes too
  function stairDoors(s, x, z, sc = 1) {
    const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); s.add(g); const D = { g, leaf: [], eyes: [] }, W = 2.1, H = 3.2;
    [-1, 1].forEach(q => g.add(cbox(.18, H + .1, .3, PAL.cream, q * (W / 2 + .09), H / 2, .02, .04))); g.add(cbox(W + .4, .2, .3, PAL.cream, 0, H + .1, .02, .04)); g.add(box(W, H, .04, '#20302c', 0, H / 2, -.2));
    [-1, 1].forEach(q => { const p = new T.Group(); p.position.set(q * W / 2, 0, 0); p.add(cbox(W / 2 - .02, H, .1, PAL.mintD, -q * W / 4, H / 2, 0, .03)); p.add(cbox(W / 2 - .3, .5, .04, '#c9d6cf', -q * W / 4, .45, .06, .02)); const e = eyeTex(), m = new T.Mesh(new T.CircleGeometry(.31, 36), new T.MeshBasicMaterial({ map: e, transparent: true })); m.position.set(-q * W / 4, 2.2, .06); p.add(m); const r = new T.Mesh(new T.TorusGeometry(.33, .05, 10, 36), mat('#d6dcd8', { metalness: .3, roughness: .35 })); r.position.copy(m.position); p.add(r); g.add(p); D.leaf.push(p); D.eyes.push(e); });
    const sg = label('STAIRS', 1.3, .4, { bg: '#fff1d6', fg: '#2f7d66', edge: '#2f7d66' }); sg.position.set(0, H + .5, .05); g.add(sg); D.sign = sg;
    D.set = o => { const k = Object.assign({ open: 0, lid: 0, lx: 0, ly: 0, p: 0, on: .55 }, o); D.leaf.forEach((p, i) => p.rotation.y = (i ? 1 : -1) * k.open * -1.5); D.eyes.forEach(e => e.draw(k)); }; D.set({}); return D;
  }
  const wallTex = (a, b, rx) => new T.MeshStandardMaterial({ roughness: .85, map: tex(canvas(128, 128, (g) => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.fillRect(0, 0, 40, 128); }), rx, 1) });

  function lobby() {
    const s = new T.Scene(); s.background = new T.Color('#f6dfae'); const u = s.userData; u.dust = '#ffe2a8'; u.dustA = .45;
    u.L = lights(s, { pos: [4.5, 8.5, 10], at: [0, 1.2, 0], r: 8.5, hemi: .52, keyI: 1.15 });
    s.add(box(13, .1, 11, terrazzo(6, 5), 0, -.05, 5)); const w = wallTex('#f3cf79', '#eec466', 14), m = mat(PAL.mint, { roughness: .7 });
    const wall = (x, y, z, a, h, d) => { s.add(box(a, h, d, w, x, y, z)); };
    [[-3.9, 5.05], [3.9, 5.05]].forEach(([x, a]) => { wall(x, 3.55, -.12, a, 4.1, .24); s.add(box(a, 1.5, .28, m, x, .75, -.12)); s.add(cbox(a, .12, .38, PAL.cream, x, 1.54, -.1, .04)); s.add(cbox(a, .22, .36, PAL.cream, x, .11, -.1, .03)); }); wall(0, 4.72, -.12, 2.8, 1.76, .24);
    [-6.3, 6.3].forEach(x => { s.add(box(.2, 4.1, 11, w, x, 3.55, 5)); s.add(box(.26, 1.5, 11, m, x, .75, 5)); s.add(cbox(.36, .12, 11, PAL.cream, x, 1.54, 5, .04)); });
    s.add(box(13, .2, 11, '#fbeecd', 0, 5.7, 5)); [2.6, 6.2].forEach(z => [-2.8, 2.8].forEach(x => { s.add(box(.04, .9, .04, '#6b4a2a', x, 5.2, z)); const b = mesh(sbox(.62, .4, .62, .16, 5, .5), mat(PAL.mintD), x, 4.7, z); s.add(b); const g = new T.Mesh(new T.SphereGeometry(.17, 16, 12), glow('#ffe0a0', 3)); g.position.set(x, 4.46, z); s.add(g); }));
    // street side: bright glass front
    const sky = new T.Mesh(new T.PlaneGeometry(13, 5.8), new T.MeshBasicMaterial({ map: tex(canvas(512, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#8fd0f2'); q.addColorStop(.62, '#e2f4f7'); q.addColorStop(.63, '#7cc47f'); q.addColorStop(1, '#4f9f63'); g.fillStyle = q; g.fillRect(0, 0, 512, 256); g.fillStyle = '#fff'; [[90, 50, 40], [130, 60, 30], [360, 40, 36], [400, 54, 26]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r * .6, 0, 7); g.fill(); }); g.fillStyle = '#d98a5a'; g.fillRect(200, 90, 70, 72); g.fillStyle = '#c96f6a'; g.fillRect(280, 70, 56, 92); })) })); sky.position.set(0, 2.85, 10.6); sky.rotation.y = Math.PI; s.add(sky); u.sky = sky;
    [-6, -3.6, -1.2, 1.2, 3.6, 6].forEach(x => s.add(cbox(.18, 5.6, .24, PAL.mintD, x, 2.8, 10.2, .04))); [3.7, 5.5, .1].forEach(y => s.add(cbox(12.6, .18, .24, PAL.mintD, 0, y, 10.2, .04)));
    // desk, post boxes, board, plants, rug
    s.add(cbox(2.2, 1.35, .9, '#b7683a', -4.6, .68, 1.7, .08)); s.add(cbox(2.4, .12, 1.1, PAL.cream, -4.6, 1.4, 1.7, .05)); const bl = mesh(new T.SphereGeometry(.17, 18, 10, 0, 7, 0, 1.6), brass(), -4.0, 1.47, 1.8); s.add(bl); u.desk = V(-4.8, 1.47, 1.7);
    for (let i = 0; i < 12; i++) { s.add(cbox(.44, .34, .12, brass('#d59a35'), -4.75 + (i % 4) * .5, 2.35 + Math.floor(i / 4) * .4, .08, .03)); s.add(box(.24, .03, .02, '#3a2418', -4.75 + (i % 4) * .5, 2.4 + Math.floor(i / 4) * .4, .15)); }
    const bd = label('MARIGOLD COURT', 2.0, .34, { fg: '#fff1d6', bg: '#2f7d66' }); bd.position.set(-4.0, 3.95, .03); s.add(bd);
    s.add(plant(-2.05, .75, .85), plant(5.6, 1.2, 1.15), plant(-5.6, 7, 1.2)); s.add(cbox(3.0, .04, 1.7, '#d9583f', 0, .02, 1.3, .02)); s.add(cbox(2.6, .045, 1.3, '#f6c65a', 0, .024, 1.3, .02));
    u.lift = lift(s); u.stairs = stairDoors(s, 3.9, .06); u.fill = pt(s, '#ffe6bd', .35, 12, 0, 4, 5); return s;
  }

  // ---------- props ----------
  const P = {
    cake() { const g = new T.Group(); g.add(cbox(1.5, .95, 1.1, '#fffaf0', 0, 0, 0, .05)); g.add(cbox(1.56, .2, 1.16, '#f7b4c4', 0, .5, 0, .05)); g.add(cbox(.18, 1.0, 1.14, '#e8506a', 0, .02, 0, .02)); g.add(cbox(1.54, .16, 1.14, '#e8506a', 0, 0, 0, .02)); [-1, 1].forEach(s => { const b = cbox(.42, .22, .2, '#e8506a', s * .22, .72, 0, .1); b.rotation.z = s * .45; g.add(b); }); const l = label('CAKE', .8, .3, { fg: '#e8506a', bg: '#fffaf0' }); l.position.set(0, .25, .59); g.add(l); return g; },
    bag() { const g = new T.Group(); g.add(cbox(1.15, .6, .55, '#e0483e', 0, 0, 0, .18)); [-.36, .36].forEach(x => g.add(cbox(.08, .64, .6, '#fff4e2', x, 0, 0, .03))); const h = new T.Mesh(new T.TorusGeometry(.3, .045, 8, 20, Math.PI), mat('#fff4e2')); h.position.y = .26; g.add(h); const l = label('GYM', .5, .26, { fg: '#fff' }); l.position.z = .285; g.add(l); return g; },
    donut(col = '#f58fb0') { const g = new T.Group(), r = new T.Mesh(new T.TorusGeometry(.24, .125, 14, 28), mat('#d99a55')); const i = new T.Mesh(new T.TorusGeometry(.24, .13, 14, 28), mat(col, { roughness: .3 })); i.scale.set(1.01, 1.01, .8); i.position.z = .05; r.castShadow = i.castShadow = true; g.add(r, i); for (let k = 0; k < 12; k++) { const a = k * 1.9; const c = cbox(.05, .02, .02, ['#ffd65a', '#62bd9a', '#fff', '#5a8fe0'][k % 4], Math.cos(a) * .24, Math.sin(a) * .24, .165, .008); c.rotation.z = a * 2; g.add(c); } return g; },
    spanner() { const g = new T.Group(), m = mat('#b9c2c9', { metalness: .5, roughness: .35, envMap: env }); g.add(mesh(sbox(.13, .9, .08, .03), m, 0, 0, 0)); [-1, 1].forEach(s => g.add(mesh(sbox(.12, .28, .1, .04), m, s * .13, .55, 0))); g.add(mesh(sbox(.36, .14, .1, .04), m, 0, .42, 0)); return g; },
    sign(text, w = 1.1, h = .5) { const g = new T.Group(); g.add(cbox(w + .1, h + .1, .06, '#2f7d66', 0, 0, 0, .03)); const l = label(text, w, h, { bg: '#fff8e6', fg: '#1f8a4c' }); l.position.z = .035; g.add(l); return g; },
    letter(text = 'FINAL\nNOTICE') { const g = new T.Group(); g.add(cbox(1.0, .68, .05, '#fffaf0', 0, 0, 0, .03)); const l = label(text, .8, .5, { fg: '#d8343f', edge: '#d8343f' }); l.position.z = .03; g.add(l); return g; },
    pipe() { const g = new T.Group(), m = mat('#c9764a', { metalness: .4, roughness: .4, envMap: env }); const a = new T.Mesh(new T.CylinderGeometry(.1, .1, 1.1, 16), m); a.rotation.z = Math.PI / 2; g.add(a); const e = new T.Mesh(new T.CylinderGeometry(.1, .1, .4, 16), m); e.position.set(.5, .2, 0); g.add(e); g.add(mesh(sbox(.28, .16, .28, .05), m, .5, .4, 0)); return g; },
    paperbag() { const g = new T.Group(); g.add(mesh(sbox(.55, .72, .4, .05, 5, 1.08), mat('#c99a63', { roughness: .95 }), 0, 0, 0)); [0, 1, 2].forEach(i => { const l = cbox(.09, .4, .03, '#3f9a5c', -.12 + i * .12, .46, 0, .02); l.rotation.z = .4 - i * .4; g.add(l); }); return g; },
    shard() { const g = new T.Group(), m = mat('#d9683f'); g.add(mesh(sbox(.5, .42, .1, .03, 4, 1.3), m, 0, 0, 0)); const b = cbox(.3, .22, .1, '#c4582f', .24, .2, 0, .02); b.rotation.z = .6; g.add(b); const f = cbox(.34, .1, .02, '#fff1d6', -.03, .02, .06, .02); g.add(f); return g; },
    pot() { const g = plant(0, 0, .6); [[.36, .5, .7], [.36, .24, -.6], [.1, .4, .2]].forEach(([x, y, r]) => { const t = cbox(.42, .1, .03, '#fff1d6', x - .2, y, .4, .01); t.rotation.z = r; g.add(t); }); return g; },
    pram(gus) { const g = new T.Group(); g.add(mesh(sbox(1.5, .8, 1.2, .26, 6, 1.1), mat('#3f7fb8'), 0, .95, 0)); g.add(cbox(1.6, .14, 1.3, '#fff4e2', 0, 1.36, 0, .06)); [[-.5, .5], [.5, .5], [-.5, -.5], [.5, -.5]].forEach(([x, z]) => { const w = new T.Mesh(new T.TorusGeometry(.24, .06, 8, 22), mat('#2c2522')); w.position.set(x, .3, z); w.rotation.y = Math.PI / 2 * 0; g.add(w); }); g.add(cbox(1.2, .08, .1, '#8a8f98', 0, .55, .5, .03), cbox(1.2, .08, .1, '#8a8f98', 0, .55, -.5, .03)); gus.position.set(0, .95, .05); g.add(gus); return g; },
    piano() { const g = new T.Group(), k = mat('#3b2430', { roughness: .3 }); g.add(mesh(sbox(2.6, 2.0, .9, .07), k, 0, 1.0, 0)); g.add(mesh(sbox(2.6, .2, .6, .05), k, 0, .95, .65)); g.add(cbox(2.3, .08, .42, '#fffaf0', 0, 1.09, .68, .02)); for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) g.add(cbox(.09, .08, .24, '#1c1418', -1.05 + i * .175, 1.15, .58, .02)); g.add(cbox(2.7, .1, 1.0, '#50323f', 0, 2.03, 0, .04)); return g; },
    bowl() { const g = new T.Group(); g.add(mesh(sbox(.9, .3, .9, .12, 5, .82), mat('#4d9fc4'), 0, .15, 0)); const l = label('CAT', .42, .2, { fg: '#fff' }); l.position.set(0, .15, .44); g.add(l); const t = label('NEW! £3', .62, .26, { bg: '#ffd65a', fg: '#a3341f' }); t.position.set(.42, .42, .3); t.rotation.z = -.25; g.add(t); return g; },
  };
  function confetti(n = 90) { const g = new T.Group(), C = ['#f2701d', '#ffd65a', '#62bd9a', '#e8506a', '#5a8fe0', '#fff']; const it = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.PlaneGeometry(.1, .16), new T.MeshStandardMaterial({ color: C[i % 6], side: T.DoubleSide })); g.add(m); it.push([m, rnd() * 2 - 1, rnd(), rnd() * 6, rnd()]); } g.userData.set = (k, w = 3, h = 4, d = 2) => it.forEach(([m, a, b, c, e]) => { const q = Math.max(0, k * 1.3 - e * .2); m.position.set(a * w * Math.min(1, q * 2.4) + Math.sin(k * 5 + c) * .15, h * (1 - Math.pow(1 - Math.min(1, q * 2.5), 2)) * (.55 + b * .45) - q * q * 1.6, (e - .5) * d); m.rotation.set(k * 6 + c, k * 4 + c, c); m.visible = q > 0; }); return g; }

  // ---------- corridor ----------
  function corridor() {
    const s = new T.Scene(); s.background = new T.Color('#f3cf79'); const u = s.userData; u.dust = '#ffe2a8'; u.dustA = .4; u.L = lights(s, { pos: [3, 7, 9], r: 9, hemi: .55, keyI: 1.1 });
    s.add(box(30, .1, 8, '#a8434a', 0, -.05, 3)); s.add(box(30, .02, 1.0, '#f0b34e', 0, .01, 2.4)); const w = wallTex('#8fd0b6', '#83c7ac', 26); s.add(box(30, 4, .2, w, 0, 3.4, -.1)); s.add(box(30, 1.4, .26, PAL.cream, 0, .7, -.1)); s.add(cbox(30, .1, .36, '#fff', 0, 1.45, -.08, .03));
    u.doors = [-3, 0, 3].map((x, i) => { const g = new T.Group(); g.position.x = x; g.add(box(1.7, 3.3, .1, '#3a2a30', 0, 1.65, .05)); [-1, 1].forEach(q => g.add(cbox(.16, 3.4, .3, '#fff', q * .93, 1.7, .08, .04))); g.add(cbox(2.05, .18, .3, '#fff', 0, 3.42, .08, .04)); const d = new T.Group(); d.position.set(-.85, 0, .12); d.add(cbox(1.68, 3.3, .1, ['#f2701d', '#3f7fb8', '#e8506a'][i], .84, 1.65, 0, .03)); d.rotation.y = -2.0; g.add(d); const n = label(String(11 + i), .4, .3, { bg: '#ffd65a' }); n.position.set(1.25, 2.4, .02); g.add(n); s.add(g); return g; });
    [-1.5, 1.5, -4.5, 4.5].forEach(x => { const g = new T.Mesh(new T.SphereGeometry(.16, 14, 10), glow('#ffe0a0', 3)); g.position.set(x, 3.6, .25); s.add(g); s.add(mesh(sbox(.3, .12, .3, .04), brass(), x, 3.4, .22)); }); return s;
  }
  // ---------- doll-house block (cut open) + sky ----------
  function clouds(s, n, y, z, w) { const g = new T.Group(); for (let i = 0; i < n; i++) { const c = new T.Group(); [[0, 0, 2.4], [1.4, -.2, 1.7], [-1.4, -.25, 1.8]].forEach(([x, q, r]) => c.add(new T.Mesh(sbox(r * 1.3, r * .7, r * .8, r * .3, 5), new T.MeshBasicMaterial({ color: '#ffffff' })))); c.children.forEach((m, j) => m.position.set([0, 1.5, -1.5][j], [0, -.25, -.3][j], 0)); c.position.set((rnd() - .5) * w, y + rnd() * 14, z - rnd() * 8); c.scale.setScalar(1 + rnd()); g.add(c); } s.add(g); return g; }
  function block() {
    const s = new T.Scene(); s.background = new T.Color('#86ccef'); const u = s.userData; u.dust = '#ffffff'; u.dustA = 0; u.L = lights(s, { pos: [14, 30, 34], at: [0, 9, 0], r: 22, far: 90, hemi: .62, keyI: 1.15 });
    s.add(box(200, .2, 90, '#6fbf74', 0, -.1, -20)); s.add(box(200, .22, 5, '#d8c9ae', 0, -.05, 6)); s.add(box(200, .24, 8, '#6d6a72', 0, -.1, 12.4)); for (let i = -8; i < 9; i++) s.add(box(2.2, .26, .25, '#fff1d6', i * 5, -.09, 12.4));
    for (let i = 0; i < 9; i++) { const x = (i < 4 ? -13 - i * 7 : 13 + (i - 4) * 7), h = 8 + (i * 5) % 9; s.add(cbox(6, h, 5, ['#e59a72', '#d98591', '#8fb8d8', '#eec17a'][i % 4], x, h / 2, -9 - (i % 3) * 3, .2)); for (let k = 0; k < 6; k++) s.add(box(1, 1.2, .1, '#fff3cf', x - 1.5 + (k % 2) * 3, 2 + Math.floor(k / 2) * 2.5, -6.45 - (i % 3) * 3)); }
    [-9.5, 9.5, -16, 17].forEach((x, i) => s.add(tree(x, 3 - (i % 2) * 2, 1.5))); u.clouds = clouds(s, 9, 16, -24, 70);
    const B = new T.Group(); s.add(B); u.B = B; const H = 3.7, C = ['#f3cf79', '#8fd0b6', '#f0a58c', '#a9c9ec', '#e8b7d0', '#d8d08a']; u.folk = [];
    for (let f = 0; f < 6; f++) { const y = f * H; B.add(cbox(12.6, .34, 4.4, PAL.cream, 0, y + .05, -.2, .06)); [-1, 1].forEach(q => { B.add(box(4.6, H, .2, C[(f + (q > 0 ? 3 : 0)) % 6], q * 3.8, y + H / 2, -2.2)); B.add(cbox(.3, H, 4.4, '#e2794e', q * 6.2, y + H / 2, -.2, .05)); B.add(cbox(.24, H, 4.2, PAL.cream, q * 1.55, y + H / 2, -.3, .05));
      const w = cbox(1.3, 1.4, .1, '#bfe6f5', q * 4.6, y + 2.2, -2.06, .04); B.add(w); B.add(cbox(1.5, .12, .2, '#fff', q * 4.6, y + 1.45, -2.0, .03)); if ((f + (q > 0)) % 2) { B.add(cbox(1.7, .7, .9, TOP(f), q * 4.7, y + .6, -1.4, .16)); B.add(cbox(1.7, .8, .3, TOP(f), q * 4.7, y + 1.1, -1.8, .12)); } else { B.add(cbox(.1, 1.9, .1, '#6b4a2a', q * 5.4, y + 1.2, -1.4, .03)); B.add(mesh(sbox(.8, .6, .8, .1, 5, .6), glow('#ffe0a0', 1.6), q * 5.4, y + 2.3, -1.4)); }
      const a = toy(folk(f * 2 + (q > 0 ? 1 : 0) + 2)); a.position.set(q * 3.4, y + .22, .3); B.add(a); u.folk.push(a); }); B.add(box(2.9, H, .2, '#5b3a2a', 0, y + H / 2, -2.2)); }
    B.add(cbox(13.2, .5, 5, '#e2794e', 0, 6 * H + .2, -.2, .1)); B.add(cbox(3.2, 1.6, 3, '#e2794e', 0, 6 * H + 1.1, -.4, .1)); const sg = label('MARIGOLD COURT', 8.6, 1.3, { fg: '#fff1d6', bg: '#2f7d66', edge: '#ffd65a' }); sg.position.set(0, 6 * H + 1.3, 2.4); B.add(sg); [-3.6, 3.6].forEach(x => B.add(cbox(.14, 1.2, .14, '#6b4a2a', x, 6 * H + .7, 2.2, .03)));
    const cab = new T.Group(); cab.add(mesh(sbox(2.6, .14, 2.6, .04), brass(), 0, .1, 0), mesh(sbox(2.6, .14, 2.6, .04), brass(), 0, 3.35, 0), box(2.5, 3.2, .1, '#f0c98a', 0, 1.7, -1.2)); [-1, 1].forEach(q => cab.add(mesh(sbox(.12, 3.2, .12, .03), brass(), q * 1.22, 1.7, 1.2))); cab.add(new T.Mesh(sbox(1.8, .08, 1.2, .03), glow('#ffedc4', 2.5))); cab.children[cab.children.length - 1].position.set(0, 3.24, 0); u.pip = toy(Cast.CAST.pip); u.pip.position.y = .18; cab.add(u.pip); cab.position.z = .1; B.add(cab); u.cab = cab; u.H = H; return s;
  }
  const TOP = i => ['#e8506a', '#3f7fb8', '#6b9e5c', '#8a62ad', '#f2701d', '#2e7f86'][i % 6];
  // ---------- street + queue ----------
  function street() {
    const s = new T.Scene(); s.background = new T.Color('#8fd0f2'); const u = s.userData; u.dust = '#fff'; u.dustA = .15; u.L = lights(s, { pos: [-8, 14, 16], at: [6, 0, 0], r: 18, far: 60, hemi: .6, keyI: 1.2 });
    s.add(box(80, .1, 6, '#dccdb2', 10, -.05, 2.6)); for (let i = -10; i < 30; i++) s.add(box(.05, .11, 6, '#c5b496', i * 2, -.045, 2.6)); s.add(box(80, .1, 12, '#6d6a72', 10, -.12, 11.6)); s.add(cbox(80, .2, .4, '#f1e6d0', 10, 0, 5.7, .06));
    const br = new T.MeshStandardMaterial({ roughness: .9, map: tex(canvas(256, 256, (g) => { g.fillStyle = '#f0c892'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { g.fillStyle = ['#e2794e', '#dc7046', '#e88859'][(r * 5 + c * 3 + 9) % 3]; g.fillRect(c * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); } }), 22, 3.6) }); s.add(box(44, 9, .4, br, 14, 4.5, -.6));
    for (let i = 0; i < 9; i++) { const x = 1 + i * 4; s.add(cbox(1.9, 2.0, .3, '#fff', x, 3.6, -.38, .05)); s.add(box(1.5, 1.6, .1, '#a9d8ec', x, 3.6, -.2)); s.add(cbox(2.0, .5, .5, PAL.mintD, x, 2.35, -.1, .06)); for (let k = 0; k < 5; k++) s.add(mesh(sbox(.34, .34, .34, .12), mat(['#ffb03a', '#e8506a', '#ffd65a'][(i + k) % 3]), x - .75 + k * .37, 2.72, -.05)); }
    s.add(cbox(2.8, 4.2, .5, PAL.cream, -4, 2.1, -.4, .06)); s.add(box(2.1, 3.5, .2, '#5a3522', -4, 1.75, -.12)); s.add(new T.Mesh(new T.PlaneGeometry(2.0, 3.4), glow('#ffd58a', 1.3))); s.children[s.children.length - 1].position.set(-4, 1.75, .0); const aw = cbox(3.4, .16, 1.8, '#f2701d', -4, 4.1, .8, .05); aw.rotation.x = .28; s.add(aw); const sg = label('MARIGOLD COURT', 3.2, .6, { bg: '#2f7d66', fg: '#fff1d6' }); sg.position.set(-4, 4.95, -.1); s.add(sg);
    [4, 14, 24].forEach(x => s.add(tree(x, 7.2, .0001))); u.clouds = clouds(s, 6, 9, -20, 70);
    u.q = []; const C = Cast.CAST; for (let i = 0; i < 13; i++) { const a = toy(i === 6 ? C.plum : i === 9 ? C.post : i === 3 ? C.plumber : folk(i + 5)); a.position.set(-2.3 + i * 1.55, 0, 1.7 + (i % 3) * .14); a.rotation.y = -.55; s.add(a); u.q.push(a); } const tk = label('41', .5, .4, { bg: '#fffaf0', fg: '#d8343f', edge: '#d8343f' }); u.ticket = tk; u.q[6].userData.arms[1].userData.hd.add(tk); tk.position.set(0, -.1, .3); tk.rotation.x = 1.9; return s;
  }
  // ---------- spiral staircase, seen from above ----------
  function spiral() {
    const s = new T.Scene(); s.background = new T.Color('#2f4f4a'); const u = s.userData; u.dust = '#ffe2a8'; u.dustA = .3; u.L = lights(s, { pos: [5, 16, 4], at: [0, -8, 0], r: 9, far: 60, hemi: .5, keyI: .85 }); const wl = new T.Mesh(new T.CylinderGeometry(6.2, 6.2, 40, 40, 1, true), new T.MeshStandardMaterial({ color: '#f3cf79', side: T.BackSide, roughness: .9 })); wl.position.y = -14; wl.receiveShadow = true; s.add(wl);
    s.add(mesh(new T.CylinderGeometry(.7, .7, 40, 24), mat('#62bd9a'), 0, -20, 0)); u.at = i => { const a = i * .2; return [Math.cos(a), Math.sin(a), -i * .2, a]; };
    for (let i = 0; i < 100; i++) { const [c, n, y, a] = u.at(i), m = cbox(5.2, .22, 1.12, i % 2 ? '#fff1d6' : '#f0b98a', c * 3.4, y, n * 3.4, .04); m.rotation.y = -a; s.add(m); if (i % 2 === 0) s.add(cbox(.08, 1.0, .08, '#2f7d66', c * 1.0, y + .55, n * 1.0, .03)); }
    u.folk = []; for (let i = 0; i < 30; i++) { const a = toy(folk(i * 3 + 1)); a.userData.k = 2 + i * 2.1; a.userData.rr = 2.5 + (i % 3) * 1.15; s.add(a); u.folk.push(a); } return s;
  }
  // ---------- straight flight with the porthole doors on top (piano jam / night ending) ----------
  function flight() {
    const s = new T.Scene(); s.background = new T.Color('#22362f'); const u = s.userData; u.dust = '#cfeedd'; u.dustA = .35; u.L = lights(s, { pos: [2, 10, 8], at: [0, 2, -3], r: 8, hemi: .5, keyI: 1.0 }); s.add(box(9, .1, 9, terrazzo(4, 4, '#dfe3d2'), 0, -.05, 4.4)); u.n = 11;
    for (let i = 0; i < 11; i++) { s.add(cbox(4.2, .34, .62, i % 2 ? '#e9e2cc' : '#dcd3b8', 0, i * .34 + .17, -i * .58, .04)); s.add(box(4.2, i * .34 + .01, .56, '#b9ae92', 0, i * .17, -i * .58)); s.add(cbox(4.22, .06, .1, '#f0b34e', 0, i * .34 + .33, -i * .58 + .28, .02)); }
    const ty = 11 * .34, tz = -11 * .58; s.add(box(4.4, .34, 3, '#dcd3b8', 0, ty - .17, tz - 1.2)); const w = wallTex('#79c4a6', '#70bb9d', 8); [-2.3, 2.3].forEach(x => { s.add(box(.2, 11, 18, w, x, 5.2, -1)); s.add(box(.24, 1.3, 9, '#2f7d66', x, .65, 4.4)); }); s.add(box(4.6, 6, .2, w, 0, ty + 3, tz - 2.5)); u.D = stairDoors(s, 0, tz - 2.3, 1.12); u.D.g.position.y = ty;
    // curved handrails + arched brows over the portholes
    [-1.85, 1.85].forEach(x => { const c = new T.CatmullRomCurve3([V(x, 1.1, 1.4), V(x, 1.35, .3), V(x, 1.5 + 5 * .34, -5 * .58), V(x, 1.35 + 11 * .34, -11 * .58), V(x, 1.35 + 11 * .34, -11 * .58 - 1.6)]); const r = new T.Mesh(new T.TubeGeometry(c, 40, .07, 10), brass()); r.castShadow = true; s.add(r); for (let i = 0; i < 11; i += 2) s.add(cbox(.07, 1.2, .07, '#2f7d66', x, i * .34 + .85, -i * .58, .02)); });
    u.brow = [-1, 1].map(q => { const b = new T.Mesh(new T.TorusGeometry(.42, .06, 10, 24, Math.PI * .7), brass('#f3c25e')); b.position.set(q * .59, ty + 2.62, tz - 2.12); b.rotation.z = Math.PI * .15; s.add(b); return b; }); u.lamp = pt(s, '#e6fff0', 0, 14, 0, ty + 4.2, tz - .5); u.lampL = pt(s, '#ffe9bd', 0, 10, 0, 4.6, 2.4); u.eyeL = pt(s, '#ffb14a', 0, 9, 0, ty + 2.4, tz - 1.2); u.top = [ty, tz]; return s;
  }
  // ---------- crayon poster ----------
  function crayon() {
    const c = canvas(1080, 1920, (g) => { g.fillStyle = '#fff6dd'; g.fillRect(0, 0, 1080, 1920); seed = 9; const j = () => (rnd() - .5) * 9; const ln = (p, col, w = 18) => { g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; for (let k = 0; k < 3; k++) { g.lineWidth = w * (.6 + rnd() * .5); g.globalAlpha = .65; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x + j(), y + j()) : g.moveTo(x + j(), y + j())); g.stroke(); } g.globalAlpha = 1; }; const arc = (x, y, rx, ry, a0 = 0, a1 = 6.3) => Array.from({ length: 28 }, (_, i) => { const a = a0 + (a1 - a0) * i / 27; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
      ln([[130, 330], [950, 330], [950, 1560], [130, 1560], [130, 330]], '#5a3a2a', 24); g.fillStyle = '#d8343f'; g.font = '700 190px Fredoka'; g.textAlign = 'center'; g.save(); g.translate(540, 560); g.rotate(-.04); g.fillText('WANTED', 0, 0); g.restore();
      for (let i = 0; i < 34; i++) ln([[330 + i * 12.5, 860 - Math.sin(i / 34 * 3.1) * 60], [330 + i * 12.5 + 20, 1130 + Math.sin(i / 34 * 3.1) * 90]], '#f0953a', 15); ln(arc(540, 1010, 240, 210), '#3a2418', 20); ln([[340, 880], [330, 690], [470, 800]], '#3a2418', 20); ln([[740, 880], [750, 690], [610, 800]], '#3a2418', 20); ln(arc(450, 970, 34, 42), '#3a2418', 26); ln(arc(630, 970, 34, 42), '#3a2418', 26); ln([[380, 880], [500, 920]], '#3a2418', 20); ln([[700, 880], [580, 920]], '#3a2418', 20); ln([[510, 1070], [540, 1095], [570, 1070]], '#e8506a', 22); ln(arc(540, 1150, 70, 36, 3.4, 6.0), '#3a2418', 16); [-1, 1].forEach(s => [0, 1, 2].forEach(k => ln([[540 + s * 110, 1080 + k * 22], [540 + s * 330, 1040 + k * 50]], '#3a2418', 9)));
      g.fillStyle = '#3a2418'; g.font = '700 82px Fredoka'; g.fillText('(definitely the cat)', 540, 1290); });
    const s = new T.Scene(); s.background = new T.Color('#c99a63'); const m = new T.Mesh(new T.PlaneGeometry(4.5, 8), new T.MeshBasicMaterial({ map: tex(c) })); s.add(m); s.userData.m = m; s.userData.dustA = 0; return s;
  }
  window.World = { PAL, V, box, label, lights, pt, glow, brass, initEnv, lobby, corridor, block, street, spiral, flight, crayon, confetti, P };
})();
