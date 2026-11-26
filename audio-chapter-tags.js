/* Unified manual timing console. Draft marks never drive public playback. */
(() => {
'use strict';
const player=window.ScriptureAtlasAudio;if(!player)return;
const SOURCE='librivox-armenta-kjv-original-128k';
const CHAPTER_KEY='scripture-atlas-audio-chapter-tags-v1';
const VERSE_KEY='scripture-atlas-audio-verse-drafts-v1';
let chapters={},verses={};
try{chapters=JSON.parse(localStorage.getItem(CHAPTER_KEY)||'{}')}catch{}
try{verses=JSON.parse(localStorage.getItem(VERSE_KEY)||'{}')?.sections||{}}catch{}
const panel=document.querySelector('.audio-panel');
const consoleBox=document.createElement('section');consoleBox.id='audio-timing-studio';consoleBox.className='audio-timing-studio';
consoleBox.setAttribute('aria-label','Audio timing recorder');
consoleBox.innerHTML='<div class="audio-timing-heading"><strong>Timing recorder</strong><span>Draft marks save on this device</span></div><div class="audio-timing-selectors"><label for="timing-chapter">Chapter <select id="timing-chapter"></select></label><label for="timing-verse">Verse <select id="timing-verse"></select></label></div><div class="audio-record-buttons"><button type="button" id="mark-chapter-start" aria-label="Start chapter"><span class="record-icon" aria-hidden="true">REC</span><span>Chapter start</span></button><button type="button" id="mark-verse-start" aria-label="Start verse"><span class="record-icon" aria-hidden="true">REC</span><span>Verse start</span></button></div><details class="timing-menu"><summary>Timing progress and tools</summary><p id="timing-live" role="status" aria-live="polite">Load a recording to mark its timing.</p><p id="timing-progress"></p><details class="timing-progress-details"><summary>Chapter timing details</summary><div id="timing-map" class="audio-timing-map" aria-label="Chapter timing progress"></div></details><details class="timing-data"><summary>Export, restore and correct marks</summary><div class="audio-timing-actions"><button id="timing-export" type="button">Export all timing marks</button><label class="import" for="timing-import">Restore timing marks <input id="timing-import" type="file" accept=".json,application/json"></label></div><div id="timing-list"></div><p class="audio-note">Tap Chapter start at the first spoken word. Keep marking verses while reading that chapter. Tap Chapter start again at the next chapter’s first word; the Bible then opens that chapter and closes the previous mark. Rewind and replace a mark to correct it. Export regularly; marks remain unreviewed.</p></details></details>';
panel.querySelector('#audio-clock').after(consoleBox);
const $=id=>consoleBox.querySelector('#'+id),chapter=$('timing-chapter'),verse=$('timing-verse'),live=$('timing-live');
const ids=['mark-chapter-start','mark-verse-start'];
const fmt=ms=>Math.floor(ms/60000)+':'+String((ms%60000/1000).toFixed(2)).padStart(5,'0');
const slot=s=>String(s.section).padStart(3,'0');
const cmarks=s=>chapters[slot(s)]?.chapters||{};
const vmarks=s=>verses[slot(s)]?.verses||{};
const ref=(s,c,v)=>s.book+'.'+c+'.'+v;
let displayed=null,loadedChapter=null,loadedBook=null,lastClock=-1,lastDuration=NaN,lastReaderRef=null;
const markerLane=panel.querySelector("#audio-markers"),recordButtons=consoleBox.querySelector(".audio-record-buttons");
const dockPlay=document.createElement('button');dockPlay.id='timing-dock-play';dockPlay.type='button';dockPlay.setAttribute('aria-label','Play recording');dockPlay.onclick=()=>panel.querySelector('#audio-play').click();recordButtons.prepend(dockPlay);
function dock(){
 const bounds=document.querySelector("#passage").getBoundingClientRect(),mainPlay=panel.querySelector('#audio-play');
 const visible=bounds.top<innerHeight-48&&bounds.bottom>72;
 recordButtons.classList.toggle("is-reading-dock",visible);
 document.body.classList.toggle("audio-reading-docked",visible&&matchMedia("(max-width:520px)").matches);
 const playing=mainPlay.getAttribute('aria-label')==='Pause recording';
 dockPlay.setAttribute('aria-label',playing?'Pause recording':'Play recording');dockPlay.classList.toggle('is-playing',playing);dockPlay.disabled=mainPlay.disabled;
}
window.addEventListener("scroll",dock,{passive:true});window.addEventListener("resize",dock);
const flash=button=>{
 button.classList.add('is-recorded');setTimeout(()=>button.classList.remove('is-recorded'),1200);
};
function save(){
 try{
  localStorage.setItem(CHAPTER_KEY,JSON.stringify(chapters));
  localStorage.setItem(VERSE_KEY,JSON.stringify(verses));
  return true;
 }catch{live.textContent='Browser storage is full. Export your marks now.';return false}
}
async function verseOptions(s,c){
 const key=s.book+'.'+c;if(loadedChapter===key)return;
 loadedChapter=key;verse.replaceChildren();verse.add(new Option('Loading…',''));
 try{
  if(!loadedBook||loadedBook.book!==s.book){
   const index=await fetch('data/books.json').then(r=>r.json());
   const data=await fetch('data/'+index[s.book-1].file).then(r=>r.json());
   loadedBook={book:s.book,data};
  }
  if(loadedChapter!==key)return;
  const count=loadedBook.data[c-1]?.length;
  if(!Number.isInteger(count)||count<1)throw Error('Chapter text unavailable');
  verse.replaceChildren();for(let n=1;n<=count;n++)verse.add(new Option(String(n),String(n)));
  verse.value=String(Array.from(verse.options).find(o=>!Number.isSafeInteger(vmarks(s)[ref(s,c,o.value)]?.startMs))?.value||1);
  render(true);
 }catch{if(loadedChapter!==key)return;verse.replaceChildren();verse.add(new Option('Unavailable',''));live.textContent='Download the Bible text while online to mark verses.'}
}
function render(force=false){
 const snap=player.snapshot(),s=snap.selected;
 if(!s){live.textContent='Choose a chapter with a recording.';ids.forEach(id=>$(id).disabled=true);return}
 const id=slot(s),readerRef=location.hash.match(/^#(\d+)\.(\d+)\./);
 const currentChapter=Number(readerRef?.[1])===s.book?Number(readerRef[2]):NaN;
 const readerChanged=readerRef?.[0]!==lastReaderRef;
 lastReaderRef=readerRef?.[0]||null;
 if(displayed!==id){
  displayed=id;chapter.replaceChildren();for(let n=s.chapterStart;n<=s.chapterEnd;n++)chapter.add(new Option(String(n),String(n)));
  chapter.value=String(currentChapter>=s.chapterStart&&currentChapter<=s.chapterEnd?currentChapter:s.chapterStart);
  loadedChapter=null;force=true;
 }else if(readerChanged&&currentChapter>=s.chapterStart&&currentChapter<=s.chapterEnd&&Number(chapter.value)!==currentChapter){
  chapter.value=String(currentChapter);
  loadedChapter=null;force=true;
 }
 const c=Number(chapter.value),v=Number(verse.value);
 const nextChapter=Number.isSafeInteger(cmarks(s)[c]?.startMs)&&c<s.chapterEnd?c+1:c;
 if(loadedChapter!==s.book+'.'+c)verseOptions(s,c);
 const active=snap.loaded&&snap.section?.section===s.section;
 if(Number.isFinite(snap.duration)&&snap.duration!==lastDuration){lastDuration=snap.duration;force=true}
 const bookName=document.querySelector('#jump-book').options[s.book-1]?.textContent||'Book';
 recordButtons.dataset.ref=bookName+' '+c+' · Verse '+(v||'—');dock();
 const verseReady=Number.isInteger(v)&&v>0&&loadedChapter===s.book+'.'+c&&verse.value!=='';
 $('mark-chapter-start').disabled=!active;
 $('mark-chapter-start').setAttribute('aria-label','Mark chapter '+nextChapter+' start');
 $('mark-chapter-start').querySelector('span:last-child').textContent='Chapter '+nextChapter+' start';
 $('mark-verse-start').disabled=!active||!verseReady;
 $('mark-chapter-start').setAttribute('aria-pressed',String(Number.isSafeInteger(cmarks(s)[c]?.startMs)));
 $('mark-verse-start').setAttribute('aria-pressed',String(verseReady&&Number.isSafeInteger(vmarks(s)[ref(s,c,v)]?.startMs)));
 if(!active)live.textContent='Press Play to load section '+id+' before marking.';
 else if(force||Math.floor(snap.time)!==lastClock){lastClock=Math.floor(snap.time);live.textContent='Recording '+fmt(Math.round(snap.time*1000))+' · section '+id;}
 if(!force)return;
 const chapterCount=Object.keys(cmarks(s)).length,verseCount=Object.keys(vmarks(s)).length;
 $('timing-progress').textContent='Chapter '+c+' · '+Array.from(verse.options).filter(o=>Number.isSafeInteger(vmarks(s)[ref(s,c,Number(o.value))]?.startMs)).length+' / '+Array.from(verse.options).filter(o=>Number(o.value)>0).length+' verse starts marked · next verse '+(v||'—')+'.';
 markerLane.replaceChildren();
 if(Number.isFinite(snap.duration)&&snap.duration>0){
  const marks=[...Object.entries(cmarks(s)).map(([n,m])=>({label:'Chapter '+n,m,kind:'chapter'})),...Object.entries(vmarks(s)).map(([n,m])=>({label:'Verse '+n,m,kind:'verse'}))];
  for(const {label,m,kind} of marks){
   if(!Number.isSafeInteger(m.startMs)||m.startMs<0||m.startMs>snap.duration*1000)continue;
   const tick=document.createElement('span');tick.className='audio-marker '+kind;tick.style.left=Math.min(100,Math.max(0,m.startMs/(snap.duration*1000)*100))+'%';tick.title=label+' '+fmt(m.startMs);
   markerLane.append(tick);
  }
 }
 const mapBox=$('timing-map');mapBox.replaceChildren();
 const options=Array.from(verse.options).filter(o=>Number.isInteger(Number(o.value))&&Number(o.value)>0);
 if(options.length){
  const marked=options.filter(o=>Number.isSafeInteger(vmarks(s)[ref(s,c,Number(o.value))]?.startMs)).length;
  const closed=options.filter(o=>Number.isSafeInteger(vmarks(s)[ref(s,c,Number(o.value))]?.endMs)).length;
  const chapterMark=cmarks(s)[c];
  const summary=document.createElement('strong');
  summary.textContent='Chapter '+c+': '+marked+' / '+options.length+' verse starts marked · '+closed+' closed · chapter start '+(Number.isSafeInteger(chapterMark?.startMs)?fmt(chapterMark.startMs):'pending');
  const grid=document.createElement('div');grid.className='audio-timing-grid';
  for(const o of options){
   const n=Number(o.value),m=vmarks(s)[ref(s,c,n)],button=document.createElement('button');
   button.type='button';button.textContent=String(n);
   button.setAttribute('aria-label','Verse '+n+': '+(Number.isSafeInteger(m?.startMs)?'marked at '+fmt(m.startMs)+(Number.isSafeInteger(m.endMs)?', closed at '+fmt(m.endMs):', end pending'):'not marked'));
   button.setAttribute('aria-current',String(n===v));
   button.className=Number.isSafeInteger(m?.endMs)?'is-closed':Number.isSafeInteger(m?.startMs)?'is-open':'';
   button.onclick=()=>{verse.value=String(n);render(true)};
   grid.append(button);
  }
  const legend=document.createElement('p');legend.className='timing-legend';legend.textContent='White: unmarked · amber: start marked, end open · green: closed. Tap a number to select that verse.';
  mapBox.append(summary,grid,legend);
 }else mapBox.textContent='Verse progress loads with the Bible text.';

 const list=$('timing-list');list.replaceChildren();
 const rows=[];
 for(const [n,m] of Object.entries(cmarks(s)))rows.push({label:'Chapter '+n,mark:m,kind:'chapter',key:n});
 for(const [n,m] of Object.entries(vmarks(s)))rows.push({label:'Verse '+n,mark:m,kind:'verse',key:n});
 rows.sort((a,b)=>(a.mark.startMs??Infinity)-(b.mark.startMs??Infinity));
 if(!rows.length)list.textContent='No marks for this recording yet.';
 for(const row of rows){
  const item=document.createElement('div');item.className='audio-timing-row';
  const caption=document.createElement('span');caption.textContent=row.label+'  '+fmt(row.mark.startMs)+(Number.isSafeInteger(row.mark.endMs)?' → '+fmt(row.mark.endMs):' → end pending');
  const jump=document.createElement('button');jump.type='button';jump.textContent='Go to start';jump.onclick=()=>{if(!player.seek(s.section,row.mark.startMs/1000))live.textContent='Load this recording before seeking.'};
  const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.onclick=()=>{
   if(!confirm('Remove '+row.label+' timing marks?'))return;
   delete (row.kind==='chapter'?cmarks(s):vmarks(s))[row.key];save();render(true);
  };
  item.append(caption,jump,remove);list.append(item);
 }
}
for(const [id,kind] of [['mark-chapter-start','chapter'],['mark-verse-start','verse']]){
 $(id).onclick=()=>{
  const snap=player.snapshot(),s=snap.selected,readingChapter=Number(chapter.value),v=Number(verse.value);
  if(!s||!snap.loaded||snap.section?.section!==s.section||!Number.isFinite(snap.time)||snap.time<0||snap.time>=snap.duration)return;
  const c=kind==='chapter'&&Number.isSafeInteger(cmarks(s)[readingChapter]?.startMs)&&readingChapter<s.chapterEnd?readingChapter+1:readingChapter;
  const ms=Math.round(snap.time*1000),name=kind==='chapter'?'chapter '+c:'verse '+ref(s,c,v);
  if(kind==='verse'&&(!Number.isInteger(v)||v<1))return;
  const key=kind==='chapter'?c:ref(s,c,v);
  if(kind==='chapter')chapters[slot(s)]??={book:s.book,file:s.file,sha1:s.sha1,bytes:s.bytes,chapters:{}};
  else verses[slot(s)]??={file:s.file,sha1:s.sha1,verses:{}};
  const map=kind==='chapter'?cmarks(s):vmarks(s);
  const prior=map[key]?.startMs;
  if(Number.isSafeInteger(prior)&&!confirm('Replace '+name+' start at '+fmt(prior)+'?'))return;
  // The latest earlier open mark ends precisely when the next start is captured.
  // Never overwrite a manually set end, and do not close a mark in the wrong order.
  const previous=Object.entries(map).filter(([n,m])=>n!==String(key)&&Number.isSafeInteger(m.startMs)&&m.startMs<ms&&!Number.isSafeInteger(m.endMs)).sort((a,b)=>b[1].startMs-a[1].startMs)[0];
  if(previous)previous[1].endMs=ms,previous[1].endBasis='next-start';
  map[key]??={capturedAt:new Date().toISOString(),status:'user-marked-unreviewed'};
  map[key].startMs=ms;
  if(Number.isSafeInteger(map[key].endMs)&&map[key].endMs<=ms)delete map[key].endMs;
  if(!save())return;
  flash($(id));
  if(kind==='chapter'&&c!==readingChapter){
   // Navigate with the reader's controls: changing the URL hash alone does
   // not change its in-memory position or rendered Bible text.
   const bookSelect=document.querySelector('#jump-book');
   const chapterSelect=document.querySelector('#jump-chapter');
   bookSelect.value=String(s.book-1);
   bookSelect.dispatchEvent(new Event('change'));
   chapterSelect.value=String(c-1);
   document.querySelector('#jump-go').click();
   chapter.value=String(c);
   verseOptions(s,c);
  }
  if(kind==='verse'&&verse.selectedIndex<verse.options.length-1)verse.selectedIndex++;
  render(true);live.textContent='Saved '+name+' start at '+fmt(ms)+(previous?'; closed previous at the same time.':'.');
 };
}
chapter.onchange=()=>{verseOptions(player.snapshot().selected,Number(chapter.value));render(true)};
verse.onchange=()=>render(true);
$('timing-export').onclick=()=>{
 const data={schema:'scripture-atlas-audio-timing-drafts-v1',sourceId:SOURCE,timebase:'milliseconds from original 128kbps MP3 start',review:'user-marked-unreviewed',exportedAt:new Date().toISOString(),chapters,verses};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='scripture-atlas-audio-timing-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
};
$('timing-import').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  if(file.size>1048576)throw Error('File too large');
  const data=JSON.parse(await file.text());
  if(data.schema==='scripture-atlas-chapter-tags-v1')data.chapters=data.sections,data.verses={};
  if(data.schema==='scripture-atlas-verse-drafts-v1')data.verses=data.sections,data.chapters={};
  if(!['scripture-atlas-audio-timing-drafts-v1','scripture-atlas-chapter-tags-v1','scripture-atlas-verse-drafts-v1'].includes(data.schema)||data.sourceId!==SOURCE||!data.chapters||!data.verses||Array.isArray(data.chapters)||Array.isArray(data.verses))throw Error('Wrong timing file');
  const index=player.inventory(),check=(obj,isVerse)=>{
   for(const [id,entry] of Object.entries(obj)){
    if(!/^\d{3}$/.test(id))throw Error('Invalid section');
    const s=index.find(x=>x.section===Number(id));
    if(!s||entry.file!==s.file||entry.sha1!==s.sha1||!entry[isVerse?'verses':'chapters'])throw Error('Source mismatch in section '+id);
    for(const [n,m] of Object.entries(entry[isVerse?'verses':'chapters'])){
     const parts=isVerse?n.split('.').map(Number):[s.book,Number(n)];
     if(parts[0]!==s.book||parts[1]<s.chapterStart||parts[1]>s.chapterEnd||(isVerse&&(!Number.isInteger(parts[2])||parts[2]<1))||!Number.isSafeInteger(m.startMs)||m.startMs<0||m.startMs>s.durationSec*1000+2000||m.endMs!==undefined&&(!Number.isSafeInteger(m.endMs)||m.endMs<=m.startMs||m.endMs>s.durationSec*1000+2000))throw Error('Invalid timing in section '+id);
    }
   }
  };
  check(data.chapters,false);check(data.verses,true);
  if(!confirm('Restore timing marks? Matching sections will replace marks on this device.'))return;
  chapters={...chapters,...data.chapters};verses={...verses,...data.verses};save();render(true);
 }catch(err){live.textContent='Restore failed: '+err.message}finally{e.target.value=''}
};
window.addEventListener('scripture-audio-update',()=>render());
render(true);
})();
