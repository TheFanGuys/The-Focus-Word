(async()=>{
 const $=id=>document.getElementById(id);
 const list=$('reference-list'),input=$('reference-search'),count=$('reference-count');
 const groupBox=$('reference-groups'),controls=$('reference-controls'),subgroup=$('reference-subgroup'),letter=$('reference-letter'),letters=$('reference-letters');
 const pages=$('reference-pages'),pageStatus=$('page-status'),pagePicker=$('reference-page-picker'),pageSelect=$('reference-page-select'),pageNumbers=$('reference-page-numbers');
 const groups=[['people','People'],['places','Places'],['words','Words & titles'],['dictionaries','Historic dictionary']];
 let all=[],group='',selectedLetter='',page=0,filtered=[],routeRevision=0;
 const pageSize=100;
 const authorMode=new URLSearchParams(location.search).get('author')==='1';
 const research=$('research-sources');
 function hashId(){try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}}
 function pageSection(id){const target=id&&$(id);return target&&research&&(target===research||research.contains(target))?target:null}
 $('author-review-bar').hidden=!authorMode;
 const reviewed=id=>{try{return !!JSON.parse(localStorage.getItem('sa-reference-review:'+id)||'null')?.checked}catch{return false}};
 const label=(ref,books)=>{const [b,c,v]=ref.split('.').map(Number);return `${books[b-1]?.name||'Book'} ${c}:${v}`};
 try{
  const [legacy,bulk,historic,books]=await Promise.all([ScriptureCards.load(),ScriptureCards.catalogIndex(),ScriptureCards.dictionaryIndex(),fetch('data/books.json').then(r=>r.json())]);
  all=[...legacy.map(e=>({id:e.id,title:e.title,identity:e.title,category:e.category,subgroup:e.subgroup||''})),...bulk,...historic];
  all.sort((a,b)=>a.title.localeCompare(b.title,undefined,{sensitivity:'base'})||a.id.localeCompare(b.id));
  const inGroup=(e,g)=>!g||g==='people'&&e.category==='Person'||g==='places'&&e.category==='Place'||g==='words'&&['KJV wording','KJV English','Name or title'].includes(e.category)||g==='dictionaries'&&e.category==='Historic dictionary';
  function updateProgress(){if(!authorMode)return;const checked=all.filter(e=>reviewed(e.id)).length;$('review-progress').textContent=`${checked.toLocaleString()} of ${all.length.toLocaleString()} entries marked reviewed on this device`}
  function updateGroups(){groupBox.replaceChildren();for(const [id,title] of groups){const button=document.createElement('button');button.type='button';button.className='reference-group'+(group===id?' selected':'');button.dataset.group=id;button.setAttribute('aria-pressed',String(group===id));const heading=document.createElement('strong');heading.textContent=title;const total=document.createElement('small');total.textContent=`${all.filter(e=>inGroup(e,id)).length.toLocaleString()} entries`;button.append(heading,total);button.onclick=()=>{group=group===id?'':id;page=0;subgroup.value='';showResults()};groupBox.append(button)}}
  function updateOptions(){const options=group==='people'?['All people','Person']:group==='places'?['All places','Place']:group==='words'?['All words','KJV English','KJV wording','Name or title']:group==='dictionaries'?['All Smith entries','Smith']:['All entries'];const previous=subgroup.value;subgroup.replaceChildren();for(const [i,value] of options.entries())subgroup.add(new Option(value,i===0?'':value));subgroup.value=[...subgroup.options].some(o=>o.value===previous)?previous:'';controls.hidden=false;updateGroups()}
  for(const value of ['',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'])letter.add(new Option(value||'All letters',value.toLowerCase()));
  function showResults(){routeRevision++;if(hashId()&&!pageSection(hashId()))history.replaceState(null,'',location.pathname+location.search);render()}
  function selectLetter(value){selectedLetter=value;letter.value=value;for(const button of letters.children)button.setAttribute('aria-pressed',String(button.textContent.toLowerCase()===value));page=0;showResults()}
  for(const value of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){const button=document.createElement('button');button.className='secondary';button.type='button';button.textContent=value;button.setAttribute('aria-label','Browse '+value);button.setAttribute('aria-pressed','false');button.onclick=()=>selectLetter(value.toLowerCase());letters.append(button)}
  subgroup.onchange=input.oninput=()=>{page=0;showResults()};letter.onchange=()=>selectLetter(letter.value);
  function matches(e){const q=input.value.trim().toLowerCase();if(!q&&!inGroup(e,group))return false;if(selectedLetter&&!e.title.toLowerCase().startsWith(selectedLetter))return false;if(!q&&subgroup.value&&!(group==='dictionaries'?e.subgroup===subgroup.value:e.category===subgroup.value))return false;return !q||(e.title+' '+e.identity+' '+e.category).toLowerCase().includes(q)}
  function updatePages(total){
   const totalPages=Math.ceil(total/pageSize);
   pages.hidden=totalPages<=1;
   pagePicker.hidden=totalPages<=9;
   const pickerSize=pagePicker.hidden?0:totalPages;
   if(pageSelect.options.length!==pickerSize){
    pageSelect.replaceChildren();
    for(let i=1;i<=pickerSize;i++)pageSelect.add(new Option(i+' of '+totalPages,String(i)));
   }
   if(pickerSize)pageSelect.value=String(page+1);
   pageNumbers.replaceChildren();
   if(totalPages>1){
    const visible=totalPages<=9?Array.from({length:totalPages},(_,i)=>i+1):
     [...new Set([1,2,Math.max(2,page),page+1,Math.min(totalPages,page+2),totalPages-1,totalPages])].sort((a,b)=>a-b);
    let previous=0;
    for(const number of visible){
     if(number>previous+1){const more=document.createElement('span');more.textContent='…';more.setAttribute('aria-hidden','true');pageNumbers.append(more)}
     const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=String(number);
     button.setAttribute('aria-label','Page '+number);
     if(number===page+1)button.setAttribute('aria-current','page');
     button.onclick=()=>goToPage(number-1);pageNumbers.append(button);previous=number;
    }
   }
   pageStatus.textContent=`Page ${page+1} of ${totalPages||1}`;
   $('page-previous').disabled=page===0;
   $('page-next').disabled=$('page-last').disabled=page+1>=totalPages;
  }
  function goToPage(next){
   if(!Number.isInteger(next)||next<0||next>=Math.ceil(filtered.length/pageSize)||next===page)return;
   page=next;showResults();list.focus({preventScroll:true});list.scrollIntoView({block:'start'});
  }
  pageSelect.onchange=()=>goToPage(Number(pageSelect.value)-1);
  function render(){if(hashId()&&!pageSection(hashId()))return;updateOptions();list.replaceChildren();const q=input.value.trim();if(!group&&!q&&!selectedLetter){count.textContent='Choose a group, search, or select a first letter to begin.';filtered=[];updatePages(0);return}filtered=all.filter(matches);const total=filtered.length;page=Math.min(page,Math.max(0,Math.ceil(total/pageSize)-1));const start=page*pageSize;count.textContent=`${total.toLocaleString()} matching entries${total?` · showing ${start+1}–${Math.min(start+pageSize,total)}`:''}`;for(const e of filtered.slice(start,start+pageSize)){const row=document.createElement('article');row.className='reference-card';const a=document.createElement('a');a.href='#'+encodeURIComponent(e.id);a.textContent=e.title;const info=document.createElement('span');info.textContent=` · ${e.subgroup||e.category}${e.identity!==e.title?' · '+e.identity:''}${reviewed(e.id)?' · ✓ reviewed':''}`;row.append(a,info);list.append(row)}updatePages(total)}
  $('page-previous').onclick=()=>goToPage(page-1);
  $('page-next').onclick=()=>goToPage(page+1);
  $('page-last').onclick=()=>goToPage(Math.ceil(filtered.length/pageSize)-1);
  $('next-unreviewed').onclick=()=>{const current=all.findIndex(e=>e.id===decodeURIComponent(location.hash.slice(1)));for(let step=1;step<=all.length;step++){const e=all[(current+step+all.length)%all.length];if(reviewed(e.id))continue;location.hash=encodeURIComponent(e.id);return}$('review-progress').textContent='Every entry is marked reviewed on this device'};
  document.addEventListener('reference-review-saved',()=>{updateProgress();if(!location.hash)render()});
  async function show(id,isCurrent){
   const raw=await ScriptureCards.getEntry(id);if(!isCurrent())return;if(!raw){count.textContent='Entry unavailable.';return}
   const entry=await ScriptureCards.enriched(raw),card=document.createElement('article');card.className='reference-card reference-article';card.id=entry.id;
   const back=document.createElement('button');back.className='secondary';back.type='button';back.textContent='← Back to results';back.onclick=showResults;
   const type=document.createElement('div');type.className='eyebrow';type.textContent=entry.subgroup||entry.category;if(authorMode&&entry.status)type.textContent+=' · '+entry.status;
   const title=document.createElement('h1');title.textContent=entry.title;
   const summary=document.createElement('p');summary.textContent=entry.summary||'See the indexed Bible passages below.';card.append(back,type,title);ScriptureCards.editControls(entry,card);card.append(summary);
   if(entry.detail){const detail=document.createElement('p');detail.textContent=entry.detail;card.append(detail)}
   if(entry.passageSenses){const heading=document.createElement('h2');heading.textContent='Meaning by passage';card.append(heading);for(const [ref,sense] of Object.entries(entry.passageSenses)){const row=document.createElement('p'),link=document.createElement('a');link.href='./#'+ref;link.textContent=label(ref,books);row.append(link,document.createTextNode(' — '+sense));card.append(row)}}
   if(entry.sourceTrail){const trail=document.createElement('p');trail.className='reference-evidence';trail.textContent='Source trail: '+entry.sourceTrail;card.append(trail)}
   if(entry.placeContext){const p=document.createElement('p');p.textContent=`In the biblical account: ${entry.placeContext}`;card.append(p)}
   if(entry.modern){const p=document.createElement('p');p.textContent=`Proposed modern identification: ${entry.modern}. ${entry.placeUncertainty}`;card.append(p)}
   if(entry.identity&&entry.identity!==entry.title){const p=document.createElement('p');p.textContent='Distinct identity in the name index: '+entry.identity;card.append(p)}
   const atlasCard=entry.category==='Place' ? await window.ReferenceAtlas?.render({...entry,atlasId:raw.atlasId}) : null;
   if(atlasCard)card.append(atlasCard);
   else if(raw.atlasId){const a=document.createElement('a');a.href='atlas.html#'+raw.atlasId;a.textContent='View this place in the atlas →';card.append(a)}
   const historic=entry.article?[entry]:entry.historical||[];
   if(historic.length){const heading=document.createElement('h2');heading.textContent='Historic dictionary articles';card.append(heading);if(entry.historicCitedRefs?.length){const matches=document.createElement('p');matches.textContent='Matching cited passage: ';for(const ref of entry.historicCitedRefs.slice(0,5)){const a=document.createElement('a');a.href='./#'+ref;a.textContent=label(ref,books);matches.append(a,document.createTextNode(' '))}card.append(matches)}for(const item of historic){const section=document.createElement('section');section.className='historic-article';const h=document.createElement('h3');h.textContent=item.source;const p=document.createElement('p');p.textContent=item.article;section.append(h,p);if(item.excerptLimit){const caveat=document.createElement('small');caveat.textContent=item.excerptLimit;section.append(caveat)}card.append(section)}}
   if(entry.historicalCandidates?.length){const heading=document.createElement('h2');heading.textContent='Historic dictionary entries for this spelling';const note=document.createElement('p');note.textContent='People or places with the same name, indexed by their Bible references.';card.append(heading,note);for(const item of entry.historicalCandidates){const row=document.createElement('p');const a=document.createElement('a');a.href='#'+encodeURIComponent(item.id);a.textContent=item.title+' · '+item.subgroup+' →';row.append(a);card.append(row)}}
   const refs=entry.evidence?.map(e=>e.ref)||entry.refs||[];
   if(refs.length){const heading=document.createElement('h2');heading.textContent='Bible passages';const box=document.createElement('div');box.className='reference-passages';for(const ref of refs.slice(0,100)){const a=document.createElement('a');a.href='./#'+ref;a.textContent=label(ref,books);box.append(a)}card.append(heading,box);if(refs.length>100){const p=document.createElement('p');p.textContent=`Showing 100 of ${refs.length} indexed passages.`;card.append(p)}}
   if(entry.category==='Person'||entry.category==='Place'||entry.category==='Name or title'){const chosen=[...new Set([refs[0],refs[Math.floor(refs.length/2)],refs[refs.length-1]])].filter(Boolean);if(chosen.length){const heading=document.createElement('h2');heading.textContent='Read the name in context';card.append(heading);for(const ref of chosen){const [b,c,v]=ref.split('.').map(Number);const chapters=await fetch(`data/${String(b).padStart(2,'0')}.json`).then(r=>r.json());const text=chapters[c-1]?.[v-1];if(!text)continue;const p=document.createElement('p');const a=document.createElement('a');a.href='./#'+ref;a.textContent=label(ref,books);p.append(a,document.createTextNode(' — '+text));card.append(p)}}}
   if(entry.source&&!entry.article){const p=document.createElement('p');p.className='reference-evidence';p.textContent='Source: '+entry.source;card.append(p)}
   if(window.SACite)card.append(SACite.element(entry.title,encodeURIComponent(entry.id)));
   ScriptureCards.externalSearch(entry,card);
   if(!isCurrent())return;
   ScriptureCards.reviewControls(entry,card);list.replaceChildren(card);pagePicker.hidden=pages.hidden=true;count.textContent='Reference entry';card.scrollIntoView();
  }
  async function route(){
   const id=hashId(), section=pageSection(id), revision=++routeRevision;
   const isCurrent=()=>revision===routeRevision&&hashId()===id;
   if(id&&!section){try{await show(id,isCurrent)}catch(e){if(isCurrent())count.textContent='Entry unavailable: '+e.message}return}
   render();
   if(section)requestAnimationFrame(()=>{if(hashId()===id)section.scrollIntoView()});
  }
  window.addEventListener('hashchange',()=>route().catch(e=>count.textContent='Entry unavailable: '+e.message));
  updateProgress();updateOptions();await route();
 }catch(e){count.textContent='The local reference data did not load. Complete the offline download and retry.';console.error(e)}
 finally{document.documentElement.dataset.libraryReady='1';window.dispatchEvent(new Event('focus-library-ready'))}
})();

