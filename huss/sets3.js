// Places and creatures from ep3 on: arena (giant gate, stands full of people), cave, beast (block monster), numbers over heads.
import * as T from 'three';
import {canvasTex,rng,clamp,lerp,ease} from './util.js';
import {makeCtx,Bake,M,V3,lamp,flames,addPlanes,box,br,cyl,sph,tor,lat,grid,gridF,tube,rock,arch,arcPts,flameAt,bannerG,finish,flick,ss} from './sets2.js';
const PI=Math.PI,{sin,cos,abs,hypot}=Math;
/* ---- arena: the gate is at z=-16, people stand around z=0, the camera is on the +z side ---- */
function arena(){const x=makeCtx(61),root=new T.Group(),S=new Bake(x,false),B=new Bake(x),R=rng(12),A=5,H0=8.4,ZW=-16;
 x.ao=(px,y,z,nx,ny)=>lerp(.62,1,ss(0,2.4,y+(ny>.5?2.4:0)));
 for(const s of[-1,1])lamp(x,V3(s*8.2,7.4,ZW+2.4),0xff9040,1.6,3.6);
 for(let i=-20;i<20;i+=2)for(let j=-14;j<24;j+=2)S.a(gridF(2,2,1),'dirt',i+1,0,j+1,{fix:1,j:0,h:0,c:0xe0c8a4});
 for(let i=0;i<46;i++){const a=i/46*2*PI;S.a(gridF(1.7,1,1),'rock',cos(a)*10.5,.03,sin(a)*7.6-1,{r:[0,-a+PI/2,0],c:0xb0a090})}
 // wall with the pointed opening
 {const s=new T.Shape();s.moveTo(-26,0);s.lineTo(26,0);s.lineTo(26,21);s.lineTo(-26,21);const h=new T.Path(),p=arcPts(A,10);h.moveTo(-A,.01);h.lineTo(A,.01);for(const[u,v]of p)h.lineTo(u,H0+v);for(const[u,v]of p.slice(0,-1).reverse())h.lineTo(-u,H0+v);s.holes.push(h);S.a(new T.ShapeGeometry(s),'ashlar',0,0,ZW,{fix:1,j:0,c:0xc0b09c})}
 arch(B,'rock',A,H0,{w:1.3,d:2.6,n:10,z:ZW,o:{c:0xcabaa4}});for(const s of[-1,1])for(let i=0;i<8;i++)B.a(br(i%2?1.8:1.4,1.02,2.6,.12),'rock',s*(A+(i%2?.9:.7)),.53+i*1.05,ZW,{c:0xcabaa4,j:.2});
 for(let i=0;i<34;i++)B.a(br(1.5,.9,1.3,.12),'rock',-25+i*1.52,21.3,ZW,{c:0xb8a894,j:.2});for(let i=0;i<17;i++)B.a(br(1.5,1.3,1.1,.12),'rock',-25+i*3.04,22.3,ZW,{c:0xb8a894,j:.2});
 // dark tunnel
 for(const s of[-1,1])S.a(grid(12,20,2),'rock',s*(A+.2),10,ZW-6,{r:[0,-s*PI/2,0],c:0x4a4048});S.a(grid(12,20,2),'dark',0,10,ZW-11.8,{});S.a(gridF(12,12,2),'dirt',0,.01,ZW-6,{c:0x605048});
 // buttresses, banners, braziers
 for(const s of[-1,1]){B.a(br(2.4,19,2.6,.15),'rock',s*12.5,9.5,ZW+.6,{c:0xb4a48e});bannerG(B,s*9.4,18.4,ZW+.5,0,2.6,8.5,s);B.at(s*8.2,0,ZW+2.4,0,()=>{B.a(br(1.6,3.8,1.6,.15),'rock',0,1.9,0,{c:0xa89882});B.a(lat([[.001,0],[.5,.05],[1.05,.8],[1.1,.95],[.9,.95],[.001,.6]],14),'iron',0,3.8,0,{c:0x4a4448});for(let i=0;i<3;i++)flameAt(B,(i-1)*.45,4.6,0,{s:2.2,h:8,a:.35})})}
 // stands on both sides, full of small people
 const col=[0x6a2a2a,0x2a3a6a,0x3a5a34,0x8a6a30,0x5a3a6a,0x7a7468,0x2a4a50],sk=[0xe0b494,0xc08a62,0x8a5a3c,0xf0c8a8],hr=[0x1a1412,0x4a2c18,0xa07a40,0x702c18,0x2a2a34];
 for(let row=0;row<6;row++){const r=17+row*2.3,y=2.6+row*1.5;for(const s of[-1,1])for(let i=0;i<11;i++){const a=s*(.42+i*.125),X=sin(a)*r,Z=-cos(a)*r*.92+4;if(Z<ZW+1.5)continue;B.a(br(2.5,row?1.6:3,2.4,.1),'rock',X,row?y-.8:1.3,Z,{r:[0,-a,0],c:0xb8a68e,j:.16});
   for(let k=0;k<2;k++){if(R()<.12)continue;const px=X+cos(a)*(k-.5)*1.15,pz=Z+sin(a)*(k-.5)*1.15,h=.9+R()*.2,py=row?y:2.8;B.a(box(.8,.95*h,.5),'plain',px,py+.45*h,pz,{r:[0,-a,0],c:col[R()*7|0],j:.2});B.a(box(.52,.52,.52),'plain',px,py+.95*h+.26,pz,{r:[0,-a+(R()-.5)*.5,0],c:sk[R()*4|0]});B.a(box(.6,.26,.6),'plain',px,py+.95*h+.55,pz,{r:[0,-a,0],c:hr[R()*5|0]});if(R()<.3)B.a(box(.2,.9,.2),'plain',px+.5,py+1.2*h,pz,{r:[0,0,-.3],c:sk[R()*4|0]})}}}
 for(let i=0;i<40;i++){const a=R()*7,q=8+R()*8;B.a(rock(i%6,1,.35),'rock',cos(a)*q,.1,sin(a)*q*.8,{s:.15+R()*.35,r:[R()*3,R()*3,0],c:0xb0a08c})}
 S.done(root,'g_');B.done(root,'b_');
 // portcullis, lifted with set.open(k 0..1)
 const gate=new T.Group(),b=new Bake(x);for(let i=0;i<9;i++)b.a(br(.34,14.5,.34,.06),'iron',-A+.6+i*1.1,7.4,ZW-.2,{c:0x5a5458});for(let j=0;j<8;j++)b.a(br(A*2,.3,.24,.05),'iron',0,1.4+j*1.75,ZW-.2,{c:0x5a5458});b.done(gate);root.add(gate);
 flames(x,root);const seats=[];for(let i=0;i<10;i++)seats.push([(i%2?1:-1)*(5+((i/2)|0)*1.7),-1+((i/2)|0)*1.6]);
 return finish({root,gate,seats,open:k=>{gate.position.y=13.6*k;gate.visible=k<.99},anchors:{gate:V3(0,0,ZW),tunnel:V3(0,0,ZW-6)}},x)}
/* ---- cave behind the small gate: dark rocks, blue crystals, light from the entrance at +z ---- */
function cave(){const x=makeCtx(71),root=new T.Group(),S=new Bake(x,false),B=new Bake(x),R=rng(5);
 x.ao=(px,y,z)=>lerp(.7,1,ss(0,3,y));
 const CR=[[-6.6,-3.5,1.5],[7,-6.5,2],[-4.4,-11,1.7],[8.2,1.5,1.2],[3.6,-13.5,1.4],[-8.4,2.6,1.1]];for(const[a,z,s]of CR)lamp(x,V3(a,1.6*s,z),0x4aa0ff,1.5,3.4);
 {const g=new T.PlaneGeometry(44,44,44,44).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),z=p.getZ(i),e=ss(3.4,9,abs(a));p.setY(i,.12*sin(a*2.1+z)*cos(z*1.7)*(e+.25)+e*.9*(1+sin(a*.8+z*.9))*.5)}g.computeVertexNormals();S.a(g,'dirt',0,-.05,-6,{fix:1,j:0,c:0x8a8494})}
 for(let i=0;i<64;i++){const s=i%2?1:-1,z=8-i*.5,d=9+R()*3;B.a(rock(i%6,1,.4),'rock',s*(z<-16?R()*9:d),R()*9,Math.max(z,-20),{s:[2.6+R()*1.6,2.6+R()*3.4,2.4+R()*1.6],r:[R()*3,R()*3,R()],c:0x6a6474,j:.2})}
 for(let i=0;i<26;i++)B.a(rock(i%6,1,.4),'rock',(i%7-3)*3.4+R(),R()*13,-20-R()*2,{s:2.6+R()*1.4,r:[R()*3,R()*3,0],c:0x4a4454});
 for(let i=0;i<26;i++){const a=(R()-.5)*17,z=5-R()*22;B.a(cyl(.02,.32+R()*.4,2+R()*3.4,7),'rock',a,13-R(),z,{r:[PI,0,0],c:0x5a5464})}for(let i=0;i<5;i++)B.a(rock(i,1,.4),'rock',(i-2)*6,14.5,-4-i%2*8,{s:[5,2.2,9],c:0x4a4454});
 for(const[X,Z,s]of[[-4.6,4.4,1.5],[4.9,4.8,1.7],[-6.6,1,1.2],[6.2,-1.5,1]])B.a(rock((s*10|0)%6,1,.3),'rock',X,.7*s,Z,{s:[1.5*s,1.4*s,1.3*s],c:0x8a8290});
 S.done(root,'g_');B.done(root,'b_');
 const cm=new T.MeshStandardMaterial({color:0x2a70d0,emissive:0x2f8cff,emissiveIntensity:1.5,roughness:.2,flatShading:true});for(const[a,z,s]of CR)for(let i=0;i<5;i++){const m=new T.Mesh(cyl(.02,.26,1.9,6),cm);m.position.set(a+(i-2)*.4*s,.7*s,z+(i%2)*.4);m.rotation.z=-(i-2)*.28;m.scale.setScalar(s*(1-.12*abs(i-2)));root.add(m)}
 return finish({root,anchors:{deep:V3(0,0,-15)}},x,t=>{cm.emissiveIntensity=1.3+.3*sin(t*2)})}
/* ---- beast: about 6.6 high at scale 1. joints: body, head, jaw, armL/R (shoulder), foreL/R (elbow), legL/R. ---- */
export function beast({c=0x4a4456,fur='#17131c',horn=0xb8a684,eye='#ff9a28',king=false,seed=3}={}){
 const x=makeCtx(80+seed),root=new T.Group(),J=(p,a,b,z)=>{const g=new T.Group();g.position.set(a,b,z);p.add(g);return g},body=J(root,0,2.1,0),torso=J(body,0,0,0),head=J(torso,0,3.0,.75),jaw=J(head,0,-.35,.35),R=rng(seed),F=new T.Color(fur);
 const part=(p,f)=>{const b=new Bake(x);f(b);b.done(p)},spikes=(b,n,fn)=>{for(let i=0;i<n;i++){const[a,y,z,rx,rz,l]=fn(i/n,R);b.a(cyl(.0,.2,l,4),'plain',a,y,z,{r:[rx,R()*3,rz],c:F.clone().offsetHSL(0,0,R()*.07),j:.3})}};
 part(torso,b=>{b.a(br(3.5,2.3,2.1,.2),'rock',0,1.9,0,{c});b.a(br(2.5,1.5,1.7,.2),'rock',0,.35,0,{c:new T.Color(c).multiplyScalar(.8)});b.a(br(1.4,1.2,.3,.12),'rock',-.72,1.95,1.05,{c:new T.Color(c).multiplyScalar(1.25)});b.a(br(1.4,1.2,.3,.12),'rock',.72,1.95,1.05,{c:new T.Color(c).multiplyScalar(1.25)});
  spikes(b,150,(k,R)=>{const s=R()<.5?-1:1,t=R();return[s*t*1.75,2.95+R()*.35-t*.15,-.9+R()*1.5,-.7-R()*.5,-s*t*.8,.9+R()*.7]});spikes(b,70,(k,R)=>[(R()-.5)*3,1+R()*2,-1.1,-1.9,0,.8+R()*.6])});
 part(head,b=>{b.a(br(1.9,1.5,1.6,.2),'rock',0,.35,.1,{c:new T.Color(c).multiplyScalar(1.12)});b.a(br(1.5,.34,.4,.1),'rock',0,.78,.95,{c:new T.Color(c).multiplyScalar(.8)});b.a(br(.7,.36,.3,.1),'rock',0,.12,1.0,{c:new T.Color(c).multiplyScalar(.9)});
  for(const s of[-1,1]){b.a(tube([[s*.75,.75,.1],[s*1.5,1.0,.1],[s*1.95,1.7,.25],[s*1.8,2.4,.6]],.32,.04,9,8),'plain',0,0,0,{c:horn});for(let i=0;i<3;i++)b.a(cyl(0,.1,.34,5),'plain',s*(.2+i*.22),-.4,.86,{r:[PI,0,0],c:0xe8dcc0})}
  if(king)for(let i=0;i<7;i++)b.a(cyl(0,.17,1.5-abs(i-3)*.22,5),'plain',(i-3)*.27,1.6-abs(i-3)*.08,-.1,{r:[-.25,0,-(i-3)*.13],c:0xd8a040});
  spikes(b,46,(k,R)=>[(R()-.5)*1.8,1+R()*.2,-.7+R()*.9,-.9,(R()-.5)*.8,.7+R()*.5])});
 part(jaw,b=>{b.a(br(1.6,.42,1.1,.12),'rock',0,-.2,.1,{c:new T.Color(c).multiplyScalar(.95)});for(const s of[-1,1])b.a(cyl(0,.15,.66,6),'plain',s*.6,.2,.52,{c:0xf0e4c8});for(let i=0;i<4;i++)b.a(cyl(0,.08,.26,5),'plain',-.33+i*.22,.12,.56,{c:0xe8dcc0})});
 const arm=s=>{const a=J(torso,s*2.1,2.55,0),f=J(a,0,-1.9,0);part(a,b=>{b.a(br(1.25,2.2,1.3,.18),'rock',s*.15,-.85,0,{c});spikes(b,34,(k,R)=>[s*(.2+R()*.6),.2-R()*1.2,(R()-.5)*1.2,(R()-.5),-s*1.1,.8])});part(f,b=>{b.a(br(1.4,2,1.45,.18),'rock',s*.15,-.8,.05,{c:new T.Color(c).multiplyScalar(1.1)});b.a(br(1.55,.95,1.6,.2),'rock',s*.15,-2.1,.15,{c:new T.Color(c).multiplyScalar(.9)});for(let i=0;i<4;i++)b.a(cyl(0,.13,.5,5),'plain',s*.15-.5+i*.33,-2.65,.55,{r:[2.7,0,0],c:horn})});return[a,f]},[armL,foreL]=arm(1),[armR,foreR]=arm(-1);
 const leg=s=>{const g=J(body,s*.85,0,0);part(g,b=>{b.a(br(1.25,2.0,1.35,.18),'rock',0,-.95,0,{c:new T.Color(c).multiplyScalar(.85)});b.a(br(1.45,.5,1.8,.14),'rock',0,-1.85,.25,{c:new T.Color(c).multiplyScalar(.7)})});return g},legL=leg(1),legR=leg(-1);
 // eyes: angry | calm | scared
 const eyes={};for(const k of['angry','calm','scared'])eyes[k]=canvasTex(512,256,g=>{for(const s of[-1,1]){g.save();g.translate(256+s*118,128);g.scale(s,1);g.shadowColor=eye;g.shadowBlur=22;if(k==='scared'){g.fillStyle='#fff6e0';g.beginPath();g.arc(0,0,74,0,7);g.fill();g.shadowBlur=0;g.fillStyle='#120c08';g.beginPath();g.arc(-6,4,15,0,7);g.fill()}else{g.fillStyle=eye;g.beginPath();if(k==='angry'){g.moveTo(-82,34);g.lineTo(80,-42);g.quadraticCurveTo(70,52,-20,50)}else g.ellipse(0,8,66,34,0,0,7);g.fill();g.shadowBlur=0;g.fillStyle='#1a0a04';g.beginPath();g.ellipse(4,16,9,24,0,0,7);g.fill()}g.restore()}});
 const em=new T.MeshBasicMaterial({map:eyes.angry,transparent:true,depthWrite:false,fog:false,toneMapped:false}),eye1=new T.Mesh(new T.PlaneGeometry(1.7,.85),em);eye1.position.set(0,.42,1.19);eye1.renderOrder=3;head.add(eye1);
 const drop=new T.Mesh(new T.SphereGeometry(.17,10,8).scale(1,1.5,.6),new T.MeshStandardMaterial({color:0xa8e0ff,emissive:0x4aa8e0,emissiveIntensity:.6,roughness:.1}));head.add(drop);
 const all=[root,body,torso,head,jaw,armL,armR,foreL,foreR,legL,legR],rest=all.map(o=>[o,o.position.clone(),o.rotation.clone(),o.scale.clone()]);root.traverse(o=>{if(o.isMesh){o.castShadow=o!==eye1}});
 const b={root,body,torso,head,jaw,armL,armR,foreL,foreR,legL,legR,reset(){for(const[o,p,r,s]of rest){o.position.copy(p);o.rotation.copy(r);o.scale.copy(s)}em.map=eyes.angry;drop.visible=false;armL.rotation.z=.16;armR.rotation.z=-.16;foreL.rotation.x=foreR.rotation.x=-.35;torso.rotation.x=.12},
  look(k,sweat=0){em.map=eyes[k];drop.visible=sweat>0;drop.position.set(1.0,1.0-sweat*.9,.85)},mouth(k){jaw.rotation.x=.55*k},
  run(ph,a=1){const s=sin(ph)*a;legL.rotation.x=-.8*s;legR.rotation.x=.8*s;armL.rotation.x=.9*s;armR.rotation.x=-.9*s;torso.rotation.x=.12+.3*a;head.rotation.x=-.25*a;body.position.y=2.1+.22*abs(cos(ph))*a;body.rotation.z=.05*s},
  breathe(t){torso.scale.setScalar(1+.012*sin(t*2.2));head.rotation.z+=.03*sin(t*1.3)},
  // 0 = standing, 1 = on both knees with the head low (origin stays on the ground)
  kneel(k){body.position.y=lerp(2.1,1.0,k);legL.rotation.x=legR.rotation.x=1.45*k;body.position.z=.4*k;torso.rotation.x=.12+.55*k;head.rotation.x=.45*k;armL.rotation.x=armR.rotation.x=-.75*k;foreL.rotation.x=foreR.rotation.x=-.35-.25*k},
  // world position over the head, for the number
  top(v=new T.Vector3()){root.updateMatrixWorld(true);return head.getWorldPosition(v)}};b.reset();return b}
/* ---- numbers over heads ---- */
const NT={};const numTex=(s,c)=>NT[s+c]??=canvasTex(512,256,g=>{g.font='900 190px Cap';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor=c;g.shadowBlur=44;g.fillStyle=c;g.fillText(s,256,134);g.fillText(s,256,134);g.shadowBlur=0;g.strokeStyle='rgba(8,6,14,.92)';g.lineWidth=20;g.strokeText(s,256,134);const q=g.createLinearGradient(0,50,0,210);q.addColorStop(0,'#fff');q.addColorStop(.45,c);q.addColorStop(1,c);g.fillStyle=q;g.fillText(s,256,134)});
export const lvColor=n=>n>=800?'#ff3a2c':n>=80?'#ffc23a':n>=50?'#c07aff':n>=20?'#58b4ff':n>0?'#7ae08a':'#e8ecf4';
export function makeNumbers(scene,cam,max=16){const g=new T.PlaneGeometry(2,1),P=[...Array(max)].map(()=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.renderOrder=8;m.visible=false;scene.add(m);return m});let n=0;const v=new T.Vector3();
 return{reset(){n=0;for(const m of P)m.visible=false},
  at(p,val,s=1,a=1,c=null){if(n>=max||a<=.01)return;const m=P[n++],t=String(Math.round(val)).padStart(3,'0');m.visible=true;m.material.map=numTex(t,c??lvColor(val));m.material.opacity=a;m.position.set(...(p.isVector3?p.toArray():p));m.scale.setScalar(s);m.quaternion.copy(cam.quaternion)},
  over(ch,val,s=1,a=1,dy=1.95){ch.head.getWorldPosition(v);this.at([v.x,v.y+dy,v.z],val,s,a)}}}
export function makeSets3(){const c={},o={};for(const[k,f]of Object.entries({arena,cave}))Object.defineProperty(o,k,{get:()=>c[k]??=f(),enumerable:true});return o}
