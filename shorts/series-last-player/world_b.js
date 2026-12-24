// The Last Player Online — sets B: forest(), castle(), throne(). Original designs for Lumenvale only.
// Requires THREE. Uses its own materials (never the shared mat() cache) so world effects cannot leak onto characters.
// Every set has userData.update(t): call it once per frame (deterministic, function of t only).
(function () {
  const T = THREE, PI = Math.PI;
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const C = (hex, k = 1) => new T.Color(hex).convertSRGBToLinear().multiplyScalar(k);   // true palette colour in linear light
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const V = (x, y, z) => new T.Vector3(x, y, z);

  // ---------- geometry helpers ----------
  // crisp bevelled block (108 tris)
  function bx(w, h, d, r = 0.05) {
    r = Math.min(r, w * 0.49, h * 0.49, d * 0.49);
    const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, v = V(0, 0, 0), c = V(0, 0, 0), q = V(0, 0, 0);
    const f = (u, s) => Math.abs(u) > 0.4 ? Math.sign(u) * s / 2 : Math.sign(u) * (s / 2 - r);
    for (let i = 0; i < p.count; i++) {
      v.set(f(p.getX(i), w), f(p.getY(i), h), f(p.getZ(i), d));
      c.set(cl(v.x, -w / 2 + r, w / 2 - r), cl(v.y, -h / 2 + r, h / 2 - r), cl(v.z, -d / 2 + r, d / 2 - r));
      q.copy(v).sub(c); if (q.lengthSq() > 1e-9) { q.normalize(); n.setXYZ(i, q.x, q.y, q.z); v.copy(c).addScaledVector(q, r); }
      p.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  }
  const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
    new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(sx, sy, sz));
  // merge [[geo, matrix, color|null, shade(v)->mult|null], ...] into one geometry with vertex colours and box-projected uv (1 uv = uvS units)
  function merge(parts, uvS = 4) {
    let nv = 0, ni = 0; parts.forEach(([g]) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), K = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
    let o = 0, io = 0; const v = V(0, 0, 0), n = V(0, 0, 0), nm = new T.Matrix3(), one = new T.Color(1, 1, 1);
    parts.forEach(([g, m, col, shade]) => {
      const p = g.attributes.position, q = g.attributes.normal, gc = g.attributes.color; m = m || M4(); nm.getNormalMatrix(m); col = col || one;
      for (let i = 0; i < p.count; i++) {
        const lx = p.getX(i), ly = p.getY(i), lz = p.getZ(i);
        v.set(lx, ly, lz).applyMatrix4(m); n.set(q.getX(i), q.getY(i), q.getZ(i)).applyMatrix3(nm).normalize();
        const k = shade ? shade(lx, ly, lz, v, n) : 1, j = (o + i) * 3;
        P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; N[j] = n.x; N[j + 1] = n.y; N[j + 2] = n.z;
        K[j] = col.r * k * (gc ? gc.getX(i) : 1); K[j + 1] = col.g * k * (gc ? gc.getY(i) : 1); K[j + 2] = col.b * k * (gc ? gc.getZ(i) : 1);
        const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z), h = (o + i) * 2;
        if (ay > ax && ay > az) { U[h] = v.x / uvS; U[h + 1] = v.z / uvS; } else if (ax > az) { U[h] = v.z / uvS; U[h + 1] = v.y / uvS; } else { U[h] = v.x / uvS; U[h + 1] = v.y / uvS; }
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) I[io + i] = g.index.getX(i) + o; else for (let i = 0; i < p.count; i++) I[io + i] = i + o;
      io += g.index ? g.index.count : p.count; o += p.count;
    });
    const r = new T.BufferGeometry();
    r.setAttribute('position', new T.BufferAttribute(P, 3)); r.setAttribute('normal', new T.BufferAttribute(N, 3)); r.setAttribute('color', new T.BufferAttribute(K, 3)); r.setAttribute('uv', new T.BufferAttribute(U, 2));
    r.setIndex(new T.BufferAttribute(I, 1)); return r;
  }
  // lathe with a soft-square cross-section (keeps the toy-block language); prof = [[r, y, brightness], ...]
  function squircle(prof, seg = 24, pw = 4, stripe = 0) {
    const P = [], K = [], I = [];
    prof.forEach(([r, y, b = 1]) => { for (let i = 0; i <= seg; i++) { const a = i / seg * PI * 2, c = Math.cos(a), s = Math.sin(a), f = r / Math.pow(Math.pow(Math.abs(c), pw) + Math.pow(Math.abs(s), pw), 1 / pw);
      P.push(c * f, y, s * f); const k = b * (stripe && i % 2 ? 1 - stripe : 1); K.push(k, k, k); } });
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  // tapered curved tube (horns, roots, chains)
  function horn(pts, r0, r1, seg = 14, sides = 6, pwr = 1) {
    const cv = new T.CatmullRomCurve3(pts.map(p => V(...p))), P = [], I = []; const fr = cv.computeFrenetFrames(seg, false);
    for (let j = 0; j <= seg; j++) { const u = j / seg, c = cv.getPointAt(u), r = r0 + (r1 - r0) * Math.pow(u, pwr);
      for (let i = 0; i < sides; i++) { const a = (i + 0.5) / sides * PI * 2, q = c.clone().addScaledVector(fr.normals[j], Math.cos(a) * r).addScaledVector(fr.binormals[j], Math.sin(a) * r); P.push(q.x, q.y, q.z); } }
    for (let j = 0; j < seg; j++) for (let i = 0; i < sides; i++) { const a = j * sides + i, b = j * sides + (i + 1) % sides, c = a + sides, d = b + sides; I.push(a, b, c, b, d, c); }
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); return g;
  }
  const spire = (r, h) => { let g = new T.CylinderGeometry(0.02, r * 1.414, h, 4, 1); g.rotateY(PI / 4); g = g.toNonIndexed(); g.computeVertexNormals(); return g; };
  function archShape(w, hs, hp, S = T.Shape, x0 = 0, y0 = 0) {
    const s = new S(); s.moveTo(x0 - w / 2, y0); s.lineTo(x0 - w / 2, y0 + hs); s.quadraticCurveTo(x0 - w / 2 * 0.92, y0 + hs + (hp - hs) * 0.62, x0, y0 + hp);
    s.quadraticCurveTo(x0 + w / 2 * 0.92, y0 + hs + (hp - hs) * 0.62, x0 + w / 2, y0 + hs); s.lineTo(x0 + w / 2, y0); s.lineTo(x0 - w / 2, y0); return s;
  }
  const extr = (shape, d) => new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 10 });
  function archFrame(w, hs, hp, t, d) { const o = new T.Shape(), W = w / 2 + t, H = hp + t * 1.3; o.moveTo(-W, 0); o.lineTo(-W, hs); o.quadraticCurveTo(-W * 0.92, hs + (H - hs) * 0.62, 0, H); o.quadraticCurveTo(W * 0.92, hs + (H - hs) * 0.62, W, hs); o.lineTo(W, 0); o.lineTo(w / 2, 0); o.lineTo(w / 2, hs);
    o.quadraticCurveTo(w / 2 * 0.92, hs + (hp - hs) * 0.62, 0, hp); o.quadraticCurveTo(-w / 2 * 0.92, hs + (hp - hs) * 0.62, -w / 2, hs); o.lineTo(-w / 2, 0); o.lineTo(-W, 0); return extr(o, d); }
  function archWall(W, H, w, hs, hp, d) { const o = new T.Shape(); o.moveTo(-W / 2, 0); o.lineTo(-W / 2, H); o.lineTo(W / 2, H); o.lineTo(W / 2, 0); o.lineTo(w / 2, 0); o.lineTo(w / 2, hs);
    o.quadraticCurveTo(w / 2 * 0.92, hs + (hp - hs) * 0.62, 0, hp); o.quadraticCurveTo(-w / 2 * 0.92, hs + (hp - hs) * 0.62, -w / 2, hs); o.lineTo(-w / 2, 0); o.lineTo(-W / 2, 0); return extr(o, d); }
  function leafGeo(w, hs, hp, d, sd) { // half of the pointed arch, hinge at x=0, meeting edge at x = -sd*w
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0, hs); s.quadraticCurveTo(-sd * w * 0.08, hs + (hp - hs) * 0.62, -sd * w, hp); s.lineTo(-sd * w, 0); s.lineTo(0, 0); return extr(s, d); }
  function flatUV(geo, w, h, y0 = 0) { const p = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, (p.getY(i) - y0) / h); return geo; }

  // ---------- textures ----------
  function tex(w, h, draw, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (o.srgb !== false) t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = o.clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping; if (o.rep) t.repeat.set(...o.rep); t.anisotropy = 4; return t; }
  let _beam, _halo, _stone, _slab;
  const beamTex = () => _beam || (_beam = tex(64, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.abs(x / (w - 1) * 2 - 1), v = y / (h - 1); const a = Math.pow(1 - u * u, 2) * sm(0, 0.12, v) * Math.pow(1 - v, 0.8); const i = (y * w + x) * 4, k = Math.round(255 * a); im.data[i] = im.data[i + 1] = im.data[i + 2] = k; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }, { clamp: true, srgb: false }));
  const haloTex = () => _halo || (_halo = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgb(255,255,255)'); r.addColorStop(0.25, 'rgb(120,120,120)'); r.addColorStop(0.6, 'rgb(28,28,28)'); r.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }, { clamp: true, srgb: false }));
  const stoneTex = () => _stone || (_stone = tex(512, 512, (g, w, h) => { const R = rng(91); g.fillStyle = '#6a6a6a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) { let x = -R() * 60; while (x < w) { const bw = 60 + R() * 70, l = 170 + R() * 70 | 0; g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.roundRect(x + 2, y * 64 + 2, bw - 4, 60, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x + 6, y * 64 + 4, bw - 12, 4); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 6, y * 64 + 55, bw - 12, 5); x += bw; } }
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${R() * 0.12})`; g.fillRect(R() * w, R() * h, 2 + R() * 16, 2 + R() * 8); } }));
  const slabTex = () => _slab || (_slab = tex(512, 512, (g, w, h) => { const R = rng(37); g.fillStyle = '#4c4c4c'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const l = 165 + R() * 60 | 0; g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.roundRect(x * 128 + 3, y * 128 + 3, 122, 122, 9); g.fill(); if (R() < 0.45) { g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 2; g.beginPath(); let a = x * 128 + R() * 128, b = y * 128 + 4; g.moveTo(a, b); for (let k = 0; k < 5; k++) { a += R() * 36 - 18; b += 24; g.lineTo(a, b); } g.stroke(); } }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${R() * 0.1})`; g.fillRect(R() * w, R() * h, 3 + R() * 20, 3 + R() * 12); } }));

  // ---------- scene helpers ----------
  // items: {p:[x,y,z], r:[rx,ry,rz], s:number|[x,y,z], c:Color}
  function inst(scene, geo, mat, items, o = {}) {
    const m = new T.InstancedMesh(geo, mat, items.length);
    items.forEach((it, i) => { const s = it.s === undefined ? 1 : it.s, a = Array.isArray(s) ? s : [s, s, s], r = it.r || [0, 0, 0]; m.setMatrixAt(i, M4(...it.p, ...r, ...a)); if (it.c) m.setColorAt(i, it.c); });
    m.frustumCulled = false; m.castShadow = !!o.cast; m.receiveShadow = !!o.recv; scene.add(m); return m;
  }
  const add = (scene, geo, mat, o = {}) => { const m = new T.Mesh(geo, mat); m.position.set(...(o.p || [0, 0, 0])); if (o.r) m.rotation.set(...o.r); m.castShadow = !!o.cast; m.receiveShadow = !!o.recv; if (o.order) m.renderOrder = o.order; scene.add(m); return m; };
  const addMat = (color, map, op = 1) => new T.MeshBasicMaterial({ color, map, opacity: op, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
  // light shaft between two points; always turns its broad side to the camera around its own axis
  function beam(scene, a, b, w, color, op = 1) {
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), addMat(color, beamTex(), op)); m.frustumCulled = false; m.renderOrder = 3; scene.add(m);
    const A = V(...a), B = V(...b), Y = A.clone().sub(B), L = Y.length(), mid = A.clone().add(B).multiplyScalar(0.5); Y.normalize(); const X = V(0, 0, 0), Z = V(0, 0, 0); m.position.copy(mid); m.userData.k = 1; // strength; fades out when seen end-on
    m.onBeforeRender = (r, sc, cam) => { Z.setFromMatrixPosition(cam.matrixWorld).sub(mid); const c = Y.dot(Z) / Z.length(); m.material.opacity = m.userData.k * op * sm(0.15, 0.75, Math.sqrt(Math.max(0, 1 - c * c))); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); m.matrixWorld.makeBasis(X.clone().multiplyScalar(w), Y.clone().multiplyScalar(L), Z).setPosition(mid); };
    return m;
  }
  function halo(scene, x, y, z, s, color, op = 1) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), addMat(color, haloTex(), op)); m.position.set(x, y, z); m.scale.setScalar(s); m.renderOrder = 2; m.frustumCulled = false; scene.add(m);
    m.onBeforeRender = (r, sc, cam) => { m.matrixWorld.extractRotation(cam.matrixWorld).scale(V(m.scale.x, m.scale.y, 1)).setPosition(m.position); }; return m; }
  function dome(scene, stops, r = 240) { // stops: [[elevation -1..1, Color], ...] ; repaint(stops)
    const g = new T.SphereGeometry(r, 24, 32), p = g.attributes.position; g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3), 3));
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -5; m.frustumCulled = false; scene.add(m); const c = new T.Color();
    m.userData.paint = st => { for (let i = 0; i < p.count; i++) { const e = p.getY(i) / r; let k = 0; while (k < st.length - 2 && e > st[k + 1][0]) k++; c.copy(st[k][1]).lerp(st[k + 1][1], sm(st[k][0], st[k + 1][0], e)); g.attributes.color.setXYZ(i, c.r, c.g, c.b); } g.attributes.color.needsUpdate = true; };
    m.userData.paint(stops); return m;
  }
  function stars(scene, n, seed, color, minE = 0.1) { const R = rng(seed), it = []; for (let i = 0; i < n; i++) { const a = R() * PI * 2, e = minE + R() * (1.45 - minE), q = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(225), o = new T.Object3D(); o.position.copy(q); o.lookAt(0, 0, 0); it.push({ p: q.toArray(), r: [o.rotation.x, o.rotation.y, o.rotation.z], s: 0.35 + R() * R() * 1.1, c: color.clone().multiplyScalar(0.4 + R() * 1.6) }); }
    return inst(scene, new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ fog: false, depthWrite: false }), it); }
  function sun(scene, color, k, pos, tgt, half, size = 1024) { const L = new T.DirectionalLight(color, k); L.position.set(...pos); L.target.position.set(...tgt); L.castShadow = true; L.shadow.mapSize.set(size, size); const c = L.shadow.camera; c.left = -half; c.right = half; c.bottom = -half; c.top = half; c.near = 1; c.far = 160; L.shadow.bias = -0.0008; L.shadow.normalBias = 0.06; scene.add(L); scene.add(L.target); return L; }
  // floating cube motes: fn(i, t, seed) -> [x,y,z,scale]
  function motes(scene, n, seed, mat, fn) { const R = rng(seed), sd = Array.from({ length: n }, () => [R(), R(), R(), R()]); const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat, n); m.frustumCulled = false; scene.add(m); const q = new T.Matrix4(), e = new T.Euler(), Q = new T.Quaternion();
    m.userData.sd = sd; m.userData.step = t => { for (let i = 0; i < n; i++) { const [x, y, z, s] = fn(sd[i], t); e.set(t * (0.5 + sd[i][3]), t * 0.7 + i, i); m.setMatrixAt(i, q.compose(V(x, y, z), Q.setFromEuler(e), V(s, s, s))); } m.instanceMatrix.needsUpdate = true; }; m.userData.step(0); return m; }

  // setDelete compatibility: patch these materials in place, and treat far backdrops as sky
  const done = (scene, sky = []) => { sky.forEach(o => o.traverse(q => { q.userData.sky = true; })); scene.traverse(o => { if (o.material) o.material.userData.own = true; }); return scene; };

  // ---------- the castle silhouette (shared by castle() and the far horizon of forest()) ----------
  // The keep is secretly a portrait of its owner: two horns, a crooked crown, sad glowing eyes, the door as a mouth.
  const BY = 2.4, DW = 6.4, DHS = 7.0, DHP = 10.6, DZ = -14;
  function castleParts() {
    const P = [], R = rng(23), st = C('#4a3c78', 2.1), dk = C('#30265a', 1.9), rf = C('#2a2054', 1.9), tr = C('#6a5a98', 1.8);
    const ao = (h) => (x, y) => 0.55 + 0.45 * sm(-0.5, 0.35, y / h);
    const B = (w, h, d, x, y, z, c = st, rz = 0, ry = 0, r = 0.12) => P.push([bx(w, h, d, r), M4(x, y + h / 2, z, 0, ry, rz), c, ao(h)]);
    const S = (r, h, x, y, z, rz = 0, c = rf) => P.push([spire(r, h), M4(x, y + h / 2, z, 0, 0, rz), c]);
    const crenel = (w, d, x, y, z, rz = 0) => { const n = Math.max(3, Math.round(w / 1.5)); for (let i = 0; i < n; i++) { const ox = -w / 2 + (i + 0.5) * w / n; B(w / n * 0.58, 1.1, 0.7, x + ox, y, z + d / 2 - 0.35, tr, rz); if (i === 0 || i === n - 1) B(0.7, 1.1, d * 0.5, x + ox, y, z, tr, rz); } };
    const tower = (w, h, x, y, z, sp, rz = 0) => { B(w, h, w, x, y, z, st, rz); const tx = x - Math.sin(rz) * h * 0.5, ty = y + h; B(w * 1.12, 0.5, w * 1.12, x, y + h * 0.42, z, tr, rz); B(w * 1.24, 1.2, w * 1.24, tx, ty - 0.6, z, dk, rz); crenel(w * 1.24, w * 1.24, tx, ty + 0.5, z, rz);
      B(w * 0.8, 2.6, w * 0.8, tx, ty + 0.4, z, dk, rz); S(w * 0.6, sp, tx - Math.sin(rz) * 3, ty + 2.8, z, rz * 1.8); };
    // front wall with the doorway
    P.push([archWall(13, 14.2, DW, DHS, DHP, 2.6), M4(0, BY, DZ - 2.6), st, (x, y) => 0.6 + 0.4 * sm(0, 9, y)]);
    P.push([archFrame(DW, DHS, DHP, 0.75, 0.7), M4(0, BY, DZ - 0.15), tr]);
    for (let i = 0; i < 9; i++) { const a = -1 + i / 4; B(0.7, 0.9, 0.6, a * 6, BY + 13.9 - Math.abs(a) * 0.2, DZ + 0.1, tr); }
    B(13.4, 0.6, 3.2, 0, BY + 14.0, DZ - 1.4, dk);
    // gate towers
    tower(5.4, 16.5, -9.6, 0, DZ - 2.2, 7.5, 0.03); tower(5.4, 18.5, 9.6, 0, DZ - 2.2, 8.5, -0.035);
    [-1, 1].forEach(s => { B(1.3, 13, 1.3, s * 6.4, 0, DZ + 0.8, dk); S(0.75, 2.6, s * 6.4, 13, DZ + 0.8); });
    // the keep (the face)
    B(17, 34, 11, 0, 0, -28, st); B(18.4, 1.4, 12.4, 0, 32.6, -28, dk); B(17.6, 0.7, 11.6, 0, 18.4, -28, tr);
    [-1, 1].forEach(s => { B(2.2, 33, 2.2, s * 8.2, 0, -23, dk); B(5.4, 0.9, 1.4, s * 3.7, 29.2, -22.4, dk, s * -0.3); B(1.4, 5.0, 1.0, s * 0.9, 21.8, -22.5, dk, s * 0.06); }); // buttresses, sad brows, nose ridge
    // crooked crown
    B(11.5, 2.2, 7.5, 0.5, 33.6, -28, tr, -0.09); for (let i = 0; i < 5; i++) S(1.25, 4.4 + (i === 2 ? 4.4 : i % 2 ? 1.6 : 0), 0.7 + (i - 2) * 2.45, 35.6 - (i - 2) * 0.22, -26.2, -0.09 - (i - 2) * 0.05, C('#8a6a2e'));
    tower(3.4, 14, 0.4, 34, -30.5, 11, -0.06);
    // horn towers
    [-1, 1].forEach(s => { P.push([horn([[s * 6.5, 28, -27], [s * 11.5, 31.5, -27], [s * 15.2, 37.5, -26.6], [s * 14.6, 45, -26], [s * 10.8, 51.5, -25.4]], 2.7, 0.1, 18, 6, 1.15), M4(), C('#6a5296', 2.0), (x, y) => 0.6 + 0.5 * sm(28, 48, y)]);
    });
    // outer wings
    [[-19, 21, -25, 4.6, 10, 0.03], [20, 25, -27, 4.8, 12, -0.035], [-27, 30, -38, 5.6, 14, 0.05], [28, 23, -36, 5.2, 11, -0.05], [-14, 36, -40, 4.4, 15, 0.03], [15, 33, -42, 4.2, 15, -0.04]].forEach(([x, h, z, w, sp, rz]) => tower(w, h, x, -2, z, sp, rz));
    [-1, 1].forEach(s => { B(9, 12, 3, s * 15.5, -2, -22, st); crenel(9, 3, s * 15.5, 10, -22); B(10, 1.2, 1.8, s * 22.5, 14, -31, dk, s * 0.1); for (let i = 0; i < 5; i++) B(0.7, 0.8, 0.5, s * (18.5 + i * 2), 15.4 + i * 0.2, -30.4, tr); });
    return P;
  }
  // window lights of the castle: [x,y,z,w,h,rz]
  const EYES = [[-3.7, 24.4, -22.35, 1], [3.7, 24.4, -22.35, -1]];
  function eyeGeo(s) { const g = new T.Shape(); g.moveTo(-1.9 * s, 0.6); g.quadraticCurveTo(-1.3 * s, 2.2, 0.2 * s, 3.3); g.lineTo(1.75 * s, 4.1); g.quadraticCurveTo(2.0 * s, 1.6, 0.9 * s, 0.35); g.quadraticCurveTo(-0.6 * s, -0.5, -1.9 * s, 0.6); return new T.ShapeGeometry(g, 8); }
  const SLITS = (() => { const R = rng(5), L = []; [[-9.6, -13.4, 17, 6], [9.6, -13.4, 19, 6]].forEach(([x, z, h]) => { [[-1.2, 6.2], [1.0, 9.4], [0, 13.2], [0, 17]].forEach(([o, y]) => { if (y < h - 1) L.push([x + o, y, z, 0.5, 1.7]); }); });
    [[-19, 8, -22.65], [-19.6, 13, -22.65], [20, 9, -24.55], [20.5, 16, -24.55], [-27, 14, -35.1], [28, 11, -33.3], [-14, 27, -37.7], [15, 25, -39.8], [0.4, 41, -28.7], [-15.5, 6, -20.4], [15.5, 6, -20.4], [-6, 13.5, -22.4], [6, 13.5, -22.4], [-28, 22, -35.1]].forEach(([x, y, z]) => L.push([x, y, z, 0.55 + R() * 0.2, 1.8])); return L; })();

  // =====================================================================================================
  // FOREST — the Glowcap Forest. Path along -z (z 10 .. -50). colour(k): 1 alive, 0 drained grey.
  // =====================================================================================================
  function forest() {
    const s = new T.Scene(), R = rng(11), reg = [], cols = []; let K = 1, front = null;
    s.fog = new T.FogExp2('#000', 0.02); s.background = new T.Color(0, 0, 0);
    // register anything tinted by instance colour: grey target keeps the light/dark pattern but loses hue and glow
    const I = (geo, mat, items, o = {}) => { const m = inst(s, geo, mat, items, o), n = items.length, a = new Float32Array(n * 3), b = new Float32Array(n * 3), z = new Float32Array(n);
      items.forEach((it, i) => { const c = it.c, l = Math.min(0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, o.gmax || 0.22) * (o.g || 0.9) + (o.g0 || 0.03); a.set([c.r, c.g, c.b], i * 3); b.set([l, l, l * 1.02], i * 3); z[i] = it.p[2]; }); reg.push({ m, a, b, z }); return m; };
    const tint = (get, a, b) => { cols.push([get, a, b]); };

    // ground: mossy mounds away from the path
    const gg = new T.PlaneGeometry(130, 150, 90, 104); gg.rotateX(-PI / 2); gg.translate(0, 0, -14); const gp = gg.attributes.position, gc = new Float32Array(gp.count * 3);
    const hill = (x, z) => { const e = sm(3.2, 11, Math.abs(x)); return e * (0.55 + 0.6 * Math.sin(x * 0.35 + z * 0.21) + 0.5 * Math.sin(z * 0.37 - x * 0.13) + sm(12, 40, Math.abs(x)) * 5); };
    for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i); gp.setY(i, hill(x, z) - 0.02); const p = 1 - sm(2.0, 3.4, Math.abs(x) + Math.sin(z * 1.3) * 0.25), n = 0.75 + 0.25 * Math.sin(x * 2.1 + z * 1.7) * Math.sin(z * 0.9), k = n * (0.8 + p * 0.9); gc.set([k, k, k], i * 3); }
    gg.setAttribute('color', new T.BufferAttribute(gc, 3)); gg.computeVertexNormals();
    const gm = new T.MeshLambertMaterial({ vertexColors: true }); add(s, gg, gm, { recv: true }); tint(gm.color, C('#1f6a68', 1.7), C('#8a8d92', 1.2));
    // stepping stones
    const stones = []; for (let z = 26; z > -56; z -= 1.15) { const n = R() < 0.55 ? 2 : 3; for (let i = 0; i < n; i++) stones.push({ p: [(i - (n - 1) / 2) * (4.3 / n) + (R() - 0.5) * 0.35, -0.02, z + (R() - 0.5) * 0.3], r: [0, (R() - 0.5) * 0.3, 0], s: [3.7 / n * (0.85 + R() * 0.15), 0.12 + R() * 0.05, 0.98], c: C('#8b9cc4', 1.2 + R() * 0.4) }); }
    I(bx(1, 1, 1, 0.12), new T.MeshLambertMaterial(), stones, { recv: true, gmax: 0.35 });

    // --- glowcaps: three cap shapes, soft-square cross-section
    const spots = (list, prof) => list.map(([a, u, sz]) => { const j = u * (prof.length - 1), i = Math.floor(j), f = j - i, r = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f, y = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f; const c = Math.cos(a), sn = Math.sin(a), q = r / Math.pow(c ** 4 + sn ** 4, 0.25), sl = Math.atan2(prof[i][1] - prof[i + 1][1], prof[i + 1][0] - prof[i][0]);
      const o = new T.Object3D(); o.rotation.order = 'YXZ'; o.position.set(c * q, y, sn * q); o.rotation.set(sl, PI / 2 - a, 0); o.updateMatrix(); return [bx(sz, 0.02, sz, 0.008), o.matrix, new T.Color(5.5, 5.5, 5.5)]; });
    const profA = [[0.001, 0.36, 0.55], [0.13, 0.35, 0.6], [0.27, 0.29, 0.75], [0.39, 0.18, 1.1], [0.47, 0.05, 2.0], [0.5, -0.05, 3.6], [0.47, -0.08, 4.2]];
    const profB = [[0.001, 0.17, 0.6], [0.2, 0.155, 0.7], [0.36, 0.11, 0.95], [0.47, 0.04, 1.7], [0.5, -0.02, 3.4], [0.47, -0.045, 4.2]];
    const profC = [[0.001, 0.72, 0.45], [0.09, 0.62, 0.5], [0.2, 0.42, 0.7], [0.33, 0.2, 1.1], [0.46, 0.03, 2.0], [0.5, -0.09, 3.4], [0.46, -0.12, 4.2]];
    const S1 = [[0.4, 0.3, 0.09], [1.7, 0.42, 0.11], [2.9, 0.35, 0.08], [4.1, 0.45, 0.11], [5.4, 0.36, 0.09], [1.05, 0.62, 0.075], [2.4, 0.62, 0.09], [3.5, 0.64, 0.07], [4.85, 0.62, 0.085], [5.95, 0.6, 0.07], [0.2, 0.08, 0.1]];
    const capG = [profA, profB, profC].map(p => merge([[squircle(p, 28)], ...spots(S1, p)]));
    const gill = squircle([[0.47, -0.05, 1.3], [0.3, -0.0, 2.2], [0.09, 0.05, 4.2], [0.001, 0.07, 4.5]], 56, 4, 0.6);
    const stemG = squircle([[0.105, 0, 0.35], [0.075, 0.08, 0.45], [0.055, 0.35, 0.6], [0.05, 0.75, 1.0], [0.062, 0.93, 2.6], [0.07, 1.0, 4.0]], 12, 3);
    const skirt = squircle([[0.052, 0.86, 1.6], [0.1, 0.8, 2.6], [0.125, 0.74, 3.8]], 20, 4, 0.35);
    const pal = ['#19c7c0', '#1fa6d8', '#8a4fe0', '#e0479a', '#35d39a', '#5b6bf0', '#f08a3c'].map(c => C(c));
    const caps = [[], [], []], gills = [], stems = [], skirts = [];
    const mush = (x, z, h, w, ci, ty, lean = 0) => { const y = hill(x, z) - 0.1, c = pal[ci % pal.length], rx = (R() - 0.5) * 0.1, rz = lean, ry = R() * 6;
      const top = V(0, h, 0).applyEuler(new T.Euler(rx, 0, rz)).add(V(x, y, z)); const cr = [rx * 1.5, ry, rz * 1.4];
      stems.push({ p: [x, y, z], r: [rx, 0, rz], s: [w * 0.95, h, w * 0.95], c: c.clone().lerp(C('#dfe9ff'), 0.35).multiplyScalar(0.55) });
      if (h > 3) skirts.push({ p: [x, y, z], r: [rx, 0, rz], s: [w * 1.05, h, w * 1.05], c: c.clone().multiplyScalar(0.8) });
      caps[ty].push({ p: top.toArray(), r: cr, s: w, c: c.clone().multiplyScalar(1.35) }); gills.push({ p: top.toArray(), r: cr, s: w, c: c.clone().multiplyScalar(0.6) }); return top; };
    // near giants framing the path (varied rhythm for tracking shots)
    const tops = [];
    [[-6.6, 13, 9.5, 6.6, 1, 0, -0.04], [6.0, 18, 11, 7.6, 3, 2, 0.06], [-5.8, 25, 13, 8.4, 2, 1, -0.06], [-5.6, 5, 7.5, 5.6, 0, 0, -0.06], [6.4, 1.5, 10.5, 7.6, 3, 1, 0.05], [-7.2, -5, 12.5, 8.6, 2, 1, -0.04], [5.4, -9, 6.6, 4.8, 0, 2, 0.08], [7.8, -15, 14.5, 9.4, 1, 0, 0.04], [-5.5, -14, 8, 5.4, 3, 2, -0.07], [-8, -22, 15, 10, 5, 0, -0.03], [5.6, -23, 9, 6.0, 4, 1, 0.07], [-5.4, -30, 7.4, 5.0, 0, 0, -0.08], [7.4, -31, 13, 8.8, 3, 0, 0.04], [-7.6, -39, 13.5, 9.2, 1, 1, -0.05], [5.8, -40, 8.4, 5.6, 2, 2, 0.08]].forEach(a => tops.push([mush(...a), a[3]]));
    // the Glowcap Gate at the end of the path: two giants leaning together
    tops.push([mush(-5.2, -50, 15, 9.5, 3, 0, -0.17), 9.5]); tops.push([mush(5.2, -51.5, 16.5, 10, 0, 0, 0.15), 10]);
    for (let i = 0; i < 38; i++) { const sd = i % 2 ? 1 : -1, x = sd * (11.5 + R() * 13), z = 38 - i * 2.6 + R() * 3; mush(x, z, 9 + R() * 15, 6 + R() * 8, i * 3 + (R() * 3 | 0), i % 3, sd * 0.03); }
    for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1; mush(sd * (27 + R() * 18), 34 - i * 3.8, 22 + R() * 16, 15 + R() * 9, i, (i + 1) % 2, 0); }
    for (let i = 0; i < 16; i++) mush((i - 7.5) * 6.5 + R() * 3, -78 - R() * 9, 1.8 + R() * 1.5 + Math.abs(i - 7.5) * 1.6, 3.5 + R() * 2 + Math.abs(i - 7.5) * 0.9, i * 2, i % 3, 0); // soft hedge hiding the horizon line
    for (let i = 0; i < 180; i++) { const sd = R() < 0.5 ? 1 : -1, x = sd * (2.75 + R() * R() * 6), z = 24 - R() * 78, h = 0.35 + R() * R() * 2.0; mush(x, z, h, h * (0.65 + R() * 0.5), (R() * 7) | 0, (R() * 3) | 0, (R() - 0.5) * 0.35); }
    const lam = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    caps.forEach((c, i) => I(capG[i], lam, c, { cast: true, gmax: 0.2 }));
    I(stemG, lam, stems, { cast: true, recv: true, gmax: 0.3 }); I(skirt, lam, skirts, { gmax: 0.2 });
    const gillM = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); I(gill, gillM, gills, { g: 0.22, g0: 0.02 });

    // --- lantern trees: dark twisted trunks, block canopies, hanging light strands
    const trunk = merge([[horn([[0, -0.3, 0], [0.12, 1.2, 0.05], [-0.22, 2.8, 0], [0.1, 4.4, 0.05], [0, 5.6, 0]], 0.52, 0.22, 12, 6)], [horn([[0, 3.2, 0], [1.0, 4.0, 0.3], [1.7, 5.2, 0.2]], 0.2, 0.08, 6, 5)], [horn([[-0.1, 3.6, 0], [-1.1, 4.4, -0.2], [-1.6, 5.4, 0.1]], 0.2, 0.08, 6, 5)],
      ...[0, 1, 2, 3].map(i => [horn([[0, 0.7, 0], [Math.cos(i * 1.57 + 0.4) * 0.7, 0.25, Math.sin(i * 1.57 + 0.4) * 0.7], [Math.cos(i * 1.57 + 0.4) * 1.4, -0.15, Math.sin(i * 1.57 + 0.4) * 1.4]], 0.26, 0.06, 5, 5)])]);
    const cq = rng(311), lump = [], cen = [[0, 6.6, 0, 1.75], [1.9, 5.9, 0.3, 1.25], [-1.9, 6.0, -0.2, 1.35]]; // three clouds of small bevelled leaf blocks
    cen.forEach(([x, y, z, r]) => { for (let i = 0; i < 15; i++) { const a = i * 2.4, v = 1 - (i + 0.5) / 15 * 1.55, q = Math.sqrt(Math.max(0, 1 - v * v)), w = r * (0.62 + cq() * 0.3); lump.push([bx(w, w * 0.85, w, w * 0.13), M4(x + Math.cos(a) * q * r, y + v * r * 0.75, z + Math.sin(a) * q * r, cq() * 0.4, cq() * 3, cq() * 0.4), null, (lx, ly, lz, p) => (0.4 + 1.1 * sm(4.8, 8.2, p.y)) * (0.8 + (i % 4) * 0.13)]); } });
    const canopy = merge(lump);
    const trees = []; for (let i = 0; i < 27; i++) { const sd = i % 2 ? 1 : -1; trees.push([sd * (5.0 + (i % 3) * 3.2 + R() * 1.4), 23 - i * 2.9 + R() * 1.5, 0.95 + R() * 0.55 + (i % 3) * 0.28, R() * 6, i]); }
    I(trunk, new T.MeshLambertMaterial({ vertexColors: true }), trees.map(([x, z, k, ry]) => ({ p: [x, hill(x, z), z], r: [0, ry, 0], s: k, c: C('#54458a', 1.5) })), { cast: true, recv: true, g0: 0.035 });
    const lc = ['#8b2f9e', '#5a2fb0', '#c2347f', '#2f58b8'];
    I(canopy, new T.MeshLambertMaterial({ vertexColors: true }), trees.map(([x, z, k, ry, i]) => ({ p: [x, hill(x, z), z], r: [0, ry, 0], s: k, c: C(lc[i % 4], 1.25) })), { cast: true, gmax: 0.16, g0: 0.05 });
    // strands of tiny lanterns (hang down from y=0 to y=-1)
    const strand = merge(Array.from({ length: 9 }, (_, i) => { const f = i / 8, z = 0.045 + (i === 8 ? 0.055 : 0.014 * (i % 3)); return [bx(z, z * 0.42, z, 0.006), M4(0, -f, 0, 0, i, 0), new T.Color(1, 1, 1).multiplyScalar(0.5 + f * f * 3.2)]; }));
    const ss = []; const sc = ['#ffcf6b', '#7df3ff', '#ff9ad4'].map(c => C(c));
    trees.forEach(([x, z, k, , i]) => { for (let j = 0; j < 7; j++) { const a = R() * 6.28, r = (0.6 + R() * 2.0) * k, L = (1.0 + R() * 2.4) * k; ss.push({ p: [x + Math.cos(a) * r, hill(x, z) + (5.6 + R() * 0.4) * k, z + Math.sin(a) * r], s: [k * 1.7, L, k * 1.7], c: sc[(i + j) % 3].clone().multiplyScalar(0.9) }); } });
    tops.forEach(([p, w], i) => { for (let j = 0; j < 9; j++) { const a = j / 9 * 6.28 + i, r = w * 0.44; ss.push({ p: [p.x + Math.cos(a) * r, p.y - 0.2, p.z + Math.sin(a) * r], s: [2.2, 0.8 + R() * 2.6, 2.2], c: sc[1].clone().lerp(sc[(i + j) % 3], 0.4).multiplyScalar(0.9) }); } });
    I(strand, new T.MeshBasicMaterial({ vertexColors: true }), ss, { g: 0.2, g0: 0.05, gmax: 0.4 });
    // ferns and blades hugging the path (fast foreground parallax)
    const blade = (w, h, bend) => { const g = new T.BufferGeometry(), P = [], KK = [], I2 = []; for (let i = 0; i <= 3; i++) { const u = i / 3, ww = w * (1 - u * 0.92), z = bend * u * u, y = h * (u - 0.12 * u * u * Math.abs(bend)); P.push(-ww, y, z, ww, y, z); const k = 0.35 + u * u * 2.0; KK.push(k, k, k, k, k, k); if (i < 3) I2.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(KK, 3)); g.setIndex(I2); g.computeVertexNormals(); return g; };
    const fern = merge(Array.from({ length: 8 }, (_, i) => [blade(0.055, 0.8 + (i % 3) * 0.25, 0.5 + (i % 2) * 0.25), M4(0, 0, 0, 0, i * 0.8, 0)]));
    const ferns = []; for (let i = 0; i < 480; i++) { const sd = i % 2 ? 1 : -1, x = sd * (2.95 + Math.pow(R(), 1.8) * 9), z = 22 - R() * 77; ferns.push({ p: [x, hill(x, z) - 0.05, z], r: [0, R() * 6, 0], s: 0.6 + R() * 1.0, c: C(['#1f8f7a', '#2a6fa8', '#3aa86a', '#6a4fc0'][i % 4], 0.7 + R() * 0.4) }); }
    I(fern, lam, ferns, { gmax: 0.16 });
    // mossy boulders
    const rocks = []; for (let i = 0; i < 46; i++) { const sd = i % 2 ? 1 : -1, x = sd * (3.3 + R() * 7), z = 11 - R() * 64, k = 0.4 + R() * 1.3; rocks.push({ p: [x, hill(x, z) + k * 0.2, z], r: [R() * 0.5, R() * 6, R() * 0.5], s: [k * 1.3, k, k], c: C('#4a5c8a', 1.2 + R() * 0.4) }); }
    I(bx(1, 1, 1, 0.2), new T.MeshLambertMaterial(), rocks, { cast: true, recv: true });

    // sky, moon, far castle on the horizon
    const dm = dome(s, [[-1, C('#0a1a3a')], [1, C('#0a1a3a')]]), st = stars(s, 220, 77, C('#cfe0ff'), 0.25); cols.push([{ copy() { return this; }, lerp(_, k) { const f = Math.max(0, 1 - k); st.visible = f > 0.05; st.material.color.setScalar(f); } }, null, null]);
    const moon = add(s, new T.CircleGeometry(17, 48), new T.MeshBasicMaterial({ fog: false }), { p: [10, 62, -190] }); moon.lookAt(0, 0, 0); tint(moon.material.color, C('#dff4ff', 0.95), C('#e6e6e6', 0.7));
    const mh = halo(s, 10, 62, -188, 120, C('#5fd0e8', 0.4)); tint(mh.material.color, C('#5fb8e8', 0.26), C('#ffffff', 0.12));
    const far = new T.Mesh(merge(castleParts()), new T.MeshBasicMaterial({ fog: false })); far.position.set(3, 0, -150); far.scale.setScalar(1.05); s.add(far); tint(far.material.color, C('#20307a', 0.5), C('#6c6e72', 0.7));
    const eyeM = new T.MeshBasicMaterial({ fog: false }); tint(eyeM.color, C('#ffb84a', 2.5), C('#8a8a8a')); EYES.forEach(([x, y, z, sd]) => { const e = add(far, eyeGeo(sd), eyeM, { p: [x, y - 2, z + 0.4] }); e.scale.setScalar(1.15); });

    // lights
    const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1); s.add(hemi); tint(hemi.color, C('#9cbcff', 0.95), C('#c9ccd2', 0.8)); tint(hemi.groundColor, C('#3a7f9a', 0.6), C('#55575c', 0.6));
    const key = sun(s, 0xffffff, 1, [16, 34, -26], [0, 0, -14], 30); tint(key.color, C('#c4e2ff', 1.05), C('#e4e6ea', 0.62));
    const pl = [[-3.0, 3.4, 5, '#ffd9a8'], [4.0, 3.6, -12, '#ff5fb0'], [-4.2, 3.6, -27, '#6f7dff'], [4.0, 4, -44, '#ff9a5a']].map(([x, y, z, c]) => { const L = new T.PointLight(0xffffff, 5, 17, 1.6); L.position.set(x, y, z); s.add(L); tint(L.color, C(c, 1), C('#d0d0d0', 0.02)); return L; });
    // moon shafts through the canopy
    const bm = [[7, 22, -10, -2.5, 0, 0, 4.0], [9, 24, -22, -0.5, 0, -10, 5], [10, 26, -34, 2, 0, -19, 4.4], [9, 26, -42, -3, 0, -29, 6], [12, 28, -56, 1, 0, -40, 6], [-3, 24, -30, -9, 0, -16, 5]].map(([a, b, c, d, e, f, w], i) => { const m = beam(s, [a, b, c], [d, e, f], w, C('#ffffff')); tint(m.material.color, C(i % 2 ? '#7fd8ff' : '#a9b8ff', 0.3), C('#ffffff', 0.10)); return m; });
    // fireflies when alive, falling ash when drained (same cubes)
    const fm = new T.MeshBasicMaterial(); tint(fm.color, C('#ffe08a', 5), C('#c9c9c9', 0.75));
    const fly = motes(s, 170, 401, fm, ([a, b, c, d], t) => { const x = (a - 0.5) * 17, z = 10 - b * 62; const y1 = 0.7 + c * 6 + Math.sin(t * (0.5 + d) + c * 9) * 0.6, y0 = ((c * 13 - t * (0.35 + d * 0.4)) % 13 + 13) % 13; const f = K; return [x + Math.sin(t * (0.4 + d * 0.5) + a * 20) * (0.9 * f + 0.35), y0 + (y1 - y0) * sm(0, 1, f), z + Math.cos(t * 0.5 + d * 12) * 0.6, (0.045 + d * 0.04) * (f * (0.6 + 0.4 * Math.sin(t * 3 + a * 30)) + (1 - f) * 1.05)]; });

    const A = [[-1, C('#0b3a4a')], [-0.02, C('#1c7f92', 0.8)], [0.1, C('#2b5fae', 0.75)], [0.34, C('#2a2f86', 0.7)], [1, C('#0d1140', 0.6)]], B = [[-1, C('#6a6c70')], [-0.02, C('#a2a4a8')], [0.1, C('#93959a')], [0.34, C('#74767b')], [1, C('#4a4c50')]];
    const fA = C('#17667e', 0.75), fB = C('#94969a', 0.85); const tmp = new T.Color(); let last = -1, lastF = null;
    // colour(k): whole forest. colour(k, z0, soft): only the part of the path with z < z0 is alive; behind the wave (z > z0) it is already grey
    function colour(k, z0, soft = 6) {
      k = cl(k); const wv = z0 === undefined ? null : z0; if (k === last && wv === lastF) return; last = k; lastF = wv; K = k; front = wv;
      reg.forEach(({ m, a, b, z }) => { const d = m.instanceColor.array; for (let i = 0; i < z.length; i++) { const q = wv === null ? k : k * (1 - sm(wv - soft, wv, z[i])); for (let j = i * 3; j < i * 3 + 3; j++) d[j] = b[j] + (a[j] - b[j]) * q; } m.instanceColor.needsUpdate = true; });
      cols.forEach(([c, a, b]) => a ? c.copy(a).lerp(b, 1 - k) : c.lerp(null, 1 - k));
      dm.userData.paint(A.map(([e, c], i) => [e, c.clone().lerp(B[i][1], 1 - k)])); s.fog.color.copy(tmp.copy(fA).lerp(fB, 1 - k)); s.background.copy(s.fog.color); s.fog.density = 0.021 + (1 - k) * 0.007;
    }
    colour(1);
    let fk = 1; const fill = (x, y, z, k2 = 1) => { pl[0].position.set(x, y, z); fk = k2; };
    Object.assign(s.userData, { fill, dust: '#bff4ff', dustA: 0.55, colour, key, hemi, lights: pl, beams: bm, moon, farCastle: far, groundY: (x, z) => hill(x, z),
      update(t) { fly.userData.step(t); const a = K; bm.forEach((m, i) => { m.userData.k = 0.8 + 0.2 * Math.sin(t * 0.6 + i * 1.7); }); pl.forEach((L, i) => { L.intensity = (1.9 + Math.sin(t * 1.4 + i * 2) * 0.3) * (0.2 + 0.8 * a) * (i ? 1 : fk); }); } });
    return done(s, [st, moon, mh, far]);
  }

  // ---------- fire bowl ----------
  function flames(scene, list, scale = 1) { // instanced flame tongues, list of [x,y,z,size]
    const g = merge([[spire(0.34, 1.0), M4(0, 0.5, 0), C('#ff7a1c', 3.2), (x, y) => 1.4 - y * 1.1], [spire(0.2, 0.66), M4(0, 0.36, 0, 0, 0.5, 0), C('#ffd060', 6)]]);
    const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), list.length * 4), q = new T.Matrix4(), e = new T.Euler(), Q = new T.Quaternion(); m.frustumCulled = false; scene.add(m);
    m.userData.step = t => { list.forEach(([x, y, z, k = 1], i) => { for (let j = 0; j < 4; j++) { const p = i * 3.7 + j * 1.9, h = (j ? 0.62 : 1.15) * (0.82 + 0.28 * Math.sin(t * (8 + j) + p)) * k * scale, a = j * 2.1 + i, r = j ? 0.24 * k * scale : 0; e.set(Math.sin(t * 5 + p) * 0.14, t * 0.8 + p, Math.cos(t * 6 + p) * 0.14); m.setMatrixAt(i * 4 + j, q.compose(V(x + Math.cos(a) * r, y, z + Math.sin(a) * r), Q.setFromEuler(e), V(k * scale * (j ? 0.7 : 1), h, k * scale * (j ? 0.7 : 1)))); } }); m.instanceMatrix.needsUpdate = true; };
    m.userData.step(0); return m;
  }
  // crest of the castle: a crooked crown over one falling tear (original emblem)
  function crest(g, x, y, k, col) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = col; g.save(); g.rotate(-0.12); g.beginPath(); g.moveTo(-60, 0); g.lineTo(-70, -62); g.lineTo(-34, -30); g.lineTo(0, -86); g.lineTo(34, -30); g.lineTo(70, -62); g.lineTo(60, 0); g.closePath(); g.fill(); g.fillRect(-60, 8, 120, 14); g.restore(); g.beginPath(); g.moveTo(10, 44); g.quadraticCurveTo(48, 104, 10, 118); g.quadraticCurveTo(-28, 104, 10, 44); g.fill(); g.restore(); }

  // =====================================================================================================
  // CASTLE — Grumble Keep, exterior. Door at z = -14 (threshold y = 2.4), stairs z -5.6 .. -12.6, approach z 24 .. -5.
  // =====================================================================================================
  function castle() {
    const s = new T.Scene(), R = rng(61); s.background = C('#160d2c'); s.fog = new T.FogExp2(C('#3a1f5e', 0.55), 0.011);
    dome(s, [[-1, C('#120a28')], [-0.05, C('#5a2a78', 0.8)], [0.12, C('#6a2f86', 0.75)], [0.35, C('#33206a', 0.75)], [0.7, C('#130f36', 0.8)], [1, C('#0a0822')]]); const sky = stars(s, 240, 19, C('#e6d6ff'), 0.2);
    const moon = add(s, new T.CircleGeometry(30, 56), new T.MeshBasicMaterial({ color: C('#ffd9ee', 0.9), fog: false }), { p: [16, 158, -200] }); moon.scale.setScalar(1.55); moon.lookAt(0, 2, 20); const mhalo = halo(s, 16, 158, -196, 250, C('#b060d0', 0.5));
    // moon craters as faint squares
    const cr = new T.InstancedMesh(bx(1, 1, 0.1, 0.02), new T.MeshBasicMaterial({ color: C('#d99ac6', 0.8), fog: false }), 9); [[-12, 8, 7], [6, 14, 4], [13, -4, 8], [-5, -11, 5], [-17, -6, 4], [2, 2, 4], [16, 10, 3], [-3, 20, 3], [8, -18, 4]].forEach(([x, y, w], i) => cr.setMatrixAt(i, M4(x, y, 0.3, 0, 0, 0.3 * i, w, w, 1))); moon.add(cr);

    const stoneM = new T.MeshLambertMaterial({ map: stoneTex(), vertexColors: true });
    add(s, merge(castleParts(), 5), stoneM, { cast: true, recv: true });
    // glowing windows and eyes
    const winM = new T.MeshBasicMaterial({ color: C('#ffab3d', 3.0) }); const slitG = new T.ShapeGeometry(archShape(1, 0.68, 1)); inst(s, slitG, winM, SLITS.map(([x, y, z, w, h]) => ({ p: [x, y, z + 0.12], s: [w, h, 1] })));
    const eyeM = new T.MeshBasicMaterial({ color: C('#ffb340', 3.4) }), eyes = EYES.map(([x, y, z, sd]) => add(s, eyeGeo(sd), eyeM, { p: [x, y - 0.6, z + 0.03] })); EYES.forEach(([x, y, z, sd]) => { [[-0.55, 1.8], [0.6, 2.2]].forEach(([o]) => add(s, bx(0.16, 4.6, 0.2, 0.04), stoneM, { p: [x + o * sd, y + 1.2, z + 0.12] })); });
    const eh = EYES.map(([x, y, z]) => halo(s, x, y + 1.2, z + 0.8, 13, C('#ff8a2a', 0.4)));

    // plateau, path, stairs
    const G = [], gs = C('#54497c', 1.9), gd = C('#382e5c', 1.8); const slab = (w, h, d, x, y, z, c, ry = 0) => G.push([bx(w, h, d, 0.08), M4(x, y - h / 2, z, 0, ry, 0), c, (a, b) => 0.55 + 0.45 * sm(-0.5, 0.5, b / h)]);
    slab(30, 9, 46, 0, -0.06, 0, gd); slab(50, 14, 36, 0, -0.1, -32, gd); [[-16, 12, 8], [17, 8, 9], [-17, -4, 8], [16, -8, 8], [-14, 22, 7], [13, 21, 8]].forEach(([x, z, w], i) => slab(w, 6 + i, w * 1.1, x, -0.2 - i * 0.12, z, gd, i * 0.7));
    for (let z = 22; z > -5; z -= 1.7) for (let i = -2; i <= 2; i++) slab(1.55, 0.3, 1.58, i * 1.62 + (R() - 0.5) * 0.08, 0.02 + R() * 0.04, z + (R() - 0.5) * 0.08, gs.clone().multiplyScalar(0.75 + R() * 0.5), (R() - 0.5) * 0.03);
    const NS = 10; for (let i = 0; i < NS; i++) slab(9.6 - i * 0.12, BY * (i + 1) / NS + 0.3, 0.74, 0, BY * (i + 1) / NS, -5.95 - i * 0.7, gs); slab(9.6, BY, 3.0, 0, BY, -13.9, gs);
    [-1, 1].forEach(q => { for (let i = 0; i < 4; i++) slab(0.9, 1.4 + i * 0.6, 1.9, q * 5.3, 1.0 + i * 0.62, -6.5 - i * 1.85, gd); slab(1.7, 2.4, 1.7, q * 5.4, 2.4, -5.0, C('#5a4880', 1.6)); slab(2.0, 0.3, 2.0, q * 5.4, 2.62, -5.0, gs); });
    const gmat = new T.MeshLambertMaterial({ map: slabTex(), vertexColors: true }); add(s, merge(G, 6), gmat, { cast: true, recv: true });
    // braziers on the approach
    const BZ = [[-5.4, 2.62, -5, 1.25], [5.4, 2.62, -5, 1.25], [-4.9, 1.3, 4, 0.9], [4.9, 1.3, 4, 0.9], [-4.9, 1.3, 13, 0.9], [4.9, 1.3, 13, 0.9]]; const bz = [], iron = C('#2a2044', 1.6);
    BZ.forEach(([x, y, z, k], i) => { if (i > 1) bz.push([bx(0.7, 1.35, 0.7, 0.06), M4(x, 0.65, z), gd], [bx(1.1, 0.2, 1.1, 0.05), M4(x, 1.3, z), gs]); bz.push([squircle([[0.3, 0], [0.42, 0.1], [0.72, 0.42], [0.82, 0.62], [0.7, 0.62], [0.6, 0.45], [0.001, 0.36]].map(([r, h]) => [r, h, 1]), 16), M4(x, y, z, 0, 0, 0, k), iron]); for (let j = 0; j < 4; j++) { const a = j * PI / 2 + PI / 4; bz.push([horn([[0, 0.3, 0], [0.35, 0.55, 0], [0.42, 1.0, 0], [0.2, 1.25, 0]], 0.09, 0.02, 6, 4), M4(x + Math.cos(a) * 0.62 * k, y, z + Math.sin(a) * 0.62 * k, 0, -a, 0, k), iron]); } });
    // broken statues / spikes at the plateau rim, chains
    for (let i = 0; i < 16; i++) { const q = i % 2 ? 1 : -1; bz.push([horn([[0, 0, 0], [q * 0.5, 1.6, 0], [q * 0.2, 3.4, 0], [-q * 0.9, 4.6, 0]].map(p => p.map(v => v * (0.6 + R() * 0.12))), 0.55, 0.03, 8, 5), M4(q * (8.2 + R() * 4), -0.2, 18 - i * 1.7, 0, R() * 0.8, 0, 0.8 + R() * 0.9), C('#3a2c5c', 1.9)]); }
    add(s, merge(bz), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1, side: T.DoubleSide }), { cast: true, recv: true });
    const fl = flames(s, BZ.map(([x, y, z, k]) => [x, y + 0.4 * k, z, k * 1.15])); const bh = BZ.map(([x, y, z, k]) => halo(s, x, y + 1.1 * k, z, 6.5 * k, C('#ff7a20', 0.36)));

    // doors
    const wood = tex(512, 1024, (g, w, h) => { const Q = rng(8); g.fillStyle = '#3a2440'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const l = Q() * 0.3; g.fillStyle = `rgba(0,0,0,${l})`; g.fillRect(i * 102, 0, 102, h); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(i * 102, 0, 5, h); for (let j = 0; j < 14; j++) { g.strokeStyle = 'rgba(255,190,255,0.06)'; g.beginPath(); const x = i * 102 + 8 + Q() * 88; g.moveTo(x, 0); g.bezierCurveTo(x + 8, h * 0.3, x - 8, h * 0.6, x, h); g.stroke(); } } });
    const doorG = new T.Group(); doorG.position.set(0, BY, DZ - 0.75); s.add(doorG); const woodM = new T.MeshStandardMaterial({ map: wood, roughness: 0.75 }), ironM = new T.MeshStandardMaterial({ color: C('#b58a45'), roughness: 0.45, metalness: 0.35 }), leaves = [];
    [-1, 1].forEach(sd => { const p = new T.Group(); p.position.x = sd * DW / 2; doorG.add(p); const lg = leafGeo(DW / 2 - 0.02, DHS, DHP - 0.1, 0.4, sd); flatUV(lg, DW / 2, DHP); add(p, lg, woodM, { cast: true, recv: true });
      const it = []; [1.1, 3.9, 6.7].forEach(y => { it.push([bx(DW / 2 - 0.25, 0.34, 0.12, 0.04), M4(-sd * DW / 4, y, 0.44)]); for (let j = 0; j < 4; j++) it.push([bx(0.2, 0.2, 0.16, 0.06), M4(-sd * (0.4 + j * 0.8), y, 0.52)]); }); const ring = new T.TorusGeometry(0.42, 0.09, 6, 16); it.push([ring, M4(-sd * (DW / 2 - 0.65), 4.3, 0.62)], [bx(0.36, 0.36, 0.2, 0.08), M4(-sd * (DW / 2 - 0.65), 4.74, 0.55)]);
      it.push([horn([[0, 0, 0], [-sd * 0.9, 0.5, 0], [-sd * 1.5, 1.4, 0], [-sd * 1.0, 2.1, 0]], 0.13, 0.03, 8, 5), M4(-sd * 0.6, 4.3, 0.46)]); add(p, merge(it), ironM, { cast: true }); leaves.push([p, sd]); });
    // inside: a deep warm-dark throat with receding arches
    const inn = [], ic = C('#5a3560', 1.5), L0 = 8.2; inn.push([bx(8, 0.3, L0, 0.02), M4(0, BY - 0.16, DZ - L0 / 2), ic], [bx(8.6, 0.4, L0, 0.02), M4(0, BY + 12.2, DZ - L0 / 2 - 2.6), ic]); for (let i = 0; i < 3; i++) inn.push([archFrame(DW - 0.5 - i * 0.3, DHS - i * 0.3, DHP - 0.2 - i * 0.4, 2.2, 0.8), M4(0, BY, DZ - 4.2 - i * 1.7), ic]); [-1, 1].forEach(q => inn.push([bx(0.4, 13, L0, 0.02), M4(q * 4.1, BY + 6, DZ - L0 / 2 - 0.5), ic]));
    add(s, merge(inn, 4), new T.MeshLambertMaterial({ map: stoneTex(), vertexColors: true }), { recv: true });
    const deep = tex(512, 768, (g, w, h) => { g.fillStyle = '#1a0a18'; g.fillRect(0, 0, w, h); const vx = w / 2, vy = h * 0.80; const ar = (k, col) => { const W = w * 0.62 * k, y1 = vy + (h - vy) * k * 1.25, ys = vy - h * 0.42 * k, yt = vy - h * 0.92 * k; g.fillStyle = col; g.beginPath(); g.moveTo(vx - W, y1); g.lineTo(vx - W, ys); g.quadraticCurveTo(vx - W * 0.9, yt + (ys - yt) * 0.35, vx, yt); g.quadraticCurveTo(vx + W * 0.9, yt + (ys - yt) * 0.35, vx + W, ys); g.lineTo(vx + W, y1); g.closePath(); g.fill(); };
      const c0 = [34, 12, 30], c1 = [255, 176, 84]; for (let i = 0; i < 8; i++) { const k = Math.pow(0.74, i), u = i / 7, m = c0.map((v, j) => Math.round(v + (c1[j] - v) * Math.pow(u, 1.7))); ar(k, `rgb(${m.map(v => Math.round(v * 0.62)).join(',')})`); ar(k * 0.9, `rgb(${m.join(',')})`); }
      const gr = g.createLinearGradient(0, vy, 0, h); gr.addColorStop(0, '#ffb45a'); gr.addColorStop(1, '#4a1830'); g.fillStyle = gr; g.beginPath(); g.moveTo(vx - 14, vy + 8); g.lineTo(vx + 14, vy + 8); g.lineTo(vx + 130, h); g.lineTo(vx - 130, h); g.closePath(); g.fill();
      g.fillStyle = '#3a1026'; g.fillRect(vx - 15, vy - 34, 30, 44); [-1, 1].forEach(q => { g.beginPath(); g.moveTo(vx + q * 15, vy - 30); g.quadraticCurveTo(vx + q * 30, vy - 46, vx + q * 16, vy - 62); g.lineTo(vx + q * 8, vy - 34); g.closePath(); g.fill(); }); }, { clamp: true });
    const endP = add(s, new T.PlaneGeometry(8, 11), new T.MeshBasicMaterial({ map: deep, color: C('#000'), fog: false }), { p: [0, BY + 5.4, DZ - 8.35] }); const inH = halo(s, 0, BY + 2.6, DZ - 7.6, 8, C('#ff9a3a', 0.6)); inH.material.opacity = 0;
    const carpet = add(s, new T.PlaneGeometry(2.8, 8), new T.MeshStandardMaterial({ color: C('#7a1f4a'), roughness: 0.95 }), { p: [0, BY + 0.03, DZ - 4], r: [-PI / 2, 0, 0], recv: true });
    const spill = add(s, new T.PlaneGeometry(1, 1, 1, 1), addMat(C('#ff9a3a', 0.9), beamTex(), 0), {}); // wedge of light down the stairs
    { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-2.2, BY + 0.05, DZ + 0.6, 2.2, BY + 0.05, DZ + 0.6, -3.4, BY + 0.05, -12.4, 3.4, BY + 0.05, -12.4, -4.6, 0.14, -5.2, 4.6, 0.14, -5.2, -6.2, 0.08, 4, 6.2, 0.08, 4], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0.1, 0.9, 0.9, 0.9, 0.08, 0.75, 0.92, 0.75, 0.04, 0.4, 0.96, 0.4, 0, 0, 1, 0], 2)); g.setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5, 4, 6, 5, 5, 6, 7]); spill.geometry = g; spill.renderOrder = 3; }
    const db = beam(s, [0, BY + 5, DZ - 4], [0, 0.6, 8], 9, C('#ff9a45', 0.35)); db.userData.k = 0;

    // banners with the crest
    const bt = tex(256, 768, (g, w, h) => { const Q = rng(3); g.fillStyle = '#5b1f63'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); let x = w; g.lineTo(w, h * 0.86); while (x > 0) { x -= 14 + Q() * 22; g.lineTo(Math.max(0, x), h * (0.74 + Q() * 0.25)); } g.closePath(); g.fill(); g.strokeStyle = '#d9a441'; g.lineWidth = 12; g.beginPath(); g.moveTo(14, 0); g.lineTo(14, h * 0.74); g.moveTo(w - 14, 0); g.lineTo(w - 14, h * 0.74); g.stroke(); crest(g, w / 2, 250, 1.05, '#e3b04c'); for (let i = 0; i < 5; i++) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(Q() * w, 380 + Q() * 250, 5 + Q() * 14, 14 + Q() * 30, Q(), 0, 7); g.fill(); } }, { clamp: true });
    const banM = new T.MeshStandardMaterial({ map: bt, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.95 }); const bans = [-9.2, 9.2].map((x, i) => { const g = new T.PlaneGeometry(2.9, 8.7, 3, 14); g.translate(0, -4.35, 0); const m = add(s, g, banM, { p: [x, i ? 15.6 : 14.6, DZ + 1.15], recv: true }); m.userData.base = g.attributes.position.array.slice(); return m; });
    // sea of violet cloud below, floating rocks
    const cl2 = []; for (let i = 0; i < 90; i++) { const a = R() * 6.28, r = 34 + R() * 110; cl2.push({ p: [Math.cos(a) * r, -16 - R() * 8, Math.sin(a) * r - 20], r: [0, R(), 0], s: [12 + R() * 18, 3 + R() * 4, 9 + R() * 14], c: C('#6a3a92', 0.5 + R() * 0.5) }); } inst(s, bx(1, 1, 1, 0.3), new T.MeshLambertMaterial(), cl2);
    const rk = []; for (let i = 0; i < 26; i++) { const q = i % 2 ? 1 : -1; rk.push({ p: [q * (17 + R() * 34), 2 + R() * 38, -10 - R() * 60], r: [R(), R() * 3, R()], s: [1 + R() * 3, 0.8 + R() * 2.2, 1 + R() * 3], c: C('#47366c', 0.8) }); } inst(s, bx(1, 1, 1, 0.16), new T.MeshLambertMaterial(), rk);

    // lights: cold rim from behind, violet fill from the front, two fires, the door
    const hemi = new T.HemisphereLight(C('#7a6cf0'), C('#3c2450'), 0.8); s.add(hemi);
    const key = sun(s, C('#b4b8ff'), 1.15, [-34, 46, 22], [0, 4, -10], 34); const rim = new T.DirectionalLight(C('#ff9ae0'), 1.6); rim.position.set(-20, 60, -80); s.add(rim);
    const f1 = new T.PointLight(C('#ff8a30'), 3.2, 24, 1.7), f2 = f1.clone(); f1.position.set(-4.6, 5.0, -4.2); f2.position.set(4.6, 5.0, -4.2); s.add(f1, f2);
    const dl = new T.PointLight(C('#ffab50'), 0, 30, 1.5); dl.position.set(0, BY + 4, DZ - 4.5); s.add(dl);
    const f3 = new T.PointLight(C('#ff8a30'), 1.6, 18, 1.8); f3.position.set(0, 4, 13); s.add(f3);
    let kd = 0;
    function door(k) { kd = k = cl(k); const e = k * k * (3 - 2 * k); leaves.forEach(([p, sd]) => { p.rotation.y = -sd * e * 1.62; }); const g = sm(0.02, 0.7, k); spill.material.opacity = g * 0.4; spill.scale.x = 0.12 + 0.88 * e; db.userData.k = g; dl.intensity = g * 5.5; inH.material.opacity = g * 0.55; endP.material.color.setScalar(1.1 * g); }
    door(0);
    const emM = new T.MeshBasicMaterial({ color: C('#ff9a3a', 6), fog: false }); const em = motes(s, 170, 77, emM, ([a, b, c, d], t) => { const src = BZ[(a * 6) | 0], life = ((t * (0.12 + d * 0.12) + b) % 1 + 1) % 1; return [src[0] + Math.sin(life * 9 + c * 20) * (0.3 + life * 1.8) + life * (c - 0.35) * 5, src[1] + 0.8 + life * (7 + d * 9), src[2] + Math.cos(life * 7 + a * 30) * (0.3 + life * 1.4), (0.05 + d * 0.06) * (1 - life) * sm(0, 0.08, life)]; });
    let fk = 1; const fill = (x, y, z, k = 1) => { f3.position.set(x, y, z); fk = k; };
    Object.assign(s.userData, { dust: '#ffb070', dustA: 0.45, fill, door, doorPivots: leaves.map(l => l[0]), eyes, moon, key, rim, fires: [f1, f2, f3], doorLight: dl, threshold: V(0, BY, DZ + 0.6),
      groundY: z => z > -5.6 ? 0.04 : z < -12.6 ? BY : BY * cl(Math.ceil((-5.6 - z) / 0.7 + 1e-6), 1, NS) / NS,
      lookEyes(k) { eyeM.color.copy(C('#ffb340', 3.4 * k)); eh.forEach(h => { h.material.opacity = k; }); },
      update(t) { fl.userData.step(t); em.userData.step(t); const n = i => 0.86 + 0.1 * Math.sin(t * 9 + i * 4) + 0.08 * Math.sin(t * 15.7 + i * 9); f1.intensity = 3.2 * n(0); f2.intensity = 3.2 * n(1); f3.intensity = 1.6 * fk * n(2); bh.forEach((h, i) => { h.material.opacity = n(i); });
        bans.forEach((m, i) => { const p = m.geometry.attributes.position, b = m.userData.base; for (let j = 0; j < p.count; j++) { const y = b[j * 3 + 1], q = -y / 8.7; p.setZ(j, Math.sin(t * 1.8 + y * 0.8 + i * 2 + b[j * 3] * 0.5) * 0.35 * q + q * 0.25); } p.needsUpdate = true; m.geometry.computeVertexNormals(); }); if (kd > 0) dl.intensity = sm(0.02, 0.7, kd) * 5.5 * n(5); } });
    return done(s, [sky, moon, mhalo]);
  }

  // =====================================================================================================
  // THRONE — the hall of the last boss. Entrance z = 18, carpet x +-2, dais (y 1.0) z -11.4 .. -21, throne at z = -16.
  // =====================================================================================================
  const GLASS = ['#6a2fd0', '#2f58d8', '#1fa8b8', '#e0a030', '#d0347a', '#8a5cf0', '#38c8a0', '#f0c868'];
  function laneGlass(seed) { return tex(256, 768, (g, w, h) => { const Q = rng(seed); g.fillStyle = '#0a0612'; g.fillRect(0, 0, w, h); // rising shards towards a star
    const row = []; for (let j = 0; j <= 9; j++) { const n = 4, a = []; for (let i = 0; i <= n; i++) a.push([i === 0 ? 0 : i === n ? w : i * w / n + (Q() - 0.5) * 42, j === 0 ? 0 : j === 9 ? h : j * h / 9 + (Q() - 0.5) * 50]); row.push(a); }
    for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) { const a = row[j][i], b = row[j][i + 1], c = row[j + 1][i + 1], d = row[j + 1][i]; [[a, b, c], [a, c, d]].forEach((tr, q) => { const l = 0.45 + 0.55 * (1 - Math.abs((i + 0.5) / 4 - 0.5) * 1.6) * (0.6 + Q() * 0.5); g.globalAlpha = cl(l); g.fillStyle = GLASS[(seed + j + (Q() < 0.4 ? (Q() * 8) | 0 : q)) % 8]; g.beginPath(); tr.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#07040e'; g.lineWidth = 6; g.stroke(); }); }
    g.save(); g.translate(w / 2, h * 0.27); for (let i = 0; i < 9; i++) { g.rotate(PI * 2 / 9); g.fillStyle = i % 2 ? '#ffe9b0' : '#ffc95a'; g.beginPath(); g.moveTo(0, -78); g.lineTo(16, -20); g.lineTo(-16, -20); g.closePath(); g.fill(); g.strokeStyle = '#07040e'; g.lineWidth = 5; g.stroke(); } g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.stroke(); g.restore(); }, { clamp: true }); }
  function roseGlass() { return tex(1024, 1024, (g, w) => { g.fillStyle = '#07040e'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2); const seg = (r0, r1, a0, a1, c, l) => { g.beginPath(); g.arc(0, 0, r1, a0, a1); g.arc(0, 0, r0, a1, a0, true); g.closePath(); g.fillStyle = c; g.globalAlpha = l; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#07040e'; g.lineWidth = 12; g.stroke(); };
    const Q = rng(14), P9 = PI * 2 / 9; for (let i = 0; i < 27; i++) seg(418, 500, i * P9 / 3, (i + 1) * P9 / 3, ['#2f58d8', '#6a2fd0', '#1fa8b8'][i % 3], 0.6 + Q() * 0.4);
    for (let i = 0; i < 18; i++) seg(300, 412, i * P9 / 2, (i + 1) * P9 / 2, ['#8a5cf0', '#3a3ad0'][i % 2], 0.55 + Q() * 0.4);
    for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * P9); g.beginPath(); g.moveTo(0, -100); g.quadraticCurveTo(110, -250, 0, -395); g.quadraticCurveTo(-110, -250, 0, -100); g.fillStyle = ['#e0a030', '#d0347a', '#1fa8b8'][i % 3]; g.fill(); g.strokeStyle = '#07040e'; g.lineWidth = 12; g.stroke(); g.beginPath(); g.moveTo(0, -150); g.quadraticCurveTo(44, -250, 0, -330); g.quadraticCurveTo(-44, -250, 0, -150); g.fillStyle = '#ffe2a0'; g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1; g.stroke(); g.restore(); }
    g.fillStyle = '#1b1040'; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill(); g.lineWidth = 14; g.stroke(); crest(g, 0, -8, 0.92, '#ffd873'); }, { clamp: true }); }

  function lootGeos() { const G = {}, st = C('#aab4c8'), dk = C('#4a5068'), go = C('#e0a83c'), le = C('#7a4a2c'), W = new T.Color(1, 1, 1); const b = (w, h, d, x, y, z, c, r = 0.04, rx = 0, ry = 0, rz = 0) => [bx(w, h, d, r), M4(x, y, z, rx, ry, rz), c];
    G.helm = merge([b(0.78, 0.7, 0.8, 0, 0.42, 0, st, 0.2), b(0.84, 0.12, 0.86, 0, 0.12, 0, dk), b(0.62, 0.1, 0.1, 0, 0.42, 0.38, C('#141220'), 0.02), b(0.1, 0.34, 0.1, 0, 0.26, 0.39, dk, 0.02), b(0.14, 0.4, 0.8, 0, 0.88, -0.05, C('#c8344a'), 0.06)]);
    G.helm2 = merge([b(0.8, 0.5, 0.8, 0, 0.32, 0, C('#8a6a44'), 0.2), b(0.86, 0.14, 0.86, 0, 0.1, 0, go), ...[-1, 1].map(s => [horn([[s * 0.35, 0.35, 0], [s * 0.72, 0.45, 0], [s * 0.86, 0.85, 0]], 0.13, 0.02, 6, 5), M4(), C('#efe6cf')])]);
    G.sword = merge([b(0.17, 1.7, 0.06, 0, 1.15, 0, C('#c9d6ee'), 0.03), [spire(0.085, 0.24), M4(0, 2.12, 0, 0, 0, 0, 1, 1, 0.36), C('#c9d6ee')], b(0.62, 0.12, 0.14, 0, 0.26, 0, go), b(0.12, 0.42, 0.12, 0, 0, 0, le), b(0.2, 0.18, 0.2, 0, -0.26, 0, go, 0.07)]);
    G.axe = merge([b(0.1, 1.9, 0.1, 0, 0.6, 0, le), b(0.6, 0.62, 0.07, 0.3, 1.25, 0, st, 0.03), b(0.12, 0.8, 0.05, 0.6, 1.25, 0, C('#dfe8f8'), 0.02), b(0.2, 0.26, 0.16, 0, 1.25, 0, dk)]);
    G.shield = merge([[bx(1.05, 1.05, 0.14, 0.06), M4(0, 0.5, 0, 0, 0, PI / 4), W], [bx(0.78, 0.78, 0.12, 0.04), M4(0, 0.5, 0.05, 0, 0, PI / 4), st], b(0.3, 0.3, 0.16, 0, 0.5, 0.1, go, 0.08), b(0.9, 0.1, 0.06, 0, 0.5, 0.11, W, 0.02), b(0.1, 0.9, 0.06, 0, 0.5, 0.11, W, 0.02)]);
    G.hat = merge([[squircle([[0.62, 0.0, 0.6], [0.6, 0.07, 1], [0.34, 0.1, 1]], 16), M4(), W], [squircle([[0.36, 0.08, 0.8], [0.27, 0.45, 1]], 14), M4(), W], [squircle([[0.275, 0, 1], [0.14, 0.34, 1.1]], 14), M4(0, 0.44, 0, 0, 0, -0.3), W], [squircle([[0.145, 0, 1.1], [0.01, 0.36, 1.3]], 10), M4(0.1, 0.75, 0, 0, 0, -0.95), W], b(0.72, 0.12, 0.72, 0, 0.17, 0, go, 0.05)]);
    G.boot = merge([b(0.34, 0.6, 0.36, 0, 0.4, 0, W, 0.08), b(0.36, 0.24, 0.66, 0, 0.14, 0.14, W, 0.08), b(0.38, 0.08, 0.7, 0, 0.03, 0.14, C('#1a1420'), 0.02), b(0.4, 0.12, 0.42, 0, 0.66, 0, go)]);
    G.cap = merge([b(0.72, 0.36, 0.72, 0, 0.24, 0, W, 0.16), b(0.6, 0.06, 0.46, 0, 0.1, 0.5, W, 0.02), b(0.06, 0.2, 0.06, 0, 0.5, 0, dk, 0.02), b(0.8, 0.04, 0.12, 0, 0.6, 0, C('#ffd050'), 0.015)]);
    G.pack = merge([b(0.7, 0.8, 0.42, 0, 0.42, 0, W, 0.12), b(0.72, 0.3, 0.46, 0, 0.72, 0.02, W, 0.1), b(0.46, 0.32, 0.14, 0, 0.28, 0.25, le, 0.05), b(0.1, 0.12, 0.06, 0, 0.6, 0.27, go, 0.02)]);
    G.staff = merge([b(0.1, 2.3, 0.1, 0, 0.7, 0, le), [horn([[0, 1.8, 0], [0.32, 2.05, 0], [0.26, 2.42, 0], [-0.05, 2.5, 0]], 0.07, 0.03, 8, 5), M4(), le], [bx(0.22, 0.3, 0.22, 0.08), M4(0.06, 2.2, 0, 0.3, 0.5, 0.2), W]]);
    G.flask = merge([b(0.4, 0.42, 0.4, 0, 0.22, 0, W, 0.13), b(0.16, 0.22, 0.16, 0, 0.5, 0, C('#cfe0ff'), 0.03), b(0.14, 0.1, 0.14, 0, 0.64, 0, le, 0.02)]);
    G.coin = merge([[new T.CylinderGeometry(0.16, 0.16, 0.045, 8), M4(), W]]); return G; }

  function throne() {
    const s = new T.Scene(), R = rng(97); s.background = C('#07050f'); s.fog = new T.FogExp2(C('#150c2c', 0.6), 0.016);
    const NX = 6.6, WX = 10.2, HH = 27, DY = 1.0, st = C('#54467a', 1.9), dk = C('#382c58', 1.8), tr = C('#6e5c98', 1.7), go = C('#b88a3c', 1.5);
    const stoneM = new T.MeshLambertMaterial({ map: stoneTex(), vertexColors: true });
    // floor + carpet
    const fg = new T.PlaneGeometry(26, 48); fg.rotateX(-PI / 2); const fu = fg.attributes.uv; for (let i = 0; i < fu.count; i++) fu.setXY(i, fu.getX(i) * 4, fu.getY(i) * 7.4);
    add(s, fg, new T.MeshStandardMaterial({ map: slabTex(), color: C('#62568e', 1.7), roughness: 0.38, metalness: 0.1 }), { p: [0, 0, -3], recv: true });
    const ct = tex(512, 1024, (g, w, h) => { const Q = rng(4); g.fillStyle = '#7c1b46'; g.fillRect(0, 0, w, h); g.fillStyle = '#d29a3c'; g.fillRect(22, 0, 16, h); g.fillRect(w - 38, 0, 16, h); g.fillStyle = '#4e0f33'; g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h); g.strokeStyle = '#9c2a5a'; g.lineWidth = 14; for (let y = -256; y < h + 256; y += 256) { g.beginPath(); g.moveTo(w / 2, y + 20); g.lineTo(w / 2 + 130, y + 128); g.lineTo(w / 2, y + 236); g.lineTo(w / 2 - 130, y + 128); g.closePath(); g.stroke(); g.fillStyle = '#c98e3a'; g.fillRect(w / 2 - 12, y + 116, 24, 24); }
      const wr = g.createLinearGradient(0, 0, w, 0); wr.addColorStop(0.2, 'rgba(210,150,170,0)'); wr.addColorStop(0.5, 'rgba(210,150,170,0.16)'); wr.addColorStop(0.8, 'rgba(210,150,170,0)'); g.fillStyle = wr; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(20,0,20,${Q() * 0.22})`; g.fillRect(Q() * w, Q() * h, 2 + Q() * 26, 2 + Q() * 5); } }, { rep: [1, 4] });
    const carpM = new T.MeshStandardMaterial({ map: ct, roughness: 0.96 }); add(s, new T.BoxGeometry(4, 0.05, 29.5), carpM, { p: [0, 0.02, 3.2], recv: true });
    // walls, pillars, ribs, dais
    const P = []; const B = (w, h, d, x, y, z, c = st, r = 0.08, ry = 0, rz = 0) => P.push([bx(w, h, d, r), M4(x, y + h / 2, z, 0, ry, rz), c, (a, b) => 0.5 + 0.5 * sm(-0.5, -0.2, b / h)]);
    const ZW = [12, 5.5, -1, -7.5, -14]; // window bays
    [-1, 1].forEach(q => { B(1, HH, 45, q * (WX + 0.6), 0, -3, dk); B(0.5, 0.7, 45, q * (WX - 0.1), 4.2, -3, tr); });
    B(24, HH, 1, 0, 0, -25.2, dk);
    [15.2, 8.7, 2.2, -4.3, -10.8, -17.3].forEach((z, i) => [-1, 1].forEach(q => { const x = q * NX; B(2.3, 1.1, 2.3, x, 0, z, tr); B(1.9, 0.6, 1.9, x, 1.1, z, st); B(1.25, 14.5, 1.25, x, 1.6, z, st, 0.2); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(0.46, 14.5, 0.46, x + a * 0.62, 1.6, z + b * 0.62, tr, 0.14)); B(1.9, 0.5, 1.9, x, 9.4, z, tr); B(2.2, 0.9, 2.2, x, 16, z, tr); B(1.5, HH - 17, 1.3, x + q * 0.1, 16.8, z, dk);
      P.push([horn([[q * WX, 14, z], [q * (WX - 1.4), 18.2, z], [q * NX, 19.6, z]], 0.45, 0.4, 6, 4), M4(), dk]); }));
    [15.2, 8.7, 2.2, -4.3, -10.8, -17.3].forEach(z => P.push([archFrame((NX - 0.6) * 2, 0.2, 8.2, 0.8, 0.9), M4(0, 17.2, z - 0.45), st]));
    // dais: four worn steps
    [[15, 0.25, -10.6], [13.6, 0.5, -11.5], [12.4, 0.75, -12.3], [11.4, 1.0, -13.0]].forEach(([w, h, z], i) => B(w, h, 25 + z, 0, 0, (z - 25) / 2, i % 2 ? st : tr, 0.06)); // each step runs back to the rear wall
    B(4.6, 0.04, 2.6, 0, DY, -13.6, C('#7c1b46'), 0.01);
    add(s, merge(P, 5), stoneM, { cast: true, recv: true });
    // carpet over the steps
    const cs = []; [[0.25, -10.6, 0.9], [0.5, -11.5, 0.8], [0.75, -12.3, 0.7]].forEach(([h, z, d]) => { cs.push([bx(4, 0.05, d, 0.01), M4(0, h + 0.02, z - d / 2 + 0.02), C('#7c1b46')]); cs.push([bx(4, 0.26, 0.05, 0.01), M4(0, h - 0.12, z + 0.02), C('#5c1236')]); }); cs.push([bx(4, 0.26, 0.05, 0.01), M4(0, 0.88, -12.98), C('#5c1236')]); add(s, merge(cs), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), { recv: true });

    // the throne: far too big, a little broken
    const Q = [], tc = C('#4a3a72', 1.5), td = C('#30254e', 1.4), Z = -16; const q3 = (w, h, d, x, y, z, c = tc, r = 0.1, rz = 0, rx = 0, ry = 0) => Q.push([bx(w, h, d, r), M4(x, y, z, rx, ry, rz), c]);
    q3(8.6, 0.6, 5.4, 0, DY + 0.3, Z - 0.3, td); q3(6.2, 1.9, 3.0, 0, DY + 1.45, Z - 1.1, tc); q3(6.3, 0.22, 3.2, 0, DY + 2.3, Z - 1.1, go); // seat block, top of cushion = DY + 2.6
    [-1, 1].forEach(x => { q3(1.25, 4.2, 4.4, x * 3.75, DY + 2.1, Z - 0.3, tc, 0.16); q3(1.5, 0.5, 4.8, x * 3.75, DY + 4.35, Z - 0.2, td, 0.16); q3(1.1, 1.1, 0.5, x * 3.75, DY + 3.6, Z + 2.0, go, 0.2); q3(1.3, 12.5, 1.5, x * 3.7, DY + 6.2, Z - 2.9, tc, 0.18, x * -0.03);
      Q.push([horn([[x * 3.75, DY + 12, Z - 2.9], [x * 5.0, DY + 13.4, Z - 2.9], [x * 5.4, DY + 15.4, Z - 2.7], [x * 4.2, DY + 17, Z - 2.4]], 0.72, 0.04, 12, 6), M4(), go]); });
    q3(6.6, 11.6, 1.0, 0, DY + 6.0, Z - 3.0, td, 0.12); q3(4.3, 8.6, 0.3, 0, DY + 7.0, Z - 2.45, C('#5e2360'), 0.12); [-1.45, 0, 1.45].forEach(x => [0, 1, 2, 3].forEach(j => q3(0.26, 0.26, 0.16, x, DY + 4.6 + j * 1.9, Z - 2.27, go, 0.08)));
    q3(7.4, 0.9, 1.4, 0, DY + 12.0, Z - 2.9, tc, 0.16, 0.03); [[-1.9, 1.9], [0, 3.0], [1.9, 1.6]].forEach(([x, h], i) => Q.push([spire(0.55, h), M4(x, DY + 12.4 + h / 2, Z - 2.9, 0, 0, i === 2 ? -0.35 : 0), go]));
    add(s, merge(Q, 4), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.1 }), { cast: true, recv: true });
    add(s, merge([[bx(5.7, 0.34, 2.9, 0.16), M4(0, DY + 2.45, Z - 1.05), C('#7d2a5e')], ...[0, 1, 2].map(i => [bx(0.9, 0.05, 0.9, 0.01), M4(-1.4 + i * 1.3, DY + 2.63, Z - 0.2 - i * 0.4, 0, i * 0.7, 0), [C('#d9a441'), C('#2f8f8a'), C('#c9546a')][i]])]), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), { recv: true });
    // knitting basket next to the throne (he has had a lot of time)
    const yarn = (x, y, z, r, c) => { const L = [[new T.SphereGeometry(r, 12, 9), M4(x, y, z), C(c, 0.75)]]; for (let i = 0; i < 6; i++) L.push([new T.TorusGeometry(r * 1.0, r * 0.075, 4, 18), M4(x, y, z, i * 0.52, i * 1.1, 0.3), C(c, 1.15)]); return L; };
    add(s, merge([[squircle([[0.75, 0, 0.6], [0.95, 0.5, 0.9], [1.05, 0.95, 1.1], [0.95, 0.95, 1], [0.8, 0.4, 0.5]], 24, 4, 0.3), M4(5.0, DY, -13.9), C('#8a5a30')], ...yarn(4.7, DY + 1.05, -13.7, 0.5, '#d9a441'), ...yarn(5.4, DY + 1.0, -14.1, 0.46, '#2f9f98'), ...yarn(5.0, DY + 1.5, -14.1, 0.42, '#d0507a'), ...yarn(3.6, DY + 0.36, -12.4, 0.36, '#8a5cf0')]), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide }), { cast: true, recv: true });

    // --- nine years of dropped loot
    const MD = [[-4.6, -7.6, 3.0, 2.5], [4.7, -6.8, 3.0, 2.2], [-4.7, -1.6, 2.4, 1.6], [4.8, -0.4, 2.6, 1.8], [-4.8, 5.2, 2.2, 1.2], [4.8, 6.4, 2.1, 1.1], [-6.4, -12.4, 2.6, 3.2], [6.8, -11.6, 2.6, 2.6], [-4.6, 11, 1.8, 0.9], [4.7, 12, 1.8, 0.8]];
    const mh = (x, z) => { let h = 0; MD.forEach(([a, b, r, k]) => { const d = Math.hypot(x - a, (z - b) * 0.85) / r; if (d < 1) h = Math.max(h, k * Math.pow(1 - d * d, 1.2)); }); return h * sm(1.9, 3.3, Math.abs(x)); };
    const mg = MD.map(([a, b, r]) => { const g = new T.PlaneGeometry(r * 2, r * 2.4, 14, 16); g.rotateX(-PI / 2); g.translate(a, 0, b); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, mh(p.getX(i), p.getZ(i)) - 0.06 + Math.sin(i * 12.9) * 0.04); g.computeVertexNormals(); return [g, M4(), C('#6e5224')]; });
    const metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.25, side: T.DoubleSide }); add(s, merge(mg), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), { recv: true });
    const LG = lootGeos(), tints = ['#ffffff', '#e8584a', '#4aa0e8', '#58c878', '#f0c040', '#b070e8', '#f08ab0', '#38c0b8'].map(c => C(c)); const bag = {}; Object.keys(LG).forEach(k => bag[k] = []);
    const kinds = ['helm', 'sword', 'shield', 'hat', 'boot', 'cap', 'pack', 'helm2', 'axe', 'flask', 'staff', 'hat', 'sword', 'helm', 'shield'];
    const pick = (i) => { const m = MD[i % MD.length], a = R() * 6.28, r = Math.sqrt(R()) * m[2] * 0.95; return [m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r * 1.1]; };
    for (let i = 0; i < 330; i++) { const [x, z] = pick(i); if (Math.abs(x) < 2.35 || Math.abs(x) > 9.4) continue; const k = kinds[(R() * kinds.length) | 0], y = mh(x, z), long = k === 'sword' || k === 'axe' || k === 'staff'; const up = long && R() < 0.55; // many blades are planted upright, like grave markers
      const r = long ? (up ? [k === 'sword' ? PI + (R() - 0.5) * 0.6 : (R() - 0.5) * 0.5, R() * 6, (R() - 0.5) * 0.6] : [PI / 2 - 0.2 + R() * 0.4, R() * 6, (R() - 0.5) * 0.5]) : [(R() - 0.5) * 1.5, R() * 6, (R() - 0.5) * 1.5]; const sc = 0.72 + R() * 0.4; bag[k].push({ p: [x, y + (up && k === 'sword' ? 1.7 * sc : 0.04), z], r, s: sc, c: tints[k[0] === 's' && k[1] === 'w' || k === 'helm' || k === 'axe' || k === 'helm2' ? (R() < 0.7 ? 0 : (R() * 8) | 0) : (R() * 8) | 0] }); }
    for (let i = 0; i < 620; i++) { const [x, z] = pick(i); if (Math.abs(x) < 1.7) continue; bag.coin.push({ p: [x, mh(x, z) + 0.05, z], r: [(R() - 0.5) * 0.9, R() * 6, (R() - 0.5) * 0.9], s: 0.8 + R() * 0.5, c: C('#ffc648', 0.8 + R() * 0.5) }); }
    // a few lonely pieces on the carpet edge and steps
    [['helm', -1.5, 0, 6.6, 0.4], ['hat', 1.6, 0, 1.2, 1.2], ['boot', -1.3, 0, -3.4, 2], ['shield', 3.2, 0.75, -12.4, 0.5], ['cap', -2.7, 0.5, -11.9, 0.8]].forEach(([k, x, y, z, ry], i) => bag[k].push({ p: [x, y + 0.05, z], r: [k === 'shield' ? -1.35 : 0, ry, 0.12], s: 0.95, c: tints[[1, 5, 2, 3, 6][i]] }));
    Object.keys(LG).forEach(k => { if (bag[k].length) inst(s, LG[k], metal, bag[k], { cast: k !== 'coin', recv: true }); });
    // candles on the steps and among the loot
    const cd = []; for (let i = 0; i < 46; i++) { const q = i % 2 ? 1 : -1, z = i < 26 ? -10.95 - (i % 4) * 0.8 : 13 - R() * 24, x = i < 26 ? q * (2.4 + R() * 3.4) : q * (2.35 + R() * 0.7), y = i < 26 ? 0.25 * ((i % 4) + 1) : mh(x, z), h = 0.25 + R() * 0.5; cd.push([x, y, z, h]); }
    inst(s, bx(1, 1, 1, 0.12), new T.MeshStandardMaterial({ color: C('#e8d8b8'), roughness: 0.8, emissive: C('#ff9a40'), emissiveIntensity: 0.25 }), cd.map(([x, y, z, h]) => ({ p: [x, y + h / 2, z], s: [0.17, h, 0.17] })));
    const fM = new T.MeshBasicMaterial({ color: C('#ffb850', 5) }), cf = inst(s, spire(0.5, 1), fM, cd.map(([x, y, z, h]) => ({ p: [x, y + h + 0.18, z], s: [0.15, 0.38, 0.15] })));

    // --- stained glass
    const glassM = [], frM = []; const wg = flatUV(new T.ShapeGeometry(archShape(3.5, 7.4, 10.6), 10), 3.5, 10.6), WY = 5.4;
    ZW.forEach((z, i) => [-1, 1].forEach(q => { const t = laneGlass(3 + i * 7 + (q > 0 ? 31 : 0)), m = new T.MeshBasicMaterial({ map: t, color: C('#ffffff', 1.5) }); glassM.push(m); add(s, wg, m, { p: [q * (WX + 0.06), WY, z], r: [0, -q * PI / 2, 0] }); frM.push([archFrame(3.5, 7.4, 10.6, 0.45, 0.35), M4(q * (WX + 0.06), WY, z, 0, -q * PI / 2, 0), tr]); }));
    const roseM = new T.MeshBasicMaterial({ map: roseGlass(), color: C('#ffffff', 1.5) }); add(s, new T.CircleGeometry(5.4, 54), roseM, { p: [0, 20.2, -24.62] }); for (let i = 0; i < 27; i++) { const a = i / 27 * PI * 2; frM.push([bx(1.4, 0.7, 0.7, 0.1), M4(Math.cos(a) * 5.75, 20.2 + Math.sin(a) * 5.75, -24.6, 0, 0, a + PI / 2), i % 3 ? tr : go]); }
    add(s, merge(frM, 4), stoneM, { recv: true });
    // coloured shafts: right-hand windows pour moonlight across the nave
    const cc = ['#6a7cff', '#a060ff', '#3fc0e0', '#8a70ff', '#d060b0']; const shafts = ZW.map((z, i) => beam(s, [WX, WY + 8.5, z], [-4.5, 0, z + 2.2], 3.2, C(cc[i], 0.24))); shafts.push(beam(s, [0, 20.5, -24], [0, 0.2, 3], 7.5, C('#8a78ff', 0.07)));
    const pools = ZW.map((z, i) => { const m = add(s, new T.PlaneGeometry(4.6, 4.2), addMat(C(cc[i], 0.2), haloTex()), { p: [-3.6, 0.07, z + 2.1], r: [-PI / 2, 0, 0] }); m.renderOrder = 2; return m; });

    // --- lights
    const hemi = new T.HemisphereLight(C('#6a62d8'), C('#3a1c44'), 0.55); s.add(hemi);
    const spot = new T.SpotLight(C('#ffb45e'), 1, 60, 0.27, 0.8, 1.0); spot.position.set(0, 23, 3); spot.target.position.set(0, 2.8, -15.6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 2; spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.05; s.add(spot, spot.target);
    const warmBeam = beam(s, [0.4, 27, -8.5], [0, 0.6, -15], 12, C('#ffa850', 0.42));
    const moonD = new T.DirectionalLight(C('#8f9cff'), 1.15); moonD.position.set(14, 16, 6); s.add(moonD);
    const cl1 = new T.PointLight(C('#ff9a48'), 5, 15, 1.7), cl2 = cl1.clone(); cl1.position.set(-3.6, 2.6, -8.2); cl2.position.set(3.2, 3.2, 5.5); s.add(cl1, cl2);

    // --- entrance doors (z = 18): cold light slices down the carpet
    const EZ = 18, fw = []; fw.push([archWall(24, HH, 6, 6.6, 9.8, 1), M4(0, 0, EZ), dk], [archFrame(6, 6.6, 9.8, 0.7, 0.5), M4(0, 0, EZ - 0.45), tr]); add(s, merge(fw, 5), new T.MeshLambertMaterial({ map: stoneTex(), vertexColors: true, side: T.DoubleSide }), { recv: true });
    const outT = tex(256, 384, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#2a2f86'); l.addColorStop(0.45, '#5f6fd8'); l.addColorStop(0.8, '#c4d4ff'); l.addColorStop(1, '#f4f7ff'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = '#eaf0ff'; g.beginPath(); g.arc(168, 120, 30, 0, 7); g.fill(); const Q = rng(6); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + Q() * 0.6})`; g.fillRect(Q() * w, Q() * 190, 2, 2); } g.fillStyle = 'rgba(70,80,170,0.55)'; [[20, 250, 50], [80, 275, 70], [170, 262, 60], [236, 244, 46]].forEach(([x, y, q]) => { g.beginPath(); g.moveTo(x - q, y); g.lineTo(x + q, y); g.lineTo(x + q * 0.2, y + q * 0.7); g.closePath(); g.fill(); }); });
    const outP = add(s, flatUV(new T.ShapeGeometry(archShape(6.2, 6.6, 9.9)), -6.2, 9.9), new T.MeshBasicMaterial({ map: outT, color: C('#000'), fog: false, side: T.DoubleSide }), { p: [0, 0, EZ + 1.6] }); const lvs = [], dm = new T.MeshStandardMaterial({ color: C('#40284c'), roughness: 0.8, side: T.DoubleSide }), im = new T.MeshStandardMaterial({ color: C('#a57c34'), roughness: 0.5, metalness: 0.2 });
    [-1, 1].forEach(q => { const p = new T.Group(); p.position.set(q * 3, 0, EZ + 0.1); s.add(p); add(p, leafGeo(2.98, 6.6, 9.7, 0.3, q), dm); add(p, merge([1, 3.6, 6.2].map(y => [bx(2.7, 0.3, 0.1, 0.03), M4(-q * 1.5, y, -0.05)])), im); lvs.push([p, q]); });
    const eb = beam(s, [0, 6.5, EZ + 1], [0, 0.4, 0], 7, C('#9cc0ff', 0.34)), dlt = new T.PointLight(C('#a8c4ff'), 0, 26, 1.4); dlt.position.set(0, 5.5, EZ - 1.6); s.add(dlt);
    const eh = halo(s, 0, 4.6, EZ + 1.2, 15, C('#8fb0ff', 0.22));
    function door(k) { k = cl(k); const e = k * k * (3 - 2 * k), g = sm(0.02, 0.6, k); lvs.forEach(([p, q]) => { p.rotation.y = q * e * 1.75; }); outP.material.color.setScalar(1.15 * g); eb.userData.k = g; eh.material.opacity = g; dlt.intensity = 3 * g; }
    door(0);

    // --- the message: a giant hologram made of light, no resemblance to any real UI
    const mw = 8.8, mhg = 4.6, MP = [0, 11.7, -9], cvs = document.createElement('canvas'); cvs.width = 1408; cvs.height = 736; const mt = new T.CanvasTexture(cvs); mt.anisotropy = 4;
    const panel = add(s, new T.PlaneGeometry(mw, mhg), addMat(C('#7df0ff', 2.6), mt, 0), { p: MP, order: 6 }), back = add(s, new T.PlaneGeometry(mw, mhg), new T.MeshBasicMaterial({ color: C('#04202e', 0.8), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, fog: false }), { p: [MP[0], MP[1], MP[2] - 0.05], order: 5 });
    const mH = halo(s, MP[0], MP[1], MP[2] - 0.4, 15, C('#2ab8e0', 0.26)), mL = new T.PointLight(C('#6fe6ff'), 0, 40, 1.25); mL.position.set(0, 9.6, -6.0); s.add(mL); mH.material.opacity = 0; const mP = add(s, new T.PlaneGeometry(13, 17), addMat(C('#3fc8ea', 0.13), haloTex(), 0), { p: [0, 0.09, -2.5], r: [-PI / 2, 0, 0], order: 2 });
    let mTxt = null, mk = 0;
    function paintMsg(text) { const g = cvs.getContext('2d'), w = cvs.width, h = cvs.height; g.clearRect(0, 0, w, h); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(24, 24, w - 48, h - 48); for (let y = 24; y < h - 24; y += 8) { g.fillStyle = 'rgba(255,255,255,0.045)'; g.fillRect(24, y, w - 48, 3); }
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 4; g.strokeRect(40, 40, w - 80, h - 80); g.lineWidth = 16; g.strokeStyle = '#fff'; [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]].forEach(([x, y, a, b]) => { g.beginPath(); g.moveTo(x + a * 24, y + b * 130); g.lineTo(x + a * 24, y + b * 24); g.lineTo(x + a * 130, y + b * 24); g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x + a * (160 + i * 30) - 9, y + b * 24 - 9, 18, 18); } });
      const L = String(text).split('\n'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; const fit = (t, sz) => { g.font = `900 ${sz}px Nunito, sans-serif`; const m = g.measureText(t).width; if (m > w - 190) g.font = `900 ${Math.floor(sz * (w - 190) / m)}px Nunito, sans-serif`; };
      if (L.length === 1) { fit(L[0], 260); g.fillText(L[0], w / 2, h / 2 + 10); } else { L.slice(0, -1).forEach((t, i) => { fit(t, 140); g.fillText(t, w / 2, 142 + i * 130); }); const y0 = 142 + (L.length - 2) * 130 + 66; fit(L[L.length - 1], Math.min(520, (h - 50 - y0) * 1.16)); g.fillText(L[L.length - 1], w / 2, (y0 + h - 50) / 2 + 22); } mt.needsUpdate = true; }
    // msg(k, text): k 0..1 unfolds and lights the hall. Use '\n' to split; the last line is drawn huge, e.g. 'PLAYERS ONLINE\n2'
    function msg(k, text) { mk = k = cl(k); if (text !== undefined && text !== mTxt) { mTxt = text; paintMsg(text); } const o = sm(0, 0.35, k), y = 0.02 + 0.98 * sm(0.08, 0.6, k); panel.scale.set(0.35 + 0.65 * o, y, 1); back.scale.copy(panel.scale); panel.visible = back.visible = mH.visible = mP.visible = k > 0.001; back.material.opacity = 0.62 * o; mL.intensity = 4.6 * sm(0.1, 1, k); mP.material.opacity = sm(0.2, 1, k); applyMood(); }
    // mood(hall, warm): dim the hall (moon, glass, shafts) or the warm pool on the throne. Defaults 1, 1
    let mdH = 1, mdW = 1; function applyMood() { const h = mdH * (1 - 0.5 * mk), w = mdW * (1 - 0.3 * mk); hemi.intensity = 0.2 + 0.32 * h; moonD.intensity = 0.42 * h; glassM.forEach(m => m.color.setScalar(1.5 * h)); roseM.color.setScalar(1.5 * h); shafts.forEach(m => { m.userData.k = h; }); pools.forEach(m => { m.material.opacity = h; }); spot.intensity = 4.7 * w; warmBeam.userData.k = w; }
    const mood = (h = 1, w = 1) => { mdH = h; mdW = w; applyMood(); };
    msg(0, 'PLAYERS ONLINE\n2'); mood(1, 1);
    const dst = motes(s, 90, 55, new T.MeshBasicMaterial({ color: C('#ffd9a0', 1.6) }), ([a, b, c, d], t) => [(a - 0.5) * 9 + Math.sin(t * 0.3 + d * 20) * 0.5, ((c * 14 - t * (0.12 + d * 0.15)) % 14 + 14) % 14, -4 - b * 13 + Math.cos(t * 0.25 + a * 9) * 0.5, 0.025 + d * 0.03]);
    let fk = 1; const fill = (x, y, z, k = 1) => { cl2.position.set(x, y, z); fk = k; };
    Object.assign(s.userData, { dust: '#ffd9a0', dustA: 0.5, fill, msg, mood, door, spot, warmBeam, hemi, msgLight: mL, panel, rose: roseM, glass: glassM, candles: cf, daisY: DY, seatY: DY + 2.6, bossAt: V(0, DY, -16), kidAt: V(0, 0.05, 2), groundY: (x, z) => z > -10.6 ? 0.045 : z > -11.5 ? 0.295 : z > -12.3 ? 0.545 : z > -13 ? 0.795 : DY + 0.04,
      update(t) { dst.userData.step(t); const n = i => 0.88 + 0.08 * Math.sin(t * 8 + i * 5) + 0.07 * Math.sin(t * 13.3 + i * 8); cl1.intensity = 1.7 * n(0); cl2.intensity = 1.3 * fk * n(1); fM.color.copy(C('#ffb850', 5 * n(3)));
        if (mk > 0) { const f = 1 - 0.1 * (Math.sin(t * 37) > 0.93 ? 1 : 0) - 0.05 * Math.sin(t * 6), o = sm(0, 0.35, mk); panel.material.opacity = o * f; mH.material.opacity = o * f; panel.position.y = back.position.y = MP[1] + Math.sin(t * 1.1) * 0.08; } } });
    return done(s);
  }

  window.World = Object.assign(window.World || {}, { forest, castle, throne });
})();
