// cast.js - the blocky toy people of the HUSS stories. See CONTRACT.md. Original designs.
// Every joint is ONE merged mesh: colour + roughness/metalness live in vertex attributes, so one shared material draws everybody.
import * as T from 'three';
import {mergeGeometries,mergeVertices,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {rb as rb0,mesh,clamp,lerp} from './util.js';
// triangle budget: small roundings get fewer segments
let LOD=0; // 1 while the townspeople are built (lighter)
const rb=(w,h,d,r=.12,seg=3)=>rb0(w,h,d,r,r<=.085||LOD&&r<.205?1:LOD?2:r<.24?2:Math.min(seg,r<.3?3:4));

// ---------- one toy material for all ----------
const toyMat=(o={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,...o});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 rm; varying vec2 vRM;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=rm;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRM;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vRM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRM.y;');
  };m.customProgramCacheKey=()=>'husstoy';return m};
const TOY=toyMat();
const VEIL=new T.MeshStandardMaterial({color:'#ffffff',roughness:.7,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false});
const SK=[.5,0],CL=[.62,0],PL=[.34,0],HA=[.42,0],ST=[.27,.72],GO=[.24,.8],DK=[.5,.3];
const GOLD='#ffc233',SILVER='#bcc7d8',STEEL='#8f9bb0';

// ---------- shape helpers ----------
const taper=(g,top,bot=1,topD=top,botD=bot)=>{g=g.clone();g.computeBoundingBox();const {min,max}=g.boundingBox,p=g.attributes.position;
  for(let i=0;i<p.count;i++){const k=(p.getY(i)-min.y)/(max.y-min.y);p.setX(i,p.getX(i)*lerp(bot,top,k));p.setZ(i,p.getZ(i)*lerp(botD,topD,k))}return g};
const smoothG=(pos,idx)=>{for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
const sup=(a,n)=>{const c=Math.cos(a),s=Math.sin(a);return[Math.sign(c)*Math.abs(c)**(2/n),Math.sign(s)*Math.abs(s)**(2/n)]};
const at=(a,k)=>{if(typeof a==='number')return a;const f=k*(a.length-1),i=Math.min(a.length-2,f|0);return lerp(a[i],a[i+1],f-i)};
// tapered soft-square tube along a curve: hair locks, moustache, plume, beard
function sweep(pts,w,h,{seg=9,ring=10,up=[0,1,0],n=2.8}={}){
  const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),U=new T.Vector3(...up),pos=[],idx=[],R=seg+3;
  for(let i=0;i<R;i++){const cap=i===0||i===R-1,k=i===0?0:i===R-1?1:(i-1)/seg,p=c.getPoint(k),t=c.getTangent(k),s=new T.Vector3().crossVectors(t,U).normalize(),u=new T.Vector3().crossVectors(s,t);
    const e=cap?.55:1,W=at(w,k)/2*e,H=at(h,k)/2*e;if(cap)p.addScaledVector(t,(i?1:-1)*Math.min(at(w,k),at(h,k))*.22);
    for(let j=0;j<ring;j++){const[a,b]=sup(j/ring*Math.PI*2+Math.PI/ring,n);pos.push(p.x+s.x*W*a+u.x*H*b,p.y+s.y*W*a+u.y*H*b,p.z+s.z*W*a+u.z*H*b)}}
  for(let i=0;i<R-1;i++)for(let j=0;j<ring;j++){const a=i*ring+j,b=i*ring+(j+1)%ring;idx.push(a,b,a+ring,b,b+ring,a+ring)}
  for(const e of[0,R-1]){const o=pos.length/3;let x=0,y=0,z=0;for(let j=0;j<ring;j++){x+=pos[(e*ring+j)*3];y+=pos[(e*ring+j)*3+1];z+=pos[(e*ring+j)*3+2]}pos.push(x/ring,y/ring,z/ring);
    for(let j=0;j<ring;j++){const a=e*ring+j,b=e*ring+(j+1)%ring;e?idx.push(a,b,o):idx.push(b,a,o)}}
  return smoothG(pos,idx)}
// hollow soft-square bell (skirt, robe, hood). rows: [halfW,halfD,y] from top to bottom
function bell(rows,{th=.06,ring=36,folds=0,amp=.05,n=3,from=0,to=1,k0=0}={}){
  const pos=[],idx=[],L=rows.length,open=from>0||to<1,cols=open?ring+1:ring,all=[...rows.map((r,i)=>[r[0],r[1],r[2],i/(L-1)]),...rows.map((r,i)=>[r[0]-th,r[1]-th,r[2]+(i===L-1?.01:0),i/(L-1)]).filter((r,i)=>open||i===0||i===L-1||(L>3&&i===L>>1)).reverse()];
  for(const[w,d,y,kk]of all)for(let j=0;j<cols;j++){const f=lerp(from,to,j/ring),a=f*Math.PI*2-Math.PI/2,[c,s]=sup(a,n),m=1+amp*lerp(k0,1,kk)*Math.cos(folds*f*Math.PI*2);pos.push(c*w*m,y,-s*d*m)}
  const M=all.length;for(let i=0;i<(open?M:M);i++)for(let j=0;j<(open?ring:cols);j++){if(!open&&i===M-1&&false)continue;const i2=(i+1)%M,a=i*cols+j,b=i*cols+(j+1)%cols,c=i2*cols+j,e=i2*cols+(j+1)%cols;idx.push(a,b,c,b,e,c)}
  if(open)for(const e of[0,1]){const o=pos.length/3,j=e?cols-1:0;for(let i=0;i<M;i++)for(let q=0;q<3;q++)pos.push(pos[(i*cols+j)*3+q]);
    for(let i=0;i<L-1;i++){const a=o+i,b=o+i+1,c=o+M-1-i,d=c-1;e?idx.push(a,c,b,b,c,d):idx.push(c,a,b,c,b,d)}}
  return smoothG(pos,idx)}
const ball=(x,y,z,a=16,b=11)=>new T.SphereGeometry(1,LOD?Math.min(a,8):a,LOD?Math.min(b,6):b).scale(x,y,z);
const cyl=(r1,r2,h,n=20)=>new T.CylinderGeometry(r1,r2,h,n);
const rrect=(w,h,r,S=T.Shape,cy=0)=>{const s=new S(),x=-w/2,y=cy-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const ext=(s,depth,b=.03,cs=5)=>new T.ExtrudeGeometry(s,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:cs}).translate(0,0,-depth/2);
const frame=(w,h,r,w2,h2,r2,cy2,depth,b)=>{const s=rrect(w,h,r);s.holes.push(rrect(w2,h2,r2,T.Path,cy2));return toCreasedNormals(ext(s,depth,b,6),.7)};
const starG=(R,d)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?R*.48:R;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return ext(s,d,.03,1)};
const heartG=(r,d)=>{const s=new T.Shape();s.moveTo(0,-r);s.bezierCurveTo(-r*1.7,r*.1,-r*.9,r*1.25,0,r*.45);s.bezierCurveTo(r*.9,r*1.25,r*1.7,r*.1,0,-r);return ext(s,d,.02,8)};
// U shaped band wrapped round the front of the helmet (visor), centred on y=0
const uband=(h)=>{const o=1,i=.905,s=new T.Shape();s.moveTo(-o,-.14);s.lineTo(-o,.55);s.quadraticCurveTo(-o,.93,-.6,.97);s.quadraticCurveTo(0,1.1,.6,.97);s.quadraticCurveTo(o,.93,o,.55);s.lineTo(o,-.14);s.lineTo(i,-.14);s.lineTo(i,.5);s.quadraticCurveTo(i,.86,.56,.89);s.quadraticCurveTo(0,1,-.56,.89);s.quadraticCurveTo(-i,.86,-i,.5);s.lineTo(-i,-.14);s.closePath();
  return toCreasedNormals(ext(s,h-.05,.025,8),.7).rotateX(Math.PI/2)};
// cloth sheet hanging from y=0, thick, flared, with folds
const sheet=(w0,w1,h,back,folds=5,amp=.05)=>{let g=new T.BoxGeometry(1,1,1,16,8,1);g.deleteAttribute('uv');const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=.5-p.getY(i),z=p.getZ(i);p.setXYZ(i,x*lerp(w0,w1,k**.8),-k*h,z*.07-back*k**1.4-Math.cos(x*Math.PI*2*folds/2)*amp*k+x*x*.5*(1-k*.4))}
  g.computeVertexNormals();return g};

// ---------- face ----------
const HW=1.5,HH=1.42,HD=1.36,HR=.34,FS=1.33,FC=.71,N=512; // head box, face decal size and centre
const headZ=(x,y)=>{const dx=Math.max(Math.abs(x)-(HW/2-HR),0),dy=Math.max(Math.abs(y-HH/2)-(HH/2-HR),0);return HD/2-HR+Math.sqrt(Math.max(HR*HR-dx*dx-dy*dy,.0))};
const decalG=(()=>{let g;return()=>{if(g)return g;const n=20,pos=[],nor=[],uv=[],idx=[];
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=(i/n-.5)*FS,y=FC+(j/n-.5)*FS,z=headZ(x,y),dx=Math.sign(x)*Math.max(Math.abs(x)-(HW/2-HR),0),yy=y-HH/2,dy=Math.sign(yy)*Math.max(Math.abs(yy)-(HH/2-HR),0),v=new T.Vector3(dx,dy,Math.sqrt(Math.max(HR*HR-dx*dx-dy*dy,1e-4))).normalize();
    pos.push(x+v.x*.008,y+v.y*.008,z+v.z*.008);nor.push(v.x,v.y,v.z);uv.push(i/n,j/n)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;idx.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}
  g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}})();
const shade=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
function makeFace(st,def){
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const D={mouth:0,smile:0,skew:0,blink:0,gazeX:0,gazeY:0,brow:0,tears:0,blush:0,eyes:'normal',...def};let S={},key='';
  const s={skin:'#f2c096',iris:'#6b3f22',ink:'#2a1a1c',brow:'#4a2c1c',browW:15,lash:0,eyeX:112,eyeY:262,ew:47,eh:62,my:382,lip:null,wrinkle:0,freckles:0,md:84,...st};
  const line=(w,c,f)=>{g.beginPath();f();g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round';g.stroke()};
  const eye=(sx)=>{const x=256+sx*s.eyeX,y=s.eyeY,wide=S.eyes==='wide',w=s.ew*(wide?1.14:1),h=s.eh*(wide?1.16:1);
    if(S.eyes==='happy'){line(15,s.ink,()=>{g.moveTo(x-w*.92,y+16);g.quadraticCurveTo(x,y-54,x+w*.92,y+16)});if(s.lash)lashes(x+sx*w*.9,y+8,sx);return}
    if(S.eyes==='closed'||S.blink>.9){line(14,s.ink,()=>{g.moveTo(x-w*.9,y+6);g.quadraticCurveTo(x,y+42,x+w*.9,y+6)});if(s.lash)lashes(x+sx*w*.9,y+8,sx);return}
    // upper lid height at the outer and inner corner (0 = top of the eye, 1 = bottom)
    const base=Math.max(S.eyes==='flat'?.36:0,S.blink*.92),ang=Math.max(0,-S.brow)*.34,sad=Math.max(0,S.brow)*.16*(wide?0:1),li=base+ang,lo=base+sad+ang*.25;
    g.save();g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.clip();
    g.fillStyle='#fff';g.fillRect(x-w,y-h,2*w,2*h);const sh=g.createLinearGradient(0,y-h,0,y);sh.addColorStop(0,'rgba(90,80,130,.35)');sh.addColorStop(1,'rgba(90,80,130,0)');g.fillStyle=sh;g.fillRect(x-w,y-h,2*w,h);
    const iw=s.ew*(wide?.58:.74),ih=s.eh*(wide?.56:.74),ix=x+S.gazeX*(w-iw)*1.15,iy=y+S.gazeY*(h-ih)*-1.1+(S.eyes==='flat'?6:3);
    g.fillStyle=s.ink;g.beginPath();g.ellipse(ix,iy,iw,ih,0,0,7);g.fill();
    const gr=g.createLinearGradient(0,iy-ih,0,iy+ih);gr.addColorStop(0,shade(s.iris,.35));gr.addColorStop(.55,s.iris);gr.addColorStop(1,shade(s.iris,2.2));g.fillStyle=gr;g.beginPath();g.ellipse(ix,iy,iw*.88,ih*.9,0,0,7);g.fill();
    g.fillStyle='#120b10';g.beginPath();g.ellipse(ix,iy-2,iw*.52,ih*.55,0,0,7);g.fill();
    const ty=y-h,yo=ty+2*h*lo,yi=ty+2*h*li,xo=x+sx*(w+4),xi=x-sx*(w+4),hy=Math.max(iy-ih*.38,(yo+yi)/2+17);
    g.fillStyle='#fff';g.beginPath();g.ellipse(ix+iw*.3,hy,iw*.33,ih*.27,0,0,7);g.fill();g.globalAlpha=.75;g.beginPath();g.arc(ix-iw*.36,iy+ih*.45,iw*.15,0,7);g.fill();g.globalAlpha=1;
    if(li>.01||lo>.01){g.fillStyle=shade(s.skin,.86);g.beginPath();g.moveTo(xo,ty-9);g.lineTo(xo,yo);g.lineTo(xi,yi);g.lineTo(xi,ty-9);g.fill();}
    g.restore();
    const chord=yy=>{const q=clamp((yy-y)/h,-1,1);return w*Math.sqrt(1-q*q)};
    if(li>.05||lo>.05){const a=chord(yo),b=chord(yi);line(12,s.ink,()=>{g.moveTo(x+sx*(a+2),yo);g.lineTo(x-sx*(b+2),yi)});if(s.lash)lashes(x+sx*(a+1),yo,sx)}
    else{line(12,s.ink,()=>g.ellipse(x,y,w,h,0,Math.PI*1.06,Math.PI*1.94));if(s.lash)lashes(x+sx*w*.9,y-h*.36,sx)}
    line(4,shade(s.skin,.62),()=>g.ellipse(x,y,w,h,0,.12*Math.PI,.88*Math.PI))};
  const lashes=(x,y,sx)=>{for(const[a,l]of[[-.95,25],[-.42,28],[.1,22]])line(9,s.ink,()=>{g.moveTo(x-sx*3,y);g.quadraticCurveTo(x+sx*l*.6*Math.cos(a),y+l*.5*Math.sin(a)+3,x+sx*l*Math.cos(a),y+l*Math.sin(a))})};
  const draw=()=>{g.clearRect(0,0,N,N);
    if(S.blush>.01)for(const sx of[-1,1]){const x=256+sx*(s.eyeX+42),y=s.eyeY+78,gr=g.createRadialGradient(x,y,4,x,y,46);gr.addColorStop(0,`rgba(255,82,110,${.75*S.blush})`);gr.addColorStop(.55,`rgba(255,82,110,${.5*S.blush})`);gr.addColorStop(1,'rgba(255,82,110,0)');g.fillStyle=gr;g.save();g.translate(0,y);g.scale(1,.68);g.translate(0,-y);g.fillRect(x-50,y-50,100,100);g.restore()}
    if(s.wrinkle)for(const sx of[-1,1])line(5,shade(s.skin,.62),()=>{const x=256+sx*s.eyeX;g.moveTo(x-34,s.eyeY+78);g.quadraticCurveTo(x,s.eyeY+92,x+34,s.eyeY+78)});
    if(s.freckles){g.fillStyle=shade(s.skin,.5);for(const sx of[-1,1])for(const[u,v]of[[-52,70],[-30,82],[-10,72],[12,86],[-40,96]]){g.beginPath();g.arc(256+sx*(s.eyeX+u),s.eyeY+v,4.6,0,7);g.fill()}}
    eye(-1);eye(1);
    if(s.browW)for(const sx of[-1,1]){const b=S.brow,up=S.eyes==='wide'?16:0,by=s.eyeY-s.eh-26-Math.max(0,b)*12-up+(S.eyes==='flat'?8:0),x=256+sx*s.eyeX,yi=by+(b<0?-b*30:-b*20),yo=by+(b<0?b*6:b*16);
      line(s.browW,s.brow,()=>{g.moveTo(x-sx*42,yi);g.quadraticCurveTo(x+sx*4,(yi+yo)/2-10,x+sx*46,yo)})}
    // mouth
    const m=S.mouth,q=S.smile,W=40+26*Math.abs(q)*(1-.25*m)-(m>.3&&q<.2?6:0),y=s.my,cyL=y-q*17+S.skew*10,cyR=y-q*17-S.skew*16,mid=y+q*20*(1-m*.6),lip=s.lip;
    if(m<.06){if(lip)line(17,lip,()=>{g.moveTo(256-W,cyL);g.quadraticCurveTo(256,mid*2-(cyL+cyR)/2,256+W,cyR)});line(lip?7:12,lip?shade(lip,.35):s.ink,()=>{g.moveTo(256-W,cyL);g.quadraticCurveTo(256,mid*2-(cyL+cyR)/2,256+W,cyR)})}
    else{const bot=mid+14+m*s.md,p=()=>{g.moveTo(256-W,cyL);g.quadraticCurveTo(256,mid*2-(cyL+cyR)/2-(q<=.2?m*34:0),256+W,cyR);g.bezierCurveTo(256+W*1.02,bot,256+W*.45,bot+6,256,bot+6);g.bezierCurveTo(256-W*.45,bot+6,256-W*1.02,bot,256-W,cyL)};
      g.save();g.beginPath();p();g.fillStyle='#5a1220';g.fill();g.clip();g.fillStyle='#ff6f7d';g.beginPath();g.ellipse(256,bot+6,W*.72,8+m*30,0,0,7);g.fill();
      if(q>-.3){g.fillStyle='#fff';g.beginPath();g.moveTo(256-W,cyL-30);g.lineTo(256-W,cyL+6);g.quadraticCurveTo(256,mid*2-(cyL+cyR)/2+10+m*20-(q<=.2?m*34:0),256+W,cyR+6);g.lineTo(256+W,cyR-30);g.fill()}g.restore();line(lip?12:9,lip??s.ink,p)}
    if(S.tears>.01)for(const sx of[-1,1]){const x=256+sx*(s.eyeX+8),y0=s.eyeY+s.eh*.72,L=S.tears*150,w=9+6*S.tears,y1=y0+L;g.beginPath();g.moveTo(x-w*.6,y0);g.lineTo(x-w*.8,y1);g.arc(x,y1,w+3,Math.PI*.85,Math.PI*.15,true);g.lineTo(x+w*.6,y0);g.closePath();g.fillStyle='#6cc8ff';g.fill();g.lineWidth=3;g.strokeStyle='#3b9be6';g.stroke();g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(x-4,y1-2,3.5,7,0,0,7);g.fill()}
    tex.needsUpdate=true};
  const api={tex,state:()=>({...S}),onset:null,set(o={}){const n={...S};for(const k in o)if(k in D)n[k]=o[k];const kk=Object.values(n).map(v=>typeof v==='number'?Math.round(v*50)/50:v).join();S=n;if(kk!==key){key=kk;draw();api.onset?.(S)}},reset(){api.set(D)}};
  S={...D};api.reset();return api}

// ---------- body builder ----------
const J=['hips','torso','head','armL','armR','foreL','foreR','handL','handR','legL','legR','shinL','shinR'];
function body(o){
  const d={legH:1.6,legW:.7,legX:.375,tW:1.55,tH:1.8,tD:.92,aW:.48,up:.85,fo:.83,tTop:1,tBot:.94,lean:.07,skin:'#f2c096',top:'#4c8',sleeve:null,cuff:null,pants:'#456',shoe:'#3a2a24',sole:'#241a18',hand:null,fore:null,headS:1,shoulderDrop:.27,...o};
  d.sleeve??=d.top;d.hand??=d.skin;d.fore??=d.sleeve;d.cuff??=shade(d.fore,.75);
  const c={d},parts={},root=c.root=new T.Group();
  const jt=c.jt=(name,parent,x=0,y=0,z=0)=>{const g=c[name]=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);parts[name]=[];return g};
  const aX=d.tW/2+d.aW/2-.02,sY=d.tH-d.shoulderDrop,h=d.legH/2;
  jt('hips',root,0,d.legH);jt('torso',c.hips);jt('head',c.torso,0,d.tH-.03);
  for(const[s,k]of[['L',1],['R',-1]]){jt('arm'+s,c.torso,k*aX,sY);jt('fore'+s,c['arm'+s],0,-d.up);jt('hand'+s,c['fore'+s],0,-d.fo);jt('leg'+s,c.hips,k*d.legX);jt('shin'+s,c['leg'+s],0,-h);c['arm'+s].rotation.z=k*d.lean}
  // P(joint, geometry, colour, [x,y,z], surface, [rx,ry,rz])
  const P=c.P=(j,g,col,p=[0,0,0],m=CL,r=[0,0,0])=>{g=g.index?g.toNonIndexed():g.clone();for(const a in g.attributes)if(a!=='position'&&a!=='normal')g.deleteAttribute(a);g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(1,1,1)));
    const n=g.attributes.position.count,k=new T.Color(col),C=new Float32Array(n*3),R=new Float32Array(n*2);for(let i=0;i<n;i++){C.set([k.r,k.g,k.b],i*3);R.set(m,i*2)}g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('rm',new T.BufferAttribute(R,2));parts[j].push(g);return c};
  c.LR=(j,f)=>{for(const[s,k]of[['L',1],['R',-1]])f(j+s,k)};
  // base figure
  P('torso',taper(rb(d.tW,d.tH+.06,d.tD,.24,4),d.tTop,d.tBot),d.top,[0,d.tH/2,0],d.topM??CL);
  P('hips',rb(d.tW*d.tBot*.985,.5,d.tD*Math.min(.97,d.tBot+.04),.2,3),d.pants,[0,.06,0]);
  P('head',rb(HW,HH,HD,HR,5),d.skin,[0,HH/2,0],SK);P('head',cyl(.34,.36,.3,14),shade(d.skin,.85),[0,-.03,0],SK);
  c.LR('arm',(j,k)=>P(j,rb(d.aW,d.up+.36,d.aW+.04,.2,3),d.sleeve,[0,-d.up/2+.06,0],d.topM??CL));
  c.LR('fore',(j,k)=>{P(j,rb(d.aW*.94,d.fo+.1,d.aW*.98,.17,3),d.fore,[0,-d.fo/2+.12,0],d.fore===d.skin?SK:CL);if(d.cuff)P(j,rb(d.aW*1.1,.17,d.aW*1.14,.07,2),d.cuff,[0,-d.fo+.3,0])});
  const H=d.handS??1;c.LR('hand',(j,k)=>{P(j,rb(.48*H,.46*H,.54*H,.17*H,3),d.hand,[0,-.02,0],SK);P(j,rb(.19*H,.3*H,.2*H,.09,2),d.hand,[-k*.1*H,.06*H,.3*H],SK,[-.35,0,0])});
  c.LR('leg',(j,k)=>P(j,rb(d.legW,h+.36,d.legW*1.02,.2,3),d.pants,[0,-h/2+.02,0]));
  c.LR('shin',(j,k)=>{P(j,rb(d.legW*.94,h+.1,d.legW*.96,.17,3),d.shin??d.pants,[0,-h/2+.1,0]);P(j,rb(d.legW*1.05,.36,d.legW*1.45,.15,3),d.shoe,[0,-h+.22,.12],PL);P(j,rb(d.legW*1.09,.12,d.legW*1.5,.05,1),d.sole,[0,-h+.06,.12])});
  if(d.ears!==false)for(const k of[-1,1])P('head',rb(.2,.32,.26,.09,2),shade(d.skin,.93),[k*.77,.64,-.02],SK);
  c.finish=(faceStyle={},faceDef={})=>{
    for(const n in parts)if(parts[n].length){let g=mergeGeometries(parts[n]);g=mergeVertices(g,1e-4);if(n==='head'&&d.headS!==1)g.scale(d.headS,d.headS,d.headS);const m=mesh(g,TOY,0,0,0,c[n]);m.name=n+'Mesh'}
    c.face=makeFace({skin:d.skin,...faceStyle},faceDef);
    const fm=new T.Mesh(decalG(),new T.MeshStandardMaterial({map:c.face.tex,transparent:true,depthWrite:false,roughness:.32,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));fm.receiveShadow=true;fm.scale.setScalar(d.headS);fm.renderOrder=1;fm.name='faceMesh';c.head.add(fm);c.faceMesh=fm;
    c.extra?.();
    const rest=[];root.traverse(o=>rest.push([o,o.position.clone(),o.rotation.clone(),o.scale.clone(),o.visible]));
    c.reset=()=>{for(const[o,p,r,s,v]of rest){o.position.copy(p);o.rotation.copy(r);o.scale.copy(s);o.visible=v}c.face.reset();c.setTear?.(0)};
    c.hipY=d.legH;c.armLen=d.up+d.fo+.24*H;
    // helpers: absolute poses, k = 0..1 blends in from rest. Call after reset().
    c.lift=(k=1,shrug=.28)=>{c.LR('arm',(j,s)=>{c[j].rotation.set(-Math.PI*k,0,s*lerp(d.lean,d.liftOut??.13,k));c[j].position.y=sY+shrug*k});c.LR('fore',j=>c[j].rotation.x=-.9*Math.sin(Math.PI*clamp(k)))};
    c.sit=(k=1,seatY=null)=>{c.LR('leg',(j,s)=>c[j].rotation.set(-Math.PI/2*k,s*.1*k,0));c.LR('shin',j=>c[j].rotation.x=Math.PI/2*k);c.hips.position.y=lerp(d.legH,(seatY===null?h+.02:seatY+d.legW/2),k);
      if(c.skirt){c.skirt.scale.set(1,lerp(1,.6,k),lerp(1,1.35,k));c.skirt.position.z=.42*k;c.skirt.rotation.x=-.12*k}if(c.cape)c.cape.rotation.x=-.12*k;if(c.cape)c.cape.scale.y=lerp(1,.62,k)};
    c.walk=(ph,a=1)=>{const s=Math.sin(ph),q=Math.cos(ph),L=c.skirt?.4:.62;c.legL.rotation.x=-s*L*a;c.legR.rotation.x=s*L*a;c.shinL.rotation.x=Math.max(0,q)*.85*a+.06*a;c.shinR.rotation.x=Math.max(0,-q)*.85*a+.06*a;
      c.armL.rotation.x=s*.6*a;c.armR.rotation.x=-s*.6*a;c.foreL.rotation.x=c.foreR.rotation.x=-.3*a;c.hips.position.y=d.legH-(1-Math.cos(s*L*a))*h*1.2+.0;c.torso.rotation.y=s*.09*a;if(c.skirt){c.skirt.rotation.z=q*.03*a;c.skirt.rotation.x=0}if(c.cape)c.cape.rotation.x=.14*a+.05*a*Math.sin(ph*2)};
    c.tris=0;c.meshes=0;root.traverse(o=>{if(o.isMesh){c.meshes++;c.tris+=(o.geometry.index??o.geometry.attributes.position).count/3}});
    delete c.P;delete c.jt;return c};
  return c}
/** Freeze a character in its current pose: a Group with 2 meshes (body, face) for big crowds. Its face texture stays live. */
export function bake(c){c.root.updateMatrixWorld(true);const inv=c.root.matrixWorld.clone().invert(),gs=[];let ok=o=>{while(o){if(!o.visible)return false;if(o===c.root)return true;o=o.parent}return true};
  c.root.traverse(o=>{if(o.isMesh&&o.material===TOY&&ok(o)){const g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));gs.push(g)}});
  const G=new T.Group();mesh(mergeGeometries(gs),TOY,0,0,0,G);const f=new T.Mesh(c.faceMesh.geometry,c.faceMesh.material);new T.Matrix4().multiplyMatrices(inv,c.faceMesh.matrixWorld).decompose(f.position,f.quaternion,f.scale);f.receiveShadow=true;f.renderOrder=1;G.add(f);return G}

// ---------- shared pieces ----------
const crownOn=(P,j,y,R,h,n,{gem='#e8304a',z=0,tilt=0,m=GO}={})=>{P(j,bell([[R,R,.0],[R*1.02,R*1.02,-h*.42]],{th:.07,ring:28,n:2}),GOLD,[0,y+h*.42,z],m,[tilt,0,0]);
  P(j,new T.TorusGeometry(R,.045,6,28).rotateX(Math.PI/2),GOLD,[0,y+.02,z],m,[tilt,0,0]);
  for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2-Math.PI/2+Math.PI/n,x=Math.cos(a)*R*.98,zz=-Math.sin(a)*R*.98;P(j,new T.ConeGeometry(R*Math.PI/n*.86,h*.72,10).scale(1,1,.42).rotateY(a+Math.PI/2).translate(x,y+h*.7,z+zz),GOLD,[0,0,0],m);P(j,ball(.062,.062,.062,8,6),gem,[x,y+h*1.07,z+zz],PL);
    P(j,ball(.06,.06,.06,8,6),i%2?gem:'#4aa8ff',[x*1.03,y+h*.22,z+zz*1.03],PL)}};
const cap=(P,c,{h=.5,y=1.24,grow=.14,z=-.03}={})=>P('head',rb(HW+grow,h,HD+grow,Math.min(.3,h/2.02),4),c,[0,y,z],HA);
const backHair=(P,c,{h=1.0,y=.86,d=.42,w=HW+.14}={})=>P('head',rb(w,h,d,.18,3),c,[0,y,-.55],HA);
const sides=(P,c,h=.5,y=1.0,z=-.12,d=.8)=>{for(const k of[-1,1])P('head',rb(.17,h,d,.08,2),c,[k*.77,y,z],HA)};
const stache=(P,c,y,w=.52,t=.2,droop=.12)=>{for(const k of[-1,1])P('head',sweep([[k*.03,y+.03,.72],[k*w*.5,y+.02,.76],[k*w,y-droop,.68],[k*(w+.1),y-droop+.1,.64]],[t*1.1,t*1.15,t*.7,.05],[t,t*1.1,t*.8,.05],{up:[0,0,1],seg:8}),c,[0,0,0],HA)};
const nose=(P,s,y=.56,r=.12)=>P('head',ball(r,r*.86,r,12,9),shade(s,.95),[0,y,.72],SK);
const beard=(P,c,{w=1.36,h=.75,y=.02,z=.42,rows=5}={})=>{P('head',taper(rb(w,h,.5,.2,3),1.0,.72,1,.85),c,[0,y-.06,z],HA);P('head',taper(rb(1.6,.46,.86,.17,3),1,.9),c,[0,.1,.3],HA);for(const k of[-1,1])P('head',rb(.14,.62,.26,.06,2),c,[k*.745,.52,.2],HA);
  for(let i=0;i<rows;i++){const x=(i-(rows-1)/2)/((rows-1)/2),L=h*(.62-.2*x*x);P('head',sweep([[x*w*.4,y+h*.18,z+.27],[x*w*.36,y-h*.2,z+.33],[x*w*.24,y-h*.45-L*.35,z+.2]],[.3,.3,.1],[.16,.2,.08],{up:[0,0,1],seg:6,ring:8}),i%2?shade(c,.95):c,[0,0,0],HA)}};
const belt=(P,c,d,col,{y=.1,b=GOLD,h=.2,w=1.03}={})=>{P('torso',rb(d.tW*d.tBot*w,h,d.tD*(w+.04),.07,2),col,[0,y,0],PL);if(b)P('torso',frame(.34,.28,.05,.2,.14,.02,0,.05,.015),b,[0,y,d.tD*(w+.04)/2+.02],GO)};
const buttons=(P,z,ys,c=GOLD,x=0)=>{for(const y of ys)P('torso',ball(.055,.055,.035,8,6),c,[x,y,z],GO)};

// ---------- the cast ----------
function knight(){
  const c=body({tW:1.72,tH:1.8,tD:.96,aW:.5,top:STEEL,topM:ST,pants:'#4b566b',shin:SILVER,shoe:SILVER,sole:STEEL,hand:'#6d7890',fore:SILVER,cuff:null,ears:false,liftOut:.17,skin:'#f0a36c'}),{P,LR,d}=c,BL='#2b62e0',BD='#1c47b0';
  // tabard
  P('torso',taper(rb(1.36,1.78,1.06,.2,3),.94,1.02),BL,[0,.88,0],CL);P('torso',starG(.36,.07),GOLD,[0,1.06,.545],GO);
  for(const k of[-1,1])P('torso',rb(.07,1.36,.05,.02,1),GOLD,[k*.56,.86,.52],GO);
  P('torso',rb(1.82,.22,1.12,.08,2),'#6b3d22',[0,.16,0],PL);P('torso',frame(.4,.32,.06,.22,.16,.03,0,.07,.02),GOLD,[0,.16,.58],GO);
  P('torso',bell([[.5,.48,.12],[.62,.56,-.06]],{th:.12,ring:24,n:3}),SILVER,[0,1.8,0],ST);
  for(const k of[-1,1]){P('hips',rb(1.3,.56,.12,.055,2),BL,[0,-.2,k*.52],CL,[-k*.1,0,0]);P('hips',rb(1.32,.09,.14,.04,1),GOLD,[0,-.45,k*.545],GO,[-k*.1,0,0]);P('hips',rb(.2,.4,.72,.08,2),SILVER,[k*.82,-.1,0],ST,[0,0,k*.12])}
  LR('arm',(j,k)=>{P(j,rb(.74,.5,.82,.23,3),SILVER,[k*.05,.08,0],ST);P(j,rb(.68,.3,.76,.13,2),STEEL,[k*.05,-.2,0],ST);P(j,rb(.755,.09,.835,.04,1),GOLD,[k*.05,-.09,0],GO);P(j,rb(.52,.3,.56,.1,2),STEEL,[0,-.82,0],ST)});
  LR('fore',(j,k)=>{P(j,rb(.6,.26,.64,.1,2),SILVER,[0,-.56,0],ST);P(j,rb(.62,.07,.66,.03,1),GOLD,[0,-.45,0],GO);P(j,ball(.2,.2,.16,10,8),SILVER,[0,0,-.24],ST)});
  LR('hand',(j,k)=>{for(const z of[-.15,0,.15])P(j,rb(.09,.2,.13,.04,1),SILVER,[k*.23,-.06,z],ST)});
  LR('leg',(j,k)=>P(j,rb(.64,.42,.2,.1,2),SILVER,[0,-.42,.3],ST));
  LR('shin',(j,k)=>{P(j,rb(.6,.34,.26,.12,2),SILVER,[0,0,.28],ST);P(j,ball(.1,.1,.06,8,6),GOLD,[0,.0,.42],GO);P(j,rb(.7,.07,.72,.03,1),GOLD,[0,-.4,0],GO)});
  // helmet
  P('head',rb(1.76,1.66,1.44,.44,5),SILVER,[0,.8,-.2],ST);
  P('head',frame(1.7,1.6,.36,1.26,1.0,.24,-.12,.58,.03),SILVER,[0,.8,.46],ST);
  P('head',frame(1.31,1.05,.25,1.22,.96,.22,0,.05,.018),GOLD,[0,.68,.79],GO);
  P('head',rb(.17,.12,1.5,.05,2),GOLD,[0,1.6,-.16],GO);P('head',rb(.17,.42,.12,.05,2),GOLD,[0,1.45,.76],GO);
  P('head',rb(1.8,.14,1.72,.06,2),STEEL,[0,.03,-.02],ST);
  c.jt('plume',c.head,0,1.56,-.6);
  for(const[x,s]of[[0,1],[-.15,.82],[.15,.82]])P('plume',sweep([[x*.5,-.08,.05],[x,.36*s,-.1],[x*1.5,.48*s,-.48],[x*1.9,.16*s,-.82],[x*1.9,-.36*s,-.92]],[.16,.3,.36,.3,.1],[.16,.32,.36,.3,.1],{up:[1,0,0],seg:10}),x?'#d11f35':'#f0394b',[0,0,0],CL);
  P('plume',cyl(.13,.16,.22,12),GOLD,[0,-.02,.03],GO,[-.3,0,0]);
  // visor: eyes sit in the slit when it is closed
  c.jt('visor',c.head,0,.67,0);const V='visor';
  P(V,uband(.34),SILVER,[0,.35,0],ST);P(V,uband(.58),SILVER,[0,-.33,0],ST);P(V,uband(.07).scale(1.012,1,1.012),GOLD,[0,-.025,0],GO);P(V,uband(.07).scale(1.012,1,1.012),GOLD,[0,.18,0],GO);
  for(const k of[-1,1]){P(V,rb(.1,.7,.5,.045,2),SILVER,[k*.955,.05,.1],ST);P(V,cyl(.17,.17,.12,16).rotateZ(Math.PI/2),GOLD,[k*1.0,0,0],GO);
    for(let i=0;i<3;i++)for(let q=0;q<2;q++)P(V,cyl(.036,.036,.05,10).rotateX(Math.PI/2),'#1c2230',[k*(.22+i*.15),-.26-q*.15,1.045-(.22+i*.15)**2*.18],DK)}
  P(V,rb(.1,.5,.1,.04,2),SILVER,[0,-.33,1.02],ST);
  c.visorOpen=c.visor.rotation.x=-1.6;
  c.extra=()=>{const tm=new T.MeshStandardMaterial({color:'#62c4ff',roughness:.06,emissive:'#1f7fe0',emissiveIntensity:.45});const g=c.tearG=new T.Group();g.position.set(.32,.05,1.03);g.rotation.x=.05;c.visor.add(g);
    const trail=mesh(rb(.1,1,.07,.035,2).clone().translate(0,-.5,0),tm,0,0,0,g),drop=mesh(sweep([[0,.2,0],[0,.08,0],[0,-.03,0],[0,-.1,0]],[.03,.13,.21,.14],[.03,.12,.17,.12],{up:[0,0,1],seg:7,ring:12,n:2}),tm,0,0,.02,g);
    c.setTear=t=>{t=clamp(t);g.visible=t>.01;const L=.03+t*.62;trail.scale.y=L;trail.scale.x=.7+.3*t;drop.position.y=-L+.06;drop.scale.setScalar(.6+.4*Math.min(1,t*2));drop.position.z=.02};c.setTear(0)};
  return c.finish({iris:'#5a3a24',brow:'#5b371f',browW:16,my:366,md:66},{eyes:'flat'})}

function princess(){
  const LA='#a98be6',LD='#8464cc',CR='#fff1d6',H='#7d3f1f',H2='#93502a',SV='#e4e9f4';
  const c=body({tW:1.28,tD:.8,aW:.4,tBot:.8,legW:.5,legX:.27,handS:.84,top:LA,sleeve:CR,fore:CR,cuff:LD,skin:'#f5b084',pants:LA,shin:CR,shoe:LD,sole:'#5d4499',ears:true,shoulderDrop:.25}),{P,LR}=c;
  // lavender bodice with a cream front, laced; gold star pendant (same star as the knight's tabard)
  P('torso',taper(rb(.62,1.4,.1,.05,2),1.12,.55),CR,[0,.8,.37]);for(let i=0;i<3;i++)P('torso',rb(.34+i*.06,.05,.05,.02,1),LD,[0,.42+i*.24,.425]);
  P('torso',rb(1.14,.17,.8,.07,2),LD,[0,.1,0]);P('torso',starG(.1,.03),GOLD,[0,.1,.42],GO);
  P('torso',rb(1.2,.14,.86,.06,2),CR,[0,1.72,0]);P('torso',rb(.03,.24,.03,.012,1),GOLD,[-.07,1.55,.44],GO,[0,0,.45]);P('torso',rb(.03,.24,.03,.012,1),GOLD,[.07,1.55,.44],GO,[0,0,-.45]);P('torso',starG(.075,.03),GOLD,[0,1.4,.45],GO);
  LR('arm',(j,k)=>{P(j,rb(.46,.12,.5,.05,1),LA,[0,.12,0])});
  // gown with gold stars
  c.jt('skirt',c.hips,0,.08,0);const rows=[[.5,.36,.06],[.64,.48,-.1],[.8,.64,-.42],[.92,.78,-.78],[1.02,.89,-1.1]];
  P('skirt',bell(rows,{ring:48,n:2.5}),LA);P('skirt',bell([[1.0,.87,-1.0],[1.05,.92,-1.17]],{ring:48,n:2.5,th:.1}),CR);P('skirt',bell([[.985,.855,-.95],[1.02,.89,-1.0]],{ring:48,n:2.5,th:.05}),GOLD,[0,0,0],GO);
  for(const[f,y,r]of[[-.95,-.72,.1],[-.42,-.5,.075],[.05,-.74,.12],[.5,-.46,.07],[1.0,-.7,.1],[1.55,-.52,.08],[-1.55,-.5,.08],[2.1,-.74,.1],[-2.1,-.74,.1],[2.7,-.5,.08],[-2.7,-.55,.08],[.0,-.3,.06],[3.14,-.8,.11]]){
    let q=1;while(q<4&&rows[q][2]>y)q++;const k=(y-rows[q-1][2])/(rows[q][2]-rows[q-1][2]),w=lerp(rows[q-1][0],rows[q][0],k),d=lerp(rows[q-1][1],rows[q][1],k),pt=a=>{const[u,v]=sup(a,2.5);return[u*w,v*d]},A=Math.PI/2-f,[x,z]=pt(A),[x1,z1]=pt(A-.04),[x2,z2]=pt(A+.04);
    P('skirt',starG(r,.02).rotateX(-.36).rotateY(Math.atan2(-(z1-z2),x1-x2)),GOLD,[x,y,z],GO)}
  // chestnut hair, soft side parting, one thick braid over the shoulder
  cap(P,H,{h:.5,y:1.25,grow:.16});P('head',rb(1.68,1.2,.46,.2,3),H,[0,.76,-.54],HA);sides(P,H,.72,.9,-.12,.62);
  P('head',sweep([[-.42,1.46,.56],[-.05,1.38,.74],[.38,1.22,.76],[.74,.98,.6],[.86,.62,.42],[.86,.36,.36]],[.2,.32,.34,.3,.26,.16],[.26,.36,.36,.32,.28,.16],{up:[0,0,1],seg:11}),H2,[0,0,0],HA);
  P('head',sweep([[-.36,1.46,.58],[-.58,1.3,.7],[-.78,1.02,.58],[-.86,.6,.4],[-.84,.2,.34],[-.78,-.02,.36]],[.2,.28,.28,.24,.2,.06],[.26,.32,.32,.26,.22,.06],{up:[0,0,1],seg:10}),H,[0,0,0],HA);
  c.jt('braid',c.head,.8,.42,.12);
  for(let i=0;i<6;i++)for(const k of[-1,1]){const t=i+(k>0?.5:0),r=.215-.013*t;P('braid',ball(r,r*.86,r*.95,11,8),(i+(k>0))%2?H:H2,[.05+k*.085+Math.min(t,2)*.02,-.04-t*.215,.06+Math.min(t,3)*.125],HA,[0,0,k*.6])}
  P('braid',ball(.14,.08,.14,10,6),LD,[.09,-1.32,.44]);P('braid',ball(.13,.19,.12,10,8),H2,[.09,-1.48,.44],HA);
  const flower=(j,x,y,z,ry,rx=0,r=.075)=>{for(let i=0;i<5;i++){const a=i*1.2566;P(j,ball(r*.72,r*.72,r*.4,7,5).translate(Math.cos(a)*r,Math.sin(a)*r,0).rotateX(rx).rotateY(ry),'#ffffff',[x,y,z])}P(j,ball(r*.5,r*.5,r*.5,7,5).translate(0,0,r*.3).rotateX(rx).rotateY(ry),'#ffd24a',[x,y,z])};
  flower('head',.86,1.02,.62,.8,-.2,.09);flower('head',.99,.76,.42,1.1,0,.07);flower('head',.66,1.24,.8,.45,-.35,.065);flower('braid',.12,-.32,.42,.2);flower('braid',.12,-.82,.62,.15,0,.065);
  // slim silver tiara
  const arc=[];for(let i=0;i<9;i++){const a=(i/8-.5)*2.7;arc.push([Math.sin(a)*.76,1.54-.12*Math.abs(i/4-1)**2,Math.cos(a)*.62-.02])}
  P('head',sweep(arc,.06,.09,{seg:20,ring:6}),SV,[0,0,0],ST);for(const[a,h]of[[0,.24],[-.42,.15],[.42,.15],[-.8,.1],[.8,.1]])P('head',new T.ConeGeometry(.075,h,8).scale(1,1,.45).rotateY(a),SV,[Math.sin(a)*.76,1.56+h/2-Math.abs(a)*.05,Math.cos(a)*.62-.02],ST);P('head',starG(.075,.03),GOLD,[0,1.6,.67],GO);
  c.extra=()=>{c.veil=new T.Group();c.veil.position.set(0,1.4,-.35);const m=mesh(sheet(1.5,2.5,3.6,.75,7,.09),VEIL,0,0,-.5,c.veil);m.castShadow=false;c.head.add(c.veil);c.veil.visible=false};
  return c.finish({iris:'#8a7a2c',brow:'#6a3418',browW:12,lash:1,lip:'#c9566a',freckles:1,eh:62,my:384},{smile:.35,blush:.5})}

function prince(){
  const W='#fdfbff',PU='#7a35c9',H='#ffc94a',H2='#f6bb38';
  const c=body({tW:1.52,top:W,sleeve:W,fore:W,cuff:PU,pants:PU,shin:W,shoe:'#5a2399',sole:'#371060',hand:'#ffffff',skin:'#f5ae80',tBot:.88}),{P,LR,d}=c;
  P('torso',taper(rb(.5,1.5,.1,.04,2),1.35,.7),PU,[0,.98,.43],CL);for(const k of[-1,1])P('torso',rb(.06,1.44,.08,.03,1),GOLD,[k*.26,.98,.47],GO,[0,0,-k*.055]);buttons(P,.49,[.55,.85,1.15,1.45]);
  P('torso',rb(1.42,.2,.98,.08,2),GOLD,[0,.12,0],GO);P('torso',bell([[.5,.44,.2],[.52,.46,-.04]],{th:.08,ring:24}),PU,[0,1.72,0]);
  P('torso',rb(.24,1.75,.06,.03,1),GOLD,[.05,.95,.52],CL,[0,0,.62]);
  LR('arm',(j,k)=>{P(j,rb(.66,.16,.68,.07,2),GOLD,[k*.05,.2,0],GO);for(let i=0;i<5;i++)P(j,rb(.09,.2,.09,.03,1),'#ffd24a',[k*.3,.08,-.24+i*.12],GO)});LR('fore',j=>P(j,rb(.56,.06,.58,.02,1),GOLD,[0,-.44,0],GO));
  LR('shin',j=>P(j,rb(.7,.1,.72,.04,1),GOLD,[0,.02,0],GO));P('hips',rb(1.4,.3,.94,.1,2),W,[0,-.04,0]);
  c.jt('cape',c.torso,0,1.8,-.52);P('cape',sheet(1.62,2.3,2.75,.55,6,.07),PU);P('cape',sheet(1.52,2.18,2.68,.55,6,.07),'#ffd24a',[0,0,.03]);
  for(const k of[-1,1])P('torso',ball(.12,.12,.08,12,8),GOLD,[k*.6,1.66,.42],GO);
  // the perfect swoop
  cap(P,H2,{h:.46,y:1.26,grow:.13});backHair(P,H2,{h:.9,y:.92,d:.4});sides(P,H2,.52,1.0,-.18,.7);
  for(const[i,z,s]of[[0,.4,1],[1,-.02,1.0],[2,-.42,.9]])P('head',sweep([[.72,1.24,z+.1],[.5,1.62*s,z+.12],[.05,1.86*s,z+.1],[-.45,1.76*s,z+.06],[-.76,1.36*s,z+.04],[-.8,1.12,z+.02]],[.4,.52,.56,.54,.44,.2],[.24,.5,.62,.54,.34,.12],{up:[0,0,1],seg:15,ring:12}),i%2?H2:H,[0,0,0],HA);
  P('head',sweep([[.74,1.16,.56],[.5,1.4,.7],[.05,1.52,.76],[-.42,1.42,.72],[-.76,1.14,.58],[-.82,.94,.5]],[.2,.3,.36,.34,.26,.06],[.2,.4,.52,.46,.32,.06],{up:[0,0,1],seg:14}),H2,[0,0,0],HA);
  P('head',sweep([[.66,1.3,.6],[.36,1.56,.72],[-.1,1.68,.76],[-.52,1.55,.7],[-.86,1.22,.56],[-.98,1.3,.5]],[.2,.3,.36,.34,.24,.05],[.2,.36,.46,.4,.26,.05],{up:[0,0,1],seg:14}),H,[0,0,0],HA);
  return c.finish({iris:'#3aa36b',brow:'#c58a22',browW:14},{eyes:'flat',smile:.5,skew:.8,brow:.15})}

function king(){
  const R='#a81d3a',NV='#2d4a9e',ND='#22387c',FU='#fff6e2',c=body({tW:1.95,tD:1.2,tTop:.86,aW:.54,top:NV,sleeve:R,fore:R,cuff:null,pants:ND,shin:'#f4ecd8',shoe:'#5a2d6e',skin:'#ee9c6e',legX:.42,ears:true}),{P,LR}=c,W='#f3f1ec';
  P('torso',ball(1.04,.86,.92,24,16),NV,[0,.68,.28]);
  // gold sash belt with a royal star medallion, gold lacing
  P('torso',bell([[1.05,.93,.12],[1.065,.945,0],[1.05,.93,-.12]],{th:.12,ring:36,n:2}),GOLD,[0,.5,.27],GO);P('torso',cyl(.24,.24,.1,24).rotateX(Math.PI/2),'#8c1a33',[0,.5,1.2],PL);P('torso',starG(.17,.05),GOLD,[0,.5,1.27],GO);
  P('torso',ball(.07,.07,.05,10,8),GOLD,[0,.95,1.15],GO);P('torso',ball(.07,.07,.05,10,8),GOLD,[0,1.2,1.01],GO);
  P('torso',bell([[.72,.5,.28],[1.03,.66,.06],[1.08,.7,-.2]],{th:.14,ring:30}),FU,[0,1.66,0]);
  for(const[x,z,y]of[[-.78,.6,1.58],[.78,.6,1.58],[.5,.7,1.68],[-.5,.7,1.68],[-1.05,.3,1.56],[1.05,.3,1.56],[-1.04,-.2,1.6],[1.04,-.2,1.6],[-.5,-.7,1.58],[.5,-.7,1.58],[0,-.7,1.68]])P('torso',rb(.08,.13,.08,.03,1),'#2a2024',[x,y,z]);
  const op={from:.16,to:.84,ring:32,n:3};
  P('torso',bell([[.99,.62,1.55],[1.05,.72,.9],[1.12,.84,.1]],{...op,th:.1}),R);
  c.jt('skirt',c.hips,0,.1,0);P('skirt',bell([[1.1,.82,.12],[1.17,.93,-.45],[1.24,1.05,-1.14]],{...op,th:.1}),R);P('skirt',bell([[1.25,1.06,-1.08],[1.27,1.08,-1.3]],{...op,th:.14}),GOLD,[0,0,0],GO);
  LR('arm',(j,k)=>P(j,rb(.64,.4,.7,.19,3),R,[k*.02,.05,0]));LR('fore',j=>{P(j,rb(.68,.3,.72,.13,2),R,[0,-.46,0]);P(j,rb(.71,.1,.75,.045,1),GOLD,[0,-.58,0],GO)});LR('shin',j=>P(j,rb(.3,.16,.1,.04,1),GOLD,[0,-.56,.58],GO));
  backHair(P,W,{h:1.05,y:.68,d:.4,w:1.64});sides(P,W,.62,.86,-.2,.62);
  for(const k of[-1,1])for(let i=0;i<2;i++)P('head',ball(.17,.17,.3,12,8),W,[k*.8,.42-i*.26,-.38-i*.05],HA);
  beard(P,W,{w:1.38,h:.72,y:-.02,z:.42});stache(P,W,.5,.5,.24,.12);nose(P,'#ea8a60',.62,.14);
  // big soft-square crown that hugs the head
  P('head',bell([[.84,.77,.3],[.82,.75,.15],[.83,.76,-.02]],{th:.09,ring:40,n:4.5}),GOLD,[0,1.2,-.02],GO);P('head',bell([[.86,.79,.03],[.86,.79,-.05]],{th:.06,ring:40,n:4.5}),GOLD,[0,1.2,-.02],GO);
  P('head',ball(.74,.38,.67,18,10),'#8c1a33',[0,1.42,-.02]);
  for(let i=0;i<10;i++){const a=(i+.5)/10*Math.PI*2+Math.PI/2+Math.PI/10,[u,v]=sup(a,4.5),x=u*.8,z=v*.73-.02,big=i%2;P('head',new T.ConeGeometry(.2,big?.42:.3,10).scale(1,1,.4).rotateY(Math.abs(u)>.98?Math.PI/2:Math.abs(v)>.98?0:Math.atan2(u,v)),GOLD,[x,1.47+(big?.2:.14),z],GO);P('head',ball(.065,.065,.065,8,6),big?'#e8304a':'#3f9bff',[x,1.47+(big?.43:.31),z],PL)}
  P('head',starG(.13,.05),'#ffe9a8',[0,1.36,.76],GO);for(const k of[-1,1])P('head',ball(.075,.075,.05,10,8),'#3f9bff',[k*.42,1.35,.75],PL);
  return c.finish({iris:'#3d6ea8',brow:'#e9e4da',browW:22,my:404,eyeY:250,eh:54,ew:43},{smile:.4,blush:.3})}

function baker(){
  const c=body({tW:1.72,tD:1.08,top:'#f4f0e6',sleeve:'#f4f0e6',fore:'#eb9a66',cuff:'#ffffff',pants:'#8a7560',shoe:'#5a3826',skin:'#eb9a66'}),{P,LR,d}=c,H='#5a2f1a';
  P('torso',ball(.84,.76,.66,20,14),'#f4f0e6',[0,.66,.06]);P('torso',rb(1.24,1.44,.34,.13,3),'#2f9c94',[0,.74,.62],CL,[-.04,0,0]);P('hips',rb(1.3,.8,.16,.07,2),'#2f9c94',[0,-.26,.66],CL,[-.06,0,0]);P('torso',rb(.66,.36,.1,.05,2),'#23807a',[0,.5,.79]);P('torso',rb(.7,.07,.12,.03,1),'#ffd9a8',[0,.67,.79]);
  P('torso',rb(1.74,.12,1.3,.05,1),'#23807a',[0,.22,.08]);for(const k of[-1,1])P('torso',rb(.14,.6,1.14,.05,1),'#23807a',[k*.5,1.56,.02]);
  P('torso',sweep([[-.42,1.76,.32],[0,1.62,.58],[.42,1.76,.32]],[.2,.26,.2],[.16,.2,.16],{seg:8}),'#e8743b');P('torso',rb(.18,.3,.12,.05,1),'#e8743b',[0,1.44,.6],CL,[0,0,.15]);
  sides(P,H,.5,.85,-.2,.55);backHair(P,H,{h:.7,y:.8,d:.36});
  P('head',rb(1.56,.42,1.44,.14,3),'#ffffff',[0,1.36,-.02]);
  for(let i=0;i<7;i++){const a=i/7*6.283;P('head',ball(.42,.36,.42,12,9),i%2?'#fbfaf6':'#ffffff',[Math.cos(a)*.52,1.86,Math.sin(a)*.5-.02])}P('head',ball(.6,.42,.6,14,10),'#ffffff',[0,2.02,-.02]);
  stache(P,H,.47,.48,.23,-.02);nose(P,'#e88655',.6,.14);
  return c.finish({iris:'#5a3a20',brow:H,browW:19,my:414,eyeY:240,eh:54,ew:43},{smile:.6,blush:.4})}

function neighbor(){
  const c=body({tW:1.6,top:'#3fae6a',pants:'#8a5a34',shoe:'#4a2d1c',skin:'#c97c48',cuff:'#2f8a51'}),{P,d}=c,H='#2e1c14';
  P('torso',taper(rb(1.36,1.5,1.0,.18,3),.94,1),'#a8683a',[0,.86,0]);P('torso',rb(.42,1.45,.08,.03,1),'#f4ead2',[0,.92,.48]);buttons(P,.53,[.6,.9,1.2],'#6b3d22');belt(P,c,d,'#4a2d1c',{y:.14});
  cap(P,H,{h:.44,y:1.27});backHair(P,H,{h:.85,y:.92,d:.38});sides(P,H,.62,.95,-.1,.6);
  for(let i=0;i<5;i++)P('head',rb(.36,.4,.36,.13,2),i%2?'#3a251b':H,[-.6+i*.3,1.34+.04*(i%2),.58],HA,[.25,0,(i-2)*-.12]);for(let i=0;i<4;i++)P('head',rb(.42,.32,.7,.13,2),i%2?H:'#3a251b',[-.52+i*.35,1.52,-.05],HA,[0,0,(1.5-i)*.14]);
  beard(P,H,{w:1.34,h:.42,y:.04,z:.42,rows:6});stache(P,H,.47,.3,.13,.1);nose(P,'#bd6e3c',.56,.11);
  return c.finish({iris:'#5a3a20',brow:H,browW:18,my:404},{smile:.5})}

function wife(){
  const c=body({tW:1.3,tD:.86,tBot:.86,aW:.4,legW:.5,legX:.27,handS:.86,top:'#ffb52e',sleeve:'#ffffff',fore:'#b96f40',cuff:'#ffffff',skin:'#b96f40',pants:'#ffb52e',shin:'#b96f40',shoe:'#7a3a20',ears:true,shoulderDrop:.25}),{P,LR}=c,H='#7a2f1c',H2='#94402a';
  P('torso',rb(1.16,.18,.86,.07,2),'#d8453e',[0,.1,0]);P('torso',bell([[.5,.42,.06],[.66,.47,-.12]],{th:.08,ring:22}),'#fff',[0,1.74,0]);P('torso',rb(.6,1.1,.08,.03,1),'#ffe2a0',[0,.75,.4]);
  LR('arm',(j,k)=>P(j,ball(.32,.32,.34,14,10),'#fff',[0,-.05,0]));
  c.jt('skirt',c.hips,0,.08,0);P('skirt',bell([[.54,.4,.06],[.7,.52,-.1],[.84,.68,-.5],[.96,.82,-1.05]],{folds:9,amp:.05,ring:45,n:2.6}),'#ffb52e');P('skirt',bell([[.95,.81,-.94],[.99,.85,-1.1]],{k0:.9,folds:9,amp:.05,ring:45,n:2.6,th:.09}),'#d8453e');P('skirt',rb(.86,.76,.12,.05,2),'#fff6e4',[0,-.4,.63],CL,[-.3,0,0]);
  cap(P,H,{h:.48,y:1.26,grow:.16});P('head',rb(1.66,.95,.46,.2,3),H,[0,.86,-.54],HA);P('head',ball(.4,.38,.36,16,12),H2,[0,1.72,-.3],HA);P('head',new T.TorusGeometry(.3,.07,7,18).rotateX(Math.PI/2),'#d8453e',[0,1.5,-.28],CL);
  P('head',sweep([[-.2,1.42,.6],[.12,1.32,.74],[.48,1.18,.7],[.8,.92,.5],[.84,.6,.42]],[.2,.3,.3,.24,.1],[.3,.34,.32,.26,.1],{up:[0,0,1]}),H2,[0,0,0],HA);P('head',sweep([[-.14,1.42,.62],[-.42,1.3,.72],[-.72,1.08,.6],[-.84,.7,.42]],[.2,.28,.26,.1],[.28,.32,.28,.1],{up:[0,0,1]}),H,[0,0,0],HA);
  for(const k of[-1,1])P('head',ball(.08,.08,.08,8,6),GOLD,[k*.86,.44,.02],GO);
  return c.finish({iris:'#3f7a3a',brow:'#6a2a18',browW:12,lash:1,lip:'#c23b45'},{smile:.5,blush:.3})}

function grandpa(){
  const c=body({tW:1.36,tD:.84,tH:1.6,aW:.4,legH:1.4,legW:.56,legX:.32,top:'#8c7bb8',cuff:'#6f5f9c',pants:'#6a6358',shoe:'#8a4a3a',skin:'#eeab80',handS:.92}),{P,d}=c,W='#f6f6f2';
  P('torso',rb(1.0,1.36,.92,.18,3),'#c9a55e',[0,.8,0]);buttons(P,.48,[.5,.76,1.02],'#6b4a22');P('torso',bell([[.44,.38,.1],[.62,.46,-.12]],{th:.12,ring:22,folds:7,amp:.04}),'#d8574a',[0,1.6,0]);P('torso',rb(.24,.62,.12,.05,2),'#d8574a',[.24,1.2,.5],CL,[0,0,.1]);
  for(const k of[-1,1]){for(let i=0;i<3;i++)P('head',ball(.2,.2,.24,12,9),W,[k*.76,.62+i*.24,-.26-i*.04],HA);P('head',ball(.17,.17,.2,10,8),W,[k*.74,.5,-.02],HA)}P('head',rb(1.4,.72,.32,.15,3),W,[0,.72,-.6],HA);
  beard(P,W,{w:1.05,h:1.0,y:-.16,z:.46,rows:3});stache(P,W,.44,.46,.2,.16);nose(P,'#e8946a',.6,.16);
  // tiny round glasses
  for(const k of[-1,1])P('head',new T.TorusGeometry(.2,.022,6,22),GOLD,[k*.29,.66,.76],GO);P('head',rb(.2,.04,.04,.015,1),GOLD,[0,.7,.78],GO);
  c.hips.position.z=-.25;c.torso.rotation.x=.42;c.head.rotation.x=-.4;c.head.position.z=.12;c.LR('leg',j=>c[j].rotation.x=-.2);c.LR('shin',j=>c[j].rotation.x=.3);c.hips.position.y=1.385;
  c.armR.rotation.x=-1.0;c.foreR.rotation.x=-.15;c.armL.rotation.x=-.35;c.foreL.rotation.x=-.3;
  // the fluffy eyebrows are 3D and follow face.set({brow})
  c.extra=()=>{c.brows=[];for(const k of[-1,1]){const g=new T.Group(),q=sweep([[-k*.18,-.02,.02],[0,.05,.06],[k*.2,.0,.02],[k*.3,-.1,-.02]],[.13,.19,.18,.06],[.13,.2,.18,.06],{up:[0,0,1],seg:7,ring:8});mesh(q,browMat,0,0,0,g);g.position.set(k*.3,1.0,.72);c.head.add(g);c.brows.push([g,k])}
    c.root.updateMatrixWorld(true);const v=c.handR.getWorldPosition(new T.Vector3()),s=c.stick=new T.Group();s.rotation.x=-(c.torso.rotation.x+c.armR.rotation.x+c.foreR.rotation.x);c.handR.add(s);s.position.set(0,-.03,.04);
    const st=mesh(mergeGeometries([sweep([[0,-v.y+.1,0],[.01,-v.y*.5,.02],[0,.2,0],[0,.38,.02],[0,.5,.14],[0,.46,.3],[0,.34,.34]],[.11,.13,.14,.15,.15,.15,.12],[.11,.13,.14,.15,.15,.15,.12],{up:[1,0,0],seg:14,ring:8,n:2})]),stickMat,0,0,0,s);
    c.face.onset=S=>{for(const[g,k]of c.brows){g.rotation.z=k*(S.brow<0?-S.brow*.45:-S.brow*.5);g.position.y=1.0+(S.eyes==='wide'?.07:0)+Math.max(0,S.brow)*.05-(S.brow<0?.03:0)}};c.face.onset(c.face.state())};
  return c.finish({iris:'#6b86a8',browW:0,eyeY:266,ew:36,eh:42,my:408,wrinkle:1},{smile:.25,eyes:'normal'})}
const browMat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.5}),stickMat=new T.MeshStandardMaterial({color:'#8a5227',roughness:.4});

function guy(){
  const S='#23262f',c=body({legH:2.1,legW:1.0,legX:.56,tW:2.55,tH:2.35,tD:1.35,aW:.82,up:1.12,fo:1.08,handS:1.55,tTop:1.06,tBot:.8,headS:.95,top:S,cuff:'#ffffff',pants:'#1d2028',shoe:'#0f1014',sole:'#08080a',skin:'#b06d42',shoulderDrop:.42,lean:.12,liftOut:.16}),{P,LR}=c;
  P('torso',ext((()=>{const s=new T.Shape();s.moveTo(-.42,.55);s.lineTo(.42,.55);s.lineTo(0,-.95);s.closePath();return s})(),.05,.02,1),'#ffffff',[0,1.72,.675]);
  P('torso',ext((()=>{const s=new T.Shape();s.moveTo(-.1,.5);s.lineTo(.1,.5);s.lineTo(.15,-.55);s.lineTo(0,-.72);s.lineTo(-.15,-.55);s.closePath();return s})(),.05,.025,1),'#7a35c9',[0,1.6,.74],PL);P('torso',rb(.24,.2,.12,.05,2),'#8f4be0',[0,2.13,.76],PL);
  for(const k of[-1,1])P('torso',ext((()=>{const s=new T.Shape();s.moveTo(k*.36,.62);s.lineTo(k*.74,.5);s.lineTo(k*.66,.12);s.lineTo(k*.78,.02);s.lineTo(k*.02,-1.0);s.closePath();return s})(),.06,.02,1),'#343946',[0,1.7,.72],CL);
  buttons(P,.72,[.35,.6],'#0c0d10');P('torso',rb(.34,.12,.06,.03,1),'#ffffff',[.8,1.42,.7]);
  LR('leg',()=>{});P('head',cyl(.5,.62,.45,18),'#a5633a',[0,-.05,-.05],SK);
  P('head',rb(1.56,.32,1.42,.14,4),'#17120f',[0,1.36,-.03],HA);sides(P,'#17120f',.42,1.08,-.2,.7);backHair(P,'#17120f',{h:.62,y:1.05,d:.3,w:1.56});P('head',rb(1.2,.26,1.1,.12,3),'#221a16',[0,1.52,-.02],HA);
  nose(P,'#a5633a',.55,.13);
  // dark glasses in 3D, earpiece
  for(const k of[-1,1]){P('head',rb(.56,.36,.12,.08,3),'#0b0c10',[k*.32,.78,.74],[.08,.4]);P('head',rb(.05,.08,.72,.02,1),'#0b0c10',[k*.765,.84,.33],PL)}P('head',rb(.2,.07,.08,.03,1),'#0b0c10',[0,.86,.75],PL);
  P('head',ball(.08,.08,.08,8,6),'#eeeeee',[.86,.62,.02],PL);P('head',sweep([[.88,.58,0],[.92,.4,-.06],[.86,.2,-.12],[.9,0,-.2]],.045,.045,{seg:10,ring:6}),'#eeeeee',[0,0,0],PL);
  return c.finish({brow:'#17120f',browW:20,iris:'#2a1a14',eyeY:256,eh:44,my:392},{eyes:'flat',brow:-.25,smile:-.15})}

function towns(){
  LOD=1;const R=[];const T8=[
  {w:0,skin:'#74401f',top:'#e5533d',pants:'#3f4a63',hair:'#1d1310',style:'curly',vest:'#f2b23a'},
  {w:1,skin:'#f5b284',top:'#e2a83a',skirt:'#a9602a',hair:'#c4551f',style:'braids'},
  {w:0,skin:'#ec9f6c',top:'#e8c14a',pants:'#6b4a30',hair:'#b98a3a',style:'straw',vest:'#7a9a3f'},
  {w:1,skin:'#94532b',top:'#b35fc4',skirt:'#7f3f9e',hair:'#2a1712',style:'scarf',scarf:'#ff7f6b'},
  {w:0,skin:'#dd8c58',top:'#5572c9',pants:'#39302c',hair:'#8a3b1e',style:'bald',vest:'#5a3b28'},
  {w:1,skin:'#f9bd92',top:'#7fbf4d',skirt:'#4f8f3a',hair:'#f0c65a',style:'bob'},
  {w:0,skin:'#b87545',top:'#2f9e8f',pants:'#5b3d63',hair:'#2a1c18',style:'feather',vest:'#ef8a3a'},
  {w:1,skin:'#eca57a',top:'#d9476b',skirt:'#98305a',hair:'#d9d6d2',style:'bun'}];
  T8.forEach((o,i)=>{const f=o.w,c=body(f?{tW:1.3,tD:.84,tBot:.86,aW:.4,legW:.5,legX:.27,handS:.88,top:o.top,sleeve:o.top,fore:i%4===1?o.skin:o.top,cuff:'#fff4de',skin:o.skin,pants:o.skirt,shin:'#efe6da',shoe:'#5a3524',shoulderDrop:.25}:{tW:i===4?1.85:1.55,tD:i===4?1.1:.92,top:o.top,pants:o.pants,shoe:'#4a2d1c',skin:o.skin,cuff:i%2?'#fff4de':null}),{P,LR,d}=c,H=o.hair,H2=shade(H,1.25);
    if(f){c.jt('skirt',c.hips,0,.08,0);P('skirt',bell([[.54,.4,.06],[.7,.52,-.1],[.84,.68,-.5],[.94,.8,-1.12]],{folds:8,amp:.05,ring:40,n:2.6}),o.skirt);P('skirt',bell([[.93,.79,-1.02],[.97,.83,-1.16]],{k0:.92,folds:8,amp:.05,ring:40,n:2.6,th:.08}),'#fff4de');P('torso',rb(1.16,.18,.86,.07,2),o.skirt,[0,.1,0]);P('torso',bell([[.46,.38,.08],[.62,.46,-.1]],{th:.08,ring:20}),'#fff4de',[0,1.74,0]);if(i!==3)P('skirt',rb(.8,.7,.1,.045,2),'#fff4de',[0,-.38,.63],CL,[-.3,0,0])}
    else{P('torso',taper(rb(d.tW*.88,1.44,d.tD+.08,.18,3),.96,1),o.vest,[0,.9,0]);P('torso',rb(.4,1.38,.06,.025,1),'#fff4de',[0,.95,d.tD/2+.035]);belt(P,c,d,'#4a2d1c',{y:.14,w:1.04})}
    const s=o.style;
    if(s==='curly'){for(let a=0;a<3;a++)for(let b=0;b<4-(a===2);b++)P('head',ball(.32,.28,.32,10,8),(a+b)%2?H:H2,[-.56+b*.37+(a===2?.18:0),1.4+(a===1?.13:0),.5-a*.5],HA);cap(P,H,{h:.4,y:1.24,grow:.1});backHair(P,H,{h:.75,y:.95,d:.36});sides(P,H,.5,1.0,-.2,.6);stache(P,H,.44,.3,.15,.05)}
    if(s==='braids'||s==='bob'||s==='bun'){cap(P,H,{h:.48,y:1.26,grow:.16});P('head',rb(1.68,s==='bob'?1.1:.85,.5,.2,3),H,[0,s==='bob'?.72:.88,-.5],HA);
      for(const k of[-1,1]){P('head',sweep([[k*.02,1.46,.6],[k*.36,1.32,.73],[k*.68,1.12,.62],[k*.84,.8,.42]],[.24,.32,.28,.12],[.3,.34,.3,.12],{up:[0,0,1]}),k>0?H:H2,[0,0,0],HA);
        if(s==='bob')P('head',rb(.24,1.0,.85,.11,3),H,[k*.8,.64,-.02],HA);
        if(s==='braids'){for(let q=0;q<4;q++)P('head',ball(.2-.02*q,.18,.2-.02*q,10,8),q%2?H2:H,[k*(.88+.02*q),.52-q*.27,.12+q*.06],HA);P('head',ball(.13,.09,.13,8,6),'#ff5f7a',[k*.95,-.5,.34]);P('head',ball(.12,.15,.12,8,6),H,[k*.95,-.62,.35],HA)}}
      if(s==='bun'){P('head',ball(.42,.36,.4,14,10),H2,[0,1.62,-.35],HA)}if(s==='bob'){P('head',rb(1.72,.12,.3,.05,2),'#e9573f',[0,1.46,.1],CL)}}
    if(s==='straw'){P('head',cyl(1.28,1.32,.09,32),'#e9c46a',[0,1.3,-.02],CL,[-.06,0,0]);P('head',rb(1.36,.5,1.3,.22,4),'#e9c46a',[0,1.52,-.02]);P('head',rb(1.42,.16,1.36,.07,2),'#c8433a',[0,1.4,-.02]);sides(P,H,.55,.95,-.15,.6);backHair(P,H,{h:.7,y:.85,d:.36});for(const k of[-1,1])P('head',rb(.36,.22,.2,.08,2),H,[k*.42,1.2,.64],HA,[0,0,-k*.15])}
    if(s==='scarf'){P('head',rb(1.7,.62,1.52,.3,5),o.scarf,[0,1.26,-.06]);P('head',rb(1.72,1.1,.95,.3,4),o.scarf,[0,.72,-.36]);P('head',sweep([[-.8,.5,.2],[-.5,.06,.46],[0,-.06,.6],[.5,.06,.46],[.8,.5,.2]],[.2,.24,.26,.24,.2],[.2,.24,.28,.24,.2],{up:[0,0,1]}),o.scarf);P('head',sweep([[-.5,1.12,.67],[0,1.24,.74],[.5,1.12,.67]],[.12,.2,.12],[.16,.24,.16],{up:[0,0,1]}),H,[0,0,0],HA)}
    if(s==='bald'){sides(P,H,.42,.72,-.25,.55);backHair(P,H,{h:.55,y:.62,d:.3});beard(P,H,{w:1.4,h:.8,y:-.06,z:.44});stache(P,H,.45,.42,.2,.12);nose(P,'#d67c48',.6,.14)}
    if(s==='feather'){cap(P,H,{h:.34,y:1.16,grow:.1});sides(P,H,.6,.9,-.15,.65);backHair(P,H,{h:.9,y:.78,d:.38});P('head',taper(rb(1.74,.4,1.7,.18,3),.86,1.04),'#b5442f',[0,1.36,.0],CL,[-.05,0,0]);P('head',rb(1.22,.4,1.1,.18,3),'#c9533b',[0,1.6,-.1],CL,[-.1,0,0]);P('head',sweep([[.7,1.4,.2],[.95,1.75,-.05],[.98,2.1,-.45],[.85,2.25,-.85]],[.06,.09,.09,.03],[.1,.3,.34,.06],{seg:9}),'#ffe08a');P('head',taper(rb(.42,.26,.14,.06,2),1,.6),H,[0,.02,.66],HA);stache(P,H,.42,.28,.12,-.02)}
    const c2=c.finish({iris:['#4a2c18','#2f8a5a','#4a7fc0','#5a3420','#5a7a3a','#3a86c9','#4a3020','#5a5a78'][i],brow:shade(H,s==='bun'?.7:.8),browW:f?11:17,lash:f,lip:f?'#c94a55':null,my:s==='bald'||s==='curly'||s==='feather'?404:382},{smile:[.3,.5,.4,.3,.1,.5,.6,.4][i],blush:f?.25:0});R.push(c2)});LOD=0;
  return R}

export function makeCast(){return{knight:knight(),princess:princess(),prince:prince(),king:king(),baker:baker(),neighbor:neighbor(),wife:wife(),grandpa:grandpa(),guy:guy(),towns:towns()}}
