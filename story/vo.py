"""Voice first, pictures after. python3 story/vo.py EPISODE_DIR
Reads script.json: {"voice":"af_heart","speed":.95,"start":.15,"lines":[{"id":"dead","say":"This frog is dead.","cap":"optional caption","gap":.25,"speed":.9}, ...]}
 say = what is spoken, cap = what is shown ('|' = new line, defaults to say), gap = silence AFTER the line (this is the comic timing).
Writes art/vo.wav and times.json {id:[start,end]}, caps.json [[t0,t1,text]] (long lines are split into short captions by word timing estimate), prints total length."""
import json,sys,os,re,numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));ep=sys.argv[1];S=json.load(open(ep+'/script.json'));SR=24000
from kokoro_onnx import Kokoro
k=Kokoro(H+'/kokoro.onnx',H+'/voices.bin');t=S.get('start',.15);buf=np.zeros(int(90*SR));T={};C=[]
def wrap(s,n=22):
    if '|' in s:return s
    if len(s)<=n:return s
    w=s.split();b=min(range(1,len(w)),key=lambda i:abs(len(' '.join(w[:i]))-len(' '.join(w[i:]))));return ' '.join(w[:b])+'|'+' '.join(w[b:])
for L in S['lines']:
    x,_=k.create(L['say'],voice=L.get('voice',S['voice']),speed=L.get('speed',S.get('speed',.95)),lang='en-us');on=np.where(np.abs(x)>.012)[0];x=x[max(0,on[0]-200):on[-1]+900].copy();x[-500:]*=np.linspace(1,0,500)
    i=int(t*SR);buf[i:i+len(x)]+=x*L.get('gain',1);d=len(x)/SR;T[L['id']]=[round(t,3),round(t+d,3)]
    parts=L['cap'] if isinstance(L.get('cap'),list) else [L.get('cap',L['say'])];n=[len(p)+3 for p in parts];u=t
    # split at real pauses in the audio when there are any
    e=np.convolve(np.abs(x),np.ones(480)/480,'same');cuts=[];a=0
    for j in range(1,len(parts)):
        tgt=sum(n[:j])/sum(n)*len(x);w=int(.45*SR);lo=int(max(a+2400,tgt-w));hi=int(min(len(x)-2400,tgt+w));a=lo+int(np.argmin(e[lo:hi]+abs(np.arange(lo,hi)-tgt)/len(x)*.02));cuts.append(a/SR)
    ed=[0]+cuts+[d]
    for j,p in enumerate(parts):C.append([round(t+ed[j],3),round(t+ed[j+1]+(.12 if j==len(parts)-1 else 0),3),wrap(p)])
    t+=d+L.get('gap',.25)
C[0][0]=-1
buf=buf[:int((t+.1)*SR)];sf.write(ep+'/art/vo.wav',buf,SR);json.dump(T,open(ep+'/times.json','w'));json.dump(C,open(ep+'/caps.json','w'),ensure_ascii=False)
for a,v in T.items():print(f'{a:10s}',*v)
print('TOTAL',round(t,2),'s')
