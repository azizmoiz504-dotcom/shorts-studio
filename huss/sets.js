// sets.js - all scenery. Everything static is baked into one mesh per material per set (see Bake).
import * as T from 'three';
import {canvasTex,rng,lerp,clamp} from './util.js';

/* ---------- textures (near-white greys: the colour comes from vertex colours) ---------- */
const tx={};
const speck=(g,w,h,R,n,a,s=3)=>{for(let i=0;i<n;i++){g.fillStyle=R()<.5?`rgba(40,30,60,${a*R()})`:`rgba(255,255,255,${a*1.3*R()})`;const r=.6+R()*s,x=R()*w,y=R()*h;for(const dx of[0,-w])for(const dy of[0,-h]){g.beginPath();g.ellipse(x+dx+(x<20?w*0:0),y+dy,r,r*.8,0,0,7);g.fill()}}};
const wrap=(w,h,f)=>{for(const x of[-w,0,w])for(const y of[-h,0,h])f(x,y)};
const TEX={
 stone:()=>canvasTex(256,256,(g,w,h)=>{const R=rng(3);g.fillStyle='#efedf0';g.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){const x=R()*w,y=R()*h,r=20+R()*45,d=R()<.5;wrap(w,h,(a,b)=>{const q=g.createRadialGradient(x+a,y+b,0,x+a,y+b,r);q.addColorStop(0,d?'rgba(120,110,150,.16)':'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x+a-r,y+b-r,2*r,2*r)})}
  speck(g,w,h,R,420,.16,2.2)}),
 wood:()=>canvasTex(256,512,(g,w,h)=>{const R=rng(5);g.fillStyle='#f0e8e0';g.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){const x=R()*w,a=2+R()*5,k=1+Math.floor(R()*2),p=R()*7;g.strokeStyle=R()<.72?`rgba(70,30,10,${.06+R()*.2})`:'rgba(255,255,255,.28)';g.lineWidth=.8+R()*2.6;for(const o of[-w,0,w]){g.beginPath();for(let y=0;y<=h;y+=16)g.lineTo(x+o+Math.sin(y/h*6.2832*k+p)*a,y);g.stroke()}}
  for(let i=0;i<3;i++){const x=40+R()*176,y=60+R()*390;for(let r=13;r>2;r-=3.4){g.strokeStyle='rgba(70,30,10,.3)';g.lineWidth=1.6;g.beginPath();g.ellipse(x,y,r*.6,r*1.5,0,0,7);g.stroke()}}}),
 brick:()=>canvasTex(512,512,(g,w,h)=>{const R=rng(9);g.fillStyle='#a59fb0';g.fillRect(0,0,w,h);const n=8,H=h/n;
  for(let j=0;j<n;j++){let x=(j%2?-48:0)-8;while(x<w-(j%2?48:0)-10){let bw=[64,96,80][Math.floor(R()*3)];const end=w-(j%2?48:0)-8;if(end-x-bw<50)bw=end-x;const v=212+R()*40|0;for(const o of[0,w]){g.fillStyle=`rgb(${v},${v-3},${v})`;g.beginPath();g.roundRect(x+o+3,j*H+3,bw-6,H-6,9);g.fill();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=3;g.beginPath();g.moveTo(x+o+12,j*H+6);g.lineTo(x+o+bw-12,j*H+6);g.stroke();g.strokeStyle='rgba(60,45,90,.25)';g.beginPath();g.moveTo(x+o+12,j*H+H-6);g.lineTo(x+o+bw-12,j*H+H-6);g.stroke()}x+=bw}}
  speck(g,w,h,R,500,.1,2)}),
 cobble:()=>canvasTex(512,512,(g,w,h)=>{const R=rng(12);g.fillStyle='#aa9a98';g.fillRect(0,0,w,h);const n=8,c=w/n;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5+(j%2?.5:0))*c+(R()-.5)*8,y=(j+.5)*c+(R()-.5)*7,rx=c*(.41+R()*.06),ry=c*(.39+R()*.07),v=212+R()*34|0,a=(R()-.5)*.5,t=R()*14|0;
   wrap(w,h,(ox,oy)=>{const X=x+ox,Y=y+oy;if(X<-c||X>w+c||Y<-c||Y>h+c)return;g.save();g.translate(X,Y);g.rotate(a);g.fillStyle='rgba(50,35,60,.45)';g.beginPath();g.roundRect(-rx,-ry+4,2*rx,2*ry,c*.3);g.fill();const q=g.createRadialGradient(-rx*.3,-ry*.4,2,0,0,rx*1.35);q.addColorStop(0,`rgb(${Math.min(255,v+22)},${Math.min(255,v+18)},${v+8})`);q.addColorStop(1,`rgb(${v-26},${v-32},${v-28-t})`);g.fillStyle=q;g.beginPath();g.roundRect(-rx,-ry,2*rx,2*ry,c*.3);g.fill();g.restore()})}
  speck(g,w,h,R,300,.12,2)}),
 grass:()=>canvasTex(512,512,(g,w,h)=>{const R=rng(14);g.fillStyle='#dfe6d2';g.fillRect(0,0,w,h);
  for(let i=0;i<34;i++){const x=R()*w,y=R()*h,r=40+R()*70,d=R()<.5;wrap(w,h,(a,b)=>{const q=g.createRadialGradient(x+a,y+b,0,x+a,y+b,r);q.addColorStop(0,d?'rgba(90,130,70,.22)':'rgba(255,255,200,.3)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x+a-r,y+b-r,2*r,2*r)})}
  for(let i=0;i<1500;i++){const x=R()*w,y=R()*h,l=6+R()*11,t=(R()-.5)*8;g.strokeStyle=R()<.5?`rgba(60,110,50,${.15+R()*.25})`:`rgba(255,255,190,${.2+R()*.35})`;g.lineWidth=1.6;for(const o of[0,h]){g.beginPath();g.moveTo(x,y+o);g.lineTo(x+t,y+o-l);g.stroke()}}}),
 roof:()=>canvasTex(512,512,(g,w,h)=>{const R=rng(17);g.fillStyle='#8f8088';g.fillRect(0,0,w,h);const n=8,c=w/n;
  for(let j=-1;j<=n;j++){const vs=[...Array(n)].map((_,i)=>rng(((j+n)%n)*31+i*7+1)());for(let i=-1;i<=n;i++){const v=200+vs[(i+n)%n]*52|0,x=(i+(j&1?.5:0))*c,y=j*c;g.fillStyle='rgba(40,20,40,.4)';g.beginPath();g.roundRect(x+1,y-c*.4+7,c-2,c*1.4,[0,0,c*.45,c*.45]);g.fill();const q=g.createLinearGradient(0,y,0,y+c);q.addColorStop(0,`rgb(${v-60},${v-64},${v-60})`);q.addColorStop(.6,`rgb(${v},${v-4},${v-4})`);q.addColorStop(1,`rgb(${Math.min(255,v+16)},${v+4},${v})`);g.fillStyle=q;g.beginPath();g.roundRect(x+2,y-c*.4,c-4,c*1.4,[0,0,c*.45,c*.45]);g.fill()}}}),
 marble:()=>canvasTex(512,512,(g,w,h)=>{const R=rng(21),c=w/2;for(let j=0;j<2;j++)for(let i=0;i<2;i++){g.fillStyle=(i+j)%2?'#f6ead9':'#c9a99c';g.fillRect(i*c,j*c,c,c);g.save();g.beginPath();g.rect(i*c,j*c,c,c);g.clip();for(let k=0;k<9;k++){g.strokeStyle=`rgba(${(i+j)%2?'190,150,130':'255,240,225'},${.12+R()*.22})`;g.lineWidth=1+R()*4;let x=i*c+R()*c,y=j*c;g.beginPath();g.moveTo(x,y);for(let s=0;s<6;s++){x+=(R()-.5)*90;y+=c/5;g.lineTo(x,y)}g.stroke()}g.restore();g.strokeStyle='rgba(120,80,70,.55)';g.lineWidth=5;g.strokeRect(i*c,j*c,c,c);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.strokeRect(i*c+5,j*c+5,c-10,c-10)}}),
 carpet:()=>canvasTex(512,512,(g,w,h)=>{const R=rng(23);g.fillStyle='#c3152f';g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(120,0,25,.5)';g.lineWidth=4;for(let j=0;j<2;j++)for(let i=0;i<3;i++){const x=w*(.25+i*.25),y=h*(.25+j*.5);g.save();g.translate(x,y);g.scale(.9,1.5);g.rotate(.785);g.strokeRect(-26,-26,52,52);g.fillStyle='rgba(255,120,90,.35)';g.fillRect(-9,-9,18,18);g.restore()}
  for(const s of[0,1]){g.save();if(s){g.translate(w,0);g.scale(-1,1)}g.fillStyle='#8f0c25';g.fillRect(0,0,64,h);g.fillStyle='#ffc53d';g.fillRect(8,0,14,h);g.fillRect(52,0,7,h);for(let y=16;y<h;y+=32){g.beginPath();g.arc(37,y,6,0,7);g.fill()}g.restore()}
  for(let i=0;i<9000;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.07)';g.fillRect(R()*w,R()*h,2,2)}}),
 paper:()=>canvasTex(256,256,(g,w,h)=>{g.fillStyle='#ff9fc4';g.fillRect(0,0,w,h);g.fillStyle='#ffb4d2';g.fillRect(0,0,w/2,h);const H=(x,y,s)=>{g.fillStyle='#ffe0ec';heartPath(g,x,y,s);g.fill()};H(64,70,20);H(192,198,20)}),
};
const tex=n=>tx[n]??=TEX[n]();
function heartPath(g,x,y,s){g.beginPath();g.moveTo(x,y+s);g.bezierCurveTo(x-s*1.6,y-s*.1,x-s*.9,y-s*1.25,x,y-s*.45);g.bezierCurveTo(x+s*.9,y-s*1.25,x+s*1.6,y-s*.1,x,y+s);g.closePath()}
const COL=['#e8274b','#ffb627','#2f7bf0','#19b37d','#a647e8','#ff7bac','#ff7a2e','#35c9e8'];
function stainTex(kind,seed){const round=kind==='rose';return canvasTex(round?512:256,512,(g,w,h)=>{const R=rng(seed);g.fillStyle='#120a20';g.fillRect(0,0,w,h);g.lineJoin='round';
  const pane=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(p=>g.lineTo(...p));g.closePath();g.fill();g.fillStyle=R()<.5?`rgba(255,255,255,${R()*.16})`:`rgba(30,0,70,${R()*.22})`;g.fill();g.strokeStyle='#1a1026';g.lineWidth=round?6:5;g.stroke()};
  if(round){const c=w/2;for(const[a,b,n,o]of[[178,256,24,0],[108,178,12,.13],[52,108,12,0],[0,52,6,0]])for(let i=0;i<n;i++){const t0=(i+o)/n*6.2832,t1=(i+1+o)/n*6.2832,p=[];for(let k=0;k<=4;k++){const t=lerp(t0,t1,k/4);p.push([c+Math.cos(t)*b,c+Math.sin(t)*b])}for(let k=4;k>=0;k--){const t=lerp(t0,t1,k/4);p.push([c+Math.cos(t)*a,c+Math.sin(t)*a])}pane(p,COL[(i*(n===24?3:1)+(a|0))%8])}
   g.fillStyle='#ff3d6e';heartPath(g,c,c+4,44);g.fill();g.strokeStyle='#ffd76a';g.lineWidth=6;g.stroke()}
  else{const nx=4,ny=10,P=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push([i/nx*w+(i%nx?(R()-.5)*26:0),j/ny*h+(j%ny?(R()-.5)*22:0)]);const cs=[COL[seed%8],COL[(seed+2)%8],COL[(seed+5)%8],'#ffe9a8'];
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=P[j*(nx+1)+i],b=P[j*(nx+1)+i+1],c=P[(j+1)*(nx+1)+i+1],d=P[(j+1)*(nx+1)+i];if((i+j)%2){pane([a,b,c],cs[R()*4|0]);pane([a,c,d],cs[R()*4|0])}else{pane([a,b,d],cs[R()*4|0]);pane([b,c,d],cs[R()*4|0])}}
   for(const y of[.32,.68]){g.save();g.translate(w/2,h*y);g.beginPath();g.arc(0,0,66,0,7);g.fillStyle='#fff0bd';g.fill();g.strokeStyle='#1a1026';g.lineWidth=7;g.stroke();g.fillStyle=y<.5?'#ff3d6e':COL[(seed+3)%8];if(y<.5)heartPath(g,0,2,36);else{g.beginPath();for(let k=0;k<12;k++){const r=k%2?20:50,t=k/12*6.2832;g.lineTo(Math.cos(t)*r,Math.sin(t)*r)}g.closePath()}g.fill();g.lineWidth=5;g.stroke();g.restore()}}
  g.strokeStyle='#1a1026';g.lineWidth=12;if(!round)g.strokeRect(0,0,w,h)})}

/* ---------- materials ---------- */
const ms={};
const std=(o)=>new T.MeshStandardMaterial({vertexColors:true,...o});
const MAT={ // uv = texture repeats per unit
 stone:()=>[std({map:tex('stone'),roughness:.68}),.25],
 wood:()=>[std({map:tex('wood'),roughness:.52}),[.55,.22]],
 brick:()=>[std({map:tex('brick'),roughness:.72}),.17],
 cobble:()=>[std({map:tex('cobble'),roughness:.66}),.16],
 grass:()=>[std({map:tex('grass'),roughness:.9}),.13],
 roof:()=>[std({map:tex('roof'),roughness:.5}),.22],
 marble:()=>[std({map:tex('marble'),roughness:.22}),.24],
 toy:()=>[std({roughness:.42}),0],
 matte:()=>[std({roughness:.85}),0],
 cloth:()=>[std({roughness:.72,side:T.DoubleSide}),0],
 gold:()=>[std({roughness:.3,metalness:.28,emissive:0x5a3000,emissiveIntensity:.35}),0],
 iron:()=>[std({roughness:.42,metalness:.3}),0],
 carpet:()=>[std({map:tex('carpet'),roughness:.88}),0],
 paper:()=>[new T.MeshBasicMaterial({map:tex('paper'),vertexColors:true}),.5],
 room:()=>{const m=std({roughness:.6,side:T.DoubleSide});m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.34,.24,.27);')};return[m,0]},
 glow:()=>[new T.MeshBasicMaterial({vertexColors:true}),0],
};
const M=n=>ms[n]??=MAT[n]();
const C=(c,k=1)=>new T.Color(c).multiplyScalar(k);

/* ---------- Bake: collects transformed geometry, one mesh per material ---------- */
const V=new T.Vector3,Nn=new T.Vector3,E=new T.Euler,Q=new T.Quaternion,L=new T.Matrix4,N3=new T.Matrix3;
class Bake{
 constructor(cast=true,seed=1){this.m={};this.st=[new T.Matrix4()];this.cast=cast;this.R=rng(seed)}
 at(x,y,z,ry,f,s=1){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(s,s,s));this.st.push(this.st.at(-1).clone().multiply(m));f();this.st.pop();return this}
 // o: c colour, j brightness jitter, rx ry rz, s scale (number|array), ao darkening at the bottom 0..1, drop 'z-'|'y-'|'zy' hidden faces, keep = keep the geometry's own uv, turn = grain along x
 add(geo,mn,x=0,y=0,z=0,o={}){const b=this.m[mn]??={p:[],n:[],u:[],c:[]},R=this.R,g=geo.index?(geo.userData.ni??=geo.toNonIndexed()):geo,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,uvs=M(mn)[1];
  const s=o.s==null?[1,1,1]:Array.isArray(o.s)?o.s:[o.s,o.s,o.s];
  E.set(o.rx||0,o.ry||0,o.rz||0,o.ord||'XYZ');const dr=o.drop??this.dd;Q.setFromEuler(E);L.compose(V.set(x,y,z),Q,new T.Vector3(1,1,1)).premultiply(this.st.at(-1));N3.getNormalMatrix(L);
  const col=o.c?.isColor?o.c:C(o.c??0xffffff),k=1+(R()-.5)*2*(o.j||0),ou=o.keep?0:R(),ov=o.keep?0:R();
  geo.boundingBox||geo.computeBoundingBox();const y0=geo.boundingBox.min.y,yh=geo.boundingBox.max.y-y0||1,su=Array.isArray(uvs)?uvs:[uvs,uvs],flip=s[0]*s[1]*s[2]<0;
  for(let i=0;i<P.count;i+=3){
   if(dr){let zz=0,yy=0;for(let q=0;q<3;q++){zz+=N.getZ(i+q);yy+=N.getY(i+q)}if(dr[0]==='z'&&zz<-1.2)continue;if((dr==='y-'||dr==='zy')&&yy<-1.2)continue}
   const ax=Math.abs(N.getX(i)+N.getX(i+1)+N.getX(i+2)),ay=Math.abs(N.getY(i)+N.getY(i+1)+N.getY(i+2)),az=Math.abs(N.getZ(i)+N.getZ(i+1)+N.getZ(i+2));
   for(const q of flip?[0,2,1]:[0,1,2]){const v=i+q,px=P.getX(v)*s[0],py=P.getY(v)*s[1],pz=P.getZ(v)*s[2];
    if(uvs&&!o.keep){let a,c;if(ay>=ax&&ay>=az){a=px;c=pz}else if(ax>az){a=pz;c=py}else{a=px;c=py}if(o.turn)[a,c]=[c,a];if(o.flat){a=x+px;c=y+py;b.u.push(a*su[0],c*su[1])}else b.u.push(a*su[0]+ou,c*su[1]+ov)}
    else b.u.push(U?U.getX(v):0,U?U.getY(v):0);
    V.set(px,py,pz).applyMatrix4(L);b.p.push(V.x,V.y,V.z);Nn.set(N.getX(v)/s[0],N.getY(v)/s[1],N.getZ(v)/s[2]).applyMatrix3(N3).normalize();b.n.push(Nn.x,Nn.y,Nn.z);
    const f=k*(o.ao?lerp(1-o.ao,1,clamp((P.getY(v)-y0)/yh)):1);b.c.push(col.r*f,col.g*f,col.b*f)}}
  return this}
 done(parent){for(const n in this.m){const b=this.m[n],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));const a=new T.Mesh(g,M(n)[0]);a.name=n;const e=n==='glow'||n==='paper';a.castShadow=this.cast&&!e;a.receiveShadow=!e&&this.cast;parent.add(a)}this.m={};return parent}
}

/* ---------- geometry kit ---------- */
const gk={},G=(k,f)=>gk[k]??=f();
const box=(w,h,d)=>G('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d));
// cheap rounded block, 44 triangles: flat faces, bevels shaded smoothly from face to face
const br=(w,h,d,r=.1)=>{w=+w.toFixed(2);h=+h.toFixed(2);d=+d.toFixed(2);return G('r'+[w,h,d,r],()=>{r=Math.min(r,w/2.2,h/2.2,d/2.2);const H=[w/2,h/2,d/2],p=[],n=[],pt=(sg,ax)=>{const q=[0,1,2].map(i=>sg[i]*(H[i]-(i===ax?0:r))),m=[0,0,0];m[ax]=sg[ax];return[q,m]};
 const tri=(a,b,c,o)=>{const u=b[0].map((v,i)=>v-a[0][i]),v=c[0].map((q,i)=>q-a[0][i]),k=(u[1]*v[2]-u[2]*v[1])*o[0]+(u[2]*v[0]-u[0]*v[2])*o[1]+(u[0]*v[1]-u[1]*v[0])*o[2];for(const e of k>0?[a,b,c]:[a,c,b]){p.push(...e[0]);n.push(...e[1])}},quad=(a,b,c,e,o)=>{tri(a,b,c,o);tri(a,c,e,o)};
 for(let ax=0;ax<3;ax++){const i=(ax+1)%3,j=(ax+2)%3;for(const s of[-1,1]){const P=(a,b)=>{const g=[0,0,0];g[ax]=s;g[i]=a;g[j]=b;return pt(g,ax)},o=[0,0,0];o[ax]=s;quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),o)}
  for(const a of[-1,1])for(const b of[-1,1]){const P=(e,f)=>{const g=[0,0,0];g[ax]=e;g[i]=a;g[j]=b;return pt(g,f)},o=[0,0,0];o[i]=a;o[j]=b;quad(P(-1,i),P(1,i),P(1,j),P(-1,j),o)}}
 for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1]){const g=[a,b,c];tri(pt(g,0),pt(g,1),pt(g,2),g)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g})};
const ball=(d=0)=>G('s'+d,()=>new T.SphereGeometry(1,d?14:9,d?9:6));const bead=()=>G('bead',()=>new T.SphereGeometry(1,7,4));
const cyl=(a,c,h,n=16)=>G('c'+[a,c,h,n],()=>new T.CylinderGeometry(a,c,h,n));
const lathe=(k,pts,n=20)=>G('l'+k,()=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n));
const tor=(r,t,a=6.2832,n=20,m=8)=>G('t'+[r,t,a,n,m],()=>new T.TorusGeometry(r,t,m,n,a));
const plane=(w,h,nx=1,ny=1)=>G('p'+[w,h,nx,ny],()=>new T.PlaneGeometry(w,h,nx,ny));
const arch=(w,h,n=16)=>{const s=new T.Shape(),r=w/2,y=h-r;s.moveTo(-r,0);s.lineTo(r,0);for(let i=0;i<=n;i++){const a=i/n*Math.PI;s.lineTo(Math.cos(a)*r,y+Math.sin(a)*r)}s.closePath();return s};
const lancet=(w,h,n=10)=>{const s=new T.Shape(),r=w/2,y=h-w*.87;s.moveTo(-r,0);s.lineTo(r,0);for(let i=0;i<=n;i++){const a=i/n*Math.PI/3;s.lineTo(-r+Math.cos(a)*w,y+Math.sin(a)*w)}for(let i=n-1;i>=0;i--){const a=i/n*Math.PI/3;s.lineTo(r-Math.cos(a)*w,y+Math.sin(a)*w)}s.closePath();return s};
const uvFit=g=>{g.computeBoundingBox();const b=g.boundingBox,p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-b.min.x)/(b.max.x-b.min.x),(p.getY(i)-b.min.y)/(b.max.y-b.min.y));return g};
const flatShape=(k,s,n=12)=>G('f'+k,()=>uvFit(new T.ShapeGeometry(s(),n)));
const ext=(k,s,d,bev=.05,n=10)=>G('e'+k,()=>new T.ExtrudeGeometry(s(),{depth:d,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:n,steps:1}));
const heartS=(s=1)=>{const h=new T.Shape();h.moveTo(0,-s);h.bezierCurveTo(-s*1.7,.12*s,-s*.95,1.25*s,0,.45*s);h.bezierCurveTo(s*.95,1.25*s,s*1.7,.12*s,0,-s);return h};
const wavy=(w,h,f,amp=.12,tail=0)=>G('w'+[w,h,f,amp,tail],()=>{const g=new T.PlaneGeometry(w,h,f*6,tail?6:3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin((x/w+.5)*f*6.2832)*amp*(.45+.55*(.5-y/h)));if(tail&&y<-h/2+.01)p.setY(i,y+tail*(1-Math.abs(x)/(w/2)))}g.computeVertexNormals();return g});
const LEAF=()=>G('leaf',()=>{const g=new T.BufferGeometry(),a=[0,0,0],b=[.4,.45,.12],c=[0,1.15,-.05],d=[-.4,.45,.12],m=[0,.5,-.06];g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...m,...b,...c,...m,...a,...m,...d,...d,...m,...c],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(24).fill(0),2));g.computeVertexNormals();return g});

const ROSE=()=>G('rose5',()=>{const p=[],tri=(...q)=>p.push(...q.flat());for(const[n,R,z,l,o]of[[5,1,0,.3,0],[4,.68,.2,.34,.5],[3,.4,.42,.26,.2]])for(let i=0;i<n;i++){const P=(a,q,h)=>{const t=(i+o+a)/n*6.2832;return[Math.cos(t)*q*R,Math.sin(t)*q*R,z+h]},c=P(0,.05,-.05),m=P(0,.62,l*.55),a=P(-.56,.72,l*.6),b=P(.56,.72,l*.6),d=P(-.3,1.05,l*.75),e=P(.3,1.05,l*.75);tri(c,m,a);tri(c,b,m);tri(m,d,a);tri(m,e,d);tri(m,b,e)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();const N=g.attributes.normal,q=g.attributes.position;for(let i=0;i<N.count;i++){const v=new T.Vector3(N.getX(i),N.getY(i),N.getZ(i));if(v.z<0)v.negate();v.multiplyScalar(.45).add(new T.Vector3(q.getX(i)*.75,q.getY(i)*.75,.35)).normalize();N.setXYZ(i,v.x,v.y,v.z)}
 for(let i=0;i<p.length;i+=9){const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],bx=p[i+6]-p[i],by=p[i+7]-p[i+1];if(ax*by-ay*bx<0){for(let k=0;k<3;k++){for(const at of[q,N]){const A=at.array,t=A[i+3+k];A[i+3+k]=A[i+6+k];A[i+6+k]=t}}}}return g});
// flower facing +z of the current frame: three petal layers, dark in the middle
const rose=(b,x,y,z,k,c,o={})=>{b.add(ROSE(),'cloth',x,y,z,{c,s:k,j:.06,rz:b.R()*6,...o});return b};
const WOOD=0x8a4f28,DARK=0x5a3018,GOLD=0xffb92e,IRON=0x4a4860,CREAM=0xfff0d2;
const flameG=()=>lathe('flame',[[0,0],[.2,.06],[.29,.24],[.24,.48],[.11,.78],[0,1.05]],12);
function flame(parent,x,y,z,s=1){const g=new T.Group(),b=new Bake(false);b.add(flameG(),'glow',0,0,0,{c:C(0xff5a10,1.7)});b.add(flameG(),'glow',0,.02,.1,{c:C(0xffa21c,2.1),s:.74});b.add(flameG(),'glow',0,.04,.2,{c:C(0xfff0a0,2.4),s:.44});b.done(g);g.position.set(x,y,z);g.scale.setScalar(s);g.userData.s=s;parent.add(g);return g}
const haloT=()=>tx.halo??=canvasTex(128,128,(g,w)=>{const q=g.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=10;i++){const t=i/10;q.addColorStop(t,`rgba(255,255,255,${Math.pow(1-t,2.2)})`)}g.fillStyle=q;g.fillRect(0,0,w,w)});
function halo(parent,x,y,z,size,c=0xff8a30,op=.5){const m=new T.Mesh(plane(1,1),new T.MeshBasicMaterial({map:haloT(),color:c,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.position.set(x,y,z);m.scale.setScalar(size);m.renderOrder=3;m.userData.op=op;parent.add(m);return m}
const flick=(fl,ha=[])=>t=>{fl.forEach((f,i)=>{const s=f.userData.s,a=Math.sin(t*11+i*2.1)*.07+Math.sin(t*17.3+i*4)*.05;f.scale.set(s*(1-a*.6),s*(1+a),s*(1-a*.6));f.rotation.z=Math.sin(t*7.7+i*3)*.07});ha.forEach((h,i)=>h.material.opacity=h.userData.op*(1+Math.sin(t*9+i*2.3)*.07+Math.sin(t*15+i)*.05))};

function torch(b,x,y,z){ // wall bracket torch, wall plane is z
 b.add(br(.5,1.0,.16,.07),'iron',x,y,z+.08,{c:IRON});b.add(cyl(.07,.07,.6,8),'iron',x,y-.1,z+.4,{c:IRON,rx:1.57});
 b.add(tor(.24,.06,6.2832,14,6),'gold',x,y+.2,z+.68,{c:GOLD,rx:1.57});b.add(cyl(.2,.11,1.15,10),'wood',x,y,z+.68,{c:0x9a5c30});b.add(cyl(.33,.2,.34,12),'iron',x,y+.62,z+.68,{c:IRON});b.add(tor(.33,.05,6.2832,14,6),'gold',x,y+.78,z+.68,{c:GOLD,rx:1.57})}
// row-laid wall of individual pillow stones; hole(y)=half width of an opening at height y
function blocks(b,x0,x1,y0,y1,z,{c=0xa79fb4,h=.95,w=1.7,d=.4,hole=()=>0,hx=0,j=.13,tint=0xc9b7a8,seed=4}={}){const R=rng(seed),A=C(c),B=C(tint);let y=y0,row=0;while(y<y1-.05){const hh=Math.min(h*(.88+.24*R()),y1-y),H=y1-y-hh<.35?y1-y:hh,k=Math.max(hole(y+.02),hole(y+H-.02));for(const[a,e]of k>0?[[x0,hx-k],[hx+k,x1]]:[[x0,x1]]){let x=a,f=row%2?.55:1;while(x<e-.02){let W=w*(.7+.6*R())*f;f=1;if(e-x-W<.55)W=e-x;const q=A.clone().lerp(B,R()<.25?.55*R():.12*R());b.add(br(W-.07,H-.07,d,.13),'stone',x+W/2,y+H/2,z+(R()-.5)*.08,{c:q,j,drop:'z-'});x+=W}}y+=H;row++}}
function ring(b,w,h,z,d,t,{c=0xd8cbd0,n=11,key=true}={}){const r=w/2,y=h-r,hs=Math.max(2,Math.round(y/.85)),H=y/hs;
 for(const s of[-1,1])for(let i=0;i<hs;i++){const W=t*(i%2?1.0:1.28);b.add(br(W-.02,H-.05,d,.09),'stone',s*(r+W/2),(i+.5)*H,z,{c,j:.08})}
 for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI,m=i===(n>>1)&&key;const T2=m?t*1.38:t*(i%2?1:1.1),wd=Math.PI/n/2;b.add(ext('v'+[r,n,T2],()=>{const s=new T.Shape(),q=.06,g=q+.02;const x0=Math.tan(wd)*(r+q)-g*.95,x1=Math.tan(wd)*(r+T2-q)-g*.95;s.moveTo(-x0,r+q);s.lineTo(x0,r+q);s.lineTo(x1,r+T2-q);s.lineTo(-x1,r+T2-q);s.closePath();return s},d-.12,.06),'stone',0,y,z-d/2+.06+(m?.12:0),{c:m?0xf0dfd0:c,rz:a-Math.PI/2,j:.08,drop:'z-'})}}
const wallHole=(k,w,h,hw,hh,d,oy=0)=>ext(k,()=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-hw/2,0);const a=arch(hw,hh).getPoints().slice(2);for(let i=a.length-1;i>=0;i--)s.lineTo(a[i].x,a[i].y);s.lineTo(-hw/2,0);const P=[];P.push([-w/2,0],[-hw/2,0]);const q=arch(hw,hh,24).getPoints();const S=new T.Shape();S.moveTo(-w/2,0);S.lineTo(-hw/2,0);for(let i=24;i>=0;i--){const t=i/24*Math.PI;S.lineTo(Math.cos(t)*hw/2,hh-hw/2+Math.sin(t)*hw/2)}S.lineTo(hw/2,0);S.lineTo(w/2,0);S.lineTo(w/2,h);S.lineTo(-w/2,h);S.closePath();return S},d,0);
function crenel(b,x0,x1,y,z,{c=0xb5acc0,w=1.3,gap=.9,h=1.2,d=.9,m='stone'}={}){const n=Math.max(1,Math.round((x1-x0+gap)/(w+gap))),st=(x1-x0+gap)/n;b.add(br(x1-x0+.3,.45,d+.35,.12),m,(x0+x1)/2,y+.2,z,{c,j:.05});for(let i=0;i<n;i++)b.add(br(st-gap,h,d,.14),m,x0+(i+.5)*st-gap/2,y+.4+h/2,z,{c,j:.08})}
function banner(b,x,y,z,w,h,c,{em='heart',ry=0}={}){b.at(x,y,z,ry,()=>{b.add(cyl(.09,.09,w+.7,8),'gold',0,0,.12,{c:GOLD,rz:1.57});for(const s of[-1,1])b.add(ball(),'gold',s*(w/2+.4),0,.12,{c:GOLD,s:.17});
  b.add(wavy(w,h,2,.07,.8),'cloth',0,-h/2,.14,{c:0xffc04a,ao:.2});b.add(wavy(w*.8,h-.35,2,.057,.72),'cloth',0,-h/2+.02,.2,{c,ao:.3});
  if(em==='heart')b.add(ext('bh',()=>heartS(.5),.06,.04),'gold',0,-h*.42,.29,{c:GOLD,s:w/2.1});else b.add(ext('bc',()=>{const s=new T.Shape();[[-.5,-.4],[.5,-.4],[.62,.4],[.28,.08],[0,.55],[-.28,.08],[-.62,.4]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();return s},.06,.04),'gold',0,-h*.42,.29,{c:GOLD,s:w/2.1})})}
function tower(b,x,z,r,h,roof,{c=0xd9cfe0,win=0xffc45a,wk=1.2,seg=20,y=0,flag=0xe8274b,rh=2.6,m='brick',wins=2}={}){b.at(x,y,z,0,()=>{b.add(cyl(r,r*1.08,h,seg),m,0,h/2,0,{c,ao:.25});b.add(cyl(r*1.22,r,r*.45,seg),m,0,h+r*.2,0,{c});b.add(cyl(r*1.22,r*1.22,r*.5,seg),m,0,h+r*.67,0,{c:C(c,1.06)});
  const n=10;for(let i=0;i<n;i++){const a=i/n*6.2832;b.add(box(r*.36,r*.42,r*.3),'matte',Math.sin(a)*r*1.1,h+r*1.12,Math.cos(a)*r*1.1,{c:C(c,1.02),ry:a})}
  const R=r*rh;b.add(G('roof'+r+rh,()=>new T.LatheGeometry([[r*1.3,-.12*r],[r*1.34,0],[r*.92,R*.24],[r*.5,R*.56],[.07*r,R]].map(p=>new T.Vector2(...p)),seg)),'roof',0,h+r*.95,0,{c:roof,ao:.25});
  b.add(ball(),'gold',0,h+r*.95+R,0,{c:GOLD,s:r*.14});b.add(cyl(.04*r,.04*r,r*1.1,6),'gold',0,h+r*1.5+R,0,{c:GOLD});if(flag!=null)b.add(G('flag'+r,()=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(r*1.2,r*.3);s.lineTo(0,r*.62);return new T.ShapeGeometry(s)}),'cloth',0,h+r*1.4+R,0,{c:flag});
  for(let i=0;i<wins;i++){const wy=h*(.8-i*.32),a=(i%2?.45:-.15);b.at(Math.sin(a)*r*.97,wy,Math.cos(a)*r*.97,a,()=>{b.add(ext('tw'+r,()=>lancet(r*.52,r*1.05,5),.1,.05,4),'matte',0,-.1*r,-.02,{c:C(c,.72)});b.add(flatShape('twg'+r,()=>lancet(r*.4,r*.85,5)),'glow',0,0,.16,{c:C(win,wk)})})}})}
function castle(b,o={}){const c=o.c??0xe6d9e4,rf=o.roof??0x3f6fd8,rf2=o.roof2??0xe0527a,k={c,win:o.win??0xffc45a,wk:o.wk??1.1,seg:16};const W=(x,y,z,w,h,d)=>{b.add(box(w,h,d),'brick',x,y+h/2,z,{c,ao:.2});const n=Math.round(w/1.5);for(let i=0;i<n;i++)b.add(box(w/n*.58,.9,.7),'matte',x-w/2+(i+.5)*w/n,y+h+.4,z+d/2-.35,{c:C(c,1.03)})};
 W(0,0,0,20,6,5);W(0,0,-3,11,12,6);W(0,10,-4,6,8,5);tower(b,-10,1,2.2,9,rf,k);tower(b,10,1,2.2,9,rf,k);tower(b,-5.6,-1,1.7,15,rf2,k);tower(b,5.6,-1,1.9,17,rf,k);tower(b,0,-4.5,2.3,22,rf,{...k,wins:3});tower(b,-2.9,-1.6,1.1,17.5,rf,k);tower(b,3.1,-1.8,1,14,rf2,k);
 b.add(ext('cg',()=>arch(3.4,4.4),.4,.12),'matte',0,0,2.4,{c:C(c,.75)});b.add(flatShape('cgd',()=>arch(2.8,3.9)),'matte',0,0,2.95,{c:0x5b3322});
 for(const x of[-3.2,0,3.2])b.add(flatShape('cw',()=>lancet(1,2.2)),'glow',x,8,.06,{c:C(k.win,k.wk)});b.add(wavy(1.5,4.4,1,.05,.6),'cloth',-6.5,3.6,2.66,{c:0xe0304f});b.add(wavy(1.5,4.4,1,.05,.6),'cloth',6.5,3.6,2.66,{c:0xe0304f})}
function tree(b,x,z,s=1,c=0x4fae45,m='matte'){const R=b.R;b.at(x,0,z,R()*6,()=>{b.add(cyl(.28,.48,3,9),'wood',0,1.4,0,{c:0x85502c});for(const[a,y,q,r]of[[0,4.6,0,1.75],[1.1,3.7,.4,1.25],[-1.05,3.8,.3,1.3],[.1,3.6,-1.1,1.2],[.3,3.6,1.05,1.15],[-.3,5.7,.1,1.15]])b.add(ball(1),m,a,y,q,{c,s:r,ao:.42,j:.1})},s)}
function bush(b,x,z,s=1,c=0x4aa544,fl=null,y=0){const R=b.R;b.at(x,y,z,R()*6,()=>{for(const[a,yy,q,r]of[[0,.55,0,.75],[.7,.4,.1,.55],[-.7,.42,.05,.58],[.1,.4,.55,.5]])b.add(ball(),'matte',a,yy,q,{c,s:r,ao:.4,j:.1});if(fl!=null)for(let i=0;i<11;i++){const a=R()*6.28,e=.25+R()*.9;b.add(bead(),'toy',Math.cos(a)*Math.cos(e)*1.05,.5+Math.sin(e)*.75,Math.sin(a)*Math.cos(e)*.8,{c:fl,s:.12,j:.15})}},s)}
function hills(b,z,col,seed,y=0,n=7,w=26,h=9){const R=rng(seed);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w*.72+(R()-.5)*8;b.add(G('hill',()=>new T.SphereGeometry(1,28,12,0,6.2832,0,1.62)),'matte',x,y-.5,z+(R()-.5)*8,{c:col,s:[w*(.55+R()*.25),h*(.65+R()*.6),12],j:.06,ao:.25})}}
function tufts(b,n,area,seed,c=0x67b845,fl=true){const R=rng(seed);for(let i=0;i<n;i++){const p=area(R);if(!p)continue;const[x,z]=p;if(fl&&R()<.3){const k=[0xffffff,0xffd23d,0xff7bac,0xb98bff][R()*4|0];b.add(cyl(.025,.03,.34,4),'matte',x,.16,z,{c:0x4c9a3a});b.add(bead(),'toy',x,.36,z,{c:k,s:[.13,.07,.13]});b.add(bead(),'toy',x,.41,z,{c:0xffc933,s:.055})}else for(let q=0;q<4;q++)b.add(LEAF(),'cloth',x,-.02,z,{c,s:[.13,.42+R()*.25,.3],ry:q*1.6+R(),rx:.28,j:.18})}}
function bunting(b,a,e,sag=1.4,n=11,seed=0,s=1){const A=new T.Vector3(...a),B=new T.Vector3(...e),P=t=>A.clone().lerp(B,t).add(new T.Vector3(0,-sag*4*t*(1-t),0));const pts=[...Array(17)].map((_,i)=>P(i/16));b.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,.035*s,5),'cloth',0,0,0,{c:0xfff3d8});const ry=-Math.atan2(B.z-A.z,B.x-A.x),g=G('bf',()=>{const h=new T.Shape();h.moveTo(-.36,0);h.lineTo(.36,0);h.lineTo(0,-.85);return new T.ExtrudeGeometry(h,{depth:.03,bevelEnabled:false})});for(let i=0;i<n;i++){const t=(i+.5)/n,p=P(t),q=P(t+.01).sub(P(t-.01));b.add(g,'cloth',p.x,p.y,p.z,{c:COL[(i+seed)%8],s,ry,rz:Math.atan2(q.y,Math.hypot(q.x,q.z)),j:.04})}}
function barrel(b,x,z,s=1,y=0){b.at(x,y,z,b.R()*3,()=>{b.add(lathe('brl',[[0,0],[.6,0],[.76,.55],[.78,.85],[.74,1.2],[.6,1.7],[.52,1.7],[.52,1.6],[0,1.6]],16),'wood',0,0,0,{c:0xa9642f,ao:.3});for(const[yy,r]of[[.32,.72],[1.38,.71]])b.add(cyl(r,r,.16,16),'iron',0,yy,0,{c:0x5c5a70})},s)}
function crate(b,x,z,s=1,ry=0,y=0){b.at(x,y,z,ry,()=>{b.add(br(1.3,1.3,1.3,.08),'wood',0,.65,0,{c:0xc98a4b,ao:.2});for(const a of[0,1.5708,3.1416,4.7124])b.at(0,.65,0,a,()=>{for(const q of[-.54,.54]){b.add(br(1.4,.22,.12,.04),'wood',0,q,.66,{c:0xa66a33,turn:1});b.add(br(.22,.88,.1,.04),'wood',q,0,.66,{c:0xa66a33})}b.add(br(1.25,.18,.08,.04),'wood',0,0,.65,{c:0xa66a33,rz:.78,turn:1})})},s)}
function pot(b,x,z,s=1,fl=0xff5c93){b.add(lathe('pot',[[0,0],[.5,0],[.74,.85],[.84,.85],[.84,1.08],[.68,1.08],[.68,.95],[0,.95]],18),'toy',x,0,z,{c:0xc9653b,s,ao:.25});bush(b,x,z,s*.98,0x3f9a46,fl,.75*s)}
function lamp(b,x,z,h=6,k=1.5){b.add(cyl(.32,.42,.5,10),'iron',x,.25,z,{c:IRON});b.add(cyl(.1,.14,h,8),'iron',x,h/2,z,{c:IRON});b.add(br(.62,.85,.62,.1),'glow',x,h+.45,z,{c:C(0xffc55a,k)});for(const a of[-.31,.31])for(const e of[-.31,.31])b.add(box(.09,.95,.09),'iron',x+a,h+.45,z+e,{c:IRON});b.add(cyl(.1,.62,.42,4),'iron',x,h+1.1,z,{c:IRON,ry:.785});b.add(cyl(.45,.3,.16,8),'iron',x,h-.05,z,{c:IRON});b.add(ball(),'gold',x,h+1.38,z,{c:GOLD,s:.12})}
function vine(b,pts,n,seed,{roses=.12,spread=.38,ls=.36}={}){const R=rng(seed),cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));b.add(new T.TubeGeometry(cv,pts.length*5,.06,5),'matte',0,0,0,{c:0x5e4a2c});for(let i=0;i<n;i++){const t=R(),p=cv.getPoint(t),s=ls*(.65+.7*R()),x=p.x+(R()-.5)*2*spread,y=p.y+(R()-.5)*2*spread,z=p.z+.03+R()*.18;if(R()<roses){const c=[0xff6fa5,0xff93bd,0xffffff][R()*3|0];rose(b,x,y,z+.06,.2+R()*.07,c)}else b.add(LEAF(),'cloth',x,y,z,{c:[0x3f9b46,0x57b34a,0x2f8048,0x74c255][R()*4|0],s,rz:Math.PI+(R()-.5)*2.2,rx:-.35-R()*.4,ry:(R()-.5)*.7,j:.1})}}
const v3=(x,y,z)=>new T.Vector3(x,y,z);

/* ================= DOOR ================= */
function plaqueTex(){return canvasTex(1024,320,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fffaf0');q.addColorStop(1,'#ffe3c0');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#e0355f';g.lineWidth=10;g.beginPath();g.roundRect(24,24,w-48,h-48,60);g.stroke();g.fillStyle='#c81e4e';g.font='900 172px "Arial Black","Liberation Sans",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeStyle='#c81e4e';g.lineWidth=9;g.lineJoin='round';const W=g.measureText('PRINCESS').width;g.save();g.translate(w/2,h/2+8);g.scale(Math.min(1.1,(w-150)/W),1);g.strokeText('PRINCESS',0,0);g.fillText('PRINCESS',0,0);g.restore()})}
function buildLeaf(){const g=new T.Group(),b=new Bake(true,77),W=3.4,H=6.4,D=.35,r=W/2,ys=H-r,n=5,pw=W/n;
 const top=(x,rr=r)=>ys+Math.sqrt(Math.max(0,rr*rr-x*x)),B=.045;
 for(let i=0;i<n;i++){const a=-r+i*pw+.012,e=a+pw-.024,k='lp'+i;const s=()=>{const s=new T.Shape(),q=r-B;s.moveTo(a+B,B);s.lineTo(e-B,B);for(let j=0;j<=8;j++){const x=lerp(e-B,a+B,j/8);s.lineTo(x,Math.max(ys-.4,top(clamp(x,-q,q),q)))}s.closePath();return s};b.add(ext(k,s,D-.14-2*B,B),'wood',0,-H/2,-(D-.14)/2+B,{c:[0xa8703c,0x93602f,0xb37a42,0x9a6632,0xab7440][i],ao:.18})}
 b.add(flatShape('lcore',()=>arch(W-.1,H-.1)),'matte',0,-H/2+.05,.03,{c:0x3a1d0e});b.add(flatShape('lcore',()=>arch(W-.1,H-.1)),'matte',0,-H/2+.05,-.03,{c:0x3a1d0e,ry:Math.PI});
 // rim, straps, studs on both faces
 const rim=()=>{const s=arch(W,H,24),h=new T.Path(),q=r-.24;h.moveTo(-q,.24);for(let i=0;i<=24;i++){const a=Math.PI-i/24*Math.PI;h.lineTo(Math.cos(a)*q,ys+Math.sin(a)*q)}h.lineTo(q,.24);h.closePath();s.holes.push(h);return s};
 b.add(G('rim',()=>new T.ExtrudeGeometry(rim(),{depth:D-.02,bevelEnabled:false,curveSegments:24})),'wood',0,-H/2,-D/2+.01,{c:0x6b4422});
 for(const f of[1,-1])b.at(0,0,0,f>0?0:Math.PI,()=>{
  for(const y of[-2.35,-.55]){b.add(br(W-.12,.36,.09,.05),'iron',0,y,D/2-.035,{c:0x565470});for(let i=0;i<6;i++)b.add(ball(),'gold',-1.4+i*.56,y,D/2+.01,{c:GOLD,s:[.095,.095,.06]})}
  for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI;b.add(ball(),'gold',Math.cos(a)*(r-.12),-H/2+ys+Math.sin(a)*(r-.12),D/2,{c:GOLD,s:[.07,.07,.04]})}
  const hx=f>0?1.12:-1.12;b.add(br(.42,.62,.08,.06),'gold',hx,-1.42,D/2-.03,{c:GOLD});b.add(ball(),'gold',hx,-1.25,D/2+.06,{c:GOLD,s:.12});b.add(tor(.24,.055,6.2832,20,8),'gold',hx,-1.5,D/2+.1,{c:0xffc94d,rx:.12})});
 // heart sign
 b.add(ext('dh',()=>heartS(.98),.1,.07,14),'gold',0,1.28,D/2-.03,{c:0xffb423});b.add(ext('dh2',()=>heartS(.79),.05,.05,14),'toy',0,1.3,D/2+.1,{c:0xf0386b});
 b.add(ball(),'toy',-.42,1.78,D/2+.19,{c:0xffb3cb,s:[.15,.09,.03],rz:.6});
 b.add(br(2.5,.8,.13,.12),'gold',0,1.12,D/2+.22,{c:0xffb423});for(const s of[-1,1])b.add(ball(),'gold',s*1.13,1.12,D/2+.29,{c:0xffd36b,s:[.06,.06,.04]});
 b.done(g);const p=new T.Mesh(plane(2.14,.62),new T.MeshStandardMaterial({map:plaqueTex(),roughness:.4,emissive:0xffffff,emissiveIntensity:.12}));p.material.emissiveMap=p.material.map;p.position.set(0,1.12,D/2+.292);p.receiveShadow=true;p.name='plaque';g.add(p);return g}
function makeDoor(){const root=new T.Group(),b=new Bake(true,11),f=new Bake(false,12);const Z=-2,OW=3.5,OH=6.46,r=OW/2;
 const hole=y=>y>OH?0:y<OH-r?r:Math.sqrt(Math.max(0,r*r-(y-OH+r)**2));
 // wall core with real tunnel, then stones in front
 b.add(wallHole('dw',34,13,OW,OH,1.3),'stone',0,0,Z-1.5,{c:0x877c98});
 blocks(b,-12,12,0,12.4,Z-.1,{hole:y=>y>OH+.55?0:y<OH-r?r+.35:Math.sqrt(Math.max(0,(r+.5)**2-(y-OH+r)**2)),c:0xa197b2,seed:8});
 ring(b,OW,OH,Z+.06,.9,.72,{c:0xe0cfd2,n:11});
 // carved heart keystone
 b.add(ext('kh',()=>heartS(.3),.06,.04),'gold',0,OH+.46,Z+.6,{c:GOLD});
 // door stop ring behind the leaf hides any crack
 b.add(G('stop',()=>{const s=new T.Shape(),R=r+.05,q=r-.17,y=OH-r;s.moveTo(-R,0);s.lineTo(-q,0);for(let i=0;i<=24;i++){const a=Math.PI-i/24*Math.PI;s.lineTo(Math.cos(a)*q,y+Math.sin(a)*q)}s.lineTo(q,0);s.lineTo(R,0);for(let i=0;i<=24;i++){const a=i/24*Math.PI;s.lineTo(Math.cos(a)*R,y+Math.sin(a)*R)}s.closePath();return new T.ExtrudeGeometry(s,{depth:.25,bevelEnabled:false})}),'wood',0,0,Z-.72,{c:0x6b3a1e});
 // little tiled porch roof on brackets
 for(const s of[-1,1]){b.add(br(.34,1.7,.34,.08),'wood',s*2.75,7.35,Z+.35,{c:0x7a4320});b.add(br(.32,.32,1.9,.08),'wood',s*2.75,8.1,Z+1.05,{c:0x8a4f28});b.add(br(.26,1.75,.26,.08),'wood',s*2.75,7.45,Z+.92,{c:0x8a4f28,rx:.75})}
 b.add(br(6.6,.3,.3,.08),'wood',0,8.3,Z+1.9,{c:0x7a4320,turn:1});b.add(br(6.9,.24,2.7,.08),'roof',0,8.86,Z+1.05,{c:0xd8506f,rx:.42});b.add(br(7.0,.2,.22,.08),'gold',0,8.3,Z+2.32,{c:GOLD});
 for(let i=0;i<13;i++)b.add(cyl(.27,.27,.07,16),'toy',-3.24+i*.54,8.17,Z+2.33+(i%2)*.02,{c:i%2?0xfff0e4:0xe23f62,rx:1.57});
 // upper balcony window (lit, with heart glass)
 b.at(0,9.55,Z+.12,0,()=>{b.add(ext('uw',()=>arch(2.7,3),.2,.08),'stone',0,-.2,0,{c:0xe0cfd2});b.add(flatShape('uwg',()=>arch(2.1,2.5)),'glow',0,.1,.3,{c:C(0xffa65c,1.25)});b.add(ext('uwh',()=>heartS(.42),.05,.02),'glow',0,1.42,.32,{c:C(0xff3f7a,1.3)});b.add(br(.1,1.0,.1,.04),'wood',0,.45,.36,{c:0x6b3a1e});b.add(br(.1,.75,.1,.04),'wood',0,2.2,.36,{c:0x6b3a1e});for(const q of[-1,1]){b.add(br(.75,.1,.1,.04),'wood',q*.72,1.42,.36,{c:0x6b3a1e});b.add(wavy(.62,1.9,3,.05),'cloth',q*.78,1.0,.36,{c:0xff8fb4,rz:q*.05})}b.add(tor(.6,.05,6.2832,24,6),'wood',0,1.42,.36,{c:0x6b3a1e});b.add(br(2.2,.1,.1,.04),'wood',0,.72,.37,{c:0x6b3a1e});for(let i=0;i<9;i++)rose(b,-1.2+i*.3,.0+(i%2)*.1,.55,.2,[0xff6fa5,0xffffff,0xffb3cb][i%3]);b.add(br(3.1,.3,.6,.1),'stone',0,-.28,.2,{c:0xe0cfd2})});
 crenel(b,-13,13,12.4,Z-.4,{c:0xb3a8c2});
 // string course
 for(const s of[-1,1])b.add(br(8.6,.32,.62,.1),'stone',s*7.7,7.4,Z+.08,{c:0xcabccb});
 // columns
 for(const s of[-1,1]){const x=s*4.35;b.add(br(1.7,.7,1.7,.12),'stone',x,.35,Z+.75,{c:0xd3c4cf});b.add(cyl(.62,.7,.3,18),'stone',x,.85,Z+.75,{c:0xe0d2d6});b.add(cyl(.52,.58,8.2,18),'stone',x,5,Z+.75,{c:0xc9bccb,ao:.2});b.add(cyl(.78,.52,.5,18),'stone',x,9.2,Z+.75,{c:0xe0d2d6});b.add(br(1.8,.5,1.7,.12),'stone',x,9.7,Z+.75,{c:0xd3c4cf});b.add(ball(1),'gold',x,10.4,Z+.75,{c:GOLD,s:.5});b.add(tor(.57,.07),'gold',x,8.7,Z+.75,{c:GOLD,rx:1.57});b.add(tor(.62,.07),'gold',x,1.5,Z+.75,{c:GOLD,rx:1.57})
  banner(b,s*6.7,7.1,Z+.15,2.1,5,0xc4204a);
  vine(b,[[s*5.35,0,Z+.35],[s*5.5,2,Z+.3],[s*5.25,4,Z+.35],[s*5.45,6,Z+.35],[s*4.9,7.8,Z+.5],[s*5.3,9.8,Z+.4]],120,20+s,{});
  vine(b,[[s*5.2,7.6,Z+.5],[s*4.0,8.8,Z+1.0],[s*3.2,9.55,Z+.35],[s*1.9,9.5,Z+.4]],80,30+s,{roses:.2,spread:.33});
  vine(b,[[s*2.62,0,Z+.42],[s*2.72,1.7,Z+.5],[s*2.55,3.4,Z+.52],[s*2.5,5.0,Z+.55],[s*1.95,6.4,Z+.55],[s*.95,7.2,Z+.5]],s<0?62:46,50+s,{roses:.2,spread:.17,ls:.27});
  vine(b,[[s*3.4,7.95,Z+2.3],[s*3.25,7.3,Z+2.32],[s*3.4,6.6,Z+2.3]],26,40+s,{roses:.25,spread:.22,ls:.32});
  torch(b,s*3.12,4.35,Z+.14);pot(b,s*3.05,Z+1.05,.82,0xff6fa5);
  // side walls with buttress + windows, closing the porch
  b.at(s*12,0,6,-s*Math.PI/2,()=>{b.add(box(18,12.4,1),'brick',0,6.2,-.5,{c:0x8f86a3});crenel(b,-9,9,12.4,-.5,{c:0xb3a8c2});for(const q of[-5,0,5]){b.add(ext('sw',()=>arch(1.9,3.6),.2,.08),'stone',q,4,-.02,{c:0xd3c4cf});b.add(flatShape('swg',()=>arch(1.4,3.1)),'glow',q,4.2,.3,{c:C(0xffa648,.95)});b.add(box(.1,3,.1),'wood',q,5.7,.33,{c:0x5a3018});b.add(box(1.4,.1,.1),'wood',q,5.6,.33,{c:0x5a3018})}bush(b,-6,1,1.4,0x3b8a48,0xffffff);bush(b,3,1,1.5,0x3b8a48,0xff7bac)})}
 // flagstone floor (top y=0), dark joint bed under it
 b.add(box(60,.2,50),'matte',0,-.22,18,{c:0x4c4660});const R=rng(6);for(let z=Z-.1,row=0;z<17;z+=1.75,row++){let x=-12-(row%2?.9:0);while(x<12){const w=1.5+R()*.9;b.add(br(w-.07,.24,1.68,.08),'stone',x+w/2,-.12,z+.87,{c:C(0x9d93ab).lerp(C(0xc7b2ae),R()*.45),j:.12,drop:'y-'});x+=w}}
 // carpet runner
 b.add(box(2.9,.05,16),'toy',0,.026,Z-1.4+8,{c:0x8f0c25});for(let i=0;i<5;i++)b.add(plane(2.84,3.2),'carpet',0,.056,Z-1.4+1.6+i*3.2,{rx:-Math.PI/2,keep:1});
 for(const s of[-1,1])for(const z of[4.2]){lamp(b,s*5.2,z,4.6,1.7)}
 // garden edge behind the camera for reverse shots
 for(let i=0;i<9;i++)b.add(br(3,2.2,1.6,.4),'matte',-12+i*3,1.1,18,{c:0x3a7f45,j:.1,ao:.4});for(const x of[-10,-6,6.5,10.5])tree(b,x,21,1.5,0x3d8a4b);for(const x of[-3,3]){b.add(br(1.2,3.4,1.2,.12),'stone',x,1.7,17.6,{c:0xc9bccb});b.add(ball(1),'stone',x,3.9,17.6,{c:0xe0d2d6,s:.62})}
 for(const x of[-3,3]){b.add(ball(1),'glow',x,3.9,17.6,{c:C(0xffc45a,1.6),s:.66})}for(const[x0,x1]of[[-10,-3],[-3,3],[3,10]])for(let i=1;i<9;i++){const t=i/9;b.add(bead(),'glow',lerp(x0,x1,t),(Math.abs(x0)>5||Math.abs(x1)>5?lerp(x0<-5?7:4.4,x1>5?7:4.4,t):4.4)-1.6*t*(1-t)+(x0===-3?1.2*4*t*(1-t):0),17.4,{c:C([0xffd27a,0xff9fc4,0xffe9b0][i%3],1.5),s:.13})}
 // princess room
 {const z0=Z-1.5,z1=-10.5,W=9,H=9.5;b.add(box(W+3,.2,8),'room',0,-.13,(z0+z1)/2,{c:0xc98a62});for(let i=0;i<9;i++)b.add(box(.04,.02,8),'room',-4+i,-.03,(z0+z1)/2,{c:0x8f5a3c});b.add(plane(W,H),'paper',0,H/2,z1,{c:C(0xffe2ec,.72),flat:1});for(const s of[-1,1])b.add(plane(-z1+z0+.2,H),'paper',s*W/2,H/2,(z0+z1)/2,{ry:-s*Math.PI/2,c:C(0xffd0de,.6)});b.add(plane(W,8),'glow',0,H,(z0+z1)/2,{rx:Math.PI/2,c:C(0xffc4d6,.85)});
  b.add(cyl(2.1,2.1,.06,28),'room',0,.02,-6.6,{c:0xfff0f5});b.add(cyl(1.7,1.7,.07,28),'room',0,.03,-6.6,{c:0xff86b2});
  b.at(0,0,-8.6,0,()=>{b.add(br(3.6,1.0,3,.2),'room',0,.6,0,{c:0xfff4e0});b.add(br(3.5,.5,2.7,.22),'room',0,1.25,.15,{c:0xff6b9e});for(const s of[-.8,.8])b.add(br(1.3,.7,.5,.2),'room',s,1.75,-1,{c:0xffffff,rx:-.3});b.add(ext('bhd',()=>heartS(1.25),.16,.08),'room',0,2.6,-1.55,{c:GOLD});for(const s of[-1.75,1.75])b.add(cyl(.1,.1,6,8),'room',s,3,1.3,{c:GOLD});b.add(br(3.9,.35,3.1,.12),'room',0,6.05,0,{c:0xff5c93});b.add(wavy(3.8,.8,6,.08),'room',0,5.7,1.6,{c:0xff7fae});for(const s of[-1,1])b.add(wavy(.8,5.4,3,.09),'room',s*1.5,3,1.5,{c:0xff9cc0})});
  b.add(ball(1),'glow',0,7.2,-5.4,{c:C(0xffe9b0,1.8),s:.4});b.add(cyl(.03,.03,2.2,5),'gold',0,8.5,-5.4,{c:GOLD});}
 // background: palace towers above the wall
 f.at(0,0,0,0,()=>{tower(f,-7.6,-9,2.6,17,0x4a62c8,{c:0x9d94b8,wk:1.35});tower(f,7.4,-8,2.2,14.5,0xc94a78,{c:0x9d94b8,wk:1.35});tower(f,1.6,-15,3,21,0x4a62c8,{c:0x8d86ad,wk:1.35});f.add(box(20,15,4),'brick',0,7.5,-13,{c:0x857da2});f.add(box(120,.2,90),'grass',0,-.4,20,{c:0x3f7a48});hills(f,-45,0x4a5a8c,3,0,7,30,14);hills(f,48,0x3f5a80,5,0,7,30,10)});
 {const R=rng(77);for(let i=0;i<11;i++){const x=-30+i*6+R()*2,z=34+R()*8,h=4+R()*4,w=4+R();f.add(box(w,h,4),'matte',x,h/2,z,{c:0x6a5f94});f.add(cyl(.01,w*.86,3.4,4),'matte',x,h+1.7,z,{c:[0x4a3a80,0x7a3560,0x35508a][i%3],ry:.785});for(let q=0;q<3;q++)f.add(box(.8,1.1,.1),'glow',x-1.2+q*1.2,h*.62-(q%2)*1.6,z-2.05,{c:C(0xffb648,1.3)})}}
 b.done(root);f.done(root);
 const leaf=buildLeaf(),leafHome=v3(0,3.2+.03,Z-.27);leaf.position.copy(leafHome);root.add(leaf);
 const flames=[-1,1].map(s=>flame(root,s*3.12,5.05,Z+.82,1.05)),halos=[-1,1].flatMap(s=>[halo(root,s*3.12,5.5,Z+.6,5.5,0xff7a28,.42),halo(root,s*5.2,5.05,4.25,3.2,0xffa040,.3)]);halos.push(halo(root,0,10.9,Z+.75,5,0xff7a50,.25));
 return{root,leaf,leafHome,doorway:v3(0,0,Z-.6),inside:v3(0,0,-4.6),guardSpot:v3(0,0,.4),guardLeft:v3(-2.1,0,.3),guardRight:v3(2.1,0,.3),princessSpot:v3(0,0,-.6),torchL:v3(-3.12,5.6,Z+1.1),torchR:v3(3.12,5.6,Z+1.1),roomLight:v3(0,5,-5),flames,halos,update:flick(flames,halos)}}

/* ================= TOWN ================= */
function windowBox(b,x,y,z,w,h,{sh=0x3e8f86,fl=0xff5c7a,box:bx=true,k=1,lite=false}={}){b.at(x,y,z,0,()=>{b.add(br(w+.34,h+.34,.22,.07),'wood',0,0,.05,{c:0x6b3c20});b.add(plane(w,h),'glow',0,0,.172,{c:C(0xffd27a,k)});b.add(plane(w,h*.45),'glow',0,h*.26,.176,{c:C(0xffe6a8,k)});b.add(box(.1,h,.08),'wood',0,0,.19,{c:0x6b3c20});b.add(box(w,.1,.08),'wood',0,0,.19,{c:0x6b3c20});
  for(const s of[-1,1]){b.add(br(w*.5,h+.3,.12,.05),'wood',s*(w*.76+.12),0,.12,{c:sh});if(!lite)for(const q of[-.27,.27])b.add(br(w*.34,h*.36,.06,.03),'wood',s*(w*.76+.12),q*h,.19,{c:C(sh,1.25)})}
  if(bx){b.add(br(w+.5,.36,.5,.08),'wood',0,-h/2-.3,.35,{c:0x9a5a2c,turn:1});const n=lite?3:6;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*(w+.15);b.add(bead(),'matte',a,-h/2-.06,.34,{c:0x4aa544,s:lite?[.34,.2,.2]:.21,j:.15});rose(b,a+.04,-h/2+.08+(i%2)*.07,.52,.16,i%3?fl:0xffffff)}}})}
function house(b,x,z,ry,o={}){const w=o.w??6.6,d=o.d??6,h1=5.6,h2=o.h2??4.6,c=o.c??0xffdf9e,rf=o.roof??0xd8553a,J=.45,gh=w*.62,BM=o.beam??0x6b3c20,lite=z>5||z<-12.5;b.dd='z-';b.at(x,0,z,ry,()=>{
  b.add(br(w+.3,1.1,d+.3,.14),'stone',0,.55,-d/2,{c:0xb9aeb4});for(let i=0,q=-w/2;q<w/2-.1;i++){const W=Math.min(w/2-q,.8+b.R()*.6);b.add(br(W-.05,.55,.3,.1),'stone',q+W/2,.32+(i%2)*.04,.1,{c:0xcbbfc2,j:.12});q+=W}
  b.add(box(w,h1,d),'matte',0,h1/2,-d/2,{c:C(c,.97),ao:.1});b.add(br(w+.5,h2,d+J,.1),'matte',0,h1+h2/2,-d/2+J/2,{c});
  b.add(br(w+.7,.42,.42,.08),'wood',0,h1+.05,J+.05,{c:BM,turn:1});for(let q=-w/2+.4;q<=w/2;q+=(w-.8)/5)b.add(br(.3,.34,.8,.07),'wood',q,h1-.28,J-.12,{c:BM});
  const F=J+.03;for(const s of[-1,1]){b.add(br(.42,h1,.3,.07),'wood',s*(w/2-.15),h1/2+.3,.06,{c:BM});b.add(br(.42,h2,.26,.07),'wood',s*(w/2+.02),h1+h2/2,F,{c:BM});b.add(br(.3,h2*.95,.2,.06),'wood',s*(w*.33),h1+h2/2,F,{c:BM,rz:s*.42})}
  b.add(br(w+.5,.38,.28,.07),'wood',0,h1+h2-.1,F+.02,{c:BM,turn:1});
  // gable
  b.add(G('gb'+w,()=>{const s=new T.Shape();s.moveTo(-w/2-.2,0);s.lineTo(w/2+.2,0);s.lineTo(0,gh);s.closePath();return new T.ExtrudeGeometry(s,{depth:d+J-.1,bevelEnabled:false})}),'matte',0,h1+h2,-d,{c});
  b.add(br(.3,gh*.86,.2,.06),'wood',0,h1+h2+gh*.42,F,{c:BM});b.add(br(w*.5,.28,.2,.06),'wood',0,h1+h2+gh*.4,F+.02,{c:BM,turn:1});
  const a=Math.atan2(gh,w/2+.2),sl=Math.hypot(gh,w/2+.2)+.8;for(const s of[-1,1]){const cx=s*(w/2+.2)/2,cy=h1+h2+gh/2;b.at(cx+s*Math.sin(a)*.18+s*.2,cy+Math.cos(a)*.18-.24,-d/2+J/2+.2,0,()=>{b.add(br(sl,.34,d+1.7,.1),'roof',0,0,0,{c:rf,rz:-s*a,turn:1,ao:0});b.add(br(sl,.42,.24,.07),'wood',0,0,d/2+.85,{c:C(BM,1.25),rz:-s*a,turn:1})})}
  b.add(cyl(.24,.24,d+1.8,10),'roof',0,h1+h2+gh+.12,-d/2+J/2+.2,{c:C(rf,.9),rx:1.57});
  b.add(br(1.1,3.2,1.1,.1),'brick',w*.27,h1+h2+gh*.85,-d*.6,{c:0xc99a86});b.add(br(1.35,.35,1.35,.1),'stone',w*.27,h1+h2+gh*.85+1.65,-d*.6,{c:0xb9aeb4});
  // door + windows
  const dx=o.dx??-w*.2;b.add(ext('hd',()=>arch(2.3,4.9),.16,.07),'stone',dx,0,.03,{c:0xcbbfc2});b.add(ext('hd2',()=>arch(1.85,4.6),.12,.04),'wood',dx,0,.2,{c:o.door??0x2f7f8c});for(const y of[1.2,3])b.add(br(1.7,.2,.06,.03),'iron',dx,y,.38,{c:IRON});b.add(ball(),'gold',dx+.6,2.2,.42,{c:GOLD,s:.12});b.add(br(2.4,.3,1,.1),'stone',dx,.12,.6,{c:0xcbbfc2});
  windowBox(b,w*.24,3.1,.02,1.3,1.6,{sh:o.sh,fl:o.fl,lite});for(const s of w>6?[-1,1]:[0])windowBox(b,s*w*.2,h1+h2*.52,J,1.05,1.7,{sh:o.sh,fl:o.fl,lite});
  b.add(cyl(.55,.55,.2,18),'wood',0,h1+h2+gh*.62,F+.02,{c:BM,rx:1.57});b.add(G('cd',()=>new T.CircleGeometry(.4,18)),'glow',0,h1+h2+gh*.62,F+.14,{c:C(0xffd27a,1)});
  if(o.sign){b.dd=null;b.add(br(.14,.14,1.7,.04),'iron',w/2-.1,4.9,.85,{c:IRON});b.at(w/2-.1,4.05,1.05,Math.PI/2,()=>{b.add(br(1.5,1.2,.16,.12),'wood',0,0,0,{c:0xf0c27a});if(o.sign==='bread')for(const f of[-1,1]){b.add(ball(),'toy',0,0,f*.09,{c:0xd98a35,s:[.52,.32,.12]});for(const q of[-.22,0,.22])b.add(br(.07,.36,.06,.03),'toy',q,.02,f*.2,{c:0xffdf9e,rz:.4})}else for(const f of[-1,1])b.add(ball(),'gold',0,0,f*.09,{c:GOLD,s:[.4,.4,.1]});for(const s of[-.5,.5])b.add(cyl(.03,.03,.3,5),'iron',s,.7,0,{c:IRON})})}
 });b.dd=null}
function makeTown(){const root=new T.Group(),b=new Bake(true,31),f=new Bake(false,32),q2=new Bake(true,33);
 b.add(plane(64,70),'grass',0,-.06,0,{c:0x7cc552,rx:-1.5708});
 b.add(G('street',()=>{const s=new T.Shape();s.moveTo(-7,-26);s.lineTo(7,-26);s.lineTo(7,26);s.lineTo(-7,26);s.closePath();return new T.ShapeGeometry(s)}),'cobble',0,0,0,{c:0xe9cfae,rx:-1.5708});
 const R=b.R;for(const s of[-1,1])for(let z=-24;z<22;){const l=1+R()*.7;b.add(br(.6,.28,l-.06,.1),'stone',s*4.9,.04,z+l/2,{c:0xd6c7b8,j:.12});z+=l}
 for(const s of[-1,1])b.add(box(2.6,.16,48),'stone',s*6.3,.02,0,{c:0xcdbda9});
 const P=[0xffdf9e,0xffb9a0,0xa9dcc4,0xf6efe0,0xbcd3f2,0xffcf7d],H=(x,z,ry,o)=>house(b,x,z,ry,o),hp=Math.PI/2;
 H(-5.7,-1.2,hp,{c:P[0],roof:0xd8553a,sign:'bread',sh:0x3e8f86,door:0xb8453a,dx:-1.4});H(5.7,-1.8,-hp,{c:P[4],roof:0x3f74b8,sh:0xe07a3a,fl:0xffc53d,door:0x9c4a2a,dx:1.4});
 H(-5.5,-8.4,hp-.16,{c:P[1],roof:0x8a4fb0,h2:5.4,w:6.2,sh:0xffffff,fl:0xb98bff});H(5.5,-9,-hp+.16,{c:P[2],roof:0xe07b2e,h2:5,sh:0xd8455a,sign:'coin'});
 H(-6.1,-15.6,hp-.55,{c:P[3],roof:0xd8455a,w:6});H(6.1,-16,-hp+.55,{c:P[5],roof:0x3f9c8a,w:6});
 house(q2,-6.2,6.4,hp,{c:P[2],roof:0xe07b2e});house(q2,6.2,6,-hp,{c:P[1],roof:0xd8455a});house(q2,-6.2,13.8,hp,{c:P[4],roof:0x8a4fb0});house(q2,6.2,13.4,-hp,{c:P[0],roof:0x3f74b8});
 house(q2,-3.6,24,Math.PI,{c:P[3],roof:0x3f9c8a,w:7});house(q2,4,24.5,Math.PI,{c:P[5],roof:0xd8553a,w:7});house(q2,-11,22,2.6,{c:P[1],roof:0x3f74b8});house(q2,11.5,22,-2.6,{c:P[2],roof:0x8a4fb0});
 // market stall + props
 b.at(3.75,0,-4.9,-.75,()=>{for(const s of[-1.35,1.35])for(const z of[-.7,.7])b.add(br(.18,4.6,.18,.05),'wood',s,2.3,z,{c:0x9a5a2c});b.add(br(3,1.6,1.4,.1),'wood',0,.85,0,{c:0xb87339});b.add(br(3.3,.16,1.7,.06),'wood',0,1.72,.05,{c:0xd99a55,turn:1});for(let i=0;i<7;i++)b.add(br(.5,.1,2.5,.04),'cloth',-1.5+i*.5,4.75,.12,{c:i%2?0xffffff:0xe8374b,rx:.3}),b.add(cyl(.25,.25,.07,12),'cloth',-1.5+i*.5,4.32,1.33,{c:i%2?0xffffff:0xe8374b,rx:1.57});
  for(let i=0;i<14;i++)b.add(ball(),'toy',-1.25+(i%7)*.4,1.95,-.15+(i>6?.45:0),{c:i%7<3?0xe83a2e:i%7<5?0xffb627:0x6cc24a,s:.2,j:.1})});
 barrel(b,-3.9,-4.9);barrel(b,-4.3,-6.2,.85);crate(b,-3.7,-7.5,.9,.4);crate(b,4,2.7,.9,.3);barrel(b,4.3,1.3,.85);pot(b,-4.2,2.9,.75);pot(b,4.3,-1.6,.8,0xffc53d);
 lamp(b,-4.35,.9,6.2,1.1);lamp(b,4.3,-8,6.2,1.1);
 // well
 b.at(0,0,-13.6,0,()=>{for(let k=0;k<3;k++)for(let i=0;i<11;i++){const a=(i+k*.5)/11*6.2832;b.add(br(.95,.5,.5,.12),'stone',Math.sin(a)*1.5,.26+k*.5,Math.cos(a)*1.5,{ry:a,c:0xc9bcc0,j:.12})}b.add(cyl(1.3,1.3,.1,20),'toy',0,1.0,0,{c:0x3aa0d8});for(const s of[-1,1])b.add(br(.24,3.6,.24,.06),'wood',s*1.35,2.6,0,{c:0x8a4f28});b.add(cyl(.12,.12,2.7,8),'wood',0,3.7,0,{c:0x9a5a2c,rz:1.57});for(const s of[-1,1])b.add(br(3.5,.2,1.6,.06),'roof',0,4.75,s*.62,{c:0xd8455a,rx:s*.75})});
 bunting(b,[-5.4,9.6,1.2],[5.4,9.8,.6],1.5,14,0,1.1);bunting(b,[-5.3,10.2,-5],[5.3,10,-5.6],1.6,14,3,1.1);bunting(b,[-5.4,9.8,-11.4],[5.4,9.9,-11.6],1.4,14,5,1.1);bunting(b,[-5.8,9.6,9.5],[5.8,9.8,9.2],1.4,14,2,1.1);
 // back lane trees, hill and castle
 tree(b,-4.6,-21,1.05);tree(b,4.8,-21.5,1.05,0x5fb84a);bush(b,-2.6,-22,1.3,0x57b34a,0xffffff);bush(b,2.7,-22.5,1.3,0x4aa544,0xff7bac);
 f.add(G('hill',()=>new T.SphereGeometry(1,28,12,0,6.2832,0,1.62)),'grass',0,-1,-50,{c:0x86cc5a,s:[34,13,24],ao:.2});
 f.at(0,10.6,-50,0,()=>castle(f,{wk:.9}),.95);for(const[x,y,z]of[[-9,9.6,-38],[-13,8.6,-37],[9,9.5,-38],[14,8.2,-37],[-5,9.7,-34],[6,9,-33]])f.at(x,y-1,z,0,()=>tree(f,0,0,1.1,0x4fae52));
 // winding path up the hill
 for(let i=0;i<12;i++){const t=i/11,z=lerp(-28,-44,t),y=-1+13*Math.sqrt(Math.max(0,1-((z+50)/24)**2));const u=(z+50)/24;f.add(cyl(1,1,.12,14),'matte',Math.sin(t*6)*1.6,y+.02,z,{c:0xf0d9ae,s:[1.7-t*.5,1,1.25],rx:Math.atan(13/24*u/Math.sqrt(1-u*u))})}
 hills(f,-72,0x8fbfa8,7,0,7,34,19);hills(f,-60,0x79c06a,8,0,7,28,9);hills(f,60,0x86c878,9,0,7,30,11);
 const rear=new T.Group();q2.done(rear);root.add(rear);b.done(root);f.done(root);
 return{root,rear,center:v3(0,0,0),bakerSpot:v3(-2.3,0,-1),neighborSpot:v3(1.6,0,-1),grandpaSpot:v3(0,0,1.5),bakery:v3(-5,0,-1),stall:v3(3.2,0,-3.8)}}

/* ================= YARD ================= */
function makeYard(){const root=new T.Group(),b=new Bake(true,51),f=new Bake(false,52),nb=new Bake(false,53),S=0xd9c8bd,Z=-10;
 b.add(plane(64,64),'grass',0,0,8,{c:0x74c04c,rx:-1.5708});
 // cobble path + round plaza
 b.add(G('plz',()=>new T.CircleGeometry(5.6,48)),'cobble',0,.03,0,{c:0xe6d0b4,rx:-1.5708});b.add(plane(4.4,8),'cobble',0,.02,-6.6,{c:0xe6d0b4,rx:-1.5708});b.add(plane(4.4,18),'cobble',0,.02,13,{c:0xe6d0b4,rx:-1.5708});
 const R=b.R;for(let i=0;i<38;i++){const a=i/38*6.2832;if(Math.abs(Math.sin(a))*5.75<2.35)continue;b.add(br(.86,.26,.5,.11),'stone',Math.sin(a)*5.75,.06,Math.cos(a)*5.75,{ry:a,c:0xd8c8ba,j:.12,drop:'y-'})}
 for(const s of[-1,1])for(const[z0,z1]of[[-9.4,-5.3],[5.3,20]])for(let z=z0;z<z1;z+=.92)b.add(br(.46,.26,.86,.11),'stone',s*2.35,.06,z,{c:0xd8c8ba,j:.12,drop:'y-'});
 tufts(b,130,q=>{const x=(q()-.5)*26,z=-9+q()*24;return Math.hypot(x,z)<6.3||Math.abs(x)<2.8?null:[x,z]},55);
 // back wall with gate
 const gw=4.2,gh=6.4,gr=gw/2;b.add(wallHole('yw',30,9.5,gw,gh,1.6),'stone',0,0,Z-1.8,{c:0x9c8b8a});
 blocks(b,-13,13,0,9.4,Z-.15,{c:S,tint:0xf0d8b8,h:1.05,w:1.9,seed:61,hole:y=>y>gh+.6?0:y<gh-gr?gr+.35:Math.sqrt(Math.max(0,(gr+.5)**2-(y-gh+gr)**2))});ring(b,gw,gh,Z+.02,.9,.8,{c:0xf3e4d6,n:11});crenel(b,-13,13,9.4,Z-.5,{c:0xe6d6ca,h:1.3});
 // closed oak gate + iron
 b.add(ext('yg',()=>arch(gw-.05,gh-.03),.24,0),'wood',0,0,Z-1.1,{c:0x8a4a22});for(let i=-2;i<=2;i++)b.add(box(.06,gh-1+(i?-.3*Math.abs(i):.9),.05),'matte',i*.72,(gh-1+(i?-.3*Math.abs(i):.9))/2,Z-.84,{c:0x3a1d0e});for(const y of[1.2,3.6])b.add(br(gw-.1,.36,.12,.05),'iron',0,y,Z-.8,{c:IRON});for(const s of[-1,1])b.add(tor(.3,.07),'gold',s*.5,2.5,Z-.72,{c:GOLD});
 b.add(ext('shd',()=>{const s=new T.Shape();s.moveTo(-.75,.8);s.lineTo(.75,.8);s.lineTo(.75,-.1);s.quadraticCurveTo(.7,-.8,0,-1.15);s.quadraticCurveTo(-.7,-.8,-.75,-.1);s.closePath();return s},.12,.08),'gold',0,8.52,Z+.12,{c:GOLD,s:.78});b.add(ext('shd2',()=>heartS(.5),.08,.04),'toy',0,8.48,Z+.27,{c:0xe8274b,s:.78});
 for(const s of[-1,1]){tower(b,s*6.6,Z-.3,1.9,11,s<0?0x3f6fd8:0x3f6fd8,{c:0xeadacb,m:'brick',win:0xffc45a,wk:.9,flag:0xe8274b,wins:0});b.at(s*6.6,0,Z-.3,0,()=>{for(const y of[4.6,8.4]){b.add(ext('ytw',()=>lancet(1.1,2.1),.16,.07),'stone',0,y,1.86,{c:0xcbb8ac});b.add(flatShape('ytg',()=>lancet(.75,1.6)),'matte',0,y+.16,2.11,{c:0x4c3b55});nb.add(flatShape('ytg',()=>lancet(.75,1.6)),'glow',s*6.6,y+.16,Z-.3+2.125,{c:C(0xffb648,1.5)})}b.add(cyl(2.12,2.2,.8,20),'stone',0,.4,0,{c:0xcbb8ac})});
  banner(b,s*3.75,7.3,Z+.12,1.35,4.4,0xd8284a,{em:'crown'});torch(b,s*3.72,2.2,Z+.1);
  // side walls
  b.at(s*13.5,0,4,-s*1.5708,()=>{b.add(box(30,7.6,1.2),'brick',0,3.8,-.6,{c:0xe6d4c6});crenel(b,-15,15,7.6,-.6,{c:0xe6d6ca});vine(b,[[-4,0,.1],[-4.3,2.4,.1],[-3.6,4.6,.1],[-4.4,6.6,.1]],70,63+s,{spread:.6});for(const q of[-9,2,9])banner(b,q,6.8,.02,1.6,4,[0x2f6fe0,0xffb627,0xd8284a][(q+9)%3|0],{em:'crown'})});
  tree(b,s*9.6,-5.6,1.25,s<0?0x55b548:0x4aa850);bush(b,s*8.9,-8.4,1.3,0x4aa544,s<0?0xffffff:0xff7bac);bush(b,s*4.1,-9.0,.8,0x57b34a,0xffd23d);tree(b,s*11,8,1.3,0x5cba4a)}
 vine(b,[[-10.2,0,Z+.15],[-10.4,3,Z+.15],[-9.7,6,Z+.2],[-10.6,9,Z+.2]],100,66,{spread:.6});
 // training props at the edges, centre stays free
 const hay=(x,z,ry,y=0)=>b.at(x,y,z,ry,()=>{b.add(br(2.2,1.3,1.3,.2),'wood',0,.65,0,{c:0xf2c14b,turn:1,ao:.25});for(const q of[-.6,.6])b.add(br(.12,1.36,1.36,.05),'matte',q,.65,0,{c:0xb5652a})});hay(-6.9,-5.4,.35);hay(-7.4,-3.9,.2);hay(-7.1,-4.7,.5,1.3);
 b.at(6.8,0,-4.9,-.45,()=>{b.add(br(.26,4.2,.26,.06),'wood',0,2.1,0,{c:WOOD});b.add(br(2.8,.24,.24,.06),'wood',0,3.0,0,{c:WOOD,turn:1});b.add(br(1.25,1.6,.9,.3),'matte',0,2.7,.02,{c:0xf0c76a});b.add(ball(1),'matte',0,4.05,0,{c:0xf6d684,s:.52});b.add(cyl(1.0,1.0,.16,24),'toy',0,2.65,.55,{c:0xffffff,rx:1.57});b.add(cyl(.7,.7,.18,24),'toy',0,2.65,.56,{c:0xe8274b,rx:1.57});b.add(cyl(.32,.32,.2,18),'toy',0,2.65,.57,{c:0xffd23d,rx:1.57});b.add(br(1.8,.24,.3,.06),'wood',0,.12,0,{c:DARK});b.add(br(.3,.24,1.8,.06),'wood',0,.12,0,{c:DARK})});
 barrel(b,8.7,-3.4);barrel(b,8.2,-2,.85);crate(b,-8.6,-1.8,1,.3);
 // reverse side
 b.add(box(30,7.6,1.2),'brick',0,3.8,20,{c:0xe6d4c6});crenel(b,-15,15,7.6,20,{c:0xe6d6ca});for(const x of[-8,8])tree(b,x,16.5,1.4);
 for(const[x,c]of[[-5.2,0x2f6fe0],[0,0xd8284a],[5.2,0x2f6fe0]])banner(b,x,6.7,19.36,1.8,4.2,c,{em:x?'crown':'heart',ry:Math.PI});for(const x of[-4,4.2])bush(b,x,18.3,1.2,0x4aa544,x<0?0xffd23d:0xff7bac);
 // keep behind
 f.at(0,0,-21,0,()=>castle(f,{c:0xefe0dc,wk:.85}),1.15);f.add(plane(160,60),'grass',0,-.1,-40,{c:0x74c04c,rx:-1.5708});hills(f,-58,0x8cc98a,13,0,7,32,17);hills(f,52,0x86c878,15,0,7,32,16);
 b.done(root);f.done(root);const night=new T.Group();nb.done(night);const fl=[-1,1].map(s=>flame(night,s*3.72,2.9,Z+.78,1)),ha=[-1,1].map(s=>halo(night,s*3.72,3.4,Z+.7,5,0xff7a28,.45));root.add(night);night.visible=false;
 return{root,night,setNight(on){night.visible=!!on},center:v3(0,0,0),gate:v3(0,0,-9),torchL:v3(-3.72,3.5,Z+1.1),torchR:v3(3.72,3.5,Z+1.1),flames:fl,halos:ha,update:flick(fl,ha)}}

/* ================= ARENA ================= */
function makeArena(){const root=new T.Group(),b=new Bake(true,71),f=new Bake(false,72),seats=[];
 b.add(plane(70,70),'grass',0,-.02,4,{c:0x7ac850,rx:-1.5708});b.add(G('asand',()=>new T.CircleGeometry(12.5,56)),'matte',0,.01,2,{c:0xf0d49a,rx:-1.5708});
 const SW=11,SD=7;b.add(box(SW-.3,.4,SD-.3),'matte',0,.22,0,{c:0x5a2a18});for(let i=0;i<11;i++)b.add(br(SW,.2,SD/11-.03,.05),'wood',0,.5,-SD/2+(i+.5)*SD/11,{c:[0xd9964f,0xc98442,0xe0a25c][i%3],turn:1,j:.05});
 for(const[x,z,w,ry]of[[0,SD/2+.02,SW,0],[SW/2+.02,0,SD,1.5708],[-SW/2-.02,0,SD,-1.5708]])b.at(x,0,z,ry,()=>{b.add(wavy(w,.5,w|0,.05),'cloth',0,.25,.08,{c:0xd42545});b.add(br(w+.2,.12,.16,.05),'gold',0,.49,.08,{c:GOLD})});
 b.add(br(3.2,.32,.8,.08),'wood',0,.15,SD/2+.46,{c:0xb87339,turn:1});
 // stage emblem
 b.add(G('emb',()=>new T.RingGeometry(1.75,2.0,48)),'toy',0,.606,0,{c:0xffd23d,rx:-1.5708});b.add(flatShape('emh',()=>heartS(1.15)),'toy',0,.606,.1,{c:0xe8374b,rx:-1.5708});
 // stage back frame: poles, valance, curtains and strongman plaque
 const zf=-3.35;for(const s of[-1,1]){b.add(br(.55,9.2,.55,.12),'wood',s*5,4.6,zf,{c:0xa65f2c});for(let i=0;i<7;i++)b.add(tor(.36,.09,6.2832,14,6),'cloth',s*5,1.4+i*1.15,zf,{c:i%2?0xffffff:0xe8374b,rx:1.57+.35});b.add(ball(1),'gold',s*5,9.55,zf,{c:GOLD,s:.5});b.add(wavy(1.5,7.4,4,.13),'cloth',s*4.15,4.4,zf+.05,{c:0xd42545,ao:.25});b.add(tor(.3,.09),'gold',s*4.15,3.4,zf+.05,{c:GOLD,s:[2.75,.95,1],rx:1.57})}
 b.add(br(10.6,.5,.5,.12),'wood',0,8.5,zf,{c:0xa65f2c,turn:1});b.add(wavy(9.6,1.3,12,.12),'cloth',0,7.75,zf+.32,{c:0xd42545});b.add(br(9.7,.14,.2,.05),'gold',0,7.1,zf+.36,{c:GOLD});
 b.at(0,8.9,zf+.4,0,()=>{b.add(br(4.6,1.6,.3,.25),'gold',0,0,0,{c:GOLD});b.add(br(4.2,1.25,.3,.2),'toy',0,0,.07,{c:0x2f5fd8});b.add(cyl(.1,.1,2.4,10),'toy',0,0,.32,{c:0xf4f4ff,rz:1.57});for(const s of[-1,1]){b.add(cyl(.46,.46,.24,18),'gold',s*.95,0,.32,{c:0xffc83d,rz:1.57});b.add(cyl(.32,.32,.2,18),'gold',s*1.2,0,.32,{c:0xffd96b,rz:1.57})}});
 // crowd stands: back + two angled sides + front (reverse shots)
 const stand=(x,z,ry,w,n,c1,c2)=>{const g=new T.Matrix4().compose(v3(x,0,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),v3(1,1,1));b.at(x,0,z,ry,()=>{for(let i=0;i<n;i++){const y=1.2+i*1.5,zz=-i*1.7;b.add(br(w,.24,1.75,.06),'wood',0,y-.1,zz,{c:0xd9a05c,turn:1,j:.05});b.add(br(w,1.45,.16,.05),'cloth',0,y-.85+(i?0:.12),zz+.82,{c:i%2?c2:c1,s:[1,i?1:.8,1]});b.add(br(w,.4,.5,.08),'wood',0,y+.5-.28,zz-.45,{c:0xb87339,turn:1});const k=Math.floor(w/1.75);for(let q=0;q<k;q++)seats.push({pos:v3((q+.5-k/2)*1.75+(i%2?.4:0)-.2,y+.03,zz+.15).applyMatrix4(g),ry})}
   b.add(box(w,1.2+n*1.5,.2),'wood',0,(1.2+n*1.5)/2,-n*1.7+.75,{c:0xa65f2c});for(const s of[-1,1])for(let i=0;i<n;i++)b.add(box(.2,1.2+i*1.5,1.7),'wood',s*(w/2-.05),(1.2+i*1.5)/2-.12,-i*1.7,{c:0xb87339});
   for(const s of[-1,1]){b.add(cyl(.12,.14,6+n*1.5,8),'wood',s*(w/2+.25),(6+n*1.5)/2,-n*1.7+.8,{c:0xffffff});b.add(G('pen',()=>{const h=new T.Shape();h.moveTo(0,0);h.lineTo(1.7,-.5);h.lineTo(0,-1);return new T.ShapeGeometry(h)}),'cloth',s*(w/2+.25),6+n*1.5-.1,-n*1.7+.8,{c:s<0?c1:0xffc53d});b.add(ball(),'gold',s*(w/2+.25),6.1+n*1.5,-n*1.7+.8,{c:GOLD,s:.2})}})};
 stand(0,-6.2,0,13,4,0x2f6fe0,0xfff2d8);stand(-10.2,-1.6,.95,9.5,4,0xe8374b,0xfff2d8);stand(10.2,-1.6,-.95,9.5,4,0xe8374b,0xfff2d8);stand(0,16,Math.PI,16,4,0x19a37d,0xfff2d8);stand(-13,9.5,2.1,9,3,0xffb627,0xfff2d8);stand(13,9.5,-2.1,9,3,0xffb627,0xfff2d8);
 // royal box at the side of the stage, facing it
 const tx0=7.2,tz=2.2,try_=-.85;b.at(tx0,0,tz,try_,()=>{b.add(br(4,.5,3.6,.12),'stone',0,.25,0,{c:0xe6d6ca});b.add(br(3.4,.5,3,.12),'stone',0,.72,-.1,{c:0xf3e4d6});b.add(br(1.5,.06,3.3,.02),'cloth',0,.99,.1,{c:0xc3152f});b.add(br(1.5,.5,.1,.03),'cloth',0,.72,1.44,{c:0xc3152f});b.add(br(1.5,.06,.5,.02),'cloth',0,.52,1.6,{c:0xc3152f});b.add(br(1.5,.5,.1,.03),'cloth',0,.27,1.83,{c:0xc3152f});
  for(const s of[-1,1])for(const z of[-1.35,1.1]){b.add(cyl(.1,.13,6.4,8),'gold',s*1.55,3.9,z,{c:GOLD})}
  b.add(br(3.7,.3,3.1,.1),'gold',0,7.1,-.12,{c:GOLD});for(const[x,z,w,r]of[[0,1.42,3.5,0],[1.78,-.12,3,1.57],[-1.78,-.12,3,-1.57]])b.add(wavy(w,.9,7,.07),'cloth',x,6.6,z,{c:0x7a2fc0,ry:r});b.add(lathe('cano',[[2.3,0],[1.6,.5],[.7,1.1],[.15,1.9],[0,1.9]],4),'cloth',0,7.2,-.12,{c:0x8f3fd6,ry:.785});b.add(ball(),'gold',0,9.2,-.12,{c:GOLD,s:.26});b.add(wavy(3,5.6,7,.08),'cloth',0,4.1,-1.45,{c:0x6a25a8,ao:.3});
  // throne
  b.add(br(1.9,.5,1.5,.12),'gold',0,1.75,-.45,{c:GOLD});b.add(br(1.5,.28,1.3,.12),'toy',0,2.05,-.4,{c:0xd42545});for(const s of[-1,1]){b.add(br(.3,.75,.3,.08),'gold',s*.78,1.35,.12,{c:GOLD});b.add(br(.3,.75,.3,.08),'gold',s*.78,1.35,-1,{c:GOLD});b.add(br(.32,.24,1.4,.1),'gold',s*.88,2.85,-.4,{c:GOLD});b.add(br(.2,.8,.2,.06),'gold',s*.88,2.4,.15,{c:GOLD})}b.add(ext('thb',()=>arch(1.9,3.6),.2,.08),'gold',0,1.8,-1.28,{c:GOLD});b.add(ext('thb2',()=>arch(1.35,3.0),.1,.06),'toy',0,2.05,-1.06,{c:0xd42545});b.add(ball(),'toy',0,5.05,-1,{c:0x35c9e8,s:.2})});
 bunting(b,[-5,9.3,zf],[-10.8,11,-6.5],1.2,9,1,1.1);bunting(b,[5,9.3,zf],[10.8,11,-6.5],1.2,9,4,1.1);
 for(const s of[-1,1]){b.add(cyl(.14,.18,10,10),'wood',s*6.6,5,6.2,{c:0xffffff});for(let i=0;i<6;i++)b.add(cyl(.19,.19,.55,10),'cloth',s*6.6,1+i*1.6,6.2,{c:0xe8374b});b.add(ball(),'gold',s*6.6,10.1,6.2,{c:GOLD,s:.3});bunting(b,[s*6.6,9.8,6.2],[s*5,9.3,zf],1.5,12,2,1.1)}bunting(b,[-6.6,9.8,6.2],[6.6,9.8,6.2],1.5,15,0,1.1);
 for(const[x,z,c]of[[-11,27,0xe8374b],[0,30,0x2f6fe0],[11,27,0xffb627]])f.at(x,0,z,0,()=>{for(let i=0;i<14;i++){const a=i/14*6.2832,w=6.2832/14,cc=i%2?0xffffff:c;f.add(G('tw'+i,()=>new T.CylinderGeometry(4,4.2,7,2,1,true,a,w)),'cloth',0,3.5,0,{c:cc});f.add(G('tr'+i,()=>new T.CylinderGeometry(.12,4.7,5,2,1,true,a,w)),'cloth',0,9.4,0,{c:cc})}f.add(cyl(.09,.09,2.4,6),'gold',0,12.8,0,{c:GOLD});f.add(G('pen'),'cloth',0,14,0,{c})});
 // castle
 f.at(0,3,-36,0,()=>castle(f,{wk:.9}),1.15);f.add(G('hill',()=>new T.SphereGeometry(1,28,12,0,6.2832,0,1.62)),'grass',0,-4,-36,{c:0x86cc5a,s:[44,8,24]});for(const x of[-13,-10,11,14.5])tree(f,x,-19,1.7,0x4fae52);hills(f,-66,0x8fbfa8,17,0,7,34,20);hills(f,60,0x86c878,19,0,7,32,14);f.add(plane(200,200),'grass',0,-.3,0,{c:0x7ac850,rx:-1.5708});
 b.done(root);f.done(root);
 const o=v3(0,0,1).applyAxisAngle(v3(0,1,0),try_);
 return{root,stage:v3(0,.6,0),stageLeft:v3(-3.2,.6,.3),stageRight:v3(3.2,.6,.3),throne:v3(tx0,2.19,tz).addScaledVector(o,-.2),throneRy:try_,throneStand:v3(tx0,1.02,tz).addScaledVector(o,.8),seats,crowdFront:v3(0,0,7)}}

/* ================= HALL ================= */
function makeHall(){const root=new T.Group(),b=new Bake(true,91),st=[],W=8,ZB=-12,ZF=18,WC=0xf7e3cf,flames=[];
 b.add(plane(W*2+1,ZF-ZB+1),'marble',0,0,(ZF+ZB)/2,{c:0xffffff,rx:-1.5708});
 b.add(box(3.1,.04,24),'toy',0,.022,2,{c:0x8f0c25});for(let i=0;i<8;i++)b.add(plane(3.04,3),'carpet',0,.05,-8.5+i*3,{rx:-1.5708,keep:1});
 // dais
 b.add(br(9,.3,5,.1),'stone',0,.12,-9.7,{c:0xfff0de,s:[1,.9,1]});b.add(box(3.04,.03,5.04),'cloth',0,.27,-9.7,{c:0xb51530});
 // walls
 b.add(box(2*W+2,20,.6),'matte',0,10,ZB-.3,{c:WC});b.add(box(2*W+2,20,.6),'matte',0,10,ZF+.3,{c:WC});
 const win=(kind,seed,shape,x,y,z,ry,s=1)=>{const m=new T.Mesh(flatShape(shape[0],shape[1],24),new T.MeshBasicMaterial({map:tx['st'+kind+seed]??=stainTex(kind,seed),color:C(0xffffff,.92)}));m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(s);root.add(m);return m};
 // big rose + lancets on the back wall
 win('rose',1,['rose',()=>{const s=new T.Shape();s.absarc(0,0,2.7,0,Math.PI*2);return s}],0,12.6,ZB+.1,0);b.add(tor(2.85,.32,6.2832,44,10),'stone',0,12.6,ZB+.15,{c:0xfff0de});b.add(tor(3.2,.1,6.2832,44,8),'gold',0,12.6,ZB+.2,{c:GOLD});
 const bay=(z)=>z;
 const frame=()=>{const s=lancet(2.5,8.1,12),h=new T.Path(lancet(2.0,7.55,12).getPoints().map(p=>p.clone().add(new T.Vector2(0,.25))).reverse());s.holes.push(h);return s};const LAN=['lan',()=>lancet(2.06,7.6,12)];
 for(const x of[-5.1,-2.0,2.0,5.1]){const big=Math.abs(x)<3;win('lan',big?3:5,LAN,x,1.6,ZB+.08,0,.86);b.add(ext('lfr',frame,.25,.06),'stone',x,1.4,ZB+.04,{c:0xfff0de,s:[.88,.86,1]})}
 for(const s of[-1,1]){b.add(box(.6,20,ZF-ZB+1),'matte',s*(W+.3),10,(ZF+ZB)/2,{c:WC});
  for(let i=0;i<5;i++){const z=-9.2+i*5.6;if(z<ZF-2){win('lan',[2,4,6,7,1][i],LAN,s*(W-.08),3,z,-s*1.5708,1.12);b.at(s*(W-.04),2.75,z,-s*1.5708,()=>{b.add(ext('lfr',frame,.25,.06),'stone',0,0,0,{c:0xfff0de,s:[1.14,1.12,1]});b.add(br(3.2,.35,.7,.1),'stone',0,-.1,.2,{c:0xfff0de})})}
   const cz=-12+i*5.6+ -.0;const zc=cz+ (i?0:.7);
   b.add(br(1.3,.8,1.3,.12),'stone',s*6.9,.4,zc,{c:0xe9d2bd});b.add(cyl(.42,.48,9,16),'stone',s*6.9,5.2,zc,{c:0xfff0de,ao:.12});for(const q of[-1,1])b.add(cyl(.2,.22,9,8),'stone',s*6.9-s*.36,5.2,zc+q*.38,{c:0xf5dfca});b.add(tor(.52,.09),'gold',s*6.9,9.3,zc,{c:GOLD,rx:1.57});b.add(cyl(.85,.48,.7,16),'stone',s*6.9,9.9,zc,{c:0xfff0de});b.add(br(1.6,.4,1.6,.1),'stone',s*6.9,10.4,zc,{c:0xe9d2bd});
   if(s>0){b.add(tor(6.9,.34,Math.PI,36,8),'stone',0,10.5,zc,{c:0xfff0de});b.add(tor(6.5,.07,Math.PI,36,6),'gold',0,10.5,zc,{c:GOLD})}
  }
  b.add(br(.6,.4,ZF-ZB,.1),'stone',s*(W-.2),10.4,(ZF+ZB)/2,{c:0xe9d2bd});
 }
 // wainscot + panel mouldings
 for(const s of[-1,1]){b.add(br(.16,1.5,ZF-ZB,.04),'wood',s*(W-.06),.75,(ZF+ZB)/2,{c:0xb4703a});b.add(br(.24,.16,ZF-ZB,.05),'gold',s*(W-.08),1.55,(ZF+ZB)/2,{c:GOLD})}for(const z of[ZB+.06,ZF-.06])for(const s of[-1,1]){b.add(br(5,1.3,.16,.04),'wood',s*5.4,.65,z,{c:0xb4703a});b.add(br(5,.16,.24,.05),'gold',s*5.4,1.36,z,{c:GOLD})}
 win('rose',1,['rose',()=>0],0,12.6,ZF-.1,Math.PI);b.add(tor(2.85,.32,6.2832,44,10),'stone',0,12.6,ZF-.15,{c:0xfff0de});b.add(tor(3.2,.1,6.2832,44,8),'gold',0,12.6,ZF-.2,{c:GOLD});for(const s of[-1,1])banner(b,s*4.9,9.6,ZF-.02,2,5.6,0xc4204a,{ry:Math.PI});
 // vault
 {const g=G('vault',()=>{const g=new T.CylinderGeometry(7.6,7.6,ZF-ZB+1,40,1,true,0,Math.PI),i=g.index.array;for(let k=0;k<i.length;k+=3){const q=i[k];i[k]=i[k+1];i[k+1]=q}const n=g.attributes.normal;for(let k=0;k<n.count;k++)n.setXYZ(k,-n.getX(k),-n.getY(k),-n.getZ(k));return g});b.st.push(new T.Matrix4().makeTranslation(0,10.5,(ZF+ZB)/2).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(-Math.PI/2,0,Math.PI/2,'ZYX')).identity().makeBasis(v3(0,1,0),v3(0,0,1),v3(1,0,0))));b.add(g,'matte',0,0,0,{c:0x5f78c8});b.st.pop();const R=rng(8);for(let i=0;i<90;i++){const a=.25+R()*2.64;b.add(G('star',()=>{const s=new T.Shape();for(let k=0;k<10;k++){const r=k%2?.07:.17,t=k/10*6.2832+1.5708;k?s.lineTo(Math.cos(t)*r,Math.sin(t)*r):s.moveTo(0,.17)}return new T.ShapeGeometry(s)}),'gold',Math.cos(a)*7.52,10.5+Math.sin(a)*7.52,ZB+1+R()*24,{c:0xffd96b,rz:a,ry:-Math.PI/2,ord:'ZYX',s:1.25})}}
 // benches
 for(const s of[-1,1])for(let i=0;i<5;i++){const z=-3.6+i*3.2;b.at(s*4,0,z,0,()=>{b.add(br(3.9,.22,1.0,.08),'wood',0,1.45,0,{c:0xb4703a,turn:1});b.add(br(3.9,1.3,.2,.08),'wood',0,2.35,.52,{c:0xa5622f,turn:1});b.add(br(3.95,.2,.32,.07),'wood',0,3.05,.52,{c:0xc98446,turn:1});b.add(br(3.8,.12,.95,.06),'cloth',0,1.6,-.03,{c:0xc3203f});for(const e of[-1,1]){b.add(br(.24,1.5,1.25,.08),'wood',e*1.95,.75,.05,{c:0x8f5227});b.add(br(.24,1.95,.34,.08),'wood',e*1.95,2.3,.52,{c:0x8f5227});b.add(ball(1),'gold',e*1.95,3.4,.52,{c:GOLD,s:.19})}
   const e=-s*2.12;b.add(ball(),'matte',e,2.55,.5,{c:0x3f9b46,s:[.17,.27,.27]});for(let k=0;k<11;k++){const d=k?v3(-s*(k<6?.75:.12),Math.sin(k*1.2566+(k<6?0:.6)),Math.cos(k*1.2566+(k<6?0:.6))).normalize():v3(-s,0,0);if(k>5)b.add(LEAF(),'cloth',e,2.55+d.y*.2,.5+d.z*.2,{c:0x57b34a,s:.34,ry:-s*1.5708,rz:-s*Math.atan2(d.z,d.y),j:.1});rose(b,e+d.x*.2,2.55+d.y*.24,.5+d.z*.24,.19,k?(k%2?0xffffff:0xff93bd):0xff5c93,{ry:Math.atan2(d.x,d.z),rx:-Math.asin(d.y),rz:0,ord:'YXZ'})}for(const q of[-1,1])b.add(wavy(.24,1.1,1,.04,.15),'cloth',e-s*.02,1.85,.5+q*.13,{c:0xffffff,ry:-s*1.5708,rz:q*.12})})}
 // flower arch at z=-8
 {const R=rng(44),r=2.35,y=4.6;for(const s of[-1,1]){b.add(cyl(.13,.13,y,8),'gold',s*r,y/2+.1,-8,{c:GOLD});b.add(cyl(.5,.6,.5,14),'gold',s*r,.42,-8,{c:GOLD})}b.add(tor(r,.13,Math.PI,28,8),'gold',0,y,-8,{c:GOLD});
  for(let i=0;i<210;i++){const t=R(),L=y+r*Math.PI/2,u=t*2*L;let px,py;if(u<y){px=-r;py=u}else if(u>2*L-y){px=r;py=2*L-u}else{const a=Math.PI-(u-y)/r;px=Math.cos(a)*r;py=y+Math.sin(a)*r}if(py<.8)py=.8+R();const a=R()*6.28,q=.15+R()*.28,x=px+Math.cos(a)*q,yy=py+Math.sin(a)*q,z=-8+(R()-.35)*.6;if(R()<.4)b.add(LEAF(),'cloth',x,yy,z+.08,{c:[0x57b34a,0x3f9b46,0x86cf62][R()*3|0],s:.4,rz:R()*6.28,rx:-.3,j:.1});else{const c=[0xff7bac,0xffffff,0xffb3cb,0xe8325c,0xffe08a][R()*5|0],k=.26+R()*.2;rose(b,x,yy,z+.1,k,c,{ry:(R()-.5)*.8,rx:(R()-.5)*.6})}}
  b.add(ext('ah',()=>heartS(.62),.16,.08),'gold',0,y+r+.55,-7.95,{c:GOLD});b.add(ext('ah2',()=>heartS(.42),.08,.04),'toy',0,y+r+.57,-7.72,{c:0xf0386b})}
 // candelabra + flower urns
 for(const s of[-1,1]){for(const z of[-6.3]){b.at(s*3.4,0,z,0,()=>{b.add(cyl(.12,.5,.35,14),'gold',0,.18,0,{c:GOLD});b.add(cyl(.09,.09,4.2,8),'gold',0,2.2,0,{c:GOLD});b.add(tor(.85,.07,Math.PI,18,6),'gold',0,4.6,0,{c:GOLD,rz:Math.PI});for(const q of[-.85,0,.85]){b.add(cyl(.2,.12,.14,10),'gold',q,4.62-(q?0:.3),0,{c:GOLD});b.add(cyl(.11,.11,.75,10),'toy',q,5.05-(q?0:.3),0,{c:0xfffaf0});b.add(flameG(),'glow',q,5.42-(q?0:.3),0,{c:C(0xffc24a,2),s:.42})}})}pot(b,s*5.6,-8.6,1.05,0xffb3cb)}
 // chandeliers
 for(const z of[-3.5,5])b.at(0,12,z,0,()=>{b.add(cyl(.05,.05,6,6),'gold',0,3,0,{c:GOLD});b.add(tor(1.7,.13,6.2832,32,8),'gold',0,0,0,{c:GOLD,rx:1.57});b.add(ball(1),'gold',0,.1,0,{c:GOLD,s:[.4,.55,.4]});for(let i=0;i<8;i++){const a=i/8*6.2832;b.add(cyl(.04,.04,1.8,5),'gold',Math.sin(a)*.85,.35,Math.cos(a)*.85,{c:GOLD,ry:a,rx:1.45,ord:'YXZ'});b.add(cyl(.12,.12,.55,8),'toy',Math.sin(a)*1.7,.38,Math.cos(a)*1.7,{c:0xfffaf0});b.add(flameG(),'glow',Math.sin(a)*1.7,.66,Math.cos(a)*1.7,{c:C(0xffc24a,2),s:.42})}});
 // garlands between columns, entrance door on +z
 for(const s of[-1,1])for(let i=0;i<4;i++){const z0=-11.3+i*5.6+(i?-.7:0),z1=-6.4+i*5.6;for(let k=0;k<=22;k++){const t=k/22;b.add(bead(),k%3?'matte':'toy',s*6.45,9-4*1.1*t*(1-t),lerp(z0,z1,t),{c:k%3?0x57b34a:[0xffffff,0xff93bd][k%2],s:.2,j:.1})}}
 b.add(ext('ent',()=>arch(5,8),.2,.1),'stone',0,0,ZF-.05,{c:0xe9d2bd,ry:Math.PI});b.add(ext('ent2',()=>arch(4.2,7.4),.2,.05),'wood',0,0,ZF-.25,{c:0x9b5724,ry:Math.PI});b.add(box(.08,7.2,.1),'matte',0,3.6,ZF-.53,{c:0x3a1d0e});for(const s of[-1,1])b.add(tor(.3,.07),'gold',s*.5,3,ZF-.55,{c:GOLD});for(const y of[1.4,4.6])b.add(br(4.1,.35,.1,.05),'iron',0,y,ZF-.52,{c:IRON});
 b.done(root);const halos=[];for(const z of[-3.5,5])halos.push(halo(root,0,12.6,z+.1,7,0xffa040,.28));for(const s of[-1,1])halos.push(halo(root,s*3.4,5.5,-6.2,3.4,0xffa040,.35));
 return{root,altar:v3(0,.27,-7.6),brideSpot:v3(-1.05,.27,-7.6),groomSpot:v3(1.05,.27,-7.6),aisle:v3(0,.05,2),entrance:v3(0,.05,14),guardSpot:v3(2.4,0,-5),chandeliers:[v3(0,12.6,-3.5),v3(0,12.6,5)],halos,update:flick([],halos)}}

/* ================= SKY ================= */
function sky(kind='day',{moon=[13,68,-112]}={}){const K={day:[[0,0xdff4ff],[.18,0xa9defa],[.5,0x4fb0f2],[1,0x2482dd]],sunset:[[0,0xffe0a0],[.12,0xffb35c],[.3,0xff7a66],[.55,0xb858a0],[1,0x4a3a94]],night:[[0,0x4a5cb0],[.16,0x33418f],[.5,0x18205c],[1,0x0b0f38]]}[kind].map(([a,c])=>[a,C(c)]);
 const g=new T.SphereGeometry(150,48,48),p=g.attributes.position,c=new Float32Array(p.count*3),q=new T.Color;for(let i=0;i<p.count;i++){const h=clamp(p.getY(i)/150);let j=0;while(j<K.length-2&&h>K[j+1][0])j++;q.copy(K[j][1]).lerp(K[j+1][1],clamp((h-K[j][0])/(K[j+1][0]-K[j][0])));c.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));m.renderOrder=-10;m.name='sky-'+kind;
 const R=rng(kind.length*7),b=new Bake(false,5);
 const cloud=(x,y,z,s,c)=>b.at(x,y,z,Math.atan2(-x,-z),()=>{for(const[a,h,r]of[[0,0,1.5],[1.6,-.3,1.1],[-1.6,-.25,1.2],[2.8,-.6,.7],[-2.9,-.55,.8],[.6,.75,1],[-.7,.6,.9]])b.add(G('cl',()=>new T.SphereGeometry(1,18,8)),'glow',a,h,0,{c,s:[r*1.15,r*.85,r*.6],ao:.17,drop:'z-'})},s);
 if(kind!=='night'){const cc=kind==='day'?C(0xffffff,1.25):C(0xffb08a,1.15);for(const[x,y,z,s]of[[-15,44,-105,5],[17,56,-105,5.6],[-34,60,-95,6],[42,40,-95,5],[4,74,-90,4.6],[-60,40,-80,6],[70,55,-70,6],[-40,45,95,6],[10,55,105,6],[50,42,90,6]])cloud(x,y,z,s,cc)}
 else{for(let i=0;i<420;i++){const a=R()*6.2832,h=.1+R()*.88,r=140,k=Math.sqrt(1-h*h),x=Math.cos(a)*k*r,y=h*r,z=Math.sin(a)*k*r,s=.16+Math.pow(R(),4)*.6;b.add(G('oct',()=>new T.OctahedronGeometry(1)),'glow',x,y,z,{c:C([0xffffff,0xcfe0ff,0xffe6b8][R()*3|0],1.1+R()),s})}for(const[x,y,z,s]of[[-28,38,-110,5],[34,52,-105,5]])cloud(x,y,z,s,C(0x4656a0,.9));
  const mt=canvasTex(512,512,(g,w)=>{const q=g.createRadialGradient(200,190,20,256,256,256);q.addColorStop(0,'#fffdf0');q.addColorStop(1,'#ffe9b4');g.fillStyle=q;g.fillRect(0,0,w,w);for(const[x,y,r]of[[170,190,44],[320,150,30],[340,330,58],[210,360,30],[120,300,22],[270,250,18],[400,230,20]]){g.fillStyle='rgba(222,190,130,.55)';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='rgba(255,246,214,.7)';g.beginPath();g.arc(x+4,y+5,r*.84,0,7);g.fill()}});
  const mo=new T.Mesh(G('moon',()=>new T.CircleGeometry(9.5,48)),new T.MeshBasicMaterial({map:mt,color:C(0xffffff,1.5),fog:false}));mo.position.set(...moon);mo.lookAt(0,4,0);m.add(mo);m.moon=mo;const ha=halo(m,...moon.map(v=>v*1.012),62,0x9fb4ff,.5);ha.lookAt(0,4,0);ha.renderOrder=-5}
 b.done(m);m.children.forEach(c=>{c.castShadow=c.receiveShadow=false;if(c.name==='glow'){c.material=c.material.clone();c.material.fog=false}});m.castShadow=m.receiveShadow=false;return m}

// each set is built the first time it is read, so a page only pays for what it uses
export function makeSets(){const o={sky},mk={door:makeDoor,town:makeTown,yard:makeYard,arena:makeArena,hall:makeHall},c={};for(const k in mk)Object.defineProperty(o,k,{enumerable:true,get:()=>c[k]??=mk[k]()});return o}
