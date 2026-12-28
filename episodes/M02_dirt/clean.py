"""The living room without any paw prints (art/clean.jpg) + a soft mask of the prints, so film.js can let them appear."""
import cv2,numpy as np,os
R=os.path.dirname(os.path.abspath(__file__));m=cv2.imread(R+'/art/paws.jpg');h,w=m.shape[:2];k=w/1188
g=m.max(2).astype(int)
zone=np.zeros((h,w),np.uint8)
def poly(p):cv2.fillPoly(zone,[(np.array(p)*k).astype(np.int32)],255)
poly([(0,0),(700,0),(700,270),(1130,325),(1130,660),(925,660),(925,770),(545,770),(545,1072),(700,1072),(735,1100),(850,1150),(860,1180),(1060,1250),(1188,1262),(1188,2112),(0,2112)])
no=np.zeros((h,w),np.uint8)
for p in([(184,235),(410,340),(410,430),(398,430),(398,905),(345,912),(345,860),(290,880),(275,925),(200,937),(196,330),(184,330)],[(0,350),(57,370),(57,680),(0,680)],[(80,378),(163,392),(163,558),(80,545)],[(88,590),(160,600),(160,726),(88,712)],[(770,680),(930,680),(930,815),(770,815)],[(560,790),(765,790),(765,1050),(560,1050)]):cv2.fillPoly(no,[(np.array(p)*k).astype(np.int32)],255)
bl=cv2.medianBlur(cv2.resize(m,None,fx=.25,fy=.25),61);bl=cv2.resize(bl,(w,h)).max(2).astype(int)
d=((bl-g)>26).astype(np.uint8)*255;d[(zone==0)|(no>0)]=0
n,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(d,cv2.MORPH_OPEN,np.ones((3,3))))
q=95*k;ok=np.array([i>0 and st[i,2]<q and st[i,3]<q and st[i,4]>12 for i in range(n)]);d=(ok[l]*255).astype(np.uint8)
d=cv2.dilate(d,np.ones((13,13)));sm=cv2.resize(m,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);sd=(cv2.resize(d,(sm.shape[1],sm.shape[0]))>0).astype(np.uint8)
f=cv2.inpaint(sm,sd,5,cv2.INPAINT_TELEA);f=cv2.resize(cv2.GaussianBlur(f,(0,0),3),(w,h),interpolation=cv2.INTER_CUBIC)
a=cv2.GaussianBlur((d>0).astype(np.float32),(0,0),2)[...,None];out=(m*(1-a)+f*a).astype(np.uint8);
u=w/802
def st(x0,y0,x1,y1,dx,dy):   # clone stamp for the last smudges, small-picture coordinates
    global out
    ms=np.zeros((h,w),np.float32);cv2.rectangle(ms,(int(x0*u),int(y0*u)),(int(x1*u),int(y1*u)),1,-1);ms=cv2.GaussianBlur(ms,(0,0),4)[...,None]
    sh=m if dx==dy==0 else cv2.warpAffine(out,np.float32([[1,0,-dx*u],[0,1,-dy*u]]),(w,h),borderMode=cv2.BORDER_REPLICATE);out=(out*(1-ms)+sh*ms).astype(np.uint8)
for q in[(365,165,412,232,60,0),(292,330,318,362,0,-45),(300,380,326,412,0,50),(110,155,123,212,-20,0),(50,250,63,274,0,35),(55,455,112,495,0,0),(222,570,250,612,0,0),(208,582,230,614,0,38),(115,500,131,562,-22,0),(112,466,131,502,0,-85),(112,226,132,284,0,85),(271,425,286,492,17,0),(48,728,76,760,55,-19),(20,745,50,775,75,-26),(60,780,92,806,70,-28),(98,800,128,824,45,-21),(180,690,230,745,-65,24),(228,735,256,758,-45,21),(650,800,701,828,-60,8)]:st(*q)
cv2.imwrite(R+'/art/clean.jpg',out,[1,93]);cv2.imwrite('/tmp/M02_clean.jpg',cv2.resize(np.hstack([m,out]),None,fx=.45,fy=.45))
