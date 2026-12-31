import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const gc={},mc={};
export const rb=(w,h,d,r=.12,seg=3)=>gc[[w,h,d,r,seg]]??=new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2.01,h/2.01,d/2.01));
export const mat=(color,o={})=>{const k=color+JSON.stringify({...o,map:o.map?.uuid});return mc[k]??=new T.MeshStandardMaterial({color,roughness:o.rough??.45,metalness:o.metal??0,emissive:o.emissive??0,emissiveIntensity:o.ei??1,map:o.map??null,transparent:!!o.transparent,opacity:o.opacity??1,side:o.side??T.FrontSide})};
export const mesh=(g,m,x=0,y=0,z=0,p=null)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;p?.add(a);return a};
export const canvasTex=(w,h,draw,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)},spring=(t,f=9,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(f*t);
// caption text of one spoken word: small letters, but I, single rank letters (S, F) and names keep capitals. st.cap(capWord(w[0],['Kael']),...)
export const capWord=(s,names=[])=>{const w=s.replace(/[.,]/g,''),b=w.replace(/[^A-Za-z']/g,'');return /^[B-Z]$/.test(b)||names.some(n=>b.toLowerCase().replace(/'s$/,'')===n.toLowerCase())?w[0].toUpperCase()+w.slice(1):w.toLowerCase().replace(/^i('|$)/,'I$1')};
