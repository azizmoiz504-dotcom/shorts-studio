"""python3 film.py EP sheet t0,t1,... OUT.jpg [cols] [w] [scale] | film.py EP still t OUT.jpg | film.py EP part f0 f1 OUT.mp4 [scale]"""
import sys,base64,subprocess,time,os
from playwright.sync_api import sync_playwright
a=sys.argv;ep,mode=a[1],a[2]
sc={'sheet':a[7] if len(a)>7 else '.4','still':'1','part':a[6] if len(a)>6 else '1'}[mode]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--js-flags=--max-old-space-size=3000'])
    g=b.new_page();g.set_default_timeout(280000);g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text[:300]) if m.type=='error' else None)
    g.goto(f'http://localhost:8123/huss/film.html?ep={ep}&s={sc}');g.wait_for_function('window.ok');D=lambda s:base64.b64decode(s.split(',')[1])
    if mode=='sheet':open(a[4],'wb').write(D(g.evaluate(f"sheet([{a[3]}],{a[5] if len(a)>5 else 6},{a[6] if len(a)>6 else 270})")));print(g.evaluate('info()'))
    elif mode=='still':open(a[4],'wb').write(D(g.evaluate(f'jpg({a[3]},.95)')))
    else:
        f0,f1,out=int(a[3]),int(a[4]),a[5];tmp=out[:-4]+'.tmp.mp4'
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','format=yuv420p','-c:v','libx264','-crf','17','-preset','veryfast','-g','30','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE);t0=time.time()
        for f in range(f0,f1):
            ff.stdin.write(D(g.evaluate(f'jpg({f/30})')))
        ff.stdin.close();assert ff.wait()==0;os.rename(tmp,out);print(out,f1-f0,'frames',round(time.time()-t0),'s')
    b.close()
