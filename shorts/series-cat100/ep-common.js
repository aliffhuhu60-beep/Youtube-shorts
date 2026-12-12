// 100 Days: Cat Apocalypse — shared episode runtime (from Day 8 on). Needs cats.js + world.js first.
// A scene.html defines: EP = { day, shots: [...], world(i, sh, t, lt, k, z) -> svg, card: {a:[l1,l2], b:[l1,l2], artA(t), artB(t)} }
// then calls runEpisode(EP). Shot fields: scene ('end'|'sub'|other), cam [[k, x, y, zoom, rot], ...], shake, pulse,
// fact (show #fact), growl {text, color, top, size, until}, grade (vignette darkness).

const $ = (id) => document.getElementById(id);
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const bumpAt = (lt, times, w = 7) => times.reduce((m, b) => Math.max(m, Math.exp(-Math.pow((lt - b) * w, 2))), 0);

let STARTS = [], DURS = [];
window.setup = (d) => { DURS = d.durations; let a = 0; STARTS = DURS.map(x => (a += x) - x); };

function camAt(shot, k) {
  const c = shot.cam; let i = 0; while (i < c.length - 2 && k > c[i + 1][0]) i++;
  const [k0, ...a] = c[i], [k1, ...b] = c[i + 1];
  const e = ease(clamp((k - k0) / (k1 - k0 || 1)));
  return a.map((v, j) => lerp(v, b[j], e));
}

// A/B card: "WHAT WOULD YOU DO?" by default (pre-made episodes); voted episodes pass card.title "WHAT SHOULD THEY DO?".
function endCard(t, card) {
  const pulse = 1 + .04 * Math.sin(t * 6);
  return `<rect x="-2000" y="-2000" width="6000" height="6000" fill="#17131C"/>
    <rect x="40" y="380" width="485" height="900" rx="40" fill="#1B1322" stroke="#FFC26B" stroke-width="8"/>
    <rect x="555" y="380" width="485" height="900" rx="40" fill="#0B0912" stroke="#FF5E5B" stroke-width="8"/>
    ${card.artA(t)}${card.artB(t)}
    <text x="282" y="520" text-anchor="middle" font-family="Inter" font-weight="900" font-size="150" fill="#FFC26B" stroke="${INK}" stroke-width="8" paint-order="stroke">A</text>
    <text x="797" y="520" text-anchor="middle" font-family="Inter" font-weight="900" font-size="150" fill="#FF5E5B" stroke="${INK}" stroke-width="8" paint-order="stroke">B</text>
    ${card.a.map((l, j) => `<text x="282" y="${1200 + j * 44}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#FFF4E0">${l}</text>`).join('')}
    ${card.b.map((l, j) => `<text x="797" y="${1200 + j * 44}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#FFF4E0">${l}</text>`).join('')}
    <g transform="translate(540 1400) scale(${pulse})"><rect x="-430" y="-70" width="860" height="120" rx="60" fill="#FFC300" stroke="${INK}" stroke-width="8"/>
    <text y="18" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="${INK}">COMMENT A or B</text></g>
    <text x="540" y="300" text-anchor="middle" font-family="Inter" font-weight="900" font-size="64" fill="#FFF4E0">${card.title || 'WHAT WOULD YOU DO?'}</text>`;
}

// Subscribe scene (same as Day 2+): Bean hops onto the button and presses it; the bell icon rings.
function subscribe(t, lt, next) {
  const press = lt > 1.1, hop = clamp((lt - .4) / .6);
  const bx = lerp(900, 640, easeOut(hop)), by = 1330 - Math.sin(Math.PI * hop) * 260;
  const sq = press ? 1 - .12 * Math.exp(-(lt - 1.1) * 10) : 1;
  const ring = lt > 1.6 ? 18 * Math.sin((lt - 1.6) * 30) * Math.exp(-(lt - 1.6) * 2.5) : 0;
  return `<defs><linearGradient id="sub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB36B"/><stop offset="1" stop-color="#FF6F91"/></linearGradient></defs>
    <rect x="-2000" y="-2000" width="6000" height="6000" fill="url(#sub)"/>
    ${Array.from({length: 26}, (_, i) => { const cx = (i * 173) % 1080, cy = ((i * 97 + lt * 260 * (1 + i % 3)) % 2100) - 200;
      return `<rect x="${cx}" y="${cy}" width="18" height="30" rx="4" fill="${['#FFF4E0', '#FFC300', '#3A86FF', '#17131C'][i % 4]}" transform="rotate(${i * 37 + lt * 90} ${cx} ${cy})" opacity=".85"/>`; }).join('')}
    <text x="540" y="330" text-anchor="middle" font-family="Inter" font-weight="900" font-size="92" fill="#FFF4E0" stroke="${INK}" stroke-width="10" paint-order="stroke">DON'T MISS</text>
    <text x="540" y="450" text-anchor="middle" font-family="Inter" font-weight="900" font-size="120" fill="#FFC300" stroke="${INK}" stroke-width="12" paint-order="stroke">DAY ${next}</text>
    ${cat('sage', { x: 200, y: 1250, s: .72, face: 'happy', blink: blinkAt(t, 0), tail: t * 3 })}
    ${cat('biscuit', { x: 430, y: 1250, s: .72, face: 'happy', blink: blinkAt(t, 1), tail: t * 3.3 })}
    ${cat('pickles', { x: 660, y: 1250, s: .72, face: 'happy', blink: blinkAt(t, 2), tail: t * 3.6, look: 1 })}
    <g transform="translate(540 1480) scale(${sq})">
      <rect x="-330" y="-85" width="660" height="170" rx="85" fill="${press ? '#8E8E99' : '#E53935'}" stroke="${INK}" stroke-width="9"/>
      <text y="26" text-anchor="middle" font-family="Inter" font-weight="900" font-size="70" fill="#fff">${press ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</text></g>
    <g transform="translate(900 1480) rotate(${ring})"><circle r="80" fill="#FFC300" stroke="${INK}" stroke-width="9"/>
      <path d="M-34 22 Q-34 -40 0 -44 Q34 -40 34 22 L44 34 H-44 Z" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><circle cy="44" r="10" fill="#fff" stroke="${INK}" stroke-width="6"/></g>
    ${cat('bean', { x: bx, y: press ? Math.min(by, 1395) : by, s: .72, face: press ? 'happy' : 'determined', tail: t * 4, noBell: EP.beanNoBell })}`;
}

let EP = null;
function runEpisode(ep) {
  EP = ep;
  const n = ep.shots.length;
  window.renderFrame = (t) => {
    let i = STARTS.length - 1; while (i > 0 && t < STARTS[i]) i--;
    const sh = ep.shots[i], d = DURS[i], lt = t - STARTS[i], k = clamp(lt / d);
    let [cx, cy, z, r] = camAt(sh, k);
    if (sh.shake) { const a = sh.shake * 30 * Math.exp(-Math.max(0, lt - (sh.shakeAt || .1)) * 3) * (lt > (sh.shakeAt || .1) ? 1 : 0); cx += a * Math.sin(lt * 61); cy += a * Math.cos(lt * 47); }
    const card = sh.scene === 'end' || sh.scene === 'sub';
    if (!card) { cx += 4 * Math.sin(t * 1.3) / z * 1.2; cy += 3 * Math.sin(t * 1.7) / z * 1.2; }   // hand-held drift
    let w;
    if (sh.scene === 'end') w = endCard(t, ep.card);
    else if (sh.scene === 'sub') w = subscribe(t, lt, ep.day + 1);
    else w = ep.world(i, sh, t, lt, k, z, d);
    $('stage').innerHTML = STAGE_DEFS + `<g transform="translate(540 960) rotate(${r}) scale(${z}) translate(${-cx} ${-cy})">${w}</g>`;

    const tk = clamp(lt / .4);
    $('title').style.opacity = i === 0 ? 1 : 0;
    $('title').style.transform = `scale(${i === 0 ? back(tk) : 1}) rotate(-3deg)`;
    const ck = clamp((lt - .55) / .3);
    $('chose').style.opacity = i === 0 ? ck : 0;
    $('chose').style.transform = `scale(${i === 0 ? back(ck) : 1}) rotate(2deg)`;
    $('hud').style.opacity = i > 0 && i < n - 2 ? 1 : 0;
    $('fact').style.opacity = sh.fact ? clamp(lt / .3) * clamp((d - lt) / .3) : 0;
    $('fact').style.transform = `scale(${sh.fact ? back(clamp(lt / .4)) : 1})`;
    const gr = sh.growl;
    const gk = gr ? clamp((lt - (gr.at || 0)) / .12) * clamp(((gr.until || 1.5) - lt) / .3) : 0;
    $('growl').textContent = gr ? gr.text : '';
    $('growl').style.opacity = gk;
    if (gr) { $('growl').style.color = gr.color || '#FF5E5B'; $('growl').style.top = (gr.top || 420) + 'px'; $('growl').style.fontSize = (gr.size || 130) + 'px'; }
    $('growl').style.transform = `rotate(-8deg) scale(${.9 + .1 * gk})`;

    const g = $('grade').getContext('2d');
    g.clearRect(0, 0, 1080, 1920);
    const v = g.createRadialGradient(540, 820, 280, 540, 960, 1150);
    const pulse = sh.pulse ? .2 + .2 * Math.max(0, Math.sin(lt * 8.7)) : 0;
    const base = card ? .25 : (sh.grade ?? .5);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, pulse ? `rgba(120,0,20,${.5 + pulse})` : `rgba(5,5,20,${base})`);
    g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
  };
}
