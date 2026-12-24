// Voxel flower / figure builders. Everything is drawn from code; no external models.
(function () {
  const hash = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const hex = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255].map(v => Math.pow(v, 2.2));
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  const C = { // linear colours
    white: hex(0xfff6ee), cream: hex(0xffe3c4), gold: hex(0xffb81f), lemon: hex(0xffd94a), amber: hex(0xe07812),
    pink: hex(0xff7eb0), rose: hex(0xe83a78), magenta: hex(0xb01e6e), coral: hex(0xff5a45), red: hex(0xd0203a),
    lav: hex(0xa884ff), violet: hex(0x6a44d8), blue: hex(0x4f8dff), sky: hex(0x9ac4ff), peach: hex(0xffa070),
    green: hex(0x4d8a3c), dgreen: hex(0x2c5f38), lime: hex(0x8aa83c), brown: hex(0x5a3420),
  };

  // ---- voxel grid -> mesh of exposed faces with baked corner AO
  class Vox {
    constructor(vs) { this.vs = vs; this.m = new Map(); }
    key(i, j, k) { return (i + 2048) * 16777216 + (j + 2048) * 4096 + (k + 2048); }
    set(i, j, k, col, tr = 0.6, fl = 0) { this.m.set(this.key(i, j, k), [i, j, k, col, tr, fl]); }
    has(i, j, k) { return this.m.has(this.key(i, j, k)); }
    line(a, b, r, col, tr, fl = 0) { // a,b in metres
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / this.vs * 1.4) + 1, R = Math.max(0, Math.round(r / this.vs));
      for (let s = 0; s <= n; s++) {
        const t = s / n, c = [0, 1, 2].map(q => Math.round(mix(a[q], b[q], t) / this.vs));
        for (let x = 0; x <= R; x++) for (let z = 0; z <= R; z++) this.set(c[0] + x, c[1], c[2] + z, typeof col === 'function' ? col(t) : col, tr, fl);
      }
    }
    geo() {
      const F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      const U = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0]], V = [[0, 1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0], [0, 1, 0]];
      const g = new GeoBuf(), vs = this.vs;
      for (const [i, j, k, col, tr, fl] of this.m.values()) {
        const v = 0.86 + 0.28 * hash(i * 1.3 + 7, j * 1.7, k * 2.1), c = [col[0] * v, col[1] * v, col[2] * v];
        const gl = Math.floor(hash(i + 3, j + 5, k + 9) * 8);
        for (let f = 0; f < 6; f++) {
          const n = F[f]; if (this.has(i + n[0], j + n[1], k + n[2])) continue;
          const u = U[f], w = V[f], P = [], A = [];
          for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            P.push([0, 1, 2].map(q => ([i, j, k][q] + 0.5 * n[q] + 0.5 * a * u[q] + 0.5 * b * w[q]) * vs));
            const o = (x, y) => this.has(i + n[0] + x * u[0] + y * w[0], j + n[1] + x * u[1] + y * w[1], k + n[2] + x * u[2] + y * w[2]) ? 1 : 0;
            const s1 = o(a, 0), s2 = o(0, b), cr = o(a, b);
            A.push(1 - 0.24 * (s1 && s2 ? 3 : s1 + s2 + cr));
          }
          g.quad(P, n, c, A, gl, tr, fl);
        }
      }
      return g.done();
    }
  }
  class GeoBuf {
    constructor() { this.p = []; this.n = []; this.c = []; this.d = []; this.e = []; this.ix = []; this.k = 0; }
    quad(P, n, c, A, gl, tr, fl) {
      const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (let q = 0; q < 4; q++) { this.p.push(...P[q]); this.n.push(...n); this.c.push(...c); this.d.push(uv[q][0], uv[q][1], A[q], gl); this.e.push(tr, fl); }
      const k = this.k; if (A[0] + A[2] > A[1] + A[3]) this.ix.push(k, k + 1, k + 2, k, k + 2, k + 3); else this.ix.push(k + 1, k + 2, k + 3, k + 1, k + 3, k);
      this.k += 4;
    }
    box(c, s, col, tr = 1, fl = 0, gl = 0, sides = false) { // axis aligned cube
      const N = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], U = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0]], W = [[0, 1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0], [0, 1, 0]];
      const S = Array.isArray(s) ? s : [s, s, s];
      for (let f = 0; f < 6; f++) if (!sides || f < 2 || f > 3) this.quad([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [0, 1, 2].map(q => c[q] + 0.5 * S[q] * (N[f][q] + a * U[f][q] + b * W[f][q]))), N[f], col, [1, 1, 1, 1], gl, tr, fl);
    }
    done() {
      const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
      g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aData', f(this.d, 4)); g.setAttribute('aExt', f(this.e, 2));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.ix), 1)); return g;
    }
  }

  // ---- blossoms: f(x,y,z,e,seed) in unit space (radius 1, +y = facing). returns [colour, translucency] or null. e = voxel size in unit space
  const petals = (u, a, n, wf, off = 0) => { const s = Math.PI * 2 / n, k = Math.round((a - off) / s), d = Math.abs(a - off - k * s) * u; return [d - wf(u, k), ((k % n) + n) % n]; };
  const B = {
    daisy(x, y, z, e, sd, pal) {
      const u = Math.hypot(x, z), a = Math.atan2(z, x);
      if (u < 0.27) { const t = 0.2 * Math.sqrt(1 - (u / 0.29) ** 2); if (y > -0.06 && y < t) return [mix3(C.gold, C.amber, clamp(1 - u / 0.2) * 0.8), 0.35]; return null; }
      if (u > 1.02) return null;
      const [d, k] = petals(u, a, 14, (v, q) => 0.19 * Math.pow(Math.sin(Math.PI * clamp((v - 0.05) / (0.92 + 0.1 * hash(q, sd)))), 0.55) * 1.05 - 0.035);
      const s = 0.14 * u - 0.24 * u * u + 0.1 * (hash(k, sd, 2) - 0.5) * u;
      if (d < 0 && Math.abs(y - s) < Math.max(0.05, e * 0.52)) return [mix3(pal[1], pal[0], clamp(u * 1.5 - 0.25)), 1]; return null;
    },
    cosmos(x, y, z, e, sd, pal) {
      const u = Math.hypot(x, z), a = Math.atan2(z, x);
      if (u < 0.17) return (y > -0.06 && y < 0.15) ? [mix3(C.lemon, C.amber, hash(x * 20, z * 20) * 0.6), 0.3] : null;
      const [d, k] = petals(u, a, 8, (v) => 0.36 * Math.pow(clamp(v * 1.05), 0.8) * (v > 0.82 ? Math.sqrt(clamp(1 - ((v - 0.82) / 0.2) ** 2)) : 1) - 0.02);
      const s = 0.3 * u - 0.28 * u * u + 0.05 * Math.sin(a * 16) * u + (k % 2) * 0.05;
      if (u < 1 && d < 0 && Math.abs(y - s) < Math.max(0.045, e * 0.52)) return [mix3(pal[1], pal[0], clamp(u * 1.6 - 0.35)), 1]; return null;
    },
    poppy(x, y, z, e, sd, pal) {
      const u = Math.hypot(x, z), a = Math.atan2(z, x);
      if (u < 0.2 && y > 0 && y < 0.28) return [C.brown, 0.1];
      const rim = 0.86 + 0.1 * Math.sin(a * 4 + sd) + 0.05 * Math.sin(a * 11), s = 0.78 * Math.pow(u, 2.1) + 0.05 * Math.sin(a * 9) * u;
      if (u < rim && Math.abs(y - s) < Math.max(0.06, e * 0.75) * (1 + u)) return [mix3(pal[1], pal[0], clamp(u * 1.8 - 0.4)), 1]; return null;
    },
    rose(x, y, z, e, sd, pal) {
      const a = Math.atan2(z, x), yy = (y - 0.32) / 0.85, r = Math.hypot(x, yy, z);
      if (r > 1.02) return null;
      for (let k = 0; k < 5; k++) {
        const R = 0.2 + 0.2 * k, top = 0.62 - 0.17 * k + 0.09 * Math.sin(a * 3 + k * 2.1);
        if (Math.abs(r - R) < Math.max(0.055, e * 0.55) && y < top + 0.25) return [mix3(pal[1], pal[0], k / 4 + 0.2 * Math.sin(a * 3 + k * 2.1) * 0.5), 0.8];
      }
      return null;
    },
    tulip(x, y, z, e, sd, pal) {
      const a = Math.atan2(z, x), h = y / 1.5, u = Math.hypot(x, z); if (h < 0 || h > 1) return null;
      const R = 0.62 * Math.pow(Math.sin(Math.PI * (0.12 + h * 0.66)), 0.7), top = 0.8 + 0.2 * Math.abs(Math.cos(a * 1.5 + 0.4));
      if (h < top && Math.abs(u - R) < Math.max(0.06, e * 0.6)) return [mix3(pal[1], pal[0], clamp(h * 1.4)), 1]; return (h < 0.1 && u < R) ? [pal[1], 0.7] : null;
    },
    dandy(x, y, z, e, sd) { // yellow dandelion
      const u = Math.hypot(x, z), r = Math.hypot(x, y * 1.55, z); if (y < -0.22 || r > 1) return null;
      if (r > 0.8 && hash(Math.floor(x / e), Math.floor(y / e), Math.floor(z / e)) > 0.62) return null;
      return [mix3(C.amber, C.lemon, clamp(r * 0.9 - 0.05 + y * 0.3)), 0.7];
    },
    spike(x, y, z, e, sd, pal) { // lavender-like; height ~2.6
      const h = y / 2.6, u = Math.hypot(x, z); if (h < 0 || h > 1) return null;
      const R = (0.36 * (1 - h * 0.75)) * (0.72 + 0.4 * Math.sin(y * 16 + Math.atan2(z, x) * 3));
      return u < Math.max(R, e * 0.6) ? [mix3(pal[1], pal[0], clamp(h * 0.9 + 0.2 * hash(Math.floor(y / e), Math.floor(x / e)))), 0.8] : null;
    },
  };
  const PAL = { white: [C.white, C.cream], pink: [C.pink, C.magenta], blush: [hex(0xffc2d4), C.pink], coral: [C.coral, hex(0x8e1626)], rose: [C.rose, hex(0x8c1450)], lav: [C.lav, C.violet], blue: [C.sky, C.blue], peach: [hex(0xffc090), C.coral], cream: [C.cream, C.peach] };

  // stamp a blossom into a grid. axis = facing direction
  function stamp(V, type, c, axis, R, pal, sd = 1, fl = 0) {
    const vs = V.vs, H = type === 'spike' ? 2.7 : type === 'tulip' ? 1.6 : 1.15, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...axis).normalize(), new THREE.Vector3(0, 1, 0));
    const n = Math.ceil(R * H / vs) + 1, o = c.map(v => Math.round(v / vs)), p = new THREE.Vector3(), e = vs / R;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
      p.set(((i + o[0]) * vs - c[0]) / R, ((j + o[1]) * vs - c[1]) / R, ((k + o[2]) * vs - c[2]) / R);
      if (p.lengthSq() > H * H * 1.1) continue; p.applyQuaternion(q);
      const r = B[type](p.x, p.y, p.z, e, sd, PAL[pal] || PAL.white); if (r) V.set(i + o[0], j + o[1], k + o[2], r[0], r[1], fl);
    }
  }
  function leaf(V, a, dir, len, w) {
    const vs = V.vs, n = Math.ceil(len / vs), s = [-dir[2], 0, dir[0]];
    for (let i = 0; i <= n; i++) { const t = i / n, W = w * Math.sin(Math.PI * Math.pow(t, 0.7)), y = a[1] + len * (0.9 * t - 0.65 * t * t); for (let d = -W; d <= W; d += vs * 0.8) V.set(Math.round((a[0] + dir[0] * len * t * 0.8 + s[0] * d) / vs), Math.round(y / vs), Math.round((a[2] + dir[2] * len * t * 0.8 + s[2] * d) / vs), mix3(C.dgreen, C.green, t), 0.9); }
  }
  // single field flower, 1 = blossom at height h (metres). faces roughly +z and up
  function flower(type, pal, vs, h, R, sd, tilt = 0.9) {
    const V = new Vox(vs), bend = 0.05 * (hash(sd, 4) - 0.5);
    let pr = [0, 0, 0];
    for (let s = 1; s <= 6; s++) { const t = s / 6, q = [bend * t * t, h * t, 0.03 * t * t]; V.line(pr, q, vs > 0.012 ? 0 : 0.008, mix3(C.dgreen, C.green, t), 0.6); pr = q; }
    if (vs < 0.03) for (let l = 0; l < 3; l++) { const a = sd * 2.1 + l * 2.3; leaf(V, [0, h * (0.15 + 0.17 * l), 0], [Math.cos(a), 0, Math.sin(a)], 0.17, 0.022); }
    stamp(V, type, pr, (type === 'spike' || type === 'tulip') ? [0.06, 1, 0.05] : [0.25 * (hash(sd, 8) - 0.5), 1, tilt], R, pal, sd);
    return V.geo();
  }
  function grass(vs, n, h, spread, sd) {
    const g = new GeoBuf(), r = rng(sd);
    for (let b = 0; b < n; b++) {
      const x = (r() - 0.5) * spread, z = (r() - 0.5) * spread, H = h * (0.55 + 0.6 * r()), a = r() * 6.28, L = H * (0.15 + 0.35 * r()), m = Math.min(vs > .03 ? 3 : vs > .015 ? 5 : 99, Math.ceil(H / (vs * 3.2))), tint = r();
      for (let i = 0; i < m; i++) { const t = (i + 0.5) / m, s = vs * (1.15 - 0.75 * t); g.box([x + Math.cos(a) * L * t * t, H * t, z + Math.sin(a) * L * t * t], [s, H / m * 1.02, s], mix3(mix3(C.dgreen, C.green, tint), C.lime, t * 0.8), 0.9, 0, b % 8, true); }
    }
    return g.done();
  }
  // one dandelion seed; root at origin, +y outward
  function seed(len, tuft, rays, segs, s, tint) {
    const g = new GeoBuf(), w = tint || hex(0xfff3e2);
    g.box([0, 0.004, 0], [s * 1.5, s * 4, s * 1.5], hex(0x7a4a24), 0.3); g.box([0, len * 0.5, 0], [s * 0.45, len, s * 0.45], hex(0xe8d8bc), 0.9);
    for (let r = 0; r < rays; r++) { const a = r / rays * 6.283 + (r % 2) * 0.2, el = 0.28 + 0.4 * (r % 3) / 2; for (let k = 1; k <= segs; k++) { const t = k / segs, q = tuft * t; g.box([Math.cos(a) * Math.cos(el) * q, len + Math.sin(el) * q, Math.sin(a) * Math.cos(el) * q], s * (k === segs ? 1.0 : 0.55), w, 1.25, 0, 4); } }
    g.box([0, len, 0], s * 1.1, w, 1); return g.done();
  }
  const fib = (i, n) => { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  // whole puff on a stem, merged (for mid/far field)
  function puff(vs, h, R, n, sd) {
    const g = new GeoBuf(), w = hex(0xfff3e2);
    for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14; g.box([0, h * t, 0], [vs * 0.9, h / 14, vs * 0.9], mix3(C.dgreen, C.lime, t), 0.6); }
    g.box([0, h, 0], vs * 2.6, C.brown, 0.3);
    for (let i = 0; i < n; i++) { const d = fib(i, n), q = R * (0.93 + 0.1 * hash(i, sd)); g.box([d[0] * q, h + d[1] * q, d[2] * q], vs * 1.1, w, 1.3, 0, 4); if (vs < 0.012) { g.box([d[0] * q * 0.86, h + d[1] * q * 0.86, d[2] * q * 0.86], vs * 0.6, w, 1.1); for (let r = 0; r < 4; r++) { const o = fib(r * 7 + i, 40); g.box([d[0] * q + o[0] * vs * 2, h + d[1] * q + o[1] * vs * 2, d[2] * q + o[2] * vs * 2], vs * 0.62, w, 1.3); } } }
    return g.done();
  }

  // ---- SDF figure
  const len3 = (x, y, z) => Math.hypot(x, y, z);
  const cap = (p, a, b, r1, r2) => { const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], pa = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], t = clamp((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2)); return len3(pa[0] - ba[0] * t, pa[1] - ba[1] * t, pa[2] - ba[2] * t) - mix(r1, r2, t); };
  const ell = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k = Math.hypot(x, y, z); return (k - 1) * Math.min(...r); };
  const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); };
  const FACE = [[1.72, .0], [1.70, .030], [1.68, .070], [1.66, .090], [1.64, .094], [1.626, .091], [1.612, .099], [1.600, .110], [1.590, .119], [1.582, .113], [1.575, .096], [1.567, .103], [1.560, .096], [1.553, .100], [1.544, .089], [1.532, .094], [1.520, .086], [1.508, .062], [1.50, .03]];
  // faces +z. pose 'raise' = hand lifted to the light, 'blow' = dandelion held to the lips
  function girl(vs, pose, y0) {
    const V = new Vox(vs), skin = hex(0xd99a78), hair = hex(0x3a2018), hairL = hex(0x7a4628), dress = hex(0xf4e2d2), blow = pose === 'blow';
    const hand = blow ? [0.035, 1.405, 0.285] : [0.40, 1.62, 0.16], elbow = blow ? [0.17, 1.17, 0.17] : [0.31, 1.36, 0.08];
    const hand2 = blow ? [-0.05, 1.33, 0.25] : [-0.25, 0.92, 0.05], elb2 = blow ? [-0.18, 1.12, 0.13] : [-0.22, 1.14, -0.03];
    const strands = []; const r = rng(5);
    for (let i = 0; i < (blow ? 60 : 44); i++) { const a = (r() - 0.5) * 2.2, L = 0.3 + 0.42 * r(), sx = Math.sin(a) * 0.085, sz = -0.05 - Math.cos(a) * 0.05, w = blow ? 0.9 : 0.45; const u = r(), g = L; if (blow) strands.push([[sx, 1.68 - 0.14 * u, sz], [sx * 1.4, 1.62 - 0.10 * u - g * 0.36, sz - 0.05 - g * 0.34], [sx * 1.7, 1.60 - 0.12 * u - g * (0.50 + 0.28 * r()), sz - 0.06 - g * (0.72 + 0.35 * r())], 0.011 + 0.012 * r()]); else strands.push([[sx, 1.68 - 0.12 * u, sz], [sx - 0.05 - g * 0.10, 1.60 - g * 0.52, sz - 0.08 - g * 0.10], [sx - 0.06 - g * (0.30 + 0.28 * r()), 1.58 - g * (0.78 + 0.24 * r()), sz - 0.10 - g * 0.28], 0.012 + 0.013 * r()]); }
    const X = Math.ceil(0.62 / vs), Yb = Math.floor((y0 || 0.2) / vs), Yt = Math.ceil(1.85 / vs);
    for (let j = Yb; j <= Yt; j++) for (let i = -X; i <= X; i++) for (let k = -X; k <= X; k++) {
      const p = [i * vs, j * vs, k * vs], y = p[1]; let best = null, tr = 0.12, fl = 0;
      // hair
      let h = ell(p, [0, 1.625, -0.022], [0.090, 0.116, 0.103]); h = Math.max(h, p[2] - 0.020 - 3 * Math.max(0, y - 1.655));
      h = smin(h, cap(p, [0, 1.6, -0.06], [0, 1.33, blow ? -0.15 : -0.10], 0.082, 0.03), 0.05);
      let hs = 9; if (y < 1.7 && y > 0.8) for (const s of strands) { const d = Math.min(cap(p, s[0], s[1], s[3], s[3] * 0.9), cap(p, s[1], s[2], s[3] * 0.9, 0.003)); if (d < hs) hs = d; }
      h = Math.min(h, hs);
      if (h < 0) { fl = clamp((1.62 - y) / 0.6) * 0.9; best = mix3(hair, hairL, clamp(hash(i * 0.7, k * 0.9) * 0.7)); tr = 0.4 + 0.5 * clamp((1.5 - y) * 2); }
      if (!best) { // skin
        let d = ell(p, [0, 1.600, 0.002], [0.072, 0.098, 0.084]);
        if (y > 1.50 && y < 1.72 && p[2] > -0.03) { // midline profile curve, softened to the sides
          let z = 0; for (let q = 0; q < FACE.length - 1; q++) if (y <= FACE[q][0] && y >= FACE[q + 1][0]) z = mix(FACE[q + 1][1], FACE[q][1], (y - FACE[q + 1][0]) / (FACE[q][0] - FACE[q + 1][0]));
          const w = 0.072 - 0.03 * clamp((1.56 - y) / 0.05) - 0.045 * clamp((y - 1.66) / 0.05), sf = Math.min(z, 0.089) + Math.max(0, z - 0.089) * Math.exp(-((p[0] / 0.017) ** 2)) - (p[0] / 0.072) ** 2 * 0.05;
          d = (Math.abs(p[0]) < w && p[2] < sf) ? -1 : Math.max(d, p[2] - sf);
        }
        d = Math.min(d, cap(p, [0, 1.40, -0.012], [0, 1.54, 0], 0.046, 0.042));
        const sh = 1.375; d = smin(d, cap(p, [0.0, sh + 0.02, -0.01], [0.145, sh, -0.01], 0.05, 0.042), 0.03); d = smin(d, cap(p, [0.0, sh + 0.02, -0.01], [-0.145, sh, -0.01], 0.05, 0.042), 0.03);
        d = Math.min(d, cap(p, [0.155, sh, -0.01], elbow, 0.04, 0.03), cap(p, elbow, hand, 0.03, 0.021), ell(p, hand, [0.026, 0.036, 0.026]));
        d = Math.min(d, cap(p, [-0.155, sh, -0.01], elb2, 0.04, 0.03), cap(p, elb2, hand2, 0.03, 0.021), ell(p, hand2, [0.024, 0.036, 0.024]));
        if (d < 0) { best = skin; tr = 0.3; }
      }
      if (y < 1.42) { // dress
        const a = Math.atan2(p[0], p[2]); let d;
        if (y > 1.04) { const t = clamp((y - 1.04) / 0.3), rx = mix(0.108, 0.142, t), rz = mix(0.084, 0.1, t); d = (Math.hypot(p[0] / rx, p[2] / rz) - 1) * rz; if (y > 1.24) d = Math.max(d, ell(p, [0, 1.24, 0.006], [0.172, 0.165, 0.108])); d = smin(d, ell(p, [0, 1.255, 0.05], [0.105, 0.065, 0.06]), 0.03); d = Math.min(d, ell(p, [0.158, 1.355, -0.01], [0.056, 0.05, 0.056]), ell(p, [-0.158, 1.355, -0.01], [0.056, 0.05, 0.056])); if (y > 1.345 && Math.abs(p[0]) < 0.075) d = 1; }
        else { const t = (1.04 - y) / 0.8, R = mix(0.1, 0.40, Math.pow(t, 0.8)) + 0.025 * t * Math.cos(a * 9) ; d = Math.abs(Math.hypot(p[0], p[2] * 1.1 + 0.05 * t) - R) - 0.012; fl = clamp(t) * 0.5; if (t < 0.15) d = Math.hypot(p[0], p[2] * 1.1) - R; }
        if (d < 0 && (!best || best === skin)) { best = (y > 1.025 && y < 1.06) ? hex(0xc98a5a) : dress; tr = y < 1.04 ? 0.85 : 0.3; }
      }
      if (best) V.set(i, j, k, best, tr, fl);
    }
    return { geo: V.geo(), hand };
  }

  // ---- hero bouquet (own arrangement: dandelions, daisies, cosmos, spikes in a midnight wrap)
  function bouquet(vs) {
    const V = new Vox(vs), base = [0, -0.52, 0], heads = [], puffs = [];
    const spec = [['rose', 'peach', .105], ['daisy', 'white', .125], ['PUFF'], ['cosmos', 'pink', .13], ['dandy', '', .09], ['spike', 'lav', .065], ['cosmos', 'blush', .125], ['PUFF'], ['poppy', 'coral', .11], ['daisy', 'lav', .115], ['spike', 'blue', .06], ['rose', 'rose', .105], ['dandy', '', .085], ['PUFF'], ['daisy', 'white', .12], ['cosmos', 'lav', .12], ['rose', 'peach', .1], ['PUFF'], ['spike', 'lav', .065], ['poppy', 'coral', .1], ['daisy', 'white', .115], ['cosmos', 'pink', .125], ['dandy', '', .085], ['PUFF'], ['cosmos', 'blush', .115], ['spike', 'blue', .06]];
    const n = spec.length;
    spec.forEach((s, i) => {
      const t = (i + 0.5) / n, el = Math.acos(1 - 0.60 * t), a = i * 2.399963, L = 0.86 + 0.12 * hash(i, 3) + 0.06 * t, d = [Math.sin(el) * Math.cos(a), Math.cos(el), Math.sin(el) * Math.sin(a)];
      const c = [d[0] * L * 0.62, base[1] + d[1] * L, d[2] * L * 0.62], ax = [d[0] * 1.25, d[1] * 0.75, d[2] * 1.25];
      V.line([d[0] * 0.03, base[1], d[2] * 0.03], c, 0, (q) => mix3(C.dgreen, C.green, q), 0.6);
      if (i % 2 === 0) { const m = 0.55; leaf(V, [mix(0, c[0], m), mix(base[1], c[1], m), mix(0, c[2], m)], [Math.cos(a + 1), 0, Math.sin(a + 1)], 0.18, 0.03); }
      if (s[0] === 'PUFF') puffs.push({ c, ax }); else heads.push([s, c, ax, i]);
    });
    heads.forEach(([s, c, ax, i]) => stamp(V, s[0], c, ax, s[2], s[1], i));
    for (let i = 0; i < 46; i++) { const d = fib(i, 80), c = [d[0] * 0.5, base[1] + 0.2 + d[1] * 0.75, d[2] * 0.5]; if (c[1] > 0.02) for (let q = 0; q < 3; q++) V.set(Math.round(c[0] / vs) + q, Math.round(c[1] / vs) + (q % 2) * 2, Math.round(c[2] / vs), C.white, 1); }
    // wrap: flared paper with a wavy lip, plus gold ribbon
    const w1 = hex(0x8f86e8), w2 = hex(0xf2c6e2);
    for (let j = 0; j < 0.5 / vs; j++) { const t = j * vs / 0.5, R = 0.055 + 0.25 * Math.pow(t, 0.85); for (let a = 0; a < 6.283; a += vs / R * 0.7) { const lip = 0.80 + 0.2 * Math.sin(a * 3 + 0.6) * Math.cos(a * 2); if (t < lip) V.set(Math.round(Math.cos(a) * R / vs), Math.round((base[1] - 0.12) / vs) + j, Math.round(Math.sin(a) * R / vs), mix3(w1, w2, clamp(t * 1.25)), 0.7); } }
    for (let j = -2; j < 3; j++) for (let a = 0; a < 6.283; a += 0.08) V.set(Math.round(Math.cos(a) * 0.088 / vs), Math.round((base[1] - 0.075) / vs) + j, Math.round(Math.sin(a) * 0.088 / vs), C.gold, 0.4);
    for (const s of [-1, 1]) { for (let a = 0; a < 6.283; a += 0.12) for (let q = 0; q < 2; q++) V.set(Math.round((s * (0.06 + 0.05 * Math.cos(a))) / vs), Math.round((base[1] - 0.065 + 0.035 * Math.sin(a) + 0.02) / vs), Math.round(0.095 / vs) + q, C.gold, 0.4); V.line([s * 0.01, base[1] - 0.08, 0.1], [s * 0.05, base[1] - 0.24, 0.11], 0, C.gold, 0.4); }
    for (let i = 0; i < 9; i++) { const a = i * 0.7; V.line([Math.cos(a) * 0.025, base[1] - 0.1, Math.sin(a) * 0.025], [Math.cos(a) * 0.045, base[1] - 0.25 - 0.02 * (i % 3), Math.sin(a) * 0.045], 0, C.green, 0.5); }
    return { geo: V.geo(), puffs };
  }
  window.VX = { hash, clamp, mix, mix3, hex, rng, C, PAL, flower, grass, seed, puff, girl, bouquet, fib, GeoBuf };
})();
