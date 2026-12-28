"""Extra sprites made from our own ones: happy neighbour with free hands, two more customers, old Ed (grey hair), box with clay instead of ashes, sand sack, empty truck bed."""
import cv2,numpy as np,json,os,copy
R=os.path.dirname(os.path.abspath(__file__));A=R+'/art/';rig=json.load(open(R+'/rig.json'));I=lambda n:cv2.imread(A+f's_{n}.png',-1)
def save(n,m,base=None,eyes=None):cv2.imwrite(A+f's_{n}.png',m);rig[n]=dict(w=m.shape[1],h=m.shape[0],eyes=eyes if eyes is not None else copy.deepcopy(rig[base]['eyes']))
hsv=lambda m:cv2.cvtColor(m[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32)
def back(m,H):o=m.copy();o[...,:3]=cv2.cvtColor(np.clip(H,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR);return o
# happy face of neigh1 onto neigh0 (hands free)
a=I('neigh0');b=I('neigh1');ea=[e['e'] for e in rig['neigh0']['eyes']];eb=[e['e'] for e in rig['neigh1']['eyes']]
dx=(ea[0][0]+ea[1][0]-eb[0][0]-eb[1][0])/2;dy=(ea[0][1]+ea[1][1]-eb[0][1]-eb[1][1])/2
k=(ea[1][0]-ea[0][0])/(eb[1][0]-eb[0][0]);cx=(eb[0][0]+eb[1][0])/2;cy=(eb[0][1]+eb[1][1])/2;k=.98
M=np.float32([[k,0,cx+dx-k*cx],[0,k,cy+dy-k*cy]]);w=cv2.warpAffine(b,M,(a.shape[1],a.shape[0]))
X,Y=cx+dx,cy+dy
np.save('/tmp/M02_w.npy',w);ms=np.zeros(a.shape[:2],np.float32);cv2.fillPoly(ms,[np.int32([(X-112,Y-88),(X+70,Y-88),(X+88,Y-20),(X+92,Y+45),(X+84,Y+110),(X+40,Y+172),(X-20,Y+168),(X-70,Y+140),(X-100,Y+90),(X-112,Y+20)])],1);ms=cv2.GaussianBlur(ms,(0,0),4)[...,None]
o=a.copy();o[...,:3]=(a[...,:3]*(1-ms)+w[...,:3]*ms).astype(np.uint8);E=copy.deepcopy(rig['neigh1']['eyes'])
for e in E:
    e['e'][0]=e['e'][0]*k+M[0,2];e['e'][1]=e['e'][1]*k+M[1,2];e['e'][2]*=k;e['e'][3]*=k;e['p']=[[x*k+M[0,2],y*k+M[1,2]] for x,y in e['p']]
save('happy',o,eyes=E)
def recol(n,out,coat,hair,skin=None):
    m=I(n);H=hsv(m);h,s,v=H[...,0],H[...,1],H[...,2];sk=((h<16)|(h>174))&(s>30)&(s<150)&(v>120);sk&=~((h>12)&(s>80)&(v<215));c=(h>40)&(h<85)&(s>50);y=(h>16)&(h<32)&(s>95)&(v>40);ys=np.arange(m.shape[0])[:,None]
    y&=(ys<m.shape[0]*.34)
    if n=='neigh1':xs=np.arange(m.shape[1])[None];y&=~((xs>m.shape[1]*.43)&(ys>m.shape[0]*.15))
    H[...,0][c]=coat[0];H[...,1][c]*=coat[1];H[...,2][c]*=coat[2];H[...,0][y]=hair[0];H[...,1][y]*=hair[1];H[...,2][y]*=hair[2]
    o=back(m,H)
    if skin is not None:
        q=cv2.GaussianBlur(sk.astype(np.float32),(0,0),1.2)[...,None];o[...,:3]=(o[...,:3]*(1-q)+o[...,:3]*np.array(skin)[::-1]*q).astype(np.uint8)
    save(out,o,n)
    if skin is not None:
        for e in rig[out]['eyes']:
            f=[int(e['lid'][i:i+2],16) for i in(1,3,5)];e['lid']='#%02x%02x%02x'%tuple(int(f[i]*skin[i]) for i in range(3))
for n,s in(('neigh1','bag'),('happy','pay')):
    recol(n,'b'+s,(118,1.0,1.25),(8,.75,.52));recol(n,'c'+s,(2,1.35,1.35),(12,.6,.30),(.66,.55,.50))
# old Ed: grey hair
for n in('jump','cross','shrug','hug'):
    m=I(n);H=hsv(m);h,s,v=H[...,0],H[...,1],H[...,2];ys=np.arange(m.shape[0])[:,None];e=np.array([q['e'][:2] for q in rig[n]['eyes']]).mean(0);xs=np.arange(m.shape[1])[None]
    q=(h<16)&(s>95)&(v>24)&(v<150)&(ys<e[1]+70)&(ys>e[1]-330)&(abs(xs-e[0])<330)
    face=(abs(xs-e[0])<115)&(ys>e[1]+25);q&=~face;q=cv2.morphologyEx(q.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0
    if n=='jump':q&=~((ys>e[1]+20)&(xs<e[0]-215))
    q&=~((ys>e[1]+95))
    H[...,1][q]*=.12;H[...,2][q]=np.clip(H[...,2][q]*1.75+22,0,235);save('old'+n,back(m,H),n)
# box with clay
m=I('ash');H=hsv(m);h,s,v=H[...,0],H[...,1],H[...,2];q=((s<60)&(v>38)&(v<140));q=cv2.morphologyEx(q.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))>0;H[...,0][q]=13;H[...,1][q]=105;H[...,2][q]=np.clip(v[q]*1.15+105,0,225);save('clay',back(m,H),eyes=[])
# sand sack: pale yellow filling
m=I('sack');H=hsv(m);v=H[...,2];ys=np.arange(m.shape[0])[:,None];xs=np.arange(m.shape[1])[None];hh,ww=m.shape[:2];pg=np.zeros((hh,ww),np.uint8);cv2.fillPoly(pg,[np.int32([(x*ww,y*hh) for x,y in((.14,.16),(.2,0),(.8,0),(.88,.15),(.80,.215),(.62,.255),(.5,.268),(.35,.25),(.2,.2))])],1);q=(v>95)&(pg>0);H[...,0][q]=23;H[...,1][q]*=.95;H[...,2][q]=np.clip(v[q]*1.25,0,255);save('sand',back(m,H),eyes=[])
s=json.dumps(rig,default=float);open(R+'/rig.json','w').write(s)
T=[]
for n in('happy','bpay','cpay','bbag','cbag','oldjump','oldcross','oldshrug','clay','sand','truck','oldhug'):
    m=I(n);al=m[...,3:]/255.;t=(m[...,:3]*al+np.array([120,170,90])*(1-al)).astype(np.uint8)
    q=440/max(t.shape[:2]);t=cv2.resize(t,None,fx=q,fy=q,interpolation=cv2.INTER_AREA);z=np.full((450,380,3),(120,170,90),np.uint8);t=t[:,:380];z[:t.shape[0],:t.shape[1]]=t;T.append(z)
cv2.imwrite('/tmp/M02_var.jpg',np.vstack([np.hstack(T[i:i+6]) for i in(0,6)]))
