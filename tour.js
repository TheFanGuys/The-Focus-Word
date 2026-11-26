/* Guided Bible map tours: numbered stops, route line, KJV passage per stop, Play flyover. Data: data/tours.json */
(async()=>{
const $=id=>document.getElementById(id);
const status=$('map-status'),detail=$('place-detail'),sheet=$('place-sheet'),restore=$('sheet-restore'),shell=$('atlas-shell');
const params=new URLSearchParams(location.search),key=params.get('t')||'churches';
let tour,stops,i=0,map,markers=[],playing=false,timer=null;
const books=await fetch('data/books.json').then(r=>r.json()).catch(()=>[]);
const cache={};
async function chapter(b){return cache[b]||=fetch(`data/${String(b).padStart(2,'0')}.json`).then(r=>r.json())}
async function passage(ref){ // "66.2.1-7" or "44.27.39-28.10"
  const m=ref.match(/^(\d+)\.(\d+)\.(\d+)(?:-(?:(\d+)\.)?(\d+))?$/);if(!m)return [];const b=+m[1],c1=+m[2],v1=+m[3],c2=m[4]?+m[4]:c1,v2=m[5]?+m[5]:v1;
  const data=await chapter(b);const out=[];for(let c=c1;c<=c2;c++){const vs=data[c-1]||[];const a=c===c1?v1:1,z=c===c2?v2:vs.length;for(let v=a;v<=z;v++)if(vs[v-1])out.push([c,v,vs[v-1]])}return out}
// sheet
const wide=()=>innerWidth>=900;
function setSheet(st){sheet.dataset.state=st;restore.hidden=st!=='hidden';setTimeout(()=>{shell.style.setProperty('--sheet-peek',(st==='hidden'||wide()?0:sheet.getBoundingClientRect().height)+'px');map?.resize()},280)}
$('sheet-handle').onclick=()=>{const s=sheet.dataset.state;setSheet(s==='full'?'peek':s==='peek'?'half':'full')};
$('sheet-min').onclick=()=>setSheet('hidden');restore.onclick=()=>setSheet('half');
{let y0=null;const bar=sheet.querySelector('.atlas-sheet-bar');bar.addEventListener('touchstart',e=>{y0=e.touches[0].clientY},{passive:true});bar.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;const order=['peek','half','full'];const k=order.indexOf(sheet.dataset.state);if(dy<-35)setSheet(order[Math.min(2,k+1)]);else if(dy>35)setSheet(k<=0?'hidden':order[k-1])})}
{let t;new MutationObserver(()=>{status.classList.remove('faded');clearTimeout(t);t=setTimeout(()=>status.classList.add('faded'),4500)}).observe(status,{childList:true,characterData:true,subtree:true})}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
async function show(n,fly=true){
  i=Math.max(0,Math.min(stops.length-1,n));const s=stops[i];
  $('tour-count').textContent=`Stop ${i+1} of ${stops.length}`;$('tour-prev').disabled=i===0;$('tour-next').disabled=i===stops.length-1;
  detail.replaceChildren();
  if(i===0){detail.append(el('div',tour.title,'eyebrow'),el('p',tour.intro,'tour-intro'))}else detail.append(el('div',tour.title,'eyebrow'));
  const h=el('h2',`${i+1}. ${s.name}`);detail.append(h);
  if(s.approx)detail.append(el('p','Location approximate'+(s.waypoint?' · a point along the route':''),'tour-approx'));
  detail.append(el('p',s.note));
  const refp=el('p',null,'reference-evidence');const a=el('a',s.label+' (KJV) →');a.href='./#'+s.ref.split('-')[0];refp.append(a);detail.append(refp);
  const box=el('div',null,'tour-kjv');detail.append(box);
  try{for(const [c,v,t] of await passage(s.ref)){const p=el('p');const sup=el('sup',`${c}:${v}`);p.append(sup,' '+t);box.append(p)}}catch{box.append(el('p','KJV text unavailable offline until the Bible download finishes.'))}
  if(s.place){const pa=el('p');const l=el('a','Open this place in the Place Atlas →');l.href='atlas.html#'+s.place;pa.append(l);detail.append(pa)}
  detail.scrollTop=0;
  for(const [k,m] of markers.entries())m.classList.toggle('selected',k===i);
  if(map&&fly){const red=matchMedia('(prefers-reduced-motion: reduce)').matches;map.flyTo({center:s.at,zoom:tour.zoom,pitch:tour.pitch,bearing:(i%2?1:-1)*20,duration:red?0:3500,essential:true,padding:wide()?{right:400}:{bottom:Math.min(innerHeight*.45,sheet.getBoundingClientRect().height)}})}
}
$('tour-prev').onclick=()=>{stop();show(i-1)};$('tour-next').onclick=()=>{stop();show(i+1)};
function stop(){playing=false;clearTimeout(timer);$('tour-play').textContent='▶ Play tour';$('tour-play').setAttribute('aria-pressed','false')}
$('tour-play').onclick=()=>{if(playing){stop();return}playing=true;$('tour-play').textContent='❚❚ Pause';$('tour-play').setAttribute('aria-pressed','true');if(sheet.dataset.state==='full'||sheet.dataset.state==='hidden')setSheet('peek');const step=()=>{if(!playing)return;show(i).then(()=>{timer=setTimeout(()=>{if(!playing)return;if(i>=stops.length-1){stop();return}i++;step()},7000)})};step()};
try{
  const all=await fetch('data/tours.json?v=1').then(r=>r.json());tour=all[key]||all.churches;stops=tour.stops;document.title=tour.title+' — Scripture Atlas';
  await show(0,false);
  if(!window.maplibregl)throw Error('Map engine unavailable');
  const style={version:8,sources:{satellite:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:14,attribution:'EOxCloudless by EOX IT Services GmbH (modified Copernicus Sentinel data 2016 & 2017), CC BY 4.0'},elevation:{type:'raster-dem',url:'https://tiles.mapterhorn.com/tilejson.json',encoding:'terrarium'}},layers:[{id:'satellite',type:'raster',source:'satellite'}],terrain:{source:'elevation',exaggeration:1.3}};
  const lons=stops.map(s=>s.at[0]),lats=stops.map(s=>s.at[1]);
  map=new maplibregl.Map({container:'terrain-map',bounds:[[Math.min(...lons),Math.min(...lats)],[Math.max(...lons),Math.max(...lats)]],fitBoundsOptions:{padding:{top:70,left:30,right:wide()?430:30,bottom:wide()?30:Math.round(innerHeight*.5)}},pitch:30,maxPitch:80,attributionControl:false,style});
  map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),'top-right');
  map.on('load',()=>{map.resize();
    map.addSource('route',{type:'geojson',data:{type:'Feature',geometry:{type:'LineString',coordinates:stops.map(s=>s.at)}}});
    map.addLayer({id:'route-casing',type:'line',source:'route',paint:{'line-color':'#fff','line-width':5,'line-opacity':.7}});
    map.addLayer({id:'route',type:'line',source:'route',paint:{'line-color':'#b5562a','line-width':3,'line-dasharray':[2,1.5]}});
    status.textContent='Tap a numbered stop, use Next, or press Play for a flyover.'});
  map.on('error',e=>{if(e.error)status.textContent='Map imagery could not load; the stops and KJV text still work.'});
  for(const [k,s] of stops.entries()){const b=el('button',String(k+1),'map-place tour-stop'+(s.waypoint?' tour-waypoint':''));b.type='button';b.title=s.name;b.setAttribute('aria-label',`Stop ${k+1}: ${s.name}`);b.onclick=()=>{stop();if(sheet.dataset.state==='hidden')setSheet('half');show(k)};new maplibregl.Marker({element:b}).setLngLat(s.at).addTo(map);markers.push(b)}
  markers[0]?.classList.add('selected');
}catch(error){status.textContent='The map could not start ('+(error.message||error)+'). The tour stops and KJV text still work below.';$('terrain-map').classList.add('tour-nomap')}
})();
