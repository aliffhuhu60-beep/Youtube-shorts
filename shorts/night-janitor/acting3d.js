// The Night Janitor: character acting in the 3D hall (hook face push mop corridor nice1 shrug window empty tonight).
// Cameras move on t (24 fps), bodies act on T (twos). IIFE so nothing here collides with the other shot files.
(() => {
const TAU = Math.PI * 2, PI = Math.PI;
const K3 = (t, ks) => key(t, ks);
// blink: 1 frame half, 3 frames shut, 1 frame half
const blink = (t, ats, base) => { for (const a of ats) { const q = t - a; if (q >= 0 && q < .125) return 1; if ((q >= -.042 && q < 0) || (q >= .125 && q < .167)) return Math.max(base, .75); } return base; };
// mop from grip point c (ground space) to the head target h
const mopTo = (c, h, o = {}) => { const d = [h[0] - c[0], h[1] - c[1], h[2] - c[2]]; return Object.assign({ c, d, dn: Math.hypot(...d), up: 190 }, o); };
const column = (key_, x, z, s = 1) => { const a = prop(key_, S => { const g = new THREE.Group(); S.add(g); const m = toon('#173945', '#0C222D'), add = (ge, y) => { const q = new THREE.Mesh(ge, m); q.position.y = y; g.add(q); }; add(new THREE.BoxGeometry(250, 80, 250), 40); add(new THREE.CylinderGeometry(112, 92 + 34, 60, 28), 110); add(new THREE.CylinderGeometry(78, 92, 2200, 28), 1240); return { group: g }; }); a.group.position.set(x, 0, z); a.group.scale.setScalar(s); return a; };
const bucketAt = (x, z, yaw = 0, water = 0) => { const b = prop('A_bucket', S => Bucket3(S)); b.group.position.set(x, 0, z); b.group.rotation.y = yaw; b.water(water); return b; };
const plinthAt = (key_, o, x, z) => { const p = prop(key_, S => Plinth3(S, o)); p.group.position.set(x, 0, z); return p; };
const hallT = (g, room, t) => { if (g.halls[room]) g.halls[room].update(t); };

// ---------------- hook: he mops; behind his back the queen turns her head ----------------
S3.hook = (c, t, T, d) => {
  const g = begin3('night', 'night'); hallT(g, 'night', t);
  plinthAt('A_plQ', { w: 340, h: 250, d: 340 }, 235, -260);
  const hy = K3(T, [[.3, .75], [.45, .92], [1.15, -1.02], [1.4, -.8], [1.6, -.86]]);
  g.que.pose({ x: 235, y: 250, z: -260, s: .9, yaw: -.12, head: { yaw: hy, pitch: K3(T, [[.45, -.05], [1.3, .26], [1.55, .2]]), roll: K3(T, [[.45, .04], [1.2, -.16], [1.45, -.12]]) }, hR: [46, -205, 80], side: -.03, eyes: T > 1.33 ? K3(T, [[1.33, .3], [1.58, 1.25], [1.75, 1]]) : 0 });
  // mop rhythm eases to a stop, then he senses it
  const tm = K3(T, [[0, 0], [1.45, 1.45, x => x], [1.8, 1.62, eo]]), m = Math.sin(tm * 5.4 + .5), lead = Math.sin(tm * 5.4 + 1.3), amp = K3(T, [[1.5, 1], [1.85, .35]]);
  const sx = 30 * lead * amp, X = -125, hx = 30 + 190 * m * amp, hz = 250 + 40 * Math.sin(tm * 10.8) * amp;
  const up = K3(T, [[1.62, 0], [1.76, -.18], [2.1, 1.12], [2.35, 1]]), antic = Math.max(0, -up);
  g.jan.pose({ x: X + sx, z: 150, yaw: .12, crouch: 40 - 26 * up + 40 * antic + 6 * Math.abs(m) * amp, bend: .24 - .2 * up + .12 * antic, side: .07 * m * amp - .03, twist: .2 * m * amp + K3(T, [[2.0, 0], [2.4, .22]]), breath: breathe(T),
    fL: { x: -76 - sx, z: 30, yaw: -.3 }, fR: { x: 66 - sx, z: -28, yaw: .25 },
    head: { yaw: K3(T, [[1.95, 0], [2.08, -.1], [2.45, .66], [2.65, .58]]), pitch: K3(T, [[1.6, .14], [1.78, .2], [2.15, -.1], [2.4, -.05]]), roll: K3(T, [[2.1, -.06], [2.5, .1]]), y: Math.sin(tm * 10.8) * 3 * amp },
    face: { lid: blink(t, [.8], K3(T, [[1.75, .5], [1.95, .2]])), mouth: T > 2.0 ? 'o' : 'sad', ly: K3(T, [[1.7, .8], [1.9, -.15]]), lx: K3(T, [[1.82, 0], [1.95, 1.05]]), brow: K3(T, [[1.85, 0], [2.05, .9], [2.25, .65]]) },
    tail: [-16 * Math.sin(tm * 5.4 - .3) * amp, 0], keys: .3 * Math.sin(tm * 5.4 - .9) * amp,
    mop: mopTo([-10 - 20 * X * 0 + 55 * m * amp, 440 + 8 * antic, 108], [hx, 62, hz], { gL: -110, gR: 70, floor: 0, drag: [-.8 * Math.cos(tm * 5.4 + .1) * amp, 0, 0] }) });
  bucketAt(-330, -60, .4, .5);
  camTo({ pos: [60, 800, 2120], look: [30, 555, 0], fov: 41 }, { pos: [-10, 750, 1930], look: [45, 580, 0], fov: 40 }, io(t / d));
  draw3(c, g.S, { shadow: .35, lw: 6, focus: [0, 500, 0] });
  if (T > 1.33) glowEyes(c, g.que, .8 * seg(T, 1.33, 1.6));
  if (t > .45) { const [x, y] = proj3([235, 1010, -240]); crumbs(c, x, y, t - .45, 26, 5); }
  dust(c, t);
};

// ---------------- face: eyes come back to us, chest follows ----------------
S3.face = (c, t, T, d) => {
  const g = begin3('night', 'night'); hallT(g, 'night', t);
  g.que.pose({ x: 335, z: -650, s: .95, yaw: -.55, head: { yaw: -.35, pitch: .14, roll: -.12 }, eyes: 1, hR: [46, -205, 80] });
  g.sch.pose({ x: -330, z: -1100, yaw: .55, head: { yaw: .15 }, eyes: 0 });
  const hy = K3(T, [[.25, .5], [.38, .62], [.62, -.09], [.85, 0]]), chest = K3(T, [[.33, .22], [.46, .27], [.8, -.05], [1.05, 0]]);
  const sigh = K3(T, [[.9, 0], [1.2, -.35], [1.6, 1], [2.0, .75]]);
  g.jan.pose({ x: 0, yaw: .06, twist: chest, bend: .06 + .05 * sigh, side: -.045, crouch: 8 + 9 * sigh, shrug: -.35 * sigh + .15, breath: breathe(T) * 1.6,
    head: { yaw: hy, pitch: K3(T, [[.3, .0], [.55, .1], [.85, .05], [1.25, -.03], [1.65, .1], [1.95, .08]]), roll: K3(T, [[.4, -.03], [.75, .08], [1.05, .06]]), y: Math.sin(T * 4.4) * 2.5 },
    face: { lid: blink(t, [.33, 1.5], K3(T, [[.3, .28], [.62, .52], [1.2, .46]])), mouth: T > 1.55 ? 'smirk' : 'flat', lx: K3(T, [[.2, 1], [.42, -.1], [.6, 0]]), brow: K3(T, [[.4, .1], [.65, -.3], [1.2, -.15]]) },
    tail: [6 * Math.sin(T * 3), 0], mop: { c: [-160, 455 - 6 * sigh, 90], d: [.1, -1, .03], up: 250, dn: 420, gL: 0, floor: 0 }, hR: [28, -240, 20] });
  camTo({ pos: [-190, 690, 1400], look: [-6, 652, 0], fov: 27 }, { pos: [20, 700, 1270], look: [-4, 668, 0], fov: 26.5 }, io(t / d));
  draw3(c, g.S, { lw: 6, focus: [0, 700, 0] });
  glowEyes(c, g.que, .75);
  dust(c, t, 26, '#DDF3EC', .4, 8);
};

// ---------------- push: three little heaves against the soldier ----------------
const HV = [.1, .63, 1.16], HL = .53, STEP = 62;
const heaveSum = (T, a, b) => HV.reduce((s, h) => s + seg(T - h, a, b), 0);
const slide = T => STEP * HV.reduce((s, h) => { const q = seg(T - h, .15, .34); return s + (q < 1 ? io(q) : 1); }, 0);
S3.push = (c, t, T, d) => {
  const g = begin3('night', 'night'); hallT(g, 'night', t);
  const yaw = 1.22, F = [Math.sin(yaw), Math.cos(yaw)], at = (a, side = 0) => [-270 + F[0] * a + F[1] * side, F[1] * a - F[0] * side];
  const i = HV.filter(h => T >= h).length - 1, u = i < 0 ? 0 : T - HV[i];
  const hips = i < 0 ? K3(T, [[0, 0], [.1, -10]]) : K3(u, [[0, -10], [.1, -62], [.25, 98, eo], [.34, 76], [.53, -10]]);
  const drive = i < 0 ? 0 : K3(u, [[0, 0], [.1, -.35], [.25, 1, eo], [.36, .75], [.53, 0]]), load = Math.max(0, -drive);
  const D = slide(T), root = D + hips * .9 - .9 * -10 * 0;
  // feet: planted through the drive, stepped up after it (front first, then back)
  const foot = (base, t0, side) => { let a = base, y = 0, p = 0; for (const h of HV) { const q = seg(T - h, t0, t0 + .15); a += STEP * io(q); if (q > 0 && q < 1) { y = 34 * Math.sin(q * PI); p = -.35 * Math.sin(q * PI); } } return { x: side, y, z: a - root, yaw: side * .003, pitch: p }; };
  const fL = foot(-120, .37, -62), fR = foot(75, .3, 58); if (fL.y === 0) { fL.pitch = -.32 * clamp(drive); fL.y = 16 * clamp(drive); }
  // the statue answers a beat late, tips away, then rocks back and rings
  const sA = slide(T - .05); let tip = 0; for (const h of HV) { const q = T - h - .17; if (q > 0 && q < .55) tip += q < .12 ? .15 * eo(q / .12) : .15 * Math.cos((q - .12) * 17) * Math.exp(-(q - .12) * 7); }
  const C = at(415 + sA);
  g.sol.pose({ x: C[0], z: C[1], s: .86, yaw: -.62, hL: [-70, -300, 30], hR: [60, -270, 90], head: { yaw: -.2, pitch: .1 + tip, roll: tip * .6 }, fist: 1 });
  const piv = v3(C[0] + F[0] * 130, 0, C[1] + F[1] * 130), q = new THREE.Quaternion().setFromAxisAngle(v3(F[1], 0, -F[0]), tip), R = g.sol.root; R.position.sub(piv).applyQuaternion(q).add(piv); R.quaternion.premultiply(q); R.updateMatrixWorld(true);
  const hand = (side, y) => { const p = at(415 + D - 104, side), w = v3(p[0], y, p[1]); return w; };
  const J = at(root);
  g.jan.pose({ x: J[0], z: J[1], yaw, crouch: 70 + 34 * load - 22 * clamp(drive), bend: .62 + .14 * load - .06 * clamp(drive), pitch: .1 + .07 * clamp(drive), side: .05 * drive, twist: -.14 + .06 * drive, shrug: .3 + .6 * clamp(drive), breath: breathe(T * 2),
    fL, fR, kL: [-.25, 0, 1], kR: [.3, 0, 1], wL: hand(62, 392), wR: hand(-66, 335), eL: [-.8, -.7, -.2], eR: [.8, -.7, -.2], dL: [.1, .85, -.45], dR: [-.1, .85, -.45], nL: [0, -.4, -1], nR: [0, -.4, -1],
    head: { level: .5, yaw: -.78, pitch: .1 + .16 * clamp(drive), roll: -.08 + .05 * drive, y: -6 },
    face: { lid: blink(t, [.56], drive > .3 ? .72 : .4), mouth: 'grit', bt: .55, brow: -.25, sweat: 1 + (T * .6) % 1, lx: .7 }, tail: [0, -22 * drive], keys: -.5 * drive });
  bucketAt(-430, 330, .3, 0);
  const sh = i >= 0 && u > .22 && u < .36 ? 4 : 0;
  camTo({ pos: [-170, 560, 2340], look: [-20, 505, 0], fov: 39 }, { pos: [70, 600, 2160], look: [45, 500, 0], fov: 39 }, io(t / d), sh, t);
  draw3(c, g.S, { shadow: .4, lw: 6, focus: [0, 450, 0] });
  HV.forEach((h, k) => { const P = at(415 + slide(h + .2) + 40); puff3(c, [P[0], 0, P[1]], T - h - .2, 120, 6, 9 + k); });
  if (i >= 0 && u > .2) { const [x, y] = proj3([C[0] - 40, 780, C[1]]); crumbs(c, x, y, u - .2, 14, 9 + i); }
  dust(c, t);
};

// ---------------- mop: long figure eights, weight from foot to foot ----------------
S3.mop = (c, t, T, d) => {
  const g = begin3('night', 'night'); hallT(g, 'night', t);
  const wet = prop('A_wet', S => { const [cv, x] = mk(512, 512); for (const [cx, cy, r, a] of [[256, 256, 250, .4], [180, 280, 130, .3], [350, 220, 110, .3]]) { x.fillStyle = rgrad(x, cx, cy, r, `rgba(178,240,234,${a})`, `rgba(150,220,218,${a * .7})`, 'rgba(120,200,205,0)'); x.fillRect(0, 0, 512, 512); } x.strokeStyle = 'rgba(232,255,250,.35)'; x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(256 + (i % 3 - 1) * 70, 256, 60 + i * 17, 30 + i * 8, 0, .3 + i, 1.6 + i); x.stroke(); } const m = setMat(canvasTex(cv), { transparent: true }), q = new THREE.Mesh(new THREE.PlaneGeometry(900, 560), m); q.rotation.x = -PI / 2; q.position.set(0, .8, 250); S.add(q); return { group: q }; });
  const w = TAU / 1.55, ph = T * w - .5, path = q => [235 * Math.sin(q), 255 + 100 * Math.sin(2 * q)];
  const [hx, hz] = path(ph), [bx, bz] = path(ph - .3), vx = hx - bx, vz = hz - bz, vl = Math.hypot(vx, vz) || 1, sp = Math.min(1, vl / 70);
  const lead = Math.sin(ph + .55), sx = 62 * lead, tw = .34 * Math.sin(ph + .3);
  g.jan.pose({ x: sx, z: 0, yaw: .08, crouch: 42 + 40 * Math.abs(lead), bend: .34 + .06 * Math.cos(2 * ph), side: .13 * Math.sin(ph + .4), twist: tw, breath: breathe(T),
    fL: { x: -112 - sx, z: -5, yaw: -.38 }, fR: { x: 112 - sx, z: 35, yaw: .3 }, kL: [-.4, 0, 1], kR: [.4, 0, 1],
    head: { level: .2, yaw: .28 * Math.sin(ph - .25), pitch: .12, roll: -.09 * Math.sin(ph - .1), y: 3 * Math.sin(2 * ph - .6) },
    face: { lid: blink(t, [.95], .46), mouth: 'smile', lx: .5 * Math.sin(ph + .15), ly: .75, brow: .15 }, tail: [-22 * Math.sin(ph - .25), 0], keys: .45 * Math.sin(ph - .8),
    mop: mopTo([hx * .3, 428 - 28 * Math.abs(Math.sin(ph)), 112 + (hz - 265) * .35], [hx, 66, hz], { gL: -120, gR: 72, floor: 0, drag: [-vx / vl * 1.1 * sp, 0, -vz / vl * 1.1 * sp] }) });
  wet.group.position.x = 0; bucketAt(-345, -150, .9, 0); column('A_col', 620, 250);
  camTo(orbit([10, 350, 90], -.34, 930, 1860, 38), orbit([0, 340, 100], .06, 890, 1750, 38), io(t / d));
  draw3(c, g.S, { shadow: .38, lw: 6, focus: [0, 450, 0] });
  dust(c, t, 34);
};

// ---------------- corridor: walks away; the heads follow ----------------
const V_W = 310, P_W = .9;
S3.corridor = (c, t, T, d) => {
  const g = begin3('night', 'night'); hallT(g, 'night', t);
  const Z0 = 500, pos = q => Z0 - V_W * q, u = T / P_W + .12;
  const foot = (off, side) => { const v = u + off, i = Math.floor(v), f = v - i, VP = V_W * P_W, lead = .3 * VP; let a = VP * (i - off - .12) + lead, y = 0, p = 0; if (f > .6) { const q = (f - .6) / .4; a += VP * io(q); y = 46 * Math.sin(q * PI); p = K3(q, [[0, 0], [.3, -.7], [.75, .1], [1, .35]]); } else p = f < .1 ? .35 * (1 - f / .1) : f > .5 ? -.25 * (f - .5) / .1 : 0; return { x: side * 44, y: y + (f > .5 && f < .6 ? 10 * (f - .5) / .1 : 0), z: a - V_W * T, yaw: side * .14, pitch: p }; };
  const s2 = Math.sin(u * TAU), bob = Math.cos((u - .09) * TAU * 2);
  g.jan.pose({ x: 14 * s2, z: pos(T), yaw: PI, fL: foot(0, -1), fR: foot(.5, 1), crouch: 26 + 13 * bob, bend: .13 + .02 * bob, side: -.07 * s2, twist: .14 * Math.cos(u * TAU), roll: .025 * s2, breath: breathe(T),
    head: { yaw: -.08 * Math.cos((u - .1) * TAU), pitch: .08 + .04 * Math.cos((u - .18) * TAU * 2), roll: .06 * Math.sin((u - .12) * TAU) },
    face: { lid: .5 }, hL: [-52 - 8 * s2, -232, 14 + 68 * Math.cos(u * TAU)], keys: .5 * Math.sin((u - .2) * TAU * 2), tail: [-14 * s2, 18],
    mop: mopTo([150 + 8 * s2, 370 + 10 * bob, -6], [215 + 24 * Math.sin((u - .15) * TAU), 62, -285], { up: 190, gR: 0, floor: 0, drag: [.25 * Math.sin((u - .25) * TAU), 0, .9] }) });
  // each statue waits until he has gone by, then turns its head after him (lagging)
  const look = (sx, sz, yaw, t0, rest) => { const q = Math.max(0, T - .25), a = Math.atan2(-sx, pos(q) - sz) - yaw, A = Math.atan2(Math.sin(a), Math.cos(a)), k = K3(T, [[t0, 0], [t0 + .12, -.12], [t0 + .55, 1.1], [t0 + .75, 1]]); return lerp(rest, clamp(A, -1.3, 1.3), k); };
  const st = (s, x, z, yaw, t0, rest, o) => s.pose(Object.assign({ x, z, yaw, head: { yaw: look(x, z, yaw, t0, rest), pitch: .16 * seg(T, t0 + .2, t0 + .8), roll: rest * .1 }, eyes: seg(T, t0 + .45, t0 + .7) }, o));
  plinthAt('A_plG', { w: 220, h: 200, d: 220 }, 350, -420);
  st(g.sol, -400, 130, 1.05, .35, -.15, { s: .82, hL: [-70, -310, 20], hR: [40, -330, 40] });
  st(g.que, 380, -80, -1.0, .6, .2, { s: .86, hR: [46, -205, 80] });
  st(g.sch, -370, -620, .85, .85, -.2, { book: 1 });
  st(g.girl, 350, -420, -.75, 1.05, .25, { y: 200, bird: 1 });
  camTo({ pos: [150, 850, 2000], look: [-10, 400, -200], fov: 43 }, { pos: [20, 720, 1720], look: [0, 390, -300], fov: 43 }, io(t / d));
  draw3(c, g.S, { shadow: .42, lw: 6, focus: [0, 500, 100] });
  for (const s of [g.sol, g.que, g.sch, g.girl]) { const e = s.p.eyes; if (e) glowEyes(c, s, .55 * e); }
  dust(c, t, 46);
};

// ---------------- nice1: pleased; a small wave to nobody ----------------
S3.nice1 = (c, t, T, d) => {
  const g = begin3('night', 'night'); hallT(g, 'night', t);
  g.que.pose({ x: 290, z: -620, s: .95, yaw: -.35, head: { yaw: -.3, pitch: .1 }, hR: [46, -205, 80] });
  g.sol.pose({ x: -430, z: -900, s: .85, yaw: .6, head: { yaw: .2 } });
  const up = K3(T, [[0, 0], [.14, -.14], [.46, 1.1], [.66, 1]]), wv = seg(T, .46, .6) * (1 - seg(T, 1.15, 1.35)), wave = Math.sin((T - .5) * 13) * wv;
  const nod = K3(T, [[.55, 0], [.68, -.07], [.9, .17], [1.15, -.02], [1.35, 0]]);
  g.jan.pose({ x: 0, yaw: -.14, crouch: 6 - 10 * up, bend: .05 - .09 * up, side: .08 * up, twist: -.08 * up, shrug: .2 * up, breath: breathe(T) * 1.4,
    head: { yaw: K3(T, [[.1, .12], [.55, -.12], [.75, -.07]]), pitch: -.14 * K3(T, [[.08, 0], [.55, 1.15], [.75, 1]]) + nod, roll: K3(T, [[.15, -.02], [.6, .15], [.85, .11]]), y: Math.sin(T * 4.4) * 2 },
    face: { lid: blink(t, [.96], K3(T, [[.3, .46], [.6, .36]])), mouth: T > .2 ? 'smile' : 'flat', brow: K3(T, [[.15, 0], [.45, .8], [.7, .55]]), ly: K3(T, [[.2, 0], [.4, -.4]]), lx: -.2 },
    hR: [lerp(34, 62, up) + 26 * wave, lerp(-245, -34, up), lerp(14, 150, up)], eR: [1, -.7, -.1], dR: up > .4 ? [.35 * wave + .05, 1, .15] : undefined, nR: up > .4 ? [0, 0, -1] : undefined,
    tail: [8 * Math.sin(T * 5 - 1), 0], mop: { c: [-148, 430, 90], d: [.06, -1, .04], up: 215, dn: 390, gL: 0, floor: 0 } });
  camTo(orbit([10, 650, 0], -.2, 720, 1520, 29), orbit([14, 662, 0], .08, 705, 1420, 29), io(t / d));
  draw3(c, g.S, { lw: 6, focus: [0, 700, 0] });
  flash(c, .55 - t * 2.4); dust(c, t, 26, '#DDF3EC', .4, 4);
};

// ---------------- shrug: in the warm closet ----------------
S3.shrug = (c, t, T, d) => {
  const g = begin3(null, 'closet'); back0(c, 'closet', .7, 3);
  const s = K3(T, [[.12, 0], [.27, -.22], [.5, 1.14], [.66, .96], [.76, 1], [1.08, 1.03], [1.3, -.12], [1.46, .02]]), S = clamp(s), late = K3(T, [[.3, 0], [.62, 1.1], [.78, 1], [1.15, 1], [1.42, -.06], [1.56, 0]]);
  const h = (sg, k) => [sg * lerp(30, 104 + k, S), lerp(-240, -132 + k, s), lerp(16, 112, S)];
  g.jan.pose({ x: 0, yaw: .14, crouch: 14 - 14 * s, bend: .09 - .12 * s, side: -.075 * late - .02, twist: .1 * late, shrug: s * 1.9, breath: breathe(T),
    head: { yaw: -.14 * late, pitch: .02 - .04 * late, roll: .2 * late, y: -14 * S }, face: { lid: blink(t, [.12, 1.36], .5 - .14 * S), brow: 1.1 * late, mouth: late > .55 ? 'sad' : 'flat', lx: .45 * late, ly: -.2 * late },
    hL: h(-1, 14), hR: h(1, -12), eL: [-1, -.8, -.25], eR: [1, -.8, -.25], dL: S > .35 ? [-.75, .12, .65] : undefined, dR: S > .35 ? [.75, .12, .65] : undefined, nL: S > .35 ? [.1, -1, .15] : undefined, nR: S > .35 ? [-.1, -1, .15] : undefined,
    fL: { x: -60, z: 6 }, fR: { x: 68, z: -14 }, keys: .3 * Math.sin(T * 9) * (1 - seg(T, 1.3, 1.7)) + .1, tail: [5 * late, 0] });
  camTo({ pos: [-70, 660, 1600], look: [0, 545, 0], fov: 35 }, { pos: [60, 650, 1740], look: [0, 537, 0], fov: 35 }, io(t / d));
  bucketAt(-215, 330, .5, 0);
  draw3(c, g.S, { lw: 6, focus: [0, 600, 0] });
  glow(c, 540, 60, 620, '#FFC46A', .5); dust(c, t, 26, '#FFE2A8', .5);
};

// ---------------- window: a draught finds him ----------------
S3.window = (c, t, T, d) => {
  const g = begin3('night', 'night'); hallT(g, 'night', t);
  const Z = -1500, hug = K3(T, [[.08, 0], [.2, -.14], [.52, 1.1], [.7, 1]]), H = clamp(hug), shiver = (T > .5 && T < 1.15 ? (Math.floor(T * 12) % 2 ? 1 : -1) : 0), rub = Math.sin(T * 15) * seg(T, .55, .7) * (1 - seg(T, 1.5, 1.7));
  g.jan.pose({ x: 165 + 3 * shiver, z: Z, yaw: -.78, crouch: 10 + 16 * H, bend: .04 + .17 * H, side: -.04, twist: -.1 * H, shrug: 1.4 * H, breath: breathe(T) * 1.5,
    head: { yaw: K3(T, [[.9, 0], [1.02, .1], [1.4, -.22], [1.6, -.16]]), pitch: K3(T, [[.2, 0], [.55, .17], [.95, .14], [1.08, .2], [1.45, -.22], [1.65, -.18]]), roll: .07 * H + .025 * shiver, y: -12 * H },
    face: { lid: blink(t, [.9], K3(T, [[.4, .4], [.6, .66], [1.1, .6], [1.4, .3]])), mouth: T > .45 && T < 1.2 ? 'grit' : 'flat', lx: -.45, ly: K3(T, [[1.1, .1], [1.35, -.5]]), brow: K3(T, [[.3, 0], [.6, -.2], [1.1, -.1], [1.4, .6]]), bt: -.4 * H },
    hL: [lerp(-30, 140, H), lerp(-240, -92, H) + 16 * rub, lerp(14, 118, H)], hR: [lerp(30, -142, H), lerp(-240, -128, H) - 16 * rub, lerp(14, 130, H)], eL: [-1, -1, .1], eR: [1, -1, .1], nL: [-.2, 0, 1], nR: [.2, 0, 1], dL: H > .5 ? [1, .25, -.1] : undefined, dR: H > .5 ? [-1, .25, -.1] : undefined,
    fL: { x: -36, z: 10 }, fR: { x: 40, z: -12 }, tail: [46 + 14 * Math.sin(T * 9), -10 + 8 * Math.sin(T * 13)], keys: .12 * shiver });
  plinthAt('A_plW', { w: 230, h: 260, d: 230 }, -200, -2050);
  g.girl.pose({ x: -200, y: 260, z: -2050, s: 1.05, yaw: .5, head: { yaw: .2 }, bird: 1 });
  camTo({ pos: [-130, 590, Z + 1680], look: [90, 565, Z], fov: 35 }, { pos: [130, 620, Z + 1560], look: [110, 560, Z], fov: 35 }, io(t / d));
  draw3(c, g.S, { shadow: .35, lw: 6, focus: [165, 650, Z] });
  shaft(c, 240, 420, 40, 900, 260, 1950, '#BFEDE6', .2); dust(c, t, 30);
};

// ---------------- empty: the plinth nobody stands on ----------------
S3.empty = (c, t, T, d) => {
  const g = begin3('night', 'night'); hallT(g, 'night', t);
  plinthAt('A_plE', { w: 330, h: 330, d: 330, plaque: true }, -110, -250);
  const tilt = K3(T, [[.55, 0], [.72, -.04], [1.15, .24], [1.4, .19]]), shift = K3(T, [[.3, 0], [.5, -6], [1.05, 34], [1.3, 28]]);
  g.jan.pose({ x: 200 + shift, z: 340, yaw: PI + .42, crouch: 14 + 8 * Math.sin(seg(T, .3, 1.05) * PI), bend: .05, side: .05 + .07 * seg(T, .4, 1.15), twist: -.1 * seg(T, .6, 1.3), breath: breathe(T) * 1.8, shrug: .25 * seg(T, 1.3, 1.6),
    head: { yaw: K3(T, [[.45, .2], [1.05, -.36], [1.3, -.3]]), pitch: K3(T, [[.5, .06], [1.1, -.08]]), roll: tilt, y: Math.sin(T * 4.4) * 2 }, face: { lid: .4 },
    fL: { x: -68 - shift, z: 18, yaw: -.25 }, fR: { x: 50 - shift, z: -24, yaw: .2 }, tail: [-shift * .4, 0], keys: .25 * Math.sin(T * 5) * (1 - seg(T, 1, 1.9)),
    hR: [62, -236, 30], mop: mopTo([-165, 400, 40], [-205, 62, 135], { up: 250, gL: 0, floor: 0 }) });
  g.sch.pose({ x: -365, z: 90, s: .93, yaw: 1.0, head: { yaw: K3(T, [[1.0, -.2], [1.15, -.3], [1.6, .45], [1.8, .4]]), pitch: .1 }, eyes: seg(T, 1.45, 1.7), book: 1 });
  camTo({ pos: [90, 1340, 2180], look: [10, 470, -100], fov: 40 }, { pos: [-10, 830, 1940], look: [20, 460, -100], fov: 40 }, io(t / d));
  draw3(c, g.S, { shadow: .4, lw: 6, focus: [0, 450, 0] });
  { const [x, y] = proj3([-110, 330, -250]); shaft(c, x - 60, 260, x, 520, -40, y, '#D8FBF1', .42); glow(c, x, y, 300, '#D8FBF1', .2); }
  if (T > 1.45) glowEyes(c, g.sch, .6 * seg(T, 1.45, 1.7));
  dust(c, t, 40);
};

// ---------------- tonight: the look, then the mop planted like a spear ----------------
S3.tonight = (c, t, T, d) => {
  const g = begin3('night', 'night'); hallT(g, 'night', t);
  if (t < 1.25) {
    g.que.pose({ x: 290, z: -650, s: .95, yaw: -.5, head: { yaw: -.35, pitch: .12 }, hR: [46, -205, 80] });
    g.sol.pose({ x: -350, z: -800, s: .85, yaw: .5, head: { yaw: .3, pitch: .1 } });
    const k = K3(T, [[.14, 0], [.26, -.2], [.55, 1.12], [.75, 1]]), K = clamp(k);
    g.jan.pose({ x: 0, yaw: -.04, bend: .03 + .1 * k, crouch: 6 + 6 * k, shrug: .5 * k, side: -.02, twist: .08 * seg(T, .3, .8), breath: breathe(T) * (1 + K),
      head: { pitch: K3(T, [[.18, .02], [.32, -.1], [.62, .17], [.85, .12]]), yaw: K3(T, [[.2, .08], [.6, -.02]]), roll: .03 * (1 - K), y: Math.sin(T * 4.4) * 1.5 },
      face: { lid: blink(t, [.16], lerp(.5, .3, K)), bt: .9 * K, brow: -.6 * K, mouth: T > .8 ? 'grit' : 'flat', ly: -.1 * K, pupil: 15 - 2 * K },
      hR: [34, -235, 30], tail: [5 * Math.sin(T * 4), 0], mop: { c: [-180, 450 + 34 * K, 85], d: [.07, -1, .03], up: 250, dn: 420, gL: 0, floor: 0 } });
    camTo({ pos: [-30, 660, 1450], look: [-4, 660, 0], fov: 27 }, { pos: [20, 625, 1180], look: [-2, 678, 0], fov: 27 }, io(t / 1.25));
    draw3(c, g.S, { lw: 6.5, focus: [0, 700, 0] });
    dust(c, t, 26, '#DDF3EC', .4, 8); return;
  }
  const q = T - 1.25, HIT = .34;
  const gy = K3(q, [[0, 455], [.2, 590, eo], [.25, 594], [HIT, 415, ei]]);           // butt of the handle: gy - 415
  const after = q - HIT, ring = after > 0 ? Math.sin(after * 30) * Math.exp(-after * 7) : 0;
  const wind = K3(q, [[0, 0], [.22, 1], [HIT, -1, ei], [.48, -.45], [.7, 0]]), up = Math.max(0, wind), dn = Math.max(0, -wind);
  plinthAt('A_plT', { w: 300, h: 260, d: 300 }, -340, -650);
  g.que.pose({ x: -340, y: 260, z: -650, s: .9, yaw: .45, head: { yaw: .35, pitch: .2 }, eyes: seg(q, .8, 1.1), hR: [46, -205, 80] });
  g.jan.pose({ x: -12, z: 0, yaw: .16, crouch: 30 - 26 * up + 52 * dn, bend: .08 - .12 * up + .2 * dn, side: -.06 * up + .08 * dn - .02, twist: .2 * up - .14 * dn - .05, shrug: .8 * up - .2 * dn, breath: breathe(T),
    fL: { x: -118, z: 22, yaw: -.4 }, fR: { x: 116, z: -18, yaw: .32 }, kL: [-.4, 0, 1], kR: [.4, 0, 1],
    head: { yaw: K3(q, [[0, -.05], [.24, .12], [.45, -.1], [.7, -.05]]), pitch: K3(q, [[0, .08], [.22, -.1], [HIT + .08, .24], [.62, .04], [.8, .08]]), roll: -.04 * up + .05 * dn },
    face: { lid: blink(t, [2.45], q > HIT - .05 && after < .14 ? .5 : .3), bt: .9, brow: -.55, mouth: after > -.05 && after < .28 ? 'grit' : 'flat' },
    hL: [-92 - 26 * up, -160 + 60 * up, 30 + 40 * up], eL: [-1, -.2, -.6], fistL: 1, axL: [0, 1, .3],
    tail: [10 * ring, 14 * ring + 20 * dn], keys: .6 * ring,
    mop: { c: [186 - 14 * up, gy, 96], d: [-.04 - .16 * up, 1, -.02], up: 415, dn: 400, gR: 0, side: [.35, 0, 1], flex: [46 * ring, 0, 0], drag: [.55 * ring + .1, -1.9 + 1.2 * up - .8 * ring, .1] } });
  const sh = after > 0 && after < .25 ? 12 * Math.exp(-after * 10) : 0;
  camTo({ pos: [-120, 290, 1620], look: [30, 515, 0], fov: 40 }, { pos: [30, 320, 1800], look: [20, 525, 0], fov: 40 }, eo((t - 1.25) / 1.3), sh, t);
  draw3(c, g.S, { shadow: .42, lw: 6, focus: [0, 500, 0] });
  const butt = [-12 + Math.cos(.16) * 190 + Math.sin(.16) * 96, 0, -Math.sin(.16) * 186 + Math.cos(.16) * 96];
  puff3(c, butt, after - .0, 330, 16, 7); if (after > 0) impact3(c, butt, Math.floor(after * 24), 170, 5, 7);
  if (q > .8) glowEyes(c, g.que, .7 * seg(q, .8, 1.1));
  shaft(c, 200, 240, 60, 900, -60, 1700, '#D8FBF1', .22); dust(c, t, 36);
};
})();
