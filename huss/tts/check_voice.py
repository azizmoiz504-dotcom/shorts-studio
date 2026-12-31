import sys,re,subprocess,numpy as np,soundfile as sf
from pocketsphinx import Decoder
import scipy.signal as ss
T="my level was zero everyone laughed at me in this world everyone has a number over their head the higher your number the stronger you are then a monster came out and it ran straight at me".split()
for f in sys.argv[1:]:
    x,sr=sf.read(f);x=x if x.ndim==1 else x[:,0]
    y=ss.resample_poly(x,16000,sr) if sr!=16000 else x
    n=640;P=[]
    for i in range(0,len(y)-1600,320):
        w=y[i:i+n*2]*np.hanning(n*2)
        if np.sqrt((w**2).mean())<.02:continue
        a=ss.fftconvolve(w,w[::-1])[len(w)-1:];lo,hi=40,230;k=lo+np.argmax(a[lo:hi])
        if a[k]>.45*a[0]:P.append(16000/k)
    P=np.array(P);st=12*np.log2(P/np.median(P))
    F,S=ss.welch(x,sr,nperseg=4096);b=lambda a,c:S[(F>=a)&(F<c)].sum();tot=b(80,12000)
    act=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-38dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr;sil=sum(float(v) for v in re.findall(r'silence_duration: ([\d.]+)',act))
    d=Decoder(samprate=16000,loglevel='FATAL');d.start_utt();d.process_raw((np.clip(y/np.abs(y).max()*.9,-1,1)*32000).astype(np.int16).tobytes(),full_utt=True);d.end_utt();h=d.hyp().hypstr if d.hyp() else ''
    hit=len(set(h.split())&set(T))
    print(f.split('/')[-1],round(len(x)/sr,1),'s sil',round(sil,1),'wps',round(len(T)/(len(x)/sr-sil),2),'pitch',round(np.median(P)),'spread st',round(np.percentile(st,90)-np.percentile(st,10),1),'2-8k dB',round(10*np.log10(b(2000,8000)/tot),1),'8k+ dB',round(10*np.log10(b(8000,16000)/tot),1),'words',hit,'/',len(set(T)),'|',h)
