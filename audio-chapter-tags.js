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
consoleBox.innerHTML='<div class="audio-timing-heading"><strong>Timing recorder</strong><span>Draft marks save on this device</span></div><div class="audio-timing-selectors"><label for="timing-chapter">Chapter <select id="timing-chapter"></select></label><label for="timing-verse">Verse <select id="timing-verse"></select></label></div><div class="audio-record-buttons"><button type="button" id="mark-chapter-start" aria-label="Start chapter">● Start chapter</button><button type="button" id="mark-chapter-end" aria-label="End chapter">■ End chapter</button><button type="button" id="mark-verse-start" aria-label="Start verse">● Start verse</button><button type="button" id="mark-verse-end" aria-label="End verse">■ End verse</button></div><p id="timing-live" role="status" aria-live="polite">Load a recording to mark its timing.</p><p id="timing-progress"></p><div class="audio-timing-actions"><button id="timing-export" type="button">Export all timing marks</button><label class="import" for="timing-import">Restore timing marks <input id="timing-import" type="file" accept=".json,application/json"></label></div><details><summary>View and correct saved times</summary><div id="timing-list"></div></details><p class="audio-note">Start and end marks use the recording clock. Rewind and press a button again to correct its time. Export regularly, then upload the JSON here. These marks remain unreviewed.</p>';
panel.querySelector('#audio-clock').after(consoleBox);
const $=id=>consoleBox.querySelector('#'+id),chapter=$('timing-chapter'),verse=$('timing-verse'),live=$('timing-live');
const ids=['mark-chapter-start','mark-chapter-end','mark-verse-start','mark-verse-end'];
const fmt=ms=>Math.floor(ms/60000)+':'+String((ms%60000/1000).toFixed(2)).padStart(5,'0');
const slot=s=>String(s.section).padStart(3,'0');
const cmarks=s=>chapters[slot(s)]?.chapters||{};
const vmarks=s=>verses[slot(s)]?.verses||{};
const ref=(s,c,v)=>s.book+'.'+c+'.'+v;
let displayed=null,loadedChapter=null,loadedBook=null,lastClock=-1,mode=null;
const flash=button=>{
 for(const id of ids){const b=$(id);b.classList.toggle('is-armed',b===button);b.setAttribute('aria-pressed',String(b===button))}
 button.classList.add('is-recorded');setTimeout(()=>button.classList.remove('is-recorded'),1000);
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
  verse.value=String(Array.from(verse.options).find(o=>!vmarks(s)[ref(s,c,o.value)]?.startMs)?.value||1);
  render(true);
 }catch{if(loadedChapter!==key)return;verse.replaceChildren();verse.add(new Option('Unavailable',''));live.textContent='Download the Bible text while online to mark verses.'}
}
function render(force=false){
 const snap=player.snapshot(),s=snap.selected;
 if(!s){live.textContent='Choose a chapter with a recording.';ids.forEach(id=>$(id).disabled=true);return}
 const id=slot(s),currentChapter=Number(location.hash.match(/^#\d+\.(\d+)\./)?.[1]);
 if(displayed!==id){
  displayed=id;chapter.replaceChildren();for(let n=s.chapterStart;n<=s.chapterEnd;n++)chapter.add(new Option(String(n),String(n)));
  chapter.value=String(currentChapter>=s.chapterStart&&currentChapter<=s.chapterEnd?currentChapter:s.chapterStart);
  loadedChapter=null;force=true;
 }
 const c=Number(chapter.value),v=Number(verse.value);
 if(loadedChapter!==s.book+'.'+c)verseOptions(s,c);
 const active=snap.loaded&&snap.section?.section===s.section;
 const verseReady=Number.isInteger(v)&&v>0&&loadedChapter===s.book+'.'+c&&verse.value!=='';
 $('mark-chapter-start').disabled=!active;
 $('mark-chapter-end').disabled=!active||!Number.isSafeInteger(cmarks(s)[c]?.startMs);
 $('mark-verse-start').disabled=!active||!verseReady;
 $('mark-verse-end').disabled=!active||!verseReady||!Number.isSafeInteger(vmarks(s)[ref(s,c,v)]?.startMs);
 if(!active)live.textContent='Press Play to load section '+id+' before marking.';
 else if(force||Math.floor(snap.time)!==lastClock){lastClock=Math.floor(snap.time);live.textContent='Recording '+fmt(Math.round(snap.time*1000))+' · section '+id;}
 if(!force)return;
 const chapterCount=Object.keys(cmarks(s)).length,verseCount=Object.keys(vmarks(s)).length;
 $('timing-progress').textContent='Section '+id+' · '+chapterCount+' chapter marks · '+verseCount+' verse marks';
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
for(const [id,kind,edge] of [['mark-chapter-start','chapter','start'],['mark-chapter-end','chapter','end'],['mark-verse-start','verse','start'],['mark-verse-end','verse','end']]){
 $(id).onclick=()=>{
  const snap=player.snapshot(),s=snap.selected,c=Number(chapter.value),v=Number(verse.value);
  if(!s||!snap.loaded||snap.section?.section!==s.section||!Number.isFinite(snap.time)||snap.time<0||snap.time>=snap.duration)return;
  const ms=Math.round(snap.time*1000),name=kind==='chapter'?'chapter '+c:'verse '+ref(s,c,v);
  if(kind==='verse'&&(!Number.isInteger(v)||v<1))return;
  const key=kind==='chapter'?c:ref(s,c,v);
  const map=kind==='chapter'?cmarks(s):vmarks(s);
  if(edge==='end'&&!Number.isSafeInteger(map[key]?.startMs)){live.textContent='Mark the start of '+name+' first.';return}
  if(edge==='end'&&ms<=map[key].startMs){live.textContent='End must come after the start. Move forward and try again.';return}
  const prior=map[key]?.[edge+'Ms'];
  if(Number.isSafeInteger(prior)&&!confirm('Replace '+name+' '+edge+' at '+fmt(prior)+'?'))return;
  if(kind==='chapter')chapters[slot(s)]??={book:s.book,file:s.file,sha1:s.sha1,bytes:s.bytes,chapters:{}};
  else verses[slot(s)]??={file:s.file,sha1:s.sha1,verses:{}};
  const target=kind==='chapter'?chapters[slot(s)].chapters:verses[slot(s)].verses;
  target[key]??={capturedAt:new Date().toISOString(),status:'user-marked-unreviewed'};
  target[key][edge+'Ms']=ms;
  if(edge==='start'&&Number.isSafeInteger(target[key].endMs)&&target[key].endMs<=ms)delete target[key].endMs;
  if(!save())return;
  flash($(id));
  if(kind==='chapter'&&edge==='end'&&chapter.selectedIndex<chapter.options.length-1){chapter.selectedIndex++;verseOptions(s,Number(chapter.value))}
  if(kind==='verse'&&edge==='end'&&verse.selectedIndex<verse.options.length-1)verse.selectedIndex++;
  render(true);live.textContent='Saved '+name+' '+edge+' at '+fmt(ms)+'.';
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