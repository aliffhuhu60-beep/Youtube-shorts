// One Wish — shared episode engine (Part 3+). Renderer, camera, dust, captions, title, reveal flash, end card.
// Each epNN/scene.html sets window.EP = { title, revealLine, build(S), shots: [fn...] } and loads this file.
// Gaya sama seperti Part 1–2 (rujuk SERIES_PROMPT.md). Hanya untuk siri One Wish.
const T = THREE, R = Rig, W = World;
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920);
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
document.body.insertBefore(renderer.domElement, document.body.firstChild);
const camera = new T.PerspectiveCamera(50, 1080 / 1920, 0.05, 300);

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const eout = x => 1 - Math.pow(1 - clamp(x), 3);
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new T.Vector3(x, y, z);
function cam(pos, look, fov = 45, o = {}) {
  const sh = o.shake === undefined ? 0.01 : o.shake, t = o.t || 0;
  camera.up.copy(o.up || V(0, 1, 0));
  camera.position.copy(pos);
  camera.position.x += (Math.sin(t * 1.7) * 0.6 + Math.sin(t * 4.3) * 0.25) * sh * 4;
  camera.position.y += (Math.cos(t * 1.3) * 0.6 + Math.sin(t * 3.7) * 0.25) * sh * 4;
  camera.fov = fov; camera.updateProjectionMatrix();
  camera.lookAt(look); if (o.roll) camera.rotateZ(o.roll);
}
function add(scene, av, x, y, z, ry = 0) { av.position.set(x, y, z); av.rotation.y = ry; scene.add(av); return av; }
function headPos(av) { av.updateMatrixWorld(true); return av.userData.head.getWorldPosition(new T.Vector3()); }
function fwd(ry) { return V(Math.sin(ry), 0, Math.cos(ry)); }

// ---------- dust + bokeh (follows the camera) ----------
function dotTex(soft) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(soft, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }
const dust = new T.Group();
const N = 260, dg = new T.BufferGeometry(), dpos = new Float32Array(N * 3), dseed = [];
let _r = 11; const rnd = () => (_r = (_r * 48271) % 2147483647) / 2147483647;
for (let i = 0; i < N; i++) dseed.push([rnd() * 2 - 1, rnd() * 2 - 1, rnd(), rnd() * 7]);
dg.setAttribute('position', new T.BufferAttribute(dpos, 3));
const dustPts = new T.Points(dg, new T.PointsMaterial({ size: 0.03, map: dotTex(0.3), transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: '#fff0c8', opacity: 0.85 }));
dust.add(dustPts);
const bg = new T.BufferGeometry(), bpos = new Float32Array(18 * 3); bg.setAttribute('position', new T.BufferAttribute(bpos, 3));
const bokeh = new T.Points(bg, new T.PointsMaterial({ size: 0.22, map: dotTex(0.6), transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: '#ffd89a', opacity: 0.35 }));
dust.add(bokeh);
function updDust(t, scene, tint = '#fff0c8') {
  scene.add(dust); dustPts.material.color.set(tint);
  const f = new T.Vector3(); camera.getWorldDirection(f);
  const up = camera.up.clone(), right = f.clone().cross(up).normalize(); const u2 = right.clone().cross(f).normalize();
  for (let i = 0; i < N; i++) { const [a, b, c, s] = dseed[i]; const depth = 0.4 + c * 3.2; const w = depth * 0.62;
    const x = ((a * w + Math.sin(t * 0.3 + s) * 0.15 + t * 0.02) % w), y = (((b * w * 1.8 + t * 0.05 + Math.cos(t * 0.4 + s) * 0.1) % (w * 1.8)) + w * 1.8) % (w * 1.8) - w * 0.9;
    const p = camera.position.clone().addScaledVector(f, depth).addScaledVector(right, x).addScaledVector(u2, y); dpos.set([p.x, p.y, p.z], i * 3); }
  dg.attributes.position.needsUpdate = true;
  for (let i = 0; i < 18; i++) { const [a, b, c, s] = dseed[i]; const depth = 1.2 + c * 2; const p = camera.position.clone().addScaledVector(f, depth).addScaledVector(right, a * depth * 0.55 + Math.sin(t * 0.2 + s) * 0.1).addScaledVector(u2, b * depth * 0.9); bpos.set([p.x, p.y, p.z], i * 3); }
  bg.attributes.position.needsUpdate = true;
}

// ---------- shared cast & props ----------
const C = R.CAST;
const OLDMILO = Object.assign({}, C.milo, { top: '#8b8f96', patch: '#6c7078', bottom: '#4b3a2c', shoe: '#3a2a20', sole: '#2a2018' }); // Milo, 1926 (grey sweater, brown shorts)
const CHEF = { skin: '#f1c9a5', hair: '#7a4a2a', top: '#f4efe6', bottom: '#4a4f5a', shoe: '#2a2a2a', sole: '#eee', chef: true, apron: '#ffffff' };
const MAYOR = { skin: '#d9a07a', hair: '#3b2a20', top: '#2f3b6b', bottom: '#2a2a33', shoe: '#1a1a1a', sole: '#333', tophat: '#1b1b22', sash: '#e3b21f' };
function holdSign(av, sign) { const g = new T.Group(); g.add(sign); av.add(g); g.position.set(0, 1.9, 0.55); av.userData.sign = g; return g; }
// note on paper with custom handwriting (canvas). lines: [{t, s, c, i}] ; k = write-on 0..1
function notePaper(w = 1.0, h = 1.3, old = false) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 666; const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8;
  const geo = new T.PlaneGeometry(w, h, 8, 8); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3.1) * 0.02 + Math.cos(p.getY(i) * 2.3) * 0.015); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, roughness: 0.85 })); m.castShadow = true;
  m.userData.draw = (lines, k = 1) => {
    const g = cv.getContext('2d'); g.fillStyle = old ? '#d9c39a' : '#fbf6ea'; g.fillRect(0, 0, 512, 666);
    if (old) { for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(110,70,30,${0.04 + (i % 5) * 0.012})`; g.beginPath(); g.arc((i * 97) % 512, (i * 151) % 666, 30 + (i % 7) * 12, 0, 7); g.fill(); } }
    g.strokeStyle = old ? 'rgba(90,60,30,0.25)' : 'rgba(120,100,70,0.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 333); g.lineTo(512, 333); g.moveTo(256, 0); g.lineTo(256, 666); g.stroke();
    if (!old) { g.strokeStyle = 'rgba(80,120,200,0.18)'; for (let y = 90; y < 666; y += 48) { g.beginPath(); g.moveTo(30, y); g.lineTo(482, y); g.stroke(); } }
    const total = lines.reduce((a, l) => a + l.t.length, 0); let left = Math.floor(total * k);
    lines.forEach(l => { const n = Math.min(l.t.length, left); left -= n; if (n <= 0) return;
      g.save(); g.translate(256, l.y); g.rotate(l.r || -0.03); g.fillStyle = l.c || '#2b2b33'; g.font = `${l.i ? 'italic ' : ''}900 ${l.s}px Nunito`; g.textAlign = 'center'; g.fillText(l.t.slice(0, n), 0, 0); g.restore(); });
    tx.needsUpdate = true;
  };
  return m;
}
function paperScene(paper, bgCol = '#3a2a24') {
  const s = new T.Scene(); s.background = new T.Color(bgCol);
  s.add(new T.HemisphereLight('#fff6e6', '#7a6650', 0.45));
  const key = new T.DirectionalLight('#fff1d6', 0.9); key.position.set(-3, 4, 5); s.add(key); s.userData.key = key;
  s.add(paper); s.userData.paper = paper; return s;
}
function paperCam(lt, d, t, push = 0.2) { const k = lt / d; cam(V(Math.sin(t * 0.5) * 0.02, Math.sin(t * 0.7) * 0.01, lerp(1.75, 1.75 - push, ease(k))), V(0, 0, 0), 42, { shake: 0.003, t }); }
// classic hook: dive down the well with swirling wish papers
function diveShot(s, lt, d, t, o = {}) {
  const k = lt / d; s.userData.hand.visible = false;
  s.userData.papers.forEach(p => { const u = p.userData; p.visible = o.papers !== false; p.position.set(Math.cos(u.a - t * 0.6) * u.r, ((u.y0 + t * u.sp * 3) % 30) - 30, Math.sin(u.a - t * 0.6) * u.r); p.rotation.set(t * u.sp, t, u.a); });
  s.userData.drawRipple(o.ripple || 0, o.glow === undefined ? 0.25 : o.glow);
  cam(V(0, 1.2 - eout(k) * (o.depth || 22), 0), V(0.001, -60, 0), lerp(78, 58, k), { up: V(0, 0, -1), roll: -t * 1.6, shake: 0.004, t });
  return s;
}
function clockScene() {
  const s = W.bedroom('night');
  s.traverse(o => { if (o.isHemisphereLight) o.intensity = 0.25; if (o.isDirectionalLight) o.intensity = 0.35; });
  s.userData.lampL.intensity = 0.25;
  const cg = new T.PointLight('#ff3b30', 1.2, 2.5, 2); cg.position.set(-0.3, 1.3, -2.2); s.add(cg); return s;
}
function clockCU(s, txt, lt, d, t) { s.userData.drawClock(txt); renderer.toneMappingExposure = 0.85; const k = lt / d;
  s.userData.clock.updateMatrixWorld(true); const p = s.userData.clock.getWorldPosition(new T.Vector3());
  cam(p.clone().add(V(0.05, 0.12, lerp(1.9, 1.55, ease(k)))), p, 40, { shake: 0.002, t }); return s; }

// ---------- timeline ----------
let D = [], ST = [], LINES = [], WORDS = [], TOTAL = 0; const S = {};
window.setup = ({ durations, lines }) => {
  D = durations; LINES = lines; let a = 0; ST = D.map(d => { const s = a; a += d; return s; }); TOTAL = a + 2.2;
  WORDS = [];
  lines.forEach((l, i) => {
    let [sp, cap] = l.split('||').map(x => x && x.trim()); cap = cap || sp;
    if (sp.startsWith('[pause') || cap === '-') return;
    const ws = cap.toLowerCase().replace(/[.,!?;]/g, '').replace(/:(?!\d)/g, '').split(/\s+/).filter(Boolean);
    const wt = ws.map(w => w.length + 2), tot = wt.reduce((x, y) => x + y, 0), span = D[i] - 0.12 - 0.05;
    let t = ST[i] + 0.03; ws.forEach((w, k) => { WORDS.push({ w, t, line: i }); t += span * wt[k] / tot; });
  });
  EP.build(S);
  if (EP.shots.length !== D.length) console.error('shots ' + EP.shots.length + ' != lines ' + D.length);
};
function wordAt(t) { let cur = null; for (const w of WORDS) { if (w.t <= t) cur = w; else break; } if (!cur) return null; const lineEnd = ST[cur.line] + D[cur.line] - 0.08; return t < lineEnd ? cur : null; }
function wordTime(line, word) { const w = WORDS.find(x => x.line === line && x.w.startsWith(word)); return w ? w.t : ST[line]; }

const BASE = 'saturate(1.22) contrast(1.06)';
const capEl = document.getElementById('cap'), flashEl = document.getElementById('flash'), titleEl = document.getElementById('title'), endEl = document.getElementById('end'), cv = renderer.domElement;
window.renderFrame = (t) => {
  cv.style.filter = BASE; renderer.toneMappingExposure = 0.92;
  let i = ST.findIndex((s, j) => t >= s && t < s + D[j]); if (i < 0) i = D.length - 1;
  const lt = Math.max(0, t - ST[i]), d = D[i];
  const scene = EP.shots[i](Math.min(lt, d), d, t); scene.add(camera);
  if (scene.userData.filter) cv.style.filter = BASE + ' ' + scene.userData.filter;
  updDust(t, scene, scene.userData.dust || '#fff0c8'); dustPts.material.opacity = scene.userData.dustA || 0.85;
  renderer.render(scene, camera);
  const w = wordAt(t);
  if (w) { capEl.textContent = w.w; const a = clamp((t - w.t) / 0.1); capEl.style.transform = `scale(${0.8 + 0.2 * eout(a) + (a < 1 ? Math.sin(a * Math.PI) * 0.06 : 0)})`; capEl.style.opacity = 1; } else capEl.style.opacity = 0;
  titleEl.style.opacity = t < 2.6 ? clamp(t / 0.15) * clamp((2.6 - t) / 0.3) : 0;
  const fl = t - ST[EP.revealLine]; flashEl.style.opacity = fl >= 0 && fl < 0.2 ? 1 - fl / 0.2 : 0;
  const endT = ST[D.length - 1] + D[D.length - 1]; endEl.style.opacity = t > endT ? clamp((t - endT) / 0.25) : 0;
  const et = t - endT; document.getElementById('note').style.transform = `rotate(-3deg) scale(${et > 0 ? 0.9 + 0.1 * eout(et / 0.4) + (et > 0.6 && et < 0.75 ? 0.02 : 0) : 0.9})`;
  const st = document.getElementById('stamp'); const sk = clamp((et - 0.6) / 0.12);
  st.style.opacity = et > 0.6 ? 1 : 0; st.style.transform = `translate(-50%,-50%) rotate(-8deg) scale(${lerp(1.8, 1, eout(sk))})`;
  const on = et > 1.35; st.classList.toggle('on', on); st.textContent = on ? 'SUBSCRIBED ✓' : 'SUBSCRIBE';
};
window.TOTAL = () => TOTAL;
