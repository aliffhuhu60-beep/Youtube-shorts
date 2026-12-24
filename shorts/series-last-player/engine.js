// The Last Player Online — episode engine: renderer + cinematic post (bloom, depth of field, FXAA, grade, grain),
// camera helper, captions with highlighted words, title, name tags, black "chat message" beat, end card. Game HUD lives in hud.js.
// Each epNN/scene.html defines window.EP = { build(S), shots: [fn(lt, d, t) -> scene] } and loads this file.
const T = THREE, R = Rig, W = World;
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
function headPos(av) { av.updateMatrixWorld(true); return av.userData.head.getWorldPosition(new T.Vector3()); }
function place(av, x, y, z, ry = 0) { av.position.set(x, y, z); av.rotation.set(0, ry, 0); av.visible = true; return av; }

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
    vec3 bl = texture2D(tBloom, vUv).rgb * bloomK; c += srgb(aces(bl)) * 0.85;
    c = clamp(c, 0., 1.);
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
const GRADE0 = { flip: 0, focus: null, aper: 0.55, bloom: 1.0, thr: 1.0, expo: 1.0, vig: 0.55, grain: 0.05, sat: 1.08, contr: 1.06, fade: 0, ca: 1, lift: [0.02, 0.025, 0.05], gain: [1, 1, 1] };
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
let D = [], ST = [], META = [], CAP = [], VO_END = 0, TOTAL = 0; const S = {};
const BLACK = 1.2, ENDC = 2.4; // message beat on black, then the end card
window.setup = ({ durations, meta }) => {
  D = durations; META = meta; let a = 0; ST = D.map(d => { const s = a; a += d; return s; }); VO_END = a; TOTAL = a + BLACK + ENDC;
  // caption groups (max 3 words; *word* = highlight), word times by length inside the spoken part of each line
  CAP = [];
  META.forEach((m, i) => {
    if (!m.caption) return;
    const ws = m.caption.split(/\s+/).filter(Boolean).map(w => ({ hi: /\*/.test(w), w: w.replace(/\*/g, '') }));
    const wt = ws.map(x => x.w.length + 2), tot = wt.reduce((p, q) => p + q, 0);
    const span = Math.max(0.3, D[i] - (m.gap || 0) - 0.22); let t = ST[i] + 0.08;
    ws.forEach((x, k) => { x.t = m.times && m.times.length === ws.length ? m.times[k] : t; t += span * wt[k] / tot; }); // measured word times when words.json exists
    let grp = [];
    ws.forEach((x, k) => { grp.push(x); const brk = grp.length === 3 || /[.,?!]$/.test(x.w) || k === ws.length - 1; if (brk) { CAP.push({ line: i, words: grp, t0: grp[0].t, t1: k === ws.length - 1 ? ST[i] + D[i] - 0.05 : ws[k + 1].t }); grp = []; } });
  });
  EP.build(S);
  if (EP.shots.length !== D.length) console.error('shots ' + EP.shots.length + ' != lines ' + D.length);
};
window.TOTAL = () => TOTAL;
function wordTime(line, prefix) { for (const g of CAP) if (g.line === line) for (const w of g.words) if (w.w.toLowerCase().startsWith(prefix)) return w.t; return ST[line]; }

const capEl = document.getElementById('cap'), titleEl = document.getElementById('title'), tagEl = document.getElementById('tag'), endEl = document.getElementById('end'), flashEl = document.getElementById('flash'), cv = renderer.domElement;
let lastCap = '', capFit = 1; // long caption groups shrink to stay inside the frame
function drawCaption(t) {
  const g = CAP.find(c => t >= c.t0 && t < c.t1);
  if (!g) { capEl.style.opacity = 0; return; }
  const html = g.words.map(w => `<span class="${w.hi ? 'hi' : ''}${t >= w.t ? ' on' : ''}">${w.w}</span>`).join(' ');
  if (html !== lastCap) { capEl.innerHTML = html; lastCap = html; capFit = Math.min(1, 960 / Math.max(1, capEl.scrollWidth)); }
  const a = clamp((t - g.t0) / 0.12); capEl.style.opacity = 1; capEl.style.transform = `translateX(-50%) scale(${capFit * (0.86 + 0.14 * eout(a))})`;
}
window.renderFrame = (t) => {
  if (window.HUD) HUD.reset();
  G = Object.assign({}, GRADE0, { lift: GRADE0.lift.slice(), gain: GRADE0.gain.slice() });
  flashEl.style.opacity = 0; tagEl.style.opacity = 0;
  if (t < VO_END) {
    let i = ST.findIndex((s, j) => t >= s && t < s + D[j]); if (i < 0) i = D.length - 1;
    const lt = t - ST[i], d = D[i];
    const scene = EP.shots[i](Math.min(lt, d), d, t); scene.add(camera);
    updDust(t, scene, scene.userData.dust, scene.userData.dustA);
    if (EP.post) EP.post(i, lt, d, t);
    renderScene(scene, t);
    drawCaption(t);
  } else {
    G.fade = 1; renderer.setRenderTarget(null); renderer.setClearColor('#000'); renderer.clear(); capEl.style.opacity = 0; if (EP.black) EP.black(t - VO_END, BLACK);
  }
  const tt = t - ST[1]; titleEl.style.opacity = tt > 0 && tt < 2.6 ? clamp(tt / 0.15) * clamp((2.6 - tt) / 0.35) : 0;
  const et = t - VO_END - BLACK; endEl.style.opacity = et > 0 ? clamp(et / 0.25) : 0;
  const st = document.getElementById('stamp'); const sk = clamp((et - 0.55) / 0.12);
  st.style.opacity = et > 0.55 ? 1 : 0; st.style.transform = `translate(-50%,-50%) rotate(-6deg) scale(${lerp(1.8, 1, eout(sk))})`;
  const on = et > 1.3; st.classList.toggle('on', on); st.textContent = on ? 'SUBSCRIBED ✓' : 'SUBSCRIBE';
};
function showTag(text, k) { tagEl.textContent = text; tagEl.style.opacity = clamp(k); tagEl.style.transform = `translate(0, ${(1 - eout(k)) * 30}px) rotate(-3deg)`; }
function flash(a) { flashEl.style.opacity = clamp(a); }
