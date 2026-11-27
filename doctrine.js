/* Doctrine: topic cards and article pages from data/doctrine.json; verses rendered from the bundled KJV. */
(async()=>{
const root=document.getElementById('doctrine');
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
let data,books;
try{[data,books]=await Promise.all([fetch('data/doctrine.json?v=2').then(r=>r.json()),fetch('data/books.json').then(r=>r.json())])}catch{root.textContent='Doctrine notes could not load. Check your connection and try again.';return}
const byId=Object.fromEntries(data.articles.map(a=>[a.id,a]));
const bookCache={};const getBook=b=>bookCache[b]||(bookCache[b]=fetch('data/'+String(b).padStart(2,'0')+'.json').then(r=>r.json()));
const refLabel=r=>{const [b,c,v]=r.split('.');return `${books[b-1].name} ${c}:${v.replace('-','–')}`};
function index(){
  document.title='Doctrine — Scripture Atlas';root.replaceChildren();
  root.append(el('div','eyebrow','WHAT CHRISTIANS BELIEVE'),el('h1',null,'Doctrine'),
    el('p','doctrine-lede','The core teachings of the Christian faith in plain English, with the Bible verses printed in full. Each topic also notes where Catholic, Orthodox and Protestant churches differ.'));
  for(const g of data.groups){
    const sec=el('section','doctrine-group');sec.append(el('h2',null,g));const grid=el('div','doctrine-cards');
    for(const a of data.articles.filter(a=>a.group===g)){const c=el('a','doctrine-card');c.href='#'+a.id;c.append(el('strong',null,a.title),el('span',null,a.answer.split(/(?<=[.!?”])\s/)[0]));grid.append(c)}
    sec.append(grid);root.append(sec)}
  root.append(el('p','doctrine-status',data.note));
  scrollTo(0,0);
}
async function article(a){
  document.title=a.title+' — Doctrine — Scripture Atlas';root.replaceChildren();
  const back=el('a','doctrine-back','← All topics');back.href='#';
  root.append(back,el('div','eyebrow',a.group.toUpperCase()),el('h1',null,a.title),el('p','doctrine-answer',a.answer),el('p',null,a.plain));
  const vs=el('section','doctrine-verses');vs.append(el('h2',null,'What the Bible says'));root.append(vs);
  for(const r of a.verses){
    const [b,c,v]=r.split('.');const [v0,v1]=v.split('-').map(Number);const fig=el('blockquote','doctrine-verse');
    const text=(await getBook(+b))[c-1].slice(v0-1,(v1||v0)).map((t,i)=>((v1?(v0+i)+' ':'')+t)).join(' ');
    const link=el('a',null,refLabel(r));link.href=`./#${b}.${c}.${v0}`;
    fig.append(el('p',null,text),link);vs.append(fig)}
  if(a.creeds.length){const s=el('section','doctrine-creeds');s.append(el('h2',null,'How the church has confessed it'));
    for(const c of a.creeds){const q=el('blockquote','doctrine-creed');q.append(el('p',null,'“'+c.text+'”'),el('cite',null,c.label));s.append(q)}root.append(s)}
  if(a.questions.length){const s=el('section','doctrine-qa');s.append(el('h2',null,'Common questions'));
    for(const q of a.questions){const d=el('details');d.append(el('summary',null,q.q),el('p',null,q.a));s.append(d)}root.append(s)}
  if(a.differ.length){const s=el('section','doctrine-differ');s.append(el('h2',null,'Where Christians differ'));
    for(const d of a.differ){const p=el('div','doctrine-diff');p.append(el('h3',null,d.who),el('p',null,d.text));s.append(p)}root.append(s)}
  if(a.related.length){const s=el('nav','doctrine-related');s.setAttribute('aria-label','Related topics');s.append(el('h2',null,'Related'));
    for(const id of a.related){const l=el('a','doctrine-chip',byId[id].title);l.href='#'+id;s.append(l)}root.append(s)}
  const src=el('section','doctrine-sources');src.append(el('h2',null,'Sources'));const ul=el('ul');
  const li0=el('li',null,'Bible text: King James Version, eBible eng-kjv2006 (bundled in this app).');ul.append(li0);
  for(const k of a.sources){const s=data.sources[k];const li=el('li');const l=el('a',null,s.title+' ↗');l.href=s.url;l.target='_blank';l.rel='noopener noreferrer';li.append(l);ul.append(li)}
  src.append(ul,el('p','doctrine-status','Draft written for Scripture Atlas, 26 Nov 2026. Verses and creed quotes are checked automatically; the summaries of each church’s position await review by a pastor or theologian.'));root.append(src);
  scrollTo(0,0);
}
const OLD={'bodily-resurrection':'resurrection','ascension-return':'second-coming','justification-faith':'justification','inspiration-scripture':'scripture','salvation-grace':'grace'};
function route(){const id=OLD[location.hash.slice(1)]||location.hash.slice(1);if(byId[id])article(byId[id]);else index()}
addEventListener('hashchange',route);route();
})();
