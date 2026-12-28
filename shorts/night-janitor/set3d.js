// ---------- 3D museum hall: the painted 2D sets rebuilt as a real room (needs engine.js + toon3d.js) ----------
// Floor y = 0, x -1300..1300, z -2600..2600, ceiling y = 2600. Rose window on the -z wall. Keep the camera inside |x|<1250, |z|<2500, 20<y<2500.
(() => {
const RW = 1300, RL = 2600, RH = 2600;
const PAL = {
  night: { ceil: '#0B1F2B', ceilHi: '#173A47', wallT: '#112F3D', wallM: '#1B4451', wallB: '#122F3B', arch: '#081A25', trim: '#2F6470', trimHi: '#4C8890', win: '#BFEDE6', win2: '#5FA6AE', glass: ['#F4FFF6', '#D6F6E9', '#8FD1CE'], lead: '#123540', lead2: '#2A6470', halo: '#4FA3A8',
    tileA: '#2A5D68', tileB: '#173844', grout: '#0F2A35', pool: '150,225,218', shade: '3,14,22', col: ['#061720', '#0C2430', '#1A4350', '#3F7E87'], colFar: ['#0C2633', '#143642', '#22505C', '#4A8A92'], shaft: '#7FD0CC', shaftA: .17 },
  dawn: { ceil: '#BFC1B6', ceilHi: '#DEDBCC', wallT: '#C9C5B5', wallM: '#DDD6C4', wallB: '#BDBAAD', arch: '#989F9C', trim: '#EFE9D8', trimHi: '#FFFBEC', win: '#FFFDF0', win2: '#FFE4B4', glass: ['#FFFFFC', '#FFF9E0', '#FFE7B2'], lead: '#8A8F88', lead2: '#C7B795', halo: '#FFE9B8',
    tileA: '#E4DECD', tileB: '#B9BAB0', grout: '#A9AAA0', pool: '255,242,205', shade: '92,88,82', col: ['#85877F', '#A8A89C', '#D0CBBA', '#F4EEDC'], colFar: ['#9C9D94', '#BBB9AC', '#DAD4C3', '#F8F2E0'], shaft: '#FFE8B0', shaftA: .2 },
};
const M = 48;
// draw in canvas pixels (w x h) with a margin, brush it, crop: always fully opaque
function brushed(w, h, draw, o) { const [cv, c] = mk(w + 2 * M, h + 2 * M); c.translate(M, M); draw(c); const p = paint(cv, o), [out, x] = mk(w, h); x.drawImage(cv, -M, -M); x.drawImage(p, -M, -M); return out; }
const tex = (cv, rep, an = 4) => { const t = canvasTex(cv); t.anisotropy = an; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const flat = cv => { const t = new THREE.CanvasTexture(cv); t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; return t; };
const arch = (x0, x1, yTop, yBot) => { const p = new Path2D(), cx = (x0 + x1) / 2, w = x1 - x0, sp = yTop + w * .72; p.moveTo(x0, yBot); p.lineTo(x0, sp); p.quadraticCurveTo(x0, yTop + w * .22, cx, yTop); p.quadraticCurveTo(x1, yTop + w * .22, x1, sp); p.lineTo(x1, yBot); p.closePath(); return p; };
const soft = (c, x, y, rx, ry, rgb, a) => { c.save(); c.translate(x, y); c.scale(rx, ry); c.fillStyle = rgrad(c, 0, 0, 1, `rgba(${rgb},${a})`, `rgba(${rgb},${a * .5})`, `rgba(${rgb},0)`); c.fillRect(-1, -1, 2, 2); c.restore(); };

// common wall dressing in world units (y down from the ceiling)
function wallBase(c, p, w) {
  c.fillStyle = vgrad(c, 0, RH, p.ceil, p.wallT, p.wallM, p.wallM, p.wallB); c.fillRect(-100, -100, w + 200, RH + 200);
  c.fillStyle = rgba(p.arch, .55); c.fillRect(-100, RH - 330, w + 200, 430);
  c.fillStyle = p.trim; c.fillRect(-100, RH - 345, w + 200, 22); c.fillRect(-100, 250, w + 200, 34); c.fillStyle = rgba(p.trim, .5); c.fillRect(-100, 320, w + 200, 12);
}
function sideBay(p, windows) {
  const S = .64, W0 = 1040;
  return brushed(Math.round(W0 * S), Math.round(RH * S), c => {
    c.scale(S, S); wallBase(c, p, W0);
    for (const x of [-55, W0 - 55]) { c.fillStyle = rgba(p.trim, .55); c.fillRect(x, 284, 110, RH - 284); c.fillStyle = rgba(p.arch, .6); c.fillRect(x + 76, 284, 34, RH - 284); }
    const o = arch(225, 815, 560, 2080), inr = arch(265, 775, 615, 2045);
    c.fillStyle = p.trim; c.fill(arch(190, 850, 505, 2115));
    if (windows) {
      c.fillStyle = p.arch; c.fill(o); c.fillStyle = vgrad(c, 615, 2045, p.win, p.win, p.win2); c.fill(inr);
      c.save(); c.clip(inr); c.strokeStyle = p.lead2; c.lineWidth = 26; for (const x of [435, 605]) { c.beginPath(); c.moveTo(x, 560); c.lineTo(x, 2100); c.stroke(); } c.lineWidth = 22; for (const y of [1000, 1350, 1700]) { c.beginPath(); c.moveTo(200, y); c.lineTo(840, y); c.stroke(); } c.beginPath(); c.arc(520, 830, 105, 0, 7); c.stroke(); c.restore();
      soft(c, 520, 1350, 560, 1000, hex(p.win2).join(), .2);
    } else {
      c.fillStyle = p.wallB; c.fill(o); c.fillStyle = vgrad(c, 600, 2045, p.arch, p.arch, p.wallB); c.fill(inr);
      c.fillStyle = rgba(p.trim, .5); c.fillRect(420, 1810, 200, 235); c.fillRect(390, 1790, 260, 34);             // a quiet bust in the dark
      c.fillStyle = rgba(p.trim, .34); c.beginPath(); c.ellipse(520, 1530, 78, 98, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(385, 1792); c.quadraticCurveTo(400, 1630, 520, 1615); c.quadraticCurveTo(640, 1630, 655, 1792); c.fill();
    }
    c.fillStyle = p.trim; c.fillRect(160, 2080, 720, 44);
  }, { seed: windows ? 31 : 32, ang: 1.5, keep: .42, sizes: [34, 17, 10] });
}
function backWall(p) {
  const S = .56;
  return brushed(1456, 1456, c => {
    c.scale(S, S); wallBase(c, p, 2 * RW);
    soft(c, 1300, 1250, 1450, 1450, hex(p.halo).join(), .85);
    for (const x of [150, 2450]) { c.fillStyle = p.trim; c.fill(arch(x - 125, x + 125, 800, 2255)); c.fillStyle = vgrad(c, 850, 2255, p.arch, p.wallB); c.fill(arch(x - 92, x + 92, 855, 2225)); }
    for (const x of [360, 2240]) { c.fillStyle = rgba(p.trim, .5); c.fillRect(x - 40, 284, 80, RH - 284); c.fillStyle = rgba(p.arch, .5); c.fillRect(x + 12, 284, 28, RH - 284); }
    c.fillStyle = p.arch; c.beginPath(); c.arc(1300, 1250, 895, 0, 7); c.fill(); c.strokeStyle = p.trim; c.lineWidth = 34; c.beginPath(); c.arc(1300, 1250, 885, 0, 7); c.stroke();
  }, { seed: 33, ang: 1.3, keep: .42, sizes: [32, 16, 9] });
}
function roseGlass(p) {                                   // 1280 px square covering radius 850
  return brushed(1280, 1280, c => {
    c.scale(1280 / 1700, 1280 / 1700); c.translate(850, 850); c.fillStyle = p.lead; c.fillRect(-950, -950, 1900, 1900);
    c.fillStyle = rgrad(c, 0, 0, 800, ...p.glass); c.beginPath(); c.arc(0, 0, 800, 0, 7); c.fill();
    const R = RNG(41); for (let i = 0; i < 90; i++) { const a = R() * 6.283, r = 90 + R() * 680; soft(c, Math.cos(a) * r, Math.sin(a) * r, 90, 70, R() < .5 ? '255,255,250' : hex(p.win2).join(), .22); }
    const ring = (r, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
    const spoke = (a, r0, r1, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); };
    c.strokeStyle = p.lead2; for (let i = 0; i < 16; i++) spoke(i * .3927, 236, 790, 24); for (let i = 0; i < 16; i++) spoke(i * .3927 + .196, 545, 790, 13); for (let i = 0; i < 8; i++) spoke(i * .785, 60, 236, 18);
    ring(236, 30, p.lead2); ring(545, 28, p.lead2); ring(92, 24, p.lead2);
    c.strokeStyle = p.lead2; c.lineWidth = 14; for (let i = 0; i < 16; i++) { const a = i * .3927 + .196; c.beginPath(); c.arc(Math.cos(a) * 710, Math.sin(a) * 710, 62, 0, 7); c.stroke(); }
    ring(808, 58, p.lead); ring(775, 10, p.lead2);
  }, { seed: 34, ang: .4, keep: .6, sizes: [30, 14, 8] });
}
function endWall(p) {
  const S = .4;
  return brushed(1040, 1040, c => {
    c.scale(S, S); wallBase(c, p, 2 * RW);
    c.fillStyle = p.trim; c.fill(arch(870, 1730, 1150, RH)); c.fillStyle = vgrad(c, 1200, RH, p.arch, p.arch, p.wallM); c.fill(arch(930, 1670, 1230, RH));
    c.strokeStyle = rgba(p.trim, .6); c.lineWidth = 18; c.beginPath(); c.moveTo(1300, 1240); c.lineTo(1300, RH); c.stroke();
    for (const x of [360, 2240]) { c.fillStyle = p.trim; c.fill(arch(x - 190, x + 190, 900, 2255)); c.fillStyle = p.arch; c.fill(arch(x - 145, x + 145, 965, 2220)); }
    c.fillStyle = p.trim; c.beginPath(); c.arc(1300, 760, 215, 0, 7); c.fill(); c.fillStyle = p.win2; c.beginPath(); c.arc(1300, 760, 175, 0, 7); c.fill(); c.strokeStyle = p.arch; c.lineWidth = 20; for (let i = 0; i < 4; i++) { const a = i * .785; c.beginPath(); c.moveTo(1300 - Math.cos(a) * 175, 760 - Math.sin(a) * 175); c.lineTo(1300 + Math.cos(a) * 175, 760 + Math.sin(a) * 175); c.stroke(); }
    for (const x of [760, 1840]) { c.fillStyle = rgba(p.trim, .5); c.fillRect(x - 45, 284, 90, RH - 284); }
  }, { seed: 35, ang: 1.4, keep: .42, sizes: [26, 13, 8] });
}
function floorTiles(p) {                                   // 4 x 4 marble tiles = 1040 units
  const N = 1024, T = N / 4;
  return brushed(N, N, c => {
    const R = RNG(51);
    c.fillStyle = p.grout; c.fillRect(-M, -M, N + 2 * M, N + 2 * M);
    for (let y = -1; y < 5; y++) for (let x = -1; x < 5; x++) {
      const gx = (x + 4) % 4, gy = (y + 4) % 4, r = RNG(100 + gy * 4 + gx);
      c.save(); c.beginPath(); c.rect(x * T + 3, y * T + 3, T - 6, T - 6); c.clip(); c.fillStyle = mixc((x + y) & 1 ? p.tileA : p.tileB, p.grout, r() * .14); c.fillRect(x * T, y * T, T, T);
      for (let i = 0; i < 5; i++) soft(c, x * T + r() * T, y * T + r() * T, 50 + r() * 90, 25 + r() * 50, r() < .5 ? p.pool : p.shade, .13);
      c.strokeStyle = `rgba(${p.pool},.17)`; for (let i = 0; i < 3; i++) { let a = r() * 6.28, qx = x * T + r() * T, qy = y * T + r() * T; c.lineWidth = 1.5 + r() * 3; c.beginPath(); c.moveTo(qx, qy); for (let j = 0; j < 7; j++) { a += (r() - .5) * 1.2; qx += Math.cos(a) * 28; qy += Math.sin(a) * 28; c.lineTo(qx, qy); } c.stroke(); }
      c.restore();
    }
  }, { seed: 52, ang: .25, keep: .45, sizes: [26, 13, 8] });
}
function floorLight(p, night) {                             // transparent map over the whole floor: edge shade, window pool, rose reflection
  const S = .25, [cv, c] = mk(2 * RW * S, 2 * RL * S); c.scale(S, S); c.translate(RW, RL);             // x = world x, y = world z
  for (const s of [-1, 1]) { const g = c.createLinearGradient(s * RW, 0, s * 420, 0); g.addColorStop(0, `rgba(${p.shade},.66)`); g.addColorStop(1, `rgba(${p.shade},0)`); c.fillStyle = g; c.fillRect(Math.min(s * RW, s * 420), -RL, RW - 420, 2 * RL); }
  const g = c.createLinearGradient(0, -RL, 0, RL); [[0, .2], [.3, 0], [.56, 0], [.78, .34], [1, .6]].forEach(([k, a]) => g.addColorStop(k, `rgba(${p.shade},${a})`)); c.fillStyle = g; c.fillRect(-RW, -RL, 2 * RW, 2 * RL);
  soft(c, 0, -250, 1000, 1250, p.pool, night ? .46 : .55); soft(c, 0, -120, 600, 600, p.pool, night ? .32 : .34);
  for (const z of [-2080, -1040, 0, 1040]) { c.save(); c.filter = 'blur(9px)'; poly(c, [[-1290, z - 230], [-430, z + 90], [-430, z + 430], [-1290, z + 210]], `rgba(${p.pool},${night ? .2 : .34})`); c.restore(); }
  // rose reflection, stretched along the view axis
  c.save(); c.translate(0, -1720); c.scale(1, 1.25); soft(c, 0, 0, 760, 760, p.pool, night ? .52 : .6); c.filter = 'blur(5px)'; c.filter = 'blur(9px)'; c.strokeStyle = `rgba(${p.shade},.11)`; c.lineWidth = 34; for (const r of [180, 410, 600]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.lineWidth = 24; for (let i = 0; i < 8; i++) { const a = i * .3927; c.beginPath(); c.moveTo(Math.cos(a) * 180, Math.sin(a) * 180); c.lineTo(Math.cos(a) * 600, Math.sin(a) * 600); c.moveTo(-Math.cos(a) * 180, -Math.sin(a) * 180); c.lineTo(-Math.cos(a) * 600, -Math.sin(a) * 600); c.stroke(); } c.restore();
  const R = RNG(53); for (let i = 0; i < 420; i++) { const x = (R() - .5) * 1500, z = -2400 + R() * 3300; c.strokeStyle = `rgba(${p.pool},${R() * .09 * (1 - Math.abs(x) / 800)})`; c.lineWidth = 8 + R() * 22; c.beginPath(); c.moveTo(x, z); c.lineTo(x + 60 + R() * 140, z + (R() - .5) * 20); c.stroke(); }
  return cv;
}
function coffer(p) {
  return brushed(384, 384, c => {
    c.fillStyle = p.ceilHi; c.fillRect(-M, -M, 480, 480); c.fillStyle = p.ceil; c.fillRect(34, 34, 316, 316); c.fillStyle = mixc(p.ceil, p.arch, .7); c.fillRect(72, 72, 240, 240); c.fillStyle = p.ceilHi; c.beginPath(); c.arc(192, 192, 34, 0, 7); c.fill();
  }, { seed: 61, ang: 0, keep: .5, sizes: [22, 12, 8] });
}
function column(cols) {
  const [dk, md, lt, hi] = cols;
  return brushed(384, 1152, c => {
    // u: 0 = +z, .25 = +x, .5 = -z, .75 = -x ; light comes from -x / -z
    c.scale(.75, .75);
    const g = c.createLinearGradient(0, 0, 512, 0); [[0, md], [.12, dk], [.34, dk], [.47, md], [.6, lt], [.68, hi], [.78, lt], [.9, md], [1, md]].forEach(([k, v]) => g.addColorStop(k, v)); c.fillStyle = g; c.fillRect(-M, -M, 608, 1632);
    for (let i = -2; i < 18; i++) { const x = i * 32; c.fillStyle = rgba(dk, .6); c.fillRect(x - 5, 0, 10, 1536); c.fillStyle = rgba(lt, .28); c.fillRect(x + 7, 0, 5, 1536); }
    c.fillStyle = vgrad(c, 1100, 1536, rgba(dk, 0), rgba(dk, .5)); c.fillRect(-M, 1100, 608, 500); c.fillStyle = vgrad(c, 0, 420, rgba(dk, .75), rgba(dk, 0)); c.fillRect(-M, -M, 608, 470);
  }, { seed: 62, ang: 1.57, keep: .42, sizes: [22, 11, 7] });
}
function shaftTex(col) {
  const [cv, c] = mk(256, 512), rgb = hex(col).join(), R = RNG(63);
  for (let i = 0; i < 60; i++) { const x = 40 + R() * 176, w = 4 + R() * 26; c.fillStyle = `rgba(${rgb},${.04 + R() * .1})`; c.filter = 'blur(7px)'; c.fillRect(x - w / 2, -20, w, 552); }
  c.filter = 'none'; c.globalCompositeOperation = 'destination-in'; const g = c.createLinearGradient(0, 0, 0, 512); [[0, .9], [.25, 1], [.75, .45], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(0,0,0,${a})`)); c.fillStyle = g; c.fillRect(0, 0, 256, 512);
  return cv;
}
const CACHE = {};
function textures(mode) {
  if (CACHE[mode]) return CACHE[mode]; const p = PAL[mode], night = mode === 'night', [halo, hc] = mk(512, 512); soft(hc, 256, 256, 256, 256, hex(p.halo).join(), 1);
  const swatch = cs => { const [cv, c] = mk(cs.length * 8, 8); cs.forEach((v, i) => { c.fillStyle = v; c.fillRect(i * 8, 0, 8, 8); }); return flat(cv); };
  return CACHE[mode] = { winBay: tex(sideBay(p, true), true, 8), nicheBay: tex(sideBay(p, false), true, 8), back: tex(backWall(p), false, 8), rose: tex(roseGlass(p), false, 8), end: tex(endWall(p), false, 8),
    floor: tex(floorTiles(p), true, 16), light: tex(floorLight(p, night), false, 8), ceil: tex(coffer(p), true, 8), col: tex(column(p.col), true, 8), colFar: tex(column(p.colFar), true, 8), shaft: tex(shaftTex(p.shaft)), halo: tex(halo),
    // box faces: +x, -x, +y, -y, +z, -z
    stone: swatch([p.col[1], p.col[2], p.col[3], p.col[0], p.col[1], p.col[2]]), stoneFar: swatch([p.colFar[1], p.colFar[2], p.colFar[3], p.colFar[0], p.colFar[1], p.colFar[2]]), trim: swatch([p.trim, p.trim, p.trimHi, p.arch, mixc(p.trim, p.arch, .25), p.trim]) };
}
function shadeBox(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv; for (let i = 0; i < 24; i++) uv.setXY(i, (Math.floor(i / 4) + .5) / 6, .5); return g; }
function plane(parent, mat, w, h, pos, rx = 0, ry = 0, ru = 1, rv = 1) {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ru, uv.getY(i) * rv);
  const m = new THREE.Mesh(g, mat); m.position.set(...pos); m.rotation.set(rx, ry, 0, 'YXZ'); parent.add(m); return m;
}
const mesh = (parent, g, mat, x, y, z) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); parent.add(m); return m; };

window.Hall3 = function (scene, mode = 'night') {
  const T = textures(mode), p = PAL[mode], g = new THREE.Group(); scene.add(g); const H2 = RH / 2, PI = Math.PI;
  // floor + light map (the map sits just above; shadows at y = 1 stay on top)
  plane(g, setMat(T.floor), 2 * RW + 20, 2 * RL + 20, [0, 0, 0], -PI / 2, 0, (2 * RW + 20) / 1040, (2 * RL + 20) / 1040);
  const lm = setMat(T.light, { transparent: true }); lm.polygonOffset = true; lm.polygonOffsetFactor = -1; lm.polygonOffsetUnits = -2; plane(g, lm, 2 * RW, 2 * RL, [0, .35, 0], -PI / 2);
  plane(g, setMat(T.ceil), 2 * RW + 20, 2 * RL + 20, [0, RH, 0], PI / 2, 0, 4, 8);
  // walls
  plane(g, setMat(T.winBay), 2 * RL, RH, [-RW, H2, 0], 0, PI / 2, 5, 1); plane(g, setMat(T.nicheBay), 2 * RL, RH, [RW, H2, 0], 0, -PI / 2, 5, 1);
  plane(g, setMat(T.back), 2 * RW, RH, [0, H2, -RL]); plane(g, setMat(T.end), 2 * RW, RH, [0, H2, RL], 0, PI);
  // rose window: glows by itself (not dimmed by G3.setMul)
  const rose = mesh(g, new THREE.CircleGeometry(848, 96), setMat(T.rose, { glow: 1 }), 0, 1350, -RL + 8);
  const halo = mesh(g, new THREE.PlaneGeometry(2500, 2500), setMat(T.halo, { transparent: true, add: true, opacity: mode === 'night' ? .2 : .26, glow: 1 }), 0, 1350, -RL + 30);
  const trim = setMat(T.trim), ring = mesh(g, new THREE.TorusGeometry(852, 26, 8, 96), setMat(mode === 'night' ? p.lead : p.trim), 0, 1350, -RL + 14); ring.scale.z = .8;
  // cornices and skirting, all four sides
  for (const [h, d, y] of [[60, 70, RH - 250], [34, 40, RH - 340], [90, 30, 45]]) {
    for (const s of [-1, 1]) { mesh(g, shadeBox(d, h, 2 * RL), trim, s * (RW - d / 2), y, 0); mesh(g, shadeBox(2 * RW - 2 * d, h, d), trim, 0, y, s * (RL - d / 2)); }
  }
  for (const s of [-1, 1]) mesh(g, shadeBox(110, 110, 2 * RL), trim, s * 900, RH - 55, 0);          // beams over the colonnades
  for (const z of [-1560, -520, 520, 1560]) mesh(g, shadeBox(1690, 70, 90), trim, 0, RH - 35, z);
  // columns
  const colG = new THREE.CylinderGeometry(84, 98, 2140, 160, 1, true); { const a = colG.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), k = 1 - .085 * Math.sqrt(Math.abs(Math.sin(Math.atan2(x, z) * 8))); a.setX(i, x * k); a.setZ(i, z * k); } }
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), 40);
  const baseG = lathe([[136, 0], [140, 28], [118, 52], [104, 66], [120, 86], [112, 108], [94, 120]]), capG = lathe([[84, 0], [102, 14], [86, 30], [100, 90], [140, 150], [146, 165]]);
  const near = { c: setMat(T.col), s: setMat(T.stone) }, far = { c: setMat(T.colFar), s: setMat(T.stoneFar) };
  for (const x of [-900, 900]) for (const z of [-1560, -520, 520, 1560]) {
    const q = z < -1000 ? far : near;
    mesh(g, shadeBox(310, 70, 310), q.s, x, 35, z); mesh(g, baseG, q.c, x, 70, z); mesh(g, colG, q.c, x, 190 + 1070, z); mesh(g, capG, q.c, x, 2325, z); mesh(g, shadeBox(310, 75, 310), q.s, x, 2527, z);
  }
  // light shafts from the windows
  const shafts = [];
  for (const z of [-2080, -1040, 0, 1040]) {
    const m = setMat(T.shaft, { transparent: true, add: true, opacity: p.shaftA, glow: 1 }), ge = new THREE.BufferGeometry();
    const A = [-1275, 1900, z - 190], B = [-1275, 1500, z + 200], C = [-330, 2, z + 90], D = [-520, 2, z + 520];
    ge.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...C, ...D], 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); ge.setIndex([0, 2, 1, 1, 2, 3]);
    const s = new THREE.Mesh(ge, m); s.userData.noShadow = true; g.add(s); shafts.push(m);
  }
  return { group: g, rose, update(t = 0) { shafts.forEach((m, i) => m.uniforms.op.value = p.shaftA * (1 + .18 * Math.sin(t * .7 + i * 1.9))); halo.material.uniforms.op.value = (mode === 'night' ? .2 : .26) * (1 + .1 * Math.sin(t * 1.1)); } };
};

const STONE = ['#C9D8D4', '#6E8F99'];
window.Plinth3 = function (scene, o = {}) {
  const { x = 0, z = 0, w = 420, h = 380, d = 420, plaque } = o, g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const body = toon(...STONE, { style: 1 }), mould = toon('#D8E5E0', '#7A9AA3', { style: 1 });
  const bh = Math.min(70, h * .18), ch = Math.min(56, h * .15);
  box3(g, mould, 0, bh * .3, 0, w * 1.16, bh * .6, d * 1.16); box3(g, mould, 0, bh * .8, 0, w * 1.07, bh * .4, d * 1.07);
  box3(g, body, 0, bh + (h - bh - ch) / 2, 0, w * .9, h - bh - ch, d * .9);
  box3(g, mould, 0, h - ch * .8, 0, w * .99, ch * .4, d * .99); box3(g, mould, 0, h - ch * .3, 0, w * 1.1, ch * .6, d * 1.1);
  if (plaque) {
    const pw = w * .56, ph = Math.min(130, (h - bh - ch) * .5), py = bh + (h - bh - ch) * .55;
    box3(g, toon('#C9A24A', '#8C6A2C'), 0, py, d * .45 + 6, pw, ph, 12);
    if (typeof plaque === 'string') {
      const [cv, c] = mk(512, Math.round(512 * ph / pw)); c.fillStyle = '#C9A24A'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#3A2A12'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const ws = plaque.split(' '), n = ws.length > 2 ? 2 : 1, ls = n === 1 ? [plaque] : [ws.slice(0, -1).join(' '), ws[ws.length - 1]], fs = Math.min(cv.height / (n + .5), 80); c.font = `800 ${fs}px Outfit, sans-serif`; ls.forEach((s, i) => c.fillText(s, 256, cv.height / 2 + (i - (n - 1) / 2) * fs * 1.05, 480));
      plane(g, setMat(canvasTex(cv)), pw * .94, ph * .9, [0, py, d * .45 + 13.5]);
    }
  }
  return { group: g, h };
};

// flat ribbons on the floor, triangles ordered by distance so a draw range grows them outwards
window.Crack3 = function (scene, o = {}) {
  const { x = 0, z = 0, r = 500, seed = 5 } = o, R = RNG(seed * 13 + 7), g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const segs = [];
  const walk = (px, pz, a, len, w, d0, depth) => { const n = 6; for (let i = 0; i < n; i++) { a += (R() - .5) * .75; const l = len / n, qx = px + Math.cos(a) * l, qz = pz + Math.sin(a) * l, w0 = w * (1 - i / n * .8), w1 = w * (1 - (i + 1) / n * .8); segs.push({ d: d0 + i * l, a: [px, pz], b: [qx, qz], w0, w1 }); if (depth < 1 && R() < .28) walk(qx, qz, a + (R() < .5 ? -1 : 1) * (.6 + R() * .6), len * (1 - i / n) * .7, w1 * .7, d0 + (i + 1) * l, depth + 1); px = qx; pz = qz; } };
  const N = 11; for (let i = 0; i < N; i++) { const a = i / N * 6.283 + R() * .4; walk(Math.cos(a) * r * .06, Math.sin(a) * r * .06, a, r * (.55 + R() * .5), r * .036, 0, 0); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, b = a + .46, q = r * (.3 + R() * .06), q2 = r * (.3 + R() * .06); if (R() < .75) segs.push({ d: q, a: [Math.cos(a) * q, Math.sin(a) * q], b: [Math.cos(b) * q2, Math.sin(b) * q2], w0: r * .012, w1: r * .012 }); }
  segs.sort((a, b) => a.d - b.d);
  const ribbon = (grow, dz, y, col) => {
    const pos = []; for (const s of segs) { let dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w0 = s.w0 * grow / 2, w1 = s.w1 * grow / 2, A = [s.a[0] - dx * w0 * .6, y, s.a[1] - dy * w0 * .6 + dz], B = [s.b[0] + dx * w1 * .6, y, s.b[1] + dy * w1 * .6 + dz];
      const p0 = [A[0] - dy * w0, y, A[2] + dx * w0], p1 = [A[0] + dy * w0, y, A[2] - dx * w0], p2 = [B[0] - dy * w1, y, B[2] + dx * w1], p3 = [B[0] + dy * w1, y, B[2] - dx * w1]; pos.push(...p0, ...p2, ...p1, ...p1, ...p2, ...p3); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    const m = new THREE.Mesh(ge, setMat(col)); m.frustumCulled = false; g.add(m); return m;
  };
  const lip = ribbon(1.5, -r * .009, .55, '#6FA9AC'), dark = ribbon(1.3, 0, .7, '#041019');
  const [cv, c] = mk(512, 512); soft(c, 256, 256, 250, 250, '2,10,16', .85); c.save(); c.translate(256, 256); c.strokeStyle = 'rgba(160,220,215,.3)'; c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, q = 118 * (1 + (i % 18 ? (R() - .5) * .3 : 0)); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); c.fillStyle = 'rgba(3,12,18,.5)'; c.fill(); c.restore();
  const pm = setMat(canvasTex(cv), { transparent: true }); pm.polygonOffset = true; pm.polygonOffsetFactor = -2; pm.polygonOffsetUnits = -4; const pit = plane(g, pm, r * 1.3, r * 1.3, [0, .5, 0], -Math.PI / 2);
  const stone = [toon('#7FA6AA', '#33545F', { style: 1 }), toon('#557D86', '#22404C', { style: 1 })], shards = [];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.283 + (R() - .5) * .3, q = r * (i % 2 ? .3 + R() * .08 : .14 + R() * .07), s = r * (.06 + R() * .055), sh = new THREE.Shape(); for (let j = 0; j < 5; j++) { const b = j / 5 * 6.283 + R() * .7, l = s * (.7 + R() * .7); sh[j ? 'lineTo' : 'moveTo'](Math.cos(b) * l, Math.sin(b) * l); }
    const ge = new THREE.ExtrudeGeometry(sh, { depth: r * .035, bevelEnabled: false }); ge.rotateX(-Math.PI / 2);
    const piv = new THREE.Object3D(); piv.position.set(Math.cos(a) * q, 0, Math.sin(a) * q); piv.rotation.y = -a; g.add(piv); const m = new THREE.Mesh(ge, stone[i % 2]); piv.add(m); shards.push({ m, tilt: .25 + R() * .55, lift: r * (.012 + R() * .055), roll: (R() - .5) * .5, delay: q / r });
  }
  const set = k => {
    k = clamp(k); g.visible = k > 0; if (!k) return;
    for (const m of [lip, dark]) m.geometry.setDrawRange(0, Math.ceil(segs.length * Math.min(1, k * 1.25)) * 6);
    pit.scale.setScalar(Math.max(.01, eo(k))); pm.uniforms.op.value = Math.min(1, k * 1.5);
    for (const s of shards) { const u = eo(clamp((k - s.delay * .5) / .6)); s.m.visible = u > 0; s.m.rotation.set(s.roll * u, 0, s.tilt * u); s.m.position.y = -r * .035 + (r * .04 + s.lift) * u; }
  };
  set(0); return { group: g, set };
};

window.Debris3 = function (scene, n = 24, seed = 9) {
  const R = RNG(seed * 17 + 3), g = new THREE.Group(); g.visible = false; scene.add(g);
  const mats = [toon('#C6D6D2', '#64858F', { style: 1 }), toon('#8FADB1', '#41626D', { style: 1 })];
  const bits = Array.from({ length: n }, (_, i) => {
    const ge = new THREE.IcosahedronGeometry(1, 0), a = ge.attributes.position, j = {}; for (let k = 0; k < a.count; k++) { const key = [a.getX(k), a.getY(k), a.getZ(k)].map(v => v.toFixed(2)).join(), f = j[key] || (j[key] = .6 + R() * .75); a.setXYZ(k, a.getX(k) * f, a.getY(k) * f, a.getZ(k) * f); } ge.computeVertexNormals();
    const size = 14 + Math.pow(R(), 2) * 46, m = new THREE.Mesh(ge, mats[i % 2]); m.scale.set(size, size * (.55 + R() * .5), size * (.7 + R() * .5)); g.add(m);
    return { m, size, az: R() * 6.283, out: .25 + R() * .75, up: .2 + R() * .8, ax: v3(R() - .5, R() - .5, R() - .5).normalize(), w: (R() - .5) * 18, a0: R() * 6.28, off: [(R() - .5) * 70, (R() - .5) * 70, (R() - .5) * 70] };
  });
  let B = { p: v3(), power: 1, dir: v3() };
  const G = 2600;
  return {
    group: g,
    burst(x, y, z, power = 1, dir) { B = { p: v3(x, y, z), power, dir: dir ? V(dir).clone().normalize() : v3() }; },
    update(age) {
      g.visible = age >= 0; if (age < 0) return;
      for (const b of bits) {
        const s = B.power * 1000, r = b.size * .55, x0 = B.p.x + b.off[0], y0 = Math.max(r, B.p.y + b.off[1]), z0 = B.p.z + b.off[2];
        let vx = (Math.cos(b.az) * b.out * .8 + B.dir.x) * s, vz = (Math.sin(b.az) * b.out * .8 + B.dir.z) * s, vy = (b.up * 1.1 + B.dir.y * .8) * s;
        const t1 = (vy + Math.sqrt(vy * vy + 2 * G * (y0 - r))) / G; let x, y, z, spin;
        if (age < t1) { x = x0 + vx * age; z = z0 + vz * age; y = y0 + vy * age - G * age * age / 2; spin = age; }
        else { const v2 = (G * t1 - vy) * .3, t2 = 2 * v2 / G, u = Math.min(age - t1, t2), rest = Math.max(0, age - t1 - t2), slide = .12 * (1 - Math.exp(-rest * 6)); x = x0 + vx * t1 + vx * .4 * (u + slide); z = z0 + vz * t1 + vz * .4 * (u + slide); y = r + v2 * u - G * u * u / 2; spin = t1 + u * .5; }
        b.m.position.set(clamp(x, -1270, 1270), Math.max(r, y), clamp(z, -2570, 2570)); b.m.quaternion.setFromAxisAngle(b.ax, b.a0 + b.w * spin);
      }
    },
  };
};

window.Bucket3 = function (scene) {
  const g = new THREE.Group(); scene.add(g);
  const red = toon('#D8433F', '#A32C35'), rim = toon('#E85F55', '#B93B3F'), metal = toon('#9FB5B8', '#5A737C'), inner = toon('#5A1D28', '#46141F', { flat: true });
  const add = (ge, m, y = 0) => mesh(g, ge, m, 0, y, 0);
  add(new THREE.LatheGeometry([[0, 2], [70, 2], [76, 8], [96, 168]].map(q => new THREE.Vector2(...q)), 40), red);
  const lip = add(new THREE.TorusGeometry(97, 8, 8, 40), rim, 170); lip.rotation.x = Math.PI / 2;
  const top = add(new THREE.CircleGeometry(92, 40), inner, 160); top.rotation.x = -Math.PI / 2;
  const h = add(new THREE.TorusGeometry(99, 5, 6, 40, Math.PI), metal, 156); h.rotation.x = -.45;
  const R = RNG(71), ph = [R() * 6, R() * 6], shape = s => { const sh = new THREE.Shape(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.283, q = s * (1 + .2 * Math.sin(a * 3 + ph[0]) + .11 * Math.sin(a * 5 + ph[1])); sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * 1.2, Math.sin(a) * q * .85); } return new THREE.ShapeGeometry(sh); };
  const pud = new THREE.Group(); g.add(pud);
  const lay = (ge, col, y, x, z, order) => { const m = new THREE.Mesh(ge, toon(col, col, { flat: true, decal: true })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = order; pud.add(m); };
  lay(shape(270), '#3F7F88', 1.2, 0, 0, 1); lay(shape(252), '#8FD0CC', 1.4, 0, 0, 2); lay(shape(95), '#D9F6EE', 1.6, 70, -55, 3); lay(shape(40), '#D9F6EE', 1.6, -120, 80, 3);
  const water = k => { k = clamp(k); pud.visible = k > 0; const s = Math.max(.01, eo(k)); pud.scale.set(s, 1, s); pud.position.set(150 * s, 0, 40 * s); };
  water(0); return { group: g, water };
};
})();
