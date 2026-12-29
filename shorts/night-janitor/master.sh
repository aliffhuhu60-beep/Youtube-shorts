#!/bin/bash
# loudness master: bash master.sh <work_dir>   (reads out/mix.wav, writes out/master.wav at -14 LUFS)
W=$1
J=$(ffmpeg -hide_banner -nostats -i $W/out/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'); g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
G=$(python3 -c "print(-14-($(g input_i)))"); echo gain $G; ffmpeg -v error -y -i $W/out/mix.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.62:attack=2:release=60:level=false,aresample=48000" $W/out/master.wav
ffmpeg -hide_banner -nostats -i $W/out/master.wav -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E " I:|LRA:|Peak:"
