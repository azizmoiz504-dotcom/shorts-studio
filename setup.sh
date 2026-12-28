#!/usr/bin/env bash
# One-time setup in a fresh session. Run from the repo root: bash setup.sh   (give it a 10 minute timeout)
set -e
which fluidsynth ffmpeg gcc >/dev/null 2>&1 || (apt-get update -qq; apt-get install -y -qq fluidsynth ffmpeg gcc) >/dev/null 2>&1 || true
python3 - <<'P' || pip install --break-system-packages -q kokoro-onnx soundfile scipy numpy mido pyloudnorm opencv-python-headless torch pocketsphinx 2>&1 | tail -1
import kokoro_onnx,soundfile,scipy,mido,pyloudnorm,cv2,torch,pocketsphinx
P
[ -d node_modules/koffi ] || npm i --silent
cd story
g(){ [ -s "$1" ] || curl -fsSL --retry 3 -o "$1" "$2"; }
g kokoro.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
g voices.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
g RealESRGAN_x4plus_anime_6B.pth https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth
g realesr-animevideov3.pth https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-animevideov3.pth
gcc -O3 -march=native -ffast-math -shared -fPIC -o warp.so warp.c -lm
cd ..; node -e "require('./story/engine.js')"; python3 -c "import sys;sys.path.insert(0,'.');import story.sfx,story.score"
which fluidsynth ffmpeg >/dev/null && echo "SETUP OK"
