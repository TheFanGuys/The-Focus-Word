(async()=>{
 const list=document.getElementById('reference-list'),input=document.getElementById('reference-search'),count=document.getElementById('reference-count');
 try{
  const [legacy,bulk]=await Promise.all([ScriptureCards.load(),ScriptureCards.catalogIndex()]);
  const all=[...legacy.map(e=>({id:e.id,title:e.title,identity:e.title,category:e.category})),...bulk];
  const progress=document.getElementById('review-progress');
  function updateProgress(){const checked=all.filter(e=>{try{return JSON.parse(localStorage.getItem('sa-reference-review:'+e.id)||'null')?.checked}catch{return false}}).length;progress.textContent=`${checked.toLocaleString()} of ${all.length.toLocaleString()} entries marked reviewed on this device`}
  document.getElementById('next-unreviewed').onclick=()=>{const current=all.findIndex(e=>e.id===decodeURIComponent(location.hash.slice(1)));for(let step=1;step<=all.length;step++){const e=all[(current+step+all.length)%all.length];try{if(JSON.parse(localStorage.getItem('sa-reference-review:'+e.id)||'null')?.checked)continue}catch{}location.hash=e.id;return}progress.textContent='Every entry is marked reviewed on this device'};
  document.addEventListener('reference-review-saved',updateProgress);
  updateProgress();
  const books=await fetch('data/books.json').then(r=>r.json());
  const label=ref=>{const [b,c,v]=ref.split('.').map(Number);return `${books[b-1]?.name||'Book'} ${c}:${v}`};
  async function show(id){
   const raw=await ScriptureCards.getEntry(id);if(!raw)return;
   const entry=await ScriptureCards.enriched(raw);
   const card=document.createElement('article');card.className='reference-card';card.id=entry.id;
   const back=document.createElement('button');back.className='secondary';back.type='button';back.textContent='← Back to all entries';back.onclick=()=>{history.replaceState(null,'','reference.html');render()};
   const type=document.createElement('div');type.className='eyebrow';type.textContent=`${entry.category} · ${entry.status}`;
   const title=document.createElement('h1');title.textContent=entry.title;
   const summary=document.createElement('p');summary.textContent=entry.summary;
   card.append(back,type,title,summary);
   if(entry.detail){const detail=document.createElement('p');detail.textContent=entry.detail;card.append(detail)}
   if(entry.id.startsWith('step-')&&!entry.detail){const notice=document.createElement('p');notice.textContent='This identity is indexed from the KJV and STEP names data. Its full explanatory article is still being written; the passages below provide the direct biblical context.';card.append(notice)}
   if(entry.placeContext){const detail=document.createElement('p');detail.textContent=`In the biblical account: ${entry.placeContext}`;card.append(detail);const location=document.createElement('p');location.textContent=`Proposed modern identification: ${entry.modern}. ${entry.placeUncertainty}`;card.append(location)}
   if(entry.identity&&entry.identity!==entry.title){const identity=document.createElement('p');identity.textContent='Distinguished identity in source data: '+entry.identity;card.append(identity)}
   if(entry.source){const source=document.createElement('p');source.textContent='Source: '+entry.source;card.append(source)}
   if(entry.atlasId){const map=document.createElement('a');map.href='atlas.html#'+entry.atlasId;map.textContent='View atlas place →';card.append(map)}
   const heading=document.createElement('h2');heading.textContent='Passages';card.append(heading);
   const refs=entry.evidence?.map(e=>e.ref)||entry.refs||[];
   const refsBox=document.createElement('div');refsBox.className='reference-passages';
   for(const ref of refs.slice(0,80)){const a=document.createElement('a');a.href='./#'+ref;a.textContent=label(ref);refsBox.append(a)}
   card.append(refsBox);
   if(entry.evidence?.length){const heading=document.createElement('h2');heading.textContent='Key passages';const box=document.createElement('div');box.className='reference-passages';for(const item of entry.evidence){const a=document.createElement('a');a.href='./#'+item.ref;a.textContent=item.label||label(item.ref);box.append(a)}card.append(heading,box)}
   if(entry.category==='Person'||entry.category==='Place'||entry.category==='Name or title'){
    const excerpts=document.createElement('section');excerpts.className='reference-excerpts';const heading=document.createElement('h2');heading.textContent='Read the name in context';excerpts.append(heading);
    const chosen=[...new Set([refs[0],refs[Math.floor(refs.length/2)],refs[refs.length-1]])].filter(Boolean);
    const chapters=new Map();for(const ref of chosen){const [b,c,v]=ref.split('.').map(Number);if(!chapters.has(b))chapters.set(b,fetch(`data/${String(b).padStart(2,'0')}.json`).then(r=>r.json()));const text=(await chapters.get(b))[c-1]?.[v-1];if(!text)continue;const p=document.createElement('p');const a=document.createElement('a');a.href='./#'+ref;a.textContent=label(ref);p.append(a,document.createTextNode(` — ${text}`));excerpts.append(p)}card.append(excerpts);
   }
   if(refs.length>80){const note=document.createElement('p');note.textContent=`Showing 80 of ${refs.length} indexed passages. The name remains linked in every indexed verse.`;card.append(note)}
   const citation=document.createElement('p');citation.className='reference-evidence';citation.textContent=entry.id.startsWith('step-')?'Name index: Tyndale House Cambridge and STEPBible.org (CC BY 4.0), structured TIPNR names and references. AI-generated source descriptions omitted. Explanatory drafts require individual review.':entry.source||'Explanation drafted from the linked KJV passages; independent editorial review pending.';card.append(citation);
   ScriptureCards.reviewControls(entry,card);
   list.replaceChildren(card);count.textContent='Reference entry';card.scrollIntoView();
  }
  function render(){const q=input.value.trim().toLowerCase();const found=all.filter(e=>(e.title+' '+e.identity+' '+e.category).toLowerCase().includes(q));count.textContent=`${found.length.toLocaleString()} entries${found.length>75?' · showing first 75':''}`;list.replaceChildren();for(const e of found.slice(0,75)){const card=document.createElement('article');card.className='reference-card';const a=document.createElement('a');a.href='#'+e.id;a.textContent=e.title;const kind=document.createElement('span');kind.textContent=` · ${e.category}${e.identity!==e.title?' · '+e.identity:''}`;card.append(a,kind);list.append(card)}}
  input.addEventListener('input',()=>{history.replaceState(null,'','reference.html');render()});
  window.addEventListener('hashchange',()=>{const id=decodeURIComponent(location.hash.slice(1));if(id)show(id);else render()});
  if(location.hash)await show(decodeURIComponent(location.hash.slice(1)));else render();
 }catch(e){count.textContent='The local reference data did not load. Complete the offline download and retry.'}
})();
