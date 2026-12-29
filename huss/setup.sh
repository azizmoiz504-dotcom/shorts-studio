#!/usr/bin/env bash
# fresh machine: bash huss/setup.sh  (from the repo root, 10 minute timeout)
cd "$(dirname "$0")"
which fluidsynth ffmpeg >/dev/null 2>&1 || (apt-get update -qq; apt-get install -y -qq fluidsynth ffmpeg) >/dev/null 2>&1
python3 -c "import playwright,soundfile,scipy,mido,pyloudnorm,pocketsphinx" 2>/dev/null || pip install --break-system-packages -q playwright soundfile scipy numpy mido pyloudnorm pocketsphinx 2>&1 | tail -1
[ -d node_modules/three ] || npm i --silent
C=$(ls /usr/bin/google-chrome 2>/dev/null || ls /root/.cache/ms-playwright/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1); [ -n "$C" ] || { python3 -m playwright install chromium; C=$(ls /root/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | head -1); }
[ -e /usr/bin/google-chrome ] || ln -s "$C" /usr/bin/google-chrome
curl -s -o /dev/null localhost:8123 || (cd ..; nohup python3 -m http.server 8123 >/dev/null 2>&1 &)
sleep 1; curl -s -o /dev/null -w "server %{http_code}\n" localhost:8123/huss/node_modules/three/build/three.module.js; which google-chrome fluidsynth ffmpeg
