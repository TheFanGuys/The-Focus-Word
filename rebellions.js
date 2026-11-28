/* Three Rebellions & Christ's Reversal — passage map.
   Each passage: id, label, note, refs [[book#, chapter, fromVerse, toVerse]] (toVerse 0 = whole chapter).
   links: OT id -> NT ids. KJV text loads from the local data/NN.json files, so it works offline. */
(()=>{
const DATA=[
 {key:'eden',n:1,title:'Eden rebellion',tag:'Serpent · exile · death',color:'#c0603f',
  bridge:['Seed of the woman crushes the serpent','Gen 3:15 → Heb 2 / 1 John 3'],
  ot:[
   {id:'e1',label:'Genesis 3:1-7',note:'Deception and human rebellion',refs:[[1,3,1,7]]},
   {id:'e2',label:'Genesis 3:15',note:'Seed promised against the serpent',refs:[[1,3,15,15]]},
   {id:'e3',label:'Genesis 3:17-19',note:'Curse, toil and death',refs:[[1,3,17,19]]},
   {id:'e4',label:'Genesis 3:22-24',note:'Exile from the tree and God’s presence',refs:[[1,3,22,24]]}],
  nt:[
   {id:'E1',label:'Matt 4:1-11; Luke 4:1-13',note:'Jesus defeats the tempter',refs:[[40,4,1,11],[42,4,1,13]]},
   {id:'E2',label:'Romans 5:12-21',note:'Christ overcomes Adam’s trespass',refs:[[45,5,12,21]]},
   {id:'E3',label:'1 Cor 15:20-28, 45-49',note:'Resurrection defeats death',refs:[[46,15,20,28],[46,15,45,49]]},
   {id:'E4',label:'Heb 2:14-15; 1 John 3:8',note:'Death and the devil’s works destroyed',refs:[[58,2,14,15],[62,3,8,8]]},
   {id:'E5',label:'Revelation 21–22',note:'New creation and the tree of life',refs:[[66,21,1,7],[66,22,1,5]]}],
  links:{e1:['E1','E2'],e2:['E4','E1'],e3:['E2','E3'],e4:['E5']}},
 {key:'hermon',n:2,title:'Watchers / Hermon',tag:'Sons of God · Nephilim · corruption',color:'#8e4f8a',
  bridge:['Hermon is answered by Christ’s kingdom claim','Gen 6 / 1 Enoch → Matt 16–17'],
  ot:[
   {id:'h1',label:'Genesis 6:1-4',note:'Sons of God and the giants (Nephilim)',refs:[[1,6,1,4]]},
   {id:'h2',label:'1 Enoch 6–16',note:'Hermon oath / Watchers story',refs:[],extra:'1 Enoch is not part of the Protestant or Catholic Bible (it is canonical only in the Ethiopian Orthodox church), so Scripture Atlas has no KJV text for it. It is a Second Temple Jewish work, probably 3rd century BC for these chapters, that retells Genesis 6: 200 “Watchers” swear an oath on Mount Hermon and descend. Jude 14-15 quotes 1 Enoch 1:9, which shows the book was known to New Testament writers; it does not make the book Scripture.'},
   {id:'h3',label:'Num 13:32-33; Deut 3:1-11',note:'Giant clans and Og of Bashan',refs:[[4,13,32,33],[5,3,1,11]]},
   {id:'h4',label:'Genesis 6:5-8',note:'Violence and human depravity before the Flood',refs:[[1,6,5,8]]}],
  nt:[
   {id:'H1',label:'Luke 1:26-35; Gal 4:4-7',note:'The true Son; believers adopted as sons',refs:[[42,1,26,35],[48,4,4,7]]},
   {id:'H2',label:'Mark 5:1-20; Luke 8:26-39',note:'Legion overmatched east of the lake',refs:[[41,5,1,20],[42,8,26,39]]},
   {id:'H3',label:'Matt 16:13-18; 17:1-8',note:'Caesarea Philippi at Hermon’s foot; the Transfiguration',refs:[[40,16,13,18],[40,17,1,8]]},
   {id:'H4',label:'1 Peter 3:18-22',note:'Spirits in prison; powers made subject',refs:[[60,3,18,22]]},
   {id:'H5',label:'2 Peter 2:4-5; Jude 6',note:'Sinning angels kept for judgment',refs:[[61,2,4,5],[65,1,6,6]]}],
  links:{h1:['H1','H4','H5'],h2:['H3','H4','H5'],h3:['H2','H3'],h4:['H4','H5']}},
 {key:'babel',n:3,title:'Babel / Nations',tag:'Disinheritance · cosmic geography',color:'#2f7f86',
  bridge:['Babel’s nations are reclaimed through the gospel','Deut 32 → Acts 2 / Matt 28'],
  ot:[
   {id:'b1',label:'Genesis 11:1-9',note:'Languages and nations scattered',refs:[[1,11,1,9]]},
   {id:'b2',label:'Deuteronomy 32:8-9',note:'Nations allotted; Israel the Lord’s portion',refs:[[5,32,8,9]],extra:'Textual note: the KJV, following the Masoretic Hebrew, reads “according to the number of the children of Israel.” A Dead Sea Scroll (4QDeut j) reads “sons of God,” and the Greek Septuagint “angels of God.” Heiser’s reading of this passage depends on that older variant; translations differ (ESV follows it, KJV and NKJV do not).'},
   {id:'b3',label:'Psalm 82',note:'Unjust “gods” judged',refs:[[19,82,1,8]],extra:'Interpretations differ: some read the “gods” (Hebrew elohim) as human judges — the reading Jesus quotes in John 10:34-36 is often taken this way — others as heavenly beings of God’s council, as Heiser does.'},
   {id:'b4',label:'Isaiah 66:18-21',note:'Nations gathered as an offering',refs:[[23,66,18,21]]}],
  nt:[
   {id:'B1',label:'Luke 10:1-20',note:'The seventy sent; devils subject',refs:[[42,10,1,20]],extra:'Some ancient manuscripts read “seventy-two.” The number matches the 70 nations of Genesis 10 (72 in the Septuagint).'},
   {id:'B2',label:'Matthew 28:18-20',note:'All power; teach all nations',refs:[[40,28,18,20]]},
   {id:'B3',label:'Acts 2:1-11',note:'Pentecost: the nations hear in their own tongues',refs:[[44,2,1,11]]},
   {id:'B4',label:'John 12:31-32; Eph 1:20-23',note:'The prince of this world cast out; Christ above all powers',refs:[[43,12,31,32],[49,1,20,23]]},
   {id:'B5',label:'Rev 5:9-10; 7:9-10',note:'Every nation before the throne',refs:[[66,5,9,10],[66,7,9,10]]}],
  links:{b1:['B3','B1'],b2:['B1','B2','B3'],b3:['B4','B1'],b4:['B5','B2']}}
];
const BOOKS={1:['Genesis','01'],4:['Numbers','04'],5:['Deuteronomy','05'],19:['Psalms','19'],23:['Isaiah','23'],40:['Matthew','40'],41:['Mark','41'],42:['Luke','42'],43:['John','43'],44:['Acts','44'],45:['Romans','45'],46:['1 Corinthians','46'],48:['Galatians','48'],49:['Ephesians','49'],58:['Hebrews','58'],60:['1 Peter','60'],61:['2 Peter','61'],62:['1 John','62'],65:['Jude','65'],66:['Revelation','66']};
const el=(t,x,c)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n};
const cache={};const book=b=>cache[b]||(cache[b]=fetch(`data/${BOOKS[b][1]}.json`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}));
const root=document.getElementById('rb');
const cards={};let active=null;

for(const g of DATA){
  const rev={};for(const [o,ns] of Object.entries(g.links))for(const n of ns)(rev[n]=rev[n]||[]).push(o);
  const all=Object.fromEntries([...g.ot,...g.nt].map(p=>[p.id,p]));
  const sec=el('section',null,'rb-group');sec.style.setProperty('--c',g.color);sec.id=g.key;
  const head=el('header',null,'rb-head');head.append(el('span',String(g.n),'rb-num'),el('h2',g.title),el('p',g.tag,'rb-tag'));sec.append(head);
  const grid=el('div',null,'rb-grid');
  const col=(list,side,map)=>{const c=el('div',null,'rb-col rb-'+side);c.append(el('h3',side==='ot'?'Old Testament crisis':'New Testament reversal','rb-colhead'));
    for(const p of list){const card=el('div',null,'rb-card');card.dataset.id=p.id;cards[p.id]={card,group:sec,partners:map[p.id]||[],p};
      const btn=el('button',null,'rb-btn');btn.type='button';btn.setAttribute('aria-expanded','false');btn.append(el('strong',p.label),el('span',p.note));
      btn.onclick=()=>toggle(p.id);
      const chips=el('p',null,'rb-chips');chips.append(el('span',side==='ot'?'Answered in ':'Reverses ','rb-chiplbl'));
      (map[p.id]||[]).forEach(id=>{const b=el('button',all[id].label,'rb-chip');b.type='button';b.onclick=()=>{toggle(id,true);cards[id].card.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};chips.append(b)});
      const body=el('div',null,'rb-body');body.hidden=true;
      card.append(btn,chips,body);c.append(card)}
    return c};
  grid.append(col(g.ot,'ot',g.links));
  const br=el('div',null,'rb-bridge');br.append(el('em',g.bridge[0]),el('small',g.bridge[1]));grid.append(br);
  grid.append(col(g.nt,'nt',rev));
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','rb-lines');svg.setAttribute('aria-hidden','true');grid.prepend(svg);
  sec.append(grid);root.append(sec);sec._links=g.links;sec._svg=svg;sec._grid=grid;
}

async function fill(p,body){
  if(body.dataset.done)return;body.dataset.done=1;
  if(p.extra)body.append(el('p',p.extra,'rb-extra'));
  for(const [b,ch,v1,v2] of p.refs){
    const blk=el('div',null,'rb-kjv');const h=el('a',`${BOOKS[b][0]} ${ch}:${v1}${v2>v1?'-'+v2:''} (KJV)`,'rb-ref');h.href=`./#${b}.${ch}.${v1}`;blk.append(h);
    const t=el('p','Loading…','rb-text');blk.append(t);body.append(blk);
    try{const d=await book(b);const vs=d[ch-1].slice(v1-1,v2);t.replaceChildren();vs.forEach((v,i)=>{t.append(el('sup',String(v1+i)),v+' ')})}
    catch{t.textContent='KJV text could not load. Open the passage in the reader instead.'}
  }
  if(!p.refs.length&&!p.extra)body.append(el('p','No local text.','rb-extra'));
}
function toggle(id,open){
  const c=cards[id];const was=active===id;
  for(const [k,o] of Object.entries(cards)){o.card.classList.remove('on','lit');o.card.querySelector('.rb-btn').setAttribute('aria-expanded','false');o.card.querySelector('.rb-body').hidden=true}
  document.querySelectorAll('.rb-group').forEach(s=>s.classList.remove('focus'));
  if(was&&!open){active=null;draw();return}
  active=id;c.card.classList.add('on');c.group.classList.add('focus');c.card.querySelector('.rb-btn').setAttribute('aria-expanded','true');
  for(const pid of c.partners)cards[pid].card.classList.add('lit');
  const body=c.card.querySelector('.rb-body');body.hidden=false;fill(c.p,body);draw();
}
function draw(){
  const wide=innerWidth>=900;
  document.querySelectorAll('.rb-group').forEach(sec=>{const svg=sec._svg;svg.replaceChildren();if(!wide)return;
    const gb=sec._grid.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${gb.width} ${gb.height}`);svg.setAttribute('width',gb.width);svg.setAttribute('height',gb.height);
    for(const [o,ns] of Object.entries(sec._links))for(const n of ns){
      const a=cards[o].card.querySelector('.rb-btn').getBoundingClientRect(),b=cards[n].card.querySelector('.rb-btn').getBoundingClientRect();
      const x1=a.right-gb.left,y1=a.top+a.height/2-gb.top,x2=b.left-gb.left,y2=b.top+b.height/2-gb.top,mx=(x1+x2)/2;
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`);
      const hot=active&&(active===o||active===n);path.setAttribute('class',hot?'hot':active?'dim':'');svg.append(path);
      for(const [x,y] of [[x1,y1],[x2,y2]]){const d=document.createElementNS('http://www.w3.org/2000/svg','circle');d.setAttribute('cx',x);d.setAttribute('cy',y);d.setAttribute('r',3.5);svg.append(d)}
    }});
}
addEventListener('resize',draw);if(window.ResizeObserver)new ResizeObserver(()=>requestAnimationFrame(draw)).observe(root);document.fonts?.ready.then(draw);draw();
const h=location.hash.slice(1);if(cards[h])toggle(h,true);else if(document.getElementById(h))document.getElementById(h).scrollIntoView();
})();
