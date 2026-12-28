// ---------- painted sets (flat geometry in, brush strokes out) ----------
const NIGHT = { ceil: '#0C2230', wallT: '#1C4552', wallB: '#12313E', side: '#173B48', side2: '#0D2733', arch: '#0A1E2A', trim: '#2F6470', fA: '#234F5A', fB: '#173B47', win: '#BFEDE6', win2: '#6FB6BD', far: '#2B5F69', fog: '#7FC4C4', wash: .16 };
const DAY = { ceil: '#B9703F', wallT: '#E7A862', wallB: '#D08B4C', side: '#C67F45', side2: '#A5623A', arch: '#8C4F31', trim: '#F3C98A', fA: '#D79A5C', fB: '#B87645', win: '#FFF1C4', win2: '#FFD58A', far: '#EDBB7A', fog: '#FFE2A6', wash: .22 };
const DAWN = { ceil: '#C9CCC2', wallT: '#EEE6D3', wallB: '#DCD5C6', side: '#D3CFC2', side2: '#B9BBB3', arch: '#A7AFAC', trim: '#F8F3E4', fA: '#E3DCCB', fB: '#CBC8BC', win: '#FFFDF0', win2: '#FFE9C2', far: '#E9E2D0', fog: '#FFF6E0', wash: .3 };
// one-point-perspective museum hall; the same room in every light
function hall(c, p) {
  const vx = 540, vy = 900, L = 270, R = 810, T = 420, B = 1190, X0 = -PAD, X1 = W + PAD, Y0 = -PAD, Y1 = H + PAD;
  const px = (x, k) => lerp(x, vx, k), py = (y, k) => lerp(y, vy, k);
  c.fillStyle = vgrad(c, Y0, T, p.ceil, mixc(p.ceil, p.wallT, .5)); c.fillRect(X0, Y0, X1 - X0, H); for (let i = 0; i < 6; i++) { const k = 1 - Math.pow(.68, i); const y = lerp(Y0 - 200, T, k); c.fillStyle = rgba(p.trim, .25); c.fillRect(X0, y, X1 - X0, 16 * (1 - k) + 5); }
  poly(c, [[X0, Y1], [X1, Y1], [R, B], [L, B]], vgrad(c, B, Y1, p.far, p.fA, p.fB));
  for (let r = 0; r < 11; r++) { const f = i => B + (Y1 + 120 - B) * Math.pow(i / 11, 2.1), y0 = f(r), y1 = f(r + 1); for (let q = -9; q < 9; q++) if ((q + r) & 1) { const x = (q0, y) => vx + q0 * 62 * (y - vy) / (B - vy); poly(c, [[x(q, y0), y0], [x(q + 1, y0), y0], [x(q + 1, y1), y1], [x(q, y1), y1]], rgba(p.fB, .75)); } }
  c.fillStyle = vgrad(c, T, B, p.wallT, p.wallB); c.fillRect(L, T, R - L, B - T);
  c.fillStyle = p.trim; c.fillRect(L, T, R - L, 14); c.fillRect(L, B - 24, R - L, 24);
  c.fillStyle = p.arch; c.fill(P(`M430,${B}V820Q430,706 540,706Q650,706 650,820V${B}Z`)); c.strokeStyle = p.trim; c.lineWidth = 15; c.stroke(P(`M430,${B}V820Q430,706 540,706Q650,706 650,820V${B}`)); c.fillStyle = vgrad(c, 720, B, rgba(p.win2, .1), rgba(p.win2, .55)); c.fill(P(`M452,${B}V826Q452,728 540,728Q628,728 628,826V${B}Z`));
  c.fillStyle = p.win; c.beginPath(); c.arc(540, 566, 88, 0, 7); c.fill(); c.strokeStyle = p.trim; c.lineWidth = 14; c.stroke(); c.lineWidth = 7; for (let i = 0; i < 4; i++) { const a = i * .785; c.beginPath(); c.moveTo(540 - Math.cos(a) * 88, 566 - Math.sin(a) * 88); c.lineTo(540 + Math.cos(a) * 88, 566 + Math.sin(a) * 88); c.stroke(); } c.beginPath(); c.arc(540, 566, 32, 0, 7); c.fillStyle = p.win; c.fill(); c.stroke();
  for (const s of [-1, 1]) {
    const e = s < 0 ? L : R, o = s < 0 ? X0 : X1, at = k => lerp(o, e, k), top = k => lerp(T - (vy - T) * (Math.abs(o - e) / Math.abs(e - vx)), T, k), bot = k => lerp(B + (B - vy) * (Math.abs(o - e) / Math.abs(e - vx)), B, k);
    poly(c, [[o, top(0)], [e, T], [e, B], [o, bot(0)]], (() => { const g = c.createLinearGradient(o, 0, e, 0); g.addColorStop(0, p.side2); g.addColorStop(1, p.side); return g; })());
    const yy = (k, v) => lerp(top(k), bot(k), v);
    for (const [k0, k1] of [[.06, .4], [.5, .72], [.79, .92]]) {
      const pts = [], km = (k0 + k1) / 2; pts.push([at(k0), yy(k0, .74)]); for (let i = 0; i <= 14; i++) { const u = i / 14, k = lerp(k0, k1, u), v = .34 - Math.sin(u * Math.PI) * .12; pts.push([at(k), yy(k, v)]); } pts.push([at(k1), yy(k1, .74)]);
      if (s < 0) { poly(c, pts, vgrad(c, yy(km, .2), yy(km, .75), p.win, p.win2)); c.strokeStyle = p.trim; c.lineWidth = 16 * (1 - k0) + 5; c.stroke(); c.lineWidth *= .5; for (const u of [.33, .66]) { const k = lerp(k0, k1, u); c.beginPath(); c.moveTo(at(k), yy(k, .22)); c.lineTo(at(k), yy(k, .74)); c.stroke(); } for (const v of [.42, .58]) { c.beginPath(); c.moveTo(at(k0), yy(k0, v)); c.lineTo(at(k1), yy(k1, v)); c.stroke(); } }
      else { poly(c, pts, p.arch); c.strokeStyle = p.trim; c.lineWidth = 12 * (1 - k0) + 4; c.stroke(); }
    }
    for (const k of [.45, .755, .96]) { const w = 62 * (1 - k) + 12, x = at(k); c.fillStyle = (() => { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, p.side2); g.addColorStop(.4, p.trim); g.addColorStop(1, p.side2); return g; })(); c.fillRect(x - w / 2, top(k), w, bot(k) - top(k)); c.fillStyle = p.trim; c.fillRect(x - w * .8, bot(k) - w * .5, w * 1.6, w * .5); }
  }
  c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(26px)'; for (const [x, w, x2] of [[-120, 190, 260], [100, 110, 420], [210, 60, 470]]) poly(c, [[x, 620], [x + w, 560], [x2 + w * 2.6, 1560], [x2, 1500]], rgba(p.win2, .22)); c.fillStyle = rgrad(c, 540, 1150, 620, rgba(p.fog, .5), rgba(p.fog, 0)); c.fillRect(X0, 500, X1 - X0, 1300); c.restore();
  c.fillStyle = rgba(p.fog, p.wash * .4); c.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
}
Object.assign(SETS, {
  night(c) { hall(c, NIGHT); return { seed: 3 }; },
  day(c) { hall(c, DAY); return { seed: 4 }; },
  dawn(c) { hall(c, DAWN); return { seed: 5, keep: .45 }; },
  // blurred warm wall behind the visitors
  daywall(c) { c.fillStyle = vgrad(c, 0, H, '#C9713F', '#EBA85B', '#C57A45'); c.fillRect(-PAD, -PAD, 1400, 2240); for (const x of [120, 560, 980]) { c.fillStyle = '#FFE0A0'; c.fill(P(`M${x - 110},1150V560Q${x},380 ${x + 110},560V1150Z`)); } c.fillStyle = '#A65F38'; c.fillRect(-PAD, 1230, 1400, 1000); c.fillStyle = '#F0C080'; c.fillRect(-PAD, 1210, 1400, 30); return { seed: 6 }; },
  // round window: the battle arena, everything reads as silhouette
  rose(c) {
    c.fillStyle = vgrad(c, -PAD, H, '#091A27', '#133545', '#0B202C'); c.fillRect(-PAD, -PAD, 1400, 2240); c.fillStyle = rgrad(c, 540, 860, 1000, '#4FA3A8', '#1C5160', 'rgba(9,26,39,0)'); c.fillRect(-PAD, -PAD, 1400, 2240);
    c.fillStyle = '#0D2733'; for (const x of [-70, 1010]) c.fillRect(x, -PAD, 140, 2000); c.fillStyle = '#2B6470'; for (const x of [-70, 1130]) c.fillRect(x + (x < 0 ? 122 : -120), -PAD, 14, 2000);
    c.fillStyle = rgrad(c, 540, 860, 450, '#F2FFF4', '#D3F5E8', '#93D3CF'); c.beginPath(); c.arc(540, 860, 440, 0, 7); c.fill(); c.strokeStyle = '#123540'; c.lineWidth = 44; c.stroke(); c.lineWidth = 13; c.strokeStyle = '#2A6470'; for (let i = 0; i < 8; i++) { const a = i * .3927; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(540 + s * Math.cos(a) * 130, 860 + s * Math.sin(a) * 130); c.lineTo(540 + s * Math.cos(a) * 430, 860 + s * Math.sin(a) * 430); } c.stroke(); } c.beginPath(); c.arc(540, 860, 130, 0, 7); c.stroke(); c.beginPath(); c.arc(540, 860, 300, 0, 7); c.stroke();
    c.fillStyle = vgrad(c, 1440, H, '#3E828A', '#143744', '#0A1E2A'); c.fillRect(-PAD, 1440, 1400, 800); c.fillStyle = '#0D2935'; c.fillRect(-PAD, 1425, 1400, 24); c.save(); c.filter = 'blur(20px)'; c.fillStyle = 'rgba(190,240,228,.5)'; c.beginPath(); c.ellipse(540, 1590, 330, 90, 0, 0, 7); c.fill(); c.restore(); return { seed: 8, ang: .1 };
  },
  // top-down floor
  floor(c) { c.fillStyle = '#1E4955'; c.fillRect(-PAD, -PAD, 1400, 2240); for (let y = -1; y < 15; y++) for (let x = -1; x < 9; x++) { c.fillStyle = (x + y) & 1 ? '#173A46' : '#28606B'; c.fillRect(x * 180 - 90, y * 180 - 60, 174, 174); } c.save(); c.filter = 'blur(60px)'; c.fillStyle = 'rgba(140,215,212,.42)'; poly(c, [[-200, 200], [500, -200], [1300, 1200], [700, 1800]], 'rgba(140,215,212,.36)'); c.restore(); return { seed: 9, ang: .8 }; },
  // low angle floor, for boots and bucket
  low(c) { c.fillStyle = vgrad(c, 0, 1100, '#0D2735', '#1F4E5B', '#4C8F96'); c.fillRect(-PAD, -PAD, 1400, 1300); for (const x of [60, 420, 760, 1080]) { c.fillStyle = '#143A47'; c.fillRect(x - 50, -PAD, 100, 1260); c.fillStyle = '#3F7E87'; c.fillRect(x - 50, -PAD, 12, 1260); } c.fillStyle = vgrad(c, 1090, H, '#5AA2A6', '#24555F', '#102B38'); c.fillRect(-PAD, 1090, 1400, 1100); for (let i = 0; i < 9; i++) { const y = 1090 + Math.pow(i / 9, 2) * 1000; c.fillStyle = 'rgba(10,32,42,.55)'; c.fillRect(-PAD, y, 1400, 3 + i * 1.4); } for (let i = -9; i < 10; i++) { c.strokeStyle = 'rgba(10,32,42,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(540 + i * 60, 1090); c.lineTo(540 + i * 420, 2200); c.stroke(); } return { seed: 10, ang: 0 }; },
  // janitor's closet: the only warm room at night
  closet(c) {
    c.fillStyle = vgrad(c, -PAD, H, '#2A1C1E', '#5B3A2A', '#2B1D20'); c.fillRect(-PAD, -PAD, 1400, 2240); c.fillStyle = rgrad(c, 540, 420, 1000, '#E39A4A', '#8A5230', 'rgba(43,29,32,0)'); c.fillRect(-PAD, -PAD, 1400, 2240); for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(40,24,24,.35)'; c.fillRect(-PAD + i * 150, -PAD, 6, 2300); }
    c.fillStyle = '#3B2622'; c.fillRect(-PAD, 700, 1400, 40); c.fillRect(-PAD, 1010, 1400, 40); const R = RNG(5); for (const y of [700, 1010]) for (let x = -120; x < 1200;) { const w = 50 + R() * 70, h = 90 + R() * 130; c.fillStyle = ['#7A8F6A', '#A8573C', '#C79B4E', '#58727A', '#8B6B52'][(R() * 5) | 0]; c.fill(P(`M${x},${y}V${y - h * .7}Q${x},${y - h * .8} ${x + w * .3},${y - h * .85}V${y - h}H${x + w * .7}V${y - h * .85}Q${x + w},${y - h * .8} ${x + w},${y - h * .7}V${y}Z`)); c.fillStyle = 'rgba(240,226,190,.7)'; c.fillRect(x + 8, y - h * .5, w - 16, h * .25); x += w + 14 + R() * 60; }
    c.fillStyle = vgrad(c, 1420, H, '#8A5A36', '#3A2420'); c.fillRect(-PAD, 1420, 1400, 800); c.fillStyle = '#B87A45'; c.fillRect(-PAD, 1410, 1400, 26); return { seed: 11 };
  },
  // window, closed tight, curtains perfectly still
  window(c) {
    c.fillStyle = vgrad(c, 0, H, '#15323F', '#1E4854', '#112C38'); c.fillRect(-PAD, -PAD, 1400, 2240); c.fillStyle = '#285A66'; c.fillRect(150, 330, 780, 1130); c.fillStyle = vgrad(c, 380, 1400, '#1E4F74', '#5D9FB5', '#BFE6DA'); c.fillRect(200, 380, 680, 1020); const R = RNG(12); for (let i = 0; i < 40; i++) { c.fillStyle = '#EAFBF2'; c.fillRect(200 + R() * 680, 390 + R() * 520, 4, 4); } c.fillStyle = '#23566A'; let x = 200; while (x < 880) { const w = 50 + R() * 80, h = 90 + R() * 240; c.fillRect(x, 1400 - h, Math.min(w, 880 - x), h); c.fillStyle = '#1D4A5E'; x += w; } c.fillStyle = '#FFD98A'; for (let i = 0; i < 16; i++) c.fillRect(215 + R() * 640, 1250 + R() * 130, 9, 13);
    c.fillStyle = '#C9DAD0'; c.fillRect(528, 380, 24, 1020); c.fillRect(200, 860, 680, 34); c.strokeStyle = '#DCE8DC'; c.lineWidth = 30; c.strokeRect(195, 375, 690, 1030); c.fillStyle = '#E3EBDD'; c.fillRect(130, 1420, 820, 54); c.fillStyle = '#9FB8B3'; c.fillRect(130, 1474, 820, 18);
    for (const s of [0, 1]) for (let i = 0; i < 7; i++) { const x = s ? 1130 - i * 52 : -50 + i * 52; c.fillStyle = i & 1 ? '#7A2F3C' : '#983C46'; c.fill(P(`M${x - 34},230Q${x - 26},900 ${x - 40},1640H${x + 40}Q${x + 26},900 ${x + 34},230Z`)); } c.fillStyle = '#B58A3C'; c.fillRect(-PAD, 205, 1400, 28); return { seed: 13, ang: 1.5, keep: .5 };
  },
  // close wall + clock face
  clock(c) { c.fillStyle = rgrad(c, 540, 860, 1100, '#2E6A74', '#153946', '#0A1E2A'); c.fillRect(-PAD, -PAD, 1400, 2240); c.fillStyle = '#5B4030'; c.beginPath(); c.arc(540, 860, 384, 0, 7); c.fill(); c.fillStyle = '#8A6345'; c.beginPath(); c.arc(532, 850, 364, 0, 7); c.fill(); c.fillStyle = rgrad(c, 460, 760, 480, '#F6F2DD', '#CFD9C8', '#8FAFA9'); c.beginPath(); c.arc(540, 860, 322, 0, 7); c.fill(); c.strokeStyle = '#22333C'; for (let i = 0; i < 12; i++) { const a = i * .5236; c.lineWidth = i % 3 ? 9 : 20; c.beginPath(); c.moveTo(540 + Math.cos(a) * 292, 860 + Math.sin(a) * 292); c.lineTo(540 + Math.cos(a) * (i % 3 ? 262 : 244), 860 + Math.sin(a) * (i % 3 ? 262 : 244)); c.stroke(); } return { seed: 14 }; },
  // marble close-up for the plaque and the hand
  slab(c) { c.fillStyle = vgrad(c, 0, H, '#6F8E95', '#4B6B75', '#2C4853'); c.fillRect(-PAD, -PAD, 1400, 2240); c.fillStyle = '#9FB7B8'; c.fillRect(-PAD, 380, 1400, 60); c.fillStyle = '#35535E'; c.fillRect(-PAD, 440, 1400, 26); const R = RNG(15); c.strokeStyle = 'rgba(200,225,222,.35)'; for (let i = 0; i < 20; i++) { let x = R() * 1300 - 100, y = R() * H; c.lineWidth = 3 + R() * 8; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 7; j++) { x += 40 + R() * 60; y += (R() - .4) * 90; c.lineTo(x, y); } c.stroke(); } return { seed: 15 }; },
  slabday(c) { c.fillStyle = vgrad(c, 0, H, '#F2EBDA', '#DCD6C8', '#BFC2BA'); c.fillRect(-PAD, -PAD, 1400, 2240); c.fillStyle = '#FBF7EA'; c.fillRect(-PAD, 380, 1400, 60); c.fillStyle = '#A9B0AC'; c.fillRect(-PAD, 440, 1400, 26); const R = RNG(15); c.strokeStyle = 'rgba(150,165,168,.35)'; for (let i = 0; i < 20; i++) { let x = R() * 1300 - 100, y = R() * H; c.lineWidth = 3 + R() * 8; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 7; j++) { x += 40 + R() * 60; y += (R() - .4) * 90; c.lineTo(x, y); } c.stroke(); } return { seed: 16 }; },
  dark(c) { c.fillStyle = rgrad(c, 540, 900, 1200, '#1D4B58', '#0F2C39', '#08161F'); c.fillRect(-PAD, -PAD, 1400, 2240); return { seed: 17 }; },
});
