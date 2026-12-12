// Gravity City — character rig (2.5D hybrid: 2D stick-limb people with big oval heads).
// person(o) returns an SVG <g>. Feet at (x, y). Outline is OUTLINE px on screen at any zoom (pass cam).
// o: x, y, s, cam, shirt, face (neutral|happy|scared|panic|sly|angry|shout|smug), look (-1..1),
//    blink (0..1), la/ra (arm angles in degrees, 0 = hanging down, 90 = sideways, 180 = straight up),
//    walk (phase, 0 = standing), sweat (0..1), tape (bool), mustache, cap, tophat, sash, boots, meter ('2%'),
//    flip (bool), light ('day'|'night')
const INK = '#111018';
const OUTLINE = 8;
const C = {
  red: '#EF4444', navy: '#1E3A8A', sky: '#93C5FD', grass: '#22C55E', concrete: '#CBD5E1',
  indigo: '#1E1B4B', amber: '#F59E0B', pink: '#F87171', gold: '#EAB308', head: '#F8FAFC', headShade: '#DCE3EC',
};
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (v) => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))));
  return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join('');
};
let PID = 0;

function person(o = {}) {
  const { x = 0, y = 0, s = 1, cam = 1, shirt = C.red, face = 'neutral', look = 0, blink = 0, la = 12, ra = 12,
          walk = 0, sweat = 0, tape = false, mustache = false, cap = false, tophat = false, sash = false,
          boots = false, meter = null, flip = false, light = 'day' } = o;
  const id = 'p' + (PID++);
  const ow = OUTLINE / (s * cam);
  const st = `stroke="${INK}" stroke-width="${ow}" stroke-linejoin="round" stroke-linecap="round"`;
  const rim = light === 'night' ? C.amber : '#FFFFFF';
  const hy = -262;
  // legs (stick) with snappy walk
  const sw = Math.sin(walk) * 22, lift = Math.max(0, Math.cos(walk)) * 8;
  const legs = [[-14, -sw, 0], [14, sw, lift]].map(([hx, fx, l]) =>
    `<path d="M${hx} -78 L${hx + fx} ${-l}" stroke="${INK}" stroke-width="${ow * 1.05}" stroke-linecap="round"/>
     ${boots ? `<rect x="${hx + fx - 26}" y="${-l - 30}" width="52" height="34" rx="6" fill="#6B7280" ${st}/><rect x="${hx + fx - 26}" y="${-l - 30}" width="52" height="10" fill="#9CA3AF"/>`
             : `<ellipse cx="${hx + fx + 6}" cy="${-l - 2}" rx="14" ry="7" fill="${INK}"/>`}`).join('');
  // arms (stick) from shoulders
  const arm = (sx, ang, side) => {
    const a = (ang * side) * Math.PI / 180, ex = sx + Math.sin(a) * 88, ey = -168 + Math.cos(a) * 88;
    return `<path d="M${sx} -168 L${ex} ${ey}" stroke="${INK}" stroke-width="${ow * 1.05}" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="9" fill="${INK}"/>`;
  };
  let g = `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <ellipse cx="0" cy="4" rx="${boots ? 70 : 55}" ry="12" fill="#000" opacity=".28"/>
    ${legs}${arm(-30, la, -1)}${arm(30, ra, 1)}
    <defs><clipPath id="${id}t"><rect x="-36" y="-196" width="72" height="122" rx="34"/></clipPath>
      <clipPath id="${id}h"><ellipse cx="0" cy="${hy}" rx="64" ry="76"/></clipPath></defs>
    <rect x="-36" y="-196" width="72" height="122" rx="34" fill="${shirt}"/>
    <g clip-path="url(#${id}t)"><rect x="6" y="-200" width="40" height="130" fill="${shade(shirt, .72)}"/>
      <rect x="-40" y="-200" width="14" height="130" fill="${rim}" opacity=".28"/></g>
    ${sash ? `<path d="M-30 -186 L30 -96" stroke="${C.gold}" stroke-width="16"/><path d="M-30 -186 L30 -96" stroke="${INK}" stroke-width="${ow * .5}" opacity=".6"/>` : ''}
    <rect x="-36" y="-196" width="72" height="122" rx="34" fill="none" ${st}/>
    ${meter ? `<rect x="${-62}" y="-110" width="40" height="26" rx="6" fill="#0F172A" ${st}/><text x="-42" y="-91" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="18" fill="${C.pink}">${meter}</text>` : ''}
    <ellipse cx="0" cy="${hy}" rx="64" ry="76" fill="${C.head}"/>
    <g clip-path="url(#${id}h)"><ellipse cx="44" cy="${hy + 26}" rx="54" ry="84" fill="${C.headShade}"/>
      <ellipse cx="-16" cy="${hy - 6}" rx="64" ry="76" fill="none" stroke="${rim}" stroke-width="10" opacity="${light === 'night' ? .55 : .9}" transform="translate(-6 -6)"/></g>
    <ellipse cx="0" cy="${hy}" rx="64" ry="76" fill="none" ${st}/>`;
  // eyes
  const E = { neutral: [17, 7], happy: [17, 7], sly: [16, 7], angry: [16, 7], smug: [16, 7], scared: [22, 4], shout: [19, 5], panic: [27, 3] }[face] || [17, 7];
  const open = Math.max(.08, 1 - blink);
  for (const sx of [-1, 1]) {
    const ex = sx * 25, ey = hy - 8, lx = look * 6;
    g += `<ellipse cx="${ex}" cy="${ey}" rx="${E[0]}" ry="${E[0] * 1.1 * open}" fill="#fff" ${st}/>`;
    if (open > .3) g += `<circle cx="${ex + lx}" cy="${ey + 1}" r="${E[1]}" fill="${INK}"/><circle cx="${ex + lx - 2}" cy="${ey - 2}" r="${E[1] * .35}" fill="#fff"/>`;
    if (face === 'sly' || face === 'smug') g += `<path d="M${ex - E[0] - 2} ${ey - 2} H${ex + E[0] + 2}" ${st}/><path d="M${ex - E[0]} ${ey - 4} Q${ex} ${ey - E[0] * 1.2} ${ex + E[0]} ${ey - 4}Z" fill="${C.head}"/>`;
  }
  const brow = { angry: [[-44, hy - 40, -10, hy - 28], [44, hy - 40, 10, hy - 28]], scared: [[-42, hy - 34, -10, hy - 44], [42, hy - 34, 10, hy - 44]],
                 panic: [[-46, hy - 40, -12, hy - 52], [46, hy - 40, 12, hy - 52]], shout: [[-42, hy - 42, -10, hy - 34], [42, hy - 42, 10, hy - 34]] }[face] || [];
  g += brow.map(([a, b, c2, d]) => `<path d="M${a} ${b} L${c2} ${d}" stroke="${INK}" stroke-width="${ow * 1.1}" stroke-linecap="round"/>`).join('');
  // mouth
  const my = hy + 38;
  const mouth = { neutral: `M-10 ${my} h20`, happy: `M-16 ${my - 4} q16 16 32 0`, sly: `M-14 ${my} q14 6 26 -6`, smug: `M-14 ${my} q14 6 26 -6`,
                  angry: `M-14 ${my + 4} q14 -10 28 0`, scared: `M-12 ${my + 2} q12 -8 24 0`,
                  shout: `M-20 ${my - 10} q20 -6 40 0 q-4 30 -20 30 q-16 0 -20 -30z`, panic: `M-10 ${my - 6} a10 13 0 1 0 20 0 a10 13 0 1 0 -20 0` }[face];
  if (tape) g += `<rect x="-30" y="${my - 14}" width="60" height="28" rx="4" fill="#D1D5DB" ${st}/><path d="M-22 ${my - 8} l44 16 M-22 ${my + 8} l44 -16" stroke="#9CA3AF" stroke-width="4"/>`;
  else g += `<path d="${mouth}" fill="${['shout', 'panic'].includes(face) ? '#7F1D1D' : 'none'}" ${st}/>`;
  if (mustache) g += `<path d="M-34 ${my - 10} q17 -14 34 -2 q17 -12 34 2 q-17 12 -34 2 q-17 10 -34 -2z" fill="${INK}"/>`;
  if (cap) g += `<path d="M-60 ${hy - 46} q60 -56 120 0 z" fill="${C.navy}" ${st}/><path d="M-66 ${hy - 46} h132" stroke="${INK}" stroke-width="${ow * 1.6}" stroke-linecap="round"/><circle cx="0" cy="${hy - 68}" r="8" fill="${C.gold}" ${st}/>`;
  if (tophat) g += `<rect x="-44" y="${hy - 168}" width="88" height="100" rx="6" fill="#1F2937" ${st}/><rect x="-44" y="${hy - 96}" width="88" height="16" fill="${C.gold}"/><path d="M-70 ${hy - 66} h140" stroke="${INK}" stroke-width="${ow * 2}" stroke-linecap="round"/>`;
  if (sweat > 0) g += `<path d="M70 ${hy - 40} q-12 20 0 28 q12 -8 0 -28z" fill="#93C5FD" ${st} opacity="${sweat}"/><path d="M-74 ${hy - 20} q-10 16 0 22 q10 -6 0 -22z" fill="#93C5FD" ${st} opacity="${sweat * .8}"/>`;
  return g + '</g>';
}

if (typeof module !== 'undefined') module.exports = { person, C, INK, OUTLINE, shade };
