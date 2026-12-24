// The Last Player Online — Part 1: Midnight Shutdown
const AN = (av, t, o = {}) => R.animate(av, t, Object.assign({ seed: 1 }, o));
const INF = Infinity, SH = [];
const VOID = { vig: 0.15, ca: 0, bloom: 0.8 }, NIGHT = { ca: 0.6, vig: 0.45 };
// crowd layout on the plaza (camera looks toward -z)
const SPOT = [[-2.6, 4.2], [2.7, 4.6], [-4.0, 1.2], [1.3, 6.6], [4.2, 1.4], [-1.5, 6.9], [3.3, -1.4], [-3.0, 7.4], [1.5, 0.4], [-1.6, 0.6], [5.4, 4.4], [-5.3, 4.6]];

window.EP = {
  shots: SH,
  build(S) {
    S.pl = W.plaza(); S.pk = R.makeAvatar(R.CAST.kit); S.pl.add(S.pk);
    S.folk = SPOT.map((p, i) => { const a = R.makeAvatar(R.folk(i)); S.pl.add(a); if (i > 6) a.traverse(o => { o.castShadow = false; }); return a; });
    S.pt = R.makeTuto(); S.pl.add(S.pt);
    S.vi = W.vista();
    S.br = W.bridge(); S.bk = R.makeAvatar(R.CAST.kit); S.br.add(S.bk); S.bt = R.makeTuto(); S.br.add(S.bt);
    S.fo = W.forest(); S.fk = R.makeAvatar(R.CAST.kit); S.fo.add(S.fk); S.ft = R.makeTuto(); S.fo.add(S.ft); W.sealDelete(S.fo);
    S.ca = W.castle(); S.ck = R.makeAvatar(R.CAST.kit); S.ca.add(S.ck); S.ct = R.makeTuto(); S.ca.add(S.ct); W.sealDelete(S.ca);
    S.th = W.throne(); S.tk = R.makeAvatar(R.CAST.kit); S.th.add(S.tk); S.tt = R.makeTuto(); S.th.add(S.tt);
    S.boss = R.makeBoss(); S.boss.position.copy(S.th.userData.bossAt); S.th.add(S.boss);
    // Player 2: only ever a dark shape with two pale lights
    S.p2 = R.makeAvatar(Object.assign({}, R.folk(4), {})); S.th.add(S.p2);
    S.p2.traverse(o => { if (o.isMesh) o.material = new T.MeshBasicMaterial({ color: '#05070d' }); });
    S.p2eyes = [-1, 1].map(s => { const e = new T.Mesh(new T.BoxGeometry(0.16, 0.2, 0.05), new T.MeshBasicMaterial({ color: new T.Color('#8ff4ff').multiplyScalar(4) })); e.position.set(s * 0.22, 0.05, 0.72); S.p2.userData.head.add(e); return e; });
  },
  black(t, B) { const k = (t - 0.25) * 9; HUD.chat('Player2', 'hi', k, Math.floor(t * 4) % 2 === 0); },
};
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
  S.p2.visible = !!o.p2; if (o.p2) { place(S.p2, ...o.p2, Math.PI); R.animate(S.p2, t, { seed: 3, noBlink: true }); S.p2.position.set(...o.p2); }
  return S.th;
}

// 0 HOOK "The game shut down. I'm still inside."
SH.push((lt, d, t) => {
  const s = plaza(t, { front: lerp(11, 5.2, ease(lt / d)), board: '00:00' });
  kitP(t, 0, 7.6, 0, { expr: lt < 0.9 ? 'shock' : 'worried', look: [lt < 0.9 ? 0.7 : 0, 0], turn: lt < 0.9 ? 0.5 : 0, noBlink: true });
  const k = ease(lt / d); cam(V(0.9 - k * 0.5, 2.5, 15.2 - k * 1.5), V(0, 2.1, 7), 44, { t, aper: 0.03 });
  grade(VOID); grade({ expo: 1.15 }); HUD.players(1, 1, true); return s;
});
// 1 Lumenvale
SH.push((lt, d, t) => {
  const s = vista(t, INF), k = ease(lt / d);
  cam(V(lerp(-6, 5, k), lerp(26, 36, k), lerp(52, 68, k)), V(0, 18, -60), 50, { t, aper: 0.01, focus: 80 });
  grade(NIGHT); grade({ expo: 1.12 }); HUD.players(Math.floor(48210 + lt * 9), lt * 4); return s;
});
// 2 tonight at midnight
SH.push((lt, d, t) => {
  const s = plaza(t, { crowd: 12, board: '00:' + String(Math.max(6, 9 - Math.floor(lt * 1.2))).padStart(2, '0'), fw: t, face: Math.PI, fa: () => ({ lookUp: 0.6 }) });
  const k = ease(lt / d); cam(V(0, lerp(7, 5.2, k), lerp(22, 17, k)), V(0, lerp(8.6, 7.6, k), -6), 54, { t, aper: 0.03 });
  grade(NIGHT); grade({ expo: 1.15, bloom: 0.85 }); return s;
});
// 3 everybody came back
SH.push((lt, d, t) => {
  const s = plaza(t, { crowd: 12, fw: t, board: '00:05' }); const k = ease(lt / d);
  kitP(t, 0.1, 8.6, 0, { expr: 'grin', wave: true });
  cam(V(lerp(-1.8, 1.6, k), 4.6, 18.4), V(0, 3.0, 3), 48, { t, aper: 0.06, focus: 7 });
  grade(NIGHT); grade({ expo: 1.25, bloom: 0.8 });
  [5, 3].forEach(i => HUD.name(R.folk(i).name || 'player', headPos(S.folk[i]).add(V(0, 1.5, 0)), lt * 4)); return s;
});
// 4 one by one they vanish
SH.push((lt, d, t) => {
  const G0 = [9.14, 8.84, 9.62, 9.36, 10.1, 9.86];
  const s = plaza(t, { crowd: 6, fw: t, gone: G0, board: '00:04', fa: i => ({ expr: 'sad', wave: true, cheer: 0 }) });
  kitP(t, 0.1, 8.9, 0, { expr: lt > 0.9 ? 'worried' : 'sad', turn: lerp(-0.4, 0.5, ease(lt / d)), look: [lerp(-0.6, 0.7, ease(lt / d)), 0] });
  cam(V(-0.6, 4.2, 18.0 - lt * 0.5), V(0, 2.8, 3), 46, { t, aper: 0.05, focus: 7 });
  grade(NIGHT); grade({ expo: 1.2, bloom: 0.8, sat: 0.95 }); HUD.players(Math.max(7, Math.floor(41200 * Math.pow(1 - lt / d, 3))), 1, lt > 1); return s;
});
// 5 three two one
SH.push((lt, d, t) => {
  const C = [10.57, 11.22, 11.87], n = t < C[1] ? 0 : t < C[2] ? 1 : 2;
  const s = plaza(t, { crowd: 12, from: 6, cheer: 1, face: Math.PI, board: String(3 - n), fw: t, fa: i => (i % 4 === 0 ? { cheer: 0, lookUp: 0.6 } : {}) });
  kitP(t, 0, 9.2, Math.PI, { lookUp: 0.5, armsUp: 0 });
  const k = ease(lt / d); cam(V(0, lerp(4.2, 2.6, k), lerp(19, 14.5, k)), V(0, 7.4, -6), 54, { t, aper: 0.03 });
  grade(NIGHT); grade({ expo: 1.2, bloom: 0.8 }); if (t >= C[0]) HUD.count(String(3 - n), (t - C[n]) / (n === 2 ? 0.9 : 0.65)); return s;
});
// 6 SHUTDOWN — silence
SH.push((lt, d, t) => {
  const s = plaza(t, { board: '00:00' });
  kitP(t, 0, 5, Math.PI, { lookUp: 0.3, noBlink: true });
  cam(V(0, 6.5 + lt * 0.5, 19 + lt), V(0, 5.5, -6), 50, { t, aper: 0.03, shake: 0.002 });
  flash(1 - lt / 0.35); grade({ expo: 0.62, sat: 0.35, vig: 0.85, bloom: 0.5, gain: [0.85, 0.95, 1.12] }); HUD.players(1, (lt - 0.45) * 5, true); return s;
});
// 7 log out: nothing
SH.push((lt, d, t) => {
  const tap = 14.78, err = 15.01; const s = plaza(t, {});
  kitP(t, 0, 5, 0, { expr: t > err ? 'shock' : 'worried', tapMenu: t < err + 0.3 ? 1 : 0, look: [0, t > err ? 0 : 0.4] });
  cam(V(0.5, 2.5, 11.2 - lt * 0.4), V(0, 1.55, 5), 44, { t, aper: 0.1, shake: t > err ? 0.015 : 0.005 });
  grade({ expo: 0.95, sat: 0.6, vig: 0.7, bloom: 0.6, gain: [0.9, 0.98, 1.1] });
  const e = t > err ? 1 : 0; HUD.menu(lt * 5, t > tap && t < err ? 1 : 0, e, e ? Math.sin(t * 90) * 14 * Math.max(0, 1 - (t - err) / 0.3) : 0); return s;
});
// 8 the sky cracked
SH.push((lt, d, t) => {
  const c = 16.46, k = eout((t - c) / 0.35); const s = plaza(t, { crack: t > c ? 0.25 + 0.75 * k : 0 });
  kitP(t, 0, 4.6, Math.PI, { lookUp: 0.8, noBlink: true });
  cam(V(0, 1.8, 13), V(0, 13, -14), 58, { t, aper: 0, shake: t > c ? 0.035 * Math.max(0.2, 1 - (t - c) / 0.5) : 0.004 });
  flash(t > c ? 0.7 * (1 - (t - c) / 0.18) : 0); grade({ expo: 0.95, ca: 0, bloom: 0.7, sat: 0.85, vig: 0.4 }); return s;
});
// 9 the edge of the world disappears
SH.push((lt, d, t) => {
  const k = ease(lt / d), s = vista(t, lerp(34, -34, k));
  cam(V(lerp(12, 4, k), lerp(40, 33, k), lerp(62, 70, k)), V(0, 14, -46), 52, { t, aper: 0.01, focus: 80, shake: 0.01 });
  grade(VOID); grade({ expo: 1.05 }); return s;
});
// 10 TUTO: welcome, new player
SH.push((lt, d, t) => {
  const s = plaza(t, { front: 13, board: '00:00' }); const pop = eout(lt / 0.35), jt = wordTime(10, 'jump!') - 0.0;
  tutoAt(S.pt, t, 0, lerp(-1.6, 0.95, pop) + (t > jt ? Math.abs(Math.sin((t - jt) * 7)) * 0.5 : 0), 9.6, 0, { expr: 'happy', wave: t < jt, talk: clamp((d - 0.25 - lt) * 8), spin: t > jt ? clamp((t - jt) / 0.4) : 0 });
  cam(V(0.3, 2.0, 14.0), V(0, 1.75, 9.6), 38, { t, aper: 0.12 });
  grade(VOID); grade({ expo: 1.12, bloom: 0.7 }); HUD.tip('Press <b>JUMP</b> to jump!', (lt - 0.8) * 3); return s;
});
// 11 that's Tuto
SH.push((lt, d, t) => {
  const s = plaza(t, { front: 11.5 });
  kitP(t, -1.0, 8.4, 0.25, { expr: lt > 1.4 ? 'deadpan' : 'worried', look: lt > 1.4 ? [0, 0] : [0.9, 0.3], shrug: clamp((lt - 1.6) * 4) * clamp((d - lt) * 4) });
  tutoAt(S.pt, t, 1.05, 0.9, 8.9, -0.35, { expr: lt > 1.7 ? 'heart' : 'happy', look: [-0.6, -0.2] });
  cam(V(0.1, 2.6, 15.8 - lt * 0.25), V(0, 1.7, 8.6), 52, { t, aper: 0.08 });
  grade(VOID); grade({ expo: 1.12, bloom: 0.7 }); if (lt > 0.05) showTag('TUTO · TUTORIAL BOT', lt / 0.25 * clamp((d - lt) * 5)); return s;
});
// 12 TUTO: running is faster
SH.push((lt, d, t) => {
  const s = plaza(t, { front: lerp(9, 6, lt / d) });
  tutoAt(S.pt, t, 0.1, 1.0, 9.8, 0, { expr: 'alert', talk: clamp((d - 0.2 - lt) * 8), point: lt > 1.0 });
  cam(V(-0.6, 2.2, 14.0 - lt * 0.2), V(0.1, 1.8, 9.8), 38, { t, aper: 0.06, shake: 0.012 });
  grade(VOID); grade({ expo: 1.1, bloom: 0.7 }); HUD.tip('Running is <b>FASTER</b> than walking!', lt * 3); return s;
});
// 13 honestly? great tip.
SH.push((lt, d, t) => {
  const s = plaza(t, { front: lerp(4.5, 1.5, lt / d) });
  kitP(t, 0, 8.0 + (lt > 0.75 ? (lt - 0.75) * 7 : 0), 0, lt < 0.35 ? { expr: 'shock', turn: 0.8, look: [1, 0] } : lt < 0.75 ? { expr: 'deadpan', look: [0, 0], noBlink: true } : { expr: 'determined', run: 1 });
  cam(V(0.3, 2.5, 14.6), V(0, 2.4, 8), 42, { t, aper: 0.03, shake: 0.015 }); grade(VOID); grade({ expo: 1.1 }); return s;
});
// 14 shops, bridge, forest
SH.push((lt, d, t) => {
  if (t < 28.7) { // shops
    const s = plaza(t, { front: 8 - (t - 28.04) * 6 }); const z = 1 + (t - 28.04) * 8;
    kitP(t, -1.2, z, 0.25, { run: 1, expr: 'determined' }); tutoAt(S.pt, t, 1.0, 1.2, z + 0.4, 0.2, { expr: 'alert', dash: 1 });
    cam(V(2.6, 2.6, z + 7), V(-0.3, 2.4, z), 50, { t, aper: 0.03, shake: 0.02 }); grade(VOID); grade({ expo: 1.1 }); return s;
  }
  if (t < 29.53) { // bridge
    const q = t - 28.7, z = -10.5 - q * 9; S.br.userData.update(t); W.setDelete(S.br, z + 4.6, 'z');
    place(S.bk, -0.5, 0, z, Math.PI); AN(S.bk, t, { run: 1, expr: 'shock', noBlink: true }); tutoAt(S.bt, t, 1.0, 1.2, z - 0.6, Math.PI, { expr: 'alert', dash: 1 });
    cam(V(-1.1, 2.5, z - 7.4), V(0.1, 2.2, z + 4), 50, { t, aper: 0.03, shake: 0.03 }); grade(VOID); grade({ expo: 1.4 }); return S.br;
  }
  const q = t - 29.53, z = 2 - q * 8.5; const u = S.fo.userData; u.colour(1 - ease((t - 29.75) / 0.8)); u.fill(0.3, 3.4, z - 2.5, 1); u.update(t); W.setDelete(S.fo, INF, 'z');
  place(S.fk, -0.6, 0.05, z, Math.PI); AN(S.fk, t, { run: 1, expr: 'determined' }); tutoAt(S.ft, t, 1.1, 1.3, z - 0.5, Math.PI, { dash: 1, expr: 'alert' });
  cam(V(0.6, 2.4, z + 7), V(0, 4.4, z - 11), 58, { t, aper: 0.03, shake: 0.018 }); grade({ expo: 1.2, vig: 0.5, ca: 0.5 }); return S.fo;
});
// 15 the final boss's castle
SH.push((lt, d, t) => {
  const u = S.ca.userData, k = ease(lt / d), z = lerp(14, 1.0, Math.min(1, lt / 3.3)); u.door(0); u.lookEyes(0.5 + 0.8 * k); u.update(t); W.setDelete(S.ca, lt > 2.0 ? lerp(34, 13, (lt - 2) / 1.9) : INF, 'z');
  const run = lt < 3.29;
  place(S.ck, -0.4, 0.05, z, Math.PI); AN(S.ck, t, { run: run ? 1 : 0, lookUp: run ? 0 : 0.7 }); tutoAt(S.ct, t, 1.4, 1.2, z, Math.PI, { dash: run ? 1 : 0, expr: 'alert' });
  cam(V(0.9 - k, 1.5 + k * 0.6, 21 - k * 4), V(0, lerp(9, 16.5, k), -14), 62, { t, aper: 0.02 });
  grade({ expo: 1.2, vig: 0.5, ca: 0.6 }); return S.ca;
});
// 16 I opened the door... crying
SH.push((lt, d, t) => {
  if (t < 36.25) {
    const u = S.ca.userData; u.door(ease((t - 35.23) / 0.86)); u.lookEyes(1); u.update(t); W.setDelete(S.ca, INF, 'z');
    place(S.ck, -0.9, 2.4, -10.6, Math.PI); AN(S.ck, t, { armsUp: 0, reach: 1, expr: 'worried' }); tutoAt(S.ct, t, 1.2, 3.4, -10.4, Math.PI, { expr: 'alert' });
    cam(V(0.2, 4.3, -0.6 - lt * 0.8), V(0, 5.6, -14), 52, { t, aper: 0.05 }); grade({ expo: 1.15, vig: 0.6 }); return S.ca;
  }
  const q = t - 36.25, k = ease(q / (d - (36.25 - ST[16])));
  const s = throne(t, { kit: [-1.2, 0.05, 5.5], ka: { expr: 'awe' }, tuto: [0.7, 0.4, 5.2, Math.PI], ta: { expr: 'confused' }, mood: [1.15, 0.95] });
  cam(V(0.4, lerp(4.4, 3.4, k), lerp(16.5, 13, k)), V(0, lerp(6.4, 6.9, k), -14), 54, { t, aper: 0.03 });
  grade({ expo: 1.3, vig: 0.6, ca: 0.6 }); return s;
});
// 17 BOSS: everyone leaves after they win
SH.push((lt, d, t) => {
  const cut = 2.0, s = throne(t, { kit: [-1.3, 0.05, 1.5], kry: 3.0, ka: { expr: 'sad' }, mood: [1.5, 0.5], fill: [0.8, 7.5, -5, 0.8], boss: { expr: lt < cut ? 'cry' : 'sad', talk: clamp((3.2 - lt) * 6), knit: 0.4, look: [0, lt < cut ? 0.5 : 0.2] } });
  const f = S.boss.userData.head; S.boss.updateMatrixWorld(true); const h = f.getWorldPosition(new T.Vector3());
  if (lt < cut) cam(V(h.x - 2.4, h.y - 1.6, h.z + 10.6 - lt * 0.5), V(h.x, h.y - 1.2, h.z), 54, { t, aper: 0.12 });
  else cam(V(h.x + 1.4, h.y - 0.6, h.z + 7.6 - (lt - cut) * 0.4), V(h.x, h.y - 0.7, h.z), 52, { t, aper: 0.14 });
  if (lt < 2) showTag('LORD GRUMBLE · FINAL BOSS', lt / 0.25 * clamp((2 - lt) * 5));
  grade({ expo: 1.35, vig: 0.65, ca: 0.5, gain: [0.94, 0.97, 1.14] }); return s;
});
// 18 then a message lit up the dark
SH.push((lt, d, t) => {
  const on = 42.46, k = eout((t - on) / 0.45);
  const s = throne(t, { kit: [-0.9, 0.05, 3.5], ka: { lookUp: 0.5 * k }, tuto: [1.3, 1.0, 3.3, Math.PI], ta: { expr: 'alert' }, mood: t < on ? [0.35, 0.55] : [1, 1], msg: t > on ? k : 0, text: 'PLAYERS ONLINE\n?', boss: { expr: t > on ? 'surprised' : 'sad', look: [0, t > on ? -0.8 : 0.3] } });
  cam(V(0.5, 2.4, 12.4 - lt * 0.3), V(0, 8.0, -14), 54, { t, aper: 0.03, shake: t > on ? 0.012 : 0.004 }); grade({ expo: 1.25, vig: 0.6, ca: 0.4, bloom: 0.9 }); return s;
});
// 19 players online... two
SH.push((lt, d, t) => {
  const two = 44.46, on = t > two, k = eout((t - two) / 0.25);
  const s = throne(t, { kit: [-0.9, 0.05, 3.5], ka: { lookUp: 0.6 }, tuto: [1.3, 1.0, 3.3, Math.PI], ta: { expr: 'alert' }, msg: 1, text: on ? 'PLAYERS ONLINE\n2' : (Math.floor(t * 12) % 2 ? 'PLAYERS ONLINE\n1' : 'PLAYERS ONLINE\n?'), boss: { expr: 'surprised', look: [0, -0.8] } });
  cam(V(0.3, 2.6, lerp(11.6, 8.6, on ? k : 0) - lt * 0.2), V(0, lerp(8.4, 9.9, on ? k : 0), -14), 54, { t, aper: 0.02, shake: on ? 0.03 * (1 - k) + 0.005 : 0.004 });
  grade({ expo: 1.2, vig: 0.6, ca: 0.4, bloom: 0.9 }); return s;
});
// 20 I'm one. The boss doesn't count.
SH.push((lt, d, t) => {
  const s = throne(t, { kit: [-0.3, 0.05, -1], kry: 0.15, ka: { expr: lt < 0.55 ? 'worried' : 'deadpan', look: lt < 0.55 ? [0, 0] : [0.7, 0], point: 0, noBlink: true }, msg: 0, mood: [1.2, 0.85], fill: [0.3, 3.4, 2.2, 1.2], boss: { expr: lt > 0.7 ? 'sad' : 'surprised', look: [0, 0.6], arms: 'rest', knit: false } });
  cam(V(0.9, 2.7, 6.4), V(0.4, 4.0, -4), 58, { t, aper: 0.05, focus: 8 }); grade({ expo: 1.3, vig: 0.6, ca: 0.5 }); return s;
});
// 21 LOOP "The game shut down. And I'm not alone."  someone is standing in the doorway behind him
SH.push((lt, d, t) => {
  const al = ST[21] + 1.35, dk = ease((t - al + 0.45) / 0.7);
  const s = throne(t, { kit: [-0.5, 0.05, 2.2], kry: Math.PI, ka: { expr: lt > 1.75 ? 'shock' : 'worried', look: [lt > 1.75 ? 0.9 : 0, 0], noBlink: true }, door: 0.9 * dk, p2: [1.0, 0.05, 17.0], mood: [0.5, 0.6], fill: [-0.6, 3.4, -1.0, 1.2] });
  const v = dk > 0.55; S.p2eyes.forEach(e => e.visible = v); S.p2.visible = dk > 0.4;
  const k = ease(lt / d); cam(V(0.6, 2.8, -4.4 + k * 0.6), V(0.2, 2.7, 6), 42, { t, aper: 0.05, focus: lerp(6.5, 14, dk), shake: 0.004 });
  grade({ expo: 1.2, vig: 0.75, ca: 0.6, sat: 0.9 }); return s;
});
