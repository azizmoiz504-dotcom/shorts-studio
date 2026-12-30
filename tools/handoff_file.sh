#!/usr/bin/env bash
# usage: bash tools/handoff_file.sh VIDEO.mp4 NAME [branch]  (each branch holds ONE file and is overwritten; default branch 'uploads')
# usage: bash tools/handoff_file.sh VIDEO.mp4 NAME   -> puts it on the 'uploads' branch as NAME.mp4 and prints a raw URL (file must be < 95 MB)
set -e
B=${3:-uploads}
F=$(realpath "$1"); N=$2; SZ=$(stat -c %s "$F"); [ "$SZ" -lt 95000000 ] || { echo "too big: $SZ"; exit 1; }
W=$(mktemp -d); cd "$W"; git init -q -b "$B"; git config user.name Claude; git config user.email noreply@anthropic.com
cp "$F" "$N.mp4"; git add .; git commit -qm "Upload hand-off: $N"; git remote add origin https://github.com/azizmoiz504-dotcom/shorts-studio
git push -q -f origin "$B"
U="https://raw.githubusercontent.com/azizmoiz504-dotcom/shorts-studio/$B/$N.mp4"
for i in $(seq 8); do C=$(curl -s -o /dev/null -w "%{http_code}" -r 0-99 "$U" || true); [ "$C" = 206 ] || [ "$C" = 200 ] && break; sleep 8; done
echo "HANDOFF $C $U $SZ bytes"
