/* World religions: overview, comparison chart and profiles from data/religions/religions.json */
(async()=>{
const root=document.getElementById('religions');
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
let d;try{d=await fetch('data/religions/religions.json?v=4').then(r=>r.json())}catch{root.textContent='Could not load. Check your connection.';return}
const by=Object.fromEntries(d.religions.map(r=>[r.id,r]));
function sourcePanel(record){
  const section=el('section','faith-key');section.append(el('h2',null,record.title),el('p',null,record.text));
  const links=el('div','faith-links');for(const src of record.sources||[]){
    const a=el('a',null,src.label);a.href=src.href;links.append(a);
  }
  if(links.childElementCount)section.append(links);
  return section;
}
function jesusComparison(){
  const section=el('section','faith-key');section.append(el('h2',null,'Who is Jesus?'));
  const items=el('dl');
  for(const id of ['christianity','judaism','islam']){
    const r=by[id], a=el('a',null,r.name), term=el('dt');
    a.href='#'+r.id;term.append(a);items.append(term,el('dd',null,r.jesus));
  }
  section.append(items);return section;
}
function index(){
  document.title='World religions — The Focus Word';root.replaceChildren();
  root.append(el('div','eyebrow','COMPARE THE WORLD’S FAITHS'),el('h1',null,'World religions'),
    el('p','doctrine-lede','What the major religions teach about God, the human problem, the way to be made right and life after death, side by side, with their own scriptures to read.'));
  if(d.confession)root.append(sourcePanel(d.confession));
  root.append(jesusComparison());
  if(d.crucifixion)root.append(sourcePanel(d.crucifixion));
  const grid=el('div','doctrine-cards');
  for(const r of d.religions){const c=el('a','doctrine-card religion-card');c.href='#'+r.id;const t=el('strong');t.append(el('span','religion-icon',r.icon),' '+r.name);c.append(t,el('span',null,r.followers+' · '+r.origin));grid.append(c)}
  root.append(grid);
  const sec=el('section','religion-compare');sec.append(el('h2',null,'Side by side'),el('p','doctrine-status','Swipe sideways to see every religion.'));
  const wrap=el('div','religion-table-wrap');const tb=el('table','religion-table');const hr=el('tr');hr.append(el('th',null,''));
  for(const r of d.religions){const th=el('th');const a=el('a',null,r.name);a.href='#'+r.id;th.append(a);hr.append(th)}
  const thead=el('thead');thead.append(hr);tb.append(thead);const body=el('tbody');
  for(const [k,label] of d.rows){const tr=el('tr');tr.append(el('th',null,label));for(const r of d.religions)tr.append(el('td',null,r[k]));body.append(tr)}
  tb.append(body);wrap.append(tb);sec.append(wrap);root.append(sec);
  const lib=el('section');lib.append(el('h2',null,'Read their scriptures'));const p=el('p');const a=el('a',null,'Open the sacred texts library →');a.href='texts.html';p.append(a);lib.append(p);root.append(lib);
  const src=el('p','doctrine-status');const pl=el('a',null,d.population.source);pl.href=d.population.url;pl.target='_blank';pl.rel='noopener noreferrer';src.append('Followers: ',pl,'. '+d.population.other);root.append(src);
  scrollTo(0,0);
}
function profile(r){
  document.title=r.name+' — World religions — The Focus Word';root.replaceChildren();
  const back=el('a','doctrine-back','← All religions');back.href='#';
  const h=el('h1');h.append(el('span','religion-icon',r.icon),' '+r.name);
  root.append(back,el('div','eyebrow',(r.followers+' · '+r.origin).toUpperCase()),h,el('p','doctrine-answer',r.summary));
  const facts=el('dl','religion-facts');
  for(const [k,label] of [['founder','Founder'],['god','God'],['problem','The human problem'],['way','The way'],['afterlife','After death'],['jesus','Jesus'],['texts','Scriptures'],['branches','Main branches'],['practices','Practices']]){if(!r[k])continue;facts.append(el('dt',null,label),el('dd',null,r[k]))}
  root.append(facts);
  if(r.researchEdition)root.append(sourcePanel(r.researchEdition));
  if(r.christian){const s=el('section','doctrine-differ');s.append(el('h2',null,'Compared with Christianity'));const dv=el('div','doctrine-diff');dv.append(el('p',null,r.christian));s.append(dv);root.append(s)}
  if(r.id==='christianity'&&d.confession)root.append(sourcePanel(d.confession));
  if((r.id==='christianity'||r.id==='judaism')&&d.crucifixion)root.append(sourcePanel(d.crucifixion));
  if(r.sourceNote)root.append(sourcePanel(r.sourceNote));
  if(r.reading?.length){const s=el('nav','doctrine-related');s.append(el('h2',null,'Read'));for(const x of r.reading){const l=el('a','doctrine-chip',x.label);l.href=x.href;s.append(l)}root.append(s)}
  root.append(el('p','doctrine-status',d.note));scrollTo(0,0);
}
function route(){const r=by[location.hash.slice(1)];r?profile(r):index()}
addEventListener('hashchange',route);route();
})();
