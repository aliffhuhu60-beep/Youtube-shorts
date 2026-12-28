// Cel-shaded 3D renderer that matches the 2D look: two-tone colour, constant-width ink drawn from an id/depth buffer, soft marble for statues.
// World units = the 2D rig's units (janitor is ~840 tall). +y up, characters face +z, camera usually at +z.
THREE.ColorManagement.enabled = false;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = a => a.isVector3 ? a : v3(a[0], a[1], a[2]), col3 = h => new THREE.Color(h);
const vmix = (a, b, t) => a.clone().lerp(b, t);
const G3 = { key: { value: v3(-.55, .7, .55).normalize() }, amb: { value: col3('#D4E7E3') }, ambS: { value: col3('#8DBCC4') }, rimDir: { value: v3(.75, .35, -.7).normalize() }, rimC: { value: col3('#D8FBF1') }, rimA: { value: .9 }, thr: { value: .02 }, cam: { value: v3() }, fogC: { value: col3('#0F2C39') }, fog: { value: new THREE.Vector2(1e6, 2e6) }, setMul: { value: col3('#FFFFFF') } };
let IDN = 1;
const VS = `attribute vec3 ref; uniform float useRef; varying vec3 vN,vW,vR; varying vec2 vUv; varying float vD; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vR=useRef>.5?ref:position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz)); vUv=uv; vec4 q=viewMatrix*w; vD=-q.z; gl_Position=projectionMatrix*q; }`;
const FS = `precision highp float; varying vec3 vN,vW,vR; varying vec2 vUv; varying float vD; uniform vec3 col,shade,key,amb,ambS,rimDir,rimC,cam,fogC; uniform vec2 fog; uniform float style,rimA,thr,flat_; uniform float useMap; uniform sampler2D map;
float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){ vec3 N=normalize(vN),Vw=normalize(cam-vW); if(dot(N,Vw)<0.&&flat_<.5) N=-N; float l=dot(N,key); vec3 c=col,s=shade; float a=1.; if(useMap>.5){ vec4 m=texture2D(map,vUv); c=m.rgb; s=m.rgb*.86; a=m.a; if(a<.02) discard; }
 if(style<.5){ float k=flat_>.5?1.:smoothstep(-.025,.025,l-thr); c=mix(s,c,k)*amb; }
 else { float k=smoothstep(-.75,.95,l), f=n3(vR*.018)*.6+n3(vR*.05)*.3+n3(vR*.15)*.1; float v=abs(n3(vR*.011+f*1.4)-.5); c=mix(s*.62,c,k); c*=.80+.34*f; c*=1.-.2*smoothstep(.022,.0,v); c*=ambS; }
 float r=smoothstep(.60,.70,1.-abs(dot(N,Vw)))*smoothstep(-.05,.3,dot(N,rimDir)); if(flat_<.5&&style>.5) c=mix(c,rimC,r*rimA*.6);
 c=mix(c,fogC,smoothstep(fog.x,fog.y,vD)); gl_FragColor=vec4(c,a); }`;
const FI = `precision highp float; varying float vD; varying vec2 vUv; uniform float id,style,useMap; uniform sampler2D map; void main(){ gl_FragColor=vec4(id,vD,style,1.); }`;
// toon(colour, shadeColour, {id, style:1 = marble, map, flat, decal}) : meshes that share an id melt together; different ids get an ink line
function toon(col, shade, o = {}) {
  const u = Object.assign({ col: { value: col3(col) }, shade: { value: col3(shade || col) }, style: { value: o.style || 0 }, id: { value: o.id || IDN++ }, useMap: { value: o.map ? 1 : 0 }, map: { value: o.map || null }, flat_: { value: o.flat ? 1 : 0 }, useRef: { value: o.ref ? 1 : 0 } }, G3);
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, transparent: !!o.decal, depthWrite: !o.decal }); if (o.decal) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -8; }
  m.userData = { idm: new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FI, side: THREE.DoubleSide }), decal: !!o.decal, kind: 'toon' }; return m;
}
// setMat(texture or colour) : painted scenery, unlit, no ink. Takes part in depth so columns can pass in front of actors.
const SVS = `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 q=modelViewMatrix*vec4(position,1.); vD=-q.z; gl_Position=projectionMatrix*q; }`;
function setMat(t, o = {}) {
  const tex = t && t.isTexture ? t : null, u = { map: { value: tex }, col: { value: tex ? col3('#FFFFFF') : col3(t) }, useMap: { value: tex ? 1 : 0 }, op: { value: o.opacity === undefined ? 1 : o.opacity }, id: { value: 0 }, style: { value: 0 }, fogC: G3.fogC, fog: G3.fog, setMul: G3.setMul, useRef: { value: 0 }, glow: { value: o.glow || 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: SVS, side: THREE.DoubleSide, transparent: !!o.transparent, depthWrite: !o.transparent, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, fragmentShader: `precision highp float; varying vec2 vUv; varying float vD; uniform sampler2D map; uniform vec3 col,fogC,setMul; uniform vec2 fog; uniform float useMap,op,glow; void main(){ vec4 c=useMap>.5?texture2D(map,vUv):vec4(col,1.); c.rgb=mix(c.rgb*mix(setMul,vec3(1.),glow),fogC,smoothstep(fog.x,fog.y,vD)*(1.-glow)); gl_FragColor=vec4(c.rgb,c.a*op); }` });
  m.userData = { idm: new THREE.ShaderMaterial({ uniforms: u, vertexShader: SVS, fragmentShader: FI, side: THREE.DoubleSide }), decal: !!o.transparent, kind: 'set' }; return m;
}
const canvasTex = cv => { const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
// ---------- Sweep: a skin pulled along a path every frame (sleeves, trousers, spine, strands...) ----------
// new Sweep(parent, material, {n rings, m sides}).set(points[], rx, rz, {side, cap0, cap1, exp}) ; rx/rz = number or fn(s 0..1)
class Sweep {
  constructor(parent, mat, o = {}) {
    this.n = o.n || 22; this.m = o.m || 18; const N = (this.n + 1) * this.m, g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(N * 3); this.r = new Float32Array(N * 3); this.ready = 0; const ix = [];
    for (let i = 0; i < this.n; i++) for (let j = 0; j < this.m; j++) { const a = i * this.m + j, b = i * this.m + (j + 1) % this.m, c = a + this.m, d = b + this.m; ix.push(a, c, b, b, c, d); }
    g.setIndex(ix); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('ref', new THREE.BufferAttribute(this.r, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2));
    mat.uniforms.useRef.value = 1; this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; parent.add(this.mesh);
  }
  // point on the skin (for pockets, badges): s 0..1, angle a, offset; valid after set()
  at(s, a, off = 0) { const f = this.frame(s), e = this.exp, ca = Math.cos(a), sa = Math.sin(a), q = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / e); return f.o.clone().addScaledVector(f.x, q(ca) * (this.rx(s) + off)).addScaledVector(f.y, q(sa) * (this.rz(s) + off)); }
  frame(s) { const L = this.L, P = this.P, d = clamp(s) * this.len; let i = 1; while (i < P.length - 1 && L[i] < d) i++; const k = clamp((d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])), o = vmix(P[i - 1], P[i], k), t = vmix(this.T[i - 1], this.T[i], k).normalize(), x = vmix(this.X[i - 1], this.X[i], k); x.addScaledVector(t, -x.dot(t)).normalize(); return { o, t, x, y: t.clone().cross(x).negate() }; }
  set(P, rx, rz, o = {}) {
    P = P.map(V); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1])); this.P = P; this.L = L; this.len = L[L.length - 1] || 1; this.exp = o.exp || 2;
    this.T = P.map((p, i) => P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize()); this.X = []; let x0 = o.side ? V(o.side).clone() : (Math.abs(this.T[0].x) < .9 ? v3(1, 0, 0) : v3(0, 0, 1));
    for (let i = 0; i < P.length; i++) { const sd = o.side ? (typeof o.side === 'function' ? V(o.side(L[i] / this.len)) : x0) : (i ? this.X[i - 1] : x0), x = sd.clone().addScaledVector(this.T[i], -sd.dot(this.T[i])); this.X.push(x.lengthSq() < 1e-6 ? (i ? this.X[i - 1].clone() : v3(0, 0, 1)) : x.normalize()); }
    this.rx = typeof rx === 'function' ? rx : () => rx; this.rz = rz === undefined || rz === null ? this.rx : typeof rz === 'function' ? rz : () => rz;
    const c0 = o.cap0 || 0, c1 = o.cap1 || 0, k = 5, S = []; for (let i = 0; i <= this.n; i++) { if (c0 && i < k) S.push([c0 * (1 - Math.cos(i / k * 1.5708)), Math.sin(i / k * 1.5708)]); else if (c1 && i > this.n - k) { const q = (this.n - i) / k * 1.5708; S.push([this.len - c1 * (1 - Math.cos(q)), Math.sin(q)]); } else { const a = c0 ? k : 1, b = c1 ? this.n - k : this.n - 1, u = clamp((i - a) / Math.max(1, b - a)); S.push([lerp(c0, this.len - c1, u), !c0 && i === 0 || !c1 && i === this.n ? 0 : 1]); } }
    let w = 0; for (let i = 0; i <= this.n; i++) { const s = S[i][0] / this.len, f = this.frame(s), A = this.rx(clamp(s)) * S[i][1], B = this.rz(clamp(s)) * S[i][1]; for (let j = 0; j < this.m; j++, w += 3) { const an = j / this.m * 6.28319, e = 2 / this.exp, ca = Math.cos(an), sa = Math.sin(an), cx = Math.sign(ca) * Math.pow(Math.abs(ca), e) * A, cy = Math.sign(sa) * Math.pow(Math.abs(sa), e) * B; this.p[w] = f.o.x + f.x.x * cx + f.y.x * cy; this.p[w + 1] = f.o.y + f.x.y * cx + f.y.y * cy; this.p[w + 2] = f.o.z + f.x.z * cx + f.y.z * cy; if (!this.ready) { this.r[w] = cx; this.r[w + 1] = S[i][0]; this.r[w + 2] = cy; } } }
    this.ready = 1; this.g.attributes.position.needsUpdate = true; this.g.attributes.ref.needsUpdate = true; this.g.computeVertexNormals(); return this;
  }
}
// elbow/knee position for fixed bone lengths; pole = direction the joint points to. Stretches slightly when the target is out of reach.
function joint3(a, h, l1, l2, pole) {
  const d = h.clone().sub(a), D = Math.max(1, d.length()), k = Math.max(1, D / (l1 + l2 - .5)); l1 *= k; l2 *= k; const u = d.clone().normalize(), q = Math.max(D, Math.abs(l1 - l2) + 1), x = (q * q + l1 * l1 - l2 * l2) / (2 * q), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = V(pole).clone(); p.addScaledVector(u, -p.dot(u)); if (p.lengthSq() < 1e-4) p.set(0, 0, 1); return a.clone().addScaledVector(u, x).addScaledVector(p.normalize(), y);
}
// rounded shoulder-elbow-wrist path
function limb3(a, e, b, r = .55) { const m1 = vmix(a, e, 1 - r), m2 = vmix(e, b, r), P = []; for (let i = 0; i < 6; i++) P.push(vmix(a, m1, i / 6)); for (let i = 0; i <= 10; i++) { const t = i / 10; P.push(vmix(vmix(m1, e, t), vmix(e, m2, t), t)); } for (let i = 1; i <= 6; i++) P.push(vmix(m2, b, i / 6)); return P; }
const curve3 = (pts, n = 14) => new THREE.CatmullRomCurve3(pts.map(V)).getPoints(n);
const prof = ks => s => key(s, ks);                                      // radius profile from [[s, r], ...]
function blob3(parent, mat, x, y, z, rx, ry = rx, rz = rx) { const m = new THREE.Mesh(BALL || (BALL = new THREE.SphereGeometry(1, 28, 20)), mat); m.position.set(x, y, z); m.scale.set(rx, ry, rz); parent.add(m); return m; } let BALL;
function box3(parent, mat, x, y, z, w, h, d) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; }
// ---------- renderer ----------
let R3; const CAM3 = new THREE.PerspectiveCamera(40, 1080 / 1920, 5, 12000);
// cam3({pos, look, fov, roll}) : fov 25-35 calm, 55-85 for forced perspective
function cam3(o) { CAM3.fov = o.fov || 34; CAM3.near = o.near || 8; CAM3.position.copy(V(o.pos)); CAM3.up.set(0, 1, 0); if (o.up) CAM3.up.copy(V(o.up)); CAM3.lookAt(V(o.look)); if (o.roll) CAM3.rotateZ(o.roll); CAM3.updateProjectionMatrix(); CAM3.updateMatrixWorld(true); }
const proj3 = p => { const q = V(p).clone().project(CAM3); return [(q.x * .5 + .5) * 1080, (.5 - q.y * .5) * 1920, q.z]; };        // world -> canvas pixels (for 2D glows and impacts)
function init3() {
  if (R3) return R3; const r = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true }); r.setSize(1080, 1920, false); r.outputEncoding = THREE.LinearEncoding; r.autoClear = false; r.sortObjects = true;
  const col = new THREE.WebGLRenderTarget(1080, 1920, { samples: 4, stencilBuffer: true }), id = new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.FloatType, stencilBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const pm = new THREE.ShaderMaterial({ uniforms: { c: { value: col.texture }, d: { value: id.texture }, lw: { value: 7 }, zr: { value: 1500 }, ink: { value: col3('#16202B') }, inkS: { value: col3('#3E5B66') }, dth: { value: 22 }, rd: { value: new THREE.Vector2(.8, .6) }, rimC: G3.rimC, rimA: G3.rimA }, transparent: true, blending: THREE.NoBlending, depthTest: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp float; varying vec2 u; uniform sampler2D c,d; uniform float lw,zr,dth,rimA; uniform vec2 rd; uniform vec3 ink,inkS,rimC; const vec2 px=vec2(1./1080.,1./1920.);
    void main(){ vec4 a=texture2D(d,u); vec4 col=texture2D(c,u); float z=a.r>.5?a.g:1e9; for(int i=0;i<8;i++){ float an=float(i)*.7854; vec4 b=texture2D(d,u+vec2(cos(an),sin(an))*lw*1.3*px); if(b.r>.5) z=min(z,b.g); }
     if(z>1e8){ gl_FragColor=col; return; } float w=lw*clamp(zr/z,.35,2.4); if(a.r>.5&&a.b<.5){ float R=0.; for(int i=0;i<3;i++){ vec4 e=texture2D(d,u+rd*w*(1.5+float(i)*.35)*px); if(e.r<.5||e.g>a.g+170.) R+=1./3.; } col.rgb=mix(col.rgb,rimC,smoothstep(.2,.8,R)*rimA); } float n=0., nd=0., st=1.; if(a.r>.5) st=min(st,a.b);
     for(int i=0;i<10;i++){ float an=float(i)*.31416+.1; vec2 o=vec2(cos(an),sin(an))*w*px; vec4 p=texture2D(d,u+o),q=texture2D(d,u-o); if(p.r>.5) st=min(st,p.b); if(q.r>.5) st=min(st,q.b); bool ip=abs(p.r-a.r)>.5, iq=abs(q.r-a.r)>.5; float th=dth*z/zr*1.; 
       if(ip&&(a.r>.5||p.g<a.g||a.r<.5)) n+=1.; if(iq&&(a.r>.5||q.g<a.g||a.r<.5)) n+=1.; if(!ip&&!iq&&a.r>.5&&abs(p.g+q.g-2.*a.g)>th) nd+=1.; }
     float f=n/20., g=nd/10.; float k=st<.5?max(smoothstep(.05,.17,f),smoothstep(.12,.34,g)):max(smoothstep(.26,.40,f),smoothstep(.30,.60,g))*.75; vec3 K=st<.5?ink:inkS; gl_FragColor=vec4(mix(col.rgb,K,k),max(col.a,k)); }` });
  const qs = new THREE.Scene(); qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pm)); return R3 = { r, col, id, pm, qs, qc: new THREE.Camera() };
}
// planar shadow: every toon mesh squashed onto y = shY along the key light
const SHM = new THREE.ShaderMaterial({ uniforms: { L: { value: v3(-.35, 1, .5) }, y: { value: 1 }, op: { value: .4 }, c: { value: col3('#06131C') } }, transparent: true, depthWrite: false, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, vertexShader: 'uniform vec3 L; uniform float y; void main(){ vec4 w=modelMatrix*vec4(position,1.); float k=max(0.,(w.y-y))/L.y; w.x-=L.x*k; w.z-=L.z*k; w.y=y; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'uniform float op; uniform vec3 c; void main(){ gl_FragColor=vec4(c,op); }' });
// draw3(c, scene, {lw ink px at distance zr, shadow alpha 0..1, shY floor height, alpha}) : renders and stamps on the 2D canvas (transparent where nothing is drawn)
function draw3(c, scene, o = {}) {
  const S = init3(), r = S.r; G3.cam.value.copy(CAM3.position); S.pm.uniforms.lw.value = o.lw || 6; S.pm.uniforms.zr.value = o.zr || CAM3.position.distanceTo(o.focus ? V(o.focus) : v3(0, 400, 0)); S.pm.uniforms.dth.value = o.dth || 22; if (o.rd) S.pm.uniforms.rd.value.set(o.rd[0], o.rd[1]); const all = []; scene.traverse(m => { if (m.isMesh) all.push([m, m.material, m.visible]); });
  r.setRenderTarget(S.col); r.setClearColor(0, 0); r.clear(true, true, true);
  if (o.shadow) { for (const [m, k] of all) if (k.userData.kind !== 'set') m.visible = false; r.render(scene, CAM3); SHM.uniforms.op.value = o.shadow; SHM.uniforms.y.value = (o.shY || 0) + 1; if (o.shL) SHM.uniforms.L.value.copy(V(o.shL)); for (const [m, k, vis] of all) { m.visible = vis && k.userData.kind === 'toon' && !k.userData.decal && !m.userData.noShadow; if (m.visible) m.material = SHM; } r.render(scene, CAM3); for (const [m, k, vis] of all) { m.material = k; m.visible = vis && k.userData.kind !== 'set'; } r.render(scene, CAM3); for (const [m, , vis] of all) m.visible = vis; }
  else r.render(scene, CAM3);
  for (const [m, k, vis] of all) { m.visible = vis && !k.userData.decal; m.material = k.userData.idm; } r.setRenderTarget(S.id); r.setClearColor(0, 0); r.clear(); r.render(scene, CAM3); for (const [m, k, vis] of all) { m.material = k; m.visible = vis; }
  r.setRenderTarget(null); r.setClearColor(0, 0); r.clear(); r.render(S.qs, S.qc); c.save(); if (o.alpha !== undefined) c.globalAlpha = o.alpha; if (o.blur) c.filter = `blur(${o.blur}px)`; c.drawImage(r.domElement, 0, 0); c.restore();
}

// ---------- Rig3: skeleton maths shared by the janitor and the statues ----------
// dim: {hip, torso, shW, shY, arm:[upper, fore], leg:[thigh, shin], ankle, hipW}. pose p (all optional):
//   x,y,z ground point under the hips; s scale; yaw (0 = faces +z, +PI/2 = faces +x), pitch (+ = topples forward), roll; crouch
//   bend (+ = curls forward), side (+ = leans to +x), twist (chest turned, + = towards +x) : the spine really curves, use it for the line of action
//   hL,hR hand offset from its shoulder in chest space [x, y up, z forward]; wL,wR the same hand as a WORLD point (wins). L = -x side, R = +x side
//   eL,eR elbow pole (chest space), kL,kR knee pole (body space, default forward)
//   fL,fR foot {x,y,z in ground space (z forward), yaw, pitch (+ = toes up), roll}; air:1 = feet move with the body (tumbling)
const GQ = new THREE.Object3D(); GQ.rotation.order = 'YXZ';
class Rig3 {
  constructor(scene, dim) { this.d = dim; this.root = new THREE.Object3D(); this.root.rotation.order = 'YXZ'; scene.add(this.root); }
  solve(p) {
    const d = this.d, s = p.s || 1, r = this.root, X = v3(1, 0, 0), Y = v3(0, 1, 0), Z = v3(0, 0, 1); r.scale.setScalar(s); r.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0); r.position.set(p.x || 0, (p.y || 0) + (d.hip - (p.crouch || 0)) * s, p.z || 0); r.updateMatrixWorld(true);
    GQ.position.set(p.x || 0, p.y || 0, p.z || 0); GQ.rotation.set(0, p.yaw || 0, 0); GQ.scale.setScalar(s); GQ.updateMatrixWorld(true);
    const o = { spine: [v3()] }, n = 8, b = p.bend || 0, sd = p.side || 0; for (let i = 1; i <= n; i++) { const k = (i - .5) / n, q = v3(0, d.torso / n, 0).applyAxisAngle(X, b * k * 1.15).applyAxisAngle(Z, -sd * k * 1.15); o.spine.push(o.spine[i - 1].clone().add(q)); }
    const cq = new THREE.Quaternion().setFromAxisAngle(Z, -sd).multiply(new THREE.Quaternion().setFromAxisAngle(X, b)).multiply(new THREE.Quaternion().setFromAxisAngle(Y, p.twist || 0)); o.chestQ = cq; o.neck = o.spine[n].clone();
    const loc = (sg, w, h, def) => { const a = v3(sg * d.shW, -d.shY + (p.shrug || 0) * 22, 0).applyQuaternion(cq).add(o.neck); return [a, w ? r.worldToLocal(V(w).clone()) : a.clone().add(V(h || def).clone().applyQuaternion(cq))]; };
    [o.shL, o.haL] = loc(-1, p.wL, p.hL, [-34, -(d.arm[0] + d.arm[1]) * .95, 14]); [o.shR, o.haR] = loc(1, p.wR, p.hR, [34, -(d.arm[0] + d.arm[1]) * .95, 14]);
    o.elL = joint3(o.shL, o.haL, d.arm[0], d.arm[1], V(p.eL || [-.6, -.5, -.8]).clone().applyQuaternion(cq)); o.elR = joint3(o.shR, o.haR, d.arm[0], d.arm[1], V(p.eR || [.6, -.5, -.8]).clone().applyQuaternion(cq));
    const rq = r.quaternion.clone().invert(); for (const [k, sg, f0] of [['L', -1, p.fL], ['R', 1, p.fR]]) {
      const f = Object.assign({ x: sg * d.hipW * 1.25, y: 0, z: 0, yaw: sg * .16, pitch: 0, roll: 0 }, f0), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-f.pitch, f.yaw, f.roll, 'YXZ')); let c; if (p.air) c = v3(f.x, f.y - d.hip, f.z); else { c = r.worldToLocal(GQ.localToWorld(v3(f.x, f.y, f.z))); q.premultiply(GQ.quaternion).premultiply(rq); }
      const an = v3(0, d.ankle, 0).applyQuaternion(q).add(c), hp = v3(sg * d.hipW, 0, 0); o['foot' + k] = { p: c, q }; o['an' + k] = an; o['hip' + k] = hp; o['kn' + k] = joint3(hp, an, d.leg[0], d.leg[1], p['k' + k] || [sg * .12, 0, 1]);
    } return this.o = o;
  }
  world(v) { return this.root.localToWorld(V(v).clone()); }            // body-space point -> world
}
const put3 = (m, p, q) => { m.position.copy(p); m.quaternion.copy(q); };
// orientation for a hand/prop: local -y runs along dir, local +z roughly towards fwd
function aim3(dir, fwd) { const y = V(dir).clone().normalize().negate(), z = V(fwd).clone(); z.addScaledVector(y, -z.dot(y)); if (z.lengthSq() < 1e-5) z.set(1, 0, 0).addScaledVector(y, -y.x); z.normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z)); }
