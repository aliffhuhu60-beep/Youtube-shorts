// "100 Hours" — the city set (this series only). Needs tools/engine3d.js + rig.js. Y up, metres.
// Layout: plaza + clock tower spire at origin (balcony at y 54, spire to 74); street grid (block pitch 36 m, roads on
// x/z = 18 + 36k); park NE; river x 205–255 with a suspension bridge at z = 0; elevated monorail loop at x/z = ±90.
const LOOKS = {
  night:   { skyTop: '#06061C', skyMid: '#1E1B4B', skyBot: '#3B2F6B', fog: '#2A2758', amb: .48, dif: .3, sun: [.3, .6, .5], fogDist: 260, fogMax: .55, ground: '#232246', road: '#1A1934', walk: '#3A3866', night: true },
  morning: { skyTop: '#5FA8F5', skyMid: '#A9D4FB', skyBot: '#F8E7C9', fog: '#CFE3F5', amb: .62, dif: .5, sun: [-.6, .55, -.3], fogDist: 520, fogMax: .42, ground: '#5CC46B', road: '#59606E', walk: '#D7DBE2' },
  noon:    { skyTop: '#3E8EEA', skyMid: '#8CC4F7', skyBot: '#DDEFFC', fog: '#CBE2F7', amb: .64, dif: .52, sun: [-.3, .9, -.25], fogDist: 560, fogMax: .4, ground: '#55C063', road: '#5A616F', walk: '#DADDE3' },
  golden:  { skyTop: '#4A6FD0', skyMid: '#F4A65A', skyBot: '#FFD59A', fog: '#F2C192', amb: .56, dif: .55, sun: [.75, .3, -.2], fogDist: 420, fogMax: .45, ground: '#79A85A', road: '#5E5466', walk: '#E8C9A8' },
  dusk:    { skyTop: '#22205E', skyMid: '#C2477A', skyBot: '#FF8A4C', fog: '#9A5E7E', amb: .5, dif: .45, sun: [.85, .12, -.1], fogDist: 330, fogMax: .5, ground: '#4B5A4A', road: '#3E3550', walk: '#8E7488', night: true },
  storm:   { skyTop: '#05070F', skyMid: '#161C33', skyBot: '#27304F', fog: '#1F2740', amb: .44, dif: .22, sun: [.2, .8, .3], fogDist: 180, fogMax: .62, ground: '#18213A', road: '#121A2D', walk: '#2C3654', night: true },
};
const BLD = ['#E8DCC8', '#C9D6E8', '#F1C6A8', '#B9C7B0', '#D9C2E0', '#E9E3D3', '#A9B8CF', '#F2D79B', '#CDB9A4', '#9FB5C9'];
// deterministic random
const hrand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ROADS = [-162, -126, -90, -54, -18, 18, 54, 90, 126, 162];

function buildCity(look) {
  const L = LOOKS[look], S = new Scene3({ fog: L.fog, amb: L.amb, dif: L.dif, sun: L.sun, fogDist: L.fogDist, fogMax: L.fogMax, inkW: 1.4 });
  S.look = look; S.L = L;
  S.disc(0, 0, 0, 2400, 0, L.ground, 48);
  // roads (asphalt strips) + plaza
  for (const r of ROADS) {
    S.face([[r - 5, .02, -190], [r + 5, .02, -190], [r + 5, .02, 190], [r - 5, .02, 190]], L.road, { n: [0, 1, 0], layer: -1, line: false });
    S.face([[-190, .025, r - 5], [190, .025, r - 5], [190, .025, r + 5], [-190, .025, r + 5]], L.road, { n: [0, 1, 0], layer: -1, line: false });
    for (let k = -185; k < 185; k += 9) { S.face([[r - .2, .04, k], [r + .2, .04, k], [r + .2, .04, k + 4], [r - .2, .04, k + 4]], '#F5E6A8', { n: [0, 1, 0], layer: -1, line: false });
      S.face([[k, .045, r - .2], [k + 4, .045, r - .2], [k + 4, .045, r + .2], [k, .045, r + .2]], '#F5E6A8', { n: [0, 1, 0], layer: -1, line: false }); }
  }
  S.disc(0, 0, 0, 13, .06, L.walk, 40); S.disc(0, 0, 13, 13.6, .07, '#9CA3AF', 40);
  // river + bridge
  S.face([[205, .03, -900], [255, .03, -900], [255, .03, 900], [205, .03, 900]], L.night ? '#1B2C56' : '#3B82C4', { n: [0, 1, 0], layer: -1, line: false });
  S.bridgeBroken = false;
  // blocks
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const bx = i * 36, bz = j * 36;
    if (Math.abs(bx) < 20 && Math.abs(bz) < 20) continue;           // plaza
    const seed = i * 17 + j * 31 + 7;
    S.box(bx, 0, bz, 26, .3, 26, L.walk, 0, { line: false });
    if (bx === 36 && bz === -36 || bx === 72 && bz === -36) { park(S, bx, bz, L); continue; }
    if (bx === -36 && bz === 36) { heroRoof(S, bx, bz, L); continue; }
    if (bx === 36 && bz === 36) { tower(S, bx, bz, 16, 40, 16, '#C9D6E8', L, 4242); continue; }
    if (bx === -36 && bz === -36) { bank(S, bx, bz, L); continue; }
    const n = 1 + Math.floor(hrand(seed) * 3), far = Math.hypot(bx, bz) / 200;
    for (let k = 0; k < n; k++) {
      const w = 9 + hrand(seed + k) * 9, d = 9 + hrand(seed + k + 3) * 9, h = 10 + hrand(seed + k + 5) * (28 + 46 * far) + (Math.abs(bx) < 60 && Math.abs(bz) < 60 ? 6 : 0);
      const ox = (k - (n - 1) / 2) * 8 * (hrand(seed + 9) > .5 ? 1 : 0), oz = (k - (n - 1) / 2) * 8 * (hrand(seed + 9) > .5 ? 0 : 1);
      tower(S, bx + ox, bz + oz, w, h, d, BLD[(((seed + k * 3) % BLD.length) + BLD.length) % BLD.length], L, seed + k);
    }
  }
  // clock tower
  const tc = L.night ? '#8E87B8' : '#E7DCC6';
  S.box(0, 0, 0, 11, 40, 11, tc, 0, { top: '#B9AD95' });
  for (let y = 6; y < 40; y += 6) S.box(0, y, 0, 11.6, .6, 11.6, '#B9AD95');
  S.box(0, 40, 0, 9, 13, 9, tc);
  for (const [dx, dz, n] of [[0, 4.55, [0, 0, 1]], [0, -4.55, [0, 0, -1]], [4.55, 0, [1, 0, 0]], [-4.55, 0, [-1, 0, 0]]]) {
    const P = (u, v) => n[2] ? [u, v, dz] : [dx, v, u];
    S.face([P(-3, 43.5), P(3, 43.5), P(3, 49.5), P(-3, 49.5)], L.night ? '#FFE9A8' : '#FFF8E8', { n, emissive: L.night, bias: -.2 });
  }
  S.box(0, 53, 0, 12, .9, 12, '#A39780', 0, { top: '#C8BBA0' });          // balcony
  for (const s of [-1, 1]) { S.box(s * 5.8, 53.9, 0, .3, 1.1, 12, '#6B6253'); S.box(0, 53.9, s * 5.8, 12, 1.1, .3, '#6B6253'); }
  const sp = [[-3.5, 53.9, -3.5], [3.5, 53.9, -3.5], [3.5, 53.9, 3.5], [-3.5, 53.9, 3.5]], top = [0, 76, 0];
  for (let k = 0; k < 4; k++) S.face([sp[k], sp[(k + 1) % 4], top], k % 2 ? '#3F3A6B' : '#514C82');
  // monorail loop
  for (const a of [-90, 90]) for (let k = -90; k <= 90; k += 18) { S.box(a, 0, k, 1.4, 16, 1.4, '#9CA3AF', 0, { line: false }); S.box(k, 0, a, 1.4, 16, 1.4, '#9CA3AF', 0, { line: false }); }
  for (const a of [-90, 90]) { S.box(a, 16, 0, 2.4, .9, 182, '#CBD5E1'); S.box(0, 16, a, 182, .9, 2.4, '#CBD5E1'); }
  // bridge
  bridge(S, L, false);
  // far skyline ring (cheap)
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, r = 420; S.box(Math.cos(a) * r, 0, Math.sin(a) * r, 40, 30 + hrand(i) * 70, 30, L.night ? '#2B2960' : '#9DB3CC', a, { line: false }); }
  // billboards (decals drawn per frame)
  S.boards = [
    { c: [27.6, 27, 36], w: 14, h: 8, yaw: -Math.PI / 2, art: 'toothpaste' },   // west face of the tall tower (36, 36)
    { c: [-36, 18, 26.7], w: 14, h: 8, yaw: Math.PI, art: 'screen' },           // giant screen on the hero-roof building, facing the plaza
  ];
  for (const b of S.boards) decalFrame(S, b);
  return S;
}

function tower(S, x, z, w, h, d, col, L, seed) {
  S.box(x, .3, z, w, h, d, col, 0, { top: L.night ? '#3A3866' : '#BFC4CC' });
  // window strips on all four sides
  const win = L.night ? (hrand(seed) > .3 ? '#FFD98A' : '#5B6AA8') : '#9CC8EE', em = L.night;
  for (let y = 3; y < h - 1.5; y += 3.2) {
    const yy = .3 + y;
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      if (hrand(seed + y * 3 + nx * 7 + nz * 11) < (L.night ? .15 : .05)) continue;
      const lit = em && hrand(seed + y + nx + nz * 5) > .35;
      const P = (u, v) => nz ? [x + u, v, z + nz * (d / 2 + .05)] : [x + nx * (w / 2 + .05), v, z + u];
      const hw = (nz ? w : d) / 2 - 1;
      S.face([P(-hw, yy), P(hw, yy), P(hw, yy + 1.6), P(-hw, yy + 1.6)], lit ? win : (L.night ? '#2D3566' : win), { n: [nx, 0, nz], line: false, emissive: lit, bias: -.05 });
    }
  }
  // rooftop props
  const r = hrand(seed + 99);
  if (r < .35) S.cylinder(x + w * .2, h + .3, z - d * .2, 1.4, 3, '#8B5E3C', 8, { top: '#6B4423' });
  else if (r < .65) S.box(x - w * .2, h + .3, z + d * .15, 3, 1.6, 3, '#9CA3AF');
  if (hrand(seed + 7) > .6) S.line([x, h + .3, z], [x, h + 7, z], '#374151', 4);
}

function heroRoof(S, x, z, L) {
  tower(S, x, z, 18, 30, 18, '#D8C3A5', L, 777);
  S.box(x + 4, 30.3, z + 2, 3, 2.2, 2, '#9CA3AF'); S.box(x - 5, 30.3, z - 4, 2.4, 1.6, 4, '#A1A1AA');   // vents
  S.cylinder(x + 5, 30.3, z - 5, 1.6, 3.4, '#8B5E3C', 8, { top: '#6B4423' });
  for (const s of [-1, 1]) { S.box(x + s * 8.9, 30.3, z, .3, 1, 18, '#6B7280', 0, { line: false }); S.box(x, 30.3, z + s * 8.9, 18, 1, .3, '#6B7280', 0, { line: false }); }
}
function bank(S, x, z, L) {
  S.box(x, .3, z, 20, 13, 18, L.night ? '#8C86B0' : '#EFE6D6', 0, { top: '#B8AD99' });
  S.face([[x - 10.5, 13.3, z + 9], [x + 10.5, 13.3, z + 9], [x, 17, z + 9]], '#E3D6BF', { n: [0, 0, 1] });
  for (let k = -4; k <= 4; k += 2) S.cylinder(x + k * 2.1, .3, z + 10, .55, 12, '#FFFFFF', 8, { noTop: true });
  S.box(x, .3, z + 11.5, 22, .5, 3, '#D1D5DB');
  S.face([[x - 2, .8, z + 9.05], [x + 2, .8, z + 9.05], [x + 2, 5, z + 9.05], [x - 2, 5, z + 9.05]], '#3F2A1E', { n: [0, 0, 1], bias: -.2 });
}
function park(S, x, z, L) {
  S.box(x, .3, z, 26, .1, 26, L.night ? '#1F4D3A' : '#4CC060', 0, { line: false });
  S.trees = S.trees || [];
  for (let k = 0; k < 9; k++) S.trees.push([x - 9 + (k % 3) * 9 + hrand(k + x) * 3, .4, z - 9 + Math.floor(k / 3) * 9 + hrand(k + z) * 3]);
}

function bridge(S, L, broken) {
  const deck = L.night ? '#6B6A8E' : '#C5C9D2';
  if (!broken) S.box(230, 9, 0, 64, 1.2, 9, deck);
  else { S.box(212, 9, 0, 22, 1.2, 9, deck, .15); S.box(248, 9, 0, 22, 1.2, 9, deck, -.18); }
  for (const tx of [213, 247]) for (const s of [-1, 1]) S.box(tx, 0, s * 4, 1.6, 30, 1.6, '#B91C1C');
  for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 16; k++) { const xx = 198 + k * 4, yy = 9 + 21 * Math.pow((xx - 230) / 32, 2) * .95; pts.push([xx, Math.min(30, yy), s * 4]); }
    for (let k = 0; k < 16; k++) if (!broken || Math.abs(pts[k][0] - 230) > 4) S.line(pts[k], pts[k + 1], '#7F1D1D', 6); }
}

// billboard frame (3D) — the art is drawn as an affine decal in drawBoards()
function decalFrame(S, b) {
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  const side = Math.abs(s) > .5;
  S.box(b.c[0] - s * .4, b.c[1] - b.h / 2 - 1, b.c[2] - c * .4, side ? .8 : b.w + 1, b.h + 2, side ? b.w + 1 : .8, '#2B2B33');
}
let CURCAM = null;
function boardCorners(b) {
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw), hw = b.w / 2, hh = b.h / 2;
  // right vector in the board plane; board faces +z after yaw (yaw = -90° → faces -x)
  const R = [c, 0, -s], N = [s, 0, c], o = v3.add(b.c, v3.mul(N, .1));
  return [v3.add(v3.add(o, v3.mul(R, -hw)), [0, hh, 0]), v3.add(v3.add(o, v3.mul(R, hw)), [0, hh, 0]), v3.add(v3.add(o, v3.mul(R, -hw)), [0, -hh, 0])];
}
function addBoards(S, t, arts) {
  for (const b of S.boards) {
    const art = arts[b.art] || BOARD_ART[b.art];
    S.sprite(b.c, () => {
      const cam = CURCAM, pc = boardCorners(b).map(p => toCam(cam, p));
      if (pc.some(p => p[2] < .5)) return '';
      const n = v3.sub(v3.add(b.c, [0, 0, 0]), cam.pos), N = [Math.sin(b.yaw), 0, Math.cos(b.yaw)];
      if (v3.dot(n, N) > 0) return '';                                     // seen from behind
      const [p0, p1, p2] = pc.map(p => proj(cam, p));
      const W = 400, Hh = 400 * b.h / b.w;
      const a = (p1[0] - p0[0]) / W, bb = (p1[1] - p0[1]) / W, cc = (p2[0] - p0[0]) / Hh, d = (p2[1] - p0[1]) / Hh;
      return `<g transform="matrix(${a} ${bb} ${cc} ${d} ${p0[0]} ${p0[1]})">${art(W, Hh, t)}</g>`;
    }, { bias: -14 });
  }
}
const BOARD_ART = {
  toothpaste: (W, H, t) => `<rect width="${W}" height="${H}" fill="#E0F2FE"/><rect width="${W}" height="${H * .28}" fill="#0EA5E9"/><text x="${W / 2}" y="${H * .2}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${H * .16}" fill="#fff">SPARKLE SMILE</text>
    <g transform="translate(${W * .5} ${H * .62}) rotate(-12)"><rect x="-130" y="-26" width="230" height="52" rx="10" fill="#fff" stroke="#121018" stroke-width="5"/><rect x="-130" y="-26" width="70" height="52" rx="10" fill="#EF4444" stroke="#121018" stroke-width="5"/><rect x="100" y="-14" width="26" height="28" fill="#94A3B8" stroke="#121018" stroke-width="5"/></g>
    <circle cx="${W * .86}" cy="${H * .5}" r="${H * .14}" fill="#FDE047" stroke="#121018" stroke-width="5"/><path d="M${W * .82} ${H * .52} q${H * .04} ${H * .06} ${H * .08} 0" fill="none" stroke="#121018" stroke-width="5"/>`,
  ramen: (W, H, t) => `<rect width="${W}" height="${H}" fill="#7F1D1D"/><text x="${W / 2}" y="${H * .62}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${H * .38}" fill="#FDE68A">RAMEN 24/7</text><circle cx="${W * .1}" cy="${H * .5}" r="${H * .2}" fill="#FDE68A" opacity="${.6 + .4 * Math.sin(t * 6)}"/>`,
  screen: (W, H, t) => `<rect width="${W}" height="${H}" fill="#0F172A"/><rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="#1D4ED8"/><text x="${W / 2}" y="${H * .55}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${H * .2}" fill="#fff">CITY NEWS</text>`,
};

// ---------- moving life (re-added every frame) ----------
function addLife(S, t, o = {}) {
  const L = S.L, night = L.night, dens = o.dens ?? 1;
  // cars
  const CARS = ['#EF4444', '#F59E0B', '#22C55E', '#3B82F6', '#F8FAFC', '#A855F7', '#111827', '#FACC15', '#06B6D4'];
  if (!o.noCars) for (let k = 0; k < 70 * dens; k++) {
    const road = ROADS[k % ROADS.length], dir = k % 2 ? 1 : -1, alongX = k % 4 < 2, sp = 9 + hrand(k) * 6;
    const u = ((hrand(k + 1) * 380 + dir * t * sp) % 380 + 380) % 380 - 190, lane = road + dir * 2.2;
    const [x, z] = alongX ? [u, lane] : [lane, u];
    if (Math.abs(x) < 16 && Math.abs(z) < 16) continue;
    if (o.near && Math.hypot(x - o.near[0], z - o.near[2]) > 130) continue;
    const yaw = alongX ? 0 : Math.PI / 2, col = CARS[k % CARS.length];
    S.box(x, .25, z, 4.2, 1.1, 2, col, yaw); S.box(x, 1.35, z, 2.2, .8, 1.8, night ? '#FDE68A' : '#BFDBFE', yaw, { line: true });
    if (night) { const fx = alongX ? x + dir * 2.15 : x, fz = alongX ? z : z + dir * 2.15; S.sprite([fx, .8, fz], (sx, sy, kk) => `<circle cx="${sx}" cy="${sy}" r="${Math.max(2, .9 * kk)}" fill="url(#lampGlow)"/>`); }
  }
  // monorail train
  if (!o.noTrain && !o.trainStop) { const u = (t * 14) % 728; trainAt(S, u, L); }
  // pedestrians near the camera target
  if (o.near && !o.noPeds) {
    const SH = ['#F9A8D4', '#93C5FD', '#FCD34D', '#A7F3D0', '#C4B5FD', '#FDBA74', '#CBD5E1', '#99F6E4'];
    for (let k = 0; k < 120 * dens; k++) {
      const road = ROADS[k % ROADS.length], side = k % 2 ? 1 : -1, alongX = k % 4 < 2, dir = (k % 3) ? 1 : -1;
      const u = ((hrand(k + 5) * 380 + dir * t * 1.3) % 380 + 380) % 380 - 190, lane = road + side * 6.2;
      const [x, z] = alongX ? [u, lane] : [lane, u];
      if (Math.hypot(x - o.near[0], z - o.near[2]) > 60) continue;
      const ph = t * 7 + k;
      S.sprite([x, .3, z], (sx, sy, kk) => char({ x: sx, y: sy, s: kk * .0058, kind: 'person', shirt: SH[k % SH.length], hair: ['short', 'bob', 'bald'][k % 3], hairCol: ['#2B2622', '#7C4A1E', '#C2A26B'][k % 3],
        walk: Math.floor(ph * 12 / 7) * 7 / 12, la: 10 + 14 * Math.sin(ph), ra: 10 - 14 * Math.sin(ph), face: o.pedFace || 'neutral', look: o.pedLook ?? 0, flip: dir < 0, hat: k % 7 === 0 ? 'beanie' : null }));
    }
  }
  // trees + street lamps
  for (const p of (S.trees || [])) S.sprite(p, (sx, sy, kk) => `<path d="M${sx} ${sy} v${-2.6 * kk}" stroke="#5B3A1E" stroke-width="${.4 * kk}"/><circle cx="${sx}" cy="${sy - 4 * kk}" r="${2.2 * kk}" fill="${night ? '#1E5B3E' : '#2EA44F'}" stroke="#121018" stroke-width="${Math.max(1, .08 * kk)}"/><circle cx="${sx - .7 * kk}" cy="${sy - 4.7 * kk}" r="${.8 * kk}" fill="#fff" opacity=".18"/>`);
  if (o.near) for (const r of ROADS) for (let k = -180; k <= 180; k += 18) for (const [x, z] of [[r + 5.6, k], [k, r + 5.6]]) {
    if (Math.hypot(x - o.near[0], z - o.near[2]) > 90) continue;
    S.sprite([x, .3, z], (sx, sy, kk) => `<path d="M${sx} ${sy} v${-5 * kk}" stroke="#121018" stroke-width="${Math.max(1.2, .14 * kk)}"/>${night ? `<circle cx="${sx}" cy="${sy - 5.2 * kk}" r="${2.2 * kk}" fill="url(#lampGlow)"/>` : ''}<circle cx="${sx}" cy="${sy - 5.2 * kk}" r="${.3 * kk}" fill="${night ? '#FFE7A3' : '#F8FAFC'}" stroke="#121018" stroke-width="${Math.max(1, .05 * kk)}"/>`);
  }
  // birds (day) / bats of smoke (night: none)
  if (!night && !o.noBirds) for (let k = 0; k < 14; k++) { const a = t * .25 + k * .45, r = 60 + (k % 4) * 25;
    const p = [Math.cos(a) * r + (o.near ? o.near[0] : 0), 40 + (k % 5) * 6 + Math.sin(t * 2 + k) * 2, Math.sin(a) * r + (o.near ? o.near[2] : 0)], fl = Math.sin(t * 14 + k) * .6;
    S.sprite(p, (sx, sy, kk) => `<path d="M${sx - .9 * kk} ${sy - fl * kk} Q${sx - .4 * kk} ${sy - .3 * kk} ${sx} ${sy} Q${sx + .4 * kk} ${sy - .3 * kk} ${sx + .9 * kk} ${sy - fl * kk}" fill="none" stroke="#121018" stroke-width="${Math.max(1.5, .12 * kk)}" stroke-linecap="round"/>`); }
  // drones
  if (o.drones) for (let k = 0; k < o.drones; k++) { const c = o.droneAt || [0, 20, 0], a = t * .9 + k * 2.4, r = 6 + (k % 5) * 3;
    const p = [c[0] + Math.cos(a) * r, c[1] + Math.sin(t * 1.7 + k) * 2 + (k % 3) * 2, c[2] + Math.sin(a) * r];
    S.sprite(p, (sx, sy, kk) => drone(sx, sy, kk, t + k)); }
  // helicopter
  if (o.heli) { const a = t * .2; const p = [Math.cos(a) * 120, 70, Math.sin(a) * 120 - 40];
    S.sprite(p, (sx, sy, kk) => `<g transform="translate(${sx} ${sy}) scale(${kk / 40})"><ellipse rx="70" ry="34" fill="#334155" stroke="#121018" stroke-width="6"/><path d="M60 0 h90 l20 -18" stroke="#334155" stroke-width="14" fill="none"/><ellipse cx="-24" cy="-6" rx="26" ry="18" fill="#93C5FD"/><path d="M${-120 * Math.cos(t * 40)} -44 L${120 * Math.cos(t * 40)} -44" stroke="#121018" stroke-width="8"/>${night ? `<circle cx="0" cy="40" r="10" fill="#FDE68A"/><path d="M0 40 L-140 600 L140 600Z" fill="#FDE68A" opacity=".12"/>` : ''}</g>`); }
}
function drone(sx, sy, kk, t) {
  const s = kk / 30;
  return `<g transform="translate(${sx} ${sy}) scale(${s})"><rect x="-22" y="-8" width="44" height="16" rx="6" fill="#E5E7EB" stroke="#121018" stroke-width="5"/><circle cx="0" cy="8" r="8" fill="#111" stroke="#121018" stroke-width="4"/><circle cx="2" cy="8" r="3" fill="#EF4444"/>` +
    [-1, 1].map(d => `<path d="M${d * 22} -6 L${d * 34} -16" stroke="#121018" stroke-width="5"/><ellipse cx="${d * 34}" cy="-18" rx="${18 * Math.abs(Math.cos(t * 30))}" ry="3" fill="#9CA3AF"/>`).join('') + `<circle cx="-14" cy="0" r="3" fill="${Math.sin(t * 8) > 0 ? '#22C55E' : '#14532D'}"/></g>`;
}
function trainAt(S, u, L) {
  // loop perimeter: (−90,−90)→(90,−90)→(90,90)→(−90,90)→back; 4 cars 8 m long
  for (let c = 0; c < 4; c++) {
    let w = ((u - c * 9) % 728 + 728) % 728, x, z, yaw;
    if (w < 182) { x = -90 + w - 1; z = -90; yaw = 0; } else if (w < 364) { x = 90; z = -90 + (w - 182) - 1; yaw = Math.PI / 2; }
    else if (w < 546) { x = 90 - (w - 364) + 1; z = 90; yaw = 0; } else { x = -90; z = 90 - (w - 546) + 1; yaw = Math.PI / 2; }
    S.box(x, 16.9, z, 8, 2.6, 2.6, '#F8FAFC', yaw, { top: '#E2E8F0' });
    S.box(x, 18.1, z, 7, .9, 2.7, L.night ? '#FDE68A' : '#60A5FA', yaw, { emissive: L.night, line: false });
    S.box(x, 16.9, z, 8.05, .5, 2.65, '#DC2626', yaw, { line: false });
  }
}
if (typeof module !== 'undefined') module.exports = { LOOKS, buildCity, addLife, addBoards };
