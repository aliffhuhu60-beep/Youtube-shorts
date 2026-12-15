// No Mirrors Allowed — toy avatar rig (blocky style carried over from One Wish at Aliff's request, 15 Dec 2026).
// ONE source for every character in this series. Extra: spiky hair, bun, beard, stare/sly faces, seed + blink overrides.
// Requires THREE (lib/three.min.js).
(function () {
  const T = THREE;

  // ---------- helpers ----------
  const matCache = {};
  function mat(color, o = {}) {
    const k = color + JSON.stringify(o);
    if (!matCache[k]) matCache[k] = new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0 }, o));
    return matCache[k];
  }
  // Soft box: a segmented box whose corners are pulled toward an inner box (rounded edges, toy-plastic look).
  const geoCache = {};
  function sbox(w, h, d, r = 0.07, seg = 4) {
    const k = [w, h, d, r].join(',');
    if (geoCache[k]) return geoCache[k];
    const g = new T.BoxGeometry(w, h, d, seg, seg, seg);
    const p = g.attributes.position, v = new T.Vector3(), inner = new T.Vector3();
    const hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      inner.set(Math.max(-hw, Math.min(hw, v.x)), Math.max(-hh, Math.min(hh, v.y)), Math.max(-hd, Math.min(hd, v.z)));
      const n = v.clone().sub(inner);
      if (n.lengthSq() > 0) { n.normalize().multiplyScalar(r); v.copy(inner).add(n); }
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return (geoCache[k] = g);
  }
  function mesh(g, m, x = 0, y = 0, z = 0) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
  window.sbox = sbox; window.mat = mat; window.mesh = mesh;

  // ---------- face painter (solid ink eyes, no whites) ----------
  // expr: neutral | smile | grin | shock | worried | squeeze | deadpan | determined | proud
  function paintFace(cv, c, expr, blink, look) {
    const g = cv.getContext('2d'), S = cv.width;
    g.fillStyle = c.skin; g.fillRect(0, 0, S, S);
    if (c.freckles) { g.fillStyle = 'rgba(150,80,40,0.45)'; [[70, 150], [86, 160], [60, 162], [186, 150], [170, 160], [196, 162]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }); }
    g.fillStyle = 'rgba(255,110,110,0.25)';
    [64, 192].forEach(x => { g.beginPath(); g.ellipse(x, 166, 22, 12, 0, 0, 7); g.fill(); });
    const lx = (look && look[0]) || 0, ly = (look && look[1]) || 0;
    const ink = '#1d1712', ey = 112, xs = [88, 168];
    const big = expr === 'shock' || expr === 'stare', half = expr === 'deadpan' || expr === 'sly';
    xs.forEach((x, i) => {
      g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = 8;
      if (expr === 'squeeze') { g.beginPath(); g.moveTo(x - 16, ey - 10 * (i ? -1 : 1) * 0 - 8); g.lineTo(x + 6 * (i ? -1 : 1), ey); g.lineTo(x - 16 + (i ? 32 : 0), ey + 8); g.stroke(); return; }
      const open = Math.max(0.08, 1 - blink);
      if (open < 0.2) { g.beginPath(); g.moveTo(x - 15, ey + 2); g.quadraticCurveTo(x, ey + 10, x + 15, ey + 2); g.stroke(); return; }
      const rx = big ? 19 : 14, ry = (big ? 28 : 21) * open;
      g.fillStyle = ink; g.beginPath(); g.ellipse(x + lx * 8, ey + ly * 7, rx, ry, 0, 0, 7); g.fill();
      if (big && expr === 'shock') { g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.ellipse(x + lx * 8, ey + ly * 7, rx + 9, ry + 9, 0, 0, 7); g.stroke(); }
      if (expr !== 'stare') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx * 8 - 5, ey + ly * 7 - ry * 0.4, big ? 7 : 5, 0, 7); g.fill(); }
      if (half) { g.fillStyle = c.skin; g.fillRect(x - 24, ey - 34, 48, 32); g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 18, ey - 2); g.lineTo(x + 18, ey - 2); g.stroke(); }
      // brows
      g.strokeStyle = c.brow || ink; g.lineWidth = 9; g.beginPath();
      const by = ey - (big ? 50 : 38), s = i ? 1 : -1;
      if (expr === 'determined') { g.moveTo(x - 18 * s, by + 10); g.lineTo(x + 18 * s, by - 6); }
      else if (expr === 'worried') { g.moveTo(x - 18 * s, by - 8); g.lineTo(x + 18 * s, by + 6); }
      else if (expr === 'proud') { g.moveTo(x - 16, by - 4); g.lineTo(x + 16, by - 4); }
      else { g.moveTo(x - 16, by + 3); g.quadraticCurveTo(x, by - (big ? 12 : 6), x + 16, by + 3); }
      g.stroke();
    });
    g.strokeStyle = ink; g.fillStyle = '#5b231d'; g.lineWidth = 8; g.lineCap = 'round';
    const my = 186;
    if (expr === 'smile' || expr === 'proud') { g.beginPath(); g.arc(128, my - 18, 26, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
    else if (expr === 'grin') { g.beginPath(); g.moveTo(96, my - 6); g.quadraticCurveTo(128, my + 34, 160, my - 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(104, my - 4, 48, 8); }
    else if (expr === 'shock') { g.beginPath(); g.ellipse(128, my + 6, 12, 16, 0, 0, 7); g.fill(); }
    else if (expr === 'worried') { g.beginPath(); g.arc(128, my + 18, 18, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    else if (expr === 'squeeze') { g.beginPath(); g.moveTo(104, my); g.lineTo(116, my - 6); g.lineTo(128, my); g.lineTo(140, my - 6); g.lineTo(152, my); g.stroke(); }
    else if (expr === 'determined' || expr === 'deadpan' || expr === 'stare') { g.beginPath(); g.moveTo(108, my); g.lineTo(148, my); g.stroke(); }
    else if (expr === 'sly') { g.beginPath(); g.moveTo(100, my - 4); g.quadraticCurveTo(132, my + 16, 160, my - 14); g.stroke(); }
    else { g.beginPath(); g.arc(128, my - 8, 13, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  }

  // ---------- characters ----------
  const CAST = {
    arlo: { skin: '#f0c39b', hair: '#7a3f1f', spiky: true, top: '#3d7fa6', bottom: '#33363f', shoe: '#e9b43a', sole: '#f4f1e8', freckles: true },
    mom: { skin: '#e9b892', hair: '#4a2a1c', bun: true, top: '#c46a5a', bottom: '#4b4f5c', shoe: '#2a2a2a', sole: '#ddd' },
    grandpa: { skin: '#e7bd9c', hair: '#dcd8cf', top: '#8a9a7c', cardigan: '#6c5a48', bottom: '#5a5048', shoe: '#2e241c', sole: '#1e1812', glasses: true, beard: '#e8e4dc', brow: '#e8e4dc' },
  };
  const FOLK = ['#3c8dbc', '#8e5ea2', '#2a9d8f', '#e76f51', '#f4a261', '#6a994e', '#bc4749', '#577590'];
  function folk(i) {
    const r = n => FOLK[(i * 3 + n) % FOLK.length];
    return { skin: ['#f1c9a5', '#d9a07a', '#a86f4c', '#f5d6b8', '#8d5a3b'][i % 5], hair: ['#3b2a20', '#c48a3c', '#111', '#7a4a2a', '#d9d4c7'][(i * 2) % 5], top: r(0), bottom: r(3), shoe: '#2a2a2a', sole: '#eee', hat: i % 3 === 0 ? r(5) : null };
  }

  function plaidTex(a, b) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
    g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b;
    for (let i = 0; i < 64; i += 16) { g.globalAlpha = 0.7; g.fillRect(i, 0, 6, 64); g.fillRect(0, i, 64, 6); }
    g.globalAlpha = 0.35; g.fillStyle = '#f2d27a'; for (let i = 8; i < 64; i += 16) { g.fillRect(i, 0, 2, 64); g.fillRect(0, i, 64, 2); }
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2); t.encoding = T.sRGBEncoding; return t;
  }

  function makeAvatar(c) {
    const root = new T.Group(); root.userData.c = c;
    const topMat = c.top === 'plaid' ? new T.MeshStandardMaterial({ map: plaidTex(c.plaidA, c.plaidB), roughness: 0.6 }) : mat(c.top);
    const botMat = mat(c.bottom), skin = mat(c.skin);
    const hips = new T.Group(); hips.position.y = 0.95; root.add(hips);
    // legs (pivot at hip)
    const legs = [-1, 1].map(s => {
      const p = new T.Group(); p.position.set(s * 0.25, 0, 0); hips.add(p);
      p.add(mesh(sbox(0.46, 0.78, 0.5, 0.06), botMat, 0, -0.42, 0));
      p.add(mesh(sbox(0.5, 0.2, 0.62, 0.06), mat(c.shoe), 0, -0.86, 0.05));
      p.add(mesh(sbox(0.52, 0.06, 0.64, 0.02), mat(c.sole), 0, -0.95, 0.05));
      return p;
    });
    const chest = new T.Group(); hips.add(chest);
    chest.add(mesh(sbox(1.04, 1.0, 0.56, 0.09), topMat, 0, 0.5, 0));
    if (c.patch) { // paper-plane patch
      const s = new T.Shape(); s.moveTo(-0.16, -0.04); s.lineTo(0.18, 0.1); s.lineTo(-0.02, -0.14); s.lineTo(-0.04, -0.04); s.closePath();
      const pm = new T.Mesh(new T.ShapeGeometry(s), mat(c.patch)); pm.position.set(0.18, 0.66, 0.29); chest.add(pm);
      const pm2 = new T.Mesh(new T.ShapeGeometry(s), mat('#fff6e0')); pm2.scale.setScalar(0.5); pm2.position.set(0.17, 0.66, 0.291); chest.add(pm2);
    }
    if (c.sash) { const sh = mesh(sbox(0.22, 1.35, 0.6, 0.03), mat(c.sash), 0, 0.5, 0); sh.rotation.z = 0.75; chest.add(sh); }
    if (c.apron) chest.add(mesh(sbox(0.8, 0.9, 0.04, 0.02), mat(c.apron), 0, 0.42, 0.29));
    if (c.suspenders) [-1, 1].forEach(s => chest.add(mesh(sbox(0.1, 1.0, 0.6, 0.02), mat(c.suspenders), s * 0.28, 0.5, 0)));
    // arms (pivot at shoulder)
    const arms = [-1, 1].map(s => {
      const p = new T.Group(); p.position.set(s * 0.74, 0.92, 0); chest.add(p);
      p.add(mesh(sbox(0.42, 0.62, 0.46, 0.08), topMat, 0, -0.26, 0));
      p.add(mesh(sbox(0.38, 0.4, 0.42, 0.08), skin, 0, -0.74, 0));
      return p;
    });
    // head
    const neck = new T.Group(); neck.position.y = 1.02; chest.add(neck);
    const head = new T.Group(); head.position.y = 0.52; neck.add(head);
    const faceCv = document.createElement('canvas'); faceCv.width = faceCv.height = 256;
    const faceTex = new T.CanvasTexture(faceCv); faceTex.encoding = T.sRGBEncoding;
    const faceMat = new T.MeshStandardMaterial({ map: faceTex, roughness: 0.45 });
    const hm = [skin, skin, skin, skin, faceMat, skin];
    const hg = new T.BoxGeometry(1, 1, 1, 6, 6, 6); // rounded head
    { const p = hg.attributes.position, v = new T.Vector3(), r = 0.1, h = 0.5 - r;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = new T.Vector3(Math.max(-h, Math.min(h, v.x)), Math.max(-h, Math.min(h, v.y)), Math.max(-h, Math.min(h, v.z))); const d = v.clone().sub(n); if (d.lengthSq() > 0) v.copy(n.add(d.normalize().multiplyScalar(r))); p.setXYZ(i, v.x, v.y, v.z); }
      hg.computeVertexNormals(); }
    const hmesh = new T.Mesh(hg, hm); hmesh.castShadow = true; head.add(hmesh);
    if (c.curly) { // cluster of small soft cubes
      const hmat = mat(c.hair, { roughness: 0.7 });
      let k = 7;
      for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) {
        if (z === 2 && Math.abs(x) < 2) continue;
        k = (k * 37 + 11) % 97;
        const b = mesh(sbox(0.3, 0.3, 0.3, 0.1, 3), hmat, x * 0.23, 0.52 + (k % 5) * 0.025, z * 0.23 - 0.02);
        b.rotation.set(k * 0.1, k * 0.2, k * 0.05); head.add(b);
      }
      [-1, 1].forEach(s => head.add(mesh(sbox(0.12, 0.42, 0.7, 0.05), hmat, s * 0.52, 0.22, -0.08)));
      head.add(mesh(sbox(1.04, 0.3, 0.36, 0.08), hmat, 0, 0.4, -0.36));
      const fr = mesh(sbox(0.5, 0.18, 0.2, 0.08, 3), hmat, -0.18, 0.43, 0.45); fr.rotation.z = 0.25; head.add(fr);
    } else if (c.spiky) { // messy spikes (Arlo)
      const hmat = mat(c.hair, { roughness: 0.75 });
      head.add(mesh(sbox(1.08, 0.26, 1.08, 0.08), hmat, 0, 0.42, 0));
      head.add(mesh(sbox(1.08, 0.6, 0.28, 0.08), hmat, 0, 0.16, -0.42));
      [-1, 1].forEach(s => head.add(mesh(sbox(0.1, 0.36, 0.7, 0.04), hmat, s * 0.52, 0.26, -0.1)));
      let k = 5;
      for (let i = 0; i < 9; i++) { k = (k * 31 + 7) % 89; const b = mesh(sbox(0.22, 0.34, 0.22, 0.06, 3), hmat, -0.4 + (i % 5) * 0.2, 0.6 + (k % 4) * 0.03, -0.3 + Math.floor(i / 5) * 0.42); b.rotation.set((k % 9 - 4) * 0.08, k * 0.3, (k % 7 - 3) * 0.12); head.add(b); }
      const fr = mesh(sbox(0.62, 0.16, 0.18, 0.06, 3), hmat, 0.16, 0.42, 0.48); fr.rotation.z = -0.2; head.add(fr);
    } else if (c.hair && !c.bald) {
      const hmat = mat(c.hair, { roughness: 0.7 });
      head.add(mesh(sbox(1.08, 0.3, 1.08, 0.1), hmat, 0, 0.42, 0));
      head.add(mesh(sbox(1.08, 0.55, 0.3, 0.08), hmat, 0, 0.18, -0.42));
    }
    if (c.bun) head.add(mesh(sbox(0.42, 0.38, 0.42, 0.16, 3), mat(c.hair, { roughness: 0.7 }), 0, 0.72, -0.18));
    if (c.beard) { head.add(mesh(sbox(0.9, 0.36, 0.2, 0.08), mat(c.beard), 0, -0.36, 0.48)); head.add(mesh(sbox(0.5, 0.12, 0.12, 0.04), mat(c.beard), 0, -0.13, 0.52)); }
    if (c.cardigan) [-1, 1].forEach(s => chest.add(mesh(sbox(0.08, 0.9, 0.58, 0.02), mat(c.cardigan), s * 0.12, 0.48, 0.01)));
    if (c.hat) head.add(mesh(sbox(1.12, 0.28, 1.12, 0.06), mat(c.hat), 0, 0.6, 0));
    if (c.chef) { head.add(mesh(sbox(1.06, 0.3, 1.06, 0.06), mat('#ffffff'), 0, 0.62, 0)); head.add(mesh(sbox(1.2, 0.6, 1.2, 0.28, 5), mat('#ffffff'), 0, 1.0, 0)); }
    if (c.tophat) { head.add(mesh(sbox(1.4, 0.08, 1.4, 0.03), mat(c.tophat), 0, 0.54, 0)); head.add(mesh(sbox(0.9, 0.85, 0.9, 0.05), mat(c.tophat), 0, 0.98, 0)); head.add(mesh(sbox(0.92, 0.14, 0.92, 0.03), mat('#c8312a'), 0, 0.66, 0)); }
    if (c.mustache) { const m = mesh(sbox(0.62, 0.14, 0.12, 0.05), mat(c.mustache), 0, -0.16, 0.52); head.add(m); [-1, 1].forEach(s => { const e = mesh(sbox(0.2, 0.12, 0.1, 0.04), mat(c.mustache), s * 0.36, -0.12, 0.52); e.rotation.z = s * 0.5; head.add(e); }); }
    if (c.glasses) [-1, 1].forEach(s => { const r = new T.Mesh(new T.TorusGeometry(0.13, 0.025, 8, 24), mat('#2a2a2a')); r.position.set(s * 0.2, 0.1, 0.52); head.add(r); });
    if (c.bald) [-1, 1].forEach(s => head.add(mesh(sbox(0.1, 0.3, 0.6, 0.04), mat(c.brow || '#ccc'), s * 0.51, -0.02, -0.1)));
    Object.assign(root.userData, { hips, chest, legs, arms, neck, head, faceCv, faceTex, expr: null, blink: -1, look: [9, 9] });
    setFace(root, 'neutral', 0, [0, 0]);
    return root;
  }

  function setFace(av, expr, blink = 0, look = [0, 0]) {
    const u = av.userData;
    const key = expr + Math.round(blink * 10) + look.map(v => Math.round(v * 10)).join();
    if (u.fkey === key) return;
    u.fkey = key; paintFace(u.faceCv, u.c, expr, blink, look); u.faceTex.needsUpdate = true;
  }

  // Idle life: breathing, sway, blink. opts: {wave, walk, armsUp, point, holdUp, cheer}
  function animate(av, t, o = {}) {
    const u = av.userData, seed = o.seed !== undefined ? o.seed : (av.id % 7) * 0.9;
    const br = Math.sin(t * 2.4 + seed);
    u.chest.scale.y = 1 + br * 0.012; u.chest.position.y = br * 0.008;
    u.neck.rotation.z = Math.sin(t * 0.9 + seed) * 0.05 + (o.tilt || 0);
    u.neck.rotation.x = (o.nod || 0) + Math.sin(t * 1.1 + seed) * 0.03;
    u.neck.rotation.y = o.turn || 0;
    u.hips.rotation.y = Math.sin(t * 0.7 + seed) * 0.03;
    u.arms[0].rotation.set(0, 0, -0.08 - br * 0.02); u.arms[1].rotation.set(0, 0, 0.08 + br * 0.02);
    u.legs.forEach(l => l.rotation.set(0, 0, 0));
    if (o.walk) { const w = Math.sin(t * 9) * 0.5; u.legs[0].rotation.x = w; u.legs[1].rotation.x = -w; u.arms[0].rotation.x = -w * 0.8; u.arms[1].rotation.x = w * 0.8; u.hips.position.y = 0.95 + Math.abs(Math.cos(t * 9)) * 0.05; }
    if (o.wave) { u.arms[1].rotation.z = 2.6 + Math.sin(t * 10) * 0.35; }
    if (o.holdUp) { u.arms[1].rotation.x = -2.3; u.arms[1].rotation.z = 0.2; }
    if (o.reach) { u.arms[1].rotation.x = -1.5 - (o.reach - 1) * 0.3; }
    if (o.armsUp) { u.arms[0].rotation.z = -2.7 + Math.sin(t * 8) * 0.2; u.arms[1].rotation.z = 2.7 - Math.sin(t * 8) * 0.2; }
    if (o.selfie) { u.arms[0].rotation.x = -1.45; u.arms[0].rotation.z = 0.25; }
    if (o.point) { u.arms[1].rotation.x = -1.4; u.arms[1].rotation.y = -0.6; }
    if (o.armL) u.arms[0].rotation.set(...o.armL);
    if (o.armR) u.arms[1].rotation.set(...o.armR);
    if (o.sit) { u.legs.forEach(l => l.rotation.x = -1.5); }
    const bl = ((t + seed * 3) % 3.4); const blink = bl < 0.14 ? Math.sin(bl / 0.14 * Math.PI) : 0;
    setFace(av, o.expr || 'neutral', o.blink !== undefined ? o.blink : (o.noBlink ? 0 : blink), o.look || [Math.sin(t * 0.6 + seed) * 0.3, 0]);
  }

  window.Rig = { CAST, folk, makeAvatar, setFace, animate };
})();
