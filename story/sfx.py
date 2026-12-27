"""Sound effects, all synthesised (no samples, no licences). In an episode: from story.sfx import *  then P(sound, time, volume, pan, reverb).
finish(ep, END, music_gain=[(t,g),...], hush=[(t0,t1),...]) mixes voice + score + effects to -14 LUFS with the music ducked under the voice."""
import numpy as np, soundfile as sf, json
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly
SR=48000;N=int(SR*70);rg=np.random.default_rng(5)
mus=np.zeros((N+SR*8,2));fx=np.zeros((N+SR*8,2));wet=np.zeros((N+SR*8,2))
T=lambda d:np.arange(int(d*SR))/SR
def flt(x,f,k='low',o=2):return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x,axis=0)
def put(b,x,t,g=1,pan=0,send=0):
    i=int(t*SR);x=x[:len(b)-i]*g;l=np.cos((pan+1)*np.pi/4)*1.2;r=np.sin((pan+1)*np.pi/4)*1.2
    s=np.stack([x*l,x*r],1) if x.ndim==1 else x
    b[i:i+len(s)]+=s
    if send:wet[i:i+len(s)]+=s*send
m=lambda n:440*2**((n-69)/12)
def fade(x,a=.005,r=.02):
    n=len(x);a=max(1,int(a*SR));r=max(1,int(r*SR));e=np.ones(n);e[:a]*=np.linspace(0,1,a);e[-r:]*=np.linspace(1,0,r);return x*(e if x.ndim==1 else e[:,None])
def pad(ns,d,br=1200,a=.5,r=.7):
    t=T(d+r);o=np.zeros((len(t),2))
    for n in ns:
        for k,dt in enumerate([-.09,-.03,.04,.1]):
            f=m(n+dt);ph=rg.random();s=2*((t*f+ph)%1)-1;o[:,k%2]+=s;o[:,1-k%2]+=.35*s
    o=flt(o,br,'low',2);e=np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d+r-t)/r));return o*e[:,None]*(1+.08*np.sin(t*2.1))[:,None]/len(ns)/3
def mar(n,d=.7):t=T(d);f=m(n);return fade((np.sin(2*np.pi*f*t)*np.exp(-t*6)+.45*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*18)+.15*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*40)),.002)
def bell(n,d=2.2):t=T(d);f=m(n);return fade(np.sin(2*np.pi*f*t+1.6*np.exp(-t*5)*np.sin(2*np.pi*f*3.5*t))*np.exp(-t*2.4)+.3*np.sin(2*np.pi*2*f*t)*np.exp(-t*4),.002,.1)
def pluck(n,d=.45,c=3000):t=T(d);f=m(n);s=((t*f)%1*2-1)+.5*((t*f*1.004)%1*2-1);return fade(flt(s,c)*np.exp(-t*9),.003)
def bass(n,d):t=T(d);f=m(n);return fade(np.tanh(1.7*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)))*np.minimum(1,np.exp(-(t-d*.6)*3)),.01,.05)
def kick(g=1):t=T(.4);return np.sin(2*np.pi*(46*t+ 95/28*(1-np.exp(-28*t))))*np.exp(-t*9)*g
def noise(d):return rg.standard_normal(int(d*SR))
def boom(d=4.5,g=1,f0=95):
    t=T(d);s=np.sin(2*np.pi*(29*t+(f0-29)/6*(1-np.exp(-6*t))))*np.exp(-t*1.25);n=flt(noise(d),420)*np.exp(-t*2.2)*2.2;c=flt(noise(d),[1200,7000],'band')*np.exp(-t*14)*.9;return fade(np.tanh(1.8*(s+n+c))*g,.001,.3)
def riser(d,lo=300,hi=7000,g=1):
    n=noise(d);o=np.zeros(len(n));K=24;w=len(n)//K
    for k in range(K+1):
        a=max(0,(k-1)*w);b=min(len(n),(k+1)*w)
        if b-a<50:continue
        f=lo*(hi/lo)**(k/K);seg=flt(n[max(0,a-2000):b],[f*.7,min(f*1.5,22000)],'band')[-(b-a):];win=np.interp(np.arange(a,b),[(k-1)*w,k*w,(k+1)*w],[0,1,0]);o[a:b]+=seg*win
    t=T(d)[:len(o)];return fade(o*(t/d)**2.2*2.4*g,.01,.01)
def whoosh(d=.55,g=1,up=True):
    a=riser(d*.6,400,5000);b=riser(d*.6,300,5000)[::-1];x=np.concatenate([a,b]);return x*g
def pop(f=500,g=1):t=T(.13);return fade(np.sin(2*np.pi*(f*t+f*2.2*t*t*4))*np.exp(-t*26)*g,.002)
def tick(hi=1):t=T(.06);return fade((np.sin(2*np.pi*(2300 if hi else 1750)*t)*np.exp(-t*130)+.5*flt(noise(.06),[3000,9000],'band')*np.exp(-t*220)),.0005)
def shimmer(ns,t0,g=.12,st=.05):
    for i,n in enumerate(ns):put(mus,bell(n,1.8),t0+i*st,g,(-1)**i*.6,.6)
def bub(f,g):t=T(.16);return fade(np.sin(2*np.pi*(f*t+f*3*t*t))*np.sin(np.pi*t/.16)**.6*g,.004)
def heart(t0,g=1):put(fx,kick()*.9*g,t0);put(fx,kick()*.6*g,t0+.17)

def slide(f0,f1,d,g=1):
    u=T(d);f=f0*(f1/f0)**(u/d);return fade(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*u/d)**.5*g,.004,.02)
def click(g=1):return flt(noise(.03),[1200,6000],'band')*np.exp(-T(.03)*160)*g
P=lambda x,t,g=1,pan=0,s=.12:put(fx,x,t,g,pan,s)
def thud(g=1):return np.pad(kick(),(0,0))*1.1*g+0
def step(t,g):P(boom(1.0,.7,80),t,g,0,.2)
def roar(d,f0=95,g=1):
    u=T(d);v=f0*(1+.55*np.sin(np.pi*np.minimum(1,u/d*1.15))**1.2)*(1-.35*u/d);ph=np.cumsum(v)/SR;s=np.zeros(len(u))
    for r in(1,1.5,.5,2.02):s+=((ph*r)%1*2-1)/(.8+r)
    rough=.55+.45*np.sin(2*np.pi*np.cumsum(31+9*np.sin(u*7))/SR);n=noise(d)
    x=(s*1.1+n*.55)*rough;y=flt(x,[180,900],'band')*1.6+flt(x,[900,2600],'band')*.8+flt(x,170)*1.3;e=np.minimum(1,u/.07)*np.minimum(1,(d-u)/(d*.45));return fade(np.tanh(y*1.9)*e*g,.01,.05)
def squeak(f=1500,d=.16,g=1):u=T(d);return fade(np.sin(2*np.pi*np.cumsum(f*(1+.5*np.sin(np.pi*u/d)))/SR)*np.sin(np.pi*u/d)*g,.004,.02)
def crunch():
    x=np.zeros(int(.16*SR))
    for k in range(7):
        i=int(rg.random()*.09*SR);c=flt(noise(.05),[900+900*rg.random(),7000],'band')*np.exp(-T(.05)*90);x[i:i+len(c)]+=c
    return x*1.6
def wind(d,g=1):
    u=T(d);n=noise(d);a=flt(n,[250,700],'band');b=flt(n,[600,1500],'band');w=.5+.5*np.sin(u*1.3)*np.sin(u*.7+1);return fade((a*w+b*(1-w)*.6)*g,.6,.8)
def fire(d,g=1):
    x=flt(noise(d),500)*.8
    for k in range(int(d*16)):
        i=int(rg.random()*(d-.05)*SR);c=click()*rg.random()*1.6;x[i:i+len(c)]+=c
    return fade(x*g,.05,.4)
def coo(t):
    for k,(d,f) in enumerate(((.16,430),(.42,470),(.2,415))):
        u=T(d);P(fade(np.sin(2*np.pi*np.cumsum(f*(1+.03*np.sin(2*np.pi*24*u)))/SR)*(.65+.35*np.sin(2*np.pi*24*u))*np.sin(np.pi*u/d)**.6,.01,.03),t+[0,.19,.64][k],.45)
def birds(t0,t1):
    r=np.random.default_rng(int(t0));t=t0
    while t<t1:
        f=2300+r.random()*1800
        for k in range(r.integers(2,5)):P(squeak(f*(1+.08*k),.06),t+k*.085,.045,r.random()*1.6-.8,.4)
        t+=.35+r.random()*.5

def tink(f=3100,g=1):t=T(.5);return fade((np.sin(2*np.pi*f*t)*np.exp(-t*16)+.5*np.sin(2*np.pi*f*1.51*t)*np.exp(-t*24)+.3*np.sin(2*np.pi*f*2.3*t)*np.exp(-t*40))*g,.001)
def ice(d=1.2,g=1):
    x=np.zeros(int(d*SR));r=np.random.default_rng(8)
    for q in range(int(d*34)):
        i=int(r.random()*(d-.09)*SR);f=1800+r.random()*4200;tt=T(.08);c=np.sin(2*np.pi*f*tt)*np.exp(-tt*70)*r.random()+flt(noise(.08),[3000,9000],'band')*np.exp(-tt*140)*.5*r.random();x[i:i+len(c)]+=c
    return fade(x*np.linspace(.3,1,len(x))*g,.05,.1)
def gulp(g=1):return slide(420,170,.14,g)
def drop(g=1):t=T(.16);return fade(np.sin(2*np.pi*np.cumsum(700+1500*(t/.16)**2)/SR)*np.exp(-t*20)*g,.002)
def pour(d,g=1):
    x=flt(noise(d),[300,1400],'band')*.5
    for q in range(int(d*22)):
        i=int(rg.random()*(d-.17)*SR);c=bub(300+rg.random()*500,.6);x[i:i+len(c)]+=c
    return fade(x*g,.1,.3)
def alarm(d,g=1):t=T(d);return fade(flt(np.sign(np.sin(2*np.pi*np.where((t*3.2)%1<.5,740,560)*t)),1800)*.5*g,.01,.05)
def honk(g=1):
    t=T(.24);f=np.where(t<.07,430,560);ph=np.cumsum(f)/SR;s=(ph%1*2-1)+.6*np.sin(4*np.pi*ph);return fade(flt(s,[380,2600],'band')*np.sin(np.pi*t/.24)**.5*g,.01,.04)
def snore(d=.9,g=1):u=T(d);return fade(flt(noise(d),[140,700],'band')*np.sin(np.pi*u/d)**2*(.7+.3*np.sin(2*np.pi*22*u))*g,.05,.1)
def yawn(d=1.1,g=1):u=T(d);f=300*(1+.7*np.sin(np.pi*np.minimum(1,u/d*1.3))**1.5)*(1-.25*u/d);ph=np.cumsum(f)/SR;return fade((flt((ph%1*2-1),[300,1500],'band')+.25*flt(noise(d),[500,1800],'band'))*np.sin(np.pi*u/d)**.7*g,.05,.2)
def croak(g=1):
    u=T(.34);p=np.maximum(0,np.sin(2*np.pi*34*u))**3;return fade(flt((np.cumsum(np.full(len(u),210.))/SR%1*2-1)*p,[250,2200],'band')*2*np.sin(np.pi*u/.34)**.5*g,.01,.04)
def lub(g=1):return np.concatenate([kick()[:int(.17*SR)]*g,kick()*.7*g])
import pyloudnorm as pl
from scipy.ndimage import maximum_filter1d,uniform_filter1d
def finish(ep,END,music_gain,hush=(),fxg=.62,mus_level=1.0):
    n=int(END*SR);v,_=sf.read(ep+'/art/vo.wav');v=resample_poly(v,2,1);vo=np.zeros(n);vo[:min(n,len(v))]=v[:n];t=np.arange(n)/SR
    mu,_=sf.read(ep+'/art/score.wav');mu=np.pad(mu[:n],((0,max(0,n-len(mu))),(0,0)));mu=mu*np.interp(t,*zip(*music_gain))[:,None]*mus_level
    for a,b in hush:mu*=(1-np.interp(t,[a-.12,a,b,b+.15],[0,1,1,0]))[:,None]
    L=int(1.6*SR);tt=np.arange(L)/SR;ir=rg.standard_normal((L,2))*np.exp(-tt*4.3)[:,None];ir=flt(flt(ir,6000),190,'high');ir/=np.sqrt((ir**2).sum(0));rv=np.stack([fftconvolve(wet[:n,i],ir[:,i])[:n] for i in(0,1)],1)*.52
    vo=flt(vo,85,'high');vo=vo+.35*flt(vo,[3200,9000],'band',1)+.10*flt(vo,[120,260],'band',1);env=np.sqrt(flt(vo**2,12,'low',1).clip(1e-9));vo*=np.where(env>.09,(env/.09)**-.42,1);vo/=np.abs(vo).max();vo=np.tanh(vo*2.1)*.8
    act=np.minimum(1,flt((np.abs(vo)>.03).astype(float),3,'low',1).clip(0,1)*1.5);b=mu*(1-.80*act)[:,None]+(fx[:n]+rv)*(1-.62*act)[:,None]*fxg;b=b-.35*flt(b,[1500,4500],'band',1)*act[:,None];b=np.tanh(b*.9)/.9;mix=flt(b+np.stack([vo,vo],1)*.97,28,'high');mt=pl.Meter(SR)
    for _ in range(3):
        x=mix*10**((-14-mt.integrated_loudness(mix))/20);p=maximum_filter1d(np.abs(x).max(1),480);mix=x*uniform_filter1d(np.minimum(1,.84/np.maximum(p,1e-6)),480)[:,None]
    q=int(.25*SR);mix[-q:]*=np.linspace(1,0,q)[:,None];sf.write(ep+'/art/mix.wav',mix,SR,subtype='PCM_24');print('LUFS',round(mt.integrated_loudness(mix),2),'peak',round(float(np.abs(mix).max()),3))
    r=[]
    for s0 in range(0,int(END)-3,4):
        z=slice(s0*SR,(s0+4)*SR);a=np.abs(vo[z])>.03;r.append(round(float(20*np.log10(np.sqrt((vo[z][a]**2).mean())/np.sqrt((b[z][a]**2).mean()))),1) if a.sum()>2000 else None)
    print('voice over music+effects, dB per 4 s (want 7 to 20):',r);bb=np.sqrt((b**2).mean(1));print('bed level per 2 s:',[int(20*np.log10(np.sqrt((b[i*SR:(i+2)*SR]**2).mean())+1e-6)) for i in range(0,int(END),2)])
