// ONE EYE, always drawn here, never by the picture generator. White is painted only where the lids leave it open, the pupil can
// never leave the white, blinks are quick and full (no half-closed drunk look: lid .26-.68 only).
// o: look:[x,y] -1..1 | lid 0..1 | low 0..1 bottom lid (smile/squint) | p pupil size .35-.75 | wide 0..1 fear | tilt anger(+)/worry(-) | line lash colour | lash 1 | white
const {clamp,lerp,TAU}=require('./lib.js');const {sin,cos,abs,max,min,hypot,sqrt}=Math;const cream='#fff1da',navy='#1b1244',C={d:'#5b2440'};
function eye(c,rx,ry,o){let L0=clamp(o.lid||0,0,1);L0=L0>.68?1:L0<.26?0:L0;const lid=L0,low=max(clamp(o.low||0,0,.9),clamp((lid-.55)/.42)*.62),til=o.tilt||0,W=1+.13*(o.wide||0);rx*=W;ry*=W*1.02;
 const up=x=>lerp(-ry*1.12,ry*.24,lid)+til*x*(1-lid*.6)-(.30*(1-lid)-.34*lid)*ry*(1-(x/rx)**2)*(lid>.02?1:0),lo=x=>lerp(ry*1.2,ry*.1,low)-low*.34*ry*(1-(x/rx)**2);
 if(o.ring&&lid<.97){c.fillStyle=o.ring;c.beginPath();c.ellipse(0,0,rx*1.13,ry*1.11,0,0,TAU);c.fill()}
 const N=18;if(lid<.97){c.save();c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.clip();c.beginPath();for(let i=0;i<=N;i++){const x=lerp(-rx*1.1,rx*1.1,i/N);i?c.lineTo(x,up(x)):c.moveTo(x,up(x))}for(let i=N;i>=0;i--){const x=lerp(-rx*1.1,rx*1.1,i/N);c.lineTo(x,max(up(x),lo(x)))}c.closePath();c.clip();
  c.fillStyle=o.white||cream;c.fillRect(-rx*1.2,-ry*1.2,rx*2.4,ry*2.4);const R=min(rx,ry)*(o.p??.58),l=hypot(...(o.look||[0,0])),k=l>1?1/l:1,px=(o.look?.[0]||0)*k*(rx-R*.72),py=(o.look?.[1]||0)*k*(ry-R*.72);
  c.fillStyle=o.pc||navy;c.beginPath();c.arc(px,py,R,0,TAU);c.fill();c.fillStyle=o.pg||'rgba(86,70,170,.55)';c.beginPath();c.ellipse(px,py+R*.42,R*.6,R*.38,0,0,TAU);c.fill();c.fillStyle=cream;c.beginPath();c.arc(px-R*.34,py-R*.38,R*.31,0,TAU);c.fill();c.globalAlpha=.8;c.beginPath();c.arc(px+R*.36,py+R*.34,R*.13,0,TAU);c.fill();c.globalAlpha=1;
  c.strokeStyle='rgba(120,50,90,.20)';c.lineWidth=ry*.26;c.beginPath();for(let i=0;i<=N;i++){const x=lerp(-rx*1.1,rx*1.1,i/N),y=lid>.02?up(x):-sqrt(max(0,1-(x/rx)**2))*ry;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.restore()}
 // lash line rides on the lid edge
 if(lid>.02||o.lash){c.strokeStyle=o.line||C.d;c.lineWidth=(o.lw||.13)*rx*(lid>.9?1.25:1);c.lineCap='round';c.lineJoin='round';c.beginPath();let st=0;for(let i=0;i<=30;i++){const x=lerp(-rx,rx,i/30),e=sqrt(max(0,1-(x/rx)**2))*ry,y=up(x);if(lid<=.02||y<-e){if(o.lash&&lid<=.12&&abs(x)<rx*.8){st?c.lineTo(x,-e):c.moveTo(x,-e);st=1}}else if(y<=e+ry*.05||lid>.9){if(lid<=.9||abs(x)<rx*.86){st?c.lineTo(x,y):c.moveTo(x,y);st=1}}}c.stroke()}
 if(low>.05&&lid<.9){c.strokeStyle=o.lowline||o.line||C.d;c.lineWidth=(o.lw||.13)*rx*.75;c.lineCap='round';c.beginPath();let st=0;for(let i=0;i<=30;i++){const x=lerp(-rx,rx,i/30),e=sqrt(max(0,1-(x/rx)**2))*ry,y=lo(x);if(y<e&&y>up(x)){st?c.lineTo(x,y):c.moveTo(x,y);st=1}}c.stroke()}}
module.exports={eye};
