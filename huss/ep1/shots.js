// Part 1: the knight who guards her door. One function per line id; u = seconds since the shot began, d = its length, T = film time.
import * as T3 from 'three';
import {clamp,lerp,ease,spring,rng} from '../util.js';
import {makeCast} from '../cast.js';import {makeSets} from '../sets.js';import {makeProps} from '../props.js';import {makeFx} from '../fx.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
export function makeFilm(st,times,words,END){
 const C=makeCast(),S=makeSets(),P=makeProps(),sc=st.scene,ids=Object.keys(times),{knight:K,princess:Q,prince:R,king:G,baker:B,neighbor:N,wife:W,grandpa:O,guy:Y,towns}=C;
 const all=[K,Q,R,G,B,N,W,O,Y,...towns],bread2=P.make('bread'),props=[...Object.values(P),bread2];
 for(const c of all){c.root.visible=false;sc.add(c.root);const m=c.faceMesh.material;m.roughness=.85;m.envMapIntensity=.3}for(const p of props){p.visible=false;sc.add(p)}
 const F=makeFx(sc,st.cam);const used={},skies={};let leafHome;
 let S0='';const setOn=(n,sk,o)=>{S0=n;for(const k in used)used[k].root.visible=k===n;if(n&&!used[n]){used[n]=S[n];sc.add(S[n].root);S[n].root.visible=true;if(n==='door')leafHome=S.door.leaf.position.clone()}for(const k in skies)skies[k].visible=k===sk;if(sk&&!skies[sk]){skies[sk]=S.sky(sk);sc.add(skies[sk])}
  if(n==='door'){S.door.leaf.position.copy(leafHome);S.door.leaf.rotation.set(0,0,0);S.door.leaf.visible=true}S[n]?.setNight?.(sk==='night')};
 const start=ids.map((k,i)=>i?times[k][0]-.07:0);start.push(END);
 const wt=(id,i)=>(words[id].at(i)?.[1]??0)-start[ids.indexOf(id)];
 // ---- acting helpers
 const put=(c,x,z,ry=0,y=0,s=1)=>{c.root.visible=true;c.root.position.set(x,y,z);c.root.rotation.set(0,ry,0);c.root.scale.setScalar(s);return c};
 const V=new T3.Vector3(),V2=new T3.Vector3();
 const hands=c=>{c.root.updateMatrixWorld(true);c.handL.getWorldPosition(V);c.handR.getWorldPosition(V2);return V.add(V2).multiplyScalar(.5)};
 const hy=c=>c.hipY;
 const squat=(c,k)=>{const a=1.15*k,h=c.hipY/2;c.legL.rotation.x=c.legR.rotation.x=-a;c.legL.rotation.z=.18*k;c.legR.rotation.z=-.18*k;c.shinL.rotation.x=c.shinR.rotation.x=2*a;c.hips.position.y=c.hipY-2*h*(1-cos(a));c.torso.rotation.x+=.22*k};
 const show=(o,x,y,z,ry=0,s=1)=>{o.visible=true;o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.setScalar(s);return o};
 // c holds object o over his head; k 0 = on the ground squatting, 1 = locked out. bot = how far its origin is above the palms
 const hoist=(c,o,k,bot=.18,ry=0)=>{c.lift(ease(k*1.6));const h=hands(c);show(o,h.x,h.y+bot,h.z,ry);return o};
 const strain=(c,u,a=1)=>{c.face.set({brow:-.7*a,smile:-.35*a,mouth:.18+.1*sin(u*31),blush:.7*a});c.head.rotation.z+=.025*a*sin(u*41);c.torso.rotation.z+=.012*a*sin(u*37)};
 const idle=(c,u,p=0)=>{c.torso.scale.y=1+.008*sin(u*2.6+p);c.head.rotation.z+=.02*sin(u*1.3+p)};
 const blink=(c,u,at=.7)=>{const b=clamp(1-abs(u-at)/.07);if(b>.05)c.face.set({blink:b})};
 const cheer=(c,u,p,a=1)=>{const j=abs(sin(u*7+p))*a;c.root.position.y+=j*.55;c.armL.rotation.set(-PI*.92,0,.25+.25*sin(u*13+p));c.armR.rotation.set(-PI*.92,0,-.25-.25*sin(u*12+p));c.face.set({eyes:'happy',smile:1,mouth:.7})};
 const laugh=(c,u,p,a=1)=>{c.torso.rotation.x=-.12+.1*sin(u*17+p)*a;c.head.rotation.x=-.18+.08*sin(u*17+p+1);c.root.position.y+=.08*abs(sin(u*17+p));c.face.set({eyes:'happy',smile:1,mouth:.6+.35*sin(u*17+p)});c.armR.rotation.x=-1.15;c.foreR.rotation.x=-1.0;c.armR.rotation.z=.35};
 const crowd=(z,f,n=8,y=0,w=1.75)=>{for(let i=0;i<n;i++){const c=towns[i%8],row=i%2;put(c,(i-(n-1)/2)*w*.62,z-row*1.5,0,y);f(c,i)}};
 const press=(id,u)=>{let k=0,n=0;words[id].forEach((w,i)=>{const a=u-(w[1]-start[ids.indexOf(id)]);if(a>-.05){n=i;k=a<.06?ease((a+.05)/.11):1-.75*ease((a-.09)/.09)}});return[clamp(k),Math.min(2,n>>1)]};
 const door=(k)=>S.door.update?.(k);
 const doorShot=(T,o={})=>{setOn('door','night');S.door.update?.(T);st.light('night',[0,3,0],11,{pt:46,ptPos:[3,6.4,4.2],ptCol:0xffc48a,key:1.35,fill:1.6,...o})};
 const day=(set,o={})=>{setOn(set,'day');S[set].update?.(0);st.light('day',[0,3,0],o.size??16,o)};
 const yardN=(T,o={})=>{setOn('yard','night');S.yard.update?.(T);st.light('night',[0,5,0],o.size??18,{pt:60,ptPos:[5,6,9],ptCol:0xffc48a,key:1.7,fill:1.5,...o})};
 const wed=(T,o={})=>{setOn('hall','sunset');S.hall.update?.(T);st.light('hall',[0,3,-6],15,o)};
 const leafUp=(c,k,tilt=0)=>{c.lift(ease(k*1.6));const h=hands(c),L=S.door.leaf;L.position.set(h.x,h.y+3.38,h.z);L.rotation.set(0,0,tilt)};
 const flatLeaf=(x,y,z,ry=0)=>{const L=S.door.leaf;L.position.set(x,y,z);L.rotation.set(-PI/2,0,ry)};
 const arena=(T,o)=>day('arena',{size:19,...o});
 const X={
 rule(u,d,T){arena(T,{});const k=.5+.5*sin(u*5),b=P.bigBarbell;put(Q,0,.1,0);const y=5.1+.3*k;
  [[-2.5,B],[2.5,N]].forEach(([x,c],i)=>{put(c,x,.2,0,.6);squat(c,.55-.45*k);c.lift(1);strain(c,u+i)});show(b,0,5.6+.55*k,.2,0,1.05);
  Q.root.position.y=5.75+.55*k-1.0;Q.sit(1);Q.root.position.y+=.35;Q.armR.rotation.x=-1.5;Q.foreR.rotation.x=-2.0;Q.armR.rotation.z=.35;Q.head.rotation.z=.12;Q.face.set({eyes:'flat',smile:-.25});
  const m=ease(u/d);st.view(T,[lerp(1.2,.3,m),lerp(2.6,3.6,m),lerp(11.6,9.8,m)],[0,lerp(5.5,6.7,m),0],lerp(56,40,m));},
 all(u,d,T){day('town');const cs=[B,N,towns[0],towns[1],towns[2],towns[3]];cs.forEach((c,i)=>{put(c,(i%2?1:-1)*(1.55+.12*i),1.6-i*2.1,0);const k=.5+.5*sin(u*8+i*1.3);squat(c,.75*(1-k));c.lift(k);strain(c,u+i)});const h=hands(B);show(P.bread,h.x,h.y+.15,h.z);st.view(T,[lerp(-1.6,1.2,u/d),2.6,12.5],[0,4,-4],42)},
 me(u,d,T){doorShot(T);put(K,0,.6,0);K.face.set({eyes:'flat'});blink(K,u,.45);st.view(T,[0,4.3,lerp(7.2,5.7,spring(u,12,9))],[0,4.15,0],34)},
 guard(u,d,T){doorShot(T);put(K,-1.45,.9,.12);K.face.set({eyes:'flat',gazeX:u>d*.55?.9:0});K.head.rotation.y=u>d*.5?.35*ease((u-d*.5)/.2):0;idle(K,u);st.view(T,[.2,3.6,lerp(11.2,12.4,ease(u/d))],[0,4.6,-1],46)},
 h1(u,d,T){doorShot(T);put(K,0,1.7,0);const[k,n]=press('h1',u);squat(K,.8*(1-k));leafUp(K,.18+.82*k,.03*sin(u*30)*k);K.face.set({eyes:'flat',mouth:k*.5});st.view(T,[[0,3,-3.4][n],[2.2,1.3,1.6][n],[13.6,12,12][n]],[0,[6,6.2,6.2][n],0],52,{shake:.12*k})},
 you(u,d,T){day('town');const c=towns[4];crowd(-1,(q,i)=>{const k=.5+.5*sin(u*9+i);squat(q,.7*(1-k));q.armL.rotation.x=q.armR.rotation.x=-1.4*(1-k);strain(q,u+i,.6)},7);st.view(T,[lerp(-1.4,.8,u/d),4.6,11.4],[0,3,-1.6],42)},
 baker(u,d,T){day('town');put(B,0,1,0);const k=ease(u/(d*.6));squat(B,.5*(1-k));hoist(B,P.bread,k,.1);strain(B,u);if(u>d*.65)B.face.set({eyes:'happy',smile:1,mouth:.5,brow:0});st.view(T,[.7,2.4,lerp(9.6,8.4,u/d)],[0,3.9,0],42)},
 neigh(u,d,T){day('town');put(N,0,1,.0);const k=ease(u/(d*.55));squat(N,.5*(1-k));N.lift(ease(k*1.5));strain(N,u);const h=hands(N);put(W,h.x+2.2,h.z,0);W.root.rotation.set(0,0,PI/2);W.root.position.set(h.x+2.5,h.y+.5,h.z);W.face.set({eyes:'flat',smile:-.4});W.head.rotation.y=.5;st.view(T,[-.6,2.6,13.6],[0,4.5,0],42,{shake:.03})},
 gramps(u,d,T){day('town');put(O,0,1,.45);const k=spring(u-.25,6,3);O.legL.rotation.x=-1.0*k;O.shinL.rotation.x=.25*k;O.armL.rotation.z=.9*k;O.face.set({mouth:.5*k,brow:-.6,blush:.6});O.torso.rotation.z=.05*sin(u*24);st.view(T,[.4,3,9],[0,2.9,0],38)},
 week(u,d,T){day('town');show(P.bed,0,0,-.5,0);put(O,0,0,0);O.root.position.set(0,1.95,2.1);O.root.rotation.set(-PI/2,0,0);O.torso.rotation.x=O.head.rotation.x=0;O.hips.position.z=0;O.legL.rotation.x=O.legR.rotation.x=O.shinL.rotation.x=O.shinR.rotation.x=0;O.legL.rotation.x=-.75;O.face.set({eyes:'closed',mouth:.35+.3*sin(u*4)});st.view(T,[2.6,6.6,lerp(8.6,7.8,u/d)],[0,1.8,-.2],40)},
 every(u,d,T){doorShot(T);put(K,0,.7,0);K.face.set({eyes:'flat'});idle(K,u);st.view(T,[lerp(3.2,-.6,ease(u/d)),2.6,lerp(10,8.4,u/d)],[0,4,0],42)},
 bored(u,d,T){doorShot(T);put(K,0,.7,0);K.head.rotation.z=.2*ease(u/.3);K.face.set({eyes:'flat',blink:.35,smile:-.2});st.view(T,[0,4.25,5.4],[0,4.1,0],34)},
 so(u,d,T){doorShot(T);const k=clamp((u-d*.35)/(d*.45));put(K,0,lerp(.3,1.8,k),k<.02?PI:PI*(1-ease(k*3)));squat(K,.8*(1-k));if(k>0)leafUp(K,k,.05*sin(u*22)*(1-k));else{K.armL.rotation.x=K.armR.rotation.x=-1.4}K.face.set({eyes:'flat'});st.view(T,[-1.8,1.1,11.5],[0,lerp(3.8,6.4,ease(k)),0],54,{shake:.05*k})},
 h2(u,d,T){doorShot(T);const[k,n]=press('h2',u);put(K,0,1.9,[0,.5,-.35][n]);squat(K,.75*(1-k));leafUp(K,.18+.82*k,0);strain(K,u,.5);K.face.set({eyes:'flat'});st.view(T,[[3.5,-3,0][n],[1.2,2.4,.9][n],[13,12.4,10.4][n]],[0,[6.2,6,5.6][n],1],[52,52,60][n],{shake:.16*k})},
 out(u,d,T){doorShot(T,{pt:55,ptPos:[0,5,-1.8],ptCol:0xffa0b0});put(K,2.6,2.6,-.3);leafUp(K,1);K.face.set({eyes:'flat'});put(Q,0,lerp(-2.6,-.1,ease(u/d)),0);if(u<d*.9)Q.walk(u*8,.8);Q.face.set({smile:.3,brow:.4,eyes:u>d*.75?'wide':'normal'});st.view(T,[-1.7,3.4,11.4],[.7,4.6,-.4],50)},
 still(u,d,T){doorShot(T);put(K,0,1.4,0);leafUp(K,1);K.face.set({eyes:'flat',gazeX:u>d*.5?-1:0});blink(K,u,.5);st.view(T,[0,3.4,lerp(6.8,6.2,u/d)],[0,4.5,.6],44)},
 ask(u,d,T){doorShot(T,{pt:55,ptPos:[0,5,-1.8],ptCol:0xffa0b0});put(Q,0,.1,.25);Q.head.rotation.z=.12;Q.face.set({brow:.6,gazeX:.5,gazeY:-.3});Q.armR.rotation.x=-.5;Q.foreR.rotation.x=-1.1;st.view(T,[.5,4,6.4],[0,3.9,0],36);return Q},
 grd(u,d,T){doorShot(T);put(K,0,1.4,-.3);leafUp(K,1);K.face.set({eyes:'flat',gazeX:-.8});st.view(T,[-.5,3.9,5.6],[0,4.4,1],38)},
 laugh(u,d,T){doorShot(T,{pt:55,ptPos:[0,5,-1.8],ptCol:0xffa0b0});put(Q,0,.1,.2);laugh(Q,u,0);Q.face.set({blush:1});st.view(T,[.4,4,lerp(6.4,5.6,u/d)],[0,3.9,0],36)},
 never(u,d,T){doorShot(T,{pt:55,ptPos:[0,5,-1.8],ptCol:0xffa0b0});put(Q,-1.3,.2,.45);laugh(Q,u,0,.6);Q.face.set({blush:1});put(K,1.9,1.2,-.45);leafUp(K,1);K.face.set({eyes:u>d*.5?'normal':'flat',gazeX:-.9,blush:.8*ease(u/d),smile:u>d*.5?.35:0});st.view(T,[0,3.6,12],[.3,5.2,0],50)},
 back(u,d,T){doorShot(T);const n=Math.min(2,Math.floor(u/d*3)),v=u-n*d/3;put(K,1.8,1.4,-.4);leafUp(K,1);K.face.set({smile:.15*n,gazeX:-.9});put(Q,-1.4,[-.2,.7,1.3][n],[.5,.7,.9][n]);Q.walk(u*9,.5);Q.face.set({smile:1,eyes:'happy',blush:.5});st.view(T,[[2,-2.4,.4][n],[3,4.4,2.2][n],[11.6,11.2,10.6][n]],[.2,5,0],50)},
 cake(u,d,T){doorShot(T,{pt:55,ptPos:[0,5,-1.6],ptCol:0xffa0b0});put(Q,0,.4,.1);Q.armL.rotation.set(-.95,0,-.3);Q.armR.rotation.set(-.95,0,.3);const h=hands(Q);show(P.cake,h.x,h.y+.05,h.z+.5,u*.5,.72);Q.face.set({smile:1,blush:.6,eyes:'happy'});st.view(T,[.6,4.6,lerp(8.4,7.4,u/d)],[0,3.6,.6],38)},
 bring(u,d,T){doorShot(T);flatLeaf(0,1.55,2.3,PI/2);show(P.cake,.1,1.75,2.3,0,.75);put(K,2.5,1.1,-1.0);put(Q,-2.5,1.1,1.0);K.sit(1,1.0);Q.sit(1,1.0);const e=.5+.5*sin(u*7);K.armR.rotation.x=-1.2-.5*e;K.foreR.rotation.x=-1.5*e;K.face.set({smile:.5,blush:.5,mouth:.3*e});Q.face.set({smile:1,eyes:'happy',blush:.6});st.view(T,[.2,4.8,11.5],[0,3.6,.6],46)},
 win(u,d,T){doorShot(T,{pt:42,ptPos:[2.5,6,6.5]});put(K,1.25,1.2,-1.1);put(Q,-1.25,1.2,1.1);K.face.set({gazeX:-.3,brow:.4,eyes:u>d*.72?'wide':'normal',blush:.4});Q.face.set({smile:.6,blush:.7,brow:.2});if(u>d*.55){const e=ease((u-d*.55)/.25);Q.armL.rotation.x=-1.25*e;Q.foreL.rotation.x=-.3*e}st.view(T,[lerp(-.8,.6,u/d),4,lerp(9.4,7.4,ease(u/d))],[0,3.9,1.1],38);return Q},
 prom(u,d,T){doorShot(T,{pt:42,ptPos:[2.5,6,6.5]});put(K,.4,1.2,-.55);K.face.set({brow:.8,eyes:'wide',blush:.6});st.view(T,[-1.1,4.1,6],[.3,4.05,1.2],34)},
 prom2(u,d,T){doorShot(T,{pt:42,ptPos:[2.5,6,6.5]});put(Q,-.4,1.2,.55);Q.face.set({smile:.8,blush:1,brow:.3});Q.head.rotation.z=.1*ease(u/d);st.view(T,[.9,4.1,5.9],[-.3,4,1.2],34);return Q},
 h3(u,d,T){yardN(T,{});const[k,n]=press('h3',u);put(K,0,1,[.5,-.5,0][n]);squat(K,.8*(1-k));const o=[P.throne,P.bed,P.bigBarbell][n];hoist(K,o,.2+.8*k,n==2?.1:.15,[.4,PI/2,0][n]);if(n==2)o.scale.setScalar(1.3);strain(K,u,.6);K.face.set({eyes:'flat',mouth:.6*k});st.view(T,[[2.6,-2.6,0][n],1.2,[12,12,10.5][n]],[0,[5.6,4.8,4.4][n],0],52,{shake:.16*k})},
 cow(u,d,T){yardN(T);put(K,0,1,.25);const k=ease(u/.35);squat(K,.4*(1-k));const o=hoist(K,P.cow,k,.05,PI/2+.35);o.legs.forEach((l,i)=>l.rotation.x=.35*sin(u*11+i*1.7));o.head.rotation.z=.08*sin(u*5);K.face.set({eyes:'flat'});st.view(T,[-1.4,1.8,12.4],[0,5.6,.6],48)},
 house(u,d,T){yardN(T);put(K,0,1.6,0);const o=hoist(K,P.cowHouse,1,.05,-.35),h=o.position;show(P.cow,h.x-.1,h.y+.5,h.z+.6,-.35,.98);P.cow.head.rotation.y=.25*sin(u*3);K.face.set({eyes:'flat'});st.view(T,[1.8,1.5,16.5],[0,6.6,.6],50,{shake:.03})},
 bath(u,d,T){yardN(T);put(K,0,2,0);const o=hoist(K,P.bathroom,1,.05,.0);K.face.set({eyes:'flat'});kingBath(o,u);st.view(T,[lerp(-3,-1,u/d),.7,15.6],[0,7,.6],54,{shake:.03})},
 kin(u,d,T){yardN(T);const o=show(P.bathroom,0,5.2,0);kingBath(o,u);st.view(T,[.5,8.9,lerp(8,7,u/d)],[0,8.4,0],40)},
 day(u,d,T){arena(T);crowd(6.2,(c,i)=>{c.root.rotation.y=PI;cheer(c,u,i*1.9,.7)},8);put(G,0,0);const th=S.arena.throneStand;put(G,th.x,th.z,S.arena.throneRy,th.y);G.face.set({smile:.5});st.view(T,[0,lerp(9.5,6,ease(u/d)),lerp(15.4,14,ease(u/d))],[0,5.5,-2],48)},
 breads(u,d,T){arena(T);put(B,0,.2,0,.6);const k=ease(u/(d*.6));squat(B,.7*(1-k));B.lift(k);B.root.updateMatrixWorld(true);B.handL.getWorldPosition(V);show(P.bread,V.x+.55,V.y+.12,V.z,.3);B.handR.getWorldPosition(V);show(bread2,V.x-.55,V.y+.12,V.z,-.3);strain(B,u);st.view(T,[.4,2.6,10],[0,4.6,0],42,{shake:.04})},
 crazy(u,d,T){arena(T);crowd(4.5,(c,i)=>cheer(c,u,i*1.7),8);st.view(T,[lerp(-1,1,u/d),3.2,14.6],[0,3.9,4],40,{shake:.08})},
 prince(u,d,T){arena(T);const h=show(P.whiteHorse,0,.6,lerp(-1.5,.6,ease(u/d)),.35);h.legs.forEach((l,i)=>l.rotation.x=.4*sin(u*9+(i%3?PI:0))*(1-ease(u/d)));rider(R,h);R.armR.rotation.set(-2.6,0,-.4);R.foreR.rotation.x=-.3*sin(u*8);R.face.set({smile:.9,brow:.2});st.view(T,[-1.6,3,lerp(14.5,12.6,u/d)],[0,5.4,0],44);},
 nothing(u,d,T){arena(T);put(R,0,.4,.15,.6);R.armL.rotation.set(-.4,0,.55);R.foreL.rotation.x=-1.9;R.armR.rotation.set(-.4,0,-.55);R.foreR.rotation.x=-1.9;R.face.set({smile:.6,eyes:'flat'});R.head.rotation.z=-.08;st.view(T,[.3,4.4,7.4],[0,4.4,.4],36)},
 guy(u,d,T){arena(T);put(R,-1.5,.9,.2,.6);R.face.set({smile:.8,eyes:'flat',gazeX:.7});put(Y,1.3,-.1,-.05,.6);const k=ease((u-.1)/.4);Y.lift(k);const h=hands(Y);show(P.bigBarbell,h.x,h.y+.1,h.z,0,1.1);st.view(T,[-.3,2.6,12],[0,5,0],46)},
 turn(u,d,T){arena(T);put(K,lerp(-2.6,0,ease(u/(d*.7))),.3,PI/2*(1-ease((u-d*.6)/.2)),.6);K.walk(u*10,1-ease((u-d*.7)/.2));K.face.set({eyes:'flat'});st.view(T,[0,2.2,10.4],[0,4,0],42)},
 lau(u,d,T){arena(T);crowd(4.5,(c,i)=>laugh(c,u,i*1.3),8);st.view(T,[lerp(.8,-.8,u/d),3.2,13.2],[0,3.7,4],36)},
 doorguy(u,d,T){arena(T);[[R,-1.5],[B,1.5]].forEach(([c,x],i)=>{put(c,x,3,i?-.3:.3);laugh(c,u,i)});R.armR.rotation.set(-1.55,0,.2);R.foreR.rotation.x=0;st.view(T,[0,3.7,13.4],[0,3.8,3],40)},
 h4(u,d,T){arena(T,{key:.8,exp:.92});const[k,n]=press('h4',u);put(K,0,.2,0,.6);squat(K,.85*(1-k));K.armL.rotation.set(-1.0-.6*k,0,.5);K.armR.rotation.set(-1.0-.6*k,0,-.5);K.foreL.rotation.x=K.foreR.rotation.x=-1.5;strain(K,u,.8);K.face.set({eyes:n==2?'normal':'flat',brow:-.8,mouth:.5*k,smile:-.2});st.view(T,[[0,-1.6,.8][n],[4.2,2,4.6][n],[8.6,7.6,5.6][n]],[0,[4.2,3.6,4.8][n],0],[42,46,36][n],{shake:.18*k,roll:[0,.06,-.05][n]})},
 lp(u,d,T){arena(T);put(K,0,.4,0,.6);const k=ease(u/.35);squat(K,.4*(1-k));K.lift(1);K.face.set({eyes:'flat'});const h=hands(K);lying(R,h.x,h.y+.45,h.z,u,1);R.face.set({eyes:'wide',mouth:.9,smile:-.6,brow:.8});st.view(T,[.8,2.4,14.4],[0,5,0],44)},
 horse(u,d,T){arena(T);stack(u,1);st.view(T,[-1.6,1.8,16.5],[0,6.8,0],48,{shake:.03})},
 hisguy(u,d,T){arena(T);stack(u,2);st.view(T,[lerp(1,.2,u/d),.95,10.4],[0,8.3,0],84,{shake:.02})},
 sil(u,d,T){arena(T);crowd(4.5,(c,i)=>{c.face.set({eyes:'wide',mouth:.55,smile:-.2,brow:.8})},8);st.view(T,[0,3.4,lerp(14.6,13,u/d)],[0,3.7,4],38,{drift:0})},
 up(u,d,T){king(T);const s=S.arena.throneStand,ry=S.arena.throneRy,k=ease(u/(d*.7));G.sit(1-k,1.2);G.face.set({brow:-.6});kcam(T,8.6,3.4,3.6)},
 winr(u,d,T){king(T);G.armR.rotation.set(-2.7*ease(u/.35),0,-.2);G.face.set({brow:.3,smile:.2});kcam(T,lerp(7.4,6,u/d),4,4.2,34);return G},
 thep(u,d,T){arena(T);put(R,0,.4,0,.6);const k=ease(u/.25);R.armL.rotation.set(-PI*.9*k,0,.4);R.armR.rotation.set(-PI*.9*k,0,-.4);R.face.set({smile:1,eyes:'happy',mouth:.6});R.root.position.y+=.4*abs(sin(u*8));put(K,-2.7,-.9,.3,.6);K.face.set({eyes:'wide',mouth:.3,brow:.7});st.view(T,[.5,3.6,9.2],[-.5,4.4,0],44)},
 rich(u,d,T){king(T);show(P.crown,0,-50,0);G.face.set({eyes:'flat',gazeX:-.9,smile:.4});G.armL.rotation.x=-1.3;G.foreL.rotation.x=-.9;G.foreL.rotation.y=.2*sin(u*18);kcam(T,6,4.2,4.3,32);coins(u,G);return G},
 wed(u,d,T){wed(T);altar(u);crowdW();st.view(T,[0,lerp(9.5,5,ease(u/d)),lerp(12,6.5,ease(u/d))],[0,5,-8],52)},
 job(u,d,T){wed(T);put(G,-1.2,2,.9);put(K,1.2,2,-.9);G.armL.rotation.x=-1.35;G.face.set({smile:.8});K.face.set({eyes:'flat',brow:.5});st.view(T,[.2,4,10.6],[0,4,2],40);return G},
 gd(u,d,T){wed(T);const g=S.hall.guardSpot;put(K,0,11.6,PI,.05);K.root.rotation.y=PI*ease(u/.35);K.face.set({eyes:'flat',brow:.6});st.view(T,[.4,3.4,4],[0,4.4,12],46)},
 f1(u,d,T){wed(T);altar(u);R.face.set({smile:.8,gazeX:-.3});st.view(T,[-1.7,4.3,-.4],[.95,4.2,-7.6],34);return R},
 look(u,d,T){wed(T);altar(u);const k=ease((u-.1)/.45);Q.root.rotation.y=lerp(PI/2,.25,k);Q.face.set({brow:.9,smile:-.3,tears:.25*ease(u/d),gazeX:0});R.root.position.x+=.7;st.view(T,[-.6,4.3,lerp(-1.6,-2.8,ease(u/d))],[-1,4.25,-7.6],32)},
 f2(u,d,T){wed(T);altar(u);const w=wt('f2',-1),k=ease((u-w+.25)/.35);Q.root.rotation.y=lerp(.25,PI/2-.35,k);Q.face.set({brow:1,smile:-.35,tears:.5,eyes:u>w+.25?'closed':'normal'});R.root.position.x+=.7;st.view(T,[-.7,4.3,lerp(-3,-3.7,u/d)],[-1,4.25,-7.6],30);return u>w-.05?Q:null},
 helm(u,d,T){wed(T,{key:.75,exp:.9});put(K,0,6,0,.05);const a=wt('helm',-2);K.visor.rotation.x=lerp(K.visorOpen,0,ease((u-a+.1)/.22));K.face.set({eyes:'normal',brow:.9,smile:-.2});if(u>a-.45){const e=ease((u-a+.45)/.3);K.armR.rotation.set(-2.5*e,0,.18*e);K.foreR.rotation.x=-.7*e}st.view(T,[.5,4.2,lerp(12.6,11.8,u/d)],[0,4.2,6],34)},
 cry(u,d,T){wed(T,{key:.7,exp:.85});put(K,0,6,0,.05);K.visor.rotation.x=0;K.face.set({eyes:'normal',brow:1,gazeY:-.1});K.setTear?.(ease((u-.25)/(d*.8)));K.head.rotation.x=.12*ease(u/d);st.view(T,[.7,4.15,lerp(11.9,10.9,ease(u/d))],[0,4.05,6],34)},
 walk(u,d,T){wed(T);put(K,1.35,6,-.45,.05);K.visor.rotation.x=0;K.setTear?.(1);const c=wt('walk',3),k=ease(u/(c+.1));put(Q,-1.1,lerp(1,6.4,k),lerp(0,.95,ease((u-c)/.3)),.05);Q.walk(u*8,1-ease((u-c+.1)/.2));Q.face.set({brow:.8,smile:.1,tears:.2});Q.armL.rotation.x=-1.4;const h=(Q.root.updateMatrixWorld(true),Q.handL.getWorldPosition(V));show(P.cakeSlice,h.x,h.y+.12,h.z+.25,.2,1.1);P.cakeSlice.open?.(0);if(u>c){K.armR.rotation.x=-1.35*ease((u-c)/.3)}st.view(T,[.3,4,lerp(15.4,14.4,u/d)],[0,3.9,6.4],42)},
 note(u,d,T){wed(T);show(P.cakeSlice,0,3,9,.25,1.5);P.cakeSlice.open?.(clamp((u-.15)/(d*.75)));P.cakeSlice.note?.setText?.('LIFT THE CASTLE');put(K,0,6.6,0,.05);K.visor.rotation.x=0;st.view(T,[.4,4.9,13.3],[0,3.9,9],36)},
 three(u,d,T){wed(T);put(K,0,6,0,.05);K.visor.rotation.x=K.visorOpen*spring(u-.1,10,7);K.face.set({eyes:'wide',brow:.9});K.armL.rotation.set(-.75,0,-.3);K.armR.rotation.set(-.75,0,.3);K.foreL.rotation.x=K.foreR.rotation.x=-.7;const h=hands(K);const n=show(P.note,h.x,h.y+.05,h.z+.1,PI,.9);n.rotation.x=.9;st.view(T,[0,4.6,12.4],[0,3.9,6.4],36)},
 lift(u,d,T){const a=wt('lift',-1),cut=Math.max(a+.55,d*.38);if(u<cut){wed(T);show(P.note,0,4.1,7,0,1.5);P.note.setText('LIFT THE CASTLE');P.note.rotation.set(-.05,0,.03*sin(u*3));st.view(T,[0,5.05,lerp(14,13,u/cut)],[0,5.05,7],36)}
  else{const v=u-cut;setOn(null,'night');st.light('night',[0,6,0],20,{key:2.1,fill:1.6,pt:120,ptPos:[7,4,10]});ground();const o=show(P.castleMini,0,-4.2+.35*ease(v/.9),-8.5);put(K,0,-.6,PI);K.root.rotation.y=PI*(1-ease((v-.5)/.3));K.face.set({eyes:'flat',brow:-.4,smile:.15});squat(K,.55*ease(v/.4));const pw=ease((v-.55)/.5);F.motes(T,[0,.5,1],[8,12,6],30,0xbfd8ff,.6);if(v>.55){F.aura(T,[0,0,-.6],90,0x6fc3ff,pw*1.3,1.9,9);F.ring(v-.6,[0,0,-.6],22,0x8fd0ff,.7);F.ring(v-.95,[0,0,-.6],26,0x8fd0ff,.7);F.float(v-.55,[0,0,-1.5]);st.pt.color.set(0x7cc8ff);st.pt.position.set(0,3,4);st.pt.intensity=45*pw}K.armL.rotation.set(-1.1,0,.35);K.armR.rotation.set(-1.1,0,-.35);st.view(T,[0,1.7,lerp(13.5,10.5,ease(v/(d-cut)))],[0,5.4,-2],52,{shake:.09*ease(v)})}}
 };
 // ---- shared stagings
 let gnd;const ground=()=>{if(!gnd){gnd=new T3.Mesh(new T3.CircleGeometry(90,40),new T3.MeshStandardMaterial({color:0x4f9a4a,roughness:.95}));gnd.rotation.x=-PI/2;gnd.receiveShadow=true;sc.add(gnd)}gnd.visible=true};
 const seatOn=(c,x,y,z,ry)=>{c.sit(1);put(c,x,z,ry,y-c.hips.position.y)};
 const kingBath=(o,u)=>{o.updateMatrixWorld(true);o.seat.getWorldPosition(V);G.sit(1);put(G,V.x,V.z,o.rotation.y,V.y-G.hips.position.y);if(G.skirt)G.skirt.visible=false;if(G.cape)G.cape.visible=false;G.armR.rotation.set(-2.2,0,-.3);G.foreR.rotation.x=-.9+.3*sin(u*12);G.face.set({eyes:'wide',mouth:.5,brow:.7,smile:-.3})};
 const rider=(c,h)=>{h.updateMatrixWorld(true);h.seat.getWorldPosition(V);c.sit(1);c.legL.rotation.set(-.9,0,.75);c.legR.rotation.set(-.9,0,-.75);c.shinL.rotation.x=c.shinR.rotation.x=.9;put(c,V.x,V.z,h.rotation.y,V.y-c.hips.position.y)};
 const lying=(c,x,y,z,u,a=1)=>{put(c,x,z);c.root.rotation.set(0,0,PI/2);c.root.position.set(x+2.35,y,z);c.legL.rotation.x=.5*sin(u*15)*a;c.legR.rotation.x=-.5*sin(u*15)*a;c.armL.rotation.x=-1.2+.7*sin(u*17)*a;c.armR.rotation.x=-1.2-.7*sin(u*16)*a;c.head.rotation.y=.35};
 const stack=(u,n)=>{put(K,0,.4,0,.6);K.lift(1);K.face.set({eyes:'flat'});const h=hands(K);lying(R,h.x,h.y+.45,h.z,u,.6);R.face.set({eyes:'wide',mouth:.7,smile:-.6,brow:.8});const e=n==1?spring(u,9,6):1,H=show(P.whiteHorse,0,h.y+1.0+(1-e)*5,h.z,PI/2-.25);H.legs.forEach((l,i)=>l.rotation.x=.12*sin(u*9+i));H.head.rotation.x=.08*sin(u*4);if(n==2){const f=spring(u+.12,12,9);H.updateMatrixWorld(true);H.seat.getWorldPosition(V);const vx=V.x,vy=V.y,vz=V.z;Y.sit(1);put(Y,vx,vz+.35,0,vy-Y.hips.position.y+.1+(1-f)*6);Y.armL.rotation.set(-.5,0,-.35);Y.armR.rotation.set(-.5,0,.35);Y.foreL.rotation.x=Y.foreR.rotation.x=-1.3}put(Q,3.6,-1.6,-.4,.6);Q.face.set({smile:1,mouth:.6,eyes:'happy',blush:.8});Q.armL.rotation.set(-2.8,0,.3);Q.armR.rotation.set(-2.8,0,-.3)};
 const king=T=>{arena(T);const s=S.arena.throneStand;put(G,s.x,s.z,S.arena.throneRy,s.y)};
 const kcam=(T,r,y,ty,f=40)=>{const s=S.arena.throneStand,a=S.arena.throneRy;st.view(T,[s.x+sin(a)*r-.4,s.y+y,s.z+cos(a)*r],[s.x,s.y+ty,s.z],f)};
 let coinM;const coins=(u,c)=>{if(!coinM){coinM=new T3.InstancedMesh(new T3.CylinderGeometry(.26,.26,.07,18),new T3.MeshStandardMaterial({color:0xffc52e,metalness:.75,roughness:.25,emissive:0x6a3c00,emissiveIntensity:.5}),26);coinM.castShadow=true;coinM.frustumCulled=false;sc.add(coinM)}coinM.visible=true;const r=rng(4),m=new T3.Matrix4(),e=new T3.Euler(),q=new T3.Quaternion(),s=S.arena.throneStand,a=S.arena.throneRy;for(let i=0;i<26;i++){const x=(r()-.5)*4.6,z=1+r()*1.6,y0=3.5+r()*8,y=y0-7*u-r();e.set(u*7+i,i,u*4);m.compose(new T3.Vector3(s.x+x*cos(a)+z*sin(a),s.y+y,s.z-x*sin(a)+z*cos(a)),q.setFromEuler(e),new T3.Vector3(1,1,1));coinM.setMatrixAt(i,m)}coinM.instanceMatrix.needsUpdate=true};
 const altar=u=>{const b=S.hall.brideSpot,g=S.hall.groomSpot;put(Q,b.x-.15,b.z+.2,PI/2-.35,b.y);put(R,g.x+.15,g.z+.2,-PI/2+.35,g.y);Q.face.set({smile:-.2,brow:.7});R.face.set({smile:.7});Q.armL.rotation.set(-.95,0,-.45);Q.armR.rotation.set(-.95,0,.45);const h=hands(Q);show(P.bouquet,h.x+.1,h.y-.75,h.z+.15,0,.9)};
 const crowdW=()=>{towns.forEach((c,i)=>put(c,(i%2?1:-1)*(3.4+(i%4>1?1.6:0)),-1+Math.floor(i/4)*3.2,PI))};
 // captions: 1-2 words, capitals; the punchlines are yellow
 const YE={prom:1,prom2:1,thep:1,lift:1,grd:1,sil:1,kin:1,cry:1,f2:1,me:1},CH={};
 for(const id of ids){const o=CH[id]=[];let g=null;for(const[w,a,b]of words[id]){const s=w.replace(/[.,]+$/,'').toUpperCase();if(g&&!g.stop&&g.n<2&&(g.s+' '+s).length<=13){g.s+=' '+s;g.e=b;g.n++}else{g={s,t:a,e:b,n:1};o.push(g)}g.stop=/[.,?!]$/.test(w);if(YE[id])g.y=1}}
 return t=>{
  t=clamp(t,0,END-.001);let i=0;while(i<ids.length-1&&t>=start[i+1])i++;const id=ids[i],u=t-start[i],d=start[i+1]-start[i];
  for(const c of all){c.reset();c.root.visible=false;c.root.scale.setScalar(1);c.root.rotation.set(0,0,0)}for(const p of props)p.visible=false;if(gnd)gnd.visible=false;if(coinM)coinM.visible=false;if(P.cow)P.cow.head.rotation.set(0,0,0);
  F.reset();const who=X[id](u,d,t);
  if(S0==='door')F.motes(t,[0,.5,2.5],[5,9,3],26,0xffc890,.75,.12);if(S0==='yard')F.motes(t,[0,.5,3],[7,10,4],26,0xbfe08a,.8,.13);if(S0==='hall')F.motes(t,[0,1,0],[4.5,9,8],34,0xffe6b0,.8,.12);
  if(/^h[1-4]$/.test(id))words[id].forEach((w,i)=>{const a=t-w[1],z={h1:1.7,h2:1.9,h3:1,h4:.2}[id],y=id==='h4'?.65:.02,big=id==='h4'?1.5:1;F.ring(a,[0,y,z],7*big+i*.6,id==='h4'?0xffc23a:0xffe2b0,.42);F.burst(a,[0,y+.3,z],{k:14,pow:6*big,life:.4,s:.3*big,seed:i+2})});
  if(id==='h4')F.aura(t,[0,.6,.2],80,0xffb52e,.5+.9*u/d);if(id==='lp')F.burst(u-.1,[0,5.6,.6],{k:50,pow:9});if(id==='horse'||id==='hisguy')F.burst(u-.16,[0,id==='horse'?7.2:11,.8],{k:40,pow:9,col:0xffffff});
  F.end();
  let w=null,wi=0;words[id].forEach((q,j)=>{if(t>=q[1]-.03){w=q;wi=j}});if(!w)w=null;
  if(who&&w&&t<w[2]+.03){const v=(t-w[1])/Math.max(.08,w[2]-w[1]);who.face.set({mouth:.16+.5*abs(sin(v*PI*Math.max(1,Math.round(w[0].length/3.5))))})}
  st.draw({flash:/^h\d/.test(id)&&u<.09?.35*(1-u/.09):0,black:t>END-.12?ease((t-END+.12)/.12)*.0:0,bloom:['day'].includes(st.look)?.2:.36});
  if(/^h\d$/.test(id)){if(w&&t<w[1]+.3)st.huss(t-w[1]+.03,wi,t)}else{let g=null;for(const q of CH[id])if(t>=q.t-.03)g=q;if(g&&t<g.e+.35){const y=id==='lift'||id==='note'?1590:1395;st.word(g.s,t-g.t+.03,{y,size:104,color:g.y?'#ffe02e':'#fff'})}}
 }}
