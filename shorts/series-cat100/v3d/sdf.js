// 100 Days: Cat Apocalypse 3D — smooth SDF sculpting -> mesh (surface nets). Characters are sculpted from blended shapes.
const S = {
  smin: (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; },
  ell: (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2]; const k0 = Math.hypot(x, y, z), k1 = Math.hypot(x / r[0], y / r[1], z / r[2]); return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1; },
  sph: (p, c, r) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r,
  cap: (p, a, b, r0, r1) => { const ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
    const h = Math.max(0, Math.min(1, (px * ax + py * ay + pz * az) / (ax * ax + ay * ay + az * az))); return Math.hypot(px - ax * h, py - ay * h, pz - az * h) - (r0 + (r1 - r0) * h); },
  mir: (p) => [Math.abs(p[0]), p[1], p[2]],
};
// f(p)->distance, bounds [min,max], n = cells along the longest side, color(p,n)->[r,g,b] linear-ish sRGB hex or array
function sculpt(f, lo, hi, n, color, furLen) {
  const size = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], h = Math.max(...size) / n;
  const N = size.map(s => Math.ceil(s / h) + 1), [nx, ny, nz] = N, id = (i, j, k) => i + nx * (j + ny * k);
  const v = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[id(i, j, k)] = f([lo[0] + i * h, lo[1] + j * h, lo[2] + k * h]);
  const vi = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const E = []; for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) if (!(a & (1 << b))) E.push([a, a | (1 << b)]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = []; let m = 0; for (let a = 0; a < 8; a++) { const d = v[id(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2))]; c.push(d); if (d < 0) m |= 1 << a; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, q = 0;
    for (const [a, b] of E) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); x += (a & 1) + t * ((b & 1) - (a & 1)); y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); z += (a >> 2) + t * ((b >> 2) - (a >> 2)); q++; }
    vi[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / q) * h, lo[1] + (j + y / q) * h, lo[2] + (k + z / q) * h);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = v[id(i, j, k)] < 0;
    if (s !== v[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !s);
    if (s !== v[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !s);
    if (s !== v[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !s);
  }
  const g = new THREE.BufferGeometry(), nv = pos.length / 3, fl = new Float32Array(nv), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), e = h * .5, C = new THREE.Color();
  for (let a = 0; a < nv; a++) {
    const p = [pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]];
    let x = f([p[0] + e, p[1], p[2]]) - f([p[0] - e, p[1], p[2]]), y = f([p[0], p[1] + e, p[2]]) - f([p[0], p[1] - e, p[2]]), z = f([p[0], p[1], p[2] + e]) - f([p[0], p[1], p[2] - e]);
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; nor.set([x, y, z], a * 3);
    C.set(color ? color(p, [x, y, z]) : '#ffffff'); col.set([C.r, C.g, C.b], a * 3); fl[a] = furLen ? furLen(p) : 1;
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aF', new THREE.BufferAttribute(fl, 1)); g.setIndex(idx);
  return g;
}
const mixHex = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
