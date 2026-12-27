"""Original film score. Every episode writes its own notes on real instrument samples (GeneralUser GS soundfont, free for
commercial use). Usage in an episode's score.py:
    from story.score import Score; s=Score(length_seconds); s.n('piz',t,midi_note,duration,velocity); s.ch(...); s.cc(...); s.render('out.wav')
Rule: a new tempo, key or instrument group for each part of the story, a tune that comes back, and real silence before the biggest moment."""
import mido,subprocess,numpy as np,os
HERE=os.path.dirname(os.path.abspath(__file__))
#      name: (channel, GM program, volume, pan, reverb)
INS=dict(piz=(0,45,112,50,50),cla=(1,71,92,74,55),glo=(2,9,70,86,70),bsn=(3,70,96,54,45),str=(4,48,96,64,75),hrn=(5,60,104,44,75),tbn=(6,57,104,82,65),cho=(7,52,80,64,90),tim=(8,47,112,64,70),pno=(10,0,96,60,75),cel=(11,42,104,72,75),hrp=(12,46,92,40,80),flu=(13,73,90,80,75),trm=(14,44,96,58,70),tko=(15,116,118,64,60),drm=(9,0,100,64,45))
class Score:
    def __init__(s,length,ins=None):
        s.L=length;s.E=[];s.I={**INS,**(ins or {})}
        for k,(c,p,v,pa,r) in s.I.items():
            if c!=9:s.E.append((0,mido.Message('program_change',channel=c,program=p)))
            for q,w in((7,v),(10,pa),(91,r)):s.E.append((0,mido.Message('control_change',channel=c,control=q,value=w)))
    def n(s,i,t,p,d,v):
        c=s.I[i][0];r=np.random.default_rng(int(t*1000)+int(p));t=max(0,t+r.normal(0,.004));v=int(np.clip(v+r.normal(0,3),1,127))
        s.E+=[(t,mido.Message('note_on',channel=c,note=int(p),velocity=v)),(t+d,mido.Message('note_off',channel=c,note=int(p),velocity=0))]
    def ch(s,i,t,ps,d,v):[s.n(i,t+k*.006,p,d,v) for k,p in enumerate(ps)]
    def cc(s,i,t0,t1,a,b,c=11,k=24):
        for j in range(k+1):s.E.append((t0+(t1-t0)*j/k,mido.Message('control_change',channel=s.I[i][0],control=c,value=int(a+(b-a)*j/k))))
    def tune(s,i,t0,beat,notes,tr=0,v=88,leg=.9):
        """notes: [(beat, midi), ...]; each note lasts until the next"""
        for k,(q,p) in enumerate(notes):
            nx=notes[k+1][0] if k+1<len(notes) else q+1.5
            if p:s.n(i,t0+q*beat,p+tr,(nx-q)*beat*leg,v)
    def render(s,out):
        m=mido.MidiFile(ticks_per_beat=1000);tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=1000000));last=0
        for t,e in sorted(s.E,key=lambda e:(round(e[0]*1000),e[1].type=='note_on')):
            k=round(t*1000);tr.append(e.copy(time=max(0,k-last)));last=max(k,last)
        f=out.rsplit('.',1)[0]+'.mid';m.save(f)
        subprocess.run(['fluidsynth','-ni','-q','-g','0.30','-r','48000','-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.6','-o','synth.reverb.width=60','-F',out,HERE+'/GeneralUser.sf2',f],check=True)
