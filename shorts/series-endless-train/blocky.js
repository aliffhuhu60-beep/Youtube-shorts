// The Endless Train — blocky avatar rig. ONE source for every character, every episode.
// Original design: cube head, block torso & limbs, simple painted face. Requires THREE (lib/three.min.js).
(function () {
  const T = THREE;

  // ---------- shared helpers ----------
  function mat(color, opts = {}) {
    return new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.42, metalness: 0.0 }, opts));
  }
  // Slightly bevelled box (plastic toy look): a box with rounded vertical edges via ExtrudeGeometry.
  function rbox(w, h, d, r = 0.08) {
    r = Math.min(r, w / 2 - 0.001, d / 2 - 0.001);
    const s = new T.Shape();
    const x = -w / 2, z = -d / 2;
    s.moveTo(x + r, z); s.lineTo(x + w - r, z); s.quadraticCurveTo(x + w, z, x + w, z + r);
    s.lineTo(x + w, z + d - r); s.quadraticCurveTo(x + w, z + d, x + w - r, z + d);
    s.lineTo(x + r, z + d); s.quadraticCurveTo(x, z + d, x, z + d - r);
    s.lineTo(x, z + r); s.quadraticCurveTo(x, z, x + r, z);
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: r * 0.6, bevelSize: r * 0.6, bevelSegments: 2, curveSegments: 4 });
    g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); g.computeVertexNormals();
    return g;
  }
  window.rbox = rbox; window.mat = mat;

  // ---------- face painter ----------
  // expr: neutral | smile | shock | determined | worried | closed | o
  function faceCanvas(c, expr, blink, look) {
    const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d');
    g.fillStyle = c.skin; g.fillRect(0, 0, S, S);
    const lx = (look && look[0]) || 0, ly = (look && look[1]) || 0;
    const eyeY = 112, ex = [80, 176];
    // cheeks
    g.fillStyle = 'rgba(255,120,120,0.28)';
    ex.forEach(x => { g.beginPath(); g.ellipse(x + (x < 128 ? -18 : 18), 160, 20, 12, 0, 0, 7); g.fill(); });
    const big = expr === 'shock' || expr === 'o';
    ex.forEach((x, i) => {
      if (blink > 0.85 || expr === 'closed') {
        g.strokeStyle = '#2a1f1a'; g.lineWidth = 7; g.lineCap = 'round';
        g.beginPath(); g.arc(x, eyeY + 4, 18, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
        return;
      }
      const ry = (big ? 30 : 26) * (1 - blink * 0.85);
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, eyeY, big ? 26 : 23, ry, 0, 0, 7); g.fill();
      g.fillStyle = '#2a1f1a'; g.beginPath(); g.ellipse(x + lx * 7, eyeY + 3 + ly * 6, big ? 13 : 15, Math.max(2, (big ? 15 : 18) * (1 - blink * 0.85)), 0, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + lx * 7 + 6, eyeY - 6 + ly * 6, 5.5, 0, 7); g.fill();
      // brows
      g.strokeStyle = c.brow || '#3b2a20'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath();
      const by = eyeY - (big ? 46 : 38);
      if (expr === 'determined') { g.moveTo(x - 20, by + (i ? 8 : -6) + 2); g.lineTo(x + 20, by + (i ? -6 : 8) + 2); }
      else if (expr === 'worried') { g.moveTo(x - 20, by + (i ? -8 : 8)); g.lineTo(x + 20, by + (i ? 8 : -8)); }
      else { g.moveTo(x - 18, by + 2); g.quadraticCurveTo(x, by - (big ? 10 : 5), x + 18, by + 2); }
      g.stroke();
    });
    g.fillStyle = '#5a2a22'; g.strokeStyle = '#2a1f1a'; g.lineWidth = 7; g.lineCap = 'round';
    if (expr === 'smile') { g.beginPath(); g.arc(128, 168, 26, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    else if (big) { g.beginPath(); g.ellipse(128, 190, 13, 17, 0, 0, 7); g.fill(); }
    else if (expr === 'determined') { g.beginPath(); g.moveTo(108, 188); g.lineTo(148, 184); g.stroke(); }
    else if (expr === 'worried') { g.beginPath(); g.arc(128, 202, 18, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    else { g.beginPath(); g.arc(128, 176, 14, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
    if (c.mustache) {
      g.fillStyle = c.mustache; g.beginPath(); g.ellipse(108, 166, 22, 9, -0.2, 0, 7); g.ellipse(148, 166, 22, 9, 0.2, 0, 7); g.fill();
    }
    if (c.glasses) {
      g.strokeStyle = '#3a2f4a'; g.lineWidth = 6; ex.forEach(x => { g.beginPath(); g.arc(x, eyeY, 32, 0, 7); g.stroke(); });
      g.beginPath(); g.moveTo(112, eyeY); g.lineTo(144, eyeY); g.stroke();
    }
    const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4;
    return tx;
  }

  // ---------- avatar ----------
  // cfg: {skin, hair, hairStyle:'spiky'|'bun'|'cap', shirt, pants, shoes, logo, brow, mustache, glasses, scarf, bag}
  function makeAvatar(cfg) {
    const root = new T.Group(); root.userData.cfg = cfg;
    const skinM = mat(cfg.skin), shirtM = mat(cfg.shirt), pantsM = mat(cfg.pants), shoeM = mat(cfg.shoes || '#3a2c2a');
    // legs (pivot at hip)
    const legs = [];
    [-0.27, 0.27].forEach(x => {
      const hip = new T.Group(); hip.position.set(x, 1.05, 0);
      const leg = new T.Mesh(rbox(0.5, 0.85, 0.52, 0.06), pantsM); leg.position.y = -0.42; hip.add(leg);
      const shoe = new T.Mesh(rbox(0.52, 0.22, 0.62, 0.07), shoeM); shoe.position.set(0, -0.92, 0.05); hip.add(shoe);
      root.add(hip); legs.push(hip);
    });
    // torso
    const body = new T.Group(); body.position.y = 1.05; root.add(body);
    const torso = new T.Mesh(rbox(1.1, 1.15, 0.6, 0.1), shirtM); torso.position.y = 0.6; body.add(torso);
    if (cfg.overalls) {
      const bib = new T.Mesh(rbox(0.8, 0.55, 0.05, 0.02), pantsM); bib.position.set(0, 0.35, 0.37); body.add(bib);
      const belt = new T.Mesh(rbox(1.13, 0.32, 0.63, 0.08), pantsM); belt.position.y = 0.16; body.add(belt);
    }
    if (cfg.logo) {
      const lg = document.createElement('canvas'); lg.width = lg.height = 128; const c = lg.getContext('2d');
      c.fillStyle = cfg.logo; c.beginPath(); c.roundRect(14, 34, 100, 60, 12); c.fill();
      c.fillStyle = cfg.shirt; c.beginPath(); c.arc(14, 64, 12, 0, 7); c.arc(114, 64, 12, 0, 7); c.fill();
      c.strokeStyle = cfg.shirt; c.setLineDash([7, 6]); c.lineWidth = 4; c.beginPath(); c.moveTo(42, 40); c.lineTo(42, 90); c.stroke();
      const t = new T.CanvasTexture(lg); t.encoding = T.sRGBEncoding;
      const p = new T.Mesh(new T.PlaneGeometry(0.42, 0.42), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 }));
      p.position.set(0, cfg.overalls ? 0.92 : 0.72, 0.4); body.add(p);
    }
    // arms (pivot at shoulder)
    const arms = [];
    [-1, 1].forEach(sd => {
      const sh = new T.Group(); sh.position.set(sd * 0.76, 1.1, 0);
      const arm = new T.Mesh(rbox(0.4, 0.95, 0.46, 0.07), shirtM); arm.position.y = -0.42; sh.add(arm);
      const hand = new T.Mesh(rbox(0.36, 0.26, 0.42, 0.08), skinM); hand.position.y = -1.0; sh.add(hand);
      body.add(sh); arms.push(sh);
    });
    // head
    const neck = new T.Group(); neck.position.y = 1.22; body.add(neck);
    const headG = new T.Group(); headG.position.y = 0.55; neck.add(headG);
    const head = new T.Mesh(rbox(1.0, 1.0, 1.0, 0.16), skinM); headG.add(head);
    const faceMat = new T.MeshStandardMaterial({ map: faceCanvas(cfg, 'neutral', 0), roughness: 0.5 });
    const face = new T.Mesh(new T.PlaneGeometry(0.86, 0.86), faceMat); face.position.z = 0.605; headG.add(face);
    // hair
    const hairM = mat(cfg.hair, { roughness: 0.55 });
    if (cfg.hairStyle === 'spiky') {
      const cap = new T.Mesh(rbox(1.08, 0.3, 1.08, 0.12), hairM); cap.position.y = 0.48; headG.add(cap);
      const back = new T.Mesh(rbox(1.08, 0.6, 0.25, 0.08), hairM); back.position.set(0, 0.2, -0.45); headG.add(back);
      const spikes = [[-0.35, 0.3, 0.25, 0.3], [0, 0.3, 0.35, 0.28], [0.32, 0.25, 0.3, -0.35], [-0.15, 0.1, 0.42, 0.5], [0.2, 0.05, 0.45, -0.4], [0.05, -0.25, 0.38, 0.1]];
      spikes.forEach(([x, z, s, rz]) => {
        const sp = new T.Mesh(new T.ConeGeometry(s * 0.55, s * 1.3, 4), hairM);
        sp.position.set(x, 0.72, z); sp.rotation.set(-0.35 + z * 0.6, 0.78, rz); headG.add(sp);
      });
      const fringe = new T.Mesh(rbox(0.95, 0.16, 0.12, 0.04), hairM); fringe.position.set(0, 0.4, 0.5); fringe.rotation.x = 0.2; headG.add(fringe);
    } else if (cfg.hairStyle === 'bun') {
      const cap = new T.Mesh(rbox(1.07, 0.26, 1.07, 0.12), hairM); cap.position.y = 0.48; headG.add(cap);
      const sides = new T.Mesh(rbox(1.07, 0.55, 0.9, 0.1), hairM); sides.position.set(0, 0.25, -0.12); headG.add(sides);
      const bun = new T.Mesh(rbox(0.5, 0.42, 0.5, 0.18), hairM); bun.position.set(0, 0.82, -0.15); headG.add(bun);
    } else if (cfg.hairStyle === 'cap') {
      const capM = mat(cfg.capColor || '#1f2d4d');
      const crown = new T.Mesh(rbox(1.1, 0.42, 1.1, 0.12), capM); crown.position.y = 0.62; headG.add(crown);
      const brim = new T.Mesh(rbox(1.12, 0.07, 0.42, 0.05), mat('#141c30')); brim.position.set(0, 0.42, 0.62); headG.add(brim);
      const badge = new T.Mesh(rbox(0.28, 0.2, 0.05, 0.02), mat('#e8c04a', { metalness: 0.6, roughness: 0.3 })); badge.position.set(0, 0.66, 0.57); headG.add(badge);
      const hair = new T.Mesh(rbox(1.06, 0.35, 0.3, 0.06), hairM); hair.position.set(0, 0.25, -0.42); headG.add(hair);
    }
    if (cfg.scarf) {
      const sc = new T.Mesh(rbox(1.2, 0.26, 0.72, 0.1), mat(cfg.scarf)); sc.position.y = 1.22; body.add(sc);
    }
    if (cfg.bag) {
      const bag = new T.Mesh(rbox(0.9, 0.9, 0.35, 0.1), mat(cfg.bag)); bag.position.set(0, 0.62, -0.48); body.add(bag);
    }
    // blob shadow
    const sh = new T.Mesh(new T.CircleGeometry(0.95, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.012; root.add(sh);

    const faces = {};
    root.userData = { cfg, legs, arms, body, neck, headG, face, faceMat, faces, expr: 'neutral', look: [0, 0] };
    return root;
  }

  function setFace(av, expr, blink = 0, look) {
    const u = av.userData; look = look || u.look;
    const b = blink > 0.85 ? 1 : blink > 0.35 ? 0.5 : 0;
    const key = expr + '|' + b + '|' + look.join(',');
    if (!u.faces[key]) u.faces[key] = faceCanvas(u.cfg, expr, b, look);
    u.faceMat.map = u.faces[key]; u.faceMat.needsUpdate = true;
  }

  // Always-alive idle: breathing, blinking, tiny sway. seed keeps characters out of sync.
  function idle(av, t, seed = 0, expr = 'neutral') {
    const u = av.userData;
    u.body.position.y = 1.05 + Math.sin(t * 2.1 + seed) * 0.018;
    u.body.scale.set(1 + Math.sin(t * 2.1 + seed) * 0.008, 1 + Math.sin(t * 2.1 + seed + 1) * 0.012, 1);
    u.neck.rotation.z = Math.sin(t * 0.9 + seed * 2) * 0.03;
    u.neck.rotation.y = Math.sin(t * 0.6 + seed) * 0.05 + (u.turn || 0);
    u.arms[0].rotation.z = -0.06 - Math.sin(t * 2.1 + seed) * 0.02;
    u.arms[1].rotation.z = 0.06 + Math.sin(t * 2.1 + seed) * 0.02;
    const ph = (t + seed * 1.37) % 3.4; const blink = ph < 0.14 ? Math.sin(ph / 0.14 * Math.PI) : 0;
    setFace(av, expr, blink);
  }

  function walk(av, t, speed = 1) {
    const u = av.userData, s = Math.sin(t * 7 * speed);
    u.legs[0].rotation.x = s * 0.55; u.legs[1].rotation.x = -s * 0.55;
    u.arms[0].rotation.x = -s * 0.5; u.arms[1].rotation.x = s * 0.5;
    u.body.position.y = 1.05 + Math.abs(Math.cos(t * 7 * speed)) * 0.06;
  }

  function resetPose(av) {
    const u = av.userData;
    u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.arms.forEach(a => a.rotation.set(0, 0, 0));
    u.neck.rotation.set(0, 0, 0); u.body.rotation.set(0, 0, 0); u.turn = 0;
  }

  function sit(av) {
    const u = av.userData;
    u.legs.forEach(l => l.rotation.x = -Math.PI / 2);
    av.position.y = -0.55;
  }

  // ---------- cast (fixed designs; do not change without Aliff's approval) ----------
  const CAST = {
    tobi: { skin: '#f2c49b', hair: '#d9642b', hairStyle: 'spiky', shirt: '#2a9d9a', pants: '#6b4a32', overalls: true, shoes: '#f4f1e8', logo: '#f5c542', brow: '#8a3a14' },
    ines: { skin: '#eebd97', hair: '#e4e1dc', hairStyle: 'bun', shirt: '#7b4fa0', pants: '#4a3a5c', shoes: '#5a3b2a', glasses: true, brow: '#9a948c' },
    pell: { skin: '#e8b48f', hair: '#4a3324', hairStyle: 'cap', capColor: '#1f2d4d', shirt: '#24365e', pants: '#1a2440', shoes: '#141414', mustache: '#4a3324', brow: '#4a3324' },
  };
  const PASSENGER_COLORS = ['#c9473d', '#3d7fc9', '#e0a03a', '#5fa35a', '#b45aa8', '#d97b4a', '#4a9fb4', '#8c6ad1'];
  function passenger(i) {
    const skins = ['#f2c49b', '#d9a27a', '#a9714d', '#7a4f33', '#eebd97'];
    const hairs = ['#2b1d16', '#6b4226', '#d8c07a', '#1c1c1c', '#a8462a'];
    return makeAvatar({ skin: skins[i % 5], hair: hairs[(i * 3) % 5], hairStyle: i % 3 === 0 ? 'bun' : 'spiky', shirt: PASSENGER_COLORS[i % 8], pants: ['#3a3f58', '#5a4632', '#2f4a3c'][i % 3] });
  }

  window.Blocky = { makeAvatar, setFace, idle, walk, resetPose, sit, CAST, passenger, faceCanvas };
})();
