// ---------- the janitor (one rig for every shot, front to profile; ST switches him to marble) ----------
const J = { skin: '#DBAA88', skin2: '#B98163', suit: '#2F8C8C', suit2: '#1F6670', scarf: '#D8433F', scarf2: '#A32C35', glove: '#F5BE3B', glove2: '#CC8D24', boot: '#39414F', boot2: '#252B37', hair: '#5B616D', hair2: '#8B929E', lens: '#F4F2E4' };
function head(c, f, ol = 9) {
  const y = f.yaw || 0, sx = y * 44, ay = Math.abs(y);
  const ear = s => { if (ay > .75 && Math.sign(y) === s) return; const X = s * (116 - (Math.sign(y) === s ? ay * 26 : -ay * -20)) + y * (-14); shp(c, ell(X, 6, 32, 42, s * .15), J.skin, ol, [-6, -6, J.skin2]); line(c, `M${X + s * 6},-14 q${s * 14},18 ${-s * 2},34`, ol * .8, ST ? null : J.skin2); };
  ear(-1); ear(1);
  if (f.back) { shp(c, P('M-112,-30C-112,-130 -60,-150 0,-150C60,-150 112,-130 112,-30C118,40 108,118 40,132C10,138 -10,138 -40,132C-108,118 -118,40 -112,-30Z'), J.skin, ol, [-22, -10, J.skin2]); blobs(c, [[-92, -20, 38], [-60, 30, 40], [-10, 44, 44], [44, 36, 42], [88, -14, 38], [-96, -62, 28], [94, -58, 28], [0, 6, 36]], J.hair, J.hair2, ol); return; }
  shp(c, P('M-112,-30C-112,-126 -62,-148 0,-148C62,-148 112,-126 112,-30C114,36 98,106 48,130C16,143 -16,143 -48,130C-98,106 -114,36 -112,-30Z'), J.skin, ol, [-20, -8, J.skin2]);
  blobs(c, [[-108 - y * 10, -40, 30], [-98 - y * 10, -78, 28], [-116 - y * 6, -4, 20]].concat(ay > .75 && y < 0 ? [] : []), J.hair, J.hair2, ol); blobs(c, [[108 - y * 10, -40, 30], [98 - y * 10, -78, 28], [116 - y * 6, -4, 20]], J.hair, J.hair2, ol);
  blobs(c, [[-22 + sx * .3, -150, 20], [8 + sx * .3, -166, 24], [34 + sx * .3, -148, 17]], J.hair, J.hair2, ol);
  c.save(); c.translate(sx, (f.py || 0) * 14);
  const lid = f.lid === undefined ? .42 : f.lid, lx = (f.lx || 0) * 21, ly = (f.ly || 0) * 20, br = f.brow || 0, bt = f.bt || 0;
  line(c, 'M-34,-116q34,-9 68,0', ol * .5, ST ? null : J.skin2); 
  for (const s of [-1, 1]) {
    const q = Math.sign(y) === s ? 1 - ay * .3 : 1, X = s * 55 * (1 - ay * .12), r = 47, keep = ST; if (f.live) ST = 0; c.save(); c.translate(X, -16); c.scale(q, 1);
    const L = ell(0, 0, r, r); c.fillStyle = K(J.lens); c.fill(L); c.save(); c.clip(L);
    if (f.glare) { c.fillStyle = K('#BFEDEE'); c.fillRect(-60, -60, 120, 120); c.fillStyle = K('#FFFFFF'); poly(c, [[-40, 60], [0, -60], [26, -60], [-14, 60]]); c.fill(); if (f.refl) f.refl(c, s); }
    else {
      c.fillStyle = K('#1B2430'); c.beginPath(); c.arc(lx - s * 4, ly + 4, f.pupil || 15, 0, 7); c.fill(); if (!ST) { c.fillStyle = '#fff'; c.beginPath(); c.arc(lx - s * 4 + 5, ly - 1, (f.pupil || 15) * .32, 0, 7); c.fill(); }
      const yy = -r + lid * r * 2; c.fillStyle = f.live ? '#9DACAB' : K(J.skin2); poly(c, [[-60, -70], [60, -70], [60, yy - s * bt * 14], [-60, yy + s * bt * 14]]); c.fill(); line(c, `M-60,${yy + s * bt * 14}L60,${yy - s * bt * 14}`, ol * .7);
      if (!ST) { c.fillStyle = 'rgba(255,255,255,.28)'; poly(c, [[-46, 26], [4, -52], [22, -52], [-28, 40]]); c.fill(); }
    }
    c.restore(); c.lineWidth = ol * 1.35; c.strokeStyle = inkC(); c.stroke(L); c.restore(); ST = keep;
    const by = -92 - br * 14; c.save(); c.translate(X, by); c.rotate(-s * bt * .35); shp(c, P('M-38,-5Q-4,-21 36,-9Q44,-1 36,5Q0,-6 -34,8Q-44,4 -38,-5Z'), J.hair, ol * .8); c.restore();
    if (lid > .3) line(c, `M${X - 20},43q20,10 40,1`, ol * .45, ST ? null : J.skin2);
  }
  line(c, 'M-10,-20q10,-9 20,0', ol * 1.2);
  shp(c, P(`M-11,8C-14,26 -29,33 -27,49C-24,66 24,66 27,49C29,33 14,26 11,8`), J.skin, ol, [-6, -6, J.skin2]); if (!ST) { c.fillStyle = 'rgba(216,96,72,.17)'; for (const q of [-1, 1]) { if (q * y > .3) continue; c.beginPath(); c.ellipse(q * 70, 64, 24, 15, 0, 0, 7); c.fill(); } }
  const m = f.mouth || 'flat'; if (m === 'flat') line(c, 'M-30,104q30,-7 60,0', ol * .9); if (m === 'sad') line(c, 'M-28,110q28,-20 56,0', ol * .9); if (m === 'smile') line(c, 'M-34,98q34,22 68,0', ol * .9); if (m === 'o') shp(c, ell(0, 106, 15, 19), '#4A2028', ol * .8);
  if (m === 'grit') { shp(c, P('M-40,92Q0,82 40,92Q46,108 38,120Q0,112 -38,120Q-46,108 -40,92Z'), '#F4F0E2', ol * .8); line(c, 'M-20,88V116M0,86V114M20,88V116', ol * .5); }
  if (f.sweat) { shp(c, P('M92,-70q18,28 0,38q-18,-10 0,-38Z'), '#BFEFF2', ol * .6); }
  c.restore();
}
// hand: local +y runs along the forearm. fist: local x runs along the tool handle.
function glove(c, x, y, a, ol, fist = 0, side = 1, k = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k);
  if (fist) { shp(c, P('M-34,-18Q-36,-31 -22,-32H22Q36,-31 36,-16V14Q36,31 20,32H-22Q-36,31 -35,14Z'), J.glove, ol, [-7, -7, J.glove2]); line(c, 'M-16,4V30M1,2V31M18,4V30', ol * .7); shp(c, P('M-30,-26Q-6,-34 14,-22Q25,-12 12,-5Q-8,-10 -28,-4Q-38,-14 -30,-26Z'), J.glove, ol * .8); }
  else { c.scale(side, 1);
    shp(c, P('M-25,-14Q-33,16 -29,34Q-27,64 -17,73Q-9,79 -3,72Q5,82 13,72Q22,75 25,58Q32,30 25,-14Z'), J.glove, ol, [-7, -5, J.glove2]); line(c, 'M-4,46V70M12,46V69', ol * .65);
    shp(c, P('M-24,-10Q-44,8 -45,30Q-44,48 -32,46Q-23,42 -21,26Q-14,14 -13,2Z'), J.glove, ol * .85); shp(c, P('M-20,-10Q-14,10 -21,24L-26,8Z'), J.glove, 0); }
  c.restore();
}
function cuff(c, e, h, w, ol, back) { const an = Math.atan2(h[1] - e[1], h[0] - e[0]) - Math.PI / 2; c.save(); c.translate(h[0], h[1]); c.rotate(an); c.translate(0, back); shp(c, P(`M${-w},-15Q0,-9 ${w},-15L${w + 2},9Q0,16 ${-w - 2},9Z`), J.glove, ol * .9, [-7, -2, J.glove2]); c.restore(); }
function mop(c, x, y, a, ol = 9, o = {}) {                      // pivot = grip; +y points to the mop head
  const up = o.up || 230, dn = o.dn || 400, w = o.sw || 0; c.save(); c.translate(x, y); c.rotate(a); if (!o.headOnly) limb(c, [0, -up], [0, 0], [0, dn], 17, '#C98F5A', '#9A6238', ol);
  if (!o.stick) { const n = 9, S = []; for (let i = 0; i < n; i++) { const k = (i / (n - 1) - .5) * 2; S.push([[k * 38, dn + 12], [k * 72 + w * 24, dn + 60], [k * 82 + w * 78, dn + 124 - Math.abs(k) * 20 + Math.sin(i * 2.1) * 10]]); } for (const q of S) limb(c, q[0], q[1], q[2], 30, '#E9E4D2', null, ol); S.forEach((q, i) => { limb(c, q[0], q[1], q[2], 26, i % 2 ? '#EFEADA' : '#D3CCB6', null, 0); }); shp(c, P(`M-48,${dn - 16}H48V${dn + 24}H-48Z`), '#D8433F', ol, [-10, -8, '#A32C35']); }
  c.restore();
}
const ARM = [134, 124], LEG = [128, 126];
function janitor(c, p) {
  const s = p.s || 1, ol = (5.2 + 2.5 * s) / s, crouch = p.crouch || 0, lean = p.lean || 0, y = p.yaw || 0, ay = Math.abs(y); c.save(); c.translate(p.x, p.y); c.scale(s * (p.flip ? -1 : 1), s); if (p.rot) { c.translate(0, -420); c.rotate(p.rot); c.translate(0, 420); }
  const hip = [p.hx || 0, -304 + crouch], sh = [hip[0] + lean * 250, hip[1] - 282 + Math.abs(lean) * 50], nw = 1 - ay * .16;                      // nw: the chest narrows as he turns
  const su = p.shrug || 0, sL = [sh[0] - 82 * nw, sh[1] + 34 - su * 20], sR = [sh[0] + 82 * nw, sh[1] + 34 - su * 20], fL = p.fL || [-46, 0], fR = p.fR || [46, 0], M = p.mop; let ga = 0;
  let hL = p.aL ? [sL[0] + p.aL[0], sL[1] + p.aL[1]] : [sL[0] - 26, sL[1] + 246], hR = p.aR ? [sR[0] + p.aR[0], sR[1] + p.aR[1]] : [sR[0] + 26, sR[1] + 246];
  if (M) { const at = d => [M.x - Math.sin(M.a) * d, M.y + Math.cos(M.a) * d]; if (M.g1 !== undefined) hL = at(M.g1); if (M.g2 !== undefined) hR = at(M.g2); ga = M.a; }
  const leg = (h, f, k, sd) => {
    const an = [f[0], f[1] - 66], e = bones(h, an, LEG[0], LEG[1], k); tube(c, h, e, an, [92, 74, 66], J.suit, J.suit2, ol, sd, { nocap: 1, inner: 0 });
    c.save(); c.translate(f[0], f[1]); c.rotate(f[2] || 0); const d = p.fd === undefined ? (ay > .2 ? Math.sign(y) * Math.min(1, ay * 2) : sd * .3) : p.fd;
    shp(c, P(`M-36,-82H36V-44Q${40 + d * 42},-36 ${42 + d * 40},-8Q${42 + d * 40},4 34,4H-34Q${-42 + d * 40},4 ${-42 + d * 40},-8Q${-40 + d * 42},-36 -36,-44Z`), J.boot, ol, [-9, -7, J.boot2]); line(c, `M${-40 + d * 38},-10H${40 + d * 38}`, ol * .6); shp(c, P('M-41,-92H41V-70H-41Z'), J.suit, ol * .9, [-8, 0, J.suit2]); c.restore();
  };
  const arm = (a, h, k, sd, grip) => {
    const e = bones(a, h, ARM[0], ARM[1], k), fa = Math.atan2(h[1] - e[1], h[0] - e[0]), hold = grip ? 26 : 8, wr = [h[0] - Math.cos(fa) * hold, h[1] - Math.sin(fa) * hold];
    tube(c, a, e, wr, [66, 56, 48], J.suit, J.suit2, ol, sd, { wrap: p.back ? .9 : 1.15 }); const bend = Math.abs(Math.sin(fa - Math.atan2(e[1] - a[1], e[0] - a[0]))); if (bend > .55 && s > .5) { const ux = Math.cos(fa), uy = Math.sin(fa); line(c, `M${e[0] + ux * 10 - uy * 6 * sd},${e[1] + uy * 10 + ux * 6 * sd}q${ux * 12},${uy * 12} ${ux * 24 + uy * 5 * sd},${uy * 24 - ux * 5 * sd}`, ol * .6); }
    if (p.bare) shp(c, ell(h[0], h[1], 30, 32), J.skin, ol, [-8, -6, J.skin2]); else if (grip) { glove(c, h[0], h[1], ga + 1.5708, ol, 1); cuff(c, e, wr, 27, ol, -6); } else { glove(c, h[0], h[1], fa - Math.PI / 2, ol, 0, -sd, 1.1); cuff(c, e, h, 28, ol, -8); }
  };
  const a1 = () => arm(sL, hL, p.eL === undefined ? 1 : p.eL, -1, M && M.g1 !== undefined), a2 = () => { if (p.gripR !== undefined) ga = p.gripR - Math.PI / 2; arm(sR, hR, p.eR === undefined ? -1 : p.eR, 1, p.gripR !== undefined || (M && M.g2 !== undefined)); }, farL = y < -.3, farR = y > .3;   // turning right brings the screen-left shoulder towards us
  if (farR) a2(); else if (farL) a1();
  leg([hip[0] - 40 * nw, hip[1] + 10], fL, p.kL === undefined ? .5 : p.kL, -1); leg([hip[0] + 40 * nw, hip[1] + 10], fR, p.kR === undefined ? -.5 : p.kR, 1);
  // torso: sloped shoulders -> chest -> belt -> hips, one clean contour
  const X = v => sh[0] + v * nw, Hx = v => hip[0] + v * nw, wy = lerp(sh[1], hip[1], .74), wx = lerp(sh[0], hip[0], .74), sy = sh[1] - su * 16;
  c.save(); shp(c, P(`M${X(-40)},${sh[1] - 8}C${X(-62)},${sy} ${X(-92)},${sy + 2} ${X(-108)},${sy + 30}C${X(-106)},${sh[1] + 100} ${wx - 90 * nw},${wy - 40} ${wx - 84 * nw},${wy}C${Hx(-92)},${hip[1] - 20} ${Hx(-90)},${hip[1] + 20} ${Hx(-84)},${hip[1] + 44}Q${hip[0]},${hip[1] + 62} ${Hx(84)},${hip[1] + 44}C${Hx(90)},${hip[1] + 20} ${Hx(92)},${hip[1] - 20} ${wx + 84 * nw},${wy}C${wx + 90 * nw},${wy - 40} ${X(106)},${sh[1] + 100} ${X(108)},${sy + 30}C${X(92)},${sy + 2} ${X(62)},${sy} ${X(40)},${sh[1] - 8}Z`), J.suit, ol, [-24, -3, J.suit2]);
  const cx = sh[0] + y * 34, hx = hip[0] + y * 30; if (!p.back) { line(c, `M${cx},${sh[1] + 50}Q${(cx + hx) / 2 + y * 14},${(sh[1] + wy) / 2} ${wx + y * 32},${wy - 14}M${wx + y * 32},${wy + 16}L${hx},${hip[1] + 50}`, ol * .65); shp(c, P(`M${cx - 72},${sh[1] + 96}h48v26h-48Z`), '#EFE9D6', ol * .65); line(c, `M${cx - 63},${sh[1] + 109}h30`, ol * .55, '#D8433F'); shp(c, P(`M${cx + 24},${sh[1] + 94}h46v40q-23,12 -46,0Z`), J.suit, ol * .65); }
  else line(c, `M${sh[0]},${sh[1] + 36}L${wx},${wy - 14}`, ol * .5);
  shp(c, P(`M${wx - 87 * nw},${wy - 15}Q${wx},${wy + 1} ${wx + 87 * nw},${wy - 15}L${wx + 88 * nw},${wy + 13}Q${wx},${wy + 29} ${wx - 88 * nw},${wy + 13}Z`), '#2A3342', ol * .8); if (!p.back) shp(c, P(`M${wx + y * 32 - 17},${wy - 8}h34v26h-34Z`), '#D9B24C', ol * .6);
  { const kx = wx + 58 * nw, ky = wy + 14, w = p.keys || 0; c.save(); c.translate(kx, ky); c.rotate(w); c.lineWidth = 6; c.strokeStyle = K('#D9B24C'); c.beginPath(); c.arc(0, 15, 13, 0, 7); c.stroke(); for (const q of [-.35, .05, .42]) { c.save(); c.translate(0, 24); c.rotate(q); shp(c, P('M-5,0H5V32H13V39H-5Z'), '#D9B24C', ol * .4); c.restore(); } c.restore(); } c.restore();
  if (M && M.under) mop(c, M.x, M.y, M.a, ol, M);
  if (!farL) { if (p.back || !(M && M.g1 !== undefined)) a1(); } if (!farR) { if (p.back || !(M && M.g2 !== undefined)) a2(); }          // relaxed arms sit under the collar
  c.save(); c.translate(sh[0] + lean * 30 + (p.hdx || 0) + y * 12, sh[1] - 118 + (p.hdy || 0)); c.rotate((p.tilt || 0) + lean * .25);
  shp(c, P('M-34,70H34V136H-34Z'), J.skin2, ol); c.scale(.9, .9); head(c, Object.assign({ yaw: y, back: p.back }, p.face), ol / .9); c.restore();
  c.save(); c.translate(sh[0] + y * 12, sh[1] + 4); c.scale(nw, 1); if (!p.back) { shp(c, P('M-8,34L-34,84L0,72L16,92L20,38Z'), J.scarf, ol, [-7, -5, J.scarf2]); } shp(c, P('M-64,-12Q0,22 64,-12Q76,10 58,20Q0,52 -58,20Q-76,10 -64,-12Z'), J.scarf, ol, [-10, -8, J.scarf2]); if (!p.back) shp(c, ell(5, 34, 17, 14), J.scarf, ol); c.restore();
  if (M && !M.under) mop(c, M.x, M.y, M.a, ol, M);
  if (M && !p.back) { if (!farL && M.g1 !== undefined) a1(); if (!farR && M.g2 !== undefined) a2(); const fist = h => glove(c, h[0], h[1], M.a + 1.5708, ol, 1); if (farL && M.g1 !== undefined) fist(hL); if (farR && M.g2 !== undefined) { fist(hR); if (M.g1 !== undefined) a1(); } }
  c.restore();
}
// ---------- statues: always marble, soft outline, blank eyes ----------
const S0 = '#C9D3D2', S1 = '#9FB0B4', S2 = '#E8EDE6';
function sface(c, p, r, eyes) { const y = p.yaw || 0; c.save(); c.translate(y * r * .62, 0);
  if (eyes) for (const s of [-1, 1]) eye(c, s * r * .38, -4, r * .17, eyes);
  else if (p.open) for (const s of [-1, 1]) { const q = Math.sign(y) === s ? 1 - Math.abs(y) * .35 : 1; shp(c, ell(s * r * .4 * (q + 1) / 2, -4, r * .25 * q, r * .2 * p.open), '#FFFFFF', 5); c.fillStyle = '#42565F'; c.beginPath(); c.arc(s * r * .4 * (q + 1) / 2 + y * r * .1, -2, r * .085 * p.open, 0, 7); c.fill(); }
  else line(c, `M${-r * .58},-6q${r * .2},${r * .2} ${r * .4},0M${r * .18},-6q${r * .2},${r * .2} ${r * .4},0`, 6);
  if (!eyes) line(c, `M${-r * .6},${-r * .34}q${r * .2},${-r * .14} ${r * .42},0M${r * .18},${-r * .34}q${r * .2},${-r * .14} ${r * .42},0`, 5); line(c, `M0,-4q${r * (.14 + y * .22)},${r * .36} ${-r * .06},${r * .4}`, 6); line(c, `M${-r * .2},${r * .62}q${r * .2},${r * .07} ${r * .4},0`, 5); c.restore(); }
const STAT = {
  queen(c, p) {
    shp(c, P('M-170,0C-150,-180 -76,-360 -72,-520L72,-520C76,-360 160,-180 176,0Z'), S0, 6, [-40, 0, S1]); line(c, 'M-60,-470Q-70,-220 -110,-14M-14,-480Q-20,-240 -34,-10M34,-480Q50,-240 58,-10M66,-430Q100,-200 128,-14', 6, '#93A6AB');
    shp(c, P('M-72,-505C-92,-590 -124,-640 -100,-700Q0,-740 100,-700C124,-640 92,-590 72,-505Q0,-480 -72,-505Z'), S0, 6, [-26, 0, S1]); line(c, 'M-74,-520Q0,-494 74,-520', 9, '#93A6AB');
    tube(c, [-94, -664], [-112, -620], [-120, -572], [58, 52, 48], S0, S1, 6, -1); shp(c, P('M-158,-574l16,20l14,-14l12,20l14,-22Z'), S1, 4);
    const h = p.aR || [70, 250], a = [96, -668], b = [a[0] + h[0], a[1] + h[1]]; tube(c, a, bones(a, b, 140, 128, p.eR || -1), b, [58, 46, 36], S0, S1, 6, 1); stoneHand(c, a, b, 128, 140, p.eR || -1, .8);
    c.save(); c.translate((p.hdx || 0), -716); c.rotate(p.tilt || 0); shp(c, P('M-26,-40H26V26H-26Z'), S1, 5); c.translate(0, -108); blobs(c, [[-62, -10, 34], [62, -10, 34], [-52, 40, 26], [52, 40, 26], [-34, -58, 38], [34, -58, 38]], S0, S2, 6); shp(c, P('M-62,-30Q-66,66 0,92Q66,66 62,-30Q40,-74 0,-74Q-40,-74 -62,-30Z'), S0, 6, [-16, 0, S1]); sface(c, p, 66, p.eyes); shp(c, P('M-78,-62L-92,-142L-46,-104L0,-164L46,-104L92,-142L78,-62Q0,-92 -78,-62Z'), S2, 6, [-12, -4, S1]); c.restore();
  },
  soldier(c, p) {
    const fL = p.fL || [-80, 0], fR = p.fR || [80, 0]; for (const [h, f, k] of [[[-62, -400], fL, .5], [[62, -400], fR, -.5]]) { tube(c, h, bones(h, [f[0], f[1] - 60], 172, 172, k), [f[0], f[1] - 60], [122, 92, 78], S0, S1, 6, Math.sign(h[0]), { nocap: 1, inner: 0 }); shp(c, P(`M${f[0] - 58},${f[1]}V${f[1] - 74}H${f[0] + 52}Q${f[0] + 80},${f[1] - 40} ${f[0] + 78},${f[1]}Z`), S0, 6, [-14, -6, S1]); }
    const arm = (a, h, k) => { const b = [a[0] + h[0], a[1] + h[1]]; tube(c, a, bones(a, b, 160, 150, k), b, [118, 98, 78], S0, S1, 6, Math.sign(a[0])); shp(c, P(`M${b[0] - 56},${b[1] - 40}Q${b[0]},${b[1] - 66} ${b[0] + 56},${b[1] - 40}Q${b[0] + 70},${b[1] + 30} ${b[0] + 30},${b[1] + 56}H${b[0] - 34}Q${b[0] - 70},${b[1] + 30} ${b[0] - 56},${b[1] - 40}Z`), S0, 6, [-16, -8, S1]); line(c, `M${b[0] - 20},${b[1] + 8}v38M${b[0] + 6},${b[1] + 8}v38M${b[0] + 30},${b[1] + 6}v32`, 5, '#93A6AB'); };
    arm([-150, -740], p.aL || [-50, 300], p.eL || 1);
    shp(c, P('M-128,-470H128L160,-300L96,-322L60,-286L0,-316L-60,-286L-96,-322L-160,-300Z'), S1, 6); shp(c, P('M-130,-450C-150,-600 -210,-700 -170,-800Q0,-860 170,-800C210,-700 150,-600 130,-450Q0,-410 -130,-450Z'), S0, 6, [-46, 0, S1]); line(c, 'M0,-790V-560M-110,-660Q-50,-620 0,-652Q50,-620 110,-660M-70,-560H70', 7, '#93A6AB');
    c.save(); c.translate(p.hdx || 0, -836); c.rotate(p.tilt || 0); shp(c, P('M-44,-20H44V30H-44Z'), S1, 5); c.translate(0, -100); const y = p.yaw || 0; shp(c, P(`M${-10 + y * 20},-90C-60,-190 40,-230 ${60 - y * 60},-150C100,-110 96,-60 84,-30L${20 + y * 10},-80Z`), S1, 6); shp(c, P('M-88,60V-30Q-84,-110 0,-114Q84,-110 88,-30V60L40,92H-40Z'), S0, 6, [-22, 0, S1]); c.save(); c.translate(y * 34, 0); c.fillStyle = '#23343D'; c.fill(P('M-62,-34H62V2H16V74H-16V2H-62Z')); if (p.eyes) for (const s of [-1, 1]) eye(c, s * 34, -16, 14, p.eyes); c.restore(); c.restore();
    arm([150, -740], p.aR || [50, 300], p.eR || -1);
  },
  scholar(c, p) {
    shp(c, P('M-140,0C-150,-240 -140,-470 -116,-640Q0,-700 116,-640C140,-470 150,-240 140,0Z'), S0, 6, [-40, 0, S1]); line(c, 'M-90,-560Q-40,-300 -84,-10M-30,-440Q0,-240 -14,-10M60,-480Q30,-240 60,-10M100,-600Q-20,-470 -110,-470', 7, '#93A6AB');
    const h = p.aR || [-60, 190], a = [100, -610], b = [a[0] + h[0], a[1] + h[1]], hl = p.aL || [70, 210], a2 = [-100, -610], b2 = [a2[0] + hl[0], a2[1] + hl[1]]; tube(c, a2, bones(a2, b2, 130, 120, p.eL || 1), b2, [78, 68, 62], S0, S1, 6, -1); tube(c, a, bones(a, b, 130, 120, p.eR || -1), b, [78, 68, 62], S0, S1, 6, 1); stoneHand(c, a, b, 120, 130, p.eR || -1, .8); stoneHand(c, a2, b2, 120, 130, p.eL || 1, .8);
    if (!p.nobook) shp(c, P('M-62,-452L0,-430L62,-452V-368L0,-344L-62,-368Z'), S2, 6, [-10, -4, S1]);
    c.save(); c.translate(p.hdx || 0, -668); c.rotate(p.tilt || 0); c.translate(0, -84); shp(c, P('M-70,-20Q-70,-104 0,-106Q70,-104 70,-20V30H-70Z'), S0, 6, [-18, 0, S1]); shp(c, P(`M-72,0Q-84,130 ${-10 + (p.yaw || 0) * 20},190Q84,130 72,0Q40,40 0,34Q-40,40 -72,0Z`), S1, 6); line(c, 'M-30,60Q-30,110 -8,150M26,60Q30,110 6,150', 5, '#7F939B'); c.translate(0, -26); sface(c, p, 62, p.eyes); c.restore();
  },
  girl(c, p) {
    for (const x of [-30, 30]) limb(c, [x, -130], [x, -80], [x, -24], 34, S0, S1, 5); shp(c, P('M-120,-110C-90,-200 -60,-270 -52,-330H52C60,-270 90,-200 120,-110Q0,-76 -120,-110Z'), S0, 6, [-26, 0, S1]); line(c, 'M-34,-290Q-44,-190 -62,-112M16,-290Q22,-190 30,-104', 5, '#93A6AB');
    const h = p.aR || [70, -30], a = [48, -312], b = [a[0] + h[0], a[1] + h[1]]; limb(c, [-48, -312], [-84, -250], [-76, -196], 32, S0, S1, 5); limb(c, a, ik(a, b, 160, -1), b, 32, S0, S1, 5);
    c.save(); c.translate(b[0] + 4, b[1] - 30); if (!p.nobird) { shp(c, P('M-60,-26L-22,-14Q-6,-22 8,-20Q8,-52 36,-52Q58,-50 58,-30L76,-24L56,-16Q52,26 8,28Q-26,28 -36,2Z'), S2, 5, [-8, -6, S1]); c.fillStyle = '#6F838B'; c.beginPath(); c.arc(42, -32, 4, 0, 7); c.fill(); } c.restore();
    c.save(); c.translate(p.hdx || 0, -336); c.rotate(p.tilt || 0); c.translate(0, -78); blobs(c, [[-84, 26, 26], [84, 26, 26], [-60, -30, 40], [60, -30, 40], [0, -58, 48]], S0, S2, 5); shp(c, ell(0, 8, 70, 72), S0, 6, [-16, 0, S1]); c.translate(0, 8); sface(c, p, 64, p.eyes); c.restore();
  },
};
function stoneHand(c, a, b, l2, l1, k, s) { const e = bones(a, b, l1, l2, k); c.save(); c.translate(b[0], b[1]); c.rotate(Math.atan2(b[1] - e[1], b[0] - e[0]) - Math.PI / 2); c.scale(s, s); shp(c, P('M-22,-12Q-30,16 -26,34Q-24,62 -14,70Q-6,76 0,68Q8,78 14,68Q22,70 23,54Q28,26 22,-12Z'), S0, 6, [-6, -4, S1]); line(c, 'M-3,44V66M11,44V66', 4, '#7F939B'); shp(c, P('M-22,-8Q-40,10 -39,30Q-36,44 -28,40Q-20,28 -12,4Z'), S0, 5); c.restore(); }
function statue(c, type, p) { const o = ST; ST = 1; c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0); const s = p.s || 1; c.scale(s * (p.flip ? -1 : 1), s); STAT[type](c, p); c.restore(); ST = o; }
function plinth(c, x, y, w = 330, h = 210, s = 1, plaque) { const o = ST; ST = 1; c.save(); c.translate(x, y); c.scale(s, s); shp(c, P(`M${-w / 2},0V${h - 40}H${w / 2}V0Z`), '#8FA0A3', 5, [-w * .3, 0, '#5E757C']); shp(c, P(`M${-w / 2 - 26},${h - 44}H${w / 2 + 26}V${h}H${-w / 2 - 26}Z`), '#A8B6B6', 5, [-w * .3, 0, '#6C828A']); shp(c, P(`M${-w / 2 - 22},-34H${w / 2 + 22}V6H${-w / 2 - 22}Z`), '#C5CFCC', 5, [-w * .3, 0, '#83979C']); ST = 0; if (plaque) { shp(c, P(`M-74,54H74V${116}H-74Z`), '#B58A3C', 4, [-10, -6, '#86622A']); if (plaque === 2) { c.fillStyle = '#3B2A12'; c.font = '800 21px Outfit'; c.textAlign = 'center'; c.fillText('THE NIGHT', 0, 81); c.fillText('JANITOR', 0, 104); } } c.restore(); ST = o; }
// ---------- visitors (daylight close-ups) ----------
function kid(c, p) {
  c.save(); c.translate(p.x, p.y); c.scale(p.s || 1, p.s || 1); const ol = 9, k = p.kind;
  const [skin, sk2, hair, top, top2] = k === 0 ? ['#F0C39E', '#D69B77', '#B5532F', '#F2C230', '#CE9820'] : ['#9C6A4B', '#7B4E38', '#2A2230', '#5E7CC9', '#435CA0'];
  shp(c, P('M-38,140H38V196H-38Z'), sk2, ol); shp(c, P('M-44,176C-84,184 -112,190 -122,226C-124,400 -120,700 -122,1100H122C120,700 124,400 122,226C112,190 84,184 44,176Q0,204 -44,176Z'), top, ol, [-22, 0, top2]); const arms = () => { tube(c, [-92, 228], [-118, 390], [-104, 560], [70, 60, 54], top, top2, ol, -1); if (!p.phone) tube(c, [92, 228], [118, 390], [104, 560], [70, 60, 54], top, top2, ol, 1); };
  if (k === 0) line(c, 'M0,206V1100', ol * .8); else { shp(c, P('M-36,178L-34,1100H-62L-62,188Z'), '#E8E1CC', ol * .7); shp(c, P('M36,178L34,1100H62L62,188Z'), '#E8E1CC', ol * .7); }
  arms(); if (k === 0) blobs(c, [[-150, -40, 58], [150, -40, 58]], hair, '#DD7B4C', ol); c.save(); c.translate(0, 0); c.rotate(p.tilt || 0);
  shp(c, ell(-142, 20, 26, 34), skin, ol); shp(c, ell(142, 20, 26, 34), skin, ol); shp(c, P('M-138,0C-140,-130 -60,-160 0,-160C60,-160 140,-130 138,0C138,110 70,160 0,160C-70,160 -138,110 -138,0Z'), skin, ol, [-22, -8, sk2]);
  if (k === 0) shp(c, P('M-140,-10C-146,-150 -60,-182 0,-180C60,-182 146,-150 140,-10C120,-80 60,-104 10,-92C-30,-120 -110,-70 -140,-10Z'), hair, ol, [-20, -6, '#8C3D22']); else shp(c, P('M-146,-20C-150,-150 -70,-190 0,-188C80,-190 150,-150 146,-30L196,-24Q200,-6 176,-4L60,-60Q-60,-74 -146,-20Z'), '#D8433F', ol, [-20, -6, '#A32C35']);
  const b = p.blink ? 1 : 0; for (const s of [-1, 1]) { if (b) line(c, `M${s * 58 - 34},10q34,18 68,0`, ol); else { shp(c, ell(s * 58, 6, 40, 46), '#FFFDF4', ol * .9); c.fillStyle = INK; c.beginPath(); c.arc(s * 58 + (p.lx || 0) * 14, 8 + (p.ly || 0) * 14, 20, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 58 + (p.lx || 0) * 14 + 7, 0 + (p.ly || 0) * 14, 6.5, 0, 7); c.fill(); } }
  line(c, 'M-8,48q10,12 18,2', ol * .8); shp(c, P('M-58,82Q0,104 58,78Q50,136 4,138Q-46,136 -58,82Z'), '#6B1F2B', ol, 0); c.fillStyle = '#FFFDF4'; c.fill(P('M-48,88Q0,106 48,86L44,102Q0,116 -42,104Z')); c.restore();
  if (p.phone) { const [a, d] = p.phone; const w = [a + 40, d + 132]; tube(c, [92, 228], [176, 388], w, [70, 64, 52], top, top2, ol, 1); c.save(); c.translate(a, d); c.rotate(-.06);
    shp(c, P('M2,128Q-6,80 6,50H70Q92,60 84,96L70,136Q36,150 2,128Z'), skin, ol, [-8, -4, sk2]); shp(c, P('M-62,-104H62V84H-62Z'), '#2A3342', ol, [-10, -6, '#1B2230']); shp(c, ell(-34, -76, 14, 14), '#7FA5B8', ol * .6); shp(c, ell(30, -78, 8, 8), '#FFF3C4', ol * .5);
    for (const [y, l] of [[58, 34], [32, 44], [6, 46], [-20, 38]]) shp(c, P(`M74,${y - 14}H${74 - l}Q${58 - l},${y} ${74 - l},${y + 14}H74Q86,${y} 74,${y - 14}Z`), skin, ol * .8, [-3, -4, sk2]); c.restore(); }
  c.restore();
}

// ---------- open hand, palm to camera, wrist at (0, 226) ----------
function openHand(c) {
      const fin = (x0, y0, x1, y1, w0, w1) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), q = new Path2D(); q.moveTo(x0 - nx * w0, y0 - ny * w0); q.quadraticCurveTo((x0 + x1) / 2 - nx * w0 * 1.02, (y0 + y1) / 2 - ny * w0 * 1.02, x1 - nx * w1, y1 - ny * w1); q.arc(x1, y1, w1, a - Math.PI / 2, a + Math.PI / 2); q.quadraticCurveTo((x0 + x1) / 2 + nx * w0 * 1.02, (y0 + y1) / 2 + ny * w0 * 1.02, x0 + nx * w0, y0 + ny * w0); shp(c, q, J.skin, 12, [-15, -4, J.skin2]); };
      shp(c, P('M-96,150C-168,118 -232,30 -262,-62C-276,-112 -226,-138 -200,-100C-182,-66 -160,-30 -118,-14Z'), J.skin, 12, [-14, -8, J.skin2]);
      fin(-104, -120, -150, -330, 37, 29); fin(-36, -130, -52, -404, 39, 31); fin(38, -130, 46, -388, 39, 31); fin(106, -110, 132, -296, 34, 26);
      shp(c, P('M-84,226C-88,170 -146,110 -144,10C-144,-60 -146,-110 -140,-150C-90,-176 90,-176 138,-138C146,-90 142,-20 128,50C114,120 88,160 86,226Z'), J.skin, 12, [-26, -6, J.skin2]);
      c.fillStyle = K(J.skin); for (const [a, b, w] of [[-109, -152, 27], [-38, -166, 30], [38, -166, 30], [104, -148, 24]]) c.fillRect(a - w, b - 16, w * 2, 40); c.fill(P('M-150,30L-100,-6L-84,120L-112,104Z'));
      for (const [a, b, e, f] of [[-134, -232, 44, 6], [-46, -270, 60, 3], [42, -262, 60, -3], [118, -214, 40, -6]]) line(c, `M${a - 14},${b}q14,7 28,0`, 5, J.skin2); line(c, 'M-104,96C-60,60 -36,10 -52,-52M-96,-60C-40,-30 50,-30 112,-74M-70,-104C-10,-80 60,-90 104,-112', 6, J.skin2);
}
