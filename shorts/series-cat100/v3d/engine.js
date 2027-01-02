// 100 Days: Cat Apocalypse 3D — renderer: soft shadows, depth of field, bloom, filmic grade. Series-only look.
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const FX = {};
function initEngine(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  const Q = FX.Q = Number(window.QUALITY || 1); R.setSize(1080 * Q, 1920 * Q, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
  const W = 1080 * Q, H = 1920 * Q, HF = THREE.HalfFloatType;
  FX.R = R; FX.cam = new THREE.PerspectiveCamera(40, 1080 / 1920, .05, 120);
  FX.rt = new THREE.WebGLRenderTarget(W, H, { type: HF, samples: 0, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
  const T = (d) => new THREE.WebGLRenderTarget(Math.round(W / d), Math.round(H / d), { type: HF, depthBuffer: false });
  FX.d1 = T(2); FX.d2 = T(2); FX.b1 = T(4); FX.b2 = T(4); FX.c1 = T(12); FX.c2 = T(12);
  const vs = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const pass = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 vUv;' + fs, uniforms: u, depthTest: false, depthWrite: false });
  const u = (v) => ({ value: v });
  FX.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); FX.quad.frustumCulled = false; FX.qs = new THREE.Scene(); FX.qs.add(FX.quad); FX.qc = new THREE.Camera();
  // depth of field: golden-angle disc weighted by circle of confusion
  FX.mDof = pass(`uniform sampler2D t,d; uniform float near,far,focus,aper; 
    float z(vec2 p){ float q=texture2D(d,p).r; return near*far/(far-q*(far-near)); }
    float coc(float x){ return clamp(abs(1./focus-1./x)*aper-.12,0.,1.); }
    void main(){ float zc=z(vUv), cc=coc(zc); vec3 s=min(texture2D(t,vUv).rgb,vec3(6.)); float w=1.; 
      for(int i=1;i<30;i++){ float f=float(i), a=f*2.39996, r=sqrt(f/30.); vec2 p=vUv+vec2(cos(a),sin(a))*r*vec2(.021,.0118);
        float zs=z(p), cs=coc(zs); float k= zs>zc-.05 ? min(cs,max(cc,.0001)*1.5) : cs; k=smoothstep(r-.12,r+.12,k); s+=min(texture2D(t,p).rgb,vec3(6.))*k; w+=k; }
      gl_FragColor=vec4(s/w,cc); }`, { t: u(null), d: u(null), near: u(.05), far: u(120), focus: u(4), aper: u(1.2) });
  FX.mBright = pass(`uniform sampler2D t; void main(){ vec3 c=min(texture2D(t,vUv).rgb,vec3(8.)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.8,1.7,l),1.); }`, { t: u(null) });
  FX.mBlur = pass(`uniform sampler2D t; uniform vec2 s; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-7;i<=7;i++){ float f=float(i), k=exp(-f*f/18.); c+=texture2D(t,vUv+s*f).rgb*k; w+=k; } gl_FragColor=vec4(c/w,1.); }`, { t: u(null), s: u(new THREE.Vector2()) });
  FX.mOut = pass(`uniform sampler2D t,g,b,c; uniform float expo,vig,time,sat,flash,red,contrast; uniform vec3 lift,gain;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec4 g0=texture2D(g,vUv); vec3 x=mix(texture2D(t,vUv).rgb,g0.rgb,smoothstep(.02,.18,g0.a));
      x+=texture2D(b,vUv).rgb*.55+texture2D(c,vUv).rgb*.75; vec2 q=(vUv-.5)*vec2(1.,1.15);
      x=x*expo*gain+lift; float v=smoothstep(.25,.85,length(q)); x*=1.-vig*v; x=aces(x); 
      float l=dot(x,vec3(.3,.59,.11)); x=mix(vec3(l),x,sat); x=mix(vec3(.5),x,contrast); x=max(x,0.); x=pow(x,vec3(1./2.2)); 
      x=mix(x,vec3(.75,.02,.05),red*v*.8); x=mix(x,vec3(1.),flash); x+=(h(vUv*900.+time)-.5)*.028; gl_FragColor=vec4(x,1.); }`,
    { t: u(null), g: u(null), b: u(null), c: u(null), expo: u(1), vig: u(.55), time: u(0), sat: u(1.12), flash: u(0), red: u(0), contrast: u(1.04), lift: u(new THREE.Vector3(0, 0, 0)), gain: u(new THREE.Vector3(1, 1, 1)) });
  FX.o1 = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
  FX.mFx = pass(`uniform sampler2D t; const vec2 s=vec2(1./${W}.,1./${H}.); float L(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
    void main(){ vec3 m=texture2D(t,vUv).rgb, a=texture2D(t,vUv+s*vec2(-1.,-1.)).rgb, b=texture2D(t,vUv+s*vec2(1.,-1.)).rgb, c=texture2D(t,vUv+s*vec2(-1.,1.)).rgb, d=texture2D(t,vUv+s).rgb;
      float la=L(a),lb=L(b),lc=L(c),ld=L(d),lm=L(m), lo=min(lm,min(min(la,lb),min(lc,ld))), hi=max(lm,max(max(la,lb),max(lc,ld)));
      vec2 g=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld)); float r=max((la+lb+lc+ld)*.03125,.0078); g=clamp(g/(min(abs(g.x),abs(g.y))+r),-8.,8.)*s;
      vec3 A=.5*(texture2D(t,vUv+g*(1./3.-.5)).rgb+texture2D(t,vUv+g*(2./3.-.5)).rgb), B=A*.5+.25*(texture2D(t,vUv-g*.5).rgb+texture2D(t,vUv+g*.5).rgb); float lB=L(B);
      gl_FragColor=vec4((lB<lo||lB>hi)?A:B,1.); }`, { t: u(null) });
  // studio environment for metal/eyes reflections
  const es = new THREE.Scene(), pm = new THREE.PMREMGenerator(R), bx = (c, x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  es.background = new THREE.Color('#2a2440'); bx('#ffd9a8', 3, 4, 4, 3, 3, 9); bx('#7fa0ff', -5, 2, -2, 4, 4, 4); bx('#ff7a50', 0, 1, -6, 8, 3, 3); bx('#201828', 0, -5, 0, 12, 12, 1);
  FX.env = pm.fromScene(es, .03).texture;
}
function drawPass(m, target) { FX.quad.material = m; FX.R.setRenderTarget(target); FX.R.render(FX.qs, FX.qc); }
// FX.mode: 'draw' = render; 'fp' = no drawing, only a fingerprint of everything visible (FX.fp); 'skip' = advance the state only. Used by studio.py
function renderScene(scene, o = {}) {
  const { R, cam } = FX; scene.environment = FX.env;
  if (FX.mode === 'skip') return; if (FX.mode === 'fp') { FX.fp = sceneHash(scene, cam, o); return; }
  R.setRenderTarget(FX.rt); R.clear(); R.render(scene, cam);
  const d = FX.mDof.uniforms; d.t.value = FX.rt.texture; d.d.value = FX.rt.depthTexture; d.near.value = cam.near; d.far.value = cam.far; d.focus.value = o.focus ?? 4; d.aper.value = o.aper ?? 1.2;
  drawPass(FX.mDof, FX.d1);
  FX.mBright.uniforms.t.value = FX.d1.texture; drawPass(FX.mBright, FX.b1);
  const blur = (a, b, sx, sy, dst) => { FX.mBlur.uniforms.t.value = a.texture; FX.mBlur.uniforms.s.value.set(sx, sy); drawPass(FX.mBlur, b); };
  blur(FX.b1, FX.b2, 1.3 / 270, 0); blur(FX.b2, FX.b1, 0, 1.3 / 480); blur(FX.b1, FX.c1, 1.4 / 90, 0); blur(FX.c1, FX.c2, 0, 1.4 / 160);
  const q = FX.mOut.uniforms; q.t.value = FX.rt.texture; q.g.value = FX.d1.texture; q.b.value = FX.b1.texture; q.c.value = FX.c2.texture;
  q.expo.value = o.expo ?? 1; q.vig.value = o.vig ?? .55; q.time.value = (o.time || 0) % 7; q.flash.value = o.flash || 0; q.red.value = o.red || 0; q.sat.value = o.sat ?? 1.0; q.contrast.value = o.contrast ?? 1.04;
  q.lift.value.set(...(o.lift || [0, 0, 0])); q.gain.value.set(...(o.gain || [1, 1, 1]));
  drawPass(FX.mOut, FX.o1); FX.mFx.uniforms.t.value = FX.o1.texture; drawPass(FX.mFx, null);
}

// ---- scene fingerprint: hashes camera, lights, transforms, dynamic geometry, materials and grade. Same hash = same picture, so only changed frames are rendered again.
const HS = { h: 0, k: 0 }, F1 = new Float32Array(1), U1 = new Uint32Array(F1.buffer);
const hn = (v) => { F1[0] = v; let u = U1[0]; HS.h = Math.imul(HS.h ^ (u >>> 8), 0x9E3779B1) ^ (u << 9); HS.h ^= HS.h >>> 15; HS.k = Math.imul(HS.k ^ u, 0x85EBCA6B); HS.k ^= HS.k >>> 13; };
const hs = (s) => { for (let i = 0; i < s.length; i++) { HS.h = Math.imul(HS.h ^ s.charCodeAt(i), 16777619); HS.k = Math.imul(HS.k ^ s.charCodeAt(i), 0x5bd1e995) ^ (HS.k >>> 15); } };
const sub = (f) => { const a = HS.h, b = HS.k; HS.h = 0x811c9dc5; HS.k = 0x2545F491; f(); const r = [HS.h, HS.k]; HS.h = a; HS.k = b; return r; };
const hc = { geo: new Map(), tex: new Map(), code: new Map(), im: new Map() }, put = (r) => { hn(r[0] % 8388607); hn(r[1] % 8388607); };
const memo = (m, key, ver, f) => { const c = m.get(key); if (c && c.ver === ver) return c.r; const r = sub(f); m.set(key, { ver, r }); return r; };
const hArr = (a) => { for (let i = 0; i < a.length; i++) hn(a[i]); };
const hGeo = (g) => { const p = g.attributes.position; if (!p) return; put(memo(hc.geo, g.uuid, p.version, () => { hArr(p.array); if (g.index) hn(g.index.count); if (g.attributes.color) hArr(g.attributes.color.array); })); };
const hTex = (t) => { if (!t || !t.isTexture) return; put(memo(hc.tex, t.uuid, t.version, () => { const i = t.image; if (i && i.toDataURL) hs(i.toDataURL('image/jpeg', .8)); hArr([t.repeat.x, t.repeat.y, t.offset.x, t.offset.y]); })); };
const hVal = (v) => { if (v == null) return hn(-7); if (typeof v === 'number') return hn(v); if (v.isTexture) return hTex(v); if (v.isColor) return hArr([v.r, v.g, v.b]); if (v.toArray) return hArr(v.toArray()); if (v.length) hArr(v); };
const hMat = (m) => { if (Array.isArray(m)) return m.forEach(hMat); put(memo(hc.code, m.uuid, 0, () => { hs(m.type + (m.onBeforeCompile ? m.onBeforeCompile.toString() : '') + (m.vertexShader || '') + (m.fragmentShader || '')); })); hArr([m.opacity, m.side, m.blending, +m.transparent, +m.depthTest, +m.depthWrite, +m.colorWrite, m.alphaTest, m.roughness ?? 0, m.metalness ?? 0, m.emissiveIntensity ?? 0, m.bumpScale ?? 0, m.envMapIntensity ?? 0, m.size ?? 0]); if (m.userData.fp) hArr(m.userData.fp); if (m.color) hVal(m.color); if (m.emissive) hVal(m.emissive); hTex(m.map); hTex(m.alphaMap); if (m.uniforms) for (const k in m.uniforms) hVal(m.uniforms[k].value); };
function sceneHash(scene, cam, o) { scene.updateMatrixWorld(); cam.updateMatrixWorld(); HS.h = 0x811c9dc5; HS.k = 0x2545F491;
  hArr(cam.matrixWorld.elements); hArr(cam.projectionMatrix.elements); for (const k of Object.keys(o).sort()) { hs(k); hVal(o[k]); } hVal(RIM.value); hn(RIMK.value); hn(WIND.value); hn(EYEL.value); if (scene.fog) { hVal(scene.fog.color); hn(scene.fog.near); hn(scene.fog.far); } if (scene.background?.isColor) hVal(scene.background);
  scene.traverseVisible((q) => { if (q.isScene || q.userData.nofp) return; if (q.isLight) { hVal(q.color); hArr([q.intensity, q.distance ?? 0, q.angle ?? 0, q.penumbra ?? 0, q.decay ?? 0, +q.castShadow]); if (q.groundColor) hVal(q.groundColor); if (q.target) hArr(q.target.matrixWorld.elements); hArr(q.matrixWorld.elements); return; }
    if (!q.material) return; hArr(q.matrixWorld.elements); hn(q.renderOrder); if (q.geometry) hGeo(q.geometry); hMat(q.material); if (q.isInstancedMesh) put(memo(hc.im, q.uuid, q.instanceMatrix.version, () => { hArr(q.instanceMatrix.array); if (q.instanceColor) hArr(q.instanceColor.array); })); });
  return (HS.h >>> 0).toString(16).padStart(8, '0') + (HS.k >>> 0).toString(16).padStart(8, '0'); }
