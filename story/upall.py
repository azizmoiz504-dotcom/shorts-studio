"""Upscale an episode's source pictures: python3 story/upall.py EPISODE_DIR  (sheets sh*.jpg x4 with the big model; plates to 1782x3168)"""
import cv2,sys,glob,os,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));os.chdir(os.path.dirname(os.path.abspath(__file__)));import up
ep=os.path.join('..',sys.argv[1]) if not os.path.isabs(sys.argv[1]) else sys.argv[1];os.makedirs(ep+'/art',exist_ok=True)
big=up.load(1);small=up.load(0)
for f in sorted(glob.glob(ep+'/src/*.*')):
    n=os.path.basename(f).rsplit('.',1)[0];o=f'{ep}/art/{n}.png' if n.startswith('sh') else f'{ep}/art/{n}.jpg'
    if os.path.exists(o):continue
    t=time.time();im=cv2.imread(f)
    if n.startswith('sh'):r=up.run(big,im);cv2.imwrite(o,r)
    else:
        # cut away any black border left by the screenshot, then fit 9:16
        g=im.max(2);x1=max(i for i in range(g.shape[1]) if g[:,i].max()>24 and (g[:,i]>12).mean()>.3)+1;y1=max(i for i in range(g.shape[0]) if (g[i]>12).mean()>.3)+1
        im=im[:y1-1,:x1-1];r=up.run(small,im);w,h=1782,3168;k=max(w/r.shape[1],h/r.shape[0]);r=cv2.resize(r,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);y=(r.shape[0]-h)//2;x=(r.shape[1]-w)//2;cv2.imwrite(o,r[y:y+h,x:x+w],[1,95])
    print(n,im.shape,round(time.time()-t),flush=True)
