// Gravity City — 2.5D diorama sets. Needs people.js first. Every function returns SVG in world space.
// Boxes are drawn with 3 tones (top light, front mid, side dark) + ambient occlusion, so flat SVG reads as clean low-poly 3D.
const ow = (z) => OUTLINE / z;
const stk = (z, w = 1) => `stroke="${INK}" stroke-width="${ow(z) * w}" stroke-linejoin="round" stroke-linecap="round"`;
const snap = (t, fps = 12) => Math.floor(t * fps) / fps;          // stepped "snappy" character time
const blinkAt = (t, off) => ((t * .7 + off) % 3.1) < .1 ? 1 : 0;

const DEFS = `<defs>
  <filter id="bloom" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
  <radialGradient id="glowA" r=".5"><stop offset="0" stop-color="#FFE7A3"/><stop offset=".35" stop-color="#F59E0B" stop-opacity=".7"/><stop offset="1" stop-color="#F59E0B" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowG" r=".5"><stop offset="0" stop-color="#FFF7CC"/><stop offset=".4" stop-color="#EAB308" stop-opacity=".75"/><stop offset="1" stop-color="#EAB308" stop-opacity="0"/></radialGradient>
  <linearGradient id="ao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
  <linearGradient id="skyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#60A5FA"/><stop offset="1" stop-color="#BFDBFE"/></linearGradient>
  <linearGradient id="skyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B0A26"/><stop offset="1" stop-color="#1E1B4B"/></linearGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0F2FE" stop-opacity=".55"/><stop offset=".5" stop-color="#93C5FD" stop-opacity=".18"/><stop offset="1" stop-color="#E0F2FE" stop-opacity=".4"/></linearGradient>
</defs>`;

// 3-tone low-poly box. (x,y) = front-top-left, w×h front face, d = depth.
function box(x, y, w, h, d, col, z, o = {}) {
  const dx = d * .55, dy = -d * .38;
  return `<g>
    <polygon points="${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}" fill="${shade(col, 1.22)}" ${stk(z, .7)}/>
    <polygon points="${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}" fill="${shade(col, .72)}" ${stk(z, .7)}/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>
    <rect x="${x}" y="${y + h * .7}" width="${w}" height="${h * .3}" fill="url(#ao)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${stk(z, .7)}/>${o.inner || ''}</g>`;
}
function sky(night, t) {
  return `<rect x="-3000" y="-6000" width="7000" height="12000" fill="url(#${night ? 'skyN' : 'skyD'})"/>` +
    (night ? Array.from({length: 60}, (_, i) => `<circle cx="${(i * 397) % 2600 - 800}" cy="${(i * 211) % 1800 - 600}" r="${2 + i % 3}" fill="#fff" opacity="${.3 + .3 * Math.sin(t * 2 + i)}"/>`).join('')
           : [[-200, 300, 1], [700, 160, .8], [1300, 420, 1.2], [200, -500, 1]].map(([cx, cy, k]) => `<g transform="translate(${cx + 8 * Math.sin(t * .2)} ${cy}) scale(${k})" opacity=".95"><ellipse rx="140" ry="44" fill="#fff"/><ellipse cx="-60" cy="-26" rx="70" ry="44" fill="#fff"/><ellipse cx="50" cy="-34" rx="80" ry="52" fill="#fff"/><ellipse cx="0" cy="18" rx="150" ry="22" fill="#E2E8F0"/></g>`).join(''));
}
function skyline(z, y, night) {
  const col = night ? '#2E2A6B' : '#94A3B8';
  return Array.from({length: 14}, (_, i) => box(-900 + i * 230, y - 120 - (i * 53) % 260, 170, 120 + (i * 53) % 260, 70, col, z)).join('');
}

// SET 1: the inverted clock tower. Tower top platform at y=600, cage on top, city ground at y=3000.
function towerSet(t, z, o = {}) {
  const { lever = 0, arif = {}, guard = {}, night = false } = o;
  let s = sky(night, t) + skyline(z, 3000, night) + `<rect x="-3000" y="3000" width="7000" height="2000" fill="${C.grass}"/>`;
  s += box(380, 700, 320, 2300, 120, '#E2D6C3', z);
  for (let k = 0; k < 9; k++) s += `<rect x="420" y="${1250 + k * 190}" width="60" height="90" rx="30" fill="#1E3A8A" ${stk(z, .6)}/><rect x="600" y="${1250 + k * 190}" width="60" height="90" rx="30" fill="#1E3A8A" ${stk(z, .6)}/>`;
  // upside-down clock: numerals rotated 180, hands running backwards
  s += `<g transform="translate(540 960)"><circle r="150" fill="url(#glowG)" opacity=".5" filter="url(#bloom)"/><circle r="120" fill="#FFF7E6" ${stk(z)}/>
    ${Array.from({length: 12}, (_, i) => { const a = i / 12 * Math.PI * 2; return `<text x="${Math.sin(a) * 92}" y="${-Math.cos(a) * 92}" transform="rotate(180 ${Math.sin(a) * 92} ${-Math.cos(a) * 92})" text-anchor="middle" dominant-baseline="middle" font-family="Inter" font-weight="900" font-size="26" fill="${INK}">${i === 0 ? 12 : i}</text>`; }).join('')}
    <path d="M0 0 L${Math.sin(-t * 2.6) * 70} ${-Math.cos(-t * 2.6) * 70}" ${stk(z, 1.3)}/><path d="M0 0 L${Math.sin(-t * .3) * 48} ${-Math.cos(-t * .3) * 48}" ${stk(z, 1.6)}/><circle r="10" fill="${C.red}" ${stk(z, .6)}/></g>`;
  s += box(300, 600, 480, 100, 140, '#CBB89A', z);
  // glass cage
  s += `<rect x="440" y="330" width="200" height="270" fill="url(#glass)" ${stk(z)}/>`;
  s += person({ x: 540, y: 598, s: .72, cam: z, shirt: C.red, face: arif.face || 'scared', look: arif.look || 0, blink: blinkAt(snap(t), 1), la: arif.la ?? 25, ra: arif.ra ?? 25, sweat: arif.sweat ?? 1, tape: !!arif.tape, meter: arif.meter, light: night ? 'night' : 'day' });
  s += [470, 510, 570, 610].map(bx => `<path d="M${bx} 330 V600" ${stk(z, .6)} opacity=".7"/>`).join('') +
       `<path d="M455 350 l60 220" stroke="#fff" stroke-width="10" opacity=".6"/>` + box(425, 300, 230, 30, 60, '#475569', z);
  // big red lever
  const la = -40 + 80 * lever;
  s += box(680, 520, 70, 80, 40, '#475569', z) + `<g transform="translate(715 520) rotate(${la})"><path d="M0 0 V-120" stroke="${INK}" stroke-width="${16 + 2 * ow(z)}" stroke-linecap="round"/><path d="M0 0 V-120" stroke="#94A3B8" stroke-width="16" stroke-linecap="round"/><circle cy="-130" r="26" fill="${C.red}" ${stk(z)}/><circle cx="-8" cy="-138" r="8" fill="#FCA5A5"/></g>`;
  s += person({ x: 840, y: 598, s: .78, cam: z, shirt: C.navy, face: guard.face || 'smug', look: -1, blink: blinkAt(snap(t), 2), la: 20, ra: guard.ra ?? 150, mustache: true, cap: true, flip: true });
  return s;
}

// SET 2a: honest people walking heavy in iron boots (split-screen top)
function honestSet(t, z) {
  let s = sky(false, t) + `<rect x="-1500" y="900" width="4000" height="1600" fill="${C.concrete}"/>`;
  for (let i = 0; i < 12; i++) s += `<path d="M${-800 + i * 220} 900 L${-1600 + i * 380} 1800" stroke="#94A3B8" stroke-width="${ow(z) * .5}"/>`;
  for (let j = 0; j < 6; j++) s += `<path d="M-1500 ${960 + j * j * 26 + j * 40} H2500" stroke="#94A3B8" stroke-width="${ow(z) * .5}"/>`;
  s += [-200, 160, 920, 1280].map(x => box(x, 420, 90, 480, 60, '#F1F5F9', z)).join('');
  const tt = snap(t);
  [[150, C.navy], [430, '#7C3AED'], [700, C.navy]].forEach(([x0, col], i) => {
    const x = x0 + ((tt * 40 + i * 30) % 120);
    s += person({ x, y: 1160 + i * 30, s: .72, cam: z, shirt: col, face: 'happy', look: 1, walk: tt * 6 + i, boots: true, la: 20 + 15 * Math.sin(tt * 6), ra: 20 - 15 * Math.sin(tt * 6), tophat: i === 1 });
  });
  return s;
}

// SET 2b: inside the glass dome — liars floating upside down, tied to bricks (split-screen bottom)
function domeInside(t, z) {
  let s = `<rect x="-1500" y="-500" width="4000" height="3000" fill="#BFDBFE"/>
    <path d="M-400 1500 Q540 -1100 1480 1500" fill="url(#glass)" ${stk(z, 1.2)}/>
    ${[-200, 120, 540, 960, 1280].map(x => `<path d="M${x} 1500 Q${540 + (x - 540) * .25} 200 540 160" fill="none" stroke="#fff" stroke-width="6" opacity=".5"/>`).join('')}
    <rect x="-1500" y="1500" width="4000" height="1000" fill="${C.concrete}"/>`;
  const tt = snap(t);
  [[120, 760, C.pink], [330, 600, '#F97316'], [540, 540, C.red], [750, 600, '#A855F7'], [960, 760, '#14B8A6']].forEach(([x, y, col], i) => {
    const sw = 10 * Math.sin(tt * 2 + i), by = 1500;
    s += `<path d="M${x + sw} ${y - 120} Q${x + sw * 2} ${(y + by) / 2} ${x} ${by - 40}" fill="none" stroke="#78350F" stroke-width="6"/>` + box(x - 40, by - 50, 80, 50, 40, '#B45309', z);
    s += `<g transform="rotate(180 ${x + sw} ${y - 130})">${person({ x: x + sw, y: y + 30 - 300 + 300, s: .55, cam: z, shirt: col, face: ['panic', 'sly', 'scared', 'smug', 'panic'][i], la: 150, ra: 150, look: Math.sin(tt + i) })}</g>`;
  });
  return s;
}

// SET 3: bird's-eye of the plaza and the glass dome
function plazaAerial(t, z, night = 0) {
  const g = night ? '#14532D' : C.grass, c = night ? '#3B3A6B' : C.concrete;
  let s = `<rect x="-4000" y="-4000" width="9000" height="9000" fill="${g}"/>
    <ellipse cx="540" cy="960" rx="900" ry="620" fill="${c}" ${stk(z)}/><ellipse cx="540" cy="960" rx="760" ry="520" fill="${shade(c, 1.08)}" ${stk(z, .6)}/>
    ${Array.from({length: 12}, (_, i) => { const a = i / 12 * Math.PI * 2, lx = 540 + Math.cos(a) * 830, ly = 960 + Math.sin(a) * 570;
      return `<circle cx="${lx}" cy="${ly}" r="${night ? 60 : 0}" fill="url(#glowA)"/><circle cx="${lx}" cy="${ly}" r="16" fill="${night ? C.amber : '#475569'}" ${stk(z, .6)}/>`; }).join('')}
    <ellipse cx="560" cy="990" rx="420" ry="300" fill="#000" opacity=".18" filter="url(#soft)"/>
    <ellipse cx="540" cy="960" rx="400" ry="290" fill="#DBEAFE" opacity=".5" ${stk(z, 1.2)}/>`;
  const tt = snap(t);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 120 + (i % 3) * 70;
    s += `<g transform="translate(${540 + Math.cos(a + tt * .2) * r} ${960 + Math.sin(a + tt * .2) * r * .7}) rotate(${a * 57 + 90})"><ellipse rx="22" ry="26" fill="${C.head}" ${stk(z, .5)}/><rect x="-12" y="22" width="24" height="30" rx="12" fill="${[C.red, C.pink, '#A855F7', '#14B8A6'][i % 4]}" ${stk(z, .5)}/></g>`; }
  s += `<ellipse cx="540" cy="960" rx="400" ry="290" fill="url(#glass)" ${stk(z, 1.2)}/><path d="M260 820 q120 -150 320 -170" stroke="#fff" stroke-width="16" opacity=".55" fill="none"/>`;
  return s;
}

// SET 4: spiral staircase inside the tower. Steps on a helix; p = Arif's progress (0..1) down the stairs.
function stairs(t, z, o = {}) {
  const { arif = '' } = o;
  let s = `<rect x="-1500" y="-3000" width="4000" height="9000" fill="#F5E9D7"/>
    ${Array.from({length: 10}, (_, i) => `<rect x="${i % 2 ? 80 : 900}" y="${-1500 + i * 520}" width="90" height="180" rx="45" fill="#93C5FD" ${stk(z, .6)}/><rect x="${i % 2 ? 80 : 900}" y="${-1500 + i * 520}" width="90" height="180" rx="45" fill="#fff" opacity=".25"/>`).join('')}
    <rect x="-1500" y="-3000" width="4000" height="9000" fill="url(#ao)" opacity=".25"/>`;
  const steps = [];
  for (let i = 0; i < 70; i++) { const a = i * .42, cx = 540 + Math.cos(a) * 300, cy = -1400 + i * 62;
    steps.push({ front: Math.sin(a) > 0, svg: box(cx - 90, cy, 180, 26, 70, Math.sin(a) > 0 ? '#D6C3A5' : '#BFAA88', z) }); }
  s += steps.filter(q => !q.front).map(q => q.svg).join('');
  s += box(490, -3000, 100, 9000, 60, '#E7DCC8', z);
  s += steps.filter(q => q.front).map(q => q.svg).join('');
  return s + arif;
}
function stairPos(p) { const i = 12 + p * 40, a = i * .42; return { x: 540 + Math.cos(a) * 300, y: -1400 + i * 62, front: Math.sin(a) > 0 }; }

// SET 5: rising from the city into space (Arif's nightmare)
function skyRise(t, z) {
  return `<defs><linearGradient id="space" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020617"/><stop offset=".45" stop-color="#1E1B4B"/><stop offset=".75" stop-color="#60A5FA"/><stop offset="1" stop-color="#BFDBFE"/></linearGradient></defs>
    <rect x="-2000" y="-4000" width="5000" height="8000" fill="url(#space)"/>
    ${Array.from({length: 90}, (_, i) => `<circle cx="${(i * 397) % 2000 - 460}" cy="${-4000 + (i * 211) % 2600}" r="${2 + i % 3}" fill="#fff" opacity=".8"/>`).join('')}
    <circle cx="200" cy="-2600" r="160" fill="#CBD5E1" ${stk(z)}/><circle cx="160" cy="-2640" r="30" fill="#94A3B8"/>
    ${[[-200, 1500], [600, 1300], [1100, 1700], [100, 900]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="220" ry="60" fill="#fff"/><ellipse cx="-80" cy="-34" rx="100" ry="60" fill="#fff"/><ellipse cx="70" cy="-44" rx="110" ry="70" fill="#fff"/></g>`).join('')}
    ${skyline(z, 2600, false)}<rect x="-2000" y="2600" width="5000" height="2000" fill="${C.grass}"/>`;
}

// SET 6: the gravity-pill shop window
function shopSet(t, z, o = {}) {
  const tt = snap(t);
  let s = `<rect x="-1500" y="-1000" width="4000" height="4000" fill="#FDE68A"/>
    <rect x="-1500" y="1500" width="4000" height="1500" fill="${C.concrete}"/>` + box(80, 380, 920, 1120, 90, '#7C2D12', z) +
    `<rect x="160" y="520" width="760" height="700" fill="#1E293B" ${stk(z)}/>
    <circle cx="540" cy="820" r="${240 + 15 * Math.sin(t * 3)}" fill="url(#glowG)" filter="url(#bloom)"/>` + box(450, 900, 180, 140, 60, '#F1F5F9', z) +
    `<g transform="translate(540 ${830 + 8 * Math.sin(tt * 3)}) rotate(-25)"><rect x="-70" y="-30" width="140" height="60" rx="30" fill="${C.gold}" ${stk(z)}/><rect x="0" y="-30" width="70" height="60" rx="0" fill="${C.pink}"/><rect x="-70" y="-30" width="140" height="60" rx="30" fill="none" ${stk(z)}/><path d="M-50 -14 h40" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/></g>
    ${Array.from({length: 8}, (_, i) => { const a = i / 8 * Math.PI * 2 + t; return `<path d="M${540 + Math.cos(a) * 150} ${820 + Math.sin(a) * 110} l8 -20 l8 20 l20 8 l-20 8 l-8 20 l-8 -20 l-20 -8z" fill="#FFF7CC" opacity="${.5 + .5 * Math.sin(t * 4 + i)}"/>`; }).join('')}
    <rect x="160" y="520" width="760" height="700" fill="url(#glass)" opacity=".6"/><path d="M200 560 l140 620" stroke="#fff" stroke-width="18" opacity=".35"/>
    <g transform="translate(760 1080) rotate(6)"><rect x="-110" y="-44" width="220" height="88" rx="12" fill="#fff" ${stk(z)}/><text y="-6" text-anchor="middle" font-family="Inter" font-weight="900" font-size="28" fill="${INK}">GRAVITY PILL</text><text y="30" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="${C.red}">10,000 COINS</text></g>
    <rect x="60" y="300" width="960" height="110" rx="20" fill="${C.navy}" ${stk(z)}/><text x="540" y="375" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="${C.gold}">GRAVITY GOODS</text>`;
  return s + (o.front || '');
}

// SET 7: night plaza with the dome and an amber eclipse ring. n = 0 day .. 1 night
function nightPlaza(t, z, n = 1) {
  let s = `<rect x="-2000" y="-3000" width="5000" height="6000" fill="url(#skyD)"/><rect x="-2000" y="-3000" width="5000" height="6000" fill="url(#skyN)" opacity="${n}"/>
    ${Array.from({length: 40}, (_, i) => `<circle cx="${(i * 397) % 2400 - 700}" cy="${(i * 211) % 1100 - 300}" r="${2 + i % 3}" fill="#fff" opacity="${n * (.4 + .3 * Math.sin(t * 2 + i))}"/>`).join('')}
    <g transform="translate(540 ${420 - 80 * n})" opacity="${n}"><circle r="${200 + 10 * Math.sin(t * 2)}" fill="url(#glowA)" filter="url(#bloom)"/><circle r="120" fill="#0B0A26"/><circle r="120" fill="none" stroke="${C.amber}" stroke-width="14" filter="url(#bloom)"/></g>
    ${skyline(z, 1500, n > .5)}<rect x="-2000" y="1500" width="5000" height="1500" fill="${n > .5 ? '#14532D' : C.grass}"/>
    <ellipse cx="540" cy="1640" rx="900" ry="140" fill="${n > .5 ? '#3B3A6B' : C.concrete}" ${stk(z)}/>
    <path d="M140 1600 Q540 700 940 1600 Z" fill="url(#glass)" ${stk(z, 1.2)}/><path d="M220 1500 q120 -560 300 -640" stroke="#fff" stroke-width="12" opacity=".5" fill="none"/>`;
  s += [-200, 220, 860, 1280].map(x => `<path d="M${x} 1640 V1380" ${stk(z, 1.2)}/><circle cx="${x}" cy="1370" r="${80 * n}" fill="url(#glowA)"/><circle cx="${x}" cy="1370" r="18" fill="${n > .3 ? C.amber : '#475569'}" ${stk(z, .6)}/>`).join('');
  return s;
}

// SET 8: night stage with the Mayor, a mic, spotlights and a crowd (seen from behind)
function stageSet(t, z, o = {}) {
  const { mayor = '', arif = '', crowd = true, extra = '' } = o;
  let s = `<rect x="-2000" y="-3000" width="5000" height="6000" fill="url(#skyN)"/>
    ${Array.from({length: 40}, (_, i) => `<circle cx="${(i * 397) % 2400 - 700}" cy="${(i * 211) % 1400 - 2000}" r="${2 + i % 3}" fill="#fff" opacity="${.4 + .3 * Math.sin(t * 2 + i)}"/>`).join('')}
    <g transform="translate(540 260)"><circle r="190" fill="url(#glowA)" filter="url(#bloom)"/><circle r="110" fill="#0B0A26"/><circle r="110" fill="none" stroke="${C.amber}" stroke-width="12"/></g>
    <rect x="80" y="540" width="920" height="560" fill="#312E81" ${stk(z)}/><path d="M80 540 h920 v60 h-920z" fill="${C.gold}" ${stk(z, .6)}/>
    <text x="540" y="590" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="${INK}">CITY HALL</text>`;
  s += box(100, 1100, 880, 170, 120, '#4C1D95', z);
  s += [[260, -18], [820, 18]].map(([x, r]) => `<path d="M${x} 300 L${x - 260 + r * 6} 1110 L${x + 260 + r * 6} 1110 Z" fill="${C.amber}" opacity=".14"/>`).join('');
  s += `<path d="M560 1100 V920" ${stk(z, 1)}/><ellipse cx="560" cy="912" rx="18" ry="26" fill="#334155" ${stk(z, .7)}/>`;
  s += mayor + arif + extra;
  if (crowd) { const tt = snap(t);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
      const x = -80 + i * 150 + (r % 2) * 75, y = 1420 + r * 150, bob = 6 * Math.sin(tt * 4 + i + r);
      s += `<ellipse cx="${x}" cy="${y + bob}" rx="${62 + r * 6}" ry="${74 + r * 6}" fill="${shade('#CBD5E1', .55 + r * .12)}" ${stk(z, .8)}/><path d="M${x - 50} ${y + 70} q50 -40 100 0 v200 h-100z" fill="${['#1E3A8A', '#7C3AED', '#0F766E', '#9F1239'][(i + r) % 4]}" ${stk(z, .8)}/>`;
    } }
  return s;
}

if (typeof module !== 'undefined') module.exports = { DEFS, box, towerSet, honestSet, domeInside, plazaAerial, stairs, stairPos, skyRise, shopSet, nightPlaza, stageSet, snap, blinkAt };
