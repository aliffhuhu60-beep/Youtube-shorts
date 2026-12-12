// Gravity City — character rig v2 (2D stick-limb people with big round heads, hand-drawn line feel).
// person(o) returns an SVG <g>. Feet at (x, y). Outline is OUTLINE px on screen at any size (pass cam = extra zoom, default 1).
// o: x, y, s, cam, shirt, pattern ('stripes'|'plaid'|null), face (neutral|happy|scared|panic|sly|angry|shout|smug|bored),
//    look (-1..1), blink, la/ra (arm angles: 0 down, 90 sideways, 180 up), walk (phase), sweat, tape, mustache,
//    hair ('helmet'|'bun'|'none'), hairCol, glasses, hat ('police'|'top'|'beanie'|'bike'|null), sash, boots, meter ('2%'),
//    flip, light ('day'|'night'), wobble (filter id for the hand-drawn boil), back (seen from behind: no face)
const INK = '#16141C';
const OUTLINE = 7;
const C = {
  red: '#EF4444', navy: '#1E3A8A', sky: '#93C5FD', grass: '#22C55E', concrete: '#CBD5E1',
  indigo: '#1E1B4B', amber: '#F59E0B', pink: '#F87171', gold: '#EAB308', head: '#FAFAFA', headShade: '#E2E2E6',
};
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (v) => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))));
  return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join('');
};
let PID = 0;

function person(o = {}) {
  const { x = 0, y = 0, s = 1, cam = 1, shirt = C.red, pattern = null, face = 'neutral', look = 0, blink = 0, la = 10, ra = 10,
          walk = 0, sweat = 0, tape = false, mustache = false, hair = 'none', hairCol = '#2B2B33', glasses = false, hat = null,
          sash = false, boots = false, meter = null, flip = false, light = 'day', wobble = null, back = false } = o;
  const id = 'p' + (PID++);
  const ow = OUTLINE / (s * cam);
  const st = `stroke="${INK}" stroke-width="${ow}" stroke-linejoin="round" stroke-linecap="round"`;
  const hy = -262;
  // legs with knees, snappy walk
  const leg = (hx, ph) => {
    const sw = Math.sin(ph) * 20, lift = Math.max(0, Math.cos(ph)) * 10;
    const kx = hx + sw * .5 + 5, ky = -42 - lift * .6, fx = hx + sw, fy = -lift;
    return `<path d="M${hx} -80 L${kx} ${ky} L${fx} ${fy}" fill="none" stroke="${INK}" stroke-width="${ow}" stroke-linecap="round" stroke-linejoin="round"/>` +
      (boots ? `<rect x="${fx - 24}" y="${fy - 28}" width="50" height="32" rx="6" fill="#6B7280" ${st}/>` : `<path d="M${fx - 4} ${fy} h18" stroke="${INK}" stroke-width="${ow * 1.6}" stroke-linecap="round"/>`);
  };
  const arm = (sx, ang, side) => {
    const a = (ang * side) * Math.PI / 180, ex = sx + Math.sin(a) * 86, ey = -170 + Math.cos(a) * 86;
    const mx = sx + Math.sin(a) * 43 + side * 4, my = -170 + Math.cos(a) * 43;
    return `<path d="M${sx} -170 Q${mx} ${my} ${ex} ${ey}" fill="none" stroke="${INK}" stroke-width="${ow}" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="${Math.max(6, ow * .9)}" fill="${INK}"/>`;
  };
  const rim = light === 'night' ? C.amber : '#FFFFFF';
  let g = `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"${wobble ? ` filter="url(#${wobble})"` : ''}>
    <ellipse cx="0" cy="3" rx="${boots ? 62 : 46}" ry="10" fill="#000" opacity=".25"/>
    ${leg(-13, walk)}${leg(13, walk + Math.PI)}${arm(-30, la, -1)}${arm(30, ra, 1)}
    <defs><clipPath id="${id}t"><path d="M-34 -196 Q-40 -120 -30 -78 H30 Q40 -120 34 -196 Q0 -214 -34 -196Z"/></clipPath>
      <clipPath id="${id}h"><ellipse cx="0" cy="${hy}" rx="66" ry="70"/></clipPath></defs>
    <path d="M-34 -196 Q-40 -120 -30 -78 H30 Q40 -120 34 -196 Q0 -214 -34 -196Z" fill="${shirt}"/>
    <g clip-path="url(#${id}t)">
      ${pattern === 'stripes' ? [-24, -8, 8, 24].map(px => `<rect x="${px - 4}" y="-220" width="8" height="160" fill="#fff" opacity=".85"/>`).join('') : ''}
      ${pattern === 'plaid' ? [-24, -8, 8, 24].map(px => `<rect x="${px - 2}" y="-220" width="4" height="160" fill="#fff" opacity=".45"/>`).join('') + [-180, -150, -120, -90].map(py => `<rect x="-50" y="${py}" width="100" height="4" fill="#fff" opacity=".45"/>`).join('') : ''}
      <rect x="10" y="-220" width="40" height="160" fill="#000" opacity=".16"/><rect x="-46" y="-220" width="12" height="160" fill="${rim}" opacity=".25"/></g>
    ${sash ? `<path d="M-28 -190 L28 -92" stroke="${C.gold}" stroke-width="15"/>` : ''}
    <path d="M-34 -196 Q-40 -120 -30 -78 H30 Q40 -120 34 -196 Q0 -214 -34 -196Z" fill="none" ${st}/>
    ${meter ? `<rect x="-60" y="-112" width="40" height="24" rx="6" fill="#0F172A" ${st}/><text x="-40" y="-94" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="17" fill="${C.pink}">${meter}</text>` : ''}
    <ellipse cx="0" cy="${hy}" rx="66" ry="70" fill="${C.head}"/>
    <g clip-path="url(#${id}h)"><ellipse cx="46" cy="${hy + 22}" rx="50" ry="80" fill="${C.headShade}"/></g>
    <ellipse cx="0" cy="${hy}" rx="66" ry="70" fill="none" ${st}/>`;
  // hair
  if (hair === 'helmet') g += `<path d="M-68 ${hy + 2} Q-74 ${hy - 80} 0 ${hy - 82} Q74 ${hy - 80} 70 ${hy - 2} Q40 ${hy - 34} -10 ${hy - 30} Q-40 ${hy - 26} -68 ${hy + 2}Z" fill="${hairCol}" ${st}/>
      ${[-40, -20, 0, 20, 40].map(dx => `<path d="M${dx - 14} ${hy - 60} q14 -8 28 0" fill="none" stroke="#5B5B66" stroke-width="${ow * .45}"/>`).join('')}`;
  if (hair === 'bun') g += `<path d="M-66 ${hy - 4} Q-70 ${hy - 76} 0 ${hy - 76} Q70 ${hy - 76} 66 ${hy - 4} Q30 ${hy - 46} -66 ${hy - 4}Z" fill="${hairCol}" ${st}/><circle cx="0" cy="${hy - 92}" r="24" fill="${hairCol}" ${st}/>`;
  if (back) g += `<path d="M-66 ${hy + 6} Q-72 ${hy - 76} 0 ${hy - 78} Q72 ${hy - 76} 66 ${hy + 6} Q60 ${hy + 50} 0 ${hy + 58} Q-60 ${hy + 50} -66 ${hy + 6}Z" fill="${hair === 'none' ? '#3B2F2A' : hairCol}" ${st}/>`;
  if (!back) {
  // eyes
  const E = { neutral: [16, 6], happy: [16, 6], sly: [15, 6], angry: [15, 6], smug: [15, 6], bored: [15, 6], scared: [20, 4], shout: [18, 5], panic: [25, 3] }[face] || [16, 6];
  const open = Math.max(.08, 1 - blink);
  for (const sx of [-1, 1]) {
    const ex = sx * 24, ey = hy - 4, lx = look * 5;
    g += `<ellipse cx="${ex}" cy="${ey}" rx="${E[0]}" ry="${E[0] * 1.08 * open}" fill="#fff" ${st}/>`;
    if (open > .3) g += `<circle cx="${ex + lx}" cy="${ey + 1}" r="${E[1]}" fill="${INK}"/>`;
    if (['sly', 'smug', 'bored'].includes(face)) g += `<path d="M${ex - E[0] - 1} ${ey - 1} H${ex + E[0] + 1}" ${st}/><path d="M${ex - E[0]} ${ey - 3} Q${ex} ${ey - E[0] * 1.2} ${ex + E[0]} ${ey - 3}Z" fill="${C.head}"/>`;
    if (glasses) g += `<circle cx="${ex}" cy="${ey}" r="${E[0] + 7}" fill="none" stroke="${INK}" stroke-width="${ow * .8}"/>`;
  }
  if (glasses) g += `<path d="M-1 ${hy - 6} h2" ${st}/>`;
  const brow = { angry: [[-40, hy - 36, -10, hy - 26], [40, hy - 36, 10, hy - 26]], scared: [[-38, hy - 30, -10, hy - 40], [38, hy - 30, 10, hy - 40]],
                 panic: [[-42, hy - 36, -12, hy - 48], [42, hy - 36, 12, hy - 48]], shout: [[-38, hy - 38, -10, hy - 30], [38, hy - 38, 10, hy - 30]] }[face] || [];
  if (hair !== 'helmet') g += brow.map(([a, b, c2, d]) => `<path d="M${a} ${b} L${c2} ${d}" stroke="${INK}" stroke-width="${ow}" stroke-linecap="round"/>`).join('');
  const my = hy + 36;
  const mouth = { neutral: `M-8 ${my} h16`, bored: `M-10 ${my} h20`, happy: `M-14 ${my - 4} q14 14 28 0`, sly: `M-12 ${my} q12 6 24 -6`, smug: `M-12 ${my} q12 6 24 -6`,
                  angry: `M-12 ${my + 4} q12 -9 24 0`, scared: `M-10 ${my + 2} q10 -7 20 0`,
                  shout: `M-18 ${my - 10} q18 -5 36 0 q-4 28 -18 28 q-14 0 -18 -28z`, panic: `M-8 ${my - 6} a8 11 0 1 0 16 0 a8 11 0 1 0 -16 0` }[face];
  if (tape) g += `<rect x="-28" y="${my - 13}" width="56" height="26" rx="4" fill="#D1D5DB" ${st}/><path d="M-20 ${my - 7} l40 14 M-20 ${my + 7} l40 -14" stroke="#9CA3AF" stroke-width="4"/>`;
  else g += `<path d="${mouth}" fill="${['shout', 'panic'].includes(face) ? '#7F1D1D' : 'none'}" ${st}/>`;
  if (mustache) g += `<path d="M-30 ${my - 10} q15 -12 30 -2 q15 -10 30 2 q-15 10 -30 2 q-15 8 -30 -2z" fill="${INK}"/>`;
  }
  // hats
  if (hat === 'police') g += `<path d="M-60 ${hy - 40} Q-56 ${hy - 104} 0 ${hy - 108} Q56 ${hy - 104} 60 ${hy - 40}Z" fill="${C.navy}" ${st}/><path d="M-66 ${hy - 40} Q0 ${hy - 28} 66 ${hy - 40}" fill="none" stroke="${INK}" stroke-width="${ow * 2}" stroke-linecap="round"/><path d="M-8 ${hy - 86} l8 -12 l8 12 l-8 10z" fill="${C.gold}" ${st}/>`;
  if (hat === 'top') g += `<rect x="-42" y="${hy - 164}" width="84" height="100" rx="6" fill="#1F2937" ${st}/><rect x="-42" y="${hy - 92}" width="84" height="14" fill="${C.gold}"/><path d="M-68 ${hy - 62} h136" stroke="${INK}" stroke-width="${ow * 2}" stroke-linecap="round"/>`;
  if (hat === 'beanie') g += `<path d="M-62 ${hy - 26} Q-64 ${hy - 104} 0 ${hy - 104} Q64 ${hy - 104} 62 ${hy - 26}Z" fill="#F59E0B" ${st}/><rect x="-64" y="${hy - 40}" width="128" height="22" rx="8" fill="#D97706" ${st}/>`;
  if (hat === 'bike') g += `<path d="M-64 ${hy - 20} Q-62 ${hy - 100} 0 ${hy - 100} Q62 ${hy - 100} 64 ${hy - 20}Z" fill="#FACC15" ${st}/>${[-30, 0, 30].map(dx => `<path d="M${dx} ${hy - 92} v34" stroke="${INK}" stroke-width="${ow * .8}"/>`).join('')}`;
  if (sweat > 0) g += `<path d="M66 ${hy - 36} q-11 18 0 26 q11 -8 0 -26z" fill="#93C5FD" ${st} opacity="${sweat}"/>`;
  return g + '</g>';
}

if (typeof module !== 'undefined') module.exports = { person, C, INK, OUTLINE, shade };
