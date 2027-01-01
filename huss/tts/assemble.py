"""Two (or more) speakers -> EP/voice.wav, times.json, words.json, end.json, with exact word times (whisper).
python assemble.py EP_DIR   reads EP/script.json [{id,say,who}] and EP/takes.json {"who": {"wav":..., "tempo":1.08, "gain":1.0}, ...} and EP/gaps.json (silence after a line, "_end").
Each take holds ALL lines of that speaker in script order. Needs faster-whisper, librosa, soundfile."""
import sys,json,re,difflib,subprocess,numpy as np,soundfile as sf,librosa
from faster_whisper import WhisperModel
ep=sys.argv[1];J=lambda f:json.load(open(f'{ep}/{f}.json'));S=J('script');TK=J('takes');G=J('gaps');SR=48000;W=WhisperModel('small.en',device='cpu',compute_type='int8')
n=lambda w:re.sub(r"[^a-z']",'',w.lower())
POL='highpass=f=65,equalizer=f=3800:t=q:w=1.2:g=1.5,acompressor=threshold=-20dB:ratio=2:attack=8:release=110:makeup=2'
seg={}
for who,t in TK.items():
    f=f'/tmp/tk_{who}.wav';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',t['wav'],'-af',f"atempo={t.get('tempo',1)},{POL}",'-ac','1','-ar',str(SR),f],check=True)
    x,_=sf.read(f);v=np.abs(x);r=np.sqrt((x[v>.05*v.max()]**2).mean());x=x/r*.12*t.get('gain',1);y=librosa.resample(x,orig_sr=SR,target_sr=16000).astype(np.float32);y/=np.abs(y).max()
    H=[w for s in W.transcribe(y,word_timestamps=True,condition_on_previous_text=False,initial_prompt=' '.join(l['say'] for l in S if l.get('who','n')==who)[:600])[0] for w in s.words]
    L=[(l['id'],w) for l in S if l.get('who','n')==who for w in l['say'].split()];A=[n(w) for _,w in L];B=[n(h.word) for h in H]
    tm=[None]*len(A)
    for op,a0,a1,b0,b1 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
        if op=='equal' or (op=='replace' and a1-a0==b1-b0):
            for k in range(a1-a0):tm[a0+k]=[float(H[b0+k].start),float(H[b0+k].end)]
        if op!='equal':print('CHECK',who,A[a0:a1],'heard',B[b0:b1])
    for i in range(len(tm)):
        if tm[i] is None:
            p=next((tm[j][1] for j in range(i-1,-1,-1) if tm[j]),0);q=next((tm[j][0] for j in range(i+1,len(tm)) if tm[j]),len(x)/SR);tm[i]=[p,max(p+.08,q)]
    e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same'));th=.008
    ids=[];[ids.append(a) for a,_ in L if a not in ids]
    for k,i in enumerate(ids):
        q=[j for j,(a,_) in enumerate(L) if a==i];a,b=tm[q[0]][0],tm[q[-1]][1]
        lo=tm[q[0]-1][1] if q[0] else 0;hi=tm[q[-1]+1][0] if q[-1]+1<len(tm) else len(x)/SR
        # quietest point of the pause before / after the line
        def cut(u,v):
            u,v=min(u,v)-.06,max(u,v)+.06;a=max(0,int(u*SR));b=min(len(e),int(v*SR));return (a+int(np.argmin(e[a:b])))/SR if b>a else u
        c0=cut(lo,a) if q[0] else 0;c1=cut(b,hi) if q[-1]+1<len(tm) else len(x)/SR
        z=x[int(c0*SR):int(c1*SR)].copy();o=np.where(e[int(c0*SR):int(c1*SR)]>th)[0];s0=max(0,o[0]-int(.02*SR));s1=min(len(z),o[-1]+int(.07*SR));z=z[s0:s1];m=int(.008*SR);z[:m]*=np.linspace(0,1,m);z[-3*m:]*=np.linspace(1,0,3*m)
        seg[i]=(z,[[L[j][1],tm[j][0]-c0-s0/SR,tm[j][1]-c0-s0/SR] for j in q])
t=.12;out=np.zeros(int(SR*400));T={};D={}
for l in S:
    z,w=seg[l['id']];a=int(t*SR);out[a:a+len(z)]+=z;d=len(z)/SR;w=[[q,round(t+max(0,s),3),round(t+min(d,max(s+.06,e)),3)] for q,s,e in w];w[0][1]=round(t,3);D[l['id']]=w;T[l['id']]=[round(t,3),round(t+d-.05,3)];t+=d+G.get(l['id'],.1)
end=round(t+G.get('_end',2),2);out=out[:int(end*SR)];out*=.95/max(.95,np.abs(out).max());sf.write(ep+'/voice.wav',out,SR)
json.dump(T,open(ep+'/times.json','w'));json.dump(D,open(ep+'/words.json','w'));json.dump({'end':end},open(ep+'/end.json','w'));print('END',end);[print(k,v) for k,v in T.items()]
