import json,re,glob,difflib,numpy as np,soundfile as sf,librosa
from faster_whisper import WhisperModel
from speechmos import dnsmos
W=WhisperModel('small.en',device='cpu',compute_type='int8');P=json.load(open('par.json'));R=[]
nm=lambda s:re.sub(r"[^a-z' ]",'',s.lower().replace('-',' ')).split()
def f0(y):
    f,v,_=librosa.pyin(y,fmin=65,fmax=420,sr=16000,frame_length=1024,hop_length=320);return f[v&~np.isnan(f)]
def an(f,t=None):
    y,_=librosa.load(f,sr=16000);g=f0(y);o=dict(f=f,d=round(len(y)/16000,1),p=round(float(np.median(g))),mv=round(float(12*np.log2(np.percentile(g,92)/np.percentile(g,8))),1))
    y=y/np.abs(y).max()*.9;q=dnsmos.run(y,16000);o['q']=round(float(q['ovrl_mos']),2);o['sig']=round(float(q['sig_mos']),2)
    if t:h=' '.join(s.text for s in W.transcribe(y.astype(np.float32))[0]);o['w']=round(difflib.SequenceMatcher(None,nm(t),nm(h)).ratio(),2);o['h']=h
    return o
print('LIAM',an('liam.wav'),flush=True)
for i,t in enumerate(P):
    for f in sorted(glob.glob(f'g{i}_?.wav')):o=an(f,t);R.append(dict(o,i=i));print({k:v for k,v in o.items() if k!='h'},'' if o['w']==1 else o['h'],flush=True)
json.dump(R,open('scores.json','w'))
