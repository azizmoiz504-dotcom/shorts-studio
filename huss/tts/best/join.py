import numpy as np,soundfile as sf,scipy.signal as ss,subprocess
T=['g0_2','g1_0','g2_2','g3_0','g4_3','g5_3','g6_3','g7_2'];P={'g3_0':.965,'g4_3':.965,'g5_3':.965,'g7_2':.98};gap=[.12,.15,.1,.14,.16,.38,.22,0];o=[]
for n,g in zip(T,gap):
    f=n+'.wav';p=P.get(n,1)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-af',f'silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.34:stop_threshold=-40dB:stop_silence=0.3,aresample=48000,asetrate={int(48000*p)},aresample=48000,atempo={1.07/p}','-ac','1','t.wav'],check=True)
    x,s=sf.read('t.wav');a=np.abs(x)>.012*np.abs(x).max();i=np.where(a)[0];x=x[max(0,i[0]-700):i[-1]+3000];m=480;x[:m]*=np.linspace(0,1,m);x[-2400:]*=np.linspace(1,0,2400)
    v=x[np.abs(x)>.05*np.abs(x).max()];x=x/np.sqrt((v**2).mean())*.12;o+=[x,np.zeros(int(s*g))]
x=np.concatenate(o)
# gentle tone match (half strength, +-5 dB) to a studio narration curve
L,ls=sf.read('liam.wav');L=ss.resample_poly(L,48000,ls) if ls!=48000 else L
f,A=ss.welch(x,48000,nperseg=4096);_,B=ss.welch(L,48000,nperseg=4096)
fr=np.geomspace(70,11000,26);db=lambda S:np.array([10*np.log10(S[(f>=q/1.18)&(f<q*1.18)].mean()+1e-15) for q in fr]);d=db(B)-db(A);d-=np.median(d);d=np.clip(np.convolve(np.pad(d,2,'edge'),np.ones(5)/5,'valid')*.5,-5,5)
d=np.where(fr<260,np.maximum(d,1.5),d);h=ss.firwin2(2049,[0,60,*fr[1:],14000,24000],10**(np.array([-12,d[0],*d[1:],0,0])/20),fs=48000);print(dict(zip(fr.round().astype(int).tolist(),d.round(1).tolist())))
sf.write('j.wav',ss.fftconvolve(x,h,'same'),48000)
