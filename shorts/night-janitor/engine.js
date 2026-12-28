// The Night Janitor: 2D drawing engine (all visuals are original code; no external art).
const W = 1080, H = 1920, PAD = 160;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const io = t => { t = clamp(t); return t * t * (3 - 2 * t); }, eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 3);
const back = t => { t = clamp(t); return 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const st12 = t => Math.floor(t * 12 + 1e-4) / 12;            // characters pose on twos (12 poses/s at 24 fps)
const key = (t, ks) => {                                      // keyframes [[time, value(s)], ...] with ease in/out
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {
    const [a, va] = ks[i - 1], [b, vb, e] = ks[i], k = (e || io)((t - a) / (b - a));
    return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], k)) : lerp(va, vb, k);
  }
  return ks[ks.length - 1][1];
};
function RNG(s) { s = (s * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const mixc = (a, b, t) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); };
const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const P = d => new Path2D(d);
const poly = (c, pts, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } };
const vgrad = (c, y0, y1, ...cs) => { const g = c.createLinearGradient(0, y0, 0, y1); cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; };
const rgrad = (c, x, y, r, ...cs) => { const g = c.createRadialGradient(x, y, 0, x, y, r); cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; };

// ---------- painterly pass: re-paints a flat set with thousands of colour-sampled brush strokes ----------
function paint(src, { seed = 1, ang = 0.5, keep = 0.34, sizes = [48, 22, 10] } = {}) {
  const w = src.width, h = src.height, R = RNG(seed), px = src.getContext('2d').getImageData(0, 0, w, h).data, k = 6;
  const [sm, sx] = mk(Math.ceil(w / k), Math.ceil(h / k)); sx.filter = 'blur(1.5px)'; sx.drawImage(src, 0, 0, sm.width, sm.height);
  const sd = sx.getImageData(0, 0, sm.width, sm.height).data, L = (x, y) => { const i = (clamp(y | 0, 0, sm.height - 1) * sm.width + clamp(x | 0, 0, sm.width - 1)) * 4; return sd[i] * .3 + sd[i + 1] * .6 + sd[i + 2] * .1; };
  const [o, c] = mk(w, h); c.filter = 'blur(12px)'; c.drawImage(src, 0, 0); c.filter = 'none'; c.lineCap = 'round';
  for (const s of sizes) {
    const pts = [], stp = s * .62; for (let y = 0; y < h; y += stp) for (let x = 0; x < w; x += stp) pts.push([x + (R() - .5) * stp, y + (R() - .5) * stp]);
    for (let i = pts.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0;[pts[i], pts[j]] = [pts[j], pts[i]]; }
    for (const [x, y] of pts) {
      const a = x / k, b = y / k, gx = L(a + 1, b) - L(a - 1, b), gy = L(a, b + 1) - L(a, b - 1), m = Math.hypot(gx, gy);
      if (s < 14 && m < 5 && R() > .12) continue;
      const i = (clamp(y | 0, 0, h - 1) * w + clamp(x | 0, 0, w - 1)) * 4, j = (R() - .5) * 17, th = m > 3 ? Math.atan2(gx, -gy) : ang + Math.sin(x * .004 + seed) * .5 + (R() - .5) * .5;
      const l = s * (m > 8 ? 1.1 : 1.6 + R() * 1.8), dx = Math.cos(th) * l / 2, dy = Math.sin(th) * l / 2;
      c.strokeStyle = `rgba(${px[i] + j | 0},${px[i + 1] + j | 0},${px[i + 2] + j * 1.2 | 0},${.45 + R() * .4})`; c.lineWidth = s * (.35 + R() * .5);
      c.beginPath(); c.moveTo(x - dx, y - dy); c.quadraticCurveTo(x + dy * .25, y - dx * .25, x + dx, y + dy); c.stroke();
    }
  }
  c.globalAlpha = keep; c.drawImage(src, 0, 0); c.globalAlpha = 1; return o;
}
const SETS = {}, BG = {};
const bg = n => BG[n] || (BG[n] = (() => { const [cv, c] = mk(W + PAD * 2, H + PAD * 2); c.translate(PAD, PAD); const o = SETS[n](c) || {}; return paint(cv, o); })());

// ---------- stone / palette switch: ST = 0 cartoon, 1 marble ----------
let ST = 0; const eye = (c, x, y, r, a) => { const m = c.getTransform(); EY.push({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, r: r * Math.hypot(m.a, m.b), a }); };
const INK = '#16202B';
const K = h => { if (!ST) return h; const c = hex(h), l = (c[0] * .3 + c[1] * .6 + c[2] * .1) / 255; return mixc(h, mixc('#7F939B', '#EDF1EA', Math.pow(l, .7)), ST); };
const inkC = () => mixc(INK, '#6F838B', ST), OL = ol => ol * (1 - .62 * ST);

// ---------- flat shape helpers (thick outline + one hard shade) ----------
function shp(c, path, col, ol = 9, sh) {                       // sh = [dx, dy, shadeColour]
  c.fillStyle = K(col); c.fill(path);
  if (sh) { c.save(); c.clip(path); const inv = new Path2D(); inv.rect(-4000, -4000, 8000, 8000); inv.addPath(path, new DOMMatrix().translate(sh[0], sh[1])); c.fillStyle = K(sh[2]); c.fill(inv, 'evenodd'); c.restore(); }
  if (ol) { c.lineWidth = OL(ol) * 1.5; c.strokeStyle = inkC(); c.lineJoin = c.lineCap = 'round'; c.stroke(path); }
}
const ell = (x, y, a, b, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, 7); return p; };
function line(c, d, w, col) { c.lineWidth = w; c.strokeStyle = col ? K(col) : inkC(); c.lineCap = c.lineJoin = 'round'; c.stroke(typeof d === 'string' ? P(d) : d); }
function limb(c, a, m, b, w, col, shade, ol = 9, w2) {
  const p = new Path2D(), qx = 2 * m[0] - (a[0] + b[0]) / 2, qy = 2 * m[1] - (a[1] + b[1]) / 2; p.moveTo(a[0], a[1]); p.quadraticCurveTo(qx, qy, b[0], b[1]);
  c.lineCap = 'round'; c.strokeStyle = inkC(); c.lineWidth = w + OL(ol) * 1.6; c.stroke(p); c.strokeStyle = K(col); c.lineWidth = w; c.stroke(p);
  if (shade) { c.save(); c.translate(w * .27, w * .05); c.strokeStyle = K(shade); c.lineWidth = w * .4; c.stroke(p); c.restore(); }
}
const ik = (a, b, len, dir) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, len * len / 4 - d * d / 4)) * dir; return [(a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h]; };
function blobs(c, cs, col, hi, ol) { c.fillStyle = inkC(); for (const [x, y, r] of cs) { c.beginPath(); c.arc(x, y, r + OL(ol) * .8, 0, 7); c.fill(); } c.fillStyle = K(col); for (const [x, y, r] of cs) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.lineCap = 'round'; c.strokeStyle = K(hi); c.lineWidth = ol * .7; for (const [x, y, r] of cs) { c.beginPath(); c.arc(x, y, r * .62, 3.5, 4.9); c.stroke(); } }

// ---------- compositing: camera, actors with ambience + rim light, shadows ----------
let CAM = { x: 0, y: 0, z: 1, r: 0 };
function layer(c, d, fn) { c.save(); c.translate(W / 2, H / 2); c.rotate(CAM.r || 0); const z = 1 + (CAM.z - 1) * d; c.scale(z, z); c.translate(-W / 2 - CAM.x * d, -H / 2 - CAM.y * d); fn(c); c.restore(); }
const back0 = (c, n, d = .7, blur = 0) => layer(c, d, c => { if (blur) c.filter = `blur(${blur}px)`; c.drawImage(bg(n), -PAD, -PAD); c.filter = 'none'; });
let TEX; function marble() { if (TEX) return TEX; const [cv, c] = mk(), R = RNG(77); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(90,110,120,${R() * .10})`; c.beginPath(); c.ellipse(R() * W, R() * H, 6 + R() * 46, 3 + R() * 12, R() * 3, 0, 7); c.fill(); } for (let i = 0; i < 46; i++) { let x = R() * W, y = R() * H, a = R() * 6; c.strokeStyle = `rgba(60,84,96,${.12 + R() * .22})`; c.lineWidth = 1 + R() * 2.5; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 14; j++) { a += (R() - .5) * 1.1; x += Math.cos(a) * 26; y += Math.sin(a) * 26; c.lineTo(x, y); } c.stroke(); } return TEX = cv; }
const AB = [mk(), mk()]; let EY = [];                        // glowing statue eyes are drawn after the ambience pass so they stay bright
// opts: mul (ambient multiply), grad [x0,y0,x1,y1,c0,c1] multiply, rim [dx,dy,colour,alpha], tex 0..1, blur, shadow [footY, squash, skew, alpha], alpha, d (parallax depth)
function actor(c, fn, o = {}) {
  const [A, a] = AB[0], [B, b] = AB[1]; a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, W, H);
  layer(a, o.d || 1, fn); a.setTransform(1, 0, 0, 1, 0, 0);
  if (o.shadow) { const [fy, sq, sk, al] = o.shadow; let y = fy; { const z = 1 + (CAM.z - 1) * (o.d || 1); y = (fy - H / 2 - CAM.y * (o.d || 1)) * z + H / 2; } c.save(); c.globalAlpha = al; c.filter = 'brightness(0) blur(5px)'; c.setTransform(1, 0, sk, -sq, -sk * y, y + sq * y); c.drawImage(A, 0, 0); c.restore(); }
  a.globalCompositeOperation = 'source-atop';
  if (o.tex) { a.globalCompositeOperation = 'source-atop'; a.save(); a.globalAlpha = o.tex; const t = a.globalCompositeOperation; b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.drawImage(marble(), 0, 0); a.globalCompositeOperation = 'multiply'; a.drawImage(B, 0, 0); a.globalCompositeOperation = t; a.restore(); }
  const mulFill = f => { b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = f; b.fillRect(0, 0, W, H); a.globalCompositeOperation = 'multiply'; a.drawImage(B, 0, 0); a.globalCompositeOperation = 'source-over'; };
  if (o.mul) mulFill(o.mul);
  if (o.grad) { const [x0, y0, x1, y1, c0, c1] = o.grad, g = b.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); mulFill(g); }
  if (o.vol) for (const [dx, dy, col, al] of [[-46, -20, '#0B2A38', .62 * o.vol], [34, 14, o.volc || '#F4FFFA', .34 * o.vol]]) { b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'destination-out'; b.filter = 'blur(26px)'; b.drawImage(A, dx, dy); b.filter = 'none'; b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, W, H); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = al; a.drawImage(B, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; }
  if (o.rim) { const [dx, dy, col, al] = o.rim; b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'destination-out'; b.drawImage(A, dx, dy); b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, W, H); a.globalCompositeOperation = 'source-over'; a.globalAlpha = al === undefined ? .9 : al; a.drawImage(B, 0, 0); a.globalAlpha = 1; }
  c.save(); if (o.blur) c.filter = `blur(${o.blur}px)`; if (o.alpha !== undefined) c.globalAlpha = o.alpha; c.drawImage(A, 0, 0); c.restore();
  for (const q of EY) { glow(c, q.x, q.y, q.r * 7, '#D8FFF6', .75 * q.a); c.fillStyle = `rgba(240,255,251,${q.a})`; c.beginPath(); c.ellipse(q.x, q.y, q.r * 1.25, q.r * .9, 0, 0, 7); c.fill(); } EY = [];
}

// ---------- effects ----------
function dust(c, t, n = 40, col = '#DDF3EC', al = .5, seed = 3) { const R = RNG(seed); for (let i = 0; i < n; i++) { const x = (R() * W + Math.sin(t * .4 + i) * 40 + t * 12 * (R() - .3)) % W, y = (R() * H - t * 16 * R() + H * 2) % H, r = 1.2 + R() * 3.4; c.fillStyle = rgba(col, al * (.3 + .7 * Math.abs(Math.sin(t * .8 + i * 1.7)))); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
function shaft(c, x0, w0, x1, w1, y0, y1, col, al, bl = 18) { c.save(); c.globalCompositeOperation = 'screen'; c.filter = `blur(${bl}px)`; const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, al * .12)); poly(c, [[x0, y0], [x0 + w0, y0], [x1 + w1, y1], [x1, y1]], g); c.restore(); }
function glow(c, x, y, r, col, al) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgrad(c, x, y, r, rgba(col, al), rgba(col, al * .35), rgba(col, 0)); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
// impact recipe: f = age in frames (24 fps). solid star -> needles -> sparks + stone chips
function impact(c, x, y, f, r = 260, seed = 1, chips = 9) {
  if (f < 0 || f > 14) return; const R = RNG(seed * 31 + 5), n = 22; c.save(); c.translate(x, y); c.lineCap = 'round';
  if (f < 2) { glow(c, 0, 0, r * 2.2, '#EAFBFF', .8); c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.283, q = i % 2 ? r * .34 : r * (.62 + R() * .5); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); }
  else if (f < 9) { const k = (f - 2) / 7; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R() * .25, q = r * (.35 + k * (.7 + R() * .5)), l = r * .5 * (1 - k) * (.4 + R()); c.save(); c.rotate(a); c.fillStyle = i % 4 ? '#FFFFFF' : '#FFD65A'; poly(c, [[q, 0], [q + l * .4, -7 * (1 - k)], [q + l, 0], [q + l * .4, 7 * (1 - k)]]); c.fill(); c.restore(); } }
  if (f > 1) for (let i = 0; i < chips; i++) { const a = -2.9 + R() * 2.6, v = r * (.09 + R() * .1), px = Math.cos(a) * v * f, py = Math.sin(a) * v * f + f * f * 1.7, s = 8 + R() * 20; c.save(); c.translate(px, py); c.rotate(f * .4 * (R() - .5) * 4); poly(c, [[-s, -s * .5], [s * .3, -s], [s, s * .2], [-s * .2, s * .8]], i % 2 ? '#8FA6AD' : '#5D757E'); c.restore(); }
  c.restore();
}
let VIG, GR = []; function finish(c, t, { vig = .55, grain = .06 } = {}) {
  if (!VIG) { let v;[VIG, v] = mk(); const g = v.createRadialGradient(W / 2, H * .47, 480, W / 2, H * .47, 1230); g.addColorStop(0, 'rgba(4,10,18,0)'); g.addColorStop(1, 'rgba(4,10,18,1)'); v.fillStyle = g; v.fillRect(0, 0, W, H); for (let k = 0; k < 5; k++) { const [n, x] = mk(270, 480), id = x.createImageData(270, 480), R = RNG(900 + k); for (let i = 0; i < id.data.length; i += 4) { const q = R() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = q; id.data[i + 3] = 255; } x.putImageData(id, 0, 0); GR.push(n); } }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = vig; c.drawImage(VIG, 0, 0); c.globalAlpha = grain; c.globalCompositeOperation = 'overlay'; c.drawImage(GR[Math.floor(t * 12) % 5], 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
// one-word captions; the last word of each sentence turns gold
function caption(c, w) { if (!w) return; const last = /[.!?]$/.test(w.w) && !/\.\.\.$/.test(w.w); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = '800 88px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 24; c.strokeStyle = '#12222E'; c.strokeText(w.w, W / 2, 1385); c.fillStyle = last ? '#FFCB47' : '#FFFFFF'; c.fillText(w.w, W / 2, 1385); c.restore(); }
// ---------- jointed limbs: fixed bone lengths, a real elbow/knee, tapered sleeve, shoulder that melts into the torso ----------
function bones(a, h, l1, l2, dir) {
  const dx = h[0] - a[0], dy = h[1] - a[1], d = Math.max(1, Math.hypot(dx, dy)), k = Math.max(1, d / (l1 + l2 - .5)); l1 *= k; l2 *= k; const dd = Math.max(d, Math.abs(l1 - l2) + 1), x = (dd * dd + l1 * l1 - l2 * l2) / (2 * dd), q = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * dir, u = [dx / d, dy / d];
  return [a[0] + u[0] * x - u[1] * q, a[1] + u[1] * x + u[0] * q];
}
// side = +1 screen-right limb, -1 screen-left limb. The outer edge wraps over the shoulder; the inner edge starts at the armpit (o.inner), so there is no ring at the joint.
function tube(c, a, e, b, w, col, sh, ol, side, o = {}) {
  const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], r = o.round || .5, m1 = mix(a, e, 1 - r), m2 = mix(e, b, r), C = [];
  for (let i = 0; i < 8; i++) C.push(mix(a, m1, i / 8)); for (let i = 0; i <= 10; i++) { const t = i / 10; C.push(mix(mix(m1, e, t), mix(e, m2, t), t)); } for (let i = 1; i <= 8; i++) C.push(mix(m2, b, i / 8));
  const n = C.length, HW = C.map((_, i) => { const t = i / (n - 1); return (t < .5 ? lerp(w[0], w[1], io(t * 2)) : lerp(w[1], w[2], io(t * 2 - 1))) / 2; }), E = [[], []];
  C.forEach((p, i) => { const q0 = C[Math.max(0, i - 1)], q1 = C[Math.min(n - 1, i + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, d = [(q1[0] - q0[0]) / l, (q1[1] - q0[1]) / l]; for (const s of [0, 1]) { const g = (s ? -1 : 1) * side, x = p[0] + d[1] * g * HW[i], y = p[1] - d[0] * g * HW[i]; if (C.every((z, j) => Math.hypot(z[0] - x, z[1] - y) > HW[j] * .9)) E[s].push([x, y, i / (n - 1)]); } });
  const f = new Path2D(); E[0].forEach((p, i) => i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1])); [...E[1]].reverse().forEach(p => f.lineTo(p[0], p[1])); f.closePath(); const cap = new Path2D(); cap.arc(a[0], a[1], HW[0], 0, 7);
  c.fillStyle = K(col); c.fill(f); if (!o.nocap) c.fill(cap);
  if (sh) { c.save(); c.clip(f); const inv = new Path2D(); inv.rect(-4000, -4000, 8000, 8000); inv.addPath(f, new DOMMatrix().translate(-w[1] * .24, -3)); c.fillStyle = K(sh); c.fill(inv, 'evenodd'); c.restore(); if (!o.nocap) { for (const q of [f, cap]) { c.save(); c.clip(q); const k0 = K(col); c.fillStyle = rgrad(c, a[0], a[1], HW[0] * 3.6, k0, k0, k0, rgba(k0, 0)); c.fillRect(a[0] - 200, a[1] - 200, 400, 400); c.restore(); } } }
  const d = [C[1][0] - C[0][0], C[1][1] - C[0][1]], an = Math.atan2(-d[0] * side, d[1] * side), out = new Path2D(); if (!o.nocap) out.arc(a[0], a[1], HW[0], an - side * (o.wrap === undefined ? 1.15 : o.wrap), an, side < 0); E[0].forEach((p, i) => (i || !o.nocap) ? out.lineTo(p[0], p[1]) : out.moveTo(p[0], p[1]));
  const inn = new Path2D(); let st = 0; for (const p of E[1]) if (p[2] >= (o.inner === undefined ? .2 : o.inner)) { st ? inn.lineTo(p[0], p[1]) : inn.moveTo(p[0], p[1]); st = 1; }
  c.lineWidth = OL(ol) * 1.5; c.strokeStyle = inkC(); c.lineCap = c.lineJoin = 'round'; c.stroke(out); c.stroke(inn);
}
