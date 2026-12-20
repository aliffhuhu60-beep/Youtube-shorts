// No Mirrors Allowed — Part 4: Inside the Glass
window.EP = { build: buildAll, shots: [] };
const SH = EP.shots;
const blinkAt = (lt, a, w = 0.22) => lt > a && lt < a + w ? Math.sin((lt - a) / w * Math.PI) : 0;
function handOnGlass() { const u = S.at.userData; u.refl.updateMatrixWorld(true); const ps = u.refl.userData.arms.map(a => a.localToWorld(V(0, -1.0, 0))); return ps[0].z > ps[1].z ? ps[0] : ps[1]; }
// trapped: real Arlo is now the one in the glass (the mirror-world avatar); the fake stands in the attic
function trapped(t, o = {}) {
  const u = S.at.userData;
  const s = mirrorPose(t, { hideArlo: true, cold: o.cold || 0.6, key: 1.0 }, Object.assign({ pos: [o.x || 0, 0, o.z || 0.95], expr: 'shock', blink: o.blink || 0, look: [0, 0] }, o.ro || {}));
  if (o.fake !== false) { place(u.outside, o.fx === undefined ? -0.9 : o.fx, 0, o.fz || 2.7, o.fry === undefined ? 0.25 : o.fry); AN(u.outside, t, Object.assign({ expr: 'sly', look: [0, 0] }, o.fa || {})); u.outL.intensity = 0.8; }
  return s;
}
// inside the mirror: the attic, flipped and cold; real Arlo stands in it
function inside(t, o = {}) {
  const u = S.at.userData;
  const s = mirrorPose(t, { noRefl: true, x: o.x || 0, z: o.z === undefined ? 2.2 : o.z, ry: o.ry === undefined ? -Math.PI : o.ry, key: 1.2, cold: 1.4, a: o.a || {} });
  flipWorld(S.at, true);
  if (o.gp) { place(u.gpReal, ...o.gp); AN(u.gpReal, t, Object.assign({ seed: 4, expr: 'smile', look: [0, 0] }, o.gpa || {})); }
  return s;
}

// 0 — HOOK "I'm stuck inside my own reflection."
SH.push((lt, d, t) => {
  const k = ease(lt / 0.4);
  const s = trapped(t, { ro: { armR: [-1.55 * k, 0, 0.05], armL: [-1.55 * k, 0, -0.05], expr: 'shock' } });
  const h = handOnGlass(); ripple(((lt + 0.2) % 0.5) / 0.5, h.x, h.y); wobble(t, 0.01);
  cam(V(1.1, 2.5, 5.0 - lt * 0.4), V(0, 2.1, 0), 36, { t, aper: 0.6, shake: 0.008 });
  grade({ expo: 1.2, bloom: 1.4, gain: [0.9, 1.0, 1.12], sat: 0.85, vig: 0.8 });
  return s;
});
// 1 — "Last time, my reflection stepped out. And I got pulled in."
SH.push((lt, d, t) => {
  const pt = wordTime(1, 'pulled') - ST[1];
  const u = S.at.userData;
  const s = mirrorPose(t, { x: 0, key: 0.8, cold: 1.2, noRefl: lt < pt, a: { expr: 'shock' } }, { pos: [0, 0, 0.95], expr: 'shock' });
  place(u.outside, 0.9, 0, 3.0, 0.3); AN(u.outside, t, { expr: 'sly' }); u.outL.intensity = 1.2;
  if (lt > pt) { u.arlo.position.z = lerp(1.7, 0.3, ein((lt - pt) / 0.5)); u.arlo.position.x = lt - pt > 0.5 ? -50 : 0; ripple(((lt - pt) % 0.4) / 0.4, 0, 2.1); }
  flash(lt > pt + 0.4 ? clamp((lt - pt - 0.4) / 0.2) * clamp((d - lt) / 0.25) : 0);
  cam(V(1.85, 2.5, 4.0), V(-0.3, 2.0, 0.6), 42, { t, aper: 0.3, focus: 3.6, shake: lt > pt ? 0.02 : 0.006 });
  grade({ expo: 1.15, bloom: 1.4, gain: [0.9, 1.0, 1.12] });
  return s;
});
// 2 — "In here, everything is backwards."
SH.push((lt, d, t) => {
  const s = inside(t, { a: { expr: 'worried', look: [Math.sin(t * 1.5) * 0.8, 0.2] } });
  const h = headPos(S.at.userData.arlo); const k = ease(lt / d);
  cam(V(h.x - 1.0 + k * 0.4, h.y + 0.3, h.z + 3.6), V(h.x, h.y - 0.6, h.z), 46, { t, aper: 0.4, roll: 0.06 * Math.sin(t * 0.8) });
  grade(Object.assign({ expo: 1.2, bloom: 1.3 }, INSIDE));
  return s;
});
// 3 — "The clocks run left. The signs read wrong."
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s); flipWorld(s, true); clearGlass(s, 1);
  const cut = wordTime(3, 'signs') - ST[3];
  if (lt < cut) {
    u.minHand.rotation.z = -3.4 + lt * 3.0; u.hourHand.rotation.z = -0.9 + lt * 0.3; u.towerLamp.intensity = 0.6;
    cam(V(-3, 9.5, 4), V(0, 11.2, -6), 36, { t, aper: 0.3 });
  } else {
    u.gate.updateMatrixWorld(true); const g = u.gate.getWorldPosition(new T.Vector3()); const k = ease((lt - cut) / (d - cut));
    cam(V(g.x, 2.6, g.z - 15 + k * 2), V(g.x, 3.6, g.z), 46, { t, aper: 0.3 });
  }
  grade(Object.assign({ expo: 1.3, bloom: 1.3 }, INSIDE));
  return s;
});
// 4 — "Even the ducks swim in reverse."
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s); flipWorld(s, true);
  u.ducks.forEach((dk, i) => { dk.rotation.y = 0.4; dk.position.x = -3 + i * 1.2 - lt * 0.55 * Math.sin(0.4); dk.position.z = -1 + (i % 2) * 1.1 - lt * 0.55 * Math.cos(0.4); dk.position.y = 0.5 + Math.abs(Math.sin(t * 4 + i)) * 0.05; });
  u.lake.updateMatrixWorld(true); const dk = u.ducks[1].getWorldPosition(new T.Vector3());
  cam(V(dk.x + 2.5, dk.y + 1.4, dk.z + 3.2), V(dk.x, dk.y + 0.3, dk.z), 40, { t, aper: 0.6 });
  grade(Object.assign({ expo: 1.35, bloom: 1.1 }, INSIDE));
  return s;
});
// 5 — "And every window... is a mirror."  the trapped reflections of Dullwater look out
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s); flipWorld(s, true); clearGlass(s, 1);
  u.houses.forEach(h => h.userData.fm.emissiveIntensity = 1.9);
  u.folk.forEach((f, i) => { const x = [-2.6, 2.4, -1.4, 1.3, -2.2, 2.0][i], z = [12, 13.5, 16, 17.5, 20, 21.5][i]; place(f, x, 0, z, x < 0 ? -Math.PI / 2 : Math.PI / 2); f.scale.setScalar(0.5);
    AN(f, t, { seed: i, expr: 'stare', blink: 0, look: [0, 0] }); });
  const turn = ease((lt - 0.9) / 0.4);
  u.folk.forEach((f, i) => { f.rotation.y = lerp(f.rotation.y, Math.PI, turn); });
  const k = ease(lt / d);
  cam(V(0.3, 1.2, 6.5 + k * 2), V(0, 1.1, 18), 40, { t, aper: 0.4, focus: 8 });
  grade(Object.assign({ expo: 1.25, bloom: 1.4 }, INSIDE));
  return s;
});
// 6 — "Out there, my reflection was living my life."  (the real house, warm)
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 2.4; u.cold.intensity = 0; u.hatchGlow.material.opacity = 0; u.gp.position.x = -50; u.moonIn.intensity = 1.0;
  place(u.arlo, 2.2, 0, 1.4, -0.9); AN(u.arlo, t, { expr: 'sly', look: [0.4, 0] });
  place(u.mom, 4.4, 0, 1.5, -1.9); AN(u.mom, t, { expr: 'smile', look: [-0.5, 0] });
  cam(V(0.4, 2.9, 7.6 - lt * 0.3), V(3.0, 2.0, 0.8), 40, { t, aper: 0.4 });
  grade({ expo: 1.1, bloom: 1.0, gain: [1.06, 1.0, 0.92] });
  return s;
});
// 7 — "Eating my stew. Hugging my mom."
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; const cut = wordTime(7, 'hugging') - ST[7];
  if (lt < cut) {
    place(u.arlo, 2.6, 0, 0.9, Math.PI * 0.95); AN(u.arlo, t, { expr: 'grin', look: [0, -0.5], armR: [-1.2 + Math.abs(Math.sin(t * 6)) * 0.5, 0, 0.2] });
    place(u.mom, -50, 0, 0); const h = headPos(u.arlo);
    cam(V(h.x - 0.8, h.y + 0.4, h.z - 2.6), V(h.x, h.y - 0.8, h.z), 40, { t, aper: 0.6 });
  } else {
    const k = ease((lt - cut) / 0.4);
    place(u.arlo, 2.6, 0, 1.6, Math.PI / 2); AN(u.arlo, t, { expr: 'sly', armR: [-1.5 * k, 0, -0.5 * k], armL: [-1.5 * k, 0, 0.5 * k] });
    place(u.mom, 3.9, 0, 1.6, -Math.PI / 2); AN(u.mom, t, { expr: 'smile', blink: 1, armR: [-1.5 * k, 0, -0.5 * k], armL: [-1.5 * k, 0, 0.5 * k] });
    cam(V(3.2, 2.6, 5.6), V(3.25, 2.0, 1.6), 40, { t, aper: 0.5 });
  }
  grade({ expo: 1.1, bloom: 1.0, gain: [1.06, 1.0, 0.92] });
  return s;
});
// 8 — "She didn't even notice."  the fake winks at YOU
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData;
  place(u.arlo, 2.6, 0, 1.6, Math.PI / 2 - 0.9 * ease((lt - 0.4) / 0.3)); AN(u.arlo, t, { expr: 'sly', blink: blinkAt(lt, 0.85, 0.3), armL: [-1.5, 0, 0.5] });
  place(u.mom, 3.9, 0, 1.6, -Math.PI / 2); AN(u.mom, t, { expr: 'smile', blink: 1, armR: [-1.5, 0, -0.5], armL: [-1.5, 0, 0.5] });
  const h = headPos(u.arlo); cam(V(h.x + 0.4, h.y, h.z + 2.6), V(h.x, h.y - 0.1, h.z), 34, { t, aper: 0.8 });
  grade({ expo: 1.1, bloom: 1.0, gain: [1.06, 1.0, 0.92], ca: 1 });
  return s;
});
// 9 — "Then a hand touched my shoulder."
SH.push((lt, d, t) => {
  const k = ease((lt - 0.5) / 0.5);
  const s = inside(t, { x: 0.3, a: { expr: lt > 0.9 ? 'shock' : 'worried', look: [0, 0] }, gp: [1.5, 0, 2.9, -Math.PI / 2 + 0.3], gpa: { expr: 'smile', armR: [-1.3 * k, 0, 0.5 * k] } });
  const h = headPos(S.at.userData.arlo); cam(V(h.x - 0.8, h.y - 0.1, h.z + 2.6), V(h.x + 0.5, h.y - 0.7, h.z), 44, { t, aper: 0.6 });
  grade(Object.assign({ expo: 1.15, bloom: 1.2 }, INSIDE));
  return s;
});
// 10 — "Grandpa."
SH.push((lt, d, t) => {
  const s = inside(t, { x: 0.3, a: { expr: 'shock' }, gp: [1.5, 0, 2.9, -Math.PI / 2 + 0.6], gpa: { expr: 'smile', armR: [-1.3, 0, 0.5] } });
  const fc = faceCam(S.at.userData.gpReal, 2.8 - lt * 0.3, 0.3); cam(fc.pos, fc.look.add(V(0, -0.25, 0)), 44, { t, aper: 0.8 });
  grade(Object.assign({ expo: 1.25, bloom: 1.2 }, INSIDE, { gain: [0.95, 1.0, 1.08], sat: 0.85 }));
  return s;
});
// 11 — Grandpa: "You look just like your father did."
SH.push((lt, d, t) => {
  const s = inside(t, { x: 0.2, ry: -Math.PI + 0.5, a: { expr: 'smile', look: [0.5, 0] }, gp: [1.5, 0, 2.6, -Math.PI / 2 - 0.2], gpa: { expr: 'smile', nod: Math.sin(t * 5) * 0.03 } });
  cam(V(0.9, 2.5, 6.3), V(0.85, 2.0, 2.4), 40, { t, aper: 0.4 });
  grade(Object.assign({ expo: 1.25, bloom: 1.2 }, INSIDE, { gain: [0.95, 1.0, 1.08], sat: 0.85 }));
  return s;
});
// 12 — Grandpa: "Thirty years, I waited for someone to find that mirror."
SH.push((lt, d, t) => {
  const s = inside(t, { x: -0.7, z: 2.4, ry: -Math.PI + 0.6, a: { expr: 'worried', look: [0, 0] }, gp: [1.3, 0, 1.4, Math.PI + 0.3], gpa: { expr: 'worried', look: [0, 0], nod: 0.06 } });
  const k = ease(lt / d);
  cam(V(0.1, 3.2, 6.2 - k * 0.8), V(0.2, 2.0, 0.5), 46, { t, aper: 0.3 });
  grade(Object.assign({ expo: 1.25, bloom: 1.2 }, INSIDE));
  return s;
});
// 13 — Grandpa: "At midnight, the glass goes thin."  (the glass, from inside)
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = inside(t, { x: -0.8, z: 2.8, a: { expr: 'worried', look: [0.6, 0] }, gp: [0.9, 0, 2.6, Math.PI + 0.2], gpa: { expr: 'determined', armR: [-1.3, 0, 0.2] } });
  ripple((lt % 0.9) / 0.9, 0, 2.1); wobble(t, 0.004);
  cam(V(0.2, 2.4, 4.8 - lt * 0.3), V(0, 2.1, 0), 36, { t, aper: 0.5 });
  grade(Object.assign({ expo: 1.25, bloom: 1.5, thr: 0.8 }, INSIDE));
  return s;
});
// 14 — Grandpa: "Touch it with your reflection at the same moment... and you switch back."
SH.push((lt, d, t) => {
  const sw = wordTime(14, 'switch') - ST[14];
  const k = ease((lt - 0.4) / 0.8);
  const s = inside(t, { x: 0, z: 1.2, ry: 0, a: { expr: 'determined', armR: [-1.55 * k, 0, 0.05], look: [0, 0] }, gp: [-1.3, 0, 2.6, Math.PI - 0.4], gpa: { expr: 'smile' } });
  if (lt > sw) { ripple(((lt - sw) % 0.5) / 0.5, 0, 2.1); flash(clamp(1 - (lt - sw) / 0.3) * 0.5); }
  cam(V(1.6, 2.6, 4.6), V(-0.1, 2.1, 0.6), 40, { t, aper: 0.4 });
  grade(Object.assign({ expo: 1.25, bloom: 1.5, thr: 0.8 }, INSIDE));
  return s;
});
// 15 — "One problem."
SH.push((lt, d, t) => {
  const s = inside(t, { x: 0, z: 1.6, a: { expr: 'deadpan', look: [0, 0] } });
  const h = headPos(S.at.userData.arlo); cam(V(h.x + 0.1, h.y, h.z + 2.2), V(h.x, h.y - 0.1, h.z), 34, { t, aper: 0.9 });
  grade(Object.assign({ expo: 1.25, bloom: 1.1 }, INSIDE));
  return s;
});
// 16 — "Why would my reflection ever touch the glass?"  the fake turns his back on the mirror
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = trapped(t, { fx: lerp(0, -0.6, ease(lt / d)), fz: lerp(2.2, 3.6, ease(lt / d)), fry: 0.2, fa: { expr: 'sly', walk: true }, ro: { expr: 'worried', armR: [-1.55, 0, 0.05] } });
  const h = handOnGlass(); ripple(((lt) % 0.8) / 0.8, h.x, h.y);
  cam(V(1.2, 2.6, 6.0), V(-0.2, 2.0, 1.0), 42, { t, aper: 0.4 });
  grade({ expo: 1.15, bloom: 1.2, gain: [0.92, 1.0, 1.1] });
  return s;
});
// 17 — Grandpa: "Leave that to me. I've been practising your mom's voice."
SH.push((lt, d, t) => {
  const vc = wordTime(17, 'voice') - ST[17];
  const s = inside(t, { x: 0.2, z: 2.4, ry: -Math.PI + 0.5, a: { expr: lt > vc ? 'shock' : 'worried', look: [0.5, 0] }, gp: [1.4, 0, 2.2, -Math.PI / 2 - 0.4], gpa: { expr: lt > 1.4 ? 'grin' : 'sly', tilt: 0.12, armR: lt > vc ? [-2.4, 0, 0.3] : [0, 0, 0] } });
  const k = ease(lt / d); const fc = faceCam(S.at.userData.gpReal, 3.0 - k * 0.8, -0.9, 0); cam(fc.pos, fc.look.add(V(-0.4, -0.35, 0)), 46, { t, aper: 0.6 });
  grade(Object.assign({ expo: 1.25, bloom: 1.2 }, INSIDE, { gain: [0.98, 1.0, 1.04], sat: 0.85 }));
  return s;
});
// 18 — loop "I'm stuck inside my own reflection."
SH.push((lt, d, t) => SH[0](lt * D[0] / d, D[0], t));
// 19 — "Midnight is in two days. Don't blink."  the clock, two minutes to twelve
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s);
  u.minHand.rotation.z = -(58 / 60) * Math.PI * 2; u.hourHand.rotation.z = -(11.97 / 12) * Math.PI * 2; u.towerLamp.intensity = 0.6;
  const k = ein(lt / d);
  cam(V(0.4, 11.2, 2.0 - k * 6.2), V(0, 11.2, -6), 40 - k * 8, { t, aper: 0.4, shake: 0.004 });
  grade({ expo: 1.2, bloom: 1.3, sat: 0.85, vig: 0.85, fade: clamp((lt - d + 0.3) / 0.3) });
  return s;
});
