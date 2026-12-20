// No Mirrors Allowed — shared cast/set setup and shot helpers for Part 2+ (Part 1 keeps its own copy in ep01/scene.html).
const C = R.CAST;
function add(s, av, x, y, z, ry = 0, sc = 1) { av.position.set(x, y, z); av.rotation.y = ry; av.scale.setScalar(sc); s.add(av); return av; }
function sync(a, r) { r.position.copy(a.position); r.rotation.copy(a.rotation); r.scale.copy(a.scale); r.visible = a.visible; }
const AN = (av, t, o = {}) => R.animate(av, t, Object.assign({ seed: 1 }, o));
const SEPIA = { sat: 0.25, gain: [1.12, 0.98, 0.78], lift: [0.06, 0.04, 0.02], grain: 0.09, vig: 0.85, contr: 1.04 };

function buildAll(S) {
  S.tw = W.town(); const tu = S.tw.userData; tu.dust = '#cfe0ff'; tu.dustA = 0.5;
  tu.folk.forEach(f => f.scale.setScalar(0.5));
  tu.gp = add(S.tw, R.makeAvatar(C.grandpa), -50, 0, 0, 0, 0.5);
  S.hm = W.home(); const hu = S.hm.userData; hu.dust = '#ffd9a0'; hu.dustA = 0.45;
  hu.arlo = add(S.hm, R.makeAvatar(C.arlo), 0.6, 0, 0.8, 0);
  hu.mom = add(S.hm, R.makeAvatar(C.mom), 2.4, 0, 1.2, -0.9);
  hu.gp = add(S.hm, R.makeAvatar(C.grandpa), -50, 0, 0);
  hu.key = new T.PointLight('#ffd2a0', 1.4, 14, 2); hu.key.position.set(1.5, 4, 5); S.hm.add(hu.key);
  hu.cold = new T.PointLight('#8fd8ff', 0, 8, 2); hu.cold.position.set(-2.5, 4.5, 1.5); S.hm.add(hu.cold);
  S.at = W.attic(); const au = S.at.userData; au.dust = '#dfe9ff'; au.dustA = 0.95;
  au.key = new T.PointLight('#a9c4ff', 1.0, 12, 2); au.key.position.set(1.6, 3.6, 4.2); S.at.add(au.key);
  au.cold = new T.PointLight('#7fd8ff', 0, 7, 2); au.cold.position.set(0, 2.4, -1.2); S.at.add(au.cold);
  au.hum = new T.PointLight('#8fd8ff', 0, 6, 2); au.hum.position.set(0, 2, 0.6); S.at.add(au.hum);
  au.gpL = new T.PointLight('#ffd9a8', 0, 5, 2); au.gpL.position.set(-1.0, 3.3, -1.3); S.at.add(au.gpL);   // only reaches the mirror side
  au.outL = new T.PointLight('#7fd8ff', 0, 6, 2); au.outL.position.set(1.2, 3.4, 5.6); S.at.add(au.outL);
  au.gpReal = add(S.at, R.makeAvatar(C.grandpa), -50, 0, 0);
  au.outside = add(S.at, R.makeAvatar(C.arlo), -50, 0, 0);   // the reflection, stepped out of the glass
  au.gp.position.set(-1.1, 0, 2.4); au.gp.rotation.y = Math.PI + 0.2;
}
const tw = () => S.tw, hm = () => S.hm;

// attic: Arlo before the mirror, reflection synced unless overridden; ro.pos moves the reflection on its own
function mirrorPose(t, o = {}, ro = {}) {
  const u = S.at.userData; window.MIRROR_FOCUS = true; if (u._night) dawn(S.at, 0);
  u.drapeSheet(o.sheet === undefined ? 1 : o.sheet, t);
  place(u.arlo, o.x || 0, 0, o.z === undefined ? 1.7 : o.z, Math.PI + (o.ry || 0));
  if (o.hideArlo) u.arlo.position.x = -50;
  AN(u.arlo, t, o.a || {});
  sync(u.arlo, u.refl);
  if (ro.pos) { u.refl.position.set(...ro.pos); u.refl.rotation.y = Math.PI + (ro.ry || 0); }
  u.refl.visible = !o.noRefl;
  AN(u.refl, t, Object.assign({}, o.a || {}, ro));
  u.gp.visible = !!o.gp; u.gpL.intensity = o.gp ? (o.gpLight === undefined ? 2.2 : o.gpLight) : 0;
  if (o.gp) { if (o.gpPos) u.gp.position.set(...o.gpPos); AN(u.gp, t, Object.assign({ seed: 4, expr: 'worried', look: [0, 0] }, o.gpA || {})); }
  u.gpReal.position.x = -50; u.outside.position.x = -50; u.outL.intensity = 0;
  u.flash.intensity = 0; u.ripple.material.opacity = 0;
  u.cold.intensity = o.cold || 0; u.hum.intensity = o.hum || 0;
  u.moonBeam.color.set('#a9c8ff'); u.moonBeam.intensity = 3.0;
  u.key.intensity = o.key === undefined ? 1.0 : o.key;
  u.frame.scale.set(1, 1, 1); u.sheen.scale.set(1, 1, 1);
  return S.at;
}
const reflFace = () => { const u = S.at.userData; u.refl.updateMatrixWorld(true); return u.refl.userData.head.getWorldPosition(new T.Vector3()); };
const gpFace = () => { const u = S.at.userData; u.gp.updateMatrixWorld(true); return u.gp.userData.head.getWorldPosition(new T.Vector3()); };
function ripple(k, x = 0, y = 2.1) { const r = S.at.userData.ripple; r.position.x = x; r.position.y = y; r.material.opacity = clamp(1 - k) * 0.9; r.scale.setScalar(0.3 + k * 1.6); }
function wobble(t, amt) { const u = S.at.userData; const w = Math.sin(t * 38) * amt; u.frame.scale.set(1 + w, 1 - w, 1); u.sheen.scale.set(1 + w, 1 - w, 1); }
function townReset(s) {
  const u = s.userData;
  u.houses.forEach(h => { h.userData.wins.forEach(w => w.material = h.userData.fm); h.userData.hands.forEach(p => p.material.opacity = 0); h.userData.eyes.forEach(e => { e.material.opacity = 0; e.scale.set(1, 1, 1); });
    h.userData.fm.emissive.set('#ffffff'); h.userData.fm.emissiveIntensity = 1.4; h.userData.fm.color.set('#ffffff'); });
  u.folk.forEach(f => place(f, -50, 0, 0)); u.gp.position.x = -50;
  if (u._night) dawn(s, 0);
}
// window eyes: on 0..1, blink 0..1
function eyes(s, on, blinkK = 0, t = 0) {
  s.userData.houses.forEach(h => h.userData.fm.emissiveIntensity = lerp(1.4, 0.3, clamp(on)));
  s.userData.houses.forEach((h, i) => h.userData.eyes.forEach((e, j) => { const o = clamp(on * 1.4 - ((i * 0.37 + j * 0.19) % 1) * 0.4);
    e.material.opacity = o; e.scale.set(1, Math.max(0.05, 1 - blinkK), 1); }));
}
// windows before the frost: cold, mirror-like glass
function clearGlass(s, k) { s.userData.houses.forEach(h => { const m = h.userData.fm; m.emissive.set('#ffffff').lerp(new T.Color('#5fb8e6'), k); m.color.set('#ffffff').lerp(new T.Color('#2b4a66'), k); }); }

// ---- Part 4+ helpers ----
// inside the mirror: the whole set flipped left-right
function flipWorld(s, on) { G.flip = on ? 1 : 0; }   // mirrored in the final image
const INSIDE = { sat: 0.7, gain: [0.82, 1.0, 1.22], lift: [0.02, 0.05, 0.08], vig: 0.85, ca: 1.6 };
// dawn light for the finale (k 0..1)
function dawn(s, k) {
  const u = s.userData;
  if (!u._night) u._night = { bg: s.background.clone(), fog: s.fog ? s.fog.color.clone() : null, hemi: u.hemi.intensity, moon: u.moon.intensity, mc: u.moon.color.clone(), hc: u.hemi.color.clone() };
  const n = u._night;
  s.background.copy(n.bg).lerp(new T.Color('#f2b38a'), k);
  if (s.fog) s.fog.color.copy(n.fog).lerp(new T.Color('#e8b896'), k);
  u.hemi.intensity = lerp(n.hemi, 1.1, k); u.hemi.color.copy(n.hc).lerp(new T.Color('#ffe2c4'), k);
  u.moon.intensity = lerp(n.moon, 2.2, k); u.moon.color.copy(n.mc).lerp(new T.Color('#ffc890'), k);
  if (u.moonDisc) u.moonDisc.visible = k < 0.5;
}
// a camera point in front of an avatar's face (dist along its facing, side offset dx)
function faceCam(av, dist, dx = 0, dy = 0) { const h = headPos(av); const ry = av.rotation.y; const f = V(Math.sin(ry), 0, Math.cos(ry)), sd = V(Math.cos(ry), 0, -Math.sin(ry)); return { pos: h.clone().addScaledVector(f, dist).addScaledVector(sd, dx).add(V(0, dy, 0)), look: h.clone().add(V(0, -0.1, 0)) }; }
