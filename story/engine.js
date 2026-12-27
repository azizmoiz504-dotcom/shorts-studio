// The film engine. Coordinates: every background is a 1188x2112 "plate"; cam(c,x,y,zoom,fn) looks at a point of it.
const fs=require('fs'),koffi=require('koffi');const {loadImage}=require('@napi-rs/canvas');const L=require('./lib.js'),{eye}=require('./eye.js');
const {createCanvas,W,H,PI,TAU,clamp,lerp,pr,E,rng,rgba,circ,ell,rr,glow,sin,cos,abs,max,min,pow,floor,exp}=L;
const wf=koffi.load(__dirname+'/warp.so').func('void warp(const uint8_t*, _Out_ uint8_t*, int, int, const float*, int)');
const PW=1188,PH=2112,BS=1080/1188,IM={},PL={};let RIG={};
async function load(ep){RIG=fs.existsSync(ep+'/rig.json')?JSON.parse(fs.readFileSync(ep+'/rig.json')):{};
 for(const f of fs.readdirSync(ep+'/art')){const n=f.replace(/\.\w+$/,'');if(/^sh/.test(n))continue;
  if(/\.(jpg|jpeg)$/.test(f)){const m=await loadImage(ep+'/art/'+f),c=createCanvas(m.width,m.height);c.getContext('2d').drawImage(m,0,0);PL[n]={cv:c,w:m.width,h:m.height};
   }else if(/^s_.*png$/.test(f)){const m=await loadImage(ep+'/art/'+f),w=m.width+160,h=m.height+160,c=createCanvas(w,h);c.getContext('2d').drawImage(m,80,80);IM[n.slice(2)]={cv:c,w,h,px:Buffer.from(c.data()),out:createCanvas(w,h),spr:1}}}}
const tmp={};
function warped(o,hs){if(!hs||!hs.length)return o.cv;const n=o.w*o.h*4,b=tmp[n]||(tmp[n]=Buffer.alloc(n));if(!o.px)o.px=Buffer.from(o.cv.data());if(!o.out)o.out=createCanvas(o.w,o.h);wf(o.px,b,o.w,o.h,new Float32Array(hs.flat()),hs.length);const x=o.out.getContext('2d');if(!o.id)o.id=x.createImageData(o.w,o.h);const d=o.id.data;if(o.spr){for(let i=0;i<n;i+=4){const a=b[i+3];if(!a){d[i+3]=0;continue}const f=a===255?1:255/a;d[i]=b[i]*f;d[i+1]=b[i+1]*f;d[i+2]=b[i+2]*f;d[i+3]=a}}else d.set(b);x.putImageData(o.id,0,0);return o.out}
// pin(x,y,radiusX,radiusY, moveX,moveY,rotate,scaleX,scaleY): a soft hand that grabs part of a picture. Sprite pins use sprite pixels + 80.
const pin=(x,y,rx,ry,dx=0,dy=0,a=0,sx=1,sy=sx)=>[0,x,y,rx,ry,dx,dy,a,sx,sy],wave=(x,y,rx,ry,ax,ay,ph,kx,ky)=>[1,x,y,rx,ry,ax,ay,ph,kx,ky];
// pn: same, but position and size are fractions of the sprite
const pn=(k,fx,fy,frx,fry,dx=0,dy=0,a=0,sx=1,sy=sx)=>{const m=IM[k],w=m.w-160,h=m.h-160;return pin(80+fx*w,80+fy*h,frx*w,fry*h,dx*h,dy*h,a,sx,sy)};
function fw(hs,x,y){let X=x,Y=y,s=1,r=0;for(const h of hs||[]){if(h[0]!==0)continue;const u=x-h[1],v=y-h[2],q=1-u*u/(h[3]*h[3])-v*v/(h[4]*h[4]);if(q<=0)continue;const m=q*q*(3-2*q),a=h[7],ca=cos(a),sa=sin(a),U=(u*h[8])*ca-(v*h[9])*sa+h[5],V=(u*h[8])*sa+(v*h[9])*ca+h[6];X+=m*(U-u);Y+=m*(V-v);s*=1+m*((h[8]+h[9])/2-1);r+=m*a}return[X,Y,s,r]}
const blink=(t,s=0,per=2.7)=>{const q=((t+s)%per+per)%per;return q<.16?sin(q/.16*PI):0};
const bl=(t,...at)=>at.reduce((a,b)=>max(a,t>b&&t<b+.17?sin((t-b)/.17*PI):0),0); // blink exactly at these times
function eyes(c,k,hs,o,flip){const R=RIG[k];if(!R)return;R.eyes.forEach((q,i)=>{const[x,y,rx,ry,dg]=q.e,ro=dg*PI/180,[X,Y,s,r]=fw(hs,x+80,y+80),a=-(ro+r);let[lx,ly]=o.look||[0,0];if(flip)lx=-lx;const sd=R.eyes.length>1?(i?1:-1):1;
 c.save();c.translate(X,Y);c.rotate(ro+r);c.scale(s,s);
 if((q.fill<.965||o.clip)&&!o.wide){c.beginPath();q.p.forEach((p,j)=>{const u=(p[0]-x)*1.035,v=(p[1]-y)*1.035,cx=u*cos(-ro)-v*sin(-ro),cy=u*sin(-ro)+v*cos(-ro);j?c.lineTo(cx,cy):c.moveTo(cx,cy)});c.closePath();c.clip()}
 eye(c,rx+2.5,ry+2.5,{p:.58,line:q.line,...o,look:[lx*cos(a)-ly*sin(a),lx*sin(a)+ly*cos(a)],lid:clamp((o.lid||0)+(o.lids?o.lids[i]:0)),tilt:-sd*(o.tilt||0)*(flip?1:1),lw:o.lw||.15});c.restore()})}
function cam(c,x,y,z,fn,o={}){const t=o.t||0,sh=o.sh||0;x+=sh*sin(t*97);y+=sh*cos(t*83);const hw=594/z,hh=960/(z*BS);x=clamp(x,min(594,hw),max(594,PW-hw));y=clamp(y,min(1056,hh),max(1056,PH-hh));c.save();c.imageSmoothingQuality='high';c.translate(540,960);if(o.r)c.rotate(o.r);c.scale(z*BS,z*BS);c.translate(-x,-y);fn(c);c.restore()}
const plate=(c,k,hs)=>{const m=PL[k];if(hs)hs=hs.map(h=>{const f=m.w/PW;return[h[0],h[1]*f,h[2]*f,h[3]*f,h[4]*f,h[5]*f,h[6]*f,...h.slice(7)]});c.drawImage(warped(m,hs),0,0,PW,PH)};
const key=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const u=(t-k[i-1][0])/(k[i][0]-k[i-1][0]),m=k[i][2];return lerp(k[i-1][1],k[i][1],m==='b'?E.back(u):m==='o'?E.out(u):m==='i'?u*u:m==='l'?u:E.io(u))}return k.at(-1)[1]};
const wob=(t,ev,A=1,f=19,d=4.6)=>ev.reduce((a,b)=>{const[q,s=1]=Array.isArray(b)?b:[b];return t>q?a+s*A*exp(-(t-q)*d)*sin((t-q)*f):a},0); // follow-through after a hit
const sqz=(t,at,A=.2)=>t>at?-A*exp(-(t-at)*9)*cos((t-at)*24):0; // squash on landing
const tint=(c,col,a,op='multiply')=>{if(a<=0)return;c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation=op;c.globalAlpha=a;c.fillStyle=col;c.fillRect(0,0,W,H);c.restore()};
const T1=createCanvas(2400,2400),T2=createCanvas(2400,2400),mixh=(a,b,t)=>L.mix(a,b,t);
// a character standing on (x,y), h tall. shade: soft shadow side | light:{x,y,r,a,col} local light | amb:[colour,amount,rimColour,rimAmount,rimSide] scene light
function spr(c,k,x,y,h,o={}){const m=IM[k];if(!m)throw Error('no sprite '+k);const H0=m.h-160,q=h/H0,sq=o.sq||0,w=m.w,hh=m.h;c.save();c.imageSmoothingQuality='high';c.globalAlpha*=o.a??1;c.translate(x,y);c.rotate(o.rot||0);if(o.skew)c.transform(1,0,o.skew,1,0,0);c.scale(q*(1-sq*.85)*(o.flip?-1:1),q*(1+sq));c.translate(-w/2,-hh+80);const src=warped(m,o.hs);
 if(o.light||o.shade||o.amb||o.fx){const z=T1.getContext('2d');z.globalCompositeOperation='source-over';z.globalAlpha=1;z.clearRect(0,0,w+12,hh+12);z.drawImage(src,0,0);z.globalCompositeOperation='source-atop';
  if(o.shade){const g=z.createLinearGradient(80,80,w-60,hh*.8),d=o.shadeCol||'#3a1430';g.addColorStop(0,rgba(d,o.flip?o.shade:0));g.addColorStop(.5,rgba(d,0));g.addColorStop(1,rgba(d,o.flip?0:o.shade));z.fillStyle=g;z.fillRect(0,0,w,hh)}
  if(o.light){const l=o.light,g=z.createRadialGradient(l.x*w,l.y*hh,0,l.x*w,l.y*hh,(l.r||.6)*hh);g.addColorStop(0,rgba(l.col||'#ffd98a',l.a));g.addColorStop(1,rgba(l.col||'#ffd98a',0));z.fillStyle=g;z.fillRect(0,0,w,hh)}
  if(o.amb){const[col,a,rc,ra,dx]=o.amb;z.globalCompositeOperation='multiply';z.fillStyle=rgba(col,1);z.globalAlpha=a;z.fillRect(0,0,w,hh);z.globalAlpha=1;z.globalCompositeOperation='destination-in';z.drawImage(src,0,0);z.globalCompositeOperation='source-atop';
   if(ra){const R=T2.getContext('2d'),e=13/max(.35,q);R.globalCompositeOperation='source-over';R.clearRect(0,0,w+12,hh+12);R.drawImage(src,0,0);R.globalCompositeOperation='source-in';R.fillStyle=rc;R.fillRect(0,0,w,hh);R.globalCompositeOperation='destination-out';R.drawImage(src,(o.flip?-1:1)*dx*e,e*.55);z.globalAlpha=ra;z.drawImage(T2,0,0,w,hh,0,0,w,hh);z.globalAlpha=1}}
  if(o.fx)o.fx(z,w,hh);z.globalCompositeOperation='source-over';c.drawImage(T1,0,0,w,hh,0,0,w,hh)}else c.drawImage(src,0,0);
 if(o.eyes){const e={...o.eyes};if(o.amb&&o.amb[1]>.02)e.white=mixh(e.white||'#fff1da',o.amb[0],min(.45,o.amb[1]*.6));eyes(c,k,o.hs,e,o.flip)}if(o.over)o.over(c,w,hh);c.restore()}
const shadow=(c,x,y,w,col='#1a0f2e',a=.4,k=.16)=>{c.save();c.filter='blur(9px)';ell(c,x,y,w,w*k,0,rgba(col,a));c.restore()};
module.exports={...L,L,eye,load,IM,PL,RIG:()=>RIG,warped,pin,pn,wave,fw,blink,bl,eyes,cam,plate,spr,shadow,key,wob,sqz,tint,PW,PH,BS};
