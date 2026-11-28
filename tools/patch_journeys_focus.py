#!/usr/bin/env python3
"""One-time patch for journeys.html: keep the journey in focus.

- Background place dots fade when zoomed out (zoom < 10) so the route reads first; still tappable.
- Stops show progress: visited = filled gold, upcoming = hollow ring, current = larger.
- Stop labels carry the stop number ("6. Nazareth", "+2 more visits").
- "Whole journey" map button (top left) fits the entire route above the panel.
- The stop counter opens a list of every stop grouped by period, for jumping anywhere.
"""
from pathlib import Path
p = Path(__file__).resolve().parent.parent / 'journeys.html'; s = p.read_text()
if 'function syncPlaceDots' in s: raise SystemExit('already patched')
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a)); s = s.replace(a, b)

# 1) fade background place dots when zoomed out
rep("""  const m=L.circleMarker([g[0].lat,g[0].lon],{renderer:rend,radius:reg?3:3.5,weight:1,color:cv('--bg'),fillColor:cv('--dot'),fillOpacity:reg?.45:.9});
  m.on('click',()=>showPlaces(g));placeLayer.addLayer(m);
});
placeLayer.addTo(map);""",
"""  const m=L.circleMarker([g[0].lat,g[0].lon],{renderer:rend,radius:reg?3:3.5,weight:1,color:cv('--bg'),fillColor:cv('--dot'),fillOpacity:reg?.45:.9});
  m._reg=reg;m.on('click',()=>showPlaces(g));placeLayer.addLayer(m);
});
placeLayer.addTo(map);
/* keep the journey in focus: other places fade until you zoom in (they stay tappable) */
let dotsDim=null;
function syncPlaceDots(){const dim=map.getZoom()<10;if(dim===dotsDim)return;dotsDim=dim;
  placeLayer.eachLayer(m=>m.setStyle(dim?{radius:m._reg?2:2.5,fillOpacity:m._reg?.15:.3,opacity:.35}:{radius:m._reg?3:3.5,fillOpacity:m._reg?.45:.9,opacity:1}))}""")
rep("map.on('zoomend',()=>{syncLabels();syncTips();syncCity();setPaths();syncRulers()});",
    "map.on('zoomend',()=>{syncLabels();syncTips();syncCity();setPaths();syncRulers();syncPlaceDots()});")

# 2) numbered stop labels
rep("""  m.bindTooltip(l.name,{permanent:true,direction:'right',offset:[8,0],className:'stoptip'});""",
    """  m.bindTooltip(`${l.stops[0]+1}. ${esc(l.name)}${l.stops.length>1?` <small>+${l.stops.length-1} more</small>`:''}`,{permanent:true,direction:'right',offset:[8,0],className:'stoptip'});""")

# 3) progress styling on stop markers
rep("""  locMarkers.forEach(m=>{const e=m.getTooltip()&&m.getTooltip().getElement();if(e)e.classList.toggle('cur',m._ll===s.lat+','+s.lon)});""",
    """  {const here_=s.lat+','+s.lon,G=cv('--gold'),BG=cv('--bg');
   locMarkers.forEach(m=>{const at=m._ll===here_,seen=locs[m._ll].stops.some(i=>i<=cur);
    m.setStyle(seen?{radius:at?8:6.5,color:'#fff',weight:2,fillColor:G,fillOpacity:1}:{radius:5.5,color:G,weight:2.5,fillColor:BG,fillOpacity:1});
    const e=m.getTooltip()&&m.getTooltip().getElement();if(e){e.classList.toggle('cur',at);e.classList.toggle('ahead',!seen)}})}""")

# 4) stop counter opens the full stop list
rep('<span id="count"></span>', '<button id="count" class="countbtn" type="button" aria-label="Show all stops"></button>')
rep("""$('grab').onclick=()=>$('panel').classList.toggle('min');""",
    """$('grab').onclick=()=>$('panel').classList.toggle('min');
function showStopList(){play(false);$('panel').classList.remove('min');let h=`<button class="link" id="backTrack">← Back to stop ${cur+1}</button><div class="sec"><div class="ttl">${esc(JR[JK].name)}: all ${STOPS.length} stops</div></div>`,last=null;
  STOPS.forEach((st,i)=>{if(st.per!==last){if(last!==null)h+='</div></div>';last=st.per;const pp=PER[st.per];h+=`<div class="sec"><h3>${esc(pp.name)} · ${esc(pp.when||'')}</h3><div class="chips">`}
    h+=`<button class="chip" data-go="${JK}:${i}"${i===cur?' aria-current="true"':''}>${i+1}. ${esc(st.t)}</button>`});
  $('body').innerHTML=h+'</div></div>';$('body').scrollTop=0;const c=$('body').querySelector('[aria-current="true"]');if(c)c.scrollIntoView({block:'center'})}
$('count').onclick=showStopList;""")

# 5) whole-journey button
rep("L.control.zoom({position:'bottomleft'}).addTo(map);",
    """L.control.zoom({position:'bottomleft'}).addTo(map);
const WholeCtl=L.Control.extend({options:{position:'topleft'},onAdd(){const b=L.DomUtil.create('button','whole-btn');b.type='button';b.textContent='Whole journey';b.title='Show the whole route';
  L.DomEvent.disableClickPropagation(b);b.onclick=()=>{play(false);const pts=[];STOPS.forEach((st,i)=>{pts.push([st.lat,st.lon],...(i>0?st.via:[]))});
   const wide=innerWidth>=900,ph=wide?0:$('panel').getBoundingClientRect().height;const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
   map.flyToBounds(L.latLngBounds(pts),{paddingTopLeft:[24,90],paddingBottomRight:wide?[460,24]:[24,ph+24],animate:!red,duration:1.1,maxZoom:12})};return b}});
new WholeCtl().addTo(map);""")

# start-up: apply dot fading once
rep("render();syncLabels();syncTips();syncCity();syncRulers();window.__bj={map};",
    "render();syncLabels();syncTips();syncCity();syncRulers();syncPlaceDots();window.__bj={map};")

# styles
rep(".hidetips .stoptip:not(.cur){display:none}",
    ".hidetips .stoptip:not(.cur){display:none}.stoptip small{font-weight:600;color:var(--mute)}.stoptip.ahead{opacity:.7;border-style:dashed}"
    ".countbtn{background:none;border:0;padding:6px 0;min-height:32px;color:inherit;font:inherit;cursor:pointer;white-space:nowrap;text-decoration:underline dotted;text-underline-offset:3px}"
    ".chip[aria-current=true]{border-color:var(--red);border-width:2px;font-weight:700}"
    ".leaflet-top.leaflet-left .whole-btn{margin-top:92px}@media (max-width:899px){.leaflet-top.leaflet-left .whole-btn{margin-top:58px}}.whole-btn{display:block;height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:600 14px \"Alegreya Sans\",sans-serif;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.15)}"
    ".whole-btn:focus-visible,.countbtn:focus-visible{outline:3px solid var(--gold);outline-offset:2px}")

p.write_text(s); print('patched', len(s))
