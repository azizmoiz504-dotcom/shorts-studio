// Renderer, lights, camera, grading, captions. Everything is a pure function of time.
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {clamp,lerp,ease,spring,rng} from './util.js';
export class Stage{
 constructor(W=1080,H=1920,scale=1){
  this.W=W;this.H=H;const r=this.r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(Math.round(W*scale),Math.round(H*scale));
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.outputColorSpace=T.SRGBColorSpace;
  const rw=Math.round(W*scale),rh=Math.round(H*scale);this.rt=new T.WebGLRenderTarget(rw,rh,{type:T.HalfFloatType,samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthTexture:new T.DepthTexture(rw,rh)});
  // one pass: background blur by depth (background taps only, so people stay sharp) + tone mapping
  this.pm=new T.ShaderMaterial({uniforms:{c:{value:this.rt.texture},z:{value:this.rt.depthTexture},px:{value:new T.Vector2(1/rw,1/rh)},nf:{value:new T.Vector2()},f0:{value:10},f1:{value:30},R:{value:13*scale}},depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D c,z;uniform vec2 px,nf;uniform float f0,f1,R;
    float dz(vec2 u){float d=texture2D(z,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}float co(float d){return smoothstep(f0,f1,d);}
    void main(){float k=co(dz(v));vec3 a=textureLod(c,v,0.).rgb;if(k>.03){float r=R*k,l=max(0.,log2(r*.55)),w=1.;vec3 s=a;for(int i=0;i<14;i++){float q=float(i)*2.39996,e=sqrt((float(i)+.7)/14.)*r;vec2 u=v+vec2(cos(q),sin(q))*e*px;float g=co(dz(u))+.004;s+=min(textureLod(c,u,l).rgb,vec3(6.))*g;w+=g;}a=s/w;}
     gl_FragColor=vec4(a,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`});this.q=new T.Mesh(new T.PlaneGeometry(2,2),this.pm);this.q.frustumCulled=false;this.qs=new T.Scene();this.qs.add(this.q);this.qc=new T.OrthographicCamera(-1,1,1,-1,0,1);
  this.scene=new T.Scene();this.scene.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
  this.cam=new T.PerspectiveCamera(34,W/H,.1,220);
  const k=this.key=new T.DirectionalLight(0xffffff,3);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.bias=-.0004;k.shadow.normalBias=.04;k.shadow.radius=5;this.scene.add(k,k.target);
  this.rim=new T.DirectionalLight(0x88aaff,1.5);this.fill=new T.HemisphereLight(0xbfdcff,0x8a7a5a,1);this.pt=new T.PointLight(0xffa050,0,26,1.6);this.front=new T.DirectionalLight(0xffe6d0,.8);this.scene.add(this.front,this.front.target);this.scene.add(this.rim,this.rim.target,this.fill,this.pt);
  const c=this.cv=document.createElement('canvas');c.width=W;c.height=H;document.body.prepend(c);this.g=c.getContext('2d',{willReadFrequently:false});
  this.b1=document.createElement('canvas');this.b1.width=W/8;this.b1.height=H/8;this.bg=this.b1.getContext('2d');
  this.b2=document.createElement('canvas');this.b2.width=W/8;this.b2.height=H/8;this.b2g=this.b2.getContext('2d');
  const v=this.vg=document.createElement('canvas');v.width=W/4;v.height=H/4;const q=v.getContext('2d'),gr=q.createRadialGradient(W/8,H/8,H/14,W/8,H/8,H/6.2);gr.addColorStop(0,'rgba(10,0,30,0)');gr.addColorStop(1,'rgba(10,0,30,.42)');q.fillStyle=gr;q.fillRect(0,0,W/4,H/4);
 }
 // look: day | sunset | night | hall | dark ; focus = point the shadow box is centred on
 light(look,focus=[0,2,0],size=14,o={}){
  const L={day:[0xfff0d2,2.7,[7,13,9],0x9fd0ff,1.4,0xa8d4ff,0x8a9a60,.8,.26,1.0,0xbfe4ff,40,130],
   sunset:[0xffb070,3.4,[-9,8,8],0xff7ab0,1.6,0xffc4a8,0x7a5a7a,1.0,.38,1.0,0xffb08a,36,120],
   night:[0x8fb0ff,1.6,[-6,13,8],0x6f8cff,2.6,0x4a60b8,0x34284a,.7,.13,1.0,0x1a2450,34,120],
   hall:[0xffe2b0,2.6,[5,14,9],0xc08cff,1.8,0xffd0b0,0x7a4a5a,.95,.24,1.0,0x7a4a6a,40,120],
   hall2:[0xffd9a0,2.5,[8,12,7],0x8fa4ff,1.3,0x7f93cc,0x3a2c28,1.0,.2,1.18,0x1a1822,45,150],
   night2:[0x8aa6ff,1.7,[-6,12,8],0x6a88ff,.9,0x3a4a80,0x1c1a22,1.0,.14,1.2,0x101634,45,170],
   gold2:[0xffb468,3.4,[-5,9,10],0xff9a70,1.1,0xffceaa,0x4a3a3a,.85,.22,1.0,0xcf9a78,55,220],
   attic:[0x86a4ff,.8,[-5,12,8],0x6a88ff,.7,0x4a3c50,0x20160f,1.0,.12,1.25,0x0c0a12,40,120],
   warm:[0xffc68a,2.1,[5,12,9],0xff9a60,.9,0xb08a70,0x3a2418,.9,.18,1.15,0x1c120c,40,120],
   dark:[0xaec2ff,2.2,[-4,10,9],0x5a78ff,2.4,0x303a70,0x201828,.6,.15,1.0,0x0c1030,24,90]}[look],k=this.key,f=new T.Vector3(...focus);
  k.color.set(L[0]);k.intensity=L[1]*(o.key??1);k.position.set(...(o.dir??L[2])).normalize().multiplyScalar(40).add(f);k.target.position.copy(f);const s=k.shadow.camera;s.left=s.bottom=-size;s.right=s.top=size;s.near=5;s.far=90;s.updateProjectionMatrix();
  this.rim.color.set(L[3]);this.rim.intensity=L[4]*(o.rim??1);this.rim.position.copy(f).add(new T.Vector3(-(o.dir??L[2])[0]*2,9,-14));this.rim.target.position.copy(f);
  this.fill.color.set(L[5]);this.fill.groundColor.set(L[6]);this.fill.intensity=L[7]*(o.fill??1);this.scene.environmentIntensity=L[8];this.r.toneMappingExposure=L[9]*(o.exp??1);
  this.scene.fog=new T.Fog(o.fog??L[10],L[11],L[12]);this.pt.intensity=o.pt??0;if(o.ptPos)this.pt.position.set(...o.ptPos);this.pt.color.set(o.ptCol??0xffa050);this.look=look;this.front.intensity=({day:.35,sunset:.6,night:.95,hall:.75,dark:.6,hall2:.6,night2:.55,gold2:.4,attic:.35,warm:.5}[look]??.6)*(o.front??1);
 }
 // camera with a tiny hand-held drift; shake in units; roll in radians
 view(t,p,q,fov=34,{shake=0,roll=0,drift=.05}={}){
  const n=(a,b)=>Math.sin(t*a+b)*.6+Math.sin(t*a*2.3+b*3)*.4,c=this.cam;c.fov=fov;c.updateProjectionMatrix();
  c.position.set(p[0]+n(1.1,1)*drift+n(47,2)*shake,p[1]+n(.9,4)*drift+n(53,1)*shake,p[2]);c.up.set(Math.sin(roll),Math.cos(roll),0);this.front.position.set(p[0]+1.5,p[1]+2.5,p[2]);this.front.target.position.set(...q);this.dist=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);this.blurAt=null;c.lookAt(q[0]+n(1.3,7)*drift*.6,q[1]+n(1.2,3)*drift*.6+n(61,5)*shake*.4,q[2]);
 }
 draw({bloom=.34,flash=0,black=0,sat=1.14}={}){
  const{g,W,H}=this;{const u=this.pm.uniforms,b=this.blurAt??this.dist+3.2;u.nf.value.set(this.cam.near,this.cam.far);u.f0.value=b;u.f1.value=b+15;this.r.setRenderTarget(this.rt);this.r.render(this.scene,this.cam);this.r.setRenderTarget(null);this.r.render(this.qs,this.qc)}g.globalCompositeOperation='source-over';g.globalAlpha=1;g.imageSmoothingQuality='high';g.filter=`saturate(${sat}) contrast(1.1)`;g.drawImage(this.r.domElement,0,0,W,H);g.filter='none';
  if(bloom){const w=W/8,h=H/8;this.bg.filter='brightness(.5) contrast(2.6)';this.bg.drawImage(this.cv,0,0,w,h);this.b2g.clearRect(0,0,w,h);this.b2g.filter='blur(9px)';this.b2g.drawImage(this.b1,0,0);g.globalCompositeOperation='screen';g.globalAlpha=bloom;g.drawImage(this.b2,0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  g.drawImage(this.vg,0,0,W,H);
  if(flash){g.fillStyle=`rgba(255,255,255,${flash})`;g.fillRect(0,0,W,H)}if(black){g.fillStyle=`rgba(4,2,12,${black})`;g.fillRect(0,0,W,H)}
 }
 // one word at a time: white, thick black edge, small pop
 word(txt,age,{y=1285,size=112,color='#fff'}={}){
  if(!txt)return;const g=this.g;g.save();g.font=`900 ${size}px Cap`;let w=g.measureText(txt).width,k=Math.min(1,940/w)*(age<.12?lerp(.72,1.06,ease(age/.12)):lerp(1.06,1,ease((age-.12)/.1)));
  g.translate(this.W/2,y);g.scale(k,k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='#0b0713';g.lineWidth=size*.24;g.strokeText(txt,0,6);g.strokeText(txt,0,0);g.fillStyle=color;g.fillText(txt,0,0);g.restore();
 }
 // small rounded word, exactly one at a time (style 2)
 cap(txt,age,{y=1330,size=74,color='#fff'}={}){if(!txt)return;const g=this.g,k=age<.07?lerp(.8,1,ease(age/.07)):1;g.save();g.font=`900 ${size}px Nun`;const w=g.measureText(txt).width;g.translate(this.W/2,y);g.scale(Math.min(1,900/w)*k,Math.min(1,900/w)*k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=16;g.shadowOffsetY=5;g.strokeStyle='#0a0810';g.lineWidth=size*.2;g.strokeText(txt,0,0);g.shadowColor='transparent';g.fillStyle=color;g.fillText(txt,0,0);g.restore()}
 // giant chant word
 huss(age,i,t){const g=this.g,s=i%2?1:-1,k=lerp(1.28,1,ease(age/.1))*(1+.03*Math.sin(t*50)*Math.exp(-age*6));g.save();g.translate(540+s*22,[1440,1500,1465][i%3]);g.rotate(s*.09);g.scale(k,k);g.font='900 262px Cap';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.strokeStyle='#0b0713';g.lineWidth=64;g.strokeText('HUSS!',10,16);g.strokeStyle='#fff';g.lineWidth=35;g.strokeText('HUSS!',0,0);const q=g.createLinearGradient(0,-130,0,130);q.addColorStop(0,'#ffdf3a');q.addColorStop(.52,'#ff7a1a');q.addColorStop(1,'#ff2d3d');g.fillStyle=q;g.fillText('HUSS!',0,0);g.restore()}
}
