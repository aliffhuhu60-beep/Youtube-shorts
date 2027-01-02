#!/bin/bash
# Concept stills for the magic-duel series. Reuses the Last Player Online engine with its helpers exposed. Output: out/*.jpg
cd "$(dirname "$0")"; B=../../series-last-player; mkdir -p gen out
sed 's/window.Rig = { CAST,/window.Rig = { mat, cloth, hairM, glow, std, sbox, tbox, ball, cyl, cone, torus, put, grp, horn, flat, starPts, canvas, ctex, bake, ik, rng, CAST,/' $B/rig.js > gen/rig.js
sed -e 's/const WD = 1080, HT = 1920/const WD = window.SIZE[0], HT = window.SIZE[1]/; s/const QW = 270, QH = 480/const QW = WD \/ 4, QH = HT \/ 4/; s/WebGLRenderTarget(135, 240, RTO)/WebGLRenderTarget(QW \/ 2, QH \/ 2, RTO)/g; s/3.0 \/ 135/6.0 \/ QW/; s/3.0 \/ 240/6.0 \/ QH/' $B/engine.js > gen/engine.js
node shoot.js "$@"
