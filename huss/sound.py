"""Soundtrack for the blocky HUSS stories. Everything is synthesised here or played on story/GeneralUser.sf2; all notes are original.

  from sound import make
  make(times, words, end, 'mix.wav', voice_wav='vo.wav')            # part 1 (uses CUES below)
  make(times, words, end, 'mix.wav', 'vo.wav', cues={...} or 'cues.json')   # any other episode

times={id:[start,end]}  words={id:[[word,start,end],...]}  end = video length in seconds (leave 1.5 s or more after the last line for the final hit).

CUE LIST: one short string per line id:   "mood | sound@when*volume/pan  sound@when ..."
  mood: beat   bouncy silly beat           drive  hard phonk beat            chant  HUSS hit on every word (each chant is bigger than the last)
        love   music-box love theme        love2  love theme + light beat    broken same theme, slow, minor, out of tune
        hope   a few lonely theme notes    fair   beat + brass (contest)     tense  low drone, heartbeat, drum roll
        stop   music fully off (punchline, effects still play)               silence  everything off, digital zero, until the next line
        finale riser, then the giant cliffhanger hit when the line ends
  when: 0.2 = seconds after the line starts; w2 = start of word 2 (first word is w0, last is w-1); e = line end; add an offset like w2+.1 or e-.3
  slam = the BIG hit: louder than the voice, music drops out just before it. Put it on the exact contact time of the picture, no word on top, at most 3 per film.
  volume 1 = normal, pan -1 left .. 1 right.   Sounds: see SFX at the bottom of the effects part.
An id with no cue gets 'beat' (or 'chant' if all its words are "huss")."""
import os, re, json, subprocess, tempfile, numpy as np, soundfile as sf, mido
import pyloudnorm as pl
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); SF2 = os.path.join(HERE, '..', 'story', 'GeneralUser.sf2')

CUES = {
 'rule': 'beat | sword@w3*.8', 'all': 'beat | clank@.15*.7/-.4 clank@.6*.5/.4', 'me': 'stop | armour@.1*.6', 'guard': 'beat | thump@0*.6 armour@.1*.6',
 'h1': 'chant',
 'you': 'beat', 'baker': 'beat | cloth@.1 plop@w-1*.6', 'neigh': 'beat | cloth@w2 gasp@w-1+.1*.6', 'gramps': 'beat | cloth@w1 bones@w-1',
 'week': 'stop | thump@.05', 'every': 'beat | steps@.1*.5', 'bored': 'stop | crickets@0', 'so': 'beat | creak@.1 thump@w-1+.15',
 'h2': 'chant | armour@0*.4',
 'out': 'love | creak@w2*.6 lightsteps@w3*.7', 'still': 'love | armour@.1*.5', 'ask': 'love', 'grd': 'stop | crickets@w-1*.8', 'laugh': 'love | giggle@.1',
 'never': 'love | giggle@.1*.4', 'back': 'love2 | lightsteps@.1', 'cake': 'love2 | plop@w-1', 'bring': 'love2 | creak@0*.6 thump@w-1+.1*.9',
 'win': 'love2 | sword@w4*.4', 'prom': 'love', 'prom2': 'love | shine@w-1*.7',
 'h3': 'chant | armour@0*.4',
 'cow': 'drive | moo@.15', 'house': 'drive | creak@0*.7 moo@w-1*.5/.5', 'bath': 'drive | rocks@0 splash@w-1', 'kin': 'stop | duck@w1*1 splash@w-1*.5',
 'day': 'fair | cheer@0*.8', 'breads': 'fair | cloth@.1 plop@w-1*.6', 'crazy': 'fair | cheer@0*1.2', 'prince': 'fair | hooves@0 horse@w-1',
 'nothing': 'stop | crickets@0*.9', 'guy': 'beat | clank@.2*.8', 'turn': 'tense | steps@0 armour@.1*.6', 'lau': 'beat | crowdlaugh@0*1.2',
 'doorguy': 'stop | crowdlaugh@0*.5',
 'h4': 'chant | armour@0*.5',
 'lp': 'drive | gasp@w-1*.8 sword@.1*.5', 'horse': 'drive | horse@.05', 'hisguy': 'drive | clank@.1 gasp@w-1', 'sil': 'silence',
 'up': 'tense | cloth@.05 creak@w2*.4', 'winr': 'tense', 'thep': 'stop | gasp@0 thump@.05*.6', 'rich': 'stop | coins@.1',
 'wed': 'broken | bell@0', 'job': 'broken | paper@.15*.8', 'gd': 'broken | thump@w-1+.1*.7', 'f1': 'broken', 'look': 'broken | cloth@.05*.6', 'f2': 'broken | bell@w-1*.6',
 'helm': 'broken | clank@w-1*.4', 'cry': 'broken | drip@w1 drip@w-1+.2',
 'walk': 'hope | lightsteps@0*.8 cloth@.2*.6 plop@w-1*.7', 'note': 'hope | paper@0', 'three': 'stop | heart@.05',
 'lift': 'finale | rumble@0*1.1 rocks@.3*.6',
}

# ---------- basics ----------
T = lambda d: np.arange(int(d*SR))/SR
mf = lambda n: 440*2**((n-69)/12)
rg = np.random.default_rng(11)
noise = lambda d: rg.standard_normal(int(d*SR))
def flt(x, f, k='low', o=2): return sosfilt(butter(o, np.array(f)/(SR/2), k, output='sos'), x, axis=0)
def bp(x, a, b, o=2): return flt(x, [a, b], 'band', o)
def fade(x, a=.004, r=.03):
    n = len(x); a = max(1, int(a*SR)); r = max(1, int(r*SR)); x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[-r:] *= np.linspace(1, 0, r); return x
def norm(x, p=.7): return x*p/(np.abs(x).max()+1e-9)
osc = lambda f: np.sin(2*np.pi*np.cumsum(f)/SR)
saw = lambda f: (np.cumsum(f)/SR) % 1*2-1
def scatter(d, items):
    """items: [(time, sound), ...] added into d seconds"""
    o = np.zeros(int(d*SR))
    for t, x in items:
        i = int(t*SR); x = x[:max(0, len(o)-i)]; o[i:i+len(x)] += x
    return o
def vowel(src, fs): return sum(bp(src, f/1.16, f*1.16, 1)*g for f, g in fs)

# ---------- drums and bass ----------
def kick(): t = T(.32); return fade(np.tanh(1.7*osc(50+130*np.exp(-t*34))*np.exp(-t*10)), .0004)
def snap(): t = T(.16); return fade(bp(noise(.16), 900, 5200)*np.exp(-t*32)*.55+np.sin(2*np.pi*190*t)*np.exp(-t*38)*.35, .0008)
def clap():
    x = scatter(.26, [(k*.011, bp(noise(.03), 900, 4200)*np.exp(-T(.03)*150)) for k in range(3)]+[(.03, bp(noise(.2), 900, 3800)*np.exp(-T(.2)*22))]); return norm(fade(x, .001), .6)
def hat(d=.05): return fade(bp(noise(d), 6500, 12000)*np.exp(-T(d)*75)*.2, .0008)
def sub808(n, d, drive=3.0, slide=0):
    t = T(d); f = mf(n)*2**(slide*np.clip(t/d-.45, 0, 1)/.55/12)*(1+.9*np.exp(-t*45)); return fade(flt(np.tanh(drive*((o := osc(f))+.45*o*o-.2)*np.exp(-t*1.4)), 1500)*.62, .0006, .05)
def cowbell(n, d=.34):
    t = T(d); f = mf(n); s = np.sign(np.sin(2*np.pi*f*t))+.8*np.sign(np.sin(2*np.pi*f*1.482*t)); return norm(fade(bp(s, 420, 4200, 1)*(np.exp(-t*30)*.7+np.exp(-t*9)*.5), .0004), .6)
def boom(d=2.5, f0=110): t = T(d); return fade(np.tanh(2.2*(osc(34+(f0-34)*np.exp(-t*9))*np.exp(-t*1.7)+flt(noise(d), 350)*np.exp(-t*4)*1.2)), .0006, .4)
def riser(d, lo=250, hi=3800):
    n = noise(d); o = np.zeros(len(n)); K = 16; x = np.arange(len(n))/len(n)*K
    for k in range(K+1): f = lo*(hi/lo)**(k/K); o += bp(n, f*.75, f*1.4)*np.clip(1-np.abs(x-k), 0, 1)
    return fade(o*(x/K)**2, .02, .012)

# ---------- sound effects (each returns mono, peak about .7) ----------
def creak(d=.75):
    u = T(d); f = 34+46*np.sin(np.pi*u/d)**2+9*np.sin(2*np.pi*5*u); p = np.maximum(0, osc(f))**9
    s = p*(1+.4*noise(d)*.5); return norm(fade(flt(vowel(s, [(430, 1), (890, .9), (1650, .6), (2500, .25)]), 260, 'high', 3)*np.sin(np.pi*u/d)**.6, .02, .08), .6)
def thump(): t = T(.42); return norm(fade(osc(62+90*np.exp(-t*40))*np.exp(-t*12)+bp(noise(.42), 150, 900)*np.exp(-t*45)*.9, .0008), .8)
def step(k=0, light=False):
    t = T(.13); x = bp(noise(.13), *( (900, 3200) if light else (180, 1300)))*np.exp(-t*(55 if light else 38)); return fade(x+(0 if light else np.sin(2*np.pi*(95+8*k)*t)*np.exp(-t*30)*.9), .001)
def steps(n=4, gap=.25): return norm(scatter(n*gap+.2, [(k*gap, step(k % 2)) for k in range(n)]), .6)
def lightsteps(n=5, gap=.17): return norm(scatter(n*gap+.2, [(k*gap, step(k % 2, True)) for k in range(n)]), .35)
def cloth(d=.38): u = T(d); return norm(fade(bp(noise(d), 500, 3000, 1)*np.sin(np.pi*u/d)**1.5*(.6+.4*np.sin(2*np.pi*13*u)), .02, .05), .35)
def ring(fs, d, dec): t = T(d); return sum(g*np.sin(2*np.pi*f*t+k)*np.exp(-t*dec*(1+.35*k)) for k, (f, g) in enumerate(fs))
def clank(f=620): return norm(fade(ring([(f, 1), (f*1.58, .8), (f*2.41, .6), (f*3.37, .35), (f*4.6, .2)], .55, 9)+bp(noise(.55), 1500, 5000)*np.exp(-T(.55)*90)*.8, .0008), .6)
def armour(): return norm(scatter(.6, [(t, clank(f)*g) for t, f, g in ((0, 900, .6), (.07, 1180, .4), (.17, 760, .7), (.26, 1320, .3))]), .45)
def sword(): d = .9; u = T(d); return norm(fade(ring([(2150, 1), (3230, .7), (4480, .35), (1490, .5)], d, 5)*np.minimum(1, u/.06)+bp(noise(d), 2500, 6500)*np.exp(-((u-.05)/.05)**2)*.5, .004, .1), .4)
def moo(d=1.25):
    u = T(d); f = 118+42*np.sin(np.pi*np.minimum(1, u/d*1.25))-26*(u/d)**2+1.8*np.sin(2*np.pi*5.5*u); s = saw(f)+.10*noise(d); o = np.clip((u-.14)/.2, 0, 1)
    x = vowel(s, [(250, 1.3), (480, .4)])*(1-.5*o)+vowel(s, [(430, 1.3), (760, 1), (2300, .16)])*o; return norm(fade(x*np.minimum(1, (d-u)/.4), .06, .1), .75)
def horse(d=1.15):
    u = T(d); f = (1080-520*u/d)*(1+.13*np.sin(2*np.pi*(13-3*u/d)*u))*(1-.35*np.exp(-u*16)); s = saw(f)+.35*noise(d)*(u/d)
    return norm(fade(vowel(s, [(900, .8), (1500, 1), (2600, .55)])*np.minimum(1, (d-u)/.5)*(.75+.25*np.sin(2*np.pi*13*u)), .03, .1), .55)
def hooves(n=7): 
    def h(f): t = T(.09); return fade((np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.3*t))*np.exp(-t*60), .0008)
    return norm(scatter(1.3, [(k//3*.42+[0, .1, .22][k % 3], h([520, 640, 470][k % 3])) for k in range(n)]), .5)
def people(n, d, ev, seed):
    """crowd of n voices; ev(u, rng) gives (pitch, loudness, formants) of one voice"""
    r = np.random.default_rng(seed); o = np.zeros(int(d*SR))
    for _ in range(n):
        f, e, fm = ev(T(d), r); o += vowel((saw(f)+.5*r.standard_normal(len(o)))*e, fm)
    return o
def cheer(d=1.7):
    def ev(u, r):
        b = r.uniform(170, 420); a = r.uniform(0, .25); k = r.uniform(.9, 1.15); w = r.uniform(3, 7)
        f = b*(1+.35*np.sin(np.pi*np.clip((u-a)/d, 0, 1))+.03*np.sin(2*np.pi*w*u)); return f, np.clip((u-a)/.12, 0, 1)*(.7+.3*np.sin(w*u+b)), [(620*k, 1), (1050*k, .8), (2500*k, .25)]
    u = T(d); return norm(fade((people(18, d, ev, 3)+bp(noise(d), 500, 2600, 1)*1.6)*np.minimum(1, (d-u)/.8), .05, .1), .6)
def hahas(n, d, lo, hi, seed, rate=(4.6, 6.2)):
    def ev(u, r):
        a = r.uniform(0, .09 if n > 1 else .02); q = r.uniform(*rate); ph = np.maximum(0, (u-a)*q); fr = ph % 1; b = r.uniform(lo, hi); k = r.uniform(.92, 1.15)*(1.15 if lo > 200 else 1)
        return b*(1.25-.22*fr-.12*u/d), (u > a)*np.minimum(1, fr/.12)*np.clip((.68-fr)/.2, 0, 1)*np.exp(-u*.7), [(760*k, 1), (1220*k, .8), (2600*k, .3)]
    return norm(fade(people(n, d, ev, seed), .01, .15), .65)
def crowdlaugh(): return hahas(7, 1.6, 125, 290, 5, (4.8, 5.6))
def giggle(): return hahas(1, .85, 390, 400, 9, (6.6, 6.7))*.7
def gasp(d=.5): u = T(d); x = noise(d); return norm(fade((vowel(x, [(700, 1), (1400, .9), (2700, .5)]))*np.minimum(1, u/(.7*d))**1.6*np.clip((d-u)/.09, 0, 1), .01, .03), .45)
def crickets(d=1.5):
    def c(f): t = T(.12); return np.sin(2*np.pi*f*t)*np.maximum(0, np.sin(2*np.pi*25*t))**1.5*np.sin(np.pi*t/.12)
    return norm(scatter(d, [(t, c(3900)) for t in np.arange(.02, d-.15, .42)]+[(t+.2, c(4350)*.45) for t in np.arange(.02, d-.4, .42)]), .3)
def blob(f, d=.09): t = T(d); return fade(osc(f*(1+1.3*t/d))*np.sin(np.pi*t/d), .003)
def splash(d=.95):
    u = T(d); r = np.random.default_rng(4); x = bp(noise(d), 350, 3200, 1)*(np.minimum(1, u/.02)*np.exp(-u*7)); return norm(fade(x*.8+scatter(d, [(r.uniform(.05, .75)**1.2, blob(r.uniform(350, 1100))*r.uniform(.1, .5)) for _ in range(22)]), .003, .1), .6)
def duck():
    def q(f, d): u = T(d); s = saw(f*(1+.22*np.sin(np.pi*u/d)))+.15*noise(d); return fade(vowel(s, [(1150, 1), (2100, .7)])*np.sin(np.pi*u/d)**.6, .005)
    return norm(scatter(.55, [(0, q(760, .15)), (.2, q(620, .24))]), .6)
def plop(): t = T(.2); return norm(fade(osc(210+260*(t/.2)**2)*np.exp(-t*20)+bp(noise(.2), 200, 1400)*np.exp(-t*40)*.5, .002), .6)
def paper(d=.6):
    r = np.random.default_rng(6); return norm(scatter(d, [(r.uniform(0, d-.1), bp(noise(.05), 1400, 5200, 1)*np.exp(-T(.05)*r.uniform(50, 130))*r.uniform(.2, 1)) for _ in range(26)]), .35)
def bell(d=3.2): f = 196; return norm(fade(ring([(f, .7), (f*2, 1), (f*2.4, .75), (f*3, .45), (f*4, .5), (f*5.4, .2)], d, 1.3), .002, .5), .6)
def drip(): t = T(.22); return norm(fade(osc(1050+900*(t/.22))*np.exp(-t*26), .002), .5)
def bones(): return norm(scatter(.4, [(k*.055, bp(noise(.03), 700, 2600)*np.exp(-T(.03)*190)*(1-.1*k)) for k in range(5)]), .5)
def rocks(d=1.2):
    r = np.random.default_rng(8); return norm(scatter(d, [(r.uniform(0, 1)**1.4*(d-.2), bp(noise(.12), a := r.uniform(140, 500), a*3.2)*np.exp(-T(.12)*40)*r.uniform(.3, 1)) for _ in range(24)]), .55)
def rumble(d=2.2): u = T(d); return norm(fade(np.tanh(1.5*flt(noise(d), 110, 'low', 3)*9)*(.4+.6*u/d)+.4*osc(41+6*u), .15, .25), .75)
def slam(): return norm(scatter(1.6, [(0, thump()*1.0), (0, boom(1.5, 120)*.9), (0, sub808(33, 1.1, 4, -4)*.9), (0, bp(noise(.25), 900, 6000)*np.exp(-T(.25)*28)*.5), (.05, rocks(1.2)*.5)]), .9)  # the BIG hit: not pushed under the voice, music drops out .3 s before it
def coins(): return norm(scatter(.8, [(t, fade(ring([(f, 1), (f*1.52, .5), (f*2.1, .25)], .4, 13), .001)*g) for t, f, g in ((0, 2050, .8), (.08, 2620, 1), (.2, 2300, .5), (.3, 2900, .35))]), .4)
def shine(): return norm(scatter(1.2, [(k*.05, fade(ring([(mf(n), 1), (mf(n)*3, .2)], .8, 5), .002)) for k, n in enumerate((77, 81, 84, 88, 93))]), .35)
def heart(): t = T(.25); b = fade(osc(48+60*np.exp(-t*30))*np.exp(-t*13), .003); return norm(scatter(.6, [(0, b), (.2, b*.75)]), .8)
def whoosh(d=.42, hi=2600): u = T(d); x = noise(d); m = np.exp(-((u-d*.55)/(d*.2))**2); return norm(fade(bp(x, 280, hi*.6, 1)*m+bp(x, hi*.6, hi*1.3, 1)*m**3*.6, .02, .05), .4)
def cheep():  # one tiny bird call (ep4): two short up-down chirps, close and dry
    d = .34; u = T(d); f = np.where(u < .13, 3100+1500*np.sin(np.pi*np.clip(u/.13, 0, 1)), 3000+2300*np.sin(np.pi*np.clip((u-.15)/.17, 0, 1)))
    a = np.clip(np.sin(np.pi*np.clip(u/.13, 0, 1)), 0, 1)*.7+np.clip(np.sin(np.pi*np.clip((u-.15)/.17, 0, 1)), 0, 1); ph = 2*np.pi*np.cumsum(f)/SR
    return norm(fade((np.sin(ph)+.22*np.sin(2*ph))*a, .004, .02), .6)
def giant():  # the answer: the same call, five octaves lower, with breath and stone in it
    d = 2.6; u = T(d); f = 46+38*np.sin(np.pi*np.clip(u/d, 0, 1))**2; ph = 2*np.pi*np.cumsum(f)/SR; x = sum(np.sin(k*ph+.6*k)/k**.8 for k in range(1, 14))
    return norm(fade(np.tanh(.8*x)*(.75+.25*np.sin(2*np.pi*13*u))+.5*bp(noise(d), 120, 900)*np.sin(np.pi*u/d), .25, .8), .85)
def tick():
    t = T(.09); return norm(np.sin(2*np.pi*2100*t)*np.exp(-t*90)+.7*np.sin(2*np.pi*780*t)*np.exp(-t*60)+.25*bp(noise(.09),1800,6000)*np.exp(-t*160), .75)
SFX = dict(tick=tick, cheep=cheep, giant=giant, creak=creak, thump=thump, steps=steps, lightsteps=lightsteps, cloth=cloth, clank=clank, armour=armour, sword=sword, moo=moo, horse=horse, hooves=hooves, cheer=cheer,
           crowdlaugh=crowdlaugh, giggle=giggle, gasp=gasp, crickets=crickets, splash=splash, duck=duck, plop=plop, paper=paper, bell=bell, drip=drip, bones=bones, rocks=rocks,
           rumble=rumble, coins=coins, shine=shine, heart=heart, whoosh=whoosh, boom=boom, slam=slam, riser=lambda: riser(1.25, 180, 3400)*.7)
WET = dict(giant=.45, bell=.5, clank=.2, armour=.15, cheer=.2, crowdlaugh=.15, thump=.2, drip=.6, giggle=.25, shine=.5, gasp=.2, sword=.3, horse=.2, moo=.12, creak=.2, coins=.25)

# ---------- instruments (soundfont) ----------
#          channel, program, volume, pan, reverb
INS = dict(piz=(0, 45, 108, 50, 35), bsn=(1, 70, 104, 74, 30), tub=(2, 58, 104, 64, 20), xyl=(3, 13, 78, 84, 35), box=(4, 10, 118, 64, 75), cel=(5, 8, 84, 44, 70),
           str=(6, 48, 78, 64, 70), brs=(7, 61, 96, 70, 45), tim=(8, 47, 116, 64, 55), bad=(10, 10, 118, 60, 85), cho=(11, 52, 88, 64, 80), cel2=(12, 42, 96, 76, 70), hrp=(13, 46, 86, 40, 70))
class Band:
    def __init__(s):
        s.E = []
        for c, p, v, pa, r in INS.values():
            s.E.append((0, mido.Message('program_change', channel=c, program=p)))
            for q, w in ((7, v), (10, pa), (91, r)): s.E.append((0, mido.Message('control_change', channel=c, control=q, value=w)))
    def n(s, i, t, p, d, v):
        c = INS[i][0]; s.E += [(t, mido.Message('note_on', channel=c, note=int(p), velocity=int(np.clip(v, 1, 127)))), (t+max(.04, d), mido.Message('note_off', channel=c, note=int(p), velocity=0))]
    def bend(s, i, t, cents): s.E.append((t, mido.Message('pitchwheel', channel=INS[i][0], pitch=int(np.clip(cents/200*8192, -8192, 8191)))))
    def render(s, n):
        with tempfile.TemporaryDirectory() as d:
            m = mido.MidiFile(ticks_per_beat=1000); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=1000000)); last = 0
            for t, e in sorted(s.E, key=lambda e: (round(e[0]*1000), e[1].type == 'note_on')): k = max(last, round(t*1000)); tr.append(e.copy(time=k-last)); last = k
            m.save(d+'/a.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', d+'/a.wav', SF2, d+'/a.mid'], check=True, stdout=subprocess.DEVNULL); x, _ = sf.read(d+'/a.wav')
        return np.pad(x[:n], ((0, max(0, n-len(x))), (0, 0)))

# ---------- the tunes: (beat, midi note, beats long) ----------
RIFF = [[(0, 62, .4), (.75, 62, .2), (1, 65, .4), (1.5, 64, .4), (2, 61, .4), (3, 57, .4)], [(0, 62, .4), (.75, 62, .2), (1, 69, .4), (1.5, 68, .4), (2, 65, .4), (2.5, 64, .3), (3, 62, .4)],
        [(0, 67, .4), (.75, 67, .2), (1, 70, .4), (1.5, 69, .4), (2, 65, .4), (3, 62, .4)], [(0, 61, .4), (.5, 64, .4), (1, 67, .4), (1.5, 70, .4), (2, 69, .7), (3, 57, .4)]]
CHD = [(38, (57, 62, 65)), (38, (57, 62, 65)), (43, (58, 62, 67)), (33, (57, 61, 67))]
BELLS = [[(0, 74), (.75, 77), (1.5, 74), (2, 72), (2.75, 74), (3.5, 69)], [(0, 74), (.75, 77), (1.5, 79), (2, 80), (2.75, 77), (3.5, 74)]]
LOVE = [(0, 81, 1), (.5, 79, .5), (1, 81, .5), (1.5, 84, 1), (2.5, 76, 1.4), (4, 77, .5), (4.5, 76, .5), (5, 74, 1), (6, 69, 1.8), (8, 70, .5), (8.5, 72, .5), (9, 74, .5), (9.5, 77, 1), (10.5, 81, 1.4), (12, 79, 1), (13, 77, .5), (13.5, 76, .5), (14, 79, 1.8)]
LCH = [(53, 60, 69), (50, 57, 65), (46, 58, 65), (48, 58, 64)]
SAD = lambda p: p-1 if p % 12 in (9, 4, 2) else p      # F major theme -> F minor
BPM = dict(beat=132, fair=132, drive=138, love=100, love2=108, broken=60, hope=66, tense=92)

def parse(cues, times, words):
    out = {}
    for k in times:
        c = cues.get(k)
        if c is None: w = words.get(k) or []; c = 'chant' if w and all(re.sub(r'\W', '', q[0]).lower().startswith('hus') for q in w) else 'beat'
        mood, _, fx = c.partition('|'); mood = mood.strip(); L = []
        if mood not in BPM and mood not in ('chant', 'stop', 'silence', 'finale'): raise ValueError(f'{k}: unknown mood {mood!r}')
        for tok in fx.split():
            m = re.fullmatch(r'(\w+)@(w-?\d+|e|\d*\.?\d+)([+-]\d*\.?\d+)?(?:\*(\d*\.?\d+))?(?:/(-?\d*\.?\d+))?', tok)
            if not m or m[1] not in SFX: raise ValueError(f'{k}: bad cue {tok!r}')
            a = m[2]; t0, t1 = times[k]; w = words.get(k) or [['', t0, t1]]
            t = w[min(int(a[1:]), len(w)-1)][1] if a[0] == 'w' else t1 if a == 'e' else t0+float(a)
            L.append((m[1], t+float(m[3] or 0), float(m[4] or 1), float(m[5] or 0)))
        out[k] = (mood, L)
    return out

def make(times, words, end, out_wav, voice_wav=None, cues=None, seed=11, stems=None):
    """Writes the finished 48 kHz stereo mix; returns a dict of measurements. stems='folder' also saves music/hits/fx/voice as used in the mix."""
    global rg
    rg = np.random.default_rng(seed); cues = json.load(open(cues)) if isinstance(cues, str) else CUES if cues is None else cues
    N = int(round(end*SR)); PAD = SR*5; mus, hit, fx, wet = (np.zeros((N+PAD, 2)) for _ in range(4)); cue = parse(cues, times, words); ids = sorted(times, key=lambda k: times[k][0]); B = Band()
    def put(b, x, t, g=1, pan=0, send=0):
        i = int(round(t*SR)); 
        if i < 0: x = x[-i:]; i = 0
        x = x[:max(0, len(b)-i)]*g; s = np.stack([x*np.cos((pan+1)*np.pi/4), x*np.sin((pan+1)*np.pi/4)], 1)*1.414; b[i:i+len(s)] += s
        if send: wet[i:i+len(s)] += s*send
    # runs of the same mood share one grid; tempo bends slightly so that every new part starts on a beat
    runs = []
    for j, k in enumerate(ids):
        a = times[k][0]; b = times[ids[j+1]][0] if j+1 < len(ids) else end; md = cue[k][0]
        if runs and runs[-1][0] == md and md not in ('chant', 'finale'): runs[-1][2] = b; runs[-1][3].append(k)
        else: runs.append([md, a, b, [k]])
    if runs and runs[0][0] in BPM: runs[0][1] = 0.
    mute, dead, chants, bar, love_pos, hits, slams = [], [], 0, 0, 0, [], []
    K, S, C, H = kick(), snap(), clap(), hat()
    for md, a, b, ks in runs:
        if md in ('stop', 'silence'): (mute if md == 'stop' else dead).append((a, b)); continue
        if md == 'chant':
            chants += 1; lv = min(chants, 4); ws = [w[1] for w in (words.get(ks[0]) or [])] or list(np.linspace(a, times[ks[0]][1], 4)[:3])
            roots = [(38, 38, 41), (38, 41, 36), (38, 41, 43), (38, 43, 45)][lv-1]
            for j, t in enumerate(ws):
                nx = ws[j+1] if j+1 < len(ws) else max(b, t+.4); r = roots[j % 3]; last = j == len(ws)-1; hits.append(t)
                put(hit, K, t, 1.0); put(hit, sub808(r, nx-t+(.05 if last else 0), 3+lv*.5, -5 if last else 0), t, .85); put(hit, cowbell(r+36), t, .62+.05*lv, -.15); put(hit, cowbell(r+24, .2), t, .3, .2)
                if lv > 1: put(hit, C, t, .45, .1, .1)
                if lv > 2: put(hit, boom(.7, 150), t, .4)
                for q, p in ((.5, 43), (.75, 39)): put(mus, cowbell(r+p-7, .14), t+(nx-t)*q if not last else t+.165*q*2, .16, .35)
                if lv > 1: [B.n('brs', t, r+p, min(.22, nx-t), 100+lv*5) for p in ((12, 19, 24) if lv < 4 else (12, 19, 24, 27))]
                if lv == 4: [B.n('cho', t, r+p, nx-t, 110) for p in (24, 31, 36)]
            put(fx, riser(.35), ws[0]-.35, .22); continue
        if md == 'finale':
            k = ks[0]; t0, t1 = times[k]; hx = min(t1+.04, end-.35); put(mus, riser(hx-a+.02, 180, 3200), a, .8)
            for j in range(int((hx-a)/.11)): B.n('tim', a+j*.11, 38, .12, 45+60*(j*.11/(hx-a)))
            [B.n('str', a, p, hx-a, 90) for p in (38, 45, 50)]
            put(hit, boom(4, 160), hx, 1.15, 0, .25); put(hit, K, hx, 1); put(hit, sub808(38, min(2.6, max(.3, end-hx+.3)), 4, -5), hx, .9); put(hit, cowbell(74, .5), hx, .7, 0, .4); put(hit, C, hx, .5, 0, .4)
            [B.n('brs', hx, p, 1.4, 124) for p in (38, 50, 57, 62, 63)]; [B.n('cho', hx, p, 1.8, 120) for p in (50, 62, 69, 75)]; hits.append(hx); continue
        nb = max(1, round((b-a)*BPM[md]/60)); q = (b-a)/nb; at = lambda x: a+x*q
        if md in ('beat', 'fair', 'drive', 'love2'):
            for i in range(nb):
                e = i % 4; bt = (bar+i//4) % 4; root, ch = CHD[bt]
                if md == 'drive':
                    put(mus, K, at(i), .95); put(mus, H, at(i+.5), .9, .3)
                    for x, l in (((0, .7),) if e % 2 else ((0, .45), (.75, .3))): put(mus, sub808(root if root > 34 else 45, l*q, 4.5), at(i+x), .62)
                    if e % 2: put(mus, C, at(i), .6, -.1, .08)
                    continue
                g = .35 if md == 'love2' else 1
                if e in (0, 2): put(mus, K, at(i), .75*g)
                else: put(mus, S, at(i), .6*g, .1)
                put(mus, H, at(i+.5), .6*g, .35); 
                if e == 3: put(mus, H, at(i+.75), .4*g, -.3)
                if md != 'love2':
                    B.n('tub', at(i), root+(0 if e % 2 == 0 else 7 if root < 40 else -5), .42*q, 100); [B.n('piz', at(i+.5), p, .25*q, 78) for p in ch]
            if md != 'love2':
                for j in range(-(-nb//4)):
                    if md == 'drive':
                        for x, p in BELLS[(bar+j) % 2]:
                            if j*4+x < nb: put(mus, cowbell(p, .26), at(j*4+x), .42, .15)
                    else:
                        for x, p, l in RIFF[(bar+j) % 4]:
                            if j*4+x >= nb: continue
                            B.n('bsn', at(j*4+x), p, l*q, 96); B.n('xyl', at(j*4+x), p+12, l*q, 74)
                            if md == 'fair': B.n('brs', at(j*4+x), p, l*q, 92)
                bar += -(-nb//4)
        if md in ('love', 'love2', 'broken', 'hope'):
            sad = md == 'broken'; iv = 'bad' if sad else 'box'; off = 0 if md in ('broken', 'hope') else love_pos
            for rep in range(0, nb+16, 16):
                for idx, (x, p, l) in enumerate(LOVE):
                    y = rep+x-off
                    if not 0 <= y < nb: continue
                    if sad and idx in (3, 7, 12): continue                       # missing teeth in the broken music box
                    if md == 'hope' and x % 1: continue
                    lag = [0, .09, 0, .16, .05][idx % 5] if sad else 0
                    B.n(iv, at(y+lag), SAD(p) if sad else p, l*q*1.4, 104 if not sad else 98)
                    if md == 'love2': B.n('cel', at(y), p-12, l*q, 70)
            for j in range(-(-(nb+off % 4)//4)):
                y = j*4-off % 4; ch = LCH[(off//4+j) % 4]
                if sad: [B.n('str', at(max(0, y)), SAD(p)-(0 if p > 50 else 0), min(4, nb-max(0, y))*q*.98, 62) for p in ch]; B.n('cel2', at(max(0, y)), SAD(ch[0]), min(4, nb-max(0, y))*q, 78)
                elif md == 'hope': [B.n('str', at(max(0, y)), p, min(4, nb-y)*q, 48) for p in ch[:2]]
                else:
                    for x in range(8):
                        if 0 <= y+x/2 < nb: B.n('hrp', at(y+x/2), (ch+(ch[1],))[(0, 1, 2, 1)[x % 4]]+(12 if x % 4 == 2 else 0), .6*q, 60)
            if md in ('love', 'love2'): love_pos = (off+nb) % 16
            if sad: [B.bend('bad', a+x, 34*np.sin(x*2.1)-18*(x/(b-a))+12*np.sin(x*5.3)) for x in np.arange(0, b-a, .05)]
        if md == 'tense':
            [B.n('str', a, p, b-a, 72) for p in (38, 39, 50)]; hb = heart()
            for t in np.arange(a, b-.2, .62): put(mus, hb, t, .8)
            if b-a > 1:
                r0 = max(a, b-1.3)
                for t in np.arange(r0, b-.03, .06): B.n('tim', t, 45, .07, 30+75*(t-r0)/(b-r0))
    # effects and cut whooshes (a little bigger when the mood changes)
    first = {r[3][0] for r in runs}
    for j, k in enumerate(ids):
        for name, t, g, pan in cue[k][1]:
            if name == 'slam': slams.append((t, g, pan)); continue
            x = SFX[name]() if name != 'rumble' else rumble(max(1.2, end-t)); put(fx, x, t, g, pan, WET.get(name, .06)*g)
        if j and cue[k][0] not in ('chant', 'silence', 'stop', 'finale') and cue[ids[j-1]][0] != 'silence': put(fx, whoosh(.42, 1900+500*(j % 3)), times[k][0]-.23, .42 if k in first else .22, (-1)**j*.45)
    mus[:N] += B.render(N)*1.5
    ir = noise(1.4*2).reshape(-1, 2); ir = flt(flt(ir*np.exp(-np.arange(len(ir))/SR*5)[:, None], 5200), 200, 'high'); ir /= np.sqrt((ir**2).sum(0)); fx[:N] += np.stack([fftconvolve(wet[:N, i], ir[:, i])[:N] for i in (0, 1)], 1)*.5
    mus, hit, fx = mus[:N], hit[:N], fx[:N]; t = np.arange(N)/SR
    # voice: gentle clean-up, steady level
    nom = 10**(-17/20)
    if voice_wav:
        v, r = sf.read(voice_wav, always_2d=True); v = v.mean(1); v = resample_poly(v, SR, r) if r != SR else v; v = np.pad(v[:N], (0, max(0, N-len(v)))); v = flt(v, 80, 'high'); v = v+.25*bp(v, 3000, 8500, 1)
    else: v = np.zeros(N)
    rms = lambda x, m=None: float(np.sqrt(np.mean((x if m is None else x[m])**2))+1e-9)
    seg = {k: slice(int(times[k][0]*SR), max(int(times[k][0]*SR)+1, min(N, int(times[k][1]*SR)))) for k in ids}
    if voice_wav:
        spoken = [k for k in ids if rms(v[seg[k]]) > 1e-4]; vg = nom/np.median([rms(v[seg[k]]) for k in spoken]); v *= vg; pts = []
        for k in spoken: g = np.clip(nom/rms(v[seg[k]]), .6, 1.7); pts += [(times[k][0], g), (times[k][1], g)]
        v *= np.interp(t, *zip(*pts)); v = np.tanh(v*1.15/.8)*.8/1.15*1.0
    # ducking: for each line the bed is measured against the voice and pulled under it, then rises again in longer gaps
    def level(k):
        if not voice_wav or rms(v[seg[k]]) < 1e-4: return nom
        ws = [rms(v[int(a*SR):int(b*SR)]) for _, a, b in words.get(k, []) if b-a > .03]           # a quiet word counts too, not only the loud ones
        return min(rms(v[seg[k]]), np.percentile(ws, 25)*1.25) if ws else rms(v[seg[k]])
    def duck_to(b, db, free):
        full = free*nom/max(1e-6, np.percentile([rms(b[seg[k]]) for k in ids], 70)); pts = []; b = b*full
        for k in ids:
            s = seg[k]; lv = level(k); w = max(rms(b[s]), max(rms(b[i:i+SR//4]) for i in range(s.start, max(s.start+1, s.stop-SR//8), SR//8))*.8); pts.append((*times[k], min(1, lv*10**(-db/20)/w)))
        e = np.ones(N); up = 1.
        for j, (x, y, g) in enumerate(pts):
            nx = pts[j+1][0] if j+1 < len(pts) else end; i, z, zz = int(x*SR), int(y*SR), int(nx*SR); e[i:z] = g
            e[z:zz] = 1. if nx-y > .4 else min(g, pts[j+1][2] if j+1 < len(pts) else 1)
        if pts: e[:int(pts[0][0]*SR)] = 1.
        w = int(.05*SR); return b*uniform_filter1d(-maximum_filter1d(-e, 2*w+1), w)[:, None]
    mus = duck_to(mus, 13.5, 1.); fx = duck_to(fx, 9.5, .9)
    # chant hits: full on the attack, then the talking range dips so that the word "huss" is clear while the sub keeps ringing
    if hits:
        mid = hit-sosfiltfilt(butter(2, 220/(SR/2), output='sos'), hit, axis=0); d = np.zeros(N)
        for k in ids:
            if cue[k][0] == 'chant': 
                for w in (words.get(k) or [[0, *times[k]]]): d[int((w[1]+.055)*SR):int(w[2]*SR)] = 1
        hit = hit-mid*(uniform_filter1d(d, int(.02*SR))*.94)[:, None]
    hit *= np.where(t < (hits[-1]-.02 if any(cue[k][0] == "finale" for k in ids) else end), .31, .62)[:, None]
    # stops and true silence
    gate = np.ones(N); allg = np.ones(N)
    for L, G in ((mute, gate), (dead, allg)):
        for a, b in L: G[:] *= 1-np.interp(t, [a-.045, a-.005, b-.012, b-.002], [0, 1, 1, 0])
    mus *= (gate*allg)[:, None]; hit *= (gate*allg)[:, None]; fx *= allg[:, None]
    # slams: measured against the loud words, never ducked; the music leaves .3 s before each one
    big = np.zeros((N+PAD, 2)); loud = np.percentile([rms(v[int(a*SR):int(b*SR)]) for k in ids for _, a, b in words.get(k, []) if b-a > .08] or [nom], 90) if voice_wav else nom
    for x0, g, pan in slams:
        x = slam(); put(big, x*(loud*10**(4/20)/rms(x[:int(.15*SR)])), x0, g, pan)
        mus *= np.interp(t, [x0-.34, x0-.28, x0+.25, x0+.9], [1, 0, 0, 1])[:, None]
    bed = flt(mus+hit+fx+big[:N], 30, 'high')
    bed *= allg[:, None]; mix = bed+v[:, None]
    fo = int(.06*SR); fe = np.ones(N); fe[-fo:] = np.linspace(1, 0, fo); mix *= fe[:, None]; mt = pl.Meter(SR); tot = np.ones(N)
    tpk = lambda x: float(np.abs(resample_poly(x, 4, 1, axis=0)).max())
    for _ in range(4):
        g = 10**((-14-mt.integrated_loudness(mix))/20); x = mix*g; p = maximum_filter1d(np.abs(x).max(1), 481); lim = uniform_filter1d(np.minimum(1, .80/np.maximum(p, 1e-6)), 241); mix = x*lim[:, None]; tot *= g*lim
    tp = tpk(mix)
    if tp > .87: mix *= .87/tp; tot *= .87/tp
    sf.write(out_wav, mix, SR, subtype='PCM_24')
    if stems:
        os.makedirs(stems, exist_ok=True)
        for n, x in (('music', mus), ('hits', hit), ('fx', fx), ('voice', np.stack([v, v], 1))): sf.write(f'{stems}/{n}.wav', x*tot[:, None], SR, subtype='FLOAT')
    db = lambda x: round(20*np.log10(x+1e-9), 1); lvv = lambda k: rms(v[seg[k]]) if voice_wav else nom
    rep = dict(lufs=round(mt.integrated_loudness(mix), 2), true_peak_db=db(tpk(mix)), hits=[round(h, 3) for h in hits], music_under_voice={k: round(db(lvv(k))-db(rms(mus[seg[k]])), 1) for k in ids}, bed_under_voice={k: round(db(lvv(k))-db(rms(bed[seg[k]])), 1) for k in ids})
    print('LUFS', rep['lufs'], ' true peak', rep['true_peak_db'], 'dB  music under voice, smallest gap', min(rep['music_under_voice'].values()), 'dB'); return rep
