import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,cv2,sys
torch.set_num_threads(2)
class RDB(nn.Module):
    def __init__(s,nf=64,g=32):
        super().__init__()
        for i in range(5): setattr(s,f'conv{i+1}',nn.Conv2d(nf+i*g,g if i<4 else nf,3,1,1))
    def forward(s,x):
        fs=[x]
        for i in range(5):
            o=getattr(s,f'conv{i+1}')(torch.cat(fs,1))
            if i<4: fs.append(F.leaky_relu(o,.2))
        return o*.2+x
class RRDB(nn.Module):
    def __init__(s):
        super().__init__();s.rdb1=RDB();s.rdb2=RDB();s.rdb3=RDB()
    def forward(s,x):return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class Net(nn.Module):
    def __init__(s,nb=6):
        super().__init__();c=lambda a,b:nn.Conv2d(a,b,3,1,1)
        s.conv_first=c(3,64);s.body=nn.Sequential(*[RRDB() for _ in range(nb)]);s.conv_body=c(64,64);s.conv_up1=c(64,64);s.conv_up2=c(64,64);s.conv_hr=c(64,64);s.conv_last=c(64,3)
    def forward(s,x):
        f=s.conv_first(x);f=f+s.conv_body(s.body(f));l=lambda x:F.leaky_relu(x,.2)
        f=l(s.conv_up1(F.interpolate(f,scale_factor=2)));f=l(s.conv_up2(F.interpolate(f,scale_factor=2)));return s.conv_last(l(s.conv_hr(f)))
class Small(nn.Module):
    def __init__(s,nf=64,nc=16):
        super().__init__();b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc):b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b+=[nn.Conv2d(nf,48,3,1,1)];s.body=nn.ModuleList(b)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return F.pixel_shuffle(o,4)+F.interpolate(x,scale_factor=4)
def load(big):
    n=Net() if big else Small();d=torch.load('RealESRGAN_x4plus_anime_6B.pth' if big else 'realesr-animevideov3.pth',map_location='cpu',weights_only=True);n.load_state_dict(d.get('params_ema',d.get('params')));return n.eval()
@torch.no_grad()
def run(n,im,T=256,P=12):
    h,w=im.shape[:2];o=np.zeros((h*4,w*4,3),np.uint8);x=torch.from_numpy(im[...,::-1].copy()).permute(2,0,1)[None].float()/255;x=F.pad(x,(P,P,P,P),'reflect')
    for y in range(0,h,T):
        for X in range(0,w,T):
            hh=min(T,h-y);ww=min(T,w-X);r=n(x[:,:,y:y+hh+2*P,X:X+ww+2*P])[0,:,P*4:(P+hh)*4,P*4:(P+ww)*4]
            o[y*4:(y+hh)*4,X*4:(X+ww)*4]=(r.clamp(0,1)*255+.5).byte().permute(1,2,0).numpy()[...,::-1]
    return o
