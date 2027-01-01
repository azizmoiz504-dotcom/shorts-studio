import torch,json,os,soundfile as sf
torch.set_num_threads(2)
from chatterbox.tts import ChatterboxTTS
m=ChatterboxTTS.from_local('/home/claude/q3/cb','cpu')
L=[t for t,e in json.load(open('p5.json'))];G=[(0,3),(3,5),(5,8),(8,11),(11,14),(14,16),(16,18),(18,20)];P=[' '.join(L[a:b]) for a,b in G];json.dump(P,open('par.json','w'))
for k in range(5):
    ex,cfg,tp=[(.65,.4,.8),(.8,.35,.8),(.55,.5,.85),(.7,.3,.9),(.9,.45,.75)][k]
    m.prepare_conditionals('ref.wav',exaggeration=ex)
    for i,t in enumerate(P):
        f=f'g{i}_{k}.wav'
        if os.path.exists(f):continue
        torch.manual_seed(1000*k+i);sf.write(f,m.generate(t,exaggeration=ex,cfg_weight=cfg,temperature=tp)[0].numpy(),m.sr)
print('DONE')
