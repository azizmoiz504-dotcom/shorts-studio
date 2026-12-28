// props.js - all liftable / hand props for the HUSS stories. Origin of every prop = bottom centre (bigBarbell: centre).
// Everything is vertex-coloured and merged, so a prop is only a handful of meshes. No lights, no time state: open(t)/fold(t) are pure functions.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rb,rng,clamp,lerp,ease} from './util.js';

/* ---------- materials (shared) ---------- */
const M={};
const MAT=c=>M[c]??=({
  toy:()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.36}),
  soft:()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),
  gloss:()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.1}),
  metal:()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.42}),
  glow:()=>new T.MeshStandardMaterial({color:'#ff9d2e',emissive:'#ff7a10',emissiveIntensity:.75,roughness:.5}),
}[c])();

/* ---------- geometry kit: collects coloured pieces, merges them per material ---------- */
const E=new T.Euler(),Q=new T.Quaternion(),C=new T.Color(),V=(x,y,z)=>new T.Vector3(x,y,z);
class Kit{
  constructor(seed=1){this.b={};this.m=[new T.Matrix4()];this.r=rng(seed)}
  // o: {c:material class, r:[rx,ry,rz], s:[sx,sy,sz]|n, j:brightness jitter, ao:[y0,y1,dark] darken towards y0 (prop space)}
  add(geo,col,x=0,y=0,z=0,o={}){
    let g=geo.index?geo.toNonIndexed():geo.clone();
    for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
    g.clearGroups();g.morphAttributes={};
    const s=o.s??1,r=o.r??[0,0,0];
    const m=new T.Matrix4().compose(V(x,y,z),Q.setFromEuler(E.set(...r)),Array.isArray(s)?V(...s):V(s,s,s));
    g.applyMatrix4(m.premultiply(this.m.at(-1)));
    C.set(col);if(o.j)C.multiplyScalar(1+(this.r()-.5)*2*o.j);
    const n=g.attributes.position.count,a=new Float32Array(n*3),p=g.attributes.position;
    for(let i=0;i<n;i++){let f=1;if(o.ao)f=lerp(o.ao[2],1,clamp((p.getY(i)-o.ao[0])/(o.ao[1]-o.ao[0])));
      a[i*3]=C.r*f;a[i*3+1]=C.g*f;a[i*3+2]=C.b*f}
    g.setAttribute('color',new T.BufferAttribute(a,3));
    (this.b[o.c??'toy']??=[]).push(g);return this}
  box(w,h,d,r,col,x,y,z,o={}){return this.add(rb(w,h,d,r,o.seg??2),col,x,y,z,o)}
  brick(w,h,d,b,col,x,y,z,o={}){return this.add(BG[[w,h,d,b]]??=poly([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d,b),col,x,y,z,o)}
  drip(r,l,col,x,y,z,o={}){return this.add(new T.CapsuleGeometry(r,l,4,10),col,x,y,z,o)}
  ball(r,col,x,y,z,o={}){return this.add(sph(o.n??16),col,x,y,z,{...o,s:Array.isArray(o.s)?o.s.map(v=>v*r):r*(o.s??1)})}
  cyl(r,h,br,col,x,y,z,o={}){return this.add(rcyl(r,h,br,o.n??20,o.r2),col,x,y,z,o)}
  tor(R,r,col,x,y,z,o={}){return this.add(new T.TorusGeometry(R,r,o.k??8,o.n??24,o.arc??Math.PI*2),col,x,y,z,o)}
  tube(pts,r,col,o={}){return this.add(taper(pts,r,o.r2??r,o.n??10,o.k??7),col,0,0,0,o)}
  at(x,y,z,ry,fn){const m=new T.Matrix4().makeRotationY(ry).setPosition(x,y,z);this.m.push(m.premultiply(this.m.at(-1)));fn();this.m.pop();return this}
  into(p){for(const c in this.b){const a=new T.Mesh(mergeGeometries(this.b[c]),MAT(c));a.name=c;a.castShadow=c!=='glow';a.receiveShadow=true;p.add(a)}return p}
}
const SG={},BG={};const sph=n=>SG[n]??=new T.SphereGeometry(1,n,Math.max(6,Math.round(n*.7)));
// rounded cylinder, bottom at y=0; r2 = top radius
function rcyl(r,h,br,n=20,r2=r){br=Math.min(br,h/2.01,r*.98,r2*.98);const p=[V2(0.0001,0)],m=n>22||br>.15?3:2;
  for(let i=0;i<=m;i++){const a=i/m*Math.PI/2;p.push(V2(r-br+Math.sin(a)*br,br-Math.cos(a)*br))}
  for(let i=0;i<=m;i++){const a=i/m*Math.PI/2;p.push(V2(r2-br+Math.cos(a)*br,h-br+Math.sin(a)*br))}
  p.push(V2(0.0001,h));return new T.LatheGeometry(p,n)}
const V2=(x,y)=>new T.Vector2(x,y);
const lathe=(pts,n=20)=>new T.LatheGeometry(pts.map(p=>V2(...p)),n);
// tube with changing radius along a smooth curve, closed round tip
function taper(pts,r0,r1,n,k){const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(cv,n,1,k,false),p=g.attributes.position;
  for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n);let r=lerp(r0,r1,i/n);if(i===n)r*=.35;for(let j=0;j<=k;j++){const q=i*(k+1)+j;p.setXYZ(q,c.x+(p.getX(q)-c.x)*r,c.y+(p.getY(q)-c.y)*r,c.z+(p.getZ(q)-c.z)*r)}}
  return g}
const poly=(pts,d,bev=.04,bs=1)=>{const s=new T.Shape(pts.map(p=>V2(...p)));const g=new T.ExtrudeGeometry(s,{depth:d-2*bev,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:bs,curveSegments:8});g.translate(0,0,-d/2+bev);return g};
const heart=(s=1,d=.2,bev=.05)=>{const h=new T.Shape();h.moveTo(0,-.5);h.bezierCurveTo(-.15,-.3,-.55,-.1,-.55,.2);h.bezierCurveTo(-.55,.55,-.12,.58,0,.27);h.bezierCurveTo(.12,.58,.55,.55,.55,.2);h.bezierCurveTo(.55,-.1,.15,-.3,0,-.5);
  const g=new T.ExtrudeGeometry(h,{depth:d/s,bevelThickness:bev/s,bevelSize:bev/s,bevelSegments:2,curveSegments:8});g.scale(s,s,s);return g};
const G=(name,p,x=0,y=0,z=0)=>{const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g};
const PI=Math.PI;
const GOLD='#ffc02e',INK='#17131f',WOOD='#9a5b2c',WOOD2='#7c4522',CREAM='#fff3d6',RED='#e8313f',PINK='#ff8fb5';
// cute toy eye: white, pupil, highlight. dir = small pupil offset
function eye(k,x,y,z,r,{px=0,py=0,p=.45,ry=0,lid=0,lidCol='#fff'}={}){k.at(x,y,z,ry,()=>{
  k.ball(r,'#ffffff',0,0,0,{c:'gloss',s:[1,1.08,.42],n:20});
  k.ball(r*p,INK,px*r,py*r,r*.3,{c:'gloss',s:[1,1.08,.42]});
  k.ball(r*p*.33,'#ffffff',px*r+r*p*.32,py*r+r*p*.4,r*.3+r*p*.36,{c:'gloss',s:[1,1,.4],n:8});
  if(lid){k.add(new T.SphereGeometry(1,20,8,0,PI*2,0,PI*lid),lidCol,0,0,0,{s:[r*1.12,r*1.2,r*.72]});const f=PI*lid;k.tor(1,.075,INK,0,Math.cos(f)*r*1.2,0,{s:[r*1.13*Math.sin(f),r*.74*Math.sin(f),r],r:[PI/2,0,0],n:28,k:6})}})}

/* ================= FOOD & SMALL ================= */
function bread(){const k=new Kit(3),g=G('bread');
  k.box(2,.86,1,.4,'#d27a26',0,.43,0,{seg:5,ao:[0,.5,.78]});
  for(const x of [-.52,0,.52]){const arc=(m,q)=>Array.from({length:7},(_,i)=>{const a=(i/3-1)*m;return [x+a*.2,.43+.44*q*Math.cos(a),.5*q*Math.sin(a)]});k.tube(arc(.95,.9),.14,'#a8571a',{r2:.14,n:12,k:9});k.tube(arc(.84,1.0),.105,'#ffdc98',{r2:.105,n:12,k:9})}
  return k.into(g)}
function bigBarbell(){const k=new Kit(4),g=G('bigBarbell');const R=[0,0,-PI/2];
  k.cyl(.12,7.4,.06,'#c9d0dc',-3.7,0,0,{r:R,c:'metal',n:14});
  for(const s of [-1,1]){
    const P=(r,w,x,c,br=.13)=>k.cyl(r,w,br,c,s*x-w/2,0,0,{r:R,n:32});
    P(.26,.22,1.98,GOLD,.07);P(1.45,.5,2.36,'#e8313f');P(1.18,.42,2.84,'#ffb21e');P(.86,.36,3.25,'#2f6df0');P(.24,.3,3.6,GOLD,.1);
    k.add(heart(.52,.08,.04),'#fff',s*2.08,0,0,{r:[0,PI/2,0]});
    for(let i=0;i<8;i++){const a=i/8*PI*2;k.ball(.09,'#ffd9d9',s*2.1,Math.cos(a)*1.17,Math.sin(a)*1.17,{s:[.6,1,1],n:10})}}
  return k.into(g)}
function strawberry(k,x,y,z,s=1,tilt=0){k.at(x,y,z,tilt*3,()=>{
  k.add(lathe([[.0001,0],[.09,.03],[.16,.13],[.185,.25],[.15,.35],[.0001,.39]],14),'#f0213c',0,0,0,{s,c:'gloss'});
  for(let i=0;i<9;i++){const a=i*2.4,h=.1+.2*(i/9),r=lerp(.145,.18,Math.sin(i/9*PI*.8));k.ball(.016,'#ffe07a',Math.cos(a)*r*s,h*s,Math.sin(a)*r*s,{n:6,s:s})}
  for(let i=0;i<5;i++){const a=i/5*PI*2;k.ball(.085,'#3fae49',Math.cos(a)*.08*s,.385*s,Math.sin(a)*.08*s,{s:[1*s,.3*s,.5*s],r:[0,-a,0],n:8})}})}
function plate(k,r){k.add(lathe([[.0001,0],[r*.6,0],[r*.68,.02],[r,.075],[r,.1],[r*.96,.105],[r*.7,.055],[.0001,.05]],32),'#ffffff',0,0,0,{c:'gloss'});k.tor(r*.985,.018,GOLD,0,.1,0,{r:[PI/2,0,0],c:'metal',n:36,k:6})}
function cake(){const k=new Kit(5),g=G('cake');plate(k,1.35);
  const tier=(r,h,y,c,d,n)=>{k.cyl(r,h,.1,c,0,y,0,{n:36});k.cyl(r+.04,.16,.08,d,0,y+h-.12,0,{n:36});
    for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2,l=.13+.17*(k.r());k.drip(.09,l*1.15,d,Math.cos(a)*r,y+h-.08-l*.6,Math.sin(a)*r,{s:[1,1,.75],r:[0,PI/2-a,0]})}
    for(let i=0;i<n+4;i++){const a=i/(n+4)*PI*2;k.ball(.115,'#ffffff',Math.cos(a)*(r+.02),y+.07,Math.sin(a)*(r+.02),{s:[1,.85,1],n:10})}};
  tier(1.06,.68,.06,'#fff0cf','#ff7fae',16);tier(.64,.52,.74,'#fff0cf','#ff7fae',11);
  for(let i=0;i<7;i++){const a=i/7*PI*2;k.ball(.13,'#fff',Math.cos(a)*.84,.8,Math.sin(a)*.84,{s:[1,.6,1],n:12});strawberry(k,Math.cos(a)*.84,.82,Math.sin(a)*.84,.62,i)}
  k.ball(.3,'#fff',0,1.3,0,{s:[1,.45,1]});k.ball(.2,'#fff',0,1.4,0,{s:[1,.5,1]});strawberry(k,0,1.42,0,1.2);
  return k.into(g)}
const wedge=(len,ang,h,bev=.03)=>{const s=new T.Shape(),a=ang/2,c=len/2;s.moveTo(0,-c);s.lineTo(Math.sin(a)*len,Math.cos(a)*len-c);s.absarc(0,-c,len,PI/2-a,PI/2+a,false);s.lineTo(0,-c);
  const g=new T.ExtrudeGeometry(s,{depth:h-2*bev,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:2,curveSegments:10});g.translate(0,0,bev);g.rotateX(-PI/2);return g};
function cakeSlice(){const g=G('cakeSlice'),L=.98,A=.86;
  let k=new Kit(6);plate(k,.66);k.into(g);
  const body=G('body',g,0,.055,0);
  const peek=G('peek',body);k=new Kit(61);k.box(.3,.02,.24,.008,'#fff4d8',.27,.222,.06,{r:[0,.25,0],seg:1,c:'soft'});k.into(peek);
  k=new Kit(6);k.add(wedge(L,A,.17),'#ffd27a',0,0,0,{c:'soft'}).add(wedge(L*1.015,A*1.01,.07,.025),'#ff6f9f',0,.155,0);k.into(G('bottom',body));
  const top=G('top',body,0,.215,-L/2);k=new Kit(7);
  k.at(0,0,L/2,0,()=>{k.add(wedge(L,A,.17),'#ffd27a',0,0,0,{c:'soft'}).add(wedge(L*1.05,A*1.04,.12,.05),'#ff9cc0',0,.155,0);
    for(let i=0;i<5;i++){const a=(i/4-.5)*A*.86;k.drip(.06,.12+.07*(i%2),'#ff9cc0',Math.sin(a)*L*1.005,.13-.035*(i%2),-Math.cos(a)*L*1.005+L/2,{s:[1,1,.7],r:[0,-a,0]})}
    for(const s of [-1,1])for(const f of [.4,.62,.84]){const a=s*A/2,l=f===.62?.17:.09;k.drip(.055,l,'#ff9cc0',Math.sin(a)*L*f,.19-l/2,-Math.cos(a)*L*f+L/2,{s:[.7,1,1],r:[0,-a,0]})}
    k.ball(.17,'#fff',0,.29,-.16,{s:[1,.5,1]});k.ball(.115,'#fff',0,.35,-.16,{s:[1,.6,1]});strawberry(k,0,.36,-.16,.72)});k.into(top);
  const n=note();n.name='note';n.scale.setScalar(.3);body.add(n);g.note=n;g.top=top;
  // t 0 = closed slice (a paper corner peeks out), 1 = lid of cake tipped back, note stands up and is unfolded
  g.open=t=>{peek.visible=t<.12;n.visible=!peek.visible;const a=ease(t/.45),b=ease((t-.25)/.75);top.rotation.x=-1.25*a;n.position.set(lerp(.1,0,b),lerp(.222,.24,b)+Math.sin(b*PI)*.06,lerp(.0,.12,b));n.rotation.set(lerp(-PI/2,-.12,b),0,lerp(.5,0,a));n.scale.setScalar(lerp(.3,.62,b));n.fold(1-b)};g.open(0);
  return g}

/* ---------- hand lettering (own stroke font, so no font file is needed) ---------- */
const GL={A:'09,30,69|16,56',B:'00,09|c00,40,52,34,04|c04,45,67,49,09',C:'c61,30,03,06,39,68',D:'00,09|c00,41,64,48,09',E:'50,00,09,59|04,44',F:'50,00,09|04,44',G:'c61,30,03,06,39,58,65|35,65',H:'00,09|60,69|05,64',I:'10,19',J:'c50,56,39,07',K:'00,09|60,05,69',L:'00,09,59',M:'09,00,36,60,69',N:'09,00,69,60',O:'c30,02,06,39,66,62,30',P:'00,09|c00,41,63,45,05',Q:'c30,02,06,39,66,62,30|46,69',R:'00,09|c00,41,63,45,05|25,69',S:'c61,30,02,34,66,49,08',T:'00,60|30,39',U:'c00,06,39,66,60',V:'00,39,60',W:'00,19,43,69,80',X:'00,69|60,09',Y:'00,34,60|34,39',Z:'00,60,09,69',
 0:'c30,02,06,39,66,62,30',1:'02,20,29',2:'c02,30,62,35,09|09,69',3:'c01,40,52,24|c24,65,48,08',4:'49,40,06,66',5:'50,10,04|c04,44,67,39,08',6:'c50,13,06,39,66,44,06',7:'00,60,29',8:'c30,02,34,66,39,06,34,62,30',9:'c62,30,03,35,62,49','.':'19,19','!':'10,16|19,19','?':'c02,30,62,35,36|39,39',',':'18,09',"'":'10,12','-':'05,45',':':'13,13|18,18','♥':'h'};
const adv=c=>c===' '?4.2:({I:2,L:5,E:5,F:5,W:8,1:3,'.':2,'!':2,',':2,"'":2,':':2,'-':4,'♥':8}[c]??6)+3.3;
function lettering(x,str,W,H){const words=String(str).toUpperCase().split(/\s+/).filter(Boolean),wid=s=>[...s].reduce((a,c)=>a+adv(c),0)-3.3;
  let best=null;const n=words.length; // choose the line breaks that give the biggest letters
  for(let m=0;m<1<<Math.max(0,Math.min(n-1,8));m++){const L=[words[0]??''];for(let i=1;i<n;i++)(m>>(i-1)&1&&i<=8)?L.push(words[i]):L[L.length-1]+=' '+words[i];
    const s=Math.min(W/Math.max(...L.map(wid)),H/(L.length*13-4));if(!best||s>best.s)best={s,L}}
  const {s,L}=best,r=rng(77);x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle='#1a1420';
  L.forEach((l,i)=>{let cx=-wid(l)*s/2,cy=(i*13-(L.length*13-4)/2)*s;
    for(const c of l){const g=GL[c];if(g){x.save();x.translate(cx+(r()-.5)*.5*s,cy+(r()-.5)*.9*s);x.rotate((r()-.5)*.07);
        if(g==='h'){x.fillStyle='#e8213c';x.beginPath();x.moveTo(4*s,9*s);x.bezierCurveTo(-3*s,3*s,1*s,-2*s,4*s,2*s);x.bezierCurveTo(7*s,-2*s,11*s,3*s,4*s,9*s);x.fill()}
        else for(const st of g.split('|')){const cv=st[0]==='c',p=(cv?st.slice(1):st).split(',').map(q=>[(+q[0]+(r()-.5)*.35)*s,(+q[1]+(r()-.5)*.35)*s]);
          x.lineWidth=1.85*s*(.94+r()*.12);x.beginPath();
          if(cv){const k=new T.SplineCurve(p.map(a=>V2(...a))).getPoints(28);k.forEach((a,j)=>j?x.lineTo(a.x,a.y):x.moveTo(a.x,a.y))}
          else p.forEach((a,j)=>j?x.lineTo(...a):x.moveTo(...a));x.stroke()}
        x.restore()}
      cx+=adv(c)*s}})}
function note(){const g=G('note'),W=1.7,H=1.2,cw=1024,ch=Math.round(cw*H/W);
  const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const m=new T.MeshStandardMaterial({map:tex,roughness:.85,alphaTest:.5,side:T.FrontSide}),mb=new T.MeshStandardMaterial({color:'#f3e2b8',roughness:.85,side:T.BackSide,alphaMap:null});
  let cur=null;
  g.setText=str=>{if(str===cur)return g;cur=str;const r=rng(12);x.clearRect(0,0,cw,ch);
    x.fillStyle='#fff4d8';x.fillRect(0,0,cw,ch);
    const q=x.createRadialGradient(cw/2,ch/2,ch*.35,cw/2,ch/2,cw*.62);q.addColorStop(0,'rgba(226,178,96,0)');q.addColorStop(1,'rgba(214,158,74,.5)');x.fillStyle=q;x.fillRect(0,0,cw,ch);
    for(let i=0;i<70;i++){x.fillStyle=`rgba(170,120,50,${.03+r()*.06})`;x.beginPath();x.arc(r()*cw,r()*ch,2+r()*7,0,7);x.fill()}
    x.strokeStyle='rgba(160,110,50,.28)';x.lineWidth=5;x.beginPath();x.moveTo(0,ch/2);x.lineTo(cw,ch/2);x.stroke();
    x.save();x.translate(cw/2,ch/2);x.rotate(-.025);if(str)lettering(x,str,cw*.87,ch*.76);x.restore();tex.needsUpdate=true;return g};
  // two halves joined at the middle crease; paper has a deckled edge and a soft curl
  const half=s=>{const p=new T.PlaneGeometry(W,H/2,28,6),a=p.attributes.position,u=p.attributes.uv,r=rng(s>0?5:9);
    for(let i=0;i<a.count;i++){let X=a.getX(i),Y=a.getY(i)+H/4*s;const ex=Math.abs(X)>W/2-.01,ey=Math.abs(Y)>H/2-.01;
      if(ex)X*=1-r()*.022;if(ey)Y*=1-r()*.035;a.setXYZ(i,X,Y,.05*(X/W*2)**2+.05*Math.abs(Y)/H*2*(1+X*.5));u.setXY(i,X/W+.5,Y/H+.5)}
    p.computeVertexNormals();return p};
  const mid=G('mid',g,0,H/2,0),up=G('up',mid),lo=G('lo',mid);
  for(const [q,s] of [[up,1],[lo,-1]]){const p=half(s);for(const mm of [m,mb]){const e=new T.Mesh(p,mm);e.castShadow=mm===m;e.receiveShadow=true;q.add(e)}}
  // f 0 = flat open, 1 = folded shut (text inside)
  g.fold=f=>{up.rotation.x=1.5*f;lo.rotation.x=-1.5*f;return g};
  g.setText('LIFT THE CASTLE');return g}

function crown(){const k=new Kit(8),g=G('crown'),R=.68;
  k.add(lathe([[R-.09,0],[R+.05,0],[R+.075,.05],[R+.05,.1],[R,.13],[R,.32],[R-.09,.32],[R-.09,0]],36),GOLD,0,0,0,{c:'metal'});
  for(let i=0;i<8;i++){const a=i/8*PI*2;k.at(Math.sin(a)*(R-.045),.27,Math.cos(a)*(R-.045),a,()=>{const h=i%2?.36:.52;
    k.add(poly([[-.262,0],[.262,0],[.03,h],[-.03,h]],.1,.03),GOLD,0,0,0,{c:'metal',r:[-.0,0,0]});
    k.ball(i%2?.075:.1,i%2?'#ffffff':RED,0,h+.03,0,{c:'gloss',n:14});
    if(!(i%2))k.ball(.1,i%4?'#2f7df5':RED,0,-.04,.055,{c:'gloss',s:[.9,1.1,.5],n:14});else k.ball(.06,'#38c172',0,-.05,.05,{c:'gloss',s:[1,1,.6],n:10})})}
  k.ball(R*.86,'#c3203a',0,.26,0,{s:[1,.42,1],c:'soft',n:22});
  return k.into(g)}
function rose(k,x,y,z,r,c,c2){const d=V(x,.55,z).normalize(),m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromUnitVectors(V(0,1,0),d),V(r,r,r));k.m.push(m.premultiply(k.m.at(-1)));
  k.ball(.8,c,0,0,0,{s:[1,.9,1],n:12});
  for(let i=0;i<5;i++){const a=i/5*PI*2+x*3;k.ball(.62,i%2?c:c2,Math.cos(a)*.62,.05,Math.sin(a)*.62,{s:[1.05,1,.45],r:[0,PI/2-a,0],n:10})}
  for(let i=0;i<3;i++){const a=i/3*PI*2+.5;k.ball(.45,i%2?c2:c,Math.cos(a)*.3,.42,Math.sin(a)*.3,{s:[1,.95,.42],r:[0,PI/2-a,0],n:10})}
  const sp=[];for(let i=0;i<=9;i++){const a=i*.95,q=.3*(1-i/11);sp.push([Math.cos(a)*q,.62+i*.03,Math.sin(a)*q])}k.tube(sp,.085,c2,{r2:.07,n:20,k:5});k.m.pop()}
function bouquet(){const k=new Kit(9),g=G('bouquet');
  k.add(lathe([[.0001,0],[.1,0],[.13,.03],[.17,.35],[.42,.9],[.47,.95],[.4,.95],[.0001,.7]],14),'#fff6fb',0,0,0,{});
  for(let i=0;i<11;i++){const a=i/11*PI*2;k.ball(.13,'#4fb85a',Math.cos(a)*.47,.95,Math.sin(a)*.47,{s:[1.4,.5,.75],r:[0,-a,.5],n:10})}
  const col=[['#ff5c93','#e23a76'],['#fff6fa','#ffc2d8'],['#ffcb3d','#f5a71c']];
  rose(k,0,1.3,0,.25,'#ff4f7f','#d92a5c');for(let i=0;i<6;i++){const a=i/6*PI*2;rose(k,Math.cos(a)*.34,1.14,Math.sin(a)*.32,.22,...col[[1,0,2][i%3]])}
  k.tor(.2,.055,'#ff3f7f',0,.44,0,{r:[PI/2,0,0],n:20});
  for(const s of [-1,1]){k.tor(.12,.045,'#ff3f7f',s*.13,.46,.21,{s:[1,.75,1],n:16});k.box(.09,.3,.04,.02,'#ff3f7f',s*.08,.29,.2,{r:[.1,0,s*.35],seg:1})}k.ball(.07,'#ff3f7f',0,.45,.23,{n:12});
  return k.into(g)}
function ringBox(){const g=G('ringBox');let k=new Kit(10);
  k.box(.84,.38,.78,.1,'#d4203c',0,.19,0,{seg:3});k.box(.74,.08,.68,.04,'#fff2f5',0,.375,0,{c:'soft'});k.box(.87,.05,.81,.02,GOLD,0,.35,0,{c:'metal',seg:1});k.ball(.06,GOLD,0,.27,.39,{c:'metal',n:12});k.into(g);
  const lid=G('lid',g,0,.38,-.38);k=new Kit(11);k.box(.84,.34,.78,.12,'#d4203c',0,.16,.38,{seg:3});k.box(.68,.05,.62,.02,'#fff2f5',0,.005,.38,{c:'soft'});k.add(heart(.3,.05,.02),GOLD,0,.32,.4,{c:'metal',r:[-PI/2,0,0]});k.into(lid);
  const ring=G('ring',g,0,.4,.02);k=new Kit(12);k.tor(.19,.042,GOLD,0,.15,0,{c:'metal',n:32,k:10});k.cyl(.07,.08,.02,GOLD,0,.32,0,{c:'metal',n:10,r2:.1});
  const d=lathe([[.0001,0],[.17,.16],[.17,.19],[.1,.25],[.0001,.25]],8).toNonIndexed();d.computeVertexNormals();k.add(d,'#a8ecff',0,.36,0,{c:'gloss'});k.into(ring);
  g.lid=lid;g.ring=ring;g.open=t=>{const e=ease(t);lid.rotation.x=-1.75*e;ring.visible=t>.03};g.open(1);return g}
function cup(){const k=new Kit(13),g=G('cup');
  k.cyl(.55,.26,.06,'#7a3f22',0,0,0,{n:28});k.cyl(.44,.16,.05,'#93502c',0,.25,0,{n:28});
  k.box(.56,.15,.04,.02,GOLD,0,.13,.545,{c:'metal',seg:1});
  k.add(lathe([[.0001,.4],[.34,.4],[.36,.45],[.3,.5],[.12,.58],[.1,.72],[.17,.78],[.17,.84],[.1,.88],[.3,.98],[.5,1.2],[.6,1.5],[.63,1.8],[.69,1.84],[.7,1.9],[.65,1.93],[.57,1.88],[.54,1.55],[.3,1.15],[.0001,1.1]],36),GOLD,0,0,0,{c:'metal'});
  for(const s of [-1,1])k.tube([[s*.6,1.74,0],[s*.93,1.78,0],[s*.98,1.5,0],[s*.78,1.24,0],[s*.44,1.17,0]],.075,GOLD,{c:'metal',n:18,k:9});
  k.add(heart(.5,.06,.05),RED,0,1.5,.53,{r:[-.2,0,0],c:'gloss'});
  return k.into(g)}

/* ================= FURNITURE ================= */
function bed(){const k=new Kit(14),g=G('bed');const W=3.7,L=6.4;
  for(const x of [-1,1])for(const z of [-1,1]){const h=z<0?3.1:1.9;k.box(.42,h,.42,.12,WOOD,x*(W/2-.21),h/2,z*(L/2-.21),{seg:2});k.ball(.29,GOLD,x*(W/2-.21),h+.14,z*(L/2-.21),{c:'metal'})}
  k.box(W-.7,1.75,.26,.12,'#b06c36',0,1.75,-L/2+.21,{seg:2});k.box(W-.7,.9,.26,.12,'#b06c36',0,1.05,L/2-.21);
  k.add(heart(.95,.06,.05),PINK,0,2.05,-L/2+.36);
  for(const x of [-1,1])k.box(.26,.5,L-.7,.1,WOOD,x*(W/2-.2),.75,0);k.box(W-.6,.2,L-.6,.05,WOOD2,0,.62,0,{seg:1});
  k.box(W-.55,.62,L-.85,.22,'#fffaf0',0,1.08,0,{c:'soft',seg:3});
  k.box(2.7,.5,1.15,.24,'#ffffff',0,1.58,-2.1,{c:'soft',seg:4,r:[.22,0,0]});
  // patchwork quilt
  const Q1=['#4f7df0','#ff7fa8','#ffc94a','#57c4a5'];const n=5,m=5,w=(W-.2)/n,d=.82;
  k.box(W-.18,.5,m*d+.05,.2,'#fff4e0',0,1.24,.55,{c:'soft',seg:3});
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)k.box(w*.93,.24,d*.93,.11,Q1[(i+j*2)%4],(i-2)*w,1.44+(i%2?0:.015),.55+(j-2)*d,{c:'soft'});
  for(const s of [-1,1])for(let j=0;j<m;j++)k.box(.12,.55,d*.93,.055,Q1[(j*2+(s<0?3:1))%4],s*(W/2-.04),1.2,.55+(j-2)*d,{c:'soft',seg:1});
  k.box(W-.05,.3,.62,.14,'#ffffff',0,1.45,-1.55,{c:'soft',seg:3});
  k.into(g);g.lie=G('lie',g,0,1.62,-1.4);return g}
function throne(){const k=new Kit(15),g=G('throne');
  k.box(4,.3,3.4,.1,'#a51f36',0,.15,.1);k.box(3.5,.1,3.42,.04,'#e8313f',0,.29,.12,{c:'soft',seg:1});k.box(3.98,.08,3.38,.03,GOLD,0,.05,.12,{c:'metal',seg:1});
  for(const s of [-1,1]){for(const z of [-1.05,1.15])k.box(.5,1.35,.5,.12,GOLD,s*1.22,.95,z,{c:'metal'});
    k.box(.42,.95,.42,.1,GOLD,s*1.32,2.05,1.12,{c:'metal'});k.box(.56,.34,2.6,.16,GOLD,s*1.32,2.55,.05,{c:'metal',seg:3});k.box(.42,.16,1.9,.08,'#d4203c',s*1.32,2.74,-.05,{c:'soft'});k.ball(.33,GOLD,s*1.32,2.6,1.4,{c:'metal'});
    k.box(.5,5.1,.5,.14,GOLD,s*1.32,2.8,-1.2,{c:'metal'});k.ball(.34,GOLD,s*1.32,5.55,-1.2,{c:'metal'});k.ball(.13,RED,s*1.32,5.95,-1.2,{c:'gloss'})}
  k.box(2.6,.42,2.6,.12,GOLD,0,1.32,.05,{c:'metal'});k.box(2.12,.34,2.2,.16,'#d4203c',0,1.6,.15,{c:'soft',seg:3});
  k.add(poly([[-1.15,1.2],[1.15,1.2],[1.15,5],[.75,5.55],[0,5.95],[-.75,5.55],[-1.15,5]],.4,.12,3),GOLD,0,0,-1.2,{c:'metal'});
  k.box(1.85,3.1,.3,.14,'#d4203c',0,3.35,-1.02,{c:'soft',seg:3});
  for(const x of [-.55,0,.55])for(let j=0;j<4;j++)if(!(x===0&&j===4))k.ball(.075,GOLD,x*(j%2?.55:1),2.35+j*.66,-.86,{c:'metal',n:10,s:[1,1,.5]});
  k.add(heart(.62,.1,.05),RED,0,5.42,-1,{c:'gloss'});
  k.at(0,5.85,-1.2,0,()=>{for(const [x,h] of [[-.34,.3],[0,.5],[.34,.3]]){k.box(.24,h+.3,.22,.08,GOLD,x,h/2-.15,0,{c:'metal'});k.ball(.13,x?'#2f7df5':RED,x,h+.07,0,{c:'gloss',n:12})}});
  k.into(g);g.seat=G('seat',g,0,1.77,.1);return g}

/* ================= ANIMALS (face +z) ================= */
function cow(){const g=G('cow'),W='#fffdf8',B='#4a2c22',P='#ff9fb0';
  let k=new Kit(16);const body=G('body',g);
  k.box(2.15,1.75,3.35,.5,W,0,1.98,-.35,{seg:4,ao:[1,2,.86]});
  const pt=(x,y,z,a,b,c)=>k.ball(1,B,x,y,z,{s:[a,b,c],n:14});
  pt(1.0,2.2,-.95,.13,.52,.62);pt(1.0,1.75,-.55,.12,.34,.42);pt(1.0,2.45,.65,.13,.3,.34);
  pt(-1.0,1.9,.35,.13,.52,.55);pt(-1.0,2.35,-1.2,.13,.33,.5);pt(-1,2.25,.05,.12,.33,.4);
  pt(.3,2.78,-.5,.55,.12,.7);pt(-.3,2.78,.55,.42,.12,.4);pt(.25,2.2,-1.98,.5,.5,.1);
  k.ball(.5,P,0,1.15,-1.1,{s:[1,.62,.9]});for(const x of [-.2,.2])for(const z of [-1.28,-.92])k.ball(.1,'#ff7d95',x,.88,z,{s:[1,1.4,1],n:10});
  k.into(body);
  g.legs=[[.68,.85],[-.68,.85],[.68,-1.55],[-.68,-1.55]].map(([x,z],i)=>{const l=G('leg'+i,g,x,1.35,z),q=new Kit(17+i);q.box(.68,1.3,.7,.18,i===1||i===2?B:W,0,-.5,0,{seg:2});q.box(.76,.38,.78,.13,'#3a2a2c',0,-1.16,.02,{seg:2});q.into(l);return l});
  const tail=G('tail',g,0,2.5,-2);k=new Kit(21);k.tube([[0,0,0],[0,.02,-.25],[0,-.5,-.42],[0,-1.05,-.36]],.09,W,{n:10});k.ball(.2,B,0,-1.15,-.36,{s:[1,1.4,1],n:12});k.into(tail);g.tail=tail;
  const h=G('head',g,0,2.3,1.2);k=new Kit(22);
  k.box(1.5,1.45,1.2,.36,W,0,.2,.62,{seg:4});
  k.ball(1,B,.5,.52,1.13,{s:[.36,.44,.14],n:20});k.ball(1,B,.68,.45,.75,{s:[.13,.42,.4],n:16});
  k.box(1.62,.78,.72,.3,P,0,-.28,1.2,{seg:4});
  for(const s of [-1,1]){k.ball(.12,'#c2506a',s*.4,-.13,1.55,{s:[.75,1.1,.4],n:12});
    eye(k,s*.42,.47,1.2,.31,{px:s*.2,py:.02,p:.36});
    k.ball(.34,s>0?B:W,s*.98,.42,.5,{s:[1.15,.55,.45],r:[0,0,-s*.28]});k.ball(.24,P,s*1.0,.4,.61,{s:[1.1,.5,.3],r:[0,0,-s*.28],n:12});
    k.tube([[s*.42,.8,.5],[s*.62,1.02,.5],[s*.6,1.28,.54]],.17,'#ffe2a8',{r2:.09,n:8,k:10})}
  k.box(.62,.045,.05,.02,'#a83a55',0,-.47,1.55,{seg:1});
  for(const [x,y,z,r] of [[0,.96,.75,.2],[-.17,.92,.85,.15],[.17,.92,.85,.15]])k.ball(r,B,x,y,z,{n:12});
  k.tube([[.26,-.46,1.5],[.5,-.52,1.78],[.78,-.42,1.86]],.03,'#46a94b',{n:6,k:6});
  k.at(.82,-.38,1.88,0,()=>{for(let i=0;i<7;i++){const a=i/7*PI*2;k.ball(.085,'#ffffff',Math.cos(a)*.12,Math.sin(a)*.12,0,{s:[1.1,.7,.35],r:[0,0,a],n:8})}k.ball(.08,'#ffc82e',0,0,.03,{n:10})});
  k.box(1.24,.2,.98,.09,RED,0,-.42,.34,{seg:2,r:[.35,0,0]});k.add(lathe([[.0001,.05],[.2,0],[.25,.02],[.18,.14],[.13,.3],[.0001,.33]],16),GOLD,0,-.98,.62,{c:'metal'});k.ball(.07,'#b97a10',0,-1.0,.62,{c:'metal',n:8});
  k.into(h);g.head=h;return g}
function whiteHorse(){const g=G('whiteHorse'),W='#ffffff',S='#f3ecf4',Y='#ffc93c',Y2='#ffab1c';
  let k=new Kit(30);const body=G('body',g);
  k.box(1.75,1.7,3.7,.6,W,0,2.75,-.35,{seg:4,ao:[1.8,2.8,.88]});k.box(1.85,1.75,1.5,.6,W,0,2.85,-1.45,{seg:3});
  // royal blanket and saddle
  k.box(1.98,1.42,1.75,.42,'#5b2fc4',0,3.02,-.2,{seg:3});for(const s of [-1,1]){k.box(.1,.14,1.84,.05,GOLD,s*.98,2.36,-.2,{c:'metal',seg:1});for(let i=0;i<5;i++)k.ball(.1,GOLD,s*.98,2.24,-.88+i*.34,{c:'metal',s:[.6,1.3,.9],n:10});
    k.add(heart(.55,.05,.03),GOLD,s*.985,2.92,-.2,{c:'metal',r:[0,s*PI/2,0]})}
  k.box(1.25,.3,1.35,.14,'#c4243c',0,3.82,-.2,{seg:3});k.box(1.15,.55,.28,.13,'#c4243c',0,4.02,-.82,{seg:3,r:[-.2,0,0]});k.box(.42,.4,.26,.12,GOLD,0,4.02,.44,{c:'metal',seg:2});
  k.into(body);g.seat=G('seat',g,0,3.98,-.2);
  g.legs=[[.52,1.0],[-.52,1.0],[.52,-1.65],[-.52,-1.65]].map(([x,z],i)=>{const l=G('leg'+i,g,x,2.25,z),q=new Kit(31+i);q.box(.66,1.3,.76,.24,W,0,-.35,0,{seg:3});q.box(.52,1.2,.54,.17,W,0,-1.3,0,{seg:2});q.box(.7,.26,.72,.12,S,0,-1.72,.02,{seg:2});q.box(.66,.42,.72,.12,GOLD,0,-2.04,.04,{c:'metal'});q.into(l);return l});
  const tail=G('tail',g,0,3.35,-2.15);k=new Kit(36);
  k.tube([[0,0,0],[0,.22,-.4],[0,-.4,-.8],[0,-1.4,-.7],[0,-2,-.95]],.24,Y,{r2:.16,n:16,k:10});k.tube([[.12,0,0],[.2,.12,-.42],[.24,-.5,-.72],[.22,-1.5,-.62]],.18,Y2,{r2:.08,n:14,k:8});k.tube([[-.12,0,0],[-.2,.12,-.42],[-.24,-.5,-.72],[-.2,-1.6,-.6]],.18,Y2,{r2:.08,n:14,k:8});k.into(tail);g.tail=tail;
  const h=G('head',g,0,3.0,1.0);k=new Kit(37);
  k.box(1.05,2.0,1.15,.4,W,0,.72,.32,{seg:4,r:[.42,0,0]});
  k.box(1.12,1.15,1.35,.38,W,0,1.5,.98,{seg:4,r:[.12,0,0]});k.box(.92,.8,.95,.32,W,0,1.2,1.75,{seg:4,r:[.12,0,0]});k.box(.98,.62,.5,.24,'#ffd3dc',0,1.1,2.08,{seg:3,r:[.12,0,0]});
  for(const s of [-1,1]){k.ball(.085,'#c96f86',s*.24,1.2,2.33,{s:[.8,1.2,.45],n:10});
    eye(k,s*.52,1.66,1.42,.27,{px:.05*s,py:-.08,p:.55,ry:s*.8,lid:.42,lidCol:'#cdb7dc'});
    k.add(new T.ConeGeometry(.2,.52,10),W,s*.34,2.25,.72,{r:[-.12,0,-s*.16]});k.add(new T.ConeGeometry(.11,.34,8),'#ffb9c9',s*.35,2.2,.83,{r:[-.12,0,-s*.16]});
    k.box(.07,.12,1.5,.03,GOLD,s*.56,1.3,1.15,{c:'metal',seg:1,r:[.28,0,0]});k.ball(.11,RED,s*.57,1.2,1.52,{c:'gloss',s:[.6,1,1],n:12});
    k.tube([[s*.58,1.18,1.5],[s*.62,.72,1.15],[s*.62,.5,.6],[s*.6,.72,-.1]],.055,'#c4243c',{n:14,k:7})}
  k.box(1.0,.12,.1,.04,GOLD,0,1.55,1.68,{c:'metal',seg:1});k.box(.98,.14,.88,.05,GOLD,0,1.2,1.66,{c:'metal',seg:1,r:[PI/2+.12,0,0]});
  k.box(.38,.05,.05,.02,'#c96f86',.08,.93,2.32,{seg:1,r:[0,0,.18]});
  // mane: fat golden locks
  for(let i=0;i<7;i++){const f=i/6;k.ball(.36,i%2?Y2:Y,(i%2?.1:-.1),lerp(2.12,.35,f),lerp(.45,-.55,f),{s:[.85,.95,1],n:14});k.ball(.27,i%2?Y:Y2,.44,lerp(1.95,.15,f),lerp(.4,-.42,f),{s:[.6,1.35,.95],r:[.2,0,.15],n:12})}
  k.ball(.3,Y,0,2.12,.92,{s:[1,.8,1.1]});k.ball(.24,Y2,.1,1.98,1.32,{s:[.9,1.1,.8],r:[.4,0,.2]});k.ball(.19,Y,-.08,1.85,1.52,{s:[.8,1.3,.6],r:[.3,0,-.2]});
  k.into(h);g.head=h;return g}

/* ================= BUILDINGS ================= */
const STONE=['#cfc4d6','#bfb4cb','#ddd3df','#c6b9c4'],CST=['#f4e6cd','#ead7b8','#fff2dd','#e6cfae'];
const cone=(k,r,h,x,y,z,cols,n=20,rows=4,under='#5a4a68')=>{for(let i=0;i<rows;i++){const f=i/rows,f2=(i+1)/rows,a=r*(1-f)**1.08,b=r*(1-f2)**1.08+.06*r;k.add(lathe([[a*.8,y+h*f-.02],[a*.98,y+h*f-.03*h/rows],[a*1.05,y+h*f+.06*h/rows],[a,y+h*f+.2*h/rows],[i===rows-1?.0001:b*.86,y+h*f2+(i===rows-1?0:.05)]],n),cols[i%2],x,0,z)}
  k.add(lathe([[.0001,y+.02],[r*.96,y+.02]],n),under,x,0,z)};
const flag=(k,x,y,z,s,c)=>{k.cyl(.05*s,1.2*s,.02,'#fff',x,y,z,{n:8});k.ball(.11*s,GOLD,x,y+1.24*s,z,{c:'metal',n:10});k.add(poly([[0,0],[.95*s,.28*s],[0,.56*s]],.07*s,.02),c,x+.04*s,y+.6*s,z,{r:[0,-.35,0]})};
const clods=(k,R,y,n,s,cols,z=1)=>{for(let i=0;i<n;i++){const a=(i+k.r()*.6)/n*PI*2,q=s*(.7+k.r()*.6);k.box(q,q*.8,q,q*.25,cols[i%cols.length],Math.cos(a)*R,y+(k.r()-.5)*s*.5,Math.sin(a)*R*z,{r:[k.r()*3,k.r()*3,k.r()*3],seg:1,j:.08})}};
const DIRT=['#7a4a2b','#8c5733','#693d24'],ROOT='#c99a63';
const root=(k,a,R,y,l,r=.1)=>{l=Math.min(l,y-.12);const c=Math.cos(a),s=Math.sin(a),t=k.r()-.5;k.tube([[c*R*.8,y+.1,s*R*.8],[c*(R+l*.25),y-l*.1,s*(R+l*.25)],[c*(R+l*.3)-s*t*l,y-l*.55,s*(R+l*.3)+c*t*l],[c*(R+l*.05)-s*t*l*.4,y-l,s*(R+l*.05)+c*t*l*.4]],r,ROOT,{r2:r*.25,n:9,k:6,c:'soft'})};

function cowHouse(){const k=new Kit(40),g=G('cowHouse');const hw=3.05,D=5,wh=3.7,y0=.45;
  const R1='#e23a34',R2='#cf2d2c',WH='#fff8ee';
  const top=x=>{x=Math.abs(x);return x>2.25?lerp(5.35,wh,(x-2.25)/(hw-2.25)):lerp(6.5,5.35,x/2.25)};
  // earth pad + joists seen from below
  k.box(6.7,.3,D+.5,.14,'#8c5733',0,.27,0,{seg:2});for(let i=0;i<5;i++)k.box(.34,.22,D+.3,.08,WOOD2,-2.6+i*1.3,.11,0,{seg:1});
  for(let i=0;i<18;i++){const f=i/18*4,s=Math.floor(f),u=(f%1)*2-1;const x=s===0?u*3.2:s===1?3.3:s===2?-u*3.2:-3.3,z=s===0?2.7:s===1?-u*2.6:s===2?-2.7:u*2.6;k.ball(.3,i%2?'#59b552':'#6cc95c',x,.38,z,{s:[1.3,.55,1],n:10})}
  k.box(6.1,.1,D-.2,.03,'#d9b25c',0,.45,0,{seg:1});
  const N=12,w=hw*2/N,plank=(x,yb,z,c)=>{const a=x-w/2,b=x+w/2;k.add(poly([[a,yb],[b,yb],[b,top(b)],...(Math.abs(x)<w*.1?[[x,top(x)]]:[]),[a,top(a)]],.24,.035),c,0,0,z,{j:.04,ao:[.3,2,.82]})};
  for(let i=0;i<N;i++){const x=-hw+w*(i+.5),c=i%2?R1:R2;plank(x,y0,-D/2+.12,c);const inD=Math.abs(x)<1.5;if(inD)plank(x,4.05,D/2-.12,c);else plank(x,y0,D/2-.12,c)}
  for(const s of [-1,1]){for(let i=0;i<9;i++)k.box(.24,wh-y0+.1,(D-.3)/9,.05,i%2?R1:R2,s*(hw-.12),(wh+y0)/2,-D/2+.15+(D-.3)/9*(i+.5),{seg:1,j:.04,ao:[.3,2,.82]});
    k.box(.36,3.4,.36,.09,WH,s*(hw-.06),2.1,D/2-.06);k.box(.36,3.4,.36,.09,WH,s*(hw-.06),2.1,-D/2+.06);
    // side window
    k.box(.14,1.25,1.25,.05,WH,s*hw,2.4,0,{seg:1});k.box(.16,.95,.95,.04,'#ffb347',s*(hw+.01),2.4,0,{seg:1,c:'glow'});k.box(.2,.1,1,.03,WH,s*(hw+.01),2.4,0,{seg:1});k.box(.2,1,.1,.03,WH,s*(hw+.01),2.4,0,{seg:1})}
  // dark inside
  k.box(5.6,.1,D-.5,.02,'#5a1f1f',0,3.95,0,{seg:1});
  // roof rows
  const roof=(x1,y1,x2,y2,n)=>{const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),a=Math.atan2(dy,dx);for(const s of [-1,1])for(let i=0;i<n;i++){const f=(i+.5)/n;k.box(L/n*1.22,.24,D+1.0,.09,i%2?'#5b4668':'#6d557c',s*(x1+dx*f),y1+dy*f+.13,0,{r:[0,0,s*(a+.09)],seg:2})}};
  roof(3.5,3.35,2.3,5.4,4);roof(2.5,5.3,0,6.5,4);k.box(.5,.28,D+1.1,.12,'#4a3856',0,6.72,0);
  for(const z of [D/2+.52,-D/2-.52])for(const s of [-1,1]){const tr=(x1,y1,x2,y2)=>k.box(Math.hypot(x2-x1,y2-y1)+.22,.34,.16,.07,WH,s*(x1+x2)/2,(y1+y2)/2,z,{r:[0,0,s*Math.atan2(y2-y1,x2-x1)],seg:2});tr(3.5,3.3,2.34,5.36);tr(2.34,5.36,0,6.52)}
  // doorway frame, lower half-door with X, doors swung open
  const z=D/2+.06;for(const s of [-1,1]){k.box(.3,3.75,.34,.09,WH,s*1.6,2.3,z);k.at(s*1.72,0,z+.1,s*-.42,()=>{const q=s*.72;k.box(1.4,3.3,.16,.05,R2,q,2.2,0,{seg:1});for(const yy of [.72,2.2,3.68])k.box(1.42,.24,.26,.06,WH,q,yy,0,{seg:1});for(const e of [-.6,.6])k.box(.22,3.2,.25,.06,WH,q+e,2.2,0,{seg:1});for(const yy of [1.46,2.94])for(const e of [-1,1])k.box(.18,1.72,.21,.05,WH,q,yy,0,{r:[0,0,e*.72],seg:1})})}
  k.box(3.6,.34,.4,.1,WH,0,4.18,z);
  // hay hatch
  k.box(1.5,1.25,.2,.08,WH,0,5.2,z-.02);k.box(1.14,.92,.22,.05,'#3a1a1c',0,5.2,z+.01,{seg:1});for(let i=0;i<9;i++)k.ball(.22,i%2?'#ffd35a':'#f2b935',-.45+i*.112,4.88+(i%3)*.07,z+.12,{s:[1,.8,.7],r:[0,0,i],n:8,c:'soft'});
  for(let i=0;i<7;i++)k.tube([[-.4+i*.13,4.95,z+.15],[-.42+i*.14,4.8,z+.32],[-.45+i*.15,4.5+(i%3)*.08,z+.34]],.035,'#ffd35a',{n:4,k:5,c:'soft'});
  // cow face sign on the roof trim
  k.at(0,6.35,z+.6,0,()=>{k.box(1.0,.8,.24,.2,'#fffdf8',0,0,0,{seg:3});k.box(.96,.36,.16,.14,PINK,0,-.2,.13,{seg:3});for(const s of [-1,1]){k.ball(.12,'#fff',s*.22,.13,.13,{c:'gloss',s:[1,1,.4],n:12});k.ball(.055,INK,s*.22,.13,.18,{c:'gloss',n:8});k.ball(.05,'#c2506a',s*.2,-.18,.21,{n:8});k.ball(.2,'#4a2c22',s*.62,.12,0,{s:[1,.55,.5],n:10});k.ball(.11,'#ffe2a8',s*.32,.44,0,{s:[.8,1.2,.8],n:10})}});
  k.into(g);g.cowSpot=G('cowSpot',g,0,.5,.3);return g}

function bathroom(){const k=new Kit(50),g=G('bathroom');const R=2.6,n=14,H=5,gap=1.02; // opening half angle around +z
  // torn floor base
  k.cyl(2.35,.22,.08,'#6f6478',0,.12,0,{n:28,r2:2.62});for(const x of [-1.5,-.5,.5,1.5])k.box(.36,.24,2*Math.sqrt(5.2-x*x),.08,WOOD,x,.12,0,{seg:1});k.cyl(2.66,.24,.1,STONE[2],0,.26,0,{n:32});
  clods(k,2.4,.32,16,.34,['#6f6478','#83778c','#5f5568']);
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const x=i*.5,z=j*.5;if(Math.hypot(x,z)<2.28)k.brick(.48,.48,.08,.015,(i+j)&1?'#8fd6e8':'#ffffff',x,.52,z,{r:[-PI/2,0,0],c:'gloss'})}
  // wall of stone blocks on an arc
  const arc=PI*2-gap*2,ch=.62,rows=8;
  for(let j=0;j<rows;j++){const m=j%2?10:11;for(let i=0;i<m;i++){let a0=gap+arc*(i-(j%2?0:.5))/10,a1=a0+arc/10;a0=Math.max(a0,gap);a1=Math.min(a1,PI*2-gap);const am=(a0+a1)/2,w=(a1-a0)*R*1.02;
    const y=.5+ch*(j+.5);if(j>=4&&j<=5&&Math.abs(am-PI-.0)<.05)continue;
    k.box(w-.03,ch-.03,.46,.1,STONE[(i*3+j*5)%4],Math.sin(am)*(R-.12),y,Math.cos(am)*(R-.12),{r:[0,am,0],seg:1,j:.05,ao:[.2,1.6,.85]})}}
  // inner tiled wainscot + plaster
  const inner=(r,y1,y2,c,cl)=>{const q=new T.CylinderGeometry(r,r,y2-y1,28,1,true,gap+.02,arc-.04);q.scale(-1,1,1);q.scale(-1,1,1);const ix=q.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}const nn=q.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,-nn.getX(i),0,-nn.getZ(i));k.add(q,c,0,(y1+y2)/2,0,{c:cl})};
  inner(2.24,2.6,5.5,'#ffe3c2');inner(2.22,.5,2.6,'#6cc7dd','gloss');
  for(let i=0;i<22;i++){const a=gap+.08+(arc-.16)*i/21;k.brick(.3,.16,.1,.03,'#fff',Math.sin(a)*2.2,2.62,Math.cos(a)*2.2,{r:[0,a,0],c:'gloss'});k.brick(.03,2,.03,.01,'#d8f4fb',Math.sin(a)*2.2,1.55,Math.cos(a)*2.2,{r:[0,a,0],seg:1})}
  for(const y of [1.05,1.57,2.09]){k.tor(2.2,.018,'#d8f4fb',0,y,0,{r:[PI/2,0,PI/2-gap-arc],arc:arc,n:28,k:4})}
  // opening pillars + arch lintel
  for(const s of [-1,1])for(let j=0;j<6;j++)k.box(.56,.8,.62,.12,STONE[(j+(s>0?1:0))%4],s*Math.sin(gap)*(R-.12),.9+j*.8,Math.cos(gap)*(R-.12),{r:[0,s*gap,0],seg:2,j:.04});
  // round window behind the king
  k.at(0,4.05,-2.2,0,()=>{k.tor(.56,.11,WOOD,0,0,0,{n:28});k.ball(.52,'#ffb347',0,0,-.05,{s:[1,1,.08],c:'glow',n:20});k.box(.08,1.05,.08,.03,WOOD,0,0,.05,{seg:1});k.box(1.05,.08,.08,.03,WOOD,0,0,.05,{seg:1})});
  // roof
  k.add(lathe([[2.3,5.38],[2.72,5.38],[2.82,5.46],[2.82,5.6],[2.72,5.68],[2.2,5.68],[2.2,5.5],[2.3,5.38]],36),GOLD,0,0,0,{c:'metal'});
  cone(k,2.95,1.75,0,5.6,0,['#3b5fe0','#2f4fc6'],28,4,'#f0d3b0');k.ball(.2,GOLD,0,7.4,0,{c:'metal'});
  // tub with claw feet, water, bubbles
  const tub=(a,b,p)=>{const q=lathe(p,36);q.scale(a,1,b);q.computeVertexNormals();return q};
  k.add(tub(1.72,1.42,[[.0001,.72],[.7,.72],[.84,.82],[.93,1.2],[.97,1.6],[1.06,1.66],[1.07,1.74],[1.0,1.78],[.92,1.74],[.9,1.5],[.0001,1.45]]),'#ffffff',0,0,.15,{c:'gloss'});
  k.add(tub(1.72,1.42,[[1.05,1.6],[1.1,1.65],[1.1,1.76],[1.05,1.81],[1.0,1.8]]),GOLD,0,0,.15,{c:'metal'});
  for(const x of [-1,1])for(const z of [-1,1])k.ball(.2,GOLD,x*1.12,.7,.15+z*.85,{c:'metal',s:[1,.95,1],n:12});
  k.ball(1,'#7fd4f2',0,1.62,.15,{s:[1.56,.05,1.3],n:24,c:'gloss'});
  const r=k.r;for(let i=0;i<64;i++){const a=r()*PI*2,f=Math.sqrt(r()),x=Math.cos(a)*f*1.55,z=Math.sin(a)*f*1.24+.15;if(Math.hypot(x/.85,(z+.6)/.62)<1)continue;const s=.13+r()*.17;k.ball(s,['#ffffff','#f4fbff','#ffe9f6','#e4f6ff'][i%4],x,1.68+r()*.16+f*.05,z,{c:'gloss',n:10})}
  for(const [x,y,z,s] of [[-1.4,1.5,1.1,.2],[-1.2,1.25,1.25,.15],[1.0,1.55,1.4,.2],[1.15,1.28,1.3,.13],[.75,1.8,1.3,.26],[-.95,1.86,1.15,.27],[-.5,.66,1.75,.16],[-.25,.64,1.9,.11],[1.4,1.85,.85,.24]])k.ball(s,'#ffffff',x,y,z,{c:'gloss',n:14});
  // duck
  k.at(.12,1.86,1.3,.4,()=>{k.ball(.25,'#ffd21f',0,.05,-.02,{s:[1,.8,1.25],c:'gloss'});k.ball(.18,'#ffd21f',0,.33,.12,{c:'gloss'});k.ball(.09,'#ff8a1c',0,.3,.31,{s:[1.1,.45,1],c:'gloss',n:10});k.ball(.09,'#ffd21f',0,.16,-.33,{s:[1,.8,1.2],r:[.6,0,0],n:10});for(const s of [-1,1])k.ball(.034,INK,s*.09,.39,.265,{c:'gloss',n:8})});
  // gold tap, towel, shelf
  k.tube([[1.55,1.75,-.55],[1.55,2.3,-.55],[1.4,2.46,-.45],[1.2,2.36,-.32]],.08,GOLD,{c:'metal',n:12,k:10});k.box(.4,.08,.08,.03,GOLD,1.55,2.12,-.5,{c:'metal',seg:1});
  k.at(-1.82,0,-.98,1.05,()=>{k.box(.95,.09,.09,.04,GOLD,0,3.35,.0,{c:'metal',seg:1});k.box(.66,1.1,.12,.05,'#ff7fa8',0,2.85,.05,{c:'soft'});k.box(.67,.12,.14,.04,'#fff',0,2.5,.05,{c:'soft',seg:1})});
  k.tube([[2.45,.95,-.9],[2.9,.95,-1.05],[3.0,.7,-1.1],[3.02,.45,-1.1]],.13,'#b9703c',{c:'metal',n:10,k:10});
  // scalloped roof tiles
  for(let j=0;j<4;j++){const m=[26,20,14,8][j],rr=2.95*(1-j/4)**1.08*1.03;for(let i=0;i<m;i++){const a=(i+j%2*.5)/m*PI*2;k.ball(.36,j%2?'#2f4fc6':'#3b5fe0',Math.cos(a)*rr*.965,5.62+1.75*j/4,Math.sin(a)*rr*.965,{s:[.36,.42,1.0*(rr*PI*2/m)/.72],r:[0,-a,0],n:9})}}
  k.into(g);g.seat=G('seat',g,0,1.12,-.62);return g}

function castleMini(){const k=new Kit(60),g=G('castleMini'),Y=4.2;
  const blue=['#3f6af0','#3156d2'],pk=['#ff6f9c','#ee5687'];
  // ---- torn chunk of earth
  const blob=(r,r2,y,h,col,o={})=>{const q=rcyl(r,h,Math.min(.3,h*.4),30,r2),p=q.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),a=Math.atan2(Z,X),f=1+.035*Math.sin(a*5+y)+.03*Math.sin(a*9+y*3);p.setX(i,X*f);p.setZ(i,Z*f*.92)}q.computeVertexNormals();return k.add(q,col,0,y,0,o)};
  blob(6.75,6.95,Y-.55,.55,'#62c254');blob(6.2,6.75,Y-1.35,.95,'#8c5733',{c:'soft'});blob(4.9,6.1,Y-2.3,1.1,'#7a4a2b',{c:'soft'});blob(3.2,4.8,Y-3.3,1.15,'#693d24',{c:'soft'});blob(1.9,3.1,0,1.05,'#5a331f',{c:'soft'});
  clods(k,6.35,Y-1.0,26,.85,DIRT,.92);clods(k,5.4,Y-1.9,20,.95,[...DIRT,'#a9a0b0'],.92);clods(k,4.0,Y-2.8,15,.95,DIRT,.92);clods(k,2.5,.65,10,.75,[...DIRT,'#a9a0b0'],.92);clods(k,1.2,.55,5,.6,DIRT);
  for(let i=0;i<30;i++){const a=i/30*PI*2;k.ball(.42,i%2?'#6fd05e':'#54b34a',Math.cos(a)*6.85,Y-.32-(i%3)*.08,Math.sin(a)*6.3,{s:[1,.8+(i%3)*.25,1],n:10})}
  for(let i=0;i<13;i++)root(k,i/13*PI*2+k.r()*.3,6.1-(i%3)*.9,Y-1.4-(i%3)*.55,1.5+k.r()*1.0,.15);for(let i=0;i<6;i++)root(k,i/6*PI*2+.4,3.1,1.2,.95,.12);
  // ---- castle helpers
  const bricks=(r,h,x,y,z,n)=>{for(let i=0;i<n;i++){const a=k.r()*PI*2,b=y+.4+k.r()*(h-.9);k.brick(.5,.24,.12,.035,CST[1+(i%3)],x+Math.sin(a)*r*.985,b,z+Math.cos(a)*r*.985,{r:[0,a,0]})}};
  const win=(x,y,z,a,s=1)=>k.at(x,y,z,a,()=>{const p=(w,h)=>{const q=[[-w,0],[w,0]];for(let i=0;i<=8;i++){const t=i/8*PI;q.push([Math.cos(t)*w,h+Math.sin(t)*w])}return q};k.add(poly(p(.3*s,.62*s),.16,.03),'#c9a987',0,-.05*s,0);k.add(poly(p(.2*s,.58*s),.2,.01),'#ffb347',0,0,.01,{c:'glow'})});
  const cren=(r,x,y,z,n,s)=>{k.cyl(r+.16,.3,.08,CST[1],x,y-.16,z,{n:22});for(let i=0;i<n;i++){const a=i/n*PI*2;k.brick(s,.42,.3,.05,CST[2],x+Math.sin(a)*(r+.02),y+.32,z+Math.cos(a)*(r+.02),{r:[0,a,0]})}};
  const tower=(x,z,r,h,rc,cs,o={})=>{k.cyl(r*1.14,.5,.12,CST[3],x,Y-.05,z,{n:22});k.cyl(r,h,.08,CST[0],x,Y,z,{n:22,ao:[Y,Y+2.5,.8]});bricks(r,h,x,Y,z,Math.round(r*h*1.4));cren(r,x,Y+h,z,Math.round(r*8),.36);
    if(rc){k.cyl(r*.86,.5,.05,CST[0],x,Y+h,z,{n:20});cone(k,r*1.22,rc,x,Y+h+.42,z,cs,18,4);k.ball(.13,GOLD,x,Y+h+rc+.48,z,{c:'metal',n:10})}};
  // corner towers and curtain walls
  const X=4.7,Zf=3.3,Zb=-3.5;
  tower(X,Zf,1.05,3.9,2.0,blue);tower(-X,Zf,1.05,3.9,2.0,blue);tower(X-.2,Zb,1.05,4.6,2.1,pk);tower(-X+.2,Zb,1.05,4.6,2.1,pk);
  const wall=(x1,z1,x2,z2)=>{const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);k.at((x1+x2)/2,Y,(z1+z2)/2,Math.atan2(-dz,dx),()=>{k.box(L,2.5,.7,.1,CST[0],0,1.2,0,{ao:[Y,Y+2,.8]});k.box(L,.22,.9,.08,CST[1],0,2.45,0,{seg:1});const n=Math.round(L/.75);for(let i=0;i<n;i++)k.brick(.42,.42,.8,.05,CST[2],(i+.5-n/2)*L/n,2.76,0);for(let i=0;i<L*2.2;i++)for(const s of [-1,1])k.brick(.52,.24,.1,.035,CST[1+i%3],(k.r()-.5)*(L-1),.45+k.r()*1.6,s*.35)})};
  wall(-X,Zf,-1.5,Zf);wall(1.5,Zf,X,Zf);wall(-X,Zb,X,Zb);wall(-X,Zb,-X,Zf);wall(X,Zf,X,Zb);
  // gatehouse
  tower(-1.55,Zf+.15,.72,3.5,1.5,blue);tower(1.55,Zf+.15,.72,3.5,1.5,blue);k.box(2.4,3.5,1.1,.12,CST[0],0,Y+1.7,Zf,{ao:[Y,Y+2,.8]});for(let i=0;i<4;i++)k.box(.4,.42,1.15,.08,CST[2],-.9+i*.6,Y+3.6,Zf,{seg:1});
  k.at(0,Y,Zf+.56,0,()=>{const p=(w,h)=>{const q=[[-w,0],[w,0]];for(let i=0;i<=10;i++){const t=i/10*PI;q.push([Math.cos(t)*w,h+Math.sin(t)*w])}return q};k.add(poly(p(.98,1.3),.2,.05),'#c9a987');k.add(poly(p(.78,1.28),.28,.03),WOOD);for(const x of [-.4,0,.4])k.box(.05,1.95,.04,.01,WOOD2,x,1,.15,{seg:1});for(const y of [.5,1.3])k.box(1.5,.12,.06,.03,GOLD,0,y,.16,{seg:1,c:'metal'});k.ball(.09,GOLD,.18,.95,.2,{c:'metal',n:10})});
  k.add(heart(.75,.1,.05),RED,0,Y+2.85,Zf+.58,{c:'gloss'});
  // path that ends at the torn edge
  k.box(1.7,.16,3.1,.07,'#e8cf9a',0,Y+.03,Zf+1.75,{c:'soft'});for(let i=0;i<9;i++)k.box(.6,.12,.42,.05,'#d3b680',(i%2?.38:-.4),Y+.08,Zf+.8+i*.3,{seg:1,j:.06});
  // keep
  k.box(5,5.4,4,.18,CST[0],0,Y+2.6,-.9,{ao:[Y+1.5,Y+4,.82]});k.box(5.3,.3,4.3,.1,CST[1],0,Y+5.3,-.9);
  for(let i=0;i<7;i++)for(const z of [1.15,-2.95])k.box(.42,.46,.34,.08,CST[2],-2.4+i*.8,Y+5.65,z,{seg:1});for(let i=1;i<5;i++)for(const x of [-2.45,2.45])k.box(.34,.46,.42,.08,CST[2],x,Y+5.65,1.15-i*.82,{seg:1});
  for(let i=0;i<16;i++)k.brick(.56,.26,.1,.035,CST[1+i%3],(k.r()-.5)*4.2,Y+2.7+k.r()*2.3,1.1);for(let i=0;i<22;i++)k.brick(.56,.26,.1,.035,CST[1+i%3],(i%2?1:-1)*2.5,Y+2.8+k.r()*2.2,-.9+(k.r()-.5)*3.2,{r:[0,PI/2,0]});for(let i=0;i<14;i++)k.brick(.56,.26,.1,.035,CST[1+i%3],(k.r()-.5)*4.2,Y+2.8+k.r()*2.3,-2.9);
  for(const x of [-1.6,1.6])win(x,Y+3.55,1.12,0,1.25);for(const x of [-1.5,0,1.5])win(x,Y+3.5,-2.92,PI,1.15);for(const s of [-1,1])for(const z of [-2,.1])win(s*2.52,Y+3.5,z,s*PI/2,1.15);
  // princess balcony
  k.box(1.7,.24,.85,.09,CST[1],0,Y+3.35,1.45);win(0,Y+3.45,1.12,0,1.7);for(let i=0;i<6;i++)k.cyl(.07,.42,.03,'#fff',-.72+i*.288,Y+3.45,1.8,{n:8});k.box(1.72,.12,.16,.05,PINK,0,Y+3.92,1.8,{seg:1});for(let i=0;i<7;i++)k.ball(.13,i%2?'#ff5c93':'#ffd0e0',-.72+i*.24,Y+3.36+(i%2)*.05,1.9,{n:8});
  // big towers of the keep
  const T2=(x,z,r,y,h,rc,cs)=>{k.cyl(r,h,.08,CST[0],x,Y+y,z,{n:22});bricks(r,h,x,Y+y,z,Math.round(r*h*1.5));cren(r,x,Y+y+h,z,Math.round(r*8),.34);k.cyl(r*.86,.5,.05,CST[0],x,Y+y+h,z,{n:20});cone(k,r*1.25,rc,x,Y+y+h+.42,z,cs,18,5)};
  T2(0,-1.5,1.45,5,3.1,2.9,blue);flag(k,0,Y+11.2,-1.5,1.15,RED);win(0,Y+6.7,-.03,0,1.35);for(const s of [-1,1])win(s*1.47,Y+6.7,-1.5,s*PI/2,1.1);
  T2(-2.35,.75,.72,2.6,4.1,1.9,pk);T2(2.35,.75,.72,2.6,4.1,1.9,pk);for(const s of [-1,1]){win(s*2.35,Y+5.3,1.46,0,.9);flag(k,s*2.35,Y+8.9,.75,.75,GOLD)}
  for(const s of [-1,1]){win(s*X,Y+2.6,Zf+1.04,0,1.05);win(s*(X+1.04),Y+2.6,Zf,s*PI/2,1.05);win(s*(X-.2),Y+3.2,Zb-1.04,PI,1.05);win(s*1.55,Y+2.4,Zf+.87,0,.7);flag(k,s*X,Y+6.3,Zf,.8,RED)}
  // small trees
  for(const [x,z,s] of [[-3.1,5,.95],[3.2,5,.85],[-5.9,.6,.75],[6,-.3,.8],[2.4,5.45,.55]]){k.cyl(.14*s,.6*s,.04,WOOD,x,Y-.05,z,{n:8});k.ball(.62*s,'#3fa548',x,Y+.95*s,z,{n:14});k.ball(.44*s,'#55bf58',x+.1*s,Y+1.5*s,z+.05,{n:12})}
  k.into(g);g.groundY=Y;g.balcony=G('balcony',g,0,Y+3.47,1.5);g.gate=G('gate',g,0,Y,Zf+.9);return g}

const MAKE={bread,bigBarbell,cow,cowHouse,bathroom,whiteHorse,cake,cakeSlice,note,crown,bed,bouquet,ringBox,throne,cup,castleMini};
// one of each prop. props.make('bread') gives a fresh independent copy (keeps legs/head/open/setText working, unlike .clone()).
export function makeProps(){const p={};for(const n in MAKE)p[n]=MAKE[n]();Object.defineProperty(p,'make',{value:n=>MAKE[n](),enumerable:false});return p}
