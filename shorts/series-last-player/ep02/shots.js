// The Last Player Online — Part 2: Player Two
const SH = [];
window.EP = {
  shots: SH,
  build(S) {
    buildThrone(S); buildCastle(S); buildForest(S); buildBridge(S); S.vi = W.vista();
    S.cb = R.makeBoss(); S.ca.add(S.cb); S.fb = R.makeBoss(); S.fo.add(S.fb);
    S.sw = R.makeSweeper(); S.fo.add(S.sw);
    S.swL = new T.DirectionalLight('#5fd8ff', 0); S.swL.position.set(-14, 9, 6); S.fo.add(S.swL, S.swL.target);
    S.pt1 = makePrints(S.th, Array.from({ length: 11 }, (_, i) => [0.6 - i * 0.02, 7 + i * 1.05, 0, 1]), 0.12);
    S.pt2 = makePrints(S.ca, Array.from({ length: 16 }, (_, i) => [0.2 + Math.sin(i * 0.5) * 0.4, -3 + i * 1.3, 0.1, 1]), 0.09);
    S.pt3 = makePrints(S.fo, Array.from({ length: 30 }, (_, i) => [0.2 + Math.sin(i * 0.35) * 0.5, 6 - i * 1.25, Math.cos(i * 0.35) * -0.15, -1]), 0.14);
  },
  black(t) { HUD.chat('Player2', 'trust me', (t - 0.2) * 12, Math.floor(t * 4) % 2 === 0); },
};
const lum = o => Object.assign({ reveal: 0 }, o);
function forest(t, o = {}) {
  const u = S.fo.userData; u.colour(o.colour === undefined ? 1 : o.colour); if (o.fill) u.fill(...o.fill); u.update(t);
  W.setDelete(S.fo, o.gone === undefined ? INF : o.gone, '-z');       // gone = everything further than this along -z
  hide(S.fk, S.ft, S.fb, S.sw); S.swL.intensity = 0; S.pt3.userData.lit(o.prints || 0, t);
  if (o.kit) { put(S.fk, ...o.kit); AN(S.fk, t, o.ka || {}); }
  if (o.tuto) tutoAt(S.ft, t, ...o.tuto, o.ta || {});
  if (o.boss) { put(S.fb, ...o.boss); R.animateBoss(S.fb, t, Object.assign({ pose: 'stand', expr: 'smile', knit: true }, o.ba || {})); S.fb.position.y = 0.05 + Math.abs(Math.sin(t * 4.2)) * 0.16; S.fb.rotation.z = Math.sin(t * 4.2) * 0.035; }
  if (o.sw) { put(S.sw, ...o.sw); R.animateSweeper(S.sw, t, Object.assign({ glide: 1 }, o.sa || {})); S.swL.intensity = 1.6; }
  return S.fo;
}
// 0 HOOK: message from the shape in the doorway
SH.push((lt, d, t) => {
  const s = throne(t, { kit: [-0.7, 0.05, 2.2], kry: Math.PI, ka: { expr: lt > 0.9 ? 'shock' : 'worried', look: [lt > 0.9 ? 0.8 : 0, 0.2], noBlink: true }, door: 0.9, p2: [1.05, 0.05, 16.4, Math.PI], mood: [0.5, 0.6], fill: [-0.6, 3.4, -1.0, 1.2], boss: { expr: 'surprised' } });
  const k = ease(lt / d); cam(V(0.5, 2.8, -4.6 + k * 0.7), V(0.15, 2.5, 6), 42, { t, aper: 0.03, focus: 9, shake: 0.004 });
  grade({ expo: 1.2, vig: 0.7, ca: 0.6 }); S.pt1.userData.lit(0, t); if (lt > 0.12) HUD.chat('Player2', 'hi', (lt - 0.35) * 8, true, true); return s;
});
// 1 recap: the world going
SH.push((lt, d, t) => {
  const k = ease(lt / d), s = vista(t, lerp(6, -62, k)); cam(V(lerp(10, 2, k), lerp(38, 32, k), lerp(64, 70, k)), V(0, 15, -50), 52, { t, aper: 0.01, focus: 80, shake: 0.008 });
  grade(VOID); grade({ expo: 1.05 }); HUD.players(1, 1, true); return s;
});
// 2 the stranger at the door
SH.push((lt, d, t) => {
  const s = throne(t, { kit: [-50, 0, 0], door: 0.95, p2: [0, 0.05, 16.2, Math.PI], mood: [0.6, 0.5] });
  const k = ease(lt / d); S.pt1.userData.lit(0, t); cam(V(-0.4, 2.2, 3.5 + k * 3), V(0, 3.0, 17), 46, { t, aper: 0.02, shake: 0.004 }); grade({ expo: 1.2, vig: 0.75, ca: 0.5 }); return s;
});
// 3 blink, gone
SH.push((lt, d, t) => {
  if (lt < 0.62) {
    const s = throne(t, { kit: [-0.2, 0.05, 2.2], kry: 0, ka: { expr: 'shock', blink: Math.sin(clamp((lt - 0.2) / 0.3) * Math.PI), look: [0, 0] }, mood: [0.8, 0.8], fill: [0, 3.4, 5.4, 1.2] });
    const h = headPos(S.tk); cam(V(h.x + 0.2, h.y, h.z + 3.1), V(h.x, h.y - 0.25, h.z), 40, { t, aper: 0.12 }); grade({ expo: 1.25, vig: 0.7 }); return s;
  }
  const s = throne(t, { kit: [-50, 0, 0], door: 0.95, mood: [0.6, 0.5] });
  cam(V(-0.4, 2.2, 6.5), V(0, 3.0, 17), 46, { t, aper: 0.02, shake: 0.004 }); grade({ expo: 1.2, vig: 0.75, ca: 0.5 }); S.pt1.userData.lit(0, t); return s;
});
// 4 footprints
SH.push((lt, d, t) => {
  const s = throne(t, { kit: [-1.6, 0.05, 9.4], kry: 0.35, ka: { lookDown: 0.6, expr: 'awe' }, tuto: [-2.9, 1.2, 9.8, 0.5], ta: { expr: 'confused' }, door: 0.95, mood: [0.5, 0.45] });
  S.pt1.userData.lit(clamp((t - at(4, 'footprints') + 0.15) / 1.0), t);
  const k = ease(lt / d); cam(V(1.5, 3.3 - k * 0.5, 3.4 + k * 0.8), V(-0.2, 1.7, 13), 50, { t, aper: 0.03 }); grade({ expo: 1.3, vig: 0.65, bloom: 1.1 }); return s;
});
// 5 boss: nobody ever came back twice
SH.push((lt, d, t) => {
  const s = throne(t, { kit: [-50, 0, 0], mood: [1.5, 0.5], fill: [0.8, 7.5, -5, 0.8], boss: { expr: lt > 2.9 ? 'smile' : lt > 1.4 ? 'sad' : 'surprised', talk: clamp((3.9 - lt) * 5), knit: 0, look: [0, 0.2] } }); S.pt1.visible = false;
  const h = faceOf(S.boss); cam(V(h.x - 1.6 + lt * 0.25, h.y - 1.0, h.z + 9.4 - lt * 0.4), V(h.x, h.y - 1.0, h.z), 50, { t, aper: 0.12 });
  grade({ expo: 1.35, vig: 0.65, ca: 0.5, gain: [0.94, 0.97, 1.14] }); return s;
});
// 6 TUTO: follow the glowing path
SH.push((lt, d, t) => {
  const s = throne(t, { kit: [-50, 0, 0], tuto: [0.2, 1.1, 9.5, Math.PI], ta: { expr: 'happy', talk: clamp((d - 0.25 - lt) * 8), point: lt > 1.0, spin: clamp((lt - 2.0) / 0.5) }, door: 0.95, mood: [0.8, 0.6], fill: [0, 3, 6.4, 1.1] });
  S.pt1.visible = true; S.pt1.userData.lit(1, t); cam(V(-0.4, 2.3, 4.9), V(0.15, 1.9, 9.5), 42, { t, aper: 0.06 }); grade({ expo: 1.3, vig: 0.5, bloom: 0.9 }); HUD.tip('Follow the <b>GLOWING</b> path!', (lt - 0.35) * 3); return s;
});
// 7 all three of us
SH.push((lt, d, t) => {
  const u = S.ca.userData; u.door(1); u.lookEyes(0.3); u.update(t); W.setDelete(S.ca, INF, 'z'); S.pt2.userData.lit(1, t);
  const z = lt * 1.5; put(S.ck, -1.5, 0.05, 4.5 + z, 0.05); AN(S.ck, t, { walk: 1, expr: lt > at(7, 'yes') - ST[7] ? 'deadpan' : 'determined' }); tutoAt(S.ct, t, 1.3, 1.3, 5.0 + z, 0, { expr: 'happy' });
  put(S.cb, 0.5, 0, -2.6 + z, 0); R.animateBoss(S.cb, t, { pose: 'stand', expr: 'smile', knit: false, look: [0, 0.3] }); S.cb.position.y = Math.abs(Math.sin(t * 4.2)) * 0.18; S.cb.rotation.z = Math.sin(t * 4.2) * 0.04;
  cam(V(-0.9, 2.2, 15.5 + z * 0.8), V(0, 4.9, 0 + z), 54, { t, aper: 0.03 }); grade({ expo: 1.45, vig: 0.5, ca: 0.5 }); return S.ca;
});
// 8 the knitting
SH.push((lt, d, t) => {
  const u = S.ca.userData; u.door(1); u.lookEyes(0.3); u.update(t); hide(S.ck, S.ct); S.pt2.userData.lit(1, t);
  put(S.cb, 0.3, 0, 2 + lt, 0); R.animateBoss(S.cb, t, { pose: 'stand', expr: 'smile', knit: true, look: [0, 0.8] }); S.cb.position.y = Math.abs(Math.sin(t * 4.2)) * 0.14;
  const h = faceOf(S.cb); cam(V(h.x - 1.2, h.y - 1.6, h.z + 9.2), V(h.x, h.y - 1.5, h.z), 50, { t, aper: 0.1 }); grade({ expo: 1.5, vig: 0.5, ca: 0.5 }); return S.ca;
});
// 9 the world was coming back
SH.push((lt, d, t) => {
  const z = 3 - lt * 1.9, k = ease((lt - 0.7) / 2.0);
  const s = forest(t, { colour: k, prints: 1, kit: [-1.2, 0.05, z, Math.PI], ka: { walk: 1, lookUp: 0.3 * k }, tuto: [1.5, 1.4, z - 0.4, Math.PI], ta: { expr: 'happy' }, boss: [0.4, 0.05, z + 0.5, Math.PI], ba: { knit: false }, fill: [0, 3.4, z - 3, 1] });
  S.fb.visible = false; cam(V(0.9, 3.6, z + 8.6), V(0, 4.6, z - 11), 56, { t, aper: 0.03 }); grade({ expo: 1.25, vig: 0.45, ca: 0.4 }); return s;
});
// 10 flowers, lights, colour
SH.push((lt, d, t) => {
  const s = forest(t, { colour: 1, prints: 1, kit: [-1.3, 0.05, -4, 0.2], ka: { expr: 'awe', look: [0.4, -0.7], lookUp: 0.35 }, tuto: [0.6, 1.0, -3.4, -0.1], ta: { expr: 'heart' }, boss: [2.0, 0.05, -9.5, -0.15], ba: { expr: 'smile', knit: true }, fill: [-0.6, 3.6, 0.2, 0.55] });
  const k = ease(lt / d); cam(V(-0.3 + k * 0.6, 2.4, 5.2), V(0.1, 4.0, -6), 54, { t, aper: 0.03 }); grade({ expo: 1.35, vig: 0.4, ca: 0.4, bloom: 0.95 }); return s;
});
// 11 then everything went quiet
SH.push((lt, d, t) => {
  const s = forest(t, { colour: 1 - 0.75 * ease(lt / d), prints: 1 - ease(lt / 1.1), kit: [-0.5, 0.05, -4, 0.1], ka: { expr: lt > 0.5 ? 'worried' : 'smile', turn: -0.5 * ease((lt - 0.5) / 0.5), look: [lt > 0.5 ? -0.7 : 0, 0] }, tuto: [1.3, 1.0, -3.8, 0], ta: { expr: lt > 0.6 ? 'alert' : 'happy' }, fill: [0, 3.4, -0.8, 1] });
  cam(V(0.2, 2.6, 3.0 - lt * 0.3), V(0.2, 2.5, -4), 46, { t, aper: 0.05 }); grade({ expo: 1.15, vig: 0.65, sat: 0.85 }); return s;
});
// 12 [pause] white light, a tall shape far down the path
SH.push((lt, d, t) => {
  const s = forest(t, { colour: 0.25, gone: lerp(40, 34, lt / d), sw: [0, 0, -31 + lt, 0], sa: { sweep: 0 }, kit: [-1.3, 0.05, 1, Math.PI], ka: {}, tuto: [1.2, 1.2, 0.8, Math.PI], ta: { expr: 'alert' } });
  cam(V(0, 2.5, 8.4 - lt * 0.4), V(0, 4.3, -14), 48, { t, aper: 0.02, shake: 0.002 }); grade({ expo: 0.95, vig: 0.55, sat: 0.7, ca: 0, bloom: 0.7 }); return s;
});
// 13 the Sweeper: no face, just a broom
SH.push((lt, d, t) => {
  const br = at(13, 'broom') - ST[13] - 0.25, k = ease(lt / d);
  const s = forest(t, { colour: 0.15, gone: 30, sw: [0, 0, -11.5, 0.1], sa: { sweep: lt > br ? 1 : 0.3, look: [0, 0] } });
  if (lt < br) cam(V(1.5, 1.7, -2.4 + k * 0.5), V(-0.2, 4.2, -11.5), 56, { t, aper: 0.04 }); else cam(V(2.6, 2.3, -4.6), V(0.2, 1.7, -10), 50, { t, aper: 0.03 });
  grade({ expo: 0.95, vig: 0.55, sat: 0.8, ca: 0, bloom: 0.5, contr: 1.14, gain: [0.94, 1.0, 1.08] }); if (lt > 0.1) showTag('THE SWEEPER', lt / 0.25 * clamp((d - lt) * 5)); return s;
});
// 14 TUTO: best avoided
SH.push((lt, d, t) => {
  const s = forest(t, { colour: 0.35, tuto: [0, 1.0, 0, 0], ta: { expr: 'sad', talk: clamp((d - 0.25 - lt) * 8), tilt: Math.sin(t * 38) * 0.03 }, fill: [0, 3, 3.2, 1.2] });
  cam(V(-0.4, 2.1, 4.6), V(0, 1.8, 0), 40, { t, aper: 0.1 }); grade({ expo: 1.25, vig: 0.55 }); HUD.tip('Some enemies are best <b>AVOIDED!</b>', (lt - 0.35) * 3); return s;
});
// 15 it's just doing its job
SH.push((lt, d, t) => {
  const z = -12 + lt * 0.9; const s = forest(t, { colour: 0.2, gone: 19 - lt * 0.9, sw: [0.4, 0, z, 0.9], sa: { sweep: 1 } });
  cam(V(-4.8 + lt * 0.4, 3.4, z + 9.2), V(0.4, 3.2, z), 48, { t, aper: 0.03 }); grade({ expo: 0.85, vig: 0.45, sat: 0.8, ca: 0, bloom: 0.5, contr: 1.14 }); return s;
});
// 16 swept the flowers, the path, then turned to me
SH.push((lt, d, t) => {
  const tn = at(16, 'turned') - ST[16];
  if (lt < tn) { const z = -9 + lt * 1.6; const s = forest(t, { colour: 0.35, prints: 1, gone: 3.5 - z, sw: [0, 0, z, 0], sa: { sweep: 1 }, kit: [-1.4, 0.05, 1.5, Math.PI], ka: { crouch: 0.5 }, tuto: [-0.1, 0.7, 1.8, Math.PI], ta: { expr: 'alert' } });
    cam(V(0.8, 2.7, 7.6), V(0, 3.2, -6), 50, { t, aper: 0.03, shake: 0.01 }); grade({ expo: 0.92, vig: 0.35, sat: 0.85, ca: 0, bloom: 0.65 }); return s; }
  const q = lt - tn; const s = forest(t, { colour: 0.12, gone: 34, sw: [0, 0, -4.5, lerp(0.9, 0, eout(q / 0.35))], sa: { sweep: 0, look: [0, 0.4], tilt: 0.12 * ease(q / 0.6) } });
  const h = faceOf(S.sw); cam(V(1.0, h.y - 2.2, h.z + 4.4 - q * 0.8), V(0, h.y - 0.1, h.z), 46, { t, aper: 0.05, shake: 0.004 }); grade({ expo: 0.88, vig: 0.65, sat: 0.75, ca: 0, bloom: 0.45, contr: 1.18, gain: [0.92, 1.0, 1.1] }); return s;
});
// 17 one word popped up: JUMP
SH.push((lt, d, t) => {
  const j = at(17, 'jump') - ST[17]; const s = forest(t, { colour: 0.4, kit: [-0.1, 0.05, 0, 0], ka: { expr: lt > j ? 'shock' : 'worried', look: [0, lt > 0.3 ? -0.6 : 0], noBlink: true }, fill: [0, 3.4, 3, 1.2] });
  cam(V(0.2, 2.5, 6.2 - lt * 0.6), V(0, 2.2, 0), 42, { t, aper: 0.08, shake: 0.01 }); grade({ expo: 1.2, vig: 0.6 }); if (lt > j - 0.35) HUD.chat('Player2', 'JUMP', lt > j - 0.1 ? 4 : 0, true, true); return s;
});
// 18 I jumped off the map
SH.push((lt, d, t) => {
  const j = at(18, 'jumped') - ST[18]; const u = S.br.userData; u.update(t); const run = Math.min(lt, j), z = -21 - run * 7.5; W.setDelete(S.br, z + 5, 'z');
  const q = Math.max(0, lt - j), x = q * 5.2, y = q * 5.5 - q * q * 9; put(S.bk, x, y, z, lt < j ? Math.PI : Math.PI / 2 + 0.5); AN(S.bk, t, lt < j ? { run: 1, expr: 'determined', carry: 0.8 } : { fall: 1, expr: 'shock', noBlink: true, carry: 0.8 });
  tutoAt(S.bt, t, x + (lt < j ? 0.1 : 0.2), y + 1.0, z + (lt < j ? -1.1 : 0.9), lt < j ? Math.PI : 1.6, { expr: 'alert' }); S.bt.scale.setScalar(0.8);
  if (lt < j) cam(V(-0.6, 2.8, z - 7.6), V(0.1, 2.3, z + 4), 50, { t, aper: 0.03, shake: 0.03 }); else cam(V(6.4, 2.6, z - 5.4), V(x * 0.8, y + 1.6, z), 56, { t, aper: 0.02, shake: 0.01 });
  grade(VOID); grade({ expo: 1.3 }); return S.br;
});
// 19 Player Two just saved my life: falling through white
SH.push((lt, d, t) => {
  const u = S.br.userData; u.update(t); W.setDelete(S.br, -900, 'z');
  put(S.bk, 0, 0, -20, 0.2 + lt * 0.35); S.bk.rotation.z = lerp(-0.5, 0.35, lt / d); S.bk.rotation.x = -0.75; AN(S.bk, t, { fall: 1, expr: lt > at(19, 'saved') - ST[19] ? 'awe' : 'shock', look: [0, 0] });
  tutoAt(S.bt, t, 1.5, 2.6 + Math.sin(t * 2) * 0.2, -19.4, -0.3, { expr: 'heart' }); S.bt.rotation.z = 0.5; S.bt.scale.setScalar(0.85);
  const k = ease(lt / d); cam(V(0.3, 9.4, -14.6 - k * 0.7), V(0.35, 1.9, -20), 46, { t, aper: 0.02, shake: 0.006 }); grade(VOID); grade({ expo: 1.2, fade: clamp((lt - d + 0.35) / 0.35) }); return S.br;
});
