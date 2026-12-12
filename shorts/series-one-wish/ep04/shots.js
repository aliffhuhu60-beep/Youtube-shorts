// One Wish — Part 4: The Boy From 1926
window.EP = {
  revealLine: 15,
  build(S) {
    S.sh = W.shaft(); S.sh.userData.dust = '#ffd9a0';
    const om = R.makeAvatar(OLDMILO); S.sh.add(om); S.sh.userData.om = om; om.visible = false;
    const cold = new T.PointLight('#8fb4ff', 0, 6, 2); S.sh.add(cold); S.sh.userData.cold = cold;
    S.pn = W.plaza('night'); const u = S.pn.userData;
    u.milo = add(S.pn, R.makeAvatar(C.milo), 0, 0, 2.75, Math.PI);
    u.note = notePaper(0.32, 0.42); u.note.userData.draw([], 0); u.milo.userData.arms[1].add(u.note); u.note.position.set(0, -1.15, 0.25); u.note.rotation.set(-1.2, 0, 0); u.note.visible = false;
    S.pn.userData.dustA = 0.6; S.pn.userData.dust = '#cfe0ff';
    S.clk = clockScene();
    // sepia 1926 wish
    S.old = paperScene(notePaper(1.0, 1.3, true), '#2a1d14'); S.old.userData.filter = 'sepia(0.55)';
    // Dalton's wish
    S.dal = paperScene(notePaper(1.0, 1.3));
    S.dal.userData.paper.userData.draw([{ t: 'I wish for', y: 170, s: 64 }, { t: 'a horse.', y: 270, s: 84 }, { t: '— Dalton', y: 540, s: 52, c: '#7a2318', r: -0.08 }], 1);
    // the "run" note
    S.run = paperScene(W.paper(1.0, 1.3)); S.run.userData.paper.userData.draw('run', 1);
    // old house: a second, fresh carving appears
    S.ohi = W.oldHouseInt(); S.ohi.userData.dust = '#bfc8ff'; S.ohi.userData.dustA = 0.45;
    const cv2 = document.createElement('canvas'); cv2.width = 512; cv2.height = 256; const g = cv2.getContext('2d');
    g.clearRect(0, 0, 512, 256); g.textAlign = 'center'; g.font = '900 150px Nunito'; g.fillStyle = '#1a120c'; g.fillText('MILO', 256, 160); g.fillStyle = 'rgba(255,230,190,0.35)'; g.fillText('MILO', 259, 164); g.font = '900 54px Nunito'; g.fillStyle = '#1a120c'; g.fillText('2026', 256, 230);
    const tx = new T.CanvasTexture(cv2); tx.encoding = T.sRGBEncoding;
    const c2 = new T.Mesh(new T.PlaneGeometry(1.6, 0.8), new T.MeshStandardMaterial({ map: tx, transparent: true, opacity: 0, roughness: 0.9 }));
    c2.position.set(0.3, 1.45, -3.49); S.ohi.add(c2); S.ohi.userData.c2 = c2;
    // POV hands with a blank wish paper
    S.hands = W.hands(); camera.add(S.hands); S.hands.visible = false;
    S.hp = notePaper(0.45, 0.6); S.hp.userData.draw([], 0); S.hands.userData.L.add(S.hp); S.hp.position.set(0.18, 0.12, -0.3); S.hp.rotation.set(-0.9, 0.2, 0);
    S.hands.position.set(0, -0.42, -0.8);
  },
  shots: [],
};
{
  const sh = () => S.sh;
  const hideShaft = () => { const s = S.sh; s.userData.om.visible = false; s.userData.cold.intensity = 0; s.userData.hand.visible = false; };
  const faceUp = (lt, d, t, dist0, dist1, expr = 'neutral', papers = false) => { const s = sh(), om = s.userData.om, k = ease(lt / d); om.visible = true; s.userData.hand.visible = false;
    om.position.set(0, lerp(-14.2, -13.6, k), -0.7); om.rotation.set(0, 0, 0);
    s.userData.papers.forEach(p => { const u = p.userData; p.visible = papers; p.position.set(Math.cos(u.a + t * 0.8) * 1.3, -13 + ((u.y0 + t * 0.4) % 4), -0.7 + Math.sin(u.a + t * 0.8) * 1.0); p.rotation.set(t + u.a, u.a, 0); });
    s.userData.drawRipple(0, 0.05); R.animate(om, t, { expr, noBlink: expr !== 'deadpan', nod: -0.25, look: [0, 0.5], armL: [-0.2, 0, -0.1], armR: [-2.7, 0, 0.25] });
    const h = headPos(om); s.userData.cold.intensity = 1.1; s.userData.cold.position.copy(h).add(V(0, 0.9, 1.0));
    const dd = lerp(dist0, dist1, k); cam(h.clone().add(V(0.05, dd * 0.45, dd * 0.55)), h.clone().add(V(0, 0.05, 0)), 50, { shake: 0.004, t }); return s; };
  const plaza = () => { const u = S.pn.userData; u.milo.visible = true; u.milo.rotation.x = 0; u.note.visible = false; return S.pn; };
  const oldWish = (lt, d, t, k) => { S.old.userData.paper.userData.draw([{ t: '1926', y: 95, s: 64, c: '#5a3a1a' }, { t: 'I wish to', y: 185, s: 58, c: '#3a2410', i: 1 }, { t: 'never be', y: 260, s: 58, c: '#3a2410', i: 1 }, { t: 'forgotten.', y: 335, s: 58, c: '#3a2410', i: 1 }, { t: '— Milo', y: 560, s: 50, c: '#5a3a1a', i: 1 }], k); paperCam(lt, d, t); return S.old; };
  EP.shots = [
    // 0 HOOK
    (lt, d, t) => { hideShaft(); return diveShot(sh(), lt, d, t); },
    // 1 two hours
    (lt, d, t) => clockCU(S.clk, '2:00:00', lt, d, t),
    // 2 twelve for a hundred years
    (lt, d, t) => faceUp(lt, d, t, 3.6, 2.9, 'neutral'),
    // 3–4 the 1926 wish (sepia)
    (lt, d, t) => oldWish(lt, d, t, 0.12 + 0.1 * clamp(lt / d)),
    (lt, d, t) => oldWish(lt, d, t, 0.25 + 0.75 * clamp(lt / (d * 0.8))),
    // 5 the well kept him (slow dive)
    (lt, d, t) => { hideShaft(); return diveShot(sh(), lt, d, t, { depth: 14, glow: 0.15 }); },
    // 6 he reads every wish
    (lt, d, t) => faceUp(lt, d, t, 4.2, 3.4, 'smile', true),
    // 7 even Dalton's horse
    (lt, d, t) => { paperCam(lt, d, t); return S.dal; },
    // 8 not proud of the horse
    (lt, d, t) => faceUp(lt, d, t, 2.6, 2.4, 'deadpan'),
    // 9 he wrote my note
    (lt, d, t) => { paperCam(lt, d, t, 0.35); return S.run; },
    // 10 every hundred years, a new Milo (fresh carving fades in)
    (lt, d, t) => { const s = S.ohi, u = s.userData, k = lt / d; renderer.toneMappingExposure = 1.0; u.c2.material.opacity = clamp((k - 0.35) / 0.3);
      cam(V(0.35, 1.0, lerp(-1.0, -1.3, ease(k))), V(0.3, 1.0, -3.5), 52, { shake: 0.004, t });
      u.flash.position.set(0.8, 1.3, -0.6); u.flash.target.position.set(0.3, lerp(0.6, 1.4, ease(k)), -3.5); u.flash.target.updateMatrixWorld(); return s; },
    // 11 at midnight, tonight
    (lt, d, t) => clockCU(S.clk, '12:00', lt, d, t),
    // 12 so I ran
    (lt, d, t) => { const s = plaza(), u = s.userData, k = lt / d; const z = lerp(4, 12, k); u.milo.position.set(0.5, 0, z); u.milo.rotation.y = 0;
      R.animate(u.milo, t * 1.6, { walk: true, expr: 'shock', noBlink: true }); const h = headPos(u.milo);
      cam(V(h.x + 0.3, h.y + 0.1, h.z + 3.2), h.clone().add(V(0, -0.3, 0)), 50, { shake: 0.02, t }); return s; },
    // 13 every road led back to the well (high crane)
    (lt, d, t) => { const s = plaza(), u = s.userData, k = lt / d; const z = lerp(13, 4, k); u.milo.position.set(0.4, 0, z); u.milo.rotation.y = Math.PI;
      R.animate(u.milo, t * 1.6, { walk: true, expr: 'worried' });
      cam(V(0, lerp(18, 15, k), lerp(20, 16, k)), V(0, 0, 4), 40, { shake: 0.003, t }); return s; },
    // 14 silence at the rim
    (lt, d, t) => { const s = plaza(), u = s.userData, k = ease(lt / d); u.milo.position.set(0, 0, 2.75); u.milo.rotation.y = 0;
      R.animate(u.milo, t, { expr: 'worried', nod: 0.35, noBlink: true, armL: [-0.4, 0, -0.2], armR: [-0.4, 0, 0.2] }); const h = headPos(u.milo);
      cam(V(h.x + 0.6, h.y - 0.1, h.z + lerp(4.2, 3.2, k)), h.clone().add(V(0, -0.4, 0)), 46, { shake: 0.003, t }); return s; },
    // 15 then I remembered
    (lt, d, t) => { const s = plaza(), u = s.userData, k = lt / d; u.milo.position.set(0, 0, 2.75); u.milo.rotation.y = 0;
      R.animate(u.milo, t, { expr: 'determined', look: [0.3, 0] }); const h = headPos(u.milo);
      cam(V(h.x - 0.4, h.y + 0.05, h.z + lerp(3.0, 2.6, eout(k))), h, 44, { shake: 0.006, t }); return s; },
    // 16 I still have one wish (POV: blank paper + pencil)
    (lt, d, t) => { const s = plaza(), u = s.userData; u.milo.visible = false; S.hands.visible = true; const k = lt / d;
      S.hands.userData.R.position.set(0.32 + Math.sin(t * 2) * 0.01, -0.02, -0.12); S.hands.userData.L.position.set(-0.18, 0, 0);
      cam(V(0.2, 2.4, 5.2), V(0, 1.4, 0), 48, { shake: 0.006, t }); return s; },
    // 17 LOOP
    (lt, d, t) => { S.hands.visible = false; return faceUp(lt, d, t, 3.2, 2.6, 'determined'); },
    // 18 one hour left
    (lt, d, t) => { S.hands.visible = false; return clockCU(S.clk, '1:00:00', lt, d, t); },
    // 19 part five is the end
    (lt, d, t) => { const s = plaza(), u = s.userData, k = lt / d; S.hands.visible = false; u.milo.position.set(0, 0, 2.75); u.milo.rotation.y = 0.2; u.note.visible = true;
      u.note.userData.draw([], 0); R.animate(u.milo, t, { expr: 'determined', holdUp: true });
      cam(V(lerp(-1.2, -1.6, k), lerp(2.2, 3.0, k), lerp(8.0, 9.5, k)), V(0, 1.8, 1.8), 46, { shake: 0.004, t }); return s; },
  ];
}
