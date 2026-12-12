// One Wish — sets. ONE source for every location in this series. Requires THREE + rig.js.
(function () {
  const T = THREE;
  const tex = (w, h, draw, rx = 1, ry = 1) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  };
  let rs = 5; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;

  function brickTex(base = '#9c8a74', mortar = '#5e5246', moss = true, rx = 1, ry = 1) {
    return tex(256, 256, (g, w, h) => {
      g.fillStyle = mortar; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) {
        const x = c * 64 + (r % 2) * 32 + 3, y = r * 32 + 3, v = (rnd() - 0.5) * 30;
        const col = new T.Color(base); col.offsetHSL(0, 0, v / 255); g.fillStyle = '#' + col.getHexString(); g.fillRect(x, y, 58, 26);
        if (moss && rnd() < 0.25) { g.fillStyle = 'rgba(90,140,60,0.65)'; g.beginPath(); g.ellipse(x + rnd() * 58, y + 22, 18, 7, 0, 0, 7); g.fill(); }
      }
    }, rx, ry);
  }
  const cobbleTex = () => tex(256, 256, (g, w, h) => {
    g.fillStyle = '#6f6458'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const c = new T.Color('#b9a68c'); c.offsetHSL(0, 0, (rnd() - 0.5) * 0.12); g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 14 + rnd() * 8, 10 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); }
  }, 14, 14);
  const woodTex = (c = '#a8764a', rx = 4, ry = 4) => tex(128, 128, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(60,30,10,0.25)'; g.fillRect(0, i * 16, w, 2); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(60,30,10,0.12)'; g.fillRect(rnd() * w, i * 16 + 4 + rnd() * 8, 20 + rnd() * 30, 1.5); } }
  }, rx, ry);
  const tileTex = (a, b, rx, ry) => tex(128, 128, (g, w, h) => { for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 32, y * 32, 32, 32); } g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 2; for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } }, rx, ry);
  const wallpaperTex = () => tex(128, 128, (g, w, h) => { g.fillStyle = '#7fb3a8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,248,220,0.35)'; for (let i = 0; i < 4; i++) g.fillRect(i * 32 + 12, 0, 8, h); }, 6, 3);

  function signTex(lines, bg = '#f3e2bf', fg = '#7a2318', w = 512, h = 256, border = '#4a2a14') {
    return tex(w, h, (g) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach((l, i) => { g.font = `900 ${l.s}px Nunito`; g.fillText(l.t, w / 2, h * (i + 1) / (lines.length + 1)); });
    });
  }

  function lights(scene, mode) {
    const P = {
      golden: { sky: '#f4a35e', fog: '#eea56f', hemi: ['#ffe0b0', '#5a4434', 0.55], sun: ['#ffc77a', 2.0, [-12, 14, 10]] },
      dusk: { sky: '#6c5a8a', fog: '#7a628a', hemi: ['#c8a6d6', '#3a2e3e', 0.7], sun: ['#ff9d6b', 1.1, [-14, 8, 6]] },
      night: { sky: '#101a33', fog: '#13203d', hemi: ['#6f86c8', '#141018', 0.45], sun: ['#9fb6ff', 0.7, [10, 16, 8]] },
      day: { sky: '#9fd3f5', fog: '#c8e4f6', hemi: ['#fff6e8', '#6a5640', 0.6], sun: ['#fff0d8', 1.4, [6, 10, 8]] },
      morning: { sky: '#bcd8ea', fog: '#d4e0e8', hemi: ['#e8f2ff', '#5a5060', 0.5], sun: ['#fff1d0', 1.8, [8, 6, 4]] },
    }[mode];
    scene.background = new T.Color(P.sky); scene.fog = new T.Fog(P.fog, 18, 60);
    scene.add(new T.HemisphereLight(P.hemi[0], P.hemi[1], P.hemi[2]));
    const sun = new T.DirectionalLight(P.sun[0], P.sun[1]); sun.position.set(...P.sun[2]); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -0.0008;
    scene.add(sun); scene.userData.sun = sun;
    return P;
  }

  function bulbString(scene, a, b, n, sag, colors) {
    const g = new T.Group();
    const pts = []; for (let i = 0; i <= n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * sag; pts.push(p); }
    const curve = new T.CatmullRomCurve3(pts);
    g.add(new T.Mesh(new T.TubeGeometry(curve, 30, 0.015, 4), mat('#2a2018')));
    for (let i = 1; i < n; i++) { const m = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshBasicMaterial({ color: colors[i % colors.length] })); m.position.copy(curve.getPoint(i / n)); m.position.y -= 0.08; g.add(m); }
    scene.add(g); return g;
  }

  function house(x, z, ry, i) {
    const g = new T.Group(), wall = ['#f1dfc0', '#e9c9a0', '#f4e9d4', '#e3b98f', '#efd6b8'][i % 5], roof = ['#b5362b', '#2a7f7a', '#c9562d', '#3d6f9e', '#8e3b5e'][i % 5];
    const h = 3.2 + (i % 3) * 0.9, w = 3.6 + (i % 2) * 0.8;
    g.add(mesh(sbox(w, h, 3.2, 0.08), mat(wall), 0, h / 2, 0));
    const r = new T.Mesh(new T.ConeGeometry(w * 0.78, 1.8, 4), mat(roof)); r.rotation.y = Math.PI / 4; r.position.y = h + 0.9; r.scale.z = 0.85; r.castShadow = true; g.add(r);
    const win = new T.MeshStandardMaterial({ color: '#ffd98a', emissive: '#ffb347', emissiveIntensity: 0.9 });
    [[-0.8, h * 0.62], [0.8, h * 0.62]].forEach(([wx, wy]) => { g.add(mesh(sbox(0.7, 0.8, 0.1, 0.03), win, wx, wy, 1.62)); g.add(mesh(sbox(0.86, 0.12, 0.16, 0.03), mat('#5a3a22'), wx, wy - 0.46, 1.64)); });
    g.add(mesh(sbox(0.9, 1.6, 0.1, 0.04), mat(['#7a3b22', '#2d5c7a', '#5d7a2d'][i % 3]), 0, 0.8, 1.62));
    g.position.set(x, 0, z); g.rotation.y = ry; g.userData.win = win; return g;
  }

  // The Big Well (exterior). Origin at plaza centre; rim top at y=1.2.
  function well(mode) {
    const g = new T.Group(), R = 2.2;
    const outer = new T.Mesh(new T.CylinderGeometry(R, R + 0.1, 1.2, 40, 1, true), new T.MeshStandardMaterial({ map: brickTex('#9c8a74', '#5e5246', true, 6, 1), roughness: 0.9 }));
    outer.position.y = 0.6; outer.castShadow = outer.receiveShadow = true; g.add(outer);
    const inner = new T.Mesh(new T.CylinderGeometry(R - 0.25, R - 0.25, 30, 40, 1, true), new T.MeshStandardMaterial({ map: brickTex('#6b5f52', '#2e2822', true, 6, 15), side: T.BackSide, roughness: 1 }));
    inner.position.y = 1.2 - 15; g.add(inner);
    const rim = new T.Mesh(new T.TorusGeometry(R - 0.12, 0.2, 10, 48), mat('#b8a993', { roughness: 0.85 })); rim.rotation.x = Math.PI / 2; rim.position.y = 1.22; rim.castShadow = true; g.add(rim);
    const dark = new T.Mesh(new T.CircleGeometry(R - 0.26, 40), new T.MeshBasicMaterial({ color: '#05070c' })); dark.rotation.x = -Math.PI / 2; dark.position.y = -6; g.add(dark);
    // roof frame
    const wood = mat('#6b4226');
    [-1, 1].forEach(s => g.add(mesh(sbox(0.26, 3.4, 0.26, 0.05), wood, s * (R - 0.05), 2.4, 0)));
    g.add(mesh(sbox(R * 2 + 0.6, 0.22, 0.26, 0.05), wood, 0, 3.6, 0));
    [-1, 1].forEach(s => { const r = mesh(sbox(R * 2 + 1.2, 0.18, 2.0, 0.04), mat('#9e3a2c'), 0, 4.15, s * 0.8); r.rotation.x = s * 0.55; g.add(r); });
    const crank = mesh(sbox(0.16, 0.16, 0.6, 0.03), wood, R + 0.3, 2.9, 0); g.add(crank);
    const bucket = new T.Mesh(new T.CylinderGeometry(0.32, 0.26, 0.5, 14), mat('#8a6a46')); bucket.position.set(1.1, 1.62, 1.0); bucket.castShadow = true; g.add(bucket);
    const sign = new T.Mesh(new T.PlaneGeometry(2.6, 0.75), new T.MeshStandardMaterial({ map: signTex([{ t: 'BIG WELL', s: 140 }], '#f3e2bf', '#7a2318', 512, 148) }));
    sign.position.set(0, 4.65, 1.05); sign.rotation.x = -0.25; g.add(sign);
    // warning sign on a post
    const post = new T.Group(); post.position.set(-2.9, 0, 1.6); post.rotation.y = 0.35;
    post.add(mesh(sbox(0.16, 2.0, 0.16, 0.03), wood, 0, 1.0, 0));
    const ws = new T.Mesh(new T.PlaneGeometry(1.7, 1.0), new T.MeshStandardMaterial({ map: signTex([{ t: 'NO PEEKING.', s: 92 }, { t: 'NOT EVEN', s: 60 }, { t: 'A LITTLE.', s: 60 }], '#f6e7c8', '#8a1f16', 512, 300) }));
    ws.position.set(0, 1.85, 0.1); ws.castShadow = true; post.add(ws);
    const board = mesh(sbox(1.8, 1.1, 0.06, 0.02), wood, 0, 1.85, 0.05); post.add(board);
    g.add(post); g.userData = { R, post, sign: ws, bucket };
    return g;
  }

  function plaza(mode = 'golden') {
    const s = new T.Scene(); const P = lights(s, mode);
    const ground = new T.Mesh(new T.CircleGeometry(40, 48), new T.MeshStandardMaterial({ map: cobbleTex(), roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
    const w = well(mode); s.add(w);
    const houses = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = 15 + (i % 2) * 1.5; const h = house(Math.sin(a) * r, Math.cos(a) * r, a + Math.PI, i); s.add(h); houses.push(h); }
    // hills behind
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const m = new T.Mesh(new T.SphereGeometry(10, 16, 10), mat(mode === 'night' ? '#203a2c' : '#6f9e4f')); m.position.set(Math.sin(a) * 34, -4, Math.cos(a) * 34); m.scale.y = 0.7; s.add(m); }
    const cols = ['#ffd27a', '#ff8a6a', '#8fe0ff', '#ffe9a8', '#b3ff8a'];
    houses.forEach((h, i) => { if (i % 2 === 0) bulbString(s, new T.Vector3(0, 4.0, 0), new T.Vector3(h.position.x * 0.75, 3.6, h.position.z * 0.75), 14, 0.9, cols); });
    // lanterns
    const lan = new T.MeshStandardMaterial({ color: '#ffcf7a', emissive: '#ff9f3a', emissiveIntensity: mode === 'golden' ? 0.6 : 1.4 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; s.add(mesh(sbox(0.12, 2.6, 0.12, 0.03), mat('#2a2018'), Math.sin(a) * 7, 1.3, Math.cos(a) * 7)); s.add(mesh(sbox(0.42, 0.55, 0.42, 0.08), lan, Math.sin(a) * 7, 2.8, Math.cos(a) * 7)); }
    if (mode !== 'golden') { const pl = new T.PointLight('#ffb460', mode === 'night' ? 1.6 : 1.0, 14, 2); pl.position.set(0, 3.2, 2); s.add(pl); }
    if (mode === 'night') { const moon = new T.Mesh(new T.CircleGeometry(2.2, 32), new T.MeshBasicMaterial({ color: '#fdf3d0', fog: false })); moon.position.set(-14, 22, -30); moon.lookAt(0, 0, 0); s.add(moon); }
    s.userData.well = w; s.userData.houses = houses; return s;
  }

  // Inside the well shaft. y=0 at the rim; water at y=-WATER.
  function shaft() {
    const s = new T.Scene(); s.background = new T.Color('#02040a'); s.fog = new T.Fog('#030509', 6, 34);
    const R = 2.0, H = 44, WATER = 40;
    const wall = new T.Mesh(new T.CylinderGeometry(R, R, H, 48, 1, true), new T.MeshStandardMaterial({ map: brickTex('#8a7a66', '#3a3128', true, 7, 22), side: T.BackSide, roughness: 1 }));
    wall.position.y = -H / 2 + 2; s.add(wall);
    s.add(new T.HemisphereLight('#ffd9a0', '#0a0a14', 0.55));
    const top = new T.PointLight('#ffc070', 3.0, 30, 1.4); top.position.set(0, 1.5, 0); s.add(top);
    const sky = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshBasicMaterial({ color: '#ffc58a', fog: false })); sky.rotation.x = Math.PI / 2; sky.position.y = 2.0; s.add(sky);
    const rippleCv = document.createElement('canvas'); rippleCv.width = rippleCv.height = 256; const rippleTex = new T.CanvasTexture(rippleCv);
    const water = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshBasicMaterial({ map: rippleTex, fog: false })); water.rotation.x = -Math.PI / 2; water.position.y = -WATER; s.add(water);
    const drawRipple = (k, glow = 0.2) => { const g = rippleCv.getContext('2d'); g.fillStyle = '#04060d'; g.fillRect(0, 0, 256, 256); g.fillStyle = `rgba(80,140,220,${glow})`; g.beginPath(); g.arc(128, 128, 90, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { const r = ((k + i * 0.33) % 1) * 120; g.strokeStyle = `rgba(170,220,255,${(1 - (k + i * 0.33) % 1) * 0.9 * (k > 0 ? 1 : 0)})`; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } rippleTex.needsUpdate = true; };
    drawRipple(0);
    // drifting wish papers
    const papers = []; const pm = new T.MeshStandardMaterial({ color: '#f6efe0', side: T.DoubleSide, emissive: '#3a2a10', emissiveIntensity: 0.2 });
    for (let i = 0; i < 26; i++) { const p = new T.Mesh(new T.PlaneGeometry(0.28, 0.2), pm); p.userData = { a: rnd() * 7, r: 0.4 + rnd() * 1.3, y0: -rnd() * 30, sp: 0.6 + rnd() * 0.8 }; s.add(p); papers.push(p); }
    // a shadowy hand gripping the bricks (shot 19)
    const hand = new T.Group(); const hm = mat('#121014', { roughness: 0.9 });
    hand.add(mesh(sbox(0.42, 0.4, 0.2, 0.08), hm, 0, 0, 0)); for (let i = 0; i < 4; i++) hand.add(mesh(sbox(0.09, 0.26, 0.12, 0.04), hm, -0.15 + i * 0.1, 0.26, 0.04));
    hand.add(mesh(sbox(0.3, 0.9, 0.22, 0.08), hm, 0, -0.6, -0.02)); hand.visible = false; s.add(hand);
    s.userData = { R, WATER, papers, drawRipple, hand, top };
    return s;
  }

  function bedroom(mode = 'day') {
    const s = new T.Scene(); lights(s, mode === 'night' ? 'night' : mode === 'morning' ? 'morning' : 'day');
    s.fog = new T.Fog(s.background, 30, 80);
    const room = new T.Group(); s.add(room);
    const W = 7, D = 7, H = 4;
    const floor = new T.Mesh(new T.PlaneGeometry(W, D), new T.MeshStandardMaterial({ map: woodTex('#b07a4c', 5, 5), roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; room.add(floor);
    const wm = new T.MeshStandardMaterial({ map: wallpaperTex(), roughness: 0.9 });
    const back = new T.Mesh(new T.PlaneGeometry(W, H), wm); back.position.set(0, H / 2, -D / 2); back.receiveShadow = true; room.add(back);
    const left = new T.Mesh(new T.PlaneGeometry(D, H), wm); left.rotation.y = Math.PI / 2; left.position.set(-W / 2, H / 2, 0); left.receiveShadow = true; room.add(left);
    const right = new T.Mesh(new T.PlaneGeometry(D, H), wm); right.rotation.y = -Math.PI / 2; right.position.set(W / 2, H / 2, 0); room.add(right);
    const ceil = new T.Mesh(new T.PlaneGeometry(W, D), mat('#f3ead8')); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; room.add(ceil);
    // window on left wall
    const skyCol = { day: '#a9dcff', night: '#1a2a55', morning: '#ffe7c2' }[mode];
    const win = new T.Mesh(new T.PlaneGeometry(1.8, 1.5), new T.MeshBasicMaterial({ color: skyCol })); win.rotation.y = Math.PI / 2; win.position.set(-W / 2 + 0.02, 2.3, -0.6); room.add(win);
    [[0, 0.8, 1.9, 0.12], [0, -0.8, 1.9, 0.12], [0.92, 0, 0.12, 1.7], [-0.92, 0, 0.12, 1.7], [0, 0, 0.08, 1.6]].forEach(([z, y, w, h]) => { const f = mesh(sbox(0.12, h, w, 0.02), mat('#f4efe4'), -W / 2 + 0.06, 2.3 + y, -0.6 + z); room.add(f); });
    if (mode === 'morning') { const sun = s.userData.sun; sun.position.set(-12, 6, -1); sun.target.position.set(0, 0, 0); s.add(sun.target); }
    // bed (against back wall, right side)
    const bed = new T.Group(); bed.position.set(1.4, 0, -1.6); room.add(bed);
    bed.add(mesh(sbox(2.4, 0.5, 3.6, 0.06), mat('#8a5a34'), 0, 0.3, 0));
    bed.add(mesh(sbox(2.3, 0.35, 3.4, 0.12), mat('#f6f1e6'), 0, 0.72, 0));
    bed.add(mesh(sbox(2.42, 1.4, 0.2, 0.06), mat('#8a5a34'), 0, 0.75, -1.8));
    const blanket = mesh(sbox(2.36, 0.18, 2.3, 0.12), mat('#3f6fb0'), 0, 0.92, 0.55); bed.add(blanket);
    const pillow = mesh(sbox(1.3, 0.28, 0.8, 0.14), mat('#ffffff'), 0, 1.0, -1.15); bed.add(pillow);
    // nightstand + clock
    const ns = new T.Group(); ns.position.set(-0.3, 0, -2.6); room.add(ns);
    ns.add(mesh(sbox(0.9, 0.9, 0.8, 0.05), mat('#9b6b3f'), 0, 0.45, 0));
    const clockCv = document.createElement('canvas'); clockCv.width = 256; clockCv.height = 128; const clockTex = new T.CanvasTexture(clockCv); clockTex.encoding = T.sRGBEncoding;
    const clock = new T.Group(); clock.position.set(0, 1.08, 0.05); ns.add(clock);
    clock.add(mesh(sbox(0.62, 0.34, 0.26, 0.06), mat('#22252b'), 0, 0, 0));
    const face = new T.Mesh(new T.PlaneGeometry(0.52, 0.24), new T.MeshBasicMaterial({ map: clockTex })); face.position.z = 0.135; clock.add(face);
    const drawClock = (txt) => { const g = clockCv.getContext('2d'); g.fillStyle = '#0b0c10'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff3b30'; g.font = '900 78px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff3b30'; g.shadowBlur = 14; g.fillText(txt, 128, 68); clockTex.needsUpdate = true; };
    drawClock('7:58');
    // desk with lamp (front-left)
    const desk = new T.Group(); desk.position.set(-2.2, 0, 1.2); desk.rotation.y = Math.PI / 2; room.add(desk);
    desk.add(mesh(sbox(2.2, 0.12, 1.1, 0.03), new T.MeshStandardMaterial({ map: woodTex('#c08a58', 2, 1) }), 0, 1.0, 0));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => desk.add(mesh(sbox(0.1, 1.0, 0.1, 0.02), mat('#7a5230'), x * 1.0, 0.5, z * 0.45)));
    const lampM = new T.MeshStandardMaterial({ color: '#ffe3a0', emissive: '#ffb84a', emissiveIntensity: 1.2 });
    desk.add(mesh(sbox(0.3, 0.06, 0.3, 0.03), mat('#2f5d50'), 0.7, 1.09, -0.25)); desk.add(mesh(sbox(0.05, 0.5, 0.05, 0.01), mat('#2f5d50'), 0.7, 1.35, -0.25));
    const shade = new T.Mesh(new T.ConeGeometry(0.22, 0.26, 16, 1, true), lampM); shade.position.set(0.7, 1.66, -0.2); desk.add(shade);
    const lampL = new T.PointLight('#ffc070', 1.2, 6, 2); lampL.position.set(0.7, 1.5, -0.1); desk.add(lampL);
    // calendar on back wall
    const cal = new T.Mesh(new T.PlaneGeometry(1.0, 1.25), new T.MeshStandardMaterial({ map: tex(256, 320, (g) => {
      g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#c8312a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#fff'; g.font = '900 44px Nunito'; g.textAlign = 'center'; g.fillText('MARCH', 128, 48);
      g.fillStyle = '#333'; g.font = '700 22px Nunito'; for (let i = 0; i < 28; i++) g.fillText(String(i + 1), 26 + (i % 7) * 34, 104 + Math.floor(i / 7) * 52);
      g.strokeStyle = '#d0201a'; g.lineWidth = 6; g.beginPath(); g.ellipse(26 + 4 * 34, 98 + 2 * 52, 24, 22, 0.2, 0, 7); g.stroke();
      g.fillStyle = '#d0201a'; g.font = '900 34px Nunito'; g.fillText('12!', 26 + 4 * 34, 70 + 2 * 52 + 70);
    }) })); cal.position.set(-1.2, 2.3, -D / 2 + 0.02); room.add(cal);
    // poster + shelf for life
    const shelf = mesh(sbox(1.4, 0.08, 0.3, 0.02), mat('#8a5a34'), 2.3, 2.7, -D / 2 + 0.18); room.add(shelf);
    ['#e76f51', '#2a9d8f', '#e9c46a', '#577590'].forEach((c, i) => room.add(mesh(sbox(0.16, 0.4, 0.26, 0.02), mat(c), 1.8 + i * 0.22, 2.95, -D / 2 + 0.2)));
    const rug = new T.Mesh(new T.CircleGeometry(1.4, 32), mat('#d9714e')); rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.01, 1.2); rug.receiveShadow = true; room.add(rug);
    if (mode === 'night') { const amb = new T.PointLight('#5f7cff', 0.4, 12); amb.position.set(-2.5, 2.5, -0.6); s.add(amb); }
    s.userData = { bed, pillow, blanket, desk, clock, drawClock, lampL, cal, win, ns };
    return s;
  }

  function bathroom() {
    const s = new T.Scene(); lights(s, 'day'); s.fog = null; s.background = new T.Color('#f4e6e9');
    const W = 4.4, D = 4.4, H = 3.4;
    const fl = new T.Mesh(new T.PlaneGeometry(W, D), new T.MeshStandardMaterial({ map: tileTex('#f6d6dc', '#ffffff', 6, 6) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl);
    const wt = new T.MeshStandardMaterial({ map: tileTex('#bfe6dd', '#e8f7f3', 8, 6) });
    const b = new T.Mesh(new T.PlaneGeometry(W, H), wt); b.position.set(0, H / 2, -D / 2); b.receiveShadow = true; s.add(b);
    const l = new T.Mesh(new T.PlaneGeometry(D, H), wt); l.rotation.y = Math.PI / 2; l.position.set(-W / 2, H / 2, 0); l.receiveShadow = true; s.add(l);
    const r = new T.Mesh(new T.PlaneGeometry(D, H), wt); r.rotation.y = -Math.PI / 2; r.position.set(W / 2, H / 2, 0); s.add(r);
    const tub = new T.Group(); tub.position.set(-0.2, 0, -1.0); s.add(tub);
    const tm = mat('#ffffff', { roughness: 0.25 });
    tub.add(mesh(sbox(3.4, 0.2, 1.9, 0.06), tm, 0, 0.1, 0));
    tub.add(mesh(sbox(3.4, 0.9, 0.16, 0.06), tm, 0, 0.55, 0.88)); tub.add(mesh(sbox(3.4, 0.9, 0.16, 0.06), tm, 0, 0.55, -0.88));
    tub.add(mesh(sbox(0.16, 0.9, 1.9, 0.06), tm, 1.62, 0.55, 0)); tub.add(mesh(sbox(0.16, 0.9, 1.9, 0.06), tm, -1.62, 0.55, 0));
    const horse = Rig.makeHorse(); horse.rotation.y = -Math.PI / 2 + 0.25; horse.position.set(0, 0.2, 0); horse.scale.setScalar(0.92); tub.add(horse);
    // shower rod + curtain (wavy)
    tub.add(mesh(sbox(3.6, 0.06, 0.06, 0.02), mat('#c0c4c8', { metalness: 0.6, roughness: 0.3 }), 0, 3.0, 0.95));
    const cg = new T.PlaneGeometry(1.4, 2.4, 24, 1); const cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 14) * 0.06); cg.computeVertexNormals();
    const curtain = new T.Mesh(cg, new T.MeshStandardMaterial({ map: tex(128, 128, (g) => { g.fillStyle = '#ffe28a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(i * 22 + 10, j * 22 + 10, 5, 0, 7); g.fill(); } }, 2, 3), side: T.DoubleSide }));
    curtain.position.set(1.1, 1.8, 0.95); tub.add(curtain);
    // sink + mirror on right
    s.add(mesh(sbox(1.0, 0.2, 0.7, 0.08), tm, 1.7, 1.0, 0.6)); s.add(mesh(sbox(0.2, 1.0, 0.2, 0.05), tm, 1.7, 0.5, 0.6));
    const mirror = new T.Mesh(new T.PlaneGeometry(0.9, 1.0), mat('#d6eef0', { metalness: 0.5, roughness: 0.1 })); mirror.rotation.y = -Math.PI / 2; mirror.position.set(W / 2 - 0.02, 2.0, 0.6); s.add(mirror);
    const bulb = new T.PointLight('#fff0d0', 0.8, 10); bulb.position.set(0, 3.0, 0.5); s.add(bulb);
    s.userData = { horse, curtain, tub };
    return s;
  }

  // A sheet of paper whose canvas can be redrawn: state = blank | scribble(k) | crossed | cursive(k) | run(k)
  function paper(w = 1.0, h = 1.3) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 666; const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8;
    const geo = new T.PlaneGeometry(w, h, 8, 8); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3.1) * 0.02 + Math.cos(p.getY(i) * 2.3) * 0.015); geo.computeVertexNormals();
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, roughness: 0.85 })); m.castShadow = true;
    const fold = () => { const g = cv.getContext('2d'); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 512, 666); g.strokeStyle = 'rgba(120,100,70,0.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 333); g.lineTo(512, 333); g.moveTo(256, 0); g.lineTo(256, 666); g.stroke(); g.strokeStyle = 'rgba(80,120,200,0.18)'; for (let y = 90; y < 666; y += 48) { g.beginPath(); g.moveTo(30, y); g.lineTo(482, y); g.stroke(); } return g; };
    let rr = 3; const r2 = () => (rr = (rr * 48271) % 2147483647) / 2147483647;
    const scribbleLine = (g, x0, y, len, k, col = '#2b2b33', lw = 5) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); const n = Math.floor(len / 10 * k); for (let i = 0; i < n; i++) { const x = x0 + i * 10; g.lineTo(x + 5, y - 14 * Math.abs(Math.sin(i * 1.7 + y))); g.lineTo(x + 10, y + 2 * Math.sin(i)); } g.stroke(); };
    function draw(state, k = 1) {
      rr = 3; const g = fold();
      if (state === 'blank') { tx.needsUpdate = true; return; }
      const lines = [[50, 150, 380], [50, 210, 300], [50, 270, 340]];
      if (state === 'scribble') { let left = k * 3; lines.forEach(([x, y, l]) => { const kk = Math.max(0, Math.min(1, left)); left -= 1; if (kk > 0) scribbleLine(g, x, y, l, kk); }); tx.needsUpdate = true; return; }
      lines.forEach(([x, y, l]) => scribbleLine(g, x, y, l, 1));
      // heavy cross-out (another hand)
      const ck = state === 'crossed' ? k : 1;
      g.strokeStyle = '#0c0a10'; g.lineWidth = 16; g.lineCap = 'round';
      for (let i = 0; i < Math.floor(9 * ck); i++) { g.beginPath(); g.moveTo(30 + r2() * 30, 120 + i * 18); g.lineTo(470 - r2() * 30, 140 + i * 18 + r2() * 20); g.stroke(); }
      if (state === 'cursive' || state === 'run') {
        const cvk = state === 'cursive' ? k : 1;
        g.strokeStyle = '#3a1f6b'; g.lineWidth = 6; g.beginPath();
        for (let i = 0; i < 60 * cvk; i++) { const x = 60 + i * 6.5, y = 400 + Math.sin(i * 0.9) * 16 + Math.sin(i * 0.31) * 6; i ? g.lineTo(x, y) : g.moveTo(x, y); if (i % 9 === 8) { g.stroke(); g.beginPath(); g.moveTo(x + 6, y); } }
        g.stroke();
      }
      if (state === 'run') {
        g.save(); g.translate(256, 520); g.rotate(-0.04);
        g.fillStyle = '#2a0f0f'; g.font = 'italic 900 70px Nunito'; g.textAlign = 'center'; g.globalAlpha = Math.min(1, k * 1.5);
        g.fillText("DON'T WISH.", (r2() - 0.5) * 4, -12); g.font = 'italic 900 110px Nunito'; g.fillText('RUN.', 0, 92); g.restore();
      }
      tx.needsUpdate = true;
    }
    draw('blank'); m.userData.draw = draw; return m;
  }

  function hands() { // first-person blocky hands with sleeves
    const g = new T.Group(), sk = mat(Rig.CAST.milo.skin), sl = mat(Rig.CAST.milo.top);
    const L = new T.Group(), R = new T.Group(); g.add(L, R);
    [L, R].forEach(h => { h.add(mesh(sbox(0.3, 0.26, 0.36, 0.07), sk, 0, 0, 0)); h.add(mesh(sbox(0.36, 0.34, 0.5, 0.08), sl, 0, 0.02, 0.42)); });
    const pencil = new T.Group(); pencil.add(mesh(sbox(0.05, 0.05, 0.6, 0.01), mat('#f2c230'), 0, 0, 0)); const tip = new T.Mesh(new T.ConeGeometry(0.03, 0.09, 8), mat('#e3c79e')); tip.rotation.x = -Math.PI / 2; tip.position.z = -0.34; pencil.add(tip);
    pencil.position.set(0.02, 0.12, -0.15); pencil.rotation.set(-0.6, 0.2, 0); R.add(pencil);
    g.userData = { L, R, pencil }; return g;
  }


  // ---------- Part 2 sets & props ----------
  function cursiveTex(w = 1024, h = 512, rx = 1, ry = 1, ink = '#3a2a4a', bg = '#5a4a3c', density = 1) {
    return tex(w, h, (g) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 40, 1 + rnd() * 3); }
      g.strokeStyle = ink; g.lineWidth = 3; g.lineCap = 'round';
      for (let y = 30; y < h; y += 34 / density) {
        let x = 20 + rnd() * 30; g.beginPath(); g.moveTo(x, y);
        while (x < w - 30) { const n = 6 + Math.floor(rnd() * 10); for (let k = 0; k < n; k++) { x += 5; g.lineTo(x, y + Math.sin(k * 1.3 + y) * 8 - (k % 3 === 0 ? 6 : 0)); } x += 12 + rnd() * 10; g.moveTo(x, y); }
        g.stroke();
      }
    }, rx, ry);
  }
  function oldHouse() {
    const g = new T.Group(), dw = new T.MeshStandardMaterial({ map: woodTex('#3b2c24', 3, 4), roughness: 1 });
    const a = mesh(sbox(6, 5, 5, 0.05), dw, 0, 2.5, 0); g.add(a);
    const b = mesh(sbox(5.2, 3.6, 4.4, 0.05), dw, 0.3, 6.6, 0); b.rotation.z = 0.06; g.add(b);
    const r = new T.Mesh(new T.ConeGeometry(4.4, 4.2, 4), mat('#241a1c')); r.rotation.y = Math.PI / 4; r.position.set(0.5, 10.4, 0); r.rotation.z = 0.08; r.castShadow = true; g.add(r);
    const ch = mesh(sbox(0.8, 2.4, 0.8, 0.03), mat('#4a3a34'), 1.8, 11.2, -0.6); ch.rotation.z = 0.12; g.add(ch);
    const plank = mat('#5a4636');
    [[-1.6, 3.2], [1.6, 3.2], [-1.2, 6.8], [1.8, 6.9]].forEach(([x, y]) => { g.add(mesh(sbox(1.1, 1.3, 0.1, 0.02), mat('#0b0a10'), x, y, 2.52)); [0.5, -0.5].forEach(k => { const p = mesh(sbox(1.4, 0.16, 0.08, 0.02), plank, x, y, 2.6); p.rotation.z = k; g.add(p); }); });
    const door = mesh(sbox(1.3, 2.4, 0.12, 0.03), mat('#2a1d16'), 0, 1.2, 2.55); door.rotation.y = -0.25; g.add(door);
    const crack = new T.Mesh(new T.PlaneGeometry(0.12, 2.3), new T.MeshBasicMaterial({ color: '#ffb347' })); crack.position.set(0.66, 1.2, 2.53); g.add(crack);
    g.add(mesh(sbox(2.2, 0.3, 1.2, 0.03), mat('#3a2e28'), 0, 0.15, 3.1));
    g.userData = { door, crack }; return g;
  }
  function deadTree() {
    const g = new T.Group(), m = mat('#2a221e');
    const tr = mesh(sbox(0.5, 4, 0.5, 0.05), m, 0, 2, 0); tr.rotation.z = 0.08; g.add(tr);
    [[0.6, 3.4, 0.9], [-0.7, 2.8, -0.8], [0.4, 4.0, 0.5]].forEach(([x, y, a]) => { const b = mesh(sbox(0.18, 1.8, 0.18, 0.03), m, x, y, 0); b.rotation.z = -a; g.add(b); });
    return g;
  }
  function oldHouseExt() {
    const s = new T.Scene(); lights(s, 'night'); s.fog = new T.Fog('#16203a', 10, 46);
    const ground = new T.Mesh(new T.CircleGeometry(40, 32), mat('#2a3326', { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
    const path = new T.Mesh(new T.PlaneGeometry(2.2, 16), new T.MeshStandardMaterial({ map: cobbleTex(), roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, 8); s.add(path);
    const h = oldHouse(); s.add(h);
    [-6, 6.5].forEach((x, i) => { const t = deadTree(); t.position.set(x, 0, 3 + i * 2); t.scale.setScalar(1.3); s.add(t); });
    for (let i = 0; i < 14; i++) { const z = 4 + i * 0.9; [-1.8, 1.8].forEach(x => { const p = mesh(sbox(0.14, 1.0 + (i % 3) * 0.15, 0.14, 0.02), mat('#3a302a'), x, 0.5, z); p.rotation.z = (i % 2 ? 0.1 : -0.08); s.add(p); }); }
    const moon = new T.Mesh(new T.CircleGeometry(2.4, 32), new T.MeshBasicMaterial({ color: '#fdf3d0', fog: false })); moon.position.set(8, 18, -30); moon.lookAt(0, 4, 10); s.add(moon);
    const glow = new T.PointLight('#ffb347', 0.8, 6, 2); glow.position.set(0.7, 1.4, 3.0); s.add(glow);
    s.userData = { house: h }; return s;
  }
  function oldHouseInt() {
    const s = new T.Scene(); s.background = new T.Color('#050508'); s.fog = new T.Fog('#050508', 4, 14);
    s.add(new T.HemisphereLight('#4a5a8a', '#0a0808', 0.3));
    const W = 7, D = 7, H = 3.6;
    const fl = new T.Mesh(new T.PlaneGeometry(W, D), new T.MeshStandardMaterial({ map: woodTex('#4a3a2e', 4, 4), roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl);
    const wallM = new T.MeshStandardMaterial({ map: cursiveTex(1024, 512, 2, 1), roughness: 1 });
    const back = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: cursiveTex(1024, 512, 1, 1), roughness: 1 })); back.position.set(0, H / 2, -D / 2); back.receiveShadow = true; s.add(back);
    [-1, 1].forEach(k => { const w = new T.Mesh(new T.PlaneGeometry(D, H), wallM); w.rotation.y = -k * Math.PI / 2; w.position.set(k * W / 2, H / 2, 0); w.receiveShadow = true; s.add(w); });
    const ceil = new T.Mesh(new T.PlaneGeometry(W, D), mat('#1a1614')); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; s.add(ceil);
    // carved name on the back wall, low
    const carve = new T.Mesh(new T.PlaneGeometry(1.6, 0.8), new T.MeshStandardMaterial({ map: tex(512, 256, (g) => {
      g.fillStyle = '#5a4a3c'; g.fillRect(0, 0, 512, 256);
      g.textAlign = 'center'; g.font = '900 150px Nunito';
      g.fillStyle = '#1a120c'; g.fillText('MILO', 256, 160); g.fillStyle = 'rgba(255,230,190,0.35)'; g.fillText('MILO', 259, 164);
      g.font = '900 54px Nunito'; g.fillStyle = '#1a120c'; g.fillText('1926', 256, 230);
    }), transparent: false, roughness: 0.9 }));
    carve.position.set(0.3, 0.55, -D / 2 + 0.01); s.add(carve);
    // cobwebs + old chair
    s.add(mesh(sbox(0.9, 0.1, 0.9, 0.02), mat('#3a2a20'), -2.2, 0.9, -2.2)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => s.add(mesh(sbox(0.08, 0.9, 0.08, 0.01), mat('#3a2a20'), -2.2 + x * 0.38, 0.45, -2.2 + z * 0.38)));
    const fl2 = new T.SpotLight('#fff2c8', 11, 12, 0.42, 0.5, 1.4); fl2.castShadow = true; fl2.shadow.mapSize.set(512, 512); s.add(fl2, fl2.target);
    s.userData = { flash: fl2, carve, D, H }; return s;
  }
  function magnifier() {
    const g = new T.Group();
    const ring = new T.Mesh(new T.TorusGeometry(0.32, 0.05, 10, 32), mat('#c9a640', { metalness: 0.6, roughness: 0.3 })); g.add(ring);
    const lens = new T.Mesh(new T.CircleGeometry(0.3, 32), new T.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.25, roughness: 0, metalness: 0.2 })); g.add(lens);
    const h = mesh(sbox(0.09, 0.55, 0.09, 0.03), mat('#5a3a22'), 0, -0.6, 0); g.add(h);
    return g;
  }
  function signBoard(lines, w = 1.2, h = 0.8, bg = '#f6e7c8', fg = '#2b1d16') {
    const g = new T.Group();
    g.add(mesh(sbox(w + 0.08, h + 0.08, 0.06, 0.02), mat('#6b4226'), 0, 0, -0.04));
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: signTex(lines, bg, fg, 512, Math.round(512 * h / w), '#6b4226') })); p.position.z = 0.001; g.add(p);
    return g;
  }
  function mailbox(label) {
    const g = new T.Group();
    g.add(mesh(sbox(0.14, 1.2, 0.14, 0.02), mat('#4a3a2e'), 0, 0.6, 0));
    g.add(mesh(sbox(0.6, 0.5, 0.9, 0.12), mat('#c8312a'), 0, 1.45, 0));
    const lab = new T.Mesh(new T.PlaneGeometry(0.5, 0.18), new T.MeshStandardMaterial({ map: signTex([{ t: label, s: 120 }], '#ffffff', '#2b1d16', 512, 184, '#ffffff') }));
    lab.rotation.y = Math.PI / 2; lab.position.set(0.305, 1.45, 0.05); g.add(lab);
    for (let i = 0; i < 4; i++) { const l = mesh(sbox(0.03, 0.32, 0.42, 0.01), mat(['#fff6e0', '#e8f0ff', '#ffe8e8', '#fffbe0'][i]), -0.15 + i * 0.1, 1.72 + (i % 2) * 0.05, 0.42); l.rotation.x = 0.3 + i * 0.1; g.add(l); }
    g.add(mesh(sbox(0.04, 0.3, 0.04, 0.01), mat('#e3b21f'), 0.33, 1.6, -0.3));
    return g;
  }

  window.World = { plaza, shaft, bedroom, bathroom, paper, hands, signTex, oldHouse, deadTree, oldHouseExt, oldHouseInt, magnifier, signBoard, mailbox, cursiveTex };
})();
