// cast2.js - STYLE 2 "real block people" (see CONTRACT2.md). Original designs.
// Square block bodies, single-piece limbs, painted cloth on ONE atlas per person, layered strand hair, ink faces.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng,clamp,lerp} from './util.js';
const PI=Math.PI,HR=.62,HH=1.25,NQ=2.5; // head radius, height, squareness
const hex=c=>new T.Color(c);
const sh=(c,k)=>'#'+hex(c).multiplyScalar(k).getHexString();            // darker / lighter
const mix=(a,b,k)=>'#'+hex(a).lerp(hex(b),k).getHexString();
const rgba=(c,a)=>{const n=parseInt(c.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};

// ================= fabric tiles (512 px = 1 unit) =================
const TL={};
function vnoise(n,cells,r){const G=new Float32Array(cells*cells).map(()=>r()),o=new Float32Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*cells,v=y/n*cells,i=u|0,j=v|0,a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),i1=(i+1)%cells,j1=(j+1)%cells;
    o[y*n+x]=lerp(lerp(G[j*cells+i],G[j*cells+i1],s),lerp(G[j1*cells+i],G[j1*cells+i1],s),t)}return o}
function tile(name){if(TL[name])return TL[name];const n=512,r=rng(name.length*977+name.charCodeAt(0)),c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n),D=d.data;
  const a=vnoise(n,8,r),b=vnoise(n,32,r),e=vnoise(n,128,r);let f;
  if(name==='linen'){const P=5.3334,H=new Float32Array(n).map(()=>r()),hx=vnoise(n,64,r);f=(x,y)=>{const i=x/P|0,j=y/P|0,o=(i+j)&1,u=Math.sin((x%P+.5)/P*PI),v=Math.sin((y%P+.5)/P*PI),th=o?u*.8+.2*v:v*.8+.2*u,id=o?H[i]:H[j+64];return .5+(th-.62)*.3+(id-.5)*.17+(hx[y*n+x]-.5)*.16+(b[y*n+x]-.5)*.16}}
  else if(name==='wool')f=(x,y)=>.5+(((x+y)%8<4?1:-1)*.055*(.6+e[y*n+x]*.8))+(r()-.5)*.17+(e[y*n+x]-.5)*.2+(b[y*n+x]-.5)*.14;
  else if(name==='leather'){const m=48,q=n/m,X=[];for(let i=0;i<m*m;i++)X.push([r(),r()]);f=(x,y)=>{const i=x/q|0,j=y/q|0;let d1=9,d2=9;for(let p=-1;p<2;p++)for(let s=-1;s<2;s++){const I=(i+p+m)%m,J=(j+s+m)%m,w=X[J*m+I],dx=i+p+w[0]-x/q,dy=j+s+w[1]-y/q,l=dx*dx+dy*dy;if(l<d1){d2=d1;d1=l}else if(l<d2)d2=l}return .36+Math.min(.3,(Math.sqrt(d2)-Math.sqrt(d1))*.55)+(a[y*n+x]-.5)*.24+(b[y*n+x]-.5)*.22+(e[y*n+x]-.5)*.1}}
  else if(name==='skin')f=(x,y)=>.5+(b[y*n+x]-.5)*.07+(e[y*n+x]-.5)*.05;
  else f=(x,y)=>clamp((a[y*n+x]*.55+b[y*n+x]*.3+e[y*n+x]*.15-.5)*3.2,0,1); // grime -> alpha
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){const v=clamp(f(x,y))*255;if(name==='grime'){D[k]=14;D[k+1]=9;D[k+2]=6;D[k+3]=v}else{D[k]=D[k+1]=D[k+2]=v;D[k+3]=255}}
  g.putImageData(d,0,0);return TL[name]=c}

// ================= painting kit: g is scaled so 1 = one world unit, y down =================
const tex=(g,name,x,y,w,h,al=1,sc=1)=>{const p=g.createPattern(tile(name),'repeat');p.setTransform(new DOMMatrix().scale(sc/512));g.save();g.globalAlpha=al;if(name!=='grime')g.globalCompositeOperation='overlay';g.fillStyle=p;g.fillRect(x,y,w,h);g.restore()};
const box=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const poly=(g,pts,c)=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();if(c){g.fillStyle=c;g.fill()}};
const lin=(g,c,w,pts,o={})=>{g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap=o.cap??'round';g.lineJoin='round';if(o.dash)g.setLineDash(o.dash);g.beginPath();g.moveTo(...pts[0]);
  if(o.curve&&pts.length===3)g.quadraticCurveTo(...pts[1],...pts[2]);else if(o.curve&&pts.length===4)g.bezierCurveTo(...pts[1],...pts[2],...pts[3]);else pts.slice(1).forEach(p=>g.lineTo(...p));g.stroke();g.restore()};
const off=(p,x,y)=>p.map(q=>[q[0]+x,q[1]+y]);
const seam=(g,p,o={})=>{lin(g,'rgba(0,0,0,.62)',o.w??.016,p,o);lin(g,'rgba(255,240,215,.16)',.01,off(p,.014,.012),o)};
const stitch=(g,p,c='#b9a987',o={})=>{const d=o.d??[.032,.026],w=o.w??.012;lin(g,'rgba(0,0,0,.5)',w*1.25,off(p,.006,.009),{...o,dash:d,cap:'butt'});lin(g,c,w,p,{...o,dash:d,cap:'butt'})};
// soft light/shadow layer painted small and blurred, then laid over
const soft=(g,x,y,w,h,fn,bl=.03,al=1,op='overlay')=>{const S=96,c=document.createElement('canvas');c.width=Math.ceil(w*S);c.height=Math.ceil(h*S);const q=c.getContext('2d');q.fillStyle='#808080';q.fillRect(0,0,c.width,c.height);q.filter=`blur(${bl*S}px)`;q.scale(S,S);q.translate(-x,-y);fn(q);g.save();g.globalCompositeOperation=op;g.globalAlpha=al;g.imageSmoothingQuality='high';g.drawImage(c,x,y,w,h);g.restore()};
// one tapered crease: dark valley with a lit ridge beside it
const crease=(q,x0,y0,x1,y1,bend,w,s=1)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=(x0+x1)/2+nx*bend,my=(y0+y1)/2+ny*bend;
  const lay=(o,ww,c)=>{q.fillStyle=c;q.beginPath();q.moveTo(x0+nx*o,y0+ny*o);q.quadraticCurveTo(mx+nx*(o+ww),my+ny*(o+ww),x1+nx*o,y1+ny*o);q.quadraticCurveTo(mx+nx*(o-ww),my+ny*(o-ww),x0+nx*o,y0+ny*o);q.fill()};
  lay(w*.9,w*1.1,`rgba(255,250,235,${.62*s})`);lay(-w*.25,w,`rgba(0,0,0,${.8*s})`)};
// long hanging folds (cape, robe, skirt)
const hang=(g,x,y,w,h,n,r,s=1,bl=.022)=>soft(g,x,y,w,h,q=>{for(let i=0;i<n;i++){const a=x+(i+.2+r()*.6)*w/n,b=a+(r()-.5)*.12;crease(q,a,y+h*(r()*.25-.1),b,y+h*1.08,(r()-.5)*.1,.03+r()*.035,s*(.6+r()*.5))}},bl);
// bunching rings round a limb
const bunch=(g,x,y,w,h,n,r,s=1)=>soft(g,x,y,w,h,q=>{for(let i=0;i<n;i++){const a=x+r()*w,b=y+r()*h,l=.25+r()*.5;crease(q,a-l/2,b+(r()-.5)*.14,a+l/2,b+(r()-.5)*.14,(r()-.35)*.13,.018+r()*.026,s*(.55+r()*.5))}},.014);
const vgrad=(g,x,y,w,h,st)=>{const q=g.createLinearGradient(0,y,0,y+h);st.forEach(([k,c])=>q.addColorStop(k,c));g.fillStyle=q;g.fillRect(x,y,w,h)};
const hgrad=(g,x,y,w,h,st)=>{const q=g.createLinearGradient(x,0,x+w,0);st.forEach(([k,c])=>q.addColorStop(k,c));g.fillStyle=q;g.fillRect(x,y,w,h)};
// corner shading of every face of a wrapped strip + worn light edge
const corners=(g,xs,y,h,s=1)=>{for(let i=0;i<xs.length-1;i++){const a=xs[i],w=xs[i+1]-a;hgrad(g,a,y,w,h,[[0,`rgba(8,4,10,${.34*s})`],[.13,'rgba(8,4,10,0)'],[.87,'rgba(8,4,10,0)'],[1,`rgba(8,4,10,${.34*s})`]])}};
const wear=(g,xs,y,h,r,c='rgba(255,236,205,.2)')=>{for(const x of xs)for(let i=0;i<h*26;i++){const yy=y+r()*h;lin(g,c,.004+r()*.008,[[x+(r()-.5)*.035,yy],[x+(r()-.5)*.035,yy+r()*.07]])}};
const spots=(g,x,y,w,h,n,r,c='rgba(0,0,0,.35)')=>{for(let i=0;i<n;i++){g.fillStyle=c;g.beginPath();g.ellipse(x+r()*w,y+r()*h,.004+r()*.014,.003+r()*.009,r()*3,0,7);g.fill()}};
const button=(g,x,y,R,c)=>{g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(x+R*.18,y+R*.3,R*1.12,0,7);g.fill();const q=g.createRadialGradient(x-R*.35,y-R*.4,R*.1,x,y,R);q.addColorStop(0,sh(c,2.6));q.addColorStop(.45,c);q.addColorStop(1,sh(c,.28));g.fillStyle=q;g.beginPath();g.arc(x,y,R,0,7);g.fill();lin(g,sh(c,.35),R*.13,[[x+R*.62,y],[x+R*.62,y+.0001]]);g.strokeStyle=sh(c,.4);g.lineWidth=R*.12;g.beginPath();g.arc(x,y,R*.66,0,7);g.stroke()};
const patch=(g,x,y,w,h,rot,c,kind,r)=>{g.save();g.translate(x,y);g.rotate(rot);const p=[[-w/2,-h/2+.02],[w/2-.03,-h/2],[w/2,h/2-.02],[-w/2+.02,h/2]];g.save();g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=5;poly(g,p,c);g.restore();g.save();poly(g,p);g.clip();tex(g,kind,-w,-h,2*w,2*h,.95);tex(g,'grime',-w,-h,2*w,2*h,.35);vgrad(g,-w,-h/2,2*w,h,[[0,'rgba(255,240,210,.12)'],[1,'rgba(0,0,0,.3)']]);g.restore();
  const q=p.map(([a,b])=>[a*.86,b*.86]);q.push(q[0]);for(let i=0;i<4;i++){const[a,b]=[q[i],q[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/.06),dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L;for(let k=0;k<=n;k++){const X=lerp(a[0],b[0],k/n),Y=lerp(a[1],b[1],k/n),z=.03+r()*.012,l=[[X-dy*z*-.2,Y+dx*z*-.2],[X+dy*z*1.5,Y-dx*z*1.5]];lin(g,'rgba(0,0,0,.6)',.016,off(l,.006,.008));lin(g,'#b7a27c',.011,l)}}g.restore()};
// embroidered metal-thread band between two points
const thread=(g,p,c,w,o={curve:1})=>{lin(g,'rgba(0,0,0,.65)',w*1.5,off(p,.006,.009),o);lin(g,sh(c,.62),w*1.12,p,o);lin(g,c,w*.75,p,{...o,dash:[w*.8,w*.32],cap:'butt'});lin(g,sh(c,2.1),w*.28,off(p,-w*.16,-w*.18),{...o,dash:[w*.7,w*.9],cap:'butt'})};
const trim=(g,x0,y0,x1,y1,w,c,base,o={})=>{const L=Math.hypot(x1-x0,y1-y0);g.save();g.translate(x0,y0);g.rotate(Math.atan2(y1-y0,x1-x0));g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=9;g.shadowOffsetY=3;box(g,base,0,-w/2,L,w);g.restore();tex(g,'wool',0,-w/2,L,w,.7);
  const e=w*.42,t=Math.max(.011,w*.085);thread(g,[[0,-e],[L,-e]],c,t,{});thread(g,[[0,e],[L,e]],c,t,{});
  if(!o.plain){const n=Math.max(1,Math.round(L/(w*1.25))),s=L/n,a=w*.24,q=Math.max(.009,w*.07);for(let i=0;i<n;i++){const x=i*s,m=i%2?-1:1;
    thread(g,[[x,a*m],[x+s*.35,-a*2*m],[x+s*.65,a*2*m],[x+s,-a*m*(1)]],c,q);thread(g,[[x+s*.3,-a*.5*m],[x+s*.2,a*1.1*m],[x+s*.46,a*.7*m]],c,q);thread(g,[[x+s*.68,a*.5*m],[x+s*.82,-a*1.1*m],[x+s*.55,-a*.8*m]],c,q);
    g.fillStyle=sh(c,1.5);g.beginPath();g.ellipse(x+s*.5,0,w*.06,w*.09,.6,0,7);g.fill()}}
  g.restore()};
// free ornament: mirrored scroll bush, about s high, growing up from (x,y)
const flourish=(g,x,y,s,c,rot=0,both=1)=>{g.save();g.translate(x,y);g.rotate(rot);const w=.02*s/.5;for(const m of both?[1,-1]:[1]){g.save();g.scale(m,1);
  thread(g,[[0,0],[.3*s,-.1*s],[.36*s,-.5*s],[.12*s,-.46*s]],c,w);thread(g,[[.12*s,-.46*s],[.02*s,-.4*s],[.1*s,-.27*s],[.19*s,-.36*s]],c,w*.8);thread(g,[[.1*s,-.05*s],[.42*s,.02*s],[.52*s,-.2*s],[.36*s,-.25*s]],c,w*.85);thread(g,[[0,-.12*s],[.04*s,-.5*s],[.17*s,-.72*s],[.02*s,-.98*s]],c,w);
  for(const[a,b,q]of[[.27,-.55,.5],[.44,-.3,1.1],[.14,-.82,.3]]){g.fillStyle=sh(c,.5);g.beginPath();g.ellipse(a*s+.006,b*s+.008,.035*s,.08*s,q,0,7);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(a*s,b*s,.03*s,.075*s,q,0,7);g.fill()}g.restore()}g.restore()};
const cloth=(g,c,kind,x,y,w,h,o={})=>{box(g,c,x-.03,y-.03,w+.06,h+.06);tex(g,kind,x-.03,y-.03,w+.06,h+.06,o.t??.8,o.sc??1);if(o.grime!==0)tex(g,'grime',x-.03,y-.03,w+.06,h+.06,o.grime??.22,2.3)};
const skinP=(g,c,x,y,w,h)=>{box(g,c,x,y,w,h);tex(g,'skin',x,y,w,h,.8)};

// ================= atlas + geometry =================
class Atlas{
  constructor(U,W){this.U=U;this.W=W;this.x=this.y=8;this.row=0;this.R=[]}
  reg(w,h,draw){const U=this.U,pw=Math.ceil(w*U),ph=Math.ceil(h*U);if(this.x+pw+8>this.W){this.x=8;this.y+=this.row+16;this.row=0}const r={x:this.x,y:this.y,w,h,draw,U};this.x+=pw+16;this.row=Math.max(this.row,ph);this.R.push(r);return r}
  bake(){const U=this.U,H=this.H=Math.ceil((this.y+this.row+8)/4)*4,c=document.createElement('canvas');c.width=this.W;c.height=H;const g=c.getContext('2d');
    for(const r of this.R){g.save();g.beginPath();g.rect(r.x-7,r.y-7,r.w*U+14,r.h*U+14);g.clip();g.translate(r.x,r.y);g.scale(U,U);r.draw(g,r.w,r.h);g.restore()}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
}
const uvAt=(r,u,v)=>[r.x+u*r.U,r.y+v*r.U];
// block with bevel. strip: region [2(w+d) x h] running front, +x side, back, -x side. y=0 is the block centre
function block(w,h,d,strip,top,bot,{r=.045,seg=1,flare=0,flareZ=flare}={}){
  const g=new RoundedBoxGeometry(w,h,d,seg,r),p=g.attributes.position,uv=g.attributes.uv,n=p.count/6,W=strip.w/(2*(w+d)),V=strip.h/h;
  for(let i=0;i<p.count;i++){const s=i/n|0,x=p.getX(i),y=p.getY(i),z=p.getZ(i);let a;
    if(s===2)a=top?uvAt(top,(x+w/2)/w*top.w,(z+d/2)/d*top.h):uvAt(strip,(x+w/2)*W,.02);else if(s===3)a=bot?uvAt(bot,(x+w/2)/w*bot.w,(d/2-z)/d*bot.h):uvAt(strip,(x+w/2)*W,strip.h-.02);
    else a=uvAt(strip,(s===4?x+w/2:s===0?w+d/2-z:s===5?w+d+w/2-x:2*w+d+z+d/2)*W,(h/2-y)*V);
    uv.setXY(i,...a);const k=.5-y/h;p.setX(i,x*(1+flare*k));p.setZ(i,z*(1+flareZ*k))}
  if(flare||flareZ){g.computeVertexNormals()}
  return g}
// thick sheet from a point function fn(u,v), outside picture ro, inside picture ri
function sheet(nu,nv,fn,ro,ri=ro,th=.05){const P=[],N=[],pos=[],nor=[],uv=[],q=nu+1,v=(a,b)=>new T.Vector3(...fn(a,b)),e=1e-3;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu,b=j/nv,p=v(a,b),da=v(Math.min(1,a+e),b).sub(v(Math.max(0,a-e),b)),db=v(a,Math.min(1,b+e)).sub(v(a,Math.max(0,b-e)));P.push(p);N.push(db.cross(da).normalize())}
  const put=(i,j,s,ru=0,rv=0)=>{const k=j*q+i,p=P[k],n=N[k];pos.push(p.x-(s?n.x*th:0),p.y-(s?n.y*th:0),p.z-(s?n.z*th:0));nor.push(...(s?n.clone().negate():n).toArray());const R=s&&!ru&&!rv?ri:ro;uv.push(...uvAt(R,i/nu*R.w+ru*s*.04,j/nv*R.h+rv*s*.04))};
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){for(const[a,b]of[[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]])put(i+a,j+b,0);for(const[a,b]of[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]])put(i+a,j+b,1)}
  const rim=(a,b,ru,rv)=>{for(const[k,s]of[[a,0],[a,1],[b,0],[b,0],[a,1],[b,1]])put(k[0],k[1],s,ru,rv)};
  for(let i=0;i<nu;i++){rim([i+1,0],[i,0],0,1);rim([i,nv],[i+1,nv],0,-1)}for(let j=0;j<nv;j++){rim([0,j],[0,j+1],1,0);rim([nu,j+1],[nu,j],-1,0)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}
const sq=a=>1/Math.pow(Math.pow(Math.abs(Math.sin(a)),NQ)+Math.pow(Math.abs(Math.cos(a)),NQ),1/NQ); // soft-square radius factor
const ringP=(a,r,y)=>[Math.sin(a)*r*sq(a),y,Math.cos(a)*r*sq(a)];
const mirror=g=>{g=g.clone();const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){p.setX(i,-p.getX(i));n.setX(i,-n.getX(i))}for(const k in g.attributes){const a=g.attributes[k],s=a.itemSize,A=a.array;for(let i=0;i<a.count;i+=3)for(let c=0;c<s;c++){const t=A[(i+1)*s+c];A[(i+1)*s+c]=A[(i+2)*s+c];A[(i+2)*s+c]=t}}return g};
const place=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(s,s,s)));

// ================= head =================
const headProf=(()=>{const p=[],a=.17,b=.27;p.push([0,0]);for(let i=0;i<=3;i++){const t=i/3*PI/2;p.push([HR-a+Math.sin(t)*a,a-Math.cos(t)*a])}p.push([HR,.45],[HR,.75]);for(let i=0;i<=4;i++){const t=i/4*PI/2;p.push([HR-b+Math.cos(t)*b,HH-b+Math.sin(t)*b])}p.push([0,HH]);return p})();
function headGeo(skin,n=28){const pos=[],col=[],idx=[],c=hex(skin),L=headProf.length;for(const[r,y]of headProf)for(let j=0;j<n;j++){const a=j/n*2*PI;pos.push(...ringP(a,Math.max(r,.001),y));const k=lerp(.66,1,clamp(y/.3))*(1-.05*Math.cos(a+PI));col.push(c.r*k,c.g*lerp(k,1,-.12),c.b*lerp(k,1,-.12))}
  for(let i=0;i<L-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}

// ================= hair =================
const CR=.27;
const prof=(s,R=HR+.035,top=HH+.02)=>{const f=R-CR,q=CR*PI/2;if(s<f)return[s,top,0,1];if(s<f+q){const t=(s-f)/CR;return[f+Math.sin(t)*CR,top-CR+Math.cos(t)*CR,Math.sin(t),Math.cos(t)]}return[R,top-CR-(s-f-q),1,0]};
class Hair{
  constructor(seed,cols){this.r=rng(seed);this.c=cols.map(hex);this.pos=[];this.nor=[];this.col=[];this.uv=[];this.n=0}
  // pointed, curved, ridged blade through points P with outward normals O
  blade(P,O,w,th,o={}){const r=this.r,n=P.length-1,V=[],C=[],dark=this.c[0],a=this.c[1],b=this.c[2],k=o.tone??r(),base=a.clone().lerp(b,k*.75).multiplyScalar(.86+r()*.28),root=dark.clone().lerp(base,o.root??.25),tip=base.clone().lerp(b,.45);
    const X=[[-1,0],[-.35,.9],[.35,.9],[1,0],[0,-.5]],m=X.length,S=new T.Vector3(),t=new T.Vector3(),N=new T.Vector3(),cc=new T.Color(),u0=r();
    for(let i=0;i<n;i++){const q=i/n;t.copy(P[i+1]).sub(P[Math.max(0,i-1)]).normalize();S.crossVectors(t,O[i]).normalize();N.crossVectors(S,t).normalize();const W=w/2*(o.wf?o.wf(q):(.5+.5*Math.min(1,q/.28))*Math.pow(1-Math.pow(q,2.1),.75)),H=th*(o.wf?1:(.7+.3*Math.min(1,q/.3))*Math.pow(1-q*q,.6));
      for(const[x,y]of X)V.push(P[i].clone().addScaledVector(S,x*W).addScaledVector(N,y*H));cc.copy(root).lerp(base,clamp(q/.42)).lerp(tip,clamp((q-.55)/.45));C.push(cc.clone())}
    V.push(P[n]);C.push(tip);
    const nn=V.map(()=>new T.Vector3()),F=[],e1=new T.Vector3(),e2=new T.Vector3();
    for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;F.push([a,a+m,b],[b,a+m,b+m])}const z=(n-1)*m;for(let j=0;j<m;j++)F.push([z+j,V.length-1,z+(j+1)%m]);
    for(const f of F){e1.copy(V[f[1]]).sub(V[f[0]]);e2.copy(V[f[2]]).sub(V[f[0]]);const c=e1.cross(e2).clone();f.forEach(i=>nn[i].add(c))}nn.forEach(v=>v.normalize());
    for(const f of F)for(const i of f){const q=Math.min(n,i/m|0),j=i%m,c=C[q],y=i===V.length-1?.5:X[j][1],s=.8+.24*Math.max(0,y);this.pos.push(V[i].x,V[i].y,V[i].z);this.nor.push(nn[i].x,nn[i].y,nn[i].z);this.col.push(c.r*s,c.g*s,c.b*s);this.uv.push(u0+(i===V.length-1?.5:(X[j][0]+1)/2)*w*1.1,q/n*.8+u0)}this.n++}
  // strand running over the skull: az angle (0 = front, + = her/his left), s0..s1 = path length from the crown
  strand(az,s0,s1,w,th,{lift=.05,flick=.0,up=0,twist=0,wave=0,seg=6,dome=.2,tone,root,out=0}={}){const P=[],O=[],ph=this.r()*6;
    for(let i=0;i<=seg;i++){const k=i/seg,s=lerp(s0,s1,k),[r,y,nr,ny]=prof(s),a=az+twist*k*k+wave*Math.sin(k*5+ph)*k,of=.015+lift*Math.sin(Math.min(1,k*1.05)*PI*.9)+flick*k*k*k+out*k,q=sq(a),R=r+nr*of+(ny>.5?0:0);
      P.push(new T.Vector3(Math.sin(a)*R*q,y+ny*of+dome*Math.max(0,1-(r/(HR+.02))**2)+up*k*k,Math.cos(a)*R*q));O.push(new T.Vector3(Math.sin(a)*(nr+.15),ny+.05,Math.cos(a)*(nr+.15)).normalize())}
    this.blade(P,O,w,th,{tone,root})}
  // many strands: a0..a1 spread, each value may be [min,max]
  layer(n,a0,a1,o){const r=this.r,v=x=>Array.isArray(x)?lerp(x[0],x[1],r()):x;for(let i=0;i<n;i++){const f=(i+.5+(r()-.5)*.55)/n,a=lerp(a0,a1,f),e=o.end?o.end(a,f):0;this.strand(a,v(o.s0??.1),v(o.s1)+e,v(o.w??.24),v(o.th??.06),{lift:v(o.lift??.05),flick:v(o.flick??0),up:v(o.up??0),twist:(o.tw?o.tw(a,f):0)+v(o.twist??0),wave:v(o.wave??0),seg:o.seg,dome:o.dome,tone:o.tone===undefined?undefined:v(o.tone),root:o.root,out:v(o.out??0)})}}
  lock(pts,w,th,o={}){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n=o.seg??7,P=[],O=[];for(let i=0;i<=n;i++){const p=c.getPoint(i/n);P.push(p);O.push(o.cen?new T.Vector3(p.x*.7,p.y-.55,p.z).normalize():o.o?new T.Vector3(...o.o):new T.Vector3(p.x,0,p.z).normalize())}this.blade(P,O,w,th,o)}
  // dark under-cap so no skin shows between the strands; hairline(a) = lowest y at angle a
  cap(line,of=0,n=26,m=6){const c=this.c[0].clone().lerp(this.c[1],.6),G=(j,i)=>{const a=j/n*2*PI,y=line(a),smax=(HR+.02-CR)+CR*PI/2+(HH+.02-CR-y),s=smax*i/m,[r,yy,nr,ny]=prof(s),q=sq(a);return[[Math.sin(a)*(r+nr*of)*q,yy+ny*of+.12*Math.max(0,1-(r/(HR+.02))**2),Math.cos(a)*(r+nr*of)*q],[Math.sin(a)*nr,ny,Math.cos(a)*nr]]};
    for(let j=0;j<n;j++)for(let i=0;i<m;i++){const A=G(j,i),B=G(j+1,i),C=G(j,i+1),D=G(j+1,i+1);for(const v of i?[A,C,B,B,C,D]:[A,C,D]){this.pos.push(...v[0]);this.nor.push(...v[1]);this.col.push(c.r,c.g,c.b);this.uv.push(j*.6,i*.13)}}}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.nor,3));g.setAttribute('color',new T.Float32BufferAttribute(this.col,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));return g}
}
let HM,SM,GM;
const hairMat=()=>{if(HM)return HM;const r=rng(5),c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#ececec';g.fillRect(0,0,256,256);for(let i=0;i<150;i++){const x=r()*256,v=r()<.5?60:255;g.strokeStyle=`rgba(${v},${v},${v},${.06+r()*.16})`;g.lineWidth=1.5+r()*7;for(const o of[-256,0,256]){g.beginPath();g.moveTo(x+o,-10);g.bezierCurveTo(x+o+(r()-.5)*7,80,x+o+(r()-.5)*7,170,x+o,266);g.stroke()}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return HM=new T.MeshStandardMaterial({map:t,vertexColors:true,roughness:.62,envMapIntensity:.7})};
const skinMat=()=>SM??=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,envMapIntensity:.6});
const metalMat=()=>GM??=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.72});
const tint=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,k=hex(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g};

// ================= face: black ink drawn straight on the skin =================
const FA=1.22,FY0=.06,FY1=1.16;
let FG;const faceGeo=()=>{if(FG)return FG;const n=22,m=9,pos=[],nor=[],uv=[],idx=[];const rad=y=>{const a=.17,b=.27;return y<a?HR-a+Math.sqrt(a*a-(a-y)**2):y>HH-b?HR-b+Math.sqrt(b*b-(y-HH+b)**2):HR};
  const V=(a,y,o)=>new T.Vector3(...ringP(a,rad(y)+o,y));
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=lerp(-FA,FA,i/n),y=lerp(FY0,FY1,j/m),p=V(a,y,.007),d=V(a+.01,y,0).sub(V(a-.01,y,0)),e=V(a,y+.01,0).sub(V(a,y-.01,0)),q=d.cross(e).normalize();pos.push(p.x,p.y,p.z);nor.push(q.x,q.y,q.z);uv.push(i/n,j/m)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;idx.push(a,a+1,b,a+1,b+1,b)}
  FG=new T.BufferGeometry();FG.setAttribute('position',new T.Float32BufferAttribute(pos,3));FG.setAttribute('normal',new T.Float32BufferAttribute(nor,3));FG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));FG.setIndex(idx);return FG};
const FW=2*FA*HR*1.035; // drawn width of the plate in units
function makeFace(st,def,res){
  const cv=document.createElement('canvas');cv.width=res;cv.height=Math.round(res*(FY1-FY0)/FW);const g=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const K=res/FW;
  const D={eyes:'normal',mouth:'flat',talk:0,gazeX:0,gazeY:0,brow:0,sweat:0,blush:0,tears:0,blink:0,...def},s={ink:'#15100f',skin:'#e0b08c',brow:'#1a1412',browW:.03,ex:.235,ey:.6,my:.27,ew:.058,eh:.092,lash:0,bags:0,old:0,bushy:0,...st};let S={},key='';
  const L=(w,p,c=s.ink)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...p[0]);p.length===3?g.quadraticCurveTo(...p[1],...p[2]):p.length===4?g.bezierCurveTo(...p[1],...p[2],...p[3]):p.slice(1).forEach(q=>g.lineTo(...q));g.stroke()};
  const E=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
  // tapered ink stroke (thick in the middle)
  const ink=(p0,p1,p2,w,c=s.ink)=>{const dx=p2[0]-p0[0],dy=p2[1]-p0[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;g.fillStyle=c;g.strokeStyle=c;g.lineWidth=.008;g.lineJoin='round';g.beginPath();g.moveTo(...p0);g.quadraticCurveTo(p1[0]+nx,p1[1]+ny,...p2);g.quadraticCurveTo(p1[0]-nx,p1[1]-ny,...p0);g.fill();g.stroke()};
  const lashes=(x,y,m)=>{if(s.lash){ink([x-m*.01,y],[x+m*.03,y+.012],[x+m*.062,y+.042],.012);ink([x-m*.03,y+.012],[x,y+.035],[x+m*.022,y+.066],.01)}};
  const eye=m=>{const x=s.ex*m,y=s.ey,e=S.eyes,gx=S.gazeX,gy=S.gazeY,cl=S.blink;
    if(e==='happy')return ink([x-.085,y-.03],[x,y+.115],[x+.085,y-.03],.022),lashes(x+m*.08,y-.01,m);
    if(e==='squeeze')return void(L(.028,[[x+m*.085,y+.075],[x-m*.075,y]]),L(.028,[[x-m*.075,y],[x+m*.085,y-.075]]));
    if(e==='closed'||cl>.88)return ink([x-.085,y-.005],[x,y-.075],[x+.085,y-.005],.02),lashes(x+m*.08,y-.01,m);
    if(e==='dots'){E(x,y+.01,.115,.125*(1-cl),s.ink);E(x,y+.01,.099,.109*(1-cl),'#fbf8f2');E(x+gx*.05,y+.01+gy*.05,.018,.02,s.ink);return}
    if(e==='normal'||e==='sad'){const h=s.eh*(1-cl*.9);g.save();if(e==='sad'){g.beginPath();g.moveTo(x-m*.12,y+.085);g.lineTo(x+m*.12,y-.005);g.lineTo(x+m*.12,y-.2);g.lineTo(x-m*.12,y-.2);g.clip()}E(x+gx*.035,y+gy*.03,s.ew,h,s.ink);if(cl<.5)E(x+gx*.035-.018,y+gy*.03+h*(e==='sad'?.05:.42),.015,.02,'#fff');g.restore();
      if(e==='sad'){ink([x-m*.075,y+.085],[x,y+.055],[x+m*.09,y+.0],.016)}else ink([x-m*.055,y+s.eh+.012-cl*.09],[x+m*.02,y+s.eh+.035-cl*.09],[x+m*.085,y+s.eh-.022-cl*.09],.011);lashes(x+m*.066,y+s.eh-.02-cl*.09,m);return}
    // half / evil: white with a straight heavy lid
    const ev=e==='evil',ti=ev?-.05:.004,to=ev?.05:-.008,lid=.035*(1-cl)-cl*.03,w=.112;g.save();g.beginPath();g.moveTo(x-m*w,y+lid+ti);g.lineTo(x+m*w,y+lid+to);g.quadraticCurveTo(x+m*w*.95,y-.075,x,y-.082);g.quadraticCurveTo(x-m*w*.95,y-.075,x-m*w,y+lid+ti);g.fillStyle='#f3eee6';g.fill();g.clip();
    const pr=ev?.03:.05,px=x+gx*.055,py=y-.012+gy*.03;E(px,py,pr,pr*1.28,s.ink);if(!ev)E(px-.016,py+.008,.011,.012,'#fff');box(g,'rgba(20,10,20,.28)',x-.13,y+lid-.022+Math.min(ti,to),.26,.09);g.restore();
    ink([x-m*(w+.012),y+lid+ti],[x,y+lid+(ti+to)/2+.012],[x+m*(w+.024),y+lid+to-.004],.017);L(.007,[[x-w*.6,y-.083],[x,y-.094],[x+w*.6,y-.083]],s.ink);lashes(x+m*w,y+lid+to,m);
    if(s.bags&&!ev)L(.009,[[x-w*.7,y-.118],[x+m*.01,y-.142],[x+w*.75,y-.112]],rgba('#2a1210',.55))};
  const mouthOpen=(w,up,dn,o={})=>{const y=s.my,P=new Path2D();P.moveTo(-w,y+(o.c??0));P.quadraticCurveTo(0,y+up*2-(o.c??0),w,y+(o.c??0));P.bezierCurveTo(w*1.04,y-dn*.8,w*.55,y-dn,0,y-dn);P.bezierCurveTo(-w*.55,y-dn,-w*1.04,y-dn*.8,-w,y+(o.c??0));g.fillStyle='#3a0d10';g.fill(P);g.save();g.clip(P);if(dn>.05)E(0,y-dn-.012,w*.66,Math.min(.09,dn*.52),'#b8474a');if(o.teeth)box(g,'#f6f1e6',-w,y+(o.teethY??-.035),2*w,.3);if(o.low&&dn>.11)box(g,'#f6f1e6',-w*.7,y-dn-.02,w*1.4,.045);g.restore();g.strokeStyle=s.ink;g.lineWidth=.018;g.lineJoin='round';g.stroke(P)};
  const mouth=()=>{const y=s.my,m=S.mouth,k=S.talk;
    if(m==='grin'){const w=.2,d=.115+k*.09,c=.055,P=new Path2D();P.moveTo(-w,y+c);P.quadraticCurveTo(0,y-.03,w,y+c);P.quadraticCurveTo(w*.85,y-d,0,y-d);P.quadraticCurveTo(-w*.85,y-d,-w,y+c);g.fillStyle='#f8f4ea';g.fill(P);g.save();g.clip(P);if(k>.08){E(0,y-d*.52,w*.8,k*.055,'#3a0d10')}else L(.008,[[-w,y-.02],[0,y-.075],[w,y-.02]],rgba('#15100f',.75));for(const x of[-.13,-.066,0,.066,.13])L(.006,[[x,y+.08],[x*.92,y-.15]],rgba('#15100f',.45));g.restore();g.strokeStyle=s.ink;g.lineWidth=.017;g.stroke(P);ink([-w-.02,y+c+.02],[-w,y+c-.005],[-w+.025,y+c-.012],.01);ink([w+.02,y+c+.02],[w,y+c-.005],[w-.025,y+c-.012],.01);return}
    if(m==='open')return mouthOpen(.125,.012,.09+k*.1,{c:.02,teeth:1,teethY:-.012});
    if(m==='shock')return void(E(0,y-.03,.062+k*.012,.088+k*.05,s.ink),E(0,y-.032,.046+k*.012,.072+k*.05,'#3a0d10'),E(0,y-.075-k*.04,.032,.026,'#b8474a'));
    if(m==='yell')return mouthOpen(.19,.045,.15+k*.09,{c:-.005,teeth:1,teethY:.0,low:1});
    if(k>.06)return m==='smirk'?(g.save(),g.translate(.03,0),g.rotate(.13),mouthOpen(.1,.0,.03+k*.1,{c:.02,teeth:1,teethY:-.008}),g.restore()):mouthOpen(m==='small'?.055:.085,m==='frown'?.03:.008,.02+k*.12,{c:m==='frown'?-.012:.004,teeth:k>.45,teethY:-.004});
    if(m==='small')return ink([-.045,y],[0,y-.008],[.045,y],.01);
    if(m==='smirk')return ink([-.09,y-.012],[.04,y-.055],[.15,y+.05],.016),ink([.14,y+.065],[.165,y+.045],[.162,y+.02],.007);
    if(m==='frown')return ink([-.1,y-.04],[0,y+.055],[.1,y-.04],.016);
    ink([-.095,y],[0,y+.004],[.095,y],.014)};
  const draw=()=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(K,0,0,-K,cv.width/2,cv.height+FY0*K);
    if(S.eyes==='evil'){const q=g.createLinearGradient(0,.95,0,.42);q.addColorStop(0,'rgba(20,6,24,.6)');q.addColorStop(1,'rgba(20,6,24,0)');g.fillStyle=q;g.fillRect(-1,.3,2,.86)}
    if(S.blush>.01)for(const m of[-1,1]){const x=m*.37,y=s.ey-.17,q=g.createRadialGradient(x,y,.01,x,y,.12);q.addColorStop(0,`rgba(205,60,50,${.55*S.blush})`);q.addColorStop(1,'rgba(205,60,50,0)');g.fillStyle=q;g.fillRect(x-.13,y-.13,.26,.26);for(const d of[-.045,0,.045])L(.008,[[x+d+.015,y+.03],[x+d-.015,y-.03]],`rgba(130,30,30,${.6*S.blush})`)}
    if(s.old){const c=rgba('#3a1c14',.5);for(const m of[-1,1]){L(.009,[[m*.13,s.ey-.13],[m*.25,s.ey-.2],[m*.37,s.ey-.12]],c);L(.009,[[m*.41,s.ey+.02],[m*.46,s.ey+.05]],c);L(.009,[[m*.41,s.ey-.02],[m*.47,s.ey-.03]],c);L(.011,[[m*.12,s.ey-.17],[m*.19,s.ey-.24],[m*.2,s.ey-.34]],c)}for(const y of[.965,1.03])L(.009,[[-.24,y-.01],[0,y+.025],[.24,y-.01]],c)}
    if(s.nose)L(.011,[[.0,s.ey-.1],[.035,s.ey-.17],[-.012,s.ey-.18]],rgba('#3a1c14',.55));
    if(s.freckles)for(const m of[-1,1])for(const[u,v]of[[.2,-.13],[.25,-.16],[.3,-.13],[.34,-.17],[.24,-.2]])E(m*u,s.ey+v,.0085,.0085,rgba('#7a3a20',.7));
    if(s.mole)E(.17,s.my+.09,.011,.011,s.ink);
    eye(-1);eye(1);
    for(const m of[-1,1]){const b=S.brow,hi=S.eyes==='dots'?.05:0,y=s.ey+.175+hi+Math.max(0,b)*.025-(S.eyes==='half'?.03:0)-(S.eyes==='evil'?.03:0),yi=y+(b<0?b*.075:b*.055),yo=y+(b<0?-b*.025:-b*.045);if(!s.bushy)ink([m*(s.ex-.105),yi],[m*s.ex,(yi+yo)/2+.03],[m*(s.ex+.125),yo],s.browW*.75,s.brow)}
    if(b0()<-.55)for(const m of[-1,1])L(.009,[[m*.045,s.ey+.13],[m*.03,s.ey+.2]],rgba(s.ink,.7));
    mouth();
    if(S.sweat>.01){const k=S.sweat,x=.49,y=s.ey+.27-k*.05,q=.032+.03*k;g.beginPath();g.moveTo(x,y+q*2.3);g.bezierCurveTo(x+q*.35,y+q*1.2,x+q,y+q*.5,x+q,y);g.arc(x,y,q,0,PI,true);g.bezierCurveTo(x-q,y+q*.5,x-q*.35,y+q*1.2,x,y+q*2.3);g.fillStyle='#a9dcf5';g.fill();g.strokeStyle=s.ink;g.lineWidth=.011;g.stroke();E(x-q*.35,y-q*.05,q*.2,q*.4,'#fff')}
    if(S.tears>.01)for(const m of[-1,1]){const k=S.tears,x=m*(s.ex+.105),y=s.ey-.02;for(const[a,b,z]of[[0,0,1],[.07,-.075,.72]]){if(z<1&&k<.5)continue;const q=.036*z*(.5+.5*k),X=x+m*a,Y=y+b;g.save();g.translate(X,Y);g.rotate(m*-2.1+PI);g.beginPath();g.moveTo(0,q*2.4);g.bezierCurveTo(q*.4,q*1.2,q,q*.6,q,0);g.arc(0,0,q,0,PI,true);g.bezierCurveTo(-q,q*.6,-q*.4,q*1.2,0,q*2.4);g.fillStyle='#a9dcf5';g.fill();g.strokeStyle=s.ink;g.lineWidth=.01;g.stroke();g.restore()}}
    t.needsUpdate=true};
  const b0=()=>S.brow;
  const api={tex:t,onset:null,state:()=>({...S}),set(o={}){const n={...S};for(const k in o)if(k in D)n[k]=o[k];const q=Object.values(n).map(v=>typeof v==='number'?Math.round(v*40)/40:v).join();S=n;if(q!==key){key=q;draw();api.onset?.(S)}},reset(){api.set(D)}};
  S={...D};api.reset();return api}

// ================= the figure =================
class Fig{
  constructor({skin,U=448,W=4096,face={},def={},res=1024,cloth=.88}){
    this.A=new Atlas(U,W);this.skin=skin;this.parts={torso:[],armL:[],armR:[],legL:[],legR:[],head:[]};this.metal={torso:[],armL:[],armR:[],head:[]};this.rough=cloth;this.extra=[];
    const G=()=>new T.Group(),c=this.c={root:G(),body:G(),torso:G(),head:G(),armL:G(),armR:G(),legL:G(),legR:G(),handL:G(),handR:G()};
    for(const k in c)c[k].name=k;c.root.add(c.body);c.body.add(c.torso,c.legL,c.legR);c.torso.add(c.head,c.armL,c.armR);c.armL.add(c.handL);c.armR.add(c.handR);
    c.torso.position.y=2;c.head.position.y=2;c.armL.position.set(1.5,1.5,0);c.armR.position.set(-1.5,1.5,0);c.legL.position.set(.5,2,0);c.legR.position.set(-.5,2,0);c.handL.position.y=c.handR.position.y=-1.5;
    c.face=makeFace({skin,...face},def,res)}
  put(j,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){this.parts[j].push(place(g,x,y,z,rx,ry,rz));return this}
  gold(j,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){this.metal[j].push(tint(place(g,x,y,z,rx,ry,rz,s),c));return this}
  both(j,f){const g=f();this.parts[j+'L'].push(g);this.parts[j+'R'].push(mirror(g));return this}
  // base blocks from three painters (each gets the whole wrap strip)
  base(torso,top,arm,armTop,legL,legR=legL,hand=null,sole=null){const A=this.A,sk=this.skin,ht=A.reg(1,1,hand??((g)=>{skinP(g,sk,-.05,-.05,1.1,1.1);for(const x of[.27,.5,.73])lin(g,rgba('#2a0f08',.35),.012,[[x,.55],[x,1.02]])})),so=A.reg(1,1,sole??(g=>{cloth(g,'#1a1310','leather',0,0,1,1)}));
    this.put('torso',block(2,2,1,A.reg(6,2,torso),A.reg(2,1,top)),0,1,0);const a=A.reg(4,2,arm),at=A.reg(1,1,armTop);this.both('arm',()=>place(block(1,2,1,a,at,ht),0,-.5,0));
    const l=A.reg(4,2,legL),lr=legR===legL?l:A.reg(4,2,legR);this.put('legL',block(1,2,1,l,null,so),0,-1,0);this.parts.legR.push(mirror(place(block(1,2,1,lr,null,so),0,-1,0)));return this}
  hair(h){this.c.hairObj=h;this.hg=h.geo();return this}
  done(name){const c=this.c,t=this.A.bake(),m=new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1.6,roughness:this.rough,metalness:0,envMapIntensity:.6});let n=0,tr=0;
    const add=(g,mt,p,nm)=>{const q=new T.Mesh(g,mt);q.name=nm;q.castShadow=q.receiveShadow=true;p.add(q);n++;tr+=(g.index?g.index.count:g.attributes.position.count)/3;return q};
    const clean=g=>{g=g.index?g.toNonIndexed():g;for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);const u=g.attributes.uv;if(!u.scaled){for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/this.A.W,1-u.getY(i)/this.A.H);u.scaled=1}return g};
    for(const j in this.parts)if(this.parts[j].length)add(mergeGeometries(this.parts[j].map(clean)),m,c[j],j+'Mesh');
    for(const j in this.metal)if(this.metal[j].length)add(mergeGeometries(this.metal[j]),metalMat(),c[j],j+'Metal');
    for(const[g,p,nm]of this.extra)add(clean(g),m,p,nm);
    add(headGeo(this.skin,this.lite?22:28),skinMat(),c.head,'skull');if(this.hg)add(this.hg,hairMat(),c.head,'hair');
    const f=new T.MeshStandardMaterial({map:c.face.tex,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),fm=add(faceGeo(),f,c.head,'faceInk');fm.castShadow=false;fm.renderOrder=2;
    if(!this.lite){const fg=tint(new RoundedBoxGeometry(.22,.5,.22,1,.05),sh(this.skin,.94));for(const k of['L','R']){const q=new T.Mesh(fg,skinMat());q.name='finger'+k;q.castShadow=q.receiveShadow=true;q.visible=false;q.position.set(0,-.2,.0);c['hand'+k].add(q);c['finger'+k]=q}}
    c.finger=(side='R',on=true)=>{if(c['finger'+side])c['finger'+side].visible=on;return c};
    c.name=name;c.meshes=n;c.tris=Math.round(tr);c.mat=m;const list=[];c.root.traverse(o=>{list.push([o,o.position.clone(),o.rotation.clone(),o.scale.clone(),o.visible])});
    c.reset=()=>{for(const[o,p,r,s,v]of list){o.position.copy(p);o.rotation.copy(r);o.scale.copy(s);o.visible=v}c.face.reset();return c};
    // phase in radians (one full stride = 2 PI), amount 0..1
    c.walk=(ph,a=1)=>{const s=Math.sin(ph)*a;c.legL.rotation.x=-.72*s;c.legR.rotation.x=.72*s;c.armL.rotation.x=(c.cape&&s>0?.22:.62)*s;c.armR.rotation.x=-.62*s;c.body.position.y=(Math.cos(.72*s)-1)*2+.07*Math.abs(Math.cos(ph))*a;c.body.rotation.z=.025*Math.sin(ph)*a;c.torso.rotation.y=.07*s;c.torso.rotation.x=.04*a;c.head.rotation.y=-.07*s;if(c.cape)c.cape.rotation.x=.4*a+.04*a*Math.sin(ph*2);return c};
    // k 0..1; seat = height of the seat top
    c.sit=(k=1,seat=1.2)=>{c.legL.rotation.x=c.legR.rotation.x=-PI/2*k;c.body.position.y=(seat-1.5)*k;c.armL.rotation.x=c.armR.rotation.x=-.5*k;if(c.cape)c.cape.rotation.x=.1*k;return c};
    // aim an arm at a world direction given in the figure's own space: side 'L'|'R', yaw (+ = to the figure's left), pitch (+ = up)
    c.point=(side='R',yaw=0,pitch=0)=>{const a=c['arm'+side];a.rotation.order='YXZ';a.rotation.set(-PI/2-pitch,yaw,0);return c};
    c.reset();return c}
}
// ---------- shared accessory shapes ----------
const F4=[0,2,3,5,6],L4=[0,1,2,3,4]; // corner positions of torso / limb strips
const arc=(F,j,{r0,r1=r0,y0,h,a0,a1,th=.06,n=16,m=2,hf=()=>1,draw,rw,z=0,lining,bulge=0})=>{const H=typeof h==='number'?h:.3,reg=F.A.reg(rw??(a1-a0)*r0,H,draw),li=lining?F.A.reg(rw??(a1-a0)*r0,H,lining):reg;
  F.put(j,sheet(n,m,(u,v)=>{const a=lerp(a0,a1,u),k=1-v,p=ringP(a,lerp(r0,r1,k)+bulge*Math.sin(k*PI),y0+H*k*hf(u,a));p[2]+=z;return p},reg,li,th))};
const ballG=(r,a=8,b=5)=>new T.SphereGeometry(r,a,b);
const domeB=(r)=>new T.SphereGeometry(r,10,4,0,2*PI,0,PI/2).rotateX(PI/2).scale(1,1,.6);

// ================= painters shared =================
const skinArm=(g,c,y,r)=>{skinP(g,c,-.05,y,4.1,2.1-y);vgrad(g,-.05,y,4.1,.3,[[0,'rgba(20,10,10,.5)'],[1,'rgba(20,10,10,0)']]);vgrad(g,-.05,1.5,4.1,.55,[[0,'rgba(120,60,45,0)'],[1,'rgba(120,60,45,.1)']]);
  for(const x of[.27,.5,.73])lin(g,'rgba(50,16,8,.38)',.012,[[x,1.8],[x,2.05]]);lin(g,'rgba(50,16,8,.38)',.012,[[3.42,1.62],[3.52,1.74],[3.5,1.95]],{curve:1});corners(g,L4,y,2.1-y,.55)};
const trousers=(g,c,kind,r,y0=0,y1=2)=>{cloth(g,c,kind,0,y0,4,y1-y0);bunch(g,0,y0+.55,4,.55,14,r,.85);hang(g,0,y0,4,.8,7,r,.6);seam(g,[[1.5,y0],[1.52,y1]]);seam(g,[[3.5,y0],[3.48,y1]]);stitch(g,[[1.55,y0],[1.57,y1]],sh(c,2.2));corners(g,L4,y0,y1-y0,1)};
const bootP=(c,r,o={})=>(g,w,h)=>{const L=w/4;cloth(g,c,'leather',0,0,w,h,{t:1,grime:.35});soft(g,0,0,w,h,q=>{for(let i=0;i<16;i++){const x=r()*w,y=h*(.25+r()*.42);crease(q,x-.2,y,x+.2,y+(r()-.5)*.1,(r()-.5)*.08,.02,.8)}},.012);vgrad(g,0,0,w,h,[[0,'rgba(255,220,180,.14)'],[.3,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.5)']]);
  box(g,sh(c,.35),0,h-.12,w,.14);lin(g,'rgba(255,230,190,.3)',.008,[[0,h-.125],[w,h-.125]]);stitch(g,[[0,h-.15],[w,h-.15]],o.st??'#a48a62');stitch(g,[[0,.05],[w,.05]],o.st??'#a48a62');
  if(o.laces!==0){poly(g,[[L*.3,0],[L*.7,0],[L*.66,h*.62],[L*.34,h*.62]],sh(c,.45));for(let i=0;i<4;i++){const y=.06+i*h*.15;for(const p of[[[L*.27,y],[L*.73,y+h*.13]],[[L*.73,y],[L*.27,y+h*.13]]]){lin(g,'rgba(0,0,0,.6)',.034,off(p,.005,.012));lin(g,'#7d6748',.022,p);lin(g,'rgba(255,230,190,.35)',.006,off(p,-.003,-.006))}for(const x of[.25,.75]){g.fillStyle='#6d6250';g.beginPath();g.arc(L*x,y,.022,0,7);g.fill();g.fillStyle='#120c08';g.beginPath();g.arc(L*x,y,.011,0,7);g.fill()}}}
  lin(g,'rgba(0,0,0,.55)',.014,[[0,h*.7],[L*.5,h*.62],[L,h*.7]],{curve:1});for(let i=0;i<4;i++)seam(g,[[L*(i)+.001,0],[L*i+.001,h]]);spots(g,0,h*.4,w,h*.6,60,r,'rgba(120,95,65,.35)');wear(g,[0,L,2*L,3*L,w],0,h,r,'rgba(230,190,140,.2)');corners(g,[0,L,2*L,3*L,w],0,h,.9)};
const D2=PI/180,yS=y=>1.794-y; // yS: path length that ends at height y on the head

// ================= HERO =================
// pal: optional other colours, so the same body can play somebody new
export function hero(pal={}){
  const r=rng(11),skin=pal.skin??'#d9a580',LN=pal.linen??'#8f8169',VS=pal.vest??'#3c3029',VS2='#2c2320',TR='#2f2c31',f=new Fig({skin,res:1024,face:{brow:'#17120f',ink:'#14100f',bags:1,browW:.03},def:{eyes:'half',mouth:'flat'}});
  const linen=(g,x,y,w,h)=>cloth(g,LN,'linen',x,y,w,h,{t:.9,grime:.34});
  const torso=(g)=>{linen(g,0,0,6,2);
    // shirt: open collar with a glimpse of skin and laces
    soft(g,.5,0,1,1.4,q=>{for(let i=0;i<9;i++)crease(q,.6+r()*.8,0,1+(r()-.5)*.35,1.2,(r()-.5)*.2,.03,.7)},.02);
    poly(g,[[.8,-.05],[1.2,-.05],[1.02,.55],[.98,.55]],sh(skin,.86));lin(g,'rgba(40,15,8,.4)',.012,[[1,.0],[1.0,.4]]);
    for(const m of[1,-1]){poly(g,[[1+m*.2,-.05],[1+m*.02,.58],[1+m*.09,.6],[1+m*.33,-.05]],mix(LN,'#d8c8a8',.25));tex(g,'linen',.6,0,.8,.6,.25);seam(g,[[1+m*.2,-.03],[1+m*.015,.58]]);stitch(g,[[1+m*.24,-.03],[1+m*.045,.58]],'#cdbb98')}
    for(let i=0;i<3;i++){const y=.16+i*.15,w=.17-i*.045;for(const p of[[[1-w,y],[1+w*.8,y+.13]],[[1+w,y],[1-w*.8,y+.13]]]){lin(g,'rgba(0,0,0,.6)',.026,off(p,.006,.012));lin(g,'#c3ab7e',.016,p)}}
    seam(g,[[1,.6],[1,2]]);
    // vest: two worn wool panels, darker leather yoke, arm holes at the sides
    const panel=(p,o={})=>{g.save();g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=26;g.shadowOffsetY=8;poly(g,p,VS);g.restore();g.save();poly(g,p);g.clip();cloth(g,VS,'wool',0,0,6,2,{t:1.0,grime:.4});
      soft(g,0,0,6,2,q=>{for(let i=0;i<46;i++){const x=r()*6,y=.7+r()*.95;crease(q,x-.3-r()*.2,y+(r()-.5)*.3,x+.3,y,(r()-.4)*.16,.03+r()*.03,.55+r()*.4)}for(let i=0;i<26;i++){const x=r()*6;crease(q,x,1.62,x+(r()-.5)*.12,1.1+r()*.25,.03,.028,.9)}for(let i=0;i<22;i++){const x=r()*6;crease(q,x,1.68,x+(r()-.5)*.1,2.05,.02,.03,.9)}},.018,1);g.restore()};
    const L=[[.2,-.05],[.63,-.05],[.8,.75],[.86,1.98],[.5,2.05],[-.05,2.05],[-.05,.62],[.1,.35]],R=[[1.8,-.05],[1.37,-.05],[1.2,.75],[1.14,1.96],[1.5,2.05],[2.4,2.05],[2.6,.95],[2.35,.62],[2,.6],[1.9,.35]],B=[[2.4,2.05],[2.6,.95],[2.8,.65],[3,.6],[3.12,.3],[3.22,-.05],[4.78,-.05],[4.88,.3],[5,.6],[5.25,.65],[5.45,.95],[5.65,.65],[6.05,.6],[6.05,2.05]];
    panel(L);panel(R);panel(B);
    for(const p of[L.slice(1,4),R.slice(1,4),[[.2,0],[.1,.35],[-.03,.62]],[[1.8,0],[1.9,.35],[2,.6],[2.35,.62],[2.6,.95],[2.8,.65],[3,.6],[3.12,.3],[3.22,0]],[[4.78,0],[4.88,.3],[5,.6],[5.25,.65],[5.45,.95],[5.65,.65],[6,.6]]]){lin(g,VS2,.07,p);lin(g,'rgba(255,225,185,.13)',.014,off(p,-.012,-.03));stitch(g,p,'#9c8260',{d:[.045,.03],w:.013})}
    // leather yoke on the shoulders, back seam
    g.save();poly(g,B);g.clip();const yk=[[3,-.05],[5,-.05],[5,.36],[4,.52],[3,.36]];poly(g,yk,'#2d211b');g.save();poly(g,yk);g.clip();tex(g,'leather',3,0,2,.6,1);g.restore();lin(g,'rgba(0,0,0,.7)',.02,yk.slice(2));stitch(g,off(yk.slice(2),0,-.035),'#a08560');g.restore();
    seam(g,[[4,.52],[4.01,2]]);stitch(g,[[4.045,.53],[4.05,2]],'#7d684d');
    // horn buttons and loops
    for(let i=0;i<3;i++){const y=.92+i*.24;button(g,.75,y,.045,'#8a7350');lin(g,'rgba(0,0,0,.6)',.03,[[1.2,y+.01],[1.25,y+.01]]);lin(g,'#9c8260',.016,[[1.195,y],[1.25,y]])}
    // pocket
    g.save();g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=5;poly(g,[[1.36,1.02],[1.82,1.0],[1.82,1.4],[1.6,1.47],[1.37,1.4]],sh(VS,1.12));g.restore();tex(g,'wool',1.36,1,.46,.45,.9);stitch(g,[[1.39,1.05],[1.4,1.385],[1.6,1.44],[1.79,1.385],[1.79,1.04]],'#9c8260');box(g,VS2,1.35,1,.48,.07);stitch(g,[[1.37,1.055],[1.81,1.055]],'#9c8260');
    patch(g,.36,1.3,.42,.36,-.1,'#5a4a36','linen',r);patch(g,4.55,1.2,.5,.42,.12,'#4a3324','leather',r);patch(g,3.5,.95,.3,.34,-.2,'#6a5b45','linen',r);patch(g,5.5,1.3,.34,.4,.07,'#33383a','wool',r);
    vgrad(g,0,0,6,.5,[[0,'rgba(6,3,6,.6)'],[1,'rgba(6,3,6,0)']]);vgrad(g,0,1.5,6,.5,[[0,'rgba(6,3,6,0)'],[1,'rgba(6,3,6,.35)']]);corners(g,[0,2,3,5,6],0,2,.9);wear(g,F4,0,2,r)};
  const top=g=>{linen(g,0,0,2,1);for(const x of[.2,1.2])box(g,VS,x,-.05,.62,1.1);tex(g,'wool',.2,0,1.6,1,.9);corners(g,[0,2],0,1,1)};
  const arm=g=>{linen(g,0,0,4,1.3);bunch(g,0,.35,4,.75,26,r,1);soft(g,0,0,4,.6,q=>{for(let i=0;i<16;i++){const x=r()*4;crease(q,x,.0,x+(r()-.5)*.3,.5,(r()-.5)*.1,.03,.7)}},.02);seam(g,[[3.5,0],[3.5,1.3]]);seam(g,[[0,.13],[4,.13]]);stitch(g,[[0,.165],[4,.165]],'#cdbb98');corners(g,L4,0,1.3);wear(g,L4,0,1.2,r);skinArm(g,skin,1.18,r);
    // linen wrap on the wrist
    for(let i=0;i<4;i++){const y=1.5+i*.055;g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=6;g.shadowOffsetY=3;poly(g,[[-.05,y],[4.05,y+.015*(i%2?1:-1)],[4.05,y+.07],[-.05,y+.065]],mix('#9a8b70','#b7a88b',i/4));g.restore()}tex(g,'linen',0,1.49,4,.25,.7);tex(g,'grime',0,1.49,4,.25,.5,1);corners(g,L4,1.49,.25,.9)};
  const armTop=g=>{linen(g,0,0,1,1);seam(g,[[.05,0],[.05,1]]);corners(g,[0,1],0,1,.7)};
  const leg=k=>g=>{trousers(g,TR,'wool',r);k?patch(g,.52,.86,.46,.4,.08,'#4b3f33','linen',r):patch(g,2.45,.5,.4,.36,-.1,'#3e4238','wool',r);if(!k){for(let i=0;i<9;i++)lin(g,'rgba(200,185,160,.4)',.008,[[.42+i*.02,.84+r()*.04],[.44+i*.02,.95+r()*.05]])}vgrad(g,0,0,4,.35,[[0,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,0)']])};
  f.base(torso,top,arm,armTop,leg(0),leg(1));
  // rolled sleeve: two thick folds
  const rl=f.A.reg(4.4,.24,(g,w,h)=>{box(g,mix(LN,'#cbbb9b',.22),0,0,w,h);tex(g,'linen',0,0,w,h,.9);bunch(g,0,0,w,h,18,r,.8);vgrad(g,0,0,w,h,[[0,'rgba(255,245,220,.18)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.5)']]);stitch(g,[[0,h*.8],[w,h*.8]],'#d6c5a3');corners(g,[0,w/4,w/2,w*.75,w],0,h,.8)});
  f.both('arm',()=>mergeGeometries([place(block(1.1,.25,1.1,rl,null,null,{r:.07}),0,-.56,0,.02,0,.03),place(block(1.06,.2,1.06,rl,null,null,{r:.07}),0,-.74,0,-.02,0,-.025)]));
  // boots
  const bt=f.A.reg(4.4,.86,bootP('#3b2a1f',r)),bc=f.A.reg(4.6,.2,(g,w,h)=>{cloth(g,'#4d3828','leather',0,0,w,h,{t:1});stitch(g,[[0,h*.75],[w,h*.75]]);vgrad(g,0,0,w,h,[[0,'rgba(255,220,180,.16)'],[1,'rgba(0,0,0,.5)']]);corners(g,[0,w/4,w/2,w*.75,w],0,h,.8)}),so=f.A.reg(1,1,g=>cloth(g,'#120d0a','leather',0,0,1,1));
  f.both('leg',()=>mergeGeometries([place(block(1.05,.86,1.09,bt,null,so,{r:.06}),.026,-1.571,.012),place(block(1.09,.19,1.14,bc,null,null,{r:.07}),.046,-1.15,.012,.03,0,.02)]));
  // rope belt with a knot and two hanging ends
  const rope=f.A.reg(6.2,.1,(g,w,h)=>{box(g,'#9b7f52',0,0,w,h);for(let x=-.1;x<w+.1;x+=.062){lin(g,'rgba(35,20,8,.85)',.018,[[x,h+.02],[x+.06,-.02]]);lin(g,'rgba(255,232,185,.5)',.012,[[x+.024,h],[x+.07,.01]])}tex(g,'linen',0,0,w,h,.8);vgrad(g,0,0,w,h,[[0,'rgba(0,0,0,.3)'],[.35,'rgba(255,240,200,.12)'],[1,'rgba(0,0,0,.55)']])}),end=f.A.reg(.4,.7,(g,w,h)=>{box(g,'#94794e',0,0,w,h);for(let y=-.1;y<h;y+=.055){lin(g,'rgba(35,20,8,.85)',.016,[[0,y+.05],[w,y]]);lin(g,'rgba(255,232,185,.45)',.01,[[0,y+.07],[w,y+.02]])}box(g,'#6d5733',0,h-.16,w,.03)});
  const rb1=(y,rz)=>f.put('torso',block(2.14,.105,1.14,rope,null,null,{r:.045}),0,y,0,0,0,rz);rb1(.4,.012);rb1(.31,-.014);
  f.put('torso',block(.19,.2,.13,end,null,null,{r:.06}),.34,.355,.58,0,0,.3).put('torso',block(.085,.55,.085,end,null,null,{r:.035}),.27,.06,.6,-.06,0,-.12).put('torso',block(.085,.42,.085,end,null,null,{r:.035}),.42,.11,.6,-.05,0,.16);
  // loose shirt collar standing round the neck
  arc(F4&&f,'torso',{r0:.7,r1:.78,y0:1.97,h:.17,a0:26*D2,a1:334*D2,th:.05,n:22,hf:(u)=>.75+.35*Math.pow(Math.abs(u*2-1),2),draw:(g,w,h)=>{linen(g,0,0,w,h);bunch(g,0,0,w,h,14,r,.7);stitch(g,[[0,.08],[w,.08]],'#d6c5a3');vgrad(g,0,0,w,h,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.5)']])}});
  // hair: black, thick, messy, falling over the eyes
  const h=new Hair(7,pal.hair??['#050507','#121319','#30333d']);h.cap(a=>lerp(.12,.98,Math.pow((1+Math.cos(a))/2,1.3)));const d=D2;
  h.layer(11,98*d,262*d,{s0:.55,s1:[yS(.26),yS(.13)],w:[.3,.4],lift:.05,flick:[.0,.1],twist:[-.18,.18],tone:[0,.4],seg:5});
  for(const m of[1,-1]){h.layer(4,56*d*m,100*d*m,{s0:.45,s1:[yS(.38),yS(.2)],w:[.26,.34],lift:.08,flick:[.02,.12],twist:[-.12,.12],tone:[0,.5]})}
  h.layer(10,80*d,280*d,{s0:.25,s1:[yS(.6),yS(.25)],w:[.3,.4],lift:.13,flick:[.14,.34],twist:[-.3,.3],tone:[.2,.7]});
  h.layer(9,55*d,305*d,{s0:.03,s1:[.9,1.2],w:[.3,.42],lift:.2,flick:[.2,.4],twist:[-.35,.35],tone:[.3,.9]});
  h.layer(9,-64*d,64*d,{s0:.12,s1:[yS(.7),yS(.5)],w:[.2,.3],lift:.1,flick:[.02,.07],twist:[-.24,.24],tone:[.1,.6],seg:7,end:a=>.1*Math.abs(Math.sin(a))});
  h.layer(7,-58*d,58*d,{s0:.02,s1:[yS(.86),yS(.6)],w:[.22,.32],lift:[.18,.26],flick:[.05,.16],twist:[-.4,.4],tone:[.5,1],seg:7});
  for(const[a,s,u]of[[-.7,.62,.12],[.9,.66,.14],[2.2,.7,.16],[3.3,.6,.2],[4.5,.64,.15],[.15,.5,.16]])h.strand(a,.0,s,.24,.06,{lift:.2,flick:.12,up:u,twist:.4,tone:.8,seg:5});
  f.hair(h);return f.done('hero')}

// ================= KAEL =================
const swept=(h,x0,x1,o={})=>{const r=h.r,l=o.lift??.3,sw=o.sw??0;h.lock([[x0,.93+r()*.05,.655-x0*x0*.45],[x0*1.05+sw*.1,1.2+l*.5,.66-x0*x0*.5],[x0*1.08+sw*.2,1.33+l,.36],[x0*1.12+sw*.4,1.34+l+r()*.05,.02],[x1*1.05+sw,1.18+l*.55,-.48-r()*.08],[x1+sw*1.1,(o.y??.62)+r()*.12,-.76-(o.fl??.1)*r()*2]],o.w??.3,o.th??.08,{seg:o.seg??8,tone:o.tone,root:.75,o:null,cen:1})};
export function kael(pal={}){
  const r=rng(23),skin='#e8bd9c',NV=pal.coat??'#1d2947',NV2=pal.coat2??'#121a30',GD='#c49a45',WH='#d9d4c8',f=new Fig({skin,face:{brow:'#8d7a55',ink:'#15110f',browW:.032},def:{eyes:'half',mouth:'smirk',brow:-.25}});
  const nav=(g,x,y,w,h,c=NV)=>cloth(g,c,'wool',x,y,w,h,{t:.85,grime:.12});
  const torso=g=>{nav(g,0,0,6,2);soft(g,0,0,6,2,q=>{for(let i=0;i<34;i++){const x=r()*6,y=.75+r()*.7;crease(q,x-.3,y+(r()-.5)*.35,x+.25,y,(r()-.4)*.14,.03+r()*.02,.5+r()*.35)}for(let i=0;i<30;i++){const x=r()*6;crease(q,x,1.42,x+(r()-.5)*.1,1.0+r()*.2,.02,.026,.7);crease(q,x+.1,1.62,x+.1+(r()-.5)*.1,2.05,.02,.03,.8)}},.018);
    // white shirt and silk neckcloth
    poly(g,[[.62,-.05],[1.38,-.05],[1.1,.98],[.9,.98]],WH);g.save();poly(g,[[.62,-.05],[1.38,-.05],[1.1,.98],[.9,.98]]);g.clip();tex(g,'linen',.5,0,1,1,.3);soft(g,.5,0,1,1,q=>{for(let i=0;i<14;i++)crease(q,1+(r()-.5)*.2,.02,1+(r()-.5)*.6,.95,(r()-.5)*.12,.03,.7)},.012);
      for(let i=0;i<4;i++){const y=.2+i*.17,w=.24-i*.035;g.save();g.shadowColor='rgba(20,12,30,.75)';g.shadowBlur=14;g.shadowOffsetY=6;g.fillStyle=mix(WH,'#ffffff',.3);g.beginPath();g.moveTo(1-w*.4,y-.12);g.bezierCurveTo(1-w*1.3,y+.1,1-w*.7,y+.17,1-w*.35,y+.09);g.bezierCurveTo(1-.03,y+.2,1+.05,y+.2,1+w*.35,y+.09);g.bezierCurveTo(1+w*.7,y+.17,1+w*1.3,y+.1,1+w*.4,y-.12);g.fill();g.restore();for(const m of[-1,0,1])lin(g,'rgba(70,60,90,.35)',.012,[[1+m*w*.2,y-.05],[1+m*w*.6,y+.1]])}g.restore();
    // lapels
    for(const m of[1,-1]){const p=[[1+m*.36,-.05],[1+m*.74,-.05],[1+m*.78,.34],[1+m*.6,.42],[1+m*.68,.52],[1+m*.12,1.06],[1+m*.08,1.0]];g.save();g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=24;g.shadowOffsetY=9;poly(g,p,NV2);g.restore();g.save();poly(g,p);g.clip();tex(g,'wool',0,0,2,1.1,.9);g.restore();
      thread(g,[[1+m*.71,-.03],[1+m*.745,.32],[1+m*.56,.415],[1+m*.64,.51],[1+m*.12,1.02]],GD,.022,{});thread(g,[[1+m*.67,-.03],[1+m*.7,.29],[1+m*.5,.4],[1+m*.57,.52],[1+m*.16,.93]],GD,.009,{});flourish(g,1+m*.47,.34,.27,GD,m*.12)}
    // overlap edge and embroidered front bands
    trim(g,1.0,1.06,1.0,2.03,.1,GD,NV2);for(const m of[1,-1]){flourish(g,1+m*.52,1.42,.46,GD,0);trim(g,1+m*.87,.0,1+m*.87,2,.13,GD,NV2)}
    // back: centre seam, large ornament, yoke band
    seam(g,[[4,.0],[4,2]]);trim(g,3,.13,5,.13,.14,GD,NV2);flourish(g,4,1.3,.95,GD);flourish(g,4,.42,.3,GD,PI);for(const x of[3.32,4.68]){seam(g,[[x,.2],[x+(x<4?.12:-.12),1.3],[x,2]]);thread(g,[[x,.22],[x+(x<4?.12:-.12),1.3],[x,2]],GD,.012,{})}
    // belt
    g.save();g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=18;g.shadowOffsetY=7;box(g,'#17110f',0,1.44,6,.19);g.restore();tex(g,'leather',0,1.44,6,.19,1);lin(g,'rgba(255,220,180,.25)',.01,[[0,1.45],[6,1.45]]);stitch(g,[[0,1.47],[6,1.47]],GD);stitch(g,[[0,1.6],[6,1.6]],GD);
    vgrad(g,0,0,6,.4,[[0,'rgba(4,3,10,.6)'],[1,'rgba(4,3,10,0)']]);corners(g,[0,2,3,5,6],0,2,.85);wear(g,F4,0,2,r,'rgba(170,190,240,.12)')};
  const top=g=>{nav(g,0,0,2,1);trim(g,0,.93,2,.93,.1,GD,NV2);corners(g,[0,2],0,1,1)};
  const arm=g=>{nav(g,0,0,4,1.75);bunch(g,0,.55,4,.7,24,r,.8);soft(g,0,0,4,.6,q=>{for(let i=0;i<14;i++){const x=r()*4;crease(q,x,0,x+(r()-.5)*.25,.55,(r()-.5)*.1,.03,.6)}},.02);seam(g,[[2.5,0],[2.5,1.7]]);flourish(g,1.5,.92,.62,GD);thread(g,[[.0,1.02],[1.0,1.02],[1.5,1.2],[2,1.02],[4,1.02]],GD,.016,{});corners(g,L4,0,1.7,.95);wear(g,L4,0,1.6,r,'rgba(170,190,240,.12)');skinArm(g,skin,1.66,r)};
  const armTop=g=>{nav(g,0,0,1,1);corners(g,[0,1],0,1,.8)};
  const leg=g=>{trousers(g,'#1b1a20','wool',r);vgrad(g,0,.9,4,.45,[[0,'rgba(0,0,0,.75)'],[1,'rgba(0,0,0,.1)']])};
  f.base(torso,top,arm,armTop,leg);const A=f.A;
  // embroidered turn-back cuffs + shirt frill
  const cf=A.reg(4.6,.46,(g,w,h)=>{nav(g,0,0,w,h,NV2);trim(g,0,.085,w,.085,.13,GD,NV2);trim(g,0,h-.05,w,h-.05,.07,GD,NV2,{plain:1});for(let i=0;i<12;i++)flourish(g,(i+.5)*w/12,h-.08,.21,GD);corners(g,[0,w/4,w/2,w*.75,w],0,h,.8)}),fr=A.reg(4.3,.12,(g,w,h)=>{box(g,WH,0,0,w,h);tex(g,'linen',0,0,w,h,.4);for(let i=0;i<70;i++){const x=i*w/70;lin(g,'rgba(60,50,80,.45)',.012,[[x,0],[x+.015,h]])}vgrad(g,0,0,w,h,[[0,'rgba(20,10,40,.5)'],[1,'rgba(0,0,0,0)']])});
  f.both('arm',()=>mergeGeometries([place(block(1.12,.46,1.12,cf,null,null,{r:.05}),.03,-.87,0),place(block(1.05,.12,1.05,fr,null,null,{r:.04}),.0,-1.13,0)]));
  // long coat: one flared panel per leg, open in front
  const sk=A.reg(4.36,1.5,(g,w,h)=>{const W=1.06,D=1.12;nav(g,0,0,w,h);hang(g,0,0,w,h,20,r,.9);poly(g,[[-.05,-.05],[.06,-.05],[.34,h+.05],[-.05,h+.05]],'#08080c');trim(g,.1,-.03,.4,h+.02,.13,GD,NV2);trim(g,.38,h-.09,w,h-.09,.16,GD,NV2);thread(g,[[.42,h-.21],[w,h-.21]],GD,.012,{});
      flourish(g,.72,h-.24,.5,GD);flourish(g,W+D/2,h-.24,.6,GD);flourish(g,W+D+W*.45,h-.24,.6,GD);trim(g,W+D+W-.05,0,W+D+W-.05,h,.09,GD,NV2);thread(g,[[W+.2,.12],[W+D-.2,.12],[W+D-.24,.34],[W+D/2,.4],[W+.24,.34],[W+.2,.12]],GD,.016,{});
      vgrad(g,0,0,w,.35,[[0,'rgba(3,3,9,.7)'],[1,'rgba(3,3,9,0)']]);corners(g,[0,W,W+D,2*W+D,w],0,h,.8);box(g,'#07070b',2*W+D+.06,0,D,h)}),dk=A.reg(1,1,g=>box(g,'#08070b',-.1,-.1,1.2,1.2));
  f.both('leg',()=>place(block(1.06,1.5,1.12,sk,dk,dk,{r:.045,flare:.07,flareZ:.13}),.035,-.735,0));
  const bt=A.reg(4.3,.86,(g,w,h)=>{bootP('#1d1512',r,{laces:0,st:'#6d5230'})(g,w,h);soft(g,0,0,w,h,q=>{q.fillStyle='rgba(255,240,220,.35)';for(let i=0;i<4;i++)q.fillRect(i*w/4+.18,.12,.1,h*.6)},.05);trim(g,0,.32,w,.32,.1,GD,'#120c0a')}),so=A.reg(.5,.5,g=>box(g,'#0c0908',-.1,-.1,1,1));
  f.both('leg',()=>place(block(1.05,.86,1.08,bt,so,so,{r:.05}),.02,-1.571,.01));
  // high stiff collar, gold lined
  arc(f,'torso',{r0:.7,r1:.9,y0:1.95,h:.56,a0:40*D2,a1:320*D2,th:.05,n:18,m:2,bulge:-.03,hf:u=>.72+.28*Math.sin(Math.min(1,Math.min(u,1-u)*5)*PI/2)-.1*Math.sin(u*PI),draw:(g,w,h)=>{nav(g,0,0,w,h);trim(g,0,.07,w,.07,.12,GD,NV2);thread(g,[[0,.16],[w,.16]],GD,.012,{});for(const x of[.06,w-.06])trim(g,x,0,x,h,.09,GD,NV2,{plain:1});for(let i=0;i<9;i++)flourish(g,(i+.5)*w/9,h-.05,.28,GD);vgrad(g,0,0,w,h,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.55)']])},lining:(g,w,h)=>{nav(g,0,0,w,h,'#2b3a63');trim(g,0,.05,w,.05,.08,GD,NV2,{plain:1});vgrad(g,0,0,w,h,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.6)']])}});
  // gold: buttons, buckle, clasp, chain
  const G1='#e0ad4c';for(const m of[1,-1])for(let i=0;i<2;i++)f.gold('torso',domeB(.062),G1,m*.2,.8-i*.0-(i?.62:0),.5);for(const m of[1,-1])f.gold('torso',domeB(.055),G1,m*.2,.13,.5);
  f.gold('torso',new T.TorusGeometry(.105,.024,5,4).rotateZ(PI/4),G1,0,.465,.53);f.gold('torso',new T.BoxGeometry(.03,.17,.03),G1,0,.465,.54);
  for(let i=0;i<3;i++){const g=domeB(.042);g.rotateY(PI/2);f.gold('armL',g.clone(),G1,.58,-.76-i*.1,.3);f.gold('armR',place(g.clone(),0,0,0,0,PI,0),G1,-.58,-.76-i*.1,.3)}
  // epaulette on the free shoulder
  const ep=A.reg(4.6,.17,(g,w,h)=>{nav(g,0,0,w,h,NV2);trim(g,0,h/2,w,h/2,.15,GD,NV2)}),et=A.reg(1,1,g=>{nav(g,0,0,1,1,NV2);for(const[a,b,c,d]of[[.05,0,.05,1],[.95,0,.95,1],[0,.05,1,.05],[0,.95,1,.95]])trim(g,a,b,c,d,.09,GD,NV2,{plain:1});flourish(g,.5,.86,.72,GD)});
  f.put('armR',block(1.12,.17,1.14,ep,et,null,{r:.05}),-.04,.46,0,0,0,.05);
  // one-shoulder cape: fur-less heavy cloth, own pivot at the shoulders (kael.cape.rotation.x)
  const c=f.c;c.cape=new T.Group();c.cape.name='cape';c.cape.position.set(0,2.02,-.5);c.torso.add(c.cape);
  const CP=pal.cape??'#40101b',cr=A.reg(3.6,3.3,(g,w,h)=>{cloth(g,CP,'wool',0,0,w,h,{t:.9,grime:.18});hang(g,0,0,w,h,17,r,1.15,.03);hang(g,0,0,w,h,12,r,.6,.012);trim(g,0,h-.12,w,h-.12,.2,GD,sh(CP,.5));thread(g,[[0,h-.27],[w,h-.27]],GD,.014,{});trim(g,.07,0,.07,h,.11,GD,sh(CP,.5));trim(g,w-.07,0,w-.07,h,.11,GD,sh(CP,.5));flourish(g,w*.45,h-.5,.95,GD);for(const x of[.17,.31,.59,.73])flourish(g,w*x,h-.32,.4,GD);vgrad(g,0,0,w,.7,[[0,'rgba(6,0,4,.6)'],[1,'rgba(6,0,4,0)']]);vgrad(g,0,h-.8,w,.8,[[0,'rgba(6,0,4,0)'],[1,'rgba(6,0,4,.35)']])}),cl=A.reg(1.8,1.6,(g,w,h)=>{cloth(g,'#1a1626','wool',0,0,w,h);hang(g,0,0,w,h,12,r,.9);vgrad(g,0,0,w,h,[[0,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,.1)']])});
  // u runs from the outer left arm round the back to the right shoulder blade
  f.extra.push([sheet(22,5,(u,v)=>{const L=3.6*u,fl=1+.13*v;let x,z;const w1=.62;if(L<w1){x=2.09;z=.12-L}else{x=2.09-(L-w1);z=-.5}const q=Math.min(1,Math.abs(L-w1)/.16);if(q<1){x-=(1-q)*.05;z+=(1-q)*.05}
    const fo=(.055+.05*v)*Math.sin(u*31+.6*Math.sin(v*3))*Math.min(1,v*2.2)+.03*Math.sin(u*13);if(L<w1){x+=.04+fo*.8+.1*v}else z-=.06+fo+.34*v*v+.06*v;x=(x-.6)*fl+.6;return[x,-3.05*v+.1*Math.sin(u*PI)*v-(L<w1?0:.0)+.05*Math.sin(u*31)*v*.4,z+.5]},cr,cl,.05),c.cape,'capeMesh']);
  const sd=A.reg(4.9,.42,(g,w,h)=>{cloth(g,CP,'wool',0,0,w,h,{t:.9});hang(g,0,0,w,h,24,r,.9);trim(g,0,h-.07,w,h-.07,.12,GD,sh(CP,.5))}),st=A.reg(1.2,1.2,(g,w,h)=>{cloth(g,CP,'wool',0,0,w,h,{t:.9});soft(g,0,0,w,h,q=>{for(let i=0;i<9;i++)crease(q,0,r()*h,w,r()*h,.1,.04,.8)},.02);corners(g,[0,w],0,h,.8)});
  f.put('armL',block(1.2,.42,1.24,sd,st,null,{r:.09,flare:.03}),.07,.36,0,0,0,-.03);
  f.gold('torso',new T.SphereGeometry(.12,10,5).scale(1,1,.5),G1,.82,1.8,.55);f.gold('torso',new T.TorusGeometry(.12,.022,4,12),'#c98f35',.82,1.8,.57);f.gold('torso',new T.SphereGeometry(.12,10,5).scale(1,1,.5),G1,-.82,1.8,.55);
  const ch=[];for(let i=0;i<19;i++){const u=(i+.5)/19,x=lerp(-.74,.74,u);ch.push(place(new T.TorusGeometry(.042,.013,3,5),x,1.76-.3*Math.sin(u*PI)*1.0,.585,0,i%2*1.1,.8*(u-.5)))}for(const g of ch)f.gold('torso',g,G1);
  // silver-blond hair swept back
  const h=new Hair(31,pal.hair??['#9a8553','#dbc794','#fff2cc']),d=D2;h.cap(a=>lerp(.06,1.14,Math.pow((1+Math.cos(a))/2,1.5)));
  h.layer(8,105*d,255*d,{s0:.6,s1:[yS(.62),yS(.46)],w:[.28,.36],lift:.06,flick:[.0,.1],twist:[-.12,.12],tone:[0,.5],seg:5});
  for(const m of[1,-1]){for(let i=0;i<6;i++){const y=1.08-i*.13;h.lock([[m*.57,1.12-i*.05,.5-i*.17],[m*(.73+.012*i),1.0-i*.05,.3-i*.17],[m*(.76+.012*i),.76-i*.03,.04-i*.16],[m*(.73+h.r()*.05),.44+h.r()*.1,-.2-i*.14]],.26,.07,{tone:.2+h.r()*.6,root:.5,seg:6})}h.lock([[m*.6,.95,.38],[m*.68,.75,.42],[m*.7,.55,.36],[m*.69,.4,.3]],.15,.05,{tone:.5,root:.6,seg:5})}
  under(h,.98,8,60,{tone:[.4,.9]});for(const m of[1,-1])for(let i=0;i<3;i++)h.lock([[m*(.5-.04*i),1.22,.3-i*.22],[m*.7,1.17-.02*i,.08-i*.2],[m*(.78-.03*i),.86,-.2-i*.16],[m*(.72-.08*i),.55+.06*h.r(),-.45-i*.12]],.32,.07,{tone:.3+h.r()*.6,root:.7,seg:5,cen:1});
  for(const[n,l,t]of[[7,.1,.35],[7,.2,.65],[5,.28,.95]])for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,x=u*(l>.3?.4:.54);swept(h,x+.05*(h.r()-.5),x*.95,{lift:l*(1-.55*u*u)+.03*h.r(),sw:.12*(h.r()-.5)-.05,w:.27+h.r()*.08,tone:t*(.7+h.r()*.4),y:l>.3?.95:l>.2?.72:.5,fl:.16,seg:l>.3?7:8})}
  h.lock([[-.12,1.12,.56],[-.2,1.18,.78],[-.27,.92,.82],[-.23,.7,.72]],.17,.05,{tone:.95,root:.7,seg:7,o:[0,.2,1]});h.lock([[-.03,1.12,.56],[-.05,1.2,.74],[-.13,1.0,.79],[-.12,.84,.72]],.12,.04,{tone:.7,root:.7,seg:6,o:[0,.2,1]});for(let i=0;i<4;i++)h.lock([[.12+i*.1,1.08,.62],[.02+i*.13,1.24,.8-i*.03],[-.02+i*.17,1.08,.8-i*.05],[.0+i*.19,.86-.02*i,.73-i*.05]],.17,.05,{tone:.5+h.r()*.5,root:.8,seg:6,o:[i*.1,.3,1]});h.lock([[.18,1.1,.55],[.3,1.12,.7],[.4,.92,.68],[.42,.74,.6]],.13,.045,{tone:.8,root:.7,seg:6,o:[.3,.2,1]});
  f.hair(h);const o=f.done('kael');o.body.scale.setScalar(1.04);return rebase(o)}
// remember the changed rest pose of a finished figure (used for size changes)
const rebase=c=>{const s=c.body.scale.x,old=c.reset;c.reset=()=>{old();c.body.scale.setScalar(s);return c};return c};

// ================= JUDGE =================
function judge(){
  const r=rng(41),skin='#cfa184',PU='#38214f',BK='#17131b',SV='#a9adba',f=new Fig({skin,face:{brow:'#b9b7b4',ink:'#17110f',old:1,nose:1,bushy:1,ey:.58,my:.24,eh:.07,ew:.048},def:{eyes:'half',mouth:'frown',brow:-.3}});
  const pur=(g,x,y,w,h,c=PU)=>cloth(g,c,'wool',x,y,w,h,{t:.8,grime:.2});
  const runes=(g,x,y0,y1,s)=>{const star=(n,a,b)=>{g.beginPath();for(let k=0;k<n*2;k++){const t=k*PI/n,q=k%2?b:a;g.lineTo(Math.sin(t)*q,-Math.cos(t)*q)}g.closePath();g.fill()};for(let y=y0,i=0;y<y1;y+=s*1.55,i++){g.save();g.translate(x,y);for(const[c,d]of[['rgba(0,0,0,.7)',.012],[SV,0]]){g.save();g.translate(d*.6,d);g.fillStyle=g.strokeStyle=c;g.lineWidth=.014;
    if(i%3===0){g.beginPath();g.arc(0,0,s*.5,.9,PI*2-.9);g.quadraticCurveTo(-s*.12,0,s*.5*Math.cos(.9),s*.5*Math.sin(.9));g.fill();g.save();g.translate(s*.24,0);star(4,s*.17,s*.05);g.restore()}else if(i%3===1)star(8,s*.52,s*.2);else{g.beginPath();g.arc(0,0,s*.46,0,7);g.stroke();star(4,s*.4,s*.12)}g.restore()}g.restore()}};
  const torso=g=>{pur(g,0,0,6,2);hang(g,0,0,6,2.1,30,r,1);
    for(const m of[1,-1]){g.save();g.shadowColor='rgba(0,0,0,.95)';g.shadowBlur=26;const x=1+m*.42;box(g,BK,x-.2,-.05,.4,2.1);g.restore();tex(g,'wool',x-.2,0,.4,2,.8);trim(g,x-.2,0,x-.2,2,.06,SV,BK,{plain:1});trim(g,x+.2,0,x+.2,2,.06,SV,BK,{plain:1});runes(g,x,.55,2,.2)}
    box(g,sh(PU,.55),.83,0,.34,2);tex(g,'wool',.8,0,.4,2,.7);seam(g,[[1,0],[1,2]]);
    trim(g,3,.2,5,.2,.2,SV,BK);flourish(g,4,1.55,1.1,SV);thread(g,[[3.2,.36],[4,.7],[4.8,.36]],SV,.02,{});
    g.save();g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=16;g.shadowOffsetY=6;box(g,BK,2,1.5,4,.2);g.restore();trim(g,2,1.6,6,1.6,.17,SV,BK);
    vgrad(g,0,0,6,.45,[[0,'rgba(4,2,8,.65)'],[1,'rgba(4,2,8,0)']]);corners(g,[0,2,3,5,6],0,2,.9)};
  const top=g=>{pur(g,0,0,2,1);corners(g,[0,2],0,1,1)},arm=g=>{pur(g,0,0,4,1.7);hang(g,0,0,4,1.6,18,r,1);bunch(g,0,.4,4,.7,14,r,.6);trim(g,0,.42,4,.42,.12,SV,BK);corners(g,L4,0,1.7,1);skinArm(g,skin,1.5,r);for(let i=0;i<14;i++){g.fillStyle='rgba(90,45,25,.28)';g.beginPath();g.ellipse(r()*4,1.7+r()*.3,.015+r()*.02,.012,0,0,7);g.fill()}lin(g,'rgba(80,60,95,.28)',.02,[[.4,1.55],[.45,1.75],[.36,1.98]],{curve:1});lin(g,'rgba(80,60,95,.25)',.018,[[.65,1.55],[.6,1.7],[.66,1.95]],{curve:1})};
  f.base(torso,top,arm,g=>{pur(g,0,0,1,1);corners(g,[0,1],0,1,.8)},g=>{trousers(g,'#17131b','wool',r)});const A=f.A;
  // robe to the floor, one flared half per leg
  const sk=A.reg(4.4,1.88,(g,w,h)=>{const W=1.06,D=1.14;pur(g,0,0,w,h);hang(g,0,0,w,h,24,r,1.25);hang(g,0,0,w,h,16,r,.6,.012);g.save();g.shadowColor='rgba(0,0,0,.95)';g.shadowBlur=24;box(g,BK,.2,-.05,.42,h);g.restore();tex(g,'wool',.2,0,.42,h,.8);trim(g,.2,0,.2,h,.06,SV,BK,{plain:1});trim(g,.62,0,.62,h,.06,SV,BK,{plain:1});runes(g,.41,.15,h-.4,.2);box(g,sh(PU,.55),-.05,0,.22,h);tex(g,'wool',0,0,.2,h,.7);
      trim(g,0,h-.13,w,h-.13,.2,SV,BK);thread(g,[[0,h-.28],[w,h-.28]],SV,.014,{});flourish(g,W+D/2,h-.32,.6,SV);vgrad(g,0,h-.9,w,.9,[[0,'rgba(0,0,0,0)'],[1,'rgba(6,3,8,.4)']]);corners(g,[0,W,W+D,2*W+D,w],0,h,.85);box(g,'#0b080e',2*W+D+.05,0,D,h)}),dk=A.reg(.6,.6,g=>box(g,'#0b080e',-.1,-.1,1.2,1.2));
  f.both('leg',()=>place(block(1.06,1.88,1.14,sk,dk,dk,{r:.045,flare:.07,flareZ:.16}),.035,-.95,0));
  const bt=A.reg(4.3,.3,bootP('#231a18',r,{laces:0}));f.both('leg',()=>place(block(1.04,.2,1.3,bt,dk,dk,{r:.06}),.02,-1.9,.08));
  // wide bell sleeves
  const sl=A.reg(4.7,.86,(g,w,h)=>{pur(g,0,0,w,h);hang(g,0,0,w,h,24,r,1.1);trim(g,0,h-.12,w,h-.12,.2,SV,BK);thread(g,[[0,h-.27],[w,h-.27]],SV,.014,{});corners(g,[0,w/4,w/2,w*.75,w],0,h,.8);vgrad(g,0,0,w,.2,[[0,'rgba(0,0,0,.5)'],[1,'rgba(0,0,0,0)']])});f.both('arm',()=>place(block(1.1,.86,1.1,sl,null,dk,{r:.05,flare:.16,flareZ:.22}),.07,-.62,-.02));
  // shoulder caps, mantle collar, folded hood behind
  const sc=A.reg(4.7,.3,(g,w,h)=>{cloth(g,BK,'wool',0,0,w,h);trim(g,0,h-.09,w,h-.09,.14,SV,BK);corners(g,[0,w/4,w/2,w*.75,w],0,h,.7)}),sct=A.reg(1.1,1.1,(g,w,h)=>{cloth(g,BK,'wool',0,0,w,h);flourish(g,.55,.95,.8,SV)});f.both('arm',()=>place(block(1.14,.3,1.16,sc,sct,null,{r:.07,flare:.04}),.05,.39,0,0,0,-.04));
  arc(f,'torso',{r0:.72,r1:.84,y0:1.95,h:.36,a0:52*D2,a1:308*D2,th:.06,n:22,m:2,draw:(g,w,h)=>{cloth(g,BK,'wool',0,0,w,h);trim(g,0,.08,w,.08,.13,SV,BK);vgrad(g,0,0,w,h,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.5)']])}});
  const hd=A.reg(2.2,.9,(g,w,h)=>{pur(g,0,0,w,h);soft(g,0,0,w,h,q=>{for(let i=0;i<9;i++)crease(q,0,h*r(),w,h*r(),.3,.05,1)},.025);trim(g,0,h-.07,w,h-.07,.1,SV,BK)});
  f.put('torso',sheet(16,5,(u,v)=>{const a=(u-.5)*PI*1.15,k=Math.sin(v*PI*.8);return[-Math.sin(a)*(.8+.12*k),2.12-v*.95*Math.cos(a*.75)-.02,-.5-.3*k*Math.cos(a*.8)-.02]},hd,hd,.06));
  // silver chain of office
  for(let i=0;i<17;i++){const u=(i+.5)/17,a=(u-.5)*2;f.gold('torso',new T.TorusGeometry(.055,.018,4,7),'#c3c8d6',a*.72,1.97-.72*Math.cos(a*PI/2)**.8,.545,0,i%2*.9,-a*1.1)}
  f.gold('torso',new T.CylinderGeometry(.17,.17,.05,8).rotateX(PI/2),'#c3c8d6',0,1.12,.56);f.gold('torso',new T.OctahedronGeometry(.085).scale(1,1.3,.6),'#7a4fc0',0,1.12,.6);
  // hair, beard, moustache, brows
  const h=new Hair(53,['#7d7a78','#aeaca9','#ebe9e4']),d=D2;under(h,1.08,7,55,{tone:[.4,.9]});h.cap(a=>lerp(.0,1.2,Math.pow((1+Math.cos(a))/2,1.5)));
  h.layer(11,95*d,265*d,{s0:.5,s1:[yS(-.12),yS(-.36)],w:[.32,.4],lift:.1,out:.3,flick:0,twist:[-.12,.12],tone:[0,.6]});for(const m of[1,-1])h.layer(5,62*d*m,104*d*m,{s0:.45,s1:[yS(.1),yS(.02)],w:[.24,.32],lift:.1,out:.26,flick:0,twist:[-.1,.1],tone:[.2,.8]});
  h.layer(10,70*d,290*d,{s0:.12,s1:[1.1,1.45],w:[.3,.38],lift:.12,flick:[.1,.2],twist:[-.2,.2],tone:[.4,1],seg:5});
  for(const m of[1,-1])for(let i=0;i<5;i++)h.lock([[m*.02,1.29,.46-i*.17],[m*.34,1.42-.02*i,.5-i*.17],[m*.7,1.02,.42-i*.13],[m*.76,.5,.32-i*.1],[m*.8,.2+h.r()*.1,.3-i*.1]],.3,.07,{tone:.4+h.r()*.6,root:.7,seg:6,cen:1});
  const wf=q=>(.55+.45*Math.min(1,q/.3))*Math.pow(1-Math.pow(q,2.4),.8);
  for(let i=0;i<9;i++){const u=i/8*2-1,a=u*1.15,x=Math.sin(a)*.64*sq(a),z=Math.cos(a)*.64*sq(a),y=lerp(.12,.46,Math.abs(u)**1.4);h.lock([[x,y,z],[x*1.04,y-.2,z+.1],[x*.8,-.45-.1*(1-Math.abs(u)),.78+.05*(1-u*u)],[x*.42+.05*(h.r()-.5),-.95+.28*Math.abs(u),.76]],.34,.12,{tone:h.r()*.5,root:.55,wf,seg:7,o:[u*.6,.1,1]})}
  for(let i=0;i<7;i++){const u=i/6*2-1;h.lock([[u*.32,.14,.62],[u*.4,-.08,.82],[u*.3,-.55,.93],[u*.12+.04*(h.r()-.5),-1.12+.25*Math.abs(u)+h.r()*.1,.84]],.26,.09,{tone:.45+h.r()*.6,root:.7,wf,seg:7,o:[u*.4,.15,1]})}
  for(const m of[1,-1]){h.lock([[m*.02,.35,.655],[m*.15,.355,.74],[m*.31,.24,.7],[m*.4,.03,.68],[m*.47,-.1,.72]],.15,.07,{tone:.85,root:.9,wf,seg:7,o:[m*.3,.4,1]});h.lock([[m*.02,.33,.66],[m*.13,.31,.76],[m*.24,.17,.76],[m*.29,-.04,.77]],.12,.06,{tone:1,root:.9,wf,seg:6,o:[m*.2,.3,1]})}
  f.hair(h);
  // half-moon glasses, low on the nose
  for(const m of[1,-1]){f.gold('head',new T.TorusGeometry(.135,.0135,5,14,PI).rotateZ(PI),'#c8a860',0,0,0,0,m*.36,0);const G=f.metal.head.at(-1);G.translate(m*.235,.535,.655);f.gold('head',new T.CylinderGeometry(.0125,.0125,.27,5).rotateZ(PI/2),'#c8a860',m*.235,.535,.655,0,m*.36,0);f.gold('head',new T.CylinderGeometry(.011,.011,.5,5).rotateX(PI/2),'#c8a860',m*.6,.545,.37,0,m*-.42,0)}f.gold('head',new T.TorusGeometry(.105,.0125,5,8,PI),'#c8a860',0,.52,.7);
  const o=f.done('judge');
  // bushy brows are real hair and follow face.set({brow})
  o.brows=[1,-1].map(m=>{const b=new Hair(60+m,['#77746f','#b5b3b0','#efede8']);for(let i=0;i<6;i++){const u=i/5;b.lock([[m*(.0+u*.16-.1),-.02+.03*(i%2),.0],[m*(.06+u*.17-.08),.035,.075],[m*(.17+u*.14-.06),.0+.03*(1-u),.05-.03*u],[m*(.25+u*.1-.06),-.05-.02*u,-.01-.07*u]],.1,.045,{tone:.3+b.r()*.7,root:.8,seg:4,o:[m*.3,.3,1]})}const q=new T.Mesh(b.geo(),hairMat());q.name='brow'+(m>0?'L':'R');q.castShadow=true;q.position.set(m*.235,.79,.6);o.head.add(q);o.meshes++;o.tris+=b.pos.length/9;return q});
  const br=s=>o.brows.forEach((q,i)=>{const m=i?-1:1,b=s.brow,up=s.eyes==='dots'?.07:s.eyes==='happy'?.03:0;q.position.y=.79+up+Math.max(0,b)*.03+Math.min(0,b)*.025;q.rotation.z=m*(b<0?-b*.42:-b*.4)});o.face.onset=br;const old=o.reset;o.reset=()=>{old();br(o.face.state());return o};o.reset();return o}

// ================= CROWD: academy students, all grown (18-20) =================
const UN={red:['#49161b','#220b0f'],green:['#1a3328','#0d1b15'],blue:['#1c2748','#0e152a']};
const plaid=(g,c,x,y,w,h)=>{cloth(g,c,'wool',x,y,w,h,{t:.8,grime:.12});for(let i=0;i<w/.22;i++){box(g,'rgba(0,0,0,.28)',x+i*.22,y,.085,h);box(g,'rgba(215,185,120,.3)',x+i*.22+.14,y,.013,h)}for(let i=0;i<h/.22;i++){box(g,'rgba(0,0,0,.28)',x,y+i*.22,w,.085);box(g,'rgba(215,185,120,.3)',x,y+i*.22+.14,w,.013)}};
function student(o,i){
  const r=rng(100+i*17),[JK,JD]=UN[o.uni],GD='#b8924a',WH='#cfc9bc',skin=o.skin,A0={skin,U:240,W:2048,res:640,face:{brow:o.brow??sh(o.hair[1],.6),ink:'#15100f',lash:o.girl?1:0,browW:o.girl?.022:.032,freckles:o.freckles,mole:o.mole},def:{eyes:'normal',mouth:o.mouth??'small'}},f=new Fig(A0);f.lite=1;const A=f.A;
  const jk=(g,x,y,w,h,c=JK)=>cloth(g,c,'wool',x,y,w,h,{t:.85,grime:.16});
  const torso=g=>{jk(g,0,0,6,2);soft(g,0,0,6,2,q=>{for(let k=0;k<32;k++){const x=r()*6,y=.7+r()*.9;crease(q,x-.28,y+(r()-.5)*.3,x+.28,y,(r()-.4)*.14,.03+r()*.02,.5+r()*.4)}for(let k=0;k<18;k++){const x=r()*6;crease(q,x,2.05,x+(r()-.5)*.15,1.6+r()*.15,.02,.03,.8)}},.02);
    const V=[[.6,-.05],[1.4,-.05],[1,1.12]];poly(g,V,WH);g.save();poly(g,V);g.clip();tex(g,'linen',.5,0,1,1.2,.35);soft(g,.5,0,1,1.2,q=>{for(let k=0;k<8;k++)crease(q,1+(r()-.5)*.6,.1,1+(r()-.5)*.2,1,(r()-.5)*.1,.03,.6)},.02);vgrad(g,.5,0,1,.4,[[0,'rgba(20,10,30,.55)'],[1,'rgba(20,10,30,0)']]);
      if(o.neck==='tie'||!o.neck){g.save();g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=8;g.shadowOffsetY=3;const s=o.loose?.05:0;poly(g,[[.94+s,.3],[1.06+s,.3],[1.13,1.2],[.87,1.2]],JD);poly(g,[[.89+s,.12],[1.11+s,.12],[1.06+s,.31],[.94+s,.31]],JK);g.restore();g.save();poly(g,[[.89+s,.12],[1.11+s,.12],[1.13,1.2],[.87,1.2]]);g.clip();for(let k=0;k<9;k++)lin(g,GD,.026,[[.8,.3+k*.14],[1.2,.14+k*.14]]);tex(g,'wool',.8,0,.4,1.2,.7);g.restore()}g.restore();
    for(const m of[1,-1]){const p=[[1+m*.36,-.05],[1+m*.68,-.05],[1+m*.7,.36],[1+m*.54,.42],[1+m*.6,.5],[1+m*.03,1.2],[1-m*.02,1.12]];g.save();g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=12;g.shadowOffsetY=5;poly(g,p,JD);g.restore();g.save();poly(g,p);g.clip();tex(g,'wool',0,0,2,1.3,.9);g.restore();thread(g,p.slice(1,6),GD,.018,{});seam(g,[[1+m*.62,1.42],[1+m*.95,1.42]]);poly(g,[[1+m*.55,1.4],[1+m*.93,1.4],[1+m*.93,1.52],[1+m*.55,1.52]],mix(JK,JD,.4));stitch(g,[[1+m*.56,1.505],[1+m*.92,1.505]],GD)}
    seam(g,[[1.0,1.18],[1.02,2.05]]);for(let k=0;k<2;k++)button(g,.93,1.3+k*.3,.045,GD);
    // crest: a plain shield with a star
    g.save();g.translate(1.62,.75);g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=6;g.beginPath();g.moveTo(-.13,-.14);g.lineTo(.13,-.14);g.lineTo(.13,.03);g.quadraticCurveTo(.1,.15,0,.2);g.quadraticCurveTo(-.1,.15,-.13,.03);g.closePath();g.fillStyle=JD;g.fill();g.shadowBlur=0;g.strokeStyle=GD;g.lineWidth=.02;g.stroke();g.fillStyle=GD;g.beginPath();for(let k=0;k<8;k++){const a=k*PI/4,q=k%2?.03:.09;g.lineTo(Math.sin(a)*q,.01-Math.cos(a)*q)}g.fill();g.restore();
    seam(g,[[4,.1],[4,2]]);thread(g,[[3,.3],[4,.42],[5,.3]],GD,.016,{});seam(g,[[2.5,.6],[2.5,2]]);seam(g,[[5.5,.6],[5.5,2]]);lin(g,JD,.05,[[0,1.98],[6,1.98]]);thread(g,[[0,1.93],[6,1.93]],GD,.013,{});
    vgrad(g,0,0,6,.45,[[0,'rgba(5,3,8,.55)'],[1,'rgba(5,3,8,0)']]);corners(g,[0,2,3,5,6],0,2,.9);wear(g,F4,0,2,r,'rgba(255,235,210,.1)')};
  const top=g=>{jk(g,0,0,2,1);corners(g,[0,2],0,1,1)},arm=g=>{jk(g,0,0,4,1.6);bunch(g,0,.5,4,.7,24,r,.85);soft(g,0,0,4,.6,q=>{for(let k=0;k<12;k++){const x=r()*4;crease(q,x,0,x+(r()-.5)*.25,.5,(r()-.5)*.1,.03,.6)}},.02);seam(g,[[2.5,0],[2.5,1.5]]);box(g,JD,0,1.3,4,.22);tex(g,'wool',0,1.3,4,.22,.8);thread(g,[[0,1.3],[4,1.3]],GD,.02,{});thread(g,[[0,1.36],[4,1.36]],GD,.011,{});for(let k=0;k<3;k++)button(g,1.85-k*.13,1.44,.036,GD);corners(g,L4,0,1.5,1);skinArm(g,skin,1.6,r);box(g,WH,0,1.52,4,.09);tex(g,'linen',0,1.52,4,.09,.5);corners(g,L4,1.52,.09,1);lin(g,'rgba(0,0,0,.45)',.016,[[0,1.615],[4,1.615]])};
  const leg=g=>{if(o.girl){cloth(g,'#1b181d','wool',0,0,4,2,{t:.6});bunch(g,0,.9,4,.7,8,r,.5);corners(g,L4,0,2,1)}else trousers(g,o.pants??'#25232a','wool',r)};
  f.base(torso,top,arm,g=>{jk(g,0,0,1,1);corners(g,[0,1],0,1,.8)},leg);
  if(o.girl){const c=mix(JK,'#2a2528',.35),pl=A.reg(4.4,o.skirt??1.15,(g,w,h)=>{plaid(g,c,0,0,w,h);const n=20;for(let k=0;k<n;k++){const x=k*w/n;hgrad(g,x,0,w/n,h,[[0,'rgba(0,0,0,.62)'],[.2,'rgba(0,0,0,.08)'],[.7,'rgba(255,240,220,.1)'],[1,'rgba(255,240,220,.02)']])}thread(g,[[0,h-.07],[w,h-.07]],GD,.018,{});vgrad(g,0,0,w,.3,[[0,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,0)']]);corners(g,[0,w/4,w/2,w*.75,w],0,h,.7)}),dk=A.reg(.5,.5,g=>box(g,'#0b090c',-.1,-.1,1,1));
    f.both('leg',()=>place(block(1.05,o.skirt??1.15,1.1,pl,dk,dk,{r:.045,flare:.09,flareZ:.16}),.03,-(o.skirt??1.15)/2+.01,0))}
  const hB=o.girl?.42:.34,bt=A.reg(4.3,hB,bootP(o.shoe??'#2c1c14',r,{laces:o.girl?1:0,st:'#8a6d45'})),so=A.reg(.5,.5,g=>box(g,'#0c0908',-.1,-.1,1,1));f.both('leg',()=>place(block(1.05,hB,1.12,bt,so,so,{r:.06}),.02,-2+hB/2,.03));
  // shirt collar
  if(o.neck!=='scarf'&&o.neck!=='hood')arc(f,'torso',{r0:.68,r1:.73,y0:1.97,h:.13,a0:13*D2,a1:347*D2,n:18,m:1,th:.04,hf:u=>.8+.3*Math.pow(Math.abs(u*2-1),6),draw:(g,w,h)=>{box(g,WH,-.1,-.1,w+.2,h+.2);tex(g,'linen',0,0,w,h,.4);vgrad(g,0,0,w,h,[[0,'rgba(0,0,0,0)'],[1,'rgba(20,10,30,.5)']])}});
  if(o.neck==='bow'){const b=A.reg(.5,.3,(g,w,h)=>{jk(g,0,0,w,h,o.bow??JK);hang(g,0,0,w,h,5,r,1);lin(g,GD,.016,[[0,.03],[w,.03]]);lin(g,GD,.016,[[0,h-.03],[w,h-.03]])});for(const m of[1,-1])f.put('torso',sheet(3,2,(u,v)=>[m*(.03+.27*(m>0?u:1-u)),1.9+(.5-v)*(.1+.2*(m>0?u:1-u)),.62+.06*Math.sin((m>0?u:1-u)*PI)],b,b,.05)).put('torso',block(.1,.36,.04,b,null,null,{r:.015}),m*.08,1.68,.56,-.05,0,m*.2);f.put('torso',block(.1,.12,.1,b,null,null,{r:.03}),0,1.9,.63)}
  if(o.neck==='scarf'){const n=A.reg(4.6,.42,(g,w,h)=>{jk(g,0,0,w,h,JK);for(let k=0;k<w/.46;k++)box(g,mix(GD,'#d8c8a0',.35),k*.46,0,.2,h);tex(g,'linen',0,0,w,h,1);soft(g,0,0,w,h,q=>{for(let k=0;k<22;k++){const x=r()*w,y=r()*h;crease(q,x-.35,y,x+.35,y+(r()-.5)*.12,.03,.035,1)}},.02);vgrad(g,0,0,w,h,[[0,'rgba(255,240,220,.08)'],[1,'rgba(0,0,0,.5)']])}),e=A.reg(.9,.9,(g,w,h)=>{jk(g,0,0,w,h,JK);for(let k=0;k<3;k++)box(g,mix(GD,'#d8c8a0',.35),0,.12+k*.32,w,.14);tex(g,'linen',0,0,w,h,1);hang(g,0,0,w,h,6,r,.8);for(let k=0;k<30;k++)lin(g,'rgba(0,0,0,.6)',.012,[[k*w/30,h-.09],[k*w/30,h]])});
    for(const[y,q,t]of[[1.93,.79,.04],[2.03,.76,-.04]])f.put('torso',place(sheet(20,3,(u,v)=>{const a=-u*2*PI+PI,b=(v-.5)*PI;return ringP(-a,q+.09*Math.cos(b),y-.13*Math.sin(b)+t*Math.sin(a))},n,n,.03)));
    f.put('torso',block(.34,.85,.1,e,null,null,{r:.03}),.3,1.5,.58,-.05,0,.06).put('torso',block(.32,.55,.09,e,null,null,{r:.03}),.05,1.62,.6,-.05,0,-.09)}
  if(o.neck==='hood'){const n=A.reg(3.2,1.4,(g,w,h)=>{jk(g,0,0,w,h);soft(g,0,0,w,h,q=>{for(let k=0;k<14;k++){const x=r()*w;crease(q,x,0,x+(r()-.5)*.5,h,.1,.05,.8)}},.03);trim(g,0,.06,w,.06,.1,GD,JD);seam(g,[[w/2,0],[w/2,h]])}),q=A.reg(1,1,g=>{jk(g,0,0,1,1,JD)});
    f.put('head',sheet(18,7,(u,v)=>{const a=(1-u*2)*2.35,k=Math.max(0,(v-.35)/.65),s=Math.sqrt(Math.max(.0004,1-k**2.4)),p=1-Math.min(1,Math.abs(a)/1.1);return[Math.sin(a)*.9*(.55+.45*s)*(.35+.65*s),.62+(Math.cos(a)*(.9+.1*p*(1-v)))*(.3+.7*s)-.02*v,lerp(.52,-.95,v)-.1*Math.max(0,Math.cos(a))*(1-v)*-1]},n,q,.05));
    arc(f,'torso',{r0:.98,r1:.72,y0:1.72,h:.4,a0:14*D2,a1:346*D2,n:18,m:2,th:.05,draw:(g,w,h)=>{jk(g,0,0,w,h);hang(g,0,0,w,h,14,r,.8);trim(g,0,h-.05,w,h-.05,.08,GD,JD)}})}
  const h=new Hair(200+i*7,o.hair);o.style(h,h.r);f.hair(h);
  if(o.glasses)for(const m of[1,-1]){f.gold('head',new T.TorusGeometry(.135,.013,4,12),'#3a3030',0,0,0,0,m*.36,0);f.metal.head.at(-1).translate(m*.235,.6,.67);f.gold('head',new T.CylinderGeometry(.012,.012,.42,4).rotateX(PI/2),'#3a3030',m*.62,.62,.42,0,m*-.35,0);if(m>0)f.gold('head',new T.CylinderGeometry(.012,.012,.2,4).rotateZ(PI/2),'#3a3030',0,.61,.7)}
  const c=f.done('student'+i),k=o.size??1;c.girl=!!o.girl;c.body.scale.setScalar(k);return rebase(c)}
// hair styles
const under=(h,y=.95,n=10,a=66,o={})=>h.layer(n,-a*D2,a*D2,{s0:.02,s1:[yS(y+.05),yS(y-.05)],w:[.32,.4],lift:.05,flick:.0,dome:.16,twist:[-.12,.12],tone:[.1,.6],seg:4,root:.6,...o});
const HD=D2,sides=(h,y0,y1,o={})=>{for(const m of[1,-1])h.layer(o.n??4,56*HD*m,102*HD*m,{s0:.45,s1:[yS(y0),yS(y1)],w:[.26,.34],lift:.07,flick:[0,.1],twist:[-.1,.1],tone:[0,.6],seg:5,...o})},
 back=(h,n,y0,y1,o={})=>h.layer(n,100*HD,260*HD,{s0:.5,s1:[yS(y0),yS(y1)],w:[.32,.4],lift:.06,flick:[.02,.12],twist:[-.12,.12],tone:[0,.5],seg:5,...o}),
 crown=(h,n,o={})=>h.layer(n,60*HD,300*HD,{s0:.04,s1:[.95,1.25],w:[.34,.44],lift:.13,flick:[.05,.2],twist:[-.25,.25],tone:[.3,1],seg:5,...o}),
 fringe=(h,n,y0,y1,o={})=>h.layer(n,-62*HD,62*HD,{s0:.05,s1:[yS(y0),yS(y1)],w:[.24,.34],lift:.13,flick:[.02,.06],twist:[-.2,.2],tone:[.2,1],seg:6,...o}),
 cap=(h,b=.12,f=1.0,p=1.1,y=.95)=>{h.cap(a=>lerp(b,1.14,Math.pow((1+Math.cos(a))/2,1.5)),0,18,6);under(h,y)};
const curls=(h,n,len,w,low)=>{const r=h.r;for(let i=0;i<n;i++){const k=(i+.5)/n,a=i*2.39996,cy=1-k*(1-low),y=.55+.8*cy,q=Math.sqrt(Math.max(.05,1-Math.max(0,cy)**2.2)),fr=Math.cos(a)>.35;if(fr&&y<.86)continue;const x=Math.sin(a)*.62*q*sq(a),z=Math.cos(a)*.62*q*sq(a),n0=new T.Vector3(x,(y-.6)*.9,z).normalize(),t=new T.Vector3(r()-.5,r()-.5,r()-.5).cross(n0).normalize(),L=len*(.8+r()*.4),P=[0,1,2,3].map(j=>{const u=j/3;return new T.Vector3(x,y,z).addScaledVector(n0,.0+L*Math.sin(u*2.5)).addScaledVector(t,L*(u*1.2-.35))});h.blade(P,P.map(()=>n0),w*(.85+r()*.3),w*.42,{tone:r(),root:.5,wf:u=>.75+.25*Math.sin(u*PI)})}};
const STU=[
 {uni:'red',skin:'#dfae8a',hair:['#2a1a10','#5b3b22','#8f6236'],mouth:'small',style:h=>{cap(h);back(h,8,.2,.05);sides(h,.4,.2);crown(h,11,{flick:[.12,.3],lift:.17});fringe(h,8,.86,.66,{twist:[.1,.5]})}},
 {uni:'blue',girl:1,neck:'bow',bow:'#6a1c26',skin:'#eac3a6',size:.97,hair:['#0c0a10','#241f2c','#4a4256'],style:h=>{cap(h,.05,1.02);h.layer(11,108*HD,252*HD,{end:a=>Math.abs(a-PI)>.84?-.86:0,s0:.5,s1:[yS(-.75),yS(-1.05)],w:[.34,.42],lift:.05,out:.12,twist:[-.05,.05],tone:[0,.6],seg:6});sides(h,.0,-.03,{n:4});for(const m of[1,-1])h.lock([[m*.5,1.1,.38],[m*.66,.7,.42],[m*.62,.2,.56],[m*.55,-.35,.64],[m*.5,-.62,.6]],.26,.07,{tone:.6,root:.6,seg:7});crown(h,9,{s1:[1.2,1.55],flick:0,twist:[-.06,.06]});fringe(h,8,.74,.7,{twist:[-.05,.05],lift:.09,flick:.01})}},
 {uni:'green',neck:'scarf',skin:'#74503d',brow:'#120c0a',size:1.02,mouth:'flat',hair:['#0c0908','#1d1613','#3b2d26'],style:h=>{h.cap(a=>lerp(.3,1.14,Math.pow((1+Math.cos(a))/2,1.5)),0,18,6);curls(h,104,.2,.19,-.2)}},
 {uni:'red',girl:1,neck:'tie',skin:'#f0c8ac',freckles:1,size:.96,hair:['#5a2210','#a4481c','#dd7f38'],style:h=>{cap(h,.15,1.02);for(const m of[1,-1])for(let i=0;i<6;i++)h.lock([[m*(.58+.01*i),1.05-i*.15,.42-i*.14],[m*(.72),.98-i*.13,.05-i*.06],[m*.5,.98-i*.1,-.6],[m*.06,.98-.02*i,-.8]],.32,.07,{tone:.2+.2*i,root:.7,seg:6,wf:q=>1});for(let i=0;i<5;i++){const x=(i-2)*.21;h.lock([[x,1.05,.56],[x*1.1,1.4,.3],[x,1.42,-.25],[x*.3,1.05,-.76]],.32,.07,{tone:h.r(),root:.7,seg:6,cen:1,wf:q=>1})}for(let i=0;i<8;i++){const a=i/8*6.3;h.lock([[Math.sin(a)*.06,1.0,-.76],[Math.sin(a)*.2,1.12+.05*Math.cos(a),-1.05],[Math.sin(a)*.24,.55,-1.2-.08*Math.cos(a)],[Math.sin(a)*.18,-.1,-1.08],[Math.sin(a)*.1+.1,-.55-.1*h.r(),-.98]],.26,.09,{tone:h.r(),root:.6,seg:6,o:[Math.sin(a),.2,-1]})}fringe(h,6,.8,.64,{twist:[.15,.4],lift:.1})}},
 {uni:'blue',glasses:1,skin:'#e6b998',mouth:'flat',hair:['#6b4f24','#b08a48','#e2c27c'],style:h=>{cap(h,.2,1.02);back(h,8,.26,.14);sides(h,.5,.32,{n:3});crown(h,8,{flick:[.02,.1]});for(let i=0;i<8;i++){const u=i/7;h.lock([[-.36+.1*u,1.22,.36+.12*u-.4*u],[-.12+.14*u,1.5,.5-.7*u],[.3+.12*u,1.36,.6-.75*u],[.6+.08*u,.95+.04*u,.44-.6*u]],.3,.08,{tone:.4+h.r()*.6,root:.7,seg:6,cen:1})}h.lock([[-.34,1.18,.42],[-.52,1.22,.44],[-.68,.95,.36],[-.67,.7,.3]],.26,.07,{tone:.5,root:.7,seg:5,cen:1})}},
 {uni:'green',girl:1,neck:'bow',bow:'#8a6a2c',skin:'#5e4032',brow:'#0d0908',size:.98,hair:['#090707','#1a1412','#3a2c25'],style:h=>{cap(h,.12,1.02);const w1=q=>1;for(const m of[1,-1]){for(let i=0;i<5;i++)h.lock([[m*(.03+.02*i),1.24-.02*i,.5-i*.22],[m*(.36),1.33,.44-i*.2],[m*.68,.95,.24-i*.12],[m*.66,.42,-.05-i*.03]],.27,.07,{tone:.2+h.r()*.7,root:.8,seg:6,cen:1,wf:w1});for(let i=0;i<9;i++){const y=.3-i*.135,s=i%2?1:-1,z=.1+Math.min(1,i/3)*.52,x=m*(.74-Math.min(1,i/3)*.14);h.lock([[x+s*.09,y+.1,z],[x+s*.06,y,z+.07],[x-s*.07,y-.13,z+.01]],.2-.008*i,.085,{tone:.4+h.r()*.6,root:.9,seg:3,o:[m*.3,0,1],wf:q=>1-.4*q})}h.lock([[m*.6,-.88,.62],[m*.6,-1,.64],[m*.58,-1.12,.6]],.16,.08,{tone:.6,seg:3,o:[0,0,1]})}back(h,6,.2,.1,{flick:0})}},
 {uni:'red',neck:'hood',skin:'#d3a07c',brow:'#1c1816',hair:['#16120f','#352b25','#5d4d42'],mouth:'flat',style:h=>{h.cap(a=>lerp(.3,1.0,Math.pow((1+Math.cos(a))/2,1)),0,18,6);sides(h,.45,.22,{lift:.02,flick:0,n:3});fringe(h,9,.76,.55,{lift:.05,s0:.3})}},
 {uni:'blue',girl:1,neck:'scarf',skin:'#e9bfa0',size:.95,mole:1,hair:['#2c0f12','#642027','#a04440'],style:h=>{cap(h,.06,1.02);back(h,9,.2,.12,{flick:.05,lift:.12});sides(h,.2,.1,{n:4,lift:.12,flick:-.04});crown(h,9,{s1:[1.3,1.55],lift:.16,flick:[-.02,.03],twist:[-.1,.1]});fringe(h,8,.82,.7,{twist:[-.35,-.05]})}},
 {uni:'green',neck:'tie',loose:1,skin:'#c98f66',size:1.03,mouth:'smirk',hair:['#120d0b','#2c211b','#584437'],style:h=>{cap(h,.18,1.02);back(h,8,.25,.12,{flick:[.1,.25]});sides(h,.5,.3,{n:3,flick:[.06,.16]});h.layer(12,60*HD,300*HD,{s0:.25,s1:[.8,1.05],w:[.28,.36],lift:.12,flick:[.2,.36],up:[.1,.3],tone:[.2,.8],twist:[-.2,.2],seg:5});h.layer(9,0,6.28,{s0:.02,s1:[.45,.65],w:.26,lift:.16,flick:.05,up:[.25,.42],tone:[.4,1],seg:5});h.layer(7,-55*HD,55*HD,{s0:.2,s1:[.75,.95],w:.28,lift:.16,flick:[.14,.25],up:[.08,.22],tone:[.4,1],seg:5})}},
 {uni:'red',girl:1,neck:'bow',bow:'#20305a',glasses:1,skin:'#a8714c',size:.98,hair:['#22130c','#4d2d1a','#81522f'],style:h=>{h.cap(a=>lerp(.0,1.14,Math.pow((1+Math.cos(a))/2,1.5)),0,18,6);under(h,.95,6,50);const r=h.r;for(let i=0;i<22;i++){const a=lerp(58,302,(i%12+.5+(i>11?.5:0))/12)*HD,q=i>11?1.18:1.0,y0=i>11?1.2:.95,b=i>11?.0:-.05,P=[];const ex=Math.cos(a)<-.55?-.35:.02;for(let j=0;j<6;j++){const u=j/5;P.push([Math.sin(a+.16*Math.sin(j*2.1+i))*(.55+.32*Math.sin(u*2.3))*q*sq(a),lerp(y0,b+ex,u),Math.cos(a+.16*Math.sin(j*2.1+i))*(.55+.32*Math.sin(u*2.3))*q*sq(a)])}h.lock(P,.3,.11,{tone:r(),root:.4,seg:6})}curls(h,12,.2,.2,.62);fringe(h,5,.9,.76,{twist:[-.4,.4],wave:.12})}}];
const crowd=()=>STU.map(student);

export function makeCast2(only){const o={},want=n=>!only||only.includes(n);if(want('hero'))o.hero=hero();if(want('kael'))o.kael=kael();if(want('judge'))o.judge=judge();o.crowd=want('crowd')?crowd():[];return o}
export {Fig,Hair,arc,sheet,block,place,ringP,rebase,cloth,skinArm,trousers,bootP,crease,soft,bunch,hang,seam,stitch,corners,wear,button,lin,poly,box,tex,vgrad,hgrad,mix,sh,F4,L4,D2,yS,under,sides,back,crown,fringe,cap,curls,sq};
