/* Section-level KJV audio. Generated times are suggestions; automatic follow-along requires reviewed intervals. */
(() => {
  'use strict';
  const sourceId='librivox-armenta-kjv-original-128k';
  const root='https://archive.org/download/bible_kjv_complete_2001_librivox/';
  const key='scripture-atlas-audio-v1';
  const offlineCache='scripture-atlas-audio-sections-v1';
  const audioUrl=s=>root+encodeURIComponent(s.file);
  let prepared=null,preparedUrl=null,prepareTicket=0,downloading=false;
  let sections=[], current=null, lastSave=0;
  let saved={};
  try { saved=JSON.parse(localStorage.getItem(key)||'{}'); } catch {}
  const panel=document.createElement('section');
  panel.className='resource audio-panel';
  panel.setAttribute('aria-label','KJV audio');
  panel.innerHTML='<div class="eyebrow">HUMAN NARRATION · ONLINE AUDIO</div><h2>Listen while you read</h2><p id="audio-status" role="status" aria-live="polite">Loading audio catalog…</p><div class="audio-transport" aria-label="Playback and text navigation"><button id="audio-prev" class="audio-chapter-nav" type="button"><span class="audio-nav-face" aria-hidden="true">←</span><span>Last chapter</span></button><button id="audio-play" class="audio-play-button" type="button" aria-label="Play recording" disabled><span class="audio-play-face" aria-hidden="true">▶︎</span></button><button id="audio-next" class="audio-chapter-nav" type="button"><span class="audio-nav-face" aria-hidden="true">→</span><span>Next chapter</span></button></div><div class="audio-tools"><div class="audio-recording-nav"><button id="audio-prev-section" type="button" disabled>‹ Previous recording</button><button id="audio-next-section" type="button" disabled>Next recording ›</button></div><button id="audio-skip" type="button" disabled>+30 sec</button><label for="audio-rate">Speed <select id="audio-rate"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></div><div class="audio-seek-wrap"><label for="audio-seek">Recording position <input id="audio-seek" type="range" min="0" max="1000" value="0" disabled></label><div id="audio-markers" aria-hidden="true"></div></div><div id="audio-clock">0:00 / —</div><details class="audio-details"><summary>Audio downloads and details</summary><div class="audio-controls"><button id="audio-download" type="button" disabled>Save this section offline</button><button id="audio-delete" type="button" disabled>Remove saved section</button></div><p id="audio-offline-status" role="status" aria-live="polite">Checking offline audio…</p><p class="audio-note">Each recording spans several chapters. Use Play from verse to jump to a checked or estimated verse start. Regular Play resumes your recording or uses its starting position. Use Skip ahead 30s to pass spoken introductions or seek manually to follow along. Audio streams online unless you save this section separately. Saved sections may use 20–70 MB each; your browser can remove stored files if storage runs low.</p><p class="audio-note">Michael Armenta reads for <a href="https://librivox.org/bible-complete-king-james-version/" target="_blank" rel="noopener noreferrer">LibriVox</a>; files stream from Internet Archive. US public domain.</p></details>';
  const slot=document.querySelector('#listen-slot');if(slot){slot.append(panel);panel.classList.add('audio-compact')}else document.querySelector('#passage').before(panel);
  const $=id=>panel.querySelector('#'+id), audio=new Audio();
  {const lt=document.querySelector('#listen-toggle');if(lt){const upd=()=>{lt.textContent=audio.paused?'▶ Listen':'❚❚ Pause';lt.classList.toggle('is-playing',!audio.paused)};audio.addEventListener('play',upd);audio.addEventListener('pause',upd);audio.addEventListener('ended',upd)}}
  audio.preload='none';
  // Every pause button goes through here, so a page turn or a slow load cannot start the sound again.
  const pauseAudio=()=>{++seekTicket;playIntent=false;audio.pause();persist()};
  /* Verse timing from data/audio-timing/NN.json (tools/align_audio.py). Without it the player works as before. */
  const timing={},timingReq={};
  const loadTiming=book=>timingReq[book]||(timingReq[book]=fetch('data/audio-timing/'+String(book).padStart(2,'0')+'.json'+(Number(book)===43?'?v=2':'')).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{timing[book]=d;return d}));
  // Recognition confidence is not editorial review. Only explicitly reviewed
  // intervals may seek, turn the reader's chapter, or highlight spoken text.
  const reviewed=c=>c?.review?.status==='verified'&&c.review.sourceSha1===sections.find(s=>s.section===c.section&&s.file===c.file)?.sha1;
  const chapterTiming=(book,chapter,section)=>{const c=timing[book]?.chapters?.[chapter];return c&&c.section===section?.section&&reviewed(c)&&Number.isFinite(c.start)?c:null};
  const covers=r=>!!(r&&sections.some(x=>x.book===r.book&&r.chapter>=x.chapterStart&&r.chapter<=x.chapterEnd&&chapterTiming(r.book,String(r.chapter),x)));
  const seekWhenReady=t=>{if(audio.readyState>=1)audio.currentTime=t;else audio.addEventListener('loadedmetadata',()=>{audio.currentTime=t},{once:true})};
  const chapterBounds=(book,chapter,section)=>{const c=chapterTiming(book,String(chapter),section);if(!c)return null;const n=chapterTiming(book,String(chapter+1),section);return [c.start,Number.isFinite(c.end)&&c.end>c.start?c.end:n?n.start:Infinity]};
  const play=$('audio-play'),seek=$('audio-seek'),status=$('audio-status');
  const rate=[.75,1,1.25,1.5,2].includes(saved.rate)?saved.rate:1;
  audio.playbackRate=rate;$('audio-rate').value=String(rate);
  const ref=()=>{const m=location.hash.match(/^#(\d+)\.(\d+)\.(\d+)$/);return m?{book:Number(m[1]),chapter:Number(m[2]),verse:Number(m[3])}:null};
  const candidates=r=>sections.filter(s=>r&&s.book===r.book&&r.chapter>=s.chapterStart&&r.chapter<=s.chapterEnd);
  const chosen=r=>{const matches=candidates(r);return matches.find(s=>s.section===current?.section)||matches[0]||null};
  const offlineStatus=$('audio-offline-status');
  const fmt=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'—';
  const persist=()=>{if(!current)return;try{localStorage.setItem(key,JSON.stringify({sourceId,section:current.section,file:current.file,time:audio.currentTime||0,rate:audio.playbackRate}));}catch{}};
  async function refreshOffline(s){
    const ticket=++prepareTicket;
    if(!s){$('audio-download').disabled=true;$('audio-delete').disabled=true;offlineStatus.textContent='Choose a chapter to manage its recording.';return;}
    if(!('caches' in window)){offlineStatus.textContent='Offline audio storage is unavailable in this browser.';return;}
    try{
      const cache=await caches.open(offlineCache),response=await cache.match(audioUrl(s));
      if(ticket!==prepareTicket)return;
      const stored=!!response;
      $('audio-download').disabled=stored||downloading;
      $('audio-delete').disabled=!stored||downloading;
      offlineStatus.textContent=stored?'Saved on this device · '+(s.bytes/1048576).toFixed(1)+' MB':'Online only · download about '+(s.bytes/1048576).toFixed(1)+' MB';
      if(stored&&prepared?.section!==s.section){
        const blob=await response.blob();
        if(ticket!==prepareTicket)return;
        if(preparedUrl)URL.revokeObjectURL(preparedUrl);
        preparedUrl=URL.createObjectURL(blob);prepared=s;
      }
    }catch(e){offlineStatus.textContent='Offline storage unavailable: '+e.message;}
  }
  let displayedSection=null;
  function update(){
    const r=ref(),s=chosen(r);
    if(current&&!audio.paused&&!candidates(r).some(item=>item.section===current.section)&&!covers(r)){audio.pause();persist();}
    if(s?.section!==displayedSection){displayedSection=s?.section??null;refreshOffline(s);}
    play.disabled=!s&&audio.paused;
    play.setAttribute('aria-label',audio.paused?'Play recording':'Pause recording');play.classList.toggle('is-playing',!audio.paused);play.innerHTML='<span class="audio-play-face" aria-hidden="true"></span>';
    if(s){const name=document.querySelector('#jump-book').options[s.book-1]?.textContent||'Book';const bookSections=sections.filter(item=>item.book===s.book);const part=bookSections.findIndex(item=>item.section===s.section)+1;const totalChapters=Math.max(...bookSections.map(item=>item.chapterEnd));status.textContent=name+' chapter '+r.chapter+' of '+totalChapters+' · recording '+part+' of '+bookSections.length+' (chapters '+s.chapterStart+'–'+s.chapterEnd+')'+(candidates(r).length>1?' · catalog overlap':'')+'. Recording numbers are audio files, not separate books.';if(panel.classList.contains('audio-compact'))status.textContent='Recording: '+name+' '+(s.chapterStart===s.chapterEnd?s.chapterStart:s.chapterStart+'–'+s.chapterEnd);}
    else status.textContent=sections.length?'No catalog recording for this chapter.':'Loading audio catalog…';
    const sectionIndex=sections.findIndex(item=>item.section===s?.section);
    $('audio-prev-section').disabled=sectionIndex<=0;
    $('audio-next-section').disabled=sectionIndex<0||sectionIndex===sections.length-1;
    $('audio-skip').disabled=!current||!Number.isFinite(audio.duration);
    seek.disabled=!current||!Number.isFinite(audio.duration);
    seek.value=seek.disabled?'0':String(Math.round(1000*audio.currentTime/audio.duration));
    $('audio-clock').textContent=fmt(audio.currentTime)+' / '+fmt(audio.duration);
    window.dispatchEvent(new Event('scripture-audio-update'));
  }
  function load(s,restorePosition=true){
    if(current?.section===s.section)return;
    audio.pause();current=s;audio.src=prepared?.section===s.section?preparedUrl:audioUrl(s);audio.load();
    if(restorePosition&&saved.sourceId===sourceId&&saved.section===s.section&&saved.file===s.file&&Number.isFinite(saved.time)&&saved.time>0){
      audio.addEventListener('loadedmetadata',function restore(){if(saved.time<audio.duration-1)audio.currentTime=saved.time;update();},{once:true});
    }
    update();
  }
  // Timestamp estimates are opt-in, via Play from verse only. They must
  // never turn on automatic scrolling, chapter jumps, or word highlighting.
  const verseBar=document.createElement('div');
  verseBar.className='audio-verse-start';verseBar.hidden=true;
  const verseLabel=document.createElement('label');verseLabel.textContent='Start at verse ';
  const verseSelect=document.createElement('select');verseLabel.append(verseSelect);
  const versePlay=document.createElement('button');versePlay.type='button';versePlay.className='secondary';
  versePlay.textContent='Play from verse';
  const verseStatus=document.createElement('p');verseStatus.className='audio-verse-status';
  verseStatus.setAttribute('role','status');
  verseBar.append(verseLabel,versePlay,verseStatus);panel.querySelector('.audio-transport').after(verseBar);
  const versePacks=new Map(),timingPage=!!document.querySelector('.timing-page-note');
  let verseCue=null,verseKey=null,verseTicket=0;
  function loadVersePack(book){
    const pack=Math.floor((book-1)/6)+1;
    if(!versePacks.has(pack)){
      const req=fetch('data/audio-verse-starts/pack-'+String(pack).padStart(2,'0')+'.json?v=1')
        .then(res=>{if(!res.ok)throw Error('Verse timing unavailable');return res.json()})
        .catch(()=>{versePacks.delete(pack);return null});
      versePacks.set(pack,req);
    }
    return versePacks.get(pack);
  }
  function unavailable(label){
    verseCue=null;verseKey=null;verseBar.hidden=false;
    verseLabel.hidden=versePlay.hidden=true;verseStatus.textContent=label;
  }
  async function refreshVerseCue(){
    const ticket=++verseTicket,r=ref();
    if(timingPage||!r||!candidates(r).length||(slot?.hidden&&!window.FocusBook?.on)){
      verseCue=null;verseKey=null;verseBar.hidden=true;return;
    }
    if(verseCue&&(verseCue.book!==r.book||verseCue.chapter!==r.chapter))verseCue=null;
    if(!verseCue)verseBar.hidden=true;
    const pack=await loadVersePack(r.book);
    const fresh=ref();
    if(ticket!==verseTicket||fresh?.book!==r.book||fresh.chapter!==r.chapter)return;
    const row=pack?.[r.book]?.[r.chapter];
    if(!row){
      unavailable(pack?'Verse starts aren’t available for this chapter.':'Verse starts aren’t loaded. Regular Play still works.');
      return;
    }
    const [number,sha1,checked,starts]=row;
    const section=candidates(r).find(s=>s.section===number&&s.sha1===sha1);
    if(!section||!Array.isArray(starts)){
      unavailable('Verse starts aren’t available for this recording.');return;
    }
    const hasStart=t=>Number.isSafeInteger(t)&&t>=0&&t<section.durationSec*1000;
    const options=starts.flatMap((t,i)=>hasStart(t)?[i+1]:[]);
    if(!options.length){unavailable('Verse starts aren’t available for this chapter.');return;}
    const key=fresh.book+'.'+fresh.chapter+'.'+fresh.verse;
    verseCue={book:fresh.book,chapter:fresh.chapter,section,starts,checked:checked===1};
    if(key!==verseKey){
      verseSelect.replaceChildren(...options.map(v=>new Option(v,v)));
      verseSelect.value=String(options.includes(fresh.verse)?fresh.verse:options[0]);
      verseKey=key;
    }
    verseLabel.hidden=versePlay.hidden=false;
    verseStatus.textContent=checked===1?'Checked verse starts':'Estimated verse starts';
    verseBar.hidden=false;
  }
  versePlay.onclick=()=>playFrom(Number(verseSelect.value));
  async function playFrom(verse){
    const r=ref(),cue=verseCue;
    if(!cue||r?.book!==cue.book||r.chapter!==cue.chapter)return;
    const ms=cue.starts[verse-1],section=cue.section;
    if(!Number.isSafeInteger(ms)||ms<0||ms>=section.durationSec*1000)return;
    const t=ms/1000,changed=current?.section!==section.section;
    load(section,false);
    // Keep this play call in the click gesture. Metadata may arrive later.
    const id=++seekTicket;
    if(audio.readyState<1)audio.addEventListener('loadedmetadata',()=>{
      if(id===seekTicket&&current?.section===section.section&&t<audio.duration)audio.currentTime=t;
    },{once:true});
    try{audio.currentTime=t;}catch{}
    try{await audio.play();}catch{status.textContent='Playback failed. Check your connection and tap Play again.';return;}
    if(id!==seekTicket)return;
    if(changed)persist();update();
    verseStatus.textContent=cue.checked?'Playing from verse '+verse:'Playing from about verse '+verse;
  }
  const listenToggle=document.querySelector('#listen-toggle');
  // The Listen button shows a pause sign while sound plays, so that tap must pause, not just hide the player.
  // Runs before the button's own open/close handler in app.js.
  let startFromPage=null;
  if(listenToggle)window.addEventListener('click',e=>{
    if(!listenToggle.contains(e.target))return;
    if(!audio.paused)pauseAudio();
    else if(startFromPage&&window.FocusBook?.on&&!slot.hidden)startFromPage();
    else return;
    e.stopImmediatePropagation();e.preventDefault();
  },true);
  listenToggle?.addEventListener('click',()=>queueMicrotask(refreshVerseCue));
  let seekTicket=0;
  new MutationObserver(refreshVerseCue).observe(document.querySelector('#title'),{childList:true});
  play.onclick=async()=>{
    if(!audio.paused){pauseAudio();return;}
    const r=ref(),s=chosen(r);if(!s)return;
    const id=++seekTicket;await loadTiming(s.book);if(id!==seekTicket)return;
    load(s);
    const b=chapterBounds(s.book,r.chapter,s);if(b){const pos=audio.readyState>=1?audio.currentTime:(saved.section===s.section?saved.time:0);if(!(pos>=b[0]&&pos<b[1]))seekWhenReady(b[0]);}
    try{await audio.play();}catch{status.textContent='Playback failed. Check your connection and tap Play again.';}
    update();
  };
  $('audio-download').onclick=async()=>{
    const s=chosen(ref());if(!s||downloading)return;
    downloading=true;$('audio-download').disabled=true;$('audio-delete').disabled=true;
    offlineStatus.textContent='Downloading '+(s.bytes/1048576).toFixed(1)+' MB… keep this page open.';
    try{
      if(!('caches' in window)||!crypto?.subtle)throw Error('Secure offline storage is unavailable');
      const estimate=await navigator.storage?.estimate?.();
      if(Number.isFinite(estimate?.quota)&&Number.isFinite(estimate?.usage)&&estimate.quota-estimate.usage<s.bytes*1.1)throw Error('Not enough available browser storage');
      const response=await fetch(audioUrl(s),{mode:'cors',cache:'no-store'});
      if(!response.ok)throw Error('Download failed (HTTP '+response.status+')');
      const buffer=await response.arrayBuffer();
      if(buffer.byteLength!==s.bytes)throw Error('Incomplete download: expected '+s.bytes+' bytes');
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',buffer)),x=>x.toString(16).padStart(2,'0')).join('');
      if(hash!==s.sha1)throw Error('Recording checksum did not match source inventory');
      const cache=await caches.open(offlineCache);
      await cache.put(audioUrl(s),new Response(buffer,{headers:{'Content-Type':'audio/mpeg'}}));
      offlineStatus.textContent='Recording verified and saved for offline playback.';
      displayedSection=null;update();
    }catch(e){offlineStatus.textContent='Could not save recording: '+e.message;}
    finally{downloading=false;refreshOffline(chosen(ref()));}
  };
  $('audio-delete').onclick=async()=>{
    const s=chosen(ref());if(!s||downloading)return;
    try{const cache=await caches.open(offlineCache);await cache.delete(audioUrl(s));if(prepared?.section===s.section){if(current?.section===s.section){audio.pause();audio.removeAttribute('src');audio.load();current=null;}URL.revokeObjectURL(preparedUrl);preparedUrl=null;prepared=null;}displayedSection=null;update();offlineStatus.textContent='Saved recording removed from this device.';}
    catch(e){offlineStatus.textContent='Could not remove recording: '+e.message;}
  };
  $('audio-skip').onclick=()=>{if(current&&Number.isFinite(audio.duration)){audio.currentTime=Math.min(audio.duration-1,audio.currentTime+30);persist();update();}};
  $('audio-rate').onchange=e=>{audio.playbackRate=Number(e.target.value);persist();};
  seek.oninput=e=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(e.target.value)/1000;persist();};
  function textChapter(delta){
    const r=ref();if(!r)return;
    const book=document.querySelector('#jump-book'),chapter=document.querySelector('#jump-chapter');
    let b=r.book-1,c=r.chapter-1+delta;
    if(c<0){if(b===0)return;book.value=String(--b);book.dispatchEvent(new Event('change'));c=chapter.options.length-1;}
    else if(c>=chapter.options.length){if(b===65)return;book.value=String(++b);book.dispatchEvent(new Event('change'));c=0;}
    chapter.value=String(c);document.querySelector('#jump-go').click();
    if(current&&!candidates({book:b+1,chapter:c+1}).some(s=>s.section===current.section)&&!covers({book:b+1,chapter:c+1})){audio.pause();persist();}
    setTimeout(update,0);
  }
  $('audio-prev').onclick=()=>textChapter(-1);$('audio-next').onclick=()=>textChapter(1);
  function sectionMove(delta){
    const i=sections.findIndex(s=>s.section===chosen(ref())?.section),s=sections[i+delta];if(!s)return;
    audio.pause();persist();
    const book=document.querySelector('#jump-book'),chapter=document.querySelector('#jump-chapter');
    book.value=String(s.book-1);book.dispatchEvent(new Event('change'));chapter.value=String(s.chapterStart-1);
    document.querySelector('#jump-go').click();current=null;displayedSection=null;update();
  }
  $('audio-prev-section').onclick=()=>sectionMove(-1);$('audio-next-section').onclick=()=>sectionMove(1);
  audio.addEventListener('timeupdate',()=>{update();if(Date.now()-lastSave>4000){persist();lastSave=Date.now();}});
  for(const event of ['pause','ended','seeked','ratechange','loadedmetadata'])audio.addEventListener(event,()=>{persist();update();});
  audio.addEventListener('error',()=>{status.textContent='Recording unavailable. Check your connection and try again.';});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();});
  new MutationObserver(update).observe(document.querySelector('#title'),{childList:true});
  let followNav=false,userScroll=0,lit=null,litWord='';
  addEventListener('touchmove',()=>{userScroll=Date.now()},{passive:true});addEventListener('wheel',()=>{userScroll=Date.now()},{passive:true});
  new MutationObserver(async()=>{
    lit=null;if(followNav){followNav=false;return}
    const r=ref();if(!r||!current)return;await loadTiming(r.book);
    const target=chosen(r)||sections.find(x=>x.book===r.book&&r.chapter>=x.chapterStart&&r.chapter<=x.chapterEnd);const b=target&&chapterBounds(r.book,r.chapter,target);if(!b){
      // A manual jump out of a tracked chapter must not get pulled back by the next follow frame.
      const now=audio.currentTime;
      const tracked=Object.values(timing[current?.book]?.chapters||{}).some(ch=>ch.section===current?.section&&reviewed(ch)&&now>=ch.start&&now<(ch.end??Infinity));
      if(tracked&&!audio.paused){playIntent=false;audio.pause();persist();}
      return;
    }
    const wasPlaying=!audio.paused||playIntent;
    if(target.section!==current.section){if(!wasPlaying)return;load(target);seekWhenReady(b[0]);audio.play().catch(()=>{});}
    else if(!(audio.currentTime>=b[0]&&audio.currentTime<b[1]))seekWhenReady(b[0]);
  }).observe(document.querySelector('#title'),{childList:true});
  let playIntent=false;audio.addEventListener('play',()=>{playIntent=true});play.addEventListener('click',()=>{if(!audio.paused)playIntent=false},true);
  const HL=window.CSS?.highlights&&window.Highlight?new Highlight():null;if(HL)CSS.highlights.set('sa-word',HL);
  function wordRange(span,i){
    let n=-1;const walker=document.createTreeWalker(span,NodeFilter.SHOW_TEXT,{acceptNode:x=>x.parentElement.closest('sup')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    let node,prevWord=false;
    while((node=walker.nextNode())){const t=node.textContent;for(let k=0;k<t.length;k++){const w=!/\s/.test(t[k]);if(w&&!prevWord){n++;if(n===i){let e=k;while(e<t.length&&!/\s/.test(t[e]))e++;const range=document.createRange();range.setStart(node,k);range.setEnd(node,e);return range}}prevWord=w}}
    return null;
  }
  function follow(){
    if(audio.paused||!current)return;
    const data=timing[current.book];if(!data){loadTiming(current.book);return requestAnimationFrame(follow)}
    const t=audio.currentTime;let ch=null,cn=0;
    for(const [k,c] of Object.entries(data.chapters))if(c.section===current.section&&reviewed(c)&&c.start<=t&&t<(c.end??Infinity)&&Number(k)>=cn){ch=c;cn=Number(k)}
    if(ch){
      const r=ref();
      if(r&&(r.book!==current.book||r.chapter!==cn)&&!followNav){followNav=true;const book=document.querySelector('#jump-book'),chapter=document.querySelector('#jump-chapter');if(book.value!==String(current.book-1)){book.value=String(current.book-1);book.dispatchEvent(new Event('change'))}chapter.value=String(cn-1);document.querySelector('#jump-go').click();}
      let v=0;while(v+1<ch.verses.length&&ch.verses[v+1][0]<=t)v++;
      const span=document.getElementById('v'+(v+1));
      if(span){
        if(lit!==span){lit?.classList.remove('verse-playing');span.classList.add('verse-playing');lit=span;
          const rc=span.getBoundingClientRect();if(window.FocusBook?.on){if(Date.now()-userScroll>5000)window.FocusBook.follow(span)}else if(Date.now()-userScroll>5000&&(rc.top<130||rc.bottom>innerHeight-40))span.scrollIntoView({block:'center',behavior:'smooth'});}
        if(HL&&ch.review.wordStartsVerified===true){let w=0;const ws=ch.verses[v];while(w+1<ws.length&&ws[w+1]<=t)w++;const key=v+':'+w;if(key!==litWord){litWord=key;const range=wordRange(span,w);HL.clear();if(range)HL.add(range)}}
      }
      const name=document.querySelector('#jump-book').options[current.book-1]?.textContent||'';status.textContent='Playing '+name+' '+cn+':'+(v+1);
    }else if(lit){lit.classList.remove('verse-playing');lit=null;HL?.clear();litWord='';}
    requestAnimationFrame(follow);
  }
  audio.addEventListener('play',()=>{loadTiming(current?.book);requestAnimationFrame(follow)});
  audio.addEventListener('pause',()=>{HL?.clear();lit?.classList.remove('verse-playing');lit=null});
  fetch('audio/source-inventory.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(data=>{
    if(data.schema!=='scripture-atlas-audio-source-inventory-v1'||data.sections?.length!==127||data.chapterOffsetsVerified!==false)throw Error('Unexpected audio inventory');
    sections=data.sections;update();refreshVerseCue();
  }).catch(e=>{status.textContent=e.message;play.disabled=true;});
  // In the open book the player is a slim strip in the bottom bar, in the place of the pens. The book keeps its size.
  // Everything else (start at a verse, speed, position, saving for offline) is the same panel, opened from its "…" button.
  const dock=document.querySelector('#book-dock');
  if(dock&&slot&&listenToggle){
    const page=document.documentElement,make=(tag,cls,label,html)=>{const e=document.createElement(tag);e.className=cls;if(label){e.type='button';e.setAttribute('aria-label',label);e.title=label}if(html)e.innerHTML=html;return e};
    const icon=d=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
    const strip=make('div','p-strip'),go=make('button','p-play','Play from this page'),back=make('button','p-back','Back 15 seconds',icon('<path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500"/><text x="12" y="15.500" text-anchor="middle" font-size="8.500" font-weight="700" fill="currentColor" stroke="none" font-family="system-ui">15</text>')),
      text=make('div','p-text'),place=document.createElement('b'),clock=document.createElement('small'),more=make('button','p-more','More audio controls',icon('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>')),shut=make('button','p-shut','Hide player',icon('<path d="M6 6l12 12M18 6 6 18"/>')),line=make('i','p-line'),sheet=make('div','p-sheet');
    strip.setAttribute('role','group');strip.setAttribute('aria-label','Audio Bible');text.append(place,clock);strip.append(go,back,text,more,shut);dock.append(strip,line);
    sheet.id='player-more';dock.after(sheet);const showMore=window.ReaderMarks.popover(more,sheet);
    let stoppedAt='';const spot=()=>{const r=ref();return r?r.book+'.'+r.chapter+'.'+r.verse:''};
    // Play starts at the open page, unless this is the page where it was paused.
    const start=()=>{
      const r=ref(),cue=verseCue;
      if(current&&stoppedAt&&stoppedAt===spot()&&audio.readyState>=1){audio.play().catch(()=>{status.textContent='Playback failed. Check your connection and tap Play again.';draw()});return}
      if(r&&cue&&cue.book===r.book&&cue.chapter===r.chapter&&Number.isSafeInteger(cue.starts[r.verse-1])){playFrom(r.verse);return}
      play.onclick();
    };
    go.onclick=()=>{if(audio.paused)start();else pauseAudio()};
    back.onclick=()=>{if(current&&audio.readyState>=1){audio.currentTime=Math.max(0,audio.currentTime-15);persist();update()}};
    startFromPage=start;
    shut.onclick=()=>{slot.hidden=true;listenToggle.setAttribute('aria-expanded','false');try{localStorage.setItem('sa-listen-open','0')}catch{}};
    // One tap on Listen opens the strip and starts reading aloud. Hiding the strip leaves the sound on.
    listenToggle.addEventListener('click',()=>{if(window.FocusBook?.on&&!slot.hidden&&audio.paused)start()});
    audio.addEventListener('pause',()=>{stoppedAt=spot()});
    function draw(){
      const r=ref(),name=r?document.querySelector('#jump-book').options[r.book-1]?.textContent||'':'',said=status.textContent,live=/^Playing /.test(said)&&!audio.paused,bad=/fail|unavailable|No catalog/i.test(said),wait=!audio.paused&&audio.readyState<3;
      const full=live?said.slice(8):r?name+' '+r.chapter:'';if(place.dataset.full!==full){place.dataset.full=full;const cut=full.lastIndexOf(' '),a=document.createElement('span'),n=document.createElement('span');a.textContent=full.slice(0,cut);n.textContent='\u00a0'+full.slice(cut+1);place.replaceChildren(a,n)}
      const note=bad?(/No catalog/.test(said)?'No recording':'Can’t play. Check connection.'):wait?'Loading…':current&&Number.isFinite(audio.duration)?fmt(audio.currentTime):audio.paused?'Tap to listen':'';if(clock.textContent!==note)clock.textContent=note;
      const on=!audio.paused;if(go.dataset.on!==String(on)){go.dataset.on=on;go.setAttribute('aria-label',on?'Pause':'Play from this page');go.title=go.getAttribute('aria-label')}
      go.disabled=play.disabled&&!on;back.disabled=!current||!Number.isFinite(audio.duration);
      line.style.width=current&&audio.duration>0?100*audio.currentTime/audio.duration+'%':'0';
    }
    // The full panel lives in the small window while the book is open, and in its old place in scroll view.
    function settle(){const book=page.classList.contains('book'),home=book?sheet:slot;if(panel.parentNode!==home)home.append(panel);const on=book&&!slot.hidden;page.classList.toggle('listening',on);if(!on)showMore(false);draw()}
    new MutationObserver(settle).observe(slot,{attributes:true,attributeFilter:['hidden']});
    let wasBook=null;new MutationObserver(()=>{const b=page.classList.contains('book');if(b!==wasBook){wasBook=b;settle();refreshVerseCue()}}).observe(page,{attributes:true,attributeFilter:['class']});
    addEventListener('scripture-audio-update',draw);for(const e of ['play','pause','playing','waiting','error'])audio.addEventListener(e,()=>setTimeout(draw,0));
    new MutationObserver(draw).observe(status,{childList:true});settle();
  }
  window.ScriptureAtlasAudio={inventory:()=>sections.slice(),snapshot:()=>({sourceId,section:current,selected:chosen(ref()),time:audio.currentTime,duration:audio.duration,loaded:!!current&&Number.isFinite(audio.duration)}),seek:(section,t)=>{if(current?.section!==section||!Number.isFinite(audio.duration)||!Number.isFinite(t)||t<0||t>=audio.duration)return false;audio.currentTime=t;return true;},play:()=>current?audio.play():Promise.reject(Error('No recording loaded')),pause:pauseAudio,paused:()=>audio.paused};
  update();
})();
