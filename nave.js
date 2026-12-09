(() => {
  'use strict';
  const $ = id => document.getElementById('nave-' + id);
  const key = s => s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
  const data = new Map();
  const state = {rows:[],map:new Map(),matches:[],id:0,limit:30,generation:0,books:[]};
  const count = new Intl.NumberFormat();
  function pack(file) {
    if (!data.has(file)) data.set(file,fetch('data/nave/'+file).then(async res=>{
      if (!res.ok) throw Error('Data unavailable');
      const raw = new Uint8Array(await res.arrayBuffer());
      if (raw[0] !== 31 || raw[1] !== 139) return JSON.parse(new TextDecoder().decode(raw));
      return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
    }).catch(err=>{data.delete(file);throw err;}));
    return data.get(file);
  }
  function href(id,q=$('query').value.trim()){
    const p=new URLSearchParams();
    if(q) p.set('q',q);
    if(id) p.set('topic',id);
    return 'nave.html'+(p.size?'?'+p:'');
  }
  function link(row,other=false,label=row.title) {
    const a=document.createElement('a'); a.textContent=label; a.href=href(row.id);
    if(other) a.className='nave-topic';
    else if(row.id===state.id) a.setAttribute('aria-current','true');
    a.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button)return;
      e.preventDefault();select(row,true);
    });
    return a;
  }
  function showResults(focusIndex) {
    const list=$('results'),y=list.scrollTop;
    list.replaceChildren(...state.matches.slice(0,state.limit).map(row=>{
      const li=document.createElement('li');li.append(link(row));return li;
    }));
    list.scrollTop=y;
    $('more').hidden=state.matches.length<=state.limit;
    list.children[focusIndex]?.firstChild?.focus();
  }
  function search() {
    const q=key($('query').value), compact=q.replaceAll(' ','');
    const words=q.split(' ');
    const ranked=[];
    for(const row of state.rows) {
      if(!q) ranked.push([row,0]);
      else if(row.compact===compact) ranked.push([row,4]);
      else if(row.key.startsWith(q)||row.compact.startsWith(compact)) ranked.push([row,3]);
      else if(words.every(term=>row.words.some(w=>w.startsWith(term)))) ranked.push([row,2]);
      else if(row.key.includes(q)) ranked.push([row,1]);
    }
    ranked.sort((a,b)=>b[1]-a[1]||a[0].title.localeCompare(b[0].title));
    state.matches=ranked.map(([row])=>row); state.limit=30; $('results').scrollTop=0;
    $('count').textContent=ranked.length?count.format(ranked.length)+(ranked.length===1?' topic':' topics')+(q?' found':' to browse'):'No topics found. Try a shorter spelling.';
    showResults();
  }
  function select(row,push) {
    if(push&&state.id!==row.id)history.pushState(null,'',href(row.id));
    state.id=row.id;showResults();open(row,true);
  }
  function readerLink(token) {
    const [b,c,v,source,end]=token;
    const a=document.createElement('a');
    a.href='reader.html#'+b+'.'+c+'.'+(v||1);a.className='nave-verse';a.textContent=source;
    const base=(state.books[b-1]?.name||'Book '+b)+' '+c+(v?':'+v:'');
    let last='';
    if(end){
      const [eb,ec,ev]=end;
      last='–'+(eb!==b?(state.books[eb-1]?.name||'Book '+eb)+' ':'')+
        (eb!==b||ec!==c||!v?ec+(ev?':'+ev:''):ev||ec);
    }
    a.title=base+last+' · Open in KJV';
    a.setAttribute('aria-label',a.title);
    return a;
  }
  function line(tokens,kind) {
    const p=document.createElement('p');p.className='nave-line'+(kind===2?' nave-subline':'');
    for(const t of tokens){
      if(typeof t==='string')p.append(t);
      else if(t[0]==='t')p.append(state.map.has(t[1])?link(state.map.get(t[1]),true,t[2]):t[2]);
      else p.append(readerLink(t));
    }
    return p;
  }
  function render(rows){
    const frag=document.createDocumentFragment();
    let group=null,first=true;
    for(const [kind,tokens] of rows){
      if(kind!==1){(group||frag).append(line(tokens,kind));continue;}
      const lead=typeof tokens[0]==='string'?tokens[0].trim():'';
      if(!lead||/^(see|compare|with)\b/i.test(lead)){(group||frag).append(line(tokens,kind));continue;}
      const rest=tokens.slice(1);
      const splitLabel=lead.length<=100 && (!Array.isArray(rest[0])||rest[0][0]!=='t');
      if(!splitLabel){(group||frag).append(line(tokens,kind));continue;}
      const details=document.createElement('details');details.className='nave-theme';details.open=first;first=false;
      const summary=document.createElement('summary');summary.textContent=lead===lead.toUpperCase()?lead.charAt(0)+lead.slice(1).toLowerCase():lead;
      group=document.createElement('div');group.className='nave-theme-body';details.append(summary,group);
      if(rest.some(t=>Array.isArray(t)||(typeof t==='string'&&t.trim())))group.append(line(rest,kind));
      frag.append(details);
    }
    // A title-only group without following material should not become an empty toggle.
    for(const d of frag.querySelectorAll('details'))if(!d.lastChild.hasChildNodes()){
      const p=document.createElement('p');p.className='nave-line';p.textContent=d.firstChild.textContent;d.replaceWith(p);
    }
    return frag;
  }
  async function open(row,move){
    const generation=++state.generation,head=$('title'),body=$('article');
    head.textContent=row?.title||'Open a topic';body.replaceChildren();
    $('status').textContent=row?'Opening topic…':'Choose a topic to see how Nave grouped its passages.';
    if(!row)return;
    if(move){head.focus({preventScroll:true});$('reading').scrollIntoView({block:'start'});}
    try{
      const name='pack-'+String(row.pack).padStart(2,'0')+'.json.gz';
      const rows=(await pack(name))[row.id];
      if(generation!==state.generation)return;
      body.append(render(rows));
      $('status').textContent=rows.length?'':'No text is present for this topic in the source edition.';
    }catch{
      if(generation!==state.generation)return;
      $('status').textContent='Couldn’t load this topic.';
      const btn=document.createElement('button');btn.textContent='Retry topic';btn.className='secondary';
      btn.addEventListener('click',()=>open(row,false),{once:true});body.append(btn);
    }
  }
  function fromUrl(){
    const p=new URLSearchParams(location.search);
    $('query').value=(p.get('q')||'').slice(0,100);search();
    const normalized=key($('query').value);
    const row=state.map.get(Number(p.get('topic')))|| (normalized&&state.matches.find(r=>r.key===normalized));
    state.id=row?.id||0;showResults();
    open(row,Boolean(p.get('topic')));
  }
  async function init(){
    $('retry').hidden=true;
    try{
      const [rows,books]=await Promise.all([pack('index.json.gz'),fetch('data/books.json').then(r=>r.ok?r.json():[])]);
      state.books=books;
      state.rows=rows.map(([id,title,pack])=>{const k=key(title);return{id,title,pack,key:k,compact:k.replaceAll(' ',''),words:k.split(' ')};});
      state.map=new Map(state.rows.map(r=>[r.id,r]));
      $('query').disabled=false;fromUrl();
    }catch{$('count').textContent='Couldn’t load the topic index.';$('retry').hidden=false;}
  }
  $('query').addEventListener('input',()=>{search();history.replaceState(null,'',href(state.id));});
  $('form').addEventListener('submit',e=>{e.preventDefault();if(state.matches[0])select(state.matches[0],true);});
  $('more').addEventListener('click',()=>{const next=state.limit;state.limit+=30;showResults(next);});
  $('retry').addEventListener('click',init);
  addEventListener('popstate',()=>{if(state.rows.length)fromUrl();});
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  init();
})();
