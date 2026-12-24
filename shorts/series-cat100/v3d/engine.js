// 100 Days: Cat Apocalypse 3D — renderer: soft shadows, depth of field, bloom, filmic grade. Series-only look.
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const FX = {};
function initEngine(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setSize(1080, 1920, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
  const W = 1080, H = 1920, HF = THREE.HalfFloatType;
  FX.R = R; FX.cam = new THREE.PerspectiveCamera(40, W / H, .05, 120);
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
  FX.mFx = pass(`uniform sampler2D t; const vec2 s=vec2(1./1080.,1./1920.); float L(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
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
function renderScene(scene, o = {}) {
  const { R, cam } = FX; scene.environment = FX.env;
  R.setRenderTarget(FX.rt); R.clear(); R.render(scene, cam);
  const d = FX.mDof.uniforms; d.t.value = FX.rt.texture; d.d.value = FX.rt.depthTexture; d.near.value = cam.near; d.far.value = cam.far; d.focus.value = o.focus ?? 4; d.aper.value = o.aper ?? 1.2;
  drawPass(FX.mDof, FX.d1);
  FX.mBright.uniforms.t.value = FX.d1.texture; drawPass(FX.mBright, FX.b1);
  const blur = (a, b, sx, sy, dst) => { FX.mBlur.uniforms.t.value = a.texture; FX.mBlur.uniforms.s.value.set(sx, sy); drawPass(FX.mBlur, b); };
  blur(FX.b1, FX.b2, 1.3 / 270, 0); blur(FX.b2, FX.b1, 0, 1.3 / 480); blur(FX.b1, FX.c1, 1.4 / 90, 0); blur(FX.c1, FX.c2, 0, 1.4 / 160);
  const q = FX.mOut.uniforms; q.t.value = FX.rt.texture; q.g.value = FX.d1.texture; q.b.value = FX.b1.texture; q.c.value = FX.c2.texture;
  q.expo.value = o.expo ?? 1; q.vig.value = o.vig ?? .55; q.time.value = (o.time || 0) % 7; q.flash.value = o.flash || 0; q.red.value = o.red || 0; q.sat.value = o.sat ?? 1.12; q.contrast.value = o.contrast ?? 1.04;
  q.lift.value.set(...(o.lift || [0, 0, 0])); q.gain.value.set(...(o.gain || [1, 1, 1]));
  drawPass(FX.mOut, FX.o1); FX.mFx.uniforms.t.value = FX.o1.texture; drawPass(FX.mFx, null);
}
