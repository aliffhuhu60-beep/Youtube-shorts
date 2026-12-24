// The Last Player Online — Part 3: The Unfinished Map
const SH = [];
window.EP = { shots: SH, build(S) { buildUnfinished(S); buildMemory(S); }, black(t) { HUD.chat('Player2', 'i kept them all', (t - 0.12) * 20, Math.floor(t * 4) % 2 === 0); } };
const CU = { aper: 0.09 }, DAY = { ca: 0, vig: 0.28, bloom: 0.8 };
const G0 = [2.4, 0, 0.4, -0.35];
// 0 fall, land, and the boss lands too
SH.push((lt, d, t) => {
  const L = 1.33, y = lt < L ? 15 * (1 - Math.pow(lt / L, 1.6)) : 0, q = lt - L, bq = lt - 1.62;
  const s = unfin(t, { kit: [0, y, 3, 0.2 + (lt < L ? lt * 1.2 : 1.6) - (lt < L ? 0 : 1.6)], ka: lt < L ? { fall: 1, expr: 'shock', noBlink: true } : { sit: 1, crouch: 0.5 * clamp(1 - q * 2), expr: q > 0.22 ? 'deadpan' : 'squeeze' },
    tuto: [1.7, lt < L ? y + 1.4 : 1.2, 3, -0.2], ta: { expr: 'alert' }, boss: bq > -0.35 ? [-2.6, Math.max(0, -bq * 40), -4, 0.25] : null, ba: { expr: 'surprised', arms: 'open' } });
  if (lt >= L) S.uk.position.y = -0.55 + Math.abs(Math.sin(clamp(q / 0.22) * Math.PI)) * 0.5;
  const sh = 0.15 * Math.exp(-Math.max(0, q) * 9) * (q > 0) + 0.25 * Math.exp(-Math.max(0, bq) * 9) * (bq > 0);
  const f = lt < L ? y / 15 : 0, zf = ease((lt - 0.7) / 0.6); cam(V(0.5, 3.0 + y * 0.92, lerp(8.6, 13.5, zf)), V(0, y + lerp(1.9, 3.6, zf), lerp(3, 0, zf)), 54, { t, aper: 0.03, shake: 0.006 + sh }); grade(DAY); return s;
});
// 1 the Unfinished Map
SH.push((lt, d, t) => {
  const k = ease(lt / d), s = unfin(t, { kit: [-0.8, 0, 5.5 - k * 0.8, Math.PI], ka: { walk: 0.6, lookUp: 0.3 }, tuto: [1.4, 1.5, 5, Math.PI], ta: { expr: 'happy' }, boss: [3.9, 0, 1.5, Math.PI + 0.25], ba: { arms: 'rest' } });
  cam(V(-0.6 + k * 0.6, 3.0 + k * 1.6, 13 + k * 2.2), V(0, 5.8 + k * 0.6, -6), 60, { t, aper: 0.025 }); grade(DAY); return s;
});
// 2 trees with no leaves, a sky with no colour
SH.push((lt, d, t) => {
  const sk = rel(2, 'a') - 0.05;
  if (lt < sk) { const s = unfin(t, { kit: [-2.2, 0, -3.5, 2.6], ka: { lookUp: 0.4 } }); cam(V(4.5, 2.6, 5.5 - lt * 0.4), V(-6.5, 4.2, -15), 56, { t, aper: 0.02 }); grade(DAY); return s; }
  const q = lt - sk, s = unfin(t, { kit: [0.9, 0, 1.4, Math.PI], ka: { lookUp: 0.8 }, tuto: [-1.4, 1.5, 1, Math.PI], ta: { expr: 'confused' } }); cam(V(0.2, 1.7, 8.6), V(-0.1, 6.6 + q * 0.5, -6), 58, { t, aper: 0.02 }); grade(DAY); return s;
});
// 3 a horse with only two legs
SH.push((lt, d, t) => {
  const s = unfin(t, { horse: [-3.6 + lt * 2.5, 0, 0, 1.15], ha: { walk: 1, look: [0.3, 0] }, kit: [2.6, 0, -2.2, -0.5], ka: { expr: 'shock' } });
  cam(V(0.3, 2.0, 8.4), V(0, 2.7, 0), 48, { t, aper: 0.05 }); grade(DAY); return s;
});
// 4 he's doing great, actually
SH.push((lt, d, t) => {
  const g = rel(4, 'great'), s = unfin(t, { horse: [-0.5, 0, 0, 0.85], ha: { happy: lt > 0.5 ? 1 : 0.4, talk: lt > g ? 0.6 : 0, look: [0, -0.1] }, kit: [2.2, 0, -0.4, -0.35], ka: { expr: 'proud', look: [-0.6, 0], nod: Math.sin(lt * 7) * 0.12 } });
  cam(V(0.9, 2.6, 6.9 - lt * 0.3), V(0.55, 2.7, 0), 46, { t, aper: 0.05 }); grade(DAY); return s;
});
// 5 people with no faces
SH.push((lt, d, t) => {
  const k = lt / d, s = unfin(t, { folk: [[0, [0.1, 0, 1.6, 0], { tag: false, look: [0.2, 0] }], [1, [-2.5, 0, -1.2, 0.2], { tag: false }], [2, [2.7, 0, -1.6, -0.2], { tag: false }], [3, [-1.3, 0, -5, 0.1], { tag: false }], [4, [1.6, 0, -5.6, -0.1], { tag: false }], [5, [4.0, 0, -5, -0.3], { tag: false }]] });
  cam(V(-0.9 + k * 0.8, 2.7, 9.0 - k * 1.6), V(0.1, 1.9, -1), 50, { t, aper: 0.03, shake: 0.004 }); grade(DAY); grade({ expo: 0.9, vig: 0.5, sat: 0.9 }); return s;
});
// 6 TUTO
SH.push((lt, d, t) => {
  const s = unfin(t, { tuto: [0.2, 1.1, 2, 0], ta: { expr: 'happy', talk: talkT(lt, d), point: lt > 1.0, tilt: Math.sin(t * 3) * 0.08 }, folk: [[0, [-2.0, 0, -2.4, 0.3], { tag: false }], [2, [2.6, 0, -3, -0.3], { tag: false }]] });
  cam(V(-0.3, 2.2, 6.7), V(0.15, 2.0, 2), 42, { t, aper: 0.08 }); grade(DAY); HUD.tip('Talk to villagers to learn<br>their <b>STORY!</b>', (lt - 0.35) * 3); return s;
});
// 7 hi, what's your name?
SH.push((lt, d, t) => {
  const s = unfin(t, { kit: [-1.25, 0, 1.6, 1.0], ka: { wave: lt < 0.7, expr: 'smile', look: [0.3, 0] }, folk: [[0, [1.35, 0, 0.8, -0.7], { look: [-0.4, 0] }]], horse: [4.6, 0, -6, -0.7], ha: { happy: 0.3 } });
  cam(V(0, 2.8, 10.4), V(0.1, 2.0, 0.8), 46, { t, aper: 0.0005 }); grade(DAY); return s;
});
// 8 Name... goes... here.
SH.push((lt, d, t) => {
  const s = unfin(t, { folk: [[0, [0, 0, 1, 0], { talk: ((lt < 0.6) || (lt > 0.85 && lt < 1.5) || (lt > 1.85 && lt < 2.4)) ? 1 : 0, look: [0, 0.1] }]] });
  cam(V(0.25, 2.6, 7.6 - lt * 0.3), V(0, 1.95, 1), 42, { t, aper: 0.0005, shake: 0.004 }); grade(DAY); grade({ expo: 0.95, vig: 0.45 }); return s;
});
// 9 the saddest thing I've ever heard
SH.push((lt, d, t) => {
  const sd = rel(9, 'saddest'), s = unfin(t, { kit: [-0.2, 0, 1.6, 0.25], ka: { expr: lt > sd ? 'teary' : 'deadpan', look: [0.3, 0] }, tuto: [1.9, 1.7, 0.4, -0.3], ta: { expr: lt > sd ? 'sad' : 'confused' }, boss: [-2.8, 0, -4.5, 0.25], ba: { expr: lt > sd ? 'cry' : 'sad', arms: 'wipe' } });
  cam(V(0.5, 2.9, 7.6 - lt * 0.25), V(0.05, 2.5, 0), 50, { t, aper: 0.04 }); grade(DAY); return s;
});
// 10 you're Gus
const FG = () => at(10, 'gus');
SH.push((lt, d, t) => {
  const f = clamp((t - FG()) / 0.75) * 0.5, s = unfin(t, { fin: 0.02 * clamp((t - FG()) * 2), kit: [-1.35, 0, 1.6, 1.1], ka: { expr: 'smile', point: t > FG() - 0.25 ? 1 : 0, look: [0.3, 0] }, folk: [[0, [1.3, 0, 0.9, -0.6], { finish: f, look: [-0.3, 0] }]] });
  cam(V(0.3, 2.8, 10.4 - ease(lt / d) * 1.0), V(0.1, 2.0, 0.8), 45, { t, aper: 0.0005 }); grade(DAY); return s;
});
// 11 I'm... Gus!
SH.push((lt, d, t) => {
  const g = rel(11, 'gus!') || 1.1, hit = 1.08, f = clamp(0.5 + lt / 0.6 * 0.5), s = unfin(t, { fin: 0.02 + 0.14 * ease((lt - hit) / 0.8), folk: [[0, [0, 0, 1, 0], { finish: f, tag: false, expr: lt > hit ? 'grin' : 'awe', talk: (lt < 0.35 || (lt > 0.5 && lt < 0.8) || (lt > hit && lt < 1.6)) ? 1 : 0, cheer: lt > hit ? 1 : 0, look: [0, lt > hit ? 0 : 0.3] }]] });
  cam(V(-0.2, 2.5, 6.2 + ease((lt - hit) / 0.4) * 0.9), V(0, 2.4, 1), 44, { t, aper: 0.06 }); grade(DAY); if (lt > hit) showTag('GUS', (lt - hit) / 0.2); return s;
});
// 12 so I did: everyone, everything
SH.push((lt, d, t) => {
  const f = i => clamp((t - 24.85 - i * 0.24) / 0.7), P = [[0, [-1.5, 0, 0.6, 0.1]], [1, [-3.2, 0, -1.6, 0.25]], [2, [3.2, 0, -1.4, -0.25]], [3, [-1.7, 0, -4.4, 0.1]], [4, [1.7, 0, -4.2, -0.1]], [5, [4.4, 0, -4.4, -0.3]]];
  const s = unfin(t, { fin: 0.16 + 0.8 * ease(lt / (d - 0.1)), kit: [0.6, 0, 3.2, 0.1], ka: { expr: 'grin', cheer: lt > 0.9 ? 1 : 0, armsUp: lt < 0.9 ? 1 : 0 }, tuto: [2.2, 1.5, 3, -0.2], ta: { expr: 'happy', spin: clamp((lt - 1) / 0.6) },
    folk: P.map(([i, p]) => [i, p, { finish: i ? f(i) : 1, tag: false, wave: f(i) >= 1 && i % 2, cheer: f(i) >= 1 && !(i % 2) }]) });
  const k = ease(lt / d); cam(V(0.4, 3.0 + k * 1.0, 11.6 + k * 3.4), V(0, 4.4 + k * 1.2, -6), 56, { t, aper: 0.025 }); grade(DAY); return s;
});
const crowd = (o = {}) => [[0, [-4.4, 0, -2.4, 0.35]], [1, [-2.6, 0, -5.5, 0.2]], [2, [4.6, 0, -4.4, -0.3]], [3, [2.8, 0, -7, -0.2]]].map(([i, p]) => [i, p, Object.assign({ finish: 1, tag: false, wave: i % 2 }, o)]);
// 13 boss: may I also have a first name?
SH.push((lt, d, t) => {
  const s = unfin(t, { fin: 1, boss: [0, 0, -2, 0], ba: { expr: 'sad', talk: talkT(lt, d), look: [Math.sin(lt * 1.6) * 0.5, 0.5], arms: 'knit', knit: 0.35 }, folk: crowd() }); S.ub.userData.tears && (S.ub.userData.tears.visible = false);
  const h = faceOf(S.ub); cam(V(h.x + 1.0, h.y - 1.8, h.z + 9.8 - lt * 0.35), V(h.x, h.y - 0.9, h.z), 48, { t, aper: 0.07 }); grade(DAY); return s;
});
// 14 sure, you're Kevin
SH.push((lt, d, t) => {
  const s = unfin(t, { fin: 1, kit: [0, 0, 1.5, 0.15], ka: { expr: 'smile', lookUp: 0.35, shrug: lt < 0.42 ? 1 : 0, look: [0, -0.4] }, tuto: [1.8, 1.7, 0.8, -0.2], ta: { expr: 'happy' }, folk: crowd() });
  cam(V(-0.4, 3.9, 6.4), V(0.2, 2.75, 1.4), 42, { t, aper: 0.07 }); grade(DAY); return s;
});
// 15 Kevin. I love it.
SH.push((lt, d, t) => {
  const lv = rel(15, 'i') - 0.1, s = unfin(t, { fin: 1, boss: [0, 0, -2, 0], ba: { expr: lt > lv ? 'cry' : 'surprised', talk: talkT(lt, d, 0.55), look: [0, 0.2], arms: lt > lv ? 'wipe' : 'open' }, folk: crowd({ cheer: lt > lv, wave: 0 }) });
  const h = faceOf(S.ub); cam(V(h.x - 0.8, h.y - 1.4, h.z + 10.2 - ease(lt / d) * 1.6), V(h.x, h.y - 0.9, h.z), 48, { t, aper: 0.06 }); grade(DAY); showTag('KEVIN', (lt - 0.05) / 0.2 * clamp((d - lt) * 5)); return s;
});
// 16 a door with my name on it
SH.push((lt, d, t) => {
  const op = ease((t - 34.9) / 0.6), k = ease(lt / 1.4), s = unfin(t, { fin: 1, sd: 1, door: op * 0.95, kit: [0.9, 0, -5.6 - k * 1.2, Math.PI], ka: { walk: lt < 1.2 ? 0.8 : 0, lookUp: 0.15 } });
  cam(V(1.0 - k * 0.9, 3.3, 1.8 - k * 1.8), V(-0.1, 3.7, -13), 44, { t, aper: 0.03 }); grade(DAY); grade({ vig: 0.45 }); return s;
});
// 17 nine years of screenshots
SH.push((lt, d, t) => {
  const k = ease(lt / d), s = mem(t, { kit: [0.3, 0, 0.6 - k * 1.1, Math.PI], ka: { walk: lt < 1.4 ? 0.7 : 0, lookUp: 0.3 + 0.4 * k }, tuto: [1.9, 1.3, 0.2, 3.3], ta: { expr: 'confused' } });
  cam(V(0.6, 2.6 + k * 0.5, 8.0), V(0, 4.6 + k * 2.4, -6), 62, { t, aper: 0.025 }); grade({ ca: 0.3, vig: 0.45, bloom: 0.9, expo: 0.7 + 0.35 * ease((lt - 0.4) / 1.2) }); return s;
});
// 18 watching since my very first day
SH.push((lt, d, t) => {
  const f = ease((lt - 0.3) / 1.2), fd = rel(18, 'first') - 0.2;
  if (lt < fd) { const s = mem(t, { focus: [f, 0, 0], kit: [-0.1, 0, 0.4, Math.PI], ka: { lookUp: 0.4 } }); cam(V(0.2, 3.3, 7.4 - lt * 0.35), V(0, 4.1, -4), 52, { t, aper: 0.03 }); grade({ ca: 0.3, vig: 0.45 }); return s; }
  const s = mem(t, { focus: [1, 0, 0] }), q = lt - fd; cam(V(0, 4.0, 3.2 - q * 0.45), V(0, 3.75, -4), 56, { t, aper: 0.02 }); grade({ ca: 0.3, vig: 0.4 }); return s;
});
// 19 someone was waiting
SH.push((lt, d, t) => {
  const w = rel(19, 'and') - 0.05;
  if (lt < w) { const s = mem(t, { focus: [0.6, 0, 0], kit: [0, 0, 0, Math.PI - 2.6 * ease((lt - 0.35) / 0.6)], ka: { expr: 'worried', look: [0.4, 0] }, fl: 0.9 }); const h = headPos(S.mk); cam(V(h.x - 0.3, h.y + 0.1, h.z + 4.6), V(h.x, h.y - 0.1, h.z), 42, { t, aper: 0.08 }); grade({ expo: 0.85, vig: 0.6 }); return s; }
  const q = lt - w, s = mem(t, { kit: [-0.85, 0, -2.0, 0.1], ka: { expr: 'shock' }, door: 1, p2: [0.55, 0, 6.2, Math.PI], pa: { reveal: 0 } });
  cam(V(0.5, 3.0, -7.8 + q * 0.7), V(0.2, 2.6, 7), 40, { t, aper: 0.03, shake: 0.004 }); grade({ expo: 0.95, vig: 0.75, ca: 0.6, sat: 0.9 }); return s;
});
