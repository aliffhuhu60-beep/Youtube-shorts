# Kontrak teknikal (three.js r149, global scripts, NO modules, NO network)
Load order: lib/three.min.js, rig.js, world_a.js, world_b.js, engine.js, hud.js, epNN/scene.html (shots).
Reference for style and conventions: ../series-no-mirrors/{rig,world,engine,common}.js. Never edit that folder.
Units: a makeAvatar character is ~3.0 tall at scale 1, feet at y=0, faces +z at rotation.y=0. Everything here is built at scale 1.
Rendering is CPU (SwiftShader), 1080x1920, HalfFloat target; tone map/bloom/DOF happen in engine.js. Emissive colours may go above 1 (multiplyScalar 2-5) to bloom.
Budget: a scene must render at <= ~1.0 s/frame. InstancedMesh for repeats, <= 4 PointLights + 1 shadow light per scene, no per-frame geometry rebuilds of big meshes, MeshStandardMaterial or cheaper.
Deterministic: seeded random only; every animation is a function of t. No Math.random / Date.
Globals from rig.js: sbox(w,h,d,r), mat(color,opts) (CACHED and shared: clone before mutating), mesh(geo,mat,x,y,z).

## rig.js  (owner: CHARACTER agent)
window.Rig = { CAST, folk, makeAvatar, setFace, animate, makeTuto, animateTuto, makeBoss, animateBoss, makeSweeper, animateSweeper, dissolve }
- CAST.kit; folk(i) i=0..11 = varied players with fun accessories.
- makeAvatar/setFace/animate keep the present signatures and userData (head, arms, legs, chest, neck, hips). animate must also get: run (faster, leaning, big swing), look up/down, tapMenu (index hand tapping the air). New exprs: sad (glossy), awe, teary.
- Every makeX returns a Group with userData.head (Object3D at face centre).
- makeTuto(): ~1.3 tall incl. hover, origin at floor. animateTuto(g,t,{expr:'happy|alert|sad|wink|confused|heart', talk:0..1, look:[x,y], point, spin, dash}).
- makeBoss(): ~8.5 tall standing; animateBoss(g,t,{pose:'sit|stand', expr:'cry|sniff|sad|surprised|angry|smile', talk, look, knit}). Tears are animated when crying. userData.knit = scarf+needles.
- makeSweeper(): ~6 tall; animateSweeper(g,t,{sweep,glide}).
- dissolve(group,k): k 0..1, character breaks into square cells from the feet up with glowing cyan edges, cells drift up; k=0 is exactly normal, k=1 invisible. Must not affect other characters (clone materials on first use).

## world_a.js (owner: WORLD-A agent: setDelete, canvas/texture helpers, plaza, vista, bridge) and world_b.js (owner: WORLD-B agent: forest, castle, throne)
Load order world_a then world_b. Each file does `window.World = Object.assign(window.World || {}, {...})` and must keep private helpers inside its own IIFE. setDelete is written by WORLD-A and works on any scene, so WORLD-B just uses ordinary MeshStandard/Basic/Lambert materials.
window.World = { plaza, vista, bridge, forest, castle, throne, setDelete, tile helpers }
Each returns a THREE.Scene (background, fog, lights) with userData { dust, dustA, ...named handles }.
- setDelete(scene, front, axis?) : deletion front. Everything beyond the front is gone in square cells (hash per cell, shader discard via onBeforeCompile, bright cyan glowing cell edges near the front), revealing plain white void. front=Infinity means nothing deleted. Works on instanced + normal meshes in that scene. Characters are added later by the shots and must NOT be affected.
- plaza(): Lumenvale's spawn square at night: round plaza r~14 centred at the origin, giant glowing crystal tree/fountain at z=-9, shops around, lantern strings, balloons, floating islands in the sky, big in-world clock/countdown board handle userData.board.setText(str), userData.fireworks(t) (animated bursts, additive), userData.crack(k) (k 0..1: a jagged glowing white crack spreads across the sky dome). Clear standing room for ~14 characters for z from -4 to 10. Main camera looks toward -z.
- vista(): wide epic view of the entire world: floating islands with village, bridge, forest, snowy peak, castle on the furthest highest island, waterfalls falling into clouds. userData.path = array of Vector3 landmarks. setDelete must read well from far away (edge of the world vanishing).
- bridge(): long rope/plank bridge between islands along -z (z from 10 to -40, y=0 deck, width ~4), collapsing behind works with setDelete.
- forest(): path along -z (z 10 to -50, width ~5) through giant glowing mushrooms/trees; userData.colour(k) k=1 full colour, 0 = drained grey.
- castle(): exterior, dark violet castle, huge door at z=-14 facing +z, stairs, ember braziers; userData.door(k) opens double doors, warm-dark inside.
- throne(): vast hall along -z, pillars, stained-glass windows (original abstract design), giant throne at z=-16 (seat height ~2.6, seat width ~5) for the boss, piles of dropped player loot (helmets, swords, hats), long carpet; userData.msg(k,text) = huge holographic message panel in the air at about (0,7,-9) facing +z.

## voice.py, sound_common.py, ep01/sound.py  (owner: AUDIO agent)
Script tags in ep01/script.txt: default narrator (am_puck x1.30, unchanged), tuto (bright chirpy robot, clearly intelligible), boss (huge, deep, sad, slow), crowd (several voices layered, slightly different timing).
Outputs voice.mp3, durations.txt, lines.json exactly like today, plus "who" per line. Total speech must be 48-55 s; adjust speeds/gaps, never the words.
Series music: original, synthesised; warm nostalgic chip-tune/harp theme in D major that plays full at the farewell, breaks down when the world cracks, becomes a chase, then lonely solo in the throne room. mix.mp3 length = speech + 1.2 + 2.4 s.

## Files nobody but the lead touches: engine.js, hud.js, render.js, ep01/scene.html, SERIES_PROMPT.md, ep01/script.txt, git.
