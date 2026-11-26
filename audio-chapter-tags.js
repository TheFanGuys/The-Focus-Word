(() => {
'use strict';
const player=window.ScriptureAtlasAudio;
if(!player)return;
const key='scripture-atlas-audio-chapter-tags-v1';
let marks={};try{marks=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
const host=document.createElement('section');host.className='audio-tags';host.setAttribute('aria-label','Chapter timing workspace');
host.innerHTML='<details><summary>Saved chapter marks · export & restore</summary><p>Tap a saved mark to return to that recording position. Export your JSON backup and upload it here for review. Draft marks do not change public playback.</p><div class="audio-controls"><label for="tag-chapter">Chapter <select id="tag-chapter"></select></label><button id="tag-now" type="button">Mark start now</button><button id="tag-remove" type="button">Remove mark</button></div><p id="tag-clock"></p><p id="tag-progress" role="status" aria-live="polite"></p><ol id="tag-list"></ol><button id="tag-export" type="button">Export all chapter marks</button><label class="import" for="tag-import">Restore exported marks <input id="tag-import" type="file" accept="application/json,.json"></label><p class="audio-note">Export regularly. Clearing site data can erase marks that have not been exported.</p></details>';
document.querySelector('.audio-panel').append(host);
const $=id=>document.getElementById(id),select=$('tag-chapter'),progress=$('tag-progress');
const main=document.querySelector('.audio-panel > .audio-controls');
const chapterLabel=host.querySelector('label[for="tag-chapter"]');
main.querySelector('#audio-play').after(chapterLabel,$('tag-now'));
const secondary=document.createElement('div');secondary.className='audio-controls audio-secondary';
$('audio-clock').after(secondary);
for(const id of ['audio-prev','audio-next','audio-prev-section','audio-next-section'])secondary.append($(id));
secondary.append(main.querySelector('label[for="audio-rate"]'));
const live=document.createElement('div');live.className='audio-tag-live';main.after(live);live.append($('tag-clock'),progress);

const sid=s=>String(s.section).padStart(3,'0');
const times=s=>marks[sid(s)]?.chapters||{};
const fmt=n=>Math.floor(n/60)+':'+String((n%60).toFixed(2)).padStart(5,'0');
let displayed='',lastSecond=-1;
function save(){try{localStorage.setItem(key,JSON.stringify(marks));return true}catch{progress.textContent='Storage full: export your marks now.';return false}}
function render(force=false){
 const {selected,section,time,loaded}=player.snapshot();
 if(!selected){progress.textContent='Choose a Bible chapter with a recording.';return}
 const id=sid(selected);
 if(displayed!==id){
   displayed=id;select.replaceChildren();
   for(let c=selected.chapterStart;c<=selected.chapterEnd;c++)select.add(new Option(String(c),String(c)));
   select.value=Array.from(select.options).find(o=>!times(selected)[o.value])?.value||String(selected.chapterStart);
   force=true;
 }
 const active=loaded&&section.section===selected.section;
 $('tag-now').disabled=!active;$('tag-remove').disabled=!times(selected)[select.value];
 if(force||Math.floor(time)!==lastSecond){lastSecond=Math.floor(time);$('tag-clock').textContent=active?'Recording at '+fmt(time):'Press Play recording to load section '+id;}
 if(!force)return;
 const entries=times(selected),count=Object.keys(entries).length,total=selected.chapterEnd-selected.chapterStart+1;
 const overall=Object.values(marks).reduce((n,v)=>n+Object.keys(v.chapters||{}).length,0);
 progress.textContent='Section '+id+': '+count+' of '+total+' starts · '+overall+' saved overall';
 const list=$('tag-list');list.replaceChildren();
 for(let c=selected.chapterStart;c<=selected.chapterEnd;c++){
   const entry=entries[c];if(!entry)continue;
   const li=document.createElement('li'),button=document.createElement('button');
   button.type='button';button.textContent='Chapter '+c+' · '+fmt(entry.startMs/1000);
   button.onclick=()=>{select.value=String(c);if(!player.seek(selected.section,entry.startMs/1000))progress.textContent='Load this section before seeking.';render(true)};
   li.append(button);list.append(li);
 }
 $('tag-remove').disabled=!entries[select.value];
}
$('tag-now').onclick=()=>{
 const {selected,section,time,duration,loaded}=player.snapshot(),c=Number(select.value);
 if(!loaded||!section||section.section!==selected?.section||!Number.isInteger(c)||c<selected.chapterStart||c>selected.chapterEnd||!Number.isFinite(time)||time<0||time>=duration){progress.textContent='Load the matching section before marking.';return}
 const id=sid(section),prior=times(section)[c];
 if(prior&&!confirm('Replace chapter '+c+' at '+fmt(prior.startMs/1000)+'?'))return;
 const ms=Math.round(time*1000);
 if(Object.entries(times(section)).some(([n,v])=>Number(n)!==c&&v.startMs===ms)){progress.textContent='Another chapter already has this exact time.';return}
 marks[id]??={book:section.book,file:section.file,sha1:section.sha1,bytes:section.bytes,chapters:{}};
 marks[id].chapters[c]={startMs:ms,capturedAt:new Date().toISOString(),status:'user-marked-unreviewed'};
 if(!save())return;
 select.value=Array.from(select.options).find(o=>Number(o.value)>c&&!times(section)[o.value])?.value||String(c);
 render(true);
};
$('tag-remove').onclick=()=>{
 const s=player.snapshot().selected,c=select.value;if(!s||!times(s)[c])return;
 if(!confirm('Remove chapter '+c+' mark?'))return;
 delete marks[sid(s)].chapters[c];save();render(true);
};
select.onchange=()=>render(true);
$('tag-export').onclick=()=>{
 const data={schema:'scripture-atlas-chapter-tags-v1',sourceId:'librivox-armenta-kjv-original-128k',exportedAt:new Date().toISOString(),timebase:'milliseconds from original 128kbps MP3 start',review:'user-marked-unreviewed',sections:marks};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='scripture-atlas-chapter-marks-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
};
$('tag-import').onchange=async event=>{
 const file=event.target.files?.[0];if(!file)return;
 try{
  if(file.size>1048576)throw Error('File too large');
  const data=JSON.parse(await file.text()), inventory=player.inventory();
  if(data.schema!=='scripture-atlas-chapter-tags-v1'||data.sourceId!=='librivox-armenta-kjv-original-128k'||!data.sections||typeof data.sections!=='object'||Array.isArray(data.sections))throw Error('Wrong audio source or format');
  const incoming={};
  for(const [id,item] of Object.entries(data.sections)){
   if(!/^\d{3}$/.test(id))throw Error('Invalid section number');
   const s=inventory.find(row=>row.section===Number(id));
   if(!s||item.file!==s.file||item.sha1!==s.sha1||item.book!==s.book||!item.chapters||typeof item.chapters!=='object'||Array.isArray(item.chapters))throw Error('Section '+id+' does not match the source');
   const chapters={};
   for(const [c,tag] of Object.entries(item.chapters)){
    const n=Number(c);
    if(!Number.isInteger(n)||n<s.chapterStart||n>s.chapterEnd||!Number.isSafeInteger(tag.startMs)||tag.startMs<0||tag.startMs>=s.durationSec*1000+2000)throw Error('Invalid time in section '+id);
    chapters[n]={startMs:tag.startMs,capturedAt:typeof tag.capturedAt==='string'?tag.capturedAt:'',status:'user-marked-unreviewed'};
   }
   incoming[id]={book:s.book,file:s.file,sha1:s.sha1,bytes:s.bytes,chapters};
  }
  if(!confirm('Restore marks? Matching sections will replace your current saved marks.'))return;
  marks={...marks,...incoming};save();render(true);
 }catch(e){progress.textContent='Restore failed: '+e.message}finally{event.target.value=''}
};
window.addEventListener('scripture-audio-update',()=>render());
render(true);
})();
