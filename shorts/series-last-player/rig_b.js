// The Last Player Online — Part 2-5 characters. Extends window.Rig (load after rig.js):
// Lumenvale (Player Two), six unfinished villagers, and the proud horse with two legs.
// Every animation is a pure function of t. One "sweep" shader patch drives reveal/finish and survives Rig.dissolve().
(function () {
  const T = THREE, R = window.Rig, PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const num = v => v === true ? 1 : (+v || 0);
  const mod = (x, m) => ((x % m) + m) % m;
  const rng = s => { let r = s % 2147483646 + 1; return () => (r = (r * 48271) % 2147483647) / 2147483647; };

  // ---------- helpers (same conventions as rig.js: hex colours are converted to linear) ----------
  const cache = {}, once = (k, f) => cache[k] || (cache[k] = f());
  const lin = m => { m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); return m; };
  const M = (color, o = {}) => once('m' + color + JSON.stringify(o), () => lin(new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.6 }, o))));
  const cloth = c => M(c, { roughness: 0.82 });
  const glow = (color, k = 2) => once('g' + color + k, () => { const m = lin(new T.MeshBasicMaterial({ color })); m.color.multiplyScalar(k); return m; });
  const ball = (r, a = 16, b = 12) => once('b' + [r, a, b], () => new T.SphereGeometry(r, a, b));
  const cyl = (a, b, h, n = 16) => once('c' + [a, b, h, n], () => new T.CylinderGeometry(a, b, h, n));
  const cone = (r, h, n = 12) => once('k' + [r, h, n], () => new T.ConeGeometry(r, h, n));
  const torus = (Rr, r, arc = PI * 2, a = 8, b = 24) => once('t' + [Rr, r, arc, a, b], () => new T.TorusGeometry(Rr, r, a, b, arc));
  const octa = () => once('o', () => new T.OctahedronGeometry(1));
  function tbox(wt, dt, wb, db, h, r = 0.08, seg = 4) { // tapered soft box
    return once('x' + [wt, dt, wb, db, h, r, seg], () => { const W = Math.max(wt, wb), D = Math.max(dt, db), g = sbox(W, h, D, r, seg).clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = clamp(p.getY(i) / h + 0.5); p.setX(i, p.getX(i) * lerp(wb, wt, u) / W); p.setZ(i, p.getZ(i) * lerp(db, dt, u) / D); } return g; });
  }
  function put(par, g, m, p = [0, 0, 0], rot, sc) { const o = mesh(g, m, ...p); if (rot) o.rotation.set(...rot); if (sc) typeof sc === 'number' ? o.scale.setScalar(sc) : o.scale.set(...sc); par.add(o); return o; }
  function grp(par, x = 0, y = 0, z = 0) { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; }
  function horn(pts, sides = 8, n = 12) { // tapered tube along [[x,y,z,r],...]
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), F = curve.computeFrenetFrames(n), P = [], U = [], I = [];
    for (let i = 0; i <= n; i++) { const u = i / n, c = curve.getPoint(u), s = u * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(s)), r = lerp(pts[j][3], pts[j + 1][3], s - j); for (let k = 0; k <= sides; k++) { const a = k / sides * PI * 2, q = c.clone().addScaledVector(F.normals[i], Math.cos(a) * r).addScaledVector(F.binormals[i], Math.sin(a) * r); P.push(q.x, q.y, q.z); U.push(k / sides, u); } }
    for (let i = 0; i < n; i++) for (let k = 0; k < sides; k++) { const a = i * (sides + 1) + k, b = a + sides + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
  function ctex(cv) { const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
  function bake(root) { // merge static meshes sharing a parent and a material
    const gs = []; root.traverse(o => { if (!o.isMesh) gs.push(o); });
    gs.forEach(g => {
      const by = new Map(); g.children.forEach(c => { if (c.isMesh && !c.userData.keep && !c.isInstancedMesh && !Array.isArray(c.material) && !c.children.length) { const k = c.material.uuid; if (!by.has(k)) by.set(k, []); by.get(k).push(c); } });
      by.forEach(list => {
        if (list.length < 2) return; const P = [], N = [], U = [], I = [], nm = new T.Matrix3(), v = new T.Vector3(); let base = 0;
        list.forEach(c => { c.updateMatrix(); nm.getNormalMatrix(c.matrix); const a = c.geometry.attributes, n = a.position.count, ix = c.geometry.index, m = ix ? ix.count : n, flip = c.matrix.determinant() < 0;
          for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(c.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); a.uv ? U.push(a.uv.getX(i), a.uv.getY(i)) : U.push(0, 0); }
          for (let i = 0; i < m; i += 3) { const q = [0, 1, 2].map(j => (ix ? ix.getX(i + j) : i + j) + base); flip ? I.push(q[0], q[2], q[1]) : I.push(...q); } base += n; g.remove(c); });
        const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); bg.setIndex(I); g.add(mesh(bg, list[0].material));
      });
    });
  }
  function ikQuat(sh, a, b, target, pole) { // two-bone IK: returns shoulder quaternion and elbow angle
    const v = new T.Vector3(...target).sub(sh), d = clamp(v.length(), Math.abs(a - b) + 0.02, a + b - 0.004), dir = v.normalize(), q = new T.Vector3(...pole); q.addScaledVector(dir, -q.dot(dir)).normalize();
    const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), U = dir.clone().multiplyScalar(ca).addScaledVector(q, Math.sqrt(1 - ca * ca)), W = dir.clone().multiplyScalar(d).addScaledVector(U, -a).normalize(), z = W.clone().addScaledVector(U, -W.dot(U));
    if (z.lengthSq() < 1e-8) z.copy(q).negate(); z.normalize(); const y = U.clone().negate();
    return [new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)), -Math.acos(clamp(U.dot(W), -1, 1))];
  }

  // ---------- the sweep shader ----------
  // modes: blank = grey blockout beyond the line, real material behind it; face = blank plus construction lines;
  //        extra = exists only behind the line; shell = exists only beyond it; sky / skyface = Lumenvale's night-sky skin.
  const makeUni = (root, o = {}) => ({ swRoot: { value: root.matrixWorld }, swF: { value: 0 }, swAx: { value: new T.Vector3(...(o.axis || [0, 1, 0])) }, swJ: { value: o.jitter || 0.1 }, swCell: { value: o.cell || 0.1 }, swOn: { value: 0 }, swC: { value: new T.Vector3(...(o.line || [2.6, 1.7, 0.7])) }, swT: { value: 0 }, swTalk: { value: 0 } });
  const HEAD = `varying vec3 vSw, vSwL, vSwN; uniform float swF, swJ, swCell, swOn, swT, swTalk; uniform vec3 swAx, swC;
float swH(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973) + 0.17); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 swNoise(vec3 p){ return vec3(sin(p.x*3.1 + sin(p.y*2.3 + swT*0.22)*1.4 + p.z*1.7), sin(p.y*2.7 - swT*0.17 + sin(p.z*3.3 + p.x*2.1)*1.2), sin(p.x*4.3 - p.y*3.7 + swT*0.12)); }
float swStars(vec3 p, float s, float r, float dens){ vec3 q = p*s + vec3(sin(swT*0.07)*0.6, -swT*0.05, swT*0.03), c = floor(q), f = fract(q) - 0.5; float h = swH(c); vec3 o = (vec3(h, fract(h*17.3), fract(h*71.7)) - 0.5)*0.55; vec3 a = abs(f - o); float tw = 0.55 + 0.45*sin(swT*(1.4 + h*2.6) + h*40.0); return step(1.0 - dens, fract(h*113.1)) * smoothstep(r, r*0.25, a.x + a.y + a.z) * tw; }
`;
  function sweep(m, uni, mode) {
    const sky = mode === 'sky' || mode === 'skyface', blank = mode === 'blank' || mode === 'face'; let next = null, nextKey = null;
    const mine = s => {
      Object.assign(s.uniforms, uni);
      s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vSw, vSwL, vSwN; uniform mat4 swRoot;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vec4 swP = vec4(transformed, 1.0); vSwL = position; vSwN = normal;\n #ifdef USE_INSTANCING\n swP = instanceMatrix * swP;\n #endif\n vSw = (inverse(swRoot) * modelMatrix * swP).xyz;');
      let f = s.fragmentShader.replace('void main() {', HEAD + 'void main() {\n float swD = dot(vSw, swAx) + (swH(floor(vSw / swCell + 0.31)) - 0.5) * swJ - swF;' + (mode === 'extra' || sky ? ' if (swD > 0.0) discard;' : mode === 'shell' ? ' if (swD < 0.0) discard;' : ''));
      if (blank) f = f.replace('#include <color_fragment>', `#include <color_fragment>
 float swG = step(0.0, swD); vec3 swQ = abs(fract(vSwL / 0.24 + 0.02) - 0.5), swW = step(abs(vSwN), vec3(0.7)); swQ *= swW;
 float swL = smoothstep(0.455, 0.485, max(swQ.x, max(swQ.y, swQ.z))); vec3 swGrey = mix(vec3(0.36, 0.375, 0.41), vec3(0.20, 0.215, 0.26), swL * 0.75);
 ${mode === 'face' ? 'swGrey = vec3(0.40, 0.415, 0.45); vec2 swU = vUv - vec2(0.5, 0.52); float swX = smoothstep(0.009, 0.004, abs(swU.x)) + smoothstep(0.009, 0.004, abs(swU.y + 0.03 * cos(swU.x * 3.0))); swX *= step(length(swU), 0.36); float swR = abs(length(swU * vec2(1.12, 0.95)) - 0.36); swX += smoothstep(0.009, 0.004, swR); float swM = vUv.y - 0.27 - swTalk * 0.045 * sin(vUv.x * 60.0 + swT * 26.0) * smoothstep(0.2, 0.0, abs(swU.x)); swGrey = mix(swGrey, vec3(0.17, 0.19, 0.25), clamp(swX, 0.0, 1.0) * 0.8); float swV = smoothstep(0.018, 0.006, abs(swM)) * step(abs(swU.x), 0.19) * min(1.0, swTalk * 3.0); swGrey = mix(swGrey, vec3(0.05, 0.07, 0.12), swV);' : ''}
 diffuseColor.rgb = mix(diffuseColor.rgb, swGrey, swG);`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= 1.0 - swG;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor *= 1.0 - swG; roughnessFactor = mix(roughnessFactor, 0.92, swG);');
      if (sky) f = f.replace('#include <color_fragment>', `#include <color_fragment>
 float swA = ${mode === 'skyface' ? 'diffuseColor.a' : '0.0'}, swY = clamp(vSw.y / 3.1, 0.0, 1.0); vec3 swN = swNoise(vSwL * 1.5 + vec3(0.0, vSw.y * 0.6, 0.0));
 vec3 swS = mix(vec3(0.004, 0.115, 0.150), vec3(0.010, 0.030, 0.175), smoothstep(0.05, 0.50, swY)); swS = mix(swS, vec3(0.042, 0.018, 0.200), smoothstep(0.50, 1.0, swY));
 swS += vec3(0.0, 0.085, 0.10) * smoothstep(0.1, 1.0, swN.x * 0.6 + swN.y * 0.5) + vec3(0.13, 0.012, 0.11) * smoothstep(0.25, 1.1, swN.z * 0.5 - swN.x * 0.6);
 vec3 swFace = diffuseColor.rgb; diffuseColor = vec4(mix(swS, swFace * 0.55, swA), 1.0);
 float swSt = swStars(vSwL, 4.6, 0.24, 0.62) + 0.7 * swStars(vSwL + 3.7, 8.0, 0.22, 0.55);`).replace('#include <output_fragment>', ` float swFr = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);
 outgoingLight += mix(swS * 0.75 + vec3(2.0, 2.4, 2.6) * swSt + vec3(0.04, 0.42, 0.52) * swFr, swFace * 0.46, swA);
#include <output_fragment>`);
      f = f.replace('#include <output_fragment>', ' outgoingLight += swC * swOn * exp(-abs(swD) * 26.0);\n#include <output_fragment>');
      s.fragmentShader = f;
    };
    // Rig.dissolve() clones materials and assigns onBeforeCompile: compose with it instead of being replaced.
    Object.defineProperty(m, 'onBeforeCompile', { configurable: true, get: () => function (s, r) { mine(s); if (next) next(s, r); }, set: f => { next = f; } });
    Object.defineProperty(m, 'customProgramCacheKey', { configurable: true, get: () => () => 'lpSweep' + mode + (nextKey ? nextKey() : ''), set: f => { nextKey = f; } });
    m.clone = function () { return sweep(Object.getPrototypeOf(m).clone.call(m), uni, mode); };
    return m;
  }
  // Give every mesh under root its own patched material. A group with userData.sw = mode overrides the default for its subtree.
  function patchAll(root, uni, base, special) {
    const seen = new Map(); root.traverse(o => {
      if (!o.isMesh) return; let mode = base; for (let p = o; p; p = p.parent) { if (p.userData.sw) { mode = p.userData.sw; break; } if (p === root) break; }
      if (mode === 'none') return;
      const one = m => { const md = (special && special(m)) || mode, k = m.uuid + md; if (!seen.has(k)) seen.set(k, sweep(m.clone(), uni, md)); return seen.get(k); };
      o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); o.userData.mode = mode;
    });
  }
  // square sparks that ride on the sweep line. Uses its own seeded points.
  function makeSparks(root, n, color, seed) { const s = new T.InstancedMesh(once('unit', () => new T.BoxGeometry(1, 1, 1)), glow(color, 2.2), n), r = rng(seed); s.frustumCulled = false; s.castShadow = s.receiveShadow = false; s.visible = false; root.add(s); s.userData.pts = Array.from({ length: n }, () => [r() * PI * 2, r(), r(), r()]); return s; }
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
  function setI(im, i, x, y, z, s, rot = 0) { _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rot, rot * 1.3, 0)), _s.setScalar(s)); im.setMatrixAt(i, _m); }
  function runSparks(s, t, y, k, rad) { s.visible = k > 0.01 && k < 0.995; if (!s.visible) return; const env = Math.min(1, k * 12, (1 - k) * 12); s.userData.pts.forEach(([a, b, c, d], i) => { const q = mod(t * (0.7 + c * 0.6) + b, 1), rr = rad * (0.85 + d * 0.5 + q * 0.25), an = a + t * 0.5; setI(s, i, Math.cos(an) * rr, y + (q - 0.25) * 0.75, Math.sin(an) * rr * 0.8, (0.03 + c * 0.05) * Math.sin(q * PI) * env, q * 4 + a); }); s.instanceMatrix.needsUpdate = true; }

  // ================= LUMENVALE (Player Two) =================
  // expr: neutral shy sad smile hopeful teary (plus awe). Eyes stay the rounded squares of the mystery silhouette.
  function paintLumen(cv, e, blink, look, talk, ph) {
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 256, 256);
    const line = (w, col, f) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x - w, y - h, w * 2, h * 2, Math.min(r, w, h)); };
    // moonlit face, melting into the night around it
    const face = g.createRadialGradient(128, 146, 20, 128, 142, 128); face.addColorStop(0, '#fffaf0'); face.addColorStop(0.5, '#e2fbf4'); face.addColorStop(0.8, '#a4e9ea'); face.addColorStop(1, '#6fc4e6');
    g.save(); g.shadowColor = 'rgba(110,215,235,0.95)'; g.shadowBlur = 34; g.fillStyle = face; g.beginPath(); g.roundRect(24, 40, 208, 194, 84); g.fill(); g.restore();
    const low = e === 'sad' || e === 'teary', shy = e === 'shy', wide = e === 'hopeful' || e === 'awe';
    const bl = shy ? 0.5 : low ? 0.4 : 0.3; [54, 202].forEach(x => { const c = g.createRadialGradient(x, 178, 2, x, 178, 25); c.addColorStop(0, `rgba(255,96,160,${bl + 0.2})`); c.addColorStop(1, 'rgba(255,120,170,0)'); g.fillStyle = c; g.fillRect(x - 28, 150, 56, 56); });
    if (shy) [54, 202].forEach(x => [-8, 0, 8].forEach(d => line(2.6, 'rgba(235,70,140,0.6)', () => { g.moveTo(x + d + 3, 172); g.lineTo(x + d - 3, 183); })));
    const ink = '#16124a', lx = clamp(look[0], -1.3, 1.3) * 9, ly = clamp(look[1], -1.3, 1.3) * 9;
    [82, 174].forEach((x0, i) => {
      const s = i ? 1 : -1, x = x0 + lx, y = 132 + ly, W = wide ? 25 : 23, H = (wide ? 33 : shy ? 29 : low ? 28 : 30);
      if (e === 'smile' && !talk) line(8.5, ink, () => { g.moveTo(x - 22, y + 9); g.quadraticCurveTo(x, y - 25, x + 22, y + 9); });
      else if (blink > 0.75) line(8, ink, () => { g.moveTo(x - 20, y + 5); g.quadraticCurveTo(x, y + 16, x + 20, y + 5); });
      else {
        const h = H * (1 - blink * 0.85); g.save(); rr(x, y, W, h, 17); g.fillStyle = ink; g.fill(); g.clip();
        const ir = g.createLinearGradient(0, y - h * 0.25, 0, y + h); ir.addColorStop(0, 'rgba(40,60,170,0)'); ir.addColorStop(0.55, '#1f8fc8'); ir.addColorStop(1, '#7ffaf0'); g.fillStyle = ir; g.fillRect(x - 40, y - 40, 80, 80);
        g.fillStyle = '#fff'; const big = low || wide ? 1.2 : 1; rr(x - 7, y - h * 0.4, 7.5 * big, 8.5 * big, 5); g.fill(); g.globalAlpha = 0.9; rr(x + 9, y + h * 0.32, 4 * big, 4 * big, 2.5); g.fill();
        [[3, 0.02, 2], [-11, 0.42, 1.8], [12, -0.42, 1.8], [-2, 0.66, 1.5]].forEach(([dx, dy, q]) => { g.globalAlpha = 0.85; g.save(); g.translate(x + dx, y + dy * h); g.rotate(PI / 4); g.fillRect(-q, -q, q * 2, q * 2); g.restore(); }); g.globalAlpha = 1;
        if (low) { g.fillStyle = 'rgba(190,240,255,0.88)'; g.beginPath(); g.ellipse(x, y + h * 1.1, W * 1.1, h * (e === 'teary' ? 0.5 : 0.3) + Math.sin(ph * 6.283) * 1.5, 0, 0, 7); g.fill(); }
        g.restore();
        if (shy || low) { g.fillStyle = '#e6fbf4'; g.beginPath(); g.moveTo(x - s * 32, y - h * (low ? 1.05 : 1.04)); g.lineTo(x + s * 32, y - h * (low ? 0.5 : 0.56)); g.lineTo(x + s * 32, y - h - 9); g.lineTo(x - s * 32, y - h - 9); g.fill(); line(6, ink, () => { g.moveTo(x - s * 19, y - h * 0.94); g.quadraticCurveTo(x + s * 8, y - h * (low ? 0.78 : 0.88), x + s * 25, y - h * (low ? 0.48 : 0.52)); }); }
        else line(5.5, ink, () => { g.moveTo(x - s * 12, y - h * 1.0); g.quadraticCurveTo(x + s * 14, y - h * 1.08, x + s * 26, y - h * 0.55); });
        line(4.5, ink, () => { g.moveTo(x + s * 23, y - h * 0.5); g.lineTo(x + s * 31, y - h * 0.72); });
      }
      const by = 86 + ly * 0.5, X = x0 + lx * 0.4; line(6.5, 'rgba(226,92,170,0.9)', () => { if (low || shy) { g.moveTo(X - s * 15, by - 5); g.quadraticCurveTo(X, by - 4, X + s * 17, by + 7); } else if (wide) { g.moveTo(X - s * 16, by - 8); g.quadraticCurveTo(X, by - 13, X + s * 16, by - 2); } else { g.moveTo(X - 16, by + 2); g.quadraticCurveTo(X, by - 7, X + 16, by + 2); } });
      if (e === 'teary') { const p = mod(ph + i * 0.45, 1), xx = x0 + s * 12; line(8, 'rgba(120,205,250,0.6)', () => { g.moveTo(xx, 164); g.quadraticCurveTo(xx + s * 7, 192, xx + s * 4, 226); }); const y1 = 170 + p * 52; g.fillStyle = '#5fc6f5'; g.beginPath(); g.moveTo(xx + s * 4, y1 - 14); g.quadraticCurveTo(xx + s * 4 + 13, y1 + 6, xx + s * 4, y1 + 9); g.quadraticCurveTo(xx + s * 4 - 13, y1 + 6, xx + s * 4, y1 - 14); g.fill(); g.fillStyle = '#fff'; rr(xx + s * 4 - 2, y1 + 1, 2.2, 3, 2); g.fill(); }
    });
    const X = 128 + lx * 0.4, my = 192 + ly * 0.3;
    if (talk > 0.06) { const w = low || shy ? 12 : 16, h = 4 + talk * 19; g.save(); g.beginPath(); g.moveTo(X - w, my - 5); g.quadraticCurveTo(X, my - 9, X + w, my - 5); g.quadraticCurveTo(X + w, my + h, X, my + h); g.quadraticCurveTo(X - w, my + h, X - w, my - 5); g.fillStyle = '#4a1c5c'; g.fill(); g.clip(); g.fillStyle = '#ff86b8'; g.beginPath(); g.ellipse(X, my + h, w * 0.65, h * 0.45, 0, 0, 7); g.fill(); g.restore(); }
    else if (e === 'smile') { g.beginPath(); g.moveTo(X - 19, my - 7); g.quadraticCurveTo(X, my - 3, X + 19, my - 7); g.quadraticCurveTo(X + 14, my + 14, X, my + 14); g.quadraticCurveTo(X - 14, my + 14, X - 19, my - 7); g.fillStyle = '#4a1c5c'; g.fill(); g.fillStyle = '#ff86b8'; g.beginPath(); g.ellipse(X, my + 9, 8, 4, 0, 0, 7); g.fill(); }
    else if (e === 'hopeful') line(6, ink, () => { g.moveTo(X - 13, my - 4); g.quadraticCurveTo(X, my + 11, X + 13, my - 4); });
    else if (e === 'awe') { g.fillStyle = '#4a1c5c'; g.beginPath(); g.ellipse(X, my + 1, 8, 10, 0, 0, 7); g.fill(); }
    else if (shy) line(6, ink, () => { g.moveTo(X - 12, my); g.quadraticCurveTo(X - 6, my + 7, X, my); g.quadraticCurveTo(X + 6, my - 6, X + 12, my - 1); });
    else if (e === 'sad') line(6, ink, () => { g.moveTo(X - 12, my + 4); g.quadraticCurveTo(X, my - 8, X + 12, my + 4); });
    else if (e === 'teary') line(6, ink, () => { g.moveTo(X - 15, my + 4); g.quadraticCurveTo(X - 9, my - 7, X - 2, my - 1); g.quadraticCurveTo(X + 5, my + 4, X + 9, my - 3); g.quadraticCurveTo(X + 13, my - 5, X + 15, my + 3); });
    else line(6, ink, () => { g.moveTo(X - 9, my - 1); g.quadraticCurveTo(X, my + 6, X + 9, my - 1); });
  }

  const GRASS = '#3fae7c', GRASS2 = '#58c98a', ROCK = '#6a5a9c', WALL = '#fff1d4';
  const winG = () => glow('#ffc255', 2.6), pinkC = () => M('#ff74c4', { roughness: 0.18, emissive: '#f0379f', emissiveIntensity: 0.85, flatShading: true }), pinkL = () => M('#ffc0ea', { roughness: 0.15, emissive: '#ff7ccb', emissiveIntensity: 0.8, flatShading: true });
  function house(par, p, s, roof, ry = 0) { const g = grp(par, ...p); g.scale.setScalar(s); g.rotation.y = ry; put(g, sbox(1, 0.8, 0.9, 0.06), M(WALL), [0, 0.4, 0]); put(g, cone(0.86, 0.75, 4), M(roof, { roughness: 0.7, flatShading: true }), [0, 1.14, 0], [0, PI / 4, 0]); put(g, sbox(0.3, 0.36, 0.06, 0.02), winG(), [-0.2, 0.42, 0.45]); put(g, sbox(0.2, 0.2, 0.06, 0.02), winG(), [0.25, 0.5, 0.45]); put(g, sbox(0.05, 0.3, 0.36, 0.02), winG(), [0.49, 0.42, 0]); put(g, sbox(0.05, 0.3, 0.36, 0.02), winG(), [-0.49, 0.42, 0]); put(g, sbox(0.16, 0.4, 0.16, 0.02), M('#8a6fa8'), [0.3, 1.2, -0.1]); return g; }
  function tree(par, p, s, c = '#2f9c86') { const g = grp(par, ...p); g.scale.setScalar(s); put(g, cyl(0.09, 0.12, 0.5, 6), M('#7a5570'), [0, 0.25, 0]); put(g, ball(0.38, 8, 6), M(c, { flatShading: true }), [0, 0.72, 0]); put(g, ball(0.25, 8, 6), M(GRASS2, { flatShading: true }), [0.12, 1.0, 0.05]); return g; }
  function isle(par, r, kind) { // floating island: grass top, rock point below, one landmark
    const g = grp(par); put(g, cyl(r, r * 0.92, r * 0.34, 9), M(GRASS, { flatShading: true }), [0, -r * 0.17, 0]); put(g, cone(r * 0.9, r * 1.25, 7), M(ROCK, { flatShading: true, roughness: 0.9 }), [0, -r * 0.95, 0], [PI, 0.4, 0]); put(g, cone(r * 0.32, r * 0.7, 5), M(ROCK, { flatShading: true, roughness: 0.9 }), [r * 0.45, -r * 0.6, r * 0.1], [PI, 0, 0]);
    if (kind === 0) { house(g, [-r * 0.2, 0, 0], r * 0.78, '#e2607c', 0.2); tree(g, [r * 0.6, 0, -r * 0.05], r * 0.62); }
    else if (kind === 1) { put(g, octa(), pinkC(), [0, r * 0.62, 0], null, [r * 0.3, r * 0.72, r * 0.3]); put(g, octa(), pinkL(), [r * 0.38, r * 0.3, r * 0.1], [0, 0, -0.4], [r * 0.16, r * 0.4, r * 0.16]); put(g, octa(), pinkL(), [-r * 0.4, r * 0.26, 0], [0, 0, 0.45], [r * 0.14, r * 0.34, r * 0.14]); }
    else { put(g, cyl(r * 0.26, r * 0.32, r * 1.0, 8), M('#8f7fd0', { flatShading: true }), [0, r * 0.5, 0]); put(g, cone(r * 0.42, r * 0.6, 8), M('#e6a51f', { flatShading: true }), [0, r * 1.28, 0]); put(g, sbox(r * 0.16, r * 0.26, r * 0.1, 0.004), winG(), [0, r * 0.62, r * 0.28]); tree(g, [-r * 0.58, 0, r * 0.1], r * 0.5); tree(g, [r * 0.55, 0, 0], r * 0.42, '#3f8fb0'); }
    return g;
  }
  function makeLumen() {
    const root = new T.Group(), u = root.userData; Object.assign(u, { kind: 'lumen', isCharacter: true, height: 3.45, name: 'Lumenvale' });
    const uni = makeUni(root, { jitter: 0.34, cell: 0.13, line: [0.7, 2.6, 2.9] }); u.uni = uni;
    // the shell: exactly the avatar and eyes that stood in the doorway at the end of Part 1
    const sh = R.makeAvatar(R.folk(4)); root.add(sh); u.shell = sh; u.shellMeshes = [];
    const dark = sweep(new T.MeshBasicMaterial({ color: '#05070d' }), uni, 'shell'), eyeM = new T.MeshBasicMaterial({ color: new T.Color('#8ff4ff').multiplyScalar(4) }); sweep(eyeM, uni, 'shell');
    sh.traverse(o => { if (o.isMesh) o.material = dark; }); [-1, 1].forEach(s => { const e = new T.Mesh(new T.BoxGeometry(0.16, 0.2, 0.05), eyeM); e.position.set(s * 0.22, 0.05, 0.72); sh.userData.head.add(e); }); sh.traverse(o => { if (o.isMesh) u.shellMeshes.push(o); });
    // the world shaped like a child
    const skyM = M('#1c2a78', { roughness: 0.42 }), Lx = {};
    const c = { id: 'lumen', name: 'Lumenvale', skin: '#1c2a78', hair: '#ff74c4', hairStyle: 'none', top: '#1c2a78', rib: '#8fe6ee', bottom: '#1c2a79', shoe: '#1c2a7a', sole: '#b8fff4', leg: 0.92, torso: 0.9, w: 0.88, d: 1.0, armW: 0.86, headS: 1.25,
      extra(b) {
        const ex = p => { const g = grp(p); return g; };
        const sk = grp(b.hips); put(sk, tbox(0.9, 0.6, 1.16, 0.96, 0.5, 0.12, 5), skyM, [0, -0.2, 0]); // bell of night sky over the legs
        // a meadow around the waist: mounds, houses with lit windows, trees, waterfalls
        const md = ex(b.hips); Lx.md = md; const N = 22, r = rng(12);
        for (let i = 0; i < N; i++) { const a = i / N * PI * 2, w = 0.22 + r() * 0.12; put(md, sbox(w, 0.13 + r() * 0.12, w, 0.055, 5), M(i % 3 ? GRASS : GRASS2, { roughness: 0.8 }), [Math.sin(a) * 0.5, 0.0 + r() * 0.03, Math.cos(a) * 0.4 + 0.01], [0, a + r(), 0]); }
        [[-0.16, 0.2, '#e2607c', 0.1], [0.22, 0.16, '#e6a51f', -0.2], [0.56, 0.145, '#8f6fe0', 0.35], [-0.6, 0.155, '#3f9fd0', -0.4], [2.7, 0.15, '#e2607c', 2.8], [3.4, 0.13, '#e6a51f', 3.4]].forEach(([a, s, col, ry]) => house(md, [Math.sin(a) * 0.56, 0.1, Math.cos(a) * 0.46], s, col, ry));
        [[0.03, 0.17], [0.37, 0.15], [-0.36, 0.19], [-0.8, 0.17], [0.8, 0.18], [3.05, 0.2], [2.3, 0.18], [3.9, 0.18]].forEach(([a, s], i) => tree(md, [Math.sin(a) * 0.57, 0.09, Math.cos(a) * 0.45], s, i % 2 ? '#2f9c86' : '#3f8fb0'));
        const fc = canvas(16, 64), fg = fc.getContext('2d'); fg.fillStyle = '#79e6f5'; fg.fillRect(0, 0, 16, 64); const fr = rng(5); for (let i = 0; i < 34; i++) { fg.fillStyle = i % 2 ? '#e8ffff' : '#45bfe0'; fg.fillRect(fr() * 16 | 0, fr() * 64 | 0, 2, 8 + fr() * 14); } const ft = ctex(fc); ft.wrapS = ft.wrapT = T.RepeatWrapping; u.fallTex = ft;
        const fm = lin(new T.MeshBasicMaterial({ map: ft })); fm.color.multiplyScalar(1.15); [[0.34, 0.085], [-0.3, 0.06], [2.9, 0.09]].forEach(([a, w]) => { const f = put(md, sbox(w, 0.42, 0.035, 0.012), fm, [Math.sin(a) * 0.63, -0.2, Math.cos(a) * 0.535], [Math.cos(a) * -0.2, 0, Math.sin(a) * 0.2]); f.rotation.y = a > 2 ? PI : 0; });
        // crest of Lumenvale over the heart (the sprout on Kit's hoodie), made of light
        [0.08, -0.42, 0.68, -0.98, 0.95, 2.5, 3.6].forEach((a, i) => flower(md, [Math.sin(a) * 0.64, 0.07, Math.cos(a) * 0.53], 0.05, i % 2 ? '#ff9ad0' : '#ffffff'));
        const cr = ex(b.chest); [[0, 0], [0, 1], [-1, 2], [1, 2], [-2, 3], [2, 3], [-1, 3], [1, 3]].forEach(([x, y]) => put(cr, sbox(0.047, 0.047, 0.03, 0.004), glow('#ffdf8a', 2.0), [x * 0.05, 0.44 + y * 0.05, b.D / 2 + 0.01]));
        // cloud collar
        const cl = ex(b.chest), cm = M('#dff6ff', { roughness: 0.95, emissive: '#6fb8e8', emissiveIntensity: 0.35 }); for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2, q = 0.14 + (i * 7 % 4) * 0.016; put(cl, ball(q, 12, 9), cm, [Math.sin(a) * 0.36, b.TH + 0.0 + (i % 2) * 0.03, Math.cos(a) * 0.29], null, [1.15, 0.8, 1]); }
        // shoulder island with a cottage, and moss cuffs with a tiny lantern
        const si = isle(b.arms[0], 0.17, 0); si.position.set(-0.04, 0.24, 0); si.rotation.y = 0.25; Lx.shoulder = si;
        const s2 = grp(b.arms[1], 0.03, 0.13, 0); [[0, 0, 0, 0.2], [0.09, -0.02, 0.09, 0.14], [-0.08, -0.01, 0.08, 0.15]].forEach(([x, y, z, w]) => put(s2, sbox(w, 0.09, w, 0.04, 5), M(GRASS), [x, y, z])); [[0, 0.1, 0, 0.055, 0.15, 0], [0.09, 0.06, 0.04, 0.035, 0.1, -0.4], [-0.08, 0.06, 0.05, 0.035, 0.09, 0.4]].forEach(([x, y, z, w, h, q]) => put(s2, octa(), pinkC(), [x, y, z], [0, 0, q], [w, h, w]));
        // crystal hair: a tousle of shards over the crown, a fringe, and little branches
        const hr = ex(b.head), rr = rng(21); u.hair = hr; b.u.sway.push(hr);
        const shard = (x, y, z, dx, dy, dz, w, h, m) => { const o = put(hr, octa(), m, [x, y, z], null, [w, h, w * 0.8]); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx, dy, dz).normalize()); };
        for (let i = 0; i < 46; i++) { const a = i * 2.399, q = Math.sqrt((i + 0.5) / 46), x = Math.sin(a) * q * 0.5, z = Math.cos(a) * q * 0.5 - 0.03, dn = q > 0.8 ? -0.75 : 0.4; if (z > 0.36 && Math.abs(x) < 0.4) continue; shard(x * 1.02, 0.5 - q * q * 0.05, z * 1.02, x * 2.6, dn, z * 2.6 - 0.2, 0.09 + rr() * 0.045, 0.2 + rr() * 0.1, i % 3 ? pinkC() : pinkL()); }
        [[-0.46, 0.36, 0.42, -0.5, -1, 0.1, 0.24], [-0.33, 0.43, 0.51, -0.55, -1, 0.25, 0.2], [-0.18, 0.46, 0.53, -0.5, -0.9, 0.25, 0.18], [-0.02, 0.47, 0.54, 0.35, -0.9, 0.25, 0.17], [0.14, 0.46, 0.53, 0.6, -0.9, 0.25, 0.19], [0.31, 0.43, 0.51, 0.6, -1, 0.2, 0.22], [0.46, 0.36, 0.42, 0.45, -1, 0.1, 0.24]].forEach((s, i) => shard(...s.slice(0, 6), 0.095, s[6], i % 2 ? pinkL() : pinkC()));
        [-1, 1].forEach(s => { [[0.53, 0.18, 0.2, 0.26], [0.54, 0.05, -0.05, 0.27], [0.53, 0.02, -0.3, 0.26]].forEach(([x, y, z, h], i) => shard(s * x, y, z, s * 0.35, -1, 0, 0.09, h, i % 2 ? pinkL() : pinkC())); }); for (let i = 0; i < 9; i++) shard(-0.44 + i * 0.11, 0.12 - (i % 2) * 0.16, -0.53, (i - 4) * 0.08, -1, -0.25, 0.1, 0.28, i % 2 ? pinkL() : pinkC());
        const bark = M('#c45fb4', { roughness: 0.5, emissive: '#7a1f70', emissiveIntensity: 0.5 }), tip = (x, y, z, dx, dy, s, m) => shard(x, y, z, dx, dy, 0, s * 0.42, s, m);
        u.branches = [[-0.27, 0.55, -0.02, -0.2, 0.3, 1], [0.02, 0.58, -0.12, -0.05, 0.38, -1], [-0.42, 0.45, -0.18, -0.36, 0.24, 1], [0.42, 0.46, -0.2, 0.36, 0.26, -1]].map(([x, y, z, dx, dy, s]) => { put(hr, horn([[x, y - 0.1, z, 0.05], [x + dx * 0.4, y + dy * 0.5, z, 0.036], [x + dx, y + dy, z, 0.016]], 6, 6), bark); put(hr, horn([[x + dx * 0.4, y + dy * 0.45, z, 0.028], [x + dx * 0.35 + s * 0.12, y + dy * 0.72, z + 0.02, 0.012]], 5, 4), bark); tip(x + dx * 1.05, y + dy + 0.06, z, dx, dy, 0.15, pinkL()); tip(x + dx * 0.35 + s * 0.15, y + dy * 0.72 + 0.05, z + 0.02, s * 0.5, 0.8, 0.11, pinkC()); tip(x + dx * 0.75 - s * 0.07, y + dy * 0.8, z, -s, 0.5, 0.085, pinkC()); return null; });
        // the antenna, now a stem with a little star-lamp, in the same place as in the silhouette
        const an = grp(b.head, 0.24, 0.5, -0.08); u.antenna = an; b.u.sway.push(an); put(an, horn([[0, 0, 0, 0.032], [0.03, 0.26, 0, 0.022], [0.07, 0.5, 0, 0.018]], 6, 8), M('#7fe0c8', { emissive: '#1f7a6a' })); put(an, sbox(0.13, 0.05, 0.07, 0.022), M(GRASS2), [-0.03, 0.2, 0], [0, 0, -0.5]); put(an, octa(), glow('#fff0a8', 3.0), [0.08, 0.6, 0], null, [0.09, 0.115, 0.09]); put(an, octa(), glow('#fff0a8', 3.0), [0.08, 0.6, 0], null, [0.14, 0.035, 0.035]);
      } };
    const av = R.makeAvatar(c); root.add(av); u.av = av; const a = av.userData; bake(av);
    ['hips', 'chest', 'neck', 'head', 'arms', 'fores', 'hands', 'legs', 'knees'].forEach(k => { u[k] = a[k]; });
    // own face canvas: the alpha of the drawing decides where the night sky takes over
    const fcv = canvas(512), ftx = ctex(fcv); u.faceCv = fcv; u.faceTex = ftx; const faceM = lin(new T.MeshStandardMaterial({ color: '#ffffff', map: ftx, roughness: 0.6 }));
    const skies = new Set(['#1c2a78', '#1c2a79', '#1c2a7a'].map(h => new T.Color(h).convertSRGBToLinear().getHexString()));
    av.traverse(o => { if (!o.isMesh) return; if (Array.isArray(o.material)) { o.receiveShadow = false; o.material = o.material.map(m => m.map === a.faceTex ? faceM : m); } });
    // islands in slow orbit, drifting motes
    u.orbit = [[0.17, 1, 1.25, 1.55, 0.4], [0.15, 2, 1.35, 2.35, 2.5], [0.12, 0, 1.2, 0.95, 4.5]].map(([r, k, rad, y, ph]) => { const g = isle(root, r, k); g.userData.o = [rad, y, ph]; return g; });
    bake(root); const sole = new T.Color('#b8fff4').convertSRGBToLinear().getHexString();
    patchOnly(av, uni, m => m === faceM ? 'skyface' : m.type === 'MeshStandardMaterial' && skies.has(m.color.getHexString()) && m.emissive.getHex() === 0 ? 'sky' : 'extra', m => { if (m.color.getHexString() === sole) { m.emissive.set('#58f0e0').convertSRGBToLinear(); m.emissiveIntensity = 0.7; } });
    u.orbit.forEach(g => patchAll(g, uni, 'extra'));
    u.motes = new T.InstancedMesh(octa(), glow('#d8fff8', 2.4), 16); u.motes.frustumCulled = false; u.motes.castShadow = false; root.add(u.motes); const mr = rng(8); u.motePts = Array.from({ length: 16 }, () => [mr() * PI * 2, mr(), mr(), mr()]);
    u.sparks = makeSparks(root, 36, '#8df6ff', 44); u.bodyMeshes = []; av.traverse(o => { if (o.isMesh) u.bodyMeshes.push(o); }); u.orbit.forEach(g => g.traverse(o => { if (o.isMesh) u.bodyMeshes.push(o); }));
    animateLumen(root, 0, { reveal: 0 }); return root;
  }
  function patchOnly(root, uni, modeOf, tweak) { const seen = new Map(); root.traverse(o => { if (!o.isMesh) return; const one = m => { if (!seen.has(m)) { const n = m.clone(); if (tweak) tweak(n); seen.set(m, sweep(n, uni, modeOf(m))); } return seen.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); }

  // opts: reveal 0..1, expr, talk 0..1, look [x,y], wave, reach, holdUp, walk, run, sit, crouch, tilt, nod, turn, seed, blink, noBlink,
  //       hands 'rest'|'clasp'|'heart' (default follows expr), islands false hides the orbiting islands
  function animateLumen(g, t, o = {}) {
    const u = g.userData, k = clamp(o.reveal === undefined ? 1 : +o.reveal), e = o.expr || 'neutral', sd = o.seed === undefined ? 3 : o.seed, tk = num(o.talk), shy = e === 'shy', low = e === 'sad' || e === 'teary';
    const lk = o.look || (k > 0 ? (shy ? [0.75 + Math.sin(t * 0.8 + sd) * 0.15, 0.7] : low ? [0, 0.35] : [Math.sin(t * 0.5 + sd) * 0.15, 0]) : [0, 0]);
    const uni = u.uni, F = lerp(-0.4, 4.5, k); uni.swF.value = F; uni.swOn.value = k > 0 && k < 1 ? 1 : 0; uni.swT.value = t;
    const pose = Object.assign({}, o, { seed: sd, expr: 'neutral', noBlink: true, blink: 0, talk: 0, look: [0, 0], reveal: undefined });
    const p = smooth((k - 0.1) / 0.6), hands = o.hands || (shy ? 'clasp' : e === 'hopeful' ? 'heart' : low ? 'clasp' : 'rest'), busyR = o.wave || o.reach || o.holdUp || o.point, hw = hands === 'rest' || o.run || o.cheer || o.carry || o.armsUp ? 0 : p;
    const rigs = []; if (k < 1) rigs.push(u.shell); if (k > 0) rigs.push(u.av);
    rigs.forEach(av => {
      const a = av.userData; R.animate(av, t, pose);
      // shyness lives in the whole body: chin tucked, shoulders in, toes together, a slow sway from foot to foot
      a.neck.rotation.y += lk[0] * 0.3 * p; a.neck.rotation.x += lk[1] * 0.2 * p + (low ? 0.1 : shy ? 0.08 : e === 'hopeful' ? -0.1 : 0) * p + Math.sin(t * 9) * tk * 0.018; a.neck.rotation.z += (shy ? 0.13 : e === 'hopeful' ? -0.09 : low ? 0.06 : 0) * p;
      a.chest.rotation.x += (shy || low ? 0.06 : 0) * p;
      if (shy) { const w = Math.sin(t * 1.5 + sd) * p; a.hips.rotation.y += w * 0.1; a.hips.rotation.z += w * 0.02; } if ((shy || low) && !o.walk && !o.run) a.legs.forEach((l, i) => { l.rotation.y = (i ? -1 : 1) * 0.15 * p; l.rotation.z += (i ? 1 : -1) * 0.07 * p; });
      a.arms.forEach((m, i) => { const s = i ? 1 : -1; if (!(i && busyR)) m.rotation.z += s * 0.13 * p; else if (o.holdUp) m.rotation.z += 0.42 * p; if (!hw || (i && busyR)) return; const y = hands === 'heart' ? 0.52 : 0.34, wr = Math.sin(t * 3.1 + sd) * 0.02, [q, el] = ikQuat(m.position, 0.42, 0.45, [s * 0.1 + wr, y + wr * s * 0.6, 0.55 + (hands === 'heart' ? -0.03 : 0)], [s, -0.55, -0.35]); m.quaternion.slerp(q, hw); a.fores[i].rotation.x = lerp(a.fores[i].rotation.x, el, hw); });
    });
    u.shellMeshes.forEach(m => { m.visible = k < 1; m.castShadow = k === 0; }); u.bodyMeshes.forEach(m => { m.visible = k > 0; }); 
    // tiny world: islands orbit, waterfalls run, hair chimes
    const isl = o.islands !== false; u.orbit.forEach((h, i) => { const [rad, y, ph] = h.userData.o, an = ph + t * 0.22; h.position.set(Math.sin(an) * rad, y + Math.sin(t * 1.1 + ph) * 0.07, Math.cos(an) * rad * 0.78); h.rotation.set(Math.sin(t * 0.9 + ph) * 0.06, Math.sin(t * 0.3 + ph) * 0.4, Math.cos(t * 0.8 + ph) * 0.06); h.traverse(m => { if (m.isMesh) m.visible = k > 0 && isl; }); h.scale.setScalar(smooth((k - 0.45) / 0.5) + 1e-3); });
    u.fallTex.offset.y = mod(t * 0.9, 1);
    u.motes.visible = k > 0.3; if (u.motes.visible) { u.motePts.forEach(([a, b, c, d], i) => { const q = mod(b + t * (0.05 + c * 0.05), 1), an = a + t * 0.15 * (d > 0.5 ? 1 : -1), r = 0.85 + c * 0.55; setI(u.motes, i, Math.sin(an) * r, 0.25 + q * 3.1, Math.cos(an) * r * 0.8, (0.012 + d * 0.022) * Math.sin(q * PI) * (0.65 + 0.35 * Math.sin(t * 3 + a * 5)) * smooth((k - 0.3) / 0.6)); }); u.motes.instanceMatrix.needsUpdate = true; }
    runSparks(u.sparks, t, F, k, 0.85);
    if (k > 0) {
      const bt = mod(t + sd * 1.3, 3.6), bk = o.blink !== undefined ? +o.blink : o.noBlink ? 0 : bt < 0.17 ? Math.sin(bt / 0.17 * PI) : 0, L = lk.map(v => Math.round(v * 8) / 8), B = Math.round(bk * 6) / 6, K = Math.round(tk * 6) / 6, ph = low ? Math.round(mod(t * 0.75, 1) * 12) % 12 : 0;
      const key = [e, B, L.join(), K, ph].join('|'); if (u.fkey !== key) { u.fkey = key; paintLumen(u.faceCv, e, B, L, K, ph / 12); u.faceTex.needsUpdate = true; }
    }
  }

  // ================= VILLAGERS =================
  const fin = p => { const g = grp(p); g.userData.sw = 'extra'; return g; };
  const flower = (p, pos, s, c) => { const g = grp(p, ...pos); g.scale.setScalar(s); for (let i = 0; i < 5; i++) { const a = i * PI * 0.4; put(g, ball(0.5, 8, 6), M(c), [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0], null, [1, 1, 0.5]); } put(g, ball(0.42, 8, 6), M('#ffd95a'), [0, 0, 0.18]); return g; };
  const FOLKB = [
    { // 0 Gus: round baker, tremendous moustache
      name: 'Gus', skin: '#efb48c', hair: '#c9622a', brow: '#b04f1e', browW: 13, iris: '#4a7a5a', top: '#2f8f95', rib: '#237077', bottom: '#5b4a63', shoe: '#7a4a30', leg: 0.74, torso: 0.98, w: 1.3, d: 1.5, armW: 1.12, headS: 1.2,
      extra(b) {
        put(b.chest, ball(0.62, 24, 18), cloth('#2f8f95'), [0, 0.38, 0.16], null, [1.06, 0.86, 0.94]); // belly is there from the start
        const g = fin(b.chest), ap = cloth('#fbf0d8'), ap2 = cloth('#e9d5ab'); put(g, new T.SphereGeometry(0.635, 24, 16, PI * 0.18, PI * 0.64, PI * 0.18, PI * 0.72), ap, [0, 0.38, 0.17], null, [1.07, 0.88, 0.96]);
        put(g, sbox(0.7, 0.42, 0.06, 0.03), ap, [0, 0.8, b.D / 2 + 0.035], [-0.14, 0, 0]); [-1, 1].forEach(s => put(g, sbox(0.1, 0.36, b.D + 0.12, 0.03), ap2, [s * 0.3, b.TH - 0.08, 0])); put(g, sbox(b.W * 1.05, 0.1, b.D * 1.04, 0.04), ap2, [0, 0.36, -0.02]);
        put(g, sbox(0.44, 0.25, 0.05, 0.022), ap2, [0, 0.27, 0.775], [0.12, 0, 0]); put(g, horn([[-0.02, 0.3, 0.77, 0.055], [0.04, 0.52, 0.8, 0.066], [0.09, 0.7, 0.83, 0.03]], 8, 8), M('#d9964a', { roughness: 0.8 }), [0, 0, 0]); [0.46, 0.55, 0.63].forEach((y, i) => put(g, sbox(0.1, 0.018, 0.02, 0.006), M('#f7d9a0'), [0.035 + i * 0.018, y, 0.875], [0, 0, 0.4]));
        const bow = fin(b.chest); [-1, 1].forEach(s => put(bow, sbox(0.3, 0.18, 0.08, 0.035), ap, [s * 0.17, 0.36, -b.D / 2 - 0.06], [0, 0, s * 0.35])); put(bow, sbox(0.1, 0.12, 0.12, 0.04), ap2, [0, 0.36, -b.D / 2 - 0.06]);
        const h = fin(b.head), mo = M('#cf6a2c', { roughness: 0.65 }), mo2 = M('#e58743', { roughness: 0.65 }); b.u.mo = grp(h, 0, -0.1, 0.52); [-1, 1].forEach(s => { put(b.u.mo, horn([[0, 0.0, 0.05, 0.09], [s * 0.17, 0.0, 0.08, 0.125], [s * 0.36, -0.04, 0.03, 0.1], [s * 0.5, 0.08, -0.04, 0.055], [s * 0.53, 0.19, -0.05, 0.012]], 10, 14), mo); put(b.u.mo, horn([[s * 0.05, 0.05, 0.12, 0.03], [s * 0.18, 0.05, 0.17, 0.05], [s * 0.34, 0.02, 0.11, 0.02]], 6, 8), mo2); });
        put(h, ball(0.125, 18, 14), M('#f08a6c', { roughness: 0.45 }), [0, 0.03, 0.57], null, [1.1, 0.92, 0.9]); [-1, 1].forEach(s => { [[0.54, 0.18, -0.06, 0.24], [0.55, 0.0, -0.14, 0.22], [0.5, 0.2, -0.32, 0.26]].forEach(([x, y, z, w]) => put(h, sbox(w, w, w * 1.2, 0.085, 5), mo, [s * x, y, z], [0.3, 0, s * 0.3])); }); put(h, sbox(0.94, 0.4, 0.2, 0.09, 5), mo, [0, 0.08, -0.5]);
        const hat = grp(h, 0.08, 0.52, 0); hat.rotation.z = -0.13; const w = cloth('#fffaf0'); put(hat, cyl(0.44, 0.42, 0.2, 24), w, [0, 0.06, 0]); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; put(hat, ball(0.25, 14, 10), w, [Math.sin(a) * 0.29, 0.3 + (i % 2) * 0.03, Math.cos(a) * 0.29], null, [1, 0.85, 1]); } put(hat, ball(0.34, 14, 10), w, [0, 0.36, 0], null, [1, 0.8, 1]); put(hat, torus(0.435, 0.025), M('#2f8f95'), [0, 0.02, 0], [PI / 2, 0, 0]);
      } },
    { // 1 Nan Poppet: little florist, silver bun full of flowers
      name: 'Nan Poppet', skin: '#c68a62', hair: '#dcdce8', brow: '#c4c4d6', iris: '#7a4aa0', lashes: true, top: '#c65a86', rib: '#a8446e', bottom: '#5a3a6a', shoe: '#7a3f5a', leg: 0.72, torso: 0.86, w: 0.96, d: 1.1, headS: 1.2, skirt: '#6f4a9c',
      extra(b) {
        const h = fin(b.head), m = M('#dcdce8', { roughness: 0.65 }); put(h, sbox(1.12, 0.36, 1.1, 0.17, 5), m, [0, 0.42, -0.05]); put(h, sbox(1.1, 0.74, 0.4, 0.17, 5), m, [0, 0.1, -0.38]); [-1, 1].forEach(s => { put(h, sbox(0.5, 0.22, 0.2, 0.09, 5), m, [s * 0.27, 0.38, 0.5], [0, 0, -s * 0.32]); put(h, sbox(0.13, 0.4, 0.4, 0.06), m, [s * 0.53, 0.18, -0.1]); });
        const bun = grp(h, 0, 0.78, -0.12); put(bun, ball(0.34, 20, 14), m, [0, 0, 0], null, [1.1, 0.9, 1.05]); put(bun, torus(0.24, 0.05), M('#c2c2d4', { roughness: 0.6 }), [0, 0.12, 0.12], [1.0, 0, 0]); [['#ff7fa8', -0.3, -0.12, 0.22, 0.12], ['#ffb24a', 0.0, -0.18, 0.36, 0.13], ['#8fd0ff', 0.3, -0.1, 0.24, 0.12], ['#ff7fa8', 0.2, 0.22, 0.2, 0.08], ['#ffffff', -0.16, 0.2, 0.24, 0.085]].forEach(([c, x, y, z, s]) => flower(bun, [x, y, z], s, c));
        const gl = M('#f3bf3e', { roughness: 0.3, metalness: 0.5, emissive: '#5a3500', emissiveIntensity: 0.4 }); [-1, 1].forEach(s => put(h, torus(0.175, 0.02, PI * 2, 8, 28), gl, [s * 0.19, 0.01, 0.525])); put(h, sbox(0.06, 0.025, 0.025, 0.01), gl, [0, 0.03, 0.53]);
        const c = fin(b.chest), sh = cloth('#f2d9a0'); put(c, tbox(0.66, 0.6, b.W * 1.5, b.D * 1.5, 0.4, 0.12, 5), sh, [0, b.TH - 0.16, 0]); for (let i = 0; i < 9; i++) put(c, sbox(0.07, 0.13, 0.05, 0.02), cloth('#e39a4a'), [-0.56 + i * 0.14, b.TH - 0.4, b.D * 0.75 - Math.abs(i - 4) * 0.012]); put(c, ball(0.07), M('#c65a86'), [0, b.TH - 0.1, b.D / 2 + 0.17]);
        const bk = fin(b.hands[0]); b.u.props.push(bk); bk.userData.off = [-0.05, -0.28, 0.1]; put(bk, cyl(0.24, 0.18, 0.24, 14), M('#b8844a', { roughness: 0.9 }), [0, 0, 0]); put(bk, torus(0.2, 0.022, PI), M('#94632f'), [0, 0.1, 0]); [['#ff7fa8', -0.1, 0.1], ['#ffd34d', 0.08, 0.12], ['#a98bff', 0, -0.06], ['#ffffff', -0.02, 0.16]].forEach(([c2, x, z]) => flower(bk, [x, 0.17, z], 0.085, c2).rotation.x = -0.6);
      } },
    { // 2 Wick: tall lamplighter with a lantern for a hat
      name: 'Wick', skin: '#7d4e34', hair: '#241a26', brow: '#241a26', iris: '#e09a3a', top: '#34407e', rib: '#f0b93a', bottom: '#262b52', shoe: '#1f2038', leg: 1.14, torso: 1.06, w: 0.82, d: 0.95, armW: 0.86, headS: 1.04, scarf: '#ef7a3a',
      extra(b) {
        const h = fin(b.head), m = M('#241a26'), br = M('#d9983a', { roughness: 0.35, metalness: 0.55, emissive: '#5a3300', emissiveIntensity: 0.4 }); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; if (Math.cos(a) > 0.72) continue; put(h, sbox(0.34, 0.4, 0.34, 0.15, 5), m, [Math.sin(a) * 0.43, 0.3 - (Math.cos(a) < 0 ? 0.12 : 0), Math.cos(a) * 0.42], [a, a, 0]); } put(h, sbox(1.04, 0.22, 1.04, 0.1, 5), m, [0, 0.44, -0.03]);
        const l = grp(h, 0, 0.56, 0); l.rotation.z = 0.09; put(l, cyl(0.62, 0.66, 0.07, 24), br); put(l, cyl(0.36, 0.42, 0.09, 6), br, [0, 0.08, 0]); put(l, cyl(0.3, 0.3, 0.52, 6), glow('#ffb347', 1.7), [0, 0.38, 0]); for (let i = 0; i < 6; i++) { const a = i * PI / 3; put(l, sbox(0.05, 0.54, 0.05, 0.015), br, [Math.sin(a) * 0.32, 0.38, Math.cos(a) * 0.32]); } put(l, cone(0.46, 0.34, 6), br, [0, 0.82, 0]); put(l, torus(0.09, 0.025), br, [0, 1.05, 0]);
        const c = fin(b.chest); [0.25, 0.5, 0.75].forEach(y => [-1, 1].forEach(s => put(c, ball(0.045), br, [s * 0.17, y, b.D / 2 + 0.01]))); const tl = fin(b.hips); [-1, 1].forEach(s => put(tl, tbox(0.32, 0.08, 0.4, 0.08, 0.78, 0.03), cloth('#34407e'), [s * 0.21, -0.34, -b.D / 2 - 0.05], [0.12, 0, s * 0.06]));
        const p = fin(b.hands[0]); b.u.props.push(p); p.userData.off = [-0.04, 0, 0.1]; put(p, cyl(0.035, 0.04, 2.7, 8), M('#8a5a34'), [0, 0.35, 0]); put(p, torus(0.11, 0.025, PI * 1.4), br, [0.08, 1.74, 0], [0, 0, 0.6]); put(p, ball(0.085), glow('#ffb347', 2.6), [0, 1.78, 0], null, [1, 1.4, 1]);
      } },
    { // 3 Pip: tiny kid, acorn cap, jar of fireflies
      name: 'Pip', skin: '#f3c39c', hair: '#8a5a2c', brow: '#7a4a22', freckles: true, iris: '#4a8a3a', openGrin: true, top: '#8cc152', rib: '#6b9c38', bottom: '#a86a3a', shoe: '#e2574c', leg: 0.66, torso: 0.72, w: 0.86, d: 1.0, armW: 0.86, headS: 1.28, overalls: '#a86a3a',
      extra(b) {
        const h = fin(b.head), m = M('#9c6530'), g = grp(h, 0, 0.42, -0.02); put(g, new T.SphereGeometry(0.7, 24, 10, 0, PI * 2, 0, PI / 2), M('#8a5a34', { roughness: 0.95 }), [0, 0, 0], null, [1, 0.78, 1]); put(g, torus(0.66, 0.085, PI * 2, 10, 28), M('#a87444', { roughness: 0.95 }), [0, 0.01, 0], [PI / 2, 0, 0]); for (let j = 0; j < 3; j++) for (let i = 0; i < 12 - j * 3; i++) { const n = 12 - j * 3, a = (i + j * 0.5) / n * PI * 2, el = 0.32 + j * 0.42; put(g, sbox(0.2, 0.09, 0.09, 0.04), M('#a87444', { roughness: 0.95 }), [Math.sin(a) * Math.cos(el) * 0.69, Math.sin(el) * 0.54, Math.cos(a) * Math.cos(el) * 0.69], [-el, a, 0, 'YXZ']); } put(g, horn([[0, 0.5, 0, 0.07], [0.03, 0.68, 0, 0.05], [0.12, 0.82, 0, 0.055]], 8, 6), M('#6b4326')); put(g, sbox(0.36, 0.035, 0.2, 0.015), M('#7bc043'), [0.28, 0.74, 0], [0, 0.3, 0.3]);
        [[-0.3, 0.32, 0.51, 0.4], [0, 0.35, 0.54, -0.15], [0.29, 0.32, 0.51, -0.45]].forEach(([x, y, z, r]) => put(h, sbox(0.3, 0.2, 0.12, 0.055, 5), m, [x, y, z], [0, 0, r])); [-1, 1].forEach(s => put(h, sbox(0.13, 0.4, 0.4, 0.06, 5), m, [s * 0.52, 0.16, 0.05])); put(h, sbox(1.04, 0.6, 0.24, 0.11, 5), m, [0, 0.08, -0.46]);
        const j = fin(b.hands[0]); b.u.props.push(j); j.userData.off = [0, -0.18, 0.16]; const gl = M('#c8f4ff', { roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false }); put(j, cyl(0.17, 0.17, 0.32, 16), gl).castShadow = false; put(j, cyl(0.15, 0.15, 0.06, 16), M('#d9983a'), [0, 0.19, 0]); [[0.06, 0.05, 0.04], [-0.07, -0.05, 0.05], [0.02, -0.09, -0.06], [-0.03, 0.08, -0.05]].forEach(q => put(j, ball(0.032, 8, 6), glow('#eaff7a', 3), q));
      } },
    { // 4 Marlow: fisher in a coral rain hat, with a very smug fish
      name: 'Marlow', skin: '#a3683f', hair: '#1d3a5a', brow: '#17304c', iris: '#2f9fc0', lashes: true, top: '#4fb6a6', rib: '#ef6f5e', bottom: '#2f4a6b', shoe: '#ef6f5e', boots: true, leg: 0.96, torso: 1.0, w: 1.02, d: 1.05, headS: 1.1,
      extra(b) {
        const h = fin(b.head), m = M('#1d3a5a'), co = M('#ef6f5e', { roughness: 0.35 }); put(h, sbox(1.08, 0.86, 0.36, 0.15, 5), m, [0, 0.0, -0.4]); [-1, 1].forEach(s => put(h, sbox(0.13, 0.7, 0.42, 0.06, 5), m, [s * 0.53, 0.02, -0.06])); [-0.28, 0.05, 0.33].forEach((x, i) => put(h, sbox(0.36, 0.2, 0.14, 0.065, 5), m, [x, 0.36, 0.5], [0, 0, 0.25 - i * 0.2]));
        const br = grp(h, 0.44, -0.3, 0.12); b.u.sway.push(br); [0, 1, 2, 3].forEach(i => put(br, ball(0.14 - i * 0.012, 12, 9), m, [0.05, -i * 0.19, 0.02 * i], null, [1, 0.95, 0.9])); put(br, sbox(0.13, 0.07, 0.13, 0.03), co, [0.05, -0.7, 0.06]);
        const g = grp(h, 0, 0.44, -0.04); g.rotation.x = -0.1; put(g, new T.SphereGeometry(0.62, 24, 10, 0, PI * 2, 0, PI / 2), co, [0, 0.03, 0], null, [1, 0.86, 1]); put(g, cyl(0.62, 0.92, 0.16, 28), co, [0, 0, -0.08], null, [1, 1, 1.05]); put(g, torus(0.625, 0.035), M('#fff0dc'), [0, 0.08, 0], [PI / 2, 0, 0]);
        const c = fin(b.chest); put(c, sbox(b.W * 1.04, 0.13, b.D * 1.06, 0.05), co, [0, 0.12, 0]); [0.35, 0.6, 0.85].forEach(y => put(c, cyl(0.05, 0.05, 0.05, 12), M('#fff0dc'), [0.1, y, b.D / 2 + 0.01], [PI / 2, 0, 0])); put(c, sbox(0.03, 0.8, 0.03, 0.01), co, [0, 0.52, b.D / 2]);
        const f = fin(b.hands[0]); b.u.props.push(f); f.userData.off = [-0.02, -0.12, 0.1]; put(f, cyl(0.012, 0.012, 0.3, 5), M('#fff0dc'), [0, 0, 0]); const fs = M('#7f9cf0', { roughness: 0.25, emissive: '#1c2a70', emissiveIntensity: 0.5 }); put(f, ball(0.2, 18, 14), fs, [0, -0.36, 0], null, [0.62, 1.25, 1]); put(f, cone(0.18, 0.24, 4), fs, [0, -0.68, 0], null, [0.4, 1, 1.1]); put(f, sbox(0.03, 0.2, 0.16, 0.012), M('#f0b93a'), [0, -0.38, -0.2], [0.4, 0, 0]);
        [-1, 1].forEach(s => { put(f, ball(0.062, 12, 9), M('#ffffff'), [s * 0.1, -0.24, 0.07]); put(f, ball(0.034, 10, 8), M('#17121c', { roughness: 0.2 }), [s * 0.142, -0.25, 0.085]); put(f, sbox(0.03, 0.05, 0.14, 0.012), fs, [s * 0.135, -0.205, 0.075], [0.2, 0, 0]); });
      } },
    { // 5 Dot: post carrier with a pigeon supervisor
      name: 'Dot', skin: '#f6d8bd', hair: '#e0572f', brow: '#b8411f', iris: '#3a6fb8', freckles: true, top: '#4a6fd0', rib: '#ffd34d', bottom: '#33416e', shoe: '#b8552f', leg: 0.92, torso: 0.92, w: 0.92, d: 1.0, headS: 1.14,
      extra(b) {
        const h = fin(b.head), m = M('#e0572f'); put(h, sbox(1.12, 0.36, 1.1, 0.16, 5), m, [0, 0.36, -0.04]); put(h, sbox(1.1, 0.7, 0.4, 0.15, 5), m, [0, 0.06, -0.38]); [-1, 1].forEach(s => { const q = grp(h, s * 0.6, -0.02, -0.12); b.u.sway.push(q); put(q, ball(0.25, 14, 10), m, [s * 0.08, 0, 0]); put(q, ball(0.17, 12, 9), m, [s * 0.14, -0.27, 0]); put(q, torus(0.13, 0.04), M('#ffd34d'), [s * 0.1, -0.16, 0], [PI / 2, 0, 0]); }); [-0.3, 0, 0.3].forEach((x, i) => put(h, sbox(0.36, 0.2, 0.14, 0.065, 5), m, [x, 0.31 + (i === 1 ? 0.03 : 0), 0.52], [0, 0, -x * 0.9]));
        const g = grp(h, 0, 0.5, -0.02); g.rotation.set(-0.06, 0, 0.05); const bl = cloth('#4a6fd0'), dk = cloth('#2f4796'); put(g, cyl(0.56, 0.55, 0.2, 24), bl, [0, 0.06, 0]); put(g, cyl(0.62, 0.56, 0.12, 24), bl, [0, 0.2, 0]); put(g, torus(0.56, 0.035), M('#ffd34d'), [0, 0.0, 0], [PI / 2, 0, 0]); put(g, cyl(0.5, 0.5, 0.05, 24, 1), dk, [0, -0.01, 0.28], [0.18, 0, 0]); put(g, sbox(0.26, 0.17, 0.04, 0.012), M('#fffaf0'), [0, 0.12, 0.57]); put(g, flatTri(), M('#e2574c'), [0, 0.135, 0.597]);
        const pg = grp(g, 0.12, 0.26, 0); b.u.pigeon = pg; const gy = M('#a9b4cc', { roughness: 0.7 }), dg = M('#6f7ba0'); put(pg, ball(0.22, 16, 12), gy, [0, 0.18, -0.04], [0.25, 0, 0], [0.92, 0.85, 1.25]); [-1, 1].forEach(s => put(pg, ball(0.17, 12, 9), dg, [s * 0.15, 0.2, -0.1], [0.3, 0, 0], [0.4, 0.7, 1.25])); put(pg, sbox(0.18, 0.05, 0.24, 0.02), dg, [0, 0.16, -0.34], [0.2, 0, 0]); const ph = grp(pg, 0, 0.42, 0.14); b.u.pigeonHead = ph; put(ph, ball(0.13, 14, 10), gy); put(ph, ball(0.115, 12, 9), M('#5fae9c', { roughness: 0.4 }), [0, -0.09, -0.02]); put(ph, cone(0.045, 0.12, 8), M('#f0a93a'), [0, -0.01, 0.15], [PI / 2, 0, 0]); [-1, 1].forEach(s => { put(ph, ball(0.04, 10, 8), M('#ff9a3a'), [s * 0.095, 0.03, 0.06]); put(ph, ball(0.022, 8, 6), M('#17121c'), [s * 0.125, 0.03, 0.075]); });
        const c = fin(b.chest), le = M('#a8622f', { roughness: 0.75 }); put(c, sbox(0.12, 1.2, b.D + 0.08, 0.03), le, [0, 0.46, 0], [0, 0, 0.72]); put(c, sbox(0.2, 0.46, 0.56, 0.06), le, [0.66, -0.08, 0.02]); put(c, sbox(0.24, 0.24, 0.58, 0.05), M('#8f4f24'), [0.66, 0.08, 0.02]); [[0.62, 0.24, 0.12, 0.2], [0.68, 0.26, -0.06, -0.15], [0.64, 0.23, -0.16, 0.1]].forEach(([x, y, z, r]) => put(c, sbox(0.03, 0.26, 0.3, 0.006), M('#fffaf0'), [x, y, z], [r, 0, 0]));
        const l = fin(b.hands[0]); b.u.props.push(l); l.userData.off = [0, -0.05, 0.2]; put(l, sbox(0.36, 0.25, 0.025, 0.008), M('#fffaf0')); put(l, ball(0.045, 10, 8), M('#e2574c'), [0, 0, 0.018], null, [1, 1, 0.4]);
      } },
  ];
  function flatTri() { return once('tri', () => { const s = new T.Shape(); s.moveTo(-0.12, 0.06); s.lineTo(0.12, 0.06); s.lineTo(0, -0.03); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }); }); }

  function tagTex(text, done) {
    return once('tag' + text + done, () => {
      const cv = canvas(640, 128), g = cv.getContext('2d'); g.font = (done ? '900 72px' : '800 54px') + ' Nunito, sans-serif'; const w = Math.min(620, g.measureText(text).width + (done ? 76 : 60));
      g.beginPath(); g.roundRect(320 - w / 2, 10, w, 104, done ? 36 : 12); g.fillStyle = done ? 'rgba(255,214,106,0.96)' : 'rgba(34,62,120,0.82)'; g.fill(); if (!done) { g.setLineDash([16, 11]); g.lineWidth = 5; g.strokeStyle = '#d6e8ff'; g.stroke(); g.setLineDash([]); }
      g.fillStyle = done ? '#3a2350' : '#eef6ff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 320, 65, 580); return ctex(cv);
    });
  }
  function makeBlank(i = 0) {
    const n = mod(i, 6), c = Object.assign({ id: 'blank' + n, sole: '#f0ece2', hairStyle: 'none' }, FOLKB[n]), root = R.makeAvatar(c), u = root.userData; Object.assign(u, { kind: 'blank', index: n, name: c.name });
    root.updateMatrixWorld(true); const top = new T.Box3().setFromObject(root).max.y; u.top = top; u.bare = u.hipY + 1.0 * (c.torso || 1) + (c.headS || 1.1) + 0.02;
    const uni = makeUni(root, { jitter: 0.09, cell: 0.085 }); u.uni = uni; patchAll(root, uni, 'blank', m => m.map === u.faceTex ? 'face' : null);
    u.ex = []; const bx = new T.Box3(), v = new T.Vector3(); root.traverse(o => { if (o.isMesh && o.userData.mode === 'extra') u.ex.push([o, bx.setFromObject(o).getCenter(v).y, o.castShadow]); });
    u.sparks = makeSparks(root, 22, '#ffd98a', 70 + n); u.height = u.bare + 0.35;
    const s = new T.Sprite(new T.SpriteMaterial({ map: tagTex('NAME GOES HERE', false), transparent: true, depthWrite: false })); root.add(s); u.tag = s; animateBlank(root, 0, { finish: 0 }); return root;
  }
  // opts: finish 0..1, expr (Kit's expressions), talk, look, wave, cheer, walk, nod, tilt and every other Rig.animate option; tag: string | true (own name) | false
  function animateBlank(g, t, o = {}) {
    const u = g.userData, k = clamp(+o.finish || 0), n = u.index, sd = o.seed === undefined ? n * 1.7 : o.seed, tk = num(o.talk), lv = smooth((k - 0.42) / 0.34), F = lerp(-0.12, u.top + 0.12, k);
    R.animate(g, t, Object.assign({}, o, { seed: sd, expr: o.expr || (k >= 1 ? 'smile' : 'neutral') }));
    u.uni.swF.value = k >= 1 ? 99 : F; u.uni.swOn.value = k > 0 && k < 1 ? 1 : 0; u.uni.swT.value = t; u.uni.swTalk.value = tk;
    if (lv < 1) { // stiffness: a T-pose, a held breath, and heads that turn a little too slowly
      const s1 = 1 - lv, q = new T.Quaternion(), ti = new T.Euler(), lk = o.look || [0, 0];
      u.arms.forEach((a, i) => { a.quaternion.slerp(q.setFromEuler(ti.set(0, 0, (i ? 1 : -1) * (PI / 2 - 0.03 - Math.sin(t * 0.7 + n) * 0.012))), s1); u.fores[i].quaternion.slerp(q.identity(), s1); });
      u.neck.rotation.set(lerp(u.neck.rotation.x, (o.nod || 0) + Math.sin(t * 11) * tk * 0.035 + lk[1] * 0.25, s1), lerp(u.neck.rotation.y, (o.turn || 0) + lk[0] * 0.5, s1), lerp(u.neck.rotation.z, (o.tilt || 0) + 0.15 * Math.sin(t * 0.55 + (n % 3) * 0.4), s1));
      u.chest.scale.y = lerp(u.chest.scale.y, 1, s1); if (!o.walk && !o.run) { u.hips.rotation.y *= lv; u.hips.position.y = lerp(u.hips.position.y, u.hipY, s1); }
    }
    const pop = k > 0 && k < 1 ? Math.sin(clamp((k - 0.8) / 0.2) * PI) : 0; g.userData.hips.scale.set(1 - pop * 0.03, 1 + pop * 0.06, 1 - pop * 0.03);
    u.ex.forEach(([m, y, cs]) => { m.visible = k > 0; m.castShadow = cs && F > y; });
    u.props.forEach(p => { p.quaternion.copy(u.arms[0].quaternion).multiply(u.fores[0].quaternion).invert(); p.position.set(...p.userData.off).applyQuaternion(p.quaternion); });
    if (u.mo) u.mo.rotation.set(-tk * 0.22, 0, Math.sin(t * 7 + 1) * tk * 0.06); if (u.pigeonHead) { const b = mod(t * 1.3, 1), h = b < 0.12 ? smooth(b / 0.12) : 1 - smooth((b - 0.12) / 0.2); u.pigeonHead.position.z = 0.14 + h * 0.07; u.pigeonHead.rotation.y = Math.sin(Math.floor(t * 0.65) * 2.4) * 0.7; }
    runSparks(u.sparks, t, F, k, 0.75);
    const tag = u.tag, want = o.tag === false ? null : typeof o.tag === 'string' ? o.tag : o.tag === true ? u.name : k < 0.88 ? 'NAME GOES HERE' : null; tag.visible = !!want;
    if (want) { const ph = want === 'NAME GOES HERE', sw = ph && k > 0.6 ? 1 - smooth((k - 0.6) / 0.28) : 1; tag.material.map = tagTex(want, !ph); tag.material.opacity = sw * (ph ? 0.92 + Math.sin(t * 2.1 + n) * 0.06 : 1); tag.scale.set(2.3, 0.46, 1); tag.position.y = (k > 0.6 ? u.top + 0.2 : u.bare + 0.42) + Math.sin(t * 1.3 + n) * 0.04; }
  }

  // ================= HALF A HORSE =================
  function makeHalfHorse() {
    const root = new T.Group(), u = root.userData; Object.assign(u, { kind: 'horse', isCharacter: true, height: 3.45, name: 'Horse' });
    const uni = makeUni(root, { axis: [0, 0, -1], jitter: 0.26, cell: 0.17, line: [1.2, 1.9, 2.4] }); u.uni = uni;
    const coat = M('#d98c4a', { roughness: 0.75 }), coat2 = M('#c4733a', { roughness: 0.75 }), cream = M('#fdeccb', { roughness: 0.75 }), mane = M('#2f7f9c', { roughness: 0.6 }), mane2 = M('#58b8c4', { roughness: 0.6 }), hoof = M('#4a3550', { roughness: 0.45 }), ink = M('#17121c', { roughness: 0.15 }), white = M('#fffdf6', { roughness: 0.25 });
    const inner = grp(root); u.inner = inner; const body = grp(inner, 0, 1.52, 0); u.body = body;
    put(body, sbox(1.06, 0.98, 1.2, 0.24, 5), coat, [0, 0.03, 0.55]); put(body, sbox(1.04, 0.94, 1.2, 0.12), coat, [0, 0.02, -0.52]); put(body, sbox(0.8, 0.7, 0.24, 0.11, 5), cream, [0, -0.02, 1.1]); put(body, sbox(0.72, 0.12, 1.7, 0.05), cream, [0, -0.45, 0]);
    [[0.53, 0.2, 0.75, 0.24], [0.53, -0.12, 0.42, 0.17], [-0.53, 0.12, 0.7, 0.2], [-0.53, -0.1, -0.7, 0.22], [0.53, 0.05, -0.75, 0.26], [0.53, -0.2, -0.42, 0.15]].forEach(([x, y, z, r]) => put(body, ball(r, 14, 10), cream, [x * 0.965, y, z], null, [0.16, 1, 1.1]));
    // blanket straddles the unfinished line
    put(body, sbox(1.18, 0.1, 0.92, 0.04), M('#c8486a', { roughness: 0.9 }), [0, 0.53, 0]); [-1, 1].forEach(s => { put(body, sbox(0.07, 0.5, 0.92, 0.025), M('#c8486a', { roughness: 0.9 }), [s * 0.56, 0.3, 0]); put(body, sbox(0.085, 0.09, 0.94, 0.02), M('#ffd34d', { roughness: 0.9 }), [s * 0.56, 0.12, 0]); for (let i = 0; i < 7; i++) put(body, sbox(0.05, 0.13, 0.05, 0.02), M('#ffd34d', { roughness: 0.9 }), [s * 0.565, 0.0, -0.4 + i * 0.133]); });
    // exactly two legs: front left, back right
    const TH = 0.52; u.knees = []; u.legs = [[-0.3, 0.8], [0.3, -0.8]].map(([x, z], i) => { const p = grp(body, x, -0.36, z); put(p, tbox(0.4, 0.46, 0.32, 0.34, TH + 0.2, i ? 0.05 : 0.12, 5), coat, [0, -TH / 2 + 0.04, 0]); const k = grp(p, 0, -TH, 0); u.knees.push(k); put(k, ball(0.18, 12, 9), coat2, [0, 0, 0.02]); put(k, tbox(0.27, 0.29, 0.29, 0.31, 0.48, 0.07), coat, [0, -0.2, 0]); put(k, sbox(0.38, 0.16, 0.42, 0.065, 5), cream, [0, -0.38, 0]); put(k, tbox(0.34, 0.38, 0.46, 0.52, 0.2, 0.045), hoof, [0, -0.54, 0.03]); return p; });
    // the other two are still a plan
    const wg = grp(body); wg.userData.sw = 'none'; u.ghost = wg; const bp = glow('#5fa8ff', 1.5), lb = ctex((() => { const c = canvas(128, 256), g = c.getContext('2d'); g.fillStyle = 'rgba(40,86,170,0.55)'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#eef6ff'; g.font = '900 33px Nunito, sans-serif'; g.textAlign = 'center'; ['LEG', 'GOES', 'HERE'].forEach((w, i) => g.fillText(w, 64, 92 + i * 42)); return c; })()), lbm = new T.MeshBasicMaterial({ map: lb, transparent: true, depthWrite: false });
    [[0.3, 0.8], [-0.3, -0.8]].forEach(([x, z]) => { const p = grp(wg, x, -0.94, z), w = 0.22, h = 0.5; const dash = (a, b) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), nn = Math.max(2, Math.round(L / 0.13)), d = B.clone().sub(A).normalize(); for (let i = 0; i < nn; i++) { const c = A.clone().lerp(B, (i + 0.5) / nn); put(p, once('dash' + d.toArray().map(v => Math.abs(v) > 0.5 ? 1 : 0), () => new T.BoxGeometry(...d.toArray().map(v => Math.abs(v) > 0.5 ? 0.075 : 0.022))), bp, c.toArray()).castShadow = false; } }; [-w, w].forEach(a => { [-w, w].forEach(b => dash([a, -h, b], [a, h, b])); [-h, h].forEach(b => { dash([a, b, -w], [a, b, w]); dash([-w, b, a], [w, b, a]); }); }); const s = Math.sign(x), q = put(p, once('lbp', () => new T.PlaneGeometry(0.42, 0.84)), lbm, [s * w, 0, 0], [0, s * PI / 2, 0]); q.castShadow = q.receiveShadow = false; });
    // tail: a chain of blocks
    u.tail = []; let tp = grp(body, 0, 0.32, -1.1); for (let i = 0; i < 4; i++) { u.tail.push(tp); put(tp, sbox(0.26 + (i === 2 ? 0.08 : 0) - (i === 3 ? 0.06 : 0), 0.36, 0.26, 0.09, 5), i % 2 ? mane2 : mane, [0, -0.15, -0.03]); tp = grp(tp, 0, -0.29, 0); }
    // neck, head
    const neck = grp(body, 0, 0.32, 0.82); u.neck = neck; put(neck, tbox(0.56, 0.52, 0.76, 0.76, 1.0, 0.15, 5), coat, [0, 0.36, 0.1], [0.2, 0, 0]);
    const head = grp(neck, 0, 0.92, 0.26); u.skull = head; put(head, sbox(0.86, 0.72, 0.78, 0.2, 5), coat, [0, 0.12, 0]); put(head, sbox(0.78, 0.46, 0.56, 0.18, 5), cream, [0, -0.17, 0.44]); put(head, sbox(0.24, 0.4, 0.1, 0.045, 5), cream, [0, 0.22, 0.37]);
    [-1, 1].forEach(s => { put(head, ball(0.055, 10, 8), M('#b8705a'), [s * 0.2, -0.08, 0.71], null, [1, 1.3, 0.5]); });
    u.jaw = grp(head, 0, -0.36, 0.4); put(u.jaw, sbox(0.6, 0.16, 0.46, 0.07, 5), cream, [0, -0.02, 0.0]); put(head, sbox(0.52, 0.035, 0.03, 0.012), M('#7a3f4a'), [0, -0.33, 0.705]); u.teeth = grp(head, 0, -0.385, 0.69); [-1, 1].forEach(s => put(u.teeth, sbox(0.13, 0.16, 0.05, 0.02), white, [s * 0.068, 0, 0]));
    u.eyes = [-1, 1].map(s => { const e = grp(head, s * 0.27, 0.2, 0.36); e.rotation.y = s * 0.22; const op = grp(e), pu = grp(op), hp = grp(e); put(op, ball(0.165, 20, 16), white, [0, 0, 0], null, [1, 1.12, 0.55]); put(pu, ball(0.1, 16, 12), ink, [0, 0, 0.055], null, [1, 1.12, 0.5]); put(pu, ball(0.032, 8, 6), white, [-0.03, 0.045, 0.1]); const lg = grp(op), ld = grp(lg); lg.scale.set(1.06, 1.14, 0.72); put(ld, new T.SphereGeometry(0.178, 20, 8, 0, PI * 2, 0, PI / 2), coat2, [0, 0.0, 0], null, 1); put(hp, torus(0.12, 0.03, PI, 8, 18), ink, [0, -0.04, 0.09]); put(e, sbox(0.24, 0.07, 0.08, 0.03), mane, [-s * 0.02, 0.235, 0.06], [0, 0, -s * 0.2]); return { op, pu, ld, hp }; });
    u.ears = [-1, 1].map(s => { const e = grp(head, s * 0.29, 0.45, -0.1); put(e, tbox(0.1, 0.08, 0.24, 0.15, 0.38, 0.045), coat, [0, 0.15, 0]); put(e, tbox(0.04, 0.03, 0.13, 0.04, 0.26, 0.01), M('#f0a08c'), [0, 0.14, 0.075]); return e; });
    // mane: a magnificent quiff, then tufts down the neck
    u.mane = []; const tuft = (par, x, y, z, w, h, d, rx, m) => { const g = grp(par, x, y, z); g.rotation.x = rx; g.userData.rx = rx; put(g, sbox(w, h, d, 0.11, 5), m, [0, h * 0.32, 0]); u.mane.push(g); return g; };
    const qf = tuft(head, 0, 0.42, 0.12, 0.46, 0.34, 0.42, 0.35, mane); put(qf, horn([[0, 0.2, 0.05, 0.2], [0.04, 0.34, 0.24, 0.15], [0.12, 0.22, 0.42, 0.08], [0.2, 0.26, 0.5, 0.015]], 10, 12), mane2); tuft(head, 0, 0.36, -0.28, 0.32, 0.36, 0.34, -0.7, mane2);
    [[0.82, -0.12], [0.52, -0.2], [0.22, -0.3]].forEach(([y, z], i) => tuft(neck, 0, y, z, 0.3, 0.42, 0.34, -1.25, i % 2 ? mane2 : mane));
    const bow = grp(neck, 0, 0.42, 0.56); u.bow = bow; bow.userData.sw = 'none'; [-1, 1].forEach(s => put(bow, tbox(0.26, 0.12, 0.08, 0.1, 0.24, 0.035), M('#c8486a'), [s * 0.14, 0, 0], [0, 0, -s * PI / 2])); put(bow, sbox(0.12, 0.14, 0.14, 0.045, 5), M('#ffd34d'));
    bake(root); patchAll(root, uni, 'blank'); u.sparks = makeSparks(root, 22, '#a8e4ff', 91);
    u.head = grp(head, 0, 0.05, 0.4); animateHalfHorse(root, 0, {}); return root;
  }
  // opts: walk 0..1, happy 0..1, finish 0..1 (0 = back half is blockout, 1 = full colour, still two legs), look [x,y], talk 0..1 (whinny), seed
  function animateHalfHorse(g, t, o = {}) {
    const u = g.userData, w = num(o.walk), h = num(o.happy), k = clamp(+o.finish || 0), sd = o.seed || 0, tk = num(o.talk), lk = o.look || [Math.sin(t * 0.6 + sd) * 0.35, 0], F = lerp(0.02, 1.75, k), p = t * 7.2 + sd;
    u.uni.swF.value = F; u.uni.swOn.value = k > 0 && k < 1 ? 1 : k ? 0 : 0.22; u.uni.swT.value = t;
    // balance is a full-time job: slow teeter, sudden correction
    const te = Math.sin(t * 1.7 + sd) * 0.055 + Math.sin(t * 2.9 + sd * 2) * 0.03, fix = Math.pow(Math.max(0, Math.sin(t * 1.1 + sd)), 14), roll = te * (1 - w * 0.4) + fix * Math.sin(t * 21) * 0.035 + Math.sin(p) * 0.09 * w, pit = Math.sin(t * 1.3 + sd + 1) * 0.022 + Math.cos(p) * 0.06 * w, hop = Math.abs(Math.sin(p)) * 0.13 * w + (h ? Math.pow(Math.max(0, Math.sin(t * 8.4)), 1.2) * 0.17 * h * (1 - w) : 0);
    u.inner.rotation.set(0, Math.sin(p) * 0.05 * w, roll); u.inner.position.y = hop; u.body.rotation.set(pit - h * 0.05, 0, -roll * 0.35); u.body.position.y = 1.52 - fix * 0.03;
    u.legs.forEach((l, i) => { const s = i ? -1 : 1, q = Math.sin(p) * s, st = Math.max(0, Math.cos(p) * s); l.rotation.set(-q * 0.62 * w - pit + fix * 0.06 * s - (h && !w ? hop * 0.9 * s : 0), 0, -roll * 0.65); u.knees[i].rotation.x = st * 0.85 * w + fix * 0.12 + (h && !w ? hop * 2.2 : 0); });
    const chin = -0.13 - h * 0.1; u.neck.rotation.set(chin * 0.5 - pit + Math.sin(p * 1 + 0.6) * 0.09 * w + lk[1] * 0.15, lk[0] * 0.3, -roll * 0.9); u.skull.rotation.set(chin * 0.5 + 0.05 + lk[1] * 0.2 - tk * 0.12 + Math.sin(t * 17) * tk * 0.05, lk[0] * 0.35, Math.sin(t * 0.9 + sd) * 0.05 + (h ? Math.sin(t * 4.2) * 0.09 * h : 0));
    u.jaw.position.y = -0.36 - tk * 0.12; u.jaw.rotation.x = tk * 0.25; u.teeth.visible = true;
    const b = mod(t + 0.6 + sd, 3.1), bk = b < 0.15 ? Math.sin(b / 0.15 * PI) : 0, joy = h > 0.5; u.eyes.forEach(e => { e.op.visible = !joy; e.hp.visible = joy; e.pu.position.set(clamp(lk[0], -1, 1) * 0.05, -clamp(lk[1], -1, 1) * 0.045 - 0.015, 0); e.ld.rotation.x = lerp(0.12 - fix * 0.9, 1.35, bk); });
    u.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(Math.sin(p * 2 + i) * 0.12 * w, 0, -s * (0.22 - h * 0.1 + fix * 0.3) + Math.pow(Math.max(0, Math.sin(t * 2.3 + i * 2.2 + sd)), 20) * 0.3); });
    u.mane.forEach((m, i) => { m.rotation.x = m.userData.rx - Math.sin(p * 2 - i * 0.5) * 0.09 * w - hop * 0.6; m.rotation.z = Math.sin(t * 1.9 - i * 0.55 + sd) * 0.06 - roll * 0.5; });
    u.tail.forEach((q, i) => q.rotation.set((i ? -0.1 : 0.62) + w * 0.18 + h * 0.12 + Math.sin(t * 2.4 - i * 0.7) * 0.05, 0, Math.sin(t * (h ? 7 : 2.2) - i * 0.6 + sd) * (0.1 + h * 0.13) - roll * 1.2));
    const gs = 1 - smooth(k * 2.2); u.ghost.visible = gs > 0.01; u.ghost.children.forEach((c, i) => c.scale.setScalar(Math.max(0.001, gs) * (1 + Math.sin(t * 3 + i * 2) * 0.012)));
    const bw = smooth((k - 0.7) / 0.3); u.bow.visible = bw > 0.01; u.bow.scale.setScalar(Math.max(0.001, bw) * (1 + Math.sin(bw * PI) * 0.35)); u.bow.rotation.z = Math.sin(t * 2 + sd) * 0.05;
    u.sparks.visible = k > 0.01 && k < 0.995; if (u.sparks.visible) { const env = Math.min(1, k * 12, (1 - k) * 12); u.sparks.userData.pts.forEach(([a, b1, c, d], i) => { const q = mod(t * (0.7 + c * 0.6) + b1, 1); setI(u.sparks, i, Math.cos(a) * (0.65 + d * 0.3), 1.55 + Math.sin(a) * 0.75 + q * 0.5, -F + (q - 0.5) * 0.4, (0.03 + c * 0.05) * Math.sin(q * PI) * env, q * 4 + a); }); u.sparks.instanceMatrix.needsUpdate = true; }
  }

  Object.assign(R, { makeLumen, animateLumen, makeBlank, animateBlank, makeHalfHorse, animateHalfHorse, BLANK_NAMES: FOLKB.map(f => f.name) });
})();
