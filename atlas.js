(async()=>{
const $=id=>document.getElementById(id);
const status=$('map-status'),list=$('place-list'),detail=$('place-detail'),search=$('place-search');
let places=[],selected,map,markers=[],evidence={},articles={},nearbyPlaces={},mode="offline";
const initialRegion=[35.2,31.6];
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const readPlaceID=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch{return ""}};
const fallback=$('terrain-fallback');
// ---- Bottom sheet (peek / half / full / hidden), search panel, layers menu, fading status ----
const sheet=$('place-sheet'),restore=$('sheet-restore'),shell=$('atlas-shell'),panel=$('search-panel');
const ORDER=['peek','half','full'];const wide=()=>innerWidth>=900;
function sheetSpace(){const st=sheet.dataset.state;return st==='hidden'||wide()?0:sheet.getBoundingClientRect().height}
function setSheet(state){sheet.dataset.state=state;restore.hidden=state!=='hidden';document.body.classList.toggle('atlas-sheet-hidden',state==='hidden');$('sheet-handle').setAttribute('aria-expanded',String(state==='full'));setTimeout(()=>{shell.style.setProperty('--sheet-peek',sheetSpace()+'px');map?.resize()},280)}
function step(dir){const st=sheet.dataset.state;if(dir<0&&st==='peek'){setSheet('hidden');return}const i=Math.max(0,ORDER.indexOf(st));setSheet(ORDER[Math.max(0,Math.min(2,i+dir))])}
$('sheet-handle').onclick=()=>{const st=sheet.dataset.state;setSheet(st==='full'?'peek':st==='peek'?'half':'full')};
$('sheet-min').onclick=()=>setSheet('hidden');restore.onclick=()=>setSheet('half');
{let y0=null;const bar=sheet.querySelector('.atlas-sheet-bar');bar.addEventListener('touchstart',e=>{y0=e.touches[0].clientY},{passive:true});bar.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;if(Math.abs(dy)>35){e.preventDefault();step(dy<0?1:-1)}})}
detail.addEventListener('click',e=>{if(sheet.dataset.state==='peek'&&!e.target.closest('a,button'))setSheet('half')});
function openSearch(){panel.hidden=false;$('layers-menu').hidden=true;setTimeout(()=>search.focus(),50)}
function closeSearch(){panel.hidden=true;$('open-search').focus()}
$('open-search').onclick=openSearch;$('close-search').onclick=closeSearch;panel.addEventListener('keydown',e=>{if(e.key==='Escape')closeSearch()});
$('open-layers').onclick=()=>{const m=$('layers-menu');m.hidden=!m.hidden;$('open-layers').setAttribute('aria-expanded',String(!m.hidden))};
$('layers-menu').addEventListener('click',e=>{if(e.target.closest('button'))setTimeout(()=>{$('layers-menu').hidden=true;$('open-layers').setAttribute('aria-expanded','false')},150)});
{let t;new MutationObserver(()=>{status.classList.remove('faded');clearTimeout(t);t=setTimeout(()=>status.classList.add('faded'),4500)}).observe(status,{childList:true,characterData:true,subtree:true});t=setTimeout(()=>status.classList.add('faded'),6000)}
addEventListener('resize',()=>shell.style.setProperty('--sheet-peek',sheetSpace()+'px'));
function offlineOverview(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 800 520');svg.setAttribute('role','img');svg.setAttribute('aria-label','Schematic geographic overview of proposed biblical locations; coastline and borders are not shown');svg.style.cssText='display:block;width:100%;height:auto;background:#dce8df;border-radius:12px';
 const ns='http://www.w3.org/2000/svg';const project=p=>[Math.max(16,Math.min(784,((p.lon-12)/35)*800)),Math.max(18,Math.min(502,((43-p.lat)/21)*520))];
 for(const [label,x,y] of [['West',25,35],['East',735,35],['Mediterranean region',24,495]]){const t=document.createElementNS(ns,'text');t.setAttribute('x',x);t.setAttribute('y',y);t.setAttribute('fill','#31494a');t.setAttribute('font-size','16');t.textContent=label;svg.append(t)}
 for(const p of [...places.filter(p=>p.id!==selected?.id),...(selected?[selected]:[])]){const [x,y]=project(p),c=document.createElementNS(ns,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',p.id===selected?.id?'8':'3');c.setAttribute('fill',p.id===selected?.id?'#ba5c25':'#346368');c.setAttribute('opacity',p.id===selected?.id?'1':'.65');if(p.id===selected?.id){c.setAttribute('stroke','#fff');c.setAttribute('stroke-width','3')}svg.append(c)}
 if(selected){const [x,y]=project(selected),t=document.createElementNS(ns,'text');t.setAttribute('x',Math.min(650,x+12));t.setAttribute('y',Math.max(30,y-10));t.setAttribute('fill','#592f1c');t.setAttribute('font-size','18');t.setAttribute('font-weight','bold');t.textContent=selected.display||selected.name;svg.append(t)}
 fallback.replaceChildren(svg);const retry=document.createElement('button');retry.type='button';retry.className='atlas-fab atlas-search-fab';retry.textContent='↻ Try the satellite map again';retry.style.margin='10px 0';retry.onclick=()=>location.reload();fallback.prepend(retry);const caption=document.createElement('p');caption.textContent='Offline schematic overview · dots show proposed coordinates, not ancient roads, borders, or terrain. Use “Find a place” to open a place card with its local evidence.';fallback.append(caption);if(navigator.onLine){const a=document.createElement('a');a.href='https://cawm.lib.uiowa.edu/';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open CAWM ancient map source ↗';fallback.append(a)}
}
function displayOffline(){offlineOverview();fallback.hidden=false;$('terrain-map').hidden=true;$('reset-map').hidden=true;$('tilt-map').hidden=true;$('map-layer').hidden=true;$('ancient-map').hidden=true;$('open-layers').hidden=true;status.textContent='Offline geographic overview · place cards and passages are stored locally.'}

function articleSection(place){
 return window.AtlasArticle?.render({place,article:articles[place.id],nearby:nearbyPlaces[place.id]||[],selectNearby(id){
   const target=places.find(item=>item.id===id);if(target){if(sheet.dataset.state==='peek')setSheet('half');select(target,true,{focus:true})}
 }})||null;
}
function showDetail(place){
 selected=place;detail.replaceChildren();detail.scrollTop=0;
 const heading=document.createElement('h2');heading.id='atlas-place-heading';heading.tabIndex=-1;heading.textContent=place.display||place.name;
 const modern=document.createElement('p');modern.textContent='Proposed modern identification: '+place.modern+'.';
 const uncertainty=document.createElement('p');uncertainty.textContent=place.alternatives?`${place.alternatives} other proposed ${place.alternatives===1?'location':'locations'} in the source data. Other proposals include: ${(place.alternative_sites||[]).join(', ')||'see source'}; this marker shows one proposal.`:'This marker shows one identification in the selected source data, not a claim of certainty.';
 const reference=document.createElement('a');reference.href='./#'+place.ref;reference.textContent='Read a KJV mention →';
 const source=document.createElement('a');source.href='https://www.openbible.info/geo/';source.target='_blank';source.rel='noopener noreferrer';source.textContent='Explore source evidence online →';
 const context=document.createElement('p');context.textContent=evidence[place.id]?.setting||place.context||'';
 const note=evidence[place.id];const assessment=document.createElement('section');if(note){const h=document.createElement('h3');h.textContent='Identification and evidence';const identification=document.createElement('p');identification.textContent=note.identification;const confidence=document.createElement('p');confidence.textContent=note.assessment;const provenance=document.createElement('small');provenance.textContent=note.source+' · Original editorial draft; independent review pending.';assessment.append(h,identification,confidence,provenance)}else{const label=document.createElement('small');label.textContent='Indexed place · expanded evidence card pending independent review.';assessment.append(label)}const passages=document.createElement('p');passages.className='atlas-passages';passages.append('Read in the KJV: ');for(const [i,item] of (place.passages||[]).entries()){if(i)passages.append(' · ');const a=document.createElement('a');a.href='./#'+item.ref;a.textContent=item.label;passages.append(a)}const imagery=document.createElement('p');imagery.className='atlas-external';imagery.append('Close-up modern imagery · online only: ');
 for(const [label,url] of [['Google Earth',`https://earth.google.com/web/@${place.lat},${place.lon},0a,1500d,35y,0h,0t,0r`],['Google Maps satellite',`https://www.google.com/maps/@?api=1&map_action=map&center=${encodeURIComponent(place.lat+','+place.lon)}&zoom=17&basemap=satellite`],['Street View',`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${encodeURIComponent(place.lat+','+place.lon)}`]]){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';a.textContent=label+' ↗';imagery.append(a,' · ')}
 const external=document.createElement('p');external.className='atlas-external';external.append('Online only · third-party results, not vetted historical evidence: ');for(const [label,url] of [['Search the web','https://duckduckgo.com/?q='],['Search images','https://duckduckgo.com/?iax=images&ia=images&q=']]){const a=document.createElement('a');a.href=url+encodeURIComponent(place.name.replace(/ \d+$/,'')+' biblical place');a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;external.append(a,' ')}detail.append(heading,modern,context,assessment,passages,uncertainty,source,imagery,external);const article=articleSection(place);if(article)passages.after(article);
 const guideSlug=({a15257a:'jerusalem',a217d18:'babylon',af2161c:'capernaum'})[place.id];
 if(guideSlug){
  const guide=document.createElement('p');guide.className='atlas-passages';
  const a=document.createElement('a');a.href=guideSlug+'-walk.html';a.textContent='Open the '+(place.id==='a217d18'?'Babylon':place.name)+' Field Guide';
  guide.append(a);context.after(guide);
 }
 if(window.SAImages)SAImages.attach(detail,'place:'+place.id,place.display||place.name);if(window.AtlasCity)AtlasCity.attach(detail,place,{map:()=>map});if(!fallback.hidden)offlineOverview();
 renderList();syncSelectedMarker();
}
function syncSelectedMarker(){
 for(const {place,element} of markers){
  const active=place.id===selected?.id;
  element.classList.toggle('selected',active);
  if(active){element.setAttribute('aria-current','location');element.hidden=false}
  else element.removeAttribute('aria-current');
 }
}
function renderList(){const q=search.value.trim().toLowerCase();list.replaceChildren();for(const place of places.filter(p=>(p.name+' '+(p.display||'')+' '+p.modern).toLowerCase().includes(q))){const button=document.createElement('button');button.type='button';button.textContent=place.display||place.name;if(place.id===selected.id)button.setAttribute('aria-current','true');button.onclick=()=>{select(place,true);closeSearch();setSheet('half')};list.append(button)}}
function cityPadding(){
 return wide()?{top:0,right:sheet.dataset.state==='hidden'?0:sheet.offsetWidth,bottom:0,left:0}:{top:0,right:0,bottom:Math.min(sheet.dataset.state==='half'?Math.ceil(shell.clientHeight*.48):sheetSpace(),Math.floor(shell.clientHeight*.5)),left:0};
}
function select(place,fly,{route=true,focus=false}={}){
 if(route&&readPlaceID()!==place.id)history.pushState(null,'','#'+encodeURIComponent(place.id));
 showDetail(place);if(focus)$('atlas-place-heading')?.focus({preventScroll:true});
 if(map&&fly){
  const flat=mode==='offline'||mode==='ancient'||reduced();
  const camera={center:[place.lon,place.lat],zoom:Math.max(map.getZoom(),place.name==='Mount Sinai'?8:10),pitch:flat?0:65,bearing:flat?0:-15,padding:cityPadding()};
  if(reduced()||mode==='offline')map.jumpTo(camera);else map.flyTo(camera);
 }
}
try{
 const response=await fetch('data/atlas-places.json?v=36');if(!response.ok)throw Error('Place data unavailable');places=(await response.json()).places;try{const more=await fetch('data/atlas-evidence.json');if(more.ok)evidence=(await more.json()).cards||{}}catch{}try{const ar=await fetch('data/atlas-articles.json?v=2');if(ar.ok){const payload=await ar.json();articles=payload.cards||{};nearbyPlaces=payload.nearby||{}}}catch{}const deepLink=places.find(p=>p.id===readPlaceID());selected=deepLink||places.find(p=>p.name==='Jerusalem')||places[0];$('place-count').textContent=places.length;search.addEventListener('input',renderList);showDetail(selected);setSheet(deepLink?'half':'peek');window.addEventListener('popstate',()=>{const p=places.find(item=>item.id===readPlaceID())||places.find(item=>item.name==='Jerusalem')||places[0];if(p&&p.id!==selected?.id){if(readPlaceID()&&['hidden','peek'].includes(sheet.dataset.state))setSheet('half');select(p,true,{route:false,focus:true})}});
 if(!window.maplibregl)throw Error('Map engine unavailable.');
 const ancientStyle={version:8,sources:{ancient:{type:'raster',tiles:['https://cawm.lib.uiowa.edu/tiles/{z}/{x}/{y}.png'],tileSize:256,maxzoom:12,attribution:'Consortium of Ancient World Mappers, University of Iowa Libraries · CC BY 4.0'}},layers:[{id:'ancient-bg',type:'background',paint:{'background-color':'#e9e1cf'}},{id:'ancient',type:'raster',source:'ancient',paint:{'raster-opacity':['interpolate',['linear'],['zoom'],12.5,1,14,0.25]}}]};
 const satelliteStyle={version:8,sources:{satellite:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:14,attribution:'EOxCloudless by EOX IT Services GmbH (modified Copernicus Sentinel data 2016 & 2017), CC BY 4.0'},elevation:{type:'raster-dem',url:'https://tiles.mapterhorn.com/tilejson.json',encoding:'terrarium'}},layers:[{id:'sea',type:'background',paint:{'background-color':'#a9c4cf'}},{id:'land',type:'fill',source:'land',paint:{'fill-color':'#efe6d2'}},{id:'coast',type:'line',source:'land',paint:{'line-color':'#8aa3ad','line-width':0.8}},{id:'lakes',type:'fill',source:'water',filter:['==',['get','kind'],'lake'],paint:{'fill-color':'#a9c4cf'}},{id:'rivers',type:'line',source:'water',filter:['==',['get','kind'],'river'],paint:{'line-color':'#7fa6b8','line-width':1}},{id:'satellite',type:'raster',source:'satellite'}],terrain:{source:'elevation',exaggeration:1.3}};
 /* Offline base map (Natural Earth, public domain) sits under the satellite layer, so the map stays usable when imagery can't load. */
 Object.assign(satelliteStyle.sources,{land:{type:'geojson',data:new URL('data/base-land.geojson?v=1',location.href).href},water:{type:'geojson',data:new URL('data/base-water.geojson?v=1',location.href).href}});
 const offlineStyle={version:8,sources:{land:satelliteStyle.sources.land,water:satelliteStyle.sources.water},layers:satelliteStyle.layers.filter(layer=>layer.id!=='satellite')};
 map=new maplibregl.Map({container:'terrain-map',center:deepLink?[deepLink.lon,deepLink.lat]:initialRegion,zoom:deepLink?(deepLink.name==='Mount Sinai'?8:10):7.2,pitch:navigator.onLine&&!reduced()?55:0,bearing:navigator.onLine&&!reduced()?-12:0,maxPitch:80,minZoom:4,maxZoom:19,attributionControl:false,style:navigator.onLine?satelliteStyle:offlineStyle});
 map.addControl(new maplibregl.NavigationControl({visualizePitch:true}), 'top-right');map.addControl(new maplibregl.ScaleControl({maxWidth:100,unit:'metric'}));
 mode=navigator.onLine?'satellite':'offline';
 if(deepLink)map.jumpTo({center:[deepLink.lon,deepLink.lat],padding:cityPadding()});
 /* Regional high-resolution imagery patches (data/atlas-imagery.json): each draws only inside its bounds, above Sentinel-2. */
 let patches=[];try{const r=await fetch('data/atlas-imagery.json?v=1');if(r.ok)patches=((await r.json()).patches||[]).filter(p=>p.enabled&&p.tiles&&p.bounds)}catch{}
 for(const p of patches){satelliteStyle.sources['patch-'+p.id]={type:'raster',tiles:[p.tiles],tileSize:p.tileSize||256,bounds:p.bounds,minzoom:p.minzoom||10,maxzoom:p.maxzoom||19,attribution:p.credit};satelliteStyle.layers.push({id:'patch-'+p.id,type:'raster',source:'patch-'+p.id,minzoom:p.minzoom||10})}
 /* Past the satellite's native detail (zoom 14, about 10 m): switch to streets, keep stretching, or stop. Saved on this device. */
 const LIMIT_KEY='scripture-atlas-detail-limit',LIMITS={switch:'Past satellite detail: switch to street map',stretch:'Past satellite detail: keep satellite (blurry)',stop:'Past satellite detail: stop zooming'};
 let limit='switch';try{limit=localStorage.getItem(LIMIT_KEY)||'switch'}catch{}if(!LIMITS[limit])limit='switch';
 let autoStreet=false;const inPatch=()=>{const c=map.getCenter();return patches.some(p=>c.lng>=p.bounds[0]&&c.lat>=p.bounds[1]&&c.lng<=p.bounds[2]&&c.lat<=p.bounds[3]&&map.getZoom()<=(p.maxzoom||19))};
 function applyLimit(){map.setMaxZoom(limit==='stop'&&mode==='satellite'&&!inPatch()?15:19);$('detail-limit').textContent=LIMITS[limit]}
 $('detail-limit').onclick=()=>{const k=Object.keys(LIMITS);limit=k[(k.indexOf(limit)+1)%k.length];try{localStorage.setItem(LIMIT_KEY,limit)}catch{}applyLimit();status.textContent=LIMITS[limit]+'.'};
 map.on('zoomend',()=>{const z=map.getZoom();
   if(mode==='satellite'&&z>=15&&!inPatch()){if(limit==='switch'&&!document.body.classList.contains('cin-open')){autoStreet=true;setMode('street').then(()=>{status.textContent='Switched to the street map: the satellite photo has no more detail past this zoom (about 10 m per pixel). Zoom out to return.'})}else if(limit==='stretch')status.textContent='Satellite detail limit (about 10 m per pixel): the image is being stretched.'}
   else if(mode==='street'&&autoStreet&&z<14.5){autoStreet=false;setMode('satellite')}
   applyLimit()});$('offline-map').setAttribute('aria-pressed',String(mode==='offline'));map.on('load',()=>{map.resize();status.textContent=navigator.onLine?'Satellite terrain · drag to move · pinch to zoom · two fingers to tilt':'Offline overview · land, seas and rivers are stored on your phone; satellite imagery needs internet.';});
 async function setMode(next){
   if(next!=='offline'&&!navigator.onLine){status.textContent='This layer needs internet. The offline overview and place cards are available now.';return}
   const streetButton=$('map-layer'),ancientButton=$('ancient-map'),offlineButton=$('offline-map');
   streetButton.disabled=true;ancientButton.disabled=true;offlineButton.disabled=true;
   try{
     let style;
     if(next==='street'){
       const response=await fetch('https://tiles.openfreemap.org/styles/bright');
       if(!response.ok)throw Error('English map style unavailable');
       style=await response.json();
       for(const layer of style.layers)if(layer.type==='symbol'&&layer.layout?.['text-field']&&layer.id!=='road_oneway'&&layer.id!=='road_oneway_opposite')layer.layout['text-field']=['coalesce',['get','name_en'],['get','name:en'],['get','name:latin'],['get','name']];
     }else style=next==='offline'?offlineStyle:next==='ancient'?ancientStyle:satelliteStyle;
     map.setStyle(style);mode=next;if(next!=='street')autoStreet=false;applyLimit();
     if(next==='ancient'||next==='offline'){const camera={pitch:0,bearing:0};if(reduced())map.jumpTo(camera);else map.easeTo({...camera,duration:500});}
     streetButton.textContent=next==='street'?'Satellite terrain':'Street detail · English labels';
     ancientButton.textContent=next==='ancient'?'Satellite terrain':'Ancient world · reconstructed';
     ancientButton.setAttribute('aria-pressed',String(next==='ancient'));
     offlineButton.textContent=next==='offline'?'Satellite terrain · online':'Offline overview · stored on this device';
     offlineButton.setAttribute('aria-pressed',String(next==='offline'));
     status.textContent=next==='offline'?'Offline geographic overview · land, seas and rivers only; no roads or satellite detail.':next==='ancient'?'Ancient World reconstruction · CAWM historical cartography, not satellite photography or proof of biblical boundaries · online only.':next==='street'?'Modern streets · English labels where available · online only.':'Modern satellite terrain · about 10 m source detail; use Google Earth for close city imagery.';
   }catch(error){status.textContent='Map layer could not load. Check your connection and try again.'}
   finally{streetButton.disabled=false;ancientButton.disabled=false;offlineButton.disabled=false}
 }
 $('offline-map').onclick=()=>setMode(mode==='offline'?'satellite':'offline');
 $('map-layer').onclick=()=>{autoStreet=false;setMode(mode==='street'?'satellite':'street')};applyLimit();
 $('ancient-map').onclick=()=>setMode(mode==='ancient'?'satellite':'ancient');
 map.on('error',event=>{if(event.error){status.textContent=mode==='ancient'?'Ancient map tiles could not load from CAWM. Try another layer or the local place list.':mode==='satellite'?'Satellite imagery could not load, so the stored offline map is showing. Place cards and passages still work.':'Map imagery could not load. Try another layer or the local place list.'}});window.addEventListener('offline',()=>{setMode('offline')});
 for(const place of places){const button=document.createElement('button');button.type='button';button.className='map-place';button.setAttribute('aria-label',(place.display||place.name)+', proposed location');button.title=place.display||place.name;button.textContent=place.name.replace(/ \d+$/,'');button.onclick=()=>{if(sheet.dataset.state==='hidden'||sheet.dataset.state==='peek')setSheet('half');select(place,true)};new maplibregl.Marker({element:button,anchor:'bottom'}).setLngLat([place.lon,place.lat]).addTo(map);markers.push({place,element:button})}
 const KEY=new Set(['Jerusalem','Bethlehem 1','Nazareth','Capernaum','Jericho 1','Hebron','Bethel 1','Shechem','Samaria 1','Beersheba 1','Joppa','Caesarea','Damascus','Gaza','Shiloh','Dan','Tyre','Sidon','Mount Sinai','Babylon 1','Nineveh','Antioch 1','Rome','Ephesus','Corinth','Athens','Philippi','Ur 1','Haran','Bethany 1','Emmaus','Megiddo','Hazor 1','Jezreel 2','Gibeon','Ashkelon','Alexandria']);const updateMarkers=()=>{const zoom=map.getZoom();for(const item of markers)item.element.hidden=zoom<8.5&&!KEY.has(item.place.name)&&item.place.id!==selected.id};map.on('zoom',updateMarkers);syncSelectedMarker();updateMarkers();

 $('reset-map').onclick=()=>{const flat=mode==='offline'||mode==='ancient'||reduced(),camera={center:initialRegion,zoom:7.2,pitch:flat?0:55,bearing:flat?0:-12,padding:{top:0,right:0,bottom:0,left:0}};if(flat)map.jumpTo(camera);else map.flyTo(camera)};
 $('tilt-map').onclick=()=>{if(mode==='offline'||mode==='ancient'){status.textContent='This layer stays overhead.';return}const camera={pitch:map.getPitch()>20?0:65};if(reduced())map.jumpTo(camera);else map.easeTo({...camera,duration:500})};
}catch(error){if(!places.length){status.textContent='Place data unavailable. Finish the offline download and retry.';return}displayOffline();status.textContent='The interactive map could not start ('+(error&&error.message||'unknown error')+'). Showing the offline overview; tap “Try the satellite map again”.';const why=document.createElement('p');why.className='atlas-error';why.textContent='Map error: '+(error&&error.message||'unknown')+' · please send this line to the developer.';fallback.prepend(why);console.error(error)}
})();
