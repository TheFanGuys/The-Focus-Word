(async()=>{
const $=id=>document.getElementById(id);
const status=$('map-status'),list=$('place-list'),detail=$('place-detail'),search=$('place-search');
let places=[],selected,map,markers=[];
function showDetail(place){
 selected=place;detail.replaceChildren();
 const heading=document.createElement('h2');heading.textContent=place.name;
 const modern=document.createElement('p');modern.textContent='Proposed modern identification: '+place.modern+'.';
 const uncertainty=document.createElement('p');uncertainty.textContent=place.alternatives?`${place.alternatives} other proposed ${place.alternatives===1?'location':'locations'} in the source data. Other proposals include: ${(place.alternative_sites||[]).join(', ')||'see source'}; this marker shows one proposal.`:'This marker shows one identification in the selected source data, not a claim of certainty.';
 const reference=document.createElement('a');reference.href='./#'+place.ref;reference.textContent='Read a KJV mention →';
 const source=document.createElement('a');source.href='https://www.openbible.info/geo/';source.target='_blank';source.rel='noopener noreferrer';source.textContent='Explore source evidence online →';
 const context=document.createElement('p');context.textContent=place.context||'';const passages=document.createElement('p');passages.className='atlas-passages';passages.append('Read in the KJV: ');for(const [i,item] of (place.passages||[]).entries()){if(i)passages.append(' · ');const a=document.createElement('a');a.href='./#'+item.ref;a.textContent=item.label;passages.append(a)}const external=document.createElement('p');external.className='atlas-external';external.append('Online only · third-party results, not vetted historical evidence: ');for(const [label,url] of [['Search the web','https://duckduckgo.com/?q='],['Search images','https://duckduckgo.com/?iax=images&ia=images&q=']]){const a=document.createElement('a');a.href=url+encodeURIComponent(place.name+' biblical place');a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;external.append(a,' ')}detail.append(heading,modern,context,passages,uncertainty,source,external);
 renderList();for(const item of markers)item.element.classList.toggle('selected',item.place.id===place.id);
}
function renderList(){const q=search.value.trim().toLowerCase();list.replaceChildren();for(const place of places.filter(p=>(p.name+' '+p.modern).toLowerCase().includes(q))){const button=document.createElement('button');button.type='button';button.textContent=place.name;if(place.id===selected.id)button.setAttribute('aria-current','true');button.onclick=()=>select(place,true);list.append(button)}}
function select(place,fly){showDetail(place);if(map)for(const item of markers)if(item.place.id===place.id)item.element.hidden=false;if(map&&fly)map.flyTo({center:[place.lon,place.lat],zoom:Math.max(map.getZoom(),place.name==='Mount Sinai'?8:10),pitch:65,bearing:-15,essential:true})}
try{
 const response=await fetch('data/atlas-places.json?v=34');if(!response.ok)throw Error('Place data unavailable');places=(await response.json()).places;selected=places.find(p=>p.id===decodeURIComponent(location.hash.slice(1)))||places.find(p=>p.name==='Jerusalem')||places[0];search.addEventListener('input',renderList);showDetail(selected);
 if(!window.maplibregl)throw Error('Map engine unavailable.');
 const satelliteStyle={version:8,sources:{satellite:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:14,attribution:'EOxCloudless by EOX IT Services GmbH (modified Copernicus Sentinel data 2016 & 2017), CC BY 4.0'},elevation:{type:'raster-dem',url:'https://tiles.mapterhorn.com/tilejson.json',encoding:'terrarium'}},layers:[{id:'satellite',type:'raster',source:'satellite'}],terrain:{source:'elevation',exaggeration:1.3}};
 map=new maplibregl.Map({container:'terrain-map',center:[35.2,31.6],zoom:7.2,pitch:55,bearing:-12,maxPitch:80,minZoom:4,maxZoom:19,attributionControl:false,style:satelliteStyle});
 map.addControl(new maplibregl.NavigationControl({visualizePitch:true}), 'top-right');map.addControl(new maplibregl.ScaleControl({maxWidth:100,unit:'metric'}));
 let streetMode=false;map.on('load',()=>{status.textContent='Satellite terrain · drag to move · pinch to zoom · two fingers to tilt';});
 $('map-layer').onclick=async()=>{const button=$('map-layer');button.disabled=true;try{
 if(!streetMode){
 const response=await fetch('https://tiles.openfreemap.org/styles/bright');if(!response.ok)throw Error('English map style unavailable');
 const style=await response.json();for(const layer of style.layers){if(layer.type==='symbol'&&layer.layout?.['text-field']&&layer.id!=='road_oneway'&&layer.id!=='road_oneway_opposite')layer.layout['text-field']=['coalesce',['get','name_en'],['get','name:en'],['get','name:latin'],['get','name']];}
 map.setStyle(style);streetMode=true;button.textContent='Satellite terrain';status.textContent='English labels where available · local names appear when no English name is recorded. Modern street map needs internet.';
 }else{map.setStyle(satelliteStyle);streetMode=false;button.textContent='Street detail · English labels';status.textContent='Satellite terrain · imagery resolves to about 10 m; use Street detail for closer zoom.'}
 }catch(error){status.textContent='English street map could not load. Check the connection and try again.'}finally{button.disabled=false}};
 map.on('error',event=>{if(event.error&&status.textContent.startsWith('Loading'))status.textContent='Terrain imagery needs an internet connection. Place details remain available below.'});
 for(const place of places){const button=document.createElement('button');button.type='button';button.className='map-place';button.setAttribute('aria-label',place.name+', proposed location');button.title=place.name;button.textContent=place.name;button.onclick=()=>select(place,true);new maplibregl.Marker({element:button,anchor:'bottom'}).setLngLat([place.lon,place.lat]).addTo(map);markers.push({place,element:button})}
 const updateMarkers=()=>{const zoom=map.getZoom();for(const [index,item] of markers.entries())item.element.hidden=zoom<8.5&&index>=55&&item.place.id!==selected.id};map.on('zoom',updateMarkers);updateMarkers();
 select(selected,false);
 $('reset-map').onclick=()=>map.flyTo({center:[35.2,31.6],zoom:7.2,pitch:55,bearing:-12,essential:true});
 $('tilt-map').onclick=()=>map.easeTo({pitch:map.getPitch()>20?0:65,duration:500});
}catch(error){status.textContent=/WebGL|context/i.test(String(error.message))?'3D terrain is unavailable in this browser. Showing the satellite region instead.':'3D terrain could not load. Showing the satellite region instead.';$('terrain-map').hidden=true;$('terrain-fallback').hidden=false;$('reset-map').hidden=true;$('tilt-map').hidden=true;$('map-layer').hidden=true}
})();
