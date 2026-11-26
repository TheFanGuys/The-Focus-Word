/* Era map: shared by Empires through time and Jerusalem through the ages.
   Config on <body>: data-eras (era notes JSON), data-shapes (GeoJSON), data-sat="on" to start on satellite. */
(async()=>{
const $=id=>document.getElementById(id),cfg=document.body.dataset;
const status=$('map-status'),detail=$('place-detail'),sheet=$('place-sheet'),restore=$('sheet-restore'),shell=$('atlas-shell');
const el=(t,x,c)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n};
const wide=()=>innerWidth>=900;
function setSheet(st){sheet.dataset.state=st;restore.hidden=st!=='hidden';setTimeout(()=>{shell.style.setProperty('--sheet-peek',(st==='hidden'||wide()?0:sheet.getBoundingClientRect().height)+'px');map?.resize()},280)}
$('sheet-handle').onclick=()=>{const s=sheet.dataset.state;setSheet(s==='full'?'peek':s==='peek'?'half':'full')};$('sheet-min').onclick=()=>setSheet('hidden');restore.onclick=()=>setSheet('half');
{let t;new MutationObserver(()=>{status.classList.remove('faded');clearTimeout(t);t=setTimeout(()=>status.classList.add('faded'),4500)}).observe(status,{childList:true,characterData:true,subtree:true})}
let partLabels=[],map,ready=false,cur=0;
const [info,shapes,land,water]=await Promise.all([cfg.eras,cfg.shapes,'data/base-land.geojson?v=1','data/base-water.geojson?v=1'].map(u=>fetch(u).then(r=>r.json())));
const eras=info.eras;$('era-credit').textContent=info.credit;
const bbox=g=>{let a=[180,90,-180,-90];const walk=c=>{if(typeof c[0]==='number'){a=[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[2],c[0]),Math.max(a[3],c[1])]}else c.forEach(walk)};walk(g.coordinates);return a};
for(const [k,e] of eras.entries()){const b=el('button',null,'era-chip');b.type='button';b.style.setProperty('--era',e.color);b.append(el('strong',e.title),el('small',e.when));b.onclick=()=>show(k);$('era-strip').append(b)}
function show(k){cur=k;const e=eras[k];
  [...$('era-strip').children].forEach((b,i)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-pressed',String(i===k))});
  $('era-strip').children[k].scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
  detail.replaceChildren(el('div',e.when,'eyebrow'),el('h2',e.title),el('p',e.text));
  if(e.note)detail.append(el('p',e.note,'tour-approx'));
  if(e.refs.length){const p=el('p',null,'reference-evidence');p.append('Read in KJV: ');e.refs.forEach(([l,r],i)=>{if(i)p.append(' · ');const a=el('a',l);a.href='./#'+r;p.append(a)});detail.append(p)}
  if(info.missing)detail.append(el('p',info.missing,'walk-note'));
  if(!ready)return;
  const col=['coalesce',['get','color'],e.color];
  for(const id of ['empire-fill','empire-line'])map.setFilter(id,['==',['get','era'],e.era]);
  map.setPaintProperty('empire-fill','fill-color',col);map.setPaintProperty('empire-line','line-color',col);
  map.setPaintProperty('empire-line','line-dasharray',e.note&&/by hand|approximate/i.test(e.note)?[3,2]:[1,0]);
  const fs=shapes.features.filter(x=>x.properties.era===e.era);const b=fs.map(f=>bbox(f.geometry)).reduce((a,c)=>[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[2],c[2]),Math.max(a[3],c[3])]);
  for(const m of partLabels)m.remove();partLabels=fs.filter(f=>f.properties.label).map(f=>{const t=el('span',f.properties.name,'era-part');t.style.color=f.properties.color;return new maplibregl.Marker({element:t}).setLngLat(f.properties.label).addTo(map)});
  const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  map.fitBounds([[b[0],b[1]],[b[2],b[3]]],{padding:wide()?{top:60,left:40,bottom:40,right:440}:{top:70,left:20,right:20,bottom:Math.round(Math.min(innerHeight*.5,sheet.getBoundingClientRect().height)+10)},duration:red?0:1200,maxZoom:info.maxzoom||7.5});
}
show(0);
try{
  if(!window.maplibregl)throw Error('Map engine unavailable');
  let sat=cfg.sat==='on'&&navigator.onLine;
  map=new maplibregl.Map({container:'terrain-map',center:info.view.center,zoom:info.view.zoom,attributionControl:false,maxZoom:17,style:{version:8,
    sources:{land:{type:'geojson',data:land},water:{type:'geojson',data:water},shapes:{type:'geojson',data:shapes},
      sat:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:17},
      cities:{type:'geojson',data:{type:'FeatureCollection',features:info.cities.map(([n,id,lon,lat,side,main])=>({type:'Feature',properties:{name:n,main},geometry:{type:'Point',coordinates:[lon,lat]}}))}}},
    layers:[{id:'sea',type:'background',paint:{'background-color':'#a9c4cf'}},
      {id:'land',type:'fill',source:'land',paint:{'fill-color':'#efe6d2','fill-opacity':sat?0:1}},
      {id:'coast',type:'line',source:'land',paint:{'line-color':'#8aa3ad','line-width':0.8}},
      {id:'lakes',type:'fill',source:'water',filter:['==',['get','kind'],'lake'],paint:{'fill-color':'#a9c4cf'}},
      {id:'rivers',type:'line',source:'water',filter:['==',['get','kind'],'river'],paint:{'line-color':'#7fa6b8','line-width':1}},
      {id:'sat',type:'raster',source:'sat',layout:{visibility:sat?'visible':'none'}},
      {id:'valleys',type:'line',source:'shapes',filter:['==',['get','kind'],'valley'],paint:{'line-color':'#5f8fa3','line-width':3,'line-opacity':0.6,'line-dasharray':[1,1]}},
      {id:'empire-fill',type:'fill',source:'shapes',filter:['==',['get','era'],eras[0].era],paint:{'fill-color':eras[0].color,'fill-opacity':0.32}},
      {id:'empire-line',type:'line',source:'shapes',filter:['==',['get','era'],eras[0].era],paint:{'line-color':eras[0].color,'line-width':2}},
      {id:'city-dot',type:'circle',source:'cities',filter:['any',['==',['get','main'],1],['>=',['zoom'],info.mainzoom||5]],paint:{'circle-radius':4,'circle-color':'#1b2f38','circle-stroke-color':'#fff','circle-stroke-width':1.5}}]}});
  map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
  const start=()=>{if(ready||!(map.style&&map.style._loaded))return;ready=true;const labels=[];
    for(const [n,id,lon,lat,side,main] of info.cities){const a=el(id?'a':'span',n,'era-city');if(id)a.href='atlas.html#'+id;labels.push([main,a]);
      new maplibregl.Marker({element:a,anchor:side==='up'?'bottom':side==='left'?'right':'left',offset:side==='up'?[0,-5]:[side==='left'?-6:6,0]}).setLngLat([lon,lat]).addTo(map)}
    for(const f of shapes.features.filter(f=>f.properties.kind==='valley')){const c=f.geometry.coordinates,m=f.properties.label||c[Math.floor(c.length/2)];const t=el('span',f.properties.name,'era-valley');new maplibregl.Marker({element:t}).setLngLat(m).addTo(map)}
    const declutter=()=>{const z=map.getZoom();for(const [main,a] of labels)a.style.display=main||z>=(info.mainzoom||5)?'':'none'};map.on('zoomend',declutter);declutter();
    show(cur);status.textContent=sat?'Satellite view · tap an era below.':'Tap an era below. The base map works offline.'};
  map.on('styledata',start);map.on('load',start);
  const btn=$('sat-toggle'),paintBtn=()=>{btn.setAttribute('aria-pressed',String(sat));btn.textContent=sat?'Plain map':'Satellite'};paintBtn();
  btn.onclick=()=>{sat=!sat;map.setLayoutProperty('sat','visibility',sat?'visible':'none');map.setPaintProperty('land','fill-opacity',sat?0:1);paintBtn();if(sat&&!navigator.onLine)status.textContent='Satellite imagery needs internet.'};
  map.on('error',ev=>{if(sat&&ev.error)status.textContent='Satellite imagery could not load. Tap “Plain map” for the offline view.'});
}catch(err){status.textContent='The map could not start ('+(err.message||err)+'). The era notes below still work.'}
})();
