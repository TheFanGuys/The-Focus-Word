/* Walk it: distance, days on foot and climb between two atlas places. */
(async()=>{
const $=id=>document.getElementById(id);
const places=(await fetch('data/atlas-places.json?v=36').then(r=>r.json())).places.slice().sort((a,b)=>(a.display||a.name).localeCompare(b.display||b.name));
const byId=Object.fromEntries(places.map(p=>[p.id,p]));
const label=p=>p.display||p.name.replace(/ \d+$/,'');
for(const sel of [$('walk-from'),$('walk-to')])for(const p of places){const o=document.createElement('option');o.value=p.id;o.textContent=label(p);sel.append(o)}
const PRESETS=[
 ['Jericho to Jerusalem','a231f80','a15257a','Luke 10:30 — “A certain man went down from Jerusalem to Jericho”','42.10.30'],
 ['Nazareth to Bethlehem','af5884f','a112427','Luke 2:4 — Joseph and Mary go up to Bethlehem','42.2.4'],
 ['Jerusalem to Emmaus','a15257a','ae7274b','Luke 24:13 — “threescore furlongs” from Jerusalem','42.24.13'],
 ['Jerusalem to Damascus','a15257a','a69c1d4','Acts 9:3 — Saul nears Damascus','44.9.3'],
 ['Nazareth to Capernaum','af5884f','af2161c','Matthew 4:13 — Jesus leaves Nazareth for Capernaum','40.4.13'],
 ['Hebron to Beersheba','a85151a','ad2f6c2','Genesis 22:19 — Abraham dwells at Beersheba','1.22.19']];
let verse='';
for(const [name,a,b,v,ref] of PRESETS){if(!byId[a]||!byId[b])continue;const btn=document.createElement('button');btn.type='button';btn.className='secondary';btn.textContent=name;btn.onclick=()=>{$('walk-from').value=a;$('walk-to').value=b;verse=`<a href="./#${ref}">${v}</a>`;run()};$('walk-presets').append(btn)}
const R=6371,rad=x=>x*Math.PI/180;
function km(a,b){const dl=rad(b.lat-a.lat),dn=rad(b.lon-a.lon);const h=Math.sin(dl/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
// elevation from Mapterhorn terrarium tiles (512 px webp): h = R*256 + G + B/256 - 32768
const tiles={};
async function tile(z,x,y){const k=`${z}/${x}/${y}`;return tiles[k]||=(async()=>{const r=await fetch(`https://tiles.mapterhorn.com/${k}.webp`);if(!r.ok)throw Error('tile '+r.status);const bmp=await createImageBitmap(await r.blob());const c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bmp,0,0);return {g,size:bmp.width}})()}
async function elev(lat,lon,z){const n=2**z;const xf=(lon+180)/360*n,yf=(1-Math.log(Math.tan(rad(lat))+1/Math.cos(rad(lat)))/Math.PI)/2*n;const x=Math.floor(xf),y=Math.floor(yf);const t=await tile(z,x,y);const px=Math.min(t.size-1,Math.floor((xf-x)*t.size)),py=Math.min(t.size-1,Math.floor((yf-y)*t.size));const d=t.g.getImageData(px,py,1,1).data;return d[0]*256+d[1]+d[2]/256-32768}
let map,runId=0;
function fmt(n){return Math.round(n).toLocaleString()}
async function run(){
  const id=++runId;const a=byId[$('walk-from').value],b=byId[$('walk-to').value];if(!a||!b)return;
  const d=km(a,b),walkKm=d*1.3;
  $('walk-title').textContent=`${label(a)} → ${label(b)}`;$('walk-verse').innerHTML=verse;verse='';
  $('walk-km').textContent=`${fmt(d)} km · ${fmt(d*0.621)} mi`;
  const lo=Math.max(1,walkKm/30),hi=Math.max(1,walkKm/20);const L=Math.round(lo),H=Math.round(hi);$('walk-days').textContent=walkKm<20?'under a day':L===H?`about ${L} day${L>1?'s':''}`:`${L}–${H} days`;
  $('walk-climb').textContent='…';$('walk-profile').replaceChildren();$('walk-elev-note').textContent='Measuring the climb…';
  if(map){const s=map.getSource('line');const geo={type:'Feature',geometry:{type:'LineString',coordinates:[[a.lon,a.lat],[b.lon,b.lat]]}};if(s)s.setData(geo);map.fitBounds([[Math.min(a.lon,b.lon),Math.min(a.lat,b.lat)],[Math.max(a.lon,b.lon),Math.max(a.lat,b.lat)]],{padding:50,maxZoom:11,duration:800});for(const [m,p] of [[mA,a],[mB,b]]){m.setLngLat([p.lon,p.lat]);m.getElement().textContent=label(p)}}
  try{const z=d<40?11:d<150?10:8,N=80,pts=[];for(let k=0;k<=N;k++){const t=k/N;pts.push(await elev(a.lat+(b.lat-a.lat)*t,a.lon+(b.lon-a.lon)*t,z));if(id!==runId)return}
    let up=0,down=0;for(let k=1;k<pts.length;k++){const dz=pts[k]-pts[k-1];if(dz>0)up+=dz;else down-=dz}
    $('walk-climb').textContent=`${fmt(up)} m up · ${fmt(down)} m down`;
    const min=Math.min(...pts),max=Math.max(...pts);$('walk-elev-note').textContent=`Starts at ${fmt(pts[0])} m, ends at ${fmt(pts[N])} m; highest point ${fmt(max)} m, lowest ${fmt(min)} m above sea level (along the straight line).`;
    const W=600,H=160,pad=4,sx=k=>pad+k/N*(W-2*pad),sy=h=>H-pad-(h-min)/Math.max(1,max-min)*(H-2*pad-14);
    const path=pts.map((h,k)=>`${k?'L':'M'}${sx(k).toFixed(1)},${sy(h).toFixed(1)}`).join('');
    $('walk-profile').innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${path}L${W-pad},${H-pad}L${pad},${H-pad}Z" fill="#e7d6b8"/><path d="${path}" fill="none" stroke="#8a5a2b" stroke-width="2.5"/>${min<0?`<line x1="0" x2="${W}" y1="${sy(0)}" y2="${sy(0)}" stroke="#2f6f8f" stroke-dasharray="6 4"/><text x="6" y="${sy(0)-4}" font-size="12" fill="#2f6f8f">sea level</text>`:''}</svg><div class="walk-axis"><span>${label(a)}</span><span>${label(b)}</span></div>`;
  }catch(e){if(id!==runId)return;$('walk-climb').textContent='needs internet';$('walk-elev-note').textContent='The climb chart needs an internet connection; distance and days work offline.'}
}
let mA,mB;
$('walk-from').onchange=$('walk-to').onchange=()=>run();
$('walk-swap').onclick=()=>{const f=$('walk-from').value;$('walk-from').value=$('walk-to').value;$('walk-to').value=f;run()};
try{if(!window.maplibregl)throw 0;
  map=new maplibregl.Map({container:'walk-map',center:[35.3,31.8],zoom:8,attributionControl:false,style:{version:8,sources:{s:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:14,attribution:'EOxCloudless (CC BY 4.0)'}},layers:[{id:'s',type:'raster',source:'s'}]}});
  map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
  const mk=()=>{const e=document.createElement('div');e.className='map-place';return new maplibregl.Marker({element:e,anchor:'bottom'}).setLngLat([35,31]).addTo(map)};mA=mk();mB=mk();
  map.on('load',()=>{map.addSource('line',{type:'geojson',data:{type:'FeatureCollection',features:[]}});map.addLayer({id:'line',type:'line',source:'line',paint:{'line-color':'#b5562a','line-width':3,'line-dasharray':[2,1.5]}});run()});
}catch{document.getElementById('walk-map').hidden=true}
$('walk-from').value='a231f80';$('walk-to').value='a15257a';verse='<a href="./#42.10.30">Luke 10:30 — “A certain man went down from Jerusalem to Jericho”</a>';if(!map)run();
})();
