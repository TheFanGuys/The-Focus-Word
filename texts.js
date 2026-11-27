/* Sacred texts library and reader. Texts are public domain or openly licensed; see each text's notice. */
(async()=>{
const root=document.getElementById('texts');
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const LIB=[
 {group:'Judaism',items:[{id:'hebrew-bible',title:'The Hebrew Bible (Tanakh)',by:'King James Version (Old Testament)',href:'./#1.1.1'},{id:'mishnah',title:'The Mishnah',by:'Dr. Joshua Kulp, Mishnah Yomit · CC BY',multi:true},{id:'talmud',title:'The Babylonian Talmud',by:'William Davidson Edition · CC BY-NC',multi:true}]},
 {group:'Islam',items:[{id:'quran',title:'The Quran',by:'Marmaduke Pickthall, 1930 · public domain'}]},
 {group:'Hinduism',items:[{id:'bhagavad-gita',title:'The Bhagavad Gita',by:'Sir Edwin Arnold, 1885 · public domain'},{id:'upanishads',title:'The Upanishads (selected)',by:'Swami Paramananda, 1919 · public domain'}]},
 {group:'Buddhism',items:[{id:'dhammapada',title:'The Dhammapada',by:'Bhikkhu Sujato · CC0'},{id:'first-sermon',title:'The First Sermon (SN 56.11)',by:'Bhikkhu Sujato · CC0'}]},
 {group:'Taoism and Confucianism',items:[{id:'tao-te-ching',title:'The Tao Te Ching',by:'James Legge, 1891 · public domain'},{id:'analects',title:'The Analects of Confucius',by:'James Legge, 1861 · public domain'}]}];
const q=new URLSearchParams(location.search);
const t=q.get('t'),sec=Number(q.get('s'))||0,sub=q.get('x');
const link=(params)=>'texts.html?'+new URLSearchParams(params);
const safe=(node,text,isHtml)=>{ // allow only <b> and <i> from Sefaria texts
  if(!isHtml){node.textContent=text;return}
  const tpl=document.createElement('template');tpl.innerHTML=text.replace(/<(?!\/?(?:b|i)>)/g,'&lt;');
  const walk=n=>{for(const c of [...n.childNodes]){if(c.nodeType===1&&!['B','I'].includes(c.tagName))c.replaceWith(document.createTextNode(c.textContent));else if(c.nodeType===1)walk(c)}};walk(tpl.content);node.append(tpl.content)};
async function getJSON(u){const r=await fetch(u);if(!r.ok)throw Error('not found');return r.json()}
function home(){
  document.title='Sacred texts — Scripture Atlas';root.replaceChildren();
  const back=el('a','doctrine-back','← World religions');back.href='religions.html';
  root.append(back,el('div','eyebrow','LIBRARY'),el('h1',null,'Sacred texts'),el('p','doctrine-lede','The scriptures of the world’s major religions, in free public-domain and openly licensed English translations.'));
  for(const g of LIB){const s=el('section','doctrine-group');s.append(el('h2',null,g.group));const grid=el('div','doctrine-cards');
    for(const it of g.items){const c=el('a','doctrine-card');c.href=it.href||link({t:it.id});c.append(el('strong',null,it.title),el('span',null,it.by));grid.append(c)}s.append(grid);root.append(s)}
}
async function collection(kind){
  root.replaceChildren();const back=el('a','doctrine-back','← Sacred texts');back.href='texts.html';root.append(back);
  let idx;try{idx=await getJSON(`data/religions/texts/${kind}/index.json`)}catch{root.append(el('h1',null,kind==='talmud'?'The Babylonian Talmud':'The Mishnah'),el('p',null,'This text is still being added to the app. Please check back soon.'));return}
  document.title=(kind==='talmud'?'Talmud':'Mishnah')+' — Sacred texts';
  root.append(el('h1',null,kind==='talmud'?'The Babylonian Talmud':'The Mishnah'),el('p','doctrine-lede',kind==='talmud'?'The Talmud records centuries of rabbinic discussion of the Mishnah and Jewish law. It is very large, so each tractate loads when you open it. In this translation, bold text is the literal translation; plain text is the translator’s explanation.':'The Mishnah (about AD 200) is the first written collection of the rabbis’ oral law, arranged in six orders (sedarim).'));
  let seder='';let grid;
  for(const x of idx){if(x.seder!==seder){seder=x.seder;const s=el('section','doctrine-group');s.append(el('h2',null,'Seder '+seder));grid=el('div','doctrine-cards');s.append(grid);root.append(s)}
    const c=el('a','doctrine-card');c.href=link({t:kind,x:x.slug});c.append(el('strong',null,x.title),el('span',null,x.sections+(kind==='talmud'?' pages':' chapters')));grid.append(c)}
}
async function reader(url){
  root.replaceChildren();let d;
  try{d=await getJSON(url)}catch{root.append(el('p',null,'This text could not load. Check your connection, or it may still be being added.'));return}
  document.title=d.title+' — Sacred texts';
  const back=el('a','doctrine-back',sub?'← '+(t==='talmud'?'Talmud':'Mishnah'):'← Sacred texts');back.href=sub?link({t}):'texts.html';
  const bar=el('div','texts-bar');const pick=el('select');pick.setAttribute('aria-label','Choose a section');
  d.sections.forEach((s,i)=>pick.add(new Option(s.title,String(i))));
  let cur=Math.min(Math.max(sec?sec-1:0,0),d.sections.length-1);pick.value=String(cur);bar.append(pick);
  const body=el('article','texts-body');const nav=el('div','nav texts-nav');const prev=el('button',null,'← Previous');const next=el('button',null,'Next →');nav.append(prev,next);
  root.append(back,el('div','eyebrow',(d.translator||'')+(d.year?' · '+d.year:'')),el('h1',null,d.title),bar,body,nav);
  const notice=el('p','doctrine-status',`Translation: ${d.translator||''}${d.year?' ('+d.year+')':''}. ${d.license}. Source: ${d.source}.${d.note?' '+d.note:''}`);root.append(notice);
  function show(i,scroll=true){cur=i;pick.value=String(i);const s=d.sections[i];body.replaceChildren(el('h2',null,s.title));
    for(const it of s.items){const p=el('p','texts-item');p.id='n'+it.n;const n=el('sup',null,String(it.n));p.append(n,' ');const span=el('span');safe(span,it.text,d.html);if(!d.html&&it.text.includes('\n'))span.style.whiteSpace='pre-line';p.append(span);body.append(p)}
    prev.disabled=i===0;next.disabled=i===d.sections.length-1;
    const u=new URL(location.href);u.searchParams.set('s',String(i+1));history.replaceState(null,'',u);
    if(scroll){const target=location.hash&&document.getElementById(location.hash.slice(1));(target||root).scrollIntoView({block:target?'center':'start'})}}
  pick.onchange=()=>show(Number(pick.value));prev.onclick=()=>show(cur-1);next.onclick=()=>show(cur+1);show(cur);
}
if(!t)home();
else if((t==='talmud'||t==='mishnah')&&!sub)collection(t);
else if(t==='talmud'||t==='mishnah')reader(`data/religions/texts/${t}/${sub}.json`);
else reader(`data/religions/texts/${t}.json`);
})();
