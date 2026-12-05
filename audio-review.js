/* Quick review: listen to each machine-suggested verse start (data/audio-timing/NN.json),
   nudge it if needed, and approve it. Approvals go into the same local draft store,
   export and import as the REC timing console. Nothing here publishes follow-along:
   reviewed times still have to be exported and written into the timing file. */
(() => {
'use strict';
const player=window.ScriptureAtlasAudio,T=window.ScriptureAtlasTiming;
const panel=document.querySelector('.audio-panel'),studio=document.querySelector('#audio-timing-studio');
if(!player||!T||!panel||!studio)return;
const box=document.createElement('section');box.id='quick-review';box.className='quick-review';box.setAttribute('aria-label','Quick review of suggested verse times');
box.innerHTML='<div class="qr-head"><strong>Quick review</strong><span>Check the suggested verse starts</span></div>'+
 '<p id="qr-ref" class="qr-ref">Loading…</p>'+
 '<p id="qr-text" class="qr-text" aria-live="off"></p>'+
 '<p id="qr-time" class="qr-time"></p>'+
 '<div class="qr-nudge" role="group" aria-label="Adjust time"><button type="button" data-n="-0.5" aria-label="Half second earlier">−½</button><button type="button" data-n="-0.1" aria-label="Tenth of a second earlier">−0.1</button><button type="button" id="qr-replay" class="qr-replay" aria-label="Replay">▶ Play</button><button type="button" data-n="0.1" aria-label="Tenth of a second later">+0.1</button><button type="button" data-n="0.5" aria-label="Half second later">+½</button></div>'+
 '<div class="qr-main"><button type="button" id="qr-back">‹ Back</button><button type="button" id="qr-skip">Skip</button><button type="button" id="qr-good" class="qr-good">✓ Good</button></div>'+
 '<p id="qr-status" class="qr-status" role="status" aria-live="polite"></p>'+
 '<div id="qr-done" class="qr-done" hidden></div>'+
 '<details class="qr-help"><summary>How this works</summary><p>A speech-recognition program (Whisper) guessed where every verse starts. Each step plays about four seconds around the guess. The ┃ line lights up at the time you are approving. If the verse begins right as it lights, tap <b>Good</b>. If the line lights too early, tap + to move it later; too late, tap −. Then Play again. Words light up where the computer heard them.</p><p>Your approvals save on this device with your other timing marks. When a chapter is done, tap Export and send the file in, so the reviewed times can be published and follow-along turned on for that chapter.</p></details>';
studio.before(box);
const $=id=>box.querySelector('#'+id),status=$('qr-status');
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
const timingFiles={},bookText={};
let books=null,key=null,s=null,c=0,row=null,text=null,steps=[],idx=0,adj=0,ticket=0;
const getJSON=u=>fetch(u).then(r=>{if(!r.ok)throw Error('Could not load '+u);return r.json()});
const reviewedStart=m=>m?.status==='reviewed-suggestion'&&Number.isSafeInteger(m.startMs);
const reviewedEnd=m=>m?.endBasis==='reviewed'&&Number.isSafeInteger(m.endMs);
const done=st=>{const m=T.verse(s,c,st.v);return st.kind==='start'?reviewedStart(m):reviewedEnd(m)};
const bookName=b=>books?.[b-1]?.name||'Book '+b;
function readerRef(){const m=location.hash.match(/^#(\d+)\.(\d+)\./);return m?{book:Number(m[1]),chapter:Number(m[2])}:null}
async function setup(){
 const r=readerRef(),sel=player.snapshot().selected;
 const k=r&&sel?r.book+'.'+r.chapter+'@'+sel.section:null;
 if(k===key)return;key=k;steps=[];stop();$('qr-done').hidden=true;
 if(!k){$('qr-ref').textContent='Open a chapter that has a recording.';draw();return}
 try{
  books??=await getJSON('data/books.json');
  const pad=String(r.book).padStart(2,'0');
  const [tf,bt]=await Promise.all([timingFiles[r.book]??=getJSON('data/audio-timing/'+pad+'.json'),bookText[r.book]??=getJSON('data/'+books[r.book-1].file)]);
  if(key!==k)return;
  const ch=tf.chapters?.[r.chapter];
  if(!ch||ch.section!==sel.section||ch.file!==sel.file||!Array.isArray(ch.verses)){$('qr-ref').textContent='No suggested times for '+bookName(r.book)+' '+r.chapter+' in this recording. Use REC below.';draw();return}
  s=sel;c=r.chapter;row=ch;text=bt[c-1];
  const next=tf.chapters?.[c+1],last=ch.verses[ch.verses.length-1];
  let end=last[last.length-1]+1.0;
  if(next?.section===ch.section&&Number.isFinite(next.start))end=Math.min(end,next.start-0.2);
  steps=ch.verses.map((w,i)=>({kind:'start',v:i+1,t:w[0]}));
  steps.push({kind:'end',v:ch.verses.length,t:end});
  idx=steps.findIndex(st=>!done(st));if(idx<0)idx=steps.length-1;
  load();
  if(Number.isFinite(ch.match)&&ch.match<0.8)status.textContent='Warning: the recognizer only matched '+Math.round(ch.match*100)+'% of this chapter. Suggestions may be far off; REC below may be faster.';
 }catch(e){$('qr-ref').textContent='Quick review unavailable: '+e.message;draw()}
}
function load(){
 const st=steps[idx],m=T.verse(s,c,st.v);
 const saved=st.kind==='start'?(reviewedStart(m)?m.startMs:null):(reviewedEnd(m)?m.endMs:null);
 adj=saved!=null?Math.round((saved/1000-st.t)*100)/100:0;
 draw();
}
function draw(){
 const ready=!!steps.length;
 for(const b of box.querySelectorAll('.qr-nudge button,.qr-main button'))b.disabled=!ready;
 if(!ready){$('qr-text').replaceChildren();$('qr-time').textContent='';return}
 const st=steps[idx],n=row.verses.length,approved=steps.filter(done).length;
 $('qr-ref').textContent=bookName(s.book)+' '+c+' · '+(st.kind==='start'?'start of verse '+st.v+' of '+n:'end of verse '+n+' (end of chapter)')+' · '+approved+' / '+steps.length+' approved';
 const out=$('qr-text');out.replaceChildren();
 const words=(v,from)=>(text[v-1]||'').split(/\s+/).filter(Boolean).map((w,i)=>({w,t:row.verses[v-1][i]})).slice(from);
 const add=(list,cls)=>{for(const x of list){const sp=document.createElement('span');sp.textContent=x.w+' ';sp.className=cls;sp.dataset.t=x.t;out.append(sp)}};
 const cut=document.createElement('span');cut.className='qr-cut';cut.setAttribute('aria-label','boundary');cut.textContent='┃ ';
 if(st.kind==='start'){
  if(st.v>1){const p=words(st.v-1,0);add([{w:'…',t:NaN}],'qr-prev');add(p.slice(-4),'qr-prev')}
  out.append(cut);add(words(st.v,0).slice(0,8),'qr-cur');if(words(st.v,0).length>8)add([{w:'…',t:NaN}],'qr-cur');
 }else{add([{w:'…',t:NaN}],'qr-cur');add(words(st.v,0).slice(-6),'qr-cur');out.append(cut);const e=document.createElement('span');e.className='qr-prev';e.textContent='(silence, then the next chapter)';out.append(e)}
 const at=st.t+adj;
 $('qr-time').textContent=(st.kind==='start'?'Verse starts at ':'Verse ends at ')+fmt(at)+(adj?' · you moved it '+(adj>0?'+':'')+adj.toFixed(1)+' s':' · computer’s guess');
 const m=T.verse(s,c,st.v);
 $('qr-good').textContent=done(st)?'✓ Saved':'✓ Good';
 $('qr-back').disabled=idx===0;
 $('qr-good').disabled=st.kind==='end'&&!Number.isSafeInteger(m?.startMs);
}
function stop(){ticket++;for(const sp of box.querySelectorAll('.qr-text .is-on'))sp.classList.remove('is-on');if(!player.paused())player.pause()}
async function ensureLoaded(){
 const ok=()=>{const snap=player.snapshot();return snap.loaded&&snap.section?.section===s.section};
 if(ok())return true;
 if(!player.paused())player.pause();
 status.textContent='Loading the recording…';
 panel.querySelector('#audio-play').click();
 for(let i=0;i<120&&!ok();i++)await new Promise(r=>setTimeout(r,250));
 if(!ok()){status.textContent='The recording did not load. Check your connection and try again.';return false}
 player.pause();return true;
}
async function preview(){
 const st=steps[idx];if(!st)return;
 stop();const my=++ticket;
 if(!(await ensureLoaded())||my!==ticket)return;
 const at=st.t+adj,from=Math.max(0,st.kind==='start'?at-1.6:at-3),to=st.kind==='start'?at+2.6:at+1;
 if(!player.seek(s.section,from)){status.textContent='Could not jump in the recording.';return}
 try{await player.play()}catch{status.textContent='Tap Replay to play.';return}
 status.textContent='Playing around '+fmt(at)+'…';
 const spans=[...box.querySelectorAll('.qr-text span[data-t]')],cut=box.querySelector('.qr-cut');
 const tick=()=>{
  if(my!==ticket)return;
  const t=player.snapshot().time;
  // Words light at the recognizer's times; the line lights when playback passes the time being approved.
  let on=null;for(const sp of spans){const w=Number(sp.dataset.t);if(Number.isFinite(w)&&w<=t)on=sp}
  for(const sp of spans)sp.classList.toggle('is-on',sp===on);
  cut?.classList.toggle('is-on',t>=at);
  if(t>=to||player.paused()){if(my===ticket){player.pause();status.textContent=st.kind==='start'?'Did verse '+st.v+' begin right when the line lit? Tap Good, or nudge and Play again.':'Did the verse finish right when the line lit? Tap Good, or nudge and Play again.';for(const sp of spans)sp.classList.remove('is-on');cut?.classList.remove('is-on')}return}
  requestAnimationFrame(tick);
 };
 requestAnimationFrame(tick);
}
function finish(){
 const n=row.verses.length,ok=steps.filter(done).length,box2=$('qr-done');box2.hidden=false;box2.replaceChildren();
 const p=document.createElement('p');p.textContent=ok===steps.length?bookName(s.book)+' '+c+' is fully reviewed: all '+n+' verse starts and the chapter end.':ok+' of '+steps.length+' approved. Skipped steps can be done later; this card reopens where you left off.';
 const ex=document.createElement('button');ex.type='button';ex.textContent='Export timing marks';ex.onclick=()=>T.exportAll();
 const nx=document.createElement('button');nx.type='button';nx.textContent='Next chapter ›';nx.onclick=()=>panel.querySelector('#audio-next').click();
 box2.append(p,ex,nx);
}
function advance(){
 if(idx<steps.length-1){idx++;load();preview()}
 else{stop();draw();finish();status.textContent='End of chapter reached.'}
}
for(const b of box.querySelectorAll('.qr-nudge [data-n]'))b.onclick=()=>{adj=Math.round((adj+Number(b.dataset.n))*100)/100;draw();preview()};
$('qr-replay').onclick=()=>preview();
$('qr-skip').onclick=()=>{status.textContent='Skipped.';advance()};
$('qr-back').onclick=()=>{if(idx>0){idx--;load();preview()}};
$('qr-good').onclick=()=>{
 const st=steps[idx],ms=Math.round((st.t+adj)*1000),info={reviewedAt:new Date().toISOString(),suggestedMs:Math.round(st.t*1000),adjustMs:Math.round(adj*1000),reviewSource:'quick-review of data/audio-timing suggestion'};
 const ok=st.kind==='start'?T.setVerseStart(s,c,st.v,ms,{...info,status:'reviewed-suggestion'}):T.setVerseEnd(s,c,st.v,ms,info);
 if(!ok){status.textContent='Could not save. Browser storage may be full; export your marks.';return}
 status.textContent='Saved '+(st.kind==='start'?'verse '+st.v+' start':'chapter end')+' at '+fmt(ms/1000)+'.';
 advance();
};
let lastHash=location.hash;
window.addEventListener('scripture-audio-update',()=>{if(location.hash!==lastHash||!key){lastHash=location.hash;setup()}});
setup();
})();
