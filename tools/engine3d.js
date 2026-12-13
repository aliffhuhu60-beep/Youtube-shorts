// Shared tiny 3D engine (tool, no style): real-perspective low-poly world as SVG polygons (flat shading, sun light,
// depth fog, depth-of-field blur) + 2D billboard sprites. Y up, units ≈ metres. Set window.ENGINE_SIZE=[w,h] before loading.
const W3 = (globalThis.ENGINE_SIZE || [1080, 1920])[0], H3 = (globalThis.ENGINE_SIZE || [1080, 1920])[1];
const v3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
};
const hex2rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const rgb2hex = (c) => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

function makeCam(pos, target, fov = 58, roll = 0) {
  const fwd = v3.norm(v3.sub(target, pos));
  let up = Math.abs(fwd[1]) > .995 ? [0, 0, -1] : [0, 1, 0];
  const right = v3.norm(v3.cross(fwd, up)); up = v3.cross(right, fwd);
  const f = (H3 / 2) / Math.tan(fov * Math.PI / 360);
  return { pos, fwd, right, up, f, roll };
}
const toCam = (cam, p) => { const d = v3.sub(p, cam.pos); return [v3.dot(d, cam.right), v3.dot(d, cam.up), v3.dot(d, cam.fwd)]; };
const proj = (cam, c) => [W3 / 2 + c[0] * cam.f / c[2], H3 / 2 - c[1] * cam.f / c[2]];
const NEAR = .15;
function clipNear(pts) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ina = a[2] >= NEAR, inb = b[2] >= NEAR;
    if (ina) out.push(a);
    if (ina !== inb) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]); }
  }
  return out;
}

// A scene collects faces and sprites, then renders them far → near.
class Scene3 {
  constructor(o = {}) {
    this.faces = []; this.sprites = [];
    this.sun = v3.norm(o.sun || [-.45, .8, -.35]); this.amb = o.amb ?? .55; this.dif = o.dif ?? .55;
    this.fog = hex2rgb(o.fog || '#BFD7F2'); this.fogDist = o.fogDist || 140; this.fogMax = o.fogMax ?? .75;
    this.ink = o.ink || '#2A2833'; this.inkW = o.inkW ?? 1.6;
  }
  face(pts, col, o = {}) { this.faces.push({ pts, col: hex2rgb(col), n: o.n, alpha: o.alpha ?? 1, layer: o.layer || 1, line: o.line ?? true, emissive: o.emissive || false, bias: o.bias || 0 }); return this; }
  line(p0, p1, col, w = 2) { (this.lines = this.lines || []).push({ p0, p1, col, w }); return this; }
  sprite(pos, draw, o = {}) { this.sprites.push({ pos, draw, bias: o.bias || 0, size: o.size || 1 }); return this; }
  // axis-aligned box rotated by yaw (radians) around its centre-bottom
  box(cx, y0, cz, w, h, d, col, yaw = 0, o = {}) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const P = (x, y, z) => [cx + x * c - z * s, y0 + y, cz + x * s + z * c];
    const hw = w / 2, hd = d / 2;
    const v = [P(-hw, 0, -hd), P(hw, 0, -hd), P(hw, 0, hd), P(-hw, 0, hd), P(-hw, h, -hd), P(hw, h, -hd), P(hw, h, hd), P(-hw, h, hd)];
    const R = (x, z) => [x * c - z * s, 0, x * s + z * c];
    if (!o.noTop) this.face([v[4], v[5], v[6], v[7]], o.top || col, { n: [0, 1, 0], ...o });
    this.face([v[3], v[2], v[6], v[7]], col, { n: R(0, 1), ...o });
    this.face([v[0], v[1], v[5], v[4]], col, { n: R(0, -1), ...o });
    this.face([v[1], v[2], v[6], v[5]], col, { n: R(1, 0), ...o });
    this.face([v[0], v[3], v[7], v[4]], col, { n: R(-1, 0), ...o });
    return this;
  }
  // little gabled house facing +z after yaw
  house(cx, cz, yaw, wall, roof, k = 1) {
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (x, y, z) => [cx + (x * c - z * s) * k, y * k, cz + (x * s + z * c) * k];
    const R = (x, y, z) => [x * c - z * s, y, x * s + z * c];
    this.box(cx, 0, cz, 4 * k, 3 * k, 3.4 * k, wall, yaw, { noTop: true });
    const a = P(-2.2, 3, -1.9), b = P(2.2, 3, -1.9), cc = P(2.2, 3, 1.9), d = P(-2.2, 3, 1.9), r1 = P(-2.2, 4.8, 0), r2 = P(2.2, 4.8, 0);
    this.face([d, cc, r2, r1], roof, { n: v3.norm(R(0, .7, .7)) });
    this.face([a, b, r2, r1], roof, { n: v3.norm(R(0, .7, -.7)) });
    this.face([P(-2, 3, -1.7), P(-2, 3, 1.7), P(-2, 4.6, 0)], wall, { n: R(-1, 0, 0) });
    this.face([P(2, 3, -1.7), P(2, 3, 1.7), P(2, 4.6, 0)], wall, { n: R(1, 0, 0) });
    this.face([P(-.4, 0, 1.72), P(.4, 0, 1.72), P(.4, 1.8, 1.72), P(-.4, 1.8, 1.72)], '#7C2D12', { n: R(0, 0, 1), bias: -.3 });
    const lit = this.nightWindows;
    for (const wx of [-1.3, 1.3]) this.face([P(wx - .45, 1.2, 1.72), P(wx + .45, 1.2, 1.72), P(wx + .45, 2.1, 1.72), P(wx - .45, 2.1, 1.72)], lit ? '#FFD37A' : '#CFE3F7', { n: R(0, 0, 1), bias: -.3, emissive: lit });
    return this;
  }
  disc(cx, cz, r0, r1, y, col, n = 48, o = {}) {
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      const p = (r, a) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
      this.face(r0 > 0 ? [p(r0, a0), p(r1, a0), p(r1, a1), p(r0, a1)] : [[cx, y, cz], p(r1, a0), p(r1, a1)], col, { n: [0, 1, 0], layer: -1, line: false, ...o });
    }
    return this;
  }
  cylinder(cx, y0, cz, r, h, col, n = 16, o = {}) {
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
      this.face([[cx + Math.cos(a0) * r, y0, cz + Math.sin(a0) * r], [cx + Math.cos(a1) * r, y0, cz + Math.sin(a1) * r],
                 [cx + Math.cos(a1) * r, y0 + h, cz + Math.sin(a1) * r], [cx + Math.cos(a0) * r, y0 + h, cz + Math.sin(a0) * r]], col, { n: [Math.cos(am), 0, Math.sin(am)], line: i % 2 === 0, ...o });
    }
    if (!o.noTop) this.disc(cx, cz, 0, r, y0 + h, o.top || col, n, { layer: 1, line: true });
    return this;
  }
  dome(cx, cz, r, o = {}) {
    const n = 18, m = 6;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const t0 = j / m * Math.PI / 2, t1 = (j + 1) / m * Math.PI / 2, a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      const P = (t, a) => [cx + Math.cos(a) * Math.cos(t) * r, Math.sin(t) * r, cz + Math.sin(a) * Math.cos(t) * r];
      const am = (a0 + a1) / 2, tm = (t0 + t1) / 2;
      this.face([P(t0, a0), P(t0, a1), P(t1, a1), P(t1, a0)], o.col || '#DBEAFE', { n: [Math.cos(am) * Math.cos(tm), Math.sin(tm), Math.sin(am) * Math.cos(tm)], alpha: o.alpha ?? .22, glass: true });
    }
    return this;
  }
  render(cam, o = {}) {
    const items = [];
    for (const F of this.faces) {
      let pc = F.pts.map(p => toCam(cam, p));
      if (pc.every(p => p[2] < NEAR)) continue;
      pc = clipNear(pc); if (pc.length < 3) continue;
      const sp = pc.map(p => proj(cam, p));
      if (sp.every(p => p[0] < -400) || sp.every(p => p[0] > W3 + 400) || sp.every(p => p[1] < -400) || sp.every(p => p[1] > H3 + 400)) continue;
      const depth = pc.reduce((a, p) => a + p[2], 0) / pc.length + F.bias;
      // flat shading from the sun (two-sided), fog by depth
      const n = F.n || v3.norm(v3.cross(v3.sub(F.pts[1], F.pts[0]), v3.sub(F.pts[2], F.pts[0])));
      const lam = F.emissive ? 1.15 : this.amb + this.dif * Math.max(0, v3.dot(n, this.sun));
      const fk = Math.min(this.fogMax, 1 - Math.exp(-depth / this.fogDist));
      const col = rgb2hex(mixc(F.col.map(c => c * lam), this.fog, F.emissive ? fk * .4 : fk));
      const line = F.line ? `stroke="${this.ink}" stroke-width="${this.inkW}" stroke-opacity="${(1 - fk) * .85}" stroke-linejoin="round"` : '';
      items.push({ depth, idx: items.length, layer: F.layer, svg: `<polygon points="${sp.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="${col}" fill-opacity="${F.alpha}" ${line}/>` });
    }
    for (const S of this.sprites) {
      const c = toCam(cam, S.pos); if (c[2] < NEAR * 4) continue;
      const [sx, sy] = proj(cam, c), scale = cam.f / c[2];
      if (sx < -1500 || sx > W3 + 1500 || sy < -800 || sy > H3 + 5000) continue;
      const fk = Math.min(this.fogMax, 1 - Math.exp(-c[2] / this.fogDist));
      items.push({ depth: c[2] + S.bias, layer: 1, svg: `<g opacity="${(1 - fk * .55).toFixed(3)}">${S.draw(sx, sy, scale, c[2])}</g>` });
    }
    for (const L of (this.lines || [])) {
      let a = toCam(cam, L.p0), b = toCam(cam, L.p1);
      if (a[2] < NEAR && b[2] < NEAR) continue;
      if (a[2] < NEAR) a = v3.lerp(a, b, (NEAR - a[2]) / (b[2] - a[2])); if (b[2] < NEAR) b = v3.lerp(b, a, (NEAR - b[2]) / (a[2] - b[2]));
      const pa = proj(cam, a), pb = proj(cam, b), dz = (a[2] + b[2]) / 2;
      items.push({ depth: dz, layer: 1, svg: `<path d="M${pa[0].toFixed(1)} ${pa[1].toFixed(1)} L${pb[0].toFixed(1)} ${pb[1].toFixed(1)}" stroke="${L.col}" stroke-width="${Math.max(1, L.w * cam.f / dz / 100)}" stroke-linecap="round"/>` });
    }
    items.sort((a, b) => (a.layer - b.layer) || (a.layer < 0 ? a.idx - b.idx : b.depth - a.depth));
    const dof = o.dofFar ?? 1e9, blur = o.blur ?? 0;
    const far = [], near = [];
    for (const it of items) (it.layer > 0 && it.depth > dof ? far : near).push(it);
    const ground = near.filter(i => i.layer <= 0), rest = near.filter(i => i.layer > 0);
    return ground.map(i => i.svg).join('') + (blur ? `<g filter="url(#dof)">${far.map(i => i.svg).join('')}</g>` : far.map(i => i.svg).join('')) + rest.map(i => i.svg).join('');
  }
}
if (typeof module !== 'undefined') module.exports = { Scene3, makeCam, v3, hex2rgb, rgb2hex, W3, H3 };
