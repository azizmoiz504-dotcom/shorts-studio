// Snowy station platform at night and Ivy's empty room (from ep6), one red mitten, a phone. Bake helpers from sets2.js.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {canvasTex,rng,clamp,lerp,ease} from './util.js';
import {makeCtx,Bake,M,V3,lamp,flames,addPlanes,box,br,cyl,sph,tor,lat,grid,gridF,rock,flameAt,finish,ss} from './sets2.js';
const PI=Math.PI,{sin,cos,abs,min,max}=Math;
const SNOW=0xe4eefb;
const face=(w,h,W,H,f,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:canvasTex(W,H,f),roughness:.7,...o}));return m};
/* ---- platform: bench at z=0 (seat height 1.1, looks to +z), edge at z=-4.2, track behind it, forest and snow hills behind. update(t) = snow.
   train(x|null) puts the train on the track (x = its middle), clock(h,m) sets the hanging clock ---- */
export function station(){const x=makeCtx(301),root=new T.Group(),S=new Bake(x,false),B=new Bake(x),R=rng(31);
 x.ao=(px,y,z,nx,ny)=>lerp(.72,1,ss(0,1.6,y+(ny>.5?2:0)));
 // platform with trodden snow, edge, track, snow field
 S.a(gridF(44,24,1),'plain',0,0,7.8,{fix:1,j:0,c:0xc4d2ea});B.a(br(44,1.6,1.2,.06),'rock',0,-.72,-4.2,{c:0x9aa4b8,turn:1});B.a(br(44,.1,.34,.03),'plain',0,.09,-3.9,{c:0xe8b83c,turn:1});
 S.a(gridF(90,60,2),'plain',0,-1.5,-34,{fix:1,j:0,c:0xb0c2e2});for(const z of[-6.2,-8.2])B.a(br(60,.18,.16,.03),'iron',0,-1.2,z,{c:0x707a8c});for(let i=0;i<34;i++)B.a(br(.5,.2,3.2,.04),'beam',-28+i*1.7,-1.4,-7.2,{c:0x5a4a42});
 for(let i=0;i<46;i++){const a=(R()-.5)*30,z=-2.5+R()*13;if(abs(a)<3.4&&abs(z-1)<3)continue;B.a(rock(i%6,1,.3),'plain',a,-.02,z,{s:[.7+R()*1.5,.1+R()*.16,.6+R()],r:[0,R()*6,0],c:SNOW,j:.04})}
 // pines with snow
 const pine=(a,y,z,s)=>{B.a(cyl(.22*s,.3*s,1.6*s,6),'beam',a,y+.8*s,z,{c:0x3c2c26});for(let i=0;i<4;i++){const w=(2.1-i*.45)*s,h=1.9*s,Y=y+(1.9+i*1.25)*s;B.a(cyl(.02,w,h,8),'plain',a,Y,z,{c:0x2b4a52,j:.16,ao:.4,r:[0,i*.4,0]});B.a(cyl(.02,w*.72,h*.72,8),'plain',a,Y+.3*s,z,{c:0xcfdff4,j:.06,r:[0,i*.4+.3,0]})}};
 for(let i=0;i<20;i++){const u=i/19*2-1;pine(u*26+(R()-.5)*2,-1.5,-13-R()*9-abs(u)*2,1.1+R()*.8)}for(let i=0;i<9;i++)B.a(rock(i%6,2,.25),'plain',-30+i*7.5,-2.6,-26-R()*6,{s:[7,3+R()*2.5,5],c:0xbccdea,j:.04});
 // roof on two posts behind the bench, lamp under it, sign, clock
 for(const s of[-1,1]){B.a(br(.42,9,.42,.06),'beam',s*5.2,4.5,-2.1,{c:0x54626e});B.a(br(.8,.6,.8,.08),'rock',s*5.2,.3,-2.1,{c:0x8a94a6});B.a(br(.26,2.3,.26,.04),'beam',s*4.45,8.2,-2.1,{r:[0,0,s*.75],c:0x54626e})}
 B.a(br(13.4,.4,.5,.06),'beam',0,8.95,-2.1,{turn:1,c:0x54626e});B.a(br(14,.28,5,.06),'beam',0,9.35,-1.4,{turn:1,c:0x6a7682,r:[.07,0,0]});B.a(br(14.2,.42,5.2,.18),'plain',0,9.68,-1.4,{c:SNOW,r:[.07,0,0],j:.03});
 for(let i=0;i<17;i++)B.a(cyl(.07,.0,.35+R()*.6,5),'plain',-6.6+i*.82,8.95-.1*R(),1.1,{c:0xd8ecff,r:[PI*0,0,0]});
 for(const a of[-3.1,3.1]){B.a(cyl(.03,.03,1.1,5),'iron',a,8.7,-.6,{c:0x30343c});B.a(cyl(.2,.62,.42,14),'iron',a,8.05,-.6,{c:0x2e5a5a});B.a(sph(.24,10,8),'lit',a,7.82,-.6,{keep:1,su:3,sv:.5,j:0,h:0});flameAt(B,a,7.7,-.6,{s:0,h:5.5,a:.45});lamp(x,V3(a,7.6,-.6),0xffb868,2.3,7)}
 // bench
 for(const s of[-1,1]){B.a(br(.2,1.05,1.3,.04),'iron',s*2.6,.52,0,{c:0x353c46});B.a(br(.2,1.9,.2,.04),'iron',s*2.6,1.9,-.62,{c:0x353c46,r:[-.12,0,0]})}
 for(let i=0;i<4;i++)B.a(br(6.2,.14,.3,.04),'oak',0,1.08,-.45+i*.34,{turn:1,c:0xb07a4c});for(let i=0;i<3;i++)B.a(br(6.2,.3,.13,.04),'oak',0,1.6+i*.46,-.62-i*.05,{turn:1,c:0xb07a4c});B.a(br(1.2,.16,.9,.07),'plain',2.35,1.2,-.05,{c:SNOW});B.a(br(5.9,.13,.24,.06),'plain',0,2.72,-.73,{c:SNOW,j:.03});
 // bin and a trolley-high pile of snow
 B.a(cyl(.55,.48,1.5,12),'iron',-7.4,.75,-1.3,{c:0x3f5f5a});B.a(sph(.56,10,8),'plain',-7.4,1.5,-1.3,{s:[1,.4,1],c:SNOW});
 S.done(root,'g_');B.done(root,'b_');
 const sg=face(4.6,1.15,768,192,(g,w,h)=>{g.fillStyle='#23406a';g.fillRect(0,0,w,h);g.strokeStyle='#f2ead6';g.lineWidth=10;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#f2ead6';g.font='900 96px Nun';g.textAlign='center';g.textBaseline='middle';g.fillText('WINTER HILL',w/2,h/2+6)},{emissive:0xffffff,emissiveIntensity:.0});sg.position.set(0,7.9,-2.0);root.add(sg);
 const addP=addPlanes('halo',[[-3.1,.2,4],[3.1,.2,4]].map(([a,b,s])=>({p:[V3(a-s,.04,b+s*.6),V3(a+s,.04,b+s*.6),V3(a+s,.04,b-s*.6),V3(a-s,.04,b-s*.6)],c:0xffb468,a:.2})),root);
 // the train: carriages with warm windows
 const tr=new T.Group();root.add(tr);{const b=new Bake(x),lit=new T.MeshBasicMaterial({color:0xffc878,fog:false});for(let k=-1;k<2;k++){const X=k*19;b.a(br(18.4,6,3.4,.3),'plain',X,2.2,-7.2,{c:0x9a2c34,j:.02});b.a(br(18.5,.5,3.5,.1),'plain',X,.9,-7.2,{c:0xf0e4cc,j:.02});b.a(br(18.2,.5,3.2,.2),'plain',X,5.3,-7.2,{c:0x38404e,j:.02});b.a(br(18,.34,3,.14),'plain',X,5.65,-7.2,{c:SNOW,j:.02});for(let i=0;i<4;i++){b.a(cyl(.7,.7,.3,16),'iron',X-7.4+i*4.9,-.75,-5.6,{r:[PI/2,0,0],c:0x2c3038})}for(let i=0;i<5;i++){if(i===2)continue;const m=new T.Mesh(new T.PlaneGeometry(2.3,1.9),lit);m.position.set(X-7+i*3.5,3.1,-5.46);tr.add(m);b.a(br(2.6,.16,.1,.03),'plain',X-7+i*3.5,2.05,-5.46,{c:0xf0e4cc})}}b.done(tr)}tr.visible=false;
 // snow: a pure function of t
 const N=620,sn=new T.InstancedMesh(new T.IcosahedronGeometry(.045,1),new T.MeshBasicMaterial({color:0xf4f9ff,transparent:true,opacity:.9,fog:false}),N),m=new T.Matrix4(),q=new T.Quaternion(),P=[...Array(N)].map(()=>[R(),R(),R(),R()]);sn.frustumCulled=false;root.add(sn);
 flames(x,root);return finish({root,train:v=>{tr.visible=v!=null;if(v!=null)tr.position.x=v}},x,t=>{P.forEach(([a,b,c,d],i)=>{const k=(t*(.10+.07*d)+b)%1,z=-9+c*12.3,X=(a-.5)*26+1.1*sin(t*.7+i)-k*2.2;const under=z<1.2&&z>-4&&abs(X)<7;m.compose(V3(X,(under?-50:13.5)-k*13.5,z),q,V3(1,1,1).multiplyScalar(.6+d*.9));sn.setMatrixAt(i,m)});sn.instanceMatrix.needsUpdate=true})}
/* ---- her room after she left: back wall z=-6, doorway x=-3.4 (warm hallway behind, door(k)), window right, pale marks of pictures, a nail at (3.1,5.2) ---- */
export function bare(){const x=makeCtx(321),root=new T.Group(),S=new Bake(x,false),B=new Bake(x),Z=-6,H=11,DX=-3.4,dw=3.5,dh=7.5;
 const m=M(x,'plaster');m.map=canvasTex(512,512,g=>{g.fillStyle='#b9cbe2';g.fillRect(0,0,512,512);for(let i=0;i<8;i++){g.fillStyle=i%2?'#aebfd9':'#c3d4e9';g.fillRect(i*64,0,64,512)}g.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*128+32,Y=j*128+(i%2?64:0)+30;for(let k=0;k<6;k++){g.save();g.translate(X,Y);g.rotate(k*PI/3);g.fillRect(-1.5,0,3,15);g.restore()}}});m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.normalMap=m.bumpMap=m.roughnessMap=null;m.roughness=.95;m.needsUpdate=true;
 x.ao=(px,y,z,nx,ny)=>lerp(.6,1,ss(0,2.2,y+(ny>.5?2:0)))*lerp(1,.62,ss(8,11,y));
 const wall=(a,b,c,d)=>S.a(grid(b-a,d-c,1),'plaster',(a+b)/2,(c+d)/2,Z,{fix:1,j:0,c:0xffffff});wall(-10,DX-dw/2,0,H);wall(DX-dw/2,DX+dw/2,dh,H);wall(DX+dw/2,10,0,H);
 S.a(gridF(20,20,1),'oak',0,0,4,{fix:1,j:0,c:0xa89888});for(const s of[-1,1])S.a(grid(20,H,1),'plaster',s*10,H/2,4,{r:[0,-s*PI/2,0],j:0,c:0xdde4ee});S.a(gridF(20,20,2),'plaster',0,H,4,{r:[PI,0,0],j:0,c:0xc8ccd4});
 for(const[a,b]of[[-10,DX-dw/2-.3],[DX+dw/2+.3,10]])B.a(br(b-a,.5,.3,.05),'beam',(a+b)/2,.25,Z+.15,{turn:1,c:0xd8dce4});
 for(const q of[-1,1])B.a(br(.36,dh+.2,.6,.06),'beam',DX+q*(dw/2+.12),dh/2,Z+.1,{c:0xd8dce4});B.a(br(dw+.9,.42,.6,.06),'beam',DX,dh+.18,Z+.1,{turn:1,c:0xd8dce4});
 // hallway behind the door
 S.a(grid(9,10,1),'plain',DX,5,Z-5,{c:0xe0b078});S.a(gridF(9,6,1),'oak',DX,-.01,Z-3,{c:0xb08a68});B.a(br(1.5,1.9,.1,.03),'beam',DX,5.3,Z-4.9,{c:0x8a6a4c});
 // pale marks where furniture and pictures were, a few forgotten things
 const mark=(a,y,w,h)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:0xe6eefb,roughness:1,transparent:true,opacity:.5}));q.position.set(a,y,Z+.02);q.receiveShadow=true;root.add(q)};mark(7.4,5.6,1.7,2.2);mark(-7.6,5.4,2.2,1.6);mark(-7.7,2.2,3.4,2.6);mark(.2,5.9,1.2,1.5);
 B.a(cyl(.045,.045,.34,6),'iron',3.1,5.55,Z+.15,{r:[PI/2,0,0],c:0x303030});for(let i=0;i<5;i++)B.a(br(.5+.2*i%.4,.03,.35,.01),'plain',-6+i*3.1,.04,-1+((i*7)%5),{r:[0,i*1.3,0],c:0xe8e4da});
 B.a(cyl(.03,.03,1.6,5),'iron',0,10.3,0,{c:0x333333});B.a(sph(.2,10,8),'plain',0,9.4,0,{c:0xdfe4ea});
 S.done(root,'g_');B.done(root,'b_');
 // light of the hallway on the floor
 const L=x.ao,pl=addPlanes('halo',[{p:[V3(DX-2.4,.04,5),V3(DX+2.9,.04,5),V3(DX+1.5,.04,-6),V3(DX-1.5,.04,-6)],c:0xffb468,a:.42}],root);
 const g=new T.Group();g.position.set(DX-dw/2,0,Z+.05);root.add(g);{const b=new Bake(x);b.a(br(dw,dh,.28,.05),'oak',dw/2,dh/2,0,{c:0x7d9cc4});for(const[v,h]of[[5.2,2.9],[1.9,2.4]])b.a(br(2.5,h,.12,.05),'oak',dw/2,v,.14,{c:0x92b0d6});b.a(sph(.17,10,8),'brass',dw-.35,3.6,.32,{c:0xd8a850});b.done(g)}
 flames(x,root);return finish({root,door:k=>{g.rotation.y=-1.75*k}},x)}
/* ---- a knitted red mitten, about 1 high, fingers up, thumb to +x (side 1) or -x (side -1) ---- */
export function mitten(side=1){const t=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#c02a30';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const X=i*16+8,Y=j*16;g.strokeStyle='rgba(70,0,8,.5)';g.lineWidth=3;g.beginPath();g.moveTo(X-7,Y);g.lineTo(X,Y+12);g.lineTo(X+7,Y);g.stroke();g.strokeStyle='rgba(255,150,140,.4)';g.lineWidth=2;g.beginPath();g.moveTo(X-5,Y-2);g.lineTo(X,Y+8);g.lineTo(X+5,Y-2);g.stroke()}},2,2);
 const a=new T.MeshStandardMaterial({map:t,roughness:1}),w=new T.MeshStandardMaterial({color:0xf2e8da,roughness:1}),g=new T.Group(),p=(W,H,D,X,Y,m,r=.14,rz=0)=>{const q=new T.Mesh(new RoundedBoxGeometry(W,H,D,4,r),m);q.position.set(X,Y,0);q.rotation.z=rz;q.castShadow=q.receiveShadow=true;g.add(q);return q};
 p(.62,.78,.34,0,.58,a,.16);p(.24,.46,.28,side*.40,.48,a,.11,-side*.55);p(.68,.26,.42,0,.13,w,.1);
 const h=face(.34,.34,96,96,(c)=>{c.clearRect(0,0,96,96);c.fillStyle='#f6ecdc';c.strokeStyle='#f6ecdc';c.lineWidth=7;for(let k=0;k<6;k++){c.save();c.translate(48,48);c.rotate(k*PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,38);c.moveTo(-10,24);c.lineTo(0,32);c.lineTo(10,24);c.stroke();c.restore()}},{transparent:true,roughness:1});h.position.set(0,.64,.176);g.add(h);return g}
/* ---- phone with a big clock: set(text) ---- */
export function phone(){const g=new T.Group(),q=new T.Mesh(new RoundedBoxGeometry(1.5,3,.16,4,.14),new T.MeshStandardMaterial({color:0x14161c,roughness:.35}));q.castShadow=true;g.add(q);const c=document.createElement('canvas');c.width=512;c.height=1060;const k=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Mesh(new T.PlaneGeometry(1.38,2.86),new T.MeshBasicMaterial({map:t,fog:false}));s.position.z=.085;g.add(s);let old='';
 g.set=(txt,sub='')=>{if(old===txt+sub)return;old=txt+sub;const r=k.createLinearGradient(0,0,0,1060);r.addColorStop(0,'#16244c');r.addColorStop(.6,'#3a5c98');r.addColorStop(1,'#9cc0e8');k.fillStyle=r;k.fillRect(0,0,512,1060);k.fillStyle='#e8f0fc';for(const[a,b,w]of[[90,1000,200],[330,1030,260]]){k.beginPath();k.ellipse(a,b,w,110,0,0,7);k.fill()}const R=rng(8);for(let i=0;i<50;i++){k.globalAlpha=.4+.5*R();k.beginPath();k.arc(R()*512,R()*900,2+R()*4,0,7);k.fill()}k.globalAlpha=1;k.fillStyle='#fff';k.textAlign='center';k.font='900 176px Nun';k.fillText(txt,256,400);k.font='900 54px Nun';k.fillText(sub,256,500);t.needsUpdate=true};g.set('11:50','PM');return g}
