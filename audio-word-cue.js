/* One explicit selection at a time; normal Bible word links are left alone. */
(() => {
  'use strict';
  function verseWords(span){
    const walker=document.createTreeWalker(span,NodeFilter.SHOW_TEXT,{
      acceptNode:n=>n.parentElement.closest('sup')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT
    });
    const nodes=[];let text='',n;
    while((n=walker.nextNode())){
      if(n.length){nodes.push({node:n,from:text.length,to:text.length+n.length});text+=n.data;}
    }
    let a=0,b=0;
    return [...text.matchAll(/\S+/g)].map(m=>{
      const start=m.index,end=start+m[0].length;
      while(nodes[a].to<=start)a++;
      b=Math.max(a,b);
      while(nodes[b].to<end)b++;
      const r=document.createRange();
      r.setStart(nodes[a].node,start-nodes[a].from);
      r.setEnd(nodes[b].node,end-nodes[b].from);
      return {text:m[0],range:r};
    });
  }
  function connect({panel,passage,getChapter,onQueued}){
    const bar=document.createElement('div');bar.className='audio-cue';
    const toggle=document.createElement('button');toggle.type='button';toggle.className='secondary';
    toggle.textContent='Pick a start word';toggle.setAttribute('aria-pressed','false');
    const status=document.createElement('p');status.className='audio-cue-status';status.setAttribute('role','status');
    const alt=document.createElement('details');alt.hidden=true;
    const summary=document.createElement('summary');summary.textContent='Choose by verse and word';
    const fields=document.createElement('div');fields.className='audio-cue-fields';
    const vl=document.createElement('label'),wl=document.createElement('label');
    vl.textContent='Verse ';wl.textContent='Word ';
    const vs=document.createElement('select'),ws=document.createElement('select');
    vl.append(vs);wl.append(ws);
    const choose=document.createElement('button');choose.type='button';choose.className='secondary';choose.textContent='Set start';
    fields.append(vl,wl,choose);alt.append(summary,fields);bar.append(toggle,status,alt);
    panel.querySelector('.audio-transport').after(bar);
    const highlight=window.CSS?.highlights&&window.Highlight?new Highlight():null;
    if(highlight)CSS.highlights.set('sa-audio-cue',highlight);
    let chapter=null,queued=null,active=false,ticket=0;
    const state=(v,i)=>{
      const span=passage.querySelector('#v'+v);
      if(!span||!chapter)return null;
      const words=verseWords(span),times=chapter.timing.verses[v-1];
      // Never seek when verse text and the alignment disagree about word indexing.
      if(!Array.isArray(times)||times.length!==words.length||!words[i])return null;
      const time=times[i];
      if(!Number.isFinite(time)||time<0||
        (Number.isFinite(chapter.section.durationSec)&&time>=chapter.section.durationSec))return null;
      return {span,word:words[i],time,section:chapter.section,book:chapter.book,chapter:chapter.chapter,verse:v,index:i};
    };
    function setActive(value){
      active=value;toggle.setAttribute('aria-pressed',String(value));
      toggle.textContent=value?'Cancel word selection':'Pick a start word';
      passage.classList.toggle('audio-cue-active',value);
      alt.hidden=!value;
    }
    function clear(text=''){
      ticket++;chapter=null;queued=null;setActive(false);highlight?.clear();status.textContent=text;
    }
    function fillWords(){
      const span=passage.querySelector('#v'+vs.value);
      ws.replaceChildren(...(span?verseWords(span):[]).map((w,i)=>new Option(w.text,i)));
      choose.disabled=!ws.options.length;
    }
    function queue(v,i){
      const point=state(v,i);
      if(!point){
        status.textContent='A start time isn’t available for that word. Choose another.';
        return false;
      }
      setActive(false);queued=point;
      if(highlight){highlight.clear();highlight.add(point.word.range);}
      status.textContent='Starts at “'+point.word.text+'” · verse '+point.verse+'. Press Play.';
      onQueued();
      return true;
    }
    toggle.addEventListener('click',async()=>{
      if(active){clear();return;}
      clear();const token=++ticket;status.textContent='Checking word starts…';
      let found;
      try{ found=await getChapter(); }catch{}
      if(token!==ticket)return;
      if(!found){status.textContent='Word starts haven’t been checked for this chapter yet.';return;}
      chapter=found;setActive(true);status.textContent='Tap a word in the passage, then press Play.';
      const verses=[...passage.querySelectorAll('.verse[id]')].map(e=>Number(e.id.slice(1))).filter(Number.isInteger);
      vs.replaceChildren(...verses.map(v=>new Option(v,v)));fillWords();
    });
    vs.addEventListener('change',fillWords);
    choose.addEventListener('click',()=>{if(queue(Number(vs.value),Number(ws.value)))toggle.focus();});
    passage.addEventListener('click',e=>{
      if(!active||e.button!==0||(!e.clientX&&!e.clientY))return;
      const span=e.target?.closest?.('.verse');
      if(!span||e.target.closest('sup'))return;
      const hit=verseWords(span).findIndex(w=>[...w.range.getClientRects()].some(
        r=>e.clientX>=r.left-1&&e.clientX<=r.right+1&&e.clientY>=r.top&&e.clientY<=r.bottom));
      if(hit<0)return;
      e.preventDefault();e.stopImmediatePropagation();queue(Number(span.id.slice(1)),hit);
    },true);
    return {
      resetIfChanged(r){if(chapter&&(!r||chapter.book!==r.book||chapter.chapter!==r.chapter))clear();},
      take(r){if(!queued||queued.book!==r?.book||queued.chapter!==r?.chapter)return null;
        const value=queued;clear();return value;}
    };
  }
  window.FocusAudioCue={connect};
})();
