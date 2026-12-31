#!/usr/bin/env bash
# bash render_back.sh epN [scale]  - second worker next to render.sh: renders the same 100-frame pieces from the END backwards into out2/, then moves them to out/. Stops when it meets render.sh.
cd "$(dirname "$0")"; ep=$1; S=${2:-.75}; mkdir -p $ep/out $ep/out2; N=$(python3 -c "import json;print(int(json.load(open('$ep/end.json'))['end']*30))"); B=100
for ((a=(N-1)/B*B;a>=0;a-=B)); do b=$((a+B)); ((b>N))&&b=$N; n=$(printf "p%05d" $a)
 [ -s $ep/out/$n.mp4 -o -e $ep/out/$n.tmp.mp4 ] && { echo "met render.sh at $a"; exit 0; }
 python3 film.py $ep part $a $b $ep/out2/$n.mp4 $S 2>&1 | grep -E "frames|ERR"; mv -n $ep/out2/$n.mp4 $ep/out/$n.mp4; done
