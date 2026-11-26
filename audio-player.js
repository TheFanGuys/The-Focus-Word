/* Section-level KJV audio. Chapter offsets and verse timestamps are pending review. */
(() => {
  'use strict';
  const sourceId='librivox-armenta-kjv-original-128k';
  const root='https://archive.org/download/bible_kjv_complete_2001_librivox/';
  const key='scripture-atlas-audio-v1';
  let sections=[], current=null, lastSave=0;
  let saved={};
  try { saved=JSON.parse(localStorage.getItem(key)||'{}'); } catch {}
  const panel=document.createElement('section');
  panel.className='resource audio-panel';
  panel.setAttribute('aria-label','KJV audio');
  panel.innerHTML='<div class="eyebrow">HUMAN NARRATION · ONLINE AUDIO</div><h2>Listen while you read</h2><p id="audio-status" role="status" aria-live="polite">Loading audio catalog…</p><div class="audio-controls"><button id="audio-prev" type="button">← Text chapter</button><button id="audio-play" type="button" disabled>Play recording</button><button id="audio-next" type="button">Text chapter →</button><button id="audio-skip" type="button" disabled>Skip ahead 30s</button><label for="audio-rate">Speed <select id="audio-rate"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></div><label for="audio-seek">Recording position <input id="audio-seek" type="range" min="0" max="1000" value="0" disabled></label><div id="audio-clock">0:00 / —</div><p class="audio-note">Each recording spans several chapters. Play begins at the section start, or at your saved position. Chapter buttons move the text only: chapter audio times are not verified. Use Skip ahead 30s to pass spoken introductions or seek manually to follow along. Audio streams online and is not in the offline Bible download.</p><p class="audio-note">Michael Armenta reads for <a href="https://librivox.org/bible-complete-king-james-version/" target="_blank" rel="noopener noreferrer">LibriVox</a>; files stream from Internet Archive. US public domain.</p>';
  document.querySelector('#passage').before(panel);
  const $=id=>panel.querySelector('#'+id), audio=new Audio();
  audio.preload='none';
  const play=$('audio-play'),seek=$('audio-seek'),status=$('audio-status');
  const rate=[.75,1,1.25,1.5,2].includes(saved.rate)?saved.rate:1;
  audio.playbackRate=rate;$('audio-rate').value=String(rate);
  const ref=()=>{const m=location.hash.match(/^#(\d+)\.(\d+)\.\d+$/);return m?{book:Number(m[1]),chapter:Number(m[2])}:null};
  const candidates=r=>sections.filter(s=>r&&s.book===r.book&&r.chapter>=s.chapterStart&&r.chapter<=s.chapterEnd);
  const chosen=r=>{const matches=candidates(r);return matches.find(s=>s.section===current?.section)||matches[0]||null};
  const fmt=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'—';
  const persist=()=>{if(!current)return;try{localStorage.setItem(key,JSON.stringify({sourceId,section:current.section,file:current.file,time:audio.currentTime||0,rate:audio.playbackRate}));}catch{}};
  function update(){
    const r=ref(),s=chosen(r);
    if(current&&!audio.paused&&!candidates(r).some(item=>item.section===current.section)){audio.pause();persist();}
    play.disabled=!s&&audio.paused;
    play.textContent=audio.paused?'Play recording':'Pause';
    if(s){const name=document.querySelector('#jump-book').options[s.book-1]?.textContent||'Book';status.textContent=name+' '+s.chapterStart+'–'+s.chapterEnd+' · section '+String(s.section).padStart(3,'0')+(candidates(r).length>1?' · catalog overlap':'')+(r.chapter!==s.chapterStart?' · starts at chapter '+s.chapterStart:'');}
    else status.textContent=sections.length?'No catalog recording for this chapter.':'Loading audio catalog…';
    $('audio-skip').disabled=!current||!Number.isFinite(audio.duration);
    seek.disabled=!current||!Number.isFinite(audio.duration);
    seek.value=seek.disabled?'0':String(Math.round(1000*audio.currentTime/audio.duration));
    $('audio-clock').textContent=fmt(audio.currentTime)+' / '+fmt(audio.duration);
  }
  function load(s){
    if(current?.section===s.section)return;
    audio.pause();current=s;audio.src=root+encodeURIComponent(s.file);audio.load();
    if(saved.sourceId===sourceId&&saved.section===s.section&&saved.file===s.file&&Number.isFinite(saved.time)&&saved.time>0){
      audio.addEventListener('loadedmetadata',function restore(){if(saved.time<audio.duration-1)audio.currentTime=saved.time;update();},{once:true});
    }
    update();
  }
  play.onclick=async()=>{
    if(!audio.paused){audio.pause();persist();return;}
    const s=chosen(ref());if(!s)return;
    load(s);
    try{await audio.play();}catch{status.textContent='Playback failed. Check your connection and tap Play again.';}
    update();
  };
  $('audio-skip').onclick=()=>{if(current&&Number.isFinite(audio.duration)){audio.currentTime=Math.min(audio.duration-1,audio.currentTime+30);persist();update();}};
  $('audio-rate').onchange=e=>{audio.playbackRate=Number(e.target.value);persist();};
  seek.oninput=e=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(e.target.value)/1000;persist();};
  function textChapter(delta){
    const r=ref();if(!r)return;
    const book=document.querySelector('#jump-book'),chapter=document.querySelector('#jump-chapter');
    let b=r.book-1,c=r.chapter-1+delta;
    book.value=String(b);book.dispatchEvent(new Event('change'));
    if(c<0){if(b===0)return;book.value=String(--b);book.dispatchEvent(new Event('change'));c=chapter.options.length-1;}
    else if(c>=chapter.options.length){if(b===65)return;book.value=String(++b);book.dispatchEvent(new Event('change'));c=0;}
    chapter.value=String(c);document.querySelector('#jump-go').click();
    if(current&&!candidates({book:b+1,chapter:c+1}).some(s=>s.section===current.section)){audio.pause();persist();}
    setTimeout(update,0);
  }
  $('audio-prev').onclick=()=>textChapter(-1);$('audio-next').onclick=()=>textChapter(1);
  audio.addEventListener('timeupdate',()=>{update();if(Date.now()-lastSave>4000){persist();lastSave=Date.now();}});
  for(const event of ['pause','ended','seeked','ratechange','loadedmetadata'])audio.addEventListener(event,()=>{persist();update();});
  audio.addEventListener('error',()=>{status.textContent='Recording unavailable. Check your connection and try again.';});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();});
  new MutationObserver(update).observe(document.querySelector('#title'),{childList:true});
  fetch('audio/source-inventory.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(data=>{
    if(data.schema!=='scripture-atlas-audio-source-inventory-v1'||data.sections?.length!==127||data.chapterOffsetsVerified!==false)throw Error('Unexpected audio inventory');
    sections=data.sections;update();
  }).catch(e=>{status.textContent=e.message;play.disabled=true;});
  update();
})();
