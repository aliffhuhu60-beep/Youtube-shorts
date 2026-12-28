// Re-animated 3D shots B: wait, eyes, wake, torch, lens, carry, putback, stone, morning, end.
(() => {
const PI = Math.PI;
const K = (T, ks) => key(T, ks);
const blinkB = (T, ats, base) => ats.some(a => T >= a && T < a + .17) ? 1 : base;
const white = () => { init3(); G3.setMul.value.set('#FFFFFF'); };
const dim = h => { init3(); G3.setMul.value.set(h); };
const crumbsB = (c, x, y, t, n, seed, col = '#CFE0DE') => { const R = RNG(seed); for (let i = 0; i < n; i++) { const t0 = R() * .7, q = t - t0, X = x + (R() - .5) * 110, r = 2 + R() * 5, s = R() - .5; if (q < 0) continue; c.fillStyle = rgba(col, clamp(1 - q * .9)); c.beginPath(); c.arc(X + q * 14 * s, y + q * q * 620, r, 0, 7); c.fill(); } };
const plinthB = (k, o) => prop('B_plinth_' + k, S => Plinth3(S, o));
const bucketB = (x, z) => { const b = prop('B_bucket', S => Bucket3(S)); b.group.position.set(x, 176, z); b.group.rotation.set(PI, 0, 0); return b; };
function lantern(x, z) {
  return prop('B_lantern', S => {
    const g = new THREE.Group(); S.add(g); const red = toon('#D8433F', '#A32C35'), lit = toon('#FFE9A8', '#FFE9A8', { flat: 1 }), ink = toon('#1F2E38', '#16202B');
    const cyl = (m, r0, r1, h, y) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 20), m); q.position.y = y; g.add(q); };
    cyl(red, 54, 60, 34, 17); cyl(lit, 40, 40, 110, 89); cyl(red, 20, 62, 46, 167); for (const a of [.5, 2.1, 3.7, 5.3]) box3(g, ink, Math.sin(a) * 42, 89, Math.cos(a) * 42, 7, 112, 7);
    const h = new THREE.Mesh(new THREE.TorusGeometry(32, 5, 6, 24, PI), ink); h.position.y = 188; g.add(h); g.position.set(x, 0, z); return { group: g };
  });
}

// ---------- the janitor asleep on the bucket (shared by wait / eyes / wake) ----------
// s = {bend, hp (head pitch), hr, hy, yaw, lid, pupil, brow, mouth, ly, shrug, lift, mt (mop tilt), T}
function sitter(g, s) {
  const br = breathe(s.T);
  g.jan.pose({ x: 0, z: 0, crouch: 92 - (s.lift || 0), bend: s.bend, side: -.05, twist: .06, breath: br * 2, shrug: (s.shrug || 0) + br * .06,
    head: { pitch: s.hp, roll: s.hr || 0, yaw: s.yaw || 0, y: (s.hy || 0) + br },
    fL: { x: -118, z: 128, yaw: -.3 }, fR: { x: 96, z: 92, yaw: .12 }, kL: [-.35, .1, 1], kR: [.25, .1, 1], eL: [-1, -.5, -.2], eR: [1, -.4, -.3],
    tail: [4 + Math.sin(s.T * 2) * 4, s.bend * 30],
    mop: { c: [150, 300 + (s.lift || 0) * .5, 140], d: [-.02 + (s.mt || 0), -1, .06], sp: 'ground', up: 215, dn: 175, gR: -96, gL: -12, floor: 0 },
    face: { lid: s.lid, bt: s.bt === undefined ? -.45 : s.bt, brow: s.brow || 0, mouth: s.mouth || 'flat', pupil: s.pupil || 15, ly: s.ly || 0, lx: s.lx || 0 } });
}

// ================= WAIT =================
S3.wait = (c, t, T, d) => {
  white(); const g = begin3('night', 'night');
  bucketB(0, -20); lantern(-285, 110); plinthB('w1', { x: 430, z: -760, w: 300, h: 250, d: 300 }); plinthB('w2', { x: -470, z: -1050, w: 300, h: 250, d: 300 }); plinthB('wf', { x: 540, z: 850, w: 250, h: 235, d: 250 });
  g.sol.pose({ x: 430, y: 250, z: -760, s: .9, yaw: -.45, side: .06, hR: [50, -300, 60], head: { yaw: .2, pitch: .1 }, eyes: 0 });
  g.que.pose({ x: -470, y: 250, z: -1050, s: .92, yaw: .5, side: -.07, head: { yaw: -.2, pitch: .12 }, eyes: 0 });
  // drowsy: droop, catch himself, then go under
  const hp = K(T, [[0, .02], [.25, 0], [.62, .27], [.72, .3], [.86, -.02, eo], [1.02, .06], [1.5, .42], [1.66, .35], [1.82, .38]]);
  sitter(g, { T, bend: K(T - .08, [[0, .12], [.62, .24], [.9, .14], [1.08, .16], [1.58, .34], [1.8, .3]]), hp, hr: K(T - .16, [[0, 0], [.6, .06], [.9, -.02], [1.6, .2]]),
    lid: K(T, [[0, .42], [.3, .46], [.62, .92], [.8, .93], [.9, .3], [1.05, .45], [1.4, 1]]), brow: K(T, [[.75, 0], [.9, .8], [1.3, 0]]),
    lx: K(T, [[0, -.5], [.3, .5], [.6, .3]]), ly: K(T, [[.3, 0], [.6, .6], [.9, -.1]]), mt: K(T - .16, [[.4, 0], [1.6, -.1], [1.85, -.085]]) });
  const k = io(t / d); camTo(orbit([0, 262, 0], .44, 640, 2260, 31), orbit([0, 278, 0], .3, 600, 2150, 31), k);
  draw3(c, g.S, { shadow: .38, lw: 6, focus: [0, 400, 0] });
  const [lx, ly] = proj3([-285, 95, 110]); glow(c, lx, ly, 430 + 16 * Math.sin(T * 13), '#FFC46A', .5); dust(c, t, 34);
};

// ================= EYES / WAKE : dark hall pass, then the sleeper pass on top =================
const EYEW = [['sol', .35, { x: -235, y: 0, z: -900, s: 1, yaw: .2, head: { pitch: .16, roll: .05 } }], ['que', .68, { x: 250, y: 0, z: -900, s: 1.04, yaw: -.3, side: .08, head: { pitch: .14, roll: -.1 } }], ['sch', .98, { x: -285, y: 90, z: -620, s: .82, yaw: .5, head: { pitch: .05, roll: .14 } }], ['girl', 1.18, { x: 232, y: 215, z: -520, s: .9, yaw: -.4, head: { roll: -.18 } }]];
function darkPass(c, t, T, all) {
  const g = begin3('night', 'torch'); dim('#35505C');
  plinthB('e1', { x: 232, z: -520, w: 160, h: 215, d: 160 }); plinthB('e2', { x: -285, z: -620, w: 200, h: 90, d: 200 });
  for (const [k, a, p] of EYEW) g[k].pose(Object.assign({ eyes: all || T > a ? 1 : 0 }, p));
  draw3(c, g.S, { lw: 4, focus: [0, 500, -700] }); white(); c.fillStyle = 'rgba(3,12,18,.38)'; c.fillRect(0, 0, W, H);
  for (const [k, a] of EYEW) if (all || T > a) glowEyes(c, g[k], all || T - a > .1 ? 1 : .4);
  if (all || T > 1.3) for (const q of [-1, 1]) { const x = 985 + q * 15, y = 640; glow(c, x, y, 34, '#D8FFF6', .7); c.fillStyle = '#ECFFFA'; c.beginPath(); c.ellipse(x, y, 6, 4.4, 0, 0, 7); c.fill(); }
}
const faceCam = (a, r, fov, y = 590) => orbit([0, y, 60], a, y + 20, r, fov);
S3.eyes = (c, t, T, d) => {
  const k = io(t / d), snore = Math.sin(T * 3.1);
  camTo(faceCam(.1, 1800, 28), faceCam(-.02, 1660, 28), k); darkPass(c, t, T, false);
  const g = begin3(null, 'night', { amb: '#86AEB5', ambS: '#5F8792', rimC: '#FFD694', rimA: .9, rd: [-.7, .7] }); bucketB(0, -20);
  sitter(g, { T, bend: .3 + snore * .015, hp: .24 + snore * .025, hr: .17, lid: 1, mouth: 'o', brow: .15, mt: -.085 });
  camTo(faceCam(.1, 1800, 28), faceCam(-.02, 1660, 28), k); draw3(c, g.S, { lw: 7, focus: [0, 590, 90] }); dust(c, t, 22, '#DDF3EC', .35, 9);
};
S3.wake = (c, t, T, d) => {
  const k = eo(t / d); camTo(faceCam(-.02, 1660, 28), faceCam(-.07, 1420, 28, 600), k, t > .2 && t < .42 ? 7 : 0, t); darkPass(c, t, T, true);
  const g = begin3(null, 'night', { amb: '#A6CBCF', ambS: '#6F97A2', rimC: '#FFD694', rimA: .9, rd: [-.7, .7] }); bucketB(0, -20);
  const o = T > .16;                                   // 2 poses sinking, then the jolt with overshoot
  sitter(g, { T, bend: K(T, [[0, .3], [.08, .36], [.25, .0, eo], [.42, .12], [.6, .09]]), hp: K(T, [[0, .24], [.08, .34], [.25, -.17, eo], [.42, .0], [.6, -.04]]),
    hr: K(T, [[.08, .17], [.25, -.05, eo], [.45, .02]]), hy: K(T, [[.08, -8], [.25, 9, eo], [.42, -5], [.6, 1]]), shrug: K(T, [[.08, -.1], [.25, 1.1, eo], [.6, .5]]), lift: K(T, [[.08, -6], [.25, 30, eo], [.42, 6], [.6, 10]]),
    lid: o ? 0 : 1, brow: o ? K(T, [[.16, 1.9], [.45, 1.4]]) : .15, mouth: 'o', pupil: o ? 8 : 15, mt: K(T - .08, [[.08, -.085], [.25, .09], [.42, -.02], [.6, .01]]) });
  camTo(faceCam(-.02, 1660, 28), faceCam(-.07, 1420, 28, 600), k, t > .2 && t < .42 ? 7 : 0, t); draw3(c, g.S, { lw: 7, focus: [0, 620, 90] });
  if (t > .66) { c.fillStyle = 'rgba(2,8,13,.96)'; c.fillRect(0, 0, W, H); }
};

// ================= TORCH =================
S3.torch = (c, t, T, d) => {
  const P1 = [380, 335, -450], P2 = [170, 335, -1350];
  const aimKs = [[0, [640, 30, -150]], [.12, [690, 10, -120]], [.42, [365, 375, -450], eo], [.55, P1], [.78, P1], [.86, [425, 350, -450]], [1.08, [140, 375, -1350], eo], [1.2, P2], [1.3, P2], [1.38, [115, 350, -1350]], [1.55, [640, 520, -700], eo], [1.7, [610, 500, -700]]];
  const A = V(K(T, aimKs)), Ah = V(K(T - .08, aimKs)), X = -130, Z = 420, sh = v3(X + 86, 545, Z), dir = A.clone().sub(sh).normalize(), hand = sh.clone().addScaledVector(dir, 195).add(v3(26, -45, 0));
  const tdir = A.clone().sub(hand).normalize(), tip = hand.clone().addScaledVector(tdir, 78);
  const torchP = () => prop('B_torch', S => { const gr = new THREE.Group(); S.add(gr); const cyl = (m, r0, r1, h, y) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 18), m); q.position.y = y; gr.add(q); }; cyl(toon('#4A5260', '#2E3541'), 17, 17, 124, 0); cyl(toon('#F5BE3B', '#B88820'), 34, 19, 38, 80); cyl(toon('#FFF6CE', '#FFF6CE', { flat: 1 }), 29, 29, 6, 101); return { group: gr }; });
  const hy = clamp(Math.atan2(Ah.x - X, Z - Ah.z) * .9, -.75, .75);
  const actorPose = g => g.jan.pose({ x: X, z: Z, yaw: PI, crouch: 14, bend: .1, side: .04 - hy * .08, twist: -hy * .3, breath: breathe(T) * 1.5,
    head: { yaw: -hy * .8 - .12, pitch: K(T - .1, [[0, .2], [.5, .0], [1.0, -.02], [1.3, .02], [1.6, -.06]]), roll: .06 }, wL: hand.toArray(), fistL: 1, eL: [-.9, -.5, -.3], hR: [30, -215, 40], fistR: 1,
    fL: { x: -92, z: 45, yaw: -.25 }, fR: { x: 82, z: -35, yaw: .3 }, tail: [hy * 25, -6], face: { lid: .3 } });
  const cam = () => camTo({ pos: [330, 930, 2250], look: [-15, 420, -350], fov: 36 }, { pos: [210, 880, 2070], look: [0, 430, -350], fov: 36 }, io(t / d));
  const pass = (mood, mul, extra) => {
    const g = begin3('night', mood, extra); dim(mul);
    plinthB('t1', { x: P1[0], z: P1[2], w: 300, h: 290, d: 300, plaque: 'MARBLE, 1924' }); plinthB('t2', { x: P2[0], z: P2[2], w: 290, h: 290, d: 290 }); plinthB('t3', { x: 700, z: -1500, w: 280, h: 290, d: 280 });
    cam(); draw3(c, g.S, { shadow: .3, lw: 5, focus: [100, 300, -500] }); white(); return g;
  };
  pass('torch', '#3A5662', { amb: '#4F7580', ambS: '#35545E' }); c.fillStyle = 'rgba(3,12,18,.34)'; c.fillRect(0, 0, W, H);
  cam(); const [tx, ty] = proj3(tip), [ax, ay] = proj3(A), R = 205 + 10 * Math.sin(T * 9), dx = ax - tx, dy = ay - ty, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  c.save(); c.beginPath(); c.ellipse(ax, ay, R, R * .96, 0, 0, 7); c.clip(); pass('night', '#FFF2D2', { amb: '#FFF0C8', ambS: '#E6DDBA' }); c.fillStyle = 'rgba(255,226,150,.16)'; c.fillRect(0, 0, W, H); c.fillStyle = rgrad(c, ax, ay, R, 'rgba(3,12,18,0)', 'rgba(3,12,18,0)', 'rgba(3,12,18,0)', 'rgba(3,12,18,.25)', 'rgba(3,12,18,.85)'); c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(9px)'; const gr = c.createLinearGradient(tx, ty, ax, ay); gr.addColorStop(0, 'rgba(255,236,170,.6)'); gr.addColorStop(1, 'rgba(255,226,150,.1)'); poly(c, [[tx + nx * 14, ty + ny * 14], [ax + nx * R * .96, ay + ny * R * .96], [ax - nx * R * .96, ay - ny * R * .96], [tx - nx * 14, ty - ny * 14]], gr); c.restore();
  const g = begin3(null, 'torch', { amb: '#6C98A2', ambS: '#49747E' }); const q = torchP(); q.group.position.copy(hand); q.group.quaternion.setFromUnitVectors(v3(0, 1, 0), tdir); actorPose(g);
  cam(); draw3(c, g.S, { lw: 6, focus: [X, 500, Z], rd: [.8, .3] }); glow(c, tx, ty, 90, '#FFF0B0', .85); dust(c, t, 30, '#FFE9B0', .4);
};

// ================= LENS =================
S3.lens = (c, t, T, d) => {
  const g = begin3('night', 'night', { amb: '#A9D0D2', ambS: '#6F97A2' }); dim('#456270');
  plinthB('l1', { x: -420, z: -900, w: 300, h: 260, d: 300 });
  const refl = (c2) => { c2.fillStyle = '#173B47'; const z = 1 + T * .65 + ei(T / d) * .35; c2.save(); c2.scale(z, z); for (const [x, h, w] of [[-25, 44, 0], [1, 62, 1], [26, 40, 2]]) { const b = Math.sin(T * 9 + w * 2) * 2.5, hh = h + b; c2.fillStyle = '#173B47'; c2.beginPath(); c2.moveTo(x - 11, 62); c2.lineTo(x - 8, 60 - hh); c2.arc(x, 56 - hh, 10, 3.1, 0); c2.lineTo(x + 11, 62); c2.fill(); c2.fillStyle = '#F2FFFB'; if (T > .2 + w * .12) { c2.fillRect(x - 6, 52 - hh, 4, 3); c2.fillRect(x + 2, 52 - hh, 4, 3); } } c2.restore(); };
  const rec = K(T, [[0, 0], [.12, 0], [.24, -.3], [.46, 1.15, eo], [.66, .9], [.9, 1]]);    // lean in, then recoil
  const cam = () => camTo({ pos: [70, 690, 1960], look: [0, 690, 60], fov: 23 }, { pos: [-15, 718, 1270], look: [0, 712, 60], fov: 23, roll: -.03 }, lerp(io(t / d) * .5, ei(t / d), .6), 2.2, t);
  cam(); draw3(c, g.S, { lw: 4, focus: [-420, 400, -900], blur: 5 }); white(); c.fillStyle = `rgba(3,12,18,${.5 + .2 * io(t / d)})`; c.fillRect(0, 0, W, H);
  const f = begin3(null, 'night', { amb: '#A9D0D2', ambS: '#6F97A2' });
  g.jan.pose({ x: 0, z: 0, crouch: 18 + rec * 10, bend: .1 - rec * .12, side: rec * .03, breath: breathe(T * 2.2) * 2.5, shrug: clamp(rec, 0, 1) * .9,
    head: { pitch: .08 - rec * .1, roll: .03 + K(T - .08, [[.2, 0], [.6, .07]]), y: -rec * 6 }, hL: [-22, -215, 62], hR: [14, -205, 74], fistL: 1, fistR: 1, tail: [Math.sin(T * 14) * 4, rec * 14],
    face: { glare: 1, refl, rt: T, brow: K(T, [[0, .4], [.24, .1], [.46, 1.5]]), mouth: T > .5 ? 'grit' : T > .3 ? 'o' : 'flat', sweat: K(T, [[0, 1], [1.2, 1.7]]) } });
  cam(); draw3(c, f.S, { lw: 7, focus: [0, 700, 100] });
  for (const sx of [-1, 1]) { const [x, y] = proj3([sx * 50, 726 - rec * 8, 130]); glow(c, x, y, 190, '#BFEDEE', .22); } dust(c, t, 20, '#DDF3EC', .35, 5);
};

// ================= CARRY =================
S3.carry = (c, t, T, d) => {
  white(); const g = begin3('night', 'night', { rimA: 1 }); dim('#C8E4E6');
  const V0 = 150, x0 = tt => -225 + V0 * tt, P = 1.16, a = V0 * .62 * P / 2;
  const gait = (tt, ph, lift) => { const u = ((tt / P + ph) % 1 + 1) % 1; if (u < .62) return { z: a - 2 * a * u / .62, y: 0, pitch: 0 }; const v = (u - .62) / .38; return { z: -a + 2 * a * io(v), y: Math.sin(PI * v) * lift, pitch: -Math.sin(PI * v) * .3 }; };
  const give = (tt, ph) => { let s = 0; for (const off of [0, .5]) { const u = ((tt / P + ph + off) % 1 + 1) % 1; s += u < .45 ? Math.sin(PI * u / .45) : 0; } return s; };   // knees load after each footfall
  const walker = (tt, ph, lift = 40) => ({ fL: Object.assign({ x: -80 }, gait(tt, ph, lift)), fR: Object.assign({ x: 80 }, gait(tt, ph + .5, lift)), crouch: 12 + 24 * give(tt, ph), side: Math.sin((tt / P + ph) * 2 * PI) * .045, sway: [0, -26 - 10 * give(tt - .12, ph)] });
  const bob = tt => -13 * (give(tt, 0) + give(tt, .27));
  const Z = -600, s = .84, x = x0(T), jx = x + 110, hipY = 1125 + bob(T - .12), roll = PI / 2 - .1 + Math.sin(T * 2.7) * .012;
  const along = k => [jx - Math.cos(.1) * k * s, hipY + Math.sin(.1) * k * s];                    // point on his spine, k + = towards the head
  const sx = x - 215, qx = x + 275;
  const hands = (px, dx, y) => [px + dx, y, Z - 10];
  const [, ys] = along(300), [, yf] = along(-190);
  const sp = walker(T, 0); g.sol.pose(Object.assign(sp, { x: sx, z: Z - 115, s: .97, yaw: 1.18, bend: -.04, wL: [sx + 90, ys - 108, Z + 45], wR: [sx + 30, ys - 98, Z - 75], eL: [-1, -.2, .2], eR: [1, -.2, .2], fist: 0, head: { pitch: .14 + give(T - .16, 0) * .05, yaw: -.25 }, eyes: 0 }));
  const qp = walker(T, .27); g.que.pose(Object.assign(qp, { x: qx, z: Z - 95, s: 1, yaw: .95, bend: -.03, wR: [qx + 15, yf - 92, Z - 20], head: { pitch: -.06 + give(T - .16, .27) * .05, yaw: -.3, roll: .06 }, eyes: 0 }));
  g.jan.pose({ x: jx, y: hipY - 304 * s, z: Z + 25, s, yaw: 0, roll, pitch: .1, air: 1, bend: -.03 + give(T - .2, 0) * .012, breath: breathe(T),
    fL: { x: -48, y: 0, z: 0, yaw: -.15 }, fR: { x: 46, y: 12, z: 16, yaw: .2 }, hL: [70, -150, 100], hR: [-62, -185, 100], eL: [-1, -.2, .1], eR: [1, -.2, .1],
    head: { pitch: .05 + give(T - .3, 0) * .05, roll: -.1 - give(T - .28, .27) * .04, yaw: .1 }, tail: [-90, 10 + Math.sin(T * 5.4) * 8], keys: -1.45 + Math.sin(T * 5.6) * .25,
    face: { lid: 1, mouth: T % 1.6 < .8 ? 'flat' : 'smile' } });
  const gx = x + 350, gp = walker(T * 1.0, .6, 30); for (const k of ['fL', 'fR']) gp[k].x *= .4; gp.crouch *= .5; const gz = Z + 300;
  const grip = [gx + 55, 285 - 6 * give(T - .08, .6), gz + 50];
  g.girl.pose(Object.assign(gp, { x: gx - 20, z: gz, s: 1.18, yaw: 1.05, bend: .04, wL: [grip[0] - 4, grip[1] - 35, grip[2] + 12], wR: [grip[0] + 6, grip[1] + 40, grip[2] - 4], fist: 1, head: { pitch: -.2, yaw: -.35, roll: .1 }, eyes: 1 }));
  const lag = K(T - .16, [[0, 0], [d, 0]]) + Math.sin((T - .16) * 5.4) * .06;
  // his mop rides upright in the little one's hands (the janitor's own mop group, placed in world space)
  g.jan.pose({ x: jx, y: hipY - 304 * s, z: Z + 25, s, yaw: 0, roll, pitch: .1, air: 1, bend: -.03 + give(T - .2, 0) * .012, breath: breathe(T),
    fL: { x: -48, y: 0, z: 0, yaw: -.15 }, fR: { x: 46, y: 12, z: 16, yaw: .2 }, hL: [70, -150, 100], hR: [-62, -185, 100], eL: [-1, -.2, .1], eR: [1, -.2, .1],
    head: { pitch: .05 + give(T - .3, 0) * .05, roll: -.1 - give(T - .28, .27) * .04, yaw: .1 }, tail: [-90, 10 + Math.sin(T * 5.4) * 8], keys: -1.45 + Math.sin(T * 5.6) * .25,
    mop: { c: grip, d: [-.12 + lag * .4, 1, 0], sp: 'world', up: 170, dn: 260 }, face: { lid: 1, mouth: 'flat' } });
  const cam = () => camTo({ pos: [-190, 300, 2420], look: [-50, 640, -600], fov: 36.5 }, { pos: [140, 350, 2240], look: [55, 645, -600], fov: 36.5 }, io(t / d));
  cam(); draw3(c, g.S, { shadow: .36, lw: 6, focus: [0, 700, Z] });
  // foreground: a marble head and shoulder, out of focus, for depth
  const f = begin3(null, 'night', { amb: '#3F626C', ambS: '#33525C' }); f.sch.pose({ x: -245, y: -600, z: 900, yaw: .7, side: .1, head: { pitch: -.1, yaw: .2 }, eyes: 0 }); cam(); draw3(c, f.S, { lw: 5, focus: [-245, 100, 900], blur: 6 }); white(); dust(c, t, 46);
};

// ================= PUTBACK =================
S3.putback = (c, t, T, d) => {
  white(); const g = begin3('night', 'night'); const Z = -300, H0 = 200;
  plinthB('p', { x: 0, z: Z, w: 320, h: H0, d: 320, plaque: 'MARBLE, 1924' }); plinthB('pf', { x: -470, z: 700, w: 240, h: 230, d: 240 }); plinthB('p3', { x: 520, z: -1200, w: 300, h: 250, d: 300 });
  g.sch.pose({ x: 520, y: 250, z: -1200, s: .95, yaw: -.5, book: 1, head: { pitch: .15 }, eyes: 1 });
  // set down: comes from above, lands, knees give, settles
  const dy = K(T, [[0, 100], [.42, 0, ei], [1, 0]]), give = K(T, [[0, 0], [.42, 0], [.58, 46, eo], [.83, -4], [1.0, 3]]);
  // confused: eyes first, then head, then shoulders
  const lx = K(T, [[1.0, 0], [1.16, 1], [1.55, 1], [1.72, -1], [2.2, -1], [2.45, 0]]), yaw = K(T - .12, [[1.0, 0], [1.08, -.08], [1.28, .34], [1.55, .29], [1.64, .34], [1.9, -.36], [2.0, -.31], [2.55, -.3], [2.85, 0]]);
  const give2 = K(T, [[2.95, 0], [3.05, -.1], [3.2, 1], [3.4, .8]]);
  // the mop: soldier offers it, he takes it
  const mop0 = [-292, 545, 0], mop1 = [-128, H0 + 345, Z + 90];
  const mc = K(T, [[0, mop0], [1.85, mop0], [2.0, [-318, 532, 0]], [2.45, [-116, H0 + 355, Z + 92]], [2.62, mop1]]);
  const took = T >= 2.5, reach = io(seg(T, 2.08, 2.5));
  const jsh = [-90, H0 + 545 - give, Z], rest = [-120, H0 + 300 - give, Z + 30];
  const base = { x: 0, y: H0 + dy, z: Z, crouch: give, bend: .04 + give * .003 + K(T, [[1.4, 0], [1.8, .03]]), side: K(T - .08, [[1.0, .02], [1.35, .06], [1.95, -.06], [2.85, -.03]]), breath: breathe(T) * 1.6, shrug: give2 * .5,
    head: { yaw, pitch: K(T, [[.42, .2], [.62, .28], [.95, .06], [1.3, 0]]), roll: K(T - .16, [[1.1, 0], [1.4, .13], [1.95, -.12], [2.8, .1], [3.2, .16]]) },
    wL: vmix(V(rest), V(mc), reach).toArray(), hR: K(T, [[0, [60, -200, 40]], [.42, [80, -170, 50]], [.62, [50, -232, 30]], [2.9, [34, -225, 25]], [3.2, [80, -170, 90]]]),
    eL: [-1, -.4, -.3], eR: [1, -.4, -.4], fL: { x: -58, z: 4 }, fR: { x: 60, z: -8, yaw: .26 }, air: dy > 1 ? 1 : 0, tail: [K(T - .2, [[0, 0], [.55, -16], [.8, 8], [1.1, 0]]), K(T - .2, [[0, 20], [.55, -10], [.9, 0]])],
    keys: K(T - .1, [[.4, 0], [.6, .5], [.85, -.3], [1.1, .15], [1.4, 0]]),
    face: { lid: blinkB(T, [1.62, 3.05], K(T, [[.55, 1], [.9, 1], [1.02, .1], [1.3, .24]])), lx, ly: K(T, [[1.0, 0], [1.3, .3], [2.6, .3], [2.9, 0]]), brow: K(T, [[.95, 0], [1.1, 1.3], [1.5, .8]]), bt: K(T, [[1.4, 0], [1.6, -.5]]), mouth: T > 2.8 ? 'o' : 'flat' },
    mop: { c: mc, d: [K(T - .1, [[2.0, .06], [2.45, -.05], [2.7, .02], [3.0, 0]]), -1, .02], sp: 'world', up: 270, dn: mc[1] - H0 - 115, gL: took ? -4 : undefined, floor: H0 } };
  if (!took) delete base.mop.gL;
  g.jan.pose(base);
  // queen: fusses with his scarf, then the curl on top, with one hand
  const knot = [84, H0 + 492, Z + 150], curl = [105, H0 + 805, Z + 110];
  const qw = K(T, [[0, [250, 560, -40]], [.55, [262, 545, -30]], [.95, knot, eo], [1.05, [knot[0] + 26, knot[1] + 14, knot[2]]], [1.15, [knot[0] - 8, knot[1] - 4, knot[2]]], [1.27, [knot[0] + 24, knot[1] + 12, knot[2]]], [1.38, [knot[0] - 4, knot[1], knot[2]]], [1.5, [190, H0 + 640, Z + 170]], [1.64, curl], [1.74, [curl[0] + 22, curl[1] + 26, curl[2]]], [1.86, [curl[0] - 14, curl[1] - 12, curl[2]]], [2.05, [curl[0] + 10, curl[1] + 6, curl[2]]], [2.4, [215, 640, -30]], [3.0, [255, 560, -40]]]);
  g.que.pose({ x: 298, z: -175, s: .98, yaw: -1.0, bend: K(T - .1, [[.55, .04], [1.0, .19], [1.5, .16], [1.75, .12], [2.5, .03]]), side: .05, wR: qw, head: { pitch: K(T - .16, [[.6, .05], [1.0, .2], [1.75, -.04], [2.6, .08]]), yaw: .1, roll: K(T - .2, [[.8, -.06], [1.3, -.17], [2.0, .05], [2.8, -.1]]) }, sway: [0, -12], eyes: 1 });
  const sm = [mc[0] - 6, mc[1] + 105, mc[2] - 8], let_ = io(seg(T, 2.6, 2.95));
  g.sol.pose({ x: -405, z: -200, s: .94, yaw: .85, bend: K(T - .1, [[1.85, .03], [2.05, -.02], [2.5, .14], [3.0, .03]]), side: -.04, crouch: K(T - .12, [[1.9, 4], [2.1, 26], [2.6, 14]]), wL: vmix(V(sm), v3(-420, 420, -110), let_).toArray(), fistL: T < 2.62 ? 1 : 0, hR: [20, -330, 40], eL: [-1, -.6, -.3], head: { pitch: .1, yaw: .2, roll: K(T - .2, [[2.4, 0], [2.9, .12]]) }, fL: { x: -105, z: 40 }, fR: { x: 100, z: -30 }, eyes: 1 });
  camTo({ pos: [-260, 760, 2180], look: [-30, 570, -250], fov: 36 }, { pos: [90, 700, 1960], look: [-20, 575, -250], fov: 36 }, io(t / d));
  draw3(c, g.S, { shadow: .38, lw: 6, focus: [0, 700, Z] }); shaft(c, 430, 150, 230, 620, -40, 1400, '#D8FBF1', .28); puff3(c, [0, H0, Z + 100], T - .42, 240, 10, 4); dust(c, t, 40);
};

// ================= STONE =================
S3.stone = (c, t, T, d) => {
  const day = io(seg(t, .7, 2.7)), H0 = 200, Z = -300;
  const cam = () => camTo({ pos: [150, 800, 1820], look: [0, 735, Z], fov: 27 }, { pos: [-70, 830, 1500], look: [0, 775, Z], fov: 27 }, io(t / d));
  const room = (m, a) => { white(); const g = begin3(m, m); plinthB('s', { x: 0, z: Z, w: 320, h: H0, d: 320 }); plinthB('s1', { x: 400, z: -1100, w: 300, h: 250, d: 300 }); plinthB('s2', { x: -430, z: -1100, w: 300, h: 250, d: 300 }); g.que.pose({ x: 400, y: 250, z: -1100, yaw: -.5, side: .08, head: { pitch: .15, roll: -.1 }, eyes: 0 }); g.sol.pose({ x: -430, y: 250, z: -1100, s: .9, yaw: .5, head: { pitch: .12 }, eyes: 0 }); cam(); draw3(c, g.S, { lw: 4, focus: [0, 500, -1100], alpha: a, shadow: .25 }); };
  room('night', 1); if (day > 0) room('dawn', day);
  const lift = K(T, [[0, 0], [1.0, 0], [1.9, 1]]);
  const pose = g => g.jan.pose({ x: 0, y: H0, z: Z, crouch: 0, bend: .05 - lift * .08, side: -.04 + lift * .02, twist: -.08, breath: breathe(T) * 1.6 * (1 - seg(T, 1.9, 2.4)),
    head: { pitch: K(T, [[0, .24], [.35, .28], [1.15, -.07], [1.4, -.03]]), roll: K(T - .16, [[.4, -.03], [1.3, .09], [1.6, .075]]), yaw: K(T - .08, [[.3, -.12], [1.3, .08], [1.55, .05]]) },
    wL: [-128, H0 + 345, Z + 90], hR: [40, -215, 40], eR: [1, -.4, -.4], fL: { x: -58, z: 4 }, fR: { x: 60, z: -8, yaw: .26 }, tail: [0, 0],
    mop: { c: [-128, H0 + 345, Z + 90], d: [0, -1, .02], sp: 'world', up: 270, dn: 230, gL: -4, floor: H0 },
    face: { lid: T > 2.0 ? .5 : blinkB(T, [.9], .42), ly: K(T, [[.3, .8], [1.0, 0]]), brow: .3, mouth: T > 1.0 ? 'smile' : 'flat' } });
  const y = lerp(1950, 120, io(seg(t, .45, 2.55)));
  const wav = below => { c.beginPath(); c.moveTo(-50, y); for (let x = -50; x <= 1130; x += 40) c.lineTo(x, y + Math.sin(x * .02 + 1) * 26 + Math.sin(x * .061) * 14); c.lineTo(1130, below ? 2000 : -50); c.lineTo(-50, below ? 2000 : -50); c.closePath(); c.clip(); };
  white(); let g = begin3(null, 'night', { amb: mixc('#D4E7E3', '#FFF6E6', day), ambS: mixc('#A9CDD2', '#EDE2CF', day), rimC: '#FFF9E8' }); pose(g); cam(); c.save(); wav(0); draw3(c, g.S, { lw: 6, focus: [0, 750, Z] }); c.restore();
  g = cast(); g.jan.setStone(1); g = begin3(null, 'dawn', { amb: mixc('#D4E7E3', '#FFF6E6', day), ambS: mixc('#B5D3D3', '#EDE2CF', day) }); pose(g); cam(); c.save(); wav(1); draw3(c, g.S, { lw: 4, focus: [0, 750, Z] }); c.restore(); g.jan.setStone(0);
  if (y > 130 && y < 1900) { c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(12px)'; c.fillStyle = 'rgba(255,240,200,.38)'; c.fillRect(190, y - 14, 700, 34); c.restore(); crumbsB(c, 540, y, (t * 1.6) % .9, 18, 31, '#FFFFFF'); }
  dust(c, t, 36, '#FFF6DC', .5);
};

// ---------- him as a statue ----------
function statueJan(g, H0, Z, face, T) {
  g.jan.pose({ x: 0, y: H0, z: Z, bend: -.03, side: -.02, twist: -.08, head: { pitch: -.07, roll: .075, yaw: .05 },
    wL: [-128, H0 + 345, Z + 90], hR: [40, -215, 40], eR: [1, -.4, -.4], fL: { x: -58, z: 4 }, fR: { x: 60, z: -8, yaw: .26 },
    mop: { c: [-128, H0 + 345, Z + 90], d: [0, -1, .02], sp: 'world', up: 270, dn: 230, gL: -4, floor: H0 }, face });
}

// ================= MORNING =================
S3.morning = (c, t, T, d) => {
  white(); const G = cast(); G.jan.setStone(1); const g = begin3('dawn', 'dawn'); const Z = -300;
  plinthB('m', { x: 0, z: Z, w: 330, h: 240, d: 330, plaque: 'MARBLE, 1924' }); plinthB('m1', { x: -440, z: -620, w: 280, h: 220, d: 280 }); plinthB('m2', { x: 470, z: -620, w: 300, h: 220, d: 300 });
  g.sch.pose({ x: -440, y: 220, z: -620, yaw: .45, book: 1, side: .05, head: { pitch: .15, yaw: -.1 }, eyes: 0 });
  g.sol.pose({ x: 470, y: 220, z: -620, s: .86, yaw: -.55, side: -.05, hR: [60, -300, 60], head: { pitch: .08, roll: .06 }, eyes: 0 });
  statueJan(g, 240, Z, { lid: .5, mouth: 'smile', brow: .3 }, T);
  camTo({ pos: [-330, 900, 2050], look: [-30, 560, -300], fov: 33 }, { pos: [40, 640, 2400], look: [0, 520, -300], fov: 34 }, io(t / d));
  draw3(c, g.S, { shadow: .24, lw: 5, focus: [0, 600, Z] }); G.jan.setStone(0);
  shaft(c, 300, 200, 100, 700, -40, 1500, '#FFF6DC', .3);
  // visitors: out of focus, close to the lens, walking past below his face; one stops to take the picture
  const V0 = [[-90, 1720, 1.4, '#5D7480', 340, 0], [1230, 1760, 1.55, '#7A6A62', -360, 1.7], [1400, 1640, 1.05, '#6B7F72', -450, 3.1]];
  for (const [x0, y, s, col, run, ph] of V0) {
    const k = io(seg(t, 0, d)) * .4 + t / d * .6, x = x0 + run * k, a = T * 6.6 + ph, bb = Math.abs(Math.sin(a)) * 16, sway = Math.sin(a) * .035;
    c.save(); c.filter = 'blur(7px)'; c.translate(x, y - bb); c.rotate(sway); c.scale(s, s);
    const body = P('M-105,420Q-128,-70 -66,-150Q0,-188 66,-150Q128,-70 105,420Z');
    c.fillStyle = col; c.fill(body); c.save(); c.clip(body); c.fillStyle = mixc(col, '#22262E', .4); c.fillRect(run > 0 ? -140 : 20, -200, 120, 640); c.restore();
    c.fillStyle = mixc(col, '#F4E6D4', .3); c.beginPath(); c.arc(0, -232, 74, 0, 7); c.fill(); c.fillStyle = mixc(col, '#2A2A30', .5); c.beginPath(); c.arc(-Math.sign(run) * 10, -250, 79, 2.7, 6.7); c.fill();
    if (ph > 1 && ph < 2) { c.fillStyle = '#222A33'; c.save(); c.translate(-92, -215); c.rotate(-.1); c.fillRect(-34, -58, 68, 112); c.restore(); }
    c.restore();
  }
  if (t > 1.5 && t < 1.75) { c.fillStyle = `rgba(255,255,255,${.5 * (1 - (t - 1.5) / .25)})`; c.fillRect(0, 0, W, H); }
  dust(c, t, 40, '#FFFFFF', .6);
};

// ================= END =================
S3.end = (c, t, T, d) => {
  white(); const G = cast(); G.jan.setStone(1); const g = begin3('dawn', 'dawn'); const H0 = 240, Z = -300, mv = T > 1.74;
  plinthB('n', { x: 0, z: Z, w: 330, h: H0, d: 330 }); plinthB('n1', { x: -360, z: -1000, w: 280, h: 240, d: 280 }); plinthB('n2', { x: 380, z: -1100, w: 300, h: 240, d: 300 });
  g.sch.pose({ x: -360, y: 240, z: -1000, yaw: .45, head: { pitch: .15 }, eyes: 0 }); g.que.pose({ x: 380, y: 240, z: -1100, yaw: -.5, side: .07, head: { pitch: .1, roll: -.1 }, eyes: 0 });
  const face = { lid: mv ? K(T, [[1.75, .5], [1.84, .66], [2.0, .1, eo], [2.2, .22]]) : .5, lx: mv ? K(T, [[1.75, -.75], [1.84, -.85], [2.0, .14, eo], [2.17, 0]]) : -.75, ly: .1, brow: mv ? K(T, [[1.83, .3], [2.0, 1.05], [2.2, .9]]) : .3, mouth: 'smile', live: mv, pupil: 13 };
  statueJan(g, H0, Z, face, T);
  const hy = H0 + 722, k = io(t / d);
  const cam = () => camTo(orbit([0, hy - 12, Z + 90], .2, hy - 40, 1720, 24), orbit([0, hy - 6, Z + 90], .05, hy - 10, 1430, 24), k, t > 1.8 && t < 1.95 ? 2.5 : 0, t);
  cam(); draw3(c, g.S, { lw: 5, focus: [0, hy, Z + 100] }); G.jan.setStone(0);
  if (t > 1.75) {                                       // tiny crack beside the eye, with a few crumbs
    const [x, y] = proj3([66, hy - 50, Z + 128]), q = eo(seg(t, 1.75, 1.9)), pts = [[0, 0], [24, 30], [8, 64], [40, 98], [32, 138]];
    c.save(); c.strokeStyle = '#43565E'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); for (let i = 1; i < 5; i++) { const u = clamp(q * 4 - (i - 1)); if (u > 0) c.lineTo(x + lerp(pts[i - 1][0], pts[i][0], u), y + lerp(pts[i - 1][1], pts[i][1], u)); } c.stroke(); c.restore();
    crumbsB(c, x, y + 20, t - 1.78, 24, 14, '#8FA0A3');
  }
  if (t < .3) { c.fillStyle = `rgba(255,255,255,${clamp(.7 - t * 2.6)})`; c.fillRect(0, 0, W, H); }
  dust(c, t, 36, '#FFFFFF', .6); if (t > 2.75) { c.fillStyle = '#02080D'; c.fillRect(0, 0, W, H); }
};
})();
