#!/usr/bin/env python3
"""One-time patch for journeys.html: traveler animation along each leg, Play waits for each leg, UBS credit and note."""
from pathlib import Path
p = Path(__file__).resolve().parent.parent / 'journeys.html'; s = p.read_text()
if 'function animLeg' in s: raise SystemExit('already patched')
def rep(a, b):
    global s
    if s.count(a) != 1:
        a2 = a.replace('   ', '\n  ')
        assert s.count(a2) == 1, (a[:70], s.count(a), s.count(a2)); a = a2
    s = s.replace(a, b)
rep("here.setLatLng([s.lat,s.lon]);slider.style.background=bands();   lastLeg.setLatLngs(cur>0?legPts(cur):[]);lastLeg.setStyle({dashArray:s.sea?'7 6':null});",
    "slider.style.background=bands();lastLeg.setStyle({dashArray:s.sea?'7 6':null});\n  if(animNext){animNext=false;animLeg(cur)}else if(!(animRaf&&animCur===cur)){stopAnim();here.setLatLng([s.lat,s.lon]);lastLeg.setLatLngs(cur>0?legPts(cur):[])}")
rep("function go(i,fly=true){cur=Math.max(0,Math.min(STOPS.length-1,i));render();",
    "function go(i,fly=true){const prev=cur;cur=Math.max(0,Math.min(STOPS.length-1,i));animNext=cur===prev+1&&!matchMedia('(prefers-reduced-motion: reduce)').matches;render();")
rep("function play(on){clearInterval(timer);timer=null;", "function play(on){clearTimeout(timer);timer=null;")
rep("if(on){if(cur>=STOPS.length-1)go(0);timer=setInterval(()=>{if(cur>=STOPS.length-1)return play(false);go(cur+1)},4200)}}",
    "if(on){if(cur>=STOPS.length-1)go(0);const tick=()=>{if(cur>=STOPS.length-1)return play(false);go(cur+1);timer=setTimeout(tick,legDur(cur)+3200)};timer=setTimeout(tick,600)}}")
rep("const legPts=i=>{const a=STOPS[i-1],b=STOPS[i];return [[a.lat,a.lon],...b.via,[b.lat,b.lon]]};",
"""const legPts=i=>{const a=STOPS[i-1],b=STOPS[i];return [[a.lat,a.lon],...b.via,[b.lat,b.lon]]};
/* ---- leg animation: a traveler walks or sails the leg while the red line draws behind ---- */
let animNext=false,animRaf=0,animCur=-1;
const traveler=L.marker([0,0],{icon:L.divIcon({className:'',html:'<div class="traveler"></div>',iconSize:[30,30],iconAnchor:[15,15]}),interactive:false,keyboard:false,zIndexOffset:2000});
const legDur=i=>i<1?0:Math.max(1400,Math.min(4200,900+legMi(i)*22));
function stopAnim(){cancelAnimationFrame(animRaf);animRaf=0;traveler.remove();}
function animLeg(i){stopAnim();animCur=i;const pts=legPts(i);if(pts.length<2){here.setLatLng(pts[0]);return}
  const cum=[0];for(let j=1;j<pts.length;j++)cum.push(cum[j-1]+hav(pts[j-1],pts[j]));const total=cum[cum.length-1]||1;
  const dur=legDur(i),t0=performance.now(),sea=!!STOPS[i].sea;
  traveler.setIcon(L.divIcon({className:'',html:`<div class="traveler ${sea?'sea':'land'}">${sea?'⛵':'🚶'}</div>`,iconSize:[30,30],iconAnchor:[15,15]}));
  traveler.setLatLng(pts[0]).addTo(routeLayer);here.setLatLng(pts[0]);lastLeg.setLatLngs([pts[0]]);
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const step=now=>{const k=Math.min(1,(now-t0)/dur),d=ease(k)*total;let j=1;while(j<cum.length-1&&cum[j]<d)j++;
    const f=(d-cum[j-1])/((cum[j]-cum[j-1])||1),pa=pts[j-1],pb=pts[j],q=[pa[0]+(pb[0]-pa[0])*f,pa[1]+(pb[1]-pa[1])*f];
    lastLeg.setLatLngs([...pts.slice(0,j),q]);traveler.setLatLng(q);
    if(k<1)animRaf=requestAnimationFrame(step);else{traveler.remove();animRaf=0;here.setLatLng(pts[pts.length-1]);lastLeg.setLatLngs(pts)}};
  animRaf=requestAnimationFrame(step);}""")
rep("addAttribution('Places: <a href=\"https://www.openbible.info/geo/\">OpenBible.info</a> CC BY · Natural Earth')",
    "addAttribution('Places: <a href=\"https://www.openbible.info/geo/\">OpenBible.info</a> CC BY · Routes: <a href=\"https://github.com/ubsicap/ubs-open-license/tree/main/ubs-bible-routes\">UBS Bible Routes</a> (Ritmeyer) CC BY-SA · Natural Earth')")
b = '<p class="note"><b>Line styles:</b>'
assert s.count(b) == 1
s = s.replace(b, '<p class="note"><b>Paths:</b> most land legs follow drawn routes from UBS Bible Routes (© United Bible Societies 2023, routes by Dr. Leen Ritmeyer, CC BY-SA 4.0). They show a likely road between the stops, not a record of the exact path taken. The derived path data is shared under the same license.</p>\n  ' + b)
i = s.rfind('</style>')
s = s[:i] + ".traveler{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#fff;border:2px solid var(--red);box-shadow:0 2px 6px #0005;font-size:17px;line-height:1}.traveler.sea{border-color:#2f6f8f}\n" + s[i:]
p.write_text(s); print('patched')
