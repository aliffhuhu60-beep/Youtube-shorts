// The Last Player Online — character rig. ONE source for every character in this series.
// Cast: Kit, 12 player folk, Tuto (tutorial robot), Lord Grumble (final boss), The Sweeper. Plus dissolve().
// Every animation is a pure function of t. Requires THREE (lib/three.min.js).
(function () {
  const T = THREE, PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const num = v => v === true ? 1 : (+v || 0);
  const rng = s => { let r = s % 2147483646 + 1; return () => (r = (r * 48271) % 2147483647) / 2147483647; };

  // ---------- helpers ----------
  const matCache = {};
  function matRaw(color, o = {}) { // the global mat(): colours are used as given (r149 default), as the world files expect
    const k = color + JSON.stringify(o);
    if (!matCache[k]) matCache[k] = new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0 }, o));
    return matCache[k];
  }
  // Character materials convert hex colours from sRGB to linear, so they are as rich as painted and match the canvas faces.
  const lin = m => { if (m.color) m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); return m; };
  const std = o => lin(new T.MeshStandardMaterial(o)), basic = o => lin(new T.MeshBasicMaterial(o));
  function mat(color, o = {}) {
    const k = 'L' + color + JSON.stringify(o);
    return matCache[k] || (matCache[k] = std(Object.assign({ color, roughness: 0.5, metalness: 0 }, o)));
  }
  const cloth = c => mat(c, { roughness: 0.82 });
  const hairM = c => mat(c, { roughness: 0.6 });
  function glow(color, k = 2) { // unlit HDR colour: blooms
    const key = 'glow' + color + k;
    if (!matCache[key]) { matCache[key] = basic({ color }); matCache[key].color.multiplyScalar(k); }
    return matCache[key];
  }
  // Soft box: true rounded box (flat faces, rounded edges, analytic smooth normals). seg >= 5 gives a finer rounding.
  const geoCache = {};
  function sbox(w, h, d, r = 0.07, seg = 4) {
    r = Math.max(0.001, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
    const fine = seg >= 5, k = [w, h, d, r, fine].join(',');
    if (geoCache[k]) return geoCache[k];
    const n = fine ? 7 : 3, g = new T.BoxGeometry(1, 1, 1, n, n, n);
    const steps = fine ? [1, 0.6682, 0.2679, 0] : [1, 0]; // tan(45, 33.7, 15, 0 deg)
    const p = g.attributes.position, nm = g.attributes.normal, uv = g.attributes.uv;
    const S = [w / 2, h / 2, d / 2], v = new T.Vector3(), inner = new T.Vector3(), q = new T.Vector3();
    const ax = (u, H) => { const i = Math.round((u + 0.5) * n), m = Math.min(i, n - i); return (i < n / 2 ? -1 : 1) * (H - r + r * steps[m]); };
    for (let i = 0; i < p.count; i++) {
      const a = [0, 1, 2].map(j => ax(p.array[i * 3 + j], S[j]));
      v.set(...a);
      const f = [nm.getX(i), nm.getY(i), nm.getZ(i)];
      const un = [a[0] / w + 0.5, a[1] / h + 0.5, a[2] / d + 0.5];
      if (f[0]) uv.setXY(i, f[0] > 0 ? 1 - un[2] : un[2], un[1]); else if (f[1]) uv.setXY(i, un[0], f[1] > 0 ? 1 - un[2] : un[2]); else uv.setXY(i, f[2] > 0 ? un[0] : 1 - un[0], un[1]);
      inner.set(clamp(v.x, r - S[0], S[0] - r), clamp(v.y, r - S[1], S[1] - r), clamp(v.z, r - S[2], S[2] - r));
      q.copy(v).sub(inner);
      if (q.lengthSq() > 1e-12) { q.normalize(); nm.setXYZ(i, q.x, q.y, q.z); v.copy(inner).addScaledVector(q, r); }
      p.setXYZ(i, v.x, v.y, v.z);
    }
    return (geoCache[k] = g);
  }
  // Tapered soft box: top is wt x dt, bottom is wb x db.
  function tbox(wt, dt, wb, db, h, r = 0.08, seg = 4) {
    const k = ['t', wt, dt, wb, db, h, r, seg].join(',');
    if (geoCache[k]) return geoCache[k];
    const W = Math.max(wt, wb), D = Math.max(dt, db), g = sbox(W, h, D, r, seg).clone(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = clamp(p.getY(i) / h + 0.5); p.setX(i, p.getX(i) * lerp(wb, wt, u) / W); p.setZ(i, p.getZ(i) * lerp(db, dt, u) / D); }
    return (geoCache[k] = g);
  }
  const cached = (k, f) => geoCache[k] || (geoCache[k] = f());
  const ball = (r, a = 16, b = 12) => cached('ball' + [r, a, b], () => new T.SphereGeometry(r, a, b));
  const cyl = (a, b, h, n = 16) => cached('cyl' + [a, b, h, n], () => new T.CylinderGeometry(a, b, h, n));
  const cone = (r, h, n = 16) => cached('cone' + [r, h, n], () => new T.ConeGeometry(r, h, n));
  const torus = (R, r, arc = PI * 2, a = 8, b = 28) => cached('tor' + [R, r, arc, a, b], () => new T.TorusGeometry(R, r, a, b, arc));
  function mesh(g, m, x = 0, y = 0, z = 0) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
  window.sbox = sbox; window.mat = matRaw; window.mesh = mesh;
  // add a mesh to a parent with rotation and scale in one call
  function put(par, g, m, p = [0, 0, 0], rot, sc) { const o = mesh(g, m, ...p); if (rot) o.rotation.set(...rot); if (sc) typeof sc === 'number' ? o.scale.setScalar(sc) : o.scale.set(...sc); par.add(o); return o; }
  function grp(par, x = 0, y = 0, z = 0) { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; }

  // Merge static meshes that share a parent and a material (far fewer draw calls). Mark a mesh userData.keep to opt out.
  function bake(root) {
    root.traverse(o => { if (o.isMesh) o.userData.skip = o.userData.keep || o.isInstancedMesh || Array.isArray(o.material) || o.children.length > 0; });
    const groups = []; root.traverse(o => { if (!o.isMesh) groups.push(o); });
    groups.forEach(g => {
      const by = new Map();
      g.children.forEach(c => { if (c.isMesh && !c.userData.skip) { const k = c.material.uuid + c.castShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(c); } });
      by.forEach(list => {
        if (list.length < 2) return;
        const P = [], N = [], U = [], I = [], nmx = new T.Matrix3(), v = new T.Vector3(); let base = 0;
        list.forEach(c => {
          c.updateMatrix(); nmx.getNormalMatrix(c.matrix);
          const a = c.geometry.attributes, n = a.position.count, flip = c.matrix.determinant() < 0;
          for (let i = 0; i < n; i++) {
            v.fromBufferAttribute(a.position, i).applyMatrix4(c.matrix); P.push(v.x, v.y, v.z);
            v.fromBufferAttribute(a.normal, i).applyMatrix3(nmx).normalize(); N.push(v.x, v.y, v.z);
            a.uv ? U.push(a.uv.getX(i), a.uv.getY(i)) : U.push(0, 0);
          }
          const ix = c.geometry.index, m = ix ? ix.count : n;
          for (let i = 0; i < m; i += 3) { const t = [0, 1, 2].map(j => (ix ? ix.getX(i + j) : i + j) + base); flip ? I.push(t[0], t[2], t[1]) : I.push(...t); }
          base += n; g.remove(c);
        });
        const bg = new T.BufferGeometry();
        bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); bg.setIndex(I);
        const o = mesh(bg, list[0].material); o.castShadow = list[0].castShadow; g.add(o);
      });
    });
    return root;
  }
  // Two-bone IK. arm = shoulder group, fore = elbow group at (0,-a,0). target and pole are in the shoulder's parent space.
  function ik(arm, fore, a, b, target, pole) {
    const v = new T.Vector3(...target).sub(arm.position), d = clamp(v.length(), Math.abs(a - b) + 0.02, a + b - 0.004), dir = v.normalize();
    const q = new T.Vector3(...pole); q.addScaledVector(dir, -q.dot(dir)).normalize();
    const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const U = dir.clone().multiplyScalar(ca).addScaledVector(q, sa), W = dir.clone().multiplyScalar(d).addScaledVector(U, -a).normalize();
    const bend = Math.acos(clamp(U.dot(W), -1, 1)), z = W.clone().addScaledVector(U, -W.dot(U));
    if (z.lengthSq() < 1e-8) z.copy(q).negate(); z.normalize();
    const y = U.clone().negate(), x = y.clone().cross(z);
    arm.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); fore.rotation.set(-bend, 0, 0);
  }
  // Tapered tube along points [[x,y,z,r],...]
  function horn(pts, sides = 8, n = 14) {
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), F = curve.computeFrenetFrames(n), P = [], U = [], I = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, c = curve.getPoint(u), s = u * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(s)), r = lerp(pts[j][3], pts[j + 1][3], s - j) * (1 + (i % 2 ? 0.05 : -0.03) * (1 - u));
      for (let k = 0; k <= sides; k++) { const a = k / sides * PI * 2; const q = c.clone().addScaledVector(F.normals[i], Math.cos(a) * r).addScaledVector(F.binormals[i], Math.sin(a) * r); P.push(q.x, q.y, q.z); U.push(k / sides, u); }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < sides; k++) { const a = i * (sides + 1) + k, b = a + sides + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function flat(pts, depth = 0.05) { // extruded polygon, centred in z
    const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return g;
  }
  const starPts = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + i * PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
  function ctex(cv) { const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }

  // ---------- avatar face painter (big glossy ink eyes) ----------
  // expr: neutral smile grin shock worried squeeze deadpan determined proud stare sly sad awe teary
  function paintFace(cv, c, expr, blink, look, talk, phase) {
    const g = cv.getContext('2d'), K = cv.width / 256; g.setTransform(K, 0, 0, K, 0, 0);
    g.fillStyle = c.skin; g.fillRect(0, 0, 256, 256);
    const ell = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); };
    const line = (w, col, f) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };
    const sadish = expr === 'sad' || expr === 'teary', glossy = sadish || expr === 'awe';
    g.fillStyle = sadish ? 'rgba(255,80,90,0.34)' : 'rgba(255,95,95,0.27)'; [50, 206].forEach(x => { ell(x, 168, 21, 12); g.fill(); });
    if (c.freckles) { g.fillStyle = 'rgba(140,70,35,0.5)'; [[44, 160], [58, 165], [50, 173], [198, 165], [212, 160], [206, 173]].forEach(([x, y]) => { ell(x, y, 3, 3); g.fill(); }); }
    const ink = '#17121c', lx = clamp(look[0], -1.3, 1.3) * 9, ly = clamp(look[1], -1.3, 1.3) * 9, ey = 124;
    const big = { shock: 1.22, stare: 1.18, awe: 1.26, teary: 1.16, sad: 1.08 }[expr] || 1;
    [80, 176].forEach((x0, i) => {
      const s = i ? 1 : -1, x = x0 + lx, y = ey + ly;
      if (expr === 'squeeze') { line(9, ink, () => { g.moveTo(x0 + s * 17, ey - 13); g.lineTo(x0 - s * 13, ey); g.lineTo(x0 + s * 17, ey + 13); }); }
      else if (blink > 0.78) line(8, ink, () => { g.moveTo(x - 19, y + 4); g.quadraticCurveTo(x, y + 14, x + 19, y + 4); });
      else if (expr === 'grin' && blink === 0 && !c.openGrin) line(9, ink, () => { g.moveTo(x - 20, y + 8); g.quadraticCurveTo(x, y - 24, x + 20, y + 8); });
      else {
        const rx = 22 * (0.6 + big * 0.4), ry = 32 * big * (1 - blink * 0.85);
        if (expr === 'shock') { g.fillStyle = '#fff'; ell(x0 + lx * 0.4, ey + ly * 0.4, rx + 11, ry + 9); g.fill(); line(4, ink, () => g.ellipse(x0 + lx * 0.4, ey + ly * 0.4, rx + 11, ry + 9, 0, 0, 7)); }
        const kx = expr === 'shock' ? 0.62 : 1;
        g.save(); ell(x, y, rx * kx, ry * kx); g.fillStyle = ink; g.fill(); g.clip();
        const gr = g.createRadialGradient(x, y + ry * 0.75, 1, x, y + ry * 0.55, ry * 0.95); gr.addColorStop(0, c.iris || '#8a5a34'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = 0.95; g.fillStyle = gr; g.fillRect(x - 40, y - 40, 80, 90); g.globalAlpha = 1;
        if (expr !== 'stare') {
          g.fillStyle = '#fff'; const h = glossy ? 1.35 : 1;
          ell(x - 6, y - ry * 0.42, 7 * h * kx, 8.5 * h * kx); g.fill(); g.globalAlpha = 0.8; ell(x + 8 * kx, y + ry * 0.38, 3.6 * h, 3.6 * h); g.fill(); g.globalAlpha = 1;
          if (glossy) { ell(x + 7, y - ry * 0.05, 3, 3); g.fill(); }
        }
        if (sadish) { g.fillStyle = 'rgba(165,225,255,0.85)'; ell(x, y + ry * 1.12, rx * 1.1, ry * (expr === 'teary' ? 0.5 : 0.3)); g.fill(); }
        g.restore();
        if (expr === 'deadpan' || expr === 'sly') { g.fillStyle = c.skin; g.fillRect(x0 - 34, ey - 44 + ly, 68, 40); line(8, ink, () => { g.moveTo(x0 - 24 + lx, ey - 4 + ly); g.lineTo(x0 + 24 + lx, ey - 4 + ly); }); }
        else if (expr === 'determined') { g.fillStyle = c.skin; g.beginPath(); g.moveTo(x0 - s * 34, ey - 6); g.lineTo(x0 + s * 34, ey - 30); g.lineTo(x0 + s * 34, ey - 60); g.lineTo(x0 - s * 34, ey - 60); g.fill(); line(7, ink, () => { g.moveTo(x0 - s * 24 + lx, ey - 10); g.lineTo(x0 + s * 24 + lx, ey - 26); }); }
        else if (sadish) { g.fillStyle = c.skin; g.beginPath(); g.moveTo(x0 - s * 36, ey - 42 + ly); g.lineTo(x0 + s * 36, ey - 16 + ly); g.lineTo(x0 + s * 36, ey - 62); g.lineTo(x0 - s * 36, ey - 62); g.fill(); line(6, ink, () => { g.moveTo(x - s * 18, y - ry * 0.98); g.quadraticCurveTo(x + s * 14, y - ry * 0.95, x + s * 24, y - ry * 0.35); }); }
        else if (expr !== 'shock') line(6, ink, () => { g.moveTo(x - s * 14, y - ry * 0.86); g.quadraticCurveTo(x + s * 10, y - ry * 1.12, x + s * rx * 1.12, y - ry * 0.45); if (c.lashes) { g.moveTo(x + s * rx, y - ry * 0.6); g.lineTo(x + s * (rx + 10), y - ry * 0.85); } });
      }
      // brows
      const by = ey - 31 * big - 16 + ly * 0.5, b = c.brow || c.hair || ink;
      line(c.browW || 10, b, () => {
        const X = x0 + lx * 0.4;
        if (expr === 'determined') { g.moveTo(X - s * 22, by + 23); g.lineTo(X + s * 20, by + 5); }
        else if (expr === 'worried' || sadish) { g.moveTo(X - s * 20, by - 7); g.quadraticCurveTo(X, by - 5, X + s * 20, by + 11); }
        else if (expr === 'sly') { const u = i ? -12 : 13; g.moveTo(X - 20, by + u + (i ? 4 : 0)); g.quadraticCurveTo(X, by + u - 5, X + 20, by + u + 3); }
        else if (expr === 'deadpan') { g.moveTo(X - 20, by + 10); g.lineTo(X + 20, by + 10); }
        else { const u = expr === 'awe' ? 0 : expr === 'shock' ? -4 : 4; g.moveTo(X - 20, by + u + 4); g.quadraticCurveTo(X, by + u - 9, X + 20, by + u + 4); }
      });
    });
    // tears
    if (expr === 'teary') [80, 176].forEach((x0, i) => {
      const s = i ? 1 : -1, p = (phase + i * 0.45) % 1, x = x0 + s * 6;
      line(9, 'rgba(170,228,255,0.6)', () => { g.moveTo(x, 158); g.quadraticCurveTo(x + s * 6, 190, x + s * 4, 236); });
      const y = 160 + p * 76; g.fillStyle = '#d8f4ff'; g.beginPath(); g.moveTo(x + s * 4, y - 15); g.quadraticCurveTo(x + s * 4 + 13, y + 6, x + s * 4, y + 10); g.quadraticCurveTo(x + s * 4 - 13, y + 6, x + s * 4, y - 15); g.fill();
      g.fillStyle = '#fff'; ell(x + s * 4 - 2, y + 2, 2.4, 3); g.fill();
    });
    // mouth
    const my = 190, X = 128 + lx * 0.4, dark = '#5a1c22';
    const open = (w, h) => { g.save(); g.beginPath(); g.moveTo(X - w, my - 8); g.quadraticCurveTo(X, my - 13, X + w, my - 8); g.quadraticCurveTo(X + w * 0.9, my + h, X, my + h); g.quadraticCurveTo(X - w * 0.9, my + h, X - w, my - 8); g.fillStyle = dark; g.fill(); g.clip(); g.fillStyle = '#ff7f7f'; ell(X, my + h + 2, w * 0.62, h * 0.5); g.fill(); g.fillStyle = '#fff'; g.fillRect(X - w, my - 14, w * 2, 11); g.restore(); };
    if (talk > 0.06) { open(sadish || expr === 'worried' ? 18 : 24, 4 + talk * 32); return; }
    if (expr === 'smile') line(7, ink, () => { g.moveTo(X - 24, my - 6); g.quadraticCurveTo(X, my + 17, X + 24, my - 6); });
    else if (expr === 'proud') line(7, ink, () => { g.moveTo(X - 20, my - 2); g.quadraticCurveTo(X + 6, my + 13, X + 26, my - 10); });
    else if (expr === 'grin') open(33, 27);
    else if (expr === 'awe') { g.fillStyle = dark; ell(X, my + 3, 13, 16); g.fill(); g.fillStyle = '#ff7f7f'; ell(X, my + 12, 8, 6); g.fill(); }
    else if (expr === 'shock') { g.fillStyle = dark; ell(X, my + 8, 17, 22); g.fill(); g.fillStyle = '#ff7f7f'; ell(X, my + 21, 11, 8); g.fill(); }
    else if (expr === 'worried') line(7, ink, () => { g.moveTo(X - 24, my + 5); g.quadraticCurveTo(X - 12, my - 9, X, my + 1); g.quadraticCurveTo(X + 12, my + 10, X + 24, my - 2); });
    else if (expr === 'sad') line(7, ink, () => { g.moveTo(X - 17, my + 7); g.quadraticCurveTo(X, my - 11, X + 17, my + 7); });
    else if (expr === 'teary') { line(7, ink, () => { g.moveTo(X - 22, my + 8); g.quadraticCurveTo(X - 14, my - 9, X - 4, my - 3); g.quadraticCurveTo(X + 4, my + 1, X + 10, my - 5); g.quadraticCurveTo(X + 18, my - 7, X + 22, my + 8); }); line(5, 'rgba(120,50,45,0.5)', () => { g.moveTo(X - 8, my + 17); g.lineTo(X + 8, my + 17); }); }
    else if (expr === 'squeeze') line(7, ink, () => { g.moveTo(X - 25, my); g.lineTo(X - 12, my - 7); g.lineTo(X, my + 1); g.lineTo(X + 12, my - 7); g.lineTo(X + 25, my); });
    else if (expr === 'determined') line(8, ink, () => { g.moveTo(X - 19, my + 2); g.quadraticCurveTo(X, my - 5, X + 19, my + 2); });
    else if (expr === 'deadpan' || expr === 'stare') line(7, ink, () => { g.moveTo(X - 19, my); g.lineTo(X + 19, my); });
    else if (expr === 'sly') line(7, ink, () => { g.moveTo(X - 22, my + 2); g.quadraticCurveTo(X + 10, my + 12, X + 28, my - 14); });
    else line(7, ink, () => { g.moveTo(X - 13, my - 1); g.quadraticCurveTo(X, my + 7, X + 13, my - 1); });
  }

  // ---------- hair and hats (all in head space: head is a 1x1x1 rounded cube) ----------
  const HAIR = {
    wavy(h, m, u) { // Kit: tousled black waves
      put(h, sbox(1.13, 0.44, 1.12, 0.2, 5), m, [0, 0.4, -0.04]);
      put(h, sbox(1.13, 0.74, 0.42, 0.18, 5), m, [0, 0.1, -0.38]);
      const top = grp(h); u.sway.push(top);
      [[-0.36, 0.63, 0.16, 0.5, 0.26, 0.5, 0.1, 0.5, 0.35], [0.02, 0.69, 0.02, 0.58, 0.28, 0.56, 0, 0.2, -0.08], [0.36, 0.62, 0.1, 0.48, 0.26, 0.5, 0.1, -0.5, -0.36], [-0.2, 0.64, -0.34, 0.5, 0.26, 0.44, -0.3, 0.2, 0.16], [0.24, 0.63, -0.34, 0.5, 0.26, 0.44, -0.3, -0.3, -0.2]].forEach(a => put(top, sbox(a[3], a[4], a[5], 0.125, 5), m, a.slice(0, 3), a.slice(6)));
      const lock = (pts, sc) => put(h, horn(pts, 9, 9), m, [0, 0, 0], null, sc);
      put(top, horn([[0, 0, 0, 0.13], [-0.03, 0.2, 0.04, 0.1], [0.12, 0.34, 0.1, 0.02]], 8, 7), m, [0.1, 0.72, 0.22]); put(top, horn([[0, 0, 0, 0.11], [0.06, 0.14, 0.0, 0.08], [0.2, 0.2, 0.02, 0.015]], 8, 7), m, [0.24, 0.7, 0.16]);
      // fringe: S-curved locks from a side parting, tips flicking outwards
      const F = (x0, x1, x2, y2, r) => lock([[x0, 0.56, 0.36, r], [lerp(x0, x1, 0.6), 0.5, 0.52, r * 1.1], [x1, 0.38, 0.555, r * 0.85], [lerp(x1, x2, 0.6), lerp(0.38, y2, 0.75), 0.56, r * 0.5], [x2, y2, 0.565, 0.012]]);
      F(0.1, -0.44, -0.6, 0.15, 0.16); F(0.14, -0.26, -0.42, 0.245, 0.17); F(0.18, -0.04, -0.2, 0.275, 0.17); F(0.2, 0.16, 0.03, 0.285, 0.16); F(0.22, 0.38, 0.27, 0.255, 0.16); F(0.26, 0.5, 0.58, 0.13, 0.15);
      // back: overlapping S-waves of uneven length, all flowing the same way
      [[-0.46, 0.5, -0.36, 0.17], [-0.2, 0.56, -0.5, 0.2], [0.08, 0.58, -0.42, 0.21], [0.33, 0.55, -0.54, 0.2], [0.5, 0.46, -0.34, 0.16], [-0.34, 0.3, -0.56, 0.17], [-0.04, 0.3, -0.6, 0.19], [0.22, 0.26, -0.44, 0.17]].forEach(([x, y0, y1, w], i) => { const z = i > 4 ? -0.55 : -0.47, q = 0.09; lock([[x, y0, z + 0.06, w * 0.7], [x + q, lerp(y0, y1, 0.3), z - 0.08, w], [x - q * 0.4, lerp(y0, y1, 0.62), z - 0.05, w * 0.85], [x + q * 0.6, lerp(y0, y1, 0.86), z - 0.07, w * 0.45], [x + q * 2, y1 - 0.03, z - 0.14, 0.012]]); });
      [-1, 1].forEach(s => { put(h, sbox(0.16, 0.5, 0.34, 0.075), m, [s * 0.51, 0.16, -0.22]); lock([[s * 0.52, 0.3, 0.3, 0.1], [s * 0.565, 0.1, 0.34, 0.09], [s * 0.54, -0.06, 0.36, 0.05], [s * 0.58, -0.16, 0.4, 0.01]]); });
    },
    short(h, m) {
      put(h, sbox(1.11, 0.36, 1.11, 0.16, 5), m, [0, 0.42, -0.02]); put(h, sbox(1.11, 0.66, 0.4, 0.14), m, [0, 0.14, -0.38]);
      [-1, 1].forEach(s => put(h, sbox(0.12, 0.34, 0.5, 0.05), m, [s * 0.51, 0.2, -0.16]));
      put(h, sbox(0.66, 0.2, 0.2, 0.09, 5), m, [-0.16, 0.41, 0.5], [0, 0, 0.16]); put(h, sbox(0.4, 0.2, 0.2, 0.09, 5), m, [0.3, 0.43, 0.49], [0, 0, -0.3]);
    },
    puff(h, m) {
      const r = rng(77);
      for (let i = 0; i < 30; i++) { const a = i * 2.399, y = 0.16 + 0.62 * (i / 29), q = Math.sqrt(1 - Math.pow((y - 0.16) / 0.72, 2)) * 0.6; const x = Math.cos(a) * q, z = Math.sin(a) * q - 0.08; if (z > 0.28 && y < 0.42) continue; put(h, sbox(0.42, 0.42, 0.42, 0.19, 5), m, [x, y, z], [r() * 3, r() * 3, 0]); }
      put(h, sbox(1.1, 0.5, 0.7, 0.18), m, [0, 0.3, -0.24]);
    },
    long(h, m, u) {
      HAIR.short(h, m); const b = grp(h, 0, 0.1, -0.5); u.sway.push(b); put(b, tbox(1.0, 0.24, 0.82, 0.18, 1.15, 0.11, 5), m, [0, -0.45, -0.05]);
      [-1, 1].forEach(s => put(h, sbox(0.17, 0.95, 0.3, 0.08), m, [s * 0.52, -0.1, 0.16]));
    },
    tails(h, m, u) {
      put(h, sbox(1.11, 0.4, 1.11, 0.18, 5), m, [0, 0.41, -0.02]); put(h, sbox(1.11, 0.7, 0.4, 0.14), m, [0, 0.12, -0.38]);
      [-0.34, 0, 0.34].forEach((x, i) => put(h, sbox(0.36, 0.26, 0.18, 0.085, 5), m, [x, 0.36 + (i === 1 ? 0.03 : 0), 0.5], [0, 0, x * -0.5]));
      [-1, 1].forEach(s => { const t = grp(h, s * 0.6, 0.38, -0.2); u.sway.push(t); put(t, ball(0.13), mat('#ffd34d'), [0, 0, 0]); [[0.2, -0.12, 0.4], [0.3, -0.42, 0.38], [0.27, -0.72, 0.27]].forEach(([x, y, w]) => put(t, sbox(w, 0.38, w, w * 0.42, 5), m, [s * x, y, 0], [0, 0, s * 0.25])); });
    },
    mohawk(h, m) { put(h, sbox(1.06, 0.2, 1.0, 0.09), mat('#3a2c34', { roughness: 0.9 }), [0, 0.45, -0.05]); for (let i = 0; i < 5; i++) put(h, tbox(0.1, 0.16, 0.26, 0.34, 0.5, 0.04), m, [0, 0.68 + Math.sin(i / 4 * PI) * 0.12, 0.4 - i * 0.22], [0.35 - i * 0.28, 0, 0]); },
  };

  // ---------- the cast ----------
  const CAST = {
    kit: {
      id: 'kit', name: 'Kit', hd: true, skin: '#eab58c', iris: '#a8662e', hair: '#2a2438', brow: '#1c1826', hairStyle: 'wavy', top: '#e6a51f', rib: '#b87a12', bottom: '#2f3963', shoe: '#8a4b2a', sole: '#f1e4c8', boots: true, hoodie: '#e6a51f', drawstring: '#fff3d6', headset: '#17877f', headsetGlow: '#35f0dc', backpack: '#a83d4a',
      extra(b) { // chest emblem: a small pixel sprout (Lumenvale's crest)
        const m = mat('#fff3d6', { roughness: 0.7 }); [[0, 0], [0, 1], [-1, 2], [1, 2], [-2, 3], [2, 3], [-1, 3], [1, 3]].forEach(([x, y]) => put(b.chest, sbox(0.046, 0.046, 0.02, 0.003), m, [x * 0.046, 0.52 + y * 0.046, b.D / 2 + 0.004]));
      },
    },
  };
  const wood = '#a8713f', gold = { roughness: 0.28, metalness: 0.65, emissive: '#5a3500', emissiveIntensity: 0.5 };
  const FOLK = [
    { // 0 saucepan knight
      name: 'PotLidPaul', skin: '#f1c9a5', hair: '#7a4a2a', hairStyle: 'short', top: '#8c93a3', bottom: '#4a3a34', shoe: '#5e4532', tunic: '#c2453d', iris: '#3f7d5a',
      extra(b) {
        const st = mat('#aab4c2', { roughness: 0.25, metalness: 0.7 });
        put(b.head, cyl(0.66, 0.6, 0.5, 24), st, [0, 0.62, -0.03]); put(b.head, torus(0.665, 0.035), st, [0, 0.4, -0.03], [PI / 2, 0, 0]);
        const hd = put(b.head, sbox(0.16, 0.1, 0.85, 0.045), mat('#2b2b33'), [0.62, 0.62, -0.75]); hd.rotation.y = -0.6; put(b.head, ball(0.05), st, [0.4, 0.62, -0.42]);
        const sp = grp(b.chest, 0.1, 0.7, -b.D / 2 - 0.12); sp.rotation.z = -0.7; put(sp, cyl(0.055, 0.055, 1.7, 8), mat(wood), [0, 0.1, 0]); put(sp, ball(0.23), mat(wood), [0, 1.05, 0], null, [1, 1.3, 0.45]);
        put(b.fores[0], cyl(0.44, 0.44, 0.07, 24), st, [-0.26, -0.22, 0], [0, 0, PI / 2]); put(b.fores[0], ball(0.09), mat('#2b2b33'), [-0.34, -0.22, 0]);
      } },
    { // 1 glow-mushroom gardener
      name: 'SporeMom', skin: '#8d5a3b', hair: '#e8ddc8', hairStyle: 'long', brow: '#d8c9ac', lashes: true, top: '#6b4a93', bottom: '#3a2d55', shoe: '#4b372c', iris: '#5ac8b0', w: 1.04,
      extra(b) {
        const cap = mat('#1d8a8f', { roughness: 0.45 });
        const g = grp(b.head, 0, 0.5, -0.02); g.rotation.z = -0.1;
        put(g, new T.SphereGeometry(1.0, 24, 10, 0, PI * 2, 0, PI / 2), cap, [0, 0, 0], null, [1, 0.72, 1]); put(g, cyl(0.99, 0.6, 0.14, 24), mat('#e9d8bd'), [0, -0.06, 0]);
        [[0, 0.75, 0.2], [0.55, 0.4, 0.16], [-0.6, 0.42, 0.18], [0.1, 0.42, 0.14], [-0.2, 0.36, 0.15], [0.35, 0.36, 0.17]].forEach(([, , r], i) => { const a = i * 1.05 + 0.6, e = i ? 0.5 + (i % 2) * 0.25 : 1.45; put(g, ball(r), glow('#9dffe0', 1.25), [Math.sin(a) * Math.cos(e) * 0.97, Math.sin(e) * 0.7, Math.cos(a) * Math.cos(e) * 0.97], null, [1, 0.55, 1]); });
      } },
    { // 2 tall starry wizard
      name: 'OldManLag', skin: '#f5d6b8', hair: '#d9d4e2', hairStyle: 'long', top: '#3b4bb0', bottom: '#2a2f6b', shoe: '#33284a', leg: 1.08, w: 0.9, robe: '#3b4bb0', beard: '#e6e2ee', brow: '#e6e2ee', iris: '#4d7fd6',
      extra(b) {
        const m = cloth('#3b4bb0'), g = grp(b.head, 0, 0.52, -0.02); put(g, cyl(0.92, 0.95, 0.08, 24), m); put(g, torus(0.55, 0.09), mat('#f0b93a', gold), [0, 0.09, 0], [PI / 2, 0, 0]);
        put(g, horn([[0, 0, 0, 0.56], [0, 0.45, -0.03, 0.4], [0.08, 0.85, -0.05, 0.24], [0.42, 1.1, -0.05, 0.12], [0.72, 1.0, -0.05, 0.02]], 14, 14), m); put(g, flat(starPts(0.14, 0.06), 0.05), glow('#ffd870', 1.8), [0.74, 0.9, -0.05]);
        put(g, flat(starPts(0.15, 0.065), 0.04), mat('#f0b93a', gold), [-0.05, 0.42, 0.42], [-0.3, 0, 0.2]);
        const s = grp(b.hands[0], 0, -0.04, 0.08); b.u.props.push(s); s.userData.off = [-0.06, -0.02, 0.2]; put(s, cyl(0.045, 0.055, 2.3, 8), mat(wood), [0, 0.1, 0]); put(s, new T.OctahedronGeometry(0.2), glow('#ff7de0', 1.7), [0, 1.38, 0]);
      } },
    { // 3 small frog-hood kid
      name: 'RibbitKing', skin: '#d9a07a', hair: '#2d2130', hairStyle: 'none', brow: '#2d2130', leg: 0.8, torso: 0.86, headS: 1.2, top: '#4f9d45', rib: '#36752f', bottom: '#8fc45c', shoe: '#e0b13c', iris: '#5c8a2e', freckles: true,
      extra(b) {
        const m = cloth('#4f9d45'); put(b.head, sbox(1.18, 0.38, 1.14, 0.17, 5), m, [0, 0.45, -0.05]); put(b.head, sbox(1.18, 1.1, 0.5, 0.17, 5), m, [0, 0.02, -0.38]); [-1, 1].forEach(s => { put(b.head, sbox(0.14, 1.05, 0.9, 0.06), m, [s * 0.54, 0, -0.06]); put(b.head, ball(0.23), m, [s * 0.34, 0.74, 0.22]); put(b.head, ball(0.165), mat('#fdf8e6'), [s * 0.34, 0.77, 0.32]); put(b.head, ball(0.085), mat('#17121c', { roughness: 0.2 }), [s * 0.34, 0.78, 0.44]); });
        put(b.head, sbox(1.14, 0.14, 0.9, 0.06), m, [0, -0.52, -0.06]); put(b.chest, sbox(0.62, 0.62, 0.06, 0.028), cloth('#c9e58d'), [0, 0.4, b.D / 2]);
      } },
    { // 4 cardboard robot
      name: 'BoxBoy_9000', skin: '#a86f4c', hair: '#17131a', hairStyle: 'short', top: '#d4d0c4', bottom: '#59606e', shoe: '#c44f3a', leg: 0.92, iris: '#7a4a24',
      extra(b) {
        const c = mat('#c0905a', { roughness: 0.95 }), d = mat('#94683a', { roughness: 0.95 }), tp = mat('#e8dcb8', { roughness: 0.5 });
        put(b.chest, sbox(1.26, 0.98, 0.92, 0.025), c, [0, 0.52, 0]); put(b.chest, sbox(0.16, 1.0, 0.94, 0.012), tp, [0.42, 0.52, 0]);
        put(b.chest, sbox(0.5, 0.34, 0.03, 0.012), mat('#2c3440'), [-0.2, 0.68, 0.465]); [['#ff5a5a', 0], ['#ffd34d', 1], ['#5aff9c', 2]].forEach(([k, i]) => put(b.chest, cyl(0.055, 0.055, 0.04, 12), glow(k, 1.4), [-0.36 + i * 0.16, 0.36, 0.47], [PI / 2, 0, 0]));
        put(b.head, sbox(1.22, 0.62, 1.22, 0.025), c, [0, 0.66, 0]); [-1, 1].forEach(s => { put(b.head, sbox(0.6, 0.03, 0.42, 0.012), d, [s * 0.3, 1.0, 0.72], [-0.5, 0, 0]); put(b.head, cyl(0.13, 0.13, 0.05, 16), mat('#eef1f4'), [s * 0.27, 0.72, 0.61], [PI / 2, 0, 0]); put(b.head, cyl(0.055, 0.055, 0.07, 12), mat('#17121c'), [s * 0.27 + 0.03, 0.72, 0.61], [PI / 2, 0, 0]); });
        put(b.head, cyl(0.025, 0.025, 0.5, 8), mat('#e4574a'), [0.3, 1.2, -0.1], [0, 0, -0.2]); put(b.head, ball(0.1), glow('#ff6d4a', 1.8), [0.35, 1.48, -0.1]);
      } },
    { // 5 duck-ring swimmer
      name: 'QuackAttack', skin: '#f1c9a5', hair: '#d2592a', hairStyle: 'puff', brow: '#a8431c', top: '#ececf4', bottom: '#2a9d8f', shoe: '#ff7a59', sole: '#ffd9c7', freckles: true, iris: '#2f8f86', stripes: '#3c6fb8',
      extra(b) {
        const y = mat('#ffcf33', { roughness: 0.3 }), g = grp(b.chest, 0, 0.12, 0); put(g, torus(0.76, 0.23, PI * 2, 12, 28), y, [0, 0, 0], [PI / 2, 0, 0], [1, 0.86, 1]);
        put(g, ball(0.27, 18, 14), y, [0, 0.42, 0.84]); put(g, ball(0.2), y, [0, 0.2, 0.8]); put(g, sbox(0.28, 0.09, 0.24, 0.045, 5), mat('#ff8a2b', { roughness: 0.3 }), [0, 0.38, 1.12]); [-1, 1].forEach(s => put(g, ball(0.045), mat('#17121c', { roughness: 0.2 }), [s * 0.13, 0.5, 1.05]));
        put(g, horn([[0, 0, 0, 0.14], [0, 0.18, -0.12, 0.08], [0, 0.34, -0.1, 0.01]], 8, 6), y, [0, 0.12, -0.8]);
        put(b.head, torus(0.6, 0.05), mat('#22456e'), [0, 0.36, -0.02], [PI / 2 - 0.12, 0, 0]); [-1, 1].forEach(s => { put(b.head, cyl(0.19, 0.19, 0.12, 20), mat('#22456e'), [s * 0.22, 0.47, 0.58], [PI / 2 - 0.2, 0, 0]); put(b.head, cyl(0.15, 0.15, 0.14, 20), mat('#7fe3ff', { roughness: 0.1, emissive: '#1a6b88' }), [s * 0.22, 0.47, 0.585], [PI / 2 - 0.2, 0, 0]); });
      } },
    { // 6 big bearded king with tiny crown
      name: 'TankTopTony', skin: '#e2a981', hair: '#6b3a1e', hairStyle: 'short', beard: '#6b3a1e', leg: 0.92, w: 1.34, d: 1.25, torso: 1.1, armW: 1.22, headS: 1.02, top: '#b5383f', bottom: '#3c3440', shoe: '#2b2430', cape: '#6a2f8f', iris: '#5a7a3a', bareArms: true,
      extra(b) { const g = mat('#f3bf3e', gold), c = grp(b.head, 0.12, 0.68, 0); c.rotation.z = -0.2; put(c, cyl(0.27, 0.25, 0.14, 16), g); for (let i = 0; i < 6; i++) put(c, cone(0.075, 0.2, 6), g, [Math.sin(i * PI / 3) * 0.22, 0.15, Math.cos(i * PI / 3) * 0.22]); put(b.chest, sbox(1.42, 0.16, 0.76, 0.05), mat('#2b2430'), [0, 0.06, 0]); put(b.chest, sbox(0.34, 0.24, 0.1, 0.04), g, [0, 0.06, b.D / 2 + 0.04]); } },
    { // 7 cactus on the head
      name: 'pls_no_hugs', skin: '#c98f66', hair: '#2a1f22', hairStyle: 'short', top: '#e8784f', bottom: '#4d6fae', shoe: '#f0ece0', w: 0.94, overalls: '#4d6fae', iris: '#7a4a24',
      extra(b) {
        const p = mat('#c8623c', { roughness: 0.8 }), gr = mat('#3f8f56', { roughness: 0.7 }), g = grp(b.head, 0, 0.6, -0.02); b.u.sway.push(g);
        put(g, cyl(0.44, 0.32, 0.36, 18), p, [0, 0.14, 0]); put(g, cyl(0.49, 0.49, 0.12, 18), p, [0, 0.33, 0]); put(g, cyl(0.42, 0.42, 0.03, 18), mat('#4b3322', { roughness: 1 }), [0, 0.39, 0]);
        put(g, sbox(0.36, 0.85, 0.36, 0.17, 5), gr, [0, 0.78, 0]); put(g, sbox(0.3, 0.18, 0.2, 0.09, 5), gr, [0.28, 0.72, 0]); put(g, sbox(0.19, 0.38, 0.19, 0.09, 5), gr, [0.41, 0.87, 0]); put(g, sbox(0.3, 0.17, 0.2, 0.08, 5), gr, [-0.27, 0.88, 0]); put(g, sbox(0.18, 0.3, 0.18, 0.085, 5), gr, [-0.38, 1.0, 0]);
        const w = mat('#f4f2d8'), r = rng(9); for (let i = 0; i < 18; i++) put(g, sbox(0.02, 0.02, 0.07, 0.004), w, [(r() - 0.5) * 0.28, 0.5 + r() * 0.6, 0.19]);
        for (let i = 0; i < 5; i++) put(g, ball(0.08), mat('#ff7fb2'), [Math.cos(i * 1.257) * 0.1, 1.23, Math.sin(i * 1.257) * 0.1]); put(g, ball(0.06), mat('#ffe27a'), [0, 1.28, 0]);
      } },
    { // 8 twin tails, star glasses, long-ear hoodie colours
      name: 'xX_Stella_Xx', skin: '#f7d9c4', hair: '#ef6fae', hairStyle: 'tails', brow: '#c24b88', lashes: true, top: '#7b5cd6', bottom: '#2d2748', shoe: '#ff9ed0', skirt: '#ff9ed0', w: 0.9, iris: '#a04ad0',
      extra(b) {
        const m = mat('#ffd34d', { roughness: 0.25, emissive: '#6a4a00' }), ln = mat('#ff6fb8', { roughness: 0.1, transparent: true, opacity: 0.45 });
        const g = grp(b.head, 0, 0.42, 0.62); g.rotation.x = -0.35; [-1, 1].forEach(s => { put(g, flat(starPts(0.25, 0.15), 0.06), m, [s * 0.26, 0, 0]); put(g, flat(starPts(0.17, 0.1), 0.08), ln, [s * 0.26, 0, 0]).castShadow = false; }); put(g, sbox(0.16, 0.05, 0.05, 0.02), m);
        put(b.chest, flat(starPts(0.2, 0.09), 0.04), m, [0, 0.62, b.D / 2 + 0.01]);
      } },
    { // 9 fishbowl diver
      name: 'Captain Bubbles', skin: '#8d5a3b', hair: '#1b1519', hairStyle: 'puffS', top: '#d8842f', bottom: '#8f5420', shoe: '#5a5f6b', w: 1.08, iris: '#6a3d1c', headS: 1.0,
      extra(b) {
        const br = mat('#c99a44', { roughness: 0.3, metalness: 0.6 }); put(b.neck, torus(0.56, 0.11, PI * 2, 10, 28), br, [0, 0.04, 0], [PI / 2, 0, 0]);
        const gl = std({ color: '#9fe4ff', roughness: 0.05, transparent: true, opacity: 0.17, depthWrite: false }); const s = put(b.head, new T.SphereGeometry(0.93, 28, 18), gl, [0, 0.08, 0]); s.castShadow = s.receiveShadow = false; s.renderOrder = 3;
        put(b.head, new T.TorusGeometry(0.8, 0.022, 6, 16, 0.9), glow('#e8fbff', 1.1), [0, 0.08, 0.36], [0, 0, 2.2]).castShadow = false;
        const f = grp(b.head); b.u.fish = f; const o = mat('#ff6a3a', { roughness: 0.3, emissive: '#5a1400' }); put(f, ball(0.11), o, [0, 0, 0], null, [1.4, 1, 0.65]); put(f, cone(0.1, 0.16, 4), o, [-0.2, 0, 0], [0, 0, -PI / 2], [1, 1, 0.4]); put(f, ball(0.028), mat('#17121c'), [0.09, 0.03, 0.06]);
        put(b.chest, cyl(0.15, 0.15, 0.08, 16), br, [0, 0.6, b.D / 2], [PI / 2, 0, 0]);
      } },
    { // 10 birthday cake hat
      name: 'CakeDay', skin: '#f5d6b8', hair: '#c98f3c', hairStyle: 'short', brow: '#9c6a24', top: '#58b7d8', bottom: '#e8e2d4', shoe: '#e0567c', scarf: '#e0567c', iris: '#3b7fc4', torso: 0.95,
      extra(b) {
        const g = grp(b.head, 0, 0.58, 0); g.rotation.z = 0.08; const sp = mat('#f3d59b', { roughness: 0.9 }), ic = mat('#ff9fc0', { roughness: 0.35 }), cr = mat('#fff6ea', { roughness: 0.5 });
        put(g, cyl(0.62, 0.62, 0.34, 24), sp, [0, 0.17, 0]); put(g, cyl(0.65, 0.65, 0.13, 24), ic, [0, 0.36, 0]); put(g, cyl(0.42, 0.42, 0.28, 24), sp, [0, 0.54, 0]); put(g, cyl(0.45, 0.45, 0.12, 24), cr, [0, 0.7, 0]);
        for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9; put(g, ball(0.09), ic, [Math.cos(a) * 0.6, 0.29 - (i % 2) * 0.05, Math.sin(a) * 0.6]); put(g, ball(0.08), cr, [Math.cos(a) * 0.62, 0.04, Math.sin(a) * 0.62]); }
        [-0.22, 0, 0.22].forEach((x, i) => { put(g, cyl(0.035, 0.035, 0.26, 8), mat(['#4fc3e8', '#ffd34d', '#8fd06a'][i]), [x, 0.88, i === 1 ? 0.12 : 0]); put(g, ball(0.055), glow('#ffb640', 3), [x, 1.08, i === 1 ? 0.12 : 0], null, [1, 1.7, 1]); });
      } },
    { // 11 traffic cone and hi-vis vest
      name: 'Do Not Enter', skin: '#a86f4c', hair: '#17131a', hairStyle: 'short', top: '#39424f', bottom: '#29303b', shoe: '#c98a3a', vest: '#d5f03c', leg: 1.04, iris: '#6a4020', shades: true,
      extra(b) { const o = mat('#ff6a1f', { roughness: 0.45 }), w = mat('#fbfbf4', { emissive: '#444444' }), g = grp(b.head, 0, 0.53, 0); g.rotation.z = -0.07; put(g, sbox(1.22, 0.1, 1.22, 0.04), o); put(g, cyl(0.1, 0.48, 1.15, 24), o, [0, 0.6, 0]); put(g, cyl(0.29, 0.385, 0.24, 24), w, [0, 0.45, 0]); put(g, cyl(0.17, 0.24, 0.17, 24), w, [0, 0.83, 0]); } },
  ];
  function folk(i) { const n = ((i % 12) + 12) % 12; return Object.assign({ id: 'folk' + n, sole: '#f0ece2' }, FOLK[n]); }

  // ---------- avatar ----------
  function makeAvatar(c) {
    const root = new T.Group(), u = root.userData; Object.assign(u, { c, kind: 'avatar', isCharacter: true, sway: [], props: [] });
    const L = 0.95 * (c.leg || 1), TH = 1.0 * (c.torso || 1), W = 0.96 * (c.w || 1), D = 0.56 * (c.d || 1), aw = c.armW || 1, HS = c.headS || 1.1;
    const top = cloth(c.top), rib = cloth(c.rib || c.top), bot = cloth(c.bottom), skin = mat(c.skin, { roughness: 0.55 }), shoe = mat(c.shoe, { roughness: 0.6 }), sole = mat(c.sole || '#f0ece2', { roughness: 0.8 });
    const hips = grp(root, 0, L, 0); u.hipY = L;
    // legs: hip pivot -> knee pivot
    const th = L * 0.46, knees = [], legs = [-1, 1].map(s => {
      const p = grp(hips, s * W * 0.25, 0, 0); put(p, tbox(0.42 * Math.sqrt(c.w || 1), 0.46, 0.38, 0.42, th + 0.16, 0.1), bot, [0, -th / 2 + 0.02, 0]);
      const k = grp(p, 0, -th, 0); knees.push(k); const sh = L - th;
      put(k, tbox(0.38, 0.42, c.boots ? 0.38 : 0.42, 0.44, sh - 0.1, 0.09), bot, [0, -(sh - 0.1) / 2 + 0.06, 0]);
      if (c.boots) { put(k, sbox(0.46, 0.3, 0.5, 0.08), shoe, [0, -sh + 0.27, 0]); put(k, sbox(0.5, 0.1, 0.54, 0.045), mat('#c98a4e', { roughness: 0.8 }), [0, -sh + 0.42, 0]); [0.3, 0.2].forEach(y => put(k, sbox(0.24, 0.035, 0.03, 0.01), mat('#fff3d6'), [0, -sh + y, 0.255])); }
      put(k, sbox(0.46, 0.22, 0.66, 0.1, 5), shoe, [0, -sh + 0.15, 0.09]); put(k, sbox(0.48, 0.08, 0.7, 0.035), sole, [0, -sh + 0.04, 0.09]);
      return p;
    });
    const chest = grp(hips); put(chest, tbox(W * 0.94, D * 0.94, W, D, TH, 0.13, 5), top, [0, TH / 2, 0]);
    put(chest, sbox(W * 0.94, 0.26, D * 0.92, 0.1), bot, [0, -0.02, 0]);
    // arms: shoulder pivot -> elbow pivot -> hand
    const fores = [], hands = [], fingers = [], arms = [-1, 1].map((s, i) => {
      const p = grp(chest, s * (W / 2 + 0.17 * aw), TH - 0.12, 0), up = c.bareArms ? skin : top;
      put(p, sbox(0.38 * aw, 0.6, 0.42 * aw, 0.13, 5), up, [0, -0.18, 0]); if (c.bareArms) put(p, sbox(0.42 * aw, 0.26, 0.46 * aw, 0.12), top, [0, 0, 0]);
      const f = grp(p, 0, -0.42, 0); fores.push(f); put(f, sbox(0.36 * aw, 0.42, 0.4 * aw, 0.13, 5), up, [0, -0.11, 0]); put(f, sbox(0.38 * aw, 0.11, 0.42 * aw, 0.045), rib, [0, -0.3, 0]);
      const h = grp(f, 0, -0.45, 0); hands.push(h); put(h, sbox(0.31 * aw, 0.28, 0.35 * aw, 0.12, 5), skin); put(h, sbox(0.13, 0.2, 0.14, 0.06, 5), skin, [-s * 0.14 * aw, 0.03, 0.14], [0.3, 0, -s * 0.4]);
      const fi = grp(h, 0, -0.14, 0.07); put(fi, sbox(0.115, 0.26, 0.12, 0.055, 5), skin, [0, -0.08, 0]); fi.visible = false; fingers.push(fi);
      return p;
    });
    // head: neck pivot -> head (face centre)
    const neck = grp(chest, 0, TH + 0.0, 0); put(neck, cyl(0.2, 0.22, 0.2, 12), skin, [0, 0, 0]);
    const head = grp(neck, 0, 0.5 * HS + 0.02, 0); head.scale.setScalar(HS);
    const faceCv = canvas(c.hd ? 512 : 256), faceTex = ctex(faceCv), faceMat = std({ map: faceTex, roughness: 0.5 });
    const hm = new T.Mesh(sbox(1, 1, 1, 0.17, 5), [skin, skin, skin, skin, faceMat, skin]); hm.castShadow = hm.receiveShadow = true; head.add(hm);
    [-1, 1].forEach(s => put(head, sbox(0.1, 0.2, 0.16, 0.045), skin, [s * 0.52, -0.02, 0.02]));
    const b = { c, u, root, hips, chest, neck, head, legs, knees, arms, fores, hands, W, D, TH };
    if (c.hairStyle === 'puffS') put(head, sbox(1.06, 0.3, 1.06, 0.14, 5), hairM(c.hair), [0, 0.42, -0.02]);
    else if (HAIR[c.hairStyle]) HAIR[c.hairStyle](head, hairM(c.hair), u);

    if (c.hoodie) {
      const m = top; put(chest, sbox(W * 1.03, 0.15, D * 1.05, 0.06), rib, [0, 0.05, 0]); // ribbed hem
      put(chest, tbox(0.42, 0.06, 0.66, 0.06, 0.3, 0.028), m, [0, 0.27, D / 2 + 0.02]); [-1, 1].forEach(s => put(chest, sbox(0.035, 0.24, 0.03, 0.012), rib, [s * 0.265, 0.27, D / 2 + 0.05], [0, 0, s * 0.42]));
      put(chest, torus(0.4, 0.15, PI * 2, 10, 24), m, [0, TH + 0.0, 0.0], [PI / 2 - 0.12, 0, 0], [1.08, 0.86, 1]); // collar roll
      const hd = grp(chest, 0, TH + 0.05, -D / 2 + 0.05); u.hood = hd; put(hd, sbox(0.86, 0.5, 0.36, 0.17, 5), m, [0, -0.06, -0.12], [0.35, 0, 0]); put(hd, sbox(0.52, 0.34, 0.26, 0.12, 5), m, [0, -0.28, -0.2], [0.2, 0, 0]);
      u.strings = [-1, 1].map(s => { const g = grp(chest, s * 0.15, TH - 0.1, D / 2 + 0.07); put(g, cyl(0.022, 0.022, 0.34, 6), mat(c.drawstring), [0, -0.15, 0]); put(g, sbox(0.06, 0.09, 0.06, 0.02), mat(c.headset || c.drawstring), [0, -0.34, 0]); return g; });
    } else put(chest, torus(0.3, 0.07, PI * 2, 8, 20), rib, [0, TH, 0], [PI / 2, 0, 0], [1.1, 0.9, 1]);
    if (c.headset) {
      const m = mat(c.headset, { roughness: 0.3 }), dk = mat('#133a40', { roughness: 0.5 }), gl = glow(c.headsetGlow, 1.9);
      put(head, torus(0.665, 0.06, PI, 8, 28), m, [0, 0.14, -0.06], [0, 0, 0], [1, 1.09, 1.5]); put(head, torus(0.665, 0.022, PI, 6, 28), gl, [0, 0.14, -0.06], [0, 0, 0], [1.075, 1.16, 1]);
      [-1, 1].forEach(s => { put(head, cyl(0.25, 0.25, 0.16, 24), dk, [s * 0.6, 0.0, -0.02], [0, 0, PI / 2]); put(head, cyl(0.225, 0.25, 0.12, 24), m, [s * 0.71, 0.0, -0.02], [0, 0, -s * PI / 2]); put(head, torus(0.15, 0.03, PI * 2, 8, 24), gl, [s * 0.775, 0.0, -0.02], [0, PI / 2, 0]); });
      put(head, horn([[-0.68, -0.14, 0.06, 0.03], [-0.68, -0.34, 0.3, 0.026], [-0.46, -0.41, 0.6, 0.024]], 6, 10), dk); put(head, sbox(0.17, 0.11, 0.11, 0.05, 5), m, [-0.41, -0.41, 0.61], [0, 0.4, 0]); put(head, ball(0.03), gl, [-0.36, -0.4, 0.665]);
    }
    if (c.backpack) {
      const m = cloth(c.backpack), d = cloth('#74273a'), g = grp(chest, 0, 0.5, -D / 2 - 0.2); u.pack = g;
      put(g, sbox(0.76, 0.8, 0.36, 0.13, 5), m, [0, -0.04, 0]); put(g, sbox(0.78, 0.3, 0.4, 0.12, 5), d, [0, 0.26, -0.01]); put(g, sbox(0.52, 0.36, 0.16, 0.07, 5), m, [0, -0.2, -0.22]); put(g, sbox(0.42, 0.04, 0.04, 0.015), mat('#f3bf3e'), [0, -0.07, -0.3]);
      put(g, cyl(0.12, 0.12, 0.86, 12), cloth('#3f7f86'), [0, -0.52, -0.02], [0, 0, PI / 2]); [-0.28, 0.28].forEach(x => put(g, torus(0.125, 0.025, PI * 2, 6, 16), d, [x, -0.52, -0.02], [0, PI / 2, 0]));
      const ch = grp(g, 0.42, -0.02, -0.1); u.charm = ch; put(ch, cyl(0.012, 0.012, 0.16, 5), mat('#f3bf3e'), [0, -0.08, 0]); put(ch, flat(starPts(0.11, 0.052), 0.05), glow('#ffd870', 1.3), [0, -0.24, 0], [0, PI / 2, 0]);
      [-1, 1].forEach(s => { put(chest, sbox(0.12, 0.72, 0.06, 0.025), d, [s * 0.35, 0.6, D / 2 + 0.015]); put(chest, sbox(0.12, 0.08, D + 0.1, 0.03), d, [s * 0.35, TH - 0.02, 0]); put(chest, sbox(0.15, 0.07, 0.08, 0.02), mat('#f3bf3e', gold), [s * 0.35, 0.46, D / 2 + 0.035]); });
    }
    if (c.beard) { const m = hairM(c.beard); put(head, sbox(0.94, 0.3, 0.24, 0.11, 5), m, [0, -0.5, 0.42]); put(head, tbox(0.8, 0.24, c.robe ? 0.2 : 0.5, 0.14, c.robe ? 0.75 : 0.36, 0.09, 5), m, [0, c.robe ? -0.85 : -0.68, 0.42]); [-1, 1].forEach(s => { put(head, sbox(0.15, 0.55, 0.36, 0.07), m, [s * 0.5, -0.24, 0.24]); put(head, sbox(0.32, 0.12, 0.12, 0.055, 5), m, [s * 0.15, -0.135, 0.53], [0, 0, -s * 0.22]); }); }
    if (c.tunic) { put(chest, sbox(W * 0.66, 1.25, D + 0.06, 0.05), cloth(c.tunic), [0, 0.26, 0]); put(chest, sbox(W * 1.03, 0.13, D + 0.1, 0.04), mat('#5b3a22'), [0, 0.16, 0]); put(chest, sbox(0.2, 0.18, 0.05, 0.02), mat('#f3bf3e', gold), [0, 0.16, D / 2 + 0.05]); }
    if (c.robe) { put(hips, tbox(W * 1.0, D * 1.02, W * 1.32, D * 1.7, L * 0.8, 0.1, 5), cloth(c.robe), [0, -L * 0.36, 0]); put(hips, tbox(W * 1.3, D * 1.68, W * 1.34, D * 1.72, 0.09, 0.03), mat('#f0b93a', gold), [0, -L * 0.76, 0]); put(chest, sbox(W * 1.03, 0.12, D * 1.06, 0.05), mat('#f0b93a', gold), [0, 0.08, 0]); u.stiff = true; }
    if (c.skirt) for (let i = 0; i < 2; i++) put(hips, tbox(W * 1.0, D * 1.05, W * 1.32, D * 1.6, 0.32, 0.05), cloth(i ? c.skirt : '#fff0f7'), [0, -0.12 - (i ? 0 : 0.07), 0], null, i ? 1 : [0.97, 1, 0.97]);
    if (c.vest) { const m = cloth(c.vest), w = mat('#eef4ff', { roughness: 0.3, emissive: '#50555c' }); [-1, 1].forEach(s => put(chest, sbox(W * 0.38, TH * 0.95, D + 0.07, 0.07), m, [s * W * 0.32, TH / 2, 0])); [0.28, 0.58].forEach(y => [-1, 1].forEach(s => put(chest, sbox(W * 0.39, 0.1, D + 0.09, 0.02), w, [s * W * 0.32, y, 0]))); }
    if (c.overalls) { const m = cloth(c.overalls); put(chest, sbox(W * 1.02, 0.4, D + 0.05, 0.08), m, [0, 0.16, 0]); put(chest, sbox(W * 0.62, 0.46, 0.06, 0.025), m, [0, 0.52, D / 2 + 0.01]); [-1, 1].forEach(s => { put(chest, sbox(0.12, 0.5, D + 0.06, 0.03), m, [s * 0.27, 0.8, 0]); put(chest, ball(0.05), mat('#f3bf3e', gold), [s * 0.25, 0.68, D / 2 + 0.05]); }); }
    if (c.stripes) [0.42, 0.64, 0.86].forEach(y => put(chest, sbox(W * 0.99, 0.1, D * 1.01, 0.045), cloth(c.stripes), [0, y, 0]));
    if (c.scarf) { const m = cloth(c.scarf); put(chest, torus(0.38, 0.14, PI * 2, 8, 20), m, [0, TH + 0.01, 0], [PI / 2, 0, 0], [1.1, 0.95, 1]); const g = grp(chest, 0.22, TH - 0.02, D / 2 + 0.08); u.sway.push(g); put(g, sbox(0.24, 0.62, 0.08, 0.035), m, [0, -0.28, 0]); put(g, sbox(0.25, 0.08, 0.09, 0.03), cloth('#fff0f2'), [0, -0.42, 0]); }
    if (c.cape) { const m = cloth(c.cape), g = grp(chest, 0, TH - 0.02, -D / 2 - 0.04); u.cape = g; put(g, tbox(W * 1.0, 0.08, W * 1.35, 0.08, 1.75, 0.035), m, [0, -0.86, -0.06]); put(chest, sbox(W * 1.12, 0.22, D * 1.15, 0.1, 5), cloth('#efe6da'), [0, TH + 0.0, -0.03]); }
    if (c.shades) { const m = mat('#0d0f16', { roughness: 0.12 }); [-1, 1].forEach(s => put(head, sbox(0.4, 0.23, 0.07, 0.03), m, [s * 0.215, 0.07, 0.52], [0, 0, s * 0.04])); put(head, sbox(1.08, 0.06, 0.06, 0.02), m, [0, 0.14, 0.505]); [-1, 1].forEach(s => put(head, sbox(0.05, 0.06, 0.5, 0.02), m, [s * 0.545, 0.14, 0.26])); }
    if (c.extra) c.extra(b);
    Object.assign(u, { hips, chest, legs, knees, arms, fores, hands, fingers, neck, head, faceCv, faceTex, height: L + TH + HS });
    bake(root); setFace(root, 'neutral', 0, [0, 0]);
    return root;
  }

  function setFace(av, expr, blink = 0, look = [0, 0], talk = 0, phase = 0) {
    const u = av.userData, ph = expr === 'teary' ? Math.round((((phase % 1) + 1) % 1) * 12) % 12 : 0;
    const B = Math.round(blink * 6) / 6, Tk = Math.round(talk * 6) / 6, Lk = look.map(v => Math.round(v * 8) / 8);
    const key = [expr, B, Lk.join(), Tk, ph].join('|');
    if (u.fkey === key) return;
    u.fkey = key; paintFace(u.faceCv, u.c, expr, B, Lk, Tk, ph / 12); u.faceTex.needsUpdate = true;
  }

  // Avatar acting. See header of CONTRACT for the old options; everything here is a function of t.
  function animate(av, t, o = {}) {
    const u = av.userData, seed = o.seed !== undefined ? o.seed : (av.id % 7) * 0.9, A = u.arms, F = u.fores, Lg = u.legs, Kn = u.knees;
    const br = Math.sin(t * 2.4 + seed), sit = num(o.sit), run = num(o.run), walk = num(o.walk);
    const up = num(o.lookUp), dn = num(o.lookDown);
    let hy = u.hipY, lean = o.lean || 0, bounce = 0, bank = 0;
    u.chest.scale.set(1, 1 + br * 0.012, 1); u.chest.position.set(0, br * 0.006, 0); u.chest.rotation.set(0, 0, 0);
    u.neck.rotation.set((o.nod || 0) + Math.sin(t * 1.1 + seed) * 0.03 - up * 0.5 + dn * 0.42, o.turn || 0, Math.sin(t * 0.9 + seed) * 0.05 + (o.tilt || 0));
    u.hips.rotation.set(0, Math.sin(t * 0.7 + seed) * 0.03, 0);
    A[0].rotation.set(0.04, 0, -0.1 - br * 0.02); A[1].rotation.set(0.04, 0, 0.1 + br * 0.02); F.forEach(f => f.rotation.set(-0.22, 0, 0)); u.fingers.forEach(f => f.visible = false);
    Lg.forEach((l, i) => l.rotation.set(0, 0, (i ? 1 : -1) * 0.03)); Kn.forEach(k => k.rotation.set(0, 0, 0));
    const lk = u.stiff ? 0.45 : 1;
    if (walk && !run) {
      const p = t * 8.4 * (o.rate || 1), w = Math.sin(p) * walk;
      [w, -w].forEach((q, i) => { Lg[i].rotation.x = q * 0.58 * lk; Kn[i].rotation.x = Math.max(0, Math.cos(p + (i ? PI : 0) + 0.3)) * 0.75 * walk * lk; A[i].rotation.x = q * -0.55; F[i].rotation.x = -0.35 - Math.max(0, q) * 0.3; });
      hy += Math.abs(Math.cos(p)) * 0.05 * walk - 0.03 * walk; lean += 0.05 * walk; u.hips.rotation.y += w * 0.08; u.chest.rotation.y = -w * 0.14; bounce = Math.sin(p * 2) * 0.35 * walk;
    }
    if (run) {
      const p = t * 13.5 * (o.rate || 1), w = Math.sin(p) * run;
      [w, -w].forEach((q, i) => { Lg[i].rotation.x = (-0.25 + q * 1.02) * lk * run; Kn[i].rotation.x = (0.3 + Math.max(0, Math.cos(p + (i ? PI : 0) + 0.55)) * 1.5) * lk * run; A[i].rotation.x = q * -1.15 + 0.15; A[i].rotation.z = (i ? 1 : -1) * 0.2; F[i].rotation.x = -1.65 * run - 0.1; });
      hy += (Math.abs(Math.cos(p + 0.3)) * 0.2 - 0.07) * run; lean += 0.32 * run; u.hips.rotation.y += w * 0.16; u.chest.rotation.y = -w * 0.3; u.neck.rotation.x -= 0.24 * run; u.neck.rotation.y += w * 0.12; bank = w * 0.04; bounce = Math.sin(p * 2) * run;
    }
    if (o.crouch) { const k = num(o.crouch); Lg.forEach(l => l.rotation.x = -1.05 * k); Kn.forEach(q => q.rotation.x = 1.75 * k); lean += 0.42 * k; hy -= 0.33 * k; }
    if (o.cheer) { const p = t * 8.5 + seed, j = Math.max(0, Math.sin(p)); hy += j * 0.34; Lg.forEach((l, i) => l.rotation.x = -j * 0.35 * (i ? 1 : 0.4)); Kn.forEach((k, i) => k.rotation.x = j * 0.9 * (i ? 1 : 0.6)); A.forEach((a, i) => { a.rotation.set(-0.2, 0, (i ? 1 : -1) * (2.42 - Math.sin(p + 0.6) * 0.25)); F[i].rotation.x = -0.35 + j * 0.25; }); bounce = Math.sin(p) * 0.8; }
    if (o.wave) { A[1].rotation.set(-0.1, 0, 2.45); F[1].rotation.set(-0.1, 0, 0.25 + Math.sin(t * 10) * 0.45); }
    if (o.holdUp) { A[1].rotation.set(-2.5, 0, 0.2); F[1].rotation.x = -0.25; }
    if (o.reach) { A[1].rotation.set(-1.5 - (num(o.reach) - 1) * 0.3, 0, 0); F[1].rotation.x = -0.12; }
    if (o.armsUp) { [0, 1].forEach(i => { const s = i ? 1 : -1; A[i].rotation.set(-0.15, 0, s * (2.42 - Math.sin(t * 8) * 0.2)); F[i].rotation.x = -0.3; }); }
    if (o.selfie) { A[0].rotation.set(-1.5, 0, 0.3); F[0].rotation.x = -0.2; }
    if (o.point) { A[1].rotation.set(-1.45, -0.2, 0); F[1].rotation.x = -0.05; u.fingers[1].visible = true; }
    if (o.tapMenu) { // index hand taps the air twice a second or so: quick jab, slow return
      const p = (t * 1.9 + 0.2) % 1, tap = p < 0.18 ? smooth(p / 0.18) : 1 - smooth((p - 0.18) / 0.5), k = num(o.tapMenu);
      A[1].rotation.set(-0.72 * k - tap * 0.34, -0.42 * k, 0.12); F[1].rotation.x = -1.18 * k + tap * 0.42; u.hands[1].rotation.x = -0.1; u.fingers[1].visible = true;
    } else u.hands[1].rotation.x = 0;
    if (o.wipe) { const q = Math.sin(t * 7) * 0.09; A[1].rotation.set(-1.45, -0.62 + q, 0.35); F[1].rotation.set(-1.75, 0, 0); u.neck.rotation.x += 0.12; }
    if (o.shrug) { const k = num(o.shrug); A.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-0.35 * k, s * 0.7 * k, s * 0.42 * k); F[i].rotation.x = -1.35 * k; }); u.neck.rotation.z += 0.16 * k; }
    if (o.carry) { A.forEach((a, i) => { a.rotation.set(-1.05, (i ? -1 : 1) * 0.28, 0); F[i].rotation.x = -0.6; }); }
    if (o.fall) { A.forEach((a, i) => { a.rotation.set(-0.4, 0, (i ? 1 : -1) * (2.1 + Math.sin(t * 17 + i * 2) * 0.5)); F[i].rotation.x = -0.4; }); Lg.forEach((l, i) => { l.rotation.x = Math.sin(t * 15 + i * PI) * 0.6 - 0.3; Kn[i].rotation.x = 0.7; }); }
    if (sit) { Lg.forEach(l => l.rotation.x = -1.5 * sit); Kn.forEach(k => k.rotation.x = (o.kneel === undefined ? 1.45 : o.kneel) * sit); }
    if (o.armL) A[0].rotation.set(...o.armL); if (o.armR) A[1].rotation.set(...o.armR);
    if (o.elbowL !== undefined) F[0].rotation.x = -o.elbowL; if (o.elbowR !== undefined) F[1].rotation.x = -o.elbowR;
    u.hips.position.y = hy; u.hips.rotation.x = lean; u.hips.rotation.z = bank;
    // overlap: hair, strings, hood, pack, cape trail the body
    const wind = run * 0.5 + walk * 0.12, idl = Math.sin(t * 1.6 + seed);
    u.sway.forEach((g, i) => g.rotation.set(-bounce * 0.06 + wind * 0.12, 0, idl * 0.025 + Math.sin(t * 2.1 + i + seed) * 0.02));
    if (u.strings) u.strings.forEach((g, i) => g.rotation.set(-0.06 - Math.abs(bounce) * 0.35 - run * 0.1, 0, idl * 0.05 + bounce * 0.2 * (i ? 1 : -1)));
    if (u.hood) u.hood.rotation.x = -wind * 0.1 + bounce * 0.08; if (u.pack) { u.pack.position.y = 0.5 + bounce * 0.035; u.pack.rotation.x = -bounce * 0.07; }
    if (u.charm) u.charm.rotation.set(bounce * 0.6 + idl * 0.1, 0, 0.1); if (u.cape) u.cape.rotation.x = 0.06 + wind * 1.5 + idl * 0.03 + bounce * 0.08;
    u.props.forEach(p => { p.quaternion.copy(A[0].quaternion).multiply(F[0].quaternion).invert(); p.position.set(...p.userData.off).applyQuaternion(p.quaternion); });
    if (u.fish) { const a = t * 0.9 + seed; u.fish.position.set(Math.cos(a) * 0.72, 0.42 + Math.sin(t * 1.7) * 0.08, Math.sin(a) * 0.72); u.fish.rotation.y = -a - PI / 2; }
    const bl = ((t + seed * 3) % 3.4 + 3.4) % 3.4, blink = bl < 0.16 ? Math.sin(bl / 0.16 * PI) : 0;
    const lo = o.look || [Math.sin(t * 0.6 + seed) * 0.3, 0];
    setFace(av, o.expr || 'neutral', o.blink !== undefined ? +o.blink : (o.noBlink ? 0 : blink), [lo[0], lo[1] - up * 0.7 + dn * 0.7], num(o.talk), t * 0.8);
  }

  // Floating name tag above any avatar (sprite, always faces the camera). userData.tag.visible toggles it.
  function addTag(av, text, color = '#ffffff') {
    const cv = canvas(512, 112), g = cv.getContext('2d'); g.font = '900 60px Nunito, sans-serif'; const w = Math.min(490, g.measureText(text).width + 56);
    g.fillStyle = 'rgba(14,16,40,0.72)'; g.beginPath(); g.roundRect(256 - w / 2, 10, w, 92, 30); g.fill(); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 59, 440);
    const s = new T.Sprite(new T.SpriteMaterial({ map: ctex(cv), transparent: true, depthWrite: false })); s.scale.set(1.9, 0.416, 1);
    const hatY = new T.Box3().setFromObject(av).max.y - av.position.y; s.position.y = hatY + 0.35; av.add(s); av.userData.tag = s; return s;
  }

  // ---------- Tuto ----------
  function paintTuto(cv, expr, look, talk, blink, ph) {
    const g = cv.getContext('2d'); g.fillStyle = '#04060c'; g.fillRect(0, 0, 256, 256);
    const C = expr === 'alert' ? '#ff9a4a' : expr === 'sad' ? '#8fd8ff' : expr === 'heart' ? '#ff86b4' : '#ffd25e';
    g.save(); g.fillStyle = 'rgba(255,210,120,0.045)'; for (let y = 0; y < 256; y += 6) g.fillRect(0, y, 256, 2);
    g.fillStyle = g.strokeStyle = C; g.lineCap = g.lineJoin = 'round'; g.shadowColor = C; g.shadowBlur = 14; g.lineWidth = 13;
    const lx = clamp(look[0], -1, 1) * 15, ly = clamp(look[1], -1, 1) * 13, Y = 116 + ly;
    const line = f => { g.beginPath(); f(); g.stroke(); };
    [82, 174].forEach((x0, i) => {
      const x = x0 + lx, s = i ? 1 : -1; let e = expr;
      if (e === 'wink') e = i ? 'winked' : 'happy';
      if (blink > 0.5 && e !== 'heart' && e !== 'winked') { line(() => { g.moveTo(x - 20, Y + 4); g.lineTo(x + 20, Y + 4); }); return; }
      if (e === 'winked') line(() => { g.moveTo(x - 20, Y + 9); g.quadraticCurveTo(x, Y - 17, x + 20, Y + 9); });
      else if (e === 'heart') { const k = 1 + Math.sin(ph * PI * 2) * 0.1; g.save(); g.translate(x, Y); g.scale(k, k); g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-42, -4, -24, -36, 0, -14); g.bezierCurveTo(24, -36, 42, -4, 0, 26); g.fill(); g.restore(); }
      else {
        const w = e === 'alert' ? 23 : e === 'confused' ? (i ? 23 : 15) : 19, h = e === 'alert' ? 35 : e === 'confused' ? (i ? 32 : 17) : e === 'sad' ? 25 : 29;
        g.beginPath(); g.ellipse(x, Y, w, h, 0, 0, 7); g.fill(); g.shadowBlur = 0; g.fillStyle = '#04060c';
        if (e === 'sad') { g.beginPath(); g.moveTo(x - s * 30, Y - 36); g.lineTo(x + s * 30, Y - 4); g.lineTo(x + s * 30, Y - 48); g.lineTo(x - s * 30, Y - 48); g.fill(); }
        g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(x - 6, Y - (e === 'sad' ? -2 : h * 0.4), 5.5, 0, 7); g.fill(); g.fillStyle = C; g.shadowBlur = 14;
        if (e === 'alert') { g.lineWidth = 9; line(() => { g.moveTo(x - 17, Y - 52); g.lineTo(x + 17, Y - 52); }); g.lineWidth = 13; }
        if (e === 'confused' && i) { g.lineWidth = 9; line(() => { g.moveTo(x - 17, Y - 42); g.quadraticCurveTo(x, Y - 60, x + 19, Y - 48); }); g.lineWidth = 13; }
      }
    });
    if (expr === 'happy' || expr === 'wink' || expr === 'heart') { g.globalAlpha = 0.5; g.shadowBlur = 8; g.fillStyle = '#ff7d5a'; [46, 210].forEach(x => { g.beginPath(); g.ellipse(x + lx * 0.7, Y + 34, 14, 8, 0, 0, 7); g.fill(); }); g.globalAlpha = 1; g.fillStyle = C; }
    const X = 128 + lx, M = 174 + ly * 0.7; g.lineWidth = 10;
    if (talk > 0.06) { g.beginPath(); g.moveTo(X - 25, M - 8); g.quadraticCurveTo(X, M - 12, X + 25, M - 8); g.quadraticCurveTo(X + 22, M + 6 + talk * 28, X, M + 6 + talk * 28); g.quadraticCurveTo(X - 22, M + 6 + talk * 28, X - 25, M - 8); g.fill(); }
    else if (expr === 'sad') line(() => { g.moveTo(X - 17, M + 8); g.quadraticCurveTo(X, M - 9, X + 17, M + 8); });
    else if (expr === 'alert') { g.beginPath(); g.ellipse(X, M + 2, 11, 12, 0, 0, 7); g.stroke(); }
    else if (expr === 'confused') line(() => { g.moveTo(X - 22, M); g.quadraticCurveTo(X - 11, M - 12, X, M); g.quadraticCurveTo(X + 11, M + 12, X + 22, M); });
    else line(() => { g.moveTo(X - 21, M - 5); g.quadraticCurveTo(X, M + 17, X + 21, M - 5); });
    g.restore();
  }
  function makeTuto() {
    const root = new T.Group(), u = root.userData; Object.assign(u, { kind: 'tuto', isCharacter: true });
    const cream = mat('#fbeccd', { roughness: 0.38 }), or = mat('#f2822c', { roughness: 0.38 }), dk = mat('#33303f', { roughness: 0.5 }), gd = mat('#f3bf3e', gold);
    const inner = grp(root, 0, 0.66, 0), body = grp(inner); u.inner = inner; u.body = body;
    put(body, ball(0.41, 48, 32), cream, [0, 0, 0], null, [1.06, 0.98, 1]);
    put(body, cached('tutoBowl', () => new T.SphereGeometry(0.418, 32, 10, 0, PI * 2, PI * 0.655, PI * 0.345)), or, [0, 0, 0], null, [1.06, 0.98, 1]); put(body, torus(0.374, 0.019, PI * 2, 8, 36), gd, [0, -0.195, 0], [PI / 2, 0, 0], [1.045, 0.99, 1]);
    // visor: bezel + glossy screen
    put(body, ball(0.3, 56, 40), or, [0, 0.045, 0.15], null, [1.15, 0.9, 1.0]);
    const cv = canvas(256), tx = ctex(cv), sg = new T.SphereGeometry(0.3, 56, 40), sp = sg.attributes.position, uv = sg.attributes.uv;
    for (let i = 0; i < sp.count; i++) uv.setXY(i, sp.getX(i) / 0.6 + 0.5, sp.getY(i) / 0.6 + 0.5);
    const scr = put(body, sg, std({ color: '#070912', roughness: 0.12, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 1.5 }), [0, 0.045, 0.2], null, [1.03, 0.785, 0.93]); u.screen = scr;
    // ear dials, badge, thruster
    [-1, 1].forEach(s => { put(body, cyl(0.115, 0.135, 0.09, 20), or, [s * 0.44, 0.02, -0.02], [0, 0, -s * PI / 2]); put(body, cyl(0.06, 0.06, 0.11, 16), gd, [s * 0.455, 0.02, -0.02], [0, 0, PI / 2]); });
    const bc = canvas(128, 64), bg = bc.getContext('2d'); bg.fillStyle = '#fff6e0'; bg.fillRect(0, 0, 128, 64); bg.fillStyle = '#c85a14'; bg.font = '900 44px Nunito, sans-serif'; bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillText('TIP!', 64, 35);
    put(body, sbox(0.21, 0.105, 0.03, 0.013), gd, [0, -0.295, 0.31], [0.75, 0, 0]); const bd = put(body, new T.PlaneGeometry(0.185, 0.083), std({ map: ctex(bc), roughness: 0.6 }), [0, -0.306, 0.3255], [0.75, 0, 0]); bd.castShadow = false;
    put(body, cyl(0.2, 0.13, 0.09, 20), dk, [0, -0.415, 0]); put(body, cyl(0.12, 0.09, 0.03, 20), glow('#ffb347', 2.6), [0, -0.468, 0]);
    const fc = canvas(4, 64), fg = fc.getContext('2d'), fr = fg.createLinearGradient(0, 0, 0, 64); fr.addColorStop(0, '#ffc46a'); fr.addColorStop(0.5, '#5a2e08'); fr.addColorStop(1, '#000000'); fg.fillStyle = fr; fg.fillRect(0, 0, 4, 64);
    const beam = put(inner, new T.CylinderGeometry(0.1, 0.17, 0.2, 20, 1, true), basic({ map: ctex(fc), transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), [0, -0.575, 0]); beam.castShadow = beam.receiveShadow = false; u.beam = beam;
    // antenna bulb
    const an = grp(body, 0, 0.385, -0.02); u.antenna = an; put(an, cyl(0.055, 0.085, 0.05, 14), or, [0, 0.01, 0]); put(an, cyl(0.015, 0.015, 0.17, 8), dk, [0, 0.1, 0]); put(an, cyl(0.042, 0.034, 0.045, 12), gd, [0, 0.195, 0]);
    u.bulbMat = basic({ color: '#ffd06a' }); put(an, ball(0.076, 18, 14), u.bulbMat, [0, 0.27, 0], null, [1, 1.08, 1]);
    // floating gloves
    const wh = mat('#fffaf0', { roughness: 0.6 });
    u.hands = [-1, 1].map(s => {
      const h = grp(inner, s * 0.6, -0.14, 0.1), op = grp(h), fi = grp(h), ix = grp(h), th = grp(h); put(h, sbox(0.17, 0.17, 0.14, 0.068, 5), wh); put(h, cyl(0.082, 0.09, 0.055, 16), or, [0, -0.1, 0]);
      [-0.052, 0, 0.052].forEach(x => { put(op, sbox(0.052, 0.11, 0.075, 0.025, 5), wh, [x, 0.095, 0.01]); put(fi, sbox(0.052, 0.07, 0.1, 0.025, 5), wh, [x, 0.055, 0.055]); }); put(op, sbox(0.06, 0.12, 0.07, 0.028, 5), wh, [-s * 0.1, 0.02, 0.02], [0, 0, s * 0.7]);
      put(ix, sbox(0.058, 0.2, 0.07, 0.028, 5), wh, [-s * 0.05, 0.14, 0.01]); put(th, sbox(0.17, 0.062, 0.07, 0.03, 5), wh, [-s * 0.13, 0.04, 0.01]);
      Object.assign(h.userData, { open: op, fist: fi, index: ix, thumb: th }); return h; });
    const head = grp(body, 0, 0.045, 0.45); Object.assign(u, { head, faceCv: cv, faceTex: tx, height: 1.36 });
    bake(root); animateTuto(root, 0, {}); return root;
  }
  // opts: expr, talk 0..1, look [x,y], point (true | [x,y] direction), wave, spin (0..1 = one turn, true = keep spinning), dash 0..1, tilt, seed
  function animateTuto(g, t, o = {}) {
    const u = g.userData, e = o.expr || 'happy', sd = o.seed || 0, tk = num(o.talk), dash = num(o.dash), lk = o.look || [Math.sin(t * 0.7 + sd) * 0.25, 0];
    const hov = Math.sin(t * 3 + sd), al = e === 'alert' ? 1 : 0, sad = e === 'sad' ? 1 : 0;
    u.inner.position.set(al * Math.sin(t * 41) * 0.008, 0.68 + hov * 0.035 - sad * 0.07 + al * 0.05 + tk * Math.abs(Math.sin(t * 9)) * 0.035, 0);
    u.inner.rotation.set(dash * 0.55, o.spin === true ? t * 9 : smooth(num(o.spin)) * PI * 2, 0);
    const st = o.spin && o.spin !== true ? Math.sin(clamp(num(o.spin)) * PI) : 0;
    u.body.scale.set(1 - dash * 0.05 + st * 0.05 - hov * 0.008, 1 + hov * 0.014 - st * 0.04 + tk * 0.03, 1 + dash * 0.12);
    u.body.rotation.set(-lk[1] * -0.22 + sad * 0.16 - al * 0.05, lk[0] * 0.38, (o.tilt || 0) + (e === 'confused' ? 0.26 : e === 'wink' ? -0.17 : 0) + Math.sin(t * 1.6 + sd) * 0.035);
    u.antenna.rotation.set(-dash * 0.7 + Math.sin(t * 3 + 1 + sd) * 0.1 + sad * 0.5, 0, Math.sin(t * 2.3 + sd) * 0.13 + al * Math.sin(t * 30) * 0.15);
    u.bulbMat.color.set(sad ? '#7fc4ff' : al ? '#ff7a3a' : e === 'heart' ? '#ff7aa8' : '#ffc860').convertSRGBToLinear().multiplyScalar(sad ? 0.9 : 1.9 + tk * 1.2 + al * (1.2 + Math.sin(t * 16) * 1.2) + hov * 0.15);
    u.beam.scale.set(1, 1 + hov * 0.12 + dash * 0.4, 1);
    u.hands.forEach((h, i) => {
      const s = i ? 1 : -1, b = Math.sin(t * 3 - 0.8 + i * 0.7 + sd); let sh = 'open';
      let p = [s * 0.6, -0.15 + b * 0.035, 0.1], r = [0.15, -s * 0.15, -s * 0.2];
      if (e === 'happy' && tk) p = [s * 0.59, 0.02 + Math.sin(t * 8 + i * 2) * 0.07, 0.2];
      if (al) { p = [s * 0.6, 0.24 + Math.sin(t * 22 + i) * 0.03, 0.12]; r = [0, 0, -s * 0.35]; }
      if (sad) { p = [s * 0.17, -0.24, 0.46]; r = [0.3, 0, s * 0.7]; }
      if (e === 'confused' && i) { p = [0.5, 0.2, 0.22]; r = [0, 0, 0.75 + Math.sin(t * 7) * 0.12]; }
      if (e === 'heart') { p = [s * 0.27, -0.1 + b * 0.02, 0.52]; r = [0, 0, s * 0.4]; }
      if (e === 'wink' && i && !o.point) { p = [0.6, 0.05, 0.3]; r = [0, -0.25, -PI / 2 + 0.15]; sh = 'thumb'; }
      if (o.wave && i) { p = [0.62, 0.26, 0.1]; r = [0, 0, -0.15 + Math.sin(t * 11) * 0.5]; }
      if (o.point && i) { const d = Array.isArray(o.point) ? o.point : [0.75, 0.25], dz = 0.55; p = [0.5 + d[0] * 0.28, 0.02 + d[1] * 0.3 + Math.sin(t * 6) * 0.02, 0.28]; r = [Math.atan2(dz, Math.hypot(d[0], d[1])) * 0.8, 0, -Math.atan2(d[0], d[1] + 1e-6)]; sh = 'index'; }
      if (dash) { p = [lerp(p[0], s * 0.44, dash), lerp(p[1], -0.16 + b * 0.03, dash), lerp(p[2], -0.42, dash)]; r[0] = lerp(r[0], -2.0, dash); }
      const q = h.userData; q.open.visible = sh === 'open'; q.fist.visible = sh !== 'open'; q.index.visible = sh === 'index'; q.thumb.visible = sh === 'thumb';
      h.position.set(...p); h.rotation.set(...r);
    });
    const bl = ((t + 0.9 + sd) % 2.9 + 2.9) % 2.9, bk = bl < 0.13 ? 1 : 0, L = lk.map(v => Math.round(v * 8) / 8), K = Math.round(tk * 6) / 6, ph = e === 'heart' ? Math.round((t * 1.6 % 1) * 8) / 8 : 0;
    const key = [e, L.join(), K, bk, ph].join('|'); if (u.fkey !== key) { u.fkey = key; paintTuto(u.faceCv, e, L, K, bk, ph); u.faceTex.needsUpdate = true; }
  }

  // ---------- Lord Grumble ----------
  function stoneTex() {
    if (matCache._stone) return matCache._stone; const cv = canvas(256), g = cv.getContext('2d'), r = rng(4242); g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { const v = 150 + r() * 105 | 0; g.fillStyle = `rgba(${v},${v},${v},0.35)`; const s = 2 + r() * 16; g.fillRect(r() * 256, r() * 256, s, s * (0.4 + r() * 0.8)); }
    g.lineCap = 'round'; for (let i = 0; i < 7; i++) { let x = r() * 256, y = r() * 256, a = r() * 7; g.strokeStyle = 'rgba(40,30,50,0.55)'; g.lineWidth = 2 + r() * 2.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (r() - 0.5) * 1.6; x += Math.cos(a) * 17; y += Math.sin(a) * 17; g.lineTo(x, y); } g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.2; g.translate(2, 2); g.stroke(); g.setTransform(1, 0, 0, 1, 0, 0); }
    return (matCache._stone = ctex(cv));
  }
  function stone(color, o) { const k = 'st' + color + JSON.stringify(o || {}); return matCache[k] || (matCache[k] = std(Object.assign({ color, map: stoneTex(), roughness: 0.88 }, o))); }
  function knitTex() {
    const cv = canvas(128, 512), g = cv.getContext('2d'), C = ['#e6a51f', '#2ba79c', '#f4e6c8', '#c8486a'];
    for (let y = 0; y < 512; y += 16) { g.fillStyle = C[Math.floor(y / 64) % 4]; g.fillRect(0, y, 128, 16); for (let x = 0; x < 128; x += 16) { g.strokeStyle = 'rgba(0,0,0,0.24)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + 8, y + 13); g.lineTo(x + 16, y + 2); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 8, y + 9); g.lineTo(x + 16, y - 2); g.stroke(); } }
    return ctex(cv);
  }
  // Eyes are painted on an unlit plate (they glow in the dark), mouth on a lit plate on the muzzle.
  function paintBossEyes(cv, expr, look, blink, ph) {
    const g = cv.getContext('2d'); g.clearRect(0, 0, 512, 256); const lx = clamp(look[0], -1, 1), ly = clamp(look[1], -1, 1);
    const E = { cry: [70, 66], sad: [66, 58], sniff: [66, 58], surprised: [72, 76], angry: [64, 54], smile: [66, 64] }[expr] || [66, 58];
    [138, 374].forEach((x, i) => {
      const s = i ? 1 : -1, y = 132; let [rx, ry] = E;
      g.fillStyle = '#120a1e'; g.beginPath(); g.ellipse(x, y, rx + 15, ry + 15, 0, 0, 7); g.fill();
      if (blink > 0.7) { g.strokeStyle = '#d99a2c'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - rx * 0.8, y + 8); g.quadraticCurveTo(x, y + 34, x + rx * 0.8, y + 8); g.stroke(); return; }
      g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip();
      let gr = g.createRadialGradient(x, y - ry * 0.2, 6, x, y, rx * 1.15); gr.addColorStop(0, '#fff0a6'); gr.addColorStop(0.55, expr === 'angry' ? '#ff9a1c' : '#ffc53a'); gr.addColorStop(1, expr === 'angry' ? '#c22a08' : '#d9791a'); g.fillStyle = gr; g.fillRect(x - 90, y - 90, 180, 180);
      const pw = { surprised: 17, angry: 11, cry: 37, sad: 34, sniff: 32, smile: 36 }[expr] || 30, phh = { surprised: 19, angry: 32, cry: 42 }[expr] || pw * 1.12, px = x + lx * 20 - s * 5, py = y + ly * 17 + (expr === 'angry' ? 7 : 4);
      g.fillStyle = '#1a0d1f'; g.beginPath(); g.ellipse(px, py, pw, phh, 0, 0, 7); g.fill();
      if (expr !== 'angry') { g.fillStyle = 'rgba(214,110,40,0.75)'; g.beginPath(); g.ellipse(px, py + phh * 0.55, pw * 0.6, phh * 0.32, 0, 0, 7); g.fill(); }
      g.fillStyle = '#fff'; const wob = Math.sin(ph * PI * 2) * 2, H = expr === 'surprised' || expr === 'angry' ? 0.5 : 1;
      g.beginPath(); g.arc(px - 12 * H + wob * 0.5, py - 16 * H, 13 * H, 0, 7); g.fill(); if (H === 1) { g.beginPath(); g.arc(px + 13, py + 10 + wob, 6.5, 0, 7); g.fill(); g.beginPath(); g.arc(px + 12, py - 13, 4, 0, 7); g.fill(); }
      if (expr === 'cry' || expr === 'sad' || expr === 'sniff') { const lv = expr === 'cry' ? 0.42 : 0.68; g.fillStyle = 'rgba(170,228,255,0.82)'; g.beginPath(); g.moveTo(x - 90, y + 90); g.lineTo(x - 90, y + ry * lv); for (let k = -90; k <= 90; k += 15) g.lineTo(x + k, y + ry * lv + Math.sin(k * 0.09 + ph * PI * 2) * 4 + Math.abs(k) * -0.12); g.lineTo(x + 90, y + 90); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3.5; g.stroke(); }
      // lids
      g.fillStyle = '#3f2f5c'; g.beginPath();
      if (expr === 'angry') { g.moveTo(x - s * 90, y - 4); g.lineTo(x + s * 90, y - 66); g.lineTo(x + s * 90, y - 100); g.lineTo(x - s * 90, y - 100); }
      else if (expr === 'sad' || expr === 'sniff' || expr === 'cry') { const d = expr === 'sniff' ? 22 : expr === 'sad' ? 10 : 0; g.moveTo(x - s * 90, y - 78 + d); g.lineTo(x + s * 90, y - 22 + d); g.lineTo(x + s * 90, y - 110); g.lineTo(x - s * 90, y - 110); }
      g.fill(); if (blink > 0.05) g.fillRect(x - 90, y - 100, 180, 100 - ry + ry * 2 * blink);
      if (expr === 'smile') { g.beginPath(); g.ellipse(x, y + ry * 1.25, rx * 1.2, ry * 0.62, 0, 0, 7); g.fill(); }
      g.restore();
    });
  }
  function paintBossMouth(cv, expr, talk, ph) {
    const g = cv.getContext('2d'); g.clearRect(0, 0, 512, 256); const ink = '#150a1c', X = 256, w = Math.sin(ph * PI * 2);
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = 17;
    const maw = (hw, topY, botY, curve) => { g.save(); g.beginPath(); g.moveTo(X - hw, topY + curve); g.bezierCurveTo(X - hw * 0.5, topY - curve + w * 4, X + hw * 0.5, topY - curve - w * 4, X + hw, topY + curve); g.bezierCurveTo(X + hw * 1.02, botY, X + hw * 0.5, botY, X, botY); g.bezierCurveTo(X - hw * 0.5, botY, X - hw * 1.02, botY, X - hw, topY + curve); g.fillStyle = ink; g.fill(); g.lineWidth = 9; g.stroke(); g.clip(); g.fillStyle = '#9c3f5c'; g.beginPath(); g.ellipse(X, botY + 8, hw * 0.6, (botY - topY) * 0.42, 0, 0, 7); g.fill(); g.fillStyle = '#efe3c6'; [-0.5, 0.5].forEach(k => { g.beginPath(); const tx = X + hw * k, ty = topY - curve * 0.35; g.moveTo(tx - 15, ty - 14); g.lineTo(tx + 15, ty - 14); g.lineTo(tx, ty + 27); g.fill(); }); g.restore(); };
    if (expr === 'cry') maw(118 + talk * 10, 74 - talk * 14, 158 + talk * 62, 27);
    else if (talk > 0.06) maw(96, 88, 118 + talk * 104, expr === 'smile' ? -20 : expr === 'angry' ? 12 : 16);
    else if (expr === 'angry') { g.beginPath(); g.moveTo(X - 150, 172); g.quadraticCurveTo(X, 60, X + 150, 172); g.quadraticCurveTo(X, 142, X - 150, 172); g.fillStyle = ink; g.fill(); g.lineWidth = 12; g.stroke(); g.fillStyle = '#efe3c6'; for (let i = -3; i <= 3; i++) { const x = X + i * 34, y = 120 + i * i * 3.6; g.beginPath(); g.moveTo(x - 14, y - 10); g.lineTo(x + 14, y - 10); g.lineTo(x, y + 21); g.fill(); } }
    else if (expr === 'surprised') { g.fillStyle = ink; g.beginPath(); g.ellipse(X, 134, 46, 58, 0, 0, 7); g.fill(); g.fillStyle = '#9c3f5c'; g.beginPath(); g.ellipse(X, 170, 28, 16, 0, 0, 7); g.fill(); }
    else if (expr === 'smile') { g.beginPath(); g.moveTo(X - 112, 96); g.quadraticCurveTo(X, 190, X + 112, 96); g.stroke(); g.beginPath(); g.moveTo(X - 126, 104); g.lineTo(X - 100, 88); g.moveTo(X + 126, 104); g.lineTo(X + 100, 88); g.stroke(); }
    else if (expr === 'sniff') { g.beginPath(); g.moveTo(X - 88, 146); g.bezierCurveTo(X - 60, 92 + w * 5, X - 30, 158, X, 124); g.bezierCurveTo(X + 30, 92, X + 60, 160 + w * 5, X + 88, 136); g.stroke(); }
    else { g.beginPath(); g.moveTo(X - 96, 158); g.quadraticCurveTo(X, 72 + w * 4, X + 96, 158); g.stroke(); g.lineWidth = 9; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(X - 34, 176); g.quadraticCurveTo(X, 164, X + 34, 176); g.stroke(); g.globalAlpha = 1; }
  }

  const BA = 2.0, BB = 2.15; // boss upper arm and forearm lengths
  function makeBoss() {
    const root = new T.Group(), u = root.userData; Object.assign(u, { kind: 'boss', isCharacter: true, height: 8.6 });
    const A = stone('#6a5194'), B = stone('#523d78'), C = stone('#38294f'), Lt = stone('#8a70b4'), bone = mat('#e2d0a8', { roughness: 0.5 }), gd = mat('#f0b52e', { roughness: 0.3, metalness: 0.6, emissive: '#6a3c00', emissiveIntensity: 0.6 }), fur = mat('#b9a6cf', { roughness: 0.95 }), cr = mat('#e23fb0', { roughness: 0.15, emissive: '#d81f9c', emissiveIntensity: 1.3, flatShading: true }), r = rng(31);
    const hips = grp(root, 0, 1.95, 0); u.hips = hips;
    // legs, short and stubby
    u.knees = []; u.legs = [-1, 1].map(s => { const p = grp(hips, s * 0.95, -0.05, 0); put(p, sbox(1.35, 1.25, 1.45, 0.25, 5), B, [0, -0.38, 0]); const k = grp(p, 0, -0.9, 0); u.knees.push(k); put(k, sbox(1.2, 0.8, 1.25, 0.22, 5), C, [0, -0.3, 0]); put(k, sbox(1.05, 0.6, 0.3, 0.13), Lt, [0, 0.05, 0.62]); put(k, sbox(1.5, 0.52, 1.95, 0.2, 5), A, [0, -0.74, 0.22]); [-0.48, 0, 0.48].forEach(x => put(k, sbox(0.42, 0.36, 0.42, 0.13, 5), Lt, [x, -0.8, 1.14])); return p; });
    put(hips, sbox(3.5, 1.0, 2.2, 0.3, 5), C, [0, 0.1, 0]);
    const torso = grp(hips); u.torso = torso;
    put(torso, tbox(4.5, 2.3, 3.6, 2.2, 3.4, 0.4, 5), C, [0, 1.95, -0.05]);
    // belly: big soft-looking stack; chest plates; back and side slabs with gaps showing the dark core
    [[0, 0.82, 3.3, 0.66, 0.6], [0, 1.52, 3.55, 0.62, 0.62]].forEach(([x, y, w, h, d], i) => { put(torso, sbox(w * 0.48, h, d, 0.17, 5), i ? A : B, [-w * 0.25, y, 1.02], [0, -0.1, 0.02]); put(torso, sbox(w * 0.48, h, d, 0.17, 5), i ? B : A, [w * 0.25, y - 0.03, 1.02], [0, 0.1, -0.03]); });
    [-1, 1].forEach(s => { put(torso, sbox(2.08, 1.42, 0.74, 0.24, 5), s > 0 ? A : Lt, [s * 1.08, 2.62, 1.03], [-0.12, s * 0.14, s * 0.06]); put(torso, sbox(0.7, 1.2, 1.7, 0.22, 5), B, [s * 2.0, 1.35, 0]); put(torso, sbox(0.7, 1.35, 2.0, 0.22, 5), A, [s * 2.32, 2.7, -0.05]); });
    put(torso, sbox(0.7, 0.36, 0.3, 0.1), Lt, [0.6, 2.05, 1.32], [0, 0, 0.2]); put(torso, sbox(3.6, 2.7, 0.6, 0.25, 5), B, [0, 2.0, -1.05]);
    // belt, buckle, torn tabard
    put(torso, sbox(3.75, 0.46, 2.55, 0.15), mat('#2b1d2e', { roughness: 0.7 }), [0, 0.32, 0.03]); put(torso, sbox(1.05, 0.8, 0.3, 0.12, 5), gd, [0, 0.33, 1.34]); put(torso, sbox(0.52, 0.4, 0.34, 0.08), mat('#2b1d2e'), [0, 0.33, 1.36]);
    const capeM = std({ color: '#7d1f45', roughness: 0.9, side: T.DoubleSide }); u.tabard = grp(torso, 0, 0.12, 1.32); put(u.tabard, flat([[-0.75, 0], [0.75, 0], [0.68, -1.0], [0.42, -0.86], [0.2, -1.32], [-0.08, -0.98], [-0.36, -1.25], [-0.7, -0.92]], 0.08), capeM);
    // cape: folded cloth with a ragged hem and holes of light between the strips
    { const cg = grp(torso, 0, 3.55, -1.3), nx = 26, ny = 7, P = [], I = []; u.cape = cg; const hem = i => 5.0 + (i % 2 ? 0.42 : -0.12) + (i % 5 === 2 ? -1.15 : 0) + (i % 7 === 4 ? 0.3 : 0);
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx * 2 - 1, v = j / ny, y = -v * hem(i), wd = 2.35 + v * 1.15; P.push(a * wd, y - Math.pow(Math.abs(a), 3) * 0.25 * (1 - v), -0.12 - v * 0.7 - Math.sin(v * PI) * 0.3 + Math.cos(a * 11) * 0.2 * v + (1 - a * a) * -0.25 + Math.abs(a) * 0.3); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); put(cg, g, capeM).receiveShadow = false; }
    // fur collar
    for (let i = 0; i < 17; i++) { const a = -PI * 0.93 + i / 16 * PI * 1.86, f = 0.62 + r() * 0.2; put(torso, sbox(f, f * 0.85, f, 0.2, 5), fur, [Math.sin(a) * 2.05, 3.5 + Math.cos(a) * -0.18, -0.2 + Math.cos(a) * 1.12 - 0.08], [r(), r() * 3, r()]); }
    // arms
    u.fores = []; u.hands = []; u.thumbs = []; u.arms = [-1, 1].map(s => {
      const p = grp(torso, s * 2.72, 3.05, 0.05);
      const sh = grp(p); u['pad' + (s < 0 ? 0 : 1)] = sh; put(sh, sbox(1.75, 1.45, 1.85, 0.36, 5), A, [s * 0.18, 0.12, 0]); put(sh, sbox(1.2, 0.62, 1.3, 0.2, 5), Lt, [s * 0.3, 0.82, -0.05], [0, 0.2, -s * 0.2]);
      [[0.35, 1.2, 0.1, 0.34, 0.95, -0.2], [0.72, 1.0, -0.28, 0.25, 0.7, -0.55], [0.0, 1.12, -0.35, 0.2, 0.55, 0.15]].forEach(([x, y, z, w, h, q]) => put(sh, cached('cry' + w, () => { const g = new T.OctahedronGeometry(1); return g; }), cr, [s * x, y, z], [0, 0.4, s * q], [w * 0.62, h * 0.62, w * 0.62]));
      put(p, sbox(1.1, 1.75, 1.15, 0.28, 5), C, [0, -BA / 2, 0]); put(p, sbox(1.25, 0.85, 1.28, 0.24, 5), B, [0, -1.12, 0]);
      const f = grp(p, 0, -BA, 0); u.fores.push(f); put(f, sbox(0.95, 0.9, 1.0, 0.25), C, [0, -0.1, 0]); put(f, tbox(1.2, 1.25, 1.6, 1.6, 1.35, 0.3, 5), A, [0, -0.85, 0]); put(f, sbox(1.68, 0.36, 1.68, 0.1), gd, [0, -1.42, 0]); put(f, sbox(0.9, 0.6, 0.26, 0.11), Lt, [0, -0.8, -0.74]);
      const h = grp(f, 0, -BB, 0); u.hands.push(h); put(h, sbox(1.42, 0.82, 1.2, 0.28, 5), B, [0, 0.12, 0]); [-0.47, 0, 0.47].forEach(x => { put(h, sbox(0.45, 0.72, 0.52, 0.17, 5), A, [x, -0.38, 0.18], [-0.45, 0, 0]); put(h, sbox(0.42, 0.5, 0.42, 0.15, 5), Lt, [x, -0.66, 0.48], [-1.2, 0, 0]); }); put(h, sbox(0.44, 0.72, 0.46, 0.17, 5), A, [-s * 0.72, -0.05, 0.42], [-0.7, 0, -s * 0.35]);
      return p;
    });
    // head
    const neck = grp(torso, 0, 3.75, 0.6), head = grp(neck, 0, 0.8, 0.3); u.neck = neck; put(neck, sbox(1.5, 0.9, 1.3, 0.25), C, [0, 0.05, 0.1]);
    put(head, tbox(2.75, 2.2, 2.6, 2.1, 2.1, 0.36, 5), B, [0, 0.12, 0]); put(head, sbox(2.45, 0.55, 0.5, 0.17, 5), A, [0, 0.93, 0.92]); // forehead
    [-1, 1].forEach(s => { put(head, sbox(0.62, 0.62, 0.4, 0.19, 5), A, [s * 1.06, -0.42, 1.0], [0, s * 0.2, 0]); put(head, sbox(0.36, 1.1, 1.3, 0.14), A, [s * 1.35, 0.2, -0.1]); });
    put(head, tbox(1.75, 0.7, 2.0, 0.8, 0.88, 0.27, 5), A, [0, -0.72, 1.12]); put(head, sbox(1.5, 0.3, 0.6, 0.13, 5), Lt, [0, -1.17, 1.13]); put(head, sbox(0.52, 0.32, 0.36, 0.14, 5), C, [0, -0.3, 1.5]);
    { const pl = grp(torso, 1.08, 2.62, 1.03), pm = mat('#f0dcb8', { roughness: 0.9 }); pl.rotation.set(-0.12, 0.14, 0.06); [0.75, -0.75].forEach((q, i) => put(pl, sbox(0.86, 0.24, 0.05, 0.02), pm, [0.25, 0.12, 0.385 + i * 0.006], [0, 0, q])); } // sticking plasters, right over the heart
    const ec = canvas(512, 256), et = ctex(ec), mc = canvas(512, 256), mt = ctex(mc); u.eyeCv = ec; u.mouthCv = mc; u.eyeTex = et; u.mouthTex = mt;
    const eyeM = basic({ map: et, transparent: true, depthWrite: false }); eyeM.color.setScalar(1.15); const ep = put(head, new T.PlaneGeometry(2.6, 1.3), eyeM, [0, 0.2, 1.125]); ep.castShadow = false; ep.renderOrder = 2; ep.userData.keep = true; u.eyePlate = ep;
    const mp = put(head, new T.PlaneGeometry(1.8, 0.9), std({ map: mt, transparent: true, depthWrite: false, roughness: 1 }), [0, -0.76, 1.53], [-0.07, 0, 0]); mp.castShadow = false; mp.renderOrder = 2; u.mouthPlate = mp;
    [-1, 1].forEach(s => put(head, horn([[0, 0, 0, 0.19], [s * 0.04, 0.26, 0.05, 0.13], [-s * 0.02, 0.5, 0.0, 0.015]], 7, 6), bone, [s * 0.76, -1.02, 1.46]));
    u.brows = [-1, 1].map(s => { const b = grp(head, s * 0.62, 0.78, 1.24); put(b, sbox(1.08, 0.3, 0.4, 0.12, 5), Lt); return b; });
    u.ears = [-1, 1].map(s => { const e = grp(head, s * 1.42, 0.12, -0.05); put(e, tbox(0.34, 0.2, 0.62, 0.3, 1.0, 0.1), A, [s * 0.42, 0, 0], [0, 0, -s * PI / 2]); put(e, tbox(0.16, 0.1, 0.34, 0.1, 0.72, 0.04), mat('#9c5a86', { roughness: 0.8 }), [s * 0.4, 0, 0.13], [0, 0, -s * PI / 2]); return e; });
    [-1, 1].forEach(s => { const hg = grp(head, s * 1.05, 0.85, -0.15); put(hg, horn([[0, 0, 0, 0.46], [s * 0.72, 0.28, -0.05, 0.41], [s * 1.25, 0.95, 0.08, 0.3], [s * 1.05, 1.68, 0.3, 0.16], [s * 0.72, 2.0, 0.42, 0.02]], 9, 18), bone); [[0.35, 0.13, 0.47, 0.6], [0.85, 0.42, 0.43, 0.95]].forEach(([x, y, R, a]) => put(hg, torus(R, 0.07, PI * 2, 6, 14), gd, [s * x, y, -0.02], [0, PI / 2, 0].map((v, i) => i === 2 ? s * a : v))); });
    // crooked crown
    const cw = grp(head, 0.32, 1.42, 0.05); cw.rotation.set(0.08, 0.3, -0.27); u.crown = cw; put(cw, cyl(0.8, 0.74, 0.36, 10), gd); put(cw, torus(0.79, 0.075, PI * 2, 6, 10), gd, [0, -0.17, 0], [PI / 2, 0, 0]);
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, x = Math.sin(a) * 0.72, z = Math.cos(a) * 0.72, sn = i === 1; put(cw, cone(0.24, sn ? 0.3 : 0.66, 4), gd, [x, sn ? 0.3 : 0.46, z], [z * 0.12, a, -x * 0.12]); if (!sn) put(cw, ball(0.085, 10, 8), gd, [x * 1.08, 0.82, z * 1.08]); put(cw, new T.OctahedronGeometry(0.13), cr, [x * 1.1, 0.0, z * 1.1], null, [1, 1.2, 1]); }
    // knitting: needles, live edge, scarf spilling over the lap to the floor, yarn ball. In torso space.
    const kn = grp(torso, 0, 1.7, 2.75); u.knit = kn; const kt = knitTex(), km = std({ map: kt, roughness: 0.95, side: T.DoubleSide });
    u.needles = [-1, 1].map(s => { const n = grp(kn, s * 0.62, 0.05, 0.1); put(n, cyl(0.08, 0.045, 2.1, 8), mat('#d9b27a', { roughness: 0.4 }), [-s * 0.3, 0.42, 0], [0, 0, s * 0.95]); put(n, ball(0.13), mat('#c8486a', { roughness: 0.4 }), [s * 0.52, -0.16, 0]); return n; });
    { const path = [[0, 0.18, 0.12], [0, -0.35, 0.2], [0, -0.72, 0.42], [0.02, -0.85, 0.95], [0.05, -1.5, 1.2], [0.12, -2.5, 1.22], [0.25, -3.35, 1.3]], cu = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), n = 40, P = [], U = [], I = [];
      for (let i = 0; i <= n; i++) { const c = cu.getPoint(i / n), tg = cu.getTangent(i / n), nn = new T.Vector3(0, -tg.z, tg.y).normalize(); const w = 0.55 + Math.sin(i * 0.7) * 0.03; [[-1, 1], [1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], k) => { P.push(c.x + a * w, c.y + nn.y * b * 0.055, c.z + nn.z * b * 0.055); U.push([0, 1, 1.05, 0.05, 0][k], 1 - i / n * 1.2); }); }
      for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 5; I.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); kt.wrapT = kt.wrapS = T.RepeatWrapping; const sc = grp(kn); u.scarf = sc; put(sc, g, km); const e = cu.getPoint(1); for (let i = 0; i < 6; i++) put(sc, sbox(0.07, 0.3, 0.07, 0.025), mat('#f4e6c8'), [e.x - 0.45 + i * 0.18, e.y - 0.14, e.z]); }
    // tears
    const tg = cached('tear', () => { const g = new T.SphereGeometry(1, 12, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = Math.pow(1 - y, 0.55); p.setX(i, p.getX(i) * lerp(1, k, y)); p.setZ(i, p.getZ(i) * lerp(1, k, y)); p.setY(i, y * 1.7); } } g.computeVertexNormals(); return g; });
    const tears = new T.InstancedMesh(tg, std({ color: '#a9e2ff', roughness: 0.08, emissive: '#2f86c4', emissiveIntensity: 0.6 }), 16); tears.frustumCulled = false; tears.instanceMatrix.setUsage(T.DynamicDrawUsage); head.add(tears); u.tears = tears;
    u.streams = [-1, 1].map(s => { const m = put(head, horn([[s * 0.8, -0.16, 1.12, 0.05], [s * 0.93, -0.3, 1.17, 0.12], [s * 1.04, -0.55, 1.2, 0.15], [s * 1.07, -0.85, 1.15, 0.15], [s * 1.04, -1.12, 1.02, 0.07]], 10, 14), std({ color: '#a9e2ff', roughness: 0.06, emissive: '#2f86c4', emissiveIntensity: 0.5, transparent: true, opacity: 0.8 })); m.castShadow = false; m.userData.keep = true; return m; });
    u.head = grp(head, 0, 0, 1.1); u.skull = head;
    bake(root); animateBoss(root, 0, { pose: 'stand', expr: 'angry' }); return root;
  }
  // opts: pose 'stand'|'sit', expr, talk 0..1, look [x,y], knit (true|0..1 busy needles, false hides it), arms 'rest'|'knit'|'wipe'|'menace'|'open'|'reach', seat (seat height), lean, seed
  function animateBoss(g, t, o = {}) {
    const u = g.userData, sit = o.pose === 'sit', e = o.expr || 'angry', tk = num(o.talk), lk = o.look || [Math.sin(t * 0.5) * 0.2, 0], kn = num(o.knit);
    const cry = e === 'cry', low = cry || e === 'sad' || e === 'sniff', br = Math.sin(t * 1.5);
    // sob: two quick shoulder heaves then a breath
    const sp = (t * 0.95) % 1, sob = cry ? Math.abs(Math.sin(clamp(sp / 0.62) * PI * 2)) * (1 - sp * 0.4) : e === 'sniff' ? Math.pow(Math.max(0, Math.sin(t * 3.1)), 8) : 0;
    const seat = o.seat === undefined ? 2.6 : o.seat;
    u.hips.position.set(0, sit ? seat + 0.62 : 1.95, 0); u.hips.rotation.set(0, 0, 0);
    u.legs.forEach((l, i) => { const s = i ? 1 : -1; l.rotation.set(sit ? -1.42 : 0, sit ? s * 0.16 : 0, sit ? 0 : s * 0.05); u.knees[i].rotation.x = sit ? 1.42 + Math.sin(t * 1.6 + i * 2) * 0.05 * (low ? 0 : 1) : 0; });
    u.torso.scale.set(1 + br * 0.006, 1 + br * 0.012 + sob * 0.018, 1 + br * 0.012);
    u.torso.rotation.set((sit ? 0.02 : 0.1) + (low ? 0.1 : 0) + sob * 0.035 + (e === 'angry' ? 0.06 : e === 'surprised' ? -0.1 : 0) + (o.lean || 0), lk[0] * 0.07, 0);
    u.neck.rotation.set((low ? 0.12 : 0) - (sit ? 0.02 : 0.08) + lk[1] * 0.28 + sob * 0.05 - (e === 'surprised' ? 0.05 : 0) + (cry ? -tk * 0.1 : 0) + Math.sin(t * 5) * tk * 0.02, lk[0] * 0.42, Math.sin(t * 0.8) * 0.03 + (low ? 0.07 : 0) + (e === 'smile' ? -0.08 : 0));
    u.neck.position.y = 3.75 + (low ? -0.12 : 0) + (e === 'surprised' ? 0.15 : 0);
    // brows, ears
    const bz = { angry: -0.42, cry: 0.46, sad: 0.4, sniff: 0.34, surprised: 0.08, smile: 0.1 }[e] || 0, by = { angry: 0.66, cry: 0.86, sad: 0.8, sniff: 0.78, surprised: 1.06, smile: 0.95 }[e] || 0.78;
    u.brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = -s * bz; b.position.set(s * (e === 'angry' ? 0.6 : 0.64), by + sob * 0.03, 1.24); });
    const ear = { angry: 0.3, cry: -0.75, sad: -0.6, sniff: -0.55, surprised: 0.45, smile: 0.12 }[e] || 0; u.ears.forEach((x, i) => x.rotation.z = (i ? 1 : -1) * (ear + Math.sin(t * 2.2 + i) * 0.03 - sob * 0.08));
    u.crown.position.y = 1.42 + sob * 0.04; u.cape.rotation.x = Math.sin(t * 0.9) * 0.02 + (sit ? -0.06 : 0.02); u.cape.scale.y = sit ? 0.7 : 1; u.tabard.rotation.x = sit ? -1.15 : -0.08 + Math.sin(t * 1.1) * 0.03;
    // knitting and hands
    u.knit.visible = o.knit === false ? false : o.knit !== undefined ? kn > 0 : sit;
    let mode = o.arms || (u.knit.visible ? 'knit' : sit ? 'rest' : e === 'angry' ? 'menace' : 'rest');
    const k = t * 7.5, w = kn;
    u.needles.forEach((n, i) => { const s = i ? 1 : -1; n.rotation.set(Math.sin(k + i * PI) * 0.12 * w, 0, Math.sin(k + i * 1.4) * 0.16 * w); n.position.y = 0.05 + Math.sin(k + i * PI) * 0.09 * w; }); u.scarf.rotation.z = Math.sin(t * 1.3) * 0.015; u.knit.position.y = 1.7 + sob * 0.05;
    [0, 1].forEach(i => {
      const s = i ? 1 : -1; let p, pole = [s * 1, -0.35, -0.5], hr = [0, 0, 0];
      if (mode === 'knit') { p = [s * 1.28, 1.42 + Math.sin(k + i * PI) * 0.1 * w + sob * 0.05, 2.65]; pole = [s * 1, -0.6, -0.2]; }
      else if (mode === 'wipe') { if (i) { p = [1.62 + Math.sin(t * 5) * 0.14, 3.72, 2.35]; pole = [1, -0.7, 0.2]; hr = [0.5, 0, 0]; } else p = sit ? [-1.6, 0.95, 2.1] : [-3.1, -0.4, 1.0]; }
      else if (mode === 'menace') { p = [s * 3.75, 1.1 + br * 0.08, 2.0]; pole = [s * 1, 0.1, -0.9]; hr = [-0.35, 0, 0]; }
      else if (mode === 'open') { p = [s * 4.4, 2.5 + br * 0.08, 2.2]; pole = [s * 0.4, -1, -0.4]; hr = [-0.2, 0, 0]; }
      else if (mode === 'reach') { p = i ? [1.1, 1.9 + br * 0.06, 4.0] : (sit ? [-1.6, 0.95, 2.1] : [-3.2, -0.5, 0.9]); hr = i ? [0.3, 0, 0] : hr; }
      else p = sit ? [s * 1.75, 0.98 + sob * 0.06, 2.2] : [s * 3.35, -0.75 + br * 0.05, 0.9];
      ik(u.arms[i], u.fores[i], BA, BB, p, pole); u.hands[i].rotation.set(...hr); u['pad' + i].position.y = sob * 0.12 + (low ? -0.06 : 0) + (e === 'angry' ? 0.12 : 0);
    });
    // tears: beads roll down each cheek and drop; when sobbing hard some fly out sideways
    const M = new T.Matrix4(), Q = new T.Quaternion(), Ps = new T.Vector3(), Sc = new T.Vector3();
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1, j = i >> 1; let sc = 0; Ps.set(0, 0, 0); Q.identity();
      if (cry && j < 5) { const p = ((t * 0.85 + j / 5 + (s > 0 ? 0.09 : 0)) % 1 + 1) % 1, roll = clamp(p / 0.6), fall = clamp((p - 0.6) / 0.4); Ps.set(s * (0.84 + 0.22 * smooth(roll * 2) + Math.sin(j * 2.1) * 0.05), -0.1 - roll * 1.1 - fall * fall * 3.4, 1.3 + Math.sin(roll * PI) * 0.06); sc = (0.13 + (j % 3) * 0.025) * smooth(p / 0.12) * (1 - smooth((fall - 0.8) / 0.2)); }
      else if (cry) { const p = ((t * 1.15 + (j - 5) / 3 + (s > 0 ? 0.17 : 0)) % 1 + 1) % 1; Ps.set(s * (1.25 + p * (1.3 + (j - 5) * 0.35)), 0.25 + p * 1.7 - p * p * 3.6, 1.2 + p * 0.5); Q.setFromAxisAngle(new T.Vector3(0, 0, 1), s * (0.9 - p * 1.4)); sc = 0.12 * Math.sin(p * PI); }
      else if ((e === 'sniff' || e === 'sad') && j === 0) { const p = ((t * 0.32 + (s > 0 ? 0.5 : 0)) % 1 + 1) % 1, roll = smooth(p / 0.8); Ps.set(s * (0.86 + 0.18 * smooth(roll * 2)), -0.1 - roll * 0.8, 1.29); sc = 0.13 * smooth(p / 0.25) * (1 - smooth((p - 0.85) / 0.15)); }
      M.compose(Ps, Q, Sc.setScalar(sc)); u.tears.setMatrixAt(i, M);
    }
    u.tears.instanceMatrix.needsUpdate = true; u.tears.visible = low; u.streams.forEach((m, i) => { m.visible = cry; m.scale.z = 1 + Math.sin(t * 6 + i * 2) * 0.02; });
    const bl = ((t + 1.4) % 3.7 + 3.7) % 3.7, bk = o.blink !== undefined ? +o.blink : bl < 0.2 && e !== 'surprised' ? Math.sin(bl / 0.2 * PI) : 0;
    const ph = low ? Math.round((t * 1.4 % 1) * 10) / 10 : 0, L = lk.map(v => Math.round(v * 8) / 8), BK = Math.round(bk * 6) / 6, TK = Math.round(tk * 6) / 6, k1 = [e, L.join(), BK, ph].join('|'), k2 = [e, TK, ph].join('|');
    if (u.k1 !== k1) { u.k1 = k1; paintBossEyes(u.eyeCv, e, L, BK, ph); u.eyeTex.needsUpdate = true; } if (u.k2 !== k2) { u.k2 = k2; paintBossMouth(u.mouthCv, e, TK, ph); u.mouthTex.needsUpdate = true; }
  }

  // ---------- The Sweeper ----------
  function makeSweeper() {
    const root = new T.Group(), u = root.userData; Object.assign(u, { kind: 'sweeper', isCharacter: true, height: 6.1 });
    const W = mat('#e9eef3', { roughness: 0.75 }), S = mat('#c3ced9', { roughness: 0.8 }), D = mat('#8c9aab', { roughness: 0.8 }), G = glow('#58f0ff', 2.0);
    const inner = grp(root); u.inner = inner;
    const skirt = grp(inner, 0, 2.95, 0); u.skirt = skirt; put(skirt, tbox(0.98, 0.66, 1.3, 1.0, 2.75, 0.1, 5), D, [0, -1.35, -0.06]);
    [-1, 1].forEach(s => { put(skirt, tbox(0.52, 0.8, 0.86, 1.4, 2.75, 0.08, 5), W, [s * 0.36, -1.36, 0], [0, 0, s * 0.075]); put(skirt, sbox(0.03, 2.5, 0.03, 0.01), G, [s * 0.11, -1.38, 0.56], [-0.1, 0, s * 0.035]); });
    for (let i = 0; i < 9; i++) put(skirt, sbox(0.17, 0.17 + (i * 7 % 3) * 0.1, 0.05, 0.01), i % 3 === 1 ? G : W, [-0.76 + i * 0.19, -2.76 - (i * 5 % 4) * 0.035, 0.64 - (i % 2) * 0.05]); // hem breaks into cells
    const torso = grp(inner, 0, 2.95, 0); u.torso = torso; put(torso, tbox(1.42, 0.72, 0.98, 0.7, 1.7, 0.2, 5), W, [0, 0.8, 0]); put(torso, sbox(1.06, 0.14, 0.78, 0.05), S, [0, 0.05, 0]); put(torso, sbox(0.2, 0.2, 0.06, 0.02), G, [0, 0.05, 0.38]);
    [-1, 1].forEach(s => { put(torso, tbox(0.3, 0.08, 0.1, 0.08, 0.8, 0.03), S, [s * 0.18, 0.72, 0.37], [-0.02, 0, -s * 0.2]); put(torso, tbox(0.62, 0.1, 0.42, 0.1, 0.62, 0.045), W, [s * 0.35, 1.86, 0.06], [0, s * 0.95, -s * 0.12]); });
    put(torso, tbox(0.95, 0.1, 0.7, 0.1, 0.72, 0.045), W, [0, 1.86, -0.3], [-0.15, 0, 0]); [0.35, 0.6].forEach(y => put(torso, sbox(0.075, 0.075, 0.04, 0.012), D, [0, y, 0.37]));
    // cell-shaped keys on the belt: pieces of deleted places
    const ks = grp(torso, 0.56, 0.02, 0.28); u.keys = ks; put(ks, torus(0.13, 0.015, PI * 2, 6, 16), D, [0, -0.12, 0]); [['#ff8bc4', -0.12], ['#ffd34d', 0], ['#7be08a', 0.12]].forEach(([c, x]) => put(ks, sbox(0.11, 0.11, 0.11, 0.015), mat(c, { emissive: c, emissiveIntensity: 0.35 }), [x, -0.32 - Math.abs(x) * -0.6, 0], [0.3, 0.5, x]));
    const neck = grp(torso, 0, 1.72, 0.02), head = grp(neck, 0, 0.62, 0.05); u.neck = neck; put(neck, cyl(0.13, 0.16, 0.5, 12), D, [0, 0.05, 0]);
    put(head, tbox(0.72, 0.68, 0.52, 0.54, 1.02, 0.25, 5), W, [0, 0, 0]); // blank face
    put(head, cyl(0.86, 0.9, 0.055, 32), W, [0, 0.36, 0.02], [0.05, 0, 0]); put(head, torus(0.885, 0.018, PI * 2, 6, 40), G, [0, 0.345, 0.02], [PI / 2 + 0.05, 0, 0]); put(head, cyl(0.36, 0.45, 0.36, 24), W, [0, 0.55, 0]); put(head, cyl(0.46, 0.46, 0.09, 24), D, [0, 0.42, 0]); // flat wide-brimmed hat
    put(torso, tbox(1.08, 0.74, 1.98, 1.08, 0.66, 0.1, 5), W, [0, 1.42, 0]); put(torso, tbox(1.96, 1.07, 2.0, 1.1, 0.06, 0.02), S, [0, 1.1, 0]); // shoulder mantle
    u.fores = []; u.hands = []; u.arms = [-1, 1].map(s => { const p = grp(torso, s * 0.78, 1.42, 0); put(p, sbox(0.4, 0.42, 0.46, 0.16, 5), W, [0, -0.02, 0]); put(p, tbox(0.3, 0.32, 0.26, 0.28, 1.35, 0.09), W, [0, -0.62, 0]); const f = grp(p, 0, -1.28, 0); u.fores.push(f); put(f, tbox(0.26, 0.28, 0.42, 0.44, 1.05, 0.08), W, [0, -0.45, 0]); put(f, sbox(0.45, 0.09, 0.47, 0.03), S, [0, -0.96, 0]); const h = grp(f, 0, -1.2, 0); u.hands.push(h); put(h, sbox(0.24, 0.24, 0.2, 0.08, 5), D); [-0.08, 0, 0.08].forEach(x => put(h, sbox(0.07, 0.36, 0.08, 0.03), D, [x, -0.22, 0.08], [-0.7, 0, 0])); return p; });
    // broom: pivot at the floor under the bristles
    const br = grp(inner, 0, 0, 1.7); u.broom = br; put(br, cyl(0.055, 0.055, 4.6, 10), S, [0, 2.7, 0]); put(br, ball(0.09), G, [0, 5.03, 0]); put(br, cyl(0.12, 0.16, 0.4, 12), D, [0, 0.72, 0]); u.brush = grp(br); put(u.brush, sbox(3.5, 0.26, 0.42, 0.09, 5), W, [0, 0.5, 0]); put(u.brush, sbox(3.52, 0.05, 0.44, 0.02), G, [0, 0.38, 0]);
    for (let i = 0; i < 24; i++) put(u.brush, tbox(0.11, 0.26, 0.14, 0.34, 0.36, 0.02), i % 4 === 2 ? G : W, [-1.65 + i * 0.1435, 0.19, 0], [0, 0, (i - 11.5) * 0.012]);
    const cm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), glow('#8df6ff', 1.7), 28); cm.frustumCulled = false; inner.add(cm); u.cells = cm;
    u.head = grp(head, 0, -0.02, 0.33); bake(root); animateSweeper(root, 0, {}); return root;
  }
  // opts: sweep (true|0..1 intensity), glide (true|0..1 lean and trail), look [x,y], tilt (creepy head tilt), rate
  function animateSweeper(g, t, o = {}) {
    const u = g.userData, sw = num(o.sweep), gl = num(o.glide), lk = o.look || [0, 0], p = t * 2.6 * (o.rate || 1), x = Math.sin(p) * sw, v = Math.cos(p) * sw;
    u.inner.position.y = gl * (0.1 + Math.sin(t * 1.7) * 0.04); u.inner.rotation.x = gl * 0.09;
    u.skirt.rotation.set(gl * 0.16 + Math.sin(t * 1.2) * 0.012, 0, -v * 0.05); u.torso.rotation.set(0.06 + sw * 0.07, x * 0.24, -x * 0.04);
    u.neck.rotation.set(lk[1] * 0.4 + sw * 0.12, lk[0] * 0.7 - x * 0.18, (o.tilt || 0) + Math.sin(t * 0.7) * 0.02); u.keys.rotation.z = Math.sin(t * 2.6 + 1) * (0.06 + sw * 0.22);
    u.broom.position.set(x * 1.0, Math.abs(v) < 0.25 && sw ? (0.25 - Math.abs(v)) * 0.25 : 0, 1.62 + Math.cos(p * 2) * 0.1 * sw); u.broom.rotation.set(-0.2, x * 0.35, -x * 0.13 + (1 - sw) * -0.05); u.brush.rotation.set(0.2, 0, x * 0.13 + (1 - sw) * 0.05);
    const rs = num(o.raise), dp = num(o.drop); // raise: broom lifted overhead ready to strike; drop: broom laid down on the ground, hands free (o.hold = right hand held out)
    if (rs) { u.broom.position.y += rs * 2.7; u.broom.position.z += rs * 0.25; u.broom.rotation.x -= rs * 0.35; u.broom.rotation.z += rs * 0.3; }
    if (dp) { u.broom.position.lerp(new T.Vector3(1.6, 0.3, 2.6), dp); u.broom.rotation.x = -0.2 * (1 - dp); u.broom.rotation.z = lerp(u.broom.rotation.z, 1.5, dp); u.brush.rotation.x = 0.2 * (1 - dp); }
    g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(u.torso.matrixWorld).invert();
    [[3.25 - rs * 1.3, 0], [4.15 - rs * 1.3, 1]].forEach(([y, i]) => { const w = u.broom.localToWorld(new T.Vector3(i ? 0.05 : -0.05, y, 0)).applyMatrix4(inv), s = i ? 1 : -1; w.y += 0.1; w.z -= 0.1; if (dp) w.lerp(g.localToWorld(i && o.hold ? new T.Vector3(2.2, 3.4, 0.9) : new T.Vector3(s * 1.15, 2.3, 0.7)).applyMatrix4(inv), smooth(clamp(dp * 1.6 - 0.6))); ik(u.arms[i], u.fores[i], 1.28, 1.24, w.toArray(), [s * 1, -0.5, -0.4]); });
    const M = new T.Matrix4(), Q = new T.Quaternion(), r = rng(55); u.cells.visible = sw > 0;
    for (let i = 0; i < 28; i++) { const a = r(), b = r(), c = r(), q = ((t * (0.5 + c * 0.3) + a) % 1 + 1) % 1, s = (0.05 + c * 0.1) * Math.sin(q * PI) * sw; M.compose(new T.Vector3((b - 0.5) * 3.8 + x * 0.6, 0.06 + q * (0.6 + a * 1.5), 1.9 + (c - 0.5) * 0.9 + q * 0.3), Q, new T.Vector3(s, s, s)); u.cells.setMatrixAt(i, M); } u.cells.instanceMatrix.needsUpdate = true;
  }

  // ---------- dissolve ----------
  // k 0..1: square cells vanish from the feet up with cyan edges, loose cells drift upward. k=0 restores the original materials.
  const DW = 0.1;
  function dissolve(root, k, o = {}) {
    k = clamp(k); let d = root.userData._dis; if (!d && k <= 0) return;
    if (!d) d = root.userData._dis = setupDissolve(root, o);
    const on = k > 0; d.uni.uK.value = k * (1 + DW) - DW;
    if (on !== d.on) { d.on = on; d.items.forEach(x => { x.mesh.material = on ? x.alt : x.orig; x.mesh.customDepthMaterial = on ? d.depth : undefined; }); }
    if (root.userData.tag) root.userData.tag.material.opacity = 1 - clamp(k * 4);
    d.parts.visible = on && k < 1; if (!on) return;
    d.pairs.forEach(([a, b]) => { if (a.color) b.color.copy(a.color); if (a.emissive) { b.emissive.copy(a.emissive); b.emissiveIntensity = a.emissiveIntensity; } });
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), H = d.H, end = clamp((1 - k) / 0.12);
    d.pts.forEach((p, i) => { const born = (p.f + DW * 0.6) / (1 + DW), a = (k - born) / 0.34, s = a > 0 && a < 1 ? d.cell * p.s * smooth(a / 0.08) * (1 - a * a) * end : 0; E.set(a * p.r * 2, a * p.r * 3, 0); M.compose(new T.Vector3(p.x + p.dx * Math.max(0, a) * H * 0.16, p.y + Math.max(0, a) * H * 0.42 * p.v, p.z + p.dz * Math.max(0, a) * H * 0.16), Q.setFromEuler(E), new T.Vector3(s, s, s)); d.parts.setMatrixAt(i, M); }); d.parts.instanceMatrix.needsUpdate = true;
  }
  function setupDissolve(root, o) {
    root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), items = [], map = new Map(), pairs = [], pts = [], v = new T.Vector3(), r = rng(918), rel = new T.Matrix4();
    const H = root.userData.height ? root.userData.height * 1.08 : 3.3, cell = o.cell || Math.max(0.1, H * 0.045), uni = { uK: { value: -DW }, uRoot: { value: root.matrixWorld }, uH: { value: H }, uCell: { value: cell } };
    const patch = (m, lit) => {
      m.onBeforeCompile = s => {
        Object.assign(s.uniforms, uni);
        s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vDis; uniform mat4 uRoot;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vec4 dP = vec4(transformed, 1.0);\n #ifdef USE_INSTANCING\n dP = instanceMatrix * dP;\n #endif\n vDis = (inverse(uRoot) * modelMatrix * dP).xyz;');
        s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vDis; uniform float uK, uH, uCell;
float dHash(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973) + 0.13); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
void main() {
  vec3 dQ = vDis / uCell + vec3(0.371, 0.137, 0.423), dC = floor(dQ);
  float dF = clamp(((dC.y + 0.5) * uCell) / uH, 0.0, 1.0) * 0.78 + dHash(dC) * 0.22 - uK; if (dF < 0.0) discard;`);
        if (lit) s.fragmentShader = s.fragmentShader.replace('#include <output_fragment>', `vec3 dE = abs(fract(dQ) - 0.5), dN = abs(normalize(cross(dFdx(vDis), dFdy(vDis)))); dE *= step(dN, vec3(0.8));
  float dG = 1.0 - smoothstep(0.0, ${DW.toFixed(2)}, dF), dL = smoothstep(0.36, 0.46, max(dE.x, max(dE.y, dE.z)));
  outgoingLight = mix(outgoingLight, vec3(0.25, 1.9, 2.3), dG * (0.22 + 0.78 * dL));\n#include <output_fragment>`);
      };
      m.customProgramCacheKey = () => 'lpDissolve' + lit; return m;
    };
    const alt = m => { if (!map.has(m)) { const c = patch(m.clone(), true); map.set(m, c); pairs.push([m, c]); } return map.get(m); };
    root.traverse(m => {
      if (!m.isMesh) return; items.push({ mesh: m, orig: m.material, alt: Array.isArray(m.material) ? m.material.map(alt) : alt(m.material) });
      if (m.isInstancedMesh || !m.visible) return; const pa = m.geometry.attributes.position, col = (Array.isArray(m.material) ? m.material[0] : m.material).color; rel.multiplyMatrices(inv, m.matrixWorld);
      const n = Math.min(14, 3 + pa.count / 90 | 0); for (let i = 0; i < n; i++) { v.fromBufferAttribute(pa, Math.floor(r() * pa.count)).applyMatrix4(rel); const cy = r() < 0.45; pts.push({ x: v.x, y: v.y, z: v.z, f: clamp(v.y / H) * 0.78 + r() * 0.22, s: 0.45 + r() * 0.6, r: r() * 2 - 1, v: 0.6 + r() * 0.8, dx: r() * 2 - 1, dz: r() * 2 - 1, c: cy ? [0.3, 2.0, 2.4] : [col.r * 1.1, col.g * 1.1, col.b * 1.1] }); }
    });
    const parts = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), basic({ color: '#ffffff' }), pts.length); parts.frustumCulled = false; pts.forEach((p, i) => parts.setColorAt(i, new T.Color(...p.c))); root.add(parts);
    return { on: false, uni, items, pairs, pts, parts, H, cell, depth: patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), false) };
  }

  window.Rig = { CAST, folk, makeAvatar, setFace, animate, addTag, makeTuto, animateTuto, makeBoss, animateBoss, makeSweeper, animateSweeper, dissolve };
})();
