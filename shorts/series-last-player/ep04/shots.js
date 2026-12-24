// The Last Player Online — Part 4: The Thirteenth Sentence
const SH = [];
window.EP = { shots: SH, build(S) { buildMemory(S); buildPlaza(S); S.pp = R.makeLumen(); S.pl.add(S.pp); S.vi = W.vista(); }, black(t) { HUD.chat('Lumenvale', 'will you stay?', (t - 0.12) * 20, Math.floor(t * 4) % 2 === 0); } };
const WARM = { ca: 0.3, vig: 0.45, bloom: 0.85 }, WH = { ca: 0, vig: 0.35, bloom: 0.6, sat: 0.95 };
const SW = [0.3, 0, 3.2, Math.PI]; // where the Sweeper stands over Kit
// the stand-off inside the white room: Kit at z=-3 facing +z, Sweeper facing him
const duel = (t, o) => mem(t, Object.assign({ siege: 0.8, fl: 0.3, kit: [-0.2, 0, -3.4, 0], sw: SW }, o));
// 0 my robot just said something impossible
SH.push((lt, d, t) => {
  const im = rel(0, 'impossible') - 0.1, s = mem(t, { tuto: [0.9, 1.5, 0.6, -0.25], ta: { expr: lt > im ? 'heart' : 'sad', tilt: 0.1 * Math.sin(t * 2) }, fl: 0.9, kit: [-0.75, 0, 0, 0.35], ka: { expr: lt > im ? 'shock' : 'awe', look: [0.6, -0.1], noBlink: true } });
  cam(V(0.1, 2.6, 6.6 - lt * 0.45), V(0.05, 2.15, 0), 42, { t, aper: 0.05 }); grade(WARM); return s;
});
// 1 Tuto knows twelve sentences
SH.push((lt, d, t) => {
  const n = Math.max(0, Math.min(12, Math.floor((t - 3.15) / 0.128) + 1)), s = plaza(t, { board: '9 YEARS' }), e = ['happy', 'wink', 'alert', 'heart', 'confused', 'happy'];
  S.pp.visible = false; S.pl.userData.board.setText('9 YEARS', 'TOGETHER FOR'); tutoAt(S.pt, t, 0, 1.2, 7, 0, { expr: n >= 12 ? 'happy' : e[n % 6], talk: n > 0 && n < 12 ? 1 : 0, point: n % 2, tilt: (n % 3 - 1) * 0.14 });
  cam(V(0.1, 2.1, 11.6 - lt * 0.15), V(0, 1.85, 7), 42, { t, aper: 0.07 }); grade(NIGHT); if (n) HUD.tip(`SENTENCES KNOWN: <b>${n}</b> / 12`, 1); return s;
});
// 2 a room full of memories, all mine
SH.push((lt, d, t) => {
  const k = ease(lt / d), s = mem(t, { kit: [-0.6, 0, -0.4, Math.PI], ka: { lookUp: 0.5, turn: Math.sin(lt * 1.3) * 0.4 }, tuto: [1.5, 1.4 + k, -0.8, 3.3], ta: { expr: 'heart' } });
  cam(V(1.6 - k * 2.4, 2.8, 7.8), V(-0.3 + k * 0.4, 7.2 - k * 1.6, -6), 62, { t, aper: 0.025 }); grade(WARM); return s;
});
// 3 hat, win, the night I cried
SH.push((lt, d, t) => {
  const f = (a, b) => ease((t - a) / 0.3) * (1 - ease((t - b) / 0.3)), s = mem(t, { focus: [f(8.6, 9.3), f(9.3, 10.05), ease((t - 10.05) / 0.35)] }), q = clamp((t - 10.1) / 1.8);
  cam(V(0, 4.0, 2.9 - q * 0.5), V(0, 3.3, -4), 58, { t, aper: 0.02 }); grade(WARM); grade({ expo: 1 - 0.18 * q, sat: 1.08 - 0.15 * q }); return s;
});
// 4 somebody saw
SH.push((lt, d, t) => {
  const sw = rel(4, 'saw') - 0.05, s = mem(t, { fl: 0.9, fd: -1, kit: [-0.5, 0, 0, Math.PI * 0.94], ka: { expr: lt > sw ? 'teary' : 'awe', look: [0, -0.2], turn: 0 }, p2: [1.4, 0, 5.6, Math.PI], pa: { reveal: 0 }, focus: [0, 0, 0.5] });
  cam(V(0.1, 2.8, -4.6 + lt * 0.2), V(0.1, 2.2, 1), 46, { t, aper: 0.03 }); grade(WARM); grade({ expo: 0.92, vig: 0.65 }); return s;
});
// 5 walls white; the Sweeper found us
SH.push((lt, d, t) => {
  const w = ease((lt - 0.35) / 1.1), s = mem(t, { siege: w * 0.62, fl: 0.2, shake: 0.3 + 0.7 * w, sw: [0, 0, 9.5 - lt * 1.1, Math.PI], sa: { sweep: 1 }, kit: [-1.5, 0, -2.5, 0.1], ka: { expr: 'shock' }, tuto: [1.5, 1.3, -2.6, 0], ta: { expr: 'alert' } });
  S.me.userData.doorGroup.visible = lt < 1.0; cam(V(0.5, 3.0, -8.2 + lt * 0.2), V(0, 4.0, 6), 56, { t, aper: 0.025, shake: 0.02 }); grade(WH); grade({ expo: 0.95 }); return s;
});
// 6 boss: built for boss fights
SH.push((lt, d, t) => {
  S.me.userData.doorGroup.visible = true;
  const b = rel(6, 'boss') - 0.1, s = mem(t, { siege: 0.35, shake: 0.6, boss: [0, 0, 5.0, Math.PI], ba: { expr: 'smile', talk: talkT(lt, d), look: [0, 0.35], arms: lt > b - 1.3 ? 'menace' : 'reach' } });
  const h = faceOf(S.mb); cam(V(h.x + 1.4 - lt * 0.2, h.y - 3.4 + lt * 0.15, h.z - 11.2 + lt * 0.4), V(h.x, h.y - 1.2, h.z), 50, { t, aper: 0.05, shake: 0.012 }); grade(WARM); showTag('KEVIN', (lt - 0.1) / 0.2 * clamp((1.6 - lt) * 5)); return s;
});
// 7 Kevin held the door, with his scarf
SH.push((lt, d, t) => {
  const sc = rel(7, 'with') - 0.05, p = Math.sin(clamp((t - 21.2) / 0.3) * Math.PI);
  const s = mem(t, { siege: 0.42, shake: 1, boss: [lt < sc ? -2.6 : 0, 0, lt < sc ? 5.4 : 4.6, lt < sc ? 0.45 : Math.PI], ba: lt < sc ? { expr: 'angry', arms: 'reach', lean: 0.2 } : { expr: 'angry', arms: 'knit', knit: 0.6, look: [0, 0.1] }, kit: lt < sc ? [1.6, 0, -2.0, 0.2] : null, ka: { expr: 'worried' } });
  if (lt < sc) cam(V(0.6, 3.6, -8.0), V(-0.3, 4.4, 6), 60, { t, aper: 0.02, shake: 0.03 }); else { const h = faceOf(S.mb); cam(V(h.x + 0.9, h.y - 2.0, h.z - 10.4 - p * 0.2), V(h.x, h.y - 2.3, h.z), 52, { t, aper: 0.05, shake: 0.03 }); } grade(WARM); return s;
});
// 8 TUTO
SH.push((lt, d, t) => {
  const s = mem(t, { siege: 0.4, shake: 0.7, tuto: [0.1, 1.3, -1, Math.PI], ta: { expr: 'happy', talk: talkT(lt, d), point: lt > 0.8, tilt: Math.sin(t * 34) * 0.015 } });
  cam(V(0.4, 2.3, -5.8), V(0.1, 2.0, -1), 42, { t, aper: 0.06, shake: 0.014 }); grade(WARM); HUD.tip("You can't win every <b>BATTLE!</b>", (lt - 0.35) * 3); return s;
});
// 9 not now, Tuto
SH.push((lt, d, t) => {
  const s = mem(t, { siege: 0.62, kit: [0.15, 0, -2.4, Math.PI], ka: { expr: lt > 0.35 ? 'deadpan' : 'worried', look: [lt > 0.35 ? 0 : -0.6, 0], nod: 0 }, tuto: [-1.6, 1.9, -1.6, Math.PI], ta: { expr: 'happy' } });
  cam(V(0.3, 2.6, -7.6), V(-0.1, 2.25, -2), 44, { t, aper: 0.06, shake: 0.012 }); grade(WH); return s;
});
// 10 the broom goes up, Tuto flies in front
SH.push((lt, d, t) => {
  const r = ease((t - 25.35) / 0.7), f = ease((t - 26.75) / 0.45), s = duel(t, { kit: [-1.35, 0, -3.6, -0.1], sa: { raise: r, sweep: 0, look: [0, 0.35], tilt: 0.1 * r }, ka: { expr: 'shock', crouch: 0.55 * r }, tuto: [lerp(4.2, 0.15, f), lerp(3.4, 2.15, f), lerp(-4.0, -1.2, f), 0], ta: { expr: 'alert', dash: f > 0 && f < 1 ? 1 : 0 } });
  const k = ease(lt / d); cam(V(1.1 - k * 0.5, 2.5, -9.2 + k * 0.7), V(0.1, 3.7, 1), 54, { t, aper: 0.025, shake: 0.008 }); grade(WH); grade({ expo: 0.92 }); return s;
});
// 11 Kit... I'm scared. But I'm staying.
SH.push((lt, d, t) => {
  const st = rel(11, 'but'), s = mem(t, { siege: 0.75, fl: 0.35, tuto: [0.1, 1.5, -1.2, Math.PI * (1 - 0.0)], ta: { expr: lt > st ? 'heart' : 'sad', talk: (lt < 0.45 || (lt > 0.7 && lt < 1.15) || (lt > st - 0.05 && lt < 2.2)) ? 0.7 : 0, tilt: Math.sin(t * 40) * (lt > st ? 0.012 : 0.03) }, sw: [0.5, 0, 3.6, Math.PI], sa: { raise: 1, look: [0, 0.3] } });
  cam(V(0.25, 2.35, -5.4 + ease(lt / d) * 0.7), V(0.1, 2.05, -1.2), 42, { t, aper: 0.07, shake: 0.003 }); grade(WH); grade({ expo: 0.95, vig: 0.5 }); return s;
});
// 12 [held breath]
SH.push((lt, d, t) => {
  const s = mem(t, { siege: 0.7, kit: [0, 0, -3.4, Math.PI], ka: { expr: 'teary', look: [0, 0], noBlink: true } }); cam(V(0.15, 2.6, -7.2 + lt * 0.3), V(0, 2.25, -3.4), 40, { t, aper: 0.06, shake: 0.002 }); grade(WH); grade({ expo: 0.92, vig: 0.5 }); return s;
});
// 13 that wasn't one of the twelve
SH.push((lt, d, t) => {
  const tw = rel(13, 'twelve') - 0.1, s = duel(t, { sa: { raise: 1, look: [0, 0.35] }, ka: { expr: 'awe' }, tuto: [0.15, 2.15, -1.2, Math.PI], ta: { expr: 'heart' }, kit: [-1.3, 0, -3.2, 0.6] });
  cam(V(0.2, 2.6, -7.4 + lt * 0.35), V(0.05, 2.6, -1), 48, { t, aper: 0.04, shake: 0.003 }); grade(WH); grade({ expo: 0.94, vig: 0.5 }); if (lt > tw) HUD.tip('SENTENCES KNOWN: <b>13</b> / 12', (lt - tw) * 4); return s;
});
// 14 and the Sweeper stopped
SH.push((lt, d, t) => {
  const p = ease((lt - 0.45) / 0.7), s = mem(t, { siege: 0.75, fl: 0.2, sw: SW, sa: { raise: 1 - p, look: [0, 0.3], tilt: 0.16 * p } }); const h = faceOf(S.mw);
  cam(V(h.x + 1.0, h.y - 2.4, h.z - 7.0 + lt * 0.3), V(h.x, h.y - 0.7, h.z), 48, { t, aper: 0.04, shake: 0.003 }); grade(WH); grade({ expo: 0.85, vig: 0.6, contr: 1.14 }); return s;
});
// 15 Player Two standing between us
SH.push((lt, d, t) => {
  const s = duel(t, { sa: { look: [0, 0.5] }, kit: [-1.7, 0, -4.3, 0.35], ka: { expr: 'awe' }, tuto: [1.8, 1.4, -3.8, -0.2], ta: { expr: 'alert' }, p2: [0.1, 0, -0.6, 0], pa: { reveal: 0, armsUp: 0, tag: false, reach: 1 } });
  cam(V(0.3, 2.4, -9.8 + ease(lt / d) * 1.0), V(0.1, 3.5, 1), 50, { t, aper: 0.02, shake: 0.004 }); grade(WH); grade({ expo: 0.92, vig: 0.5 }); return s;
});
// 16 I'm not a player, Kit. I'm Lumenvale.
SH.push((lt, d, t) => {
  const r = clamp((t - 38.3) / 1.35), s = mem(t, { siege: 0.7, fl: 0.5, p2: [0, 0, -1.6, lerp(0.6, Math.PI, eout(lt / 0.8))], pa: { reveal: r, expr: r > 0.95 ? 'smile' : 'shy', talk: talkT(lt, d, 0.5), look: [0, 0] } });
  const k = ease(lt / d); cam(V(0.5 - k * 0.5, 2.6, -8.2 + k * 1.0), V(0, 2.25, -1.6), 46, { t, aper: 0.04, shake: 0.003 }); grade(WH); grade({ expo: 0.9, vig: 0.55, bloom: 0.8 }); return s;
});
// 17 everyone was logging out; I didn't want to be alone
SH.push((lt, d, t) => {
  const c = rel(17, 'i') - 0.1;
  if (lt < c) { const s = plaza(t, { board: '00:09', crowd: 10, gone: [41.9, 42.5, 42.2, 42.9, 41.7, 42.4, 43.0] , fa: () => ({ expr: 'smile', wave: 1 }) }); put(S.pp, 0, 0, 8.6, 0); R.animateLumen(S.pp, t, { reveal: 1, expr: 'sad', look: [Math.sin(lt * 2) * 0.6, 0], talk: talkT(lt, c, 0.1) }); cam(V(0.2, 3.4, 15.6 - lt * 0.4), V(0, 3.0, 5), 50, { t, aper: 0.03 }); grade(NIGHT); return s; }
  const q = lt - c, s = plaza(t, { board: '00:00' }); put(S.pp, 0, 0, 8.0, 0); R.animateLumen(S.pp, t, { reveal: 1, expr: 'teary', look: [0, 0.25], talk: talkT(q, d - c, 0.5) }); cam(V(0.2, 2.5, 13.6 - q * 0.45), V(0, 2.3, 8), 42, { t, aper: 0.05 }); grade(NIGHT); grade({ vig: 0.6 }); return s;
});
// 18 the last player online was the game
SH.push((lt, d, t) => {
  const g = rel(18, 'was') - 0.05;
  if (lt < g) { const s = vista(t, INF), k = ease(lt / g); cam(V(lerp(10, 5, k), 36 - k * 2, lerp(66, 74, k)), V(0, 15, -50), 52, { t, aper: 0.01, focus: 80 }); grade(NIGHT); HUD.players(1, 1, true); return s; }
  const q = lt - g, s = mem(t, { siege: 0.7, fl: 0.5, p2: [0, 0, -1.6, Math.PI], pa: { reveal: 1, expr: q > 0.45 ? 'hopeful' : 'shy', reach: q > 0.45 ? 1 : 0, look: [0, 0] } });
  cam(V(0.1, 2.7, -7.4 + q * 0.35), V(0, 2.2, -1.6), 46, { t, aper: 0.04 }); grade(WH); grade({ expo: 0.92, vig: 0.55, bloom: 0.9 }); HUD.players(1, 1, false); return s;
});
