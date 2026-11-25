/* Shared offline reference lookup. Canonical KJV text is never modified. */
window.ScriptureCards = (() => {
  let entries = [], dialog, returnFocus, placesPromise;
  const books = new Map(), shards = new Map();
  const escape = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  async function load(){
    const [response,glossary]=await Promise.all([fetch('reference/entries.json?v=25'),fetch('reference/glossary.json?v=25')]);
    entries=[...(response.ok?await response.json():[]),...(glossary.ok?await glossary.json():[])];
    return entries;
  }
  async function loadBook(book){
    if(!books.has(book))books.set(book,fetch(`reference/catalog/links-${String(book).padStart(2,'0')}.json?v=25`).then(r=>{if(!r.ok)throw Error('Name index unavailable');return r.json()}));
    return books.get(book);
  }
  async function getEntry(id){
    if(!id.startsWith('step-'))return entries.find(e=>e.id===id);
    const index=await catalogIndex(); const meta=index.find(e=>e.id===id);if(!meta)return;
    if(!shards.has(meta.letter))shards.set(meta.letter,fetch(`reference/catalog/${meta.letter}.json?v=25`).then(r=>r.json()));
    return (await shards.get(meta.letter))[id];
  }
  function atlasPlaces(){return placesPromise ||= fetch('data/atlas-places.json?v=25').then(r=>r.ok?r.json():{places:[]}).then(d=>d.places||[])}
  async function enriched(entry){
    if(entry.category!=='Place')return entry;
    const places=await atlasPlaces();
    // A name alone may denote multiple sites. Require an overlapping passage.
    const place=places.find(p=>p.name.toLowerCase()===entry.title.toLowerCase() &&
      (p.passages||[]).some(item=>entry.refs?.includes(item.ref)));
    return place?{...entry,atlasId:place.id,placeContext:place.context,modern:place.modern,
      placePassages:place.passages,placeUncertainty:place.alternatives?'Alternative proposed locations are recorded.':'This proposed identification is represented by one point in the current atlas.'}:entry;
  }
  let indexPromise;
  function catalogIndex(){return indexPromise ||= fetch('reference/catalog/index.json?v=25').then(r=>r.json())}
  function matches(text,ref,offset=0){
    const found=[];
    for(const entry of entries){
      if(!entry.allVerses&&!entry.refs.includes(ref))continue;
      for(const name of [entry.title,...(entry.aliases||[])]){
        const pattern=new RegExp(`(^|[^\\p{L}])(${escape(name)})(?=$|[^\\p{L}])`,'giu');let match;
        while((match=pattern.exec(text)))found.push({start:match.index+match[1].length,end:match.index+match[0].length,entry});
      }
    }
    const book=Number(ref.split('.')[0]);
    const links=books.get(book);
    if(links && typeof links.then==='function'){
      // The book index is preloaded before the reader renders; a loaded result
      // is stored separately because a Promise itself has no synchronous data.
      for(const [start,end,...ids] of (bookData.get(book)?.[ref]||[])){
        if(start>=offset&&end<=offset+text.length)found.push({start:start-offset,end:end-offset,entry:{id:ids[0],choices:ids}});
      }
    }
    found.sort((a,b)=>a.start-b.start||b.end-a.end);
    let last=0;return found.filter(m=>{if(m.start<last)return false;last=m.end;return true});
  }
  const bookData=new Map();
  async function readyBook(book){const data=await loadBook(book);bookData.set(book,data);return data}
  function linkNode(text,ref,makeLink,offset=0){const parts=[];let at=0;for(const m of matches(text,ref,offset)){parts.push(text.slice(at,m.start));parts.push(makeLink(text.slice(m.start,m.end),m.entry));at=m.end}parts.push(text.slice(at));return parts}
  function dialogShell(){if(!dialog){dialog=document.createElement('dialog');dialog.className='reference-dialog';dialog.addEventListener('close',()=>returnFocus?.focus());document.body.append(dialog)}dialog.replaceChildren();const close=document.createElement('button');close.type='button';close.textContent='Close';close.className='secondary';close.onclick=()=>dialog.close();dialog.append(close);return dialog}
  function fill(entry){const type=document.createElement('div');type.className='eyebrow';type.textContent=entry.category+(entry.status?' · '+entry.status:'');const title=document.createElement('h2');title.textContent=entry.title;const summary=document.createElement('p');summary.textContent=entry.placeContext||entry.summary;dialog.append(type,title,summary);if(entry.modern){const location=document.createElement('p');location.textContent=`Proposed modern identification: ${entry.modern}. ${entry.placeUncertainty}`;dialog.append(location)}const more=document.createElement('a');more.href=`reference.html#${encodeURIComponent(entry.id)}`;more.textContent='Read more and see passages →';dialog.append(more);if(entry.atlasId){const p=document.createElement('p'),a=document.createElement('a');a.href=`atlas.html#${entry.atlasId}`;a.textContent='Explore in the atlas →';p.append(a);dialog.append(p)}}
  async function open(entry,trigger){returnFocus=trigger;dialogShell();const loading=document.createElement('p');loading.textContent='Opening local reference…';dialog.append(loading);if(!dialog.open)dialog.showModal();dialog.firstChild.focus();try{if(entry.choices?.length>1){loading.textContent='This name refers to several people or places in this verse. Choose an entry:';for(const id of entry.choices){const item=await getEntry(id);if(!item)continue;const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=`${item.title} — ${item.identity} (${item.category})`;button.onclick=async()=>{dialogShell();fill(await enriched(item))};dialog.append(button)}}else{const item=entry.summary?entry:await getEntry(entry.id);dialogShell();fill(await enriched(item||{title:'Reference unavailable',category:'Offline data',summary:'Finish the offline download and retry.',id:entry.id}))}}catch{loading.textContent='This entry is unavailable. Finish the offline download and try again.'}}
  function createLink(label,entry){const button=document.createElement('button');button.type='button';button.className='verse-term';button.textContent=label;button.setAttribute('aria-label',`${label}, reference explanation`);button.onclick=()=>open(entry,button);return button}
  return {load,readyBook,catalogIndex,getEntry,enriched,matches,linkNode,createLink,open,get entries(){return entries}};
})();
