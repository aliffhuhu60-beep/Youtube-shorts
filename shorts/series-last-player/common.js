// The Last Player Online — shared cast/set setup and shot helpers for Part 2+ (Part 1 keeps its own copy in ep01/shots.js).
// Sets are built only when listed in USE(...) so each episode loads just what it needs.
const AN = (av, t, o = {}) => R.animate(av, t, Object.assign({ seed: 1 }, o));
const INF = Infinity;
const VOID = { vig: 0.15, ca: 0, bloom: 0.8 }, NIGHT = { ca: 0.6, vig: 0.45 };
const SPOT = [[-2.6, 4.2], [2.7, 4.6], [-4.0, 1.2], [1.3, 6.6], [4.2, 1.4], [-1.5, 6.9], [3.3, -1.4], [-3.0, 7.4], [1.5, 0.4], [-1.6, 0.6], [5.4, 4.4], [-5.3, 4.6]];
const worldPos = o => { o.updateMatrixWorld(true); return o.getWorldPosition(new T.Vector3()); };
const faceOf = g => { g.updateMatrixWorld(true); return g.userData.head.getWorldPosition(new T.Vector3()); };
const hide = (...g) => g.forEach(x => { if (x) x.visible = false; });
// put(group, x,y,z, ry): place + show any character
const put = (g, x, y, z, ry = 0) => { g.visible = true; g.position.set(x, y, z); g.rotation.set(0, ry, 0); return g; };
const kit = (s) => { const a = R.makeAvatar(R.CAST.kit); s.add(a); return a; };
const tuto = (s) => { const a = R.makeTuto(); s.add(a); return a; };
function buildPlaza(S) { S.pl = W.plaza(); S.pk = kit(S.pl); S.folk = SPOT.map((p, i) => { const a = R.makeAvatar(R.folk(i)); S.pl.add(a); if (i > 6) a.traverse(o => { o.castShadow = false; }); return a; }); S.pt = tuto(S.pl); }
function buildThrone(S) { S.th = W.throne(); S.tk = kit(S.th); S.tt = tuto(S.th); S.boss = R.makeBoss(); S.boss.position.copy(S.th.userData.bossAt); S.th.add(S.boss); S.p2 = R.makeLumen(); S.th.add(S.p2); }
function buildForest(S) { S.fo = W.forest(); S.fk = kit(S.fo); S.ft = tuto(S.fo); W.sealDelete(S.fo); }
function buildCastle(S) { S.ca = W.castle(); S.ck = kit(S.ca); S.ct = tuto(S.ca); W.sealDelete(S.ca); }
function buildBridge(S) { S.br = W.bridge(); S.bk = kit(S.br); S.bt = tuto(S.br); }
// ---------- per-set helpers (always set the full state for the frame) ----------
function plaza(t, o = {}) {
  const u = S.pl.userData;
  u.update(t); u.board.setText(o.board || '00:00'); u.fireworks(o.fw === undefined ? null : o.fw); u.crack(o.crack || 0);
  W.setDelete(S.pl, o.front === undefined ? INF : o.front, '-z');
  const n = o.crowd || 0, from = o.from || 0;
  S.folk.forEach((f, i) => { f.visible = i >= from && i < n; if (!f.visible) return; const [x, z] = SPOT[i]; place(f, x, 0, z, (o.face === undefined ? 0 : o.face) + (i % 3 - 1) * 0.22);
    AN(f, t, Object.assign({ seed: i * 1.7, expr: ['smile', 'grin', 'sad', 'smile'][i % 4], wave: i % 3 === 0 && !o.cheer, cheer: o.cheer }, o.fa ? o.fa(i) : {}));
    R.dissolve(f, o.gone ? clamp((t - o.gone[i % o.gone.length]) / 0.55) : 0); });
  S.pt.visible = false; S.pk.visible = false; return S.pl;
}
function kitP(t, x, z, ry, a) { place(S.pk, x, 0, z, ry); AN(S.pk, t, a); }
function tutoAt(g, t, x, y, z, ry, a) { g.visible = true; g.position.set(x, y, z); g.rotation.y = ry; R.animateTuto(g, t, a); }
function vista(t, front) { S.vi.userData.update(t); W.setDelete(S.vi, front, 'z'); return S.vi; }
function throne(t, o = {}) {
  const u = S.th.userData; u.door(o.door || 0); u.mood(...(o.mood || [1, 1])); u.msg(o.msg || 0, o.text || 'PLAYERS ONLINE\n2'); u.update(t);
  if (o.fill) u.fill(...o.fill);
  place(S.tk, ...(o.kit || [0, 0.05, 4]), o.kry === undefined ? Math.PI : o.kry); AN(S.tk, t, o.ka || {});
  if (o.tuto) tutoAt(S.tt, t, ...o.tuto, o.ta || {}); else S.tt.visible = false;
  R.animateBoss(S.boss, t, Object.assign({ pose: 'sit', expr: 'cry' }, o.boss || {}));
  S.p2.visible = !!o.p2; if (o.p2) { put(S.p2, ...o.p2); R.animateLumen(S.p2, t, Object.assign({ reveal: 0, seed: 3 }, o.pa || {})); }
  return S.th;
}


// footprints: glowing prints along a list of [x,z] (y ground), lit up to k (0..1)
function makePrints(scene, pts, y = 0.07) {
  const m = new T.MeshBasicMaterial({ color: new T.Color('#5ff0ff').multiplyScalar(2.6), transparent: true, depthWrite: false });
  const g = new T.Group(); g.userData.noDelete = true; scene.add(g);
  pts.forEach(([x, z, dx = 0, dz = -1], i) => { const p = new T.Mesh(sbox(0.42, 0.03, 0.62, 0.1), m.clone()); const l = Math.hypot(dx, dz) || 1, sd = i % 2 ? 0.34 : -0.34; p.position.set(x - dz / l * sd, y, z + dx / l * sd); p.rotation.y = Math.atan2(dx, dz); g.add(p); });
  g.userData.lit = (k, t) => g.children.forEach((p, i) => { const q = clamp(k * pts.length - i); p.visible = q > 0.01; p.material.opacity = q * (0.75 + 0.25 * Math.sin(t * 3 - i * 0.7)); });
  return g;
}
// start time of word `prefix` in line i (measured), for syncing hits
const at = (i, prefix) => wordTime(i, prefix);

// ---------- sets C helpers (Parts 3-5) ----------
function buildUnfinished(S) { S.un = W.unfinished(); S.uk = kit(S.un); S.ut = tuto(S.un); S.ub = R.makeBoss(); S.un.add(S.ub); S.bl = [0, 1, 2, 3, 4, 5].map(i => { const b = R.makeBlank(i); S.un.add(b); return b; }); S.ho = R.makeHalfHorse(); S.un.add(S.ho); }
function buildMemory(S) { S.me = W.memory(); S.mk = kit(S.me); S.mt = tuto(S.me); S.mb = R.makeBoss(); S.me.add(S.mb); S.mw = R.makeSweeper(); S.me.add(S.mw); S.mp = R.makeLumen(); S.me.add(S.mp); S.mL = new T.DirectionalLight('#d6ecff', 0); S.me.add(S.mL, S.mL.target); }
function buildLogin(S) { S.lo = W.login(); S.lk = kit(S.lo); S.lt = tuto(S.lo); S.lb = R.makeBoss(); S.lo.add(S.lb); S.lw = R.makeSweeper(); S.lo.add(S.lw); S.lp = R.makeLumen(); S.lo.add(S.lp); S.lg = R.makeBlank(0); S.lo.add(S.lg); S.lf0 = S.lo.userData.files.map(f => ({ p: f.position.clone(), s: f.scale.x })); }
const bossAt = (g, t, p, a) => { put(g, ...p); R.animateBoss(g, t, Object.assign({ pose: 'stand', expr: 'smile', knit: false }, a || {})); };
function unfin(t, o = {}) {
  const u = S.un.userData; u.finish(o.fin || 0); u.showDoor(!!o.sd); u.door(o.door || 0); u.update(t);
  hide(S.uk, S.ut, S.ub, S.ho, ...S.bl);
  if (o.kit) { put(S.uk, ...o.kit); AN(S.uk, t, o.ka || {}); }
  if (o.tuto) tutoAt(S.ut, t, ...o.tuto, o.ta || {});
  if (o.boss) bossAt(S.ub, t, o.boss, o.ba);
  if (o.horse) { put(S.ho, ...o.horse); R.animateHalfHorse(S.ho, t, o.ha || {}); }
  (o.folk || []).forEach(([i, p, a]) => { put(S.bl[i], ...p); R.animateBlank(S.bl[i], t, a || {}); });
  return S.un;
}
function mem(t, o = {}) {
  const u = S.me.userData; u.focus(o.focus || [0, 0, 0]); u.siege(o.siege || 0); u.door(o.door || 0, o.shake || 0); if (u.frontVisible) u.frontVisible(o.front !== false); u.update(t);
  // cool camera-side fill (o.fl: strength, o.fd: +1 light from +z, -1 from -z); grows as the walls turn white
  S.mL.intensity = o.fl === undefined ? (o.siege ? 0.6 + o.siege * 1.1 : 0.35) : o.fl; S.mL.position.set(3 * (o.fd || (o.siege ? -1 : 1)), 6, 9 * (o.fd || (o.siege ? -1 : 1)));
  hide(S.mk, S.mt, S.mb, S.mw, S.mp);
  if (o.kit) { put(S.mk, ...o.kit); AN(S.mk, t, o.ka || {}); }
  if (o.tuto) tutoAt(S.mt, t, ...o.tuto, o.ta || {});
  if (o.boss) bossAt(S.mb, t, o.boss, o.ba);
  if (o.sw) { put(S.mw, ...o.sw); R.animateSweeper(S.mw, t, o.sa || {}); }
  if (o.p2) { put(S.mp, ...o.p2); R.animateLumen(S.mp, t, Object.assign({ reveal: 0, seed: 3 }, o.pa || {})); }
  return S.me;
}
// files: null hides them all, otherwise list of [x,y,z,scale] | 0 for hidden, undefined = as built
function login(t, o = {}) {
  const u = S.lo.userData; u.door(o.door || 0); u.sunrise(o.sun === undefined ? 0.6 : o.sun);
  u.files.forEach((f, i) => { const q = o.files === undefined ? 1 : o.files && o.files[i]; f.visible = !!q; const z = S.lf0[i]; if (q && q !== 1) { f.position.set(q[0], q[1], q[2]); f.scale.setScalar(z.s * (q[3] || 1)); } else { f.position.copy(z.p); f.scale.setScalar(z.s); } });
  u.update(t); hide(S.lk, S.lt, S.lb, S.lw, S.lp, S.lg);
  if (o.kit) { put(S.lk, ...o.kit); AN(S.lk, t, o.ka || {}); }
  if (o.tuto) tutoAt(S.lt, t, ...o.tuto, o.ta || {});
  if (o.boss) bossAt(S.lb, t, o.boss, o.ba);
  if (o.sw) { put(S.lw, ...o.sw); R.animateSweeper(S.lw, t, o.sa || {}); }
  if (o.p2) { put(S.lp, ...o.p2); R.animateLumen(S.lp, t, Object.assign({ reveal: 1, seed: 3 }, o.pa || {})); }
  if (o.gus) { put(S.lg, ...o.gus); R.animateBlank(S.lg, t, Object.assign({ finish: 1, tag: false }, o.ga || {})); }
  return S.lo;
}
const talkT = (lt, d, tail = 0.3) => clamp((d - tail - lt) * 8) * clamp(lt * 10);
const rel = (i, w) => at(i, w) - ST[i];
