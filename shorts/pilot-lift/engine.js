// The Lift That Judges You — engine. Technical core (WebGL renderer, bloom/DOF/FXAA/grade passes, camera, dust) reused as a tool; timeline + overlays are this pilot's own.
const T = THREE;
const WD = 1080, HT = 1920;
const renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, stencil: true });
renderer.setPixelRatio(1); renderer.setSize(WD, HT);
renderer.outputEncoding = T.LinearEncoding; renderer.toneMapping = T.NoToneMapping; // tone map + sRGB happen in the composite
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.localClippingEnabled = true;
document.body.insertBefore(renderer.domElement, document.body.firstChild);
const camera = new T.PerspectiveCamera(45, WD / HT, 0.05, 500);

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const eout = x => 1 - Math.pow(1 - clamp(x), 3);
const ein = x => Math.pow(clamp(x), 3);
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LV = (a, b, k) => a.clone().lerp(b, k);

// ---------- post-processing ----------
const RTO = { type: T.HalfFloatType, depthBuffer: false };
const rtS = new T.WebGLRenderTarget(WD, HT, { type: T.HalfFloatType, depthBuffer: true, stencilBuffer: true });
rtS.depthTexture = new T.DepthTexture(WD, HT); rtS.depthTexture.format = T.DepthStencilFormat; rtS.depthTexture.type = T.UnsignedInt248Type;
const QW = 270, QH = 480, rtQ0 = new T.WebGLRenderTarget(QW, QH, RTO), rtQ1 = new T.WebGLRenderTarget(QW, QH, RTO), rtQ2 = new T.WebGLRenderTarget(QW, QH, RTO);
const rtB0 = new T.WebGLRenderTarget(135, 240, RTO), rtB1 = new T.WebGLRenderTarget(135, 240, RTO);
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const shader = (fs, uniforms) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
const mDown = shader(`uniform sampler2D src; uniform vec2 px; varying vec2 vUv;
  void main(){ vec3 c = texture2D(src, vUv + px*vec2(-1.,-1.)).rgb + texture2D(src, vUv + px*vec2(1.,-1.)).rgb + texture2D(src, vUv + px*vec2(-1.,1.)).rgb + texture2D(src, vUv + px*vec2(1.,1.)).rgb; gl_FragColor = vec4(min(c*0.25, vec3(24.0)), 1.); }`, { src: { value: null }, px: { value: new T.Vector2(1.5 / WD, 1.5 / HT) } });
const mBlur = shader(`uniform sampler2D src; uniform vec2 dir; uniform float thr; varying vec2 vUv;
  vec3 s(vec2 o){ vec3 c = texture2D(src, vUv + o).rgb; return max(c - vec3(thr), vec3(0.)); }
  void main(){ vec3 c = s(vec2(0.))*0.2270; c += (s(dir*1.3846)+s(-dir*1.3846))*0.3162; c += (s(dir*3.2308)+s(-dir*3.2308))*0.0703; gl_FragColor = vec4(c,1.); }`,
  { src: { value: null }, dir: { value: new T.Vector2() }, thr: { value: 0 } });
const VSC = 'uniform float flip; varying vec2 vUv; void main(){ vUv = vec2(mix(uv.x, 1.0 - uv.x, flip), uv.y); gl_Position = vec4(position.xy, 0.0, 1.0); }';
const mComp = new T.ShaderMaterial({ vertexShader: VSC, depthTest: false, depthWrite: false, fragmentShader: `
  uniform sampler2D tS, tD, tBlur, tBloom; uniform vec2 res; uniform float near, far, focus, aper, bloomK, expo, time, vig, grain, sat, contr, fade, ca;
  uniform vec3 lift, gain; varying vec2 vUv;
  vec3 RRT(vec3 v){ vec3 a = v*(v+0.0245786)-0.000090537; vec3 b = v*(0.983729*v+0.4329510)+0.238081; return a/b; }
  vec3 aces(vec3 c){ const mat3 I = mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));
    const mat3 O = mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602));
    c *= expo/0.6; c = I*c; c = RRT(c); c = O*c; return clamp(c,0.,1.); }
  vec3 srgb(vec3 c){ return mix(pow(c, vec3(0.41666))*1.055-0.055, c*12.92, step(c, vec3(0.0031308))); }
  vec3 D(vec2 uv){ return srgb(aces(texture2D(tS, uv).rgb)); }
  float L(vec3 c){ return dot(c, vec3(0.299,0.587,0.114)); }
  float vz(float d){ float z = d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*17.13)*43758.5453); }
  void main(){
    vec2 px = 1./res;
    vec3 M = D(vUv), NW = D(vUv+px*vec2(-1.,1.)), NE = D(vUv+px*vec2(1.,1.)), SW = D(vUv+px*vec2(-1.,-1.)), SE = D(vUv+px*vec2(1.,-1.));
    float lM=L(M), lNW=L(NW), lNE=L(NE), lSW=L(SW), lSE=L(SE);
    float lMin = min(lM, min(min(lNW,lNE), min(lSW,lSE))), lMax = max(lM, max(max(lNW,lNE), max(lSW,lSE)));
    vec2 dir = vec2(-((lNW+lNE)-(lSW+lSE)), ((lNW+lSW)-(lNE+lSE)));
    float red = max((lNW+lNE+lSW+lSE)*0.03125, 1./128.); float rc = 1./(min(abs(dir.x),abs(dir.y))+red);
    dir = clamp(dir*rc, vec2(-8.), vec2(8.))*px;
    vec3 A = 0.5*(D(vUv+dir*(1./3.-.5)) + D(vUv+dir*(2./3.-.5)));
    vec3 B = A*0.5 + 0.25*(D(vUv+dir*-.5) + D(vUv+dir*.5));
    float lB = L(B); vec3 c = (lB < lMin || lB > lMax) ? A : B;
    if (lMax - lMin < 0.03) c = M;
    // depth of field (blur from quarter-res copy)
    float z = vz(texture2D(tD, vUv).r);
    float coc = clamp(abs(z - focus) / max(focus, 0.3) * aper, 0., 1.);
    coc = smoothstep(0.05, 0.85, coc);
    c = mix(c, srgb(aces(texture2D(tBlur, vUv).rgb)), coc);
    // bloom
    vec3 bl = texture2D(tBloom, vUv).rgb * bloomK; float bm = max(bl.r, max(bl.g, bl.b)); bl *= 1. / (1. + bm); c = 1. - (1. - c) * (1. - clamp(bl, 0., 1.) * 0.8);
    // chromatic edge
    vec2 cd = (vUv-0.5); float r2 = dot(cd, cd);
    if (ca > 0.) { c.r = mix(c.r, D(vUv - cd*ca*0.012).r, clamp(r2*3.,0.,1.)); c.b = mix(c.b, D(vUv + cd*ca*0.012).b, clamp(r2*3.,0.,1.)); }
    // grade
    c = c*gain + lift*(1.-c);
    c = (c-0.5)*contr+0.5; float g = L(c); c = mix(vec3(g), c, sat);
    c *= 1. - vig*smoothstep(0.12, 0.62, r2*1.6);
    c += (h(vUv*res)-0.5)*grain;
    c *= 1.-fade;
    gl_FragColor = vec4(clamp(c,0.,1.), 1.);
  }`, uniforms: { tS: { value: rtS.texture }, tD: { value: rtS.depthTexture }, tBlur: { value: rtQ2.texture }, tBloom: { value: rtB0.texture }, res: { value: new T.Vector2(WD, HT) },
  near: { value: 0.05 }, far: { value: 500 }, focus: { value: 5 }, aper: { value: 0.6 }, bloomK: { value: 1 }, expo: { value: 1 }, time: { value: 0 }, vig: { value: 0.5 }, grain: { value: 0.05 },
  sat: { value: 1.08 }, contr: { value: 1.06 }, fade: { value: 0 }, ca: { value: 1 }, lift: { value: new T.Vector3(0.02, 0.025, 0.05) }, gain: { value: new T.Vector3(1, 1, 1) }, flip: { value: 0 } } });
const fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsScene = new T.Scene(), fsQuad = new T.Mesh(new T.PlaneGeometry(2, 2)); fsScene.add(fsQuad);
function pass(m, target) { fsQuad.material = m; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); }
const GRADE0 = { flip: 0, focus: null, aper: 0.35, bloom: 0.38, thr: 1.15, expo: 1.06, vig: 0.28, grain: 0.03, sat: 1.12, contr: 1.04, fade: 0, ca: 0.4, lift: [0.03, 0.02, 0.02], gain: [1, 1, 1] };
let G = {};
function grade(o) { Object.assign(G, o); }
function renderScene(scene, t) {
  renderer.setRenderTarget(rtS); renderer.clear(true, true, true); renderer.render(scene, camera);
  mDown.uniforms.src.value = rtS.texture; pass(mDown, rtQ0);
  mBlur.uniforms.thr.value = 0; mBlur.uniforms.src.value = rtQ0.texture; mBlur.uniforms.dir.value.set(1.6 / QW, 0); pass(mBlur, rtQ1);
  mBlur.uniforms.src.value = rtQ1.texture; mBlur.uniforms.dir.value.set(0, 1.6 / QH); pass(mBlur, rtQ2);
  mBlur.uniforms.thr.value = G.thr; mBlur.uniforms.src.value = rtQ2.texture; mBlur.uniforms.dir.value.set(3.0 / 135, 0); pass(mBlur, rtB1);
  mBlur.uniforms.thr.value = 0; mBlur.uniforms.src.value = rtB1.texture; mBlur.uniforms.dir.value.set(0, 3.0 / 240); pass(mBlur, rtB0);
  const u = mComp.uniforms;
  u.near.value = camera.near; u.far.value = camera.far; u.focus.value = G.focus; u.aper.value = G.aper; u.bloomK.value = G.bloom; u.expo.value = G.expo;
  u.time.value = t % 10; u.vig.value = G.vig; u.grain.value = G.grain; u.sat.value = G.sat; u.contr.value = G.contr; u.fade.value = G.fade; u.ca.value = G.ca;
  u.lift.value.set(...G.lift); u.gain.value.set(...G.gain); u.flip.value = G.flip;
  pass(mComp, null);
}

// ---------- camera ----------
function cam(pos, look, fov = 40, o = {}) {
  const sh = o.shake === undefined ? 0.008 : o.shake, t = o.t || 0;
  camera.up.copy(o.up || V(0, 1, 0)); camera.position.copy(pos);
  camera.position.x += (Math.sin(t * 1.7) * 0.6 + Math.sin(t * 4.3) * 0.25) * sh * 4;
  camera.position.y += (Math.cos(t * 1.3) * 0.6 + Math.sin(t * 3.7) * 0.25) * sh * 4;
  camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); if (o.roll) camera.rotateZ(o.roll);
  G.focus = o.focus !== undefined ? o.focus : camera.position.distanceTo(look);
  if (o.aper !== undefined) G.aper = o.aper;
}

// ---------- dust motes around the camera ----------
function dotTex(soft) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(soft, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }
const N = 220, dg = new T.BufferGeometry(), dpos = new Float32Array(N * 3), dseed = [];
let _r = 3; const rnd = () => (_r = (_r * 48271) % 2147483647) / 2147483647;
for (let i = 0; i < N; i++) dseed.push([rnd() * 2 - 1, rnd() * 2 - 1, rnd(), rnd() * 7]);
dg.setAttribute('position', new T.BufferAttribute(dpos, 3));
const dust = new T.Points(dg, new T.PointsMaterial({ size: 0.028, map: dotTex(0.3), transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: '#dfe9ff', opacity: 0.8 }));
dust.renderOrder = 5; dust.frustumCulled = false;
function updDust(t, scene, tint, amt) {
  scene.add(dust); dust.material.color.set(tint || '#dfe9ff'); dust.material.opacity = amt === undefined ? 0.75 : amt;
  const f = new T.Vector3(); camera.getWorldDirection(f); const up = camera.up.clone(), right = f.clone().cross(up).normalize(), u2 = right.clone().cross(f).normalize();
  for (let i = 0; i < N; i++) { const [a, b, c, s] = dseed[i]; const depth = 0.4 + c * 3.4, w = depth * 0.62;
    const x = ((a * w + Math.sin(t * 0.3 + s) * 0.15 + t * 0.015) % w), y = (((b * w * 1.8 - t * 0.04 + Math.cos(t * 0.4 + s) * 0.1) % (w * 1.8)) + w * 1.8) % (w * 1.8) - w * 0.9;
    const p = camera.position.clone().addScaledVector(f, depth).addScaledVector(right, x).addScaledVector(u2, y); dpos.set([p.x, p.y, p.z], i * 3); }
  dg.attributes.position.needsUpdate = true;
}


// ---------- timeline + overlays ----------
const TAIL = 0.5; let TL, SHOT = [], CAPS = [], TOTAL = 0; const S = {};
const capEl = document.getElementById('cap'), mmEl = document.getElementById('mm'), flEl = document.getElementById('flash');
window.setup = (tl) => {
  TL = tl.lines; TOTAL = tl.total + TAIL; World.initEnv(renderer);
  const at = ([l, a]) => { const L = TL[l]; return a === undefined ? L.t : typeof a === 'string' ? L.words[+a.slice(1)].t - 0.03 : L.t + a; };
  SHOT = SCENE.shots.map(s => ({ t0: at(s[0]), fn: s[1] })); SHOT.forEach((s, i) => { s.t1 = i + 1 < SHOT.length ? SHOT[i + 1].t0 : TOTAL; if (s.t1 - s.t0 < 0.3) console.error('short shot', i + 1, s.t1 - s.t0); });
  TL.forEach(L => { if (L.kind !== 'voice') return; let g = []; const W = L.words; W.forEach((w, k) => { g.push(w); const ab = x => x && /^Mrs?\.$/.test(x.w), stop = x => /[.,?!]$/.test(x.w) && !ab(x), nx = W[k + 1]; if (ab(w) && nx) return; const lone = nx && stop(nx) && !stop(w) && g.concat(nx).map(x => x.w).join(' ').length <= 24, ttl = nx && ab(nx);
    if (k === W.length - 1 || stop(w) || (g.length >= 3 && !lone) || (g.length === 2 && ttl)) { CAPS.push({ w: g, t0: g[0].t, t1: k === W.length - 1 ? L.t + L.d - 0.04 : W[k + 1].t }); g = []; } }); });
  SCENE.build(S, tl);
};
window.getTotal = () => TOTAL; window.getShots = () => SHOT.map(s => [s.t0, s.t1]);
let lastCap = '';
function overlays(t) {
  const g = CAPS.find(c => t >= c.t0 && t < c.t1);
  if (!g) capEl.style.opacity = 0; else {
    const html = g.w.map(w => `<span class="${w.hi ? 'hi' : ''} on">${w.w}</span>`).join(' ');
    if (html !== lastCap) { capEl.innerHTML = html; lastCap = html; }
    capEl.style.opacity = 1; const fit = Math.min(1, 850 / capEl.offsetWidth); capEl.style.transform = `translateX(-50%) scale(${fit * (0.84 + 0.16 * eout((t - g.t0) / 0.13))})`;
  }
  const m = SCENE.mm.find(m => t >= m.t && t < m.t + m.hold); mmEl.style.opacity = 0;
  if (m) { const p = t - m.t, hm = m.hm !== undefined && p >= m.hm; mmEl.innerHTML = m.text ? m.text : `<span class="on">${m.mm || 'Mm'}</span><span class="${hm ? 'on' : ''}">-HM</span>`; mmEl.style.opacity = 1; const k = hm ? eout((p - m.hm) / 0.16) : 0, a = eout(p / 0.12), pop = hm ? Math.sin(Math.PI * clamp((p - m.hm) / 0.22)) * 0.16 : 0; mmEl.style.transform = `translateX(-50%) rotate(${lerp(-4, 3, k)}deg) scale(${(0.8 + 0.2 * a + pop) * (m.scale || 1)})`; }
}
function flash(a) { flEl.style.opacity = clamp(a); }
window.renderFrame = (t) => {
  t = Math.min(t, TOTAL - 0.001); G = Object.assign({}, GRADE0, { lift: GRADE0.lift.slice(), gain: GRADE0.gain.slice() }); flash(0);
  let i = SHOT.findIndex(s => t >= s.t0 && t < s.t1); if (i < 0) i = SHOT.length - 1; const s = SHOT[i], lt = t - s.t0, d = s.t1 - s.t0;
  const scene = s.fn(clamp(lt / d), lt, d, t); scene.add(camera); updDust(t, scene, scene.userData.dust, scene.userData.dustA); renderScene(scene, t); overlays(t);
};
