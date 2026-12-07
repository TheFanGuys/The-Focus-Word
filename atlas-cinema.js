/* The Focus Word · Atlas Cinema — depth-based 2.5D renderer for city reconstructions.
   One still + one depth map (white = near) -> real perspective movement (parallax with occlusion).
   Living effects from an optional effects mask (R = water, G = sky): water ripples and glints, drifting clouds,
   rising smoke, birds, light rays. Documentary shot sequences (wide -> details) with soft crossfades.
   Plain WebGL 1, no library, works offline. Only one scene animates at a time; reduced motion shows a still frame.
   Public API: AtlasCinema.supported(), .create(canvas, scene), .reducedMotion(), .pauseAll(), .moves */
(function(){
'use strict';
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform sampler2D uImg,uDep,uFx;
uniform vec2 uCover,uSun;uniform float uTime,uGlow,uHaze,uFocus,uMix,uHasFx,uWater,uClouds,uRays,uBirds;uniform vec3 uHazeCol;
uniform vec4 uA,uB;
uniform vec2 uOA,uOB;
uniform vec4 uSmoke[4];uniform vec2 uBirdY;
varying vec2 v;
float dep(vec2 q){return texture2D(uDep,q).r;}
float h21(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(q);q=q*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec2 warp(vec2 uv,float h,vec4 S,vec2 O){vec2 c=S.xy;return c+(uv-c)/(1.+S.w*(h-uFocus))+O*(h-uFocus);}
vec3 shot(vec4 S,vec2 O){
 vec2 uv=S.xy+(v-vec2(.5))*uCover/S.z;
 vec2 hit=warp(uv,0.,S,O);
 const int N=40;
 for(int i=0;i<=N;i++){float h=1.-float(i)/float(N);vec2 q=warp(uv,h,S,O);if(dep(q)>=h){
   float lo=h,hi=h+1./float(N);for(int j=0;j<5;j++){float m=(lo+hi)*.5;if(dep(warp(uv,m,S,O))>=m)lo=m;else hi=m;}
   hit=warp(uv,lo,S,O);break;}}
 hit=clamp(hit,vec2(.001),vec2(.999));
 float t=uTime;
 vec3 fx=uHasFx>.5?texture2D(uFx,hit).rgb:vec3(0.);
 float d=dep(hit);
 vec2 sp=hit;
 if(fx.r>.01){float k=uWater*fx.r*(.35+.65*d);
  vec2 w=vec2(noise(vec2(hit.x*18.,hit.y*90.-t*.9))-.5,noise(vec2(hit.x*26.+t*.3,hit.y*120.+t*1.4))-.5);
  sp=hit+w*vec2(.6,1.)*k;}
 if(fx.g>.01)sp.x+=fx.g*.006*sin(t*.05);
 vec3 col=texture2D(uImg,clamp(sp,vec2(.001),vec2(.999))).rgb;
 if(fx.r>.01){float lum=dot(col,vec3(.3,.59,.11));float gl=pow(noise(vec2(hit.x*34.-t*.45,hit.y*320.+t*.35)),12.)*fx.r*smoothstep(.25,.7,lum);col+=gl*.55*vec3(1.,.92,.8);}
 if(fx.g>.01&&uClouds>0.){float c=fbm(hit*vec2(4.,11.)+vec2(t*.012,0.))*fbm(hit*vec2(9.,22.)-vec2(t*.02,0.));
  c=smoothstep(.12,.32,c)*fx.g*uClouds;col=mix(col,min(vec3(1.),col*1.18+.06),c);}
 for(int i=0;i<4;i++){vec4 s=uSmoke[i];if(s.z>0.){vec2 p=(hit-s.xy)/s.z;
  if(p.y<.15&&p.y>-1.6){float up=-p.y;float drift=.25*up*up+(noise(vec2(up*3.-t*.35,float(i)*7.))-.5)*.5*up;
   float wdt=.1+.22*up;float m=exp(-pow((p.x-drift)/wdt,2.))*smoothstep(-.15,.08,up)*smoothstep(1.6,.4,up);
   float n=noise(vec2(p.x*4.,up*5.-t*.9))*.6+noise(vec2(p.x*9.,up*11.-t*1.6))*.4;
   col=mix(col,vec3(.86,.84,.80),clamp(m*n*s.w,0.,.55));}}}
 float drift=noise(hit*vec2(3.,6.)+vec2(t*.035,t*.011))*.6+noise(hit*vec2(9.,14.)-vec2(t*.05,0.))*.4;
 col=mix(col,uHazeCol,clamp(uHaze*pow(1.-d,1.6)*(.55+.45*drift),0.,.85));
 return col;}
void main(){
 vec3 col=shot(uA,uOA);
 if(uMix>.001)col=mix(col,shot(uB,uOB),uMix);
 float t=uTime;
 if(uRays>0.){vec2 dv=v-uSun;float ang=atan(dv.y,dv.x);float r=noise(vec2(ang*14.,t*.06))*noise(vec2(ang*31.,-t*.04));
  col+=uRays*r*pow(max(0.,1.-length(dv)*.9),2.)*vec3(1.,.85,.6);}
 for(int i=0;i<5;i++){if(float(i)<uBirds){float fi=float(i);float sp=.018+.012*h21(vec2(fi,3.));
  float x=fract(h21(vec2(fi,1.))+t*sp)*1.5-.25;float y=mix(uBirdY.x,uBirdY.y,h21(vec2(fi,2.)))+.012*sin(t*.7+fi*2.);
  vec2 q=(v-vec2(x,y))*vec2(1.,uCover.x/uCover.y*.9);float s=.0045+.002*h21(vec2(fi,4.));
  float flap=.6*sin(t*(6.+fi)+fi*3.);float ax=abs(q.x)/s,ay=q.y/s;float wing=abs(ay+(flap+.15)*ax-.28*ax*ax);
  float m=smoothstep(.32,.08,wing)*smoothstep(1.5,1.1,ax);col=mix(col,vec3(.12,.11,.1),m*.75);}}
 float g=uGlow*pow(max(0.,1.-distance(v,uSun)*1.25),3.)*(.85+.15*sin(t*.4));col+=g*vec3(1.,.86,.62);
 vec2 vc=v-.5;col*=1.-.32*dot(vc,vc)*2.2;
 col+=(h21(v*917.+uTime)-.5)*.018;
 gl_FragColor=vec4(col,1.);
}`;
const MOVES={
 'push-in':t=>({x:-.6+1.2*t,y:.2-.4*t,dolly:.005+.03*t}),
 'orbit':t=>({x:Math.sin(t*Math.PI*2),y:.35*Math.cos(t*Math.PI*2),dolly:.03}),
 'crane-up':t=>({x:.1*Math.sin(t*Math.PI),y:1-2*t,dolly:.02+.04*t}),
 'pan-left':t=>({x:1-2*t,y:.12*Math.sin(t*Math.PI),dolly:.025}),
 'pan-right':t=>({x:-1+2*t,y:.12*Math.sin(t*Math.PI),dolly:.025})
};
const all=new Set();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let glOK=null;
function supported(){if(glOK!==null)return glOK;try{const c=document.createElement('canvas');glOK=!!(c.getContext('webgl')||c.getContext('experimental-webgl'))}catch{glOK=false}return glOK}
function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.decoding='async';i.onload=()=>res(i);i.onerror=()=>rej(Error('Image failed: '+src));i.src=src})}
function hexRGB(h){const n=parseInt((h||'#b8b0a0').slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
function prepDepth(img,gamma,blur){const s=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight));const w=Math.max(2,Math.round(img.naturalWidth*s)),h=Math.max(2,Math.round(img.naturalHeight*s));
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,w,h);const id=x.getImageData(0,0,w,h),a=id.data;
 const v=new Float32Array(w*h);for(let i=0;i<w*h;i++)v[i]=Math.pow(a[i*4]/255,gamma);
 const r=Math.max(0,Math.round(blur||0));let o=v;if(r){const t=new Float32Array(w*h);o=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){let s2=0,n=0;for(let k=-r;k<=r;k++){const xx=Math.min(w-1,Math.max(0,X+k));s2+=v[y*w+xx];n++}t[y*w+X]=s2/n}
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){let s2=0,n=0;for(let k=-r;k<=r;k++){const yy=Math.min(h-1,Math.max(0,y+k));s2+=t[yy*w+X];n++}o[y*w+X]=Math.max(v[y*w+X]*.35+s2/n*.65,s2/n)}}
 for(let i=0;i<w*h;i++){const q=Math.round(Math.min(1,o[i])*255);a[i*4]=a[i*4+1]=a[i*4+2]=q;a[i*4+3]=255}x.putImageData(id,0,0);return {canvas:c,w,h,vals:o}}
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function tex(gl,unit,source){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);return t}
function fitImage(img,limit){const m=Math.max(img.naturalWidth,img.naturalHeight);if(m<=limit)return img;const s=limit/m,c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c}
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const lerp=(a,b,t)=>a+(b-a)*t;

async function create(canvas,scene){
 const cam=Object.assign({move:'push-in',strength:.032,focus:.6,seconds:14,gamma:1.15,blur:0,haze:.28,hazeColor:'#c9c2b3',glow:.12,sun:[.72,.18]},scene.camera||{});
 const fx=scene.fx||{};
 // sequence mode (full screen) plays the documentary shots; otherwise one gentle ping-pong move (place cards)
 const seqShots=(scene.sequence&&cam.shots&&cam.shots.length)?cam.shots:null;
 const shots=seqShots||[{c:[.5,.5],z:[1,1],move:cam.move,s:cam.seconds,pingpong:true}];
 const XF=1.4;
 const st={playing:false,t0:0,elapsed:0,raf:0,dead:false,scale:1,slow:0,frames:0,listeners:[],shot:-1,shotListeners:[]};
 if(!supported())throw Error('WebGL unavailable');
 const loads=[loadImg(scene.still),loadImg(scene.depth)];if(fx.mask)loads.push(loadImg(fx.mask).catch(()=>null));
 const [img,dimg,fimg]=await Promise.all(loads);
 const D=prepDepth(dimg,cam.gamma,cam.blur);
 const gl=canvas.getContext('webgl',{antialias:false,alpha:false,premultipliedAlpha:false,preserveDrawingBuffer:!!scene.preserve,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL unavailable');
 const pr=gl.createProgram();gl.attachShader(pr,shader(gl,gl.VERTEX_SHADER,VS));gl.attachShader(pr,shader(gl,gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const maxT=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),4096);
 tex(gl,0,fitImage(img,maxT));tex(gl,1,D.canvas);
 if(fimg)tex(gl,2,fimg);else{const c=document.createElement('canvas');c.width=c.height=2;tex(gl,2,c)}
 const U=n=>gl.getUniformLocation(pr,n);
 gl.uniform1i(U('uImg'),0);gl.uniform1i(U('uDep'),1);gl.uniform1i(U('uFx'),2);
 gl.uniform1f(U('uFocus'),cam.focus);gl.uniform1f(U('uHaze'),cam.haze);gl.uniform1f(U('uGlow'),cam.glow);gl.uniform3fv(U('uHazeCol'),hexRGB(cam.hazeColor));gl.uniform2fv(U('uSun'),cam.sun);
 gl.uniform1f(U('uHasFx'),fimg?1:0);gl.uniform1f(U('uWater'),fx.water!=null?fx.water:.006);gl.uniform1f(U('uClouds'),fx.clouds||0);gl.uniform1f(U('uRays'),fx.rays||0);
 gl.uniform1f(U('uBirds'),(fx.birds&&fx.birds.n)||0);gl.uniform2fv(U('uBirdY'),(fx.birds&&fx.birds.y)||[.05,.15]);
 const sm=new Float32Array(16);(fx.smoke||[]).slice(0,4).forEach((s,i)=>{sm[i*4]=s[0];sm[i*4+1]=s[1];sm[i*4+2]=s[2]||.05;sm[i*4+3]=s[3]!=null?s[3]:1});gl.uniform4fv(U('uSmoke[0]'),sm);
 const uA=U('uA'),uB=U('uB'),uOA=U('uOA'),uOB=U('uOB'),uMix=U('uMix'),uTime=U('uTime'),uCov=U('uCover');
 const aspect=img.naturalWidth/img.naturalHeight;let cover=[1,1];
 function size(){const dpr=Math.min(devicePixelRatio||1,2);const w=canvas.clientWidth||canvas.width,h=canvas.clientHeight||canvas.height;let sc=dpr*st.scale;const cap=1.7e6;if(w*h*sc*sc>cap)sc=Math.sqrt(cap/(w*h));
  const W=Math.max(2,Math.round(w*sc)),H=Math.max(2,Math.round(h*sc));if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}gl.viewport(0,0,W,H);
  const va=w/h;cover=scene.fit==='contain'?(va>aspect?[va/aspect,1]:[1,aspect/va]):(va>aspect?[1,aspect/va]:[va/aspect,1]);gl.uniform2fv(uCov,cover)}
 const total=shots.reduce((a,s)=>a+(s.s||10),0);
 function shotParams(i,u){const s=shots[i],L=s.s||10;let t;if(s.pingpong){const ph=(u%(2*L))/L;t=ease(ph<=1?ph:2-ph)}else t=ease(Math.min(1,Math.max(0,u/L)));
  const m=(MOVES[s.move||cam.move]||MOVES['push-in'])(t);const str=(s.strength!=null?s.strength:cam.strength);
  const z0=(s.z||[1,1])[0],z1=(s.z||[1,1])[1],zr=lerp(z0,z1,t);const zoom=zr*(1.04+str*.9);
  const c0=s.c||[.5,.5],c1=s.c2||c0;let cx=lerp(c0[0],c1[0],t),cy=lerp(c0[1],c1[1],t);
  const hx=cover[0]/(2*zoom)+.012,hy=cover[1]/(2*zoom)+.012;cx=Math.min(1-hx,Math.max(hx,cx));cy=Math.min(1-hy,Math.max(hy,cy));
  const k=1/Math.max(1,zr);
  return {cx,cy,zoom,dolly:m.dolly*(str/.032),ox:m.x*str*k,oy:m.y*str*.6*k}}
 function at(sec){if(!seqShots)return {A:shotParams(0,sec),B:null,mix:0,i:0};
  let T=((sec%total)+total)%total,i=0;while(T>=(shots[i].s||10)&&i<shots.length-1){T-=(shots[i].s||10);i++}
  const L=shots[i].s||10,A=shotParams(i,T);let B=null,mix=0;
  if(T>L-XF){const j=(i+1)%shots.length;B=shotParams(j,0);mix=ease((T-(L-XF))/XF)}
  return {A,B,mix,i}}
 let cur=at(0);
 function setU(locS,locO,p){gl.uniform4f(locS,p.cx,p.cy,p.zoom,p.dolly);gl.uniform2f(locO,p.ox,p.oy)}
 function draw(sec){if(st.dead)return;size();cur=at(sec);setU(uA,uOA,cur.A);setU(uB,uOB,cur.B||cur.A);gl.uniform1f(uMix,cur.mix);gl.uniform1f(uTime,sec);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);const si=cur.mix>.5?(cur.i+1)%shots.length:cur.i;if(si!==st.shot){st.shot=si;for(const f of st.shotListeners)f(si,shots[si])}for(const f of st.listeners)f(sec)}
 function depthAt(x,y){const X=Math.min(D.w-1,Math.max(0,Math.round(x*(D.w-1)))),Y=Math.min(D.h-1,Math.max(0,Math.round(y*(D.h-1))));return D.vals[Y*D.w+X]}
 function project(x,y){const P=cur.mix>.5&&cur.B?cur.B:cur.A;const h=depthAt(x,y);const px=x-P.ox*(h-cam.focus),py=y-P.oy*(h-cam.focus);const k=1+P.dolly*(h-cam.focus);
  const ux=P.cx+(px-P.cx)*k,uy=P.cy+(py-P.cy)*k;return {x:.5+(ux-P.cx)*P.zoom/cover[0],y:.5+(uy-P.cy)*P.zoom/cover[1],depth:h}}
 function loop(now){if(!st.playing||st.dead)return;const sec=st.elapsed+(now-st.t0)/1000;const t1=performance.now();draw(sec);
  st.frames++;const dt=performance.now()-t1;st.slow=st.slow*.9+dt*.1;if(st.frames%45===0&&st.slow>22&&st.scale>.5){st.scale*=.82}
  st.raf=requestAnimationFrame(loop)}
 const api={
  get playing(){return st.playing},
  play(){if(st.dead||st.playing)return;for(const o of all)if(o!==api)o.pause();st.playing=true;st.t0=performance.now();st.raf=requestAnimationFrame(loop)},
  pause(){if(!st.playing)return;st.elapsed+=(performance.now()-st.t0)/1000;st.playing=false;cancelAnimationFrame(st.raf)},
  frame(sec){draw(sec==null?st.elapsed:sec)},
  project,onFrame(f){st.listeners.push(f)},onShot(f){st.shotListeners.push(f)},
  get quality(){return st.scale},get duration(){return seqShots?total:2*cam.seconds},shots,
  destroy(){st.dead=true;api.pause();all.delete(api);io&&io.disconnect();try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{}}
 };
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();api.destroy();canvas.dispatchEvent(new CustomEvent('cinema-lost'))});
 const io='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es)if(!e.isIntersecting)api.pause()}):null;io&&io.observe(canvas);
 all.add(api);draw(0);return api}
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const o of all)o.pause()});
window.AtlasCinema={supported,create,reducedMotion:()=>reduce.matches,pauseAll(){for(const o of all)o.pause()},moves:Object.keys(MOVES)};
})();
