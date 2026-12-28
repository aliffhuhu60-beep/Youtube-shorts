// 100 Days: Cat Apocalypse 3D — the family rig. Same identities as Day 1 (colander, torn ear + bandana, backpack, bell), sculpted in 3D with real fur shells.
const CAT = {
  biscuit: { s: 1, fat: 1.22, head: 1.04, fur: .055, base: '#f58a26', dark: '#b9480e', light: '#ffe2b8', iris: ['#c8f060', '#2f9a3c'], shells: 15 },
  sage: { s: .92, fat: .94, head: 1, fur: .06, base: '#8d99ab', dark: '#3f475a', light: '#eef1f6', iris: ['#ffe27a', '#d98a10'], shells: 15 },
  pickles: { s: .74, fat: .9, head: 1.08, fur: .05, base: '#5f5390', dark: '#352c55', light: '#8d7fbd', iris: ['#fff07a', '#e0a010'], shells: 13 },
  bean: { s: .56, fat: .98, head: 1.22, fur: .07, base: '#efe5d6', dark: '#d9c3a8', light: '#fbf6ee', iris: ['#9fe6ff', '#1f7fd6'], shells: 14 },
};
const RIM = { value: new THREE.Color('#ffb070') }, RIMK = { value: .55 }, WIND = { value: 0 };
const furMats = {};
function furMat(len, shells) {
  const key = len + '|' + shells; if (furMats[key]) return furMats[key];
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uLen = { value: len }; s.uniforms.uN = { value: shells }; s.uniforms.uRim = RIM; s.uniforms.uRimK = RIMK; s.uniforms.uT = WIND;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLen,uN,uT; attribute float aF; varying float vH; varying vec3 vP;')
      .replace('#include <begin_vertex>', `vH=1.-float(gl_InstanceID)/(uN-1.); vP=position; vec3 comb=normalize(normal+vec3(0.,-.55,-.18)+.12*vec3(sin(position.y*9.+uT*1.7),0.,cos(position.x*8.+uT*1.3)));
        vec3 transformed=position+mix(normal,comb,vH*.8)*uLen*aF*vH;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform vec3 uRim; uniform float uRimK; varying float vH; varying vec3 vP;
        float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 fq=vP*vec3(118.,92.,118.)+1.5*sin(vP.yzx*vec3(21.,27.,24.))+.5*sin(vP.zxy*71.); vec3 fi=floor(fq), ff=fract(fq)-.5; float rnd=h3(fi); float clump=h3(floor(vP*13.));
        if(vH>.01){ float L=.35+.65*rnd; if(vH>L || length(ff)*(1.05+.5*vH/L)>.82*(1.-.4*vH/L)) discard; }
        diffuseColor.rgb*=mix(.42,1.12,vH)*(.86+.24*rnd)*(.93+.14*clump);`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6); outgoingLight+=uRim*uRimK*fr*(.25+.75*vH)*(.35+diffuseColor.rgb);
        #include <opaque_fragment>`);
  };
  return furMats[key] = m;
}
const I4 = new THREE.Matrix4();
function furMesh(geo, len, shells) {
  const m = new THREE.InstancedMesh(geo, furMat(len, shells), shells); for (let i = 0; i < shells; i++) m.setMatrixAt(i, I4); m.receiveShadow = true; m.frustumCulled = false;
  const sh = new THREE.Mesh(geo, SHADOW_ONLY); sh.castShadow = true; m.add(sh, inkHull(geo, len)); return m;
}
// ink contour: a dark hull just outside the fur, constant width on screen, so every cat (and every leg, ear, tail) reads with a clear line
const INK = { value: 1 }, inkMats = {};
function inkMat(len, c = '#180b14') { const key = len + c; if (inkMats[key]) return inkMats[key]; const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide, fog: false });
  m.onBeforeCompile = (s) => { s.uniforms.uLen = { value: len }; s.uniforms.uInk = INK; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLen,uInk; attribute float aF;').replace('#include <project_vertex>', `vec4 mvPosition=modelViewMatrix*vec4(position+normal*uLen*aF*.8,1.); vec3 iN=normalize(normalMatrix*normal); mvPosition.xyz+=iN*uInk*.0029*clamp(-mvPosition.z,.8,9.); gl_Position=projectionMatrix*mvPosition;`); };
  return inkMats[key] = m; }
const inkHull = (geo, len) => { const m = new THREE.Mesh(geo, inkMat(len)); m.frustumCulled = false; return m; };
const SHADOW_ONLY = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const inkFlat = new THREE.MeshBasicMaterial({ color: '#180b14', fog: false });
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const shad = (m) => { m.castShadow = m.receiveShadow = true; return m; };

function eyeMat(iris, lid, glow) {
  return new THREE.ShaderMaterial({
    uniforms: { a: { value: new THREE.Color(iris[0]) }, b: { value: new THREE.Color(iris[1]) }, lid: { value: new THREE.Color(lid) }, look: { value: new THREE.Vector2() }, pup: { value: .4 }, up: { value: 1 }, lo: { value: -1 }, tilt: { value: 0 }, lum: EYEL, ph: { value: .62 }, glow: { value: glow || 0 }, tl: { value: 0 }, sd: { value: 1 } },
    vertexShader: 'varying vec3 p; varying vec3 n; varying vec3 w; void main(){ p=normalize(position); n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*q; }',
    fragmentShader: `uniform vec3 a,b,lid; uniform vec2 look; uniform float ph,pup,up,lo,tilt,lum,glow,tl,sd; varying vec3 p,n,w;
      void main(){ vec2 q=p.xy-look*.3; float r=length(q); vec3 c=vec3(.03,.02,.035);
        float ir=smoothstep(.93,.87,r); vec3 ic=mix(b,a,smoothstep(.15,-.55,q.y+.1*sin(atan(q.y,q.x)*22.)*r)); ic*=mix(.35,1.,smoothstep(.92,.66,r)); c=mix(c,ic,ir);
        float pd=length(vec2(q.x/max(pup,.05),q.y/ph)); c=mix(vec3(.012,.008,.02),c,smoothstep(.9,1.02,pd));
        c*=.55+.45*smoothstep(.9,-.2,p.y); c*=lum; c+=ic*glow*ir*.5;
        float hl=smoothstep(.2,.15,length(p.xy-vec2(-.34,.4))), h2=smoothstep(.1,.06,length(p.xy-vec2(.32,-.3))); c+=vec3(1.7)*hl*max(lum,.5)+vec3(.5)*h2*lum;
        if(tl>0.){ float m=-p.x*sd+.16*p.y*p.y, k=1.-2.05*tl; float in3=smoothstep(k-.03,k+.03,m); vec3 mc=mix(vec3(.95,.72,.7),vec3(.82,.9,.95),smoothstep(-.1,.9,m-k))*lum*(.75+.25*sin(p.y*30.+m*9.)*.2); c=mix(c,mix(c*.8,mc,.52),in3); c+=vec3(.5)*smoothstep(.05,.0,abs(m-k))*step(.02,tl); } float e=p.y-tilt*p.x; float lt=smoothstep(up-.02,up+.02,e), lb=smoothstep(lo+.02,lo-.02,p.y); float ed=smoothstep(up-.16,up-.02,e);
        c*=1.-.6*ed*(1.-lt); vec3 lc=lid*lum*(.3+.3*max(0.,normalize(n).y+.4)); lc*=mix(.25,1.,smoothstep(up+.0,up+.16,e)); lc*=.82+.3*fract(sin(dot(floor(p.xy*26.),vec2(12.98,78.2)))*43758.5); float cl=smoothstep(-.1,-.5,up), ln=smoothstep(.13,.08,abs(p.y+.3-.5*p.x*p.x))*smoothstep(.86,.78,abs(p.x)); lc=mix(lc,lid*lum*vec3(.92,.6,.37)*(.72+.3*p.y)*(.86+.2*fract(sin(dot(floor(p.xy*30.),vec2(12.98,78.2)))*43758.5)),cl); lc=mix(lc,vec3(.02,.01,.02),cl*ln); c=mix(c,lc,max(max(lt,lb),cl));
        gl_FragColor=vec4(c,1.); }`,
  });
}
const EYEL = { value: 1 };
const geoCache = {}; const G = (k, f) => geoCache[k] || (geoCache[k] = f());

function headGeo(n, c) {
  const { ell, sph, smin, mir, cap } = S;
  const stripe = (p) => sstep(.25, .75, .5 + .5 * Math.sin(Math.atan2(p[0], p[1] + .12) * 13)) * sstep(.12, .24, p[1]) * sstep(-.35, 0, p[2] + .3);
  return sculpt((q) => { const p = mir(q); let d = ell(p, [0, .02, 0], [.385, .325, .33]); d = smin(d, sph(p, [.2, -.1, .1], .185), .14); d = smin(d, sph(p, [.075, -.115, .3], .082), .07); d = smin(d, sph(p, [0, -.17, .24], .085), .08); d = smin(d, sph(p, [0, -.02, .28], .07), .12);
    d = Math.max(d, -(sph(p, [.158, .035, .33], .1))); return d; }, [-.5, -.42, -.42], [.5, .42, .48], 46, (p) => {
    let col = c.base; const ax = Math.abs(p[0]);
    if (n === 'biscuit') { col = mixHex(c.base, c.dark, stripe(p)); col = mixHex(col, c.dark, sstep(.3, .36, ax) * (.5 + .5 * Math.sin(p[1] * 40)) * .9); }
    if (n === 'sage') { col = mixHex(c.base, c.dark, stripe(p) * .75); }
    if (n === 'bean') { col = mixHex(c.base, '#f4c9a0', sstep(.12, .3, p[1]) * sstep(.02, .2, p[0]) * .75); }
    const mz = sstep(.22, .12, Math.hypot(p[0] * .85, (p[1] + .16) * .9)) * sstep(.1, .22, p[2]); const bl = n === 'biscuit' || n === 'sage' ? sstep(.055, .02, ax) * sstep(.16, -.02, p[1]) * sstep(.1, .2, p[2]) : 0;
    return mixHex(col, c.light, Math.max(mz, bl) * (n === 'pickles' ? .55 : 1)); },
    (p) => { const m = Math.hypot(p[0] * .8, p[1] + .11), e = Math.hypot((Math.abs(p[0]) - .158) / .13, (p[1] - .035) / .14); return p[2] < .1 ? 1 : Math.min(.12 + .88 * sstep(.1, .24, m), .22 + .78 * sstep(.95, 1.5, e)); });
}
const earGeo = (n, c) => sculpt((p) => { const y = p[1] / .27; let d = Math.max(S.ell(p, [0, .02, 0], [.135 * (1 - .28 * y), .29, .062]), -(p[1] + .1)); d = Math.max(d, -S.ell(p, [0, 0, .055], [.09 * (1 - .28 * y), .21, .05]));
  if (n === 'sageR') d = Math.max(d, -S.sph(p, [.085, .22, 0], .062)); return d; }, [-.17, -.13, -.1], [.17, .34, .12], 26, (p, nn) => (nn[2] > .25 && p[2] > -.03 && Math.abs(p[0]) < .075 && p[1] < .2 ? '#ffb9ad' : mixHex(c.base, c.dark, sstep(.16, .3, p[1]) * .7)));
function bodyColor(n, c, belly) { return (p) => { let col = c.base; if (n === 'biscuit' || n === 'sage') col = mixHex(c.base, c.dark, sstep(.35, .8, .5 + .5 * Math.sin(belly === 'sit' ? p[1] * 30 + Math.abs(p[0]) * 9 : p[2] * 26)) * (n === 'sage' ? .5 : .95) * sstep(.02, .16, belly === 'sit' ? Math.hypot(p[0], Math.min(0, p[2])) : p[1] - .2));
  const b = belly === 'sit' ? sstep(.17, .09, Math.abs(p[0])) * sstep(.1, .24, p[2]) : sstep(.34, .22, p[1]); return mixHex(col, c.light, b * (n === 'pickles' ? .5 : 1)); }; }
function sitGeo(n, c) { const f = c.fat, { ell, sph, smin, mir } = S;
  return sculpt((q) => { const p = mir(q); let d = ell(p, [0, .3, -.05], [.33 * f, .32, .31 * f]); d = smin(d, ell(p, [0, .56, .03], [.23 * f, .26, .2 * f]), .18); d = smin(d, ell(p, [.22 * f, .17, .08], [.15, .17, .23]), .08); return Math.max(d, -(p[1] - .01)); },
    [-.52, -.02, -.5], [.52, .86, .46], 40, bodyColor(n, c, 'sit')); }
function standGeo(n, c) { const f = c.fat, { ell, smin } = S;
  return sculpt((p) => { let d = ell(p, [0, .43, .2], [.21 * f, .22 * f, .24]); d = smin(d, ell(p, [0, .43 - .03 * (f - 1), -.06], [.21 * f, .2 * f, .34]), .16); d = smin(d, ell(p, [0, .45, -.28], [.2 * f, .22 * f, .2]), .12); return smin(d, ell(p, [0, .58, .33], [.15, .18, .15]), .12); },
    [-.36, .1, -.56], [.36, .84, .54], 40, bodyColor(n, c, 'stand')); }
const legGeo = (n, c, back) => sculpt((p) => { let d = S.cap(p, [0, 0, 0], [0, -.26, back ? -.02 : 0], back ? .115 : .085, .062); return S.smin(d, S.ell(p, [0, -.31, .045], [.082, .058, .105]), .05); }, [-.16, -.4, -.16], [.16, .14, .2], 24,
  (p) => n === 'biscuit' ? mixHex(mixHex(c.base, c.dark, sstep(.4, .8, Math.sin(p[1] * 45)) * .8), c.light, sstep(-.24, -.29, p[1])) : n === 'sage' ? mixHex(c.base, c.light, sstep(-.24, -.3, p[1])) : c.base);
const hindFoot = (n, c) => sculpt((p) => S.ell(p, [0, .05, 0], [.085, .062, .15]), [-.12, -.03, -.2], [.12, .14, .2], 18, () => n === 'biscuit' || n === 'sage' ? c.light : c.base);

function tubeAlong(pts, r0, r1, seg, rad, geo) { // dynamic tail
  const cu = new THREE.CatmullRomCurve3(pts), P = geo.attributes.position, N = geo.attributes.normal, up = V3(1, 0, 0);
  for (let i = 0; i <= seg; i++) { const t = i / seg, c = cu.getPoint(t), tg = cu.getTangent(t), b = V3().crossVectors(tg, up).normalize(), a = V3().crossVectors(b, tg), r = (r0 + (r1 - r0) * t) * (t > .93 ? Math.sqrt(Math.max(.02, 1 - Math.pow((t - .93) / .07, 2))) : 1);
    for (let j = 0; j < rad; j++) { const q = j / rad * Math.PI * 2, x = a.x * Math.cos(q) + b.x * Math.sin(q), y = a.y * Math.cos(q) + b.y * Math.sin(q), z = a.z * Math.cos(q) + b.z * Math.sin(q), k = i * rad + j; P.setXYZ(k, c.x + x * r, c.y + y * r, c.z + z * r); N.setXYZ(k, x, y, z); } }
  P.needsUpdate = N.needsUpdate = true;
}
function tailGeo(n, c, seg = 18, rad = 10) { const g = new THREE.BufferGeometry(), nv = (seg + 1) * rad, idx = [], col = new Float32Array(nv * 3), C = new THREE.Color(); g.setAttribute('aF', new THREE.BufferAttribute(new Float32Array(nv).fill(1), 1));
  for (let i = 0; i <= seg; i++) for (let j = 0; j < rad; j++) { const t = i / seg; let h = c.base; if (n === 'biscuit' || n === 'sage') h = mixHex(c.base, c.dark, sstep(.2, .7, Math.sin(t * 30)) * .9); if (n === 'biscuit' && t > .88) h = c.light; if (n === 'bean' && t > .7) h = '#f4c9a0'; C.set(h); col.set([C.r, C.g, C.b], (i * rad + j) * 3); if (i < seg) { const a = i * rad + j, b = i * rad + (j + 1) % rad; idx.push(a, b, a + rad, b, b + rad, a + rad); } }
  for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); return g; }

const blinkK = (t, j) => { if (t < .6) return 0; const p = (t + j * 1.37) % (2.9 + j * .43); return p < .16 ? Math.sin(p / .16 * Math.PI) : 0; };
class Cat3 {
  constructor(name, o = {}) {
    const c = this.c = CAT[o.as || name] || o.style, K = name, sh = o.shells || c.shells; this.name = name; this.o = o;
    const g = this.root = new THREE.Group(), b = this.b = new THREE.Group(); g.add(b); b.scale.setScalar(c.s);
    const F = (k, f) => furMesh(G(K + k, f), c.fur, sh);
    this.sit = new THREE.Group(); this.stand = new THREE.Group(); b.add(this.sit, this.stand);
    this.sitB = F('sit', () => sitGeo(name, c)); this.sit.add(this.sitB);
    for (const s of [-1, 1]) { const f = F('hf', () => hindFoot(name, c)); f.position.set(s * .25 * c.fat, 0, .24); f.rotation.y = s * .25; this.sit.add(f); }
    this.arms = [-1, 1].map(s => { const a = F('fl', () => legGeo(name, c, false)); a.position.set(s * .115, .36, .22 * (c.fat + 1) / 2); a.children[1].visible = false; this.sit.add(a); return a; });
    this.standB = F('st', () => standGeo(name, c)); this.stand.add(this.standB);
    this.legs = [[-1, .27], [1, .27], [-1, -.3], [1, -.3]].map(([s, z], i) => { const a = F(i < 2 ? 'fl' : 'bl', () => legGeo(name, c, i > 1)); a.position.set(s * .125 * c.fat, .36, z); this.stand.add(a); return a; });
    this.tg = tailGeo(name, c); this.tail = furMesh(this.tg, c.fur * 1.25, sh); this.tail.children[1].material = inkMat(c.fur * .7); b.add(this.tail);
    const h = this.h = new THREE.Group(); b.add(h); this.hs = new THREE.Group(); h.add(this.hs); this.hs.scale.setScalar(c.head);
    this.hs.add(F('hd', () => headGeo(name, c)));
    this.ears = [-1, 1].map(s => { const p = new THREE.Group(), e = furMesh(G(K + 'ear' + s, () => earGeo(name === 'sage' && s > 0 ? 'sageR' : name, c)), c.fur * .35, 7); p.add(e); p.position.set(s * .225, .225, -.01); this.hs.add(p); return p; });
    this.eyes = [-1, 1].map(s => { const m = new THREE.Mesh(G('eye', () => new THREE.SphereGeometry(1, 32, 24)), eyeMat(c.iris, name === 'sage' ? '#6b7488' : c.base)); m.scale.set(.122, .132, .09); m.position.set(s * .158, .035, .268); m.rotation.y = s * .2; const ln = new THREE.Mesh(m.geometry, inkFlat); ln.scale.set(.134, .1445, .08); ln.position.set(s * .159, .036, .262); ln.rotation.y = s * .2; this.hs.add(m, ln); return m; });
    const nose = new THREE.Mesh(G('nose', () => sculpt((p) => S.smin(S.sph([Math.abs(p[0]), p[1], p[2]], [.02, .012, 0], .02), S.sph(p, [0, -.012, 0], .012), .02), [-.06, -.05, -.04], [.06, .05, .04], 16)), std(name === 'pickles' ? '#6d4b63' : '#f0707f', { roughness: .25 })); nose.position.set(0, -.062, .385); nose.scale.setScalar(1.12); const nl = new THREE.Mesh(nose.geometry, inkFlat); nl.position.set(0, -.063, .374); nl.scale.set(1.42, 1.5, 1.1); this.hs.add(nose, nl);
    const line = inkFlat, ml = (pts) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), 14, .0098, 8), line);
    this.smile = new THREE.Group(); this.smile.add(ml([[0, -.085, .4], [.0, -.12, .398], [.035, -.147, .398], [.085, -.128, .378]]), ml([[0, -.12, .398], [-.035, -.147, .398], [-.085, -.128, .378]]));
    this.flat = new THREE.Group(); this.flat.add(ml([[-.055, -.158, .388], [0, -.146, .4], [.055, -.158, .388]]), ml([[0, -.085, .4], [0, -.146, .4]]));
    this.open = new THREE.Group(); const mo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), std('#4a0f1c', { roughness: .5 })), to = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), std('#ff7f8f', { roughness: .4 })); const ol = new THREE.Mesh(mo.geometry, inkFlat); ol.scale.set(.064, .072, .028); ol.position.z = -.006; this.open.add(ol); mo.scale.set(.052, .06, .03); to.scale.set(.034, .022, .02); to.position.set(0, -.032, .018); this.open.add(mo, to); this.open.position.set(0, -.185, .362); this.hs.add(this.smile, this.flat, this.open);
    const wm = std('#fffaf0', { roughness: .4, emissive: '#fff4e0', emissiveIntensity: .18 }); this.wh = [];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(s * .1, -.1 - i * .025, .345), V3(s * .28, -.06 - i * .05, .33), V3(s * .46, -.07 - i * .085, .22)]), 12, .0052, 6), wm); this.hs.add(w); this.wh.push(w); }
    this.props(name, o);
    this.phase = o.phase ?? ['biscuit', 'sage', 'pickles', 'bean'].indexOf(name) * 1.9;
  }
  props(n, o) {
    if (n === 'biscuit') { const m = new THREE.MeshStandardMaterial({ color: '#cfd6e2', metalness: .9, roughness: .3, side: 2 }), k = this.col = new THREE.Group();
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#000'; for (let r = 0; r < 5; r++) for (let i = 0; i < 20; i++) { x.beginPath(); x.ellipse(i * 25.6 + (r % 2) * 12.8 + 6, 40 + r * 40, 5.5, 8, 0, 0, 7); x.fill(); }
      const tx = new THREE.CanvasTexture(cv); m.alphaMap = tx; m.alphaTest = .5;
      const d = shad(new THREE.Mesh(new THREE.SphereGeometry(.335, 36, 16, 0, 7, 0, 1.45), m)); const r = shad(new THREE.Mesh(new THREE.TorusGeometry(.335, .024, 10, 40), std('#dfe5ee', { metalness: .9, roughness: .25 }))); r.rotation.x = Math.PI / 2; r.position.y = .04;
      for (const s of [-1, 1]) { const hd = shad(new THREE.Mesh(new THREE.TorusGeometry(.06, .015, 8, 16, Math.PI), r.material)); hd.position.set(s * .345, .045, 0); hd.rotation.set(Math.PI / 2, 0, -s * Math.PI / 2); k.add(hd); }
      k.add(d, r); k.position.set(0, .165, -.03); k.rotation.x = -.1; this.hs.add(k); this.ears.forEach((e, i) => { e.position.x = (i ? 1 : -1) * .29; e.position.y = .17; e.scale.setScalar(.86); }); this.earBase = .42; }
    if (n === 'sage') { const m = std('#d9252f', { roughness: .85 }), k = this.neck = new THREE.Group(); const t = shad(new THREE.Mesh(new THREE.TorusGeometry(.225, .055, 10, 32), m)); t.rotation.x = Math.PI / 2 - .12; const tr = shad(new THREE.Mesh(sculpt((p) => Math.max(S.ell(p, [0, 0, 0], [.2 + p[1] * .9, .17, .035]), p[1] - .1), [-.32, -.2, -.06], [.32, .14, .06], 26), m)); tr.position.set(0, -.09, .235); tr.rotation.x = -.3; k.add(t, tr);
      for (const s of [-.35, .35]) { const e = shad(new THREE.Mesh(new THREE.ConeGeometry(.05, .2, 5), m)); e.position.set(s * .3, .02, -.29); e.rotation.set(-1.9, 0, s); k.add(e); } this.b.add(k); }
    if (n === 'pickles') { const k = this.pack = new THREE.Group(), m = std('#f2641c', { roughness: .8 }), d = std('#a83a0a', { roughness: .8 }); const bg = shad(new THREE.Mesh(sculpt((p) => { const q = [Math.max(0, Math.abs(p[0]) - .1), Math.max(0, Math.abs(p[1]) - .12), Math.max(0, Math.abs(p[2]) - .03)]; return Math.hypot(...q) - .06; }, [-.2, -.22, -.12], [.2, .22, .12], 24), m)); const pk = shad(new THREE.Mesh(new THREE.BoxGeometry(.19, .12, .05), d)); pk.position.set(0, -.05, -.09); const bu = shad(new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .02), std('#ffd257', { metalness: .8, roughness: .3 }))); bu.position.set(0, .02, -.125); k.add(bg, pk, bu);
      this.straps = [-1, 1].map(s => shad(new THREE.Mesh(new THREE.TorusGeometry(.17, .02, 8, 20, 3.6), d))); this.straps.forEach((r, i) => { r.position.set((i ? 1 : -1) * .11, .03, .14); r.rotation.set(0, Math.PI / 2, 0); r.rotation.order = 'YXZ'; r.rotation.z = -.2; k.add(r); }); this.b.add(k); }
    if (n === 'bean' && !o.noBell) { const k = this.neck = new THREE.Group(), t = shad(new THREE.Mesh(new THREE.TorusGeometry(.215, .034, 10, 32), std('#2f6bff', { roughness: .5 }))); t.rotation.x = Math.PI / 2 - .12; this.bell = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#ffc21a', metalness: .95, roughness: .18 }); const b = shad(new THREE.Mesh(new THREE.SphereGeometry(.078, 24, 18), m)), r = new THREE.Mesh(new THREE.TorusGeometry(.079, .009, 8, 28), m), s = new THREE.Mesh(new THREE.BoxGeometry(.016, .06, .02), std('#241505')); r.rotation.x = Math.PI / 2; s.position.set(0, -.04, .066); this.bell.add(b, r, s); this.bell.children.forEach(q => q.position.y -= .07); this.bell.position.set(0, -.02, .25); k.add(t, this.bell); this.b.add(k); }
  }
  tailAt(k) { return new THREE.CatmullRomCurve3(this.tailPts).getPoint(k); }
  // p: x,y,z,ry, pose sit|stand|walk|run|leap|fall, face, look [x,y], headY/headX/headZ, ear, blink, pup, arm [l,r], puff
  set(t, p = {}) {
    const c = this.c, ph = this.phase, pose = p.pose || 'sit', sit = pose === 'sit', tt = p.freeze ? 0 : t, face = p.face || 'neutral';
    this.root.position.set(p.x || 0, p.y || 0, p.z || 0); this.root.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0, 'YXZ'); this.root.scale.setScalar(p.s || 1);
    const br = Math.sin(tt * 2.6 + ph) * .012, puff = 1 + (p.puff || 0) * .3, sq = p.sq || 0; this.b.scale.set(c.s * puff * (1 + sq * .5), c.s * (1 + br) * (1 - sq) * (1 + (puff - 1) * .4), c.s * puff * (1 + sq * .5));
    this.sit.visible = sit; this.stand.visible = !sit; this.stand.rotation.set(0, 0, 0); this.stand.position.set(0, 0, 0);
    const shake = face === 'scared' && !p.freeze ? Math.sin(t * 41 + ph) * .005 : 0; let hx = shake, hy = .96, hz = .1 * c.fat, bob = 0, lean = 0;
    if (sit) { this.arms.forEach((a, i) => { const r = p.arm ? p.arm[i] : 0; a.rotation.set(-r, 0, 0); a.position.y = .36 + r * .03; }); }
    else { hy = .84; hz = .5; const w = t * (pose === 'run' ? 17 : 9) * (p.rate || 1) + ph;
      if (pose === 'walk') { const q = [0, Math.PI, Math.PI, 0]; this.legs.forEach((l, i) => { l.rotation.x = .5 * Math.sin(w + q[i]); l.position.y = .36 + .05 * Math.max(0, Math.cos(w + q[i])); }); bob = .02 * Math.abs(Math.sin(w)); }
      else if (pose === 'run') { this.legs.forEach((l, i) => { l.rotation.x = 1.05 * Math.sin(w + (i > 1 ? 2.2 : 0) + (i % 2) * .4); l.position.y = .37; }); bob = .1 * Math.abs(Math.sin(w * .5 + .6)); lean = .16 * Math.sin(w); }
      else if (pose === 'leap') { this.legs.forEach((l, i) => { l.rotation.x = i < 2 ? -1.25 : 1.2; l.position.y = .38; }); lean = p.lean || 0; }
      else if (pose === 'fall') { this.legs.forEach((l, i) => { l.rotation.x = (i < 2 ? -.5 : .5) + .3 * Math.sin(t * 13 + i * 2); l.position.y = .36; }); }
      else this.legs.forEach((l) => { l.rotation.x = 0; l.position.y = .36; });
      this.stand.position.y = bob; this.stand.rotation.x = lean; hy += bob - lean * .45; }
    if (p.crouch) { hy -= p.crouch * .22; this.stand.position.y -= p.crouch * .1; }
    this.h.position.set(hx, hy, hz); this.h.rotation.set((p.headX || 0) + (sit ? .02 : .02) * Math.sin(tt * 1.3 + ph), (p.headY || 0) + .05 * Math.sin(tt * .9 + ph * 2), (p.headZ || 0) + .03 * Math.sin(tt * 1.1 + ph), 'YXZ');
    if (this.neck) { this.neck.position.set(hx, hy - .285, hz - .02); this.neck.rotation.x = sit ? 0 : -.3; if (this.bell) this.bell.rotation.z = (p.ring || .12) * Math.sin(t * (p.ring ? 22 : 3)); }
    if (this.pack) { this.pack.position.set(0, sit ? .5 : .68 + bob, sit ? -.27 : -.02); this.pack.rotation.x = sit ? .18 : 1.45; }
    if (this.col) { const f = p.hat || 0; this.col.position.y = .165 + f * .5; this.col.rotation.z = .06 * Math.sin(tt * 1.7) + (p.hatZ || 0); }
    const wag = p.tail ?? 1, base = sit ? [0, .13, -.3 * c.fat] : [0, .5 + bob, -.42], T = [], up = p.tailUp ?? (sit ? .15 : .75);
    for (let i = 0; i < 6; i++) { const k = i / 5, a = Math.sin(tt * 2.4 * wag + ph - k * 2.2) * .22 * k; T.push(V3(base[0] + a * 1.3 + (sit ? .42 * Math.sin(k * 2.4) : 0), Math.max(.07, base[1] + (sit ? .32 * k * k * (.4 + up * 2) - .04 * Math.sin(k * 3) : up * .62 * k)), base[2] - (sit ? .2 * Math.sin(k * 3) + .1 * k : .42 * k * (1.1 - up * .5) - .12 * k * k * up))); }
    this.tailPts = T; tubeAlong(T, .062 * puff * (1 + (p.puff || 0)), .05 * puff * (1 + (p.puff || 0) * 1.6), 18, 10, this.tg);
    // face
    const F = { neutral: [.72, -.95, 0, .38], happy: [1.02, -.5, 0, .5], scared: [1.1, -1.1, -.12, .24], determined: [.42, -.8, .42, .3], angry: [.3, -.7, .6, .2], sad: [.55, -.95, -.4, .5], wide: [1.2, -1.2, 0, .72], closed: [-.6, -.75, 0, .4] }[face] || [.72, -.95, 0, .38];
    const bl = Math.max(p.blink ?? (p.freeze ? 0 : blinkK(t, ph)), 0);
    this.eyes.forEach((e, i) => { const s = i ? 1 : -1, u = e.material.uniforms; u.up.value = F[0] + (-.55 - F[0]) * bl; u.lo.value = F[1] + (-.62 - F[1]) * bl * .8; u.tilt.value = F[2] * s; u.pup.value = p.pup ?? F[3]; u.look.value.set((p.look?.[0] || 0) - s * .1 + .1 * Math.sin(tt * .7 + ph), p.look?.[1] || 0); u.glow.value = p.eyeGlow || 0; u.tl.value = p.lid3 || 0; u.sd.value = s; });
    const eb = this.earBase || .2, fl = p.ear ?? (face === 'scared' ? .55 : face === 'angry' ? .9 : 0), tw = Math.pow(Math.max(0, Math.sin(tt * .83 + ph * 3)), 24) * .3;
    this.ears.forEach((e, i) => { const s = i ? 1 : -1, y = p.earY ? p.earY[i] : 0; e.rotation.set(-.12 - fl * .35, s * (.22 + fl * .5) + y, -s * (eb + fl * .85 + (i ? tw : 0)), 'YXZ'); });
    const mth = p.mouth || (face === 'scared' || face === 'wide' ? 'open' : face === 'determined' || face === 'angry' || face === 'sad' ? 'flat' : 'smile');
    this.smile.visible = mth === 'smile'; this.flat.visible = mth === 'flat'; this.open.visible = mth === 'open'; const mo = p.mo ?? (.75 + .15 * Math.sin(t * 5)); this.open.scale.set(1, mo, 1);
    return this;
  }
}
