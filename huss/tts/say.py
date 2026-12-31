"""Free narrator voice: VoxCPM2 (Apache-2.0, commercial use allowed) on the CPU, fits in 8 GB memory. See huss/VOICE.md.
VENV/bin/python tts/say.py MODEL_DIR JOBS.json      JOBS = [{"out":"a.wav","text":"...","ref":"voice.wav" or null,"ref_text":"..." or null,"seed":7}, ...]"""
import sys,time,json,os,torch
torch.jit.script=lambda f,*a,**k:f            # new torch versions have no jit.script
torch.set_num_threads(os.cpu_count())
import torch.nn as nn, soundfile as sf
from voxcpm.model import voxcpm2 as V
C=V.VoxCPM2Model; i0=C.__init__; l0=C.load_state_dict; lin=nn.Linear.__init__; emb=nn.Embedding.__init__
def small(f):                                 # build the big layers directly in bfloat16 (normal loading needs 10+ GB)
    def g(self,*a,**k): k.setdefault('dtype',torch.bfloat16); f(self,*a,**k)
    return g
def init(self,*a,**k):
    nn.Linear.__init__=small(lin); nn.Embedding.__init__=small(emb); r=(nn.init.kaiming_uniform_,nn.init.normal_); nn.init.kaiming_uniform_=nn.init.normal_=lambda t,*a,**k:t
    try: i0(self,*a,**k)
    finally: nn.Linear.__init__=lin; nn.Embedding.__init__=emb; nn.init.kaiming_uniform_,nn.init.normal_=r
C.__init__=init; C.load_state_dict=lambda self,sd,strict=True,assign=False: l0(self,sd,strict=strict,assign=True)
from voxcpm import VoxCPM
t=time.time(); m=VoxCPM.from_pretrained(sys.argv[1],load_denoiser=False,optimize=False); sr=m.tts_model.sample_rate; print('loaded',round(time.time()-t),'s',flush=True)
tts=m.tts_model; B=torch.bfloat16; D={}
def cast(o,d): return o.to(d) if torch.is_tensor(o) and o.is_floating_point() else type(o)(cast(x,d) for x in o) if isinstance(o,(tuple,list)) else o
def fast(mod,name):                          # the small parts that run most often go to float32: this CPU has no bfloat16 instructions
    mod.float(); f=mod.forward
    def g(*a,**k):
        t=time.time(); r=cast(f(*[cast(x,torch.float32) for x in a],**{q:cast(x,torch.float32) for q,x in k.items()}),B); D[name]=D.get(name,0)+time.time()-t; return r
    mod.forward=g
fast(tts.feat_decoder,'decoder'); fast(tts.feat_encoder,'encoder')
def clock(o,n,name):
    f=getattr(o,n)
    def g(*a,**k): t=time.time(); r=f(*a,**k); D[name]=D.get(name,0)+time.time()-t; return r
    setattr(o,n,g)
clock(tts.base_lm,'forward_step','big lm'); clock(tts.residual_lm,'forward_step','small lm')
for j in json.load(open(sys.argv[2])):
    if os.path.exists(j['out']): continue
    t=time.time(); torch.manual_seed(j.get('seed',7)); k={}
    if j.get('ref'): k['reference_wav_path']=j['ref']
    if j.get('ref_text'): k.update(prompt_wav_path=j['ref'],prompt_text=j['ref_text'])
    w=m.generate(text=j['text'],cfg_value=j.get('cfg',2.0),inference_timesteps=j.get('steps',10),**k); sf.write(j['out'],w,sr); print(j['out'],round(len(w)/sr,1),'s of voice in',round(time.time()-t),'s',{k:round(v) for k,v in D.items()},flush=True)
