#!/usr/bin/env bash
# bash story/make.sh EPISODE_DIR SECONDS   -> renders the picture in 2 halves (2 cores) and joins it with art/mix.wav into out/final.mp4
set -e; E=$1; N=$(python3 -c "print(round($2*30))"); M=$((N/60*30)); mkdir -p $E/out
if [ -z "$SOUND_ONLY" ]; then node story/render.js $E part 0 $M $E/out/a.mp4 & node story/render.js $E part $M $N $E/out/b.mp4 & wait; [ -s $E/out/a.mp4 ] && [ -s $E/out/b.mp4 ]
printf "file a.mp4\nfile b.mp4\n" > $E/out/l.txt; ffmpeg -y -loglevel error -f concat -i $E/out/l.txt -c copy $E/out/pic.mp4; fi
[ -s $E/art/mix.wav ] && ffmpeg -y -loglevel error -i $E/out/pic.mp4 -i $E/art/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart $E/out/final.mp4
ls -la $E/out; ffprobe -v error -show_entries format=duration,size -of csv=p=0 $E/out/pic.mp4
