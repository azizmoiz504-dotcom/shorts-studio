"""The pet shop plate as art/store.jpg. The engine skips every art file that starts with 'sh' (it takes them for sheets) and upall.py ran out of memory on it for the same reason, so: other name, and a plain sharp resize instead of the model."""
import cv2,numpy as np,os
R=os.path.dirname(os.path.abspath(__file__));m=cv2.imread(R+'/src/shop.jpg');g=m.max(2)
x1=max(i for i in range(g.shape[1]) if g[:,i].max()>24 and (g[:,i]>12).mean()>.3)+1;y1=max(i for i in range(g.shape[0]) if (g[i]>12).mean()>.3)+1
m=cv2.bilateralFilter(m[:y1-1,:x1-1],5,14,2);w,h=1782,3168;k=max(w/m.shape[1],h/m.shape[0]);r=cv2.resize(m,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4)
b=cv2.GaussianBlur(r,(0,0),2.2);r=cv2.addWeighted(r,1.9,b,-.9,0);y=(r.shape[0]-h)//2;x=(r.shape[1]-w)//2;cv2.imwrite(R+'/art/store.jpg',r[y:y+h,x:x+w],[1,95])
