// "100 Hours" — character rig (this series only). 2D cartoon people with oversized OVAL white heads, thick ink outlines,
// thin stick limbs (with elbows/knees). char(o) returns an SVG <g>; feet at (x, y); body ≈ 300 units tall at s = 1.
// o: x, y, s, kind ('zack'|'civil'|'villain'|'oldzack'|'mayor'|'goon'|'person'), face, look (-1..1), blink,
//    la/ra (arm angles: 0 down, 90 out, 180 up), le/re (elbow bend deg), walk (phase), run (0/1 stride size), kneel,
//    sweat, tired, timer ('99:00'), timerCol, mask, cracked (villain helmet 0..1), shirt, hair, hairCol, hat, flip, wob
const HINK = '#121018';
const HC = {
  red: '#DC2626', redDark: '#991B1B', head: '#FBFBFA', shade: '#E4E3E8', amber: '#F59E0B', amberHot: '#FFD166',
  armor: '#17161C', armor2: '#2A2833', grey: '#8D8F99', blue: '#38BDF8', gold: '#EAB308',
};
let RID = 0;
function char(o = {}) {
  const { x = 0, y = 0, s = 1, kind = 'person', face = 'neutral', look = 0, blink = 0, la = 12, ra = 12, le = 10, re = 10,
          walk = 0, run = 0, kneel = 0, sweat = 0, tired = 0, timer = null, timerCol = '#4ADE80', mask = kind === 'zack',
          cracked = 0, shirt = '#94A3B8', hair = 'short', hairCol = '#2B2622', hat = null, flip = false, wob = null, scarf = 0, glow = 0 } = o;
  const id = 'r' + (RID++), ow = 6.5 / s;
  const st = `stroke="${HINK}" stroke-width="${ow}" stroke-linejoin="round" stroke-linecap="round"`;
  const villain = kind === 'villain', stout = kind === 'mayor', hoodie = kind === 'zack' || kind === 'oldzack';
  const H = villain ? 1.14 : stout ? .9 : 1;          // height factor
  const hy = -228 * H, hipY = -84 * H * (1 - kneel * .35), shY = -168 * H;
  const bodyCol = hoodie ? (kind === 'oldzack' ? '#7F1D1D' : HC.red) : villain ? HC.armor : stout ? '#7C7F8A' : kind === 'goon' ? '#E5E7EB' : kind === 'civil' ? '#9CA3AF' : shirt;
  let g = `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"${wob ? ` filter="url(#${wob})"` : ''}>`;
  if (glow) g += `<ellipse cx="0" cy="${-150 * H}" rx="${150}" ry="${210 * H}" fill="url(#auraGlow)" opacity="${glow}"/>`;
  g += `<ellipse cx="0" cy="2" rx="${stout ? 70 : 52}" ry="10" fill="#000" opacity=".22"/>`;
  // legs (knees), boots for villain/zack
  const leg = (hx, ph, side) => {
    const amp = 16 + run * 26, sw = Math.sin(ph) * amp, lift = Math.max(0, Math.cos(ph)) * (8 + run * 22);
    let kx = hx + sw * .55 + 6 * side * 0, ky = hipY * .5 - lift * .7, fx = hx + sw, fy = -lift;
    if (kneel && side > 0) { kx = hx + 34; ky = hipY + 6; fx = hx + 34; fy = 0; }
    if (kneel && side < 0) { kx = hx - 6; ky = -10; fx = hx - 54; fy = 0; }
    const boot = villain ? `<path d="M${fx - 14} ${fy - 22} h30 l6 22 h-40z" fill="${HC.armor}" ${st}/>` : (hoodie ? `<path d="M${fx - 12} ${fy - 9} h26 q10 0 10 9 h-38z" fill="#1F2937" ${st}/>` : `<path d="M${fx - 6} ${fy} h20" stroke="${HINK}" stroke-width="${ow * 1.7}" stroke-linecap="round"/>`);
    return `<path d="M${hx} ${hipY} L${kx} ${ky} L${fx} ${fy}" fill="none" stroke="${villain ? HC.armor2 : HINK}" stroke-width="${villain ? ow * 2.2 : ow}" stroke-linecap="round" stroke-linejoin="round"/>` + boot;
  };
  g += leg(-14, walk, -1) + leg(14, walk + Math.PI, 1);
  // arms with elbows
  const arm = (sx, ang, bend, side) => {
    const a = ang * side * Math.PI / 180, b = (ang + bend) * side * Math.PI / 180, L = villain ? 52 : 46;
    const ex = sx + Math.sin(a) * L, ey = shY + 4 + Math.cos(a) * L, hx2 = ex + Math.sin(b) * L, hy2 = ey + Math.cos(b) * L;
    const fist = villain ? `<rect x="${hx2 - 11}" y="${hy2 - 11}" width="22" height="22" rx="5" fill="${HC.armor}" ${st}/>` : `<circle cx="${hx2}" cy="${hy2}" r="${Math.max(7, ow * .95)}" fill="${HINK}"/>`;
    return `<path d="M${sx} ${shY + 4} L${ex} ${ey} L${hx2} ${hy2}" fill="none" stroke="${villain ? HC.armor2 : HINK}" stroke-width="${villain ? ow * 2 : ow}" stroke-linecap="round" stroke-linejoin="round"/>` + fist +
      (timer && side > 0 ? watch(hx2 - Math.sin(b) * 12, hy2 - Math.cos(b) * 12) : '');
  };
  const watch = (wx, wy) => `<rect x="${wx - 15}" y="${wy - 10}" width="30" height="20" rx="4" fill="#0B0F19" ${st}/><rect x="${wx - 11}" y="${wy - 6}" width="22" height="12" rx="2" fill="${timerCol}" opacity=".9"/><circle cx="${wx}" cy="${wy}" r="22" fill="${timerCol}" opacity=".18"/>`;
  // torso
  const bw = stout ? 50 : villain ? 44 : 34;
  const torso = villain ? `M${-bw} ${shY - 8} L${bw} ${shY - 8} L${bw - 12} ${hipY} L${-bw + 12} ${hipY}Z`
    : stout ? `M${-bw + 8} ${shY - 6} Q${-bw - 14} ${(shY + hipY) / 2} ${-bw + 6} ${hipY} H${bw - 6} Q${bw + 14} ${(shY + hipY) / 2} ${bw - 8} ${shY - 6} Q0 ${shY - 18} ${-bw + 8} ${shY - 6}Z`
    : `M${-bw} ${shY - 2} Q${-bw - 6} ${(shY + hipY) / 2} ${-bw + 4} ${hipY} H${bw - 4} Q${bw + 6} ${(shY + hipY) / 2} ${bw} ${shY - 2} Q0 ${shY - 16} ${-bw} ${shY - 2}Z`;
  if (hoodie) g += `<path d="M-40 ${shY - 6} Q0 ${shY - 46} 40 ${shY - 6}" fill="${HC.redDark}" ${st}/>`;  // hood behind the head
  g += `<defs><clipPath id="${id}b"><path d="${torso}"/></clipPath><clipPath id="${id}h"><ellipse cx="0" cy="${hy}" rx="54" ry="70"/></clipPath></defs>`;
  g += `<path d="${torso}" fill="${bodyCol}"/><g clip-path="url(#${id}b)">`;
  if (kind === 'goon') g += [0, 1, 2, 3, 4, 5].map(i => `<rect x="-60" y="${shY - 8 + i * 15}" width="120" height="7" fill="#374151"/>`).join('');
  if (hoodie) g += `<path d="M-20 ${hipY - 30} h40 l6 24 h-52z" fill="${HC.redDark}" opacity=".7"/><path d="M-8 ${shY + 4} v22 M8 ${shY + 4} v22" stroke="#FDE2E2" stroke-width="${ow * .6}"/>`;
  if (stout) g += `<path d="M0 ${shY - 8} L-10 ${shY + 30} L0 ${shY + 50} L10 ${shY + 30}Z" fill="#7F1D1D"/><path d="M-14 ${shY - 8} L0 ${shY + 18} L14 ${shY - 8}" fill="#F3F4F6"/>`;
  if (villain) {
    g += `<path d="M${-bw} ${shY + 30} H${bw} M-20 ${shY - 8} L-14 ${hipY}" stroke="${HC.armor2}" stroke-width="${ow}"/>`;
    g += `<path d="M-6 ${shY + 4} L8 ${shY + 26} L-4 ${shY + 44} L12 ${shY + 66} M8 ${shY + 26} L26 ${shY + 34}" fill="none" stroke="${HC.amber}" stroke-width="${ow * .9}" filter="url(#ambBloom)"/>`;
  }
  g += `<rect x="${bw * .4}" y="${shY - 20}" width="${bw}" height="${hipY - shY + 30}" fill="#000" opacity=".14"/></g><path d="${torso}" fill="none" ${st}/>`;
  if (kind === 'mayor') g += `<circle cx="-18" cy="${shY + 20}" r="5" fill="${HC.gold}" ${st}/>`;
  g += arm(-bw + 4, la, le, -1) + arm(bw - 4, ra, re, 1);
  if (kind === 'goon') g += `<path d="M10 ${hy + 58} l8 -8 l8 8 l-8 8z M18 ${hy + 50} v16" fill="none" stroke="${HC.blue}" stroke-width="4" filter="url(#blueBloom)"/>`;
  // head
  if (villain && cracked < 1) {
    const hw = 52, top = hy - 74, bot = hy + 62;
    g += `<path d="M${-hw} ${hy - 10} Q${-hw} ${top} 0 ${top} Q${hw} ${top} ${hw} ${hy - 10} L${hw - 8} ${bot} L${-hw + 8} ${bot}Z" fill="${HC.armor}" ${st}/>`;
    g += `<path d="M${-hw + 6} ${hy - 6} H${hw - 6} L${hw - 12} ${hy + 18} H${-hw + 12}Z" fill="#05040A"/>`;
    g += `<path d="M-36 ${hy + 4} L-10 ${hy + 9} M36 ${hy + 4} L10 ${hy + 9}" stroke="${HC.amberHot}" stroke-width="${ow * 1.4}" stroke-linecap="round" filter="url(#ambBloom)"/>`;
    if (cracked > 0) g += `<path d="M-6 ${top + 4} L4 ${hy - 30} L-8 ${hy - 4} L10 ${hy + 30} M4 ${hy - 30} L30 ${hy - 40}" fill="none" stroke="#fff" stroke-width="${ow * .8}" opacity="${cracked}"/>`;
    return g + '</g>';
  }
  const old = kind === 'oldzack' || (villain && cracked >= 1);
  g += `<ellipse cx="0" cy="${hy}" rx="54" ry="70" fill="${HC.head}"/><g clip-path="url(#${id}h)"><ellipse cx="38" cy="${hy + 20}" rx="40" ry="82" fill="${HC.shade}"/></g><ellipse cx="0" cy="${hy}" rx="54" ry="70" fill="none" ${st}/>`;
  if (hoodie && !old) g += '';
  // hair
  const hc = old ? '#4B4B55' : hairCol;
  if (hair === 'short' && !hat) g += `<path d="M-54 ${hy - 12} Q-58 ${hy - 82} 0 ${hy - 76} Q58 ${hy - 82} 54 ${hy - 12} Q30 ${hy - 50} 0 ${hy - 42} Q-28 ${hy - 48} -54 ${hy - 12}Z" fill="${hc}" ${st}/><path d="M-10 ${hy - 76} l-10 -14 M6 ${hy - 76} l2 -16" stroke="${HINK}" stroke-width="${ow}" stroke-linecap="round"/>`;
  if (hair === 'bob' && !hat) g += `<path d="M-58 ${hy + 24} Q-66 ${hy - 82} 0 ${hy - 78} Q66 ${hy - 82} 58 ${hy + 24} L44 ${hy + 20} Q40 ${hy - 40} 0 ${hy - 40} Q-40 ${hy - 40} -44 ${hy + 20}Z" fill="${hc}" ${st}/>`;
  if (hair === 'bald') g += `<path d="M-54 ${hy - 4} q-6 -18 4 -26 M54 ${hy - 4} q6 -18 -4 -26" fill="none" stroke="${hc}" stroke-width="${ow * 2}"/>`;
  // mask (domino) for Zack
  const E = { neutral: [15, 6], grin: [15, 6], laugh: [13, 5], panic: [23, 3], shock: [26, 3], tired: [14, 6], determined: [14, 6], angry: [14, 6], scared: [20, 4], dizzy: [17, 6], smug: [14, 6], sad: [15, 6] }[face] || [15, 6];
  const open = Math.max(.08, 1 - blink), ey0 = hy - 6;
  if (mask && !old) g += `<path d="M-50 ${ey0 - 8} Q-26 ${ey0 - 30} 0 ${ey0 - 12} Q26 ${ey0 - 30} 50 ${ey0 - 8} Q46 ${ey0 + 18} 24 ${ey0 + 20} Q8 ${ey0 + 16} 0 ${ey0 + 6} Q-8 ${ey0 + 16} -24 ${ey0 + 20} Q-46 ${ey0 + 18} -50 ${ey0 - 8}Z" fill="#111" ${st}/><path d="M50 ${ey0 - 8} l18 -6 M50 ${ey0} l16 6" stroke="#111" stroke-width="${ow}"/>`;
  for (const sx of [-1, 1]) {
    const ex = sx * 22, lx = look * 5;
    if (face === 'dizzy') { g += `<circle cx="${ex}" cy="${ey0}" r="${E[0]}" fill="#fff" ${st}/><path d="M${ex} ${ey0} m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 -5 -5" fill="none" stroke="${HINK}" stroke-width="${ow * .7}"/>`; continue; }
    g += `<ellipse cx="${ex}" cy="${ey0}" rx="${E[0]}" ry="${E[0] * 1.15 * open}" fill="#fff" ${st}/>`;
    if (open > .3) g += `<circle cx="${ex + lx}" cy="${ey0 + 1}" r="${E[1]}" fill="${HINK}"/><circle cx="${ex + lx + 2}" cy="${ey0 - 2}" r="${E[1] * .35}" fill="#fff"/>`;
    if (face === 'tired' || tired) g += `<path d="M${ex - E[0]} ${ey0 + E[0] + 4} q${E[0]} 8 ${E[0] * 2} 0" fill="none" stroke="#6B5B95" stroke-width="${ow * .9}" opacity=".8"/>` + (face === 'tired' ? `<path d="M${ex - E[0] - 1} ${ey0 - 2} H${ex + E[0] + 1}" ${st}/><path d="M${ex - E[0]} ${ey0 - 4} Q${ex} ${ey0 - E[0] * 1.3} ${ex + E[0]} ${ey0 - 4}Z" fill="${mask && !old ? '#111' : HC.head}"/>` : '');
    if (old) g += sx > 0 ? `<path d="M${ex + 4} ${ey0 - 30} L${ex - 10} ${ey0 + 34}" stroke="#B4536A" stroke-width="${ow * .8}"/>` : `<path d="M${ex - 16} ${ey0 + 24} q8 4 16 0" fill="none" stroke="#9A93A8" stroke-width="${ow * .5}"/>`;
  }
  const brows = { angry: [[-36, -30, -10, -20], [36, -30, 10, -20]], determined: [[-36, -28, -10, -24], [36, -28, 10, -24]], panic: [[-36, -32, -12, -44], [36, -32, 12, -44]],
                  scared: [[-34, -28, -10, -36], [34, -28, 10, -36]], shock: [[-36, -40, -12, -48], [36, -40, 12, -48]], smug: [[-36, -30, -10, -32], [36, -34, 10, -28]], sad: [[-34, -30, -10, -38], [34, -30, 10, -38]] }[face];
  if (brows && !(mask && !old)) g += brows.map(([a, b, c, d]) => `<path d="M${a} ${ey0 + b + 6} L${c} ${ey0 + d + 6}" stroke="${HINK}" stroke-width="${ow}" stroke-linecap="round"/>`).join('');
  const my = hy + 34;
  const mouth = { neutral: `M-8 ${my} h16`, grin: `M-20 ${my - 6} q20 20 40 0 q-20 6 -40 0z`, laugh: `M-20 ${my - 8} q20 34 40 0z`, smug: `M-14 ${my} q14 8 28 -8`,
                  panic: `M-9 ${my - 4} a9 13 0 1 0 18 0 a9 13 0 1 0 -18 0`, shock: `M-11 ${my - 6} a11 16 0 1 0 22 0 a11 16 0 1 0 -22 0`, tired: `M-10 ${my + 2} q10 -4 20 0`,
                  determined: `M-12 ${my} h24`, angry: `M-14 ${my + 4} q14 -10 28 0`, scared: `M-11 ${my + 2} q11 -8 22 0`, dizzy: `M-12 ${my} q6 -6 12 0 q6 6 12 0`, sad: `M-12 ${my + 4} q12 -9 24 0` }[face] || `M-8 ${my} h16`;
  g += `<path d="${mouth}" fill="${['grin', 'laugh', 'panic', 'shock'].includes(face) ? '#7F1D1D' : 'none'}" ${st}/>`;
  if (face === 'grin' || face === 'laugh') g += `<path d="M-18 ${my - 5} h36" stroke="#fff" stroke-width="${ow * .9}"/>`;
  if (kind === 'mayor') g += `<path d="M-30 ${my - 12} q15 -12 30 -2 q15 -10 30 2 q-15 12 -30 3 q-15 9 -30 -3z" fill="${HINK}"/>`;
  if (hat === 'cap') g += `<path d="M-54 ${hy - 30} Q-52 ${hy - 92} 0 ${hy - 92} Q52 ${hy - 92} 54 ${hy - 30}Z" fill="#F97316" ${st}/><path d="M20 ${hy - 34} q40 -6 64 6 q-30 10 -64 4z" fill="#EA580C" ${st}/>`;
  if (hat === 'beanie') g += `<path d="M-54 ${hy - 26} Q-56 ${hy - 98} 0 ${hy - 98} Q56 ${hy - 98} 54 ${hy - 26}Z" fill="#334155" ${st}/>`;
  if (sweat > 0) g += `<path d="M58 ${hy - 34} q-12 20 0 28 q12 -8 0 -28z" fill="#7DD3FC" ${st} opacity="${sweat}"/>`;
  if (villain && cracked >= 1) g += `<path d="M-54 ${hy + 20} L-30 ${hy + 50} L-50 ${hy + 66}Z M54 ${hy + 10} L34 ${hy + 54} L56 ${hy + 60}Z" fill="${HC.armor}" ${st}/>`;
  return g + '</g>';
}
if (typeof module !== 'undefined') module.exports = { char, HC };
