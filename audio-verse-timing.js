(() => {
'use strict';
const player=window.ScriptureAtlasAudio;
if(!player)return;
const KEY='scripture-atlas-audio-verse-drafts-v1', SOURCE='librivox-armenta-kjv-original-128k';
let drafts={};try{drafts=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
let reviewed={};
const host=document.createElement('section');host.className='audio-verse-workspace';host.setAttribute('aria-label','Verse timing workspace');
host.innerHTML='<details><summary>Capture verse starts · Genesis 1 pilot</summary><p>Listen to section 001, then mark each verse when its first spoken word begins. Draft marks stay on this device and never drive highlighting. Export for independent listening review.</p><div class="audio-controls"><label for="verse-number">Genesis 1 verse <select id="verse-number"></select></label><button id="verse-mark" type="button">Mark spoken start</button><button id="verse-remove" type="button">Remove selected</button></div><p id="verse-progress" role="status" aria-live="polite"></p><ol id="verse-list"></ol><button id="verse-export" type="button">Export verse drafts</button><label class="import" for="verse-import">Restore verse drafts <input id="verse-import" type="file" accept=".json,application/json"></label><p>Keep your exported JSON. Clearing site data may erase local timing drafts.</p></details><p id="verse-coverage" role="status">Checking reviewed verse coverage…</p>';
document.querySelector('.audio-panel').append(host);
const $=id=>host.querySelector('#'+id), select=$('verse-number'), section=()=>player.inventory().find(s=>s.section===1);
for(let n=1;n<=31;n++)select.add(new Option(String(n),String(n)));
const fmt=ms=>(ms/1000).toFixed(2)+'s';
function validDrafts(data){
 if(data?.schema!=='scripture-atlas-verse-drafts-v1'||data.sourceId!==SOURCE||!data.sections||typeof data.sections!=='object'||Array.isArray(data.sections))throw Error('Wrong verse draft format');
 const s=section(),entry=data.sections['001'];if(!s||Object.keys(data.sections).some(k=>k!=='001')||!entry||entry.file!==s.file||entry.sha1!==s.sha1||!entry.verses||typeof entry.verses!=='object'||Array.isArray(entry.verses))throw Error('Section does not match the recording');
 const values={};for(const [k,v] of Object.entries(entry.verses)){if(!/^1\.1\.([1-9]|[12][0-9]|3[01])$/.test(k)||!Number.isSafeInteger(v.startMs)||v.startMs<0||v.startMs>=s.durationSec*1000)throw Error('Invalid verse or time');values[k]={startMs:v.startMs,capturedAt:typeof v.capturedAt==='string'?v.capturedAt:''}}
 return {'001':{file:s.file,sha1:s.sha1,verses:values}};
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(drafts));return true}catch{$('verse-progress').textContent='Storage full. Export drafts now.';return false}}
function render(){
 const s=section(),entry=drafts['001']?.verses||{},snap=player.snapshot(),active=s&&snap.section?.section===1&&snap.loaded;
 $('verse-mark').disabled=!active;$('verse-remove').disabled=!entry['1.1.'+select.value];
 $('verse-progress').textContent=Object.keys(entry).length+' of 31 Genesis 1 verse starts captured (unreviewed)'+(active?' · recording '+fmt(Math.round(snap.time*1000)):' · load section 001 to mark');
 const list=$('verse-list');list.replaceChildren();for(const [key,v] of Object.entries(entry).sort((a,b)=>Number(a[0].split('.')[2])-Number(b[0].split('.')[2]))){const li=document.createElement('li'),button=document.createElement('button');button.type='button';button.textContent=key+' · '+fmt(v.startMs);button.onclick=()=>{select.value=key.split('.')[2];if(!player.seek(1,v.startMs/1000))$('verse-progress').textContent='Load section 001 before previewing.'};li.append(button);list.append(li)}
}
$('verse-mark').onclick=()=>{const snap=player.snapshot(),s=section(),key='1.1.'+select.value;if(!s||snap.section?.section!==1||!snap.loaded||!Number.isFinite(snap.time)||snap.time<0||snap.time>=snap.duration)return;const ms=Math.round(snap.time*1000);const prior=drafts['001']?.verses?.[key];if(prior&&!confirm('Replace '+key+' at '+fmt(prior.startMs)+'?'))return;drafts['001']??={file:s.file,sha1:s.sha1,verses:{}};drafts['001'].verses[key]={startMs:ms,capturedAt:new Date().toISOString()};if(save()){if(Number(select.value)<31)select.value=String(Number(select.value)+1);render()}};
$('verse-remove').onclick=()=>{const entry=drafts['001']?.verses,key='1.1.'+select.value;if(!entry?.[key]||!confirm('Remove '+key+'?'))return;delete entry[key];save();render()};
select.onchange=render;
$('verse-export').onclick=()=>{const data={schema:'scripture-atlas-verse-drafts-v1',sourceId:SOURCE,timebase:'milliseconds from original section MP3 start',review:'user-marked-unreviewed',exportedAt:new Date().toISOString(),sections:drafts};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='scripture-atlas-verse-drafts-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)};
$('verse-import').onchange=async e=>{try{const file=e.target.files?.[0];if(!file)return;if(file.size>1048576)throw Error('File too large');const next=validDrafts(JSON.parse(await file.text()));if(!confirm('Replace your saved Genesis 1 verse drafts?'))return;drafts=next;save();render()}catch(err){$('verse-progress').textContent='Restore failed: '+err.message}finally{e.target.value=''}};
function validateReviewed(data){
 const inventory=player.inventory();if(data?.schema!=='scripture-atlas-reviewed-verses-v1'||data.sourceId!==SOURCE||!Array.isArray(data.passages))throw Error('Invalid reviewed timing sidecar');
 const result={};for(const passage of data.passages){
  const s=inventory.find(x=>x.section===passage.section);
  if(!s||s.file!==passage.file||s.sha1!==passage.sha1||passage.reviewStatus!=='approved'||!passage.reviewer||!passage.reviewedAt||!passage.textSource||!Array.isArray(passage.verses)||!passage.verses.length)throw Error('Unreviewed or mismatched passage');
  let last=-1;for(const v of passage.verses){
   if(!/^\d+\.\d+\.\d+$/.test(v.ref)||!Number.isSafeInteger(v.startMs)||!Number.isSafeInteger(v.endMs)||v.startMs<0||v.startMs>=v.endMs||v.endMs>s.durationSec*1000+2000||v.startMs<last||result[v.ref])throw Error('Invalid reviewed verse interval');
   const [b,c,n]=v.ref.split('.').map(Number);
   if(b!==s.book||c<s.chapterStart||c>s.chapterEnd||n<1||!v.reviewed)throw Error('Verse identity or review missing');
   result[v.ref]={section:s.section,startMs:v.startMs,endMs:v.endMs};
   last=v.endMs;
  }
 }
 return result;
}
let active=null;
function follow(){
 const snap=player.snapshot(),ms=snap.time*1000,ref=Object.entries(reviewed).find(([,v])=>v.section===snap.section?.section&&ms>=v.startMs&&ms<v.endMs)?.[0]||null;
 if(active!==ref){document.querySelector('.spoken-verse')?.classList.remove('spoken-verse');active=ref;if(ref){const el=Array.from(document.querySelectorAll('#passage .verse')).find(x=>x.dataset.verseRef===ref);el?.classList.add('spoken-verse');if(el&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&document.visibilityState==='visible')el.scrollIntoView({block:'nearest',behavior:'smooth'})}}
 document.querySelectorAll('#passage .verse').forEach(el=>{const key=el.dataset.verseRef;el.classList.toggle('spoken-seek',!!reviewed[key]&&reviewed[key].section===snap.selected?.section);el.classList.toggle('spoken-verse',key===active)});
}
document.querySelector('#passage').addEventListener('click',async e=>{if(e.target.closest('a,button'))return;const el=e.target.closest('.verse'),v=reviewed[el?.dataset.verseRef];if(!v||v.section!==player.snapshot().selected?.section)return;await player.seekReviewed(v.section,v.startMs/1000)});
const observer=new MutationObserver(follow);observer.observe(document.querySelector('#passage'),{childList:true});
window.addEventListener('scripture-audio-update',()=>{render();follow()});
fetch('audio/reviewed-verses.json').then(r=>{if(!r.ok)throw Error('Reviewed timing file unavailable');return r.json()}).then(data=>{reviewed=validateReviewed(data);$('verse-coverage').textContent=Object.keys(reviewed).length+' verses have reviewed spoken timing. Tap an underlined verse to seek; the blue shading follows the spoken verse.';follow()}).catch(e=>{$('verse-coverage').textContent='Spoken verse timing unavailable: '+e.message});
render();
})();