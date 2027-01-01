"""python3 align.py EP_DIR  - after assemble.py: exact word times by forced alignment of every line (pocketsphinx) -> words.json. Prints lines whose first or last word looks odd."""
import sys,json,re,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from pocketsphinx import Decoder
ep=sys.argv[1];J=lambda f:json.load(open(f'{ep}/{f}.json'));S=J('script');T=J('times');W=J('words');x,sr=sf.read(ep+'/voice.wav');cl=lambda w:'ntwentyfour' if '2024' in w else re.sub(r"[^a-z']",'',w.lower())
for l in S:
    a,b=T[l['id']];a0=max(0,a-.1);y=resample_poly(x[int(a0*sr):int((b+.15)*sr)],1,3);y=y/np.abs(y).max()*.8;ws=l['say'].split();d=Decoder(samprate=16000,loglevel='FATAL')
    for u in {cl(w) for w in ws}:
        if d.lookup_word(u) is None:print('no word',u);d.add_word(u,'T W EH N IY T W EH N IY F AO R' if u=='ntwentyfour' else 'AH',True)
    d.set_align_text(' '.join(cl(w) for w in ws));d.start_utt();d.process_raw((y*32000).astype(np.int16).tobytes(),full_utt=True);d.end_utt()
    sg=[(s.start_frame/100+a0,s.end_frame/100+.01+a0) for s in d.seg() if re.match(r"[a-z']",s.word)] if d.hyp() else []
    if len(sg)!=len(ws):print('KEPT',l['id']);continue
    old=W[l['id']];W[l['id']]=[[w,round(p,3),round(q,3)] for w,(p,q) in zip(ws,sg)];mx=max(abs(p[1]-q[1]) for p,q in zip(old,W[l['id']]));print(l['id'],'max shift',round(mx,2),' '.join(f'{w}@{p:.2f}' for w,p,_ in W[l['id']]))
json.dump(W,open(ep+'/words.json','w'))
