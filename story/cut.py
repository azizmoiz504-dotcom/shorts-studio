"""Cut characters out of a pose sheet and take the painted eye whites off, so eyes are always drawn by the engine (never blank, never crossed).
python3 story/cut.py EPISODE_DIR   reads sheets.json: {"shA":{"key":"magenta"|"green","sprites":[{"n":name,"at":[x,y] any point on it,"eyes":[[x,y],...] any point on each eye white}]}}
Coordinates are pixels of src/shA.jpg. Writes art/s_NAME.png + rig.json {name:{w,h,eyes:[{e:[x,y,rx,ry,rot],p:[polygon],lid:'#..',line:'#..'}]}} and check_sprites.jpg - LOOK AT IT."""
import cv2,numpy as np,json,sys,os
from scipy.ndimage import binary_fill_holes
ep=sys.argv[1];C=json.load(open(ep+'/sheets.json'));rig={};tiles=[]
hx=lambda c:'#%02x%02x%02x'%tuple(int(v) for v in c[::-1])
for sh,S in C.items():
    if not os.path.exists(f'{ep}/art/{sh}.png'):print('waiting for',sh);continue
    src=cv2.imread(f'{ep}/src/{sh}.jpg');B=cv2.imread(f'{ep}/art/{sh}.png');k=B.shape[1]/src.shape[1];f=B.astype(np.int16);b,g,r=f[...,0],f[...,1],f[...,2]
    mag=S['key']=='magenta'
    ex=(np.minimum(r,b)-g) if mag else (g-np.maximum(r,b))     # how much key colour is in the pixel
    a=np.clip(1-(ex-(26 if mag else 20))/(205. if mag else 200.),0,1).astype(np.float32)
    solid=(a>.5).astype(np.uint8);solid=cv2.morphologyEx(solid,cv2.MORPH_OPEN,np.ones((5,5)));n,l,st,_=cv2.connectedComponentsWithStats(solid)
    for s in S['sprites']:
        if s.get('skip'):continue
        x,y=int(s['at'][0]*k),int(s['at'][1]*k);i=l[y,x]
        if i==0:
            w=l[max(0,y-60):y+60,max(0,x-60):x+60];w=w[w>0];i=np.bincount(w).argmax()
        X,Y,W,H=st[i,:4];p=14;x0,y0,x1,y1=max(0,X-p),max(0,Y-p),min(B.shape[1],X+W+p),min(B.shape[0],Y+H+p)
        m=(l[y0:y1,x0:x1]==i).astype(np.uint8);near=cv2.dilate(m,np.ones((9,9)));al=a[y0:y1,x0:x1]*near;I=B[y0:y1,x0:x1].copy()
        # take the key colour back out of half-transparent edge pixels, then forbid key-coloured spill close to the edge
        K=np.array([255,0,255] if mag else [0,255,0],np.float32);A=np.clip(al,.02,1)[...,None];U=np.clip((I.astype(np.float32)-(1-A)*K)/A,0,255);edge=cv2.dilate((al<.93).astype(np.uint8),np.ones((13,13)))>0
        if mag:U[...,0]=np.where(edge,np.minimum(U[...,0],U[...,1]*1.18+14),U[...,0])
        else:U[...,1]=np.where(edge,np.minimum(U[...,1],np.maximum(U[...,0],U[...,2]*.75)),U[...,1])
        inn=(al>.45).astype(np.uint8);U=U.astype(np.uint8);half=cv2.resize(U,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);hi=cv2.resize(inn,(half.shape[1],half.shape[0]),interpolation=cv2.INTER_NEAREST);z=(1-hi)*cv2.dilate(hi,np.ones((9,9)));fil=cv2.resize(cv2.inpaint(half,z,3,cv2.INPAINT_TELEA),(I.shape[1],I.shape[0]));I=np.where(inn[...,None]>0,U,fil)
        al=np.clip((cv2.GaussianBlur(al,(0,0),.9)-.5)*1.7+.5,0,1)
        E=[];lab=cv2.cvtColor(I,cv2.COLOR_BGR2LAB).astype(np.int16)
        for ei,q in enumerate(s['eyes']):
            cx,cy=int(q[0]*k-x0),int(q[1]*k-y0);c0=np.median(lab[cy-6:cy+7,cx-6:cx+7].reshape(-1,3),0);d=np.abs(lab-c0);close=((d[...,0]<s.get('tol',34))&(d[...,1]<12)&(d[...,2]<18)).astype(np.uint8);close=cv2.morphologyEx(close,cv2.MORPH_OPEN,np.ones((5,5)));n2,l2,s2,_=cv2.connectedComponentsWithStats(close);j=l2[cy,cx]
            if j==0 or s2[j,4]<300:print('!! no eye white at',s['n'],q);continue
            M=binary_fill_holes(l2==j).astype(np.uint8);M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((15,15)));M=binary_fill_holes(M).astype(np.uint8);cs,_=cv2.findContours(M,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(cs,key=cv2.contourArea);hull=cv2.convexHull(c) if s.get('hull',1) else c
            (ex_,ey_),(da,db),ro=cv2.fitEllipse(hull if len(hull)>=5 else c)
            while ro>90:ro-=180
            if ro>45:da,db,ro=db,da,ro-90
            if ro<-45:da,db,ro=db,da,ro+90
            poly=cv2.approxPolyDP(hull,1.2,True)[:,0].tolist();M=np.zeros_like(M);cv2.fillPoly(M,[hull],1)
            rg=cv2.dilate(M,np.ones((61,61)))-cv2.dilate(M,np.ones((27,27)));px=I[(rg>0)&(al>.95)];L=px.sum(1);sk=np.median(px[(L>np.percentile(L,45))],0) if len(px) else (90,120,190);rn=cv2.dilate(M,np.ones((17,17)))-cv2.dilate(M,np.ones((7,7)));pl=I[rn>0];ln=np.median(pl[pl.sum(1)<=np.percentile(pl.sum(1),30)],0)
            E.append(dict(e=[round(v,1) for v in(ex_,ey_,da/2,db/2,ro)],p=poly,lid=hx(sk),line=hx(ln),white=hx(np.median(I[cv2.erode(M,np.ones((9,9)))>0],0)),fill=round(cv2.contourArea(hull)/(np.pi*da*db/4),3)))
            w=cv2.GaussianBlur(cv2.dilate(M,np.ones((5,5))).astype(np.float32),(0,0),1.2)[...,None];I=(I*(1-w)+sk*w).astype(np.uint8)
        ys,xs=np.where(al>.05);out=np.dstack([I,(al*255).astype(np.uint8)]);cv2.imwrite(f'{ep}/art/s_{s["n"]}.png',out);rig[s['n']]=dict(w=out.shape[1],h=out.shape[0],eyes=E);print(s['n'],out.shape,[(e['e'],e['fill'],e['lid'],e['line']) for e in E])
        t=np.full((*I.shape[:2],3),(120,170,90),np.uint8);A=al[...,None];t=(I*A+t*(1-A)).astype(np.uint8)
        for e in E:cv2.polylines(t,[np.array(e['p'])],True,(0,255,255),4)
        q=360/max(t.shape[:2]);t=cv2.resize(t,None,fx=q,fy=q,interpolation=cv2.INTER_AREA);z=np.full((370,370,3),(120,170,90),np.uint8);z[:t.shape[0],:t.shape[1]]=t;tiles.append(z)
old=json.load(open(ep+'/rig.json')) if os.path.exists(ep+'/rig.json') else {};old.update(rig);json.dump(old,open(ep+'/rig.json','w'))
while len(tiles)%5:tiles.append(np.zeros((370,370,3),np.uint8))
cv2.imwrite(ep+'/check_sprites.jpg',np.vstack([np.hstack(tiles[i:i+5]) for i in range(0,len(tiles),5)]))
