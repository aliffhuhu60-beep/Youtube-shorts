#!/usr/bin/env bash
# Pasang bingkai + audio. Guna: ./build.sh            -> final.mp4 (muzik sementara asli) dan final-silent.mp4 (tanpa audio)
#                              ./build.sh lagu.wav 61.5 -> final-song.mp4 (fail audio berlesen anda, bermula pada saat 61.5)
set -e; cd "$(dirname "$0")"
V="-framerate 30 -i frames/%05d.jpg"
E="-c:v libx264 -preset slow -crf 17 -maxrate 24M -bufsize 36M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -frames:v 600 -movflags +faststart"
VF="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
if [ -n "$1" ]; then
  ffmpeg -v error -y $V -ss "${2:-0}" -i "$1" -map 0:v -map 1:a -vf "$VF" $E -af "afade=t=in:d=0.05,afade=t=out:st=18.4:d=1.6" -c:a aac -b:a 256k -t 20 final-song.mp4
else
  python3 sound.py frames/placeholder.wav
  ffmpeg -v error -y $V -vf "$VF" $E -an final-silent.mp4
  ffmpeg -v error -y -i final-silent.mp4 -i frames/placeholder.wav -c:v copy -af "volume=-2.6dB" -c:a aac -b:a 256k -t 20 -movflags +faststart final.mp4
fi
