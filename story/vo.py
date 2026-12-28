"""Voice first, pictures after. python3 story/vo.py EPISODE_DIR
script.json: {"voice":"am_michael","speed":1.05,"start":.1,"lines":[{"id":"hook","say":"...", "gap":.2,"speed":1.0,"show":"optional: other spelling for the captions, same number of words; join words with _ in say ('forty_dollars') and ~ in show ('$40~MILLION')"}]}
gap = silence AFTER the line. Writes art/vo.wav, times.json {id:[start,end]}, words.json {id:[[word,start,end],...]} (real word times, forced alignment), caps.json [[t0,t1,[[word,t],...]],...] = short phrases, 1-4 words."""
import json,sys,os,re,numpy as np,soundfile as sf
from scipy.signal import resample_poly
H=os.path.dirname(os.path.abspath(__file__));ep=sys.argv[1];S=json.load(open(ep+'/script.json'));SR=24000;os.makedirs(ep+'/art',exist_ok=True)
from kokoro_onnx import Kokoro
from pocketsphinx import Decoder
k=Kokoro(H+'/kokoro.onnx',H+'/voices.bin');t=S.get('start',.1);buf=np.zeros(int(90*SR));T={};C=[];WD={}
NUM={}
def align(x,say):
    """word start/end in seconds inside x"""
    w=say.split();clean=[re.sub(r"[^a-z' ]",'',re.sub('[-_]',' ',y.lower())).split() for y in w];flat=[u for c in clean for u in c]
    try:
        d=Decoder(samprate=16000,loglevel='FATAL')
        for u in set(flat):
            if d.lookup_word(u) is None:d.add_word(u,'AH',True)
        pcm=(np.clip(np.pad(resample_poly(x,2,3),(1600,1600)),-1,1)*32000).astype(np.int16).tobytes()
        d.set_align_text(' '.join(flat));d.start_utt();d.process_raw(pcm,full_utt=True);d.end_utt()
        sg=[(s.start_frame/100-.1,s.end_frame/100-.09) for s in d.seg() if re.match(r"[a-z']",s.word)]
        assert len(sg)==len(flat);o=[];i=0
        for c in clean:n=max(1,len(c));q=sg[i:i+n] if c else [(o[-1][1],o[-1][1]+.05)];o.append((q[0][0],q[-1][1]));i+=len(c)
        return [(max(0,a),b) for a,b in o]
    except Exception as e:
        print('  (estimate for:',say[:40],repr(e)[:60],')');l=[len(y)+1.2 for y in w];c=np.cumsum([0]+l)/sum(l)*len(x)/SR;return [(c[i],c[i+1]) for i in range(len(w))]
for L in S['lines']:
    x,_=k.create(L['say'].replace('_',' '),voice=L.get('voice',S['voice']),speed=L.get('speed',S.get('speed',1)),lang='en-us',sentence_pause=S.get('sp',.14),clause_pause=S.get('cp',.05));on=np.where(np.abs(x)>.012)[0];x=x[max(0,on[0]-200):on[-1]+900].copy();x[-500:]*=np.linspace(1,0,500)
    i=int(t*SR);buf[i:i+len(x)]+=x*L.get('gain',1);d=len(x)/SR;T[L['id']]=[round(t,3),round(t+d,3)];sh=L.get('show',L['say']).split();al=align(x,L['say']);assert len(sh)==len(al),(L['id'],len(sh),len(al))
    W=[[sh[j].replace('~',' '),round(t+al[j][0],3),round(t+al[j][1],3)] for j in range(len(sh))];WD[L['id']]=W
    # phrases end at punctuation; long ones are split into even pieces of about 17 letters, so no lonely last word
    ph=[];g=[]
    for q in W:
        g.append(q)
        if re.search(r'[.,!?:…]$',q[0]):ph.append(g);g=[]
    if g:ph.append(g)
    i=0
    while i<len(ph)-1:   # glue tiny neighbours ("too.") when they fit
        if len(' '.join(q[0] for q in ph[i]+ph[i+1]))<=17 and not re.search(r'[.!?]$',ph[i][-1][0]):ph[i:i+2]=[ph[i]+ph[i+1]]
        else:i+=1
    for g in ph:
        ln=[len(q[0])+1 for q in g];m=max(1,int(np.ceil(sum(ln)/19)));c=np.cumsum(ln);cut=[0]
        for z in range(1,m):cut.append(min(range(cut[-1]+1,len(g)-(m-z)+1),key=lambda j:abs(c[j-1]-z*c[-1]/m)))
        cut.append(len(g))
        for u,v in zip(cut,cut[1:]):C.append([g[u][1],0,[[y[0],y[1]] for y in g[u:v]]])
    t+=d+L.get('gap',.2)
E_=list(T.values())
for a,b in zip(C,C[1:]):a[1]=min(b[0],a[2][-1][1]+1.1)
C[-1][1]=round(t+.3,3);C[0][0]=-1
buf=buf[:int((t+.1)*SR)];sf.write(ep+'/art/vo.wav',buf,SR);json.dump(T,open(ep+'/times.json','w'));json.dump(WD,open(ep+'/words.json','w'),ensure_ascii=False);json.dump(C,open(ep+'/caps.json','w'),ensure_ascii=False)
for a,v in T.items():print(f'{a:10s}',*v)
print('TOTAL',round(t,2),'s',sum(len(l['say'].split()) for l in S['lines']),'words')
