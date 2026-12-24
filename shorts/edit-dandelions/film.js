// "Dandelions" edit: 20 s, 1080x1920, cut on a 78 BPM (6/8) grid: 26 beats = 20.0 s exactly.
// True lens DoF + motion blur by accumulating jittered renders; then bokeh fill, bloom, god rays, flare, leaks, grade, grain.
(function () {
  const { hash, clamp, mix, rng, fib } = VX, V3 = THREE.Vector3;
  const BEAT = 60 / 78, CUT = [0, 4, 9, 12, 16, 22, 26].map(b => b * BEAT), DUR = 20;
  const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 1080), H = Math.round(W * 16 / 9), N = +(Q.get('n') || 16);
  const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(W, H, false); R.autoClear = false; R.outputEncoding = THREE.LinearEncoding; R.getContext().getExtension('EXT_color_buffer_float'); R.getContext().getExtension('OES_texture_float_linear');
  const rt = (w, h, type = THREE.HalfFloatType, depth = false) => new THREE.WebGLRenderTarget(w, h, { type, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: depth });

  // glyph atlas: the bouquet is "written" out of small characters
  const ga = document.createElement('canvas'); ga.width = 512; ga.height = 64; const gx = ga.getContext('2d'); gx.fillStyle = '#000'; gx.fillRect(0, 0, 512, 64); gx.fillStyle = '#fff'; gx.font = 'bold 54px "JetBrains Mono","DejaVu Sans Mono",monospace'; gx.textAlign = 'center'; gx.textBaseline = 'middle';
  [...'o0@+*=#♥'].forEach((c, i) => gx.fillText(c, i * 64 + 32, 34)); const gTex = new THREE.CanvasTexture(ga); gTex.generateMipmaps = true; gTex.minFilter = THREE.LinearMipmapLinearFilter; gTex.anisotropy = 4;

  const COMMON = `
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
  uniform vec3 uSun;uniform float uNight,uDusk;
  vec3 skyLow(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSun),0.);
    vec3 a=mix(vec3(1.05,.42,.17),vec3(.90,.29,.26),uDusk),b=mix(vec3(.70,.24,.34),vec3(.50,.15,.40),uDusk),c=mix(vec3(.17,.12,.42),vec3(.085,.06,.29),uDusk);
    vec3 g=mix(a,b,smoothstep(0.,.17,h));g=mix(g,c,smoothstep(.09,.48,h));
    g+=vec3(1.,.50,.18)*(pow(s,6.)*.35+pow(s,40.)*.75);
    vec3 n=mix(vec3(.060,.018,.105),vec3(.010,.010,.055),smoothstep(0.,.55,h));
    return mix(g,n,uNight);}
  `;
  // ---------- world material
  const VERT = `
  attribute vec3 color;attribute vec4 aData;attribute vec2 aExt;
  #ifdef INST
  attribute vec4 iPos;attribute vec4 iRot;
  #endif
  uniform float uT;uniform vec2 uWind;uniform mat4 uShM;uniform float uCloth;
  varying vec3 vN,vC,vW;varying vec4 vD;varying float vTr;varying vec4 vS;
  vec2 wind(vec2 p,float ph){float g=.5+.5*sin(dot(p,vec2(.9,.5))*1.5-uT*1.9);g*=g;return uWind*(.35+1.1*g)+uWind*.35*sin(uT*2.6+ph)+vec2(-uWind.y,uWind.x)*.3*sin(uT*1.7+ph*1.7);}
  void main(){vec3 p=position,n=normal;vC=color;vD=aData;vTr=aExt.x;
  #ifdef INST
    p*=iPos.w;float cy=cos(iRot.x),sy=sin(iRot.x);mat2 r=mat2(cy,-sy,sy,cy);p.xz=r*p.xz;n.xz=r*n.xz;
    float y=p.y;vec2 b=wind(iPos.xz,iRot.y)+iRot.z*vec2(cos(iRot.y*3.),sin(iRot.y*3.));
    p.xz+=b*y*y;p.y-=dot(b,b)*y*y*.5;p+=iPos.xyz;vC*=.8+.4*iRot.w;
    vec4 w=vec4(p,1.);
  #elif defined(USE_INSTANCING)
    vec4 w=instanceMatrix*vec4(p,1.);n=normalize(mat3(instanceMatrix)*n);
  #else
    vec4 w=modelMatrix*vec4(p,1.);n=normalize(mat3(modelMatrix)*n);
    float f=aExt.y*uCloth;w.x+=f*(.05*sin(uT*2.4+p.y*7.+p.x*4.)+.035*sin(uT*3.7+p.y*13.+p.z*9.)+.05*uWind.x*6.);w.y+=f*.018*sin(uT*3.1+p.x*11.+p.z*8.);w.z+=f*.04*sin(uT*2.1+p.y*6.);
  #endif
    vN=n;vW=w.xyz;vS=uShM*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const FRAG = `
  varying vec3 vN,vC,vW;varying vec4 vD;varying float vTr;varying vec4 vS;
  uniform vec3 uCam,uKey,uAmbT,uAmbB,uPL,uPLc;uniform vec4 uLens;uniform vec2 uJit;uniform float uFog,uGlyph,uEmis,uShade,uTrK;uniform sampler2D uSh,uGl;uniform vec3 uFwd;
  ${COMMON}
  float shadow(){vec3 s=vS.xyz/vS.w*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99)return .75;float a=0.;
    for(int i=0;i<4;i++){float k=6.283*(float(i)/4.+uJit.x),r=(.35+.65*fract(uJit.y+float(i)*.37))*2.6/2048.;a+=step(s.z-.0022,texture2D(uSh,s.xy+vec2(cos(k),sin(k))*r).r);}return a*.25;}
  void main(){
    vec3 tc=vW-uCam;float dist=length(tc);vec3 d=tc/dist,N=normalize(vN);if(dot(N,d)>0.)N=-N;
    float sh=mix(1.,shadow(),uShade),ndl=max(dot(N,uSun),0.),ao=vD.z;
    vec2 q=abs(vD.xy-.5)*2.;float ed=max(q.x,q.y),bev=smoothstep(.72,.98,ed)*(.35+.65*min(uTrK,1.));
    vec2 gu=vec2((vD.w+clamp(vD.x,.04,.96))/8.,vD.y);float g=texture2D(uGl,gu).r;
    vec3 alb=vC*(1.-.16*bev);
    vec3 amb=mix(uAmbB,uAmbT,N.y*.5+.5)*(.35+.65*ao);
    float fw=pow(max(dot(d,uSun),0.),3.);
    vec3 tr=pow(alb,vec3(.8))*vTr*(.16+.95*fw)*(.30+.70*sh)*(.45+.55*ao)*uTrK;
    vec3 c=alb*amb+uKey*(alb*ndl*sh+tr*.62);
    c+=uKey*bev*ndl*sh*.10+uKey*bev*fw*vTr*.05*uTrK*uTrK;
    vec3 pl=uPL-vW;float pd=dot(pl,pl);c+=alb*uPLc*(.35+.65*max(dot(N,normalize(pl)),0.))*ao/(1.+pd*2.2);
    c*=mix(1.,.80+.75*g,uGlyph);c+=alb*uEmis*(.22+2.1*g)*ao;
    float z=dot(tc,uFwd),f=1.-exp(-pow(z*uFog,1.4));vec3 fd=normalize(vec3(d.x,max(d.y,.015),d.z));c=mix(c,skyLow(fd)*.92,f);
    float coc=uLens.x*abs(1./uLens.y-1./max(z,.05))*uLens.z;
    gl_FragColor=vec4(min(c,vec3(40.)),min(coc,90.));}`;
  const DEPTHF = 'void main(){gl_FragColor=vec4(1.);}';

  // ---------- fullscreen helpers
  const fsScene = new THREE.Scene(), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsQ.frustumCulled = false; fsScene.add(fsQ);
  const fsMat = (frag, u, blend) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + frag, depthTest: false, depthWrite: false, ...(blend ? { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true } : { blending: THREE.NoBlending }) });
  const pass = (m, target, clear = true) => { fsQ.material = m; R.setRenderTarget(target); if (clear) R.clear(); R.render(fsScene, fsCam); };
  const tU = () => ({ value: null });

  const skyMat = fsMat(COMMON + `
  uniform vec3 uR,uU,uF;uniform vec2 uTan;uniform float uT,uRidge,uPx;uniform vec4 uShoot;
  float ridge(float a,float s,float q){float x=floor(a*q)/q;return floor((vn(vec2(x*s,s))*.65+vn(vec2(x*s*2.7,s+4.))*.35)*q*.09)/(q*.09);}
  void main(){vec2 p=(vUv*2.-1.)*uTan;vec3 d=normalize(uF+uR*p.x+uU*p.y);vec3 c=skyLow(d);float s=max(dot(d,uSun),0.),h=d.y;
    if(uNight<.5){
      vec2 cp=d.xz/(max(h,0.)+.10);float dr=uT*.012;
      float n=fbm(cp*vec2(.55,1.5)+vec2(dr,0.)),n2=fbm(cp*vec2(1.5,4.2)+vec2(dr*2.,3.));float cl=smoothstep(.50,.78,n*.72+n2*.36)*smoothstep(.015,.12,h)*(1.-smoothstep(.55,1.,h)*.6);
      float lit=smoothstep(.9,.45,n*.72+n2*.36);vec3 cc=mix(vec3(.42,.20,.36),vec3(1.25,.52,.34),clamp(lit*.8+pow(s,5.)*.9,0.,1.));cc+=vec3(1.4,.72,.3)*pow(s,14.)*lit;cc=mix(cc,cc*vec3(.75,.6,.95),uDusk*.6);
      c=mix(c,cc,cl*.78);
      c+=vec3(1.,.62,.28)*pow(s,500.)*2.2;c+=vec3(1.,.80,.50)*smoothstep(.99955,.99972,s)*13.;
      float az=atan(d.x,-d.z);
      for(int i=0;i<3;i++){float k=float(i),r=uRidge*(1.-.27*k)*(.45+ridge(az+k*9.,3.+k*2.,150.))*.075;vec3 hc=mix(vec3(.60,.24,.27),vec3(.23,.10,.20),k/2.);hc+=vec3(1.,.42,.16)*pow(s,24.)*.45;c=mix(c,hc,(1.-smoothstep(r-uPx,r+uPx,h)));}
    }else{
      vec3 bn=normalize(vec3(.62,.55,.30));float b=dot(d,bn);vec2 mp=vec2(atan(d.x,-d.z),h)*2.2;float m1=fbm(mp*1.7+3.),m2=fbm(mp*4.3+9.);
      float band=exp(-b*b*16.);vec3 mw=mix(vec3(.16,.07,.34),vec3(.62,.32,.52),smoothstep(.35,.8,m1))*band*(.35+1.1*m2)*smoothstep(.80,.42,fbm(mp*2.6+20.)*band*1.25);
      c+=mw*.30;c+=vec3(.30,.08,.24)*exp(-max(h,0.)*7.)*.34*(.5+m1);
      for(int l=0;l<4;l++){float sc=26.+float(l)*27.;vec2 sp=vec2(atan(d.x,-d.z),asin(clamp(h,-1.,1.)))*sc;vec2 id=floor(sp),f=fract(sp)-.5;float r=h21(id+float(l)*17.);
        if(r>.62-band*.18){vec2 o=(vec2(h21(id+3.1),h21(id+7.7))-.5)*.7;vec2 e=f-o;float dd=length(e),br=pow(h21(id+1.7),6.)*2.6+.16;float tw=.65+.35*sin(uT*(1.5+4.*h21(id+5.))+r*40.);
          float sz=(.018+.02*h21(id+2.2))*(.9+float(l)*.42)*(.6+.6*min(br,1.3));vec3 sc3=mix(vec3(.72,.80,1.35),vec3(1.35,.95,.72),h21(id+9.));c+=sc3*br*tw*smoothstep(sz*1.6,0.,dd)*2.3;
          if(l==0&&br>1.0){float cr=max(smoothstep(.009,0.,abs(e.x))*smoothstep(.22,0.,abs(e.y)),smoothstep(.009,0.,abs(e.y))*smoothstep(.22,0.,abs(e.x)));c+=sc3*cr*tw*1.2;}}}
      vec2 a=p-uShoot.xy,dir=normalize(vec2(-.86,-.5));float al=dot(a,-dir),pr=abs(dot(a,vec2(-dir.y,dir.x)));c+=vec3(1.1,1.05,1.4)*uShoot.w*smoothstep(.0022,0.,pr)*step(0.,al)*pow(clamp(1.-al/uShoot.z,0.,1.),2.)*3.2;
      float az=atan(d.x,-d.z);for(int i=0;i<2;i++){float k=float(i),r=uRidge*(1.-.35*k)*(.45+ridge(az+k*9.,3.+k*2.,150.))*.075;c=mix(c,mix(vec3(.06,.022,.095),vec3(.022,.012,.05),k),1.-smoothstep(r-uPx,r+uPx,h));}
    }
    gl_FragColor=vec4(c,0.);}`, { uSun: { value: new V3 }, uNight: { value: 0 }, uDusk: { value: 0 }, uR: { value: new V3 }, uU: { value: new V3 }, uF: { value: new V3 }, uTan: { value: new THREE.Vector2 }, uT: { value: 0 }, uRidge: { value: 1 }, uPx: { value: .0005 }, uShoot: { value: new THREE.Vector4 } });
  const skyBlit = fsMat('uniform sampler2D t;uniform vec2 o;uniform float uC;void main(){gl_FragColor=vec4(texture2D(t,vUv+o).rgb,uC);}', { t: tU(), o: { value: new THREE.Vector2 }, uC: { value: 0 } });
  const addMat = fsMat('uniform sampler2D t;uniform float w;void main(){gl_FragColor=texture2D(t,vUv)*w;}', { t: tU(), w: { value: 1 } }, true);
  const bokeh = fsMat(`uniform sampler2D t;uniform vec2 px;uniform float k;float hh(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec4 c=texture2D(t,vUv);float r=min(c.a*k,24.);if(r<.6){gl_FragColor=c;return;}vec3 s=c.rgb;float w=1.;float a=hh(gl_FragCoord.xy)*6.283;
   for(int i=1;i<29;i++){float f=sqrt(float(i)/28.)*r;a+=2.399963;vec4 q=texture2D(t,vUv+vec2(cos(a),sin(a))*f*px);float m=smoothstep(f-2.,f+1.,q.a*k+1.5)*(1.+.12*min(dot(q.rgb,vec3(.33)),6.));s+=q.rgb*m;w+=m;}
   gl_FragColor=vec4(s/w,c.a);}`, { t: tU(), px: { value: new THREE.Vector2(1 / W, 1 / H) }, k: { value: 1.7 / Math.sqrt(N) } });
  const mixMat = fsMat(`uniform sampler2D a,b;uniform float m;void main(){vec4 A=texture2D(a,vUv),B=texture2D(b,vUv);float l=clamp(dot(mix(A.rgb,B.rgb,.5),vec3(.35)),0.,1.);float w=smoothstep(0.,1.,clamp(m*1.5-.5*(1.-l),0.,1.));gl_FragColor=mix(A,B,w);}`, { a: tU(), b: tU(), m: { value: 0 } });
  const down = fsMat(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec3 c=texture2D(t,vUv+(vec2(x,y)-1.5)*px).rgb;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*3.,l);c/=1.+l*.06;}s+=c;}gl_FragColor=vec4(s/16.,1.);}`, { t: tU(), px: { value: new THREE.Vector2 }, th: { value: 0 } });
  const up = fsMat(`uniform sampler2D t;uniform vec2 px;uniform float w;void main(){vec3 s=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)s+=texture2D(t,vUv+vec2(x,y)*px).rgb*(2.-abs(float(x)))*(2.-abs(float(y)));gl_FragColor=vec4(s/16.*w,1.);}`, { t: tU(), px: { value: new THREE.Vector2 }, w: { value: 1 } }, true);
  const rays = fsMat(`uniform sampler2D t;uniform vec2 s;void main(){vec2 d=(s-vUv)*.62/40.;vec2 u=vUv+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.067,.0058))));vec3 c=vec3(0.);float w=1.;for(int i=0;i<40;i++){c+=texture2D(t,u).rgb*w;w*=.955;u+=d;}gl_FragColor=vec4(c/40.,1.);}`, { t: tU(), s: { value: new THREE.Vector2 } });
  const comp = fsMat(COMMON + `uniform sampler2D t,bl,ry;uniform vec2 sp,res;uniform float uSunOn,uLeak,uFade,uT,uBloom,uRays,uBurst;
  float gh(vec2 p,vec2 c,float r){return smoothstep(r,r*.82,length(p-c))*(.35+.65*smoothstep(r*.3,r,length(p-c)));}
  void main(){vec2 as=vec2(res.x/res.y,1.),ctr=vUv-.5;vec2 ca=ctr*dot(ctr,ctr)*.006;
    vec3 c=vec3(texture2D(t,vUv+ca).r,texture2D(t,vUv).g,texture2D(t,vUv-ca).b);
    vec3 b=texture2D(bl,vUv).rgb;c=mix(c,c*.90,1.)+b*uBloom;c+=texture2D(ry,vUv).rgb*uRays*.55;
    if(uSunOn>.01){float o=0.;for(int i=0;i<8;i++){float a=float(i)*.785;o+=smoothstep(1.5,5.,dot(texture2D(t,clamp(sp+vec2(cos(a),sin(a))*.012/as,.002,.998)).rgb,vec3(.4)));}o=o/8.*uSunOn;
      vec2 p=(vUv-.5)*as,s=(sp-.5)*as,v=vUv*as-sp*as;float L=length(v);
      vec3 f=vec3(1.,.50,.22)*(.10*exp(-L*4.2)+.10*exp(-abs(v.y)*70.)*exp(-abs(v.x)*3.));
      f+=vec3(1.,.45,.3)*gh(p,-s*.55,.055)*.05+vec3(.5,.8,.6)*gh(p,-s*.9,.028)*.045+vec3(1.,.6,.8)*gh(p,-s*1.35,.095)*.032+vec3(1.,.75,.4)*gh(p,s*.45,.018)*.06;
      f+=vec3(1.,.4,.5)*smoothstep(.02,0.,abs(length(p+s*.2)-.33))*.012;c+=f*o*1.6;}
    // light leaks: slow warm film burn from the edges
    float n=fbm(vec2(vUv.y*1.6+uT*.22,uT*.13)),n2=fbm(vec2(vUv.y*2.1-uT*.17,4.+uT*.1));
    float le=pow(clamp(1.-vUv.x*(2.1-n*1.3),0.,1.),2.)*smoothstep(.3,.75,n),ri=pow(clamp(1.-(1.-vUv.x)*(2.1-n2*1.2),0.,1.),2.)*smoothstep(.35,.8,n2);
    vec3 lk=vec3(1.,.36,.14)*le*1.1+vec3(1.,.22,.36)*ri*1.0;lk=mix(lk,lk.bgr*vec3(.9,.6,.9),uNight*.7);c+=lk*(uLeak*.55+uBurst*1.0);
    c+=mix(vec3(1.,.52,.26),vec3(.55,.35,.95),uNight)*uBurst*.16*(1.-.7*length(ctr));
    c*=1.-.62*smoothstep(.32,.86,length(ctr*vec2(.92,1.)));
    c*=mix(.41,.62,uNight);
    c=max(c,0.)*uFade*uFade;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);c=pow(c,vec3(1./2.2));
    c=mix(c,c*c*(3.-2.*c),mix(.62,.45,uNight));float l=dot(c,vec3(.3,.59,.11));vec3 shd=mix(vec3(.045,.012,.060),vec3(.018,.008,.055),uNight),hl=mix(vec3(1.03,.985,.90),vec3(1.0,.97,1.03),uNight);
    c=c*mix(vec3(1.),hl,smoothstep(.35,.95,l))+shd*pow(1.-l,3.);c=mix(vec3(l),c,1.16);
    float gr=h21(gl_FragCoord.xy*.731+fract(uT*7.13)*91.7)+h21(gl_FragCoord.yx*.913+fract(uT*3.77)*57.3)-1.;c+=gr*.040*(1.-.55*l);
    c*=smoothstep(0.,.25,uFade);gl_FragColor=vec4(c,1.);}`, { t: tU(), bl: tU(), ry: tU(), sp: { value: new THREE.Vector2 }, res: { value: new THREE.Vector2(W, H) }, uSunOn: { value: 1 }, uLeak: { value: 0 }, uFade: { value: 1 }, uT: { value: 0 }, uBloom: { value: .5 }, uRays: { value: .5 }, uBurst: { value: 0 }, uSun: { value: new V3 }, uNight: { value: 0 }, uDusk: { value: 0 } });

  const rSky = rt(W, H), rSub = rt(W, H, THREE.HalfFloatType, true), rAcc = rt(W, H, THREE.FloatType), rDof = [rt(W, H), rt(W, H)], rMix = rt(W, H), mips = []; for (let i = 1; i < 8; i++) mips.push(rt(Math.max(2, W >> i), Math.max(2, H >> i))); const rRay = rt(W >> 2, H >> 2);
  const SH = 2048, rSh = new THREE.WebGLRenderTarget(SH, SH, { depthBuffer: true }); rSh.depthTexture = new THREE.DepthTexture(SH, SH, THREE.UnsignedIntType); rSh.depthTexture.minFilter = rSh.depthTexture.magFilter = THREE.NearestFilter;

  // ---------- shot container
  class Shot {
    constructor(o) {
      Object.assign(this, { night: 0, dusk: 0, fog: .035, glyph: .22, emis: 0, wind: [.10, -.02], shC: [0, .4, 0], shS: 5, ridge: 1, shade: 1, leak: .3, cloth: 1, bloom: .42, rays: .6, amb: [[.40, .30, .50], [.26, .13, .12]], key: [6.2, 3.0, 1.15], pl: [0, 0, 0], plc: [0, 0, 0] }, o);
      this.sunV = new V3(...this.sun).normalize(); this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true; this.anim = [];
      const v = (a) => ({ value: a });
      this.u = { uT: v(0), uWind: v(new THREE.Vector2(...this.wind)), uShM: v(new THREE.Matrix4), uCloth: v(this.cloth), uCam: v(new V3), uFwd: v(new V3), uKey: v(new V3(...this.key)), uAmbT: v(new V3(...this.amb[0])), uAmbB: v(new V3(...this.amb[1])), uPL: v(new V3(...this.pl)), uPLc: v(new V3(...this.plc)), uLens: v(new THREE.Vector4), uJit: v(new THREE.Vector2), uFog: v(this.fog), uGlyph: v(this.glyph), uEmis: v(this.emis), uShade: v(this.shade), uTrK: v(1), uSh: v(rSh.depthTexture), uGl: v(gTex), uSun: v(this.sunV), uNight: v(this.night), uDusk: v(this.dusk) };
      this.build(this);
    }
    mats(def, extra) { const u = { ...this.u, ...(extra || {}) }, o = { uniforms: u, vertexShader: VERT, defines: def, side: THREE.DoubleSide }; return [new THREE.ShaderMaterial({ ...o, fragmentShader: FRAG, blending: THREE.NoBlending }), new THREE.ShaderMaterial({ ...o, fragmentShader: DEPTHF })]; }
    add(mesh, ms) { mesh.material = ms[0]; mesh.userData = { m: ms[0], d: ms[1] }; mesh.frustumCulled = false; this.scene.add(mesh); return mesh; }
    inst(geo, list) { // list of [x,y,z,scale,yaw,phase,lean,tint]
      if (!list.length) return; const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
      const a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 4); list.forEach((q, i) => { a.set(q.slice(0, 4), i * 4); b.set(q.slice(4, 8), i * 4); });
      g.setAttribute('iPos', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iRot', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = list.length;
      this.mi = this.mi || this.mats({ INST: 1 }, this.fieldU); return this.add(new THREE.Mesh(g, this.mi[0]), this.mi);
    }
    rigid(geo, extra) { return this.add(new THREE.Mesh(geo), this.mats({}, extra)); }
    swarm(geo, n, fn, extra) { // fn(i,t,obj) sets position/quaternion/scale
      const m = new THREE.InstancedMesh(geo, undefined, n), o = new THREE.Object3D(); this.add(m, this.mats({}, extra));
      this.anim.push(t => { for (let i = 0; i < n; i++) { fn(i, t, o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }); return m;
    }
  }

  // ---------- shared geometry (built once)
  const G = {}, once = (k, f) => G[k] || (G[k] = f());
  const KINDS = [['daisy', 'white', .72, .085], ['cosmos', 'pink', .80, .095], ['cosmos', 'blush', .74, .09], ['poppy', 'coral', .70, .085], ['daisy', 'lav', .62, .075], ['rose', 'peach', .60, .075], ['dandy', '', .50, .062], ['spike', 'lav', .66, .045], ['tulip', 'rose', .64, .07], ['spike', 'blue', .6, .04], ['daisy', 'cream', .66, .08], ['cosmos', 'lav', .78, .088]];
  const fl = (i, lod) => once(`f${i}_${lod}`, () => { const k = KINDS[i], vs = [.0075, .0155, .034][lod]; return VX.flower(k[0], k[1], vs, k[2], k[3] * [1, 1.08, 1.3][lod], i + 1, .9); });
  const gr = (l) => once('g' + l, () => l === 0 ? VX.grass(.011, 22, .46, .34, 3) : l === 1 ? VX.grass(.02, 12, .42, .5, 5) : VX.grass(.05, 9, .36, 1.3, 7));
  const puffG = (l) => once('p' + l, () => l === 0 ? VX.puff(.0085, .74, .085, 150, 2) : VX.puff(.017, .72, .085, 60, 4));
  const seedGold = () => once('sg', () => VX.seed(.080, .042, 9, 3, .0062, [1, .62, .30])); const seedHi = () => once('sh', () => VX.seed(.080, .040, 13, 5, .0042)), seedLo = () => once('sl', () => VX.seed(.080, .042, 9, 3, .0062)), dustG = () => once('d', () => { const g = new VX.GeoBuf(); g.box([0, 0, 0], .006, [1, .85, .6], 1); return g.done(); });

  // field around camera ground point c, looking to -z. keep(x,z) returns false to leave gaps
  function field(S, c, o) {
    const r = rng(o.seed || 1), L = [[], [], []].map(() => KINDS.map(() => [])), P = [[], []], GR = [[], [], []], keep = o.keep || (() => true), den = o.den || 1;
    const ring = (n, r0, r1, l) => { for (let i = 0; i < n; i++) { const d = Math.sqrt(mix(r0 * r0, r1 * r1, r())), a = (r() - .5) * (l === 2 ? 1.15 : l === 1 ? 1.7 : 2.6), x = c[0] + Math.sin(a) * d, z = c[1] - Math.cos(a) * d, q = [x, 0, z, .78 + .42 * r(), (r() - .5) * 1.6, r() * 6.28, .10 * r(), r()]; if (!keep(x, z)) continue; const patch = VX.hash(Math.floor(x * .8), Math.floor(z * .8), 3), k = Math.floor(r() < .5 ? patch * 11.99 : r() * 11.99); if (r() < (o.puffs || .10) && l < 2) P[l].push(q); else L[l][k].push(q); } };
    ring(100 * den, o.near || .5, 3.2, 0); ring(560 * den, 3.2, 11, 1); ring(2300 * den, 11, 62, 2);
    const gring = (n, r0, r1, l) => { for (let i = 0; i < n; i++) { const d = Math.sqrt(mix(r0 * r0, r1 * r1, r())), a = (r() - .5) * (l === 2 ? 1.15 : l === 1 ? 1.8 : 3), x = c[0] + Math.sin(a) * d, z = c[1] - Math.cos(a) * d; if (keep(x, z) || l) GR[l].push([x, 0, z, .75 + .5 * r(), r() * 6.28, r() * 6.28, .1 * r(), r()]); } };
    gring(230 * den, o.near || .4, 3.2, 0); gring(900 * den, 3.2, 12, 1); gring(1700 * den, 12, 60, 2);
    // keep only what the camera path can ever see (plus a margin for blur, sway and shadow casters); near first for early-z
    const idx = SHOTS.findIndex(s => s.build === S.build), views = []; for (let q = 0; q <= 14; q++) { const c = S.cam(mix(CUT[idx] - .5, CUT[idx + 1] + .5, q / 14)), dx = c.look[0] - c.pos[0], dz = c.look[2] - c.pos[2], n = Math.hypot(dx, dz); views.push([c.pos[0], c.pos[2], dx / n, dz / n, Math.tan(c.fov * Math.PI / 360) * 9 / 16 * 1.12]); }
    const mid = views[7], cull = (l, m) => l.filter(q => views.some(w => { const x = q[0] - w[0], z = q[2] - w[1], d = x * w[2] + z * w[3]; return d > -.15 && Math.abs(x * -w[3] + z * w[2]) < d * w[4] + m; })).sort((a, b) => Math.hypot(a[0] - mid[0], a[2] - mid[1]) - Math.hypot(b[0] - mid[0], b[2] - mid[1]));
    L.forEach((l, li) => l.forEach((q, k) => { l[k] = cull(q, .34); })); P.forEach((q, l) => { P[l] = cull(q, .34); }); GR.forEach((q, l) => { GR[l] = cull(q, [.36, .42, .85][l]); });
    L.forEach((l, li) => l.forEach((q, k) => S.inst(fl(k, li), q))); P.forEach((q, l) => S.inst(puffG(l), q)); GR.forEach((q, l) => S.inst(gr(l), q));
    const g = new VX.GeoBuf(); for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { const x = (i - 20) * 5, z = 6 - j * 5, h = VX.hash(i, j); g.quad([[x, 0, z], [x + 5, 0, z], [x + 5, 0, z - 5], [x, 0, z - 5]], [0, 1, 0], [.035 + .02 * h, .055, .03], [1, 1, 1, 1], 0, 0, 0); } S.rigid(g.done(), { uGlyph: { value: 0 }, uEmis: { value: 0 } });
  }
  // free seeds drifting through a box
  function air(S, n, c, s, v, o = {}) {
    S.swarm(o.geo || seedLo(), n, (i, t, q) => { const a = VX.hash(i, 1, o.sd || 0), b = VX.hash(i, 2, o.sd || 0), d = VX.hash(i, 3, o.sd || 0), k = .6 + .8 * VX.hash(i, 4), w = (x) => x - Math.floor(x);
      q.position.set(c[0] + (w(a + v[0] * k * t / s[0]) - .5) * s[0] + .05 * Math.sin(t * .9 * k + i), c[1] + (w(b + v[1] * k * t / s[1]) - .5) * s[1] + .06 * Math.sin(t * 1.2 * k + i * 2), c[2] + (w(d + v[2] * k * t / s[2]) - .5) * s[2]);
      q.rotation.set(.45 * Math.sin(t * .8 * k + i), i * 1.7 + t * .5 * (b - .5), .5 * Math.cos(t * .7 * k + i * 1.3) - .25); q.scale.setScalar((o.sc || 1) * (.7 + .6 * a)); }, o.u);
  }
  // hero puff: every seed separate; rel(i,d) gives release time (or 1e9)
  function heroPuff(S, c, rad, n, geo, rel, vel, o = {}) {
    const up = new V3(0, 1, 0), d = new V3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), D = []; for (let i = 0; i < n; i++) D.push(fib(i, n)); const L = rad / .10;
    S.swarm(geo, n, (i, t, q) => { const b = D[i], sw = o.sway ? o.sway(t) : [0, 0, 0], jt = .02 * Math.sin(t * 5 + i * 1.9); d.set(b[0] + jt, b[1], b[2] + jt * .7).normalize(); qa.setFromUnitVectors(up, d); const e = t - rel(i, b); q.position.set(c[0] + sw[0] + d.x * rad * .17, c[1] + sw[1] + d.y * rad * .17, c[2] + sw[2] + d.z * rad * .17); q.scale.setScalar(L * (.94 + .12 * hash(i, 8)));
      if (e > 0) { const k = .7 + .7 * hash(i, 5), f = e * e / (e + .5); q.position.x += vel[0] * f * k + d.x * .10 * f + .03 * Math.sin(e * 3 + i) * f; q.position.y += vel[1] * f * k + d.y * .10 * f + .035 * Math.sin(e * 2.3 + i * 2) * f; q.position.z += vel[2] * f * (.4 + 1.2 * hash(i, 6)) + d.z * .12 * f; qb.setFromEuler(new THREE.Euler(.5 * Math.sin(e * 1.4 + i), i, -.35 + .4 * Math.sin(e * 1.1 + i * 2))); qa.slerp(qb, clamp(e * .8)); }
      q.quaternion.copy(qa); }, o.u);
    const g = new VX.GeoBuf(), s = rad * .05; for (let i = 0; i < 60; i++) { const b = fib(i, 60); g.box([c[0] + b[0] * rad * .15, c[1] + b[1] * rad * .15, c[2] + b[2] * rad * .15], s, VX.hex(0x8a5a30), .5); }
    const st = o.stem || [0, -.6, 0]; for (let i = 0; i < 70; i++) { const t = i / 70; g.box([c[0] + st[0] * t, c[1] - rad * .14 + st[1] * t, c[2] + st[2] * t * t], [s * 1.1, Math.abs(st[1]) / 69, s * 1.1], VX.mix3(VX.C.lime, VX.C.dgreen, t), .8); }
    const m = S.rigid(g.done()); if (o.sway) S.anim.push(t => m.position.set(...o.sway(t)));
  }

  const lerp3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const cam = (pos, look, fov, focus, ap, roll = 0) => ({ pos, look, fov, focus, ap, roll });
  const SHOTS = [
    { // 1 HOOK: macro dandelion, backlit, seeds let go
      sun: [.10, .13, -1], shS: 2.4, shC: [0, .62, -.6], wind: [.085, -.02], fog: .045, leak: .35, glyph: .30, rays: .55,
      build(S) { field(S, [0, .95], { seed: 11, near: .55, keep: (x, z) => !(Math.abs(x) < .20 && z > -.55) }); const sway = t => [.014 * Math.sin(t * 1.5) + .01 * t, .004 * Math.sin(t * 2.1), .008 * Math.sin(t * 1.1)];
        heroPuff(S, [0, .92, 0], .122, 118, seedHi(), (i, b) => (hash(i, 77) < .46 && b[0] + b[1] * .6 > -.35) ? .05 + 2.3 * hash(i, 9) + (1 - b[0]) * .25 : 1e9, [.30, .20, .08], { u: { uTrK: { value: .72 } }, sway, stem: [.03, -.9, -.05] });
        air(S, 34, [0, 1.05, -.6], [2.2, 1.3, 2.4], [.16, .05, .03], { sd: 3 }); air(S, 120, [0, .95, -.8], [2.4, 1.6, 3], [.06, .03, .02], { geo: dustG(), sd: 5, u: { uEmis: { value: 1.6 } } }); },
      cam: t => { const k = t / 3.4; return cam([-.13 + .20 * k, .90 + .03 * k, 1.20 - .20 * k], [.02 * k, .990, 0], 30, 1.12 - .20 * k, .026); },
    },
    { // 2 DREAM: glide over the field into the sunset
      sun: [.02, .10, -1], shS: 9, shC: [0, .3, -2.5], wind: [.09, .02], fog: .026, leak: .25, ridge: 1.15, rays: .75, glyph: .2,
      build(S) { field(S, [0, 3.2], { seed: 23, near: .7, den: 1.25, puffs: .16 }); air(S, 90, [0, 1.5, -1.5], [5, 2.6, 8], [.20, .10, .12], { sd: 9 }); air(S, 14, [0, 1.25, 1.6], [1.3, 1.0, 1.4], [.12, .05, .06], { sd: 15, geo: seedHi() }); air(S, 160, [0, 1.2, -1], [5, 2.4, 7], [.08, .04, .03], { geo: dustG(), sd: 6, u: { uEmis: { value: 1.8 } } }); },
      cam: t => { const k = ss(-.2, 1.15, (t - CUT[1]) / 3.85) , l = (t - CUT[1]) / 3.85; return cam([-.30 + .42 * l, .86 + .50 * k, 3.1 - 1.15 * l], [.02, 1.12 + .42 * k, -4], 40, 2.3 + .6 * l, .013, .012 - .02 * l); },
    },
    { // 3a EMOTION: she lifts a dandelion to the light
      sun: [-.075, .098, -1], shS: 5, shC: [0, .7, 0], wind: [.10, -.02], fog: .034, leak: .8, ridge: .9, dusk: .22, rays: .8, amb: [[.17, .12, .25], [.12, .06, .09]],
      build(S) { field(S, [0, 4.2], { seed: 37, near: 1.0, den: 1.1, keep: (x, z) => Math.hypot(x, z) > .33 }); const g = once('ga', () => VX.girl(.0155, 'raise', .2)), m = S.rigid(g.geo, { uGlyph: { value: .06 }, uTrK: { value: .15 }, uFog: { value: .008 } }); m.rotation.y = Math.PI;
        const h = [-g.hand[0], g.hand[1], -g.hand[2]]; heroPuff(S, [h[0] + .0, h[1] + .20, h[2]], .07, 120, seedLo(), (i, b) => hash(i, 7) < .55 ? 7.6 + 1.9 * hash(i, 3) : 1e9, [.34, .20, .15], { stem: [0, -.24, 0] });
        air(S, 60, [0, 1.6, -.5], [3.4, 2.4, 5], [.22, .09, .04], { sd: 19 }); air(S, 130, [0, 1.4, 0], [3.2, 2.4, 5], [.08, .04, .03], { geo: dustG(), sd: 8, u: { uEmis: { value: 1.6 } } }); },
      cam: t => { const l = (t - CUT[2]) / 2.31; return cam([.10 - .06 * l, 1.18 + .03 * l, 4.45 - .55 * l], [-.045, 1.36 + .02 * l, 0], 28.5, 4.45 - .55 * l, .024); },
    },
    { // 3b EMOTION: profile, she makes the wish
      sun: [.052, .083, -1], shS: 3, shC: [0, 1.3, 0], wind: [.11, 0], fog: .034, leak: .6, ridge: .9, dusk: .42, rays: .85, glyph: .16, cloth: .9, amb: [[.13, .09, .22], [.10, .05, .08]],
      build(S) { field(S, [0, 2.6], { seed: 41, near: 1.5, den: 1, keep: (x, z) => z < -.5 }); const g = once('gb', () => VX.girl(.0078, 'blow', .9)), m = S.rigid(g.geo, { uGlyph: { value: .06 }, uTrK: { value: .07 }, uFog: { value: .008 } }); m.rotation.y = Math.PI / 2; const c = [.335, 1.575, 0];
        heroPuff(S, c, .066, 150, seedHi(), (i, b) => hash(i, 7) < .86 ? 9.75 + .9 * (1 + b[0]) * .5 + 1.1 * hash(i, 3) : 1e9, [.36, .25, .10], { stem: [-.045, -.19, -.03] });
        air(S, 36, [.2, 1.6, -.6], [2, 1.5, 2.6], [.26, .08, .03], { sd: 29 }); air(S, 110, [0, 1.5, -.5], [2, 1.6, 3], [.08, .03, .02], { geo: dustG(), sd: 12, sc: .6, u: { uEmis: { value: 1.7 } } }); },
      cam: t => { const l = (t - CUT[3]) / 3.08; return cam([.06 + .06 * l, 1.47 + .02 * l, 2.72 - .26 * l], [.105 + .05 * l, 1.535 + .02 * l, 0], 27, 2.72 - .26 * l, .024); },
    },
    { // 4 MAGIC: the wish blooms in the night sky
      sun: [-.5, .55, .55], night: 1, fog: .05, shS: 3.2, shC: [0, 1.6, 0], wind: [.07, 0], leak: .35, ridge: .8, glyph: .75, emis: .42, rays: 0, bloom: .60, cloth: 0, key: [.92, .80, 1.65], amb: [[.12, .10, .32], [.20, .07, .20]], pl: [0, 1.7, 0], plc: [1.5, .66, .40], fieldU: { uKey: { value: new V3(.26, .22, .58) }, uEmis: { value: .035 }, uAmbT: { value: new V3(.05, .045, .16) }, uAmbB: { value: new V3(.07, .025, .08) } },
      build(S) { field(S, [0, 4.6], { seed: 53, near: 1.6, den: .8, puffs: .3, keep: (x, z) => z < 2.6 }); const b = once('bq', () => VX.bouquet(.0125)), grp = S.rigid(b.geo); const CY = 1.80, rot = t => -.5 + (t - 12.3) * .46, bob = t => CY + .025 * Math.sin(t * 1.3);
        S.anim.push(t => { grp.position.set(0, bob(t), 0); grp.rotation.set(.10, rot(t), 0); grp.updateMatrixWorld(); });
        const up = new V3(0, 1, 0), d = new V3(), M = 90; S.swarm(seedLo(), b.puffs.length * M, (i, t, q) => { const p = b.puffs[Math.floor(i / M)], j = i % M, f = fib(j, M); d.set(...f); q.position.set(p.c[0] + d.x * .016, p.c[1] + d.y * .016, p.c[2] + d.z * .016); q.quaternion.setFromUnitVectors(up, d); q.scale.setScalar(.95); q.position.applyMatrix4(grp.matrixWorld); q.quaternion.premultiply(grp.quaternion); }, { uEmis: { value: .55 }, uGlyph: { value: 0 } });
        // seeds spiral up around it like slow fireworks
        S.swarm(seedGold(), 100, (i, t, q) => { const a0 = hash(i, 1) * 6.283, k = .5 + hash(i, 2), u = (hash(i, 3) + (t - 12) * .085 * k) % 1, r = .72 + .9 * hash(i, 4) + .15 * Math.sin(t + i), a = a0 + t * .30 * k + u * 2.4; q.position.set(Math.cos(a) * r, .55 + u * 2.7, Math.sin(a) * r); q.rotation.set(.4 * Math.sin(t + i), a, .4 * Math.cos(t * .8 + i)); q.scale.setScalar(.75 + .5 * hash(i, 6)); }, { uEmis: { value: .9 }, uGlyph: { value: 0 } });
        S.swarm(dustG(), 260, (i, t, q) => { const k = .4 + hash(i, 2), u = (hash(i, 3) + t * .06 * k) % 1, r = .35 + 1.7 * hash(i, 4), a = hash(i, 1) * 6.283 + t * .35 * k + u * 3; q.position.set(Math.cos(a) * r, .3 + u * 3.1, Math.sin(a) * r); q.scale.setScalar((.5 + .9 * hash(i, 7)) * (.45 + .55 * Math.sin(t * 3 * k + i * 2) ** 2)); }, { uEmis: { value: 5.5 }, uGlyph: { value: 0 } }); },
      cam: t => { const l = (t - CUT[4]) / 4.6, e = ss(-.1, 1.1, l); return cam([.25 - .45 * l, 1.32 + .20 * e, 5.0 - .75 * e], [0, 1.86, 0], 33, 4.8 - .75 * e, .030, -.02 + .035 * l); },
    },
    { // 5 END: back to the field, last light
      sun: [.03, .055, -1], dusk: .62, shS: 9, shC: [0, .3, -1.5], wind: [.07, .015], fog: .030, leak: .45, ridge: 1.0, rays: .7, glyph: .2, amb: [[.32, .22, .46], [.20, .09, .12]], key: [5.6, 2.35, 1.0],
      build(S) { field(S, [0, 3.2], { seed: 67, near: .9, den: 1.25, puffs: .2, keep: (x, z) => !(z > 1.2 && Math.abs(x) < .25) }); heroPuff(S, [.17, .93, 1.55], .085, 130, seedHi(), (i) => hash(i, 7) < .3 ? 17 + 2.4 * hash(i, 3) : 1e9, [.2, .22, .05], { u: { uTrK: { value: .72 } }, stem: [.02, -.9, 0], sway: t => [.012 * Math.sin(t * 1.4), 0, 0] });
        air(S, 70, [0, 1.5, -1], [4.4, 2.6, 7], [.12, .10, .05], { sd: 39 }); air(S, 140, [0, 1.2, -.5], [4, 2.4, 6], [.05, .04, .03], { geo: dustG(), sd: 16, u: { uEmis: { value: 1.6 } } }); },
      cam: t => { const l = (t - CUT[5]) / 3.08, e = ss(-.25, 1.25, l); return cam([-.05, .92 + .26 * e, 2.75 + .35 * e], [.02, 1.22 + .22 * e, -2], 38, 1.25 + .4 * e, .013, 0); },
    },
  ];
  const shots = {}; const getShot = i => shots[i] || (shots[i] = new Shot(SHOTS[i]));

  // ---------- render one shot to a DoF'd HDR target
  const C3 = new THREE.PerspectiveCamera(40, W / H, .03, 260), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60);
  const swap = (S, k) => S.scene.traverse(m => { if (m.isMesh) m.material = m.userData[k]; });
  function setCam(c) { C3.fov = c.fov; C3.position.set(...c.pos); C3.up.set(Math.sin(c.roll), Math.cos(c.roll), 0); C3.lookAt(...c.look); C3.updateProjectionMatrix(); C3.updateMatrixWorld(); }
  function renderShot(i, t, out) {
    const S = getShot(i), u = S.u, c0 = S.cam(t); setCam(c0);
    const X = new V3, Y = new V3, Z = new V3; C3.matrixWorld.extractBasis(X, Y, Z); const F = Z.clone().negate(), tan = Math.tan(c0.fov * Math.PI / 360);
    const sp = S.sunV.clone(), sz = sp.dot(F), sun = [.5 + .5 * sp.dot(X) / sz / (tan * W / H), .5 + .5 * sp.dot(Y) / sz / tan];
    const s = skyMat.uniforms; s.uSun.value.copy(S.sunV); s.uNight.value = S.night; s.uDusk.value = S.dusk; s.uR.value.copy(X); s.uU.value.copy(Y); s.uF.value.copy(F); s.uTan.value.set(tan * W / H, tan); s.uT.value = t; s.uRidge.value = S.ridge; s.uPx.value = tan / H * 1.2;
    const st = (t - 18 * BEAT) / .9; s.uShoot.value.set(mix(.17, -.13, st), mix(.31, .135, st), .13, S.night && st > 0 && st < 1 ? Math.sin(Math.PI * st) : 0);
    pass(skyMat, rSky);
    // shadow
    u.uT.value = t; S.anim.forEach(f => f(t)); const sc = new V3(...S.shC), r = S.shS; oc.left = -r; oc.right = r; oc.top = r; oc.bottom = -r; oc.position.copy(sc).addScaledVector(S.sunV, 25); oc.lookAt(sc); oc.updateProjectionMatrix(); oc.updateMatrixWorld(); u.uShM.value.multiplyMatrices(oc.projectionMatrix, oc.matrixWorldInverse);
    swap(S, 'd'); u.uSh.value = null; R.setRenderTarget(rSh); R.clear(); R.render(S.scene, oc); swap(S, 'm'); u.uSh.value = rSh.depthTexture;
    // accumulate
    R.setRenderTarget(rAcc); R.setClearColor(0, 0); R.clear();
    for (let k = 0; k < N; k++) {
      const tt = t + (((k * 7) % N + .5) / N - .5) * .55 / 30, c = S.cam(tt), rad = Math.sqrt((k + .5) / N) * c.ap, an = k * 2.399963, dx = Math.cos(an) * rad, dy = Math.sin(an) * rad;
      setCam(c); C3.matrixWorld.extractBasis(X, Y, Z); C3.position.addScaledVector(X, dx).addScaledVector(Y, dy); C3.updateMatrixWorld();
      const e = C3.projectionMatrix.elements, jx = ((k * .618034) % 1 - .5), jy = ((k * .754877) % 1 - .5), P0 = e[0], P1 = e[5]; e[8] += -P0 * dx / c.focus + jx * 2 / W; e[9] += -P1 * dy / c.focus + jy * 2 / H; C3.projectionMatrixInverse.copy(C3.projectionMatrix).invert();
      u.uT.value = tt; S.anim.forEach(f => f(tt)); u.uCam.value.copy(C3.position); u.uFwd.value.copy(Z).negate(); u.uLens.value.set(c.ap, c.focus, P1 * H / 2, 0); u.uJit.value.set((k * .618) % 1, (k * .381) % 1);
      const cInf = c.ap / c.focus * P1 * H / 2; skyBlit.uniforms.t.value = rSky.texture; skyBlit.uniforms.uC.value = Math.min(cInf, 90); skyBlit.uniforms.o.value.set((-dx / c.focus * P0) / 2 * (S.night ? .12 : 1), (-dy / c.focus * P1) / 2 * (S.night ? .12 : 1)); if (S.night) skyBlit.uniforms.uC.value = 2; skyBlit.uniforms.o.value.multiplyScalar(S.night ? 1 : .35);
      pass(skyBlit, rSub); R.setRenderTarget(rSub); R.clearDepth(); R.render(S.scene, C3);
      addMat.uniforms.t.value = rSub.texture; addMat.uniforms.w.value = 1 / N; pass(addMat, rAcc, false);
    }
    bokeh.uniforms.t.value = rAcc.texture; pass(bokeh, out);
    return { S, sun };
  }

  const TR = [0, .34, .40, .30, .46, .42]; // half-width of each dissolve
  function renderFrame(t) {
    t = Math.min(t, DUR); let i = 0; while (i < 5 && t >= CUT[i + 1]) i++;
    let a = i, b = -1, m = 0, burst = 0; for (let c = 1; c < 6; c++) { const d = t - CUT[c]; if (Math.abs(d) < TR[c]) { a = c - 1; b = c; m = (d / TR[c] + 1) / 2; } burst += Math.exp(-((d / .22) ** 2)) * (c === 3 ? .45 : .8); }
    const A = renderShot(a, t, rDof[0]); let src = rDof[0], B = null;
    if (b >= 0) { B = renderShot(b, t, rDof[1]); mixMat.uniforms.a.value = rDof[0].texture; mixMat.uniforms.b.value = rDof[1].texture; mixMat.uniforms.m.value = m; pass(mixMat, rMix); src = rMix; }
    const g = k => B ? mix(A.S[k], B.S[k], m) : A.S[k], D = (m > .5 && B) ? B : A;
    // bloom pyramid
    let pv = src; mips.forEach((r, q) => { down.uniforms.t.value = pv.texture; down.uniforms.px.value.set(1 / pv.width, 1 / pv.height); down.uniforms.th  .value = q === 0 ? 1.5 : 0; pass(down, r); pv = r; });
    rays.uniforms.t.value = mips[1].texture; rays.uniforms.s.value.set(...D.sun); pass(rays, rRay);
    for (let q = mips.length - 1; q > 0; q--) { up.uniforms.t.value = mips[q].texture; up.uniforms.px.value.set(1 / mips[q].width, 1 / mips[q].height); up.uniforms.w.value = .82; pass(up, mips[q - 1], false); }
    const u = comp.uniforms; u.t.value = src.texture; u.bl.value = mips[0].texture; u.ry.value = rRay.texture; u.sp.value.set(...D.sun); u.uT.value = t; u.uNight.value = g('night'); u.uDusk.value = g('dusk');
    u.uSunOn.value = D.S.night ? 0 : (B ? Math.abs(m - .5) * 2 : 1); u.uLeak.value = g('leak'); u.uBloom.value = g('bloom') * .13; u.uRays.value = B ? g('rays') * Math.abs(m - .5) * 2 : g('rays'); u.uBurst.value = burst;
    u.uFade.value = (1 - ss(18.7, 19.93, t)); pass(comp, null);
    text(t);
  }
  // ---------- typography: word-by-word focus pull
  function text(t) { document.querySelectorAll('.cap').forEach(el => { const s = +el.dataset.s, e = +el.dataset.e; el.style.visibility = t > s && t < e + .6 ? 'visible' : 'hidden'; const out = 1 - ss(e - .1, e + .45, t); [...el.querySelectorAll('span')].forEach((w, i) => { const k = ss(0, .62, t - s - i * .11); w.style.opacity = k * out; w.style.filter = `blur(${((1 - k) * 12 + (1 - out) * 8).toFixed(2)}px)`; w.style.transform = `translateY(${((1 - k) * 20 - (1 - out) * 10).toFixed(2)}px)`; }); const p = clamp((t - s) / (e - s)); el.style.letterSpacing = (.004 + .012 * p) + 'em'; }); }
  window.R_info = () => { const o = []; getShot(1).scene.traverse(m => m.isMesh && o.push([(m.geometry.index.count / 3) * (m.geometry.instanceCount < 1e9 ? m.geometry.instanceCount : (m.count || 1)) | 0])); return o.flat().join(' ') + ' = ' + o.flat().reduce((a, b) => a + b, 0); };
  window.renderFrame = renderFrame; window.CUT = CUT; window.ready = true;
})();
