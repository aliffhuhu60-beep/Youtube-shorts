// The Night Janitor: the kids and the insert shots in real 3D (kids phone kids2 hand plaque plaque2 lunch clock drip).
(() => {
const PI = Math.PI, TAU = PI * 2;
const sm = (t, ks) => key(t, ks);
const blinkAt = (t, ats) => { for (const a of ats) { const q = t - a; if (q >= 0 && q < .125) return [.6, 1, .6][Math.floor(q * 24 + 1e-3)] || .6; } return 0; };
const sweep = (p, m, pts, rx, rz, o, q) => new Sweep(p, m, q || { n: 14, m: 14 }).set(pts, rx, rz, o);
const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Object3D(); g.position.set(x, y, z); p.add(g); return g; };
const texCv = (w, h) => { const [cv, c] = mk(w, h), t = new THREE.CanvasTexture(cv); t.minFilter = THREE.LinearFilter; return { cv, c, t }; };
// surface of revolution-like cap on an ellipsoid; edge(phi) = lowest y reached (phi 0 = front)
function shell(parent, mat, rx, ry, rz, edge, n = 72, m = 18) {
  const P = [], uv = [], ix = [];
  for (let i = 0; i <= n; i++) { const ph = i / n * TAU - PI, th1 = Math.acos(clamp(edge(ph) / ry, -.98, .98)); for (let j = 0; j <= m; j++) { const th = th1 * j / m; P.push(Math.sin(th) * Math.sin(ph) * rx, Math.cos(th) * ry, Math.sin(th) * Math.cos(ph) * rz); uv.push(0, 0); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const q = new THREE.Mesh(g, mat); parent.add(q); return q;
}

// ======================================================= KIDS =======================================================
const HX = 120, HY = 112, HZ = 106, hz = (x, y) => HZ * Math.sqrt(Math.max(.02, 1 - (x / HX) ** 2 - (y / HY) ** 2));
class Kid3 {
  constructor(scene, kind) {
    this.kind = kind; const g = this.group = new THREE.Object3D(); scene.add(g); g.rotation.order = 'YXZ';
    const C = kind === 0 ? { skin: ['#F0C39E', '#D69B77'], hair: ['#B5532F', '#8C3D22'], top: ['#F2C230', '#CE9820'], leg: ['#3E4C6E', '#2C3752'], shoe: ['#D8433F', '#A32C35'] }
      : { skin: ['#A87353', '#845540'], hair: ['#2F2736', '#1E1925'], top: ['#6C8BD6', '#4C66AE'], leg: ['#40599A', '#2E4278'], shoe: ['#E8E1CC', '#C4BCA4'] };
    this.C = C; const T = (k, o) => toon(...C[k], o), skin = T('skin'), hair = T('hair'), top = T('top'), leg = T('leg'), shoe = T('shoe'), sleeve = T('top'), cuff = T('top'), white = toon('#FFFDF4', '#D9D5C8'), ink = toon(INK, INK, { flat: 1 }), gold = toon('#E2BC55', '#A88432');
    // legs and shoes
    for (const s of [-1, 1]) { sweep(g, kind ? leg : T('leg'), [[s * 30, 165, 0], [s * 34, 100, 4], [s * 36, 34, 0]], prof([[0, 30], [1, 22]]), null, { cap0: 14 }); sweep(g, T('shoe'), [[s * 36, 24, -20], [s * 38, 24, 20], [s * 40, 20, 52]], prof([[0, 27], [.5, 30], [1, 26]]), prof([[0, 25], [1, 18]]), { side: [1, 0, 0], cap0: 20, cap1: 24, exp: 2.4 }); }
    const ch = this.chest = grp(g, 0, 150, 0); ch.rotation.order = 'YXZ';
    if (kind === 0) {                                          // yellow raincoat
      sweep(ch, top, [[0, -22, 0], [0, 30, 0], [0, 95, 0], [0, 150, 0], [0, 178, 0]], prof([[0, 96], [.3, 78], [.65, 68], [.85, 58], [1, 30]]), prof([[0, 70], [.35, 56], [.7, 50], [1, 28]]), { side: [1, 0, 0], cap0: 8, cap1: 14, exp: 2.3 }, { n: 26, m: 28 });
      sweep(ch, ink, curve3([[0, -16, 71], [0, 40, 57], [0, 100, 51], [0, 148, 42]], 10), 2.6, 2.6, {}, { n: 14, m: 6 });
      for (const [y, z] of [[30, 60], [75, 55], [120, 50]]) blob3(ch, gold, 17, y, z, 8, 8, 5);
      for (const s of [-1, 1]) sweep(ch, toon('#FFD857', '#D9A92C'), [[s * 2, 158, 42], [s * 28, 154, 45], [s * 50, 172, 24]], prof([[0, 5], [.5, 18], [1, 8]]), 6, { side: [0, 1, 0], cap0: 4, cap1: 6 });
      blob3(ch, T('top'), 0, 150, -42, 62, 48, 34);
    } else {                                                   // blue shirt, dungarees, backpack
      sweep(ch, top, [[0, -10, 0], [0, 60, 0], [0, 120, 0], [0, 155, 0], [0, 178, 0]], prof([[0, 66], [.4, 64], [.75, 66], [.9, 56], [1, 30]]), prof([[0, 52], [.6, 48], [1, 28]]), { side: [1, 0, 0], cap0: 10, cap1: 14, exp: 2.3 }, { n: 22, m: 28 });
      const dg = T('leg'); sweep(ch, dg, [[0, -20, 0], [0, 25, 0], [0, 62, 0]], 70, 56, { side: [1, 0, 0], cap0: 18, exp: 2.3 }, { n: 10, m: 28 });
      sweep(ch, dg, [[0, 50, 52], [0, 90, 49], [0, 120, 48]], prof([[0, 46], [1, 36]]), 8, { side: [1, 0, 0], exp: 3.4, cap1: 3 });
      for (const s of [-1, 1]) { sweep(ch, dg, curve3([[s * 28, 114, 50], [s * 42, 150, 45], [s * 48, 174, 12], [s * 44, 160, -40]], 10), 9, 6, { side: [1, 0, 0] }); blob3(ch, gold, s * 27, 108, 58, 9, 9, 5);
        sweep(ch, white, curve3([[s * 58, 30, 36], [s * 62, 100, 51], [s * 60, 162, 36], [s * 56, 172, -30]], 12), 11, 6, { side: [1, 0, 0], cap0: 5 }); }
      sweep(ch, ink, [[-24, 66, 59], [0, 63, 61], [24, 66, 59]], 2.4, 2.4, {}, { n: 8, m: 6 });
      sweep(ch, toon('#D8433F', '#A32C35'), [[0, 20, -64], [0, 90, -74], [0, 150, -58]], 74, 34, { side: [1, 0, 0], cap0: 24, cap1: 30, exp: 2.8 });
    }
    sweep(ch, T('skin'), [[0, 150, 0], [0, 200, 4]], 27, 27, {}, { n: 4, m: 16 });
    // ---- head ----
    const H = this.head = grp(ch, 0, 280, 8); H.rotation.order = 'YXZ';
    { const q = new THREE.SphereGeometry(1, 44, 32), m = new THREE.Mesh(q, skin); q.scale(HX, HY, HZ); q.computeVertexNormals(); H.add(m); }
    for (const s of [-1, 1]) { blob3(H, skin, s * 117, -14, -6, 17, 27, 16); blob3(H, T('skin'), s * 124, -15, 5, 7, 13, 6); }
    blob3(H, T('skin'), 0, -29, hz(0, -29) + 1, 11, 9, 11);
    const sw = this.sway = [];
    if (kind === 0) {
      shell(H, hair, HX + 9, HY + 11, HZ + 9, ph => { const a = Math.abs(ph); if (a < 1.15) return 66 + 14 * Math.sin(ph * 2.3 + .7) - 30 * ss(a, .7, 1.15) + 8 * Math.abs(Math.sin(ph * 7)); return lerp(34, -74, ss(a, 1.15, 2.2)); });
      sweep(H, hair, curve3([[-20, 118, 52], [20, 106, 92], [70, 72, 88], [96, 40, 66]], 14), prof([[0, 8], [.4, 22], [1, 2]]), prof([[0, 8], [.4, 12], [1, 2]]), { cap0: 6 });
      for (const s of [-1, 1]) { const b = grp(H, s * 118, 58, -16); sw.push(b); blob3(b, T('hair'), s * 34, 8, 0, 46, 44, 42); const tl = T('hair'); sweep(b, tl, curve3([[s * 46, -14, 4], [s * 74, -48, 8], [s * 62, -88, 12]], 10), prof([[0, 24], [.45, 22], [1, 3]]), null, { cap0: 14 });
        const tie = new THREE.Mesh(new THREE.TorusGeometry(25, 9, 10, 24), toon('#3FB3A8', '#2B857E')); tie.position.set(s * 2, 3, 0); tie.rotation.y = s * PI / 2; b.add(tie);
        sweep(b, ink, curve3([[s * 18, 32, 34], [s * 36, 40, 39], [s * 56, 28, 32]], 8), 2, 2, {}, { n: 8, m: 6 }); }
    } else {
      shell(H, hair, HX + 6, HY + 6, HZ + 6, ph => { const a = Math.abs(ph); return a < 1.1 ? 68 + 7 * Math.sin(ph * 9) - 30 * ss(a, .75, 1.1) : lerp(30, -66, ss(a, 1.1, 2.2)); });
      const cap = toon('#D8433F', '#A32C35'), edge = ph => lerp(74, 26, ss(Math.abs(ph), .9, 2.4)); shell(H, cap, HX + 13, HY + 24, HZ + 13, edge);
      const b = grp(H); sweep(b, toon('#C93A39', '#932730'), curve3([[84, 78, 62], [132, 76, 66], [178, 68, 46]], 12), prof([[0, 12], [.3, 38], [.8, 30], [1, 14]]), 9, { side: [0, .2, 1], cap0: 4, cap1: 14 }); blob3(H, cap, 0, 137, 0, 14, 9, 14);
      sweep(H, toon(INK, INK, { flat: 1, id: cap.uniforms.id.value }), Array.from({ length: 13 }, (_, i) => { const ph = -1.2 + i * .2, y = edge(ph) + 1, k = Math.sin(Math.acos(y / (HY + 24))); return [Math.sin(ph) * k * (HX + 14), y, Math.cos(ph) * k * (HZ + 14)]; }), 2.4, 2.4, {}, { n: 24, m: 6 });
    }
    // eyes
    this.eyes = [-1, 1].map(s => { const x = s * 46, y = 0, e = grp(H, x, y, hz(x, y) + 5); e.rotation.y = s * .34; const tx = texCv(256, 256), m = toon('#fff', '#fff', { map: tx.t, flat: 1 }); const d = new THREE.Mesh(new THREE.CircleGeometry(33, 40), m); d.scale.y = 1.13; e.add(d); const ring = new THREE.Mesh(new THREE.TorusGeometry(33, 2.3, 8, 44), toon(INK, INK, { flat: 1, id: m.uniforms.id.value })); ring.scale.y = 1.13; e.add(ring); return { e, s, tx }; });
    this.brow = [-1, 1].map(() => new Sweep(H, toon(C.hair[1], C.hair[1], { flat: 1 }), { n: 10, m: 10 }));
    { const tx = this.face = texCv(600, 300), m = toon('#fff', '#fff', { map: tx.t, flat: 1, decal: 1 }), q = new THREE.PlaneGeometry(1, 1, 30, 18), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 200, y = -58 + p.getY(i) * 100; p.setXYZ(i, x, y, hz(x, y) + 2.2); } q.computeVertexNormals(); H.add(new THREE.Mesh(q, m)); }
    // arms and hands
    this.arm = [-1, 1].map(s => ({ s, a: new Sweep(ch, sleeve, { n: 20, m: 16 }), c: new Sweep(ch, cuff, { n: 6, m: 16 }), hands: this.mkHands(ch, s, T('skin')) }));
    // phone (child of the chest): back of the phone faces +z
    const ph = this.phone = grp(ch); const sk = T('skin');
    sweep(ph, toon('#2E3A52', '#1C2436'), [[0, -62, 0], [0, 0, 0], [0, 62, 0]], 36, 9, { side: [1, 0, 0], cap0: 5, cap1: 5, exp: 6 }, { n: 14, m: 32 });
    blob3(ph, toon('#8FBACD', '#5F8BA3'), -16, 40, 10, 12, 12, 4); blob3(ph, toon('#111824', '#111824', { flat: 1 }), -16, 40, 13.5, 6, 6, 2); blob3(ph, toon('#FFF3C4', '#E2D190'), 12, 44, 10, 6, 6, 3);
    sweep(ph, sk, [[46, -56, -4], [44, -20, -8], [38, 10, -8]], 20, 18, { cap0: 14, cap1: 14 });
    [-42, -20, 2, 24].forEach((y, i) => sweep(ph, T('skin'), curve3([[44, y, -6], [46, y - 1, 10], [20 + i * 2, y - 2, 17]], 8), 10, 10, { cap0: 6, cap1: 9 }, { n: 10, m: 10 }));
    sweep(ph, T('skin'), curve3([[34, -60, -6], [4, -66, 6], [-16, -54, 15]], 8), 12, 12, { cap0: 8, cap1: 10 }, { n: 10, m: 10 });
    this.key = '';
  }
  mkHands(ch, s, skin) {                                       // open / point / fist ; local -y = fingers, +z = back
    const make = curl => { const h = grp(ch); sweep(h, skin, [[0, 6, 0], [0, -12, 0], [0, -30, 0]], prof([[0, 17], [.6, 22], [1, 19]]), prof([[0, 14], [1, 10]]), { side: [1, 0, 0], cap0: 8, cap1: 9 });
      [-13, 1, 14].forEach((x, i) => { const X = x * -s, c = curl[i], L = 25 - Math.abs(i - 1) * 3; sweep(h, skin, curve3([[X, -28, 0], [X * 1.12, -28 - L * .7 * (1 - c * .55), -10 * c], [X * 1.2, -28 - L * (1 - c * 1.05), -22 * c]], 8), 7.6, 7.6, { cap0: 4, cap1: 7 }, { n: 10, m: 10 }); });
      sweep(h, skin, curve3([[-s * 14, -6, -3], [-s * 27, -18, -6], [-s * 28, -31, -10]], 6), 8.5, 8.5, { cap0: 4, cap1: 8 }, { n: 8, m: 10 }); return h; };
    return { open: make([0, 0, 0]), point: make([0, 1, 1]), fist: make([1, 1, 1]) };     // finger 0 = next to the thumb
  }
  drawFace(f) {
    const sig = JSON.stringify(f); if (sig === this.key) return; this.key = sig;
    const lid = f.lid || 0, lx = f.lx || 0, ly = f.ly || 0, sm_ = f.smile === undefined ? 1 : f.smile, op = f.open === undefined ? .6 : f.open, rd = f.round || 0, sk = this.C.skin[0];
    for (const { s, tx } of this.eyes) { const c = tx.c; c.setTransform(2, 0, 0, 2, 128, 128); c.fillStyle = '#FFFDF4'; c.fillRect(-70, -70, 140, 140);
      const x = lx * 17 - s * 4, y = ly * 15 + 4; c.fillStyle = this.kind ? '#4A2C1C' : '#3E5A3A'; c.fill(ell(x, y, 31, 31)); c.fillStyle = INK; c.fill(ell(x, y, 21, 21)); c.fillStyle = '#fff'; c.fill(ell(x + 11, y - 12, 10, 10)); c.fill(ell(x - 10, y + 11, 4.5, 4.5));
      if (lid > .02) { const yy = lerp(-66, 40, clamp(lid)); c.fillStyle = sk; c.beginPath(); c.moveTo(-70, -70); c.lineTo(70, -70); c.lineTo(70, yy - 10); c.quadraticCurveTo(0, yy + 16, -70, yy - 10); c.fill(); if (lid > .92) c.fillRect(-70, -70, 140, 140); c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-58, yy - 8); c.quadraticCurveTo(0, yy + (lid > .92 ? 20 : 16), 58, yy - 8); c.stroke(); }
      tx.t.needsUpdate = true; }
    const c = this.face.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 600, 300); c.setTransform(3, 0, 0, -3, 300, 150 - 58 * 3); c.setTransform(3, 0, 0, 3, 300, 150); // face space: y down, origin = head y -58
    c.lineCap = c.lineJoin = 'round'; c.fillStyle = 'rgba(224,92,80,.28)'; for (const q of [-1, 1]) c.fill(ell(q * 74, -13, 17, 10));
    c.strokeStyle = INK; c.lineWidth = 5.2;
    if (rd > .5) { c.fillStyle = '#6B1F2B'; const p = ell(0, 7, 11 + op * 5, 12 + op * 9); c.fill(p); c.stroke(p); c.fillStyle = '#E0707A'; c.fill(ell(0, 12 + op * 7, 7, 4)); }
    else { const w = 24 + 11 * Math.abs(sm_), cy = 4 - sm_ * 9, top = 4 + sm_ * 5, bot = top + op * 40; const p = new Path2D(); p.moveTo(-w, cy); p.quadraticCurveTo(0, top + sm_ * 5, w, cy); if (op > .06) { p.quadraticCurveTo(w * .7, bot + 4, 0, bot + 4); p.quadraticCurveTo(-w * .7, bot + 4, -w, cy); p.closePath(); c.fillStyle = '#6B1F2B'; c.fill(p); c.save(); c.clip(p); c.fillStyle = '#FFFDF4'; const t = new Path2D(); t.moveTo(-40, -30); t.lineTo(40, -30); t.lineTo(40, cy + 4); t.quadraticCurveTo(0, top + sm_ * 5 + 14, -40, cy + 4); c.fill(t); c.fillStyle = '#E0707A'; c.fill(ell(0, bot + 6, 18, 10)); c.restore(); } c.stroke(p); }
    this.face.t.needsUpdate = true;
  }
  pose(p) {
    const g = this.group, s = p.s || 1, sq = p.sq || 0, br = p.breath || 0; g.visible = p.visible !== false; g.position.set(p.x || 0, p.y || 0, p.z || 0); g.rotation.set(0, p.yaw || 0, p.roll || 0); g.scale.set(s * (1 - sq * .6), s * (1 + sq), s * (1 - sq * .6));
    const ch = this.chest; ch.rotation.set(p.bend || 0, p.twist || 0, -(p.lean || 0)); ch.position.y = 150 - (p.crouch || 0); ch.scale.set(1 + br * .012, 1 + br * .008, 1 + br * .016);
    const h = p.head || {}; this.head.rotation.set(h.pitch || 0, h.yaw || 0, -(h.roll || 0)); this.head.position.set(h.x || 0, 280 + (h.y || 0) + br * 2, 8 + (h.z || 0));
    const lg = p.lag || [0, 0]; this.sway.forEach((b, i) => { const q = i * 2 - 1; b.rotation.z = lg[0] * .02 + q * lg[1] * .02; b.position.y = 58 + lg[1]; });
    const f = p.face || {}; this.drawFace(f);
    this.brow.forEach((b, i) => { const q = i * 2 - 1, br_ = f.brow || 0, bt = f.bt || 0, P = []; for (let j = 0; j <= 6; j++) { const u = j / 3 - 1, x = q * 47 + u * 24, y = 47 + br_ * 11 + (1 - u * u) * 7 - q * u * bt * 10 + bt * 2; P.push([x, y, hz(x, y) + 7]); } b.set(P, prof([[0, 3], [.5, 6], [1, 3]]), prof([[0, 3], [.5, 5], [1, 3]]), { cap0: 3, cap1: 3 }); });
    const ph = p.phone; this.phone.visible = !!ph; if (ph) { this.phone.position.set(...ph.p); this.phone.rotation.set(ph.pitch || 0, ph.yaw || 0, ph.roll || 0); this.phone.updateMatrix(); }
    for (const A of this.arm) { const k = A.s < 0 ? 'L' : 'R', hold = ph && A.s > 0; const a = v3(A.s * 56, 142, 0), H = hold ? v3(46, -62, -6).applyMatrix4(this.phone.matrix) : V(p['h' + k] || [A.s * 100, 12, 14]).clone();
      const e = joint3(a, H, 74, 70, p['e' + k] || [A.s * .9, -.4, -.45]), fa = H.clone().sub(e).normalize(), wr = H.clone().addScaledVector(fa, -4);
      A.a.set(limb3(a.clone().add(v3(-A.s * 16, -6, 0)), e, wr, .55), prof([[0, 30], [.3, 27], [.6, 23], [1, 21]]), null, { cap0: 18, cap1: 4 }); A.c.set([wr.clone().addScaledVector(fa, -17), wr.clone().addScaledVector(fa, 4)], prof([[0, 25], [1, 22]]), null, { cap1: 3 });
      const kind = p['g' + k] || 'open'; for (const n in A.hands) A.hands[n].visible = !hold && n === kind; const d = p['d' + k] ? V(p['d' + k]) : fa; put3(A.hands[kind], H, aim3(d, p['n' + k] ? V(p['n' + k]) : v3(A.s, 0, .7))); }
  }
}
const ss = (x, a, b) => io((x - a) / (b - a));
window.Kid3 = Kid3;

// ----------------------------------------------- room helpers -----------------------------------------------
// hall drawn first and out of focus, then hidden: the actors are drawn sharp on top
function hallBack(c, g, mode, t, blur, mul, bg) { G3.setMul.value.set(mul || '#FFFFFF'); if (g.halls[mode]) g.halls[mode].update(t); c.fillStyle = bg; c.fillRect(0, 0, W, H); c.save(); c.translate(540, 960); c.scale(1.04, 1.04); c.translate(-540, -960); draw3(c, g.S, { blur, lw: 3 }); c.restore(); g.hall(null); G3.setMul.value.set('#FFFFFF'); }
const WARM = { amb: '#FFF1D6', ambS: '#F0D6B8', key: [-.5, .62, .62], rimC: '#FFF3C8', rimA: .95, fogC: '#E7B673', fog: [1500, 5200], ink: '#2A2430', inkS: '#8A6A55' };
const kids = () => [prop('C_girl', S => new Kid3(S, 0)), prop('C_boy', S => new Kid3(S, 1))];
function rope() {
  prop('C_rope', S => { const g = new THREE.Group(); S.add(g); const gold = toon('#E2BC55', '#A88432'), red = toon('#B83340', '#82202E'); for (const x of [-330, 330]) { sweep(g, gold, [[x, 0, 0], [x, 105, 0]], 13, 13, {}); blob3(g, gold, x, 122, 0, 25); blob3(g, gold, x, 8, 0, 44, 12, 44); } sweep(g, red, curve3([[-330, 100, 0], [-170, 56, 8], [0, 40, 10], [170, 56, 8], [330, 100, 0]], 30), 14, 14, {}, { n: 34, m: 14 }); return { group: g }; }).group.position.set(0, 0, 215);
}
function museumProps() {                                        // two exhibits behind the rope, seen out of focus
  for (const [i, x, z, h] of [[0, -250, -620, 250], [1, 270, -820, 300]]) prop('C_ex' + i, S => { const g = new THREE.Group(); S.add(g); const pl = Plinth3(g, { w: 210, h, d: 210 }), m = toon('#D8E5E0', '#8AA6AC', { style: 1 });
    if (i) { blob3(g, m, 0, h + 50, 0, 62, 62, 40); sweep(g, m, [[0, h + 90, 0], [0, h + 180, 0]], prof([[0, 30], [1, 22]]), null, {}); blob3(g, m, 0, h + 225, 0, 50, 62, 50); } else { sweep(g, m, curve3([[0, h, 0], [0, h + 40, 0], [0, h + 110, 0], [0, h + 160, 0]], 12), prof([[0, 40], [.3, 74], [.7, 36], [1, 48]]), null, { cap1: 8 }); } return { group: g }; }).group.position.set(x, 0, z);
}
function museum(c, mode, t, cm, mood) {
  const g = begin3(mode, 'dawn', mood || WARM); cam3(cm); museumProps(); hallBack(c, g, mode, t, 11, mood ? '#FFFFFF' : '#FFCF97', mood ? '#E8E0CC' : '#C98E55'); return g;
}
const flashOut = (c, f) => { if (f >= 0) flash(c, f < .083 ? 1 : Math.pow(1 - clamp((f - .083) / .5), 2.2)); };

// ----------------------------------------------- kids: pop in, wonder, nudge, point -----------------------------------------------
S3.kids = (c, t, T, d) => {
  const k = io(t / d), cm = { pos: [lerp(46, -10, k), lerp(770, 735, k), lerp(1960, 1810, k)], look: [0, 335, 0], fov: 32 };
  const g = museum(c, 'dawn', t, cm); const [girl, boy] = kids(); rope();
  // slide in from the sides: overshoot past the mark, settle
  const gx = sm(T, [[0, -520], [.333, -112, eo], [.5, -154], [.66, -142]]), bx = sm(T, [[.083, 540], [.5, 132, eo], [.666, 154], [.833, 140]]);
  const gsq = sm(T, [[.25, .05], [.416, -.09], [.583, .05], [.75, 0]]), bsq = sm(T, [[.416, .05], [.583, -.09], [.75, .05], [.916, 0]]);
  const nudge = sm(T, [[1.0, 0], [1.16, -.35], [1.33, 1.2], [1.5, .85], [1.66, 1]]), wow = sm(T, [[.5, 0], [.75, 1]]);
  const pointU = sm(T, [[1.33, 0], [1.5, -.12], [1.75, 1.1], [1.92, 1]]);
  girl.pose({ x: gx + 10 * nudge, s: 1, sq: gsq, roll: sm(T, [[0, .2], [.333, .12], [.5, -.05], [.66, 0]]), lean: .11 * nudge, yaw: .1 + .14 * nudge, breath: Math.sin(T * 5),
    head: { yaw: .34 * clamp(nudge), pitch: -.16 * wow + .06 * clamp(nudge), roll: .13 * nudge, y: 0 },
    face: { lid: blinkAt(t, [.72, 1.9]), lx: .75 * clamp(nudge), ly: -.55 * wow + .35 * clamp(nudge), brow: .9 * wow, smile: 1, open: T > 1.45 ? .2 + .28 * Math.abs(Math.sin(T * 15)) : .35 + .3 * wow },
    hL: [-92, 26 + 44 * wow * (1 - clamp(nudge)), 34], hR: nudge > .2 ? [lerp(100, 104, clamp(nudge)), 60 + 20 * nudge, 40] : [92, 26 + 44 * wow, 34], lag: [sm(T, [[.25, 22], [.416, -16], [.583, 8], [.75, 0]]) - 7 * nudge, sm(T, [[.416, 0], [.583, 9], [.75, -4], [.916, 0]])] });
  boy.pose({ x: bx + 26 * clamp(sm(T, [[1.25, 0], [1.416, 1], [1.7, .2]])), y: 0, s: 1.02, sq: bsq, roll: sm(T, [[.083, -.2], [.5, -.12], [.666, .05], [.833, 0]]), lean: sm(T, [[1.3, 0], [1.416, .09], [1.75, -.04]]), yaw: -.12 - .06 * pointU, breath: Math.sin(T * 5 + 2),
    head: { yaw: sm(T, [[1.33, 0], [1.5, -.34], [1.75, -.3], [1.95, -.05]]), pitch: -.14 * wow, roll: sm(T, [[1.33, 0], [1.5, -.1], [1.9, .04]]) },
    face: { lid: blinkAt(t, [1.14]), lx: sm(T, [[1.33, 0], [1.46, -.8], [1.8, -.7], [1.95, 0]]), ly: sm(T, [[.5, 0], [.75, -.55], [1.33, -.55], [1.46, .1], [1.95, -.4]]), brow: .7 * wow + .3 * clamp(pointU), smile: 1, open: .6 * wow, round: T > .6 && T < 1.33 ? 1 : 0 },
    hL: [-96, 14 + 20 * wow, 30], hR: [lerp(98, 108, pointU), lerp(14, 222, pointU), lerp(20, 148, pointU)], eR: [.6, -1, -.1], gR: pointU > .4 ? 'point' : 'open', dR: pointU > .4 ? [.18, 1, .1] : null, nR: pointU > .4 ? [0, 0, 1] : null });
  draw3(c, g.S, { shadow: .25, lw: 6, focus: [0, 380, 0] }); dust(c, t, 22, '#FFF0C0', .6);
};

// ----------------------------------------------- phone: the picture -----------------------------------------------
function selfie(c, t, T, d, dawn) {
  const k = io(t / d), F = dawn ? 1.25 : 1.05, mood = dawn ? { amb: '#FFF8EA', ambS: '#EDE2CF', key: [-.55, .65, .6], rimC: '#FFFFFF', rimA: .9, fogC: '#F1E8D6', fog: [1500, 5600], ink: '#2A3440', inkS: '#7A8588' } : null;
  const cm = { pos: [lerp(dawn ? -40 : 30, 0, k), lerp(720, 700, k), lerp(dawn ? 1640 : 1590, dawn ? 1450 : 1430, k)], look: [lerp(0, dawn ? 30 : -4, k), 350, 0], fov: 32 };
  const g = museum(c, 'dawn', t, cm, mood); const [girl, boy] = kids(); if (!dawn) rope();
  // anticipation: dips the phone, swings it up past the mark, settles
  const up = sm(T, dawn ? [[0, .1], [.12, -.06], [.42, 1.1], [.58, .97], [.75, 1]] : [[0, 0], [.16, -.18], [.5, 1.13], [.66, .96], [.83, 1]]), up2 = sm(T - .09, dawn ? [[0, .1], [.12, -.06], [.42, 1.1], [.58, .97], [.75, 1]] : [[0, 0], [.16, -.18], [.5, 1.13], [.66, .96], [.83, 1]]);
  const click = t > F - .1 && t < F + .2 ? 1 : 0, br = Math.sin(T * 5);
  boy.pose({ x: -108, s: 1.06, yaw: .1, lean: .05 * up, bend: .05 * (1 - up), crouch: 12 * Math.max(0, -up), breath: br,
    head: { yaw: -.04, roll: -.06 * up, pitch: .08 * (1 - up) - .04 }, face: { lid: Math.max(blinkAt(t, [dawn ? .7 : .55]), .08 * click), lx: .15 * up, ly: -.2, brow: .35 + .25 * up, smile: 1, open: .45 + .2 * up },
    hL: [-98, 18, 20], eR: [.9, -.8, .1], phone: { p: [lerp(100, 88, up), lerp(22, 172, up) + click * 3, lerp(70, 140, up)], yaw: lerp(.5, -.1, up2), roll: lerp(.45, -.05, up2), pitch: lerp(-.4, .06, up2) } });
  const inn = sm(T, dawn ? [[0, 0], [.2, 1]] : [[.33, 0], [.5, -.18], [.83, 1.12], [1.0, 1]]);
  if (!dawn) girl.pose({ x: lerp(190, 124, inn), z: -10, s: .98, yaw: lerp(-.45, -.08, inn), lean: -.16 * inn, breath: br,
    head: { yaw: lerp(-.3, .04, inn), roll: -.15 * inn, pitch: -.04 }, face: { lid: Math.max(blinkAt(t, [.25]), 0), lx: lerp(-.8, -.1, inn), ly: -.25, brow: .4 + .5 * clamp(inn), smile: 1, open: .25 + .5 * clamp(inn) },
    hR: [lerp(96, 118, inn), lerp(20, 208, inn), lerp(20, 80, inn)], eR: [1, -.6, -.2], dR: inn > .5 ? [.15, 1, 0] : null, nR: inn > .5 ? [0, 0, -1] : null, hL: [-86, 30, 40], lag: [sm(T - .1, [[.33, 0], [.83, -16], [1.0, 6], [1.16, 0]]), 0] });
  else {                                                      // dawn: her smile slowly goes as she notices
    const q = sm(T, [[.3, 0], [1.1, 1]]), n = sm(T, [[.45, 0], [.85, 1]]);
    girl.pose({ x: 126 + 10 * q, z: -10, s: .98, yaw: lerp(-.08, -.18, q), lean: lerp(-.14, .02, q), breath: br * (1 - q), bend: -.04 * q,
      head: { yaw: lerp(.04, -.1, n), roll: lerp(-.14, .13, q), pitch: lerp(-.04, -.12, q) }, face: { lid: blinkAt(t, [.45]), lx: lerp(-.1, .05, n), ly: lerp(-.2, -.55, n), brow: lerp(.6, .9, q), bt: -q, smile: lerp(1, -.55, q), open: q > .8 ? .12 : lerp(.55, .03, io(q * 1.3)), round: 0 },
      hR: [lerp(118, 70, q), lerp(208, 70, q), lerp(80, 60, q)], eR: [1, -.7, -.2], dR: q < .4 ? [.15, 1, 0] : null, nR: q < .4 ? [0, 0, -1] : null, gR: q > .6 ? 'fist' : 'open', hL: [lerp(-86, -60, q), lerp(30, 66, q), 54], lag: [sm(T - .1, [[.3, 0], [1.1, 7], [1.4, 0]]), 0] });
  }
  draw3(c, g.S, { shadow: .25, lw: 6, focus: [0, 380, 0] });
  dust(c, t, 20, dawn ? '#FFFFFF' : '#FFF0C0', .55);
  const f = t - F; if (f >= 0) { const [x, y] = proj3(boy.phone.localToWorld(v3(12, 44, 14))); glow(c, x, y, 800, '#FFFFFF', .9 * (1 - clamp(f * 2.4))); flashOut(c, f); }
}
S3.phone = (c, t, T, d) => selfie(c, t, T, d, false);
S3.kids2 = (c, t, T, d) => selfie(c, t, T, d, true);

// ======================================================= HAND =======================================================
function marbleTex(tx, seedPt, r, seed) {                      // pale stone patch with veins, growing from seedPt
  const c = tx.c, w = tx.cv.width, h = tx.cv.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); if (r <= 0) { tx.t.needsUpdate = true; return; }
  const R = RNG(seed), [sx, sy] = seedPt, blobP = k => { const p = new Path2D(), Q = RNG(seed + 5); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU, j = i % 44 ? .62 + Q() * .6 : .9, x = sx + Math.cos(a) * r * k * j * .66, y = sy + Math.sin(a) * r * k * j; i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); return p; };
  c.fillStyle = '#9FB0B2'; c.fill(blobP(1.08)); c.fillStyle = '#D9E3DF'; c.fill(blobP(1)); c.save(); c.clip(blobP(1));
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${R() > .5 ? '255,255,250' : '140,165,168'},.35)`; c.fill(ell(R() * w, R() * h, 4 + R() * 24, 3 + R() * 12, R() * 3)); } c.restore();
  c.lineCap = c.lineJoin = 'round'; c.save(); c.beginPath(); c.arc(sx, sy, r * 1.12, 0, 7); c.clip();
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R() * .5; let x = sx, y = sy, an = a; const pts = [[x, y]]; for (let j = 0; j < 8; j++) { an = a + (R() - .5) * 1.5; x += Math.cos(an) * 46; y += Math.sin(an) * 52; pts.push([x, y]); }
    for (const [col, lw] of [['#E9F0EC', 17], ['#4D6670', i < 4 ? 7 : 3.6]]) { c.strokeStyle = col; for (let j = 1; j < pts.length; j++) { c.lineWidth = lw * (1 - j / 11); c.beginPath(); c.moveTo(...pts[j - 1]); c.lineTo(...pts[j]); c.stroke(); } } }
  c.restore(); tx.t.needsUpdate = true;
}
function makeHand(S) {
  const G = new THREE.Group(); S.add(G); const turn = grp(G), skin = toon(J.skin, J.skin2), thumbM = skin, line_ = toon('#9A6249', '#9A6249', { flat: 1, id: skin.uniforms.id.value });
  const palm = sweep(turn, skin, [[0, -70, 0], [0, 0, 0], [0, 70, 2], [0, 140, 0], [0, 196, -2]], prof([[0, 66], [.26, 66], [.52, 101], [.8, 112], [1, 100]]), prof([[0, 48], [.26, 42], [.55, 43], [.8, 33], [1, 22]]), { side: [1, 0, 0], cap1: 30, exp: 2.7 }, { n: 34, m: 40 });
  blob3(turn, skin, -52, 68, 13, 52, 76, 34); blob3(turn, skin, 58, 62, 8, 38, 72, 32);
  const th = curve3([[-58, 40, 8], [-122, 88, 24], [-158, 146, 34], [-176, 206, 42]], 18); sweep(turn, thumbM, th, prof([[0, 44], [.35, 36], [.6, 29], [.75, 30], [1, 23]]), null, { cap0: 26, cap1: 24 }, { n: 26, m: 24 });
  const F = [[-78, 176, 150, 25, -.17], [-27, 190, 180, 27, -.055], [27, 190, 170, 26.5, .06], [77, 172, 130, 23, .2]].map(([x, y, L, r, a]) => ({ x, y, L, r, a, sw: new Sweep(turn, toon(J.skin, J.skin2, { id: skin.uniforms.id.value }), { n: 30, m: 24 }), cr: [0, 1].map(() => new Sweep(turn, line_, { n: 8, m: 6 })) }));
  // palm lines lie on the skin
  const lines = [[[.42, 2.4], [.52, 1.95], [.6, 1.6], [.63, 1.2], [.6, .95]], [[.44, 2.45], [.62, 2.1], [.74, 1.65], [.8, 1.15], [.84, .72]], [[.14, 1.75], [.26, 2.05], [.4, 2.2], [.5, 2.42]], [[.12, 1.45], [.135, 1.75], [.13, 2.1]]];
  for (const l of lines) sweep(turn, line_, curve3(l.map(([s, a]) => palm.at(s, a, .6)), 24), prof([[0, .4], [.5, 2.6], [1, .4]]), null, {}, { n: 24, m: 6 });
  // sleeve and cuff
  const suit = toon(J.suit, J.suit2); sweep(turn, suit, [[26, -640, -20], [10, -300, -6], [2, -92, 0]], prof([[0, 128], [.6, 100], [1, 88]]), prof([[0, 100], [1, 66]]), { side: [1, 0, 0] }, { n: 16, m: 30 });
  sweep(turn, toon(J.suit, J.suit2), [[2, -116, 0], [1, -78, 0], [0, -42, 0]], prof([[0, 96], [.5, 99], [1, 92]]), prof([[0, 72], [.5, 73], [1, 66]]), { side: [1, 0, 0], cap0: 10, cap1: 14, exp: 2.3 }, { n: 12, m: 30 });
  // marble: patches lying on the palm and the middle fingers
  const mkPatch = (tx) => { const p = new Patch(turn, toon('#fff', '#fff', { map: tx.t, decal: 1 }), 30); p.mesh.userData.noShadow = true; return p; };
  const tp = texCv(512, 512), patch = mkPatch(tp); patch.on(palm, .2, .985, 2.75, .4, 1.6);
  const fin = [1, 2].map(i => { const tx = texCv(256, 512); return { i, tx, p: null }; });
  const flakeM = toon('#E4EEEA', '#A6BEC2', { flat: 1, id: skin.uniforms.id.value }), flakes = []; for (let i = 0; i < 22; i++) { const q = new THREE.Mesh(new THREE.TetrahedronGeometry(1), flakeM); G.add(q); flakes.push(q); }
  const api = { group: G, turn, palm, F, fin, patch, flakes, tp, fingers(curl) { F.forEach((f, i) => { const c = curl[i], pts = [v3(f.x * .93, f.y - 34, 0)]; let p = v3(f.x, f.y, 0), ang = 0; pts.push(p.clone()); [[.44, .55], [.32, .95], [.24, .9]].forEach(([len, k]) => { ang += c * k; const d = v3(Math.sin(f.a) * Math.cos(ang), Math.cos(f.a) * Math.cos(ang), Math.sin(ang)), n = p.clone().addScaledVector(d, f.L * len); pts.push(p.clone().lerp(n, .5), n.clone()); p = n; });
    f.sw.set(pts, prof([[0, f.r * 1.04], [.25, f.r * 1.05], [.45, f.r * .92], [.62, f.r * .98], [1, f.r * .84]]), null, { side: [1, 0, 0], cap0: 8, cap1: f.r * .9 });
    f.cr.forEach((s, j) => { const at = j ? .72 : .5; s.set([2.35, 1.95, 1.57, 1.2, .8].map(a => f.sw.at(at + .012 * Math.abs(a - 1.57), a, .5)), prof([[0, .4], [.5, 2.4], [1, .4]])); }); }); }, fpatch: fin.map(o => { const p = new Patch(turn, toon('#fff', '#fff', { map: o.tx.t, decal: 1 }), 24); return p; }) };
  return api;
}
S3.hand = (c, t, T, d) => {
  const g = begin3('night', 'night'), k = io(t / d);
  const cm = { pos: [lerp(250, 110, k), lerp(600, 540, k), lerp(1740, 1480, k)], look: [-8, 462, 0], fov: 30 }; cam3(cm); hallBack(c, g, 'night', t, 14, '#86A2AA', '#0F2C39');
  G3.key.value.set(-.6, .5, .6).normalize(); G3.rimA.value = 1;
  const h = prop('C_hand', S => makeHand(S)), trem = t > 1.66 ? Math.sin(t * 74) * (1 - .55 * seg(t, 1.66, d)) : 0;
  const cr = seg(T, 1.625, 2.2), jolt = sm(t, [[1.6, 0], [1.68, 1], [1.82, -.25], [2.0, 0]]);
  h.group.position.set(-6 + trem * 2.6, 300 - 16 * jolt, 0); h.group.rotation.z = -.05 + trem * .006 + .035 * jolt;
  h.turn.rotation.y = sm(T, [[0, -.95], [.25, -1.02], [1.15, .2], [1.4, -.02], [1.62, 0], [d, -.14]]); h.turn.rotation.x = sm(T, [[0, .14], [1.2, -.05], [1.4, 0]]);
  // fingers flex in a slow wave, then lock stiff
  const flex = o => sm(T - o, [[.2, .04], [.45, -.04], [.82, .42], [1.22, -.07], [1.42, .1], [1.62, .09], [1.72, .02], [1.95, .06]]);
  h.fingers([flex(.17), flex(.1), flex(.05), flex(0)]);
  marbleTex(h.tp, [285, 250], cr <= 0 ? 0 : 20 + 225 * eo(cr), 11);
  h.fin.forEach((o, i) => { const q = seg(T, 1.9 + i * .12, 2.6 + i * .12), sw = h.F[o.i].sw; marbleTex(o.tx, [128, 40], q <= 0 ? 0 : 30 + 215 * eo(q), 23 + i); h.fpatch[i].on(sw, .1, .86, 2.9, .25, 1); h.fpatch[i].mesh.visible = q > 0; });
  h.patch.mesh.visible = cr > 0;
  const R = RNG(8); h.turn.updateMatrixWorld(true); h.flakes.forEach((q, i) => { const t0 = 1.68 + R() * .85, x = (R() - .4) * 130, y = 60 + R() * 130, a = t - t0, s = 9 + R() * 13, vx = (R() - .5) * 150; q.visible = a > 0; if (a <= 0) return; q.position.set(x + vx * a, y + 60 * a - 800 * a * a, 62 + 60 * a); q.rotation.set(a * 9 + i, a * 7, i); q.scale.set(s, s * .55, s * .8); });
  draw3(c, g.S, { lw: 6.5, focus: [0, 460, 0] });
  // breath in the cold
  c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const q = (t - .1 - i * .06 - (i > 4 ? 1.9 : 0)) / 1.25; if (q <= 0 || q >= 1) continue; const x = -60 + eo(q) * 640 + i % 3 * 26, y = 1520 - q * 330 + Math.sin(q * 5 + i) * 40, r = 60 + q * 180; c.fillStyle = rgrad(c, x, y, r, `rgba(214,244,240,${.3 * Math.sin(q * PI)})`, `rgba(214,244,240,${.12 * Math.sin(q * PI)})`, 'rgba(214,244,240,0)'); c.fillRect(x - r, y - r, r * 2, r * 2); } c.restore();
  if (t > 1.62) { const [x, y] = proj3([0, 450, 70]); glow(c, x, y, 420, '#DFFCF4', .45 * clamp(1 - (t - 1.62) * 2.2)); }
  dust(c, t, 26, '#DDF3EC', .45, 9);
};

// ======================================================= PLAQUE =======================================================
function plate(c, sweepX) {                                    // brass face, 1024 x 640
  c.setTransform(1, 0, 0, 1, 0, 0); const gr = c.createLinearGradient(0, 0, 1024, 640); gr.addColorStop(0, '#DDB562'); gr.addColorStop(.45, '#B4883C'); gr.addColorStop(.55, '#E9CB7E'); gr.addColorStop(1, '#9A7030'); c.fillStyle = gr; c.fillRect(0, 0, 1024, 640);
  c.strokeStyle = '#7D5A25'; c.lineWidth = 12; c.strokeRect(30, 30, 964, 580); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [s, y, f] of [['THE NIGHT', 148, 132], ['JANITOR', 300, 156], ['MARBLE, 1924', 492, 94]]) { c.font = `800 ${f}px Outfit`; c.fillStyle = 'rgba(255,238,190,.75)'; c.fillText(s, 514, y + 6); c.fillStyle = '#3A2810'; c.fillText(s, 512, y); }
  if (sweepX !== undefined) { c.save(); c.globalCompositeOperation = 'screen'; for (const [o, w, a] of [[0, 130, .7], [190, 40, .5]]) { const x = sweepX - o, q = c.createLinearGradient(x - w, 0, x + w, w * .9); q.addColorStop(0, 'rgba(255,255,230,0)'); q.addColorStop(.5, `rgba(255,255,235,${a})`); q.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = q; c.fillRect(0, 0, 1024, 640); } c.restore(); }
}
let DUST;
function dustLayer() {                                         // thick dust: something is under it, but cannot be read
  if (DUST) return DUST; const [cv, x] = mk(1024, 640), R = RNG(4); x.fillStyle = '#8F9C97'; x.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 3600; i++) { x.fillStyle = `rgba(${R() > .5 ? '198,208,200' : '108,124,122'},.3)`; x.beginPath(); x.arc(R() * 1024, R() * 640, 3 + R() * 20, 0, 7); x.fill(); }
  // raised lumps in word-sized runs (not letters): two more lines are clearly buried here
  x.filter = 'blur(9px)';
  for (const [y, h, ws] of [[150, 74, [190, 300]], [300, 92, [560]]]) { let X = 512 - (ws.reduce((a, w) => a + w, 0) + (ws.length - 1) * 46) / 2; for (const w of ws) { const n = Math.round(w / 74); for (let i = 0; i < n; i++) { const bw = w / n - 14, bx = X + i * w / n, bh = h * (.82 + R() * .3); for (const [dy, col] of [[-9, 'rgba(224,232,222,.75)'], [11, 'rgba(52,64,62,.62)']]) { x.fillStyle = col; x.beginPath(); x.ellipse(bx + bw / 2, y + dy, bw / 2, bh / 2.3, 0, 0, 7); x.fill(); } } X += w + 46; } }
  x.filter = 'none';
  for (let i = 0; i < 3200; i++) { x.fillStyle = `rgba(${R() > .5 ? '214,222,214' : '92,106,106'},.35)`; x.beginPath(); x.arc(R() * 1024, R() * 640, 1 + R() * 5, 0, 7); x.fill(); }
  return DUST = cv;
}
function makeSlab(S) {
  const G = new THREE.Group(); S.add(G); const body = toon(...['#C9D8D4', '#6E8F99'], { style: 1 }), mould = toon('#D8E5E0', '#7A9AA3', { style: 1 }), gold = toon('#C9A24A', '#8C6A2C'), screw = toon('#8A6529', '#60461C'), ink = toon(INK, INK, { flat: 1 });
  box3(G, body, 0, -250, -130, 700, 1400, 180); box3(G, toon('#D8E5E0', '#7A9AA3', { style: 1 }), 0, -540, -20, 830, 70, 70);
  for (const s of [-1, 1]) { box3(G, mould, 0, s * 320, -36, 760, 38, 40); box3(G, toon('#D8E5E0', '#7A9AA3', { style: 1 }), 0, s * 362, -20, 820, 46, 60); box3(G, toon('#B9CCC8', '#64858F', { style: 1 }), s * 268, 0, -36, 30, 560, 22); }
  box3(G, gold, 0, 0, -22, 432, 282, 30);
  const tx = texCv(1024, 640), face = new THREE.Mesh(new THREE.PlaneGeometry(400, 250), setMat(tx.t)); face.position.z = -5.5; G.add(face);
  for (const x of [-1, 1]) for (const y of [-1, 1]) { blob3(G, screw, x * 184, y * 109, -3, 10, 10, 6); box3(G, ink, x * 184, y * 109, 4, 13, 3, 2).rotation.z = .6; }
  return { group: G, tx };
}
function makeArm(S) {
  const G = new THREE.Group(); S.add(G); const glove = toon(J.glove, J.glove2), suit = toon(J.suit, J.suit2);
  const hand = grp(G); hand.scale.setScalar(1.5); hand.rotation.order = 'ZYX';
  sweep(hand, glove, [[0, 8, 0], [0, -20, 0], [0, -52, 2]], prof([[0, 22], [.5, 28], [1, 26]]), prof([[0, 19], [.5, 17], [1, 13]]), { side: [1, 0, 0], cap0: 8, cap1: 10 }, { n: 14, m: 18 });
  [[-20.5, 37, -.3], [-7, 46, -.09], [7.5, 45, .1], [21, 34, .32]].forEach(([x, l, a]) => { const X = -x; sweep(hand, glove, curve3([[X, -44, 1], [X - Math.sin(a) * l * .6, -44 - l * .6, 3], [X - Math.sin(a) * l, -44 - l, -3]], 6), 9, null, { cap0: 4, cap1: 9 }); });
  sweep(hand, toon(J.glove, J.glove2), curve3([[-18, -8, -2], [-40, -22, -4], [-52, -46, -6]], 6), prof([[0, 12], [1, 9.5]]), null, { cap0: 8, cap1: 10 });
  return { group: G, hand, sleeve: new Sweep(G, suit, { n: 20, m: 22 }), cuff: new Sweep(G, toon(J.glove, J.glove2), { n: 8, m: 22 }) };
}
const slabShot = (mood, over) => { const g = begin3(null, mood, over); G3.setMul.value.set('#FFFFFF'); return [g, prop('C_slab', S => makeSlab(S))]; };
S3.plaque = (c, t, T, d) => {
  const [g, slab] = slabShot('night', { key: [-.45, .75, .5] }), k = io(t / d);
  cam3({ pos: [lerp(-150, -30, k), lerp(70, -20, k), lerp(1930, 1720, k)], look: [lerp(-10, 0, k), -52, 0], fov: 30 });
  const w = sm(T, [[0, -.12], [.166, -.16], [.35, 0], [1.15, 1], [1.33, 1.08], [1.5, 1.02]]), wipe = seg(T, .35, 1.15);
  // canvas: brass, then dust with the wiped stroke removed
  const x = slab.tx.c; plate(x); const [E, y] = dustTmp(); y.clearRect(0, 0, 1024, 640); y.globalCompositeOperation = 'source-over'; y.drawImage(dustLayer(), 0, 0);
  if (wipe > 0) { y.globalCompositeOperation = 'destination-out'; y.lineCap = 'round'; y.lineWidth = 132; y.filter = 'blur(8px)'; y.beginPath(); y.moveTo(130, 496); y.quadraticCurveTo(130 + 382 * wipe, 508, 130 + 764 * wipe, 492); y.stroke(); y.filter = 'none';
    y.globalCompositeOperation = 'source-over'; y.fillStyle = 'rgba(204,214,206,.85)'; if (wipe < 1) { const R = RNG(9); for (let i = 0; i < 40; i++) y.fill(ell(130 + 764 * wipe + 40 + R() * 34, 436 + R() * 120, 5 + R() * 12, 5 + R() * 12)); } }
  x.drawImage(E, 0, 0); slab.tx.t.needsUpdate = true;
  // the gloved hand: fingertips ride the bottom line, then drop away to the right
  const off = sm(T, [[1.2, 0], [1.33, -.08], [1.95, 1]]), tipx = -150 + 300 * w + 420 * off, tipy = -72 + 5 * Math.sin(w * 9) * (T < 1.2 ? 1 : 0) - 380 * off, tipz = 24 + 40 * off + 26 * (1 - seg(T, .17, .35));
  const a = prop('C_arm', S => makeArm(S)), ang = -2.62 + .22 * sm(T, [[.35, -.3], [1.15, 1], [1.45, .6]]), dir = v3(Math.sin(ang), -Math.cos(ang), 0), wr = v3(tipx, tipy, tipz).addScaledVector(dir, -138);
  a.group.visible = off < .97; a.hand.position.copy(wr); a.hand.rotation.set(0, 0, ang);
  const el = wr.clone().add(v3(110 + 30 * w, -235, 90)), sh = el.clone().add(v3(190, -260, 100));
  a.sleeve.set(limb3(sh, el, wr.clone().addScaledVector(dir, -42), .5), prof([[0, 76], [.5, 56], [1, 40]]), null, { cap0: 30 });
  a.cuff.set([wr.clone().addScaledVector(dir, -52), wr.clone().addScaledVector(dir, -18), wr.clone().addScaledVector(dir, 8)], prof([[0, 52], [.5, 46], [1, 36]]), null, {});
  draw3(c, g.S, { lw: 6.5, focus: [0, 0, 0] });
  if (t > .35) { const R = RNG(6); for (let i = 0; i < 46; i++) { const t0 = .35 + R() * .85, q = t - t0, u = seg(t0, .35, 1.15), px = -125 + 300 * u + (R() - .3) * 50, s = R(); if (q < 0 || q > 1) continue; const [X, Y] = proj3([px + q * (40 + s * 70), -72 + (R() - .5) * 60 + q * 50 - q * q * 330, 30]); c.fillStyle = `rgba(206,216,208,${.9 * (1 - q)})`; c.fill(ell(X, Y, 3 + s * 8, 3 + s * 8)); }
    for (let i = 0; i < 5; i++) { const q = (t - .45 - i * .15) / .8; if (q <= 0 || q >= 1) continue; const [X, Y] = proj3([-100 + i * 65, -60 + q * 60, 40]), r = 50 + q * 90; c.fillStyle = rgrad(c, X, Y, r, `rgba(190,204,198,${.4 * (1 - q)})`, 'rgba(190,204,198,0)'); c.fillRect(X - r, Y - r, r * 2, r * 2); } }
  dust(c, t, 24, '#DDF3EC', .45, 6);
};
let DT; const dustTmp = () => DT || (DT = mk(1024, 640));
S3.plaque2 = (c, t, T, d) => {
  const [g, slab] = slabShot('dawn', { fog: [8000, 9000] }), k = eo(t / d);
  plate(slab.tx.c, lerp(-260, 1500, io(seg(t, .3, 1.25)))); slab.tx.t.needsUpdate = true;
  cam3({ pos: [lerp(190, 20, k), lerp(-90, -20, k), lerp(2150, 1610, k)], look: [0, -44, 0], fov: 30, roll: lerp(-.02, 0, k) });
  draw3(c, g.S, { lw: 6.5, focus: [0, 0, 0] });
  c.save(); c.globalCompositeOperation = 'screen'; poly(c, [[-100, 100], [260, -100], [900, 1920], [380, 1920]], `rgba(255,232,176,${.12 + .04 * Math.sin(t * 3)})`); c.restore(); dust(c, t, 34, '#FFFFFF', .65);
};

// ======================================================= LUNCH =======================================================
function makeLunch(S) {
  const G = new THREE.Group(); S.add(G); const out = toon('#6D8B93', '#4C666E'), rim = toon('#86A5AC', '#5C7880'), inner = toon('#33484F', '#22343B'), gold = toon('#D9B24C', '#A88432'), wood = toon('#8A5532', '#633A22'), ink = toon(INK, INK, { flat: 1 });
  box3(G, wood, 0, -30, 0, 1400, 60, 520); box3(G, toon('#A66B40', '#7A4A2A'), 0, -68, 262, 1400, 20, 6);
  // box: floor, four walls, rim
  box3(G, inner, 0, 9, 0, 366, 18, 226); for (const s of [-1, 1]) { box3(G, out, s * 190, 58, 0, 18, 116, 250); box3(G, rim, s * 190, 120, 0, 24, 10, 256); }
  box3(G, out, 0, 58, 116, 364, 116, 18); box3(G, rim, 0, 120, 116, 364, 10, 24); box3(G, out, 0, 58, -116, 364, 116, 18); box3(G, rim, 0, 120, -116, 364, 10, 24);
  box3(G, gold, 0, 74, 130, 86, 44, 10);
  const lid = grp(G, 0, 126, -122); box3(lid, toon('#6D8B93', '#4C666E'), 0, 12, 122, 408, 24, 260); box3(lid, toon('#4F6B73', '#38525A'), 0, -3, 122, 366, 8, 222);
  for (const s of [-1, 1]) box3(lid, rim, s * 190, -8, 122, 24, 18, 252); box3(lid, rim, 0, -8, 241, 390, 18, 22); box3(lid, gold, 0, 2, 256, 56, 26, 10);
  sweep(lid, rim, curve3([[-70, 24, 130], [-60, 66, 130], [0, 80, 130], [60, 66, 130], [70, 24, 130]], 14), 11, 11, {}, { n: 18, m: 10 });
  // sandwich: two bread slices and mouldy filling
  const sw = grp(G, -62, 120, 24); sw.rotation.set(.34, .3, .06);
  const slab = (m, y, rx, rz, h) => sweep(sw, m, [[0, y, 0], [0, y + h, 0]], rx, rz, { side: [1, 0, 0], cap0: 6, cap1: 6, exp: 5 }, { n: 12, m: 32 });
  slab(toon('#C9AE72', '#9C814E'), -38, 98, 78, 30); slab(toon('#86A65C', '#5F7D42'), -8, 108, 84, 15); slab(toon('#B06A58', '#874A3E'), 7, 94, 74, 13); slab(toon('#9A6A34', '#6F4A22'), 20, 100, 80, 26); slab(toon('#E3CB94', '#B69A64'), 40, 80, 62, 12);
  const mold = toon('#6F9A72', '#4E7556'), mold2 = toon('#B7D3B4', '#84AC89'), Q = RNG(31);
  for (const [x, z, n, r] of [[-46, 22, 11, 16], [44, -30, 6, 11]]) for (let i = 0; i < n; i++) { const a = Q() * TAU, q = Q() * r * 1.5; blob3(sw, mold, x + Math.cos(a) * q, 52, z + Math.sin(a) * q * .7, r * (.5 + Q() * .5), 7, r * (.4 + Q() * .4)); }
  for (let i = 0; i < 9; i++) blob3(sw, mold2, -56 + Q() * 30, 59, 14 + Q() * 20, 4 + Q() * 3, 3, 4);
  blob3(sw, mold, 70, 0, 72, 22, 18, 12);
  // shrivelled apple
  const ag = new THREE.SphereGeometry(1, 48, 36), p = ag.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 - .11 * Math.abs(Math.sin(a * 4 + y * 3)) - .05 * Math.sin(y * 11 + a * 2) - .22 * Math.pow(Math.max(0, y), 8); p.setXYZ(i, x * k * 66, y * k * 60, z * k * 62); } ag.computeVertexNormals();
  const apple = new THREE.Mesh(ag, toon('#9A4F3C', '#6E3428')); apple.position.set(108, 114, 30); apple.rotation.z = -.2; G.add(apple); const stem = grp(G); G.food = [[sw, 120], [apple, 114], [stem, 0]]; sweep(stem, toon('#5A3B22', '#3E2814'), curve3([[108, 160, 30], [114, 186, 30], [134, 194, 30]], 8), 7, 7, { cap1: 5 });
  // cobweb between lid corner and box (rebuilt as the lid swings)
    // spider
  const sp = grp(G), body = toon('#2F3A4C', '#1D2532'); blob3(sp, body, 0, 0, 0, 30, 34, 28); blob3(sp, toon('#3A465A', '#252E3D'), 0, -32, 8, 23, 20, 22);
  for (const s of [-1, 1]) { blob3(sp, toon('#FFFFFF', '#DDE6E6', { flat: 1 }), s * 9, -32, 28, 8, 9, 5); blob3(sp, ink, s * 9, -34, 33, 3.6, 4, 2); }
  const legs = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) legs.push({ s, i, w: new Sweep(sp, ink, { n: 12, m: 7 }) });
  return { group: G, lid, sp, legs };
}
S3.lunch = (c, t, T, d) => {
  const k = io(t / d); cam(lerp(-20, 14, k), 0, lerp(1.04, 1.12, k)); back0(c, 'closet', .7, 7);
  const g = begin3(null, 'closet'); cam3({ pos: [lerp(150, 40, k), lerp(820, 760, k), lerp(1780, 1520, k)], look: [0, 170, 0], fov: 30 });
  const L = prop('C_lunch', S => makeLunch(S));
  const op = sm(T, [[0, 0], [.16, -.05], [.45, 1.16], [.62, .93], [.8, 1.03], [.95, 1]]);
  L.group.scale.set(1, 1 + sm(T, [[0, 0], [.16, -.06], [.33, .05], [.5, 0]]), 1); L.lid.rotation.x = -1.82 * Math.max(-.03, op);
  for (const [m, y] of L.group.food) { m.visible = op > .12; m.position.y = y - 40 * (1 - back(clamp(op * 1.5 - .1))); }      // the food appears only once the lid lifts
  L.group.updateMatrixWorld(true); const lp = (x, y, z) => L.group.worldToLocal(L.lid.localToWorld(v3(x, y, z)));
  // web: spokes from the hinge corner out to the lid and the box rim, two sagging rings
  const o = v3(-176, 128, -100), ends = [lp(-178, -12, 240), lp(-178, -12, 120), lp(-70, -10, 60), v3(-30, 126, -104), v3(-178, 128, 40)];
  const web = ends.map(e => [o, vmix(o, e, .5).add(v3(0, -8, 0)), e]);
  [.32, .55, .78, .97].forEach(r_ => { const P = []; ends.forEach((e, i) => { const q = vmix(o, e, r_); if (i) P.push(vmix(P[P.length - 1], q, .5).lerp(o, .1)); P.push(q); }); web.push(P); });
  // spider drops on its thread and bounces
  const sy = sm(t, [[.55, 780], [1.05, 252, x => x * x], [1.22, 318], [1.4, 268], [1.55, 296], [1.75, 284]]), sx = 62 + Math.sin(t * 4) * 8 * seg(t, 1, d), z = 112;
  L.sp.position.set(sx, sy, z); L.sp.rotation.z = Math.sin(t * 5) * .14 * seg(t, 1.05, 1.3);
  const spread = sm(t, [[.6, .2], [1.05, 0], [1.14, 1.3], [1.4, .8], [1.7, 1]]);
  for (const { s, i, w } of L.legs) { const y = 16 - i * 13, wig = Math.sin(T * 14 + i * 2 + s) * 5 * (t > 1.2 ? 1 : .3); w.set(curve3([[s * 18, y * .5, 0], [s * (42 + 12 * spread), y + 30 - i * 8 + spread * 8 + wig, 6], [s * (48 + 28 * spread), y - 14 - i * 8 + (1 - spread) * 40 + wig, 12]], 10), prof([[0, 6], [1, 3.4]]), null, { cap0: 3, cap1: 3 }); }
  draw3(c, g.S, { shadow: .32, lw: 6, focus: [0, 160, 0] });
  c.save(); c.strokeStyle = 'rgba(244,240,224,.8)'; c.lineCap = 'round'; c.lineWidth = 3;
  for (const P of web) for (let i = 1; i < P.length; i++) for (let j = 0; j < 8; j++) { const a_ = L.group.localToWorld(vmix(P[i - 1], P[i], j / 8)), b_ = L.group.localToWorld(vmix(P[i - 1], P[i], (j + 1) / 8)); if (hidden3(vmix(a_, b_, .5), 30)) continue; const [x0, y0] = proj3(a_), [x1, y1] = proj3(b_); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  { const [x0, y0] = proj3(L.group.localToWorld(v3(sx, sy + 32, z))), [x1, y1] = proj3(L.group.localToWorld(v3(62, 1100, z))); c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.restore();
  if (t > .22) puff3(c, [0, 90, 130], (t - .24) * 1.15, 300, 11, 4, '#D8C7A4');
  { const R = RNG(12); for (let i = 0; i < 30; i++) { const q = t - .25 - R() * .5, x = (R() - .5) * 360, v = R(); if (q < 0 || q > 1.2) continue; const [X, Y] = proj3([x + q * (v - .5) * 90, 160 + v * 180 * eo(q * 2) - q * q * 190, 90]); c.fillStyle = `rgba(235,221,184,${.9 * clamp(1.2 - q)})`; c.fill(ell(X, Y, 2 + v * 6, 2 + v * 6)); } }
  glow(c, 780, 80, 760, '#FFC46A', .3); dust(c, t, 30, '#FFE2A8', .6);
};

// ======================================================= CLOCK =======================================================
function makeClock(S) {
  const G = new THREE.Group(); S.add(G); const wood = toon('#8A5A38', '#5F3A22'), wood2 = toon('#A8754A', '#7A4E2E'), ink = toon('#1F2E38', '#14202A'), gold = toon('#E2BC55', '#A88432'), red = toon('#D8433F', '#A32C35');
  const cyl = (p, m, r, d, z, y = 0) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 64), m); q.rotation.x = PI / 2; q.position.set(0, y, z); p.add(q); return q; }, ring = (p, m, r, tu, z) => { const q = new THREE.Mesh(new THREE.TorusGeometry(r, tu, 14, 72), m); q.position.z = z; p.add(q); return q; };
  cyl(G, wood, 236, 70, -40); ring(G, wood2, 218, 24, 4); ring(G, gold, 189, 7, 8);
  const [cv, c] = mk(1024, 1024); c.translate(512, 512); c.fillStyle = rgrad(c, -90, -110, 700, '#F7F5E4', '#E4EBDD', '#B9CFC6'); c.fillRect(-512, -512, 1024, 1024); c.fillStyle = '#1F2E38'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 92px Outfit';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; c.fillText(i, Math.sin(a) * 368, -Math.cos(a) * 368); } for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; c.save(); c.rotate(a); c.fillRect(-(i % 5 ? 3 : 7), -488, i % 5 ? 6 : 14, i % 5 ? 24 : 42); c.restore(); }
  const face = new THREE.Mesh(new THREE.CircleGeometry(186, 72), setMat(canvasTex(cv))); face.position.z = -3; G.add(face);
  const hand = (len, w, z) => { const h = grp(G, 0, 0, z); sweep(h, ink, [[0, -36, 0], [0, 20, 0], [0, len * .8, 0], [0, len, 0]], prof([[0, w * .8], [.2, w], [.8, w * .65], [1, 1]]), 5, { side: [1, 0, 0], cap0: 8 }, { n: 16, m: 10 }); return h; };
  const hr = hand(108, 14, 9), mn = hand(166, 9.5, 17); cyl(G, red, 19, 16, 26);
  // hanging case and pendulum
  const pend = grp(G, 0, -210, -52); sweep(pend, gold, [[0, 0, 0], [0, -150, 0]], 8, 8, {}); blob3(pend, gold, 0, -188, 0, 52, 52, 16); blob3(pend, toon('#F2D27A', '#C49F47'), 0, -188, 12, 30, 30, 8);
  for (const s of [-1, 1]) { sweep(G, wood2, curve3([[s * 150, -176, -40], [s * 118, -260, -40], [s * 92, -300, -40]], 10), prof([[0, 26], [1, 14]]), null, { cap1: 14 }); blob3(G, gold, s * 92, -312, -40, 16); }
  blob3(G, gold, 0, 262, -30, 24); cyl(G, wood2, 62, 30, -30, 232);
  return { group: G, hr, mn, pend };
}
S3.clock = (c, t, T, d) => {
  const k = io(t / d); cam(lerp(-14, 10, k), 0, lerp(1.05, 1.16, k)); back0(c, 'clock', .8, 4);
  const g = begin3(null, 'night', { key: [-.5, .65, .6], amb: '#E4F1EC' }); cam3({ pos: [lerp(-240, -60, k), lerp(-80, -20, k), lerp(2100, 1750, k)], look: [0, -62, 0], fov: 30 });
  const K_ = prop('C_clock', S => makeClock(S));
  const m = sm(t, [[0, -1], [.42, -1], [.47, -1.22, eo], [.55, .38, ei], [.63, -.16], [.71, .06], [.8, 0]]);
  K_.hr.rotation.z = -PI / 2; K_.mn.rotation.z = -m * .105; K_.pend.rotation.z = .24 * Math.sin(t * 5.6);
  const bong = [.55, .8, 1.05], hit = bong.reduce((a, b) => t >= b ? Math.max(a, Math.exp(-(t - b) * 14)) : a, 0);
  K_.group.position.set(Math.sin(t * 80) * 5 * hit, 0, 0); K_.group.scale.setScalar(1 + .035 * hit); K_.group.rotation.z = Math.sin(t * 60) * .008 * hit;
  draw3(c, g.S, { lw: 6.5, focus: [0, 0, 0] });
  const [X, Y] = proj3([0, 0, 0]); c.save(); c.globalCompositeOperation = 'screen'; for (const b of bong) { const q = (t - b) / .5; if (q < 0 || q >= 1) continue; c.strokeStyle = `rgba(190,240,232,${.5 * (1 - q)})`; c.lineWidth = 14 * (1 - q) + 2; c.beginPath(); c.arc(X, Y, 470 + eo(q) * 330, 0, 7); c.stroke(); } c.restore();
  glow(c, 260, 420, 700, '#BFEDE6', .12); dust(c, t, 34, '#DDF3EC', .5, 5);
};

// ======================================================= DRIP =======================================================
function makeDrip(S) {
  const G = new THREE.Group(); S.add(G); const mop = grp(G);
  const M = k => toon(...k); const wood = M(['#C98F5A', '#9A6238']), red = M([J.scarf, J.scarf2]), s1 = M(['#EFEADA', '#CFC8B2']), s2 = M(['#DAD3BE', '#B5AD95']);
  sweep(mop, wood, [[0, 900, 0], [0, 600, 0], [0, 376, 0]], 13, 13, {}, { n: 16, m: 12 });
  sweep(mop, red, [[0, 386, 0], [0, 340, 0]], 64, 30, { side: [1, 0, 0], cap0: 8, cap1: 8, exp: 4 }, { n: 8, m: 24 });
  const str = []; for (let i = 0; i < 17; i++) str.push({ i, w: new Sweep(mop, i % 2 ? s1 : s2, { n: 12, m: 10 }) });
  // drop: a tear shape, origin at the middle of the round end
  const prf = []; for (let i = 0; i <= 24; i++) { const a = -PI / 2 + i / 24 * PI, u = i / 24; prf.push(new THREE.Vector2(Math.max(.001, Math.cos(a) * (u > .5 ? 1 - Math.pow((u - .5) * 2, 1.6) * .35 : 1)), Math.sin(a) + (u > .5 ? Math.pow((u - .5) * 2, 3) * .9 : 0))); }
  const water = toon('#D5FBF4', '#7FCFCC'), drop = new THREE.Mesh(new THREE.LatheGeometry(prf, 32), water); G.add(drop); const glint = blob3(G, setMat('#FFFFFF'), 0, 0, 0, 5, 7, 3); const neck = new Sweep(G, water, { n: 8, m: 10 });
  const disc = (r, col, op, y) => { const q = new THREE.Mesh(new THREE.CircleGeometry(r, 64), setMat(col, { transparent: true, opacity: op })); q.rotation.x = -PI / 2; q.position.y = y; q.userData.noShadow = true; G.add(q); return q; };
  disc(215, '#4E9AA0', .55, 2).scale.y = .8; disc(165, '#8FD0CE', .4, 3).scale.y = .72; const gl = disc(52, '#E4FFFA', .5, 4); gl.position.x = -70; gl.scale.y = .3;
  const rings = []; for (let i = 0; i < 4; i++) { const m = setMat('#E4FFFA', { transparent: true }), q = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 72), m); q.rotation.x = -PI / 2; q.position.y = 6 + i; G.add(q); rings.push(q); }
  const spl = []; for (let i = 0; i < 9; i++) spl.push(blob3(G, water, 0, 0, 0, 8));
  return { group: G, mop, str, drop, glint, neck, rings, spl };
}
S3.drip = (c, t, T, d) => {
  const g = begin3('night', 'night'), k = io(t / d); cam3({ pos: [lerp(110, 30, k), lerp(520, 470, k), lerp(1600, 1400, k)], look: [0, 180, 0], fov: 30 }); hallBack(c, g, 'night', t, 9, '#FFFFFF', '#0F2C39');
  G3.key.value.set(-.55, .7, .55).normalize();
  const D = prop('C_drip', S => makeDrip(S)), after = Math.max(0, t - .5), rec = after ? Math.sin(after * 22) * Math.exp(-after * 6) : 0;
  D.mop.rotation.z = Math.sin(t * 2.4) * .006; D.mop.position.y = rec * 4;
  for (const { i, w } of D.str) { const row = i % 3 - 1, u = i / 16 * 2 - 1, mid = i === 8, l = mid ? 118 : 132 - Math.abs(u) * 30 + Math.sin(i * 2.3) * 14, sway = Math.sin(t * 2.4 - .5 + i * .3) * 4 + rec * u * 8, x = u * 54;
    w.set(curve3([[x, 346, row * 14], [x + u * 26, 346 - l * .35, row * 24 + 6], [x + u * 34 + sway * .6, 346 - l * .72, row * 26], [mid ? 0 : x + u * 34 + sway, 346 - l, mid ? 26 : row * 22]], 12), prof([[0, 11], [.6, 13], [1, 11.5]]), null, { cap0: 4, cap1: 11 }); }
  // drop swells, necks, lets go, falls under gravity
  const tip = 228 + rec * 4, sw = eo(seg(t, 0, .5)), r = lerp(9, 27, sw), fall = seg(t, .5, .93), y0 = tip - 14 - r, y = t < .5 ? y0 - 8 * ei(seg(t, .3, .5)) : lerp(y0 - 8, 20, fall * fall), st = t < .5 ? 1 + .22 * ei(seg(t, .3, .5)) : 1 + .5 * Math.sin(Math.min(1, fall * 1.4) * PI * .5) + .08 * Math.sin(t * 40) * (1 - fall), on = t < .93;
  D.drop.visible = D.glint.visible = on; D.drop.position.set(0, y, 30); D.drop.scale.set(r / Math.sqrt(st), r * st, r / Math.sqrt(st)); D.glint.position.set(-r * .4, y + r * .15, 30 + r);
  D.glint.scale.set(r * .17, r * .26, 3); D.neck.mesh.visible = t < .5; if (t < .5) D.neck.set([[0, tip + 6, 28], [0, (tip + y + r) / 2, 30], [0, y + r * 1.1, 30]], prof([[0, 9], [.5, lerp(10, 4, seg(t, .3, .5))], [1, 9]]));
  const q = t - .93; D.rings.forEach((m, i) => { const u = q * 2.6 - i * .3; m.visible = i < 3 ? u > 0 && u < 1.2 : t < .93; if (i === 3) { const s = 60 + 14 * Math.sin(t * 6); m.scale.set(s, s, 1); m.material.uniforms.op.value = .16; return; } const s = 30 + eo(u / 1.2) * (260 - i * 30); m.scale.set(s, s, 1); m.position.z = 30; m.material.uniforms.op.value = clamp(1 - u / 1.2); });
  D.spl.forEach((b, i) => { const a = i / 9 * TAU + .3, on2 = q > 0 && q < .3; b.visible = on2; if (on2) { b.position.set(Math.cos(a) * (30 + q * 420), 8 + q * 620 * (.7 + (i % 3) * .2) - q * q * 2000, 30 + Math.sin(a) * (30 + q * 300)); b.scale.setScalar(10 * (1 - q * 2.6)); } });
  draw3(c, g.S, { lw: 6, focus: [0, 200, 0] });
  const [X, Y] = proj3([0, 10, 30]); glow(c, X, Y, 420, '#9FE8E0', .22 + (q > 0 ? .3 * Math.exp(-q * 9) : 0)); dust(c, t, 30, '#DDF3EC', .45, 7);
};
})();
