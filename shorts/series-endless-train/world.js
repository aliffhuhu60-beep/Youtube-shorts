// The Endless Train — sets. Every location is built here so it can be reused in later episodes.
// Palettes: inside the train = warm beige / red / teal + tungsten; night outside = blue-gray fog;
// "stopped / wrong" = gray-purple with yellow strip lights; cab = deep purple + starlight.
(function () {
  const T = THREE, { makeAvatar, CAST, passenger, sit } = Blocky;
  const { rbox, mat } = window;

  function textTex(lines, o = {}) {
    const W = o.w || 1024, H = o.h || 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = o.bg || '#f3e6c8'; g.fillRect(0, 0, W, H);
    if (o.border !== false) { g.strokeStyle = o.fg || '#3a2a20'; g.lineWidth = W * 0.02; g.strokeRect(W * 0.03, H * 0.05, W * 0.94, H * 0.9); }
    g.fillStyle = o.fg || '#3a2a20'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((ln, i) => {
      const [txt, size] = Array.isArray(ln) ? ln : [ln, o.size || 110];
      g.font = `900 ${size}px Nunito`;
      g.fillText(txt, W / 2, H * (0.5 + (i - (n - 1) / 2) * (o.lh || 0.26)));
    });
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  function sign(lines, w, h, o = {}) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: textTex(lines, Object.assign({ w: 1024, h: Math.round(1024 * h / w) }, o)), roughness: 0.6, emissive: o.glow ? 0xffffff : 0x000000, emissiveIntensity: o.glow || 0, emissiveMap: null }));
    if (o.glow) m.material.emissiveMap = m.material.map;
    return m;
  }

  function dust(n, box, color = 0xfff1c9, size = 0.06) {
    const g = new T.BufferGeometry(), p = new Float32Array(n * 3), seed = [];
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * box[0]; p[i * 3 + 1] = Math.random() * box[1]; p[i * 3 + 2] = (Math.random() - 0.5) * box[2]; seed.push(Math.random() * 10); }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
    const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    const pts = new T.Points(g, new T.PointsMaterial({ color, size, map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.8 }));
    const base = p.slice();
    pts.userData.tick = (t) => {
      for (let i = 0; i < n; i++) {
        p[i * 3] = base[i * 3] + Math.sin(t * 0.3 + seed[i]) * 0.3;
        p[i * 3 + 1] = (base[i * 3 + 1] + t * 0.08 + seed[i]) % box[1];
        p[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.25 + seed[i]) * 0.3;
      }
      g.attributes.position.needsUpdate = true;
    };
    return pts;
  }

  function stringLights(len, y, x, count, warm = 0xffd27a) {
    const grp = new T.Group();
    const bulbM = new T.MeshBasicMaterial({ color: warm });
    for (let i = 0; i < count; i++) {
      const z = -len / 2 + (i + 0.5) * len / count;
      const b = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), bulbM); b.position.set(x + Math.sin(i * 1.7) * 0.05, y - Math.abs(Math.sin(i * 0.9)) * 0.18, z); grp.add(b);
    }
    return grp;
  }

  // ---------------- carriage interior ----------------
  // variant: 'home' | 'kitchen' | 'school' | 'library' | 'plain'; mood: 'warm' | 'stopped'
  function carriage(variant = 'plain', mood = 'warm', opts = {}) {
    const S = new T.Scene(); const warm = mood === 'warm';
    S.background = new T.Color(warm ? 0x2a1c16 : 0x1d1826);
    S.fog = new T.Fog(warm ? 0x2a1c16 : 0x1d1826, 14, 40);
    const L = opts.length || 26, W = 6.4, H = 5.2;
    S.add(new T.HemisphereLight(warm ? 0xffe3b8 : 0xb6a8d8, warm ? 0x4a2a1c : 0x2a2238, warm ? 0.85 : 0.6));
    // floor / walls / ceiling
    const floor = new T.Mesh(new T.BoxGeometry(W, 0.2, L), mat(warm ? '#8a5a3a' : '#5a4a5e')); floor.position.y = -0.1; S.add(floor);
    for (let i = 0; i < L / 0.6; i++) { const plank = new T.Mesh(new T.BoxGeometry(W, 0.01, 0.02), mat(warm ? '#6e452c' : '#463a4c')); plank.position.set(0, 0.005, -L / 2 + i * 0.6); S.add(plank); }
    const wallM = mat(warm ? '#e9d6b0' : '#8d86a0'), lowM = mat(warm ? '#b3423a' : '#5b4a78');
    [-1, 1].forEach(sd => {
      const wl = new T.Mesh(new T.BoxGeometry(0.2, H, L), wallM); wl.position.set(sd * W / 2, H / 2, 0); S.add(wl);
      const wain = new T.Mesh(new T.BoxGeometry(0.22, 1.3, L), lowM); wain.position.set(sd * (W / 2 - 0.01), 0.65, 0); S.add(wain);
      // windows with fog
      for (let z = -L / 2 + 2.5; z < L / 2 - 1; z += 4.2) {
        const fr = new T.Mesh(rbox(0.25, 1.9, 2.4, 0.1), mat(warm ? '#2a8a86' : '#4b5f7a')); fr.position.set(sd * (W / 2 - 0.05), 2.6, z); S.add(fr);
        const gl = new T.Mesh(new T.PlaneGeometry(2.1, 1.6), new T.MeshBasicMaterial({ color: warm ? 0xf4f1ea : 0xa9a3bd, fog: false }));
        gl.position.set(sd * (W / 2 - 0.19), 2.6, z); gl.rotation.y = -sd * Math.PI / 2; S.add(gl);
      }
    });
    const ceil = new T.Mesh(new T.BoxGeometry(W, 0.3, L), mat(warm ? '#d8c39b' : '#6e6784')); ceil.position.y = H; S.add(ceil);
    // end doors
    [-1, 1].forEach(sd => {
      const endW = new T.Mesh(new T.BoxGeometry(W, H, 0.2), wallM); endW.position.set(0, H / 2, sd * L / 2); S.add(endW);
      const door = new T.Mesh(rbox(1.6, 3.2, 0.2, 0.08), mat(warm ? '#2a8a86' : '#3e3550')); door.position.set(0, 1.6, sd * (L / 2 - 0.12)); S.add(door);
      const win = new T.Mesh(new T.PlaneGeometry(0.9, 0.9), new T.MeshBasicMaterial({ color: warm ? 0xffd98a : 0x6b628a })); win.position.set(0, 2.4, sd * (L / 2 - 0.24)); win.rotation.y = sd > 0 ? Math.PI : 0; S.add(win);
    });
    // lights
    if (warm) {
      [-1, 1].forEach(sd => S.add(stringLights(L - 1, H - 0.25, sd * (W / 2 - 0.5), 26)));
      for (let z = -L / 2 + 3; z < L / 2; z += 6.5) { const pl = new T.PointLight(0xffc27a, 1.1, 11, 1.6); pl.position.set(0, H - 0.8, z); S.add(pl); const lamp = new T.Mesh(new T.SphereGeometry(0.25, 12, 8), new T.MeshBasicMaterial({ color: 0xffe2a8 })); lamp.position.copy(pl.position); lamp.position.y += 0.3; S.add(lamp); }
    } else {
      [-1, 1].forEach(sd => { const strip = new T.Mesh(new T.BoxGeometry(0.08, 0.08, L - 1), new T.MeshBasicMaterial({ color: 0xffd23a })); strip.position.set(sd * (W / 2 - 0.3), H - 0.3, 0); S.add(strip); });
      for (let z = -L / 2 + 3; z < L / 2; z += 6.5) { const pl = new T.PointLight(0xffcf5a, 0.55, 9, 1.8); pl.position.set(0, H - 0.8, z); S.add(pl); }
    }
    // seats
    const seatM = mat(warm ? '#c0392b' : '#5a3f6e'), seatB = mat('#5a3a28');
    const seats = [];
    for (let z = -L / 2 + 2.5; z < L / 2 - 1.5; z += 4.2) {
      [-1, 1].forEach(sd => {
        const g = new T.Group(); g.position.set(sd * 2.15, 0, z);
        const base = new T.Mesh(rbox(1.6, 0.9, 1.7, 0.1), seatB); base.position.y = 0.45; g.add(base);
        const cush = new T.Mesh(rbox(1.7, 0.3, 1.8, 0.14), seatM); cush.position.y = 1.0; g.add(cush);
        const back = new T.Mesh(rbox(0.35, 1.5, 1.8, 0.12), seatM); back.position.set(sd * 0.75, 1.75, 0); g.add(back);
        S.add(g); seats.push(g);
      });
    }
    const props = {};
    if (variant === 'home') {
      const s = sign([['CARRIAGE', 90], ['62', 230]], 1.5, 1.2, { lh: 0.42 }); s.position.set(0, 3.9, -L / 2 + 0.12); S.add(s); props.sign = s;
    }
    if (variant === 'kitchen') {
      const counter = new T.Mesh(rbox(1.8, 1.3, L * 0.6, 0.08), mat('#e7e2d6')); counter.position.set(2.2, 0.65, 0); S.add(counter);
      const stove = new T.Mesh(rbox(1.4, 1.4, 1.6, 0.08), mat('#3a3a44')); stove.position.set(-2.2, 0.7, -2); S.add(stove);
      const pot = new T.Mesh(new T.CylinderGeometry(0.75, 0.7, 0.9, 20), mat('#b8bcc8', { metalness: 0.6, roughness: 0.25 })); pot.position.set(-2.2, 1.85, -2); S.add(pot); props.pot = pot;
      const soup = new T.Mesh(new T.CircleGeometry(0.68, 20), mat('#e8a33a')); soup.rotation.x = -Math.PI / 2; soup.position.set(-2.2, 2.28, -2); S.add(soup);
      for (let i = 0; i < 6; i++) { const b = new T.Mesh(rbox(0.5, 0.5, 0.5, 0.15), mat(['#e05a4a', '#f2c94c', '#6fbf5a'][i % 3])); b.position.set(2.2, 1.55, -4 + i * 1.4); S.add(b); }
    }
    if (variant === 'school') {
      const board = sign([['144', 260], ['+ 1 = ?', 120]], 3.6, 2.2, { bg: '#2f4d3c', fg: '#f4f1e8', border: false, lh: 0.42 }); board.position.set(0, 2.7, -L / 2 + 0.12); S.add(board); props.board = board;
    }
    if (variant === 'library') {
      [-1, 1].forEach(sd => {
        for (let z = -L / 2 + 1.5; z < L / 2 - 1; z += 2.2) {
          const shelf = new T.Mesh(rbox(0.9, 4.2, 2, 0.05), mat('#7a4e30')); shelf.position.set(sd * 2.5, 2.1, z); S.add(shelf);
          for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
            const sock = new T.Mesh(rbox(0.32, 0.6, 0.3, 0.1), mat(['#e05a4a', '#3d7fc9', '#f2c94c', '#6fbf5a', '#b45aa8', '#f4f1e8'][(r * 4 + k + Math.floor(z)) % 6]));
            sock.position.set(sd * 2.05, 0.75 + r * 1.0, z - 0.7 + k * 0.45); sock.rotation.x = (k % 2 ? 0.2 : -0.15); S.add(sock);
          }
        }
      });
      const s = sign([['SOCK', 150], ['LIBRARY', 150]], 2.4, 1.2, { lh: 0.4 }); s.position.set(0, 3.9, -L / 2 + 0.12); S.add(s);
    }
    if (variant === 'rule') {
      const s = sign([['RULE 1', 120], ['NEVER GO PAST', 100], ['CARRIAGE 1', 120]], 2.8, 1.9, { bg: '#f3e6c8', lh: 0.28 }); s.position.set(-W / 2 + 0.12, 3.2, 0); s.rotation.y = Math.PI / 2; S.add(s); props.rule = s;
    }
    S.add(props.dust = dust(260, [W, H, L], warm ? 0xffe3b0 : 0xd9d0ff, 0.07));
    S.userData = { L, W, H, seats, props, tick: (t) => props.dust.userData.tick(t) };
    return S;
  }

  // ---------------- train exterior in fog ----------------
  function trainExterior(n = 40, mood = 'night', opts = {}) {
    const S = new T.Scene();
    const fogC = mood === 'stopped' ? 0x2a2438 : 0x3a4a5c;
    S.background = new T.Color(fogC); S.fog = new T.FogExp2(fogC, mood === 'stopped' ? 0.016 : 0.011);
    S.add(new T.HemisphereLight(0xa8b8d8, 0x1a1a22, 0.9));
    const dl = new T.DirectionalLight(0xc8d4ff, 0.5); dl.position.set(-5, 10, 4); S.add(dl);
    const train = new T.Group(); S.add(train);
    const bodyCols = ['#b3423a', '#2a8a86'];
    const CL = 14, gap = 0.8;
    for (let i = 0; i < n; i++) {
      const c = new T.Group(); c.position.z = -i * (CL + gap);
      const body = new T.Mesh(rbox(4.6, 4.4, CL, 0.4), mat(bodyCols[i % 2])); body.position.y = 3.4; c.add(body);
      const roof = new T.Mesh(rbox(4.8, 0.5, CL + 0.2, 0.25), mat('#3a3440')); roof.position.y = 5.8; c.add(roof);
      const stripe = new T.Mesh(new T.BoxGeometry(5.12, 0.25, CL - 0.2), mat('#f2c94c')); stripe.position.y = 2.1; c.add(stripe);
      for (let w = 0; w < 4; w++) [-1, 1].forEach(sd => {
        const win = new T.Mesh(new T.PlaneGeometry(2.0, 1.5), new T.MeshBasicMaterial({ color: mood === 'stopped' ? 0xffd86a : 0xffc870, fog: false }));
        win.position.set(sd * 2.58, 3.8, -CL / 2 + 1.8 + w * 3.5); win.rotation.y = sd * Math.PI / 2; c.add(win);
      });
      [-1, 1].forEach(sd => [-CL / 2 + 2, CL / 2 - 2].forEach(z => {
        const wh = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 0.4, 16), mat('#22222a', { metalness: 0.5 })); wh.rotation.z = Math.PI / 2; wh.position.set(sd * 2.0, 0.9, z); c.add(wh);
      }));
      if (i === 0 || i === 61) { const num = sign([[String(i + 1), 220]], 1.4, 1.0, { bg: '#f3e6c8' }); num.position.set(2.6, 4.9, CL / 2 - 1.5); num.rotation.y = Math.PI / 2; c.add(num); }
      train.add(c);
    }
    // tracks
    const railM = mat('#6a6a74', { metalness: 0.6, roughness: 0.35 });
    [-1.3, 1.3].forEach(x => { const r = new T.Mesh(new T.BoxGeometry(0.18, 0.18, 2000), railM); r.position.set(x, 0.1, -900); S.add(r); });
    for (let z = 50; z > -1800; z -= 1.6) { const sl = new T.Mesh(new T.BoxGeometry(3.6, 0.15, 0.5), mat('#4a3a30')); sl.position.set(0, 0, z); S.add(sl); }
    const ground = new T.Mesh(new T.PlaneGeometry(400, 4000), mat(mood === 'stopped' ? '#2a2632' : '#3e4650')); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.05, -1000); S.add(ground);
    S.add(dust(400, [60, 20, 80], 0xdfe6ff, 0.12));
    S.userData = { train, CL: CL + gap, tick: () => {} };
    return S;
  }

  // ---------------- platform (stopped, gray-purple) ----------------
  function platform() {
    const S = new T.Scene(); S.background = new T.Color(0x241f30); S.fog = new T.FogExp2(0x241f30, 0.028);
    S.add(new T.HemisphereLight(0x9a8fc0, 0x15121c, 0.55));
    const plat = new T.Mesh(rbox(8, 1.2, 60, 0.1), mat('#6e6878')); plat.position.set(5.5, 0.6, -10); S.add(plat);
    const edge = new T.Mesh(new T.BoxGeometry(0.4, 0.05, 60), mat('#f2c94c')); edge.position.set(1.75, 1.28, -10); S.add(edge);
    // lamp
    const lampPost = new T.Group(); lampPost.position.set(6, 1.2, -6); S.add(lampPost);
    const pole = new T.Mesh(new T.CylinderGeometry(0.12, 0.16, 6, 10), mat('#2a2630')); pole.position.y = 3; lampPost.add(pole);
    const arm = new T.Mesh(new T.BoxGeometry(1.2, 0.12, 0.12), mat('#2a2630')); arm.position.set(-0.55, 5.9, 0); lampPost.add(arm);
    const bulb = new T.Mesh(new T.SphereGeometry(0.32, 16, 10), new T.MeshBasicMaterial({ color: 0xffe4a0 })); bulb.position.set(-1.1, 5.6, 0); lampPost.add(bulb);
    const pl = new T.PointLight(0xffd88a, 1.3, 14, 1.8); pl.position.set(-1.1, 5.4, 0); lampPost.add(pl);
    const cone = new T.Mesh(new T.ConeGeometry(2.6, 5.4, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide }));
    cone.position.set(-1.1, 2.9, 0); lampPost.add(cone);
    // blank sign
    const sg = new T.Group(); sg.position.set(8.5, 1.2, -9); S.add(sg);
    [-1, 1].forEach(sd => { const p = new T.Mesh(new T.BoxGeometry(0.15, 4, 0.15), mat('#2a2630')); p.position.set(sd * 1.5, 2, 0); sg.add(p); });
    const board = new T.Mesh(rbox(3.4, 1.2, 0.16, 0.05), mat('#e9e3d2')); board.position.set(0, 3.7, 0); sg.add(board);
    const bench = new T.Mesh(rbox(2.6, 0.2, 0.8, 0.05), mat('#6b4a32')); bench.position.set(7.8, 2.0, -5.2); S.add(bench);
    // ticket under the lamp
    const ticket = new T.Mesh(new T.PlaneGeometry(0.8, 0.42), new T.MeshBasicMaterial({ map: ticketTex(), fog: false }));
    ticket.rotation.x = -Math.PI / 2; ticket.rotation.z = 0.3; ticket.position.set(5.1, 1.29, -6.2); S.add(ticket);
    // footprints leading from the train door to the lamp
    const fpM = new T.MeshBasicMaterial({ color: 0x2c2733, transparent: true, opacity: 0.7, depthWrite: false });
    for (let i = 0; i < 8; i++) { const f = new T.Mesh(rbox(0.26, 0.01, 0.5, 0.1), fpM); f.position.set(2.2 + i * 0.36, 1.28, -2.5 - i * 0.45 + (i % 2) * 0.1); f.rotation.y = -0.6; S.add(f); }
    // the stopped train beside the platform
    const tr = new T.Group(); tr.position.set(-1.0, 0, 0); S.add(tr);
    const body = new T.Mesh(rbox(4.6, 4.4, 60, 0.4), mat('#8a3a34')); body.position.set(0, 3.4, -10); tr.add(body);
    for (let z = 10; z > -40; z -= 3.6) { const w = new T.Mesh(new T.PlaneGeometry(2, 1.5), new T.MeshBasicMaterial({ color: 0xffd86a })); w.position.set(2.58, 3.8, z); w.rotation.y = Math.PI / 2; tr.add(w); }
    const door = new T.Mesh(new T.PlaneGeometry(1.6, 3.2), new T.MeshBasicMaterial({ color: 0x1a1622 })); door.position.set(2.59, 2.9, -2); door.rotation.y = Math.PI / 2; tr.add(door);
    S.add(dust(300, [30, 12, 40], 0xe0d8ff, 0.1));
    S.userData = { lamp: lampPost, ticket, board, tick: () => {} };
    return S;
  }

  function ticketTex(name = 'TOBI') {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 540; const g = cv.getContext('2d');
    g.fillStyle = '#f3e3b8'; g.beginPath(); g.roundRect(8, 8, 1008, 524, 40); g.fill();
    g.fillStyle = '#b3423a'; g.fillRect(8, 8, 1008, 110);
    g.fillStyle = '#f3e3b8'; g.font = '900 72px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ONE WAY', 512, 66);
    g.fillStyle = '#3a2a20'; g.font = '900 170px Nunito'; g.fillText(name, 512, 270);
    g.font = '900 56px Nunito'; g.fillText('FROM: CARRIAGE 62', 512, 420);
    g.fillStyle = '#241f30'; [[60, 270], [964, 270]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); });
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }

  // ---------------- engine door + empty cab ----------------
  function engineDoor() {
    const S = carriage('plain', 'stopped', { length: 14 });
    const L = S.userData.L;
    const s = sign([['ENGINE', 150], ['DO NOT ENTER', 92], ['THE DRIVER IS SHY', 78]], 1.5, 1.1, { bg: '#f2c94c', fg: '#2a2026', lh: 0.28 });
    s.position.set(0, 2.15, -L / 2 + 0.36); S.add(s); S.userData.props.engineSign = s;
    // light leak strip at the door gap
    const leak = new T.Mesh(new T.PlaneGeometry(0.06, 3.1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
    leak.position.set(0.8, 1.6, -L / 2 + 0.3); S.add(leak); S.userData.props.leak = leak;
    return S;
  }

  function cab() {
    const S = new T.Scene(); S.background = new T.Color(0x0d0a1a);
    S.add(new T.HemisphereLight(0x8a7ad8, 0x120e1c, 0.55));
    const fl = new T.Mesh(new T.BoxGeometry(7, 0.2, 9), mat('#4a4256')); fl.position.y = -0.1; S.add(fl);
    [-1, 1].forEach(sd => { const w = new T.Mesh(new T.BoxGeometry(0.2, 5.2, 9), mat('#5b4a78')); w.position.set(sd * 3.5, 2.6, 0); S.add(w); });
    const ceil = new T.Mesh(new T.BoxGeometry(7, 0.3, 9), mat('#3a3250')); ceil.position.y = 5.2; S.add(ceil);
    const dash = new T.Mesh(rbox(6.4, 1.3, 1.4, 0.1), mat('#3a3250')); dash.position.set(0, 0.65, -3.5); S.add(dash);
    const panel = new T.Mesh(new T.PlaneGeometry(4.5, 0.7), new T.MeshStandardMaterial({ color: 0x1c1828 })); panel.rotation.x = -0.6; panel.position.set(0, 1.35, -3.1); S.add(panel);
    const seat = new T.Group(); seat.position.set(0, 0, -1.2);
    const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
    seat.add(at(new T.Mesh(rbox(1.4, 0.3, 1.3, 0.1), mat('#6e4a8a')), 0, 1.0, 0));
    seat.add(at(new T.Mesh(rbox(1.4, 1.5, 0.3, 0.1), mat('#6e4a8a')), 0, 1.8, 0.55));
    seat.add(at(new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.9, 8), mat('#2a2630')), 0, 0.45, 0));
    S.add(seat);
    // front window frame + starfield behind
    const frameM = mat('#2a2236');
    const top = new T.Mesh(new T.BoxGeometry(7, 1.0, 0.3), frameM); top.position.set(0, 4.7, -4.4); S.add(top);
    const bot = new T.Mesh(new T.BoxGeometry(7, 1.4, 0.3), frameM); bot.position.set(0, 0.7, -4.4); S.add(bot);
    [-1, 1].forEach(sd => { const p = new T.Mesh(new T.BoxGeometry(0.5, 4.2, 0.3), frameM); p.position.set(sd * 3.25, 2.6, -4.4); S.add(p); });
    const mid = new T.Mesh(new T.BoxGeometry(0.18, 3, 0.3), frameM); mid.position.set(0, 2.8, -4.4); S.add(mid);
    // stars
    const n = 1400, g = new T.BufferGeometry(), p = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (Math.random() - 0.5) * 160; p[i * 3 + 1] = (Math.random() - 0.3) * 120; p[i * 3 + 2] = -40 - Math.random() * 120;
      const c = new T.Color().setHSL(0.6 + Math.random() * 0.2, 0.6, 0.75 + Math.random() * 0.25); col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c2 = cv.getContext('2d');
    const gr = c2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 64, 64);
    const stars = new T.Points(g, new T.PointsMaterial({ size: 0.9, map: new T.CanvasTexture(cv), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    S.add(stars);
    // a soft violet nebula band
    const neb = document.createElement('canvas'); neb.width = 512; neb.height = 256; const nb = neb.getContext('2d');
    for (let i = 0; i < 40; i++) { const x = Math.random() * 512, y = 128 + (Math.random() - 0.5) * 120, r = 30 + Math.random() * 70; const gg = nb.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, `hsla(${260 + Math.random() * 60},70%,60%,0.18)`); gg.addColorStop(1, 'hsla(270,70%,50%,0)'); nb.fillStyle = gg; nb.fillRect(0, 0, 512, 256); }
    const nebM = new T.Mesh(new T.PlaneGeometry(260, 130), new T.MeshBasicMaterial({ map: new T.CanvasTexture(neb), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    nebM.position.set(0, 20, -150); nebM.rotation.z = -0.3; S.add(nebM);
    // the tracks just ... end, right under the nose
    const railM = mat('#7a7088', { metalness: 0.5 });
    [-1.3, 1.3].forEach(x => { const r = new T.Mesh(new T.BoxGeometry(0.18, 0.18, 6), railM); r.position.set(x, -0.6, -7.5); S.add(r); });
    const lip = new T.Mesh(new T.BoxGeometry(5, 0.6, 6), mat('#2a2430')); lip.position.set(0, -1.0, -7.5); S.add(lip);
    // starlight
    const sl = new T.PointLight(0xb8a8ff, 1.4, 20, 1.2); sl.position.set(0, 3, -5); S.add(sl);
    // footprints in the dust leading to the side door
    const fpM = new T.MeshBasicMaterial({ color: 0x24202c, transparent: true, opacity: 0.85, depthWrite: false });
    const dustFloor = new T.Mesh(new T.PlaneGeometry(6.8, 8.8), new T.MeshStandardMaterial({ color: 0x8a8296, roughness: 1 })); dustFloor.rotation.x = -Math.PI / 2; dustFloor.position.y = 0.006; S.add(dustFloor);
    const prints = [];
    for (let i = 0; i < 7; i++) { const f = new T.Mesh(rbox(0.26, 0.01, 0.5, 0.1), fpM); f.position.set(-0.4 + (i % 2) * 0.35 + i * 0.38, 0.02, 1.8 - i * 0.6); f.rotation.y = 0.55; S.add(f); prints.push(f); }
    const sideDoor = new T.Mesh(new T.PlaneGeometry(1.6, 3.2), new T.MeshBasicMaterial({ color: 0x3a3250 })); sideDoor.position.set(3.38, 1.6, -1.6); sideDoor.rotation.y = -Math.PI / 2; S.add(sideDoor);
    const sideGlow = new T.Mesh(new T.PlaneGeometry(1.2, 2.9), new T.MeshBasicMaterial({ color: 0xffd88a })); sideGlow.position.set(3.37, 1.6, -1.6); sideGlow.rotation.y = -Math.PI / 2; S.add(sideGlow);
    S.add(dust(200, [7, 5, 9], 0xd9d0ff, 0.06));
    S.userData = { stars, prints, tick: (t) => { stars.rotation.z = t * 0.004; } };
    return S;
  }

  // Long aisle through many carriages with numbered door signs (for "walked forward").
  function aisle(numbers) {
    const S = new T.Scene(); S.background = new T.Color(0x1d1826); S.fog = new T.Fog(0x1d1826, 6, 34);
    S.add(new T.HemisphereLight(0xb6a8d8, 0x2a2238, 0.7));
    const seg = 9, W = 6.4, H = 5.2, total = numbers.length * seg;
    const floor = new T.Mesh(new T.BoxGeometry(W, 0.2, total + 10), mat('#5a4a5e')); floor.position.set(0, -0.1, -total / 2); S.add(floor);
    [-1, 1].forEach(sd => { const w = new T.Mesh(new T.BoxGeometry(0.2, H, total + 10), mat('#8d86a0')); w.position.set(sd * W / 2, H / 2, -total / 2); S.add(w); const st = new T.Mesh(new T.BoxGeometry(0.08, 0.08, total + 10), new T.MeshBasicMaterial({ color: 0xffd23a })); st.position.set(sd * (W / 2 - 0.3), H - 0.3, -total / 2); S.add(st); });
    const ceil = new T.Mesh(new T.BoxGeometry(W, 0.3, total + 10), mat('#6e6784')); ceil.position.set(0, H, -total / 2); S.add(ceil);
    const doors = [];
    numbers.forEach((n, i) => {
      const z = -i * seg - seg;
      [-1, 1].forEach(sd => { const fr = new T.Mesh(new T.BoxGeometry(2.3, H, 0.4), mat('#4b4260')); fr.position.set(sd * 2.05, H / 2, z); S.add(fr); });
      const lintel = new T.Mesh(new T.BoxGeometry(W, 1.6, 0.4), mat('#4b4260')); lintel.position.set(0, H - 0.8, z); S.add(lintel);
      const s = sign([[String(n), 230]], 1.3, 0.9, { bg: n === 1 ? '#f2c94c' : '#f3e6c8' }); s.position.set(0, H - 0.8, z + 0.21); S.add(s);
      const pl = new T.PointLight(0xffcf5a, 0.6, 8, 1.6); pl.position.set(0, H - 1, z + 3); S.add(pl);
      for (let k = -1; k <= 1; k += 2) { const seat = new T.Mesh(rbox(1.6, 1.2, 1.7, 0.1), mat('#5a3f6e')); seat.position.set(k * 2.15, 0.6, z + 4.5); S.add(seat); }
      doors.push(z);
    });
    const endDoor = new T.Mesh(rbox(1.7, 3.3, 0.2, 0.08), mat('#3e3550')); endDoor.position.set(0, 1.65, -total - seg + 0.3); S.add(endDoor);
    S.add(dust(300, [W, H, total], 0xd9d0ff, 0.07));
    S.userData = { doors, seg, total, tick: () => {} };
    return S;
  }

  window.World = { carriage, trainExterior, platform, engineDoor, cab, aisle, sign, textTex, ticketTex, dust };
})();
