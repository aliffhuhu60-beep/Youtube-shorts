// No Mirrors Allowed — Part 2: The Trade
window.EP = { build: buildAll, shots: [] };
const SH = EP.shots;
function handOnGlass() { // world point where the reflection's reaching hand meets the glass
  const u = S.at.userData; u.refl.updateMatrixWorld(true);
  const ps = u.refl.userData.arms.map(a => a.localToWorld(V(0, -1.0, 0)));
  const p = ps[0].z > ps[1].z ? ps[0] : ps[1]; return p;
}
const press = (k) => ({ armR: [-1.55 * k, 0, 0.05], armL: [-1.55 * k, 0, -0.05] });

// 0 — HOOK "My reflection wants my life."  reflection steps up and presses the glass, Arlo does not move
SH.push((lt, d, t) => {
  const k = ease(lt / 0.5);
  const s = mirrorPose(t, { a: { expr: 'worried', look: [0, 0] } }, { pos: [0, 0, lerp(1.7, 0.95, k)], expr: 'sly', blink: 0, armR: [-1.55 * k, 0, 0.05], armL: [-1.55 * k, 0, -0.05] });
  const h = handOnGlass(); if (lt > 0.45) { ripple(((lt - 0.45) % 0.7) / 0.7, h.x, h.y); wobble(t, 0.006 * clamp(1 - (lt - 0.45))); }
  const f = reflFace(); cam(V(1.25 - lt * 0.1, 2.6, 4.6 - lt * 0.5), V(f.x + 0.1, f.y - 0.35, -0.2), 34, { t, aper: 0.8 });
  grade({ expo: 1.15, bloom: 1.4, gain: [0.88, 1.0, 1.15], sat: 0.85, vig: 0.75 });
  return s;
});
// 1 — "Last time, it blinked late. Then it said my name."  recap ECU of the reflection
SH.push((lt, d, t) => {
  const b = lt > 0.35 && lt < 0.6 ? Math.sin((lt - 0.35) / 0.25 * Math.PI) : 0;
  const s = mirrorPose(t, { cold: 1.1, key: 0.6, a: { expr: 'worried' } }, { expr: lt > 1.1 ? 'sly' : 'stare', blink: b, look: [0, 0] });
  const f = reflFace(); cam(V(f.x + 0.05, f.y, 1.0 - lt * 0.1), V(f.x, f.y, f.z), 30, { t, aper: 1.1 });
  grade({ expo: 1.0, bloom: 1.1, sat: 0.7, vig: 0.85, gain: [0.84, 1.0, 1.18], ca: 2, contr: 1.1 });
  return s;
});
// 2 — "I should've run. Instead, I asked it a question."  Arlo, seen from the glass
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { a: { expr: lt > 1.0 ? 'determined' : 'worried', look: [0, 0] } });
  const h = headPos(S.at.userData.arlo); cam(V(h.x - 0.3, h.y - 0.1, h.z - 1.6), V(h.x, h.y - 0.55, h.z), 64, { t, aper: 0.7 });
  grade({ expo: 1.25, bloom: 1.1 });
  return s;
});
// 3 — "Who are you?"  side two-shot
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { a: { expr: 'worried', look: [0, 0], nod: -0.05 } }, { expr: 'stare', blink: 0 });
  cam(V(1.85, 2.5, 3.9), V(-0.45, 2.0, 0), 42, { t, aper: 0.3, focus: 3.4 });
  grade({ expo: 1.2, bloom: 1.1 });
  return s;
});
// 4 — "I'm you. Just... better."
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { cold: 1.6, a: { expr: 'worried' } }, { expr: 'sly', blink: 0, tilt: -0.14 * ease(lt / 0.6), look: [0, 0] });
  const f = reflFace(); cam(V(1.15, 2.62, 3.9 - lt * 0.2), V(f.x + 0.1, f.y - 0.05, f.z), 26, { t, aper: 0.9 });
  grade({ expo: 1.1, bloom: 1.3, sat: 0.75, gain: [0.86, 1.0, 1.18], vig: 0.8 });
  return s;
});
// 5 — "You stay in here. I get to go outside."  it points at Arlo
SH.push((lt, d, t) => {
  const pt = ease(lt / 0.4);
  const s = mirrorPose(t, { cold: 1.6, a: { expr: 'shock', look: [0, 0] } }, { expr: 'sly', blink: 0, armR: [-1.5 * pt, 0, 0.15], look: [0, 0] });
  cam(V(1.85, 2.5, 4.1 - lt * 0.2), V(-0.45, 2.0, 0), 42, { t, aper: 0.3, focus: 3.4 });
  grade({ expo: 1.15, bloom: 1.3, sat: 0.8, gain: [0.86, 1.0, 1.18], vig: 0.8 });
  return s;
});
// 6 — "Then it pressed its hand on the glass... and the glass went soft."
SH.push((lt, d, t) => {
  const k = ease(lt / 0.9), st = wordTime(6, 'soft') - ST[6];
  const s = mirrorPose(t, { cold: 1.8, a: { expr: 'shock', look: [0, 0] } }, { pos: [0, 0, lerp(1.7, 0.95, k)], expr: 'sly', blink: 0, armR: [-1.55 * k, 0, 0.05], look: [0, 0] });
  const h = handOnGlass(); if (lt > st - 0.1) { ripple(((lt - st + 0.1) % 0.55) / 0.55, h.x, h.y); wobble(t, 0.01); }
  cam(V(1.9, 2.3, 2.6), V(-0.2, 2.0, 0), 44, { t, aper: 0.3, focus: 2.9, shake: lt > st ? 0.01 : 0.005 });
  grade({ expo: 1.15, bloom: 1.5, sat: 0.85, gain: [0.88, 1.0, 1.15] });
  return s;
});
// 7 — "Like jelly."  close on the wobbling glass
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { cold: 1.8, a: { expr: 'deadpan', look: [0, 0] } }, { pos: [0, 0, 0.95], expr: 'grin', blink: 0, armR: [-1.55, 0, 0.05] });
  const h = handOnGlass(); ripple((lt % 0.4) / 0.4, h.x, h.y); wobble(t, 0.03 * (1 - lt / d));
  cam(V(h.x + 0.9, h.y + 0.2, 1.8), V(h.x, h.y, 0), 40, { t, aper: 0.7 });
  grade({ expo: 1.2, bloom: 1.5, gain: [0.95, 1.0, 1.1] });
  return s;
});
// 8 — "I ran downstairs and woke up Mom."
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 0.9; u.moonIn.intensity = 2.0; u.hatchGlow.material.opacity = 0; u.gp.position.x = -50; u.cold.intensity = 0;
  const run = ease(lt / 1.0);
  place(u.arlo, lerp(-4.5, 0.6, run), 0, 1.3, Math.PI / 2); AN(u.arlo, t * 1.6, { walk: run < 0.98, expr: 'shock', look: [0, 0] });
  place(u.mom, 2.4, 0, 1.4, -1.2); AN(u.mom, t, { sit: true, expr: lt > 1.1 ? 'shock' : 'neutral', blink: lt > 1.1 ? 0 : 1, nod: lt > 1.1 ? 0 : 0.35 });
  cam(V(-0.4, 3.2, 10.0), V(0.6, 2.0, 1.0), 44, { t, aper: 0.25, shake: 0.008 });
  grade({ expo: 1.1, bloom: 1.1, gain: [1.0, 0.98, 1.02] });
  return s;
});
// 9 — "She went pale. And whispered one word..."
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 0.4; u.cold.intensity = 2.2 * ease(lt / 0.8);
  place(u.arlo, 0.6, 0, 1.3, Math.PI / 2); AN(u.arlo, t, { expr: 'worried', look: [1, 0] });
  place(u.mom, 2.4, 0, 1.4, -1.2); AN(u.mom, t, { sit: true, expr: 'worried', look: [-0.6, 0] });
  const m = headPos(u.mom); cam(V(m.x - 1.4, m.y + 0.05, m.z + 2.6 - lt * 0.25), V(m.x, m.y - 0.1, m.z), 34, { t, aper: 1.0 });
  grade({ expo: 1.05, bloom: 1.1, sat: 0.75, gain: [0.92, 1.0, 1.1], vig: 0.8 });
  return s;
});
// 10 — "Grandpa."  push up into the attic hatch
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 0; u.cold.intensity = 0.6;
  place(u.arlo, -50, 0, 0); place(u.mom, -50, 0, 0);
  u.hatchGlow.material.opacity = 0.16 + 0.08 * Math.sin(t * 22);
  const k = eout(lt / d);
  cam(V(-1.4, 1.8 + k * 1.2, 3.2), V(-3.5, 5.9, -1.5), 48 - k * 8, { t, aper: 0.3, shake: 0.006 });
  grade({ expo: 1.0, bloom: 1.1, thr: 1.0, gain: [0.88, 1.0, 1.18], sat: 0.85 });
  return s;
});
// 11 — FLASHBACK "Thirty years ago, Grandpa found the same mirror."
SH.push((lt, d, t) => {
  const u = S.at.userData; const k = ease(lt / d);
  const s = mirrorPose(t, { sheet: k * 0.9, hideArlo: true, noRefl: true, key: 1.4 });
  place(u.gpReal, -0.5, 0, 2.3, Math.PI + 0.15); AN(u.gpReal, t, { seed: 4, expr: 'shock', armL: [-1.3, 0, -0.3], look: [0, 0] });
  u.gp.visible = true; sync(u.gpReal, u.gp); AN(u.gp, t, { seed: 4, expr: 'shock', armL: [-1.3, 0, -0.3], look: [0, 0] });
  cam(V(1.3, 2.3, 5.8 - lt * 0.3), V(0.1, 2.0, 0), 42, { t, aper: 0.4 });
  showTag('GRANDPA · 30 YEARS AGO', eout(lt / 0.3) * clamp((d - lt) / 0.2));
  grade(Object.assign({ expo: 1.35, bloom: 1.2 }, SEPIA));
  return s;
});
// 12 — "One night, he went up to talk to it."
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { hideArlo: true, noRefl: true, key: 1.4 });
  place(u.gpReal, 0, 0, 1.8, Math.PI); AN(u.gpReal, t, { seed: 4, expr: 'smile', look: [0, 0], armR: [-0.9, 0, 0.3] });
  u.gp.visible = true; sync(u.gpReal, u.gp); AN(u.gp, t, { seed: 4, expr: 'smile', look: [0, 0], armR: [-0.9, 0, 0.3] });
  cam(V(1.85, 2.5, 3.9), V(-0.45, 2.0, 0), 42, { t, aper: 0.3, focus: 3.4 });
  grade(Object.assign({ expo: 1.35, bloom: 1.2 }, SEPIA));
  return s;
});
// 13 — "In the morning... only his reflection came down."
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 0; u.moonIn.intensity = 2.6; u.cold.intensity = 2.4; u.hatchGlow.material.opacity = 0;
  place(u.arlo, -50, 0, 0); place(u.mom, -50, 0, 0);
  const k = eout(lt / 1.2);
  place(u.gp, -3.5, lerp(2.6, 0, k), -1.5, 0.2); AN(u.gp, t, { seed: 4, expr: 'stare', blink: 0, look: [0, 0] });
  const h = headPos(u.gp); cam(V(-1.6, 2.2, 4.0 - lt * 0.3), V(h.x, h.y - 0.8, h.z), 40, { t, aper: 0.6 });
  grade(Object.assign({ expo: 1.2, bloom: 1.3 }, SEPIA, { gain: [1.0, 1.0, 1.05], sat: 0.35 }));
  return s;
});
// 14 — "It smiled too much. It never blinked."
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.cold.intensity = 2.4;
  place(u.gp, -3.5, 0, -1.5, 0.2); AN(u.gp, t, { seed: 4, expr: lt > 0.3 ? 'grin' : 'stare', blink: 0, look: [0, 0], tilt: 0.12 });
  const h = headPos(u.gp); cam(V(h.x + 0.3, h.y, h.z + 3.0 - lt * 0.4), V(h.x, h.y - 0.1, h.z), 32, { t, aper: 1.0, shake: 0.004 });
  grade(Object.assign({ expo: 1.2, bloom: 1.3 }, SEPIA, { gain: [1.0, 1.0, 1.08], sat: 0.35, ca: 2 }));
  return s;
});
// 15 — "And one day, it walked out of town... and never came back."
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s);
  place(u.gp, 0.4, 0, 43 + lt * 1.4, 0); u.gp.scale.setScalar(0.5); AN(u.gp, t, { seed: 4, walk: true, expr: 'grin' });
  u.gate.updateMatrixWorld(true); const g = u.gate.getWorldPosition(new T.Vector3());
  cam(V(-1.0, 1.9, g.z - 13 + lt * 0.4), V(0.2, 1.6, g.z + 2), 40, { t, aper: 0.3, focus: 9 });
  grade(Object.assign({ expo: 1.35, bloom: 1.2 }, SEPIA));
  return s;
});
// 16 — "So where's the real Grandpa?"
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.gp.position.x = -50; u.pend.intensity = 0.5; u.cold.intensity = 1.0; u.hatchGlow.material.opacity = 0;
  place(u.arlo, 0.6, 0, 1.3, 1.2); AN(u.arlo, t, { expr: 'worried', look: [0.6, 0] });
  place(u.mom, 2.4, 0, 1.4, -1.2); AN(u.mom, t, { sit: true, expr: 'worried', look: [-0.6, 0] });
  const a = headPos(u.arlo); cam(V(a.x + 2.2, a.y - 0.1, a.z + 3.0), V(a.x + 0.8, a.y - 0.5, a.z), 38, { t, aper: 0.5 });
  grade({ expo: 1.1, bloom: 1.1, sat: 0.85, gain: [0.95, 1.0, 1.06] });
  return s;
});
// 17 — "Mom pointed at the ceiling."
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 0.5; u.cold.intensity = 1.0;
  const up = ease(lt / 0.5);
  place(u.arlo, 0.6, 0, 1.3, 1.2); AN(u.arlo, t, { expr: 'worried', look: [0, up], nod: -0.4 * ease((lt - 0.4) / 0.4) });
  place(u.mom, 2.4, 0, 1.4, -1.2); AN(u.mom, t, { sit: true, expr: 'worried', armR: [-2.9 * up, 0, 0.1], look: [0, 1], nod: -0.3 * up });
  u.hatchGlow.material.opacity = 0.3 * up;
  cam(V(1.4, 0.9, 5.6), V(1.4, 3.2, 0.8), 48, { t, aper: 0.3 });
  grade({ expo: 1.1, bloom: 1.3, sat: 0.85, gain: [0.92, 1.0, 1.1] });
  return s;
});
// 18 — [pause]  the hatch hums
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 0; place(u.arlo, -50, 0, 0); place(u.mom, -50, 0, 0);
  u.hatchGlow.material.opacity = 0.2 + 0.1 * Math.sin(t * 26);
  cam(V(-1.6, 2.2 + lt * 0.6, 2.8), V(-3.5, 5.9, -1.5), 44 - lt * 6, { t, aper: 0.3, shake: 0.01 });
  grade({ expo: 1.0, bloom: 1.2, thr: 1.0, gain: [0.86, 1.0, 1.2], sat: 0.8, vig: 0.85 });
  return s;
});
// 19 — "Back in the attic, my reflection waved at me."  Arlo does NOT wave
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { cold: 1.2, a: { expr: 'deadpan', look: [0, 0] } }, { expr: 'smile', wave: true, blink: 0 });
  cam(V(1.85, 2.5, 3.9), V(-0.45, 2.0, 0), 42, { t, aper: 0.3, focus: 3.4 });
  grade({ expo: 1.2, bloom: 1.2, gain: [0.9, 1.0, 1.12] });
  return s;
});
// 20 — "But this time... it wasn't alone."  Grandpa fades up behind it
SH.push((lt, d, t) => {
  const g = ease((lt - 0.5) / 0.9);
  const s = mirrorPose(t, { x: 0.6, cold: 1.2, gp: true, gpLight: 1.3 * g, gpA: { expr: 'neutral', blink: 0 }, a: { expr: 'worried', look: [0, 0] } }, { expr: 'stare', blink: 0 });
  const f = reflFace(); const k = ease(lt / d);
  cam(V(-0.3, 2.65, 4.2 - k * 0.5), V(f.x - 0.8, f.y - 0.1, f.z - 0.4), 32 - k * 4, { t, aper: 0.6, shake: 0.004 });
  grade({ expo: 1.15, bloom: 1.3, sat: 0.85, vig: 0.8, gain: [0.9, 1.0, 1.12] });
  return s;
});
// 21 — Grandpa: "Arlo. Don't trade."
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { x: 0.6, cold: 0.6, gp: true, gpLight: 1.1, gpA: { expr: 'worried', look: [-0.3, 0], nod: Math.sin(t * 7) * 0.03 }, a: { expr: 'shock', look: [0, 0] } },
    { expr: lt > 1.0 ? 'determined' : 'stare', blink: 0, turn: -0.5 * ease((lt - 0.8) / 0.5) });
  const g = gpFace(); cam(V(-0.6, g.y + 0.05, 0.95 - lt * 0.1), V(g.x, g.y - 0.05, g.z), 28, { t, aper: 0.9 });
  grade({ expo: 1.1, bloom: 0.9, thr: 1.2, gain: [1.02, 1.0, 0.98], vig: 0.8 });
  return s;
});
// 22 — loop "My reflection wants my life."
SH.push((lt, d, t) => SH[0](lt * D[0] / d, D[0], t));
// 23 — "So who's lying? Grandpa... or me?"  it looks at YOU
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { cold: 2.0, key: 0.5, gp: true, gpLight: 0.8, gpA: { expr: 'worried' }, a: { expr: 'worried', look: [0, 0] } }, { expr: 'sly', blink: 0, look: [0, 0] });
  const u = S.at.userData; place(u.arlo, -1.7, 0, 2.6, Math.PI + 0.5); AN(u.arlo, t, { expr: 'worried', look: [-0.5, 0] });
  place(u.refl, 0, 0, 1.7, Math.PI);
  const f = reflFace(); const k = ein(lt / d);
  cam(V(0.1, f.y + 0.02, 3.6 - k * 3.4), V(f.x, f.y, f.z), 30, { t, aper: 0.8, shake: 0.004 });
  grade({ expo: 1.15, bloom: 1.3, sat: 0.75, vig: 0.9, gain: [0.85, 1.0, 1.2], ca: 1.5, fade: clamp((lt - d + 0.35) / 0.35) });
  return s;
});
