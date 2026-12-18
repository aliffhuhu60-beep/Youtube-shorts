// No Mirrors Allowed — sets. ONE source for every place in this series.
// Dullwater: a town where nothing is allowed to shine. Matte blocks, frosted glowing windows, cold moonlight.
// Requires THREE, rig.js (sbox, mat, mesh).
(function () {
  const T = THREE;
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);

  // ---------- canvas textures ----------
  function canvasTex(w, h, draw, rep = [1, 1], srgb = true) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv); if (srgb) t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
  }
  const cobble = (rep) => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#4b4d57'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const l = 70 + Math.floor(rnd() * 30); g.fillStyle = `rgb(${l},${l + 2},${l + 10})`;
      g.beginPath(); g.roundRect(x * 32 + 2 + (y % 2) * 16, y * 32 + 2, 28, 28, 8); g.fill();
    }
  }, rep);
  const planks = (rep, base = '#6e4b33') => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { const l = rnd() * 0.25; g.fillStyle = `rgba(0,0,0,${l})`; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(20,10,5,0.6)'; g.fillRect(0, i * 64, w, 3);
      for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(30,15,8,${0.15 + rnd() * 0.2})`; g.beginPath(); const y = i * 64 + 6 + rnd() * 52; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rnd() * 6 - 3, w * 0.6, y + rnd() * 6 - 3, w, y); g.stroke(); } }
  }, rep);
  const frost = (warm = true) => canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w * 0.5, h * 0.55, 10, w * 0.5, h * 0.5, w * 0.75);
    gr.addColorStop(0, warm ? '#ffd79a' : '#cfe6ff'); gr.addColorStop(1, warm ? '#c47a3a' : '#5d7fa6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.18})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 5, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; for (let i = 0; i < 18; i++) { g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rnd() * 30 - 15; y += rnd() * 30 - 15; g.lineTo(x, y); } g.stroke(); }
  });
  const patchwork = () => canvasTex(1024, 1024, (g, w, h) => {
    const cols = ['#b5523b', '#e0b35a', '#4f7d6b', '#6f5a8a', '#c98a8a', '#3f6a8f', '#d9cfb8', '#8a6b3f'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      g.fillStyle = cols[(x * 3 + y * 5) % cols.length]; g.fillRect(x * 128, y * 128, 128, 128);
      g.strokeStyle = 'rgba(255,245,220,0.7)'; g.setLineDash([10, 8]); g.lineWidth = 4; g.strokeRect(x * 128 + 6, y * 128 + 6, 116, 116);
      if ((x + y) % 3 === 0) { g.setLineDash([]); g.strokeStyle = 'rgba(0,0,0,0.18)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x * 128, y * 128 + k * 22); g.lineTo(x * 128 + 128, y * 128 + k * 22 + 10); g.stroke(); } }
    }
  });
  function signTex(lines, bg, fg, w = 1024, h = 512) {
    return canvasTex(w, h, (g) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(22, 22, w - 44, h - 44);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach(([t, size, y]) => { g.font = `900 ${size}px Nunito`; g.fillText(t, w / 2, y); });
    });
  }
  function clockTex() {
    return canvasTex(512, 512, (g) => {
      g.fillStyle = '#efe6cf'; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.fill(); g.lineWidth = 18; g.strokeStyle = '#2b2a33'; g.stroke();
      g.fillStyle = '#2b2a33'; g.font = '900 62px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle';
      ['XII', 'III', 'VI', 'IX'].forEach((n, i) => { const a = i * Math.PI / 2; g.fillText(n, 256 + Math.sin(a) * 180, 256 - Math.cos(a) * 180); });
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(256 + Math.sin(a) * 214 - 5, 256 - Math.cos(a) * 214 - 5, 10, 10); }
    });
  }

  // ---------- lights / sky ----------
  function sky(scene, mode = 'night') {
    const cfg = { night: ['#0b1426', '#1d3352', 0.012], dusk: ['#1c2140', '#5a4a6e', 0.010], indoor: ['#0d0f16', '#0d0f16', 0.0] }[mode];
    scene.background = new T.Color(cfg[0]);
    if (cfg[2]) scene.fog = new T.FogExp2(cfg[1], cfg[2]);
    const hemi = new T.HemisphereLight(mode === 'dusk' ? '#9aa6d8' : '#6f8fc4', '#2a2230', mode === 'indoor' ? 0.25 : 0.55); scene.add(hemi);
    const moon = new T.DirectionalLight('#b9d2ff', mode === 'indoor' ? 0.0 : 1.1); moon.position.set(-30, 45, 20); moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024); const sc = moon.shadow.camera; sc.left = sc.bottom = -40; sc.right = sc.top = 40; sc.far = 140; moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.03;
    scene.add(moon); scene.add(moon.target);
    if (mode !== 'indoor') {
      const sg = new T.BufferGeometry(), n = 700, p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, e = 0.12 + rnd() * 1.3, r = 220; p.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3); }
      sg.setAttribute('position', new T.BufferAttribute(p, 3));
      const stars = new T.Points(sg, new T.PointsMaterial({ color: '#cfe0ff', size: 1.1, sizeAttenuation: true, fog: false })); scene.add(stars);
      const mn = new T.Mesh(new T.SphereGeometry(9, 32, 16), new T.MeshBasicMaterial({ color: new T.Color('#f4f1ff').multiplyScalar(3.0), fog: false }));
      mn.position.set(-80, 110, -150); scene.add(mn); scene.userData.moonDisc = mn;
    }
    Object.assign(scene.userData, { hemi, moon });
  }
  function lamp(scene, x, z, h = 3.4) {
    const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
    g.add(mesh(sbox(0.18, h, 0.18, 0.04), mat('#2a2b33', { roughness: 0.9 }), 0, h / 2, 0));
    g.add(mesh(sbox(0.5, 0.1, 0.5, 0.03), mat('#2a2b33'), 0, h + 0.02, 0));
    const bulb = new T.Mesh(sbox(0.34, 0.42, 0.34, 0.1), new T.MeshBasicMaterial({ color: new T.Color('#ffcf8a').multiplyScalar(4) })); bulb.position.y = h - 0.24; g.add(bulb);
    const L = new T.PointLight('#ffb866', 2.2, 9, 2); L.position.y = h - 0.4; g.add(L);
    return g;
  }

  // ---------- Dullwater town ----------
  const HANDTEX = canvasTex(256, 256, (g) => {
    g.fillStyle = 'rgba(25,12,16,0.92)'; g.filter = 'blur(5px)';
    g.beginPath(); g.ellipse(128, 160, 62, 70, 0, 0, 7); g.fill();
    [[-48, -40, 0.35], [-18, -78, 0.12], [14, -84, -0.05], [44, -66, -0.2]].forEach(([x, y, r]) => { g.save(); g.translate(128 + x, 120 + y * 0.6); g.rotate(r); g.beginPath(); g.roundRect(-13, -62, 26, 84, 13); g.fill(); g.restore(); });
    g.save(); g.translate(64, 180); g.rotate(-0.9); g.beginPath(); g.roundRect(-14, -50, 28, 70, 14); g.fill(); g.restore();
  }, [1, 1]);
  const EYETEX = canvasTex(256, 128, (g) => {
    [70, 186].forEach(x => { const gr = g.createRadialGradient(x, 64, 2, x, 64, 44); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(160,235,255,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, 64, 44, 30, 0, 0, 7); g.fill(); });
  }, [1, 1]);
  const HOUSE = ['#8f6f63', '#6f7c8f', '#8a8a6a', '#7a6585', '#9b7c58', '#5f7f78', '#8c6060'];
  function house(scene, x, z, ry, i, o = {}) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const w = 4.2 + (i % 3) * 0.6, h = 3.6 + (i % 4) * 0.7, d = 4.4;
    const wall = mat(HOUSE[i % HOUSE.length], { roughness: 0.95 });
    g.add(mesh(sbox(w, h, d, 0.1), wall, 0, h / 2, 0));
    const roof = mesh(new T.CylinderGeometry(0.01, w * 0.78, 2.0, 4, 1), mat(['#3d3343', '#4a3a32', '#2f3c46'][i % 3], { roughness: 0.9 }), 0, h + 0.95, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = d / w; g.add(roof);
    g.add(mesh(sbox(0.5, 1.4, 0.5, 0.05), mat('#3a3234'), w * 0.25, h + 1.0, -0.6));
    const fm = new T.MeshStandardMaterial({ map: frost(true), emissive: '#ffffff', emissiveMap: frost(true), emissiveIntensity: o.dark ? 0.15 : 1.4, roughness: 0.9 });
    const wins = [], hands = [], eyes = [];
    [[-w * 0.25, h * 0.62], [w * 0.25, h * 0.62], [-w * 0.25, h * 0.25]].forEach(([wx, wy], k) => {
      if (k === 2 && i % 2) return;
      const fr = mesh(sbox(1.02, 1.12, 0.12, 0.03), mat('#2b2524'), wx, wy, d / 2 + 0.02); g.add(fr);
      const pane = new T.Mesh(new T.PlaneGeometry(0.84, 0.94), fm); pane.position.set(wx, wy, d / 2 + 0.09); g.add(pane); wins.push(pane);
      g.add(mesh(sbox(0.06, 0.94, 0.04, 0.01), mat('#2b2524'), wx, wy, d / 2 + 0.1));
      const hp = new T.Mesh(new T.PlaneGeometry(0.62, 0.62), new T.MeshBasicMaterial({ map: HANDTEX, transparent: true, opacity: 0, depthWrite: false, color: '#ffffff' }));
      hp.position.set(wx + (k % 2 ? 0.12 : -0.1), wy - 0.05, d / 2 + 0.095); hp.rotation.z = (k - 1) * 0.3; g.add(hp); hands.push(hp);
      const ey = new T.Mesh(new T.PlaneGeometry(0.6, 0.3), new T.MeshBasicMaterial({ map: EYETEX, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, color: new T.Color('#9feaff').multiplyScalar(2.5) }));
      ey.position.set(wx + ((i + k) % 3 - 1) * 0.12, wy + 0.12, d / 2 + 0.097); g.add(ey); eyes.push(ey);
    });
    if (!(i % 2)) g.add(mesh(sbox(1.0, 1.7, 0.14, 0.04), mat('#3b2a22'), w * 0.25, 0.85, d / 2 + 0.04));
    g.userData.wins = wins; g.userData.hands = hands; g.userData.eyes = eyes; g.userData.fm = fm; return g;
  }
  function tree(scene, x, z, s = 1) {
    const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
    g.add(mesh(sbox(0.4, 2.0, 0.4, 0.06), mat('#3d2c22'), 0, 1.0, 0));
    [[0, 2.4, 2.0], [0.2, 3.3, 1.5], [-0.1, 4.0, 1.0]].forEach(([ox, y, r]) => g.add(mesh(sbox(r * 1.4, r * 0.9, r * 1.4, 0.2, 3), mat('#2f4a3e', { roughness: 0.95 }), ox, y, 0)));
    return g;
  }
  function town() {
    const s = new T.Scene(); sky(s, 'night');
    const ground = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshStandardMaterial({ map: cobble([60, 60]), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
    const grass = new T.Mesh(new T.PlaneGeometry(400, 400), mat('#26352f', { roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.01, -230); s.add(grass);
    // main street (z from 6 to 46), square at origin
    const houses = [];
    for (let k = 0; k < 7; k++) { houses.push(house(s, -7.5, 8 + k * 6, Math.PI / 2, k)); houses.push(house(s, 7.5, 8 + k * 6, -Math.PI / 2, k + 3)); }
    for (let k = 0; k < 5; k++) { houses.push(house(s, -14 + k * 7, -14, 0, k + 1)); }
    [[-12, 2, Math.PI / 2], [12, 2, -Math.PI / 2], [-12, -6, Math.PI / 2], [12, -6, -Math.PI / 2]].forEach(([x, z, r], k) => houses.push(house(s, x, z, r, k + 2)));
    for (let k = 0; k < 6; k++) { lamp(s, -4.8, 6 + k * 7); lamp(s, 4.8, 9 + k * 7); }
    lamp(s, -5, -3); lamp(s, 5, -3);
    // clock tower
    const tw = new T.Group(); tw.position.set(0, 0, -8); s.add(tw);
    tw.add(mesh(sbox(4, 14, 4, 0.12), mat('#5b5866', { roughness: 0.95 }), 0, 7, 0));
    tw.add(mesh(sbox(4.6, 0.5, 4.6, 0.1), mat('#3a3844'), 0, 14.2, 0));
    const tr = mesh(new T.CylinderGeometry(0.01, 3.4, 4, 4, 1), mat('#2f2c3a'), 0, 16.4, 0); tr.rotation.y = Math.PI / 4; tw.add(tr);
    const face = new T.Mesh(new T.CircleGeometry(1.5, 48), new T.MeshStandardMaterial({ map: clockTex(), emissive: '#fff2d6', emissiveMap: clockTex(), emissiveIntensity: 0.4, roughness: 0.8 }));
    face.position.set(0, 11.2, 2.03); tw.add(face);
    const hand = (len, wdt) => { const p = new T.Group(); p.position.set(0, 11.2, 2.1); const m = mesh(sbox(wdt, len, 0.06, 0.02), mat('#1d1c24'), 0, len / 2 - 0.1, 0); p.add(m); tw.add(p); return p; };
    const hh = hand(0.85, 0.16), mh = hand(1.25, 0.1);
    const towerLamp = new T.PointLight('#ffd9a0', 3, 10, 2); towerLamp.position.set(0, 11.2, 4); tw.add(towerLamp);
    // gate sign at the town entrance
    const gate = new T.Group(); gate.position.set(0, 0, 50); gate.rotation.y = Math.PI; s.add(gate);
    [-3.2, 3.2].forEach(x => gate.add(mesh(sbox(0.5, 5.2, 0.5, 0.06), mat('#3a2c22'), x, 2.6, 0)));
    const sg = new T.Mesh(new T.PlaneGeometry(6.4, 3.2), new T.MeshStandardMaterial({ map: signTex([['DULLWATER', 120, 120], ['NEVER LOOK AT', 92, 270], ['YOURSELF AFTER DARK', 80, 380]], '#e9dfc6', '#7a1f1b'), roughness: 0.9 }));
    sg.position.set(0, 3.6, 0.27); gate.add(sg); gate.add(mesh(sbox(6.8, 3.5, 0.5, 0.06), mat('#3a2c22'), 0, 3.6, 0));
    const gl = lamp(s, 4.2, 49.4, 3.0);
    for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2; tree(s, Math.cos(a) * (52 + (k % 3) * 6), Math.sin(a) * (52 + (k % 3) * 6) - 2, 1 + (k % 4) * 0.25); }
    for (let k = 0; k < 10; k++) tree(s, -12 - (k % 2) * 3, 50 + k * 1.5, 1.1);
    // lake with a giant blanket (east of town)
    const lake = new T.Group(); lake.position.set(34, 0, 18); s.add(lake);
    const water = new T.Mesh(new T.CircleGeometry(12, 48), new T.MeshStandardMaterial({ color: '#13202c', roughness: 1 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.02; lake.add(water);
    const bg = new T.PlaneGeometry(22, 22, 44, 44); const bp = bg.attributes.position;
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), r = Math.hypot(x, y); bp.setZ(i, 0.18 * Math.sin(x * 0.9) * Math.cos(y * 0.7) - Math.max(0, r - 10) * 0.6); }
    bg.computeVertexNormals();
    const blanket = new T.Mesh(bg, new T.MeshStandardMaterial({ map: patchwork(), roughness: 0.95, side: T.DoubleSide })); blanket.rotation.x = -Math.PI / 2; blanket.position.y = 0.35; blanket.receiveShadow = true; blanket.castShadow = true; lake.add(blanket);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; lake.add(mesh(sbox(1.2, 0.5, 1.2, 0.2, 3), mat('#5a5f66', { roughness: 1 }), Math.cos(a) * 11.6, 0.2, Math.sin(a) * 11.6)); }
    const lakeSign = new T.Group(); lakeSign.position.set(-9.5, 0, 8.5); lakeSign.rotation.y = 0.7; lake.add(lakeSign);
    lakeSign.add(mesh(sbox(0.22, 2.0, 0.22, 0.04), mat('#3a2c22'), 0, 1.0, 0));
    const ls = new T.Mesh(new T.PlaneGeometry(2.2, 1.1), new T.MeshStandardMaterial({ map: signTex([['NO PEEKING', 150, 200], ['AT THE WATER', 110, 350]], '#e9dfc6', '#2b3a55'), roughness: 0.9 })); ls.position.set(0, 2.2, 0.08); lakeSign.add(ls); lakeSign.add(mesh(sbox(2.4, 1.3, 0.12, 0.03), mat('#3a2c22'), 0, 2.2, 0));
    lamp(s, 24, 10); lamp(s, 22, 26);
    const ducks = [];
    for (let k = 0; k < 4; k++) {
      const d = new T.Group(); d.add(mesh(sbox(0.6, 0.42, 0.8, 0.14, 3), mat('#efe9d8'), 0, 0.3, 0)); d.add(mesh(sbox(0.36, 0.36, 0.36, 0.12, 3), mat('#efe9d8'), 0, 0.62, 0.34));
      d.add(mesh(sbox(0.2, 0.08, 0.22, 0.03), mat('#e9a23a'), 0, 0.58, 0.6)); [-1, 1].forEach(sx => d.add(mesh(sbox(0.05, 0.08, 0.05, 0.01), mat('#111'), sx * 0.14, 0.7, 0.52)));
      d.position.set(-3 + k * 1.2, 0.5, -1 + (k % 2) * 1.1); lake.add(d); ducks.push(d);
    }
    // townsfolk + a few covered "shiny" things (lamp posts are matte, a statue in a sack)
    const folk = [0, 1, 2, 3, 4, 5].map(i => { const a = R_.makeAvatar(R_.folk(i + 2)); s.add(a); return a; });
    const statue = new T.Group(); statue.position.set(-3.2, 0, 2); s.add(statue);
    statue.add(mesh(sbox(1.6, 0.8, 1.6, 0.06), mat('#55525e'), 0, 0.4, 0));
    statue.add(mesh(sbox(1.3, 2.4, 1.1, 0.4, 4), mat('#8a7b62', { roughness: 1 }), 0, 2.0, 0));
    statue.add(mesh(sbox(1.4, 0.12, 1.2, 0.05), mat('#5a3e2a'), 0, 1.5, 0));
    Object.assign(s.userData, { houses, hourHand: hh, minHand: mh, towerLamp, gate, lake, blanket, ducks, folk, clockFace: face });
    return s;
  }
  const R_ = window.Rig;

  // ---------- Arlo's house (bedroom corner + kitchen table, one room) ----------
  function home() {
    const s = new T.Scene(); sky(s, 'indoor'); s.background = new T.Color('#120f14');
    const fl = new T.Mesh(new T.PlaneGeometry(14, 12), new T.MeshStandardMaterial({ map: planks([3, 3]), roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl);
    const wallM = new T.MeshStandardMaterial({ color: '#7d6a7a', roughness: 0.95 });
    const back = new T.Mesh(new T.PlaneGeometry(14, 6), wallM); back.position.set(0, 3, -5); back.receiveShadow = true; s.add(back);
    const left = new T.Mesh(new T.PlaneGeometry(12, 6), wallM); left.rotation.y = Math.PI / 2; left.position.set(-7, 3, 1); s.add(left);
    const right = new T.Mesh(new T.PlaneGeometry(12, 6), wallM); right.rotation.y = -Math.PI / 2; right.position.set(7, 3, 1); s.add(right);
    const ceil = new T.Mesh(new T.PlaneGeometry(14, 12), mat('#4a3f48')); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 6, 1); s.add(ceil);
    for (let x = -6; x <= 6; x += 3) s.add(mesh(sbox(0.3, 0.3, 12, 0.04), mat('#3b2a20'), x, 5.85, 1));
    // attic hatch in the ceiling
    const hatch = mesh(sbox(1.6, 0.08, 1.6, 0.02), mat('#5b4030'), -3.5, 5.96, -1.5); s.add(hatch);
    const hatchGlow = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ color: new T.Color('#9fd8ff').multiplyScalar(2.2), transparent: true, opacity: 0 }));
    hatchGlow.rotation.x = Math.PI / 2; hatchGlow.position.set(-3.5, 5.9, -1.5); s.add(hatchGlow);
    // frosted window (moonlight)
    const win = new T.Mesh(new T.PlaneGeometry(1.8, 1.6), new T.MeshStandardMaterial({ map: frost(false), emissive: '#ffffff', emissiveMap: frost(false), emissiveIntensity: 1.2 }));
    win.position.set(-2, 3.4, -4.98); s.add(win); s.add(mesh(sbox(2.0, 1.8, 0.1, 0.03), mat('#2b2524'), -2, 3.4, -5.0));
    const moonIn = new T.SpotLight('#a9c8ff', 2.5, 16, 0.6, 0.6, 1.5); moonIn.position.set(-2, 3.6, -4.6); moonIn.target.position.set(-1, 0, 1); moonIn.castShadow = true; moonIn.shadow.mapSize.set(1024, 1024); s.add(moonIn); s.add(moonIn.target);
    // bed (left)
    const bed = new T.Group(); bed.position.set(-4.6, 0, -2.6); s.add(bed);
    bed.add(mesh(sbox(2.4, 0.6, 4.0, 0.08), mat('#4a3426'), 0, 0.4, 0));
    bed.add(mesh(sbox(2.3, 0.35, 3.9, 0.15), mat('#e8e1d2'), 0, 0.85, 0));
    bed.add(mesh(sbox(2.32, 0.22, 2.6, 0.12), mat('#3f6f8f'), 0, 1.0, 0.65));
    bed.add(mesh(sbox(1.4, 0.3, 0.8, 0.14), mat('#f2eee4'), 0, 1.15, -1.45));
    bed.add(mesh(sbox(2.5, 1.6, 0.25, 0.06), mat('#4a3426'), 0, 1.1, -2.0));
    // kitchen (right): table + stew + wooden spoon
    const kit = new T.Group(); kit.position.set(3.4, 0, -0.5); s.add(kit);
    kit.add(mesh(sbox(3.2, 0.16, 2.0, 0.04), mat('#8a5f3c'), 0, 1.6, 0));
    [[-1.4, -0.8], [1.4, -0.8], [-1.4, 0.8], [1.4, 0.8]].forEach(([x, z]) => kit.add(mesh(sbox(0.16, 1.6, 0.16, 0.03), mat('#6e4b2f'), x, 0.8, z)));
    const bowl = new T.Mesh(new T.CylinderGeometry(0.42, 0.3, 0.28, 24), mat('#c7b9a3', { roughness: 0.95 })); bowl.position.set(-0.4, 1.82, 0.3); kit.add(bowl);
    const stew = new T.Mesh(new T.CircleGeometry(0.38, 24), mat('#8a4a2a', { roughness: 0.6 })); stew.rotation.x = -Math.PI / 2; stew.position.set(-0.4, 1.94, 0.3); kit.add(stew);
    const spoon = new T.Group(); spoon.position.set(-0.4, 2.05, 0.3); spoon.rotation.set(0.3, 0, -0.7); kit.add(spoon);
    spoon.add(mesh(sbox(0.08, 0.9, 0.06, 0.03), mat('#a5774a', { roughness: 1 }), 0, 0.45, 0)); spoon.add(mesh(sbox(0.26, 0.32, 0.1, 0.1, 3), mat('#a5774a', { roughness: 1 }), 0, 0.0, 0));
    const toaster = new T.Group(); toaster.position.set(0.9, 1.68, -0.3); kit.add(toaster);
    toaster.add(mesh(sbox(0.8, 0.5, 0.45, 0.1), mat('#b8bcc4', { roughness: 0.6 }), 0, 0.25, 0));
    const sock = mesh(sbox(0.86, 0.62, 0.5, 0.18, 3), mat('#c8463c', { roughness: 1 }), 0, 0.3, 0); toaster.add(sock);
    [0.12, 0.3, 0.48].forEach(y => toaster.add(mesh(sbox(0.88, 0.06, 0.52, 0.02), mat('#f2ead8', { roughness: 1 }), 0, y, 0)));
    const pend = new T.PointLight('#ffc07a', 2.4, 10, 2); pend.position.set(3.4, 4.2, -0.5); pend.castShadow = true; pend.shadow.mapSize.set(512, 512); s.add(pend);
    const shade = new T.Mesh(new T.ConeGeometry(0.6, 0.5, 16, 1, true), mat('#2b2a33')); shade.position.set(3.4, 4.6, -0.5); s.add(shade);
    const bulb = new T.Mesh(new T.SphereGeometry(0.16, 12, 8), new T.MeshBasicMaterial({ color: new T.Color('#ffd49a').multiplyScalar(5) })); bulb.position.set(3.4, 4.36, -0.5); s.add(bulb);
    // cupboard with a sack over something (the old mirror's empty hook)
    s.add(mesh(sbox(1.6, 3.2, 0.9, 0.06), mat('#5a4434'), 6.0, 1.6, -4.3));
    Object.assign(s.userData, { toaster, hatch, hatchGlow, bed, kit, spoon, pend, win, moonIn });
    return s;
  }

  // ---------- attic + the mirror ----------
  function atticRoom(opts = {}) { // returns a Group (so it can be built twice: real room + mirrored room)
    const g = new T.Group();
    const floor = new T.Mesh(new T.PlaneGeometry(10, 14), new T.MeshStandardMaterial({ map: planks([2, 3], '#5a3e2b'), roughness: 0.95 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
    const wm = mat('#4a3a33', { roughness: 1 });
    const roofM = new T.MeshStandardMaterial({ map: planks([2, 3], '#4a3628'), roughness: 1 });
    [-1, 1].forEach(sd => {
      const r = mesh(new T.BoxGeometry(5.44, 0.12, 14), roofM, sd * 1.6, 3.4, 0); r.rotation.z = -sd * 0.942; r.castShadow = false; g.add(r);
      g.add(mesh(sbox(0.2, 1.2, 14, 0.02), wm, sd * 3.2, 0.6, 0));
      for (let z = -6; z <= 6; z += 2) { const b = mesh(sbox(5.2, 0.24, 0.24, 0.03), mat('#3a2a1f'), sd * 1.55, 3.33, z); b.rotation.z = -sd * 0.942; g.add(b); }
    });
    const endW = new T.Mesh(new T.PlaneGeometry(6.6, 5.8), wm); endW.position.set(0, 2.9, -7); g.add(endW);
    const endF = new T.Mesh(new T.PlaneGeometry(6.6, 5.8), wm); endF.position.set(0, 2.9, 7); endF.rotation.y = Math.PI; g.add(endF);
    for (let z = -6; z <= 6; z += 2) g.add(mesh(sbox(3.4, 0.2, 0.2, 0.03), mat('#3a2a1f'), 0, 4.1, z));
    // round frosted window at the far end
    const rw = new T.Mesh(new T.CircleGeometry(0.8, 32), new T.MeshStandardMaterial({ map: frost(false), emissive: '#ffffff', emissiveMap: frost(false), emissiveIntensity: 1.6 })); rw.position.set(0, 4.3, -6.97); g.add(rw);
    // boxes, trunk, rocking chair, hatch
    [[-2.0, -4.5, 0.9], [-1.9, -3.4, 0.6], [2.0, -5.2, 1.0], [2.0, 3.8, 0.8], [-2.1, 5.2, 0.7]].forEach(([x, z, s]) => { const b = mesh(sbox(s * 1.2, s, s, 0.04), mat('#8a6a48', { roughness: 1 }), x, s / 2, z); b.rotation.y = x * 0.3; g.add(b); });
    g.add(mesh(sbox(1.4, 0.8, 0.9, 0.06), mat('#5b3b2a'), 1.9, 0.4, -2.6));
    const hatch = mesh(sbox(1.5, 0.06, 1.5, 0.02), mat('#2a1e16'), -1.2, 0.03, 4.2); g.add(hatch);
    const door = new T.Group(); door.position.set(-0.2, 0, 6.95); g.add(door);
    const dl = mesh(sbox(1.4, 2.6, 0.12, 0.03), mat('#3b2a1e'), -0.7, 1.3, 0); door.add(dl); door.rotation.y = opts.doorOpen ? -1.2 : 0;
    if (opts.doorOpen) { const dark = new T.Mesh(new T.PlaneGeometry(1.4, 2.6), new T.MeshBasicMaterial({ color: '#05060a' })); dark.position.set(-0.9, 1.3, 6.99); dark.rotation.y = Math.PI; g.add(dark); }
    g.userData.door = door;
    return g;
  }
  function attic() {
    const s = new T.Scene(); sky(s, 'indoor'); s.background = new T.Color('#07080c'); s.fog = new T.FogExp2('#0b0d14', 0.05);
    const room = atticRoom(); s.add(room);
    const amb = new T.PointLight('#8fb6ff', 0.8, 14, 2); amb.position.set(0, 4.3, -5.5); s.add(amb);
    const moonBeam = new T.SpotLight('#a9c8ff', 3.0, 18, 0.5, 0.7, 1.4); moonBeam.position.set(0, 4.3, -6.6); moonBeam.target.position.set(0, 0, 0); moonBeam.castShadow = true; moonBeam.shadow.mapSize.set(1024, 1024); s.add(moonBeam); s.add(moonBeam.target);
    const flash = new T.SpotLight('#fff1d6', 0, 14, 0.38, 0.5, 1.3); flash.castShadow = true; flash.shadow.mapSize.set(1024, 1024); s.add(flash); s.add(flash.target);
    const cone = new T.Mesh(new T.ConeGeometry(1.0, 4.5, 24, 1, true), new T.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0.0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
    s.add(cone);
    // --- the mirror: plane at z = 0 facing +z, centre x = 0 ---
    const MW = 1.9, MH = 3.4, MY = 1.95;
    const frame = new T.Group(); s.add(frame);
    const gold = mat('#c79a3e', { roughness: 0.4, metalness: 0.25 });
    frame.add(mesh(sbox(MW + 0.36, 0.22, 0.2, 0.06), gold, 0, MY + MH / 2 + 0.1, -0.06));
    frame.add(mesh(sbox(MW + 0.36, 0.22, 0.2, 0.06), gold, 0, MY - MH / 2 - 0.1, -0.06));
    [-1, 1].forEach(sd => frame.add(mesh(sbox(0.2, MH + 0.4, 0.2, 0.06), gold, sd * (MW / 2 + 0.08), MY, -0.06)));
    const crest = mesh(sbox(0.6, 0.5, 0.16, 0.2, 3), gold, 0, MY + MH / 2 + 0.42, -0.06); frame.add(crest);
    frame.add(mesh(sbox(MW + 0.2, MH + 0.2, 0.08, 0.02), mat('#1d1512'), 0, MY, -0.18));
    [-1, 1].forEach(sd => { const l = mesh(sbox(0.14, 0.4, 0.9, 0.04), gold, sd * 0.6, 0.2, -0.3); frame.add(l); });
    // stencil mask (marks the glass), mirrored world (drawn only inside), glass depth writer, sheen
    const glassGeo = new T.PlaneGeometry(MW, MH);
    const mask = new T.Mesh(glassGeo, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: T.AlwaysStencilFunc, stencilZPass: T.ReplaceStencilOp }));
    mask.position.set(0, MY, 0); mask.renderOrder = 0; s.add(mask);
    const mirrorWorld = new T.Group(); mirrorWorld.scale.set(1, 1, -1); s.add(mirrorWorld);
    const mroom = atticRoom({ doorOpen: true }); mirrorWorld.add(mroom);
    const refl = R_.makeAvatar(R_.CAST.arlo); mirrorWorld.add(refl);
    const gp = R_.makeAvatar(R_.CAST.grandpa); gp.position.set(-1.85, 0, 5.4); gp.rotation.y = Math.PI - 0.35; mirrorWorld.add(gp);   // hidden in the reflection
    const mFlash = new T.SpotLight('#fff1d6', 0, 14, 0.38, 0.5, 1.3); s.add(mFlash); s.add(mFlash.target);
    const clip = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const clones = new Map();
    mirrorWorld.traverse(o => {
      if (!o.isMesh) return; o.renderOrder = 1; o.castShadow = false;
      const fix = m => { if (!clones.has(m)) { const c = m.clone(); Object.assign(c, { stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc, stencilFail: T.KeepStencilOp, stencilZFail: T.KeepStencilOp, stencilZPass: T.KeepStencilOp, clippingPlanes: clip }); clones.set(m, c); } return clones.get(m); };
      o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material);
    });
    const depthW = new T.Mesh(glassGeo, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: true })); depthW.position.set(0, MY, 0.001); depthW.renderOrder = 2; s.add(depthW);
    const sheenTex = canvasTex(256, 512, (gg, w, h) => { const gr = gg.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(190,220,255,0.10)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.55, 'rgba(220,235,255,0.14)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.0)'); gr.addColorStop(1, 'rgba(160,190,230,0.12)'); gg.fillStyle = gr; gg.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { gg.fillStyle = `rgba(255,255,255,${rnd() * 0.12})`; gg.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2); } }, [1, 1], false);
    const sheen = new T.Mesh(glassGeo, new T.MeshBasicMaterial({ map: sheenTex, transparent: true, depthWrite: false, color: '#ffffff' })); sheen.position.set(0, MY, 0.004); sheen.renderOrder = 4; s.add(sheen);
    const RIPTEX = canvasTex(256, 256, (gg) => { for (let r = 20; r < 128; r += 22) { gg.strokeStyle = `rgba(170,235,255,${0.9 - r / 160})`; gg.lineWidth = 7; gg.beginPath(); gg.arc(128, 128, r, 0, 7); gg.stroke(); } }, [1, 1], false);
    const ripple = new T.Mesh(new T.PlaneGeometry(1.2, 1.2), new T.MeshBasicMaterial({ map: RIPTEX, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, color: new T.Color('#bfefff').multiplyScalar(1.6) }));
    ripple.position.set(0, MY, 0.006); ripple.renderOrder = 5; s.add(ripple);
    // the sheet over the mirror
    const shg = new T.PlaneGeometry(2.4, 3.4, 24, 32); const sheetBase = shg.attributes.position.array.slice();
    const sheet = new T.Mesh(shg, new T.MeshStandardMaterial({ color: '#d8d2c4', roughness: 1, side: T.DoubleSide })); sheet.castShadow = true; sheet.renderOrder = 3; s.add(sheet);
    function drapeSheet(k, t) { // k: 0 on the mirror -> 1 slid off to the floor behind
      const p = shg.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = sheetBase[i * 3], y = sheetBase[i * 3 + 1];
        const v = (y + 1.7) / 3.4; // 0 bottom .. 1 top
        const wob = Math.sin(x * 4 + t * 3) * 0.03 + Math.sin(y * 3 - t * 2) * 0.03;
        let X = x * (1 + 0.08 * (1 - v)), Y = MY + y * 0.95 - k * 3.2 * (0.6 + v * 0.4), Z = 0.28 + (1 - v) * 0.25 + wob + Math.abs(x) * 0.12;
        if (Y < 0.03) { Z += (0.03 - Y) * 0.9; Y = 0.03 + Math.abs(Math.sin(x * 5 + y)) * 0.05; }
        p.setXYZ(i, X, Y, Z - k * 0.4 * v);
      }
      p.needsUpdate = true; shg.computeVertexNormals();
    }
    drapeSheet(0, 0);
    const arlo = R_.makeAvatar(R_.CAST.arlo); s.add(arlo);
    s.traverse(o => { if (o.isMesh && o.renderOrder === 0 && o !== mask && !mirrorWorld.getObjectById(o.id)) o.renderOrder = 3; });
    Object.assign(s.userData, { ripple, sheen, arlo, refl, gp, mirrorWorld, mask, sheet, drapeSheet, flash, mFlash, cone, moonBeam, amb, MY, MH, MW, frame, crest, room, mroom });
    return s;
  }

  window.World = { town, home, attic, canvasTex, signTex, frost };
})();
