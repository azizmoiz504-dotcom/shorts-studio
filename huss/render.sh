#!/usr/bin/env bash
# bash render.sh epN   - call it again and again (each call works about 9 minutes, foreground, 600000 ms timeout) until it prints ALL PARTS DONE, then it joins picture + mix.wav -> epN/out/final.mp4
cd "$(dirname "$0")"; ep=$1; S=${2:-.75}; mkdir -p $ep/out; N=$(python3 -c "import json;print(int(json.load(open('$ep/end.json'))['end']*30))"); T0=$(date +%s); B=100
for ((a=0;a<N;a+=B)); do b=$((a+B)); ((b>N))&&b=$N; f=$(printf "$ep/out/p%05d.mp4" $a); [ -s $f ] && continue
 (( $(date +%s)-T0 > 330 )) && { echo "next call continues at frame $a of $N"; exit 0; }
 python3 film.py $ep part $a $b $f $S 2>&1 | grep -E "frames|ERR"; done
echo ALL PARTS DONE; ls $PWD/$ep/out/p*.mp4 | sed "s/.*/file '&'/" > $ep/out/l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $ep/out/l.txt -i $ep/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $ep/out/final.mp4 && ffprobe -v error -show_entries format=duration,size -of csv=p=0 $ep/out/final.mp4
