// No Mirrors Allowed — Part 5 (finale): Midnight
window.EP = { build: buildAll, shots: [] };
const SH = EP.shots;
const blinkAt = (lt, a, w = 0.22) => lt > a && lt < a + w ? Math.sin((lt - a) / w * Math.PI) : 0;
function handOnGlass() { const u = S.at.userData; u.refl.updateMatrixWorld(true); const ps = u.refl.userData.arms.map(a => a.localToWorld(V(0, -1.0, 0))); return ps[0].z > ps[1].z ? ps[0] : ps[1]; }
function inside(t, o = {}) {
  const u = S.at.userData;
  const s = mirrorPose(t, { noRefl: true, x: o.x || 0, z: o.z === undefined ? 2.2 : o.z, ry: o.ry === undefined ? -Math.PI : o.ry, key: 1.2, cold: 1.4, a: o.a || {} });
  flipWorld(S.at, true);
  if (o.gp) { place(u.gpReal, ...o.gp); AN(u.gpReal, t, Object.assign({ seed: 4, expr: 'smile', look: [0, 0] }, o.gpa || {})); }
  return s;
}
// the fake (outside avatar) in the real attic; the mirror shows only the room unless show is set
function fakeAt(t, x, z, ry, a, o = {}) {
  const u = S.at.userData;
  const s = mirrorPose(t, { hideArlo: true, noRefl: !o.show, key: o.key || 0.7, cold: o.cold || 0.4 }, o.ro || {});
  place(u.outside, x, o.y || 0, z, ry); AN(u.outside, t, a); u.outL.intensity = o.outL === undefined ? 0.9 : o.outL;
  return s;
}

// 0 — HOOK "At midnight, the mirror goes thin."
SH.push((lt, d, t) => {
  const s = fakeAt(t, -50, 2, 0, {}, { show: true, ro: { pos: [0, 0, 0.95], expr: 'determined', armR: [-1.55, 0, 0.05], armL: [-1.55, 0, -0.05] }, cold: 1.2 });
  ripple((lt % 0.6) / 0.6, 0, 2.1); wobble(t, 0.006);
  const k = ease(lt / d);
  cam(V(0.9, 2.4, 4.2 - k * 1.0), V(0, 2.2, 0), 36, { t, aper: 0.6, shake: 0.006 });
  grade({ expo: 1.2, bloom: 1.5, thr: 0.8, gain: [0.88, 1.0, 1.15], vig: 0.8 });
  return s;
});
// 1 — "Last time, I got trapped in my reflection. Grandpa had a plan."
SH.push((lt, d, t) => {
  const s = inside(t, { x: -0.6, z: 2.4, ry: -Math.PI + 0.6, a: { expr: 'determined' }, gp: [0.9, 0, 2.2, -Math.PI / 2 - 0.4], gpa: { expr: lt > 1.5 ? 'sly' : 'determined', armR: lt > 1.5 ? [-1.0, 0, 0.3] : [0, 0, 0] } });
  cam(V(0.2, 2.8, 6.4 - lt * 0.3), V(0.1, 2.0, 2.2), 44, { t, aper: 0.3 });
  grade(Object.assign({ expo: 1.25, bloom: 1.2 }, INSIDE));
  return s;
});
// 2 — "Out there, the fake me was fast asleep. In my bed."
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 0; u.moonIn.intensity = 2.4; u.cold.intensity = 0.5; u.gp.position.x = -50; u.hatchGlow.material.opacity = 0;
  place(u.mom, -50, 0, 0);
  place(u.arlo, -4.6, 0.55, -2.2, 0); AN(u.arlo, t, { sit: true, expr: 'sly', blink: 1, nod: 0.3 + Math.sin(t * 1.6) * 0.04 });
  const h = headPos(u.arlo); cam(V(h.x + 1.6, h.y + 0.6, h.z + 3.4 - lt * 0.3), V(h.x, h.y - 0.5, h.z), 40, { t, aper: 0.6 });
  grade({ expo: 1.05, bloom: 1.2, gain: [0.88, 1.0, 1.12], sat: 0.85 });
  return s;
});
// 3 — "Then he heard a voice from the attic..."
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 0; u.moonIn.intensity = 2.4; u.cold.intensity = 0.5;
  place(u.arlo, -4.6, 0.55, -2.2, 0); AN(u.arlo, t, { sit: true, expr: 'shock', blink: 0, look: [0, 1], nod: -0.3 });
  u.hatchGlow.material.opacity = 0.18 + 0.1 * Math.sin(t * 20);
  const h = headPos(u.arlo); cam(V(h.x + 0.6, h.y - 0.1, h.z + 2.4), V(h.x, h.y - 0.1, h.z), 36, { t, aper: 0.8 });
  grade({ expo: 1.05, bloom: 1.2, gain: [0.88, 1.0, 1.12], sat: 0.85 });
  return s;
});
// 4 — (Grandpa, doing Mom) "Arlo, sweetie... come up here."
SH.push((lt, d, t) => {
  const s = inside(t, { x: -0.8, z: 2.6, ry: -Math.PI + 0.7, a: { expr: 'deadpan', look: [0.6, 0] }, gp: [0.8, 0, 2.4, -Math.PI / 2 - 0.6], gpa: { expr: 'grin', blink: lt > 1.2 ? 1 : 0, armR: [-2.6, 0, 0.5], tilt: 0.1, nod: -0.25 } });
  const fc = faceCam(S.at.userData.gpReal, 3.0, -0.6, 0); cam(fc.pos, fc.look.add(V(0, -0.3, 0)), 44, { t, aper: 0.5 });
  grade(Object.assign({ expo: 1.25, bloom: 1.2 }, INSIDE, { sat: 0.85 }));
  return s;
});
// 5 — "He climbed the ladder. Slowly."
SH.push((lt, d, t) => {
  const rise = eout(lt / d);
  const s = fakeAt(t, -1.2, 4.2, Math.PI * 0.95, { expr: 'worried', look: [0, 0.2] }, { y: -2.6 + rise * 1.6 });
  const h = headPos(S.at.userData.outside); cam(V(1.3, 1.6, 1.5), V(h.x, h.y - 0.5, h.z), 46, { t, aper: 0.5 });
  grade({ expo: 1.15, bloom: 1.2, gain: [0.92, 1.0, 1.1] });
  return s;
});
// 6 — "He walked up to the mirror... and saw no one."
SH.push((lt, d, t) => {
  const k = ease(lt / 1.2);
  const s = fakeAt(t, 0, lerp(3.4, 1.7, k), Math.PI, { expr: lt > 1.3 ? 'shock' : 'sly', walk: k < 0.98, look: [0, 0] });
  cam(V(1.55, 2.6, 4.6 - lt * 0.2), V(-0.35, 2.1, 0), 44, { t, aper: 0.4 });
  grade({ expo: 1.15, bloom: 1.2, gain: [0.92, 1.0, 1.1] });
  return s;
});
// 7 — "So he leaned closer."
SH.push((lt, d, t) => {
  const s = fakeAt(t, -0.55, lerp(1.9, 1.5, ease(lt / d)), Math.PI, { expr: 'worried', nod: 0.15 * ease(lt / d), look: [0, 0] });
  cam(V(1.4, 2.6, 4.6 - lt * 0.3), V(-0.25, 2.2, 0.3), 42, { t, aper: 0.5 });
  grade({ expo: 1.1, bloom: 1.1, gain: [0.9, 1.0, 1.12], vig: 0.8 });
  return s;
});
// 8 — "And closer."
SH.push((lt, d, t) => {
  const s = fakeAt(t, -0.55, 1.3, Math.PI, { expr: 'worried', nod: 0.25, look: [0, 0] });
  cam(V(1.3, 2.6, 3.6 - lt * 0.3), V(-0.2, 2.3, 0.2), 38, { t, aper: 0.6, shake: 0.004 });
  grade({ expo: 1.05, bloom: 1.1, gain: [0.9, 1.0, 1.12], vig: 0.85 });
  return s;
});
// 9 — "Midnight."  the bell
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s);
  u.minHand.rotation.z = 0; u.hourHand.rotation.z = 0; u.towerLamp.intensity = 0.6 + 2 * Math.max(0, 1 - lt / 0.4);
  cam(V(0.3, 11.2, 1.5 - lt * 0.6), V(0, 11.2, -6), 38, { t, aper: 0.3, shake: 0.02 * Math.max(0, 1 - lt / 0.6) });
  grade({ expo: 1.25, bloom: 1.5, sat: 0.8, vig: 0.85 });
  return s;
});
// 10 — "I slammed my hand on the glass."
SH.push((lt, d, t) => {
  const s = fakeAt(t, -0.55, 1.3, Math.PI, { expr: lt > 0.25 ? 'shock' : 'worried', nod: 0.25, look: [0, 0], armR: [-1.4, 0, 0.1] }, { show: true, cold: 2.0, ro: { pos: [0.35, 0, 0.95], expr: 'determined', armR: [-1.55, 0, 0.05], blink: 0 } });
  const h = handOnGlass(); ripple((lt % 0.35) / 0.35, h.x, h.y); wobble(t, 0.02);
  cam(V(1.4, 2.6, 4.2), V(0.1, 2.3, -0.4), 40, { t, aper: 0.4, shake: 0.03 * Math.max(0, 1 - lt / 0.5) });
  grade({ expo: 1.2, bloom: 1.6, thr: 0.7, gain: [0.88, 1.0, 1.15] });
  return s;
});
// 11 — "He screamed. I screamed. The glass went white."
SH.push((lt, d, t) => {
  const wt = wordTime(11, 'white') - ST[11];
  const s = fakeAt(t, -0.55, 1.3, Math.PI, { expr: 'shock', blink: 0, look: [0, 0], armR: [-1.4, 0, 0.1] }, { show: true, cold: 3.0, ro: { pos: [0.35, 0, 0.95], expr: 'shock', armR: [-1.55, 0, 0.05], blink: 0 } });
  ripple((lt % 0.25) / 0.25, 0.2, 2.1); wobble(t, 0.03);
  flash(clamp((lt - wt + 0.3) / 0.4));
  cam(V(1.3, 2.6, 4.0 - lt * 0.6), V(0.1, 2.3, -0.4), 40, { t, aper: 0.5, shake: 0.025 });
  grade({ expo: 1.2 + clamp((lt - wt) / 0.4) * 2, bloom: 2.0, thr: 0.6, gain: [0.9, 1.0, 1.12] });
  return s;
});
// 12 — [pause]  white fades to the dark attic
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { key: 0.6, a: { expr: 'neutral', blink: 1, sit: true } });
  place(u.arlo, 0.2, -0.5, 2.6, Math.PI * 0.8); AN(u.arlo, t, { sit: true, blink: 1, expr: 'neutral' });
  flash(clamp(1 - lt / 0.7));
  cam(V(1.4, 3.8, 5.6), V(0.2, 0.6, 2.4), 44, { t, aper: 0.3 });
  grade({ expo: 1.1, bloom: 1.2, fade: clamp(lt / d) * 0.6 });
  return s;
});
// 13 — "I woke up... on the attic floor."
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { key: 1.2, a: { expr: 'worried', sit: true } });
  place(u.arlo, 0.2, -0.5, 2.6, Math.PI * 0.8); AN(u.arlo, t, { sit: true, blink: lt < 0.5 ? 1 : 0, expr: 'worried', look: [0.3, 0] });
  sync(u.arlo, u.refl); AN(u.refl, t, { sit: true, blink: lt < 0.5 ? 1 : 0, expr: 'worried', look: [0.3, 0] });
  const fc = faceCam(u.arlo, 3.2, 0.5, 0.4); cam(fc.pos, fc.look.add(V(0, -0.4, 0)), 44, { t, aper: 0.5 });
  grade({ expo: 1.2, bloom: 1.1, gain: [1.0, 1.0, 1.02] });
  return s;
});
// 14 — "And my reflection blinked... on time."
SH.push((lt, d, t) => {
  const b = blinkAt(lt, 1.15, 0.25);
  const s = mirrorPose(t, { key: 1.2, a: { expr: lt > 1.5 ? 'smile' : 'worried', blink: b, look: [0, 0] } });
  const f = reflFace(); cam(V(1.15, 2.62, 3.9 - lt * 0.15), V(f.x + 0.1, f.y - 0.05, f.z), 28, { t, aper: 0.8 });
  grade({ expo: 1.25, bloom: 1.2, gain: [1.04, 1.0, 0.96] });
  return s;
});
// 15 — "Grandpa was standing right beside me."
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { x: -0.7, z: 2.4, key: 1.3, a: { expr: 'shock', look: [1, 0] } });
  place(u.gpReal, 0.9, 0, 2.6, Math.PI - 0.5); AN(u.gpReal, t, { seed: 4, expr: 'smile', look: [-0.6, 0] });
  cam(V(0.1, 2.6, 0.3), V(0.1, 2.1, 2.5), 58, { t, aper: 0.3 });
  grade({ expo: 1.25, bloom: 1.2, gain: [1.06, 1.0, 0.94] });
  return s;
});
// 16 — Grandpa: "Thirty years. I forgot how cold attic floors are."  (hop hop)
SH.push((lt, d, t) => {
  const u = S.at.userData; const cw = wordTime(16, 'cold') - ST[16];
  const s = mirrorPose(t, { x: -0.7, z: 2.4, key: 1.3, a: { expr: lt > cw ? 'grin' : 'smile', look: [1, 0] } });
  const hop = lt > cw ? Math.abs(Math.sin((lt - cw) * 9)) * 0.25 : 0;
  place(u.gpReal, 0.9, hop, 2.6, Math.PI - 0.5); AN(u.gpReal, t, { seed: 4, expr: lt > cw ? 'shock' : 'smile', look: [0, 0], armR: lt > cw ? [-0.6, 0, 0.6] : [0, 0, 0], armL: lt > cw ? [-0.6, 0, -0.6] : [0, 0, 0] });
  cam(V(0.3, 2.6, 0.3), V(0.8, 2.1 + hop * 0.5, 2.6), 52, { t, aper: 0.4 });
  grade({ expo: 1.25, bloom: 1.2, gain: [1.06, 1.0, 0.94] });
  return s;
});
// 17 — "The next morning, Dullwater did something new."  dawn
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s); dawn(s, 1); const k = ease(lt / d);
  cam(V(lerp(18, 10, k), lerp(26, 18, k), lerp(56, 40, k)), V(0, lerp(4, 6, k), lerp(12, 4, k)), 48, { t, shake: 0.003, focus: 30, aper: 0.1 });
  grade({ expo: 1.15, bloom: 1.2, sat: 1.12, gain: [1.08, 1.0, 0.9], lift: [0.04, 0.03, 0.03] });
  return s;
});
// 18 — "It took the frost off one window."
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s); dawn(s, 1);
  const h = u.houses[7]; const k = ease((lt - 0.3) / 0.8);
  const m = h.userData.fm.clone ? null : null;
  h.userData.wins.forEach((w, i) => { if (i === 0) { w.material = w.userData.clearM || (w.userData.clearM = w.material.clone()); w.material.emissiveIntensity = lerp(1.4, 0.0, k); w.material.color.set('#ffffff').lerp(new T.Color('#bfe6ff'), k); w.material.roughness = lerp(0.9, 0.05, k); w.material.metalness = lerp(0, 0.9, k); } });
  u.folk.forEach((f, i) => { if (i < 4) { place(f, 4.2 - (i % 2) * 0.8, 0, 25.2 + i * 0.6, -Math.PI / 2 + (i - 1.5) * 0.3); f.scale.setScalar(0.5); AN(f, t, { seed: i, expr: k > 0.5 ? 'shock' : 'neutral', look: [0, 0] }); } });
  h.updateMatrixWorld(true); const w = h.userData.wins[0].getWorldPosition(new T.Vector3());
  cam(V(w.x - 4.6, 2.2, w.z - 2.2), V(w.x, 2.4, w.z), 40, { t, aper: 0.3 });
  grade({ expo: 1.15, bloom: 1.2, sat: 1.12, gain: [1.08, 1.0, 0.9] });
  return s;
});
// 19 — "And I saw my face... in daylight."  the mirror, sunlit, Arlo and reflection in sync
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { key: 1.4, a: { expr: lt > 0.8 ? 'smile' : 'neutral', look: [0, 0] } });
  dawn(S.at, 1); u.moonBeam.color.set('#ffe6c8'); u.moonBeam.intensity = 3.4;
  cam(V(1.2, 2.7, 4.4 - lt * 0.25), V(0.15, 2.3, -1.7), 34, { t, aper: 0.6 });
  grade({ expo: 1.25, bloom: 1.3, sat: 1.1, gain: [1.1, 1.0, 0.88], lift: [0.04, 0.03, 0.02] });
  return s;
});
// 20 — "Not bad, right?"  Arlo to YOU
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { key: 1.4, x: 0.7, ry: -Math.PI, z: 2.0, a: { expr: 'proud', look: [0, 0], tilt: 0.1 } });
  dawn(S.at, 0.45); u.moonBeam.color.set('#ffeedd'); u.moonBeam.intensity = 2.2;
  const h = headPos(u.arlo); cam(V(h.x + 0.3, h.y, h.z + 2.6), V(h.x, h.y - 0.2, h.z), 38, { t, aper: 0.8 });
  grade({ expo: 1.15, bloom: 1.0, thr: 1.2, sat: 0.95, gain: [1.0, 1.0, 1.0] });
  return s;
});
// 21 — "...Right?"  over his shoulder: the reflection blinks LATE
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { key: 0.8, cold: 1.6 * clamp(lt / 0.4), x: 0.7, ry: -Math.PI, z: 2.0, a: { expr: 'proud', look: [0, 0], blink: blinkAt(lt, 0.15, 0.2) } }, { pos: [0.7, 0, 2.0], ry: 0, expr: lt > 0.75 ? 'sly' : 'proud', blink: blinkAt(lt, 0.6, 0.2), look: [0, 0] });
  dawn(S.at, 1 - clamp(lt / 0.5)); u.moonBeam.intensity = lerp(4, 3, lt / d);
  const f = reflFace(); const k = ein(lt / d);
  cam(V(-0.4, 2.62, 4.4 - k * 1.2), V(f.x, f.y - 0.05, f.z), 30 - k * 6, { t, aper: 0.8 });
  grade({ expo: 1.15, bloom: 1.3, sat: 0.8, gain: [0.88, 1.0, 1.15], ca: 1.6, vig: 0.85, fade: clamp((lt - d + 0.3) / 0.3) });
  return s;
});
