// The 3D stage: one scene, one cast, reused by every 3D shot. Load order: three, engine, chars, sets, toon3d, janitor3d, statues3d, set3d, stage3d, acting3d, fight3d, scene.
const S3 = {}; let STG; function cast() {
  if (STG) return STG; const S = new THREE.Scene(), g = STG = { S }; g.jan = new Janitor3(S);
  if (window.Soldier3 || typeof Soldier3 !== 'undefined') { g.sol = new Soldier3(S); g.que = new Queen3(S); g.sch = new Scholar3(S); g.girl = new Girl3(S); }
  g.halls = {}; g.hall = m => { for (const k in g.halls) g.halls[k].group.visible = false; if (m) { if (!g.halls[m]) g.halls[m] = Hall3(S, m); g.halls[m].group.visible = true; } }; g.extra = {}; return g;
}
// begin a shot: hides everybody, picks the room and the light. Then .pose() the actors you need (pose makes them visible).
const MOODS = {
  night: { amb: '#D4E7E3', ambS: '#A9CDD2', key: [-.55, .7, .55], rimC: '#D8FBF1', rimA: .9, rd: [.8, .6], fogC: '#0F2C39', fog: [2600, 6500], ink: '#16202B', inkS: '#3E5B66' },
  fight: { amb: '#8FB9C0', ambS: '#5C8D9A', key: [-.6, .55, -.35], rimC: '#D8FBF1', rimA: 1, rd: [.8, .6], fogC: '#0F2C39', fog: [2600, 7000], ink: '#0E1720', inkS: '#1F3D49' },
  torch: { amb: '#7FA9B0', ambS: '#49747E', key: [.5, .4, .6], rimC: '#FFE9A8', rimA: .8, rd: [.8, .3], fogC: '#081820', fog: [1200, 4200], ink: '#0E1720', inkS: '#2A4854' },
  closet: { amb: '#FFE9CC', ambS: '#FFE9CC', key: [-.3, .85, .5], rimC: '#FFD9A0', rimA: .8, rd: [-.7, .7], fogC: '#2B1D20', fog: [9000, 9999], ink: '#16202B', inkS: '#3E5B66' },
  dawn: { amb: '#FFF6E6', ambS: '#EDE2CF', key: [-.55, .65, .6], rimC: '#FFFFFF', rimA: .8, rd: [.8, .6], fogC: '#F4ECDC', fog: [2600, 7500], ink: '#2A3440', inkS: '#7A8588' },
};
function begin3(room, mood, o = {}) {
  const g = cast(), m = Object.assign({}, MOODS[mood || 'night'], o); init3(); G3.amb.value.set(m.amb); G3.ambS.value.set(m.ambS); G3.key.value.set(...m.key).normalize(); G3.rimC.value.set(m.rimC); G3.rimA.value = m.rimA; G3.fogC.value.set(m.fogC); G3.fog.value.set(...m.fog); G3.setMul.value.set(m.setMul || '#FFFFFF'); R3.pm.uniforms.rd.value.set(...m.rd); R3.pm.uniforms.ink.value.set(m.ink); R3.pm.uniforms.inkS.value.set(m.inkS);
  g.jan.R.root.visible = g.jan.mopG.visible = false; for (const k of ['sol', 'que', 'sch', 'girl']) if (g[k]) g[k].pose({ visible: false }); for (const k in g.extra) g.extra[k].visible = false; g.hall(room); return g;
}
// extra set pieces, created once by key:  prop('crack1', S => Crack3(S, {...})) ; anything with .group is hidden again by begin3
function prop(key, make) { const g = cast(); if (!g.extra['_' + key]) { const o = make(g.S), gr = o.group || o; g.extra['_' + key] = gr; gr.userData.api = o; } const gr = g.extra['_' + key]; gr.visible = true; return gr.userData.api; }
// camera with eased moves and shake. a/b = {pos, look, fov, roll}; k 0..1 ; sh = shake in world units
function camTo(a, b, k, sh = 0, t = 0) { const m = (p, q) => V(p).clone().lerp(V(q), k), P = m(a.pos, b.pos || a.pos), L = m(a.look, b.look || a.look); if (sh) { const s = v3(Math.sin(t * 91) * sh, Math.cos(t * 77) * sh, Math.sin(t * 63) * sh * .5); P.add(s); L.add(s); } cam3({ pos: P, look: L, fov: lerp(a.fov || 34, b.fov || a.fov || 34, k), roll: lerp(a.roll || 0, b.roll === undefined ? a.roll || 0 : b.roll, k) }); }
// orbit camera: around `at`, angle a (0 = in front, +z), height h, distance r
const orbit = (at, a, h, r, fov = 34, roll = 0) => ({ pos: [at[0] + Math.sin(a) * r, h, at[2] + Math.cos(a) * r], look: at, fov, roll });
// ---------- 2D effects pinned to world points ----------
const PX = new Float32Array(4); // is a world point hidden behind something in the last draw3()?
const hidden3 = (p, tol = 45) => { const [x, y, z] = proj3(p); if (z > 1 || x < 0 || y < 0 || x >= 1080 || y >= 1920) return false; R3.r.readRenderTargetPixels(R3.id, Math.floor(x), Math.floor(1920 - y), 1, 1, PX); const d = -V(p).clone().applyMatrix4(CAM3.matrixWorldInverse).z; return PX[3] > .5 && PX[1] < d - tol; };
const glowEyes = (c, s, a = 1) => { if (!a) return; for (const e of s.eyes()) { if (hidden3(e)) continue; const [x, y, z] = proj3(e), d = CAM3.position.distanceTo(V(e)), r = clamp(11000 / d / Math.tan(CAM3.fov * .00873) * .55, 5, 120); if (z < 1) { glow(c, x, y, r * 5, '#D8FFF6', .7 * a); c.fillStyle = `rgba(240,255,251,${a})`; c.beginPath(); c.ellipse(x, y, r, r * .72, 0, 0, 7); c.fill(); } } };
const impact3 = (c, p, f, r = 300, seed = 1, chips = 0) => { const [x, y, z] = proj3(p); if (z < 1) impact(c, x, y, f, r, seed, chips); };                                   // f = age in 24 fps frames
// crescent smear behind a fast point: fn(time) -> world point; drawn from t-len to t
function trail3(c, fn, t, len = .16, w = 60, colA = '#FFD65A', colB = '#FFFFFF', al = .9) {
  const n = 14, P = []; for (let i = 0; i <= n; i++) { const q = proj3(fn(t - len * (1 - i / n))); if (q[2] > 1) return; P.push(q); } let L = 0; for (let i = 1; i <= n; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (L < 60) return;
  for (const [k, col, a] of [[1, colA, al * .75], [.42, colB, al]]) { const A = [], B = []; P.forEach((p, i) => { const q = P[Math.min(n, i + 1)], r = P[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1, h = w * k * .5 * Math.pow(i / n, .8); A.push([p[0] - dy / l * h, p[1] + dx / l * h]); B.unshift([p[0] + dy / l * h, p[1] - dx / l * h]); }); c.save(); c.globalAlpha = a; poly(c, A.concat(B), col); c.restore(); }
}
// radial speed lines towards a screen point
function rush(c, t, x = 540, y = 900, al = .5, n = 40, r0 = 420) { const R = RNG(Math.floor(t * 12) * 7 + 3); c.save(); c.translate(x, y); for (let i = 0; i < n; i++) { const a = R() * 6.283, q = r0 + R() * 500, w = .004 + R() * .012; poly(c, [[Math.cos(a) * q, Math.sin(a) * q], [Math.cos(a - w) * 2200, Math.sin(a - w) * 2200], [Math.cos(a + w) * 2200, Math.sin(a + w) * 2200]], `rgba(216,251,241,${al * (.3 + R() * .7)})`); } c.restore(); }
// cartoon dust: soft-edged lit puffs rolling out along the floor from a world point; q = age in s
function puff3(c, p, q, r = 300, n = 12, seed = 1, col = '#A9CFD2') {
  if (q < 0 || q > 1.1) return; const R = RNG(seed), L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(), d = r * eo(q * 1.5) * (.55 + R() * .6), w = V(p).clone().add(v3(Math.cos(a) * d, 14 + (30 + R() * 90) * eo(q), Math.sin(a) * d)), [x, y, z] = proj3(w), D = CAM3.position.distanceTo(w); const s = 1500 / D * (40 + 84 * eo(q * 1.4)) * (.6 + R() * .7) * clamp(1.5 - q * 1.2); if (z < 1 && D > 160) L.push([D, x, y, Math.min(s, 260)]); }
  L.sort((a, b) => b[0] - a[0]); const al = clamp(1.25 - q * 1.35) * .55; for (const [, x, y, s] of L) { const g = c.createRadialGradient(x - s * .3, y - s * .35, s * .1, x, y, s); g.addColorStop(0, rgba(mixc(col, '#FFFFFF', .35), al)); g.addColorStop(.62, rgba(col, al * .8)); g.addColorStop(.86, rgba(mixc(col, '#1F4A58', .45), al * .5)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
}
const breathe = T => Math.sin(T * 4.4) * 1.6;
const wake3 = (T, ks) => key(T, ks);
