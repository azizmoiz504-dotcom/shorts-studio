"""python3 voice.py EP_DIR SCRIPT.json RAW.mp3|EST [speed] [HUSS.mp3]  -> EP/voice.wav, times.json {id:[s,e]}, words.json {id:[[word,s,e],..]}
Aligns the ElevenLabs take word by word (pocketsphinx), speeds it up without changing pitch, trims long pauses to at most .28 s. EST = no audio, estimated times only."""
import sys,json,re,os,subprocess,numpy as np,soundfile as sf
ep,sp,raw=sys.argv[1:4];tempo=sys.argv[4] if len(sys.argv)>4 else '1.35';os.makedirs(ep,exist_ok=True);S=json.load(open(sp))
GAP2=dict(cm=.3,thats=.25,yes=.45,frank=.4,name=.3,quiet=.5,always=.3,cup=.35,tower=.25,tired=.3,nobody=.55,best=.25,finger=.35,nothing=.9,did=.35,half=.45,slide=.6,silent=.6,cheat=.2,throw=.3,still=.35,miss=.55,far=.35,heavy=.5,moon=.6,laugh1=.3,srank=.3,house1=.2,drop=.35,strange=.3,soup=.35)
GAP=GAP2 if 'ep2' in ep else dict(sil=1.0,thep=.45,hisguy=.6,guard=.12,me=.2,so=.15,h1=.15,look=.5,f1=.35,f2=.7,cry=.7,winr=.45,three=.3,laugh=.35,kin=.35,still=.2,grd=.25)
PAD=1.6
if os.path.exists(ep+'/gaps.json'): GAP=json.load(open(ep+'/gaps.json'));PAD=GAP.pop('_end',1.6)   # silence after a line in seconds, '_end' = after the last line
# the chant, measured on the original meme: two quick triplets, breathy, one 'huss' every .2 s
CH=[0,.215,.415,1.0,1.21,1.41];CL=.19;isH=lambda i:re.match(r'h\d$',i)
def chant_words(t):return [['Huss!',round(t+c,3),round(t+c+CL,3)] for c in CH]
cl=lambda w:re.sub(r"[^a-z']",'',w.lower())
if raw=='EST':
    t=.12;T={};W={}
    for s in S:
        if isH(s['id']):
            W[s['id']]=chant_words(t);T[s['id']]=[t,round(t+CH[-1]+CL,3)];t=T[s['id']][1]+.12;continue
        o=[]
        for w in s['say'].split():
            d=(.42 if cl(w)=='huss' else .10+.026*len(cl(w)));o.append([w,round(t,3),round(t+d,3)]);t+=d
        W[s['id']]=o;T[s['id']]=[o[0][1],o[-1][2]];t+=GAP.get(s['id'],.13)
    json.dump(T,open(ep+'/times.json','w'));json.dump(W,open(ep+'/words.json','w'));json.dump(dict(end=round(t+PAD,2)),open(ep+'/end.json','w'));print('END',t+PAD);sys.exit()
if tempo=='auto': # aim: 4.1 spoken words a second without the pauses; at most 10% of it as pitch, the rest as pure speed
    r=subprocess.run(['ffmpeg','-i',raw,'-af','silencedetect=n=-38dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
    sil=sum(float(v) for v in re.findall(r'silence_duration: ([\d.]+)',r));dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',raw],capture_output=True,text=True).stdout)
    wps=sum(len(q['say'].split()) for q in S)/(dur-sil);tempo=min(1.45,max(1.0,4.1/wps));print('natural words/s',round(wps,2),'speed',round(tempo,3))
tempo=float(tempo);PI_=min(tempo,1.10) if 'ep2' in ep or sys.argv[4:5]==['auto'] else tempo
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af',f'highpass=f=60,aresample=48000,asetrate={int(48000*PI_)},aresample=48000,atempo={tempo/PI_}','-ac','1','-ar','48000',ep+'/raw.wav'],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',ep+'/raw.wav','-ar','16000',ep+'/r16.wav'],check=True)
from pocketsphinx import Decoder
x16,_=sf.read(ep+'/r16.wav');x,_=sf.read(ep+'/raw.wav')
d=Decoder(samprate=16000,loglevel='FATAL');fl=[cl(w) for s in S for w in s['say'].split()]
for u in set(fl):
    if d.lookup_word(u) is None:d.add_word(u,'HH AH S' if u=='huss' else 'AH',True)
d.set_align_text(' '.join(fl));d.start_utt();d.process_raw((np.clip(x16,-1,1)*32000).astype(np.int16).tobytes(),full_utt=True);d.end_utt()
sg=[(s.start_frame/100,s.end_frame/100+.01) for s in d.seg() if re.match(r"[a-z']",s.word)];assert len(sg)==len(fl),(len(sg),len(fl))
def make_chant(path):
    # six short breathy husses cut from the take, squeezed to .19 s, half of each one turned into pure breath
    from scipy.signal import stft,istft,butter,sosfiltfilt
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',path,'-af',f'aresample=48000,asetrate={int(48000*tempo)},aresample=48000','-ac','1','-ar','48000',ep+'/h.wav'],check=True);h,_=sf.read(ep+'/h.wav')
    e=np.sqrt(np.convolve(h**2,np.ones(960)/960,'same'));lo=sosfiltfilt(butter(4,[250/24000,2500/24000],'band',output='sos'),h);le=np.sqrt(np.convolve(lo**2,np.ones(960)/960,'same'))
    pk=[];q=le.copy()
    for _ in range(6):
        j=int(np.argmax(q));pk.append(j);q[max(0,j-5500):j+5500]=0
    pk.sort();o=np.zeros(int(1.75*48000));rg=np.random.default_rng(3)
    for k,(j,c) in enumerate(zip(pk,CH)):
        a=max(0,j-int(.075*48000));b=min(len(h),j+int(.19*48000));g=h[a:b];sf.write(ep+'/g.wav',g,48000);sp=max(.6,len(g)/48000/CL)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',ep+'/g.wav','-af',f'atempo={sp}',ep+'/g2.wav'],check=True);g,_=sf.read(ep+'/g2.wav')
        f,tt,Z=stft(g,48000,nperseg=512,noverlap=384);M=np.abs(Z);M=(M+np.roll(M,1,0)+np.roll(M,-1,0)+np.roll(M,2,0)+np.roll(M,-2,0))/5;_,n=istft(M*np.exp(2j*np.pi*rg.random(M.shape)),48000,nperseg=512,noverlap=384);n=n[:len(g)];g=g[:len(n)]
        y=.5*g+1.0*n;m=min(200,len(y)//5);y[:m]*=np.linspace(0,1,m);y[-900:]*=np.linspace(1,0,900);y/=np.abs(y).max()+1e-9;x0=int(c*48000);y=y[:len(o)-x0];o[x0:x0+len(y)]+=y*(.95 if k%3==0 else .85)
    return o/np.abs(o).max()*.8
hp=sys.argv[5] if len(sys.argv)>5 else None;chant=make_chant(hp) if hp else None
i=0;out=[];t=.12;T={};W={};SR=48000
for k,s in enumerate(S):
    ws=s['say'].split();q=sg[i:i+len(ws)];i+=len(ws)
    if isH(s['id']) and chant is not None:
        W[s['id']]=chant_words(t);T[s['id']]=[t,round(t+CH[-1]+CL,3)];out.append((t,chant*np.abs(x).max()));t=T[s['id']][1]+.12;continue
    a=max(0,q[0][0]-.05);b=q[-1][1]+.09
    if i<len(sg):b=min(b,sg[i][0]-.02 if sg[i][0]-.02>q[-1][1] else q[-1][1]);
    real=(sg[i][0]-q[-1][1]) if i<len(sg) else .5
    seg=x[int(a*SR):int(b*SR)].copy();n=min(240,len(seg)//4);seg[:n]*=np.linspace(0,1,n);seg[-n:]*=np.linspace(1,0,n)
    o=t-a;W[s['id']]=[[w,round(p+o,3),round(r+o,3)] for w,(p,r) in zip(ws,q)];T[s['id']]=[W[s['id']][0][1],W[s['id']][-1][2]];out.append((t,seg));t=T[s['id']][1]+max(.05,GAP.get(s['id'],min(real,.16)))
buf=np.zeros(int((t+2)*SR))
for a,g in out:buf[int(a*SR):int(a*SR)+len(g)]+=g
end=round(t+PAD,2);sf.write(ep+'/voice.wav',buf[:int(end*SR)],SR);json.dump(T,open(ep+'/times.json','w'));json.dump(W,open(ep+'/words.json','w'));json.dump(dict(end=end),open(ep+'/end.json','w'));print('END',end)
for k,v in T.items():print(k,*v)
