// 100 Days: Cat Apocalypse — shared sets & helpers (from Day 2 on). Needs cats.js loaded first.
// All functions return SVG strings in world space; z = camera zoom (keeps outlines constant on screen).

const ow = (z) => OUTLINE / z;
const st = (z, w = 1) => `stroke="${INK}" stroke-width="${ow(z) * w}" stroke-linejoin="round" stroke-linecap="round"`;
const blinkAt = (t, off) => ((t * 0.8 + off) % 3.4) < 0.12 ? 1 : 0;

// Stage-level defs every scene can use (put once inside the root <svg>).
const STAGE_DEFS = `<defs>
  <filter id="sil"><feColorMatrix values="0 0 0 0 .09  0 0 0 0 .07  0 0 0 0 .11  0 0 0 1 0"/></filter>
  <filter id="night"><feColorMatrix values=".28 0 0 0 0  0 .30 0 0 .01  0 0 .42 0 .03  0 0 0 1 0"/></filter>
  <filter id="dusk"><feColorMatrix values=".55 0 0 0 .02  0 .5 0 0 .01  0 0 .65 0 .04  0 0 0 1 0"/></filter>
  <radialGradient id="glowY" r=".5"><stop offset="0" stop-color="#F4FF9A"/><stop offset=".35" stop-color="#C8FF4D" stop-opacity=".8"/><stop offset="1" stop-color="#7CFF4D" stop-opacity="0"/></radialGradient>
</defs>`;

// Tapetum-lucidum eye shine for a cat drawn with cat(name, {x, y, s}).
function eyeShine(name, x, y, s, amt = 1, look = 0) {
  const k = s * CAST[name].size, ey = y - 211 * k, dx = 36 * k, r = (name === 'bean' ? 30 : 26) * k;
  return [-1, 1].map(sx => `<circle cx="${x + sx * dx + look * 8 * k}" cy="${ey}" r="${r * 2.2}" fill="url(#glowY)" opacity="${.85 * amt}"/>
    <ellipse cx="${x + sx * dx + look * 8 * k}" cy="${ey}" rx="${r * .55}" ry="${r * .75}" fill="#F7FFB0" opacity="${amt}"/>`).join('');
}

// Biscuit's back half sticking out from under the bed (he doesn't fit).
function biscuitRear(x, y, s, z, tail = 0) {
  const c = CAST.biscuit, k = s * c.size, o = OUTLINE / (k * z);
  const sw = 26 * Math.sin(tail);
  const tailD = `M120 -60 Q230 ${-110 + sw} 260 ${-210 + sw * 1.6}`;
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <ellipse cx="80" cy="6" rx="150" ry="16" fill="#000" opacity=".35"/>
    <path d="${tailD}" fill="none" stroke="${INK}" stroke-width="${20 + 2 * o}" stroke-linecap="round"/>
    <path d="${tailD}" fill="none" stroke="${c.fur}" stroke-width="20" stroke-linecap="round"/>
    <path d="M150 -78 q14 -14 26 -2 M190 -110 q14 -12 26 0 M222 -150 q14 -10 24 2" fill="none" stroke="${c.stripe}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-10 0 Q-10 -150 80 -150 Q170 -150 170 -40 Q170 0 140 0 Z" fill="${c.fur}"/>
    <path d="M90 -150 Q170 -150 170 -40 Q170 0 140 0 L100 0 Q150 -60 90 -150Z" fill="${c.shade}" opacity=".7"/>
    ${[40, 80, 120].map(xx => `<path d="M${xx} -150 q8 30 -4 50" fill="none" stroke="${c.stripe}" stroke-width="10" stroke-linecap="round"/>`).join('')}
    <path d="M-10 0 Q-10 -150 80 -150 Q170 -150 170 -40 Q170 0 140 0 Z" fill="none" stroke="${INK}" stroke-width="${o}" stroke-linejoin="round"/>
    <ellipse cx="40" cy="-4" rx="34" ry="16" fill="${c.fur}" stroke="${INK}" stroke-width="${o}"/>
    <ellipse cx="120" cy="-4" rx="34" ry="16" fill="${c.fur}" stroke="${INK}" stroke-width="${o}"/>
    <ellipse cx="40" cy="-2" rx="12" ry="7" fill="#FF8FA3"/><ellipse cx="120" cy="-2" rx="12" ry="7" fill="#FF8FA3"/>
  </g>`;
}

function skyGrad(id, top, mid, low) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient>
    <radialGradient id="moon" r=".5"><stop offset="0" stop-color="#F3F7FF"/><stop offset=".3" stop-color="#BFD7FF" stop-opacity=".8"/><stop offset="1" stop-color="#7FA8FF" stop-opacity="0"/></radialGradient></defs>`;
}

// Exterior of the house at night (owners gone: windows dark).
function extNight(t, z) {
  let s = skyGrad('skyN', '#0B1028', '#2A1F4F', '#7A3B5E') + `<rect x="-1200" y="-800" width="4400" height="2100" fill="url(#skyN)"/>
    <circle cx="300" cy="420" r="300" fill="url(#moon)"/><circle cx="300" cy="420" r="70" fill="#F3F7FF"/>
    ${Array.from({length: 40}, (_, i) => `<circle cx="${(i * 397) % 2400 - 600}" cy="${(i * 211) % 900 - 200}" r="${2 + i % 3}" fill="#fff" opacity="${.3 + (i % 5) * .12}"/>`).join('')}
    <path d="M-1200 1250 ${Array.from({length: 40}, (_, i) => `L${-1200 + i * 110} ${1190 - ((i * 37) % 7) * 28} L${-1200 + i * 110 + 80} ${1190 - ((i * 37) % 7) * 28}`).join(' ')} L3200 1250 Z" fill="#1A1430"/>
    <rect x="-1200" y="1440" width="4400" height="1400" fill="#15121F"/>
    <path d="M300 760 L800 420 L1300 760 Z" fill="#241634" ${st(z)}/>
    <rect x="360" y="740" width="880" height="720" fill="#3A2C4E" ${st(z)}/>
    <rect x="900" y="740" width="340" height="720" fill="#2C213C"/>
    <rect x="360" y="740" width="880" height="720" fill="none" stroke="#9FC3FF" stroke-width="12" opacity=".25" transform="translate(-6 0)"/>
    <rect x="610" y="880" width="380" height="290" fill="#0E0B16" ${st(z)}/>
    <path d="M800 880 v290 M610 1025 h380" ${st(z, 1.4)}/>
    <rect x="590" y="1160" width="420" height="34" fill="#241634" ${st(z)}/>
    <rect x="420" y="1180" width="140" height="280" fill="#241634" ${st(z)}/>
    ${Array.from({length: 22}, (_, i) => `<rect x="${-200 + i * 80}" y="1470" width="26" height="120" fill="#0E0B16" ${st(z, .7)}/>`).join('')}`;
  return s;
}

// Bedroom at night. opts: cats (bool), dim (0..1 extra darkness under bed), litBiscuit, zombieX (null = none), zTurn
function bedroom(t, z, o = {}) {
  const { zombieX = null, litBiscuit = false, eyes = 1, tailWag = 1, under = ['sage', 'pickles', 'bean', 'biscuit'], rear = true,
          biscuitFace = 'scared', biscuitNoAcc = false, front = '', windowOpen = 0, zSway = null, zx = 0 } = o;
  let s = `<defs><linearGradient id="bwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121B33"/><stop offset="1" stop-color="#22355C"/></linearGradient>
      <linearGradient id="bflr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A3226"/><stop offset="1" stop-color="#24170F"/></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#BFD7FF" stop-opacity=".35"/><stop offset="1" stop-color="#BFD7FF" stop-opacity="0"/></linearGradient>
      <pattern id="quilt" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#2F6F7A"/><rect width="45" height="45" fill="#357F8B"/><rect x="45" y="45" width="45" height="45" fill="#357F8B"/></pattern></defs>
    <rect x="-900" y="-400" width="3800" height="1900" fill="url(#bwall)"/>
    <rect x="-900" y="1500" width="3800" height="900" fill="url(#bflr)"/>
    ${Array.from({length: 12}, (_, i) => `<path d="M-900 ${1540 + i * 52 + i * i * 4} H2900" stroke="#1A0F09" stroke-width="${ow(z) * .5}" opacity=".7"/>`).join('')}
    <rect x="-900" y="1470" width="3800" height="34" fill="#0C1428" ${st(z)}/>
    <rect x="-420" y="520" width="380" height="480" fill="#0B1028" ${st(z)}/><circle cx="-230" cy="690" r="60" fill="#F3F7FF"/>
    <path d="M-230 520 v480 M-420 760 h380" ${st(z, 1.2)}/>
    <path d="M-60 560 L1500 1500 L600 1500 L-420 1000Z" fill="url(#beam)"/>
    <rect x="1740" y="420" width="220" height="230" fill="#0B1028" ${st(z)}/>
    <path d="M1740 420 h220 v230 h-220z" fill="#FF7A59" opacity="${.55 * windowOpen}"/>
    <polygon points="1740,420 ${1740 + 110 * (1 - windowOpen)},${420 + 14 * windowOpen} ${1740 + 110 * (1 - windowOpen)},${650 - 14 * windowOpen} 1740,650" fill="#22355C" ${st(z, .8)}/>
    <path d="M1850 420 v230" ${st(z, 1.1)}/>
    <rect x="1640" y="780" width="340" height="720" fill="#3B2A55" ${st(z)}/><rect x="1810" y="780" width="170" height="720" fill="#2C1F42"/>
    <rect x="1670" y="820" width="130" height="300" rx="10" fill="none" ${st(z, .6)}/><rect x="1830" y="820" width="130" height="300" rx="10" fill="none" ${st(z, .6)}/>
    <rect x="1620" y="760" width="380" height="30" fill="#4A3768" ${st(z)}/>`;
  // under-bed darkness + cats inside
  s += `<rect x="300" y="1200" width="1200" height="300" fill="#06050A"/>`;
  const UNDER = [['sage', 650, 'determined'], ['pickles', 880, 'scared'], ['bean', 1080, 'scared'], ['biscuit', 1330, 'scared']];
  for (const [n, x, f0] of UNDER.map(([n, x, f]) => [n, x, n === 'biscuit' ? biscuitFace : f]).filter(([n]) => under.includes(n))) {
    const f = f0;
    const lit = n === 'biscuit' && litBiscuit;
    if (n === 'biscuit' && !lit) { if (eyes) s += eyeShine(n, x, 1500, .75, eyes * .8, .5); continue; }  // only his eyes show in the dark
    s += `<g filter="${lit ? 'url(#dusk)' : 'url(#night)'}">${cat(n, { x, y: 1500, s: .75, cam: z, face: f, noAcc: n === 'biscuit' && biscuitNoAcc, blink: blinkAt(t, x), tail: t * 2, breathe: t * 3, look: n === 'sage' ? 1 : .5, light: 'cool' })}</g>`;
    if (eyes) s += eyeShine(n, x, 1500, .75, eyes * (lit ? .4 : 1), n === 'sage' ? 1 : .5);
  }
  // bed
  s += `<rect x="260" y="880" width="80" height="620" rx="10" fill="#6B4630" ${st(z)}/>
    <rect x="1460" y="960" width="70" height="540" rx="10" fill="#6B4630" ${st(z)}/>
    <rect x="300" y="960" width="1200" height="90" rx="30" fill="#EDE6F2" ${st(z)}/>
    <path d="M300 1030 H1500 V1170 ${Array.from({length: 12}, (_, i) => `Q${1500 - i * 100 - 50} 1230 ${1500 - (i + 1) * 100} 1170`).join(' ')} Z" fill="url(#quilt)" ${st(z)}/>
    <path d="M300 1030 H1500 V1080 H300Z" fill="#245760" opacity=".6"/>
    <rect x="360" y="900" width="300" height="90" rx="40" fill="#FFF8EE" ${st(z)}/>`;
  if (rear) s += biscuitRear(1505, 1500, .75, z, t * (tailWag ? 6 : 0) + (tailWag ? 0 : .3));
  if (zombieX !== null) s += zombie({ x: zombieX + zx, y: 1510, s: 1.15, cam: z, sway: zSway ?? t * 1.2, turn: -.4, light: 'cool' });
  s += front;
  return s;
}

// Front door (hallway) — door swings open, red light + a silhouette outside.
function doorScene(t, z, open) {
  const w = 300 * (1 - .82 * open);
  return `<rect x="-900" y="-400" width="3800" height="1900" fill="#1A2747"/>
    <rect x="-900" y="1500" width="3800" height="900" fill="#2E1F17"/>
    <rect x="620" y="760" width="360" height="740" fill="#5A1E3F"/>
    <rect x="620" y="1150" width="360" height="350" fill="#2B1B3F"/>
    <circle cx="900" cy="980" r="90" fill="#FF7A59" opacity=".8"/>
    <g filter="url(#sil)">${zombie({ x: 820, y: 1500, s: .95, cam: z, sway: t, turn: 0 })}</g>
    <path d="M620 1500 L980 1500 L${1400 + 600 * open} 2400 L${200 - 400 * open} 2400 Z" fill="#FF5E5B" opacity="${.35 * open}"/>
    <polygon points="620,760 ${620 + w},${760 + 30 * open} ${620 + w},${1500 - 30 * open} 620,1500" fill="#8A5634" ${st(z)}/>
    <circle cx="${620 + w * .88}" cy="1150" r="14" fill="#FFC93C" ${st(z, .7)}/>
    <rect x="600" y="740" width="400" height="780" fill="none" ${st(z, 2)}/>
    <rect x="-900" y="1490" width="3800" height="24" fill="#0C1428" ${st(z)}/>`;
}

// Under-the-bed POV: bed underside above, room floor beyond, near floor below.
// legsX: zombie feet position (null = none), step: walk phase, face: 0..1 zombie face bending in.
function pov(t, z, o = {}) {
  const { legsX = null, step = 0, face = 0, tailOut = true } = o;
  let s = `<rect x="-600" y="-600" width="2300" height="3200" fill="#06050A"/>
    <path d="M-600 760 H1700 V1240 H-600Z" fill="#1E2E52"/>
    <path d="M-600 1060 H1700 V1240 H-600Z" fill="#3A2A22"/>
    <path d="M-600 1240 L1700 1240 L2400 2600 L-1300 2600Z" fill="#2A1C14"/>
    ${Array.from({length: 9}, (_, i) => `<path d="M${-600 + i * 300} 1240 L${-1700 + i * 560} 2600" stroke="#150D08" stroke-width="${ow(z) * .6}"/>`).join('')}`;
  if (legsX !== null) {
    const leg = (dx, ph) => {
      const lift = Math.max(0, Math.sin(ph)) * 40, fx = dx + 40 * Math.cos(ph);
      return `<path d="M${legsX + dx} 640 L${legsX + fx} ${1140 - lift}" stroke="${INK}" stroke-width="${70 + 2 * ow(z)}" stroke-linecap="round"/>
        <path d="M${legsX + dx} 640 L${legsX + fx} ${1140 - lift}" stroke="#3D405B" stroke-width="70" stroke-linecap="round"/>
        <path d="M${legsX + fx - 50} ${1150 - lift} q0 -60 70 -60 q70 0 90 60 z" fill="#2B2D42" ${st(z)}/>`;
    };
    s += leg(-70, step) + leg(70, step + Math.PI);
  }
  // upside-down shambler peeking under the bed (body hidden behind the bed underside drawn below)
  if (face > 0) s += `<g transform="translate(560 ${330 - 420 * (1 - face)}) rotate(180)">${zombie({ x: 0, y: 0, s: 1.9, cam: z, sway: .3, turn: -.3, glow: face })}</g>`;
  if (tailOut) {
    const sw = 20 * Math.sin(t * 2);
    s += `<path d="M1300 2000 Q1050 ${1500 + sw} 900 ${1300 + sw}" fill="none" stroke="${INK}" stroke-width="${70 + 2 * ow(z)}" stroke-linecap="round"/>
      <path d="M1300 2000 Q1050 ${1500 + sw} 900 ${1300 + sw}" fill="none" stroke="#FF9F43" stroke-width="70" stroke-linecap="round"/>
      <path d="M1180 1720 q40 -40 70 0 M1060 1520 q40 -40 70 -6" fill="none" stroke="#C85A22" stroke-width="22" stroke-linecap="round"/>`;
  }
  // bed underside (slats) + blanket fringe framing the top of the gap
  s += `<path d="M-600 -600 H1700 V760 H-600Z" fill="#0D0A12"/>
    ${Array.from({length: 7}, (_, i) => `<rect x="-600" y="${80 + i * 100}" width="2300" height="50" fill="#1A1220" ${st(z, .5)}/>`).join('')}
    <path d="M-600 760 ${Array.from({length: 16}, (_, i) => `Q${-600 + i * 150 + 75} 830 ${-600 + (i + 1) * 150} 760`).join(' ')} V700 H-600Z" fill="#245760" ${st(z)}/>`;
  return s;
}

// Rooftop at night. Ridge at y=1000 (x -400..1500), dormer window ~x1200, street far below (y>1650),
// far light beacon at (2700,1380). o.front = extra SVG drawn on top (cats), o.inWindow = SVG clipped to the window opening.
function roofNight(t, z, o = {}) {
  const { front = '', inWindow = '', tile = 0, beacon = 1, crowd = 1, vent = false, crowdLook = 0 } = o;
  let s = skyGrad('skyR', '#060A1E', '#1C1840', '#4A2A55') + `
    <rect x="-1500" y="-900" width="5200" height="3800" fill="url(#skyR)"/>
    <circle cx="380" cy="330" r="380" fill="url(#moon)"/><circle cx="380" cy="330" r="95" fill="#F3F7FF"/>
    <circle cx="350" cy="310" r="18" fill="#D9E3F5"/><circle cx="410" cy="360" r="12" fill="#D9E3F5"/>
    ${Array.from({length: 70}, (_, i) => `<circle cx="${(i * 397) % 4200 - 1200}" cy="${(i * 211) % 1100 - 300}" r="${1.5 + i % 3}" fill="#fff" opacity="${(.3 + (i % 5) * .12) * (.7 + .3 * Math.sin(t * 2 + i))}"/>`).join('')}`;
  // far city + beacon
  s += `<path d="M-1500 1450 ${Array.from({length: 60}, (_, i) => `L${-1500 + i * 95} ${1380 - ((i * 53) % 9) * 22} L${-1500 + i * 95 + 70} ${1380 - ((i * 53) % 9) * 22}`).join(' ')} L4200 1450 Z" fill="#14112A"/>
    <circle cx="2700" cy="1330" r="${160 + 20 * Math.sin(t * 3)}" fill="url(#glowY)" opacity="${.55 * beacon}"/>
    <rect x="2650" y="1290" width="100" height="90" fill="#0E0B1C"/><rect x="2680" y="1310" width="40" height="40" fill="#FFE7A8" opacity="${beacon}"/>`;
  // street below
  s += `<rect x="-1500" y="1600" width="5200" height="1500" fill="#120F1F"/>
    ${Array.from({length: 16}, (_, i) => `<path d="M${-1200 + i * 300} 1820 L${-1080 + i * 300} 1700 L${-960 + i * 300} 1820 Z" fill="#221A36" ${st(z, .6)}/><rect x="${-1180 + i * 300}" y="1820" width="200" height="160" fill="#2A2140" ${st(z, .6)}/><rect x="${-1120 + i * 300}" y="1860" width="50" height="50" fill="#0B0912"/>`).join('')}
    <rect x="-1500" y="2000" width="5200" height="260" fill="#1D1A26"/>
    ${Array.from({length: 26}, (_, i) => `<rect x="${-1500 + i * 200}" y="2122" width="90" height="12" fill="#4A4458"/>`).join('')}
    ${Array.from({length: 8}, (_, i) => `<path d="M${-900 + i * 600} 2000 V1880 h40" ${st(z, .8)}/><circle cx="${-860 + i * 600}" cy="1885" r="16" fill="#FFC26B" opacity=".8"/>`).join('')}`;
  if (crowd) s += `<g filter="url(#dusk)">${Array.from({length: 22}, (_, i) => zombie({ x: -1100 + i * 210 + 40 * Math.sin(i * 7), y: 2180 + (i % 3) * 30, s: .34, cam: z, sway: t * 1.2 + i, flip: i % 2 === 0, light: 'cool' })).join('')}</g>
    ${Array.from({length: 22}, (_, i) => `<circle cx="${-1100 + i * 210 + 40 * Math.sin(i * 7) - 8}" cy="${2180 + (i % 3) * 30 - 125}" r="4" fill="#E9FF70" opacity="${.6 * crowd}"/><circle cx="${-1100 + i * 210 + 40 * Math.sin(i * 7) + 9}" cy="${2180 + (i % 3) * 30 - 124}" r="3" fill="#E9FF70" opacity="${.6 * crowd}"/>`).join('')}`;
  // the roof (face + tiles + ridge cap) and the dormer
  s += `<defs><clipPath id="roofc"><path d="M-500 1000 H1500 L1700 1560 H-300 Z"/></clipPath>
      <linearGradient id="tiles" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A3B5E"/><stop offset="1" stop-color="#2E2140"/></linearGradient>
      <clipPath id="dwin"><rect x="1130" y="1230" width="160" height="150"/></clipPath></defs>
    <path d="M-500 1000 H1500 L1700 1560 H-300 Z" fill="url(#tiles)" ${st(z)}/>
    <g clip-path="url(#roofc)">${Array.from({length: 10}, (_, r) => `<path d="M-600 ${1050 + r * 56} H1800" stroke="${INK}" stroke-width="${ow(z) * .5}" opacity=".7"/>` +
      Array.from({length: 26}, (_, c) => `<path d="M${-560 + c * 90 + (r % 2) * 45} ${1050 + r * 56} v-56" stroke="${INK}" stroke-width="${ow(z) * .4}" opacity=".5"/>`).join('')).join('')}
      <path d="M-500 1000 H1500 L1520 1060 H-490Z" fill="#9FC3FF" opacity=".18"/></g>
    <rect x="-520" y="985" width="2040" height="30" rx="14" fill="#6E4A72" ${st(z)}/>
    <path d="M1080 1410 V1200 L1210 1090 L1340 1200 V1410 Z" fill="#3A2C4E" ${st(z)}/>
    <path d="M1060 1205 L1210 1075 L1360 1205" fill="none" stroke="#6E4A72" stroke-width="${26}" stroke-linecap="round"/>
    <path d="M1060 1205 L1210 1075 L1360 1205" fill="none" ${st(z)}/>
    <rect x="1130" y="1230" width="160" height="150" fill="#1A2747" ${st(z)}/>
    <g clip-path="url(#dwin)">${inWindow}</g>
    <path d="M1130 1230 h160 v150 h-160z" fill="none" ${st(z, 1.3)}/>`;
  if (vent) s += `<rect x="260" y="1160" width="220" height="150" rx="10" fill="#241634" ${st(z)}/>
    ${[0, 1, 2, 3].map(i => `<rect x="${280 + i * 50}" y="1178" width="26" height="114" fill="#0B0912" ${st(z, .6)}/>`).join('')}
    <path d="M430 1178 l26 0 l-30 114 l-26 0z" fill="#3A2C4E" ${st(z, .6)}/>
    <path d="M396 1176 v118" stroke="#FFC26B" stroke-width="4" opacity=".0"/>`;
  if (crowdLook > 0) s += `<g opacity="${crowdLook}">${Array.from({length: 22}, (_, i) => `<circle cx="${-1100 + i * 210 + 40 * Math.sin(i * 7)}" cy="${2180 + (i % 3) * 30 - 150}" r="34" fill="url(#glowY)"/>`).join('')}</g>`;
  if (tile > 0 && tile < 1) s += `<g transform="translate(${900 + 200 * tile} ${1300 + 700 * tile * tile}) rotate(${tile * 400})"><rect x="-40" y="-18" width="80" height="36" fill="#5A3B5E" ${st(z)}/></g>`;
  return s + front;
}

// Attic at night: beams, boxes, moonlight shafts through the vent slats, floating dust, the humans' note.
// o.front = SVG on top (cats); o.note (0..1 glow of the note); o.eyes (0..1 the stranger's eyes; blink by o.blink)
function atticNight(t, z, o = {}) {
  const { front = '', note = 0, eyes = 0, blink = 0, hatch = -1, noteOn = true } = o;
  let s = `<defs><linearGradient id="atw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140F1E"/><stop offset="1" stop-color="#251A30"/></linearGradient>
      <linearGradient id="shaft" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#BFD7FF" stop-opacity=".42"/><stop offset="1" stop-color="#BFD7FF" stop-opacity="0"/></linearGradient></defs>
    <rect x="-1200" y="-800" width="4200" height="3600" fill="url(#atw)"/>
    <path d="M-600 1500 L900 200 L2400 1500" fill="none" stroke="#3B2A40" stroke-width="90"/>
    <path d="M-600 1500 L900 200 L2400 1500" fill="none" ${st(z)}/>
    ${[-200, 200, 600, 1200, 1600, 2000].map(x => `<path d="M${x} ${1500 - Math.max(0, 1300 - Math.abs(x - 900) * 1.15)} V1500" stroke="#2E2236" stroke-width="40"/>`).join('')}
    <rect x="-1200" y="1500" width="4200" height="1200" fill="#1B1322"/>
    ${Array.from({length: 10}, (_, i) => `<path d="M-1200 ${1540 + i * 60 + i * i * 4} H3000" stroke="#0E0A12" stroke-width="${ow(z) * .5}"/>`).join('')}
    <rect x="1320" y="760" width="200" height="140" fill="#0B1028" ${st(z)}/>
    ${[0, 1, 2, 3].map(i => `<rect x="${1335 + i * 46}" y="772" width="22" height="116" fill="#9FC3FF" opacity=".55"/>`).join('')}
    <path d="M1320 760 L1520 760 L700 1700 L120 1700 Z" fill="url(#shaft)"/>
    <rect x="1400" y="1260" width="300" height="240" fill="#4A3426" ${st(z)}/><path d="M1400 1340 h300" ${st(z, .7)}/>
    <rect x="1560" y="1080" width="220" height="180" fill="#5A3E2C" ${st(z)}/>
    <path d="M-150 1500 v-260 h220 v260 M-150 1300 h220 M-130 1240 v-180" fill="#3A2A22" ${st(z)}/>
    <rect x="-450" y="1180" width="260" height="320" fill="#2C2033" ${st(z)}/>`;
  // the attic hatch in the floor (Day 6): hatch >= 0 draws it, value = how far it jumps up (0..1)
  if (hatch >= 0) s += atticHatch(t, z, hatch);
  // the note on the floor, in the moonlight
  if (noteOn) s += `<g transform="translate(620 1560) rotate(-8)"><circle r="${150 + 30 * note}" fill="url(#glowY)" opacity="${.35 * note}"/>
      <rect x="-120" y="-70" width="240" height="140" rx="6" fill="#F4EDE1" ${st(z)}/>
      ${[-35, -5, 25].map(y => `<path d="M-90 ${y} q40 -10 80 0 t80 0" fill="none" stroke="#3A2A55" stroke-width="5" opacity=".75"/>`).join('')}
      <path d="M60 40 q12 -16 22 0 q10 -16 22 0 q-10 18 -22 26 q-12 -8 -22 -26z" fill="#E63946"/></g>`;
  // floating dust in the moonlight
  s += Array.from({length: 60}, (_, i) => { const x = 200 + ((i * 197) % 1300), y = 800 + ((i * 331 + t * 30 * (1 + i % 3)) % 900);
    return `<circle cx="${x + 10 * Math.sin(t + i)}" cy="${y}" r="${2 + i % 3}" fill="#DCE8FF" opacity="${.2 + (i % 4) * .1}"/>`; }).join('');
  // the stranger's eyes in the far dark corner
  if (eyes > 0) { const open = Math.max(.06, 1 - blink);
    s += [[-40, 0], [40, 0]].map(([dx]) => `<circle cx="${2050 + dx}" cy="1260" r="70" fill="url(#glowY)" opacity="${.8 * eyes}"/>
      <ellipse cx="${2050 + dx}" cy="1260" rx="22" ry="${26 * open}" fill="#F4FF9A" opacity="${eyes}"/><ellipse cx="${2050 + dx}" cy="1260" rx="6" ry="${22 * open}" fill="#17131C" opacity="${eyes}"/>`).join(''); }
  return s + front;
}

// The colander as a prop (Biscuit's helmet / weapon).
function colanderProp(x, y, s, z, rot = 0) {
  const o = OUTLINE / (s * z);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M-80 0 Q0 -110 80 0 Z" fill="#D5DBE3" stroke="${INK}" stroke-width="${o}" stroke-linejoin="round"/>
    <path d="M10 -80 Q60 -60 72 -6 L30 -6Z" fill="#9AA3B0" opacity=".7"/>
    <path d="M-50 -50 q20 -20 40 -24" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>
    <path d="M-95 0 h190" stroke="${INK}" stroke-width="${o * 1.5}" stroke-linecap="round"/>
    ${[-40, -10, 20, 50, -25, 5, 35].map((dx, i) => `<circle cx="${dx}" cy="${-18 - (i > 3 ? 26 : 0)}" r="5" fill="${INK}"/>`).join('')}
    <path d="M-95 0 q-30 4 -40 -14 M95 0 q30 4 40 -14" fill="none" stroke="${INK}" stroke-width="${o}" stroke-linecap="round"/></g>`;
}


// Attic floor hatch (Day 6). lift 0..1: the lid jumps up and dust puffs out.
function atticHatch(t, z, lift = 0) {
  const a = -14 * lift, dy = -26 * lift;
  return `<path d="M880 1640 L1180 1640 L1220 1720 L840 1720 Z" fill="#07050A" ${st(z)}/>
    ${lift > .05 ? `<path d="M880 1640 L1180 1640 L1220 1720 L840 1720 Z" fill="#FF5E5B" opacity="${.25 * lift}"/>` : ''}
    <g transform="translate(0 ${dy}) rotate(${a} 1030 1720)">
      <path d="M880 1636 L1180 1636 L1220 1716 L840 1716 Z" fill="#4A3426" ${st(z)}/>
      <path d="M900 1662 H1192 M890 1690 H1205" stroke="${INK}" stroke-width="${ow(z) * .5}"/>
      <rect x="1010" y="1670" width="44" height="16" rx="8" fill="#9AA3B0" ${st(z, .6)}/></g>
    ${lift > .05 ? Array.from({length: 10}, (_, i) => `<circle cx="${860 + i * 38}" cy="${1700 - 40 * lift - (i % 3) * 18}" r="${14 + (i % 4) * 6}" fill="#B9A9C9" opacity="${.35 * lift}"/>`).join('') : ''}`;
}

// The stranger (Day 6): kept as a shadow with glowing eyes — its full look is not revealed yet.
function shadowCat(o = {}) {
  const { x = 0, y = 0, s = 1, cam = 1, eyes = 1, blink = 0, tail = 0, look = 0, flip = false, walk = 0 } = o;
  const k = s, w = .82, o2 = OUTLINE / (k * cam), hy = -205;
  const stk = `stroke="${INK}" stroke-width="${o2}" stroke-linejoin="round"`;
  const bodyD = `M${-75 * w} 0 Q${-95 * w} -110 ${-40 * w} -150 L${40 * w} -150 Q${95 * w} -110 ${75 * w} 0 Z`;
  const ta = 22 * Math.sin(tail), tailD = `M${60 * w} -40 Q${170 * w} ${-40 + ta} ${150 * w} ${-200 + ta * 2}`;
  const bob = 6 * Math.abs(Math.sin(walk));
  const open = Math.max(.06, 1 - blink);
  return `<g transform="translate(${x} ${y - bob}) scale(${flip ? -k : k} ${k})">
    <ellipse cx="0" cy="${6 + bob / k}" rx="80" ry="14" fill="#000" opacity=".4"/>
    <path d="${tailD}" fill="none" stroke="${INK}" stroke-width="${16 + 2 * o2}" stroke-linecap="round"/>
    <path d="${tailD}" fill="none" stroke="#0D0A14" stroke-width="16" stroke-linecap="round"/>
    <path d="${bodyD}" fill="#0D0A14" ${stk}/><path d="${bodyD}" fill="none" stroke="#7FD1FF" stroke-width="6" opacity=".35" transform="translate(-5 -3)"/>
    <path d="M-80 ${hy - 20} L-66 ${hy - 112} L-22 ${hy - 62} Z M80 ${hy - 20} L66 ${hy - 112} L22 ${hy - 62} Z" fill="#0D0A14" ${stk}/>
    <ellipse cx="0" cy="${hy}" rx="86" ry="72" fill="#0D0A14" ${stk}/>
    <ellipse cx="0" cy="${hy}" rx="86" ry="72" fill="none" stroke="#7FD1FF" stroke-width="6" opacity=".3" transform="translate(-6 -5)"/>
    ${[-1, 1].map(sx => `<circle cx="${sx * 34 + look * 8}" cy="${hy - 6}" r="${54}" fill="url(#glowY)" opacity="${.75 * eyes}"/>
      <ellipse cx="${sx * 34 + look * 8}" cy="${hy - 6}" rx="19" ry="${23 * open}" fill="#F4FF9A" opacity="${eyes}"/>
      <ellipse cx="${sx * 34 + look * 10}" cy="${hy - 6}" rx="5" ry="${19 * open}" fill="${INK}" opacity="${eyes}"/>`).join('')}
  </g>`;
}

// Inside the attic, looking out of the gable window at the sea and the lighthouse (Day 6).
// o.sill = SVG on the sill (silhouettes); o.beam = beam angle (rad, 0 = pointing at camera); o.flash 0..1
function atticWindowSea(t, z, o = {}) {
  const { sill = '', beam = 0, flash = 0, outside = '' } = o;
  const LX = 800, LY = 760;
  const bx = Math.sin(beam), bw = .5 + .5 * Math.cos(beam);
  const beamD = `M${LX} ${LY} L${LX + 1600 * bx - 120} ${LY - 260 * Math.cos(beam) - 30} L${LX + 1600 * bx + 120 + 200 * bw} ${LY - 260 * Math.cos(beam) + 120} Z`;
  let s = skyGrad('skyW', '#060A1E', '#1C1840', '#3E2752') + `
    <defs><clipPath id="gwin"><path d="M160 1180 V640 L540 330 L920 640 V1180 Z"/></clipPath>
      <linearGradient id="seaW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2A55"/><stop offset="1" stop-color="#0A1030"/></linearGradient></defs>
    <rect x="-1200" y="-800" width="3600" height="3600" fill="#120D1A"/>
    <g clip-path="url(#gwin)">
      <rect x="0" y="200" width="1100" height="1000" fill="url(#skyW)"/>
      <circle cx="330" cy="520" r="230" fill="url(#moon)"/><circle cx="330" cy="520" r="56" fill="#F3F7FF"/>
      ${Array.from({length: 30}, (_, i) => `<circle cx="${180 + (i * 137) % 740}" cy="${360 + (i * 89) % 380}" r="${1.5 + i % 3}" fill="#fff" opacity="${.3 + .3 * Math.sin(t * 2 + i)}"/>`).join('')}
      <rect x="0" y="860" width="1100" height="340" fill="url(#seaW)"/>
      ${Array.from({length: 9}, (_, i) => `<path d="M${120 + ((i * 173 + t * 30) % 820)} ${890 + i * 32} q20 -8 40 0 t40 0" fill="none" stroke="#9FC3FF" stroke-width="3" opacity=".45"/>`).join('')}
      <path d="M620 870 Q700 800 760 812 Q860 790 960 840 V900 H600 Z" fill="#0E0B1C" ${st(z, .7)}/>
      <path d="M${LX} ${LY} L${LX + 2000 * bx} ${LY - 400} L${LX + 2000 * bx} ${LY + 300} Z" fill="none"/>
      <path d="${beamD}" fill="#FFF3B0" opacity="${.35 + .4 * bw}"/>
      <rect x="${LX - 20}" y="${LY}" width="40" height="70" fill="#E8E2D6" ${st(z, .6)}/>
      <path d="M${LX - 20} ${LY + 22} h40 M${LX - 20} ${LY + 46} h40" stroke="#E63946" stroke-width="10"/>
      <rect x="${LX - 16}" y="${LY - 22}" width="32" height="22" fill="#FFF3B0" ${st(z, .5)}/>
      <path d="M${LX - 24} ${LY - 22} L${LX} ${LY - 40} L${LX + 24} ${LY - 22} Z" fill="#2A2140" ${st(z, .5)}/>
      <circle cx="${LX}" cy="${LY - 11}" r="${40 + 60 * bw}" fill="#FFF3B0" opacity="${.25 + .5 * bw}"/>
      ${outside}
    </g>
    <path d="M160 1180 V640 L540 330 L920 640 V1180 Z" fill="none" stroke="#3A2A22" stroke-width="44"/>
    <path d="M540 340 V1180 M160 820 H920" stroke="#3A2A22" stroke-width="22"/>
    <path d="M160 1180 V640 L540 330 L920 640 V1180 Z" fill="none" ${st(z, 1.2)}/>
    <rect x="80" y="1180" width="920" height="70" fill="#4A3426" ${st(z)}/>
    <rect x="-1200" y="1250" width="3600" height="1400" fill="#1B1322"/>
    <path d="M160 1180 L540 2000 L920 1180 Z" fill="#BFD7FF" opacity=".06"/>`;
  s += sill;
  if (flash > 0) s += `<rect x="-1200" y="-800" width="3600" height="3600" fill="#FFF8D6" opacity="${flash}"/>`;
  return s;
}

// Bean's golden bell as a loose prop (Day 7). ring > 0 swings it and draws sound arcs.
function bellProp(x, y, s, z, ring = 0, t = 0) {
  const o = OUTLINE / (s * z), a = ring * 22 * Math.sin(t * 28);
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${ring > 0 ? [1, 2, 3].map(j => `<path d="M${-40 - j * 22} ${-30 - j * 6} q-16 30 0 60 M${40 + j * 22} ${-30 - j * 6} q16 30 0 60" fill="none" stroke="#FFC300" stroke-width="${o * .9}" stroke-linecap="round" opacity="${ring * (1 - j * .25)}"/>`).join('') : ''}
    <g transform="rotate(${a} 0 -36)"><path d="M-18 -44 q18 -14 36 0" fill="none" stroke="#3A86FF" stroke-width="10" stroke-linecap="round"/>
    <circle r="34" cy="-4" fill="#FFC300" stroke="${INK}" stroke-width="${o}"/><circle cx="-11" cy="-15" r="11" fill="#FFF3B0"/>
    <path d="M-17 10 h34" stroke="${INK}" stroke-width="${o * .7}" stroke-linecap="round"/><circle cy="22" r="7" fill="${INK}"/></g></g>`;
}

// The attic hatch after it bursts open (Day 7): open hole, lid thrown aside, dust. burst 0..1 = dust amount.
function hatchOpen(t, z, burst = 0) {
  return `<path d="M880 1640 L1180 1640 L1220 1720 L840 1720 Z" fill="#07050A" ${st(z)}/>
    <path d="M880 1640 L1180 1640 L1220 1720 L840 1720 Z" fill="#FF5E5B" opacity=".18"/>
    <g transform="translate(1330 1745) rotate(12)"><path d="M-170 -22 L170 -22 L190 22 L-190 22 Z" fill="#4A3426" ${st(z)}/>
      <path d="M-160 0 H170" stroke="${INK}" stroke-width="${ow(z) * .5}"/></g>
    ${burst > .02 ? Array.from({length: 14}, (_, i) => `<circle cx="${820 + i * 32 + 40 * Math.sin(i)}" cy="${1640 - 160 * burst * (1 + (i % 3) * .4)}" r="${18 + (i % 4) * 8}" fill="#B9A9C9" opacity="${.4 * burst}"/>`).join('') : ''}`;
}

// A Shambler rising out of the open floor hatch (Day 7). rise 0..1; clipped so it comes out of the hole.
function shamblerInHatch(t, z, o = {}) {
  const { rise = 1, turn = 0, glow = 0 } = o;
  const y = 2120 - 280 * rise;
  return `<defs><clipPath id="hclip"><rect x="-2000" y="-2000" width="6000" height="3690"/><path d="M840 1680 L1220 1680 L1220 1722 L840 1722 Z"/></clipPath></defs>
    <g clip-path="url(#hclip)">${zombie({ x: 1030, y, s: .78, cam: z, sway: t * 2.2, turn, light: 'red', glow })}</g>`;
}

// Pickles' little flashlight (Day 8). on 0..1 = lamp brightness; beam drawn separately with torchBeam.
function torchProp(x, y, s, z, on = 0, rot = 0) {
  const o = OUTLINE / (s * z);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <rect x="-70" y="-22" width="110" height="44" rx="12" fill="#3A86FF" stroke="${INK}" stroke-width="${o}"/>
    <path d="M40 -32 L86 -40 L86 40 L40 32 Z" fill="#FFC300" stroke="${INK}" stroke-width="${o}" stroke-linejoin="round"/>
    <rect x="-30" y="-32" width="28" height="12" rx="5" fill="#FF5E5B" stroke="${INK}" stroke-width="${o * .7}"/>
    <ellipse cx="86" cy="0" rx="10" ry="36" fill="${on > .5 ? '#FFFBE0' : '#9AA3B0'}" stroke="${INK}" stroke-width="${o * .7}"/>
    ${on > 0 ? `<circle cx="90" cy="0" r="70" fill="#FFF3B0" opacity="${.6 * on}"/>` : ''}</g>`;
}
// A light cone from (x,y) toward (tx,ty); w = half-width at the far end.
function torchBeam(x, y, tx, ty, w, on = 1) {
  if (on <= 0) return '';
  const a = Math.atan2(ty - y, tx - x), px = -Math.sin(a) * w, py = Math.cos(a) * w;
  return `<path d="M${x} ${y} L${tx + px} ${ty + py} L${tx - px} ${ty - py} Z" fill="#FFF3B0" opacity="${.45 * on}"/>`;
}

// Back alley at night (Day 10). Floor from y=1450 (far, chain-link fence) to y=2100 (near). Bins at x≈880.
// o.front = SVG on top; o.lid 0..1 the bin lid rolling away; o.scarf 0..1 glow of the humans' scarf on the fence; o.behindBins = SVG drawn behind the bins
function alleyNight(t, z, o = {}) {
  const { front = '', lid = 0, scarf = 0, behindBins = '', fenceGlow = 0 } = o;
  let s = `<defs><linearGradient id="alw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A1E33"/><stop offset="1" stop-color="#3A2A44"/></linearGradient>
      <linearGradient id="alf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D1824"/><stop offset="1" stop-color="#2B2433"/></linearGradient>
      <pattern id="brick" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="none"/><path d="M0 0 H120 M0 30 H120 M60 0 V30 M0 30 V60 M120 30 V60" stroke="#17131C" stroke-width="3" opacity=".55"/></pattern>
      <pattern id="chain" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 0 L40 40 M40 0 L0 40" stroke="#8E95A3" stroke-width="3"/></pattern></defs>
    <rect x="-1500" y="-800" width="4200" height="3600" fill="#0B0A14"/>
    <rect x="250" y="500" width="580" height="960" fill="#1C2448"/>
    <circle cx="540" cy="820" r="260" fill="#FFC26B" opacity=".12"/>
    <path d="M250 1450 L830 1450 L1700 2300 L-620 2300 Z" fill="url(#alf)"/>
    ${[0, 1, 2, 3].map(i => `<ellipse cx="${420 + i * 90 - 60 * (i % 2)}" cy="${1600 + i * 120}" rx="${90 + i * 40}" ry="${14 + i * 6}" fill="#7FA8FF" opacity="${.12 + .05 * Math.sin(t * 2 + i)}"/>`).join('')}
    <path d="M-900 -400 L250 380 L250 1450 L-900 2300 Z" fill="url(#alw)" ${st(z)}/><path d="M-900 -400 L250 380 L250 1450 L-900 2300 Z" fill="url(#brick)"/>
    <path d="M1980 -400 L830 380 L830 1450 L1980 2300 Z" fill="url(#alw)" ${st(z)}/><path d="M1980 -400 L830 380 L830 1450 L1980 2300 Z" fill="url(#brick)"/>
    <path d="M1980 -400 L830 380 L830 1450 L1980 2300 Z" fill="#000" opacity=".25"/>
    <rect x="80" y="900" width="70" height="200" fill="#0E0B16" ${st(z, .7)}/><path d="M130 520 v360" ${st(z, .8)}/>
    <g opacity="${.9}"><rect x="255" y="960" width="570" height="490" fill="url(#chain)"/><path d="M255 960 H825 M255 1450 H825 M255 960 V1450 M540 960 V1450 M825 960 V1450" ${st(z, .9)}/>
      <path d="M420 1450 Q470 1380 520 1450" fill="#0B0A14"/></g>`;
  if (fenceGlow > 0) s += `<rect x="255" y="960" width="570" height="490" fill="#FFC26B" opacity="${.15 * fenceGlow}"/>`;
  // the humans' scarf, snagged on the fence
  s += `<g transform="translate(640 1060) rotate(${6 * Math.sin(t * 1.4)})">${scarf > 0 ? `<circle cx="0" cy="80" r="${120 + 20 * Math.sin(t * 3)}" fill="#FFC26B" opacity="${.35 * scarf}"/>` : ''}
      <path d="M-30 0 Q-40 90 -20 200 L20 200 Q10 90 30 0 Z" fill="#2BB673" ${st(z)}/>
      ${[40, 90, 140].map(y => `<path d="M${-28 + y * .05} ${y} H${24 - y * .02}" stroke="#FFC300" stroke-width="14"/>`).join('')}
      <path d="M-20 200 v26 M-6 200 v30 M8 200 v26 M20 200 v22" ${st(z, .6)}/></g>`;
  s += behindBins;
  // bins (right side)
  s += `<g transform="translate(900 1760)"><path d="M-90 0 L-78 -200 H78 L90 0 Z" fill="#2E7D5B" ${st(z)}/><path d="M-50 -180 V-20 M0 -180 V-20 M50 -180 V-20" ${st(z, .5)}/>
      <g transform="translate(${-300 * lid} ${-200 + 196 * lid}) rotate(${-540 * lid})"><rect x="-96" y="-22" width="192" height="28" rx="10" fill="#38966D" ${st(z)}/></g></g>
    <g transform="translate(1110 1820)"><path d="M-90 0 L-78 -200 H78 L90 0 Z" fill="#276B4F" ${st(z)}/><rect x="-96" y="-222" width="192" height="28" rx="10" fill="#2E7D5B" ${st(z)}/></g>
    <rect x="-60" y="1880" width="200" height="120" fill="#5A3E2C" ${st(z)} transform="rotate(-8 40 1940)"/>`;
  return s + front;
}

// Night beach (Day 10-12). Sand y>1480, sea 1180..1480, wooden pier from (400,1500) out to (1450,1380) with the rowing boat at its end,
// lighthouse on a rock island at (2500,1150). o.boat {x, y, rock, inside} overrides the boat; o.beam = beam angle; o.front on top.
function beachNight(t, z, o = {}) {
  const { front = '', beam = t * .9, boat = null, behindBoat = '', inBoat = '', fog = 0 } = o;
  const LX = 2500, LY = 820;
  let s = skyGrad('skyB', '#060A1E', '#1C1840', '#3E2752') + `
    <defs><linearGradient id="seaB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2A55"/><stop offset="1" stop-color="#0A1030"/></linearGradient>
      <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A3E52"/><stop offset="1" stop-color="#2A2232"/></linearGradient></defs>
    <rect x="-1500" y="-900" width="5600" height="2100" fill="url(#skyB)"/>
    <circle cx="300" cy="420" r="320" fill="url(#moon)"/><circle cx="300" cy="420" r="80" fill="#F3F7FF"/>
    ${Array.from({length: 60}, (_, i) => `<circle cx="${(i * 397) % 4600 - 1200}" cy="${(i * 211) % 900 - 200}" r="${1.5 + i % 3}" fill="#fff" opacity="${(.3 + (i % 5) * .12) * (.7 + .3 * Math.sin(t * 2 + i))}"/>`).join('')}
    <rect x="-1500" y="1180" width="5600" height="1400" fill="url(#seaB)"/>
    ${Array.from({length: 26}, (_, i) => `<path d="M${-1300 + ((i * 331 + t * 40) % 5000)} ${1210 + (i % 9) * 32} q30 -10 60 0 t60 0" fill="none" stroke="#9FC3FF" stroke-width="${3 / z * 1.2}" opacity=".4"/>`).join('')}
    <path d="M220 1220 L300 1180 L340 1210 Z" fill="#0E0B1C"/>`;
  // lighthouse island + rotating beam
  const bx = Math.sin(beam), bw = .5 + .5 * Math.cos(beam);
  s += `<path d="M2200 1200 Q2300 1080 2420 1100 Q2560 1060 2700 1120 Q2800 1160 2820 1210 Z" fill="#14112A" ${st(z, .8)}/>
    <path d="M2460 1110 L2475 ${LY + 40} H2525 L2540 1110 Z" fill="#E8E2D6" ${st(z, .8)}/>
    <path d="M2464 1040 H2536 M2470 960 H2530 M2473 890 H2527" stroke="#E63946" stroke-width="22"/>
    <path d="M2460 1110 L2475 ${LY + 40} H2525 L2540 1110 Z" fill="none" ${st(z, .8)}/>
    <rect x="2478" y="${LY}" width="44" height="40" fill="#FFF3B0" ${st(z, .6)}/><path d="M2468 ${LY} L2500 ${LY - 30} L2532 ${LY} Z" fill="#2A2140" ${st(z, .6)}/>
    <rect x="2490" y="1070" width="20" height="40" fill="#FFC26B" ${st(z, .5)}/>
    <path d="M${LX} ${LY + 20} L${LX + 2600 * bx - 180} ${LY - 300 * Math.cos(beam)} L${LX + 2600 * bx + 180 + 260 * bw} ${LY - 300 * Math.cos(beam) + 260} Z" fill="#FFF3B0" opacity="${.25 + .3 * bw}"/>
    <circle cx="${LX}" cy="${LY + 20}" r="${50 + 70 * bw}" fill="#FFF3B0" opacity="${.3 + .5 * bw}"/>`;
  // beach + pier
  s += `<path d="M-1500 1480 Q0 1440 600 1500 Q1200 1560 1800 1540 Q2600 1520 4100 1600 V2700 H-1500 Z" fill="url(#sand)" ${st(z)}/>
    ${Array.from({length: 18}, (_, i) => `<path d="M${-1300 + i * 300} ${1530 + 4 * Math.sin(t * 1.5 + i)} q60 -12 120 0" fill="none" stroke="#DCE8FF" stroke-width="${4 / z * 1.2}" opacity=".5"/>`).join('')}
    ${[460, 700, 940, 1180, 1400].map(x => `<rect x="${x - 10}" y="${1380 + (1450 - x) * .12}" width="20" height="${150 - (x - 460) * .06}" fill="#3A2A22" ${st(z, .6)}/>`).join('')}
    <path d="M300 1500 L1460 1360 L1470 1385 L310 1530 Z" fill="#6B4630" ${st(z)}/>
    ${Array.from({length: 14}, (_, i) => `<path d="M${330 + i * 80} ${1496 - i * 9.6} l10 28" ${st(z, .4)}/>`).join('')}`;
  s += behindBoat;
  const b = boat || { x: 1380, y: 1440, rock: 0 };
  s += rowboat(b.x, b.y, b.s || 1, z, b.rock ?? 0, inBoat, t);
  if (fog > 0) s += `<rect x="-1500" y="1100" width="5600" height="600" fill="#BFD7FF" opacity="${.12 * fog}"/>`;
  return s + front;
}
// The little rowing boat (Day 10-12). inside = SVG of whoever sits in it (drawn between the back and front of the hull).
function rowboat(x, y, s, z, rock = 0, inside = '', t = 0) {
  const a = rock * 6 * Math.sin(t * 2.2), o = OUTLINE / (s * z);
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
    <ellipse cx="0" cy="40" rx="230" ry="20" fill="#000" opacity=".3"/>
    <path d="M-200 -50 Q0 -80 200 -50 L200 -40 Q0 -66 -200 -40 Z" fill="#5A3A2A" stroke="${INK}" stroke-width="${o}"/>
    ${inside}
    <path d="M-220 -50 Q-200 30 -120 40 H120 Q200 30 220 -50 Q0 -20 -220 -50 Z" fill="#C2583A" stroke="${INK}" stroke-width="${o}" stroke-linejoin="round"/>
    <path d="M-210 -34 Q0 -6 210 -34" fill="none" stroke="#FFF4E0" stroke-width="10"/>
    <path d="M-140 -10 Q-130 30 -90 34" fill="none" stroke="#8E3A24" stroke-width="10" stroke-linecap="round"/>
    <path d="M160 -60 L300 -150" stroke="${INK}" stroke-width="${16 + 2 * o}" stroke-linecap="round"/><path d="M160 -60 L300 -150" stroke="#B88A5A" stroke-width="16" stroke-linecap="round"/>
    <text x="40" y="18" font-family="Inter" font-weight="900" font-size="34" fill="#FFF4E0" opacity=".9">MAY</text></g>`;
}

// Foot of the lighthouse, close up (Day 12): striped wall, wooden door with a cat flap, a food bowl, wet rocks.
// o.open 0..1 door swings in (warm light); o.flap 0..1 flap swing; o.front on top; o.inDoor = SVG inside the doorway (behind the door).
function lighthouseDoor(t, z, o = {}) {
  const { open = 0, flap = 0, front = '', inDoor = '' } = o;
  let s = skyGrad('skyL', '#060A1E', '#1C1840', '#3E2752') + `
    <rect x="-1500" y="-900" width="4200" height="3800" fill="url(#skyL)"/>
    ${Array.from({length: 40}, (_, i) => `<circle cx="${(i * 397) % 3400 - 1100}" cy="${(i * 211) % 700 - 200}" r="${1.5 + i % 3}" fill="#fff" opacity="${.3 + .3 * Math.sin(t * 2 + i)}"/>`).join('')}
    <rect x="-1500" y="1250" width="4200" height="1400" fill="#0F1838"/>
    ${Array.from({length: 14}, (_, i) => `<path d="M${-1300 + ((i * 331 + t * 40) % 3800)} ${1300 + (i % 7) * 40} q30 -10 60 0 t60 0" fill="none" stroke="#9FC3FF" stroke-width="${3 / z * 1.2}" opacity=".4"/>`).join('')}
    <path d="M60 -900 L40 1520 H1040 L1020 -900 Z" fill="#E8E2D6" ${st(z)}/>
    <path d="M58 -300 H1022 V-120 H52 Z M54 420 H1026 V600 H48 Z" fill="#E63946"/>
    <path d="M700 -900 L720 1520 H1040 L1020 -900 Z" fill="#000" opacity=".16"/>
    <path d="M60 -900 L40 1520" fill="none" stroke="#7FD1FF" stroke-width="10" opacity=".35" transform="translate(8 0)"/>
    <path d="M340 1500 V820 Q540 640 740 820 V1500 Z" fill="#2A1A12" ${st(z)}/>
    <path d="M360 1500 V830 Q540 680 720 830 V1500 Z" fill="#FFC26B" opacity="${.15 + .85 * open}"/>
    ${inDoor}`;
  const w = 360 * (1 - .8 * open);
  s += `<g><path d="M360 830 Q540 680 720 830 V1500 H360 Z" fill="none"/>
    <polygon points="360,830 ${360 + w},${830 - 60 * (1 - open) + 40 * open} ${360 + w},1500 360,1500" fill="#8A5634" ${st(z)}/>
    ${open < .5 ? `<path d="M${360 + w * .25} 860 V1480 M${360 + w * .5} 830 V1480 M${360 + w * .75} 860 V1480" ${st(z, .5)}/>
      <circle cx="${360 + w * .86}" cy="1180" r="14" fill="#FFC93C" ${st(z, .7)}/>
      <rect x="${360 + w * .3}" y="1380" width="${w * .4}" height="100" rx="10" fill="#5A3A22" ${st(z, .8)}/>
      <g transform="translate(0 1380) scale(1 ${Math.cos(flap * 1.2)})"><rect x="${360 + w * .31}" y="0" width="${w * .38}" height="98" rx="8" fill="#6B4630"/></g>
      ${flap > .05 ? `<rect x="${360 + w * .31}" y="1380" width="${w * .38}" height="${98 * (1 - Math.cos(flap * 1.2))}" fill="#FFC26B" opacity=".9"/>` : ''}` : ''}</g>`;
  if (open > 0) s += `<path d="M360 1500 L720 1500 L${980 + 300 * open} 2300 L${100 - 300 * open} 2300 Z" fill="#FFC26B" opacity="${.3 * open}"/>`;
  s += `<path d="M-1500 1520 Q-600 1480 0 1510 Q600 1540 1100 1500 Q1800 1480 2700 1540 V2700 H-1500 Z" fill="#2C2638" ${st(z)}/>
    ${[[-300, 1560, 220], [1300, 1580, 260], [200, 1700, 160], [860, 1720, 200]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .45}" fill="#3A3348" ${st(z, .8)}/>`).join('')}
    <path d="M-1500 1520 Q-600 1480 0 1510 Q600 1540 1100 1500 Q1800 1480 2700 1540" fill="none" stroke="#9FC3FF" stroke-width="10" opacity=".25"/>
    <g transform="translate(860 1540)"><ellipse cx="0" cy="0" rx="80" ry="24" fill="#3A86FF" ${st(z)}/><ellipse cx="0" cy="-8" rx="62" ry="14" fill="#C2583A"/>
      ${[-30, -10, 12, 32].map((x, i) => `<circle cx="${x}" cy="${-14 - (i % 2) * 6}" r="9" fill="#D9844A" ${st(z, .4)}/>`).join('')}
      <path d="M-20 -50 q10 -20 0 -40 M10 -54 q10 -20 0 -40" fill="none" stroke="#DCE8FF" stroke-width="${4 / z * 1.2}" stroke-linecap="round" opacity="${.5 + .3 * Math.sin(t * 3)}"/></g>`;
  return s + front;
}
// A human hand + sleeve reaching out (Day 12). No face, no body — the humans stay a mystery.
function humanHand(x0, y0, x1, y1, z, open = 1) {
  const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
  return `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${INK}" stroke-width="${110 + 2 * ow(z)}" stroke-linecap="round"/>
    <path d="M${x0} ${y0} L${x1} ${y1}" stroke="#2F6F7A" stroke-width="110" stroke-linecap="round"/>
    <g transform="translate(${x1} ${y1}) rotate(${a})">
      <rect x="10" y="-44" width="80" height="88" rx="34" fill="#E9B48A" ${st(z)}/>
      ${[-30, -10, 10, 30].map((y, i) => `<rect x="70" y="${y - 9}" width="${60 * open + 20}" height="18" rx="9" fill="#E9B48A" ${st(z, .7)}/>`).join('')}
      <rect x="30" y="-62" width="50" height="20" rx="10" fill="#E9B48A" ${st(z, .7)} transform="rotate(${-30 * open} 30 -52)"/></g>`;
}

// ---- Day 13: inside the lighthouse ----
// Ground room: round stone walls, the front door on the left (doorGap = 0..1 warm light strip), spiral stairs on the right.
// dark = 0..1 blackout drawn over everything except `glow` (eye shine etc.); draft = 0..1 cold air lines toward the stairs.
function lighthouseHall(t, z, o = {}) {
  const { doorGap = 0, dark = 0, draft = 0, front = '', glow = '' } = o;
  let s = `<rect x="-1500" y="-1200" width="4200" height="4200" fill="#2A2436"/>
    <path d="M-600 -600 Q540 -900 1700 -600 V1520 H-600 Z" fill="#3B3350" ${st(z)}/>
    ${Array.from({length: 7}, (_, r) => Array.from({length: 9}, (_, c) => `<rect x="${-560 + c * 260 + (r % 2) * 130}" y="${-500 + r * 260}" width="240" height="240" rx="18" fill="#443B5C" opacity=".7"/>`).join('')).join('')}
    <path d="M-600 -600 Q540 -900 1700 -600" fill="none" stroke="#7FD1FF" stroke-width="${6 / z * 1.2}" opacity=".2"/>
    <rect x="-1500" y="1500" width="4200" height="1400" fill="#1E1A28"/>
    <path d="M-1500 1520 H2700" ${st(z)}/>
    ${Array.from({length: 9}, (_, i) => `<path d="M${-1200 + i * 420} 1520 L${-1500 + i * 520} 2600" stroke="#2C2638" stroke-width="${8 / z}"/>`).join('')}
    <!-- the front door, seen from inside -->
    <path d="M-420 1500 V820 Q-220 640 -20 820 V1500 Z" fill="#5A3A22" ${st(z)}/>
    <path d="M-340 1500 V860 M-220 1500 V800 M-100 1500 V860" ${st(z, .5)}/>
    ${doorGap > 0 ? `<path d="M-20 1500 V820 L${-20 + 50 * doorGap} 830 V1500 Z" fill="#FFC26B"/><path d="M-20 1500 L${300 + 400 * doorGap} 2200 L${-20 + 50 * doorGap} 1500 Z" fill="#FFC26B" opacity=".25"/>` : ''}
    <rect x="-280" y="1380" width="130" height="100" rx="10" fill="#3E2716" ${st(z, .8)}/>
    <!-- spiral staircase -->
    <g transform="translate(1250 0)">
      <rect x="-30" y="-700" width="60" height="2220" fill="#5C5470" ${st(z)}/>
      ${Array.from({length: 12}, (_, i) => { const y = 1440 - i * 190, sx = Math.cos(i * 1.1) * 220, w = 200 + 60 * Math.sin(i * 1.1);
        return `<path d="M0 ${y} L${sx} ${y - 30} L${sx + (sx > 0 ? w : -w) * .4} ${y + 30} Z" fill="#8C7A64" ${st(z, .8)}/>`; }).join('')}
      <path d="M-260 1480 ${Array.from({length: 12}, (_, i) => `L${Math.cos(i * 1.1 + .4) * 300} ${1360 - i * 190}`).join(' ')}" fill="none" ${st(z, .6)}/>
    </g>
    <circle cx="1250" cy="-700" r="160" fill="#0B0912" ${st(z)}/>
    <path d="M1090 -700 A160 160 0 0 1 1410 -700" fill="none" stroke="#7FD1FF" stroke-width="${8 / z}" opacity=".3"/>`;
  if (draft > 0) s += Array.from({length: 7}, (_, i) => { const ph = ((t * .35 + i / 7) % 1), x = lerp(1250, 120, ph), y = 1300 - i * 50 - 200 * Math.sin(ph * 3);
    return `<path d="M${x} ${y} q60 -30 120 0 t120 0" fill="none" stroke="#BFE6FF" stroke-width="${5 / z * 1.2}" stroke-linecap="round" opacity="${draft * .7 * Math.sin(ph * Math.PI)}"/>`; }).join('');
  s += front;
  if (dark > 0) s += `<rect x="-2000" y="-2000" width="6000" height="6000" fill="#05040A" opacity="${dark}"/>`;
  return s + glow;
}
// Lamp room at the top: the big lens, windows to the night sea, a map pinned to the wall with one street circled,
// and the stairwell hole in the floor (rise = 0..1 a huge shadow climbing up it).
function lighthouseMapRoom(t, z, o = {}) {
  const { rise = 0, circle = 1, front = '', lamp = .3 } = o;
  const sw = (x, y) => `<rect x="${x}" y="${y}" width="160" height="16" fill="#C9B99A"/>`;
  let s = skyGrad('skyM', '#060A1E', '#1C1840', '#3E2752') + `
    <rect x="-1500" y="-1200" width="4200" height="4200" fill="#2C2438"/>
    ${[-300, 1100].map(x => `<rect x="${x}" y="200" width="420" height="700" rx="20" fill="url(#skyM)" ${st(z)}/>
      <path d="M${x + 210} 200 V900 M${x} 550 H${x + 420}" ${st(z, .6)}/>`).join('')}
    <g transform="translate(540 -220)"><circle r="${260}" fill="#FFF2B8" opacity="${lamp * .5}"/>
      <rect x="-200" y="-260" width="400" height="460" rx="60" fill="#E8D48A" ${st(z)}/>
      ${[-120, -40, 40, 120].map(x => `<path d="M${x} -240 V180" stroke="#B89B4A" stroke-width="${10}" opacity=".7"/>`).join('')}
      <rect x="-240" y="200" width="480" height="70" fill="#5C5470" ${st(z)}/></g>
    <!-- the map -->
    <g transform="translate(540 760) rotate(-2)">
      <rect x="-360" y="-260" width="720" height="520" fill="#F2E6C8" ${st(z)}/>
      <path d="M-360 -260 L-300 -200 M360 -260 L300 -200" ${st(z, .4)}/>
      <path d="M-360 120 Q-120 60 0 140 T360 100" fill="none" stroke="#7FB0E8" stroke-width="40" opacity=".8"/>
      ${[-300, -120, 60, 240].map(x => `<path d="M${x} -240 V240" stroke="#C9B99A" stroke-width="14"/>`).join('')}
      ${[-180, -40, 80].map(y => `<path d="M-340 ${y} H340" stroke="#C9B99A" stroke-width="14"/>`).join('')}
      ${[[-250, -220], [-80, -130], [100, -220], [160, -10], [-260, 20]].map(([x, y]) => `<rect x="${x}" y="${y}" width="40" height="34" fill="#A08C6A"/>`).join('')}
      <g transform="translate(-150 -60)"><path d="M-22 10 L0 -14 L22 10 V30 H-22 Z" fill="#E63946" ${st(z, .5)}/></g>
      <circle cx="-150" cy="-50" r="${70 + 6 * Math.sin(t * 5)}" fill="none" stroke="#E63946" stroke-width="12" stroke-dasharray="${440 * circle} 440" transform="rotate(-90 -150 -50)"/>
      <g transform="translate(250 160)"><path d="M0 -40 V40 M-30 0 H30" stroke="#17131C" stroke-width="6"/><circle r="16" fill="#FFC300" ${st(z, .5)}/></g>
      <circle cx="0" cy="-262" r="14" fill="#E63946" ${st(z, .5)}/></g>
    <rect x="-1500" y="1500" width="4200" height="1400" fill="#3A3044"/>
    <path d="M-1500 1520 H2700" ${st(z)}/>
    ${Array.from({length: 10}, (_, i) => `<path d="M${-1500 + i * 440} 1520 V2600" stroke="#2C2438" stroke-width="${8 / z}"/>`).join('')}
    <!-- stairwell hole -->
    <ellipse cx="1180" cy="1660" rx="260" ry="90" fill="#05040A" ${st(z)}/>
    <path d="M940 1640 Q1180 1560 1420 1640" fill="none" stroke="#7FD1FF" stroke-width="${6 / z}" opacity=".3"/>`;
  if (rise > 0) {
    const y = lerp(1760, 1560, rise);
    s += `<g clip-path="url(#hole13)"><defs><clipPath id="hole13"><path d="M900 1300 H1460 V1660 Q1180 1750 900 1660 Z"/></clipPath></defs>
      <path d="M1000 ${y + 200} Q1000 ${y - 120} 1180 ${y - 160} Q1360 ${y - 120} 1360 ${y + 200} Z" fill="#05040A"/>
      <circle cx="1120" cy="${y - 60}" r="10" fill="#FF5E5B" opacity="${rise}"/><circle cx="1230" cy="${y - 60}" r="10" fill="#FF5E5B" opacity="${rise}"/></g>`;
  }
  return s + front;
}

// ---- Day 14: the lamp ----
// Key ring hanging from a Shambler's belt: three keys and a paper tag with a tiny house + a circled street.
// (x, y) = the ring's hook; swing = radians; tagBig = 0..1 grows the tag for a readable insert shot.
function keyRing(x, y, s, z, swing = 0, t = 0) {
  const o = OUTLINE / (s * z), k = `stroke="${INK}" stroke-width="${o}" stroke-linejoin="round" stroke-linecap="round"`;
  const glint = .5 + .5 * Math.sin(t * 6);
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${swing * 57.3})">
    <circle cx="0" cy="40" r="34" fill="none" stroke="${INK}" stroke-width="${12 + 2 * o}"/><circle cx="0" cy="40" r="34" fill="none" stroke="#D9DEE8" stroke-width="12"/>
    ${[-40, 0, 40].map((a, i) => `<g transform="translate(0 70) rotate(${a + 8 * Math.sin(t * 3 + i)})">
      <rect x="-12" y="0" width="24" height="90" rx="6" fill="${i === 1 ? '#FFC93C' : '#C9CED8'}" ${k}/>
      <path d="M12 60 h14 v10 h-14 M12 78 h10" ${k} fill="none"/><circle cx="0" cy="0" r="20" fill="${i === 1 ? '#FFC93C' : '#C9CED8'}" ${k}/></g>`).join('')}
    <g transform="translate(-10 74) rotate(${-14 + 6 * Math.sin(t * 2)})">
      <path d="M0 0 L22 30" stroke="#E63946" stroke-width="6"/>
      <rect x="-40" y="30" width="150" height="104" rx="14" fill="#F2E6C8" ${k}/>
      <path d="M-24 64 H94 M-24 94 H94 M10 40 V126 M60 40 V126" stroke="#C9B99A" stroke-width="8"/>
      <path d="M16 80 L32 64 L48 80 V100 H16 Z" fill="#E63946" ${k}/>
      <circle cx="32" cy="84" r="40" fill="none" stroke="#E63946" stroke-width="7"/></g>
    <circle cx="-26" cy="20" r="${10 + 8 * glint}" fill="#FFFFFF" opacity="${.6 * glint}"/>
  </g>`;
}
// Close-up of the giant lighthouse lens with its brass cage; the cats sit on the ledge in front (y = 1500).
// on = 0..1 the lamp switching on (core glow, lens rings light up, beams sweep).
function lighthouseLens(t, z, o = {}) {
  const { on = 0, front = '' } = o;
  let s = skyGrad('skyN', '#060A1E', '#1C1840', '#3E2752') + `
    <rect x="-1500" y="-1200" width="4200" height="4200" fill="url(#skyN)"/>
    ${Array.from({length: 30}, (_, i) => `<circle cx="${(i * 397) % 3400 - 1100}" cy="${(i * 263) % 1400 - 600}" r="${1.5 + i % 3}" fill="#fff" opacity="${.3 + .3 * Math.sin(t * 2 + i)}"/>`).join('')}
    ${[-700, 1780].map(x => `<rect x="${x - 40}" y="-1200" width="80" height="2800" fill="#3A3044" ${st(z)}/>`).join('')}`;
  if (on > 0) s += [0, 1].map(j => { const a = (t * 40 + j * 180) % 360; return `<path d="M540 520 L${540 + 3000 * Math.cos(a * Math.PI / 180) - 300} ${520 + 600 * Math.sin(a * Math.PI / 180) - 500} L${540 + 3000 * Math.cos(a * Math.PI / 180) + 300} ${520 + 600 * Math.sin(a * Math.PI / 180) + 500} Z" fill="#FFF6C8" opacity="${.22 * on}"/>`; }).join('');
  s += `<g transform="translate(540 520)">
      <circle r="${520 + 120 * on}" fill="#FFF2B8" opacity="${.05 + .45 * on}"/>
      <rect x="-420" y="-640" width="840" height="1100" rx="120" fill="${on > .3 ? '#FFF3C2' : '#B8C6D8'}" ${st(z)}/>
      ${[0, 1, 2, 3, 4].map(r => `<ellipse rx="${380 - r * 72}" ry="${520 - r * 96}" cy="-90" fill="none" stroke="${on > .3 ? '#FFD36B' : '#8EA0B8'}" stroke-width="${18}" opacity=".9"/>`).join('')}
      <circle cy="-90" r="${70 + 30 * on}" fill="${on > 0 ? '#FFFFFF' : '#3A3348'}" ${st(z)}/>
      ${on > 0 ? `<circle cy="-90" r="${180 + 40 * Math.sin(t * 9)}" fill="#FFFDE8" opacity="${.6 * on}"/>` : ''}
      ${[-420, -210, 0, 210, 420].map(x => `<path d="M${x} -640 V460" stroke="#B88A3A" stroke-width="22"/><path d="M${x} -640 V460" ${st(z, .5)}/>`).join('')}
      <path d="M-460 -660 H460 M-460 480 H460" stroke="#B88A3A" stroke-width="40"/><path d="M-460 -680 H460 M-460 500 H460" ${st(z, .6)}/></g>
    <rect x="-1500" y="1000" width="4200" height="520" fill="#2C2438"/>
    <rect x="-200" y="1060" width="1480" height="440" fill="#5C5470" ${st(z)}/>
    <rect x="-1500" y="1500" width="4200" height="1400" fill="#3A3044"/><path d="M-1500 1520 H2700" ${st(z)}/>`;
  return s + front;
}

// ---- Day 15 ----
// Outside on the lantern gallery, looking out over the bay. Railing in front, the beach far below on the left,
// the far shore on the horizon. o.beam = beam angle (rad), o.mob 0..1 Shamblers on the beach turn to the lighthouse,
// o.walk = how far they have shuffled toward the base, o.flash 0..1 the light on the far shore, o.front on top.
function lanternGallery(t, z, o = {}) {
  const { beam = t * .9, mob = 0, walk = 0, flash = 0, front = '' } = o;
  let s = skyGrad('skyG', '#060A1E', '#1C1840', '#3E2752') + `
    <rect x="-2000" y="-1400" width="5200" height="4800" fill="url(#skyG)"/>
    ${Array.from({length: 50}, (_, i) => `<circle cx="${(i * 397) % 4400 - 1600}" cy="${(i * 211) % 900 - 700}" r="${1.5 + i % 3}" fill="#fff" opacity="${.3 + .3 * Math.sin(t * 2 + i)}"/>`).join('')}
    <rect x="-2000" y="300" width="5200" height="3000" fill="#13204A"/>
    ${Array.from({length: 30}, (_, i) => `<path d="M${-1800 + ((i * 331 + t * 30) % 4800)} ${330 + (i % 10) * 70} q30 -10 60 0 t60 0" fill="none" stroke="#9FC3FF" stroke-width="${3 / z * 1.2}" opacity=".35"/>`).join('')}
    <!-- far shore + the mystery light -->
    <path d="M300 310 Q700 250 1100 290 Q1500 260 2200 300 V320 H300 Z" fill="#0B0A1C" ${st(z, .6)}/>
    ${[520, 640, 820, 1010].map((x, i) => `<rect x="${x}" y="${285 - i % 2 * 14}" width="${26 + i * 4}" height="${30 + i % 2 * 14}" fill="#0B0A1C"/>`).join('')}
    <circle cx="900" cy="270" r="${10 + 60 * flash}" fill="#FFF6C8" opacity="${.2 + .7 * flash}"/>
    <circle cx="900" cy="270" r="${5 + 8 * flash}" fill="#FFFFFF" opacity="${.35 + .65 * flash}"/>
    <!-- the beach far below -->
    <path d="M-2000 720 Q-900 620 -200 860 Q200 1000 300 1400 V3300 H-2000 Z" fill="#3A3046" ${st(z)}/>
    <path d="M-2000 720 Q-900 620 -200 860 Q200 1000 300 1400" fill="none" stroke="#DCE8FF" stroke-width="${5 / z}" opacity=".5"/>`;
  // the rotating beam (a soft cone from the top of the frame)
  const a = Math.sin(beam);
  s += `<path d="M540 -1400 L${540 + 2600 * a - 420} 1600 L${540 + 2600 * a + 420} 1600 Z" fill="#FFF6C8" opacity="${.16 + .1 * Math.cos(beam)}"/>`;
  // Shamblers on the beach (tiny, lit where the beam passes)
  const mobPos = [[-1500, 860], [-1300, 980], [-1150, 820], [-980, 1060], [-860, 900], [-700, 1180], [-560, 1000], [-430, 1300], [-300, 1120], [-1650, 1120], [-1100, 1260], [-800, 1420]];
  s += mobPos.map(([x, y], i) => {
    const y2 = 760 + (y - 820) * .55, wx = x - 150 + walk * (200 - i * 6), wy = y2 + walk * 90;
    return zombie({ x: wx, y: wy, s: .2 + (wy - 760) / 3000, cam: z, sway: t * 1.4 + i, turn: lerp(-.8, .9, clamp(mob * 1.6 - i * .05)), light: 'cool', glow: mob, flip: i % 3 === 0 });
  }).join('');
  // the gallery railing in the foreground
  s += `<rect x="-2000" y="1500" width="5200" height="1800" fill="#2C2438"/>
    <path d="M-2000 1500 H3200" ${st(z)}/>
    ${Array.from({length: 14}, (_, i) => `<rect x="${-1600 + i * 300}" y="1180" width="22" height="330" fill="#5C5470" ${st(z, .6)}/>`).join('')}
    <rect x="-2000" y="1160" width="5200" height="34" rx="16" fill="#8C7A64" ${st(z)}/>`;
  return s + front;
}
// A single big gold key with a name engraved on its bow (Day 15: "MAY", like the boat). rot in degrees.
function goldKey(x, y, s, z, rot = 0, name = 'MAY', t = 0) {
  const o = OUTLINE / (s * z), k = `stroke="${INK}" stroke-width="${o}" stroke-linejoin="round"`;
  const glint = .5 + .5 * Math.sin(t * 5);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <circle r="${150 + 30 * glint}" fill="#FFF2B8" opacity="${.25 + .2 * glint}"/>
    <rect x="-28" y="40" width="56" height="300" rx="14" fill="#FFC93C" ${k}/>
    <path d="M28 250 h50 v34 h-50 M28 300 h36 v30 h-36" fill="#FFC93C" ${k}/>
    <circle r="100" fill="#FFC93C" ${k}/><circle cy="-50" r="22" fill="#2C2438" ${k}/>
    <text y="40" text-anchor="middle" font-family="Inter" font-weight="900" font-size="70" fill="#8A5A12" letter-spacing="4">${name}</text>
    <path d="M-60 -70 q20 -20 40 -24" fill="none" stroke="#FFF6C8" stroke-width="12" stroke-linecap="round" opacity="${.5 + .5 * glint}"/>
  </g>`;
}
// Behind the giant lens: a brass clockwork timer switch, wires to the lamp, and a paper note taped on it.
// o.tick = seconds (hand angle), o.note 0..1 the note unfolds, o.names = list of names written on it.
function lampTimer(t, z, o = {}) {
  const { note = 0, names = ['BISCUIT', 'SAGE', 'PICKLES', 'BEAN'], front = '' } = o;
  const hand = Math.floor(t * 2) * 6;
  let s = `<rect x="-2000" y="-1400" width="5200" height="4800" fill="#FFE9A8"/>
    <circle cx="540" cy="200" r="1500" fill="#FFF8DA" opacity=".7"/>
    ${Array.from({length: 8}, (_, i) => `<ellipse cx="540" cy="200" rx="${1500 - i * 170}" ry="${1700 - i * 190}" fill="none" stroke="#F2C95A" stroke-width="22" opacity=".45"/>`).join('')}
    <rect x="-2000" y="1300" width="5200" height="2000" fill="#5C5470"/><path d="M-2000 1300 H3200" ${st(z)}/>
    <path d="M540 700 Q300 500 200 -400 M600 700 Q860 480 900 -400" fill="none" stroke="#E63946" stroke-width="18"/>
    <path d="M540 700 Q300 500 200 -400 M600 700 Q860 480 900 -400" fill="none" ${st(z, .5)}/>
    <g transform="translate(560 960)">
      <rect x="-300" y="-300" width="600" height="600" rx="50" fill="#B88A3A" ${st(z)}/>
      <rect x="-300" y="-300" width="600" height="80" rx="40" fill="#D9A94A"/>
      <circle r="220" fill="#FFF4E0" ${st(z)}/>
      ${Array.from({length: 12}, (_, i) => `<path d="M0 -200 V-170" transform="rotate(${i * 30})" ${st(z, .8)}/>`).join('')}
      <path d="M0 0 L0 -150" transform="rotate(${hand})" ${st(z, 1.4)}/>
      <path d="M0 0 L0 -100" transform="rotate(${t * 2})" ${st(z, 2)}/>
      <circle r="18" fill="#E63946" ${st(z, .6)}/>
      <path d="M-210 -10 A210 210 0 0 1 -30 -207" fill="none" stroke="#E63946" stroke-width="20" opacity=".7"/>
      <text y="130" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="${INK}">ON · 18:00</text>
    </g>`;
  if (note > 0) {
    const nk = clamp(note);
    s += `<g transform="translate(${lerp(820, 560, nk)} ${lerp(1240, 1000, nk)}) rotate(${lerp(18, -4, nk)}) scale(${lerp(.4, 1, nk)})">
      <rect x="-280" y="-230" width="560" height="460" fill="#FFFDF3" ${st(z)}/>
      <rect x="-60" y="-260" width="120" height="50" fill="#F2E6C8" opacity=".85" ${st(z, .4)}/>
      ${names.map((n, i) => `<text x="-200" y="${-120 + i * 96}" font-family="'DejaVu Serif',serif" font-style="italic" font-weight="700" font-size="64" fill="#2F4AA8" opacity="${clamp(note * 4 - 1 - i * .5)}">${n}</text>`).join('')}
      <path d="M150 140 q20 -40 40 0 q20 -40 40 0" fill="none" stroke="#E63946" stroke-width="8" opacity="${clamp(note * 4 - 3)}"/></g>`;
  }
  return s + front;
}

// ---- Day 16: down the outside of the lighthouse ----
// The tower seen from the side at night: red/white stripes (x 240..840), lantern gallery + railing at y≈-300,
// the lamp cable hanging from the rail (x≈800) down to the rocks at y≈1900, sea below. o.flash 0..1 lamp burst,
// o.sway = cable swing (px), o.front on top (cats on the cable), o.arms 0..1 Shambler arms reaching over the rail.
function lighthouseOutside(t, z, o = {}) {
  const { flash = 0, sway = 0, front = '', arms = 0 } = o;
  const cab = (y) => 800 + sway * Math.sin(t * 2.1) * clamp((y + 300) / 2200);
  let s = skyGrad('skyO', '#060A1E', '#2A1840', '#7A2E44') + `
    <rect x="-2000" y="-2400" width="5200" height="5600" fill="url(#skyO)"/>
    ${Array.from({length: 46}, (_, i) => `<circle cx="${(i * 397) % 4400 - 1600}" cy="${(i * 263) % 2400 - 2200}" r="${1.5 + i % 3}" fill="#fff" opacity="${.3 + .3 * Math.sin(t * 2 + i)}"/>`).join('')}
    <circle cx="-500" cy="-900" r="260" fill="url(#moon)"/><circle cx="-500" cy="-900" r="70" fill="#F3F7FF"/>
    <rect x="-2000" y="1650" width="5200" height="1600" fill="#13204A"/>
    ${Array.from({length: 24}, (_, i) => `<path d="M${-1800 + ((i * 331 + t * 30) % 4800)} ${1680 + (i % 8) * 40} q30 -10 60 0 t60 0" fill="none" stroke="#9FC3FF" stroke-width="${3 / z * 1.2}" opacity=".35"/>`).join('')}
    <path d="M1500 1660 Q2000 1600 2600 1640 V1670 H1500 Z" fill="#0B0A1C"/>
    <circle cx="2100" cy="1610" r="${8 + 4 * Math.sin(t * 3)}" fill="#FFF6C8" opacity=".8"/>`;
  // tower
  s += `<path d="M300 2000 L360 -260 H720 L780 2000 Z" fill="#E8E2D6" ${st(z)}/>
    ${[0, 1, 2, 3, 4].map(i => { const y0 = -60 + i * 420, y1 = y0 + 210, w0 = 360 - (y0 + 260) * .026, w1 = 360 - (y1 + 260) * .026;
      return `<path d="M${540 - 180 - (y0 + 260) * .026} ${y0} H${540 + 180 + (y0 + 260) * .026} L${540 + 180 + (y1 + 260) * .026} ${y1} H${540 - 180 - (y1 + 260) * .026} Z" fill="#E63946"/>`; }).join('')}
    <path d="M300 2000 L360 -260 H720 L780 2000 Z" fill="none" ${st(z)}/>
    <path d="M700 -200 L760 1980" stroke="#FFFFFF" stroke-width="${10 / z}" opacity=".15"/>
    ${[380, 980, 1500].map(y => `<rect x="500" y="${y}" width="80" height="120" rx="40" fill="#2A2140" ${st(z, .7)}/>`).join('')}
    <!-- lantern room + gallery -->
    <circle cx="540" cy="-560" r="${240 + 260 * flash}" fill="#FFF6C8" opacity="${.25 + .5 * flash}"/>
    <rect x="390" y="-760" width="300" height="420" rx="30" fill="${flash > .2 ? '#FFF3C2' : '#E8D48A'}" ${st(z)}/>
    <path d="M440 -760 V-340 M540 -760 V-340 M640 -760 V-340" stroke="#B88A3A" stroke-width="14"/>
    <path d="M360 -760 L540 -900 L720 -760 Z" fill="#2A2140" ${st(z)}/>
    <rect x="240" y="-300" width="600" height="50" fill="#5C5470" ${st(z)}/>
    ${Array.from({length: 7}, (_, i) => `<rect x="${262 + i * 92}" y="-470" width="16" height="175" fill="#5C5470" ${st(z, .5)}/>`).join('')}
    <rect x="232" y="-490" width="616" height="26" rx="12" fill="#8C7A64" ${st(z)}/>`;
  if (arms > 0) s += [380, 520, 650].map((x, i) => { const r = clamp(arms * 1.5 - i * .25);
    return `<path d="M${x} -470 q${10 * Math.sin(t * 5 + i)} ${-40 * r} ${30 + 20 * Math.sin(t * 4 + i)} ${-90 * r}" stroke="${INK}" stroke-width="${28 + 2 * ow(z)}" stroke-linecap="round" fill="none" opacity="${r}"/>
      <path d="M${x} -470 q${10 * Math.sin(t * 5 + i)} ${-40 * r} ${30 + 20 * Math.sin(t * 4 + i)} ${-90 * r}" stroke="${PAL.zombie}" stroke-width="28" stroke-linecap="round" fill="none" opacity="${r}"/>`; }).join('');
  // the cable
  s += `<path d="M800 -480 Q${cab(700) + 40} 700 ${cab(1900)} 1900" fill="none" stroke="${INK}" stroke-width="${18 + 2 * ow(z)}" stroke-linecap="round"/>
    <path d="M800 -480 Q${cab(700) + 40} 700 ${cab(1900)} 1900" fill="none" stroke="#3A3348" stroke-width="18" stroke-linecap="round"/>
    <path d="M-400 2000 Q100 1820 460 1900 Q800 1840 1200 1960 Q1600 1900 2200 2000 V3300 H-400 Z" fill="#1E1A28" ${st(z)}/>`;
  return s + front;
}
// Where a cat on the lighthouse cable sits at world y (so episodes can hang cats on it).
const cableX = (y, t, sway = 0) => { const k = clamp((y + 480) / 2380); return lerp(800, 800 + sway * Math.sin(t * 2.1), k) + 80 * k * (1 - k); };

// A small battered walkie-talkie radio (Day 16). talk 0..1 = crackle (dial glow, red LED, sound arcs).
function radioProp(x, y, s, z, talk = 0, t = 0, col = '#C8FFB8') {
  const o = OUTLINE / (s * z), k = `stroke="${INK}" stroke-width="${o}" stroke-linejoin="round" stroke-linecap="round"`;
  const led = talk > 0 && Math.sin(t * 14) > 0 ? '#FF5E5B' : '#5A2230';
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${talk * 3 * Math.sin(t * 40)})">
    <rect x="30" y="-210" width="18" height="130" rx="9" fill="#3A3348" ${k}/>
    <rect x="-80" y="-100" width="160" height="220" rx="26" fill="#F2B544" ${k}/>
    <rect x="-56" y="-76" width="112" height="60" rx="10" fill="${talk > 0 ? col : '#5E7F55'}" ${k}/>
    <path d="M-44 -46 ${Array.from({length: 9}, (_, i) => `L${-44 + i * 11} ${-46 + (talk > 0 ? 14 * Math.sin(t * 30 + i * 2) : 0)}`).join(' ')}" fill="none" stroke="#17131C" stroke-width="4"/>
    ${[0, 1, 2, 3].map(r => `<path d="M-50 ${16 + r * 22} H50" stroke="#17131C" stroke-width="7" stroke-linecap="round"/>`).join('')}
    <circle cx="-56" cy="-122" r="12" fill="${led}" ${k}/>
    ${talk > 0 ? [0, 1, 2].map(r => `<path d="M${100 + r * 34} -60 q${20 + r * 8} 50 0 100" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${talk * (.4 + .6 * (Math.sin(t * 9 - r) > 0))}"/>`).join('') : ''}
  </g>`;
}

// Foot of the lighthouse rock at sea level (Day 16): tower base on the left, wet rocks in front (y>1500),
// the rowing boat tied (or not) to an iron ring; the far shore with its light on the horizon.
// o.boat {x, y, rock}; o.inBoat = SVG inside the hull; o.rope 0..1 the loose rope drifting; o.front on top.
function rockLanding(t, z, o = {}) {
  const { boat = { x: 700, y: 1420, rock: 1 }, inBoat = '', rope = 1, front = '', farFlash = 0 } = o;
  let s = skyGrad('skyR', '#060A1E', '#1C1840', '#3E2752') + `
    <rect x="-2000" y="-1400" width="5200" height="4800" fill="url(#skyR)"/>
    ${Array.from({length: 40}, (_, i) => `<circle cx="${(i * 397) % 4400 - 1600}" cy="${(i * 211) % 1500 - 600}" r="${1.5 + i % 3}" fill="#fff" opacity="${.3 + .3 * Math.sin(t * 2 + i)}"/>`).join('')}
    <rect x="-2000" y="1000" width="5200" height="2400" fill="#13204A"/>
    <path d="M500 1000 Q1100 950 1900 990 V1010 H500 Z" fill="#0B0A1C" ${st(z, .6)}/>
    <circle cx="1300" cy="975" r="${8 + 40 * farFlash}" fill="#FFF6C8" opacity="${.5 + .5 * farFlash}"/>
    ${Array.from({length: 26}, (_, i) => `<path d="M${-1800 + ((i * 331 + t * 40) % 4800)} ${1030 + (i % 9) * 50} q30 -10 60 0 t60 0" fill="none" stroke="#9FC3FF" stroke-width="${3 / z * 1.2}" opacity=".4"/>`).join('')}
    <!-- tower base -->
    <path d="M-900 1500 L-760 -1400 H120 L260 1500 Z" fill="#E8E2D6" ${st(z)}/>
    ${[-1200, -500, 200, 900].map(y => `<path d="M${-760 - (y + 1400) * .048} ${y} H${120 + (y + 1400) * .048} L${120 + (y + 350 + 1400) * .048} ${y + 350} H${-760 - (y + 350 + 1400) * .048} Z" fill="#E63946"/>`).join('')}
    <path d="M-900 1500 L-760 -1400 H120 L260 1500 Z" fill="none" ${st(z)}/>
    <path d="M100 -1400 L240 1490" stroke="#FFFFFF" stroke-width="${12 / z}" opacity=".2"/>
    <circle cx="300" cy="1330" r="34" fill="none" stroke="${INK}" stroke-width="${16 + 2 * ow(z)}"/><circle cx="300" cy="1330" r="34" fill="none" stroke="#8E8E99" stroke-width="16"/>`;
  // the loose rope: from the boat's bow, drifting in the water (not tied)
  const bx = boat.x - 200 * (boat.s || 1), by = boat.y - 40;
  s += `<path d="M${bx} ${by} Q${bx - 120} ${by + 80 + 10 * Math.sin(t * 2)} ${bx - 260 - 30 * rope} ${by + 50 + 20 * Math.sin(t * 1.7)}" fill="none" stroke="${INK}" stroke-width="${12 + 2 * ow(z)}" stroke-linecap="round"/>
    <path d="M${bx} ${by} Q${bx - 120} ${by + 80 + 10 * Math.sin(t * 2)} ${bx - 260 - 30 * rope} ${by + 50 + 20 * Math.sin(t * 1.7)}" fill="none" stroke="#D9C48A" stroke-width="12" stroke-linecap="round"/>`;
  s += rowboat(boat.x, boat.y, boat.s || 1, z, boat.rock ?? 1, inBoat, t);
  s += `<path d="M-2000 1560 Q-1200 1480 -500 1540 Q100 1470 420 1560 Q700 1620 1000 1600 Q1500 1560 3200 1660 V3400 H-2000 Z" fill="#2A2232" ${st(z)}/>
    ${[[-700, 1540], [-200, 1520], [360, 1570], [900, 1610]].map(([x, y]) => `<path d="M${x - 90} ${y + 10} Q${x} ${y - 50} ${x + 90} ${y + 10}" fill="#3A3046" ${st(z, .8)}/><path d="M${x - 40} ${y - 18} q30 -10 50 0" fill="none" stroke="#9FC3FF" stroke-width="${5 / z}" opacity=".5"/>`).join('')}`;
  return s + front;
}

// ---- Day 17: off the lighthouse rocks ----
// A little iron balcony bolted to the tower in rockLanding (a Shambler can lean over it). x,y = balcony floor centre.
function towerBalcony(x, y, z) {
  return `<rect x="${x - 170}" y="${y}" width="340" height="26" fill="#3A3348" ${st(z)}/>
    ${[-150, -90, -30, 30, 90, 150].map(dx => `<path d="M${x + dx} ${y} V${y - 120}" ${st(z, .8)}/>`).join('')}
    <path d="M${x - 170} ${y - 120} H${x + 170}" stroke="${INK}" stroke-width="${16 + 2 * ow(z)}" stroke-linecap="round"/>
    <path d="M${x - 170} ${y - 120} H${x + 170}" stroke="#5A5068" stroke-width="16" stroke-linecap="round"/>
    <path d="M${x - 150} ${y + 26} L${x - 60} ${y + 110} M${x + 150} ${y + 26} L${x + 60} ${y + 110}" ${st(z, .8)}/>`;
}
// A Shambler tumbling through the air (zombie rig rotated around its middle). (x, y) = its middle; rot in degrees.
function shamblerFall(x, y, s, z, rot = 0, t = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) translate(0 ${200 * s})">${zombie({ x: 0, y: 0, s, sway: t * 9, cam: z, light: 'cool' })}</g>`;
}
// Water splash column at (x, y) on the sea surface. k 0..1 = life of the splash (rise, fall back, rings).
function waterSplash(x, y, z, k = 0) {
  if (k <= 0 || k >= 1) return '';
  const h = 520 * Math.sin(Math.PI * Math.min(1, k * 1.4)), r = 80 + 260 * k;
  let s = `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .22}" fill="none" stroke="#DCE8FF" stroke-width="${8 / z * 1.2}" opacity="${1 - k}"/>`;
  if (h > 4) s += `<path d="M${x - 110} ${y} Q${x - 80} ${y - h * .7} ${x - 30} ${y - h} Q${x} ${y - h * .6} ${x + 30} ${y - h * .95} Q${x + 80} ${y - h * .7} ${x + 110} ${y} Z" fill="#BFD7FF" ${st(z, .8)} opacity=".95"/>`;
  s += Array.from({length: 12}, (_, i) => { const a = -Math.PI * (.1 + .8 * i / 11), d = 120 + 420 * k;
    return `<circle cx="${x + Math.cos(a) * d}" cy="${y + Math.sin(a) * d * 1.1 + 600 * k * k}" r="${16 - 10 * k}" fill="#DCE8FF" ${st(z, .5)} opacity="${1 - k}"/>`; }).join('');
  return s;
}
// A warm thought bubble: a human hand setting down a full food bowl (the voice that called them for dinner). k 0..1 = fade in.
function dinnerMemory(x, y, s, z, k = 1, t = 0) {
  if (k <= 0) return '';
  const zz = z * s;
  return `<g transform="translate(${x} ${y}) scale(${s * (.85 + .15 * k)})" opacity="${k}">
    <circle cx="-170" cy="330" r="22" fill="#FFF4E0" ${st(zz, .7)}/><circle cx="-120" cy="270" r="34" fill="#FFF4E0" ${st(zz, .7)}/>
    <ellipse cx="0" cy="0" rx="330" ry="230" fill="#FFE2A8" ${st(zz)}/>
    <ellipse cx="0" cy="0" rx="300" ry="200" fill="#FFC26B" opacity=".35"/>
    <rect x="-300" y="60" width="600" height="20" fill="#C98B5A" opacity=".6"/>
    <path d="M-120 60 Q-120 130 0 130 Q120 130 120 60 Z" fill="#E63946" ${st(zz)}/>
    <ellipse cx="0" cy="60" rx="120" ry="24" fill="#8C5A3A" ${st(zz, .7)}/>
    ${[-60, -20, 25, 65].map((dx, i) => `<circle cx="${dx}" cy="${52 - (i % 2) * 8}" r="16" fill="#B3714A" ${st(zz, .5)}/>`).join('')}
    ${humanHand(330, -260, 130 + 10 * Math.sin(t * 2), -40, zz, .9)}
    ${[0, 1, 2].map(i => `<path d="M${-200 + i * 40} ${-60 - i * 30} q-14 -30 0 -60 q14 -30 0 -60" fill="none" stroke="#FFF4E0" stroke-width="8" stroke-linecap="round" opacity="${.4 + .3 * Math.sin(t * 3 + i)}"/>`).join('')}
  </g>`;
}

// ---- Day 18: home again ----
// The family house at dawn under a red apocalypse sky. House 300..1300 x 700..1440; porch deck y 1440..1470;
// crawlspace under the deck y 1470..1580 (lattice on the left, broken open on the right x 960..1320); lawn y>1580.
// Door 680..820 x 1140..1440; big front window 860..1200 x 820..1100. o.door 0..1 open (warm light), o.wobble door rattle,
// o.lit 0..1 window glow, o.under = SVG inside the crawlspace (drawn behind the fascia), o.shape 0..1 silhouette in the window,
// o.bowls 0..1 the four name bowls set on the sill, o.behind = SVG drawn in the doorway, o.front on top.
function homeDawn(t, z, o = {}) {
  const { door = 0, wobble = 0, lit = 1, under = '', shape = 0, bowls = 0, behind = '', front = '' } = o;
  const glow = lit * (.85 + .15 * Math.sin(t * 7) * Math.sin(t * 3.1));
  let s = skyGrad('skyH', '#2B1B3F', '#B83B5E', '#F08A4B') + `
    <rect x="-1500" y="-1200" width="4200" height="2900" fill="url(#skyH)"/>
    <circle cx="1450" cy="1180" r="260" fill="#FFD08A" opacity=".35"/><circle cx="1450" cy="1180" r="120" fill="#FFE2A8" opacity=".9"/>
    ${Array.from({length: 7}, (_, i) => `<path d="M${-1400 + ((i * 520 + t * 18) % 4000)} ${200 + i * 110} q120 -40 260 0 q120 -30 220 0" fill="none" stroke="#FFC26B" stroke-width="${10 / z}" opacity=".25"/>`).join('')}
    <path d="M-1500 1300 ${Array.from({length: 40}, (_, i) => `L${-1500 + i * 110} ${1240 - ((i * 37) % 7) * 34} L${-1500 + i * 110 + 80} ${1240 - ((i * 37) % 7) * 34}`).join(' ')} L2700 1300 Z" fill="#3A2140"/>
    <rect x="-1500" y="1290" width="4200" height="1600" fill="#2E2A3B"/>
    <path d="M240 720 L800 380 L1360 720 Z" fill="#4A2B48" ${st(z)}/>
    <rect x="900" y="430" width="90" height="170" fill="#3A2C4E" ${st(z)}/>
    <rect x="300" y="700" width="1000" height="740" fill="#5B4370" ${st(z)}/>
    <rect x="1000" y="700" width="300" height="740" fill="#4A3560"/>
    <rect x="300" y="700" width="1000" height="740" fill="none" stroke="#FF8A5B" stroke-width="12" opacity=".3" transform="translate(-6 0)"/>
    <rect x="300" y="700" width="1000" height="740" fill="none" ${st(z)}/>`;
  // windows (warm glow from inside)
  const win = (x, y, w, h) => `<rect x="${x - 30}" y="${y - 30}" width="${w + 60}" height="${h + 60}" fill="#FFC26B" opacity="${.25 * glow}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lit > 0 ? '#FFC26B' : '#0E0B16'}" opacity="${lit > 0 ? .55 + .45 * glow : 1}" ${st(z)}/>`;
  s += win(380, 820, 240, 240) + `<path d="M500 820 v240 M380 940 h240" ${st(z, 1.2)}/>`;
  s += win(860, 820, 340, 280);
  // the silhouette (a hunched shape, no face) and the four bowls on the sill
  if (shape > 0) s += `<g opacity="${shape}"><path d="M960 1100 Q960 990 1030 975 Q1000 960 1000 925 Q1000 880 1040 880 Q1080 880 1080 925 Q1080 960 1050 975 Q1120 990 1120 1100 Z" fill="#2A1B2E"/>
      <path d="M1110 1010 Q1150 1050 ${1150 - 20 * bowls} ${1080 + 10 * Math.sin(t * 3)}" stroke="#2A1B2E" stroke-width="26" stroke-linecap="round" fill="none"/></g>`;
  s += `<path d="M1030 820 v280" ${st(z, 1.2)} opacity="${shape > 0 ? .3 : 1}"/><rect x="850" y="1096" width="360" height="22" fill="#6B4F7A" ${st(z, .8)}/>`;
  if (bowls > 0) s += ['BISCUIT', 'SAGE', 'PICKLES', 'BEAN'].map((nm, i) => {
    const k = clamp(bowls * 4 - i), bx = 905 + i * 84;
    return `<g opacity="${k}" transform="translate(${bx} ${1096 - 6 * (1 - k)})"><path d="M-36 -26 Q-36 6 0 6 Q36 6 36 -26 Z" fill="#E63946" ${st(z, .7)}/>
      <ellipse cx="0" cy="-26" rx="36" ry="8" fill="#8C5A3A" ${st(z, .5)}/>
      <text x="0" y="-4" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${nm.length > 5 ? 11 : 14}" fill="#FFF4E0">${nm}</text></g>`; }).join('');
  // door: warm doorway, panel swings open on its left hinge
  const dw = 140 * (1 - .85 * door), dr = wobble * 2.5 * Math.sin(t * 38);
  s += `<rect x="680" y="1140" width="140" height="300" fill="#FFC26B" ${st(z)}/>
    <rect x="680" y="1140" width="140" height="300" fill="#FFF4E0" opacity="${.5 * door}"/>${behind}
    <g transform="rotate(${dr} 680 1440)"><rect x="680" y="1140" width="${dw}" height="300" fill="#3A2A22" ${st(z)}/>
    <circle cx="${680 + dw - 24}" cy="1300" r="${10 * (1 - door * .7)}" fill="#FFC300" ${st(z, .5)}/></g>
    <rect x="660" y="1120" width="180" height="24" fill="#4A2B48" ${st(z, .8)}/>`;
  // porch deck, crawlspace (with whatever hides inside), fascia, lattice, steps
  s += `<rect x="260" y="1470" width="1080" height="110" fill="#0B0812"/>${under}
    <rect x="260" y="1430" width="1080" height="40" fill="#8C5A3A" ${st(z)}/>
    ${Array.from({length: 13}, (_, i) => `<path d="M${300 + i * 82} 1432 v36" ${st(z, .4)}/>`).join('')}
    ${[270, 560, 950, 1330].map(x => `<rect x="${x - 14}" y="1470" width="28" height="110" fill="#6B4630" ${st(z, .8)}/>`).join('')}
    <g opacity=".95">${Array.from({length: 7}, (_, i) => `<path d="M${284 + i * 40} 1470 l60 110 M${344 + i * 40} 1470 l-60 110" stroke="#C98B5A" stroke-width="${10}" />`).join('')}
      ${Array.from({length: 9}, (_, i) => `<path d="M${574 + i * 40} 1470 l40 110 M${614 + i * 40} 1470 l-40 110" stroke="#C98B5A" stroke-width="10"/>`).join('')}
      <path d="M964 1470 l40 60 M1300 1470 l20 40" stroke="#C98B5A" stroke-width="10"/></g>
    <path d="M640 1470 H860 V1500 H640 Z M620 1500 H880 V1535 H620 Z M600 1535 H900 V1580 H600 Z" fill="#7A4E36" ${st(z, .8)}/>
    <path d="M-1500 1580 H2700" ${st(z)}/>
    <path d="M760 1580 L700 2400 H900 L840 1580 Z" fill="#4A3E52" opacity=".8"/>
    <rect x="1440" y="1480" width="20" height="160" fill="#3A2A22" ${st(z, .7)}/><rect x="1400" y="1440" width="100" height="56" rx="10" fill="#3A86FF" ${st(z, .8)}/>`;
  return s + front;
}

// ---- Day 19: inside the family house ----
// Two-storey cutaway. Ground floor y 800..1500: front door on the left (x -260..-60, dawn light spilling in),
// window x 120..440 (y 900..1160) with the four name bowls on the floor below it (x 170..410, y 1500),
// stairs rising from (1000,1500) up-left to the landing at (600,780), kitchen doorway x 1100..1340 (y 1060..1500).
// Upper floor y 100..780: bedroom door x 140..340 (y 470..780), ajar with warm light (o.bedDoor 0..1).
// o.stink 0..1 green smell wisps from the kitchen, o.tuna 0..1 Biscuit's bowl full, o.bowlKnock 0..1 his bowl flipped,
// o.hum 0..1 music notes from the bedroom door, o.dark 0..1 shadow over the ground floor, o.front on top.
function homeHall(t, z, o = {}) {
  const { stink = 0, tuna = 1, bowlKnock = 0, hum = 0, bedDoor = .25, dark = 0, shadow = 0, reach = 0, kitchenArm = 0, front = '' } = o;
  let s = `<rect x="-1500" y="-1200" width="4200" height="4200" fill="#1B1426"/>
    <rect x="-600" y="100" width="2200" height="680" fill="#2B2340" ${st(z)}/>
    <rect x="-600" y="800" width="2200" height="700" fill="#33284A" ${st(z)}/>
    ${Array.from({length: 18}, (_, i) => `<path d="M${-560 + i * 120} 820 v680 M${-560 + i * 120} 120 v660" stroke="#3E3258" stroke-width="${10 / z}" opacity=".6"/>`).join('')}
    <rect x="-600" y="760" width="2200" height="44" fill="#5A3E2E" ${st(z)}/>
    <rect x="-1500" y="1500" width="4200" height="1400" fill="#3A2A22"/>
    ${Array.from({length: 8}, (_, i) => `<path d="M-1500 ${1530 + i * 48 + i * i * 5} H2700" stroke="#24170F" stroke-width="${ow(z) * .5}" opacity=".7"/>`).join('')}
    <path d="M-1500 1500 H2700" ${st(z)}/>
    <!-- front door (open), dawn light on the floor -->
    <rect x="-260" y="1100" width="200" height="400" fill="#F08A4B" ${st(z)}/>
    <path d="M-260 1100 L-210 1120 V1480 L-260 1500 Z" fill="#3A2A22" ${st(z)}/>
    <path d="M-260 1500 H-60 L360 2100 H-420 Z" fill="#F08A4B" opacity=".25"/>
    <!-- window + the four name bowls -->
    <rect x="120" y="900" width="320" height="260" fill="#B83B5E" ${st(z)}/><rect x="120" y="1060" width="320" height="100" fill="#F08A4B" opacity=".7"/>
    <path d="M280 900 v260 M120 1030 h320" ${st(z, 1.1)}/><rect x="100" y="1150" width="360" height="24" fill="#6B4F7A" ${st(z, .8)}/>
    ${['BISCUIT', 'SAGE', 'PICKLES', 'BEAN'].map((nm, i) => { const bx = 170 + i * 80, flip = i === 0 ? bowlKnock : 0;
      return `<g transform="translate(${bx + 120 * flip} ${1500 - 20 * Math.sin(Math.PI * flip)}) rotate(${200 * flip})">
        ${i === 0 && tuna > 0 && flip < .3 ? `<ellipse cx="0" cy="-30" rx="30" ry="10" fill="#FF9FB0" ${st(z, .5)}/>` : ''}
        <path d="M-36 -26 Q-36 6 0 6 Q36 6 36 -26 Z" fill="#E63946" ${st(z, .7)}/><ellipse cx="0" cy="-26" rx="36" ry="8" fill="#8C5A3A" ${st(z, .5)}/>
        <text x="0" y="-4" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${nm.length > 5 ? 11 : 14}" fill="#FFF4E0">${nm}</text></g>`; }).join('')}
    <!-- kitchen doorway (dark, sickly green glow) -->
    <rect x="1100" y="1060" width="240" height="440" fill="#0B1410" ${st(z)}/>
    <rect x="1100" y="1060" width="240" height="440" fill="#7CFF4D" opacity="${.08 + .05 * Math.sin(t * 2)}"/>
    <rect x="1080" y="1040" width="280" height="26" fill="#4A3560" ${st(z, .8)}/>
    <text x="1220" y="1020" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#BFD7FF" opacity=".6">KITCHEN</text>
    <!-- stairs up-left to the landing -->
    <path d="M1000 1500 L600 780 L560 780 L560 1500 Z" fill="#241A30"/>
    ${Array.from({length: 9}, (_, i) => { const x = 1000 - i * 44.4, y = 1500 - i * 80;
      return `<path d="M${x} ${y} H${x - 44.4} V${y - 80}" fill="none" ${st(z, .8)}/><rect x="${x - 44.4}" y="${y - 80}" width="44.4" height="14" fill="#8C5A3A"/>`; }).join('')}
    <path d="M1040 1380 L640 660" ${st(z, .9)}/>${Array.from({length: 6}, (_, i) => `<path d="M${1000 - i * 74} ${1450 - i * 133} v-70" ${st(z, .5)}/>`).join('')}
    <!-- upper floor: bedroom door, warm light leaking -->
    <rect x="140" y="470" width="200" height="310" fill="#FFC26B" ${st(z)}/>
    <path d="M340 780 L${340 + 260 * bedDoor} 1100 L${340 - 40} 780 Z" fill="#FFC26B" opacity="${.18 * bedDoor}"/>
    <rect x="140" y="470" width="${200 * (1 - bedDoor)}" height="310" fill="#5A3A22" ${st(z)}/>
    <circle cx="${140 + 200 * (1 - bedDoor) - 22}" cy="630" r="9" fill="#FFC300" ${st(z, .5)}/>
    <rect x="-200" y="300" width="220" height="180" fill="#1E1630" ${st(z)}/><path d="M-90 300 v180" ${st(z, .8)}/>
    <rect x="1100" y="250" width="260" height="200" rx="8" fill="#5B4370" ${st(z)}/><rect x="1125" y="275" width="210" height="150" fill="#8FA3C8" opacity=".5"/>`;
  if (stink > 0) s += Array.from({length: 6}, (_, i) => { const ph = (t * .3 + i / 6) % 1, x = lerp(1180, 600, ph) + 30 * Math.sin(t * 2 + i), y = 1300 - 100 * Math.sin(ph * 3 + i);
    return `<path d="M${x} ${y} q40 -40 80 0 t80 0" fill="none" stroke="#9BE85A" stroke-width="${8 / z * 1.2}" stroke-linecap="round" opacity="${stink * .7 * Math.sin(ph * Math.PI)}"/>`; }).join('');
  if (hum > 0) s += Array.from({length: 4}, (_, i) => { const ph = (t * .4 + i / 4) % 1, x = 360 + ph * 240 + 20 * Math.sin(t * 3 + i), y = 640 - ph * 260;
    return `<g opacity="${hum * Math.sin(ph * Math.PI)}" transform="translate(${x} ${y}) rotate(${10 * Math.sin(t * 4 + i)})"><ellipse cx="0" cy="0" rx="18" ry="13" fill="#FFC26B" ${st(z, .5)}/>
      <path d="M16 -2 V-60 ${i % 2 ? 'q20 10 26 30' : ''}" fill="none" stroke="#FFC26B" stroke-width="${7 / z}" stroke-linecap="round"/></g>`; }).join('');
  if (shadow > 0) s += hallShadow(t, z, shadow, reach);
  if (kitchenArm > 0) s += kitchenSwipe(t, z, kitchenArm);
  if (dark > 0) s += `<rect x="-1500" y="800" width="4200" height="2200" fill="#05040A" opacity="${dark}"/>`;
  return s + front;
}

// ---- Day 20: the escape ----
// A long human shadow cast from the open bedroom door across the upstairs wall (homeHall o.shadow 0..1 = how far it
// stretches, o.reach 0..1 = its arm stretching toward the landing). Only a silhouette: no face, ever.
function hallShadow(t, z, k = 1, reach = 0) {
  const sx = 1 + 1.6 * k, sway = 3 * Math.sin(t * 1.3);
  const ax = 330 + 360 * k + 300 * reach, ay = 560 + 10 * Math.sin(t * 2);
  return `<path d="M340 780 L${340 + 900 * k} 780 L${340 + 900 * k} 130 L340 470 Z" fill="#FFC26B" opacity="${.12 * k}"/>
    <g opacity="${.82 * k}" fill="#120C1A">
      <g transform="translate(340 780) scale(${sx} 1) skewX(${-12 * k}) rotate(${sway} 0 -300)">
        <path d="M0 0 Q-10 -220 30 -330 Q60 -380 110 -330 Q150 -220 140 0 Z"/>
        <ellipse cx="70" cy="-420" rx="52" ry="60"/><circle cx="70" cy="-500" r="30"/></g>
      <path d="M${340 + 120 * sx} 470 Q${(340 + 120 * sx + ax) / 2} ${ay - 70} ${ax} ${ay}" fill="none" stroke="#120C1A" stroke-width="44" stroke-linecap="round"/>
      ${[-24, -8, 8, 24].map((d, i) => `<path d="M${ax} ${ay + d * .6} l${46 + 10 * reach} ${d * 1.4 + 6 * Math.sin(t * 5 + i)}" stroke="#120C1A" stroke-width="14" stroke-linecap="round"/>`).join('')}</g>`;
}
// The kitchen Shambler's arm swiping out of the kitchen doorway (homeHall o.kitchenArm 0..1 = swipe).
function kitchenSwipe(t, z, k = 1) {
  const a = -60 + 70 * Math.sin(k * Math.PI), x0 = 1110, y0 = 1260;
  return `<g transform="translate(${x0} ${y0}) rotate(${180 + a})">
    <path d="M0 0 H170" stroke="${INK}" stroke-width="${50 + 2 * ow(z)}" stroke-linecap="round"/><path d="M0 0 H110" stroke="#6B3FA0" stroke-width="50" stroke-linecap="round"/>
    <path d="M110 0 H170" stroke="#7FBF5A" stroke-width="40" stroke-linecap="round"/>
    ${[-14, 0, 14].map(d => `<path d="M170 ${d} l34 ${d * .8}" stroke="${INK}" stroke-width="${16 + 2 * ow(z)}" stroke-linecap="round"/><path d="M170 ${d} l34 ${d * .8}" stroke="#7FBF5A" stroke-width="16" stroke-linecap="round"/>`).join('')}</g>`;
}
// A green hand reaching out of a doorway, dangling Bean's lost bell on its blue ribbon. (x0,y0) sleeve start, (x1,y1) wrist.
// Teal sleeve (same as the human on the bed, Day 19), green skin. ring 0..1 swings the bell.
function greenHandBell(x0, y0, x1, y1, z, t = 0, ring = 0, noBell = false) {
  const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, swing = ring * 18 * Math.sin(t * 9);
  const cx = x1 + 90 * Math.cos(a * Math.PI / 180), cy = y1 + 90 * Math.sin(a * Math.PI / 180);
  return `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${INK}" stroke-width="${70 + 2 * ow(z)}" stroke-linecap="round"/>
    <path d="M${x0} ${y0} L${lerp(x0, x1, .55)} ${lerp(y0, y1, .55)}" stroke="#2F6F7A" stroke-width="70" stroke-linecap="round"/>
    <path d="M${lerp(x0, x1, .55)} ${lerp(y0, y1, .55)} L${x1} ${y1}" stroke="#7FBF5A" stroke-width="58" stroke-linecap="round"/>
    <path d="M${lerp(x0, x1, .7)} ${lerp(y0, y1, .7) - 8} l12 10 M${lerp(x0, x1, .85)} ${lerp(y0, y1, .85) + 6} l-10 8" stroke="#3E7A2E" stroke-width="7" stroke-linecap="round"/>
    <g transform="translate(${x1} ${y1}) rotate(${a})">
      <rect x="-6" y="-30" width="58" height="60" rx="24" fill="#7FBF5A" ${st(z)}/>
      ${[-20, -6, 8, 22].map((yy, i) => `<rect x="38" y="${yy - 6}" width="${i === 1 ? 52 : 34}" height="12" rx="6" fill="#7FBF5A" ${st(z, .6)}/>`).join('')}</g>
    ${noBell ? '' : `<g transform="rotate(${swing} ${cx} ${cy})"><path d="M${cx} ${cy} V${cy + 90}" stroke="#3A86FF" stroke-width="8" stroke-linecap="round"/>
      ${bellProp(cx, cy + 130, 1, z, ring, t)}</g>`}`;
}
// The street in front of the house at dawn: homeDawn plus a road (y 1880..2160) with a dashed centre line and a
// kerb, mailboxes and a lamp post. o.shamblers = SVG drawn on the road; o.front on top (passed through to homeDawn last).
function streetDawn(t, z, o = {}) {
  const { shamblers = '', front = '', ...rest } = o;
  return homeDawn(t, z, rest) + `<rect x="-1500" y="1860" width="4200" height="30" fill="#5A5068" ${st(z)}/>
    <rect x="-1500" y="1890" width="4200" height="320" fill="#24202E"/>
    ${Array.from({length: 22}, (_, i) => `<rect x="${-1480 + i * 200}" y="2040" width="110" height="16" rx="6" fill="#FFC26B" opacity=".6"/>`).join('')}
    <path d="M-1500 2210 H2700" ${st(z)}/><rect x="-1500" y="2210" width="4200" height="800" fill="#2E2A3B"/>
    <rect x="-240" y="1640" width="16" height="230" fill="#3A2A22" ${st(z, .7)}/><circle cx="-232" cy="1630" r="26" fill="#FFD08A" opacity=".8" ${st(z, .7)}/>
    ${shamblers}${front}`;
}

// A human seen only from behind (never the face), sitting on the edge of the bed. (x, y) = the seat point on the mattress.
// o.fold 0..1 folding motion of the blanket, o.reach 0..1 her near arm reaching back toward the viewer,
// o.sleeve 0..1 the sleeve sliding up to reveal the forearm, o.skin colour of the bare forearm, o.hum 0..1 head sway.
function humanSeated(x, y, s, z, o = {}) {
  const { fold = 0, reach = 0, sleeve = 0, skin = '#7FBF5A', hum = 0, t = 0 } = o, k = s, w = ow(z) / k;
  const sway = hum * 4 * Math.sin(t * 2.2);
  const ax = lerp(120, 230, reach), ay = lerp(-40, 140, reach), hx = lerp(150, 330, reach), hy = lerp(40, 260, reach);
  const cuff = lerp(1, .25, sleeve);   // fraction of the forearm still covered
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <ellipse cx="0" cy="10" rx="230" ry="30" fill="#000" opacity=".3"/>
    <g transform="rotate(${sway} 0 -200)">
      <path d="M-170 0 Q-190 -260 -110 -330 Q0 -380 110 -330 Q190 -260 170 0 Z" fill="#2F6F7A" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>
      <path d="M40 -340 Q170 -280 170 0 L90 0 Q130 -200 40 -340Z" fill="#245760" opacity=".8"/>
      <path d="M-60 -340 Q0 -310 60 -340" fill="none" stroke="#1E4A52" stroke-width="${w * .8}"/>
      <rect x="-42" y="-400" width="84" height="70" fill="#C99A78" stroke="${INK}" stroke-width="${w}"/>
      <ellipse cx="0" cy="-470" rx="104" ry="112" fill="#4A2F22" stroke="${INK}" stroke-width="${w}"/>
      <circle cx="0" cy="-580" r="52" fill="#4A2F22" stroke="${INK}" stroke-width="${w}"/>
      <path d="M-70 -520 q30 40 0 90 M20 -540 q30 50 -6 110 M70 -500 q10 40 -20 80" fill="none" stroke="#2E1C14" stroke-width="${w * .7}" stroke-linecap="round"/>
      <path d="M-56 -560 h112" stroke="#E63946" stroke-width="${18}" stroke-linecap="round"/>
      <!-- far arm folding the blanket in her lap -->
      <path d="M-150 -280 Q-230 -120 -150 ${-40 - 20 * Math.sin(fold * 6)}" fill="none" stroke="${INK}" stroke-width="${70 + 2 * w}" stroke-linecap="round"/>
      <path d="M-150 -280 Q-230 -120 -150 ${-40 - 20 * Math.sin(fold * 6)}" fill="none" stroke="#2F6F7A" stroke-width="70" stroke-linecap="round"/>
      <path d="M-200 ${-30 - 14 * Math.sin(fold * 6)} q40 -30 90 -6 l20 30 q-60 20 -110 -4z" fill="#FFF8EE" stroke="${INK}" stroke-width="${w * .8}"/>
      <!-- near arm: shoulder -> elbow -> hand, reaching back toward us -->
      <path d="M150 -280 L${ax} ${ay}" stroke="${INK}" stroke-width="${76 + 2 * w}" stroke-linecap="round"/>
      <path d="M150 -280 L${ax} ${ay}" stroke="#2F6F7A" stroke-width="76" stroke-linecap="round"/>
      <path d="M${ax} ${ay} L${hx} ${hy}" stroke="${INK}" stroke-width="${60 + 2 * w}" stroke-linecap="round"/>
      <path d="M${ax} ${ay} L${hx} ${hy}" stroke="${skin}" stroke-width="60" stroke-linecap="round"/>
      ${sleeve > 0 ? `<path d="M${ax + (hx - ax) * .3} ${ay + (hy - ay) * .3} l14 -10 M${ax + (hx - ax) * .55} ${ay + (hy - ay) * .55} l-12 12" stroke="#3E7A2E" stroke-width="10" stroke-linecap="round" opacity="${sleeve}"/>` : ''}
      <path d="M${ax} ${ay} L${lerp(ax, hx, cuff)} ${lerp(ay, hy, cuff)}" stroke="${INK}" stroke-width="${70 + 2 * w}" stroke-linecap="round"/>
      <path d="M${ax} ${ay} L${lerp(ax, hx, cuff)} ${lerp(ay, hy, cuff)}" stroke="#2F6F7A" stroke-width="70" stroke-linecap="round"/>
      <g transform="translate(${hx} ${hy}) rotate(${Math.atan2(hy - ay, hx - ax) * 180 / Math.PI})">
        <rect x="-6" y="-34" width="62" height="68" rx="26" fill="${skin}" stroke="${INK}" stroke-width="${w * .9}"/>
        ${[-22, -6, 10, 26].map(yy => `<rect x="40" y="${yy - 7}" width="${30 + 20 * reach}" height="14" rx="7" fill="${skin}" stroke="${INK}" stroke-width="${w * .6}"/>`).join('')}</g>
    </g></g>`;
}

// ---- Day 21: under the porch ----
// Inside the crawlspace under the front porch, looking out through the lattice at the dawn lawn.
// Deck underside (boards with light slits) y 300..470, joist beam y 470..520; lattice wall y 520..1300 (outside glow behind);
// dirt floor y 1300+; posts at x 80 and 1000. o.legs = [[x, phase], ...] Shambler legs shuffling past outside the lattice,
// o.creak 0..1 the boards bowing under a weight above (x 420..660), o.feet 0..1 two foot shadows blocking the slits,
// o.dust 0..1 dust sifting down, o.hum 0..1 music notes drifting through the gaps, o.front on top.
function crawlspace(t, z, o = {}) {
  const { legs = [], creak = 0, feet = 0, dust = 0, hum = 0, front = '', behind = '', open = 0 } = o;
  let s = `<rect x="-1500" y="-1500" width="4200" height="4800" fill="#0B0812"/>
    <rect x="-200" y="520" width="1480" height="780" fill="#F08A4B"/>
    <rect x="-200" y="520" width="1480" height="380" fill="#B83B5E" opacity=".75"/>
    <rect x="-200" y="1120" width="1480" height="180" fill="#3A2140" opacity=".6"/>`;
  // Shambler legs outside (behind the lattice)
  s += legs.map(([x, ph]) => { const a = 10 * Math.sin(t * 2.4 + ph), bx = x + 30 * Math.sin(t * .6 + ph);
    const leg = (dx, ang) => `<g transform="rotate(${ang} ${bx + dx} 900)"><path d="M${bx + dx} 880 V1250" stroke="#2A1B2E" stroke-width="64" stroke-linecap="round"/>
      <path d="M${bx + dx - 10} 1250 h70" stroke="#2A1B2E" stroke-width="44" stroke-linecap="round"/></g>`;
    return `<g opacity=".92">${leg(-40, a)}${leg(40, -a)}<path d="M${bx - 90} 860 Q${bx} 820 ${bx + 90} 860 L${bx + 80} 940 H${bx - 80} Z" fill="#2A1B2E"/></g>`; }).join('');
  // lattice (diagonal slats) + frame
  s += `<g stroke="#5A3A26" stroke-width="34" stroke-linecap="square">${Array.from({length: 16}, (_, i) => `<path d="M${-600 + i * 150} 520 l780 780 M${-600 + i * 150 + 780} 520 l-780 780"/>`).join('')}</g>
    <g stroke="#C98B5A" stroke-width="10" opacity=".55">${Array.from({length: 16}, (_, i) => `<path d="M${-588 + i * 150} 520 l780 780 M${-612 + i * 150 + 780} 520 l-780 780"/>`).join('')}</g>
    <rect x="-200" y="500" width="1480" height="40" fill="#3A2A22" ${st(z)}/><rect x="-200" y="1290" width="1480" height="30" fill="#3A2A22" ${st(z)}/>`;
  s = s.replace('<g stroke="#5A3A26"', behind + '<g stroke="#5A3A26"');
  if (open > 0) {   // Day 22: a lattice panel (x 600..900) swings open toward us, hinge on the right
    const px = 600, pw = 300, g = pw * open;
    s += `<clipPath id="latGap"><rect x="${px}" y="540" width="${g}" height="750"/></clipPath>
      <g clip-path="url(#latGap)"><rect x="${px}" y="540" width="${pw}" height="750" fill="#F08A4B"/><rect x="${px}" y="540" width="${pw}" height="360" fill="#B83B5E" opacity=".75"/>${behind}</g>
      <clipPath id="latPanel"><rect x="0" y="540" width="${pw}" height="750"/></clipPath>
      <g transform="translate(${px + g} 0) scale(${Math.max(.05, 1 - open)} 1)"><g clip-path="url(#latPanel)" stroke="#6B4630" stroke-width="34">
        ${Array.from({length: 8}, (_, i) => `<path d="M${-600 + i * 150} 540 l750 750 M${-600 + i * 150 + 750} 540 l-750 750"/>`).join('')}</g>
        <rect x="0" y="540" width="${pw}" height="750" fill="none" ${st(z, 1.2)}/></g>`;
  }
  // deck underside: boards with light slits, bowing under a weight
  const bow = (x) => creak * 26 * Math.max(0, Math.cos((x - 540) / 260 * Math.PI / 2)) * (1 + .15 * Math.sin(t * 30) * creak);
  s += `<rect x="-1500" y="-1500" width="4200" height="1800" fill="#1A1220"/>`;
  for (let i = 0; i < 16; i++) {
    const x = -300 + i * 110, dy = bow(x + 55);
    s += `<rect x="${x}" y="${300 + dy}" width="104" height="170" fill="#4A3226" ${st(z, .6)}/>`;
    const gx = x + 107, blocked = feet > 0 && gx > 420 && gx < 680 ? feet : 0;
    s += `<rect x="${gx - 3}" y="${300 + dy}" width="6" height="170" fill="#FFB36B" opacity="${.85 * (1 - blocked)}"/>`;
    s += `<path d="M${gx} ${470 + dy} L${gx - 60} 1300 L${gx + 60} 1300 Z" fill="#FFB36B" opacity="${.05 * (1 - blocked)}"/>`;
  }
  s += `<rect x="-1500" y="470" width="4200" height="50" fill="#3A2A22" ${st(z)}/>
    ${[80, 1000].map(x => `<rect x="${x - 26}" y="470" width="52" height="840" fill="#2E2018" ${st(z, .8)}/>`).join('')}
    <rect x="-1500" y="1300" width="4200" height="1800" fill="#241A16"/><path d="M-1500 1300 H2700" ${st(z)}/>
    ${Array.from({length: 26}, (_, i) => `<ellipse cx="${-400 + (i * 137) % 1900}" cy="${1340 + (i * 71) % 520}" rx="${10 + i % 4 * 6}" ry="${6 + i % 3 * 3}" fill="#3A2C24"/>`).join('')}
    <rect x="-1500" y="1300" width="4200" height="400" fill="#F08A4B" opacity=".06"/>`;
  if (dust > 0) s += Array.from({length: 18}, (_, i) => { const ph = (t * .5 + i / 18) % 1, x = 420 + (i * 53) % 260 + 10 * Math.sin(t * 2 + i);
    return `<circle cx="${x}" cy="${480 + ph * 820}" r="${4 + i % 3 * 2}" fill="#D9B48A" opacity="${dust * .8 * (1 - ph)}"/>`; }).join('');
  if (hum > 0) s += Array.from({length: 4}, (_, i) => { const ph = (t * .35 + i / 4) % 1, x = 460 + i * 60 + 30 * Math.sin(t * 2 + i), y = 480 + ph * 360;
    return `<g opacity="${hum * Math.sin(ph * Math.PI)}" transform="translate(${x} ${y}) rotate(${12 * Math.sin(t * 3 + i)})"><ellipse rx="16" ry="12" fill="#FFC26B" ${st(z, .5)}/>
      <path d="M14 -2 V-52" stroke="#FFC26B" stroke-width="${7 / z}" stroke-linecap="round"/></g>`; }).join('');
  return s + front;
}
// A tiny rolled note pulled out of Bean's bell (Day 21). unroll 0..1 opens it; the human handwriting fades in.
function tinyNote(x, y, s, z, unroll = 1, t = 0, text = "DON'T LET HER IN") {
  const w = lerp(36, 560, easeOut(unroll)), o = OUTLINE / (s * z), k = clamp((unroll - .55) / .35);
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${-4 + 1.5 * Math.sin(t * 2)})">
    <rect x="${-w / 2}" y="-80" width="${w}" height="160" rx="10" fill="#FFF4E0" stroke="${INK}" stroke-width="${o}"/>
    ${[-40, 0, 40].map(yy => `<path d="M${-w / 2 + 20} ${yy + 30} H${w / 2 - 20}" stroke="#BFD7FF" stroke-width="3" opacity=".7"/>`).join('')}
    <ellipse cx="${-w / 2}" cy="0" rx="22" ry="84" fill="#EADBC4" stroke="${INK}" stroke-width="${o}"/>
    <ellipse cx="${w / 2}" cy="0" rx="22" ry="84" fill="#EADBC4" stroke="${INK}" stroke-width="${o}"/>
    <text x="0" y="18" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-weight="700" font-size="46" fill="#2A1B2E" opacity="${k}" transform="rotate(-2)">${text}</text></g>`;
}

// ---- Day 22: the visitor at the lattice ----
// Head and shoulders of "her", seen through the porch lattice (same teal top, brown bun and red band as humanSeated).
// Face stays in shadow: only two glowing green eyes. o.eyes 0..1 eye glow, o.smile 0..1 the eyes curve into a smile,
// o.lean 0..1 leaning closer (bigger, lower).
function latticeVisitor(x, y, s, z, o = {}) {
  const { eyes = 0, smile = 0, lean = 0, t = 0 } = o, k = s * (1 + .25 * lean), w = ow(z) / k;
  const sway = 3 * Math.sin(t * 1.6);
  const eye = (dx) => smile > .5
    ? `<path d="M${dx - 30} -462 Q${dx} ${-462 - 40 * smile} ${dx + 30} -462" fill="none" stroke="#C8FF4D" stroke-width="20" stroke-linecap="round" opacity="${eyes}"/>`
    : `<ellipse cx="${dx}" cy="-470" rx="24" ry="${16 * (1 - smile)}" fill="#C8FF4D" opacity="${eyes}"/>`;
  return `<g transform="translate(${x} ${y + 60 * lean}) scale(${k}) rotate(${sway} 0 -400)">
    <path d="M-230 0 Q-220 -260 -110 -330 Q0 -370 110 -330 Q220 -260 230 0 Z" fill="#1E4A52" stroke="${INK}" stroke-width="${w}"/>
    <rect x="-42" y="-400" width="84" height="70" fill="#3A2A2A" stroke="${INK}" stroke-width="${w}"/>
    <ellipse cx="0" cy="-470" rx="104" ry="112" fill="#2A1B1E" stroke="${INK}" stroke-width="${w}"/>
    <circle cx="0" cy="-585" r="52" fill="#2A1B1E" stroke="${INK}" stroke-width="${w}"/>
    <path d="M-62 -555 h124" stroke="#E63946" stroke-width="18" stroke-linecap="round"/>
    <circle cx="-38" cy="-470" r="${46 * eyes}" fill="#C8FF4D" opacity="${.18 * eyes}"/><circle cx="38" cy="-470" r="${46 * eyes}" fill="#C8FF4D" opacity="${.18 * eyes}"/>
    ${eye(-48)}${eye(48)}</g>`;
}
// Fact card art (Day 22): a cat needs about 1/6 of the light a human needs.
function lightCompareArt() {
  const bulb = (x, y, on) => `<g transform="translate(${x} ${y})"><circle r="20" fill="${on ? '#FFC300' : '#E8DFC9'}" stroke="${INK}" stroke-width="5"/><rect x="-9" y="18" width="18" height="12" fill="#8A8A99" stroke="${INK}" stroke-width="4"/></g>`;
  return `<svg width="640" height="220" viewBox="0 0 640 220">
    <text x="160" y="40" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#17131C">HUMAN</text>
    ${Array.from({length: 6}, (_, i) => bulb(60 + (i % 3) * 100, 90 + Math.floor(i / 3) * 70, true)).join('')}
    <text x="480" y="40" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#17131C">CAT</text>
    ${bulb(400, 90, true)}${Array.from({length: 5}, (_, i) => bulb(400 + ((i + 1) % 3) * 80, 90 + Math.floor((i + 1) / 3) * 70, false)).join('')}
    <text x="480" y="215" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#2E9E4F">1/6 THE LIGHT</text>
    <path d="M320 70 V200" stroke="#17131C" stroke-width="6" stroke-dasharray="10 10"/></svg>`;
}

if (typeof module !== 'undefined') module.exports = { STAGE_DEFS, eyeShine, biscuitRear, extNight, bedroom, doorScene, pov, blinkAt, colanderProp, roofNight, atticNight, atticHatch, shadowCat, atticWindowSea, bellProp, hatchOpen, shamblerInHatch, torchProp, torchBeam, alleyNight, beachNight, rowboat, lighthouseDoor, humanHand, lighthouseHall, lighthouseMapRoom, keyRing, lighthouseLens, lanternGallery, goldKey, lampTimer, lighthouseOutside, cableX, radioProp, rockLanding, towerBalcony, shamblerFall, waterSplash, dinnerMemory, homeDawn, homeHall, humanSeated, hallShadow, kitchenSwipe, greenHandBell, streetDawn, crawlspace, tinyNote, latticeVisitor, lightCompareArt };
