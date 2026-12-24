#!/bin/sh
# ./final.sh A  -> final.mp4 from frames/ + mix-A.mp3
cd "$(dirname "$0")" && ffmpeg -y -v error -framerate 30 -i frames/%05d.jpg -i "mix-${1:-A}.mp3" -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf "${CRF:-23}" -pix_fmt yuv420p -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart final.mp4
