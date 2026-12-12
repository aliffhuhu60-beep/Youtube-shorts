// One Wish — Part 3: The Face In The Well
window.EP = {
  revealLine: 15,
  build(S) {
    S.sh = W.shaft(); S.sh.userData.dust = '#ffd9a0';
    // old Milo deep in the shaft, head tilted up
    const om = R.makeAvatar(OLDMILO); om.position.set(0, -12.5, 0.2); om.rotation.set(-0.35, Math.PI, 0); S.sh.add(om); S.sh.userData.om = om; om.visible = false;
    const cold = new T.PointLight('#9fc4ff', 0, 6, 2); S.sh.add(cold); S.sh.userData.cold = cold;
    // night plaza
    S.pn = W.plaza('night'); const u = S.pn.userData;
    u.milo = add(S.pn, R.makeAvatar(C.milo), 0, 0, 7, Math.PI);
    u.dalton = add(S.pn, R.makeAvatar(C.dalton), -7, 0, 7.5, Math.PI / 2);
    u.horse = R.makeHorse(); S.pn.add(u.horse);
    const under = new T.PointLight('#7fb0ff', 0, 4, 2); S.pn.add(under); u.under = under;
    S.pn.userData.dustA = 0.6; S.pn.userData.dust = '#cfe0ff';
    S.clk = clockScene();
    S.ohi = W.oldHouseInt(); S.ohi.userData.dust = '#bfc8ff'; S.ohi.userData.dustA = 0.45;
  },
  shots: [],
};
{
  const sh = () => S.sh, pn = () => S.pn;
  const rimMilo = (o = {}) => { const u = S.pn.userData, m = u.milo; m.position.set(0, 0, 2.75); m.rotation.y = Math.PI; m.rotation.x = o.lean || 0; return m; };
  const resetPlaza = () => { const u = S.pn.userData; u.milo.visible = true; u.milo.rotation.x = 0; u.under.intensity = 0; u.dalton.visible = true; u.horse.visible = true; u.dalton.position.set(-7, 0, 7.5); u.horse.position.set(-9, 0, 7.6); u.horse.rotation.y = Math.PI / 2; };
  const walkers = (t, x) => { const u = S.pn.userData; u.dalton.position.set(x, 0, 7.4); u.dalton.rotation.y = Math.PI / 2; R.animate(u.dalton, t, { walk: true, expr: 'proud' });
    u.horse.position.set(x - 2.4, 0, 7.6); u.horse.rotation.y = Math.PI / 2; const hz = u.horse.userData; hz.neck.rotation.x = Math.sin(t * 4) * 0.08; hz.tail.rotation.z = Math.sin(t * 3) * 0.3; u.horse.position.y = Math.abs(Math.sin(t * 6)) * 0.04; };
  const signShot = (lt, d, t, near, far) => { resetPlaza(); const s = pn(), w = s.userData.well, k = ease(lt / d); s.userData.milo.visible = false; s.userData.dalton.visible = false; s.userData.horse.visible = false;
    w.userData.post.updateMatrixWorld(true); const p = w.userData.sign.getWorldPosition(new T.Vector3());
    cam(p.clone().add(V(0.35, 0.05, lerp(far, near, k))), p.clone().add(V(0.05, 0, 0)), 40, { shake: 0.004, t }); return s; };
  const faceUp = (lt, d, t, dist0, dist1, expr = 'neutral') => { const s = sh(), om = s.userData.om, k = ease(lt / d); om.visible = true; s.userData.hand.visible = false; s.userData.papers.forEach(p => p.visible = false);
    om.position.set(0, lerp(-14.2, -13.4, k), -0.7); om.rotation.set(0, 0, 0);
    s.userData.drawRipple(0, 0.05); R.animate(om, t, { expr, noBlink: true, nod: -0.25, look: [0, 0.5], armL: [-0.2, 0, -0.1], armR: [-2.7, 0, 0.25] });
    const h = headPos(om); s.userData.cold.intensity = 1.1; s.userData.cold.position.copy(h).add(V(0, 0.9, 1.0));
    cam(h.clone().add(V(0.05, lerp(dist0, dist1, k) * 0.45, lerp(dist0, dist1, k) * 0.55)), h.clone().add(V(0, 0.05, 0)), 50, { shake: 0.004, t }); return s; };
  EP.shots = [
    // 0 HOOK: dive
    (lt, d, t) => { S.sh.userData.om.visible = false; S.sh.userData.cold.intensity = 0; return diveShot(sh(), lt, d, t); },
    // 1 three hours
    (lt, d, t) => clockCU(S.clk, '3:00:00', lt, d, t),
    // 2 back to the well, at night (walking in)
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = lt / d; u.dalton.visible = false; u.horse.visible = false;
      const z = lerp(10.5, 6.0, k); u.milo.position.set(0.4, 0, z); u.milo.rotation.y = Math.PI; R.animate(u.milo, t, { walk: true, expr: 'determined' });
      cam(V(2.6, 2.2, z + 5.2), V(0, 1.6, 0), 50, { shake: 0.008, t }); return s; },
    // 3 alone (high wide)
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = ease(lt / d); u.dalton.visible = false; u.horse.visible = false; rimMilo(); R.animate(u.milo, t, { expr: 'worried' });
      cam(V(0, lerp(14, 16, k), lerp(14, 15.5, k)), V(0, 0, 1.5), 40, { shake: 0.003, t }); return s; },
    // 4 Mr. Dalton walking his horse
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = lt / d; rimMilo(); R.animate(u.milo, t, { expr: 'deadpan', turn: 1.0 });
      walkers(t, lerp(-6, -2, k)); cam(V(3.2, 2.0, 12.5), V(-2.5, 1.6, 6.5), 46, { shake: 0.006, t }); return s; },
    // 5 he waved, the horse didn't
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = lt / d; u.milo.visible = false;
      u.dalton.position.set(-1.2, 0, 7.4); u.dalton.rotation.y = 0.4; R.animate(u.dalton, t, { wave: true, expr: 'smile' });
      u.horse.position.set(-3.6, 0, 7.0); u.horse.rotation.y = 0.5; const hz = u.horse.userData; hz.neck.rotation.x = 0.05; hz.head.rotation.x = 0.1; hz.tail.rotation.z = Math.sin(t * 2) * 0.2;
      const tgt = k < 0.5 ? headPos(u.dalton) : u.horse.userData.head.getWorldPosition(new T.Vector3());
      const off = k < 0.5 ? V(0.8, 0, 3.6) : V(1.2, 0.1, 3.0);
      cam(tgt.clone().add(off), tgt, 42, { shake: 0.005, t }); return s; },
    // 6–7 the sign
    (lt, d, t) => signShot(lt, d, t, 2.0, 2.6),
    (lt, d, t) => signShot(lt, d, t, 1.15, 1.6),
    // 8 I whispered (leaning on the rim)
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = lt / d; u.dalton.visible = false; u.horse.visible = false; rimMilo({ lean: 0.25 });
      R.animate(u.milo, t, { expr: 'worried', nod: 0.4, armL: [-1.2, 0, 0.2], armR: [-1.2, 0, -0.2] });
      const h = headPos(u.milo); cam(h.clone().add(V(lerp(2.2, 1.9, k), 0.15, -2.4)), h.clone().add(V(0, -0.2, 0)), 46, { shake: 0.004, t }); return s; },
    // 9 the well answered (looking down, the water glows)
    (lt, d, t) => { const s = sh(), k = lt / d; s.userData.om.visible = false; s.userData.cold.intensity = 0; s.userData.hand.visible = false; s.userData.papers.forEach(p => p.visible = false);
      s.userData.drawRipple(clamp(k * 1.4), 0.55 + Math.sin(t * 14) * 0.15);
      cam(V(0, lerp(-6, -12, ease(k)), 0), V(0.001, -60, 0), 44, { up: V(0, 0, -1), roll: k * 0.2, shake: 0.01, t }); return s; },
    // 10 in my voice (shock)
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = lt / d; u.dalton.visible = false; u.horse.visible = false; rimMilo();
      R.animate(u.milo, t, { expr: 'shock', noBlink: true }); const h = headPos(u.milo);
      cam(h.clone().add(V(0.1, -0.1, lerp(-3.4, -3.0, eout(k)))), h, 44, { shake: 0.006, t }); return s; },
    // 11 look down, Milo (slow descent)
    (lt, d, t) => { const s = sh(), k = lt / d; s.userData.om.visible = false; s.userData.cold.intensity = 0; s.userData.hand.visible = false;
      s.userData.papers.forEach(p => { const u = p.userData; p.visible = true; p.position.set(Math.cos(u.a) * u.r, -4 - ((-u.y0 + t * 0.2) % 20), Math.sin(u.a) * u.r); p.rotation.set(u.a, t * 0.3, 0); });
      s.userData.drawRipple((t * 0.6) % 1, 0.4);
      cam(V(0, lerp(-2, -9, ease(k)), 0), V(0.001, -60, 0), 52, { up: V(0, 0, -1), roll: -k * 0.5, shake: 0.004, t }); return s; },
    // 12 everybody knows the rule
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = lt / d; u.dalton.visible = false; u.horse.visible = false; rimMilo();
      R.animate(u.milo, t, { expr: 'determined' }); const h = headPos(u.milo);
      cam(h.clone().add(V(-0.8, 0.1, lerp(-2.9, -2.6, k))), h.clone().add(V(0, -0.1, 0)), 46, { shake: 0.004, t }); return s; },
    // 13 never look into the well (low angle well + sign)
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = lt / d; u.dalton.visible = false; u.horse.visible = false; rimMilo(); R.animate(u.milo, t, { expr: 'worried' });
      cam(V(lerp(-4.8, -4.2, k), 0.6, 6.2), V(-1.4, 2.4, 0), 50, { shake: 0.004, t }); return s; },
    // 14 silence: leaning over the edge
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = ease(lt / d); u.dalton.visible = false; u.horse.visible = false; rimMilo({ lean: lerp(0.1, 0.55, k) });
      R.animate(u.milo, t, { expr: 'worried', nod: 0.6, armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3], noBlink: true });
      cam(V(1.2, lerp(3.6, 4.0, k), lerp(9.5, 7.8, k)), V(0, 1.0, 1.0), 44, { shake: 0.003, t }); return s; },
    // 15 I looked (POV straight down, fast)
    (lt, d, t) => { const s = sh(), k = lt / d; s.userData.om.visible = false; s.userData.cold.intensity = 0; s.userData.hand.visible = false; s.userData.papers.forEach(p => p.visible = false);
      s.userData.drawRipple(0, 0.2); cam(V(0, lerp(1.0, -4, eout(k)), 0), V(0.001, -60, 0), lerp(90, 60, eout(k)), { up: V(0, 0, -1), roll: k * 0.6, shake: 0.008, t }); return s; },
    // 16 a hand reached up
    (lt, d, t) => { const s = sh(), k = lt / d, hd = s.userData.hand; s.userData.om.visible = false; s.userData.cold.intensity = 1.4; s.userData.papers.forEach(p => p.visible = false);
      hd.visible = true; hd.position.set(0.15, lerp(-12, -7.5, eout(k)), 0.4); hd.rotation.set(-Math.PI / 2 + 0.2, 0, 0.1); s.userData.cold.position.set(0.2, hd.position.y + 1.5, 0.6);
      hd.children.slice(1, 5).forEach((f, i) => f.rotation.x = Math.sin(t * 4 + i) * 0.15);
      cam(V(0, -4.5, 0), V(0.001, -60, 0), 50, { up: V(0, 0, -1), shake: 0.006, t }); return s; },
    // 17 then a face
    (lt, d, t) => faceUp(lt, d, t, 4.5, 3.2, 'neutral'),
    // 18 my face
    (lt, d, t) => faceUp(lt, d, t, 2.4, 2.0, 'neutral'),
    // 19 LOOP: the well knows my name (Milo lit from below)
    (lt, d, t) => { resetPlaza(); const s = pn(), u = s.userData, k = lt / d; u.dalton.visible = false; u.horse.visible = false; rimMilo({ lean: 0.45 });
      R.animate(u.milo, t, { expr: 'shock', nod: 0.5, noBlink: true, armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] });
      const h = headPos(u.milo); u.under.intensity = 2.6; u.under.position.set(h.x, h.y - 1.0, h.z - 1.2);
      cam(V(h.x + 0.1, h.y - 0.5, h.z - lerp(3.3, 2.9, k)), h, 50, { shake: 0.004, t }); return s; },
    // 20 he's Milo, from 1926 (the carving)
    (lt, d, t) => { const s = S.ohi, u = s.userData, k = lt / d; renderer.toneMappingExposure = 1.0;
      cam(V(0.3, 0.62, lerp(-1.4, -2.2, ease(k))), V(0.3, 0.5, -3.5), 50, { shake: 0.004, t });
      u.flash.position.set(0.9, 1.4, -1.2); u.flash.target.position.set(0.3 + Math.sin(t * 3) * 0.05, 0.6, -3.5); u.flash.target.updateMatrixWorld(); return s; },
    // 21 part four is next (looking up the shaft at the sky)
    (lt, d, t) => { const s = sh(), k = lt / d, hd = s.userData.hand; s.userData.om.visible = false; s.userData.cold.intensity = 0; s.userData.drawRipple(0, 0.1);
      s.userData.papers.forEach(p => { p.visible = true; const u = p.userData; p.position.set(Math.cos(u.a) * u.r, -6 - ((u.y0 * -1 + t * 0.3) % 14), Math.sin(u.a) * u.r); p.rotation.set(t * 0.3 + u.a, u.a, 0); });
      hd.visible = true; hd.position.set(0.3, lerp(-10.6, -9.8, k), 1.72); hd.rotation.set(0, Math.PI, 0.1);
      cam(V(0.2, lerp(-13.2, -12.2, ease(k)), 0.75), V(0.02, 3, 0.3), 64, { up: V(0, 0, 1), roll: 0.2 - k * 0.1, shake: 0.004, t }); return s; },
  ];
}
