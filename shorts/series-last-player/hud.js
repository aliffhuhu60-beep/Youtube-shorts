// The Last Player Online — original in-game HUD (DOM overlay). Every call sets the state for THIS frame; engine calls HUD.reset() first.
(function () {
  const css = `
  .hud { position:absolute; font-family:Nunito; font-weight:900; color:#eafcff; opacity:0; white-space:nowrap; }
  #hPlayers { left:70px; top:300px; padding:14px 28px 14px 24px; font-size:42px; letter-spacing:1px; background:rgba(8,18,34,.72); border-left:8px solid #37e0d0; }
  #hPlayers i { display:inline-block; width:22px; height:22px; border-radius:50%; background:#5dff9b; margin-right:16px; box-shadow:0 0 18px #5dff9b; }
  #hPlayers.low { border-color:#ff5c6c; } #hPlayers.low i { background:#ff5c6c; box-shadow:0 0 18px #ff5c6c; }
  #hCount { left:50%; top:560px; font-size:420px; line-height:1; color:#fff; text-shadow:0 0 70px rgba(90,235,255,.95), 0 14px 0 rgba(6,14,30,.6); }
  #hMenu { left:50%; top:790px; width:640px; padding:30px 40px 30px; background:rgba(8,16,32,.86); border:4px solid #37e0d0; text-align:center; box-shadow:0 0 90px rgba(55,224,208,.35); }
  #hMenu .t { font-size:40px; letter-spacing:8px; color:#8ff4ea; } #hMenu .b { margin-top:20px; padding:20px 0; font-size:62px; background:#37e0d0; color:#06202a; } #hMenu.err { border-color:#ff5c6c; box-shadow:0 0 90px rgba(255,92,108,.5);} #hMenu.err .t{color:#ff9aa4;} #hMenu.err .b { background:#ff5c6c; color:#2a0409; }
  #hMenu .e { margin-top:18px; font-size:36px; color:#ffb7be; height:46px; }
  #hTip { left:50%; top:330px; max-width:900px; padding:24px 40px; background:#fff3d8; color:#33241a; font-size:52px; border-radius:26px; box-shadow:0 14px 0 rgba(60,34,12,.45); text-align:center; }
  #hTip b { color:#e0621b; }
  #hChat { left:90px; top:860px; font-size:64px; letter-spacing:1px; } #hChat.pn { top:300px; left:50%; transform:translateX(-50%); padding:22px 40px; font-size:72px; background:rgba(8,18,34,.84); border:4px solid #37e0d0; border-radius:20px; box-shadow:0 0 70px rgba(55,224,208,.45); } #hChat .n { color:#8ff4ea; } #hChat .c { display:inline-block; width:26px; height:58px; background:#eafcff; vertical-align:-8px; margin-left:8px; }
  .hNm { font-size:34px; padding:4px 14px; background:rgba(8,18,34,.6); border-radius:8px; transform:translate(-50%,-100%); }`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const mk = (id, html = '') => { const e = document.createElement('div'); e.className = 'hud'; e.id = id; e.innerHTML = html; document.body.insertBefore(e, document.getElementById('cap')); return e; };
  const pl = mk('hPlayers', '<i></i><span></span>'), ct = mk('hCount'), mn = mk('hMenu', '<div class="t">MENU</div><div class="b">LOG OUT</div><div class="e"></div>'), tp = mk('hTip'), ch = mk('hChat', '<span class="n"></span><span class="m"></span><span class="c"></span>');
  const names = Array.from({ length: 14 }, () => { const e = document.createElement('div'); e.className = 'hud hNm'; document.body.insertBefore(e, ct); return e; });
  let used = 0;
  const all = [pl, ct, mn, tp, ch, ...names];
  const cl = x => Math.max(0, Math.min(1, x)), eo = x => 1 - Math.pow(1 - cl(x), 3);
  window.HUD = {
    reset() { all.forEach(e => e.style.opacity = 0); used = 0; },
    players(n, k = 1, low = false) { pl.style.opacity = cl(k); pl.classList.toggle('low', low); pl.lastChild.textContent = 'PLAYERS ONLINE: ' + n.toLocaleString('en-US'); },
    count(txt, k) { ct.textContent = txt; ct.style.opacity = cl(k * 6) * cl((1 - k) * 5); ct.style.transform = `translateX(-50%) scale(${1.6 - 0.6 * eo(k * 4)})`; },
    menu(k, press = 0, err = 0, shake = 0) { mn.style.opacity = cl(k); mn.classList.toggle('err', err > 0); mn.style.transform = `translateX(calc(-50% + ${shake}px)) scale(${0.85 + 0.15 * eo(k)})`; mn.children[1].style.opacity = press ? 0.55 : 1; mn.children[2].textContent = err > 0 ? 'ERROR: SERVER NOT FOUND' : ''; },
    tip(html, k) { tp.innerHTML = html; tp.style.opacity = cl(k * 3); tp.style.transform = `translateX(-50%) scale(${0.7 + 0.3 * eo(k)})`; },
    // panel=true: in-scene chat box near the top; default: bare line on black
    chat(name, msg, chars, blink, panel) { ch.classList.toggle('pn', !!panel); ch.children[0].textContent = name ? name + ': ' : ''; ch.children[1].textContent = msg.slice(0, Math.max(0, Math.floor(chars))); ch.children[2].style.visibility = blink ? 'visible' : 'hidden'; ch.style.opacity = 1; },
    // name tag above a world point (call after cam())
    name(txt, p, k = 1) { const e = names[used++]; if (!e) return; camera.updateMatrixWorld(true); const v = p.clone().project(camera); if (v.z > 1 || Math.abs(v.x) > 1.1) return; e.textContent = txt; e.style.left = ((v.x + 1) * 540) + 'px'; e.style.top = ((1 - v.y) * 960) + 'px'; e.style.opacity = cl(k); },
  };
})();
