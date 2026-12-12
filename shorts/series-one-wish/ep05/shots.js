// One Wish — Part 5 (finale): The Last Wish
window.EP = {
  revealLine: 12,
  build(S) {
    S.sh = W.shaft(); S.sh.userData.dust = '#ffd9a0';
    const om = R.makeAvatar(OLDMILO); S.sh.add(om); S.sh.userData.om = om; om.visible = false;
    const cold = new T.PointLight('#8fb4ff', 0, 6, 2); S.sh.add(cold); S.sh.userData.cold = cold;
    S.fall = notePaper(0.5, 0.65); S.fall.userData.draw([{ t: 'I wish', y: 200, s: 70 }, { t: 'we both', y: 300, s: 70 }, { t: 'go home.', y: 400, s: 70 }], 1); S.sh.add(S.fall); S.fall.visible = false;
    // night plaza with the whole town
    const town = (mode) => {
      const s = W.plaza(mode), u = s.userData;
      u.milo = add(s, R.makeAvatar(C.milo), 0.9, 0, 2.9, Math.PI + 0.15);
      u.om = add(s, R.makeAvatar(OLDMILO), -0.9, 0, 2.9, Math.PI - 0.15); u.om.visible = false;
      u.dalton = add(s, R.makeAvatar(C.dalton), -3.6, 0, 3.4, Math.PI - 0.6);
      u.horse = R.makeHorse(); u.horse.position.set(-6.2, 0, 3.0); u.horse.rotation.y = Math.PI - 0.9; s.add(u.horse);
      u.baker = add(s, R.makeAvatar(CHEF), 3.4, 0, 3.6, Math.PI + 0.6);
      u.mayor = add(s, R.makeAvatar(MAYOR), 3.2, 0, -2.8, -0.9);
      u.folk = [0, 1, 2, 3, 4, 5].map(i => add(s, R.makeAvatar(R.folk(i + 1)), Math.sin(1.2 + i * 0.75) * 4.6, 0, Math.cos(1.2 + i * 0.75) * 4.6, 1.2 + i * 0.75 + Math.PI));
      const pop = new T.Group(); pop.add(mesh(sbox(0.34, 0.42, 0.34, 0.04), mat('#e8473c'), 0, 0, 0)); for (let i = 0; i < 6; i++) pop.add(mesh(sbox(0.11, 0.11, 0.11, 0.04), mat('#fff4cf'), -0.1 + (i % 3) * 0.1, 0.26, -0.05 + Math.floor(i / 3) * 0.1));
      u.dalton.userData.arms[1].add(pop); pop.position.set(0, -1.05, 0.3); u.pop = pop;
      return s;
    };
    S.pn = town('night'); S.pn.userData.dustA = 0.6; S.pn.userData.dust = '#cfe0ff';
    S.pm = town('morning'); S.pm.userData.om.visible = true; S.pm.userData.folk.forEach(f => f.visible = false); S.pm.userData.baker.visible = false; S.pm.userData.mayor.visible = false; S.pm.userData.pop.visible = false;
    S.clk = clockScene();
    S.wish = paperScene(notePaper(1.0, 1.3));
    S.hands = W.hands(); camera.add(S.hands); S.hands.visible = false;
    S.hp = notePaper(0.45, 0.6); S.hands.userData.L.add(S.hp); S.hp.position.set(0.18, 0.12, -0.3); S.hp.rotation.set(-0.9, 0.2, 0);
    S.hands.position.set(0, -0.42, -0.8);
  },
  shots: [],
};
{
  const WISH = [{ t: 'I wish', y: 175, s: 64 }, { t: 'we both', y: 265, s: 64 }, { t: 'go home.', y: 540, s: 64 }];
  const sh = () => S.sh;
  const hideShaft = () => { const s = S.sh; s.userData.om.visible = false; s.userData.cold.intensity = 0; s.userData.hand.visible = false; S.fall.visible = false; };
  const crowd = (s, t, o = {}) => { const u = s.userData; [u.baker, u.mayor, ...u.folk].forEach((a, i) => a.visible && R.animate(a, t + i, o.cheer ? { armsUp: true, expr: 'grin' } : { expr: o.expr || 'worried' }));
    R.animate(u.dalton, t, o.dalton || { expr: 'proud', reach: 1 }); const hz = u.horse.userData; hz.neck.rotation.x = Math.sin(t * 2) * 0.06; hz.tail.rotation.z = Math.sin(t * 3) * 0.3; };
  const faceUp = (lt, d, t, dist0, dist1, expr = 'neutral') => { const s = sh(), om = s.userData.om, k = ease(lt / d); hideShaft(); om.visible = true;
    om.position.set(0, lerp(-14.2, -13.6, k), -0.7); om.rotation.set(0, 0, 0); s.userData.papers.forEach(p => p.visible = false);
    s.userData.drawRipple(0, 0.05); R.animate(om, t, { expr, noBlink: true, nod: -0.25, look: [0, 0.5], armL: [-0.2, 0, -0.1], armR: [-2.7, 0, 0.25] });
    const h = headPos(om); s.userData.cold.intensity = 1.1; s.userData.cold.position.copy(h).add(V(0, 0.9, 1.0));
    const dd = lerp(dist0, dist1, k); cam(h.clone().add(V(0.05, dd * 0.45, dd * 0.55)), h.clone().add(V(0, 0.05, 0)), 50, { shake: 0.004, t }); return s; };
  const front = (pt, ry, dist, side = 0.6, up = 0) => pt.clone().addScaledVector(fwd(ry), dist).add(V(Math.cos(ry) * side, up, -Math.sin(ry) * side));
  const night = () => { const u = S.pn.userData; u.folk[5].visible = true; S.hands.visible = false; u.milo.visible = true; u.milo.position.set(0.9, 0, 2.9); u.milo.rotation.y = Math.PI + 0.15; u.om.visible = false; u.om.position.set(-0.9, 0, 2.9); u.om.rotation.set(0, Math.PI - 0.15, 0); return S.pn; };
  const morning = () => { S.hands.visible = false; return S.pm; };
  const pair = (s, t, eA, eB, o = {}) => { const u = s.userData; u.milo.position.set(0.75, 0, 3.0); u.milo.rotation.y = -0.25 + (o.ry || 0); u.om.visible = true; u.om.position.set(-0.75, 0, 3.0); u.om.rotation.set(0, 0.25 - (o.ry || 0), 0);
    R.animate(u.milo, t, { expr: eA, wave: o.wave }); R.animate(u.om, t + 1, { expr: eB, wave: o.wave }); };
  EP.shots = [
    // 0 HOOK: one wish, one minute
    (lt, d, t) => { hideShaft(); return diveShot(sh(), lt, d, t); },
    // 1 11:59
    (lt, d, t) => clockCU(S.clk, '11:59', lt, d, t),
    // 2 the whole town came
    (lt, d, t) => { const s = night(), u = s.userData, k = ease(lt / d); crowd(s, t); R.animate(u.milo, t, { expr: 'determined' });
      cam(V(lerp(-3, 1, k), lerp(11, 12.5, k), lerp(14, 15, k)), V(0, 0.8, 1.2), 42, { shake: 0.003, t }); return s; },
    // 3 even the horse
    (lt, d, t) => { const s = night(), u = s.userData, k = lt / d; crowd(s, t); const hp = u.horse.userData.head.getWorldPosition(new T.Vector3());
      u.folk[5].visible = false; cam(V(lerp(-4.6, -4.9, k), 2.4, lerp(5.6, 5.2, k)), hp, 44, { shake: 0.004, t }); return s; },
    // 4 Dalton brought snacks
    (lt, d, t) => { const s = night(), u = s.userData, k = lt / d; crowd(s, t, { dalton: { expr: 'smile', armR: [-1.1, 0, 0.1] } }); const h = headPos(u.dalton);
      cam(front(h, u.dalton.rotation.y, lerp(3.8, 3.4, k), -1.0, 0.1), h.clone().add(V(0.2, -0.5, 0)), 46, { shake: 0.004, t }); return s; },
    // 5 old Milo looked up
    (lt, d, t) => faceUp(lt, d, t, 3.8, 3.0, 'neutral'),
    // 6 don't waste it
    (lt, d, t) => faceUp(lt, d, t, 2.7, 2.4, 'determined'),
    // 7 so I wrote my wish (POV writing)
    (lt, d, t) => { const s = night(), u = s.userData, k = lt / d; u.milo.visible = false; crowd(s, t); S.hands.visible = true;
      S.hp.userData.draw(WISH, clamp(k * 0.6)); S.hands.userData.R.position.set(0.28 + Math.sin(t * 9) * 0.03, -0.02 + Math.cos(t * 7) * 0.01, -0.12);
      cam(V(0.2, 2.6, 6.4), V(0, 1.0, 0), 48, { shake: 0.004, t }); return s; },
    // 8 not a horse
    (lt, d, t) => { const s = night(), u = s.userData, k = lt / d; crowd(s, t, { dalton: { expr: 'worried', reach: 1.2 } }); const h = headPos(u.dalton);
      cam(front(h, u.dalton.rotation.y, lerp(5.0, 4.6, k), -1.2, -0.2), h.clone().add(V(-1.2, -0.6, -0.3)), 48, { shake: 0.004, t }); return s; },
    // 9 I wish we both go home
    (lt, d, t) => { S.hands.visible = false; S.wish.userData.paper.userData.draw(WISH, 0.55 + 0.45 * clamp(lt / (d * 0.7))); paperCam(lt, d, t, 0.1); return S.wish; },
    // 10 and I let it go (falling paper)
    (lt, d, t) => { const s = sh(), k = lt / d; hideShaft(); s.userData.papers.forEach(p => p.visible = false); S.fall.visible = true;
      const y = lerp(-1, -16, k); S.fall.position.set(Math.sin(t * 3) * 0.3, y, Math.cos(t * 2.4) * 0.3); S.fall.rotation.set(-Math.PI / 2 + Math.sin(t * 4) * 0.4, t * 1.5, Math.sin(t * 3) * 0.3);
      s.userData.drawRipple(0, 0.2); cam(V(0, y + 2.6, 0.01), S.fall.position, 56, { up: V(0, 0, -1), shake: 0.003, t }); return s; },
    // 11 silence: it lands
    (lt, d, t) => { const s = sh(), k = lt / d; hideShaft(); S.fall.visible = true; S.fall.position.set(0.1, -39.9, 0.1); S.fall.rotation.set(-Math.PI / 2, 0.6, 0);
      s.userData.drawRipple(clamp(k), 0.3); cam(V(0, -33, 0.01), V(0.001, -40, 0), 50, { up: V(0, 0, -1), roll: k * 0.2, shake: 0.002, t }); return s; },
    // 12 MIDNIGHT
    (lt, d, t) => { S.fall.visible = false; return clockCU(S.clk, '12:00', lt, d, t); },
    // 13 the well went quiet
    (lt, d, t) => { const s = night(), u = s.userData, k = lt / d; crowd(s, t, { expr: 'shock' }); R.animate(u.milo, t, { expr: 'worried', noBlink: true });
      cam(V(2.2, lerp(4.2, 3.6, k), lerp(12, 11, k)), V(0, 1.2, 0), 44, { shake: 0.002, t }); return s; },
    // 14 a hand grabbed the edge
    (lt, d, t) => { const s = night(), u = s.userData, k = lt / d; crowd(s, t, { expr: 'shock' }); u.milo.visible = false; u.om.visible = true;
      u.om.position.set(-0.3, lerp(-1.9, -1.15, eout(k)), 1.35); u.om.rotation.set(0, 0, 0); R.animate(u.om, t, { expr: 'determined', armR: [-3.0, 0, 0.1], armL: [-3.0, 0, -0.1] });
      cam(V(0.9, 1.6, 4.6), V(-0.3, 1.2, 1.9), 42, { shake: 0.006, t }); return s; },
    // 15 Milo climbed out (the town cheers)
    (lt, d, t) => { const s = night(), u = s.userData, k = lt / d; crowd(s, t, { cheer: true }); u.om.visible = true;
      const up = eout(clamp(k / 0.5)); u.om.position.set(-0.9, lerp(-1.0, 0, up), lerp(1.6, 2.9, up)); u.om.rotation.set(0, 0.2, 0); u.milo.rotation.y = -0.35;
      R.animate(u.om, t, { expr: 'smile' }); R.animate(u.milo, t, { expr: 'grin' });
      cam(V(0.2, 2.4, lerp(8.8, 8.0, k)), V(0, 1.7, 2.8), 46, { shake: 0.006, t }); return s; },
    // 16 still twelve, a hundred years late for dinner
    (lt, d, t) => { const s = night(); crowd(s, t, { cheer: true }); pair(s, t, 'grin', 'deadpan'); const k = lt / d;
      cam(V(0, 2.3, lerp(7.2, 6.6, k)), V(0, 2.1, 3.0), 44, { shake: 0.004, t }); return s; },
    // 17 the well dried up that night (morning)
    (lt, d, t) => { const s = morning(), u = s.userData, k = ease(lt / d); u.milo.visible = false; u.om.visible = false; u.dalton.visible = false; u.horse.visible = false;
      cam(V(lerp(6, 4, k), lerp(5, 4, k), lerp(10, 8.5, k)), V(0, 1.0, 0), 46, { shake: 0.002, t }); return s; },
    // 18 Mr. Dalton kept the horse
    (lt, d, t) => { const s = morning(), u = s.userData, k = lt / d; u.milo.visible = false; u.om.visible = false; u.dalton.visible = true; u.horse.visible = true;
      u.dalton.position.set(-3.6, 0, 3.4); R.animate(u.dalton, t, { expr: 'proud', armR: [-0.6, 0, 0.3] }); const hz = u.horse.userData; hz.neck.rotation.x = Math.sin(t * 2) * 0.06; hz.tail.rotation.z = Math.sin(t * 3) * 0.3;
      const dh = headPos(u.dalton); cam(front(dh, u.dalton.rotation.y, lerp(5.2, 4.8, k), -1.3, -0.3), dh.clone().add(V(-1.2, -0.7, -0.3)), 48, { shake: 0.003, t }); return s; },
    // 19 he's my cousin now. officially.
    (lt, d, t) => { const s = morning(), u = s.userData, k = lt / d; u.milo.visible = true; u.dalton.visible = false; u.horse.visible = false;
      pair(s, t, 'smile', 'grin', { wave: lt > d * 0.5 }); cam(V(0.2, 2.3, lerp(7.0, 6.4, k)), V(0, 2.1, 3.0), 44, { shake: 0.003, t }); return s; },
    // 20 LOOP: everybody got one wish (dry well, morning light from above)
    (lt, d, t) => { const s = sh(); hideShaft(); s.userData.papers.forEach(p => p.visible = false); s.userData.top.intensity = 4.5; return diveShot(s, lt, d, t, { papers: false, glow: 0.0, depth: 16 }); },
    // 21 mine was the last one
    (lt, d, t) => { const s = morning(), u = s.userData, k = lt / d; S.sh.userData.top.intensity = 3.0; u.milo.visible = true; u.om.visible = false; u.dalton.visible = false; u.horse.visible = false;
      u.milo.position.set(0.3, 0, 3.0); u.milo.rotation.y = 0.15; R.animate(u.milo, t, { expr: 'smile' }); const h = headPos(u.milo);
      cam(h.clone().add(V(0.4, -0.05, lerp(3.4, 3.0, k))), h.clone().add(V(0, -0.15, 0)), 44, { shake: 0.003, t }); return s; },
    // 22 the end (crane up, both Milos)
    (lt, d, t) => { const s = morning(), u = s.userData, k = ease(lt / d); u.milo.visible = true; u.dalton.visible = true; u.horse.visible = true; R.animate(u.dalton, t, { expr: 'proud' });
      pair(s, t, 'smile', 'smile', { wave: true }); cam(V(0, lerp(3, 12, k), lerp(10, 16, k)), V(0, lerp(1.6, 0.5, k), 2), 44, { shake: 0.002, t }); return s; },
  ];
}
