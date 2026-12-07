/* The Focus Word · Atlas Cinema — depth-based 2.5D renderer for city reconstructions.
   One still image + one depth map (white = near) -> real perspective movement (parallax with occlusion),
   drifting haze and light. Plain WebGL 1 (no library), works offline, iPhone Safari 15+.
   Only one scene animates at a time: activating one pauses all others. Reduced motion shows a still frame.
   Public API: AtlasCinema.supported(), AtlasCinema.create(canvas, scene), AtlasCinema.reducedMotion(), AtlasCinema.pauseAll(). */
(function(){
'use strict';
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform sampler2D uImg,uDep;uniform vec2 uOff,uCover,uSun;uniform float uDolly,uFocus,uZoom,uHaze,uTime,uGlow;uniform vec3 uHazeCol;
varying vec2 v;
float dep(vec2 q){return texture2D(uDep,q).r;}
vec2 warp(vec2 uv,float h){vec2 c=vec2(.5);return c+(uv-c)/(1.+uDolly*(h-uFocus))+uOff*(h-uFocus);}
float n2(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(n2(i),n2(i+vec2(1,0)),f.x),mix(n2(i+vec2(0,1)),n2(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 uv=vec2(.5)+(v-vec2(.5))*uCover/uZoom;
 vec2 hit=warp(uv,0.);float hh=0.;float prev=1.;
 const int N=44;
 for(int i=0;i<=N;i++){float h=1.-float(i)/float(N);vec2 q=warp(uv,h);if(dep(q)>=h){
   float lo=h,hi=h+1./float(N);for(int j=0;j<5;j++){float m=(lo+hi)*.5;if(dep(warp(uv,m))>=m)lo=m;else hi=m;}
   hh=lo;hit=warp(uv,lo);break;}}
 hit=clamp(hit,vec2(.001),vec2(.999));
 vec3 col=texture2D(uImg,hit).rgb;
 vec2 e=smoothstep(vec2(-.004),vec2(.012),uv)*smoothstep(vec2(-.004),vec2(.012),1.-uv);
 float d=dep(hit);
 float drift=noise(hit*vec2(3.,6.)+vec2(uTime*.035,uTime*.011))*.6+noise(hit*vec2(9.,14.)-vec2(uTime*.05,0.))*.4;
 float fog=uHaze*pow(1.-d,1.6)*(.55+.45*drift);
 col=mix(col,uHazeCol,clamp(fog,0.,.85));
 float g=uGlow*pow(max(0.,1.-distance(v,uSun)*1.25),3.)*(.85+.15*sin(uTime*.4));
 col+=g*vec3(1.,.86,.62);
 vec2 vc=v-.5;col*=1.-.32*dot(vc,vc)*2.2;
 col+=(n2(v*917.+uTime)-.5)*.018;
 gl_FragColor=vec4(col*e.x*e.y,1.);
}`;
const MOVES={
 'push-in':t=>({x:-.6+1.2*t,y:.2-.4*t,dolly:.005+.03*t,zoom:1.05+.06*t}),
 'orbit':t=>({x:Math.sin(t*Math.PI*2),y:.35*Math.cos(t*Math.PI*2),dolly:.03,zoom:1.07}),
 'crane-up':t=>({x:.1*Math.sin(t*Math.PI),y:1-2*t,dolly:.02+.04*t,zoom:1.06+.03*t}),
 'pan-left':t=>({x:1-2*t,y:.12*Math.sin(t*Math.PI),dolly:.025,zoom:1.07}),
 'pan-right':t=>({x:-1+2*t,y:.12*Math.sin(t*Math.PI),dolly:.025,zoom:1.07})
};
const all=new Set();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let glOK=null;
function supported(){if(glOK!==null)return glOK;try{const c=document.createElement('canvas');glOK=!!(c.getContext('webgl')||c.getContext('experimental-webgl'))}catch{glOK=false}return glOK}
function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.decoding='async';i.onload=()=>res(i);i.onerror=()=>rej(Error('Image failed: '+src));i.src=src})}
function hexRGB(h){const n=parseInt((h||'#b8b0a0').slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
// depth: downsample to <=640, apply gamma + light blur (reduces tearing at edges); keep a CPU copy for hotspots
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
// Fit a still (largest side <= limit) so iPhone GPUs never get oversized textures.
function fitImage(img,limit){const m=Math.max(img.naturalWidth,img.naturalHeight);if(m<=limit)return img;const s=limit/m,c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c}

async function create(canvas,scene){
 const cam=Object.assign({move:'push-in',strength:.032,focus:.6,seconds:14,gamma:1.15,blur:0,haze:.28,hazeColor:'#c9c2b3',glow:.12,sun:[.72,.18]},scene.camera||{});
 const st={playing:false,t0:0,elapsed:0,raf:0,visible:true,dead:false,scale:1,slow:0,frames:0,lastFps:0,listeners:[]};
 if(!supported())throw Error('WebGL unavailable');
 const [img,dimg]=await Promise.all([loadImg(scene.still),loadImg(scene.depth)]);
 const D=prepDepth(dimg,cam.gamma,cam.blur);
 const gl=canvas.getContext('webgl',{antialias:false,alpha:false,premultipliedAlpha:false,preserveDrawingBuffer:!!scene.preserve,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL unavailable');
 const pr=gl.createProgram();gl.attachShader(pr,shader(gl,gl.VERTEX_SHADER,VS));gl.attachShader(pr,shader(gl,gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const maxT=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),4096);
 tex(gl,0,fitImage(img,maxT));tex(gl,1,D.canvas);
 const U={};for(const n of ['uImg','uDep','uOff','uCover','uSun','uDolly','uFocus','uZoom','uHaze','uTime','uGlow','uHazeCol'])U[n]=gl.getUniformLocation(pr,n);
 gl.uniform1i(U.uImg,0);gl.uniform1i(U.uDep,1);gl.uniform1f(U.uFocus,cam.focus);gl.uniform1f(U.uHaze,cam.haze);gl.uniform1f(U.uGlow,cam.glow);gl.uniform3fv(U.uHazeCol,hexRGB(cam.hazeColor));gl.uniform2fv(U.uSun,cam.sun);
 const aspect=img.naturalWidth/img.naturalHeight;let cover=[1,1];
 function size(){const dpr=Math.min(devicePixelRatio||1,2);const w=canvas.clientWidth||canvas.width,h=canvas.clientHeight||canvas.height;let sc=dpr*st.scale;const cap=1.7e6;if(w*h*sc*sc>cap)sc=Math.sqrt(cap/(w*h));
  const W=Math.max(2,Math.round(w*sc)),H=Math.max(2,Math.round(h*sc));if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}gl.viewport(0,0,W,H);
  const va=w/h;cover=scene.fit==='contain'?(va>aspect?[va/aspect,1]:[1,aspect/va]):(va>aspect?[1,aspect/va]:[va/aspect,1]);gl.uniform2fv(U.uCover,cover)}
 const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
 function params(sec){const L=cam.seconds;const ph=(sec%(2*L))/L;const t=cam.move==='orbit'?(sec%L)/L:ease(ph<=1?ph:2-ph);const m=(MOVES[cam.move]||MOVES['push-in'])(t);
  return {ox:m.x*cam.strength,oy:m.y*cam.strength*.6,dolly:m.dolly*(cam.strength/.032),zoom:m.zoom+cam.strength*.6}}
 let cur=params(0);
 function draw(sec){if(st.dead)return;size();cur=params(sec);gl.uniform2f(U.uOff,cur.ox,cur.oy);gl.uniform1f(U.uDolly,cur.dolly);gl.uniform1f(U.uZoom,cur.zoom);gl.uniform1f(U.uTime,sec);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);for(const f of st.listeners)f(sec)}
 // CPU twin of the shader's warp, for placing hotspots (x,y in 0..1 of the image) on screen
 function depthAt(x,y){const X=Math.min(D.w-1,Math.max(0,Math.round(x*(D.w-1)))),Y=Math.min(D.h-1,Math.max(0,Math.round(y*(D.h-1))));return D.vals[Y*D.w+X]}
 function project(x,y){const h=depthAt(x,y),c=.5;const px=x-cur.ox*(h-cam.focus),py=y-cur.oy*(h-cam.focus);const k=1+cur.dolly*(h-cam.focus);
  const ux=c+(px-c)*k,uy=c+(py-c)*k;return {x:c+(ux-c)*cur.zoom/cover[0],y:c+(uy-c)*cur.zoom/cover[1],depth:h}}
 function loop(now){if(!st.playing||st.dead)return;const sec=st.elapsed+(now-st.t0)/1000;const t1=performance.now();draw(sec);
  // adaptive quality: if frames run slow, render fewer pixels
  st.frames++;const dt=performance.now()-t1;st.slow=st.slow*.9+dt*.1;if(st.frames%45===0&&st.slow>22&&st.scale>.5){st.scale*=.82}
  st.raf=requestAnimationFrame(loop)}
 const api={
  get playing(){return st.playing},
  play(){if(st.dead||st.playing)return;for(const o of all)if(o!==api)o.pause();st.playing=true;st.t0=performance.now();st.raf=requestAnimationFrame(loop)},
  pause(){if(!st.playing)return;st.elapsed+=(performance.now()-st.t0)/1000;st.playing=false;cancelAnimationFrame(st.raf)},
  frame(sec){draw(sec==null?st.elapsed:sec)},
  project,onFrame(f){st.listeners.push(f)},
  get quality(){return st.scale},
  destroy(){st.dead=true;api.pause();all.delete(api);io&&io.disconnect();try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{}}
 };
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();api.destroy();canvas.dispatchEvent(new CustomEvent('cinema-lost'))});
 // only animate while on screen and the page is visible
 const io='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es){st.visible=e.isIntersecting;if(!st.visible)api.pause()}}):null;io&&io.observe(canvas);
 all.add(api);draw(0);return api}
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const o of all)o.pause()});
window.AtlasCinema={supported,create,reducedMotion:()=>reduce.matches,pauseAll(){for(const o of all)o.pause()},moves:Object.keys(MOVES)};
})();
