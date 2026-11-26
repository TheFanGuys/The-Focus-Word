/* Places in this chapter: a list of the chapter's mapped places, with an optional small map (loads on demand). */
window.ReaderMap=(()=>{
  const KEY='sa-reader-map-open';let links,places,box,mapEl,map,markers={},cur='',loadingEngine;
  const bookLinks={};
  const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  const label=p=>p.display||p.name.replace(/ \d+$/,'');
  let direct,texts={};async function chapterText(b){return texts[b]||=fetch(`data/${String(b).padStart(2,'0')}.json`).then(r=>r.json())}
  async function data(){direct||=await fetch('data/place-names.json?v=1').then(r=>r.json()).then(d=>({byTestament:d.byTestament,res:[...d.names,...Object.keys(d.byTestament).map(n=>[n,null])].sort((x,y)=>y[0].length-x[0].length).map(([n,id])=>[new RegExp('(?<![\\w-])'+n.replace(/[-]/g,'\\-')+'(?![\\w-])','g'),n,id])})).catch(()=>({res:[],byTestament:{}}));links||=await fetch('data/place-links.json?v=1').then(r=>r.json());places||=Object.fromEntries((await fetch('data/atlas-places.json?v=36').then(r=>r.json())).places.map(p=>[p.id,p]))}
  async function bookIndex(b){return bookLinks[b]||=fetch(`reference/catalog/links-${String(b).padStart(2,'0')}.json?v=30`).then(r=>r.ok?r.json():{})}
  function engine(){return loadingEngine||=new Promise((res,rej)=>{if(window.maplibregl)return res();const css=el('link');css.rel='stylesheet';css.href='vendor/maplibre-gl-5.17.0/maplibre-gl.css';document.head.append(css);const s=el('script');s.src='vendor/maplibre-gl-5.17.0/maplibre-gl.js';s.onload=res;s.onerror=()=>rej(Error('map engine unavailable'));document.head.append(s)})}
  function ensureBox(){if(box)return;box=el('section','reader-map');box.id='reader-map';box.setAttribute('aria-labelledby','reader-map-title');document.querySelector('.nav')?.after(box)}
  async function update(b,c,v1,v2){
    try{await data()}catch{return}
    ensureBox();const idx=await bookIndex(b).catch(()=>({}));const prefix=`${b}.${c}.`;const order=[],inPassage=new Set();
    for(const [ref,list] of Object.entries(idx)){if(!ref.startsWith(prefix))continue;const v=+ref.slice(prefix.length);for(const [, , step] of list){const a=links[step];if(!a||!places[a])continue;if(!order.includes(a))order.push(a);if(v>=v1&&v<=v2)inPassage.add(a)}}
    // Direct KJV name matches fill gaps in the name index (e.g. Jerusalem in the Gospels).
    try{const ch=(await chapterText(b))[c-1]||[];for(const [vi,text] of ch.entries()){const v=vi+1,taken=[];for(const [re,name,id] of direct.res){re.lastIndex=0;let m;while((m=re.exec(text))){const s0=m.index,e0=s0+m[0].length;if(taken.some(([a,z])=>s0<z&&e0>a))continue;taken.push([s0,e0]);let pid=id;if(!pid){const t=direct.byTestament[name];pid=b===66&&t.rev?t.rev:b>=40?t.nt:t.ot}if(!pid||!places[pid])continue;if(!order.includes(pid))order.push(pid);if(v>=v1&&v<=v2)inPassage.add(pid)}}}}catch{}
    order.sort((x,y)=>(inPassage.has(y)-inPassage.has(x)));
    box.hidden=!order.length;if(!order.length){cur='';return}
    const key=`${b}.${c}`;const open=localStorage.getItem(KEY)==='1';
    box.replaceChildren();
    const head=el('div','reader-map-head');const h=el('h2',null,'Places in this chapter');h.id='reader-map-title';const n=el('span','reader-map-count',String(order.length));h.append(' ',n);
    const tog=el('button','secondary',open?'Hide map':'🗺 Show map');tog.type='button';tog.setAttribute('aria-expanded',String(open));head.append(h,tog);box.append(head);
    const chips=el('div','reader-map-chips');for(const id of order){const p=places[id];const a=el('a','reader-map-chip'+(inPassage.has(id)?' here':''),label(p));a.href='atlas.html#'+id;a.title=inPassage.has(id)?'Named in the verses on screen':'Named elsewhere in this chapter';a.onclick=e=>{if(map){e.preventDefault();focus(id)}};chips.append(a)}
    box.append(chips);
    const note=el('p','reader-map-note','Highlighted places are named in the verses on screen. Points are proposed modern locations; tap a place to see it'+(open?' on the map.':' in the Place Atlas.'));box.append(note);
    mapEl=el('div','reader-map-map');mapEl.hidden=!open;box.append(mapEl);map=null;markers={};
    tog.onclick=()=>{const now=mapEl.hidden;localStorage.setItem(KEY,now?'1':'0');update(b,c,v1,v2)};
    cur=key;if(open)draw(order,inPassage);
  }
  async function draw(order,here){
    try{await engine()}catch{mapEl.textContent='The map needs an internet connection the first time. The place list above works offline.';return}
    map=new maplibregl.Map({container:mapEl,attributionControl:false,cooperativeGestures:false,style:{version:8,sources:{s:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:14,attribution:'EOxCloudless (CC BY 4.0)'}},layers:[{id:'s',type:'raster',source:'s'}]},center:[35.2,31.8],zoom:6});
    map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
    const pts=order.map(id=>places[id]);
    for(const p of pts){const m=el('button','map-place'+(here.has(p.id)?' selected':''),label(p));m.type='button';m.onclick=()=>focus(p.id);markers[p.id]=new maplibregl.Marker({element:m,anchor:'bottom'}).setLngLat([p.lon,p.lat]).addTo(map)}
    const lons=pts.map(p=>p.lon),lats=pts.map(p=>p.lat);
    if(pts.length===1)map.jumpTo({center:[lons[0],lats[0]],zoom:9});else map.fitBounds([[Math.min(...lons),Math.min(...lats)],[Math.max(...lons),Math.max(...lats)]],{padding:50,maxZoom:10,duration:0});
    const credit=el('p','reader-map-note','Imagery: EOxCloudless by EOX IT Services GmbH, CC BY 4.0 · Places: OpenBible.info, CC BY 4.0.');mapEl.after(credit);
  }
  function focus(id){const p=places[id];if(!map||!p)return;map.flyTo({center:[p.lon,p.lat],zoom:Math.max(map.getZoom(),9)});for(const [k,m] of Object.entries(markers))m.getElement().classList.toggle('selected',k===id);
    let pop=box.querySelector('.reader-map-pop');if(!pop){pop=el('p','reader-map-pop');mapEl.after(pop)}pop.replaceChildren(el('strong',null,label(p)),' · '+(p.modern?'proposed site: '+p.modern+' · ':''));const a=el('a',null,'Open in the Place Atlas →');a.href='atlas.html#'+id;pop.append(a)}
  return {update};
})();
