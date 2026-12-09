(() => {
  'use strict';
  const packs=new Map();
  const make=(tag,cl,label)=>{
    const n=document.createElement(tag);
    if(cl)n.className=cl;
    if(label)n.textContent=label;
    return n;
  };
  function load(b) {
    const pack=String(Math.floor((b-1)/6)+1).padStart(2,'0');
    if(!packs.has(pack))packs.set(pack,fetch('data/treasury/pack-'+pack+'.json.gz').then(async r=>{
      if(!r.ok)throw Error('Treasury unavailable');
      const bytes=new Uint8Array(await r.arrayBuffer());
      if(bytes[0]!==31||bytes[1]!==139)return JSON.parse(new TextDecoder().decode(bytes));
      return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
    }).catch(e=>{packs.delete(pack);throw e}));
    return packs.get(pack);
  }
  function verseLink(raw,books) {
    const [from,to]=raw.split('-'), [b,c,v]=from.split('.').map(Number);
    let label=books[b-1].name+' '+c+(v?':'+v:'');
    if(to){
      const [eb,ec,ev]=to.split('.').map(Number);
      const chapter=ec!==c||eb!==b||!v;
      label+='–'+(eb!==b?books[eb-1].name+' ':'')+(chapter?ec+(ev?':'+ev:''):ev);
    }
    const a=make('a','treasury-link',label);
    a.href='reader.html#'+[b,c,v||1].join('.');
    if(to)a.title='Open at the start of '+label;
    return a;
  }
  function list(refs,books){
    const links=make('ul','treasury-list');
    for(const ref of refs){const li=make('li');li.append(verseLink(ref,books));links.append(li);}
    return links;
  }
  async function treasury(container,books,b,c,v,active=()=>true) {
    container.replaceChildren();
    const status=make('p','treasury-status','Loading Treasury references…');
    status.setAttribute('role','status');container.append(status);
    try{
      const pack=await load(b);
      if(!active()||!container.isConnected)return;
      const groups=pack[b]?.[c+'.'+v];
      if(!groups?.length){
        status.textContent='The Treasury lists no related passages for this verse.';return;
      }
      const result=document.createDocumentFragment();
      for(const [cue,refs] of groups){
        const section=make('section','treasury-group');
        const title=make('h4','treasury-phrase',cue);
        section.append(title,list(refs,books));
        result.append(section);
      }
      container.replaceChildren(result);
    }catch{
      if(!active()||!container.isConnected)return;
      status.textContent='Couldn’t load Treasury references.';
      const retry=make('button','secondary','Retry');
      retry.type='button';retry.addEventListener('click',()=>treasury(container,books,b,c,v,active),{once:true});
      container.append(retry);
    }
  }
  function credit(){
    const p=make('p','treasury-source');const a=make('a',null,'Treasury of Scripture Knowledge');
    a.href='https://crosswire.org/sword/modules/ModInfo.jsp?modName=TSK';
    p.append(a,' · CrossWire public-domain edition');
    return p;
  }
  let reader=null, serial=0;
  function updateReader(books,b,c,v,count) {
    const wrap=document.getElementById('reader-related'),select=document.getElementById('treasury-verse'),container=document.getElementById('reader-treasury-body');
    if(!wrap||!select||!container)return;
    if(reader?.b===b&&reader.c===c&&reader.anchor===v&&reader.count===count)return;
    if(!reader){
      function draw(){
        const token=++serial,{b,c,books}=reader, chosen=Number(select.value);
        const summary=wrap.querySelector('summary');
        summary.textContent='Related passages · '+books[b-1].name+' '+c+':'+chosen;
        document.getElementById('treasury-compare-link').href='parallel.html?'+new URLSearchParams({book:b,chapter:c,verse:chosen});
        if(wrap.open)treasury(container,books,b,c,chosen,()=>serial===token);
        else container.replaceChildren();
      }
      wrap.addEventListener('toggle',draw);select.addEventListener('change',draw);
      reader={draw};
    }
    const sameChapter=reader.b===b&&reader.c===c;
    Object.assign(reader,{b,c,anchor:v,count,books});
    if(!sameChapter||select.options.length!==count){
      const opts=Array.from({length:count},(_,i)=>new Option(i+1,i+1));
      select.replaceChildren(...opts);
    }
    select.value=String(v);
    reader.draw();
  }
  function comparison(books,b,c,v,openBible,hasKjv){
    const details=make('details','parallel-links treasury-compare');
    details.append(make('summary',null,'Related passages'));
    details.addEventListener('toggle',()=>{
      if(!details.open||details.childElementCount>1)return;
      const body=make('div','treasury-compare-body');
      if(hasKjv){
        body.append(make('h3','treasury-section-title','Treasury of Scripture Knowledge'));
        const area=make('div');body.append(area,credit());
        details.append(body);
        treasury(area,books,b,c,v);
      }else details.append(body);
      if(openBible.length){
        body.append(make('h3','treasury-section-title','OpenBible cross-references'),list(openBible,books));
      }
    });
    return details;
  }
  window.FocusTreasury={updateReader,comparison};
})();
