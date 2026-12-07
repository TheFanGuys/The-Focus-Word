/* The Focus Word · Atlas city reconstructions: place-card media, map-to-city flight, full-screen cinematic viewer.
   Reads data/atlas-media.json. Live site shows only periods with review "approved"; atlas.html?preview=1 also shows
   "pending" and "standin" periods with a PREVIEW label. Uses AtlasCinema (atlas-cinema.js); falls back to the still image. */
(function(){
'use strict';
const PREVIEW=/[?&]preview=1\b/.test(location.search);
let media=null,loading=null;
const byPlace={};
function load(){if(media)return Promise.resolve(media);if(loading)return loading;loading=fetch('data/atlas-media.json?v=1').then(r=>r.ok?r.json():null).then(j=>{media=j||{cities:{}};for(const [id,c] of Object.entries(media.cities||{})){c.id=id;byPlace[c.place]=c}return media}).catch(()=>{media={cities:{}};return media});return loading}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
// a period's playable files: approved -> its own; preview mode -> pending own files, else stand-in
function files(p){if(p.review==='approved')return {still:p.still,depth:p.depth,preview:false};if(!PREVIEW)return null;if(p.review==='pending')return {still:p.still,depth:p.depth,preview:'Preview · not yet reviewed'};if(p.standin)return {still:p.standin.still,depth:p.standin.depth,preview:'Stand-in test art · '+p.standin.note};return null}
function periods(city){return (city.periods||[]).filter(files)}
const motionKey='scripture-atlas-cinema-motion';
function motionWanted(){try{const v=localStorage.getItem(motionKey);if(v)return v==='on'}catch{}return !(window.AtlasCinema&&AtlasCinema.reducedMotion())}
function setMotion(on){try{localStorage.setItem(motionKey,on?'on':'off')}catch{}}

/* ---------- a scene: canvas renderer or still-image fallback ---------- */
async function mountScene(box,city,period,opts){
 box.replaceChildren();const f=files(period);
 const still=el('img','cin-still');still.alt='Illustrative reconstruction of '+city.name+', '+period.label;still.src=f.still;still.decoding='async';
 box.append(still);
 let scene=null;
 if(window.AtlasCinema&&AtlasCinema.supported()){
  const c=el('canvas','cin-canvas');c.setAttribute('role','img');c.setAttribute('aria-label',still.alt+' with slow camera movement');box.append(c);
  try{scene=await AtlasCinema.create(c,{still:f.still,depth:f.depth,camera:period.camera,fit:opts.fit});still.classList.add('under');
   c.addEventListener('cinema-lost',()=>{c.remove();still.classList.remove('under')});
   if(opts.autoplay&&motionWanted())scene.play()}
  catch(e){c.remove();scene=null}
 }
 const lab=media.label||'AI-assisted reconstruction · illustrative';const badge=el('span','cin-badge',!f.preview?lab:period.review==='pending'?'Preview · not yet reviewed · '+lab:'Stand-in test art · not a reconstruction');box.append(badge);
 if(f.preview&&period.review!=='pending'&&period.standin&&opts.note!==false){const n=el('p','cin-note cin-standin',period.standin.note);(box.closest('.cin-card')||box.parentNode).insertBefore(n,box.nextSibling)}
 return scene}

/* ---------- hotspots: buttons that follow the parallax ---------- */
function hotspots(layer,scene,period,onPick){layer.replaceChildren();const hs=period.hotspots||[];if(!hs.length)return;
 const btns=hs.map(h=>{const b=el('button','cin-hot');b.type='button';b.setAttribute('aria-label',h.label);b.innerHTML='<span></span>';b.title=h.label;b.onclick=e=>{e.stopPropagation();onPick(h)};layer.append(b);return [h,b]});
 const place=()=>{for(const [h,b] of btns){const p=scene?scene.project(h.x,h.y):{x:h.x,y:h.y};b.style.left=(p.x*100)+'%';b.style.top=(p.y*100)+'%'}};
 place();scene&&scene.onFrame(place)}

/* ---------- the place-card block ---------- */
let inline=null;
async function attach(detail,place,ctx){
 if(inline){inline.destroy();inline=null}
 await load();const city=byPlace[place.id];if(!city)return;const ps=periods(city);
 const sec=el('section','cin-card');sec.setAttribute('aria-label','City reconstruction');
 if(!ps.length){ // research under way: say so, no media
  const waiting=(city.periods||[]).length;if(!waiting)return;
  sec.append(el('h3',null,'City reconstruction'),el('p','cin-note','A documentary-style reconstruction of '+city.name+' ('+city.periods.map(p=>p.label).join(', ')+') is in preparation. It will be labelled as an AI-assisted illustration and list what is documented and what is inferred.'));
  insert(detail,sec);return}
 let period=ps[0];
 const head=el('div','cin-head');head.append(el('h3',null,'City reconstruction'));
 const chips=el('div','cin-chips');
 const box=el('div','cin-box');box.tabIndex=0;box.setAttribute('aria-label','Open full-screen reconstruction');
 const hot=el('div','cin-hotlayer');
 const btns=el('div','cin-btns');
 const enter=el('button','atlas-fab cin-enter','▶ Enter '+city.name);enter.type='button';
 const full=el('button','atlas-fab','⤢ Full screen');full.type='button';
 const mot=el('button','atlas-fab');mot.type='button';
 const info=el('details','cin-info');
 btns.append(enter,full,mot);
 sec.append(head,chips,box,btns,info);insert(detail,sec);
 let scene=null;
 function syncMot(){mot.textContent=motionWanted()?'❚❚ Still image':'▶ Motion';mot.setAttribute('aria-pressed',String(motionWanted()))}
 async function show(p){period=p;chips.replaceChildren(...(ps.length>1?ps.map(q=>{const b=el('button','pill'+(q===p?' on':''),q.label);b.type='button';b.onclick=()=>show(q);return b}):[]));
  if(scene){scene.destroy();scene=null}
  scene=await mountScene(box,city,p,{autoplay:true});box.append(hot);hotspots(hot,scene,p,h=>openViewer(city,p,ctx,h));renderInfo(info,city,p);syncMot();inline={destroy(){scene&&scene.destroy();scene=null}}}
 mot.onclick=()=>{setMotion(!motionWanted());syncMot();if(scene){motionWanted()?scene.play():(scene.pause(),scene.frame(0))}};
 full.onclick=()=>{scene&&scene.pause();openViewer(city,period,ctx)};
 box.onclick=full.onclick;box.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();full.onclick()}};
 enter.onclick=()=>{scene&&scene.pause();flyInto(city,place,period,ctx)};
 await show(period);
}
function insert(detail,sec){const h=detail.querySelector('h2');const after=h&&h.nextElementSibling&&h.nextElementSibling.nextElementSibling;(after?after.after(sec):detail.append(sec))}
function renderInfo(info,city,p){info.replaceChildren();const s=el('summary',null,'What is documented, and what is inferred');info.append(s);
 const ul=el('ul','cin-doc');for(const d of p.documented||[]){const li=el('li');li.append('Documented: '+d.item+' ');if(d.source){const a=el('a',null,'source ↗');a.href=d.source;a.target='_blank';a.rel='noopener noreferrer';li.append(a)}ul.append(li)}
 for(const d of p.inferred||[])ul.append(el('li','inf','Inferred: '+d));
 info.append(ul,el('p','cin-note','Made with: '+(p.method||[]).join(' · ')+'. An illustration for study, not a photograph or an archaeological finding.'))}

/* ---------- map-to-city flight ---------- */
function flyInto(city,place,period,ctx){
 const map=ctx&&ctx.map&&ctx.map();const still=!motionWanted();
 if(!map||still||!navigator.onLine){openViewer(city,period,ctx);return}
 const veil=el('div','cin-veil');document.body.append(veil);
 const fly=city.fly||{};let done=false;
 const finish=()=>{if(done)return;done=true;veil.classList.add('on');setTimeout(()=>{openViewer(city,period,ctx,null,veil)},650)};
 map.once('moveend',finish);setTimeout(finish,5200);
 map.flyTo({center:[place.lon,place.lat],zoom:fly.zoom||14.5,pitch:fly.pitch||72,bearing:(fly.bearing!=null?fly.bearing:map.getBearing()+60),duration:3600,curve:1.5,essential:true})}

/* ---------- full-screen cinematic viewer ---------- */
let viewer=null;
async function openViewer(city,period,ctx,hot,veil){
 closeViewer();const ps=periods(city);const prevFocus=document.activeElement;
 const v=el('div','cin-viewer');v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label',city.name+' reconstruction');
 const stage=el('div','cin-stage');const layer=el('div','cin-hotlayer');
 const top=el('div','cin-top');const title=el('div','cin-title');const close=el('button','cin-x','×');close.type='button';close.setAttribute('aria-label','Close');top.append(title,close);
 const bar=el('div','cin-bar');const chips=el('div','cin-chips');const play=el('button','pill');play.type='button';const hs=el('button','pill','Points of interest');hs.type='button';const inf=el('button','pill','Documented / inferred');inf.type='button';
 const cmp=el('label','cin-cmp');const range=el('input');range.type='range';range.min=0;range.max=100;range.value=100;range.setAttribute('aria-label','Then and now comparison');cmp.append(el('span',null,'Then'),range,el('span',null,'Now'));
 bar.append(chips,play,hs,inf,cmp);
 const note=el('div','cin-pop');note.hidden=true;
 const panel=el('details','cin-panel');panel.hidden=true;
 v.append(stage,top,bar,note,panel);document.body.append(v);document.body.classList.add('cin-open');
 let scene=null,showHot=true,cur=period;
 const nowImg=el('img','cin-now');
 async function show(p){cur=p;title.innerHTML='';title.append(el('strong',null,city.name),' · '+p.label+(p.title?' · '+p.title:''));
  chips.replaceChildren(...(ps.length>1?ps.map(q=>{const b=el('button','pill'+(q===p?' on':''),q.label);b.type='button';b.onclick=()=>show(q);return b}):[]));
  if(scene){scene.destroy();scene=null}
  const portrait=innerHeight>innerWidth*1.15;stage.classList.toggle('portrait',portrait);scene=await mountScene(stage,city,p,{autoplay:true,note:false,fit:portrait?'contain':'cover'});stage.append(layer);
  // Then and Now: shown when the city has a licensed modern image
  const now=city.now;cmp.hidden=!now;if(now){nowImg.src=now.image;nowImg.alt=city.name+' today';stage.append(nowImg);range.oninput=()=>{nowImg.style.clipPath='inset(0 0 0 '+range.value+'%)'};range.oninput()}
  stage.querySelector('.cin-hint')?.remove();if(portrait)stage.append(el('p','cin-hint','Turn your phone sideways for the widest view'));
  hotspots(layer,scene,p,pick);layer.hidden=!showHot;hs.hidden=!(p.hotspots||[]).length;
  renderInfo(panel,city,p);syncPlay()}
 function pick(h){note.hidden=false;note.replaceChildren(el('strong',null,h.label),el('p',null,h.note||''),el('small',null,(h.kind==='documented'?'Documented':'Inferred')+(h.ref?' · '+h.ref:'')));if(h.source){const a=el('a',null,'Source ↗');a.href=h.source;a.target='_blank';a.rel='noopener noreferrer';note.append(' ',a)}const x=el('button','cin-x','×');x.type='button';x.setAttribute('aria-label','Close note');x.onclick=()=>{note.hidden=true};note.prepend(x)}
 function syncPlay(){play.textContent=scene&&scene.playing?'❚❚ Pause':'▶ Play'}
 play.onclick=()=>{if(!scene)return;scene.playing?scene.pause():scene.play();setMotion(scene.playing);syncPlay()};
 hs.onclick=()=>{showHot=!showHot;layer.hidden=!showHot;hs.classList.toggle('on',showHot)};hs.classList.add('on');
 inf.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden)panel.open=true};
 close.onclick=closeViewer;v.addEventListener('keydown',e=>{if(e.key==='Escape')closeViewer()});
 viewer={el:v,destroy(){scene&&scene.destroy();scene=null},prevFocus};
 await show(cur);close.focus();
 if(veil){veil.classList.add('out');setTimeout(()=>veil.remove(),900)}
 if(hot)pick(hot)}
function closeViewer(){if(!viewer)return;viewer.destroy();viewer.el.remove();document.body.classList.remove('cin-open');try{viewer.prevFocus&&viewer.prevFocus.focus()}catch{}viewer=null;for(const v of document.querySelectorAll('.cin-veil'))v.remove()}
window.AtlasCity={attach,load,openViewer,closeViewer,preview:PREVIEW};
})();
