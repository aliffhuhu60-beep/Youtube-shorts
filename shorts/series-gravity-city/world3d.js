// Gravity City — the 3D world (needs engine3d.js + people.js). Built once per look (day/night), sprites added per frame.
// Layout (metres): clock tower at the origin; plaza r 18; glass dome at (+34, 0); City Hall + stage at (-34, 0);
// gravity shop at (0, -32); three rings of houses (r 48 / 64 / 80); interior stair-well is a separate scene.
const LOOK = {
  day:   { skyTop: '#6FA6E6', skyBot: '#D3E6F8', fog: '#CFE2F5', amb: .62, dif: .5, sun: [-.45, .8, -.35], fogDist: 420, fogMax: .45 },
  dusk:  { skyTop: '#2B2A6B', skyBot: '#F2A65A', fog: '#8E7FA8', amb: .52, dif: .48, sun: [.6, .25, -.3], fogDist: 320, fogMax: .5 },
  night: { skyTop: '#0A0926', skyBot: '#2E2B6E', fog: '#2C2A5C', amb: .46, dif: .32, sun: [.3, .7, .3], fogDist: 260, fogMax: .55 },
};
const WALLS = ['#F1E3C8', '#CFE3F7', '#F6D6D6', '#DDEFD8', '#F3E9B5', '#E5DAF5'];
const ROOFS = ['#3F5E8C', '#5B6472', '#8C4B3F', '#4A6B53'];

function buildCity(look = 'day') {
  const L = LOOK[look], S = new Scene3({ fog: L.fog, amb: L.amb, dif: L.dif, sun: L.sun, fogDist: L.fogDist, fogMax: L.fogMax });
  S.look = look; S.nightWindows = look !== 'day';
  S.disc(0, 0, 0, 1600, 0, look === 'day' ? '#3FBF5A' : '#1F5E3A', 64);
  S.disc(0, 0, 0, 18, .02, look === 'day' ? '#E4E7EC' : '#5B5A86', 48);
  S.disc(0, 0, 18, 22, .03, look === 'day' ? '#4B5563' : '#2A2946', 48);
  S.disc(0, 0, 8, 9, .04, '#94A3B8', 48);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    S.face([[c * 22 - s * 2, .03, s * 22 + c * 2], [c * 95 - s * 2, .03, s * 95 + c * 2], [c * 95 + s * 2, .03, s * 95 - c * 2], [c * 22 + s * 2, .03, s * 22 - c * 2]], '#D6DAE0', { n: [0, 1, 0], layer: 0, line: false }); }
  S.disc(0, 0, 96, 100, .03, look === 'day' ? '#4B5563' : '#2A2946', 64);
  // clock tower + platform + glass cage
  S.box(0, 0, 0, 6, 40, 6, '#E9DFCB');
  S.box(0, 40, 0, 10, 1.6, 10, '#C8B48F', 0, { top: '#D9C7A3' });
  S.box(0, 41.6, 0, 3.2, 4.2, 3.2, '#DBEAFE', 0, { alpha: .22, line: true });
  S.box(0, 45.8, 0, 3.8, .5, 3.8, '#475569');
  S.box(3.2, 41.6, .5, .7, 1, .7, '#475569');
  // glass dome
  S.disc(34, 0, 0, 15.5, .05, look === 'day' ? '#E4E7EC' : '#5B5A86', 36);
  S.dome(34, 0, 14, { alpha: .2 });
  // City Hall + stage
  S.box(-40, 0, 0, 10, 12, 26, look === 'day' ? '#F2EADB' : '#7B76A8', 0, { top: '#B8A98C' });
  for (let k = -3; k <= 3; k++) S.cylinder(-34.6, 0, k * 3.4, .45, 9, '#FFFFFF', 8, { noTop: true });
  S.box(-37, 9, 0, 6, 1.2, 24, '#E5D8BF');
  S.box(-30, 0, 0, 7, 1.6, 14, '#5B21B6', 0, { top: '#7C3AED' });
  // gravity shop
  S.box(0, 0, -32, 12, 7, 7, '#7C2D12', 0, { top: '#9A3412' });
  S.face([[-4.5, 1.2, -28.45], [4.5, 1.2, -28.45], [4.5, 5.2, -28.45], [-4.5, 5.2, -28.45]], '#FDE68A', { n: [0, 0, 1], emissive: true, bias: -.5 });
  // houses in rings, facing the centre
  [[48, 16], [64, 22], [80, 28]].forEach(([r, n], ri) => {
    for (let i = 0; i < n; i++) {
      const a = (i + .5 * ri) / n * Math.PI * 2;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .25 && r < 50) continue;            // keep the dome side open
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < 6 || Math.abs(z) < 6) continue;                                     // leave the avenues clear
      S.house(x, z, Math.atan2(-x, -z) + Math.PI, WALLS[(i + ri) % WALLS.length], ROOFS[(i * 3 + ri) % ROOFS.length], 1.15);
    }
  });
  // distant hills
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; S.box(Math.cos(a) * 260, 0, Math.sin(a) * 260, 60, 16 + (i * 7) % 22, 40, look === 'day' ? '#7FBF8A' : '#253A5E', a); }
  // ropes from the liars (inside the dome) to bricks
  S.liars = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 3 + (i % 3) * 3; const p = [34 + Math.cos(a) * r, 11.5 - (r - 3) * .5, Math.sin(a) * r];
    S.liars.push(p); S.line([p[0], p[1] - 1.6, p[2]], [p[0] + .3, .4, p[2] + .3], '#7C4A1E', 5); S.box(p[0] + .3, 0, p[2] + .3, .9, .5, .6, '#B45309'); }
  return S;
}

// trees + lamps as sprites (re-added per frame)
function citySprites(S, t, night) {
  [[48, 16], [64, 22], [80, 28]].forEach(([r, n], ri) => { for (let i = 0; i < n; i += 2) { const a = (i + .5 + .5 * ri) / n * Math.PI * 2, x = Math.cos(a) * (r - 6), z = Math.sin(a) * (r - 6);
    if (Math.abs(x) < 6 || Math.abs(z) < 6) continue;
    S.sprite([x, 0, z], (sx, sy, k) => `<path d="M${sx} ${sy} v${-2.2 * k}" stroke="#5B3A1E" stroke-width="${.35 * k}"/><circle cx="${sx}" cy="${sy - 3 * k}" r="${1.5 * k}" fill="${night ? '#1F5E3A' : '#2F9E4F'}" stroke="#16141C" stroke-width="${Math.max(1, .08 * k)}"/><circle cx="${sx - .5 * k}" cy="${sy - 3.5 * k}" r="${.6 * k}" fill="#fff" opacity=".18"/>`); } });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .26, x = Math.cos(a) * 20, z = Math.sin(a) * 20;
    S.sprite([x, 0, z], (sx, sy, k) => `<path d="M${sx} ${sy} v${-4 * k}" stroke="#16141C" stroke-width="${Math.max(1.2, .18 * k)}"/>${night ? `<circle cx="${sx}" cy="${sy - 4.2 * k}" r="${1.6 * k}" fill="url(#lampGlow)"/>` : ''}<circle cx="${sx}" cy="${sy - 4.2 * k}" r="${.28 * k}" fill="${night ? '#FFD37A' : '#F8FAFC'}" stroke="#16141C" stroke-width="${Math.max(1, .06 * k)}"/>`); }
  // upside-down clock face on the tower (billboard)
  S.sprite([0, 33, 3.1], (sx, sy, k) => { const r = 2.3 * k; return `<circle cx="${sx}" cy="${sy}" r="${r * 1.4}" fill="url(#lampGlow)" opacity=".35"/><circle cx="${sx}" cy="${sy}" r="${r}" fill="#FFF7E6" stroke="#16141C" stroke-width="${Math.max(1.5, .12 * k)}"/>` +
    (r > 30 ? Array.from({length: 12}, (_, i) => { const a = i / 12 * Math.PI * 2, x = sx + Math.sin(a) * r * .78, y = sy - Math.cos(a) * r * .78; return `<text x="${x}" y="${y}" transform="rotate(180 ${x} ${y})" text-anchor="middle" dominant-baseline="middle" font-family="Inter" font-weight="900" font-size="${r * .2}" fill="#16141C">${i || 12}</text>`; }).join('') : '') +
    `<path d="M${sx} ${sy} L${sx + Math.sin(-t * 2.5) * r * .7} ${sy - Math.cos(-t * 2.5) * r * .7}" stroke="#16141C" stroke-width="${Math.max(1.5, .1 * k)}" stroke-linecap="round"/><circle cx="${sx}" cy="${sy}" r="${.15 * k}" fill="#EF4444"/>`; }, { bias: -1 });
}

// a person standing in the world: feet at p, height ≈ 1.7 m. o = person() options
const PH = 1.7 / 330;
function addPerson(S, p, o, wob) {
  S.sprite(p, (sx, sy, k) => person({ x: sx, y: sy, s: k * PH * (o.k || 1), wobble: wob, ...o }), { bias: o.bias || 0 });
}
function addUpside(S, p, o, wob) {   // hanging upside-down with the feet up (liars in the dome)
  S.sprite(p, (sx, sy, k) => { const s = k * PH * (o.k || 1); return `<g transform="rotate(180 ${sx} ${sy})">${person({ x: sx, y: sy, s, wobble: wob, ...o })}</g>`; });
}

// interior stair-well of the tower (separate scene)
function buildStairs() {
  const S = new Scene3({ fog: '#E9D9BD', amb: .7, dif: .35, sun: [-.3, .9, -.2], fogDist: 60, fogMax: .6 });
  for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = (i + 1) / 24 * Math.PI * 2, r = 7.5;
    S.face([[Math.cos(a0) * r, -40, Math.sin(a0) * r], [Math.cos(a1) * r, -40, Math.sin(a1) * r], [Math.cos(a1) * r, 30, Math.sin(a1) * r], [Math.cos(a0) * r, 30, Math.sin(a0) * r]], i % 6 === 0 ? '#93C5FD' : '#EDE1CB', { n: [-Math.cos(a0), 0, -Math.sin(a0)], line: i % 6 === 0, layer: 0 }); }
  S.cylinder(0, -40, 0, 1.3, 70, '#D6C7AE', 12, { noTop: true });
  for (let i = 0; i < 120; i++) { const a = i * .38, y = 25 - i * .55; S.box(Math.cos(a) * 4.3, y, Math.sin(a) * 4.3, 4.6, .32, 1.6, i % 2 ? '#C9B593' : '#D8C6A4', -a + Math.PI / 2); }
  return S;
}
const stairAt = (i) => { const a = i * .38; return [Math.cos(a) * 4.3, 25 - i * .55 + .32, Math.sin(a) * 4.3]; };

if (typeof module !== 'undefined') module.exports = { LOOK, buildCity, citySprites, addPerson, addUpside, buildStairs, stairAt, PH };
