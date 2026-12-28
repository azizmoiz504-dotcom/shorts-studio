"""Run once after upall, before cut.py: the book is GREEN everywhere (Julia's and the boy's too) and the wallet is empty."""
import cv2,numpy as np,os,shutil
A=os.path.dirname(os.path.abspath(__file__))+'/art/'
for n in('shB','shC'):
    if not os.path.exists(A+n+'_orig.png'):shutil.copy(A+n+'.png',A+n+'_orig.png')
B=cv2.imread(A+'shB_orig.png');m=np.zeros(B.shape[:2],np.uint8)
for p in([(630,618),(722,592),(746,603),(752,718),(660,746),(640,738)],[(962,448),(1090,452),(1094,560),(1108,640),(1104,700),(962,700)]):cv2.fillPoly(m,[np.array(p)*4],1)
h,s,v=cv2.split(cv2.cvtColor(B,cv2.COLOR_BGR2HSV));k=(m>0)&(h<18)&(s>95)&(v>38)&(v<178);w=cv2.GaussianBlur(k.astype(np.float32),(0,0),1.2)[...,None]
G=np.clip(B*np.array([1.15,1.38,.37],np.float32),0,255);cv2.imwrite(A+'shB.png',(B*(1-w)+G*w).astype(np.uint8))
C=cv2.imread(A+'shC_orig.png');q=lambda p:(np.array(p)*4).astype(np.int32)
back=[(101,120),(130,113),(165,117.6),(215,127),(270,143),(312,160),(338,178)];frontE=[(337,197),(310,186),(276,172),(242,158),(222,151),(196,148),(165,142),(130,131)]
hh,ss,vv=cv2.split(cv2.cvtColor(C,cv2.COLOR_BGR2HSV));bill=np.zeros(C.shape[:2],np.uint8);cv2.fillPoly(bill,[q([(108,121),(165,117),(326,86),(343,196)]+[(x,y+1) for x,y in frontE[1:]])],1)
gr=cv2.dilate(((hh>35)&(hh<85)&(ss>50)).astype(np.uint8),np.ones((25,25)))&bill
C[gr>0]=(255,0,255);cv2.fillPoly(C,[q(back+frontE)],(24,38,74),cv2.LINE_AA);cv2.polylines(C,[q(back)],False,(12,16,26),13,cv2.LINE_AA);cv2.polylines(C,[q(frontE)],False,(12,16,26),11,cv2.LINE_AA)
cv2.imwrite(A+'shC.png',C)
# last green sliver on the wallet; the holes in the wicker chairs were half pink: dark brown shade instead
D=C[300:900,150:1650];hs=cv2.cvtColor(D,cv2.COLOR_BGR2HSV);g=cv2.dilate(((hs[...,0]>32)&(hs[...,0]<90)&(hs[...,1]>45)).astype(np.uint8),np.ones((9,9)));D[g>0]=(24,38,74);cv2.imwrite(A+'shC.png',C)
if not os.path.exists(A+'shA_orig.png'):shutil.copy(A+'shA.png',A+'shA_orig.png')
Z=cv2.imread(A+'shA_orig.png')
for p in([(345,662),(392,622),(396,700),(345,732)],[(914,650),(975,690),(975,738),(914,722)]):
    m=np.zeros(Z.shape[:2],np.uint8);cv2.fillPoly(m,[np.array(p)*4],1);f=Z.astype(int);ex=np.minimum(f[...,0],f[...,2])-f[...,1];Z[(m>0)&(ex>8)]=(22,38,62)
cv2.imwrite(A+'shA.png',Z)
