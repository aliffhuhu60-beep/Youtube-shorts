// The Last Player Online — Part 5: Log Out (finale)
const SH = [];
window.EP = { shots: SH, build(S) {
  buildLogin(S); S.br5 = W.bedroom(); S.rk = kit(S.br5); S.br5.userData.headset.visible = false;
  buildThrone(S); buildPlaza(S); S.pb = R.makeBoss(); S.pl.add(S.pb); S.pp = R.makeLumen(); S.pl.add(S.pp); S.pg = [0, 1, 2, 3].map(i => { const b = R.makeBlank(i); S.pl.add(b); return b; }); S.ph = R.makeHalfHorse(); S.pl.add(S.ph); S.pw = R.makeSweeper(); S.pl.add(S.pw);
}, black(t) { HUD.chat('Lumenvale', 'you came back', (t - 0.12) * 20, Math.floor(t * 4) % 2 === 0); } };
const DW = { ca: 0, vig: 0.22, bloom: 0.75 }, HOME = { ca: 0, vig: 0.4, bloom: 0.8 };
const room = (t, o = {}) => { const u = S.br5.userData; u.screen(o.screen === undefined ? '' : o.screen); u.plug(o.plug === undefined ? null : o.plug); u.screenLight(o.light || 0); u.door(o.door === undefined ? 0.45 : o.door); u.update(t); S.rk.visible = !!o.kit; if (o.kit) { put(S.rk, ...o.kit); AN(S.rk, t, o.ka || {}); } return S.br5; };
const cast = (o = {}) => Object.assign({ tuto: [-2.0, 1.0, 1.6, 0.35], ta: { expr: 'happy' }, boss: [4.3, 0, -3, -0.3], ba: { knit: true }, gus: [-3.6, 0, -1.2, 0.35] }, o);
const TAU2 = Math.PI * 2;
// 0 the game asked me to stay
SH.push((lt, d, t) => {
  const f = rel(0, 'forever') - 0.1, s = login(t, { files: null, sun: 0.2, kit: [-1.1, 0, 1.4, 0.95], ka: { expr: lt > f ? 'shock' : 'awe', look: [0.4, 0] }, p2: [1.15, 0, 1.2, -0.85], pa: { expr: 'hopeful', reach: 1, look: [-0.3, 0] } });
  cam(V(0.1, 2.8, 10.8 - lt * 0.5), V(0.05, 2.0, 1), 46, { t, aper: 0.035 }); grade(DW); return s;
});
// 1 it learned to walk, to type, to say hi
SH.push((lt, d, t) => {
  const ty = rel(1, 'to') && 0.82, hi = 1.55, w = lt < ty ? 1 : 0;
  const s = throne(t, { kit: [-50, 0, 0], door: 0.95, p2: [w ? 0.9 - lt * 0.9 : 0.1, 0.05, 13.8, Math.PI], pa: { reveal: 0, walk: w, tilt: w ? Math.sin(t * 9) * 0.22 : 0, wave: lt > hi, crouch: 0 }, mood: [0.9, 0.7] });
  cam(V(0.4, 2.9, 3.6 + (w ? 0 : 1.6)), V(0.1, 2.2, 14), 42, { t, aper: 0.03 }); grade({ expo: 1.35, vig: 0.65, ca: 0.5 }); if (!w) HUD.chat('Player2', 'hi', lt > hi ? 2 : (lt - ty - 0.15) * 3, true, true); return s;
});
// 2 stay, and nobody has to say goodbye
SH.push((lt, d, t) => {
  const s = login(t, { files: null, sun: 0.2, p2: [0, 0, 1, 0], pa: { expr: lt > 1.9 ? 'teary' : 'hopeful', talk: (lt < 0.35 || (lt > 0.6 && lt < d - 0.5)) ? 1 : 0, look: [0, 0] } });
  cam(V(0.3, 2.6, 6.6 - lt * 0.25), V(0, 2.25, 1), 44, { t, aper: 0.05 }); grade(DW); return s;
});
// 3 and I wanted to
SH.push((lt, d, t) => {
  const s = login(t, cast({ files: null, sun: 0.2, kit: [0, 0, 2.6, 0], ka: { expr: lt > 0.95 ? 'teary' : 'sad', look: [lt < 0.9 ? 0.4 : 0, 0.1] } }));
  cam(V(-0.2, 2.6, 8.4 - lt * 0.35), V(0.1, 2.3, 2), 44, { t, aper: 0.05 }); grade(DW); return s;
});
// 4 Mom was making pancakes
SH.push((lt, d, t) => {
  const s = room(t, { door: 0.5 + lt * 0.1 }), p = worldPos(S.br5.userData.pancakes);
  cam(V(p.x + 0.9 - lt * 0.25, p.y + 1.35, p.z + 3.4 - lt * 0.3), V(p.x + 0.15, p.y + 0.35, p.z), 40, { t, aper: 0.06 }); grade(HOME); return s;
});
// 5 only one file
const FL = k => [[-1.35, 5.5, -2.0], [1.35, 5.5, -2.0], [-1.35, 3.35, -2.0], [1.35, 3.35, -2.0]].map(([x, y, z], i) => [x, lerp(y - 3, y, eout(k * 1.6 - i * 0.15)), z, 0.95 * eout(k * 1.6 - i * 0.15) + 0.001]);
SH.push((lt, d, t) => {
  const c = rel(5, 'but') - 0.1;
  if (lt < c) { const s = login(t, { files: null, sun: 0.35, door: 0.25 * ease(lt / 0.8), p2: [0.2, 0, 0.5, 0], pa: { expr: lt > 0.2 ? 'smile' : 'teary', nod: 0.1 * ease(lt / 0.4), talk: talkT(lt, c, 0.05) } }); cam(V(-0.3, 2.6, 6.4), V(0.15, 2.3, 0.5), 44, { t, aper: 0.05 }); grade(DW); return s; }
  const q = lt - c, s = login(t, { files: FL(q / 1.6), sun: 0.35, door: 0.25 }); cam(V(0, 3.5, 7.4 - q * 0.25), V(0, 3.4, -2), 50, { t, aper: 0.02 }); grade(DW); return s;
});
// 6 so which friend?
SH.push((lt, d, t) => {
  const s = login(t, cast({ files: null, sun: 0.4, door: 0.25, kit: [-0.2, 0, 3.2, Math.PI], ka: { turn: lerp(0.7, -0.7, ease((lt - 0.4) / 1.1)) }, tuto: [-1.0, 4.0, -1.6, 0.15], gus: [-2.3, 0, -0.6, 0.3], ga: { wave: 1 }, boss: [3.3, 0, -6.4, -0.2], p2: [2.0, 0, -0.6, -0.25], pa: { expr: 'shy' } }));
  cam(V(0.1, 4.6, 12.4 - lt * 0.4), V(0.3, 3.2, -3), 52, { t, aper: 0.025 }); grade(DW); return s;
});
// 7 take the robot; I have my knitting
SH.push((lt, d, t) => {
  const kn = rel(7, 'i') - 0.1, s = login(t, { files: null, sun: 0.45, boss: [0, 0, -2, 0], ba: { expr: lt > kn ? 'smile' : 'sad', knit: lt > kn ? 1 : 0.25, talk: talkT(lt, d, 0.4), look: [lt > kn ? 0 : -0.4, 0.4] }, tuto: [-2.4, 4.4, 1.6, 0.4], ta: { expr: 'confused' } });
  const h = faceOf(S.lb); cam(V(h.x + 0.6, h.y - 1.7, h.z + 10.4 - lt * 0.25), V(h.x - 0.1, h.y - 1.4, h.z), 50, { t, aper: 0.05 }); grade(DW); return s;
});
// 8 TUTO: it's okay to say goodbye
SH.push((lt, d, t) => {
  const s = login(t, { files: null, sun: 0.5, tuto: [0.1, 1.2, 2, 0], ta: { expr: lt > 1.3 ? 'heart' : 'happy', talk: talkT(lt, d), wave: lt > 1.2 } });
  cam(V(-0.3, 2.3, 6.8), V(0.1, 2.0, 2), 42, { t, aper: 0.06 }); grade(DW); HUD.tip("It's okay to say <b>GOODBYE!</b>", (lt - 0.35) * 3); return s;
});
// 9 I looked at all of them. And I picked the map.
SH.push((lt, d, t) => {
  const p = rel(9, 'and') - 0.1;
  if (lt < p) { const s = login(t, cast({ files: null, sun: 0.55, kit: [0, 0, 3.0, 0], ka: { expr: 'teary', look: [Math.sin(lt * 4) * 0.8, 0] }, tuto: [-1.8, 1.1, 1.2, 0.2], ta: { expr: 'sad' }, boss: [3.4, 0, -3.5, -0.2], ba: { knit: true, expr: 'sad' }, gus: [-2.6, 0, -1.8, 0.3], ga: { expr: 'worried' } })); cam(V(0.1, 3.0, 11.0 - lt * 0.5), V(0.3, 3.0, 0), 50, { t, aper: 0.03 }); grade(DW); return s; }
  const q = lt - p, m = ease((t - 25.2) / 0.45), s = login(t, { sun: 0.55, files: [[0, lerp(2.2, 4.15, m), 3.0, lerp(0.25, 0.62, m)], 0, 0, 0], kit: [0, 0, 2.9, 0], ka: { expr: m > 0.6 ? 'grin' : 'smile', armsUp: m, lookUp: 0.5 * m } });
  cam(V(0.3, 2.9, 9.6 - q * 0.3), V(0, 3.0, 2.9), 46, { t, aper: 0.03 }); grade(DW); return s;
});
// 10 the whole world, three megabytes
SH.push((lt, d, t) => {
  const s = login(t, { sun: 0.6, files: [[0, 3.2, 3, 1.2], 0, 0, 0] }); cam(V(0.2 - lt * 0.15, 3.4, 8.0 - lt * 0.35), V(0, 2.9, 3), 46, { t, aper: 0.03 }); grade(DW); return s;
});
// 11 the Sweeper put down its broom and held the door
SH.push((lt, d, t) => {
  const dr = ease((t - 28.75) / 0.6), hl = ease((t - 29.75) / 0.7);
  const s = login(t, { files: null, sun: 0.7, door: hl, sw: [lerp(0.6, -3.0, ease((t - 29.4) / 0.8)), 0, lerp(-5.5, -6.0, hl), lerp(0, 0.45, hl)], sa: { drop: dr, hold: 1, look: [0.2 * hl, 0.2], sweep: 0 } });
  const k = ease((lt - 1.0) / 1.2); cam(V(0.9, 3.4, 5.6 + k * 1.6), V(-0.3 - k * 0.3, 3.5 + k * 0.9, -7), 54, { t, aper: 0.02 }); grade(DW); return s;
});
// 12 I pressed log out
SH.push((lt, d, t) => {
  const o = 32.02 - ST[12], k = ease(lt / d), s = login(t, { files: null, sun: 0.85, door: 1, sw: [-3.2, 0, -6.2, 0.6], sa: { drop: 1, hold: 1, tilt: 0.06 }, kit: [0, 0, -4.6 - k * 2.6, Math.PI], ka: { walk: 1 } });
  cam(V(0.4, 3.0, 4.4 - k * 1.2), V(-0.3, 4.2, -9), 52, { t, aper: 0.02 }); grade(DW); grade({ bloom: 0.9 }); HUD.menu(clamp(lt * 5) * clamp((o + 0.3 - lt) * 6), lt > o - 0.05 ? 1 : 0); flash((lt - o) / 0.4); return s;
});
// 13 [silence]: white fades to black
SH.push((lt, d, t) => { const s = login(t, { files: null, sun: 1, door: 1 }); cam(V(0, 4, 2), V(0, 4, -10), 50, { t }); grade({ fade: 1 }); flash(1 - lt / 0.7); return s; });
// 14 I woke up; pancakes
SH.push((lt, d, t) => {
  const s = room(t, { kit: [-3.35, 0.6, -2.9, 0.1], ka: { sit: 1, kneel: 0.1, expr: lt < 0.45 ? 'squeeze' : lt > 0.9 ? 'smile' : 'neutral', look: [lt > 0.8 ? 0.6 : 0, 0] } });
  cam(V(2.4 - lt * 0.3, 3.7, 6.8 - lt * 0.3), V(-2.0, 2.5, -3), 48, { t, aper: 0.025 }); grade(HOME); grade({ fade: clamp(1 - lt / 0.3) }); return s;
});
// 15 plugged in the file, pressed start
SH.push((lt, d, t) => {
  const pr = t > 37.05, s = room(t, { screen: t < 36.3 ? 'NO SERVER\nFOUND' : pr ? 'STARTING...' : 'PRESS\nSTART', plug: ease((t - 35.7) / 0.5), light: t > 36.3 ? 0.4 : 0.1, kit: [2.75, 0.3, -1.9, Math.PI], ka: { sit: 1, reach: pr ? 1 : 0 } });
  cam(V(-0.3 + lt * 0.15, 4.7, 1.9 - lt * 0.2), V(1.75, 3.0, -4.2), 52, { t, aper: 0.025 }); grade(HOME); return s;
});
// Tuto's face, drawn on the bedroom screen
function tutoScreen(k, talk, wink) { return (g, w, h) => {
  g.fillStyle = '#123a5a'; g.fillRect(0, 0, w, h); const y = h * 0.52 + (1 - k) * 500, x = w / 2; g.save(); g.translate(x, y); g.lineWidth = 14; g.strokeStyle = '#e8903a'; g.beginPath(); g.moveTo(0, -240); g.lineTo(0, -310); g.stroke(); g.fillStyle = '#ffd45e'; g.beginPath(); g.arc(0, -325, 26, 0, 7); g.fill();
  g.fillStyle = '#fff6e6'; g.beginPath(); g.ellipse(0, 0, 290, 250, 0, 0, 7); g.fill(); g.fillStyle = '#f0a13f'; [-300, 300].forEach(a => { g.beginPath(); g.ellipse(a, 10, 40, 70, 0, 0, 7); g.fill(); }); g.fillStyle = '#17131f'; g.beginPath(); g.roundRect(-210, -130, 420, 250, 110); g.fill();
  g.strokeStyle = g.fillStyle = '#ffd98a'; g.lineCap = 'round'; g.lineWidth = 22; [-95, 95].forEach((a, i) => { g.beginPath(); if (wink) g.arc(a, 0, 38, Math.PI * 1.1, Math.PI * 1.9); else { g.ellipse(a, -15, 26, 40, 0, 0, 7); g.fill(); return; } g.stroke(); }); g.beginPath(); if (talk) { g.ellipse(0, 62, 36, 28, 0, 0, 7); g.fill(); } else { g.arc(0, 38, 36, 0.2, Math.PI - 0.2); g.stroke(); } g.restore(); }; }
// 16 Welcome back... Kit!
SH.push((lt, d, t) => {
  const kt = rel(16, 'kit') - 0.05;
  if (lt < kt) { const s = room(t, { plug: 1, light: 0.45, screen: tutoScreen(eout(lt / 0.4), lt > 0.1 && lt < 0.95 && Math.floor(t * 9) % 2, false) }); cam(V(1.9, 3.5, 0.4 - lt * 0.35), V(2.3, 3.3, -4), 44, { t, aper: 0.02 }); grade(HOME); return s; }
  const s = room(t, { plug: 1, light: 0.5, screen: '', kit: [2.3, 0.3, -2.2, Math.PI], ka: { sit: 1, expr: 'grin', look: [0, 0] } }); const h = headPos(S.rk); cam(V(h.x - 1.5, h.y + 0.35, h.z - 1.9), V(h.x + 0.05, h.y - 0.25, h.z), 62, { t, aper: 0.05 }); grade(HOME); return s;
});
// 17 sent the link to everyone
const NM = ['ZEDD_9', 'mina.moo', 'Frogsworth', 'KING BOB', 'lulu_22', 'Pixel Pete', 'owlbert', 'sunny_K', 'Captain Z', 'bean', 'Marlow', 'Dot'];
SH.push((lt, d, t) => {
  const s = room(t, { plug: 1, light: 0.4, kit: [3.35, 0.3, -1.7, Math.PI], ka: { sit: 1 }, screen: (g, w, h) => {
    g.fillStyle = '#0e2a44'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#ffd45e'; g.font = '900 84px Nunito, sans-serif'; g.fillText('COME BACK?', w / 2, 120); const n = Math.floor((t - 40.6) * 7);
    g.font = '900 50px Nunito, sans-serif'; NM.forEach((x, i) => { const X = i % 2 ? w * 0.53 : w * 0.05, Y = 190 + (i >> 1) * 92; g.fillStyle = i < n ? '#1f6f5c' : '#1b3f5e'; g.beginPath(); g.roundRect(X, Y - 10, w * 0.42, 76, 18); g.fill(); g.textAlign = 'left'; g.fillStyle = i < n ? '#eafff4' : '#7fa3bd'; g.fillText(x, X + 24, Y + 46); if (i < n) { g.fillStyle = '#5dff9b'; g.beginPath(); g.arc(X + w * 0.42 - 40, Y + 28, 15, 0, 7); g.fill(); } }); } });
  cam(V(1.6 + lt * 0.1, 4.0, 0.6 - lt * 0.4), V(2.25, 3.25, -4), 46, { t, aper: 0.02 }); grade(HOME); return s;
});
function party(t, o = {}) {
  W.morning(S.pl, o.k === undefined ? 1 : o.k); const s = plaza(t, { crowd: o.n, from: 0, board: o.board, fw: o.fw === undefined ? null : o.fw, cheer: o.cheer, fa: i => ({ expr: 'grin' }) });
  const on = !!o.all; hide(S.pb, S.pp, S.ph, S.pw, ...S.pg);
  if (o.hero) { put(S.pp, 1.75, 0, 9.0, -0.15); R.animateLumen(S.pp, t, { reveal: 1, expr: 'smile', cheer: o.cheer, wave: !o.cheer, look: [0, 0] }); }
  if (on) { bossAt(S.pb, t, [-4.6, 0, -1.6, 0.25], { arms: 'open', expr: 'smile' }); put(S.pw, 4.6, 0, -2.2, -0.25); R.animateSweeper(S.pw, t, { look: [0, 0.2], tilt: Math.sin(t * 3) * 0.08 }); put(S.ph, 4.3, 0, 5.6, -0.6); R.animateHalfHorse(S.ph, t, { finish: 1, happy: 1 }); put(S.pg[0], -1.9, 0, 8.6, 0.15); R.animateBlank(S.pg[0], t, { finish: 1, tag: false, cheer: 1 }); }
  return s;
}
// 18 players online: forty-eight thousand
SH.push((lt, d, t) => {
  const k = ease((t - 42.9) / 1.0), n = Math.round(48213 * k), s = party(t, { n: Math.floor(1 + 11 * clamp((t - 42.4) / 1.3)), board: n.toLocaleString('en-US').replace(',', ' '), cheer: k > 0.95, fw: k > 0.95 ? t - 43.8 : null });
  cam(V(0.2, 3.4 + ease(lt / d) * 1.2, 15.2 + ease(lt / d) * 3), V(0, 4.1 - ease(lt / d) * 0.6, 2), 54, { t, aper: 0.02 }); grade({ ca: 0.2, vig: 0.3 }); HUD.players(Math.max(1, n), 1); return s;
});
// 19 the game shut down. We turned it back on.
SH.push((lt, d, t) => {
  const off = clamp((t - 45.2) / 0.3) * (1 - ease((t - 46.62) / 0.22)), onn = t > 46.6;
  const s = party(t, { k: 1, n: onn ? 12 : 0, all: onn, hero: onn, board: onn ? '48 213' : 'OFFLINE', cheer: onn, fw: onn ? t - 46.6 : null });
  if (onn) { kitP(t, 0, 9.6, 0, { expr: 'grin', cheer: 1 }); tutoAt(S.pt, t, 0.95, 3.4 + Math.sin(t * 4) * 0.12, 9.2, -0.1, { expr: 'happy', spin: clamp((t - 46.7) / 0.5) }); }
  cam(V(0, 5.0, 19.8 - lt * 0.2), V(0, 3.1, 3), 54, { t, aper: 0.02 }); grade({ ca: 0.2, vig: 0.3, fade: off * 0.97, expo: 1 }); return s;
});
