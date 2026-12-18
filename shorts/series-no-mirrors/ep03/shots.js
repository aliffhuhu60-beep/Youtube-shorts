// No Mirrors Allowed — Part 3: Behind the Frost
window.EP = { build: buildAll, shots: [] };
const SH = EP.shots;
const OLD = { sat: 0.55, gain: [0.95, 1.0, 1.06], lift: [0.04, 0.04, 0.05], grain: 0.085, vig: 0.85, contr: 1.05 };
function winPos(s, hi, wi = 0) { const h = s.userData.houses[hi]; h.updateMatrixWorld(true); return h.userData.wins[wi].getWorldPosition(new T.Vector3()); }
function winNormal(s, hi) { const h = s.userData.houses[hi]; return V(0, 0, 1).applyQuaternion(h.quaternion); }
const blinkAt = (lt, a, w = 0.22) => lt > a && lt < a + w ? Math.sin((lt - a) / w * Math.PI) : 0;

// 0 — HOOK "Every frosted window in my town... has someone behind it."  every window opens its eyes
SH.push((lt, d, t) => {
  const s = tw(); townReset(s);
  eyes(s, ease((lt - 0.15) / 1.4), blinkAt(lt, 2.3, 0.3), t);
  const k = ease(lt / d);
  s.userData.houses.forEach(h => h.userData.eyes.forEach(e => e.scale.x = 1.5));
  cam(V(-2.4, 2.3, 9 + k * 4), V(-6.0, 2.6, 15 + k * 4), 42, { t, aper: 0.3, focus: 6.5 });
  grade({ expo: 1.15, bloom: 1.5, thr: 0.9, sat: 0.85, gain: [0.92, 1.0, 1.1], vig: 0.75 });
  return s;
});
// 1 — "Last time, Grandpa told me: don't trade."
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { x: 0.6, gp: true, gpLight: 1.1, gpA: { expr: 'worried' }, a: { expr: 'worried', look: [0, 0] } });
  const g = gpFace(); cam(V(-0.3, 2.65, 4.0 - lt * 0.3), V(g.x + 0.6, g.y - 0.2, -1.2), 34, { t, aper: 0.6 });
  grade({ expo: 1.15, bloom: 1.0, thr: 1.1, gain: [0.95, 1.0, 1.06] });
  return s;
});
// 2 — "Tonight, he told me why mirrors are banned."
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { x: 0.6, gp: true, gpLight: 1.1, a: { expr: 'worried', look: [-0.3, 0], nod: 0.05 } });
  cam(V(-1.85, 2.6, 3.9 - lt * 0.2), V(0.5, 2.2, 0), 40, { t, aper: 0.3, focus: 3.6 });
  grade({ expo: 1.15, bloom: 1.0, thr: 1.1, gain: [0.98, 1.0, 1.04] });
  return s;
});
// 3 — Grandpa: "Long ago, Dullwater had a thousand mirrors."  the old town: every window is a mirror
SH.push((lt, d, t) => {
  const s = tw(); townReset(s); clearGlass(s, 1); const k = ease(lt / d);
  s.userData.houses.forEach(h => h.userData.fm.emissiveIntensity = 1.8);
  cam(V(lerp(16, 8, k), lerp(26, 15, k), lerp(56, 34, k)), V(0, lerp(3, 5, k), lerp(14, 2, k)), 48, { t, shake: 0.004, focus: 30, aper: 0.1 });
  showTag('DULLWATER · LONG AGO', eout(lt / 0.3) * clamp((d - lt) / 0.25));
  grade(Object.assign({ expo: 1.3, bloom: 1.5, thr: 0.8 }, OLD));
  return s;
});
// 4 — "Every night, the reflections got a little more awake."  eyes open in the glass
SH.push((lt, d, t) => {
  const s = tw(); townReset(s); clearGlass(s, 1);
  const w = winPos(s, 7, 0), n = winNormal(s, 7);
  eyes(s, ease((lt - 0.9) / 1.6), blinkAt(lt, 2.9, 0.25), t); s.userData.houses.forEach(h => h.userData.fm.emissiveIntensity = 0.25);
  cam(w.clone().addScaledVector(n, 2.6 - lt * 0.35).add(V(0, -0.15, 0.5)), w.clone().add(V(0, 0.05, 0)), 34, { t, aper: 0.9 });
  grade(Object.assign({ expo: 1.15, bloom: 1.2, thr: 1.2 }, OLD));
  return s;
});
// 5 — "First, they copied us. Then they wanted to be us."  a townsman and the eyes in his window
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s); clearGlass(s, 1); u.houses.forEach(h => h.userData.fm.emissiveIntensity = 1.6);
  const w = winPos(s, 7, 1), n = winNormal(s, 7);
  const f = u.folk[2]; const p = w.clone().addScaledVector(n, 1.2); place(f, p.x, 0, p.z, Math.atan2(-n.x, -n.z)); f.scale.setScalar(0.5);
  const be = wordTime(5, 'be') - ST[5];
  AN(f, t, { seed: 2, expr: lt > be ? 'shock' : 'smile', tilt: Math.sin(t * 2) * 0.1, look: [0, 0] });
  eyes(s, 1, lt > be ? 0.55 : Math.max(0, Math.sin(t * 2)) * 0.2, t); u.houses.forEach(h => h.userData.fm.emissiveIntensity = 0.3);
  const sd = V(n.z, 0, -n.x);
  cam(w.clone().addScaledVector(n, 2.0).addScaledVector(sd, 2.2).add(V(0, -0.1, 0)), w.clone().addScaledVector(n, 0.6).add(V(0, -0.35, 0)), 40, { t, aper: 0.4 });
  grade(Object.assign({ expo: 1.15, bloom: 1.2, thr: 1.2 }, OLD));
  return s;
});
// 6 — "So the town frosted every window... and trapped them."  frost rolls down the street
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s);
  const tr = wordTime(6, 'trapped') - ST[6];
  u.houses.forEach((h, i) => { const kk = clamp((lt - 0.2 - (i % 7) * 0.16) / 0.35); const m = h.userData.fm; m.emissive.set('#5fb8e6').lerp(new T.Color('#ffffff'), kk); m.color.set('#2b4a66').lerp(new T.Color('#ffffff'), kk); m.emissiveIntensity = lerp(1.6, 1.4, kk);
    h.userData.eyes.forEach(e => { e.material.opacity = 1 - kk * 0.75; e.scale.set(1, lt > tr ? 0.25 : 1, 1); }); });
  const k = ease(lt / d);
  cam(V(-2.2, 2.2 + k * 0.4, 7 + k * 3), V(-6.0, 2.4, 22), 38, { t, aper: 0.25, focus: 9, shake: lt > tr ? 0.015 : 0.004 });
  grade(Object.assign({ expo: 1.2, bloom: 1.4 }, OLD, { sat: lerp(0.55, 0.9, k) }));
  return s;
});
// 7 — "They're still there. Waiting."  present day: faint eyes behind the frost
SH.push((lt, d, t) => {
  const s = tw(); townReset(s);
  const w = winPos(s, 7, 0), n = winNormal(s, 7);
  s.userData.houses.forEach(h => { h.userData.fm.emissiveIntensity = 0.22; h.userData.eyes.forEach(e => { e.material.opacity = 0.75 + 0.15 * Math.sin(t * 1.3); e.scale.set(1, 1 - blinkAt(lt, 1.8, 0.3), 1); }); });
  cam(w.clone().addScaledVector(n, 2.4 - lt * 0.25).add(V(0, -0.1, 0)), w.clone().add(V(0, 0.1, 0)), 32, { t, aper: 1.0, shake: 0.003 });
  grade({ expo: 1.05, bloom: 1.1, thr: 1.2, sat: 0.9, vig: 0.85 });
  return s;
});
// 8 — "That's why Mom keeps a sock on the toaster."
SH.push((lt, d, t) => {
  const s = hm(), u = s.userData; u.pend.intensity = 2.4; u.cold.intensity = 0; u.hatchGlow.material.opacity = 0; u.gp.position.x = -50;
  place(u.arlo, -50, 0, 0); place(u.mom, 4.6, 0, 1.6, -2.2); AN(u.mom, t, { expr: 'proud', look: [-0.5, 0], armR: [-1.0 * ease(lt / 0.5), 0, 0.3] });
  u.toaster.rotation.z = Math.sin(t * 9) * 0.01;
  u.kit.updateMatrixWorld(true); const tp = u.toaster.getWorldPosition(new T.Vector3());
  cam(V(tp.x - 0.6, tp.y + 1.2, tp.z + 3.6 - lt * 0.3), V(tp.x + 0.2, tp.y + 0.25, tp.z), 38, { t, aper: 1.0 });
  grade({ expo: 1.1, bloom: 0.9, gain: [1.06, 1.0, 0.92] });
  return s;
});
// 9 — Grandpa: "There's one way to free me. Take my place for one minute."
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { x: 0.6, cold: 0.4, gp: true, gpLight: 1.1, gpA: { expr: lt > 2.2 ? 'determined' : 'worried', look: [0.3, 0], nod: Math.sin(t * 6) * 0.03 }, a: { expr: 'worried', look: [0, 0] } }, { expr: 'stare', blink: 0 });
  const g = gpFace(); cam(V(-0.6, g.y + 0.05, 1.0 - lt * 0.08), V(g.x, g.y - 0.08, g.z), 28, { t, aper: 0.9 });
  grade({ expo: 1.1, bloom: 0.9, thr: 1.2, gain: [1.02, 1.0, 0.98], vig: 0.8 });
  return s;
});
// 10 — "Wait. That's exactly what my reflection wanted."
SH.push((lt, d, t) => {
  const s = mirrorPose(t, { x: 0.6, gp: true, gpLight: 0.9, a: { expr: lt > 0.6 ? 'shock' : 'worried', look: [0, 0] } }, { expr: lt > 1.4 ? 'sly' : 'neutral' });
  const h = headPos(S.at.userData.arlo); cam(V(h.x - 0.3, h.y - 0.1, h.z - 1.6), V(h.x, h.y - 0.55, h.z), 62, { t, aper: 0.7 });
  grade({ expo: 1.2, bloom: 1.1 });
  return s;
});
// 11 — "Then I heard footsteps. Behind me."  the dark end of the attic
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { x: 0.6, key: 0.5, a: { expr: 'shock', look: [lt > 0.9 ? 1 : 0, 0] } }, { expr: 'shock' });
  place(u.outside, 0.0, 0, 5.8, Math.PI); AN(u.outside, t, { walk: lt < 1.2, expr: 'stare', blink: 0 }); u.outL.intensity = 0.2;
  cam(V(-1.7, 2.5, 0.7), V(0.5, 2.2, 4.0), 46, { t, aper: 0.4, focus: 2.4, shake: 0.006 });
  grade({ expo: 1.1, bloom: 1.1, sat: 0.8, vig: 0.9, gain: [0.9, 1.0, 1.12] });
  return s;
});
// 12 — "Not in the mirror. In the attic."
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { x: 0.6, key: 0.4, a: { expr: 'shock', look: [0.6, 0] } }, { expr: 'shock' });
  place(u.outside, -1.3, 0, 4.9, Math.PI - 0.2); AN(u.outside, t, { expr: 'stare', blink: 0 }); u.outL.intensity = 0.25;
  cam(V(0.9, 3.6, 6.2), V(-0.2, 1.6, 2.0), 50, { t, aper: 0.2, shake: 0.006 });
  grade({ expo: 1.15, bloom: 1.1, sat: 0.8, vig: 0.9, gain: [0.9, 1.0, 1.12] });
  return s;
});
// 13 — "I turned around..."
SH.push((lt, d, t) => {
  const u = S.at.userData; const k = ease(lt / d);
  const s = mirrorPose(t, { x: 0.6, ry: -Math.PI * k, key: 0.8, a: { expr: 'shock', look: [0, 0] } });
  const h = headPos(u.arlo); cam(V(h.x + 0.2, h.y - 0.1, h.z + 3.4), V(h.x, h.y - 0.5, h.z), 40, { t, aper: 0.8 });
  grade({ expo: 1.15, bloom: 1.1, sat: 0.85, vig: 0.85, gain: [0.9, 1.0, 1.1] });
  return s;
});
// 14 — [pause]  push on his face
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { x: 0.6, ry: -Math.PI, key: 0.8, a: { expr: 'shock', blink: 0, look: [0, 0] } });
  const h = headPos(u.arlo); cam(V(h.x + 0.1, h.y, h.z + 2.0 - lt * 0.6), V(h.x, h.y - 0.05, h.z), 36, { t, aper: 1.0, shake: 0.004 });
  grade({ expo: 1.1, bloom: 1.1, sat: 0.75, vig: 0.9, gain: [0.9, 1.0, 1.12] });
  return s;
});
// 15 — "My reflection was standing right there. Outside the glass."
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { x: 0.6, ry: -Math.PI, key: 0.4, noRefl: true, a: { expr: 'shock', look: [0, 0] } });
  place(u.outside, 0.5, 0, 4.1, Math.PI); AN(u.outside, t, { expr: lt > 1.6 ? 'sly' : 'stare', blink: 0, look: [0, 0] }); u.outL.intensity = 2.6;
  const o = headPos(u.outside); const k = ease(lt / d);
  cam(V(1.6, 2.6, 0.9 + k * 0.2), V(o.x, o.y - 0.4, o.z), 38 - k * 6, { t, aper: 0.6 });
  grade({ expo: 1.15, bloom: 1.4, sat: 0.8, vig: 0.85, gain: [0.88, 1.0, 1.16], ca: 1.4 });
  return s;
});
// 16 — "You took too long, Arlo."
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { x: 0.6, ry: -Math.PI, key: 0.3, noRefl: true, a: { expr: 'shock' } });
  place(u.outside, 0.5, 0, 4.1, Math.PI); AN(u.outside, t, { expr: 'sly', blink: 0, tilt: -0.12, look: [0, 0] }); u.outL.intensity = 1.5;
  const o = headPos(u.outside); cam(V(o.x - 0.2, o.y, o.z - 2.0 + lt * 0.2), V(o.x, o.y - 0.05, o.z), 32, { t, aper: 1.0, shake: 0.004 });
  grade({ expo: 1.1, bloom: 1.4, sat: 0.7, vig: 0.85, gain: [0.84, 1.0, 1.22], ca: 2 });
  return s;
});
// 17 — "And the mirror behind me... was empty."
SH.push((lt, d, t) => {
  const u = S.at.userData;
  const s = mirrorPose(t, { x: 0.6, ry: -Math.PI, key: 0.7, noRefl: true, a: { expr: 'shock', look: [lt > 1.0 ? -1 : 0, 0] } });
  place(u.outside, 1.3, 0, 4.3, Math.PI + 0.3); AN(u.outside, t, { expr: 'sly', blink: 0 }); u.outL.intensity = 1.4;
  const k = ease(lt / d);
  cam(V(-1.4, 2.4, 6.0 - k * 0.6), V(0.0, 2.0, 0), 48, { t, aper: 0.25, focus: 5.0 });
  grade({ expo: 1.15, bloom: 1.2, sat: 0.75, vig: 0.85, gain: [0.88, 1.0, 1.15] });
  return s;
});
// 18 — "Across town, every clock started ticking backwards."
SH.push((lt, d, t) => {
  const s = tw(), u = s.userData; townReset(s); eyes(s, 0.35, 0, t);
  const bt = wordTime(18, 'backwards') - ST[18];
  const spin = lt < bt ? 0 : (lt - bt) * 3.5;
  u.minHand.rotation.z = -3.4 + spin; u.hourHand.rotation.z = -0.9 + spin * 0.09;
  u.towerLamp.intensity = 0.5;
  const k = ease(lt / d);
  cam(V(-4 + k * 2, 9 + k * 1.5, 4 + k * 2), V(0, 11.2, -6), 38 - k * 6, { t, aper: 0.3, shake: lt > bt ? 0.012 : 0.004, roll: lt > bt ? -0.05 * ease((lt - bt) / 0.6) : 0 });
  grade({ expo: 1.2, bloom: 1.3, sat: 0.8, gain: [0.92, 1.0, 1.1] });
  return s;
});
// 19 — loop: "Every frosted window in my town... has someone behind it."
SH.push((lt, d, t) => SH[0](lt * D[0] / d, D[0], t));
// 20 — "Don't look behind you. ...Okay, now look."  one window, its eyes find YOU
SH.push((lt, d, t) => {
  const s = tw(); townReset(s);
  const w = winPos(s, 7, 1), n = winNormal(s, 7);
  const nw = wordTime(20, 'now') - ST[20];
  s.userData.houses.forEach(h => h.userData.fm.emissiveIntensity = 0.22);
  s.userData.houses.forEach(h => h.userData.eyes.forEach(e => { e.material.opacity = lt > nw ? 1 : 0.6; e.scale.set(lt > nw ? 1.25 : 1, 1 - blinkAt(lt, 0.4, 0.25), 1); }));
  const k = ein(lt / d);
  cam(w.clone().addScaledVector(n, 2.4 - k * 1.9).add(V(0, 0.12, 0)), w.clone().add(V(0, 0.12, 0)), 32, { t, aper: 1.0, shake: lt > nw ? 0.012 : 0.003 });
  grade({ expo: 1.05, bloom: 1.2, thr: 1.2, sat: 0.85, vig: 0.9, fade: clamp((lt - d + 0.3) / 0.3) });
  return s;
});
