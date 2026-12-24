// The Last Player Online — sets A: setDelete (the world being erased), shared texture/instancing helpers, plaza, vista, bridge.
// Requires THREE, rig.js (sbox). Loaded before world_b.js. Colours here are sRGB hex converted to linear through C().
(function () {
  const T = THREE;
  const rng = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  let rnd = rng(11);
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const C = (hex, k = 1) => new T.Color(hex).convertSRGBToLinear().multiplyScalar(k);

  // =====================================================================================================
  // setDelete(scene, front, axis = 'z') — everything whose coordinate along `axis` is GREATER than `front` is gone.
  //   axis: 'x' '-x' 'y' '-y' 'z' '-z' | 'r' (distance from userData.deleteCentre or the origin, world closes in) | Vector3
  //   front = Infinity: untouched scene. Optional per-scene settings in scene.userData.del:
  //     { cell: tile size, band: glow width in tiles, jitter: raggedness in tiles, skyR: distance at which the sky starts to go,
  //       floor: lowest ground height (below it the void shows once that ground is gone), white: void brightness, debris: { n, x: [a, b], y: [a, b], len, size } }
  // Subtrees with userData.head (every rig character) or userData.noDelete are never touched.
  // =====================================================================================================
  const DEL0 = { cell: 1, band: 6, jitter: 3.2, skyR: 90, floor: -0.5, white: 1.1, debris: { n: 150, x: [-7, 7], y: [-1, 7], len: 14, size: 0.55 } };
  const DV = `
    varying vec3 dWp;
    void main() { dMain();
      #if DKIND == 3
        dWp = (modelMatrix * vec4(0., 0., 0., 1.)).xyz;
      #else
        vec4 dP = vec4(position, 1.);
        #ifdef USE_INSTANCING
          dP = instanceMatrix * dP;
        #endif
        dWp = (modelMatrix * dP).xyz;
      #endif
    }`;
  const DF = `
    varying vec3 dWp; uniform float dFront, dCell, dBand, dJit, dSkyR, dRad, dFloor; uniform vec3 dAxis, dCtr;
    float dH(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
    float dC(vec3 p) { return dRad > .5 ? length(p.xz - dCtr.xz) : dot(p, dAxis); }
    void main() {
      if (dFront > 1e5) { dMain(); return; }
      float u, edge, soft;
      #if DKIND == 1
        vec3 d = normalize(dWp - cameraPosition), a = abs(d); vec2 uv; float fc, m;
        if (a.x >= a.y && a.x >= a.z) { m = a.x; uv = d.zy / m; fc = d.x > 0. ? 1. : 2.; } else if (a.y >= a.z) { m = a.y; uv = d.xz / m; fc = d.y > 0. ? 3. : 4.; } else { m = a.z; uv = d.xy / m; fc = d.z > 0. ? 5. : 6.; }
        vec2 q = uv * 7. + .31, id = floor(q), f = .5 - abs(fract(q) - .5); vec2 cu = (id + .19) / 7.;
        vec3 cd = fc < 2.5 ? vec3(fc < 1.5 ? 1. : -1., cu.y, cu.x) : (fc < 4.5 ? vec3(cu.x, fc < 3.5 ? 1. : -1., cu.y) : vec3(cu, fc < 5.5 ? 1. : -1.));
        float cc = dC(normalize(cd) * dSkyR) + (dH(vec3(id, fc)) - .5) * dSkyR * .34;
        u = (dFront - cc) / (dSkyR * .05); float e = min(f.x, f.y);
        edge = 1. - smoothstep(.012, .026, e); soft = exp(-e * 14.);
        if (d.y < -.004 && cameraPosition.y > dFloor) { float cf = dC(cameraPosition + d * ((dFloor - cameraPosition.y) / d.y)); if (cf > dFront - dCell * dJit * 1.6) discard; edge = 0.; soft = 0.; u = max(u, dBand); }
      #else
        float c0 = dC(dWp), far = dCell * (dJit * 1.6 + 2.);
        #if DKIND == 0
          vec3 n = normalize(cross(dFdx(dWp), dFdy(dWp))); float fw = length(fwidth(dWp)) / dCell;
        #else
          vec3 n = vec3(0.); float fw = 0.;
        #endif
        if (c0 > dFront + far) discard;
        if (c0 < dFront - far - dBand * dCell) { dMain(); return; }
        vec3 q = dWp / dCell + vec3(.37, .21, .43) - n * .012, id = floor(q), f = .5 - abs(fract(q) - .5) + step(.75, abs(n));
        float cc = dC((id + .5 - vec3(.37, .21, .43)) * dCell) + dCell * dJit * ((dH(id) - .5) + (dH(floor(id / 3.) + 7.) - .5) * 1.3);
        u = (dFront - cc) / dCell; float e = min(f.x, min(f.y, f.z)), w = max(.035, fw * 1.1);
        edge = 1. - smoothstep(w * .55, w, e); soft = exp(-e * 8.);
        #if DKIND != 0
          edge = 0.; soft = 0.;
        #endif
      #endif
      if (u < -1.7 || (u < 0. && edge < .5)) discard;
      dMain();
      #if DKIND < 2
        if (u < 0.) gl_FragColor = vec4(mix(vec3(.0, .50, .80), vec3(.55, 1.1, 1.3), -u / 1.7), 1.);
        else { float k = clamp(1. - u / dBand, 0., 1.); float k2 = k * k;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.0, .62, .95), edge * min(1., k * 1.6));
          gl_FragColor.rgb += vec3(.05, .85, 1.15) * (edge * 2.2 * k + soft * .75 * k2) + vec3(.35, .95, 1.1) * k2 * k2 * k2 * .9 * dH(vec3(floor(u * 3.), 3., 5.)); }
      #endif
    }`;
  const MAIN = /void\s+main\s*\(\s*(void)?\s*\)/;
  function patch(m, kind, U) {
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = function (sh, r) {
      if (prev) prev.call(m, sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = `#define DKIND ${kind}\n` + sh.vertexShader.replace(MAIN, 'void dMain()') + DV;
      sh.fragmentShader = `#define DKIND ${kind}\n` + sh.fragmentShader.replace(MAIN, 'void dMain()') + DF;
    };
    m.customProgramCacheKey = () => 'del' + kind + key;
    m.needsUpdate = true; return m;
  }
  const SYNC = ['opacity', 'emissiveIntensity', 'map', 'emissiveMap', 'visible', 'transparent', 'roughness', 'metalness', 'size'], SYNCC = ['color', 'emissive'];
  function snap(m) { const o = {}; SYNC.forEach(k => { o[k] = m[k]; }); SYNCC.forEach(k => { if (m[k] && m[k].isColor) o[k] = m[k].getHex() + ':' + m[k].r + m[k].g + m[k].b; }); return o; }
  function seal(scene) {
    const U = { dFront: { value: Infinity }, dCell: { value: 1 }, dBand: { value: 6 }, dJit: { value: 3 }, dSkyR: { value: 90 }, dFloor: { value: -30 }, dRad: { value: 0 }, dAxis: { value: new T.Vector3(0, 0, 1) }, dCtr: { value: new T.Vector3() } };
    const st = { U, pairs: [], bg: scene.background, hasSky: false }, map = new Map(), wp = new T.Vector3();
    scene.updateMatrixWorld(true);
    (function walk(o) {
      if (o !== scene && o.userData && (o.userData.noDelete || (o.userData.head && o.userData.head.isObject3D))) return;
      if (o.material && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) {
        const g = o.geometry; if (g && !g.boundingSphere) g.computeBoundingSphere();
        const rad = g && g.boundingSphere ? g.boundingSphere.radius : 0; o.getWorldPosition(wp);
        const one = m => {
          const sky = o.userData.sky || (o.isMesh && rad > 100 && m.side === T.BackSide) || (o.isPoints && rad > 100) || (m.fog === false && wp.length() > 110);
          if (sky && o.isMesh && rad > 100) st.hasSky = true;
          const kind = o.isSprite ? 3 : sky ? 1 : (o.isPoints || o.isLine || m.blending === T.AdditiveBlending) ? 2 : 0, id = m.uuid + kind;
          if (!map.has(id)) {
            if (m.userData.own || m.isShaderMaterial) map.set(id, map.has(m.uuid) ? patch(m.clone(), kind, U) : (map.set(m.uuid, 1), patch(m, kind, U)));
            else { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; st.pairs.push([m, c, snap(m)]); map.set(id, patch(c, kind, U)); }
          }
          return map.get(id);
        };
        o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
      }
      o.children.slice().forEach(walk);
    })(scene);
    // drifting square shards just past the front
    const cfg = Object.assign({}, DEL0.debris, (scene.userData.del || {}).debris);
    const dg = new T.BoxGeometry(1, 1, 0.12), tex = canvasTex(64, 64, g => { g.fillStyle = '#0d5f86'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#5fe9ff'; g.lineWidth = 12; g.strokeRect(2, 2, 60, 60); });
    st.deb = new T.InstancedMesh(dg, new T.MeshBasicMaterial({ map: tex, color: new T.Color(1.25, 1.25, 1.25), fog: false }), cfg.n); st.deb.frustumCulled = false; st.deb.visible = false; st.deb.userData.noDelete = true; scene.add(st.deb);
    if (!st.hasSky) { // plain background colour/texture: give it a dome that can be erased
      const b = scene.background, tx = b && b.isTexture;
      const m = new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, depthTest: false, color: b && b.isColor ? b : '#ffffff' });
      if (tx) m.onBeforeCompile = sh => { sh.uniforms.bgT = { value: b }; sh.fragmentShader = sh.fragmentShader.replace(MAIN, 'uniform sampler2D bgT;\nvoid main()').replace('#include <map_fragment>', 'diffuseColor.rgb = texture2D(bgT, gl_FragCoord.xy / vec2(1080., 1920.)).rgb;'); };
      st.dome = new T.Mesh(new T.SphereGeometry(300, 24, 16), patch(m, 1, U)); st.dome.renderOrder = -1000; st.dome.frustumCulled = false; st.dome.visible = false; st.dome.userData.noDelete = true; scene.add(st.dome);
    }
    return (scene.userData._del = st);
  }
  const AX = { x: [1, 0, 0], '-x': [-1, 0, 0], y: [0, 1, 0], '-y': [0, -1, 0], z: [0, 0, 1], '-z': [0, 0, -1] };
  const dO = new T.Object3D(), fr = x => x - Math.floor(x), hs = (i, k) => fr(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  function setDelete(scene, front, axis = 'z') {
    const st = scene.userData._del || seal(scene), U = st.U, cfg = Object.assign({}, DEL0, scene.userData.del), db = Object.assign({}, DEL0.debris, cfg.debris);
    st.pairs.forEach(p => { const [m, c, last] = p, now = snap(m); for (const k in now) if (now[k] !== last[k]) { if (SYNCC.includes(k)) c[k].copy(m[k]); else c[k] = m[k]; } p[2] = now; });
    const on = front < 1e5, rad = axis === 'r';
    const ax = axis && axis.isVector3 ? axis.clone().normalize() : new T.Vector3(...(AX[axis] || AX.z));
    U.dFront.value = on ? front : 1e9; U.dCell.value = cfg.cell; U.dBand.value = cfg.band; U.dJit.value = cfg.jitter; U.dSkyR.value = cfg.skyR; U.dFloor.value = cfg.floor; U.dRad.value = rad ? 1 : 0; U.dAxis.value.copy(ax);
    if (scene.userData.deleteCentre) U.dCtr.value.copy(scene.userData.deleteCentre);
    if (on) { (st.white = st.white || new T.Color()).setRGB(cfg.white, cfg.white * 1.01, cfg.white * 1.03); scene.background = st.white; } else scene.background = st.bg;
    if (st.dome) { st.dome.visible = on; if (st.bg && st.bg.isColor) st.dome.material.color.copy(st.bg); }
    st.deb.visible = on;
    if (on) {
      const side = new T.Vector3(0, 1, 0).cross(ax); if (side.lengthSq() < 0.01) side.set(1, 0, 0); side.normalize();
      const up = ax.clone().cross(side).normalize(); if (up.y < 0) up.negate();
      for (let i = 0; i < db.n; i++) { // anchored in the world: shards stay where their tile was, drift up and shrink as the front moves on
        const h = hs(i, 1) * db.len, a = h - front, past = a - Math.floor(a / db.len) * db.len, w = Math.round((front + past - h) / db.len), u = past / db.len;
        const lx = db.x[0] + (db.x[1] - db.x[0]) * hs(i, 2 + w * 0.37), ly = db.y[0] + (db.y[1] - db.y[0]) * Math.pow(hs(i, 3 + w * 0.61), 1.6) + u * u * 4 * db.size * 2;
        if (rad) { const an = hs(i, 5 + w) * Math.PI * 2, r = front + past; dO.position.set(U.dCtr.value.x + Math.cos(an) * r, ly, U.dCtr.value.z + Math.sin(an) * r); }
        else dO.position.copy(ax).multiplyScalar(front + past).addScaledVector(side, lx).addScaledVector(up, ly);
        const tw = u * 5; dO.rotation.set(hs(i, 7) * tw, hs(i, 8) * tw, hs(i, 9) * tw); dO.scale.setScalar(db.size * (0.35 + 0.65 * hs(i, 6)) * Math.pow(1 - u, 0.8) * cl(past / 0.6) + 0.0001); dO.updateMatrix(); st.deb.setMatrixAt(i, dO.matrix);
      }
      st.deb.instanceMatrix.needsUpdate = true;
    }
  }

  // ---------- textures ----------
  function canvasTex(w, h, draw, rep = [1, 1], srgb = true) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv); if (srgb) t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; return t;
  }
  // lines: [text, size, y, colour?]
  function signTex(lines, bg, fg, w = 1024, h = 512, border = 16) {
    return canvasTex(w, h, g => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = fg; g.lineWidth = border; g.beginPath(); g.roundRect(border * 1.4, border * 1.4, w - border * 2.8, h - border * 2.8, 24); g.stroke(); }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach(([t, s, y, c]) => { g.fillStyle = c || fg; g.font = `900 ${s}px Nunito, sans-serif`; g.fillText(t, w / 2, y); });
    });
  }
  let _glow; const glowTex = () => _glow || (_glow = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.45)'); r.addColorStop(0.6, 'rgba(255,255,255,0.10)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }, [1, 1], false));
  function glow(parent, x, y, z, size, col, k = 1) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: C(col, k), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); parent.add(s); return s; }

  // ---------- materials + instanced batches ----------
  const own = m => { m.userData.own = true; return m; };
  const std = (o = {}) => { // Lambert unless a low roughness asks for highlights (CPU rendering: Lambert is much cheaper)
    if (o.roughness !== undefined && o.roughness < 0.4) return own(new T.MeshStandardMaterial(Object.assign({ metalness: 0 }, o)));
    const q = Object.assign({}, o); delete q.roughness; delete q.metalness; return own(new T.MeshLambertMaterial(q)); };
  // emissive follows the instance colour
  function selfLit(k, o = {}) { const m = std(Object.assign({ emissive: '#ffffff', emissiveIntensity: k }, o)); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance *= vColor.rgb;\n#endif'); }; return m; }
  const UP = new T.Vector3(0, 1, 0);
  function rbox() { // unit box with softly rounded edges, 108 triangles
    const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, q = new T.Vector3(), i0 = new T.Vector3(), r = 0.05, h = 0.5 - r, s = x => (Math.abs(x) > 0.4 ? Math.sign(x) * 0.5 : Math.sign(x) * h);
    for (let i = 0; i < p.count; i++) { q.set(s(p.getX(i)), s(p.getY(i)), s(p.getZ(i))); i0.set(cl(q.x, -h, h), cl(q.y, -h, h), cl(q.z, -h, h)); q.sub(i0).normalize(); n.setXYZ(i, q.x, q.y, q.z); q.multiplyScalar(r).add(i0); p.setXYZ(i, q.x, q.y, q.z); }
    return g;
  }
  let GEO; function geos() {
    if (GEO) return GEO; const pyr = new T.CylinderGeometry(0.02, 0.7071, 1, 4, 1); pyr.rotateY(Math.PI / 4); const cone = new T.ConeGeometry(0.5, 1, 10, 1), cr = new T.OctahedronGeometry(0.5, 0);
    const cp = cr.attributes.position; for (let i = 0; i < cp.count; i++) if (cp.getY(i) > 0.4) cp.setY(i, 0.75); cr.computeVertexNormals();
    return (GEO = { box: rbox(), cube: new T.BoxGeometry(1, 1, 1), pyr: pyr.toNonIndexed(), cone, cyl: new T.CylinderGeometry(0.5, 0.5, 1, 12, 1), ball: new T.IcosahedronGeometry(0.5, 2), dot: new T.IcosahedronGeometry(0.5, 1), crystal: cr, limb: new T.CylinderGeometry(0.36, 0.5, 1, 7, 1), cap: new T.SphereGeometry(0.5, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), quad: new T.PlaneGeometry(1, 1) });
  }
  class Batch { // collects boxes, cones, crystals... and draws each kind with one InstancedMesh
    constructor() { this.k = {}; this.m = new T.Matrix4(); this.st = []; }
    push(x, y, z, ry = 0, s = 1) { this.st.push(this.m.clone()); this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(UP, ry), new T.Vector3(s, s, s))); return this; }
    pop() { this.m = this.st.pop(); return this; }
    add(kind, w, h, d, x, y, z, col, rx = 0, ry = 0, rz = 0) { // kind 'geo' or 'geo!' (glowing) or 'geo~' (self-lit)
      const o = this._o || (this._o = new T.Object3D()); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(w, h, d); o.updateMatrix();
      (this.k[kind] = this.k[kind] || []).push([this.m.clone().multiply(o.matrix), col && col.isColor ? col : C(col)]); return this;
    }
    beam(kind, a, b, r, col) { const d = b.clone().sub(a), l = d.length(), o = new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(UP, d.normalize()), new T.Vector3(r * 2, l, r * 2)); (this.k[kind] = this.k[kind] || []).push([this.m.clone().multiply(o), col.isColor ? col : C(col)]); return this; }
    finish(parent, o = {}) {
      const out = {};
      for (const kind in this.k) {
        const L = this.k[kind], gl = kind.endsWith('!'), sl = kind.endsWith('~'), name = kind.replace(/[!~]/, '');
        const flat = ['crystal', 'pyr'].includes(name);
        const m = gl ? own(new T.MeshBasicMaterial({})) : sl ? selfLit(o.self || 0.55, { roughness: o.matte ? 1 : 0.35, flatShading: flat }) : std({ flatShading: flat });
        const im = new T.InstancedMesh(geos()[kind === 'ball!' ? 'dot' : name], m, L.length); L.forEach(([mx, c], i) => { im.setMatrixAt(i, mx); im.setColorAt(i, c); });
        im.castShadow = !gl && o.shadow !== false; im.receiveShadow = !gl; im.frustumCulled = false; parent.add(im); out[kind] = im;
      }
      return out;
    }
  }
  const v3 = (x, y, z) => new T.Vector3(x, y, z);

  // ---------- sky, lights, clouds, islands ----------
  function skyDome(scene, o = {}) {
    const c = Object.assign({ top: '#0a0b2e', mid: '#1b2a6b', low: '#2f7f9b', hor: '#e8a27c', under: '#33406f', R: 380, stars: 1400, neb: ['120,60,200', '40,150,190', '210,70,160'] }, o), r = rng(o.seed || 5);
    const tex = canvasTex(2048, 1024, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c.top); gr.addColorStop(0.27, c.mid); gr.addColorStop(0.42, c.low); gr.addColorStop(0.495, c.hor); gr.addColorStop(0.53, c.under); gr.addColorStop(1, c.under); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { const u = r(), x = u * w, y = h * (0.24 + 0.10 * Math.sin(u * 12.566 + 0.6) + (r() - 0.5) * 0.16), R = 40 + r() * 130, col = c.neb[i % 3]; [x, x - w, x + w].forEach(X => { const q = g.createRadialGradient(X, y, 0, X, y, R); q.addColorStop(0, `rgba(${col},0.13)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(X - R, y - R, R * 2, R * 2); }); }
      for (let i = 0; i < c.stars; i++) { const y = Math.acos(1 - r() * 0.93) / Math.PI * h, s = r(), a = cl(1.2 - y / h * 2.3); g.fillStyle = `rgba(${s > 0.8 ? '255,225,190' : '215,230,255'},${a * (0.35 + 0.65 * s)})`; g.beginPath(); g.ellipse(r() * w, y, (0.7 + s * s * 1.5) / Math.max(0.25, Math.sin(y / h * Math.PI)), 0.7 + s * s * 1.5, 0, 0, 7); g.fill(); }
    });
    const m = new T.Mesh(new T.SphereGeometry(c.R, 48, 24), own(new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false, depthWrite: false, color: new T.Color(1, 1, 1).multiplyScalar(c.gain || 1) }))); m.renderOrder = -1000; m.userData.sky = true; m.frustumCulled = false; scene.add(m); scene.background = C(c.mid); return m;
  }
  function lights(scene, o = {}) {
    const hemi = new T.HemisphereLight(C(o.sky || '#8fa4ff'), C(o.gnd || '#6b4a78'), o.hemi === undefined ? 1.0 : o.hemi); scene.add(hemi);
    const moon = new T.DirectionalLight(C(o.moon || '#bcd2ff'), o.dir === undefined ? 1.6 : o.dir); moon.position.set(...(o.from || [-22, 40, 26])); if (o.at) moon.target.position.set(...o.at);
    if (o.shadow) { moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); const c = moon.shadow.camera, S = o.shadow; c.left = c.bottom = -S; c.right = c.top = S; c.near = 1; c.far = 140; moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.05; }
    scene.add(moon); scene.add(moon.target); Object.assign(scene.userData, { hemi, moon });
  }
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, s = q => q * q * (3 - 2 * q), h = (a, b) => hs(a * 1.31 + b * 57.7, 4); return (h(i, j) * (1 - s(f)) + h(i + 1, j) * s(f)) * (1 - s(g)) + (h(i, j + 1) * (1 - s(f)) + h(i + 1, j + 1) * s(f)) * s(g); };
  // blocky floating island; hill(dx, dz, r) -> extra height; returns top height sampler
  function island(B, cx, cy, cz, R, o = {}) {
    const s = o.cell || 2, dep = o.depth || R * 0.9, n = Math.ceil(R / s) + 1, G = o.grass || ['#3f8f63', '#4fa56a', '#2f7a63'], K = o.rock || ['#5a4a72', '#4a3d66', '#6b5680'], hill = o.hill || (() => 0);
    const top = (x, z) => { const r = Math.hypot(x - cx, z - cz) / R; return cy + Math.round((hill(x - cx, z - cz, r) + (o.rough === undefined ? 0.7 : o.rough) * vn(x * 0.13 + 9, z * 0.13)) / (s * 0.25)) * s * 0.25; };
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const x = cx + i * s, z = cz + j * s, r = Math.hypot(i * s, j * s) / (R * (0.82 + 0.36 * vn(x * 0.11 + 31, z * 0.11 + 7))); if (r > 1) continue;
      const t = top(x, z), d = (dep * Math.pow(1 - r, 0.7) + s) * (0.6 + 0.7 * hs(i * 17 + j, 9)), c = o.colour ? o.colour(x - cx, z - cz, t - cy) : G[Math.floor(hs(i, j * 3 + 1) * G.length)];
      B.add('cube', s, s * 0.5, s, x, t - s * 0.25, z, c); const h = d + (t - cy); B.add('cube', s * 0.98, h, s * 0.98, x, t - s * 0.5 - h / 2, z, K[Math.floor(hs(i + 5, j) * K.length)]);
    }
    return top;
  }
  function cloudSea(scene, y, o = {}) {
    const n = o.n || 130, r = rng(o.seed || 21), g = new T.IcosahedronGeometry(1, 3), m = std({ roughness: 1, emissive: C(o.emi || '#3b4690'), emissiveIntensity: 0.55 }), im = new T.InstancedMesh(g, m, n), q = new T.Object3D();
    const b = o.box || [-110, 110, -230, 60];
    for (let i = 0; i < n; i++) { const s = (o.size || 11) * (0.6 + r()); q.position.set(b[0] + (b[1] - b[0]) * r(), y - s * 0.32 + r() * 2, b[2] + (b[3] - b[2]) * ((i + r()) / n)); q.scale.set(s * (1.2 + r() * 0.8), s * 0.42, s); q.rotation.y = r() * 3; q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, C(['#8f9be0', '#b7a0e0', '#7fb4d8', '#d6a6cf'][Math.floor(r() * 4)])); }
    im.frustumCulled = false; scene.add(im);
    const fl = new T.Mesh(new T.CircleGeometry(o.R || 330, 40), own(new T.MeshBasicMaterial({ color: C(o.floor || '#4b5a9a') }))); fl.rotation.x = -Math.PI / 2; fl.position.y = y - 4; scene.add(fl); return im;
  }
  let _wf; function waterfall(scene, x, y, z, w, h, ry = 0) {
    _wf = _wf || canvasTex(128, 512, (g, W, H) => { const r = rng(77); g.fillStyle = 'rgba(110,205,235,0.55)'; g.fillRect(0, 0, W, H); for (let i = 0; i < 150; i++) { const X = r() * W, Y = r() * H, L = 60 + r() * 200; g.fillStyle = `rgba(${r() > 0.4 ? '235,252,255' : '60,150,210'},${0.18 + r() * 0.4})`; [Y, Y - H].forEach(q => g.fillRect(X, q, 2 + r() * 6, L)); } });
    const t = _wf.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 3), h / 14);
    const m = new T.Mesh(new T.PlaneGeometry(w, h, 1, 1), own(new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, color: new T.Color(0.95, 1.05, 1.15) }))); m.position.set(x, y - h / 2, z); m.rotation.y = ry; m.userData.fall = t; scene.add(m);
    glow(scene, x, y - h, z + 0.5, w * 3.2, '#a8e6ff', 0.7); (scene.userData.falls = scene.userData.falls || []).push(t); return m;
  }
  // sagging line between two points: cb(point, i, k)
  function sag(a, b, n, drop, cb) { for (let i = 0; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y -= drop * 4 * k * (1 - k); cb(p, i, k); } }
  function cord(B, a, b, n, drop, r, col) { let q = null; sag(a, b, n, drop, p => { if (q) B.beam('cyl', q, p, r, col); q = p; }); }

  // ---------- shared landmarks ----------
  const PINKS = ['#ff4fc0', '#ff7ad6', '#d64bff', '#8f6bff', '#ff5a9e'];
  function crystalTree(B, r, big = true) { // ~14 tall at scale 1, trunk at the origin
    const wood = ['#6a4fa0', '#5a4391', '#7c5fb0'];
    const grow = (p, dir, len, rad, lev) => {
      const q = p.clone().addScaledVector(dir, len); B.beam('limb', p, q, rad, wood[lev % 3]);
      if (lev >= (big ? 4 : 3)) { const n = big ? 5 : 4; for (let i = 0; i < n; i++) { const a = r() * 6.28, t = r() * 1.0, s = (big ? 0.55 : 1.0) + r() * 0.75; B.add('crystal~', s * 0.72, s * 1.5, s * 0.72, q.x + Math.cos(a) * t, q.y + r() * 0.9 - 0.2, q.z + Math.sin(a) * t, C(PINKS[Math.floor(r() * 5)], 0.45 + r() * 0.45), Math.cos(a) * 0.8 * t, a, -Math.sin(a) * 0.8 * t); }
        if (big && r() > 0.35) { const l = 0.7 + r() * 1.7; B.add('box!', 0.025, l, 0.025, q.x, q.y - l / 2, q.z, C('#ff9be6', 0.8)); B.add('crystal!', 0.16, 0.3, 0.16, q.x, q.y - l, q.z, C(r() > 0.5 ? '#ffd27a' : '#ff9be6', 2.6)); } return; }
      const n = lev === 0 ? 5 : lev === 1 ? 3 : 2, a0 = r() * 6.28;
      for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28 + (r() - 0.5) * 0.5, sp = [0.62, 0.62, 0.65, 0.7][lev] || 0.6; const d = dir.clone().multiplyScalar(1 - sp * 0.45).add(v3(Math.cos(a) * sp, 0.10, Math.sin(a) * sp)).normalize(); grow(q, d, len * (lev ? 0.74 : 0.62) * (0.85 + r() * 0.3), rad * 0.6, lev + 1); }
    };
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.3; B.beam('limb', v3(Math.cos(a) * 1.7, -0.2, Math.sin(a) * 1.7), v3(Math.cos(a) * 0.35, 2.4, Math.sin(a) * 0.35), 0.38, wood[i % 3]); }
    grow(v3(0, 0, 0), v3(0.03, 1, 0).normalize(), 5.2, 0.85, 0);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, s = 0.7 + r() * 0.8; B.add('crystal~', s * 0.6, s * 1.4, s * 0.6, Math.cos(a) * 1.9, s * 0.45, Math.sin(a) * 1.9, C(PINKS[i % 5], 0.6), Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); }
  }
  function miniHouse(B, x, y, z, ry, i) { const W = ['#d98f6a', '#7fa3c9', '#c98bb0', '#d9b56a', '#7fb79a'], RO = ['#7a3f7f', '#3f5f9a', '#a5484f', '#2f7a80']; const w = 2.4 + (i % 3) * 0.4, h = 2 + (i % 4) * 0.5; B.push(x, y, z, ry); B.add('box', w, h, 2.4, 0, h / 2, 0, W[i % 5]).add('pyr', w * 1.25, 1.7, 3, 0, h + 0.85, 0, RO[i % 4]).add('cube!', 0.55, 0.6, 0.1, -w * 0.22, h * 0.58, 1.2, C('#ffc25e', 3)).add('cube!', 0.55, 0.6, 0.1, w * 0.22, h * 0.58, 1.2, C('#ffc25e', 3)); B.pop(); }
  function miniCastle(B, x, y, z, s) { // ~46 tall at s = 1
    const wall = '#5a4488', wall2 = '#483672', roof = '#7a2f8f', win = C('#ffb347', 4); B.push(x, y, z, 0, s);
    B.add('box', 26, 9, 16, 0, 4.5, 0, wall).add('box', 17, 17, 12, 0, 8.5, -1, wall2).add('box', 10, 26, 9, 0, 13, -2, wall);
    for (let i = -6; i <= 6; i++) B.add('cube', 1.2, 1.4, 1.2, i * 2, 9.6, 7.6, wall2);
    const tw = (X, Z, r, h, c) => { B.add('cyl', r * 2, h, r * 2, X, h / 2, Z, c).add('cyl', r * 2.5, 1.2, r * 2.5, X, h, Z, wall2).add('cone', r * 2.9, r * 4.2, r * 2.9, X, h + 0.6 + r * 2.1, Z, roof).add('ball!', 0.7, 0.7, 0.7, X, h + 0.8 + r * 4.2, Z, C('#ff7ad6', 4)); for (let k = 0; k < 3; k++) B.add('cube!', 0.7, 1.5, 0.3, X, h - 3 - k * 4.2, Z + r, win); };
    tw(-13, 7, 2.3, 15, wall); tw(13, 7, 2.3, 15, wall); tw(-9, -4, 2.4, 25, wall2); tw(9.5, -4, 2.4, 22, wall2); tw(-4.4, 1, 1.5, 31, wall); tw(4.6, -5, 1.8, 35, wall2); tw(0, -2, 2.8, 38, wall);
    B.add('box', 6.4, 8.4, 1, 0, 4.2, 8, '#2a1d44').add('box!', 3.6, 5.8, 0.5, 0, 2.9, 8.5, C('#ff9a3d', 2.4)); [-6, 6].forEach(X => B.add('cube!', 1, 2, 0.3, X, 5.5, 8.1, win)); [-3, 0, 3].forEach(X => B.add('cube!', 0.9, 2.2, 0.3, X, 20, 2.7, win)); B.pop();
  }
  const MUSH = ['#36e0c8', '#ff6ec7', '#8f7bff', '#ffb84f'];
  function mushroom(B, x, y, z, h, i) { const c = MUSH[i % 4]; B.add('limb', h * 0.2, h, h * 0.2, x, y + h / 2, z, '#d9cbe8').add('cap~', h * 0.95, h * 0.62, h * 0.95, x, y + h * 0.82, z, C(c, 0.6)).add('cyl!', h * 0.8, 0.05, h * 0.8, x, y + h * 0.81, z, C(c, 0.75)); for (let k = 0; k < 4; k++) { const a = k * 1.7 + i; B.add('ball!', h * 0.1, h * 0.05, h * 0.1, x + Math.cos(a) * h * 0.3, y + h * 1.055, z + Math.sin(a) * h * 0.3, C('#fff2d0', 0.9)); } }
  function moonDisc(scene, x, y, z, R, k = 1.5) {
    const tex = canvasTex(512, 512, g => { const r = rng(9), gr = g.createRadialGradient(200, 200, 40, 256, 256, 256); gr.addColorStop(0, '#fffdf0'); gr.addColorStop(0.7, '#dfeaff'); gr.addColorStop(1, '#a9c4f5'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(130,150,215,${0.12 + r() * 0.16})`; const s = 14 + r() * 54; g.beginPath(); g.roundRect(r() * 480, r() * 480, s, s, s * 0.3); g.fill(); } });
    const g = new T.Group(); g.position.set(x, y, z); g.lookAt(0, y * 0.3, 60); scene.add(g);
    const d = new T.Mesh(new T.CircleGeometry(R, 64), own(new T.MeshBasicMaterial({ map: tex, fog: false, color: new T.Color(k, k, k) }))); d.userData.sky = true; g.add(d);
    const ring = new T.Mesh(new T.RingGeometry(R * 1.28, R * 1.42, 72), own(new T.MeshBasicMaterial({ fog: false, side: T.DoubleSide, transparent: true, opacity: 0.55, color: C('#ffc9a0', 1.1) }))); ring.rotation.set(1.18, 0.32, 0); ring.userData.sky = true; g.add(ring);
    const h = new T.Mesh(new T.PlaneGeometry(R * 6, R * 6), own(new T.MeshBasicMaterial({ map: glowTex(), fog: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: C('#7fa8ff', 0.3) }))); h.position.z = -1; h.userData.sky = true; g.add(h); return g;
  }

  // =====================================================================================================
  // PLAZA
  // =====================================================================================================
  function plazaTex() {
    return canvasTex(2048, 2048, (g, S) => {
      const r = rng(31), c = S / 2; g.fillStyle = '#3c3560'; g.fillRect(0, 0, S, S);
      const pal = ['#7d74a8', '#8b80b2', '#6f689c', '#9488b4', '#857399'];
      for (let ring = 0; ring < 15; ring++) { const r0 = 150 + ring * 58, r1 = r0 + 52, n = Math.round(r0 * 6.28 / 92), gold = ring === 4 || ring === 10;
        for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832 + ring * 0.13, a1 = a0 + 6.2832 / n - 5 / r0; g.fillStyle = gold ? ['#d8a860', '#c99550'][i % 2] : pal[Math.floor(r() * 5)]; g.beginPath(); g.arc(c, c, r1, a0, a1); g.arc(c, c, r0, a1, a0, true); g.closePath(); g.fill(); g.fillStyle = `rgba(255,255,255,${r() * 0.07})`; g.fill(); } }
      g.fillStyle = '#2f2a55'; g.beginPath(); g.arc(c, c, 146, 0, 7); g.fill();
      for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + k * Math.PI / 8, R = k ? 92 : 138; g.fillStyle = k ? '#ff8fd6' : i % 2 ? '#e6b769' : '#f4cf86'; g.beginPath(); g.moveTo(c + Math.cos(a) * R, c + Math.sin(a) * R); g.lineTo(c + Math.cos(a + 0.4) * 44, c + Math.sin(a + 0.4) * 44); g.lineTo(c, c); g.lineTo(c + Math.cos(a - 0.4) * 44, c + Math.sin(a - 0.4) * 44); g.fill(); }
      // chalk goodbyes left by players
      const chalk = (t, x, y, s, rot, col) => { g.save(); g.translate(c + x * S / 28, c + y * S / 28); g.rotate(rot); g.font = `900 ${s}px Nunito, sans-serif`; g.textAlign = 'center'; g.fillStyle = col; g.globalAlpha = 0.85; g.fillText(t, 0, 0); g.restore(); };
      chalk('WE WERE HERE', -4.6, 6.6, 92, -0.12, '#ffe9b8'); chalk('BEST 9 YEARS', 4.9, 8.4, 84, 0.1, '#ffc2ea'); chalk('gg everyone', 5.4, 3.4, 70, 0.2, '#b8fff2'); chalk('don\'t cry', -6.4, 2.6, 66, 0.15, '#c9d8ff');
      const heart = (x, y, s, col) => { g.save(); g.translate(c + x * S / 28, c + y * S / 28); g.scale(s, s); g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-34, -10, -18, -34, 0, -14); g.bezierCurveTo(18, -34, 34, -10, 0, 14); g.stroke(); g.restore(); };
      heart(-2.2, 8.6, 2.6, '#ff9bd0'); heart(2.3, 5.6, 2, '#ffe9b8'); heart(-8.2, 5.2, 2.2, '#b8fff2');
    });
  }
  const WALL = ['#d9825f', '#5f93c4', '#c777a8', '#d8ab55', '#5fae95', '#9a7bd0'], ROOF = ['#6b3a8a', '#a13f5c', '#2f6f8f', '#7a3f2f', '#3f4fa0', '#8a2f6f'];
  function shop(scene, B, x, z, i, name, sub) {
    const ry = Math.atan2(-x, -z), w = 6, h = 5.2 + (i % 3) * 0.8, d = 5, wc = WALL[i % 6], rc = ROOF[i % 6], tr = '#4a2f3d'; B.push(x, 0, z, ry);
    B.add('box', w, h, d, 0, h / 2, 0, wc).add('box', w + 0.3, 0.5, d + 0.3, 0, 0.25, 0, '#6a5f86').add('box', w + 0.4, 0.35, d + 0.4, 0, h * 0.56, 0, tr);
    [-1, 1].forEach(s => B.add('box', 0.35, h, 0.35, s * (w / 2 - 0.05), h / 2, d / 2, tr));
    // stacked bell roof, crooked finial, chimney
    [[1.24, 0.5, 0], [1.02, 0.8, 0.55], [0.74, 0.9, 1.3], [0.42, 1.0, 2.1]].forEach(([k, hh, y], q) => B.add('box', w * k, hh, d * k, 0, h + 0.2 + y, 0, C(rc, 1 + q * 0.22), 0, q * 0.02 * (i % 2 ? 1 : -1), 0));
    B.add('cone', 0.8, 1.3, 0.8, 0.05, h + 3.3, 0, C(rc, 2)).add('ball!', 0.4, 0.4, 0.4, 0.05, h + 4, 0, C('#ffcf7a', 3)).add('box', 0.7, 2, 0.7, w * 0.3, h + 1.8, -d * 0.2, '#7d6a80');
    // door + windows
    B.add('box', 1.5, 2.5, 0.2, -1.5, 1.45, d / 2 + 0.04, '#5a3428').add('ball!', 0.14, 0.14, 0.14, -0.95, 1.4, d / 2 + 0.2, C('#ffd27a', 2)).add('box', 2.6, 1.7, 0.2, 1.2, 1.75, d / 2 + 0.02, tr).add('cube!', 2.25, 1.35, 0.1, 1.2, 1.75, d / 2 + 0.12, C('#ffb452', 1.7)).add('box', 0.1, 1.4, 0.12, 1.2, 1.75, d / 2 + 0.16, tr);
    [0, 1, 2].forEach(k => B.add('box', 0.32, 0.4 + k * 0.12, 0.2, 0.55 + k * 0.5, 1.3 + k * 0.06, d / 2 + 0.2, ['#7a2f5a', '#2f5a7a', '#3f7a4a'][k]));
    [-1.5, 1.5].forEach(X => { B.add('box', 1.3, 1.35, 0.2, X, h * 0.79, d / 2 + 0.02, tr).add('cube!', 1.0, 1.05, 0.1, X, h * 0.79, d / 2 + 0.12, C(i % 2 === (X > 0 ? 1 : 0) ? '#ff9f45' : '#ffd58a', 1.9)).add('box', 0.08, 1.05, 0.1, X, h * 0.79, d / 2 + 0.16, tr).add('box', 1.4, 0.3, 0.5, X, h * 0.79 - 0.75, d / 2 + 0.25, '#7a4a35'); for (let k = 0; k < 4; k++) B.add('ball', 0.32, 0.32, 0.32, X - 0.45 + k * 0.3, h * 0.79 - 0.5, d / 2 + 0.3, ['#ff7ab0', '#ffe07a', '#7ae0a0'][(k + i) % 3]); });
    // striped awning
    for (let k = 0; k < 9; k++) B.add('box', 0.66, 0.09, 1.5, -2.64 + k * 0.66, h * 0.53, d / 2 + 0.68, k % 2 ? '#f6ead2' : rc, 0.42, 0, 0);
    // sign board
    B.add('box', 4.3, 1.15, 0.2, 0, h * 0.56 + 0.35, d / 2 + 0.62, tr); B.pop();
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const t = signTex([[name, 150, 118]].concat(sub ? [[sub, 60, 212]] : []), '#f7e7c4', '#4a2440', 1024, 256, 12), sg = new T.Mesh(new T.PlaneGeometry(4.1, 1.0), std({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35 })); sg.position.set(0, h * 0.56 + 0.35, d / 2 + 0.73); g.add(sg);
    return g;
  }
  function crackMesh() {
    const r = rng(1234), P = [], D = [], S = [], W = [], I = [];
    const cn = v3(0.05, Math.sin(0.76), -Math.cos(0.76)).normalize(), cu = v3(1, 0, 0), cv = cu.clone().cross(cn).negate().normalize(), at = (a, e) => cn.clone().addScaledVector(cu, a).addScaledVector(cv, cv.y > 0 ? e : -e).normalize().multiplyScalar(260);
    const line = (az, el, dir, len, wid, d0, lev) => {
      const n = Math.max(4, Math.round(len / 0.07)), st = len / n, base = P.length / 3; let a = az, e = el;
      for (let i = 0; i <= n; i++) {
        const j = (r() - 0.5) * (i % 2 ? 1.25 : 0.8), h = dir + j, na = a + Math.cos(h) * st, ne = e + Math.sin(h) * st, w = wid * (1 - 0.92 * i / n) * (0.65 + r() * 0.7), nx = -Math.sin(dir), ny = Math.cos(dir), d = d0 + i * st * 0.62;
        [-1, 1].forEach(s => { const p = at(a + nx * s * w * 4, e + ny * s * w * 4); P.push(p.x, p.y, p.z); D.push(d); S.push(s); W.push(w); });
        if (i < n) { const b = base + i * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
        if (lev < 3 && i > 0 && i < n && r() < [0.55, 0.3, 0.1][lev]) line(a, e, dir + (r() > 0.5 ? 1 : -1) * (0.55 + r() * 0.8), len * (0.25 + r() * 0.35), w * 0.6, d, lev + 1);
        a = na; e = ne;
      }
    };
    const O = [0, 0]; [0.45, 1.45, 2.5, 3.65, 4.6, 5.6].forEach((d, i) => line(O[0], O[1], d, [0.6, 0.75, 0.6, 0.55, 0.4, 0.6][i], 0.0075, 0, 0));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aD', new T.Float32BufferAttribute(D, 1)); g.setAttribute('aS', new T.Float32BufferAttribute(S, 1)); g.setIndex(I);
    const m = new T.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: 'attribute float aD, aS; varying float vD, vS; void main(){ vD = aD; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float k; varying float vD, vS; void main(){ float r = k * .62 - vD; if (r < 0.) discard; float s = abs(vS), w = .30 * smoothstep(0., .12, r) * (.35 + .65 * k); float core = 1. - smoothstep(w * .7, w + .02, s), halo = pow(1. - s, 2.6) * .55, tip = exp(-r * 60.) * (1. - s); gl_FragColor = vec4(vec3(1.) * core * 1.7 + vec3(.06, .5, .9) * halo * .45 * (1. + k) + vec3(.6, 1., 1.) * tip * 4., 1.); }' });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -900; o.visible = false; o.userData.noDelete = true; return o;
  }
  function fireworkPoints(sites, seed = 5) {
    const r = rng(seed), P = [], A = [], K = [], B = [];
    sites.forEach(([x, y, z, R, ph, col, col2], b) => { for (let i = 0; i < 120; i++) { const u = r() * 2 - 1, a = r() * 6.2832, q = Math.sqrt(1 - u * u), sp = b % 3 === 1 ? (i % 2 ? 1 : 0.55) : 0.82 + r() * 0.18, c = C(i % 3 ? col : col2, 1); for (let l = 0; l < 5; l++) { P.push(x, y, z); A.push(Math.cos(a) * q * sp * R, u * sp * R, Math.sin(a) * q * sp * R); K.push(c.r, c.g, c.b); B.push(ph, l, r()); } } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aV', new T.Float32BufferAttribute(A, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(K, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(B, 3));
    const m = new T.ShaderMaterial({ uniforms: { t: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'uniform float t; attribute vec3 aV, aC, aB; varying vec3 vC; void main(){ float P = 2.7, age = mod(t + aB.x, P), e = max(0., age - aB.y * .055); vec3 p = position + aV * (1. - exp(-2.8 * e)) - vec3(0., 1.4 * e * e, 0.); float f = (1. - smoothstep(.9, 2.1, age)) * step(.0, age - aB.y * .055); f *= mix(1., step(.4, fract(aB.z * 9. + age * 7.)), smoothstep(.8, 1.4, age)); vC = mix(vec3(1.), aC, smoothstep(0., .35, age)) * f * (.06 + .94 * smoothstep(.02, .4, age)) * (3.4 / (1. + aB.y * .9)); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp((f > .01 ? 1. : 0.) * (980. - aB.y * 130.) * (1.2 + aB.z) / -mv.z, 0., 40.); }',
      fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = max(0., 1. - d); gl_FragColor = vec4(vC * a * a * 1.6, 1.); }' });
    const o = new T.Points(g, m); o.frustumCulled = false; o.visible = false; o.userData.noDelete = true; return o;
  }
  function boardMaker(w, h, cw = 1024, ch = 384) {
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; let last = null;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), own(new T.MeshBasicMaterial({ map: tex, color: new T.Color(1.35, 1.35, 1.35) })));
    const setText = (s, small) => { s = String(s); const key = s + '|' + (small || ''); if (key === last) return; last = key; const bg = g.createLinearGradient(0, 0, 0, ch); bg.addColorStop(0, '#1a1140'); bg.addColorStop(1, '#2a1650'); g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.fillStyle = 'rgba(255,190,110,0.07)'; for (let y = 8; y < ch; y += 16) g.fillRect(0, y, cw, 6);
      g.textAlign = 'center'; g.textBaseline = 'middle'; const cap = small === undefined ? (s.length <= 2 ? '' : 'SERVER CLOSES IN') : small; let z = cap ? 210 : 330; g.font = `900 ${z}px Nunito, sans-serif`; while (g.measureText(s).width > cw - 90) { z -= 8; g.font = `900 ${z}px Nunito, sans-serif`; }
      g.shadowColor = '#ff9a3d'; g.shadowBlur = 34; g.fillStyle = '#ffd27a'; g.fillText(s, cw / 2, cap ? ch * 0.62 : ch * 0.54); g.shadowBlur = 0; if (cap) { g.font = '900 62px Nunito, sans-serif'; g.fillStyle = '#ff9bd8'; g.fillText(cap, cw / 2, 66); } tex.needsUpdate = true; };
    return { mesh: m, setText };
  }

  function plaza() {
    const s = new T.Scene(), r = rng(101); skyDome(s, { seed: 5, gain: 1.05 }); s.fog = new T.FogExp2(C('#3a4a8f'), 0.0065);
    lights(s, { hemi: 0.75, dir: 0.75, from: [-16, 34, 24], shadow: 26, gnd: '#7a4a68' });
    s.userData.del = { cell: 1.15, skyR: 75, floor: -3, debris: { n: 170, x: [-16, 16], y: [-1, 12], len: 16, size: 0.7 } };
    // ground: grass island with a round paved square
    const gr = new T.Mesh(new T.CylinderGeometry(33, 29, 3, 48), std({ color: C('#2f6b5a') })); gr.position.y = -1.56; gr.receiveShadow = true; s.add(gr);
    const pt = plazaTex(), pv = new T.Mesh(new T.CircleGeometry(14, 72), std({ map: pt, roughness: 0.62 })); pv.rotation.x = -Math.PI / 2; pv.position.y = 0.0; pv.receiveShadow = true; s.add(pv);
    const B = new Batch(), rim = 44;
    for (let i = 0; i < rim; i++) { const a = i / rim * 6.2832; B.add('box', 2.0, 0.34, 0.7, Math.cos(a) * 14.2, 0.08, Math.sin(a) * 14.2, i % 2 ? '#a79bc8' : '#8f84b6', 0, Math.PI / 2 - a, 0); }
    // path to the bridge and front path
    for (let i = 0; i < 40; i++) B.add('box', 1.2 + r(), 0.12, 0.9 + r() * 0.5, (r() - 0.5) * 3.4, 0.0, (i % 2 ? 15 + i * 0.42 : -15 - i * 0.42), ['#8b80b2', '#7d74a8', '#c9a368'][i % 3], 0, r() * 0.4, 0);
    // ---- fountain + crystal tree ----
    B.push(0, 0, -9); for (let q = 0; q < 2; q++) for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, R = q ? 3.7 : 4.5; B.add('box', q ? 0.88 : 1.06, q ? 0.95 : 0.42, 0.62, Math.cos(a) * R, q ? 0.48 : 0.21, Math.sin(a) * R, ['#b3a6d6', '#a094c8', '#c4b4e0'][i % 3], 0, Math.PI / 2 - a, 0); }
    crystalTree(B, r); B.pop();
    const water = new T.Mesh(new T.CircleGeometry(3.5, 40), std({ color: C('#1fb8c9'), emissive: C('#12a0c0'), emissiveIntensity: 0.9, roughness: 0.15 })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.7, -9); s.add(water);
    // ---- shops ----
    const SHOPS = [[-7.6, -20.5, 'POTIONS', 'EVERYTHING MUST GO'], [7.6, -20.5, 'OLD MAPS', 'ALL ROADS LEAD BACK'], [-14.8, -12.5, 'HAT HUT', 'LAST HATS EVER'], [14.8, -12.5, 'SLEEPY INN', 'ROOMS: FOREVER'], [-18.2, -3, 'BREAD +5 HP', ''], [18.2, -3, 'PET RENTAL', 'PLEASE TAKE ONE HOME'], [-17.5, 7, 'SWORDS & SOUP', ''], [17.5, 7, 'LOST & FOUND', 'MOSTLY LOST'], [-10.5, 17.5, 'POST OFFICE', 'LAST LETTERS TODAY'], [10.5, 17.5, 'SNAIL RACES', 'FINAL LAP TONIGHT']];
    s.userData.shops = SHOPS.map(([x, z, n, u], i) => shop(s, B, x, z, i, n, u));
    // ---- lamp posts, lantern strings, bunting ----
    const posts = [[-9.5, -4.5], [9.5, -4.5], [-11.6, 3.8], [11.6, 3.8], [-8.4, 10.6], [8.4, 10.6]].map(([x, z]) => { B.add('box', 0.32, 7.2, 0.32, x, 3.6, z, '#54407f').add('box', 0.9, 0.4, 0.9, x, 0.2, z, '#8f84b6').add('box', 0.62, 0.16, 0.62, x, 7.25, z, '#d8a860').add('crystal!', 0.6, 0.75, 0.6, x, 7.75, z, C('#ffbf5f', 3.2)); return v3(x, 7.0, z); });
    const hub = v3(0, 8.6, -7.4), lan = (a, b, n, drop, j = 0) => { cord(B, a, b, n * 2, drop, 0.02, '#3a2c50'); sag(a, b, n, drop, (p, i) => { if (!i || i === n) return; const c = ['#ffb347', '#ff8a5c', '#ffd27a', '#ff7ab8'][(i + j) % 4]; B.add('box!', 0.34, 0.44, 0.34, p.x, p.y - 0.34, p.z, C(c, 2.3)).add('box', 0.4, 0.08, 0.4, p.x, p.y - 0.1, p.z, '#6b3f4a').add('box', 0.4, 0.08, 0.4, p.x, p.y - 0.58, p.z, '#6b3f4a'); }); };
    posts.forEach((p, i) => { if (i < 4) lan(p, hub, i < 2 ? 7 : 10, 1.1, i); }); lan(posts[0], posts[2], 6, 0.9); lan(posts[1], posts[3], 6, 0.9, 2); lan(posts[2], posts[4], 6, 0.9, 1); lan(posts[3], posts[5], 6, 0.9, 3);
    // ---- countdown board hung from the tree ----
    const bd = boardMaker(4.7, 1.76), BG = new T.Group(); BG.position.set(0, 6.2, -4.9); s.add(BG); BG.add(bd.mesh); bd.mesh.position.z = 0.17; bd.setText('00:10:00');
    B.push(0, 6.2, -4.9, 0, 0.785); B.add('box', 6.5, 2.75, 0.3, 0, 0, 0, '#c98f45').add('box', 6.9, 0.35, 0.5, 0, 1.45, 0, '#6a4fa0').add('box', 6.9, 0.35, 0.5, 0, -1.45, 0, '#6a4fa0').add('crystal~', 0.8, 1.2, 0.6, 0, 1.95, 0, C('#ff6ec7', 1.3)); [-1, 1].forEach(k => B.add('crystal~', 0.5, 0.8, 0.5, k * 3.4, 0, 0, C('#ff6ec7', 1.3)).add('box', 0.36, 7.6, 0.36, k * 3.05, -4.1, -0.15, '#54407f').add('box', 1, 0.5, 1, k * 3.05, -7.7, -0.15, '#8f84b6')); B.pop();
    // ---- farewell banners ----
    const cloth = (tex, w, h, x, y, z, ry) => { const g = new T.PlaneGeometry(w, h, 18, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w; p.setZ(i, Math.sin(u * 9) * 0.14); p.setY(i, p.getY(i) - (1 - 4 * u * u) * 0.45); } g.computeVertexNormals(); const m = new T.Mesh(g, std({ map: tex, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.22 })); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; s.add(m); return m; };
    const b1 = signTex([['THANK YOU FOR 9 YEARS', 106, 118, '#7a2f8f']], '#fff0d2', '#e0913f', 1500, 224, 12), b2 = signTex([['GOODBYE,', 150, 130, '#fff3d6'], ['LUMENVALE', 150, 290, '#ffd98a']], '#a8357a', '#ffc46b', 1000, 420, 14), b3 = signTex([['SEE YOU SOMEWHERE', 124, 110, '#fff3d6']], '#25758f', '#ffc46b', 1400, 220, 12), b4 = signTex([['ONE LAST', 150, 130, '#fff3d6'], ['NIGHT', 170, 290, '#ffd98a']], '#25758f', '#ffc46b', 1000, 420, 14);
    s.userData.banners = [cloth(b1, 4.7, 0.72, 0, 4.55, -4.75, 0), cloth(b2, 2.3, 0.97, -4.15, 6.0, -4.2, 0.12), cloth(b4, 2.3, 0.97, 4.15, 6.0, -4.2, -0.12), cloth(b3, 5.4, 0.9, 10.7, 5.2, -0.4, -1.2)];
    // ---- candles: rings on the fountain steps and little shrines ----
    const cand = [], candle = (x, y, z, k = 1) => { const h = (0.18 + r() * 0.3) * k; B.add('cyl', 0.15 * k, h, 0.15 * k, x, y + h / 2, z, ['#fff0d8', '#ffd9e8', '#e4dcff'][Math.floor(r() * 3)]).add('ball!', 0.1 * k, 0.2 * k, 0.1 * k, x, y + h + 0.1 * k, z, C('#ffb04a', 5)); cand.push([x, y + h + 0.1, z]); };
    for (let i = 0; i < 46; i++) { const a = 0.15 + i / 46 * 2.85 + (r() - 0.5) * 0.05, R = 4.4 + (r() - 0.5) * 0.35; candle(Math.cos(a) * R, 0.42, -9 + Math.sin(a) * R); }
    [[-5.6, -5.2], [5.7, -5.0], [-9.9, 1.2], [9.8, 0.8], [-3.6, -3.9], [3.5, -3.8]].forEach(([x, z], q) => { for (let i = 0; i < 8; i++) { const a = r() * 6.28, R = 0.25 + r() * 0.65; candle(x + Math.cos(a) * R, 0, z + Math.sin(a) * R, 1.15); } if (q < 4) { B.add('box', 0.9, 1.1, 0.1, x, 0.62, z - 0.5, '#8a5a3a', -0.16, q, 0); for (let i = 0; i < 6; i++) B.add('ball', 0.26, 0.2, 0.26, x + (r() - 0.5) * 1.8, 0.1, z + (r() - 0.5) * 1.4, ['#ff7ab0', '#ffe07a', '#a07aff', '#7ae0d0'][i % 4]); } });
    const flameGlow = new T.BufferGeometry(); flameGlow.setAttribute('position', new T.Float32BufferAttribute([].concat(...cand), 3)); s.add(new T.Points(flameGlow, own(new T.PointsMaterial({ map: glowTex(), color: C('#ff9a3d', 0.75), size: 1.15, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))));
    // ---- balloons ----
    const BC = ['#ff5a7a', '#ffc845', '#4fd0ff', '#a070ff', '#5fe08a', '#ff8fd0'], bal = [];
    const bunch = (x, y, z, n, k = 1) => { for (let i = 0; i < n; i++) { const p = v3(x + (r() - 0.5) * 1.7 * k, y + (r() - 0.5) * 1.5 * k, z + (r() - 0.5) * 1.7 * k); bal.push([p, 0.85 * k * (0.85 + r() * 0.3), BC[Math.floor(r() * 6)], r() * 6.28]); B.beam('cyl', v3(x, 0.3, z), p.clone().setY(p.y - 0.5 * k), 0.012, '#d8d0ea'); } B.add('box', 0.45, 0.4, 0.45, x, 0.2, z, '#d8a860').add('box', 0.5, 0.1, 0.12, x, 0.42, z, '#ff7ab0').add('box', 0.12, 0.1, 0.5, x, 0.42, z, '#ff7ab0'); };
    bunch(-4.7, 4.5, -3.4, 6, 0.8); bunch(4.8, 4.6, -3.2, 6, 0.8); bunch(-10.4, 4.5, 6.6, 6); bunch(10.4, 4.5, 6.4, 6);
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, R = 7 + r() * 22; bal.push([v3(Math.cos(a) * R, 11 + r() * 20, -8 + Math.sin(a) * R), 0.9 + r() * 0.3, BC[i % 6], r() * 6.28]); }
    const bm = new T.InstancedMesh(new T.SphereGeometry(0.5, 18, 12), selfLit(0.22, { roughness: 0.22 }), bal.length); bal.forEach((b, i) => bm.setColorAt(i, C(b[2]))); bm.frustumCulled = false; bm.castShadow = true; s.add(bm);
    // ---- small stories ----
    B.push(-4.7, 0, -1.6, 0.35); B.add('cyl', 1.7, 0.1, 1.7, 0, 0.95, 0, '#8a5a3a').add('cyl', 0.24, 0.95, 0.24, 0, 0.47, 0, '#6a4030').add('cyl', 1.2, 0.36, 1.2, 0, 1.18, 0, '#fff0e0').add('cyl', 1.24, 0.12, 1.24, 0, 1.34, 0, '#ff8fc0').add('cyl', 0.8, 0.32, 0.8, 0, 1.54, 0, '#fff0e0').add('cyl', 0.84, 0.1, 0.84, 0, 1.68, 0, '#ff8fc0'); // the birthday cake nobody finished
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, R = i % 2 ? 0.3 : 0.14; B.add('cyl', 0.05, 0.26, 0.05, Math.cos(a) * R, 1.84, Math.sin(a) * R, BC[i % 6]).add('ball!', 0.07, 0.12, 0.07, Math.cos(a) * R, 2.02, Math.sin(a) * R, C('#ffb04a', 5)); } B.pop();
    [[-8.9, -1.9, 1.1], [8.9, -1.6, -1.1], [-9.4, 7.4, 1.9], [9.4, 7.6, -1.9]].forEach(([x, z, a], q) => { B.push(x, 0, z, a); B.add('box', 2.5, 0.16, 0.8, 0, 0.72, 0, '#a5673f').add('box', 2.5, 0.5, 0.14, 0, 1.2, -0.38, '#a5673f').add('box', 0.18, 0.72, 0.7, -1, 0.36, 0, '#54407f').add('box', 0.18, 0.72, 0.7, 1, 0.36, 0, '#54407f'); // benches; a plush waits on two of them
      if (q % 2 === 0) B.add('box', 0.5, 0.55, 0.4, 0.5, 1.07, 0, '#e8b98a').add('box', 0.46, 0.42, 0.4, 0.5, 1.5, 0.03, '#f0c898').add('ball', 0.18, 0.18, 0.1, 0.33, 1.72, 0, '#e8b98a').add('ball', 0.18, 0.18, 0.1, 0.67, 1.72, 0, '#e8b98a').add('ball', 0.06, 0.07, 0.04, 0.42, 1.54, 0.24, '#20161c').add('ball', 0.06, 0.07, 0.04, 0.58, 1.54, 0.24, '#20161c'); else B.add('box', 0.5, 0.36, 0.36, 0.4, 0.98, 0, '#5fae95').add('box!', 0.12, 0.38, 0.38, 0.4, 0.98, 0, C('#ffd27a', 1.1)); B.pop(); });
    // message wall full of pinned notes
    B.push(6.2, 0, -1.3, -0.5); B.add('box', 0.2, 3, 0.2, -1.6, 1.5, 0, '#6a4030').add('box', 0.2, 3, 0.2, 1.6, 1.5, 0, '#6a4030').add('box', 3.5, 0.25, 0.7, 0, 3.05, 0, '#a13f5c'); B.pop();
    const nt = canvasTex(1024, 640, g => { g.fillStyle = '#9a6a42'; g.fillRect(0, 0, 1024, 640); const N = ['thank you', 'miss u all', 'met my best friend here', 'level 99!!', '9 yrs <3', 'bye Tuto', 'who has my sword', 'see u IRL', 'last login', 'i never beat the boss', 'good night', 'BRB (forever)', 'still here', 'was fun', 'one more game?']; N.forEach((t, i) => { const x = 105 + (i % 5) * 204, y = 108 + Math.floor(i / 5) * 208; g.save(); g.translate(x + r() * 16 - 8, y + r() * 16 - 8); g.rotate((r() - 0.5) * 0.22); g.fillStyle = ['#fff3c4', '#ffd0e4', '#c8f4ea', '#dcd6ff'][i % 4]; g.fillRect(-88, -84, 176, 168); g.fillStyle = '#d8434f'; g.beginPath(); g.arc(0, -72, 9, 0, 7); g.fill(); g.fillStyle = '#3a2a4a'; g.textAlign = 'center'; const ws = t.split(' '), L = []; let l = ''; ws.forEach(q => { if ((l + ' ' + q).length > 9 && l) { L.push(l); l = q; } else l = l ? l + ' ' + q : q; }); L.push(l); g.font = '900 34px Nunito, sans-serif'; L.forEach((q, k) => g.fillText(q, 0, 12 + (k - (L.length - 1) / 2) * 38, 164)); g.restore(); }); });
    const nb = new T.Mesh(new T.PlaneGeometry(3.1, 1.95), std({ map: nt, emissive: '#ffffff', emissiveMap: nt, emissiveIntensity: 0.25, side: T.DoubleSide })); nb.position.set(6.2, 1.95, -1.3); nb.rotation.y = -0.5; s.add(nb); s.userData.notes = nb;
    // confetti, dropped hats and swords, trees and tufts outside the square
    for (let i = 0; i < 260; i++) { const a = r() * 6.28, R = 2 + Math.sqrt(r()) * 11.6; B.add('cube', 0.16, 0.012, 0.1, Math.cos(a) * R, 0.02, Math.sin(a) * R, BC[i % 6], 0, r() * 3, 0); }
    [[-6.8, 5.2], [7.4, 4.8], [-3.1, -2.6]].forEach(([x, z], i) => B.add('cone', 0.7, 0.9, 0.7, x, 0.3, z, BC[i + 2], 1.3, i, 0).add('cyl', 1.1, 0.06, 1.1, x, 0.24, z + 0.25, BC[i + 2], 1.3, i, 0));
    B.push(8.2, 0, 2.6, 0.7); B.add('box', 0.16, 1.7, 0.05, 0, 0.95, 0, '#c8d8f0', 0.12, 0, 0.1).add('box', 0.6, 0.12, 0.14, -0.08, 1.75, -0.1, '#d8a860', 0.12, 0, 0.1).add('box', 0.12, 0.42, 0.12, -0.1, 2.0, -0.12, '#6a4030', 0.12, 0, 0.1); B.pop();
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28 + 0.12, R = 25 + (i % 3) * 2.4; if (Math.abs(Math.cos(a) * R) < 3.5) continue; const x = Math.cos(a) * R, z = Math.sin(a) * R, k = 1 + r() * 0.7; B.add('box', 0.7 * k, 3 * k, 0.7 * k, x, 1.5 * k, z, '#54407f').add('box', 3.6 * k, 1.8 * k, 3.6 * k, x, 3.6 * k, z, '#2f8a78', 0, r(), 0).add('box', 2.6 * k, 1.5 * k, 2.6 * k, x, 5.0 * k, z, '#3fa588', 0, r(), 0).add('box', 1.5 * k, 1.2 * k, 1.5 * k, x, 6.1 * k, z, '#58bf98', 0, r(), 0); }
    const inst = B.finish(s, { self: 0.75 }); if (inst['box!']) inst['box!'].userData.k = 1;
    // ---- far floating islands + castle in the sky ----
    const F = new Batch(); [[-26, 24, -78, 9], [30, 34, -96, 11], [-52, 12, -60, 10], [56, 16, -58, 11], [-14, 46, -120, 9], [44, 10, 40, 12], [-46, 16, 46, 12]].forEach(([x, y, z, R], i) => { const t = island(F, x, y, z, R, { depth: R * 1.1 }); if (i < 5) { miniHouse(F, x - 2, t(x - 2, z + 2), z + 2, 0.3, i); miniHouse(F, x + 3, t(x + 3, z), z, -0.3, i + 2); mushroom(F, x - 5, t(x - 5, z), z, 4, i); } });
    F.finish(s, { shadow: false }); waterfall(s, -24, 23.5, -69.5, 3, 34); waterfall(s, 33, 33.5, -85.6, 3.4, 44); cloudSea(s, -26, { n: 60, box: [-120, 120, -150, 110], size: 14 });
    // ---- lights ----
    const pl = (c, i, d, x, y, z) => { const l = new T.PointLight(C(c), i, d, 1.6); l.position.set(x, y, z); s.add(l); return l; };
    const TL = 1.5, WL = 1.9, treeLight = pl('#ff6ad0', TL, 26, 0, 8.4, -4.2), warmL = pl('#ffae5a', WL, 24, -8, 5.4, -1), warmR = pl('#ffae5a', WL, 24, 8, 5.4, -1), key = pl('#ffd0a0', 0.9, 24, 0, 6.5, 13);
    glow(s, 0, 10, -9.5, 24, '#c03aa0', 0.14);
    // ---- petals drifting from the tree ----
    const PN = 90, pet = new T.InstancedMesh(new T.PlaneGeometry(0.2, 0.13), own(new T.MeshBasicMaterial({ color: C('#ff8fdc', 1.5), side: T.DoubleSide })), PN); pet.frustumCulled = false; s.add(pet);
    const fw = fireworkPoints([[-12, 40, -58, 12, 0, '#ffc04a', '#fff0c0'], [11, 44, -62, 13, 0.7, '#ff5ab0', '#ffd0f0'], [0, 62, -60, 17, 1.35, '#4fe0ff', '#d0ffff'], [-15, 66, -58, 13, 1.9, '#a070ff', '#ff9be0'], [15, 70, -62, 14, 2.3, '#7aff9a', '#ffffb0'], [1, 46, -66, 11, 0.35, '#ff7a45', '#ffe09a'], [-32, 42, -44, 11, 1.1, '#4fe0ff', '#ffffff'], [33, 42, -44, 11, 1.65, '#ffc04a', '#ff8a5a']]); s.add(fw);
    const cr = crackMesh(); s.add(cr); let ck = 0;
    const update = t => {
      bal.forEach(([p, k, , ph], i) => { const up = i > 25 ? ((t * 0.25) % 6) : 0; dO.position.set(p.x + Math.sin(t * 0.7 + ph) * 0.09, p.y + up + Math.sin(t * 1.1 + ph) * 0.08, p.z + Math.cos(t * 0.6 + ph) * 0.09); dO.rotation.set(0, 0, Math.sin(t * 0.8 + ph) * 0.08); dO.scale.set(k, k * 1.2, k); dO.updateMatrix(); bm.setMatrixAt(i, dO.matrix); }); bm.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < PN; i++) { const f = fr(hs(i, 1) + t * (0.045 + hs(i, 2) * 0.03)), a = hs(i, 3) * 6.28 + t * 0.12, R = 1.5 + hs(i, 4) * 7 + f * 2; dO.position.set(Math.cos(a) * R + Math.sin(t + i) * 0.3, 12.5 * (1 - f) + 0.05, -9 + Math.sin(a) * R); dO.rotation.set(t * (1 + hs(i, 5)) + i, t * 0.7 + i, i); dO.scale.setScalar(1); dO.updateMatrix(); pet.setMatrixAt(i, dO.matrix); } pet.instanceMatrix.needsUpdate = true;
      const fl = 1 + 0.05 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 13.7); warmL.intensity = WL * fl; warmR.intensity = WL * (2 - fl); treeLight.intensity = TL * (1 + 0.08 * Math.sin(t * 1.4)); (s.userData.falls || []).forEach(q => { q.offset.y = fr(t * 0.35); });
    };
    Object.assign(s.userData, { dust: '#ffd9b0', dustA: 0.6, board: { group: BG, mesh: bd.mesh, setText: bd.setText }, update, tree: { x: 0, y: 9, z: -9 }, treeLight, warmL, warmR, key, water, crackMesh: cr, fireworksMesh: fw,
      fireworks: t => { fw.visible = t !== null && t !== undefined && t !== false; if (fw.visible) fw.material.uniforms.t.value = t + 10; },
      crack: k => { ck = cl(k); cr.visible = ck > 0; cr.material.uniforms.k.value = ck; } });
    update(0); setDelete(s, Infinity); return s;
  }

  // ---------- plank bridge between two points (small scale, used in the vista) ----------
  function miniBridge(B, a, b, w, drop) {
    const n = Math.round(a.distanceTo(b) / 0.9), ry = Math.atan2(b.x - a.x, b.z - a.z), sx = Math.cos(ry) * w / 2, sz = -Math.sin(ry) * w / 2;
    sag(a, b, n, drop, (p, i) => { B.add('cube', w, 0.18, 0.7, p.x, p.y, p.z, ['#a8764a', '#8f5f3c', '#ba8a58'][i % 3], 0, ry, 0); if (i % 5 === 0) [-1, 1].forEach(s => { B.add('cube', 0.16, 1.2, 0.16, p.x + sx * s, p.y + 0.6, p.z + sz * s, '#5a3a5a').add('ball!', 0.42, 0.42, 0.42, p.x + sx * s, p.y + 1.4, p.z + sz * s, C('#ffb347', 4)); }); });
  }

  // =====================================================================================================
  // VISTA — the whole world, from the village at the bottom of the frame up to the castle in front of the moon
  // =====================================================================================================
  function vista() {
    const s = new T.Scene(), r = rng(202); skyDome(s, { seed: 8, gain: 1.05, stars: 1800 }); s.fog = new T.FogExp2(C('#5a6fc0'), 0.0032);
    lights(s, { hemi: 0.95, dir: 1.6, from: [-60, 70, 30], gnd: '#7a5a90' });
    s.userData.del = { cell: 3.4, band: 7, jitter: 3.4, skyR: 170, floor: -30, debris: { n: 260, x: [-30, 30], y: [-22, 22], len: 46, size: 2.2 } };
    moonDisc(s, 22, 118, -290, 40, 0.95);
    const B = new Batch();
    // village
    const vt = island(B, 0, 0, 0, 21, { depth: 24, hill: (x, z, q) => (q > 0.75 ? -0.8 : 0), rough: 0.5, colour: (x, z) => { const d = Math.hypot(x, z); return d < 6.5 ? (d > 4.4 ? '#d8a860' : '#8b80b2') : Math.abs(x) < 1.6 ? '#b9a0c8' : ['#3f8f63', '#4fa56a', '#2f7a63'][Math.floor(hs(x, z) * 3)]; } });
    B.push(0, 0.3, 0, 0, 0.78); crystalTree(B, r, false); B.pop();
    for (let i = 0; i < 17; i++) { const a = i / 17 * 6.28 + 0.2, R = i % 2 ? 9.6 : 13.6, x = Math.cos(a) * R, z = Math.sin(a) * R; if (Math.abs(x) < 2.6) continue; miniHouse(B, x, vt(x, z), z, Math.atan2(-x, -z), i); }
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, R = 15.5 + r() * 3, x = Math.cos(a) * R, z = Math.sin(a) * R, k = 0.8 + r() * 0.7; if (Math.abs(x) < 2.6) continue; const y = vt(x, z); B.add('cube', 0.4, 1.2 * k, 0.4, x, y + 0.6 * k, z, '#54407f').add('box', 1.8 * k, 1.6 * k, 1.8 * k, x, y + 1.8 * k, z, ['#2f8a78', '#3fa588', '#4fb080'][i % 3]); }
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28; B.add('ball!', 0.4, 0.4, 0.4, Math.cos(a) * 7, 2.3, Math.sin(a) * 7, C('#ffbf5f', 3.6)); }
    // forest
    const FX = -13, FY = 5, FZ = -56, ft = island(B, FX, FY, FZ, 17, { depth: 22, grass: ['#2a7f86', '#327a94', '#256a78'], rock: ['#4a4a7a', '#3f3f70', '#585088'] });
    for (let i = 0; i < 46; i++) { const a = r() * 6.28, R = Math.sqrt(r()) * 14, x = FX + Math.cos(a) * R, z = FZ + Math.sin(a) * R; mushroom(B, x, ft(x, z), z, 2.6 + r() * 5.2, i); }
    // snowy peak
    const PX = 17, PY = 11, PZ = -98, peak = (x, z, q) => Math.max(0, 1 - q) * 30 * (0.75 + 0.5 * vn(x * 0.16 + 3, z * 0.16)), pt = island(B, PX, PY, PZ, 20, { depth: 26, hill: peak, rough: 1.5, rock: ['#6a6a9a', '#7a78aa', '#5a5a8a'], colour: (x, z, h) => (h > 9 ? '#f2f6ff' : h > 5 ? '#c4d0ee' : ['#4f8f9a', '#5a9aa0'][Math.floor(hs(x, z) * 2)]) });
    for (let i = 0; i < 24; i++) { const a = r() * 6.28, R = 13.5 + r() * 4, x = PX + Math.cos(a) * R, z = PZ + Math.sin(a) * R, y = pt(x, z), k = 1.2 + r(); B.add('pyr', 2 * k, 2.6 * k, 2 * k, x, y + 1.6 * k, z, '#3f7f8a').add('pyr', 1.4 * k, 1.6 * k, 1.4 * k, x, y + 2.7 * k, z, '#e8f0ff'); }
    // castle, highest and furthest
    const KX = -7, KY = 40, KZ = -160, kt = island(B, KX, KY, KZ, 25, { depth: 40, grass: ['#4a3f80', '#54478c', '#403672'], rock: ['#43356a', '#382c5c', '#4f3f78'] });
    miniCastle(B, KX, KY + 0.6, KZ - 3, 1.12); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, x = KX + Math.cos(a) * 20, z = KZ + Math.sin(a) * 20; B.add('crystal~', 1.6, 3.4 + r() * 3, 1.6, x, kt(x, z) + 1.4, z, C('#8f4fff', 1.2), r() * 0.4, 0, r() * 0.4); }
    // stepping islands + bridges along the route
    const S1 = [[4, 14, -78, 5], [9, 25, -122, 5.5], [2, 33, -138, 4.5]]; S1.forEach(([x, y, z, R]) => { const t = island(B, x, y, z, R, { depth: 8 }); mushroom(B, x + 1.5, t(x + 1.5, z), z, 3, Math.round(x)); });
    miniBridge(B, v3(0, 0.6, -19), v3(-9, 5.6, -41), 2.6, 2.2); miniBridge(B, v3(-3, 5.6, -66), v3(3, 14.4, -76), 2.2, 0.8); miniBridge(B, v3(6, 14.4, -80), v3(12, 12, -86), 2.2, 0.8); miniBridge(B, v3(14, 14, -114), v3(9, 25.4, -119), 2.2, 0.6); miniBridge(B, v3(8, 25.4, -126), v3(3, 33.4, -135), 2.2, 0.8); miniBridge(B, v3(1, 33.4, -141), v3(-4, 40.4, -146), 2.4, 0.5);
    // the rest of the world: islands drifting on both sides
    [[-30, -4, -20, 7], [31, 3, -36, 8], [-38, 22, -98, 10], [40, 27, -140, 11], [-48, 46, -178, 12], [52, 56, -210, 12], [-27, 2, 22, 6], [27, -6, 14, 6], [-20, 64, -200, 6]].forEach(([x, y, z, R], i) => { const t = island(B, x, y, z, R, { depth: R * 1.3 }); for (let k = 0; k < 4; k++) { const X = x + (r() - 0.5) * R, Z = z + (r() - 0.5) * R; if ((i + k) % 3 === 0) miniHouse(B, X, t(X, Z), Z, r(), i + k); else if ((i + k) % 3 === 1) mushroom(B, X, t(X, Z), Z, 3 + r() * 2, i + k); else B.add('box', 2.6, 2.6, 2.6, X, t(X, Z) + 2, Z, '#3fa588').add('cube', 0.5, 1.6, 0.5, X, t(X, Z) + 0.6, Z, '#54407f'); } });
    B.finish(s, { shadow: false, self: 0.9, matte: true });
    waterfall(s, 11, 0, 17.6, 4, 26, 0.5); waterfall(s, -9.5, 0, 18.2, 3, 26, -0.35); waterfall(s, -17, 5, -40.2, 4, 30, -0.1); waterfall(s, 24, 11, -79, 4.6, 40, 0.3); waterfall(s, -14, 40, -135.5, 5.6, 66, -0.1); waterfall(s, 6, 40, -138.5, 4, 66, 0.25); waterfall(s, -37, 22, -88, 3, 44); waterfall(s, 39, 27, -129, 3.4, 50);
    cloudSea(s, -26, { n: 170, box: [-120, 120, -270, 60], size: 15 });
    const key = new T.PointLight(C('#ffb46a'), 2.2, 34, 1.5); key.position.set(0, 9, 5); s.add(key); const pink = new T.PointLight(C('#ff5ad0'), 1.8, 26, 1.5); pink.position.set(0, 12, -1); s.add(pink);
    glow(s, 0, 9, 0, 22, '#d040a8', 0.2); glow(s, FX, FY + 5, FZ, 40, '#2fb0c0', 0.3); glow(s, KX, KY + 12, KZ + 6, 70, '#a050ff', 0.28);
    // birds and lantern-lights rising from the village
    const N = 60, lp = new T.InstancedMesh(new T.BoxGeometry(0.42, 0.55, 0.42), own(new T.MeshBasicMaterial({ color: C('#ffb04a', 3.5) })), N); lp.frustumCulled = false; s.add(lp);
    const update = t => { for (let i = 0; i < N; i++) { const f = fr(hs(i, 1) + t * 0.02), a = hs(i, 2) * 6.28 + t * 0.03, R = 4 + hs(i, 3) * 16 + f * 14; dO.position.set(Math.cos(a) * R, 5 + f * 46, Math.sin(a) * R - f * 30); dO.rotation.set(0, a, 0); dO.scale.setScalar(0.6 + 0.5 * Math.sin(f * 3.14)); dO.updateMatrix(); lp.setMatrixAt(i, dO.matrix); } lp.instanceMatrix.needsUpdate = true; s.userData.falls.forEach(q => { q.offset.y = fr(t * 0.18); }); };
    Object.assign(s.userData, { dust: '#cfe6ff', dustA: 0.25, update, path: [v3(0, 1, 6), v3(0, 1, -18), v3(-9, 6, -41), v3(FX, FY + 1, FZ), v3(4, 15, -78), v3(12, 13, -87), v3(9, 26, -122), v3(2, 34, -138), v3(KX, KY + 2, KZ + 14)] });
    update(0); setDelete(s, Infinity); return s;
  }

  // =====================================================================================================
  // BRIDGE — deck y = 0, z from 10 to -40
  // =====================================================================================================
  function bridge() {
    const s = new T.Scene(), r = rng(303); skyDome(s, { seed: 13, gain: 1.05 }); s.fog = new T.FogExp2(C('#4a5fb0'), 0.006);
    lights(s, { hemi: 0.8, dir: 1.2, from: [-20, 34, 4], at: [0, 0, -14], shadow: 34, gnd: '#7a5a90' });
    s.userData.del = { cell: 0.8, band: 7, jitter: 3.6, skyR: 80, floor: -38, debris: { n: 190, x: [-4, 4], y: [-1.5, 4.5], len: 13, size: 0.55 } };
    const B = new Batch(), WC = ['#b8824f', '#9a6a40', '#c99660', '#8a5a38', '#a87548'];
    for (let i = 0; i < 71; i++) { const z = 10 - i * 0.715, w = 3.9 + (r() - 0.5) * 0.45; if (i === 23 || i === 24 || i === 47) { if (i !== 24) B.add('box', 1.5, 0.16, 0.56, i === 23 ? -1.2 : 1.2, -0.1, z, WC[i % 5], 0.1, 0.2, 0.08); else B.add('box', 1.2, 0.16, 0.56, 1.3, -0.1, z, WC[i % 5], 0, -0.1, -0.06); if (i !== 24) continue; } B.add('box', i === 24 ? 1.6 : w, 0.16, 0.6, i === 24 ? -1.1 : (r() - 0.5) * 0.2, -0.08, z, WC[Math.floor(r() * 5)], (r() - 0.5) * 0.03, (r() - 0.5) * 0.05, (r() - 0.5) * 0.02); if (i % 9 === 4) B.add('box', 1.1, 0.05, 0.5, (r() - 0.5) * 2, 0.02, z, ['#d86a7a', '#5fae95', '#d8ab55'][i % 3], 0, 0.3, 0); }
    [-1.7, 1.7].forEach(x => { B.beam('cyl', v3(x, -0.24, 11), v3(x, -0.24, -41), 0.09, '#6b4a3a'); });
    // posts, ropes, lanterns, little prayer flags
    const FL = ['#ff7a9a', '#ffd05a', '#5fd8d0', '#a585ff', '#ff9f5a'];
    for (let k = 0; k <= 10; k++) { const z = 10 - k * 5; [-1, 1].forEach(sd => { const x = sd * 2.12, big = k === 0 || k === 10; B.add('box', big ? 0.5 : 0.24, big ? 3.6 : 2.0, big ? 0.5 : 0.24, x, big ? 1.4 : 0.8, z, '#6a4a86').add('box', big ? 0.66 : 0.34, 0.14, big ? 0.66 : 0.34, x, big ? 3.2 : 1.8, z, '#d8a860'); if (big) B.add('crystal!', 0.6, 0.8, 0.6, x, 3.75, z, C('#ffbf5f', 3)); else { B.add('box!', 0.3, 0.38, 0.3, x, 2.12, z, C('#ffb347', 3)).add('box', 0.38, 0.08, 0.38, x, 2.35, z, '#5a3a5a'); }
      if (k < 10) { const a = v3(x, 1.7, z), b = v3(x, 1.7, z - 5); cord(B, a, b, 8, 0.5, 0.055, '#d9b888'); cord(B, v3(x, 0.95, z), v3(x, 0.95, z - 5), 8, 0.4, 0.04, '#c4a070'); sag(a, b, 8, 0.5, (p, i) => { if (i && i < 8) B.add('cyl', 0.04, p.y + 0.1, 0.04, x, p.y / 2 - 0.05, p.z, '#c4a070'); if (i && i < 8 && (k + (sd > 0 ? 1 : 0)) % 2 === 0) B.add('box', 0.05, 0.42, 0.34, x + sd * 0.05, p.y - 0.24, p.z, FL[i % 5], 0, 0, sd * 0.15); }); } }); }
    const sg = (lines, x, y, z, w, h, ry, bg, fg) => { const t = signTex(lines, bg, fg, 1024, Math.round(1024 * h / w), 16), m = new T.Mesh(new T.PlaneGeometry(w, h), std({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.3 })); m.position.set(x, y, z); m.rotation.y = ry; s.add(m); B.push(x, y, z, ry); B.add('box', w + 0.2, h + 0.2, 0.12, 0, 0, -0.08, '#5a3a4a'); B.pop(); };
    sg([['OLD ROPE BRIDGE', 104, 120], ['probably safe', 84, 260, '#c0457f']], -3.7, 1.75, 11.2, 2.4, 0.9, 0.35, '#f7e7c4', '#4a2440'); B.add('box', 0.18, 1.6, 0.18, -3.7, 0.6, 11.1, '#5a3a4a'); sg([['WHISPER WOODS', 116, 120], ['stay on the path', 80, 260, '#2f6f8f']], 3.9, 1.95, -41.6, 2.8, 1.05, -0.3, '#f7e7c4', '#4a2440'); B.add('box', 0.18, 1.8, 0.18, 3.9, 0.7, -41.7, '#5a3a4a');
    // near island (spawn side) and far island (the woods)
    const near = island(B, 0, -0.05, 33, 22, { depth: 24, rough: 0, cell: 2, colour: (x, z) => (Math.abs(x) < 2.1 ? '#a79bc8' : ['#3f8f63', '#4fa56a', '#2f7a63'][Math.floor(hs(x, z) * 3)]) });
    const far = island(B, 0, -0.05, -63, 22, { depth: 28, rough: 0, cell: 2, grass: ['#2a7f86', '#327a94', '#256a78'], rock: ['#4a4a7a', '#3f3f70', '#585088'], colour: (x, z) => (Math.abs(x) < 2.1 ? '#8b80b2' : ['#2a7f86', '#327a94', '#256a78'][Math.floor(hs(x, z) * 3)]) });
    [[-6, 18, 1.0], [6.5, 20, -1.0], [-9, 27, 1.2], [9.5, 29, -1.3], [-7, 37, 1.5]].forEach(([x, z, a], i) => { B.push(x, 0, z, 0, 1.5); miniHouse(B, 0, 0, 0, Math.PI + a * 0.4, i); B.pop(); });
    B.push(0, 0, 39, 0, 1.1); crystalTree(B, r, false); B.pop();
    for (let i = 0; i < 40; i++) { const sd = i % 2 ? 1 : -1, x = sd * (3.8 + r() * 14), z = -46 - r() * 30; mushroom(B, x, near(0, 33), z, 3 + r() * 9, i); }
    for (let i = 0; i < 12; i++) { const sd = i % 2 ? 1 : -1; mushroom(B, sd * (3 + r() * 3), 0, -42.5 - r() * 4, 0.7 + r() * 1.3, i); }
    // floating rocks and islands beside and under the bridge
    [[-13, -7, -8, 5], [14, -9, -20, 6], [-16, 3, -34, 5.5], [15, 6, -46, 5], [-26, 12, -70, 9], [28, 16, -86, 10], [-24, -10, 14, 7], [23, -2, 8, 6], [34, 8, -36, 8], [-36, 10, -20, 8], [-22, 14, 60, 8], [24, 16, 66, 9]].forEach(([x, y, z, R], i) => { const t = island(B, x, y, z, R, { depth: R * 1.5, cell: 1.6 }); mushroom(B, x, t(x, z), z, R * 0.7, i); B.add('box', 2, 2, 2, x + R * 0.4, t(x + R * 0.4, z) + 1.4, z, '#3fa588'); if (i % 3 === 0) miniHouse(B, x - R * 0.4, t(x - R * 0.4, z), z, 0.4, i); });
    for (let i = 0; i < 26; i++) { const x = (r() > 0.5 ? 1 : -1) * (4.5 + r() * 9), k = 0.4 + r() * 1.1; B.add('box', k * 1.3, k, k, x, -4 + r() * 9, 6 - r() * 50, ['#5a4a72', '#6b5680', '#4a3d66'][i % 3], r(), r() * 3, r()); }
    miniCastle(B, 4, 34, -165, 0.95); island(B, 4, 33.4, -165, 21, { depth: 34, grass: ['#4a3f80', '#54478c'], rock: ['#43356a', '#382c5c', '#4f3f78'] });
    B.finish(s, { self: 0.7 });
    waterfall(s, -13, -7, -2.4, 2.6, 30); waterfall(s, 14, -9, -13.2, 3, 28); waterfall(s, -15, 3, -28, 2.2, 40); waterfall(s, 28, 16, -75.6, 3.4, 60); waterfall(s, 5, 33, -143, 5, 70);
    moonDisc(s, -46, 112, -280, 26, 0.95); cloudSea(s, -34, { n: 90, box: [-120, 120, -230, 110], size: 14 });
    const pl = (c, i, d, x, y, z) => { const l = new T.PointLight(C(c), i, d, 1.6); l.position.set(x, y, z); s.add(l); return l; };
    const warm = [pl('#ffae5a', 1.5, 18, 0, 3.6, 4), pl('#ffae5a', 1.5, 18, 0, 3.6, -14), pl('#ffae5a', 1.5, 18, 0, 3.6, -32)], teal = pl('#3fe0d0', 1.6, 26, 0, 6, -48);
    glow(s, 0, 9, 38, 24, '#d040a8', 0.2); glow(s, 0, 5, -56, 40, '#2fb0c0', 0.12); glow(s, 4, 46, -158, 60, '#a050ff', 0.28);
    const update = t => { warm.forEach((l, i) => { l.intensity = 1.5 * (1 + 0.06 * Math.sin(t * 8 + i * 2)); }); s.userData.falls.forEach(q => { q.offset.y = fr(t * 0.35); }); };
    Object.assign(s.userData, { dust: '#cfe6ff', dustA: 0.6, update, warm, teal, deckWidth: 3.9 });
    update(0); setDelete(s, Infinity); return s;
  }

  window.World = Object.assign(window.World || {}, { setDelete, sealDelete: s => s.userData._del || seal(s), canvasTex, signTex, glowTex, glow, skyDome, lights, island, cloudSea, waterfall, miniHouse, miniCastle, mushroom, crystalTree, moonDisc, Batch, lin: C, plaza, vista, bridge });
})();
