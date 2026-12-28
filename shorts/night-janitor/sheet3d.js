// character sheet from the 3D rig: node test3d.js character-sheet.jpg sheet3d.js janitor3d.js
const S = new THREE.Scene(), A = new Janitor3(S), at = (X, Y, w, h, q, cm, o = {}) => { A.pose(q); cam3(cm); const [cv, cc] = mk(); draw3(cc, S, Object.assign({ lw: 7, shadow: .3 }, o)); const k = 1080 / w; c.drawImage(cv, 0, (1920 - h * k) / 2, 1080, h * k, X, Y, w, h); };
const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#D9E3DF'); g.addColorStop(1, '#A9BFBE'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
const text = (s, x, y, z = 26) => { c.fillStyle = '#16202B'; c.font = `800 ${z}px Outfit, sans-serif`; c.fillText(s, x, y); };
const F = { pos: [0, 520, 2600], look: [0, 420, 0], fov: 21 };
[0, .7, 1.57, 3.14].forEach((yaw, i) => at(270 * i, 90, 270, 520, { yaw, face: { lid: .4 } }, F));
at(0, 640, 540, 560, { yaw: .5, bend: .5, side: .1, twist: -.5, crouch: 70, fL: { x: -70, z: -190, pitch: -.6, yaw: -.4 }, fR: { x: 60, z: 150 }, mop: { c: [10, 430, 230], d: [-.8, -.45, .1], gL: -100, gR: 60, up: 140, dn: 330, drag: [-.5, -.2, 0] }, head: { level: .6, yaw: -.2 }, face: { lid: .12, bt: 1, mouth: 'grit' }, tail: [-40, -10] }, { pos: [0, 200, 1150], look: [40, 400, 40], fov: 74 }, { zr: 900 });
at(540, 640, 540, 560, { yaw: 0, hL: [20, -120, 330], dL: [0, .9, .6], nL: [0, .5, -1], hR: [60, -200, 60], face: { lid: .1, brow: 1, mouth: 'o' } }, { pos: [-20, 560, 860], look: [0, 600, 0], fov: 70 }, { zr: 760 });
at(0, 1240, 540, 600, { yaw: .75, fL: { x: -60, z: 40 }, face: { lid: .42 } }, { pos: [-60, 210, 760], look: [0, 66, 20], fov: 28 }, { zr: 760 });
A.setStone(1); at(540, 1240, 540, 600, { yaw: -.2, face: { live: 1, lid: .15, mouth: 'smile' } }, { pos: [0, 640, 900], look: [0, 650, 0], fov: 52 }, { zr: 900 });
text('THE NIGHT JANITOR', 40, 66, 40); text('FIGHT', 40, 1232); text('HANDS', 580, 1232); text('WORK BOOTS', 40, 1880); text('MARBLE', 580, 1880);
