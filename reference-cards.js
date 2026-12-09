/* Shared offline reference lookup. Canonical KJV text is never modified. */
window.ScriptureCards = (() => {
  let entries = [], dialog, returnFocus, placesPromise, editorialPromise, contextualPromise, dictionaryPromise, historicLinksPromise, bookText=new Map();
  const books = new Map(), shards = new Map(), dictionaryLetters = new Map();
  let dialogGeneration=0;
  const escape = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  async function load(){
    const [response,glossary]=await Promise.all([fetch('reference/entries.json?v=30'),fetch('reference/glossary.json?v=77')]);
    entries=[...(response.ok?await response.json():[]),...(glossary.ok?await glossary.json():[])];
    return entries;
  }
  async function loadBook(book){
    if(!books.has(book))books.set(book,fetch(`reference/catalog/links-${String(book).padStart(2,'0')}.json?v=30`).then(r=>{if(!r.ok)throw Error('Name index unavailable');return r.json()}));
    return books.get(book);
  }
  async function getEntry(id){
    if(id.startsWith('dict-')){
      const match=id.match(/^dict-(easton|smith)-([a-z])/);if(!match)return;
      const name=match[1]+'-'+match[2];
      if(!shards.has(name))shards.set(name,fetch(`reference/dictionaries/${name}.json?v=39`).then(r=>r.json()));
      return (await shards.get(name))[id];
    }
    if(!id.startsWith('step-'))return entries.find(e=>e.id===id);
    const index=await catalogIndex(); const meta=index.find(e=>e.id===id);if(!meta)return;
    if(!shards.has(meta.letter))shards.set(meta.letter,fetch(`reference/catalog/${meta.letter}.json?v=30`).then(r=>r.json()));
    return (await shards.get(meta.letter))[id];
  }
  function dictionaryLetter(letter){
    if(!/^[a-z]$/.test(letter))return Promise.resolve([]);
    if(!dictionaryLetters.has(letter))dictionaryLetters.set(letter,fetch(`reference/dictionaries/index-${letter}.json?v=37`).then(r=>{if(!r.ok)throw Error('Dictionary index unavailable');return r.json()}));
    return dictionaryLetters.get(letter);
  }
  function dictionaryIndex(){return dictionaryPromise ||= Promise.all([...'abcdefghijklmnopqrstuvwxyz'].map(dictionaryLetter)).then(parts=>parts.flat())}
  function atlasPlaces(){return placesPromise ||= fetch('data/atlas-places.json?v=36').then(r=>r.ok?r.json():{places:[]}).then(d=>d.places||[])}
  async function enriched(entry){
    if(entry.id.startsWith('dict-'))return entry;
    editorialPromise ||= fetch('reference/editorial.json?v=32').then(r=>r.json());
    const editorial=(await editorialPromise)[entry.id];
    entry=editorial?{...entry,...editorial,status:editorial.status??(entry.id==='step-01566'?'Site confession':'Editorial draft · owner review pending')}:entry;
    if(entry.id.startsWith('step-') && !editorial){
      contextualPromise ||= fetch('reference/contextual.json?v=79').then(r=>{if(!r.ok)throw Error('Contextual index unavailable');return r.json()});
      const context=(await contextualPromise)[entry.id];
      if(context)entry={...entry,...context};
      else entry={...entry,summary:'Index only',detail:'',status:'Index only · article pending'};
    }
    // A shared spelling can name several people or places. Never silently
    // attach a historic article to one of those distinct identities.
    const catalog=await catalogIndex();
    const sameName=catalog.filter(e=>e.title.toLowerCase()===entry.title.toLowerCase());
    const references=(await dictionaryLetter(entry.title[0]?.toLowerCase())).filter(e=>e.title.toLowerCase()===entry.title.toLowerCase());
    if(entry.id.startsWith('step-') && sameName.length===1){
      historicLinksPromise ||= fetch('reference/historic-links.json?v=76').then(r=>{if(!r.ok)throw Error('Historic citation links unavailable');return r.json()});
      const link=(await historicLinksPromise)[entry.id];
      const historical=link?[(await getEntry(link.smithId))].filter(Boolean):[];
      entry={...entry,historical,historicCitedRefs:link?.refs||[]};
    }else if(references.length){
      // A shared spelling is not evidence that any historic record describes this identity.
      entry={...entry,historicalCandidates:references.map(({id,title,subgroup})=>({id,title,subgroup}))};
    }
    if(entry.category!=='Place')return entry;
    const places=await atlasPlaces();
    // A name alone may denote multiple sites. Require an overlapping passage.
    const candidates=places.filter(p=>p.name.toLowerCase().replace(/ [0-9]+$/,'')===entry.title.toLowerCase() &&
      (p.passages||[]).some(item=>entry.refs?.includes(item.ref)));
    // Never select a numbered same-name site when multiple records fit this identity.
    const place=candidates.length===1?candidates[0]:null;
    return place?{...entry,atlasId:place.id,placeContext:place.context,modern:place.modern,
      placePassages:place.passages,placeUncertainty:place.alternatives?'Alternative proposed locations are recorded.':'This proposed identification is represented by one point in the current atlas.'}:entry;
  }
  async function verse(ref){const [b,c,v]=ref.split('.').map(Number);if(!bookText.has(b))bookText.set(b,fetch(`data/${String(b).padStart(2,'0')}.json`).then(r=>r.json()));return (await bookText.get(b))[c-1]?.[v-1]}
  function reviewState(id){try{return JSON.parse(localStorage.getItem('sa-reference-review:'+id)||'null')}catch{return null}}
  function editControls(entry,container){
    if(!entry.id)return;
    const section=document.createElement('section');section.className='reference-personal-edit';
    const display=document.createElement('div'),toggle=document.createElement('button');toggle.type='button';toggle.className='secondary';
    const form=document.createElement('form');form.hidden=true;
    const intro=document.createElement('p');intro.textContent='Your correction is saved on this device and included in The Focus Word backup. The original reference remains below for comparison.';
    const summaryLabel=document.createElement('label');summaryLabel.textContent='Corrected short explanation';
    const summary=document.createElement('textarea');summary.rows=3;summary.maxLength=3000;summaryLabel.append(summary);
    const detailLabel=document.createElement('label');detailLabel.textContent='Additional correction or source note';
    const detail=document.createElement('textarea');detail.rows=4;detail.maxLength=6000;detailLabel.append(detail);
    const save=document.createElement('button');save.type='submit';save.textContent='Save my correction';
    const remove=document.createElement('button');remove.type='button';remove.className='secondary';remove.textContent='Remove my correction';
    const feedback=document.createElement('p');feedback.setAttribute('role','status');
    function render(){const correction=reviewState(entry.id)?.correction;display.replaceChildren();if(correction?.summary||correction?.detail){const heading=document.createElement('h3');heading.textContent='My corrected explanation · saved on this device';display.append(heading);if(correction.summary){const p=document.createElement('p');p.textContent=correction.summary;display.append(p)}if(correction.detail){const p=document.createElement('p');p.textContent=correction.detail;display.append(p)}}toggle.textContent=correction?'Edit my correction':'Edit this reference card';remove.hidden=!correction}
    toggle.onclick=()=>{form.hidden=!form.hidden;if(!form.hidden){const correction=reviewState(entry.id)?.correction;summary.value=correction?.summary||entry.summary||'';detail.value=correction?.detail||'';summary.focus()}};
    form.onsubmit=event=>{event.preventDefault();if(!summary.value.trim()){feedback.textContent='Enter a short explanation before saving.';return}try{const record=reviewState(entry.id)||{};record.correction={summary:summary.value.trim(),detail:detail.value.trim()};record.updated=new Date().toISOString();localStorage.setItem('sa-reference-review:'+entry.id,JSON.stringify(record));feedback.textContent='Correction saved on this device.';form.hidden=true;render()}catch{feedback.textContent='Could not save. Check available browser storage and export your data.'}};
    remove.onclick=()=>{try{const record=reviewState(entry.id)||{};delete record.correction;record.updated=new Date().toISOString();localStorage.setItem('sa-reference-review:'+entry.id,JSON.stringify(record));feedback.textContent='Your correction was removed.';form.hidden=true;render()}catch{feedback.textContent='Could not update browser storage.'}};
    form.append(intro,summaryLabel,detailLabel,save,remove);section.append(display,toggle,form,feedback);container.append(section);render()
  }
  function reviewControls(entry,container){if(!entry.id||new URLSearchParams(location.search).get('author')!=='1')return;const section=document.createElement('section');section.className='reference-review';const label=document.createElement('label');label.textContent='Your review note';const note=document.createElement('textarea');note.rows=2;note.placeholder='Record a correction or source to check';note.value=reviewState(entry.id)?.note||'';label.append(note);const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=reviewState(entry.id)?.checked?'✓ Reviewed on this device':'Mark reviewed';const save=()=>{const value={...(reviewState(entry.id)||{}),checked:true,note:note.value,updated:new Date().toISOString()};localStorage.setItem('sa-reference-review:'+entry.id,JSON.stringify(value));button.textContent='✓ Reviewed on this device';document.dispatchEvent(new Event('reference-review-saved'))};button.onclick=save;note.onchange=save;section.append(label,button);container.append(section)}
  function externalSearch(entry,container){
    const identity=entry.identity&&entry.identity.toLowerCase()!==entry.title.toLowerCase()?entry.identity:'';
    const subject=identity?(identity.toLowerCase().includes(entry.title.toLowerCase())?identity:`${entry.title} ${identity}`):entry.title;
    const query=`${subject} Bible`;
    const nav=document.createElement('nav');nav.className='reference-external-search';nav.setAttribute('aria-label',`Search online for ${entry.title}`);
    for(const [label,suffix] of [['Search the web','&ia=web'],['Search images','&iax=images&ia=images']]){
      const link=document.createElement('a');link.textContent=label+' ↗';link.href=`https://duckduckgo.com/?q=${encodeURIComponent(query)}${suffix}`;
      link.target='_blank';link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';nav.append(link);
    }
    const note=document.createElement('small');note.textContent='DuckDuckGo · requires internet · external results are not reviewed by The Focus Word';
    nav.append(note);container.append(nav);
    if(window.SAImages)SAImages.attach(container,'ref:'+entry.id,entry.title);
  }
  let indexPromise;
  function catalogIndex(){return indexPromise ||= fetch('reference/catalog/index.json?v=30').then(r=>r.json())}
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
  function linkNode(text,ref,makeLink,offset=0){const parts=[];let at=0;for(const m of matches(text,ref,offset)){parts.push(text.slice(at,m.start));parts.push(makeLink(text.slice(m.start,m.end),{...m.entry,passageRef:ref}));at=m.end}parts.push(text.slice(at));return parts}
  function dialogShell(){if(!dialog){dialog=document.createElement('dialog');dialog.className='reference-dialog';dialog.addEventListener('close',()=>{dialogGeneration++;returnFocus?.focus()});document.body.append(dialog)}dialog.replaceChildren();const close=document.createElement('button');close.type='button';close.textContent='Close';close.className='secondary';close.onclick=()=>dialog.close();dialog.append(close);return dialog}
  async function fill(entry){const type=document.createElement('div');type.className='eyebrow';type.textContent=entry.category+(entry.status?' · '+entry.status:'');const title=document.createElement('h2');title.textContent=entry.title;const summary=document.createElement('p');summary.textContent=entry.passageSenses?.[entry.passageRef]||entry.summary||entry.placeContext;dialog.append(type,title);if(entry.passageSenses?.[entry.passageRef]){const passage=document.createElement('p'),link=document.createElement('a');link.href='./#'+entry.passageRef;link.textContent='Read this KJV passage →';passage.append(link);dialog.append(passage)}editControls(entry,dialog);dialog.append(summary);if(entry.detail){const detail=document.createElement('p');detail.textContent=entry.detail;dialog.append(detail)}if(entry.sourceTrail){const trail=document.createElement('small');trail.textContent='Source trail: '+entry.sourceTrail;dialog.append(trail)}if(entry.modern){const location=document.createElement('p');location.textContent=`Proposed modern identification: ${entry.modern}. ${entry.placeUncertainty}`;dialog.append(location)}if(entry.id?.startsWith('step-')&&!entry.detail){const intro=document.createElement('p');intro.textContent='A full article for this distinct identity still needs review. Read the exact KJV passage below.';dialog.append(intro);const ref=entry.evidence?.[0]?.ref||entry.historicCitedRefs?.[0]||entry.refs?.[0];if(ref){const passage=document.createElement('p'),link=document.createElement('a');link.href='./#'+ref;link.textContent='Read this KJV passage →';passage.append(link);dialog.append(passage);const quote=document.createElement('blockquote');quote.textContent=(await verse(ref))||'';if(dialog.open)dialog.append(quote)}}const historic=entry.historical?.[0]||(entry.article?entry:null);if(historic){const label=document.createElement('h3');label.textContent=`Historic dictionary · ${historic.subgroup}`;const excerpt=document.createElement('p');excerpt.textContent=historic.article.slice(0,480)+(historic.article.length>480?'…':'');const caveat=document.createElement('small');caveat.textContent=entry.historicCitedRefs?.length?'This 1884 Smith record cites a KJV passage linked to this distinct identity. Its additional claims, dates and identifications still need review.':'Historic source; identity, dates, identifications and interpretations require review.';dialog.append(label,excerpt,caveat);if(historic.excerptLimit){const limit=document.createElement('small');limit.textContent=historic.excerptLimit;dialog.append(limit)}}const more=document.createElement('a');more.href=`reference.html#${encodeURIComponent(entry.id)}`;more.textContent='Read full entry and see passages →';dialog.append(more);if(entry.atlasId){const p=document.createElement('p'),a=document.createElement('a');a.href=`atlas.html#${entry.atlasId}`;a.textContent='Explore in the atlas →';p.append(a);dialog.append(p)}if(entry.historicalCandidates?.length){const section=document.createElement('section');const heading=document.createElement('h3');heading.textContent='Historic dictionary entries for this spelling';const note=document.createElement('p');note.textContent='These full local articles may describe different people or places with the same name. Compare their Bible references before using one for this identity.';section.append(heading,note);for(const item of entry.historicalCandidates){const link=document.createElement('a');link.href='reference.html#'+encodeURIComponent(item.id);link.textContent=item.title+' · '+item.subgroup+' →';const row=document.createElement('p');row.append(link);section.append(row)}dialog.append(section)}externalSearch(entry,dialog);reviewControls(entry,dialog)}
  async function open(entry,trigger){
    const generation=++dialogGeneration;
    returnFocus=trigger;dialogShell();const loading=document.createElement('p');loading.textContent='Opening local reference…';dialog.append(loading);
    if(!dialog.open)dialog.showModal();dialog.firstChild.focus();
    const current=()=>generation===dialogGeneration&&dialog.open;
    try{
      if(entry.choices?.length>1){
        loading.textContent='This name refers to several people or places in this verse. Choose an entry:';
        for(const id of entry.choices){
          const item=await getEntry(id);if(!current())return;if(!item)continue;
          const button=document.createElement('button');button.type='button';button.className='secondary';
          button.textContent=`${item.title} — ${item.identity} (${item.category})`;
          button.onclick=async()=>{const selected=++dialogGeneration;dialogShell();try{const detail=await enriched(item);if(selected===dialogGeneration&&dialog.open)await fill(detail)}catch{if(selected===dialogGeneration&&dialog.open)dialog.append('This entry is unavailable offline. Retry the download.')}};
          dialog.append(button);
        }
      }else{
        const item=entry.summary?entry:await getEntry(entry.id);if(!current())return;
        const detail=await enriched(item||{title:'Reference unavailable',category:'Offline data',summary:'Finish the offline download and retry.',id:entry.id});
        if(!current())return;dialogShell();await fill(detail);
      }
    }catch{if(current())loading.textContent='This entry is unavailable. Finish the offline download and try again.'}
  }
  function createLink(label,entry){const button=document.createElement('button');button.type='button';button.className='verse-term';button.textContent=label;button.setAttribute('aria-label',`${label}, reference explanation`);button.onclick=()=>open(entry,button);return button}
  return {load,readyBook,catalogIndex,dictionaryIndex,getEntry,enriched,editControls,reviewControls,externalSearch,matches,linkNode,createLink,open,get entries(){return entries}};
})();

