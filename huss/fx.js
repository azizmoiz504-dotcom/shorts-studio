// Glow particles, shock rings, floating rocks. All pure functions of time; call reset() each frame first.
import * as T from 'three';import {rng,clamp,ease,lerp,canvasTex} from './util.js';
export function makeFx(scene,cam){
 const N=220,g=new T.PlaneGeometry(1,1),tex=canvasTex(64,64,(c,w)=>{const q=c.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,w,w)});
 const im=new T.InstancedMesh(g,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),N);im.frustumCulled=false;im.renderOrder=5;scene.add(im);im.setColorAt(0,new T.Color(1,1,1));
 const rt=canvasTex(256,256,c=>{for(const[r,w,a]of[[104,14,.35],[104,5,1],[84,3,.55]]){c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=w;c.beginPath();c.arc(128,128,r,0,7);c.stroke()}}),rings=[...Array(4)].map(()=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({map:rt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.renderOrder=4;scene.add(m);return m});
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(.34,0),new T.MeshStandardMaterial({color:0x9a8f98,roughness:.8,flatShading:true}),26);rocks.castShadow=true;rocks.frustumCulled=false;scene.add(rocks);
 let n=0,rn=0;const M=new T.Matrix4(),C=new T.Color(),S=new T.Vector3(),P=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler();
 const dot=(x,y,z,s,col,a)=>{if(n>=N||a<=.01)return;M.compose(P.set(x,y,z),cam.quaternion,S.set(s,s,s));im.setMatrixAt(n,M);im.setColorAt(n,C.set(col).multiplyScalar(a));n++};
 return{reset(){n=0;rn=0;rocks.visible=false;for(const r of rings)r.visible=false},
  // slow golden dust / fireflies in a box around c
  motes(t,c,size=[7,7,5],k=40,col=0xffd9a0,a=.8,s=.13){const r=rng(9);for(let i=0;i<k;i++){const x=(r()-.5)*2*size[0],y=r()*size[1],z=(r()-.5)*2*size[2],p=r()*9,v=.15+r()*.3;dot(c[0]+x+Math.sin(t*.7+p)*.5,c[1]+(y+t*v)%size[1],c[2]+z,s*(.5+r()),col,a*(.45+.55*Math.sin(t*2.4+p)))}},
  // burst of sparks at age u
  burst(u,c,{k=40,pow=7,col=0xffd24a,life=.8,s=.34,seed=1}={}){if(u<0||u>life)return;const r=rng(seed),f=1-u/life;for(let i=0;i<k;i++){const a=r()*6.28,e=(r()-.15)*1.4,v=pow*(.4+r()*.8);dot(c[0]+Math.cos(a)*Math.cos(e)*v*u,c[1]+Math.sin(e)*v*u-4*u*u,c[2]+Math.sin(a)*Math.cos(e)*v*u,s*f*(.5+r()),i%4?col:0xffffff,1.6*f)}},
  // energy rising around a person
  aura(t,c,k=60,col=0xffc23a,a=1,rad=1.7,h=7){const r=rng(5);for(let i=0;i<k;i++){const q=r()*6.28+t*1.5,v=2.5+r()*4,y=(r()*h+t*v)%h,R=rad*(.75+.5*r())*(1+.1*y);dot(c[0]+Math.cos(q)*R,c[1]+y,c[2]+Math.sin(q)*R,.3*(1-y/h)*(.5+r())+.06,i%5?col:0xffffff,a*1.4*(1-y/h))}},
  ring(u,c,size=9,col=0xffd76a,life=.6){if(u<0||u>life||rn>3)return;const m=rings[rn++],k=u/life;m.visible=true;m.position.set(c[0],c[1]+.08+.01*rn,c[2]);m.scale.setScalar(size*ease(Math.sqrt(k))+.2);m.material.color.set(col).multiplyScalar(2.2*(1-k))},
  float(u,c,rad=6,h=5){rocks.visible=true;const r=rng(21);for(let i=0;i<26;i++){const a=r()*6.28,R=2.2+r()*rad,sp=.5+r(),y=Math.max(0,u*sp*2.2-r()*.5);const s=.35+r()*1.1;M.compose(P.set(c[0]+Math.cos(a)*R,c[1]+Math.min(h,y),c[2]+Math.sin(a)*R),Q.setFromEuler(E.set(u*sp*2+i,i,u*sp)),S.set(s,s,s));rocks.setMatrixAt(i,M)}rocks.instanceMatrix.needsUpdate=true},
  end(){im.count=n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}}
}
