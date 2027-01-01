"""Chatterbox (ResembleAI, MIT licence) with its BUILT-IN default voice; no cloning. About 7 s of work per second of voice, 2 CPU cores.
Setup: python3 -m venv V; V/bin/pip install -q chatterbox-tts "setuptools<81"
Model: conds.pt s3gen.safetensors t3_cfg.safetensors tokenizer.json ve.safetensors from https://huggingface.co/ResembleAI/chatterbox/resolve/main/ into MODEL_DIR
V/bin/python say_cb.py MODEL_DIR PIECES.json OUT.wav [exaggeration .5] [cfg .5] [seed 8]     PIECES = ["15-25 words", ...]
Voice A = .7 .35 3      Voice B = .5 .5 8  (then polish, see VOICE.md)"""
import sys,json,torch,soundfile as sf
from chatterbox.tts import ChatterboxTTS
d,p,o=sys.argv[1:4];ex,cfg,sd=(float(x) for x in (sys.argv[4:7]+['.5','.5','8'][len(sys.argv[4:7]):]));torch.set_num_threads(2)
m=ChatterboxTTS.from_local(d,'cpu');gap=torch.zeros(1,int(m.sr*.18));torch.manual_seed(int(sd));L=[]
for t in json.load(open(p)):L+=[m.generate(t,exaggeration=ex,cfg_weight=cfg),gap]
sf.write(o,torch.cat(L,1)[0].numpy(),m.sr)
