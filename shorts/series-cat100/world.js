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
  const { sill = '', beam = 0, flash = 0 } = o;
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

if (typeof module !== 'undefined') module.exports = { STAGE_DEFS, eyeShine, biscuitRear, extNight, bedroom, doorScene, pov, blinkAt, colanderProp, roofNight, atticNight, atticHatch, shadowCat, atticWindowSea, bellProp, hatchOpen, shamblerInHatch };
