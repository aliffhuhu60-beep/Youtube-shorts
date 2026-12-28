// Four marble statues for the 3D fight: Soldier3, Queen3, Scholar3, Girl3. All geometry from code.
// new X3(scene).pose(p): p = Rig3 pose (toon3d.js) plus head:{yaw,pitch,roll} (pitch + = look down), eyes:0..1, fist:0|1 (fistL/fistR per hand),
// visible, sway:[x,z] (hem/beard trail, body-space units), book:1 (scholar), bird:1 (girl). L = -x, R = +x.
const { Soldier3, Queen3, Scholar3, Girl3 } = (() => {
  const X = v3(1, 0, 0), Y = v3(0, 1, 0), Z = v3(0, 0, 1), add = (a, ...b) => b.reduce((r, q) => r.add(q), a.clone()), sc = (a, k) => a.clone().multiplyScalar(k);
  const hash = i => { const q = Math.sin(i * 91.7 + 3.1) * 43758.5453; return q - Math.floor(q); };
  const BL = [[8, 6], [14, 10], [20, 14]].map(a => new THREE.SphereGeometry(1, ...a)); const ball = (par, mat, x, y, z, rx, ry = rx, rz = rx) => { const q = Math.max(rx, ry, rz), m = new THREE.Mesh(BL[q < 17 ? 0 : q < 45 ? 1 : 2], mat); m.position.set(x, y, z); m.scale.set(rx, ry, rz); par.add(m); return m; };
  const group = par => { const g = new THREE.Group(); par.add(g); return g; };
  const sweep = (par, mat, n, m, pts, rx, rz, o, kn = .76, km = .8) => { const s = new Sweep(par, mat, { n: Math.max(4, Math.round(n * kn)), m: Math.max(5, Math.round(m * km)) }); if (pts) s.set(pts, rx, rz, o); return s; };
  // edit the skin after set(): fn(vertex, ring i, side j, ring centre)
  function warp(S, fn) {
    const p = S.p, m = S.m, c = v3(), q = v3();
    for (let i = 0; i <= S.n; i++) { c.set(0, 0, 0); for (let j = 0; j < m; j++) { const w = (i * m + j) * 3; c.x += p[w] / m; c.y += p[w + 1] / m; c.z += p[w + 2] / m; }
      for (let j = 0; j < m; j++) { const w = (i * m + j) * 3; q.set(p[w], p[w + 1], p[w + 2]); fn(q, i, j, c); p[w] = q.x; p[w + 1] = q.y; p[w + 2] = q.z; } }
    S.g.attributes.position.needsUpdate = true; S.g.computeVertexNormals();
  }

  // ---------- hands: wrist at origin, fingers run along -y, palm faces -z, thumb on -sg x ----------
  function makeHand(par, M, sg, k) {
    const g = group(par), fist = group(g), open = group(g), t = -sg;
    const S = (p, id, n, m, pts, rx, rz, o) => sweep(p, M(id), n, m, pts.map(a => [a[0] * k, a[1] * k, a[2] * k]), typeof rx === 'function' ? s => rx(s) * k : rx * k, typeof rz === 'function' ? s => rz(s) * k : rz * k, o, .9, 1.15);
    const pid = IDN++, f1 = IDN++, f2 = IDN++;
    S(fist, pid, 12, 16, [[0, 6, 0], [0, -22, 0], [0, -62, 3]], prof([[0, 27], [.5, 41], [1, 40]]), prof([[0, 25], [.5, 30], [1, 25]]), { side: X, exp: 2.8, cap1: 10 * k });
    S(open, pid, 12, 16, [[0, 6, 0], [0, -30, 0], [0, -64, 0]], prof([[0, 25], [.5, 37], [1, 40]]), prof([[0, 22], [.5, 20], [1, 15]]), { side: X, exp: 2.6, cap1: 8 * k });
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 21 * t, short = i === 3 ? .84 : i === 0 ? .94 : 1;          // i 0 = index? (thumb side is i 3 after mirroring)
      S(fist, i % 2 ? f1 : f2, 16, 10, [[x, -48, 16], [x, -68, 30], [x, -84, 24], [x, -90, 4], [x, -82, -24], [x, -64, -32], [x, -48, -28]], 11.6, 14, { side: X, cap0: 10 * k, cap1: 10 * k });
      S(open, i % 2 ? f1 : f2, 14, 10, [[x * .95, -52, 0], [x * 1.08, -52 - 40 * short, 0], [x * 1.22, -52 - 66 * short, -8], [x * 1.3, -52 - 86 * short, -24]], prof([[0, 11.5], [1, 9]]), prof([[0, 12], [1, 9]]), { side: X, cap1: 10 * k }); }
    S(fist, pid, 16, 10, [[t * 30, -14, -6], [t * 46, -40, -20], [t * 30, -62, -38], [t * 2, -68, -41]], prof([[0, 19], [.5, 16], [1, 11]]), prof([[0, 19], [.5, 15], [1, 11]]), { cap1: 11 * k });
    S(open, pid, 16, 10, [[t * 22, -10, -4], [t * 48, -34, -8], [t * 62, -62, -16], [t * 66, -82, -24]], prof([[0, 19], [1, 10]]), prof([[0, 17], [1, 10]]), { cap1: 10 * k });
    return { g, set(o, fwd, isFist) { const el = o[sg < 0 ? 'elL' : 'elR'], ha = o[sg < 0 ? 'haL' : 'haR'], d = ha.clone().sub(el).normalize(); g.position.copy(ha).addScaledVector(d, -48 * k); g.quaternion.copy(aim3(d, fwd)); fist.visible = isFist; open.visible = !isFist; return { d, wrist: g.position.clone() }; } };
  }
  // ---------- foot + sandal: origin on the ground under the ankle, +z forward ----------
  function makeFoot(par, M, k, strapId) {
    const g = group(par), skin = IDN++, sole = IDN++;
    const S = (id, n, m, pts, rx, rz, o) => sweep(g, M(id), n, m, pts.map(a => [a[0] * k, a[1] * k, a[2] * k]), typeof rx === 'function' ? s => rx(s) * k : rx * k, typeof rz === 'function' ? s => rz(s) * k : rz * k, o);
    S(sole, 14, 20, [[0, 8, -46], [0, 8, 20], [0, 8, 98]], prof([[0, 32], [.3, 38], [.75, 46], [1, 36]]), 9, { side: X, exp: 3, cap0: 14 * k, cap1: 20 * k });
    S(skin, 14, 18, [[0, 34, -40], [0, 40, 0], [0, 32, 42], [0, 26, 76]], prof([[0, 28], [.4, 34], [1, 40]]), prof([[0, 26], [.3, 30], [.6, 22], [1, 12]]), { side: X, exp: 2.4, cap0: 20 * k, cap1: 8 * k });
    S(skin, 6, 14, [[0, 36, -6], [0, 62, -4]], 27, 29, { side: X });
    for (let i = 0; i < 5; i++) ball(g, M(skin), (i - 2) * 16 * k, (23 - Math.abs(i - 2)) * k, (86 - Math.abs(i - 1.5) * 5) * k, 8.6 * k, 9 * k, 15 * k);
    for (const [z, y, w, h] of [[48, 30, 45, 22], [4, 40, 39, 32]]) { const P = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; P.push([Math.cos(a) * w, 12 + Math.sin(a) * (h + 14), z]); } S(strapId, 16, 8, P, 5, 9, { side: Z }); }
    return { g, set(f) { put3(g, f.p, f.q); } };
  }
  // ---------- head features shared by all: face ball, nose, lids, brows, mouth, glowing eyes ----------
  function makeFace(h, M, id, r, o = {}) {
    const zf = r * .9, eyeY = o.eyeY || 0, dx = r * .38;
    if (!o.bare) { sweep(h, M(id), 20, 24, [[0, -r * 1.08, r * .1], [0, -r * .7, r * .04], [0, 0, 0], [0, r * .72, 0], [0, r * 1.05, 0]], prof([[0, r * .3], [.14, r * .62], [.35, r * .88], [.62, r * .97], [.82, r * .84], [1, r * .4]]), prof([[0, r * .3], [.14, r * .68], [.35, r * .92], [.62, r], [1, r * .5]]), { side: X, cap1: r * .3 });
      sweep(h, M(id), 10, 10, [[0, eyeY + r * .12, zf - 2], [0, eyeY - r * .26, zf + r * .12]], prof([[0, r * .06], [1, r * .14]]), prof([[0, r * .05], [1, r * .13]]), { side: X, cap1: r * .1 });
      for (const s of [-1, 1]) { ball(h, M(id), s * dx, eyeY, zf - r * .1, r * .17, r * .11, r * .11);
        sweep(h, M(IDN++), 10, 8, [[s * (dx - r * .2), eyeY + r * .03, zf + r * .01], [s * dx, eyeY + r * .09, zf + r * .06], [s * (dx + r * .2), eyeY + r * .02, zf - r * .02]], r * .035, r * .03, {});
        sweep(h, M(id), 10, 8, [[s * r * .1, eyeY + r * .2, zf + r * .03], [s * dx, eyeY + r * .3, zf + r * .05], [s * r * .64, eyeY + r * .2, zf - r * .07]], r * .055, r * .06, {}); }
      const sm = o.smile || 0; sweep(h, M(IDN++), 10, 8, [[-r * .2, -r * (.56 - sm), zf - r * .02], [0, -r * (.53 + sm), zf + r * .06], [r * .2, -r * (.56 - sm), zf - r * .02]], r * .045, r * .04, {});
    }
    const lit = [-1, 1].map(s => ball(h, toon('#FFFFFF', '#FFFFFF', { id, flat: 1 }), s * (o.ex || dx), eyeY + (o.ly || 0), o.ez || zf + r * .08, r * .13, r * .085, r * .07));
    return { lit, set(e) { for (const m of lit) { m.visible = e > 0; const k = Math.min(1, e); m.scale.set(r * .13 * (.5 + .5 * k), r * .085 * k, r * .07); } } };
  }

  // ---------- common skeleton ----------
  class Statue {
    constructor(scene, dim, mats) { this.rig = new Rig3(scene, dim); this.root = this.rig.root; this.M = id => toon(S0, S1, { id, style: 1 }); this.M2 = id => toon(S2, S1, { id, style: 1 }); this.Md = id => toon(S1, '#7F939B', { id, style: 1 }); this.head = group(this.root); }
    solve(p) {
      this.root.visible = p.visible !== false; const o = this.o = this.rig.solve(p), I = new THREE.Quaternion(); this.p = p;
      this.sq = s => I.clone().slerp(o.chestQ, s); this.side = s => X.clone().applyQuaternion(this.sq(clamp(s)));
      const inv = this.root.quaternion.clone().invert(); this.up = Y.clone().applyQuaternion(inv); this.gnd = this.root.worldToLocal(v3(p.x || 0, p.y || 0, p.z || 0));
      this.sway = v3((p.sway || [0, 0])[0], 0, (p.sway || [0, 0])[1]); return o;
    }
    headAt(off, len) { const o = this.o, h = p3(this.p.head), q = o.chestQ.clone(); q.slerp(q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(h.pitch, h.yaw, h.roll, 'YXZ'))), 1);
      const base = o.neck.clone().add(v3(0, 0, off || 0).applyQuaternion(o.chestQ)); this.head.quaternion.copy(q); this.head.position.copy(base).add(v3(0, len, 0).applyQuaternion(o.chestQ.clone().slerp(q, .5))); return base; }
    // point on the spine / chest, f 0..1 from hips to neck, extra offset in local chest space
    sp(f, x = 0, y = 0, z = 0) { const S = this.o.spine, n = S.length - 1, d = clamp(f) * n, i = Math.min(n - 1, d | 0); return add(vmix(S[i], S[i + 1], d - i), v3(x, y, z).applyQuaternion(this.sq(clamp(f)))); }
    floorClamp(S, lift = 2) { const u = this.up, g = this.gnd; warp(S, q => { const d = (q.x - g.x) * u.x + (q.y - g.y) * u.y + (q.z - g.z) * u.z - lift; if (d < 0) q.addScaledVector(u, -d); }); }
    // cloth tube from the waist down around both legs: len 0..1.1 (1 = ankles, 1.1 = floor)
    drape(S, o2) {
      const o = this.o, len = o2.len, legAt = (k, f) => { const h = o['hip' + k], n = o['kn' + k], a = o['an' + k]; if (f <= .5) return vmix(h, n, f * 2); if (f <= 1) return vmix(n, a, f * 2 - 1); return vmix(a, add(o['foot' + k].p, v3(0, 4, 0).applyQuaternion(o['foot' + k].q)), (f - 1) * 10); };
      const P = [this.sp(o2.top), this.sp(o2.top * .4)], H = [v3(), v3()], D = [v3(), v3()], N = 10, hem = vmix(legAt('L', len), legAt('R', len), .5), start = this.sp(0);
      for (let i = 1; i <= N; i++) { const f = len * i / N, a = legAt('L', f), b = legAt('R', f), s = i / N; const mid = vmix(a, b, .5), c = vmix(mid, vmix(start, hem, s), o2.calm || 0); P.push(add(c, sc(this.sway, s * s))); D.push(mid.sub(c)); H.push(sc(b.sub(a), .5 * Math.min(1, i / 3))); }
      S.set(P, s => this.ext(S, s, H, D, 0, o2), s => this.ext(S, s, H, D, 1, o2), { side: this.side(.2), exp: 2.1 });
      const folds = o2.folds || 0, nf = o2.nf || 9; if (folds) warp(S, (q, i, j, c) => { const s = i / S.n, a = j / S.m * 6.28319, w = Math.pow(Math.abs(Math.sin(a * nf / 2 + Math.sin(a * 3) * .8)), .6) - .65; q.sub(c).multiplyScalar(1 + folds * w * Math.min(1, s * 1.6)).add(c); });
      this.floorClamp(S, 3);
    }
    ext(S, s, H, D, axis, o2) { const d = s * S.len; let i = 1; while (i < S.P.length - 1 && S.L[i] < d) i++; const k = clamp((d - S.L[i - 1]) / Math.max(1e-6, S.L[i] - S.L[i - 1])), h = vmix(H[i - 1], H[i], k), f = S.frame(s), ax = axis ? f.y : f.x; return Math.max((axis ? o2.rz : o2.rx)(s), Math.abs(h.dot(ax)) + Math.abs(vmix(D[i - 1], D[i], k).dot(ax)) * .7 + o2.legR); }
    eyes() { this.root.updateMatrixWorld(true); return this.face.lit.map(m => m.getWorldPosition(v3())); }
    fistWorld(k) { this.root.updateMatrixWorld(true); return this.rig.world(this.o['ha' + k]); }
    handFwd(sg) { return v3(sg, .22, .12).applyQuaternion(this.o.chestQ); }
    isFist(k, def) { const p = this.p; return !!(p['fist' + k] !== undefined ? p['fist' + k] : p.fist !== undefined ? p.fist : def); }
  }
  const p3 = h => Object.assign({ yaw: 0, pitch: 0, roll: 0 }, h);

  // ================= SOLDIER (~1100) =================
  class Soldier3 extends Statue {
    constructor(scene) {
      super(scene, { hip: 470, torso: 330, shW: 172, shY: 62, arm: [185, 180], leg: [212, 212], ankle: 58, hipW: 76 });
      const M = this.M, r = this.root, I = this.I = {}; for (const k of ['torso', 'armL', 'armR', 'legL', 'legR', 'trim', 'helm', 'crest', 'fa', 'fb', 'strap']) I[k] = IDN++;
      this.torso = sweep(r, M(I.torso), 27, 28); this.lines = []; for (let i = 0; i < 7; i++) this.lines.push(sweep(r, M(i < 2 ? I.strap : I.trim + 200), 14, 6));
      this.neck = sweep(r, M(I.helm + 100), 8, 18); this.collar = sweep(r, M(I.trim), 40, 8); this.belt = sweep(r, M(I.trim), 8, 32); this.tunic = sweep(r, this.Md(I.fa), 14, 26);
      this.flaps = []; for (let i = 0; i < 16; i++) this.flaps.push(sweep(r, M(i % 2 ? I.fa : I.fb), 9, 10));
      this.studs = []; for (let i = 0; i < 16; i++) this.studs.push(ball(r, M(I.trim), 0, 0, 0, 11));
      this.side2 = ['L', 'R'].map((k, i) => { const sg = i ? 1 : -1; return { k, sg,
        arm: sweep(r, M(I['arm' + k]), 36, 20), pad: sweep(r, M(I.trim), 14, 24), pad2: sweep(r, M(I.strap), 8, 24), brace: sweep(r, M(I.trim), 14, 20), rim: sweep(r, M(I.strap), 4, 20),
        hand: makeHand(r, M, sg, 1.28), leg: sweep(r, M(I['leg' + k]), 34, 20), greave: sweep(r, M(I.trim), 18, 20), knee: ball(r, M(I.strap), 0, 0, 0, 34, 40, 26), foot: makeFoot(r, M, 1.18, I.strap) }; });
      // helmet
      const h = this.head, hm = () => M(I.helm);
      sweep(h, hm(), 22, 28, [[0, -88, 2], [0, -40, 0], [0, 20, 0], [0, 70, -4], [0, 100, -6]], prof([[0, 74], [.12, 72], [.3, 78], [.62, 88], [.82, 78], [1, 40]]), prof([[0, 78], [.12, 76], [.3, 82], [.62, 94], [.82, 86], [1, 44]]), { side: X, exp: 2.2, cap1: 30 });
      const surf = (a, y) => { const r = y < -40 ? 77 : y < 45 ? 84 : 80; return [Math.sin(a) * r * 1.02, y, Math.cos(a) * (r + 6) * 1.02]; };
      const arc = (y, a0, a1, f = surf) => { const P = []; for (let i = 0; i <= 12; i++) P.push(f(lerp(a0, a1, i / 12), y)); return P; };
      const dark = () => toon('#1D2C36', '#1D2C36', { id: I.helm, flat: 1 });
      sweep(h, dark(), 20, 10, arc(4, -.8, .8), prof([[0, 9], [.2, 21], [.5, 17], [.8, 21], [1, 9]]), 7, { side: Y });
      sweep(h, dark(), 10, 12, [surf(0, 6), surf(0, -30), surf(0, -62), [0, -80, 74]], prof([[0, 15], [1, 22]]), 8, { side: X });
      sweep(h, hm(), 10, 10, [[0, 42, 90], [0, 8, 98], [0, -28, 94]], 9, 10, { side: X, cap1: 8 });             // nose guard
      sweep(h, M(I.strap), 30, 8, arc(36, -1.9, 1.9, (a, y) => [Math.sin(a) * 88, y - a * a * 7, Math.cos(a) * 95]), 10, 9, {});   // brow band
      sweep(h, hm(), 8, 20, [[0, -84, -10], [0, -104, -24]], prof([[0, 74], [1, 86]]), prof([[0, 70], [1, 84]]), { side: X });
      // crest: holder + horsehair ridge
      sweep(h, M(I.strap), 20, 12, [[0, 92, 62], [0, 118, 20], [0, 116, -40], [0, 76, -90]], 13, 12, { side: X });
      const c = sweep(h, this.M2(I.crest), 34, 20, [[0, 106, 80], [0, 146, 44], [0, 154, -24], [0, 128, -82], [0, 62, -124], [0, -20, -132]], prof([[0, 9], [.2, 19], [.7, 19], [1, 8]]), prof([[0, 16], [.2, 36], [.6, 40], [1, 14]]), { side: X, cap0: 8, cap1: 14 });
      warp(c, (q, i, j, c0) => { if (i % 3 === 0) q.sub(c0).multiplyScalar(.84).add(c0); });
      this.face = makeFace(h, M, I.helm, 80, { bare: 1, ex: 34, ez: 93, ly: 4 });
    }
    pose(p = {}) {
      const o = this.solve(p), I = this.I, S = this.side;
      this.torso.set([this.sp(0, 0, -46, 0), ...o.spine.slice(0, -1), o.neck, this.sp(1, 0, 34, 0)],
        prof([[0, 70], [.08, 108], [.24, 94], [.34, 100], [.55, 148], [.72, 170], [.8, 160], [.87, 112], [.93, 62], [1, 40]]),
        prof([[0, 56], [.08, 76], [.24, 68], [.34, 72], [.55, 98], [.72, 106], [.8, 94], [.87, 72], [.93, 52], [1, 36]]), { side: s => S(s), exp: 2.5 });
      const cq = o.chestQ;
      const Sy = y => (y + 46) / 410, on = (pts, k = 1) => { const P = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 5; j++) { const u = j / 5; P.push(this.torso.at(Sy(lerp(pts[i][1], pts[i + 1][1], u)), 1.5708 - lerp(pts[i][0], pts[i + 1][0], u), k)); } const e = pts[pts.length - 1]; P.push(this.torso.at(Sy(e[1]), 1.5708 - e[0], k)); return P; };
      const taper = prof([[0, 2], [.2, 6], [.8, 6], [1, 2]]);
      [[[-1.08, 250], [-.8, 200], [-.4, 186], [-.05, 204]], [[.05, 204], [.4, 186], [.8, 200], [1.08, 250]], [[0, 282], [0, 180], [0, 100]], [[-.7, 154], [0, 166], [.7, 154]], [[-.68, 116], [0, 126], [.68, 116]], [[-.8, 196], [-.72, 130], [-.55, 90]]].forEach((L, i) => this.lines[i].set(on(L), taper, taper, {}));
      this.lines[6].set(on([[.8, 196], [.72, 130], [.55, 90]]), taper, taper, {});
      const base = this.headAt(4, 130); this.neck.set([this.sp(.9), base.clone().add(v3(0, 30, 0).applyQuaternion(cq)), this.head.position.clone()], prof([[0, 70], [.5, 48], [1, 46]]), null, {});
      const ring = (f, rx, rz, y = 0, n = 32) => { const P = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.28319; P.push(this.sp(f, Math.sin(a) * rx, y, Math.cos(a) * rz)); } return P; };
      this.collar.set(ring(.9, 92, 72, 4, 40), 10, 10, {});
      this.belt.set([this.sp(.17), this.sp(.25)], 112, 84, { side: S(.2), exp: 2.4 });
      // tunic + pteruges: each leather strip hangs by gravity and drapes over whatever thigh is in its way
      const down = add(sc(this.up, -1), v3(0, -.6, 0), sc(this.sway, 1 / 300)).normalize();
      this.tunic.set([this.sp(.18), this.sp(0), this.sp(0).addScaledVector(down, 34)], prof([[0, 96], [.6, 112], [1, 100]]), prof([[0, 68], [.6, 80], [1, 72]]), { side: S(.1), exp: 2.4 });
      const drapeOver = q => { for (const k of ['L', 'R']) { const a = o['hip' + k], ab = o['kn' + k].clone().sub(a), t = clamp(q.clone().sub(a).dot(ab) / ab.lengthSq()); if (t < .08) continue; const c = a.clone().addScaledVector(ab, t), d = q.clone().sub(c), R = lerp(84, 60, t), flat = clamp(1.25 * (1 - Math.abs(ab.normalize().dot(this.up)))); if (d.length() < R) q.copy(c).addScaledVector(d.normalize().addScaledVector(this.up, flat).normalize(), R); } return q; };
      this.flaps.forEach((f, i) => {
        const a = (i + .5) / 16 * 6.28319, sa = Math.sin(a), ca = Math.cos(a), top = this.sp(.19, sa * 108, 0, ca * 80), out = v3(sa, 0, ca * .9).applyQuaternion(this.sq(.1));
        const len = 158 + (ca > .8 ? 14 : 0), P = [top]; let q = top;
        for (let j = 1; j <= 6; j++) { q = drapeOver(q.clone().addScaledVector(down, len / 6).addScaledVector(out, j < 4 ? 8 : 2)); P.push(q); }
        const tg = v3(ca, 0, -sa).applyQuaternion(this.sq(.1)); f.set(P, prof([[0, 19], [.6, 23], [1, 25]]), 8, { side: tg, exp: 3.4, cap1: 12 }); this.floorClamp(f);
        const e = P[6]; this.studs[i].position.copy(e).addScaledVector(e.clone().sub(P[5]).normalize(), -24).addScaledVector(out, 8);
      });
      for (const s of this.side2) {
        const k = s.k, sg = s.sg, sh = o['sh' + k], el = o['el' + k];
        const H = s.hand.set(o, this.handFwd(sg), this.isFist(k, 1)), wr = H.wrist.clone().addScaledVector(H.d, 6);
        const inner = this.sp(.74, sg * 112, 0, 0), path = [inner, ...limb3(sh, el, wr, .34)];
        s.arm.set(path, prof([[0, 56], [.09, 76], [.2, 62], [.34, 68], [.54, 44], [.66, 60], [.82, 47], [1, 34]]), null, { side: v3(0, 0, 1).applyQuaternion(cq), cap0: 40 });
        const u = el.clone().sub(sh).normalize(), oz = v3(0, 0, 1).applyQuaternion(cq), c0 = add(sh, v3(-sg * 10, 26, 0).applyQuaternion(cq)), c1 = add(sh.clone().addScaledVector(u, 70), v3(sg * 8, 6, 0).applyQuaternion(cq));
        s.pad.set([c0, sh.clone().addScaledVector(u, 14).add(v3(sg * 14, 14, 0).applyQuaternion(cq)), c1], prof([[0, 58], [.45, 90], [1, 72]]), prof([[0, 66], [.45, 90], [1, 72]]), { side: oz, cap0: 44 });
        const u1 = c1.clone().sub(c0).normalize(); s.pad2.set([c1.clone().addScaledVector(u1, -10), c1.clone().addScaledVector(u1, 10)], 78, 78, { side: oz });
        const fa = wr.clone().sub(el); s.brace.set([el.clone().addScaledVector(fa, .28), el.clone().addScaledVector(fa, .6), el.clone().addScaledVector(fa, .97)], prof([[0, 66], [.4, 59], [1, 45]]), null, { side: oz });
        s.rim.set([el.clone().addScaledVector(fa, .25), el.clone().addScaledVector(fa, .34)], 71, 71, { side: oz });
        const hp = o['hip' + k], kn = o['kn' + k], an = o['an' + k], f = o['foot' + k];
        s.leg.set([hp.clone().add(v3(-sg * 8, 36, 0)), ...limb3(hp, kn, an, .3)], prof([[0, 60], [.14, 80], [.3, 68], [.52, 46], [.68, 58], [.9, 34], [1, 34]]), prof([[0, 62], [.14, 82], [.3, 72], [.52, 48], [.68, 62], [.9, 36], [1, 34]]), { side: X.clone().applyQuaternion(f.q), cap0: 40 });
        const sv = an.clone().sub(kn), fz = v3(0, 0, 1).applyQuaternion(f.q), sx = X.clone().applyQuaternion(f.q), g = t => kn.clone().addScaledVector(sv, t).addScaledVector(fz, 7);
        s.greave.set([g(.06), g(.3), g(.55), g(.86)], prof([[0, 49], [.3, 64], [.6, 53], [1, 41]]), prof([[0, 49], [.3, 66], [.6, 55], [1, 42]]), { side: sx });
        const nk = add(kn.clone().sub(hp).normalize(), an.clone().sub(kn).normalize().negate()); const kd = fz.clone().addScaledVector(nk, .4).normalize(); s.knee.position.copy(kn).addScaledVector(kd, 34).addScaledVector(sv, .03); s.knee.quaternion.copy(aim3(sv, fz));
        s.foot.set(f);
      }
      this.face.set(p.eyes || 0); return this;
    }
  }

  // ---------- gowned figures share arms, head placement and feet ----------
  function softArm(s, st, o2) { const o = st.o, k = s.k, sg = s.sg, sh = o['sh' + k], el = o['el' + k], H = s.hand.set(o, st.handFwd(sg), st.isFist(k, 0)), wr = H.wrist.clone().addScaledVector(H.d, 4), R = o2.r;
    s.arm.set([st.sp(o2.f, sg * o2.in, 0, 0), ...limb3(sh, el, wr, .3)], prof([[0, R[0] * .75], [.14, R[0]], [.55, R[1]], [.68, R[1] * 1.08], [1, R[2]]]), null, { side: Z.clone().applyQuaternion(o.chestQ), cap0: R[0] * .7 }); return { H, wr }; }

  // ================= QUEEN (~1010) =================
  class Queen3 extends Statue {
    constructor(scene) {
      super(scene, { hip: 480, torso: 275, shW: 100, shY: 42, arm: [152, 140], leg: [228, 228], ankle: 40, hipW: 46 });
      const M = this.M, r = this.root, I = this.I = {}; for (const k of ['body', 'skin', 'gown', 'arm', 'hair', 'crown', 'sash']) I[k] = IDN++;
      this.torso = sweep(r, M(I.body), 26, 28); this.bust = [-1, 1].map(() => ball(r, M(I.body), 0, 0, 0, 34, 32, 22)); this.neck = sweep(r, M(I.skin), 10, 16); this.sash = sweep(r, this.M2(I.sash), 6, 28); this.neckline = sweep(r, this.M2(I.sash), 32, 8);
      this.gown = sweep(r, M(I.gown), 30, 52);
      this.sides = ['L', 'R'].map((k, i) => { const sg = i ? 1 : -1; return { k, sg, arm: i ? sweep(r, M(I.arm), 36, 16) : null, puff: sweep(r, this.M2(I.sash), 8, 20), hand: i ? makeHand(r, M, sg, .82) : null, foot: makeFoot(r, M, .7, I.sash), band: i ? sweep(r, this.M2(I.sash), 4, 16) : null }; });
      this.stump = sweep(r, M(I.arm), 20, 20); this.breakFace = sweep(r, this.Md(IDN++), 4, 20);
      const h = this.head, R = 62; this.face = makeFace(h, M, I.skin, R);
      const curl = (x, y, z, s, i) => { ball(h, M(I.hair), x, y, z, s); const P = []; for (let j = 0; j <= 14; j++) { const a = j / 14 * 8 + i, q = s * .85 * (1 - j / 20), n = v3(x, 0, z + 20).normalize(), t = v3(n.z, 0, -n.x); P.push(add(v3(x, y, z), sc(t, Math.cos(a) * q), v3(0, Math.sin(a) * q, 0), sc(n, s * .72 + j * .5))); } sweep(h, M(I.hair), 14, 5, P, 4.5, 4.5, {}); };
      sweep(h, M(I.hair), 16, 24, [[0, -20, -24], [0, 30, -12], [0, 70, -6]], prof([[0, 66], [.5, 68], [1, 36]]), prof([[0, 52], [.5, 64], [1, 34]]), { side: X, cap1: 24, cap0: 40 });
      [[-44, 50, 28], [-16, 62, 40], [16, 62, 40], [44, 50, 28], [-62, 24, 8], [62, 24, 8], [-68, -12, -6], [68, -12, -6], [-66, -48, -10], [66, -48, -10], [-58, -84, -2], [58, -84, -2], [-38, -40, -52], [38, -40, -52], [0, -14, -68], [-30, -80, -46], [30, -80, -46], [0, -100, -50], [-36, 22, -56], [36, 22, -56]].forEach((c, i) => curl(c[0], c[1], c[2], i < 4 ? 21 : 26, i));
      sweep(h, this.M2(I.crown), 4, 32, [[0, 62, -6], [0, 90, -8]], prof([[0, 50], [1, 56]]), null, { side: X });
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28319, big = i ? 1 : 1.3, x = Math.sin(a) * 53, z = Math.cos(a) * 53 - 8; sweep(h, this.M2(I.crown), 6, 10, [[x, 84, z], [x * 1.14, 84 + 48 * big, (z + 8) * 1.14 - 8]], prof([[0, 17], [1, 2]]), prof([[0, 9], [1, 2]]), { side: [Math.cos(a), 0, -Math.sin(a)] }); ball(h, M(I.crown), x * 1.15, 86 + 50 * big, (z + 8) * 1.15 - 8, 7); }
    }
    pose(p = {}) {
      const o = this.solve(p), S = this.side, cq = o.chestQ;
      this.torso.set([this.sp(.04), ...o.spine.slice(1, -1), o.neck, this.sp(1, 0, 18, 0)], prof([[0, 66], [.22, 52], [.34, 54], [.6, 80], [.75, 92], [.84, 84], [.93, 46], [1, 26]]), prof([[0, 52], [.22, 42], [.34, 43], [.6, 58], [.75, 54], [.84, 46], [.93, 32], [1, 24]]), { side: s => S(s), exp: 2.3 });
      this.bust.forEach((m, i) => m.position.copy(this.sp(.64, i ? 32 : -32, 0, 34)));
      const base = this.headAt(2, 108); this.neck.set([this.sp(.9), base.clone().add(v3(0, 30, 0).applyQuaternion(cq)), this.head.position.clone()], prof([[0, 34], [.4, 24], [1, 25]]), null, {});
      const P = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * 6.28319, f = .84 - Math.max(0, Math.cos(a)) * .1; P.push(this.sp(f, Math.sin(a) * (f > .8 ? 86 : 90), 0, Math.cos(a) * (f > .8 ? 49 : 58))); } this.neckline.set(P, 6, 6, {});
      this.sash.set([this.sp(.22), this.sp(.34)], 62, 50, { side: S(.3), exp: 2.3 });
      this.drape(this.gown, { top: .26, len: 1.1, legR: 40, calm: .55, rx: prof([[0, 54], [.14, 86], [.3, 92], [.55, 100], [.8, 134], [1, 186]]), rz: prof([[0, 44], [.14, 68], [.3, 70], [.55, 82], [.8, 116], [1, 168]]), folds: .17, nf: 13 });
      for (const s of this.sides) {
        const k = s.k, sh = o['sh' + k], el = o['el' + k];
        s.puff.set([add(sh, v3(-s.sg * 16, 16, 0).applyQuaternion(cq)), vmix(sh, el, .28)], prof([[0, 30], [.5, 38], [1, 27]]), null, { side: Z.clone().applyQuaternion(cq), cap0: 26 });
        if (s.arm) { const A = softArm(s, this, { r: [28, 20, 14], f: .78, in: 74 }), fa = A.wr.clone().sub(el); s.band.set([el.clone().addScaledVector(fa, .8), el.clone().addScaledVector(fa, .9)], 20, 20, {}); }
        else { const u = el.clone().sub(sh).normalize(), end = sh.clone().addScaledVector(u, 92), sd = Z.clone().applyQuaternion(cq);
          this.stump.set([this.sp(.78, -72), sh, vmix(sh, end, .5), end], prof([[0, 22], [.2, 29], [1, 22]]), null, { side: sd });
          warp(this.stump, (q, i, j) => { if (i >= this.stump.n - 1) q.addScaledVector(u, (i === this.stump.n ? -4 : hash(j) * 30 - 8 + (j % 4 === 0 ? 16 : 0))); });
          this.breakFace.set([end.clone().addScaledVector(u, -14), end.clone().addScaledVector(u, -2)], 19, 19, { side: sd }); }
        s.foot.set(o['foot' + k]);
      }
      if (this.sides[1].hand) this.face.set(p.eyes || 0); return this;
    }
    fistWorld(k) { if (k !== 'L') return super.fistWorld(k); this.root.updateMatrixWorld(true); const sh = this.o.shL; return this.rig.world(sh.clone().addScaledVector(this.o.elL.clone().sub(sh).normalize(), 92)); }
  }

  // ================= SCHOLAR (~860) =================
  class Scholar3 extends Statue {
    constructor(scene) {
      super(scene, { hip: 390, torso: 272, shW: 108, shY: 46, arm: [138, 130], leg: [181, 181], ankle: 40, hipW: 48 });
      const M = this.M, r = this.root, I = this.I = {}; for (const k of ['robe', 'skin', 'beard', 'armL', 'armR', 'trim', 'book']) I[k] = IDN++;
      this.torso = sweep(r, M(I.robe), 22, 28); this.robe = sweep(r, M(I.robe), 40, 48); this.belt = sweep(r, this.M2(I.trim), 6, 28); this.neck = sweep(r, M(I.skin), 8, 14); this.stole = [-1, 1].map(() => sweep(r, this.M2(I.trim), 20, 10));
      this.sides = ['L', 'R'].map((k, i) => { const sg = i ? 1 : -1; return { k, sg, arm: sweep(r, M(I['arm' + k]), 30, 14), sleeve: sweep(r, M(I['arm' + k]), 24, 24), hand: makeHand(r, M, sg, .85), foot: makeFoot(r, M, .75, I.trim) }; });
      const h = this.head, R = 64; this.face = makeFace(h, M, I.skin, R);
      for (const s of [-1, 1]) { ball(h, M(I.skin), s * 62, -8, -4, 10, 19, 13); for (const [x, y, z, q] of [[56, 8, -26, 22], [52, -20, -34, 24], [30, -28, -52, 24], [8, -30, -56, 24]]) ball(h, M(I.beard), s * x, y, z, q); sweep(h, this.M2(I.beard), 14, 10, [[s * 3, -27, 66], [s * 28, -36, 58], [s * 46, -64, 44]], prof([[0, 11], [1, 3]]), null, {}); }
      this.beard = sweep(r, this.Md(I.beard), 30, 28); this.book = group(r);
      const bk = (mat, x, y, z, w, hh, d, ry) => { const m = box3(this.book, mat, x, y, z, w, hh, d); m.rotation.y = ry || 0; return m; };
      for (const s of [-1, 1]) { bk(this.Md(I.book), s * 35, -7, 0, 72, 10, 96, 0).rotation.z = s * .16; bk(this.M2(I.book + 100), s * 33, 3, 0, 64, 12, 86, 0).rotation.z = s * .16; }
    }
    pose(p = {}) {
      if (p.book && !p.hL && !p.wL) p = Object.assign({}, p, { hL: [22, -140, 125] });
      const o = this.solve(p), S = this.side, cq = o.chestQ;
      this.torso.set([this.sp(0), ...o.spine.slice(1, -1), o.neck, this.sp(1, 0, 22, 0)], prof([[0, 88], [.25, 82], [.6, 100], [.78, 110], [.86, 90], [.94, 52], [1, 30]]), prof([[0, 66], [.25, 62], [.6, 70], [.78, 66], [.86, 56], [.94, 40], [1, 28]]), { side: s => S(s), exp: 2.3 });
      const base = this.headAt(12, 100); this.neck.set([this.sp(.9), base.clone().add(v3(0, 30, 0).applyQuaternion(cq)), this.head.position.clone()], 30, null, {});
      this.belt.set([this.sp(.2), this.sp(.3)], 92, 70, { side: S(.25), exp: 2.3 });
      this.drape(this.robe, { top: .24, len: 1.1, legR: 48, calm: .45, rx: prof([[0, 86], [.2, 100], [.6, 112], [1, 150]]), rz: prof([[0, 66], [.2, 78], [.6, 90], [1, 128]]), folds: .15, nf: 11 });
      this.stole.forEach((w, i) => { const s = i ? 1 : -1; w.set([this.sp(.96, s * 34, 0, 22), this.sp(.82, s * 56, 0, 66), this.sp(.6, s * 52, 0, 76), this.sp(.3, s * 46, 0, 74), add(this.sp(.05, s * 46, -30, 92), sc(this.sway, .3))], 18, 6, { side: S(.6), exp: 3 }); });
      for (const s of this.sides) {
        const k = s.k, sh = o['sh' + k], el = o['el' + k], A = softArm(s, this, { r: [36, 26, 18], f: .76, in: 76 });
        const dr = add(sc(this.up, -1), v3(0, -.3, 0)).normalize(), m = vmix(el, A.wr, .72).addScaledVector(dr, 16);
        s.sleeve.set([sh.clone(), vmix(sh, el, .6), vmix(el, A.wr, .2).addScaledVector(dr, 8), m], prof([[0, 40], [.4, 40], [1, 58]]), null, { side: Z.clone().applyQuaternion(cq), cap0: 30 });
        s.foot.set(o['foot' + k]);
      }
      const h = this.head, hp = v => v.applyQuaternion(h.quaternion).add(h.position), fz = v3(0, 0, 1).applyQuaternion(cq), dn = add(sc(this.up, -1), v3(0, -.5, 0)).normalize();
      const chin = hp(v3(0, -52, 40)), a = chin.clone().addScaledVector(dn, 55).addScaledVector(fz, 30), b = a.clone().addScaledVector(dn, 70).addScaledVector(fz, 8), c = add(b.clone().addScaledVector(dn, 60), sc(this.sway, .5));
      this.beard.set([hp(v3(0, -32, 24)), chin, a, b, c], prof([[0, 44], [.25, 50], [.55, 48], [.8, 32], [1, 5]]), prof([[0, 18], [.3, 27], [.6, 24], [1, 5]]), { side: X.clone().applyQuaternion(h.quaternion) });
      warp(this.beard, (q, i, j, c0) => { q.sub(c0).multiplyScalar(1 + .13 * (Math.abs(Math.sin(j / this.beard.m * 6.28319 * 5 + i * .22)) - .6) * Math.min(1, i / 6)).add(c0); });
      this.book.visible = !!p.book; if (p.book) { this.book.position.copy(o.haL).add(v3(20, 14, 6).applyQuaternion(cq)); this.book.quaternion.copy(cq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5, 0, 0))); }
      this.face.set(p.eyes || 0); return this;
    }
  }

  // ================= GIRL (~510) =================
  class Girl3 extends Statue {
    constructor(scene) {
      super(scene, { hip: 188, torso: 135, shW: 52, shY: 20, arm: [82, 76], leg: [88, 88], ankle: 23, hipW: 29 });
      const M = this.M, r = this.root, I = this.I = {}; for (const k of ['dress', 'skin', 'hair', 'trim', 'bird', 'legL', 'legR']) I[k] = IDN++;
      this.torso = sweep(r, M(I.dress), 18, 24); this.skirt = sweep(r, M(I.dress), 24, 48); this.sash = sweep(r, this.M2(I.trim), 4, 24); this.neck = sweep(r, M(I.skin), 6, 12);
      this.sides = ['L', 'R'].map((k, i) => { const sg = i ? 1 : -1; return { k, sg, arm: sweep(r, M(I.skin), 26, 12), puff: ball(r, this.M2(I.trim), 0, 0, 0, 25, 23, 24), leg: sweep(r, M(I['leg' + k]), 24, 14), hand: makeHand(r, M, sg, .5), foot: makeFoot(r, M, .48, I.trim) }; });
      const h = this.head; this.face = makeFace(h, M, I.skin, 66, { smile: .07 });
      sweep(h, M(I.hair), 16, 24, [[0, -10, -18], [0, 36, -8], [0, 78, -4]], prof([[0, 68], [.5, 70], [1, 36]]), prof([[0, 56], [.5, 66], [1, 34]]), { side: X, cap1: 24, cap0: 36 });
      [[-44, 50, 34, 23], [-15, 63, 46, 24], [17, 64, 44, 23], [44, 50, 34, 23], [-66, 22, 8, 27], [66, 22, 8, 27], [-74, -16, -4, 27], [74, -16, -4, 27], [-70, -52, -2, 24], [70, -52, -2, 24], [-48, -30, -46, 30], [48, -30, -46, 30], [0, -20, -64, 34], [-28, 34, -52, 30], [28, 34, -52, 30], [0, 78, -6, 28]].forEach(([x, y, z, s], i) => { ball(h, M(I.hair), x, y, z, s); const P = [], n = v3(x, y - 10, z + 14).normalize(), t = v3(n.z, 0, -n.x).normalize(), b = n.clone().cross(t); for (let j = 0; j <= 12; j++) { const a = j / 12 * 8 + i, q = s * .8 * (1 - j / 18); P.push(add(v3(x, y, z), sc(t, Math.cos(a) * q), sc(b, Math.sin(a) * q), sc(n, s * .7 + j * .35))); } sweep(h, M(I.hair), 12, 5, P, 3, 3, {}); });
      sweep(h, this.M2(I.trim), 30, 8, [[-66, 14, 36], [-44, 58, 42], [0, 82, 36], [44, 58, 42], [66, 14, 36]], 6, 6, {});
      const b = this.bird = group(r), bm = () => this.M2(I.bird);
      sweep(b, bm(), 16, 16, [[-8, 24, -44], [0, 22, -18], [0, 28, 10], [0, 44, 24]], prof([[0, 4], [.25, 12], [.6, 24], [1, 16]]), prof([[0, 3], [.6, 23], [1, 16]]), { side: X, cap1: 8 });
      ball(b, bm(), 0, 52, 27, 16); sweep(b, this.Md(I.bird + 100), 4, 8, [[0, 52, 39], [0, 49, 56]], prof([[0, 6], [1, 1]]), null, {});
      for (const s of [-1, 1]) { sweep(b, bm(), 10, 8, [[s * 20, 34, 8], [s * 23, 32, -14], [s * 12, 30, -36]], prof([[0, 4], [.4, 5], [1, 2]]), prof([[0, 9], [.4, 13], [1, 2]]), {}); ball(b, toon('#33444C', '#33444C', { id: I.bird, flat: 1 }), s * 13, 56, 33, 3.2); sweep(b, this.Md(I.bird + 100), 4, 6, [[s * 7, 12, 0], [s * 8, -2, 6]], 2.5, 2.5, {}); }
    }
    pose(p = {}) {
      if (p.bird && !p.hR && !p.wR) p = Object.assign({}, p, { hR: [6, -70, 95] });
      const o = this.solve(p), S = this.side, cq = o.chestQ;
      this.torso.set([this.sp(.05), ...o.spine.slice(1, -1), o.neck, this.sp(1, 0, 10, 0)], prof([[0, 46], [.3, 40], [.7, 52], [.85, 44], [1, 16]]), prof([[0, 36], [.3, 31], [.7, 36], [.85, 30], [1, 16]]), { side: s => S(s), exp: 2.2 });
      const base = this.headAt(2, 82); this.neck.set([this.sp(.9), base.clone().add(v3(0, 16, 0).applyQuaternion(cq)), this.head.position.clone()], 19, null, {});
      this.sash.set([this.sp(.28), this.sp(.42)], 47, 37, { side: S(.35) });
      this.drape(this.skirt, { top: .32, len: .58, legR: 30, rx: prof([[0, 42], [.4, 72], [1, 116]]), rz: prof([[0, 34], [.4, 58], [1, 94]]), folds: .16, nf: 11 });
      for (const s of this.sides) {
        const k = s.k, sh = o['sh' + k], hp = o['hip' + k], kn = o['kn' + k], an = o['an' + k], f = o['foot' + k];
        softArm(s, this, { r: [18, 13, 9], f: .76, in: 34 }); s.puff.position.copy(sh).add(v3(-s.sg * 4, 2, 0).applyQuaternion(cq));
        s.leg.set([hp, ...limb3(hp, kn, an, .3)], prof([[0, 28], [.5, 17], [.68, 20], [1, 12]]), null, { side: X.clone().applyQuaternion(f.q) }); s.foot.set(f);
      }
      this.bird.visible = !!p.bird; if (p.bird) { this.bird.position.copy(o.haR).add(v3(0, 14, 8).applyQuaternion(cq)); this.bird.quaternion.copy(cq).multiply(new THREE.Quaternion().setFromAxisAngle(Y, -.5)); }
      this.face.set(p.eyes || 0); return this;
    }
  }
  return { Soldier3, Queen3, Scholar3, Girl3 };
})();
