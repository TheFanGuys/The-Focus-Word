const $=id=>document.getElementById(id);
let books=[], cache=new Map(), state={book:0,chapter:0,verse:0,length:5,view:'chapter',slot:'free'};try{const v=localStorage.getItem('sa-reader-view');if(v==='passage'||v==='chapter')state.view=v;const n=Number(localStorage.getItem('sa-reader-length'));if([3,5,8].includes(n))state.length=n}catch{}
const key='scripture-atlas-v1';
let personal={positions:{free:null,plan:null},notes:{},bookmarks:[]};
let referenceEntries=[];
try { personal={...personal,...JSON.parse(localStorage.getItem(key)||'{}')}; } catch {}
const save=()=>localStorage.setItem(key,JSON.stringify(personal));
const readingLocation=document.createElement('div');
readingLocation.id='reading-location';readingLocation.setAttribute('role','status');readingLocation.setAttribute('aria-live','off');
document.body.append(readingLocation);
function updateReadingLocation(){
 if(!books[state.book])return;
 readingLocation.textContent=`Bible text · ${books[state.book].name} ${state.chapter+1}:${state.verse+1}`;
}
function toggleReadingLocation(){
 const passage=$('passage');if(!passage)return;
 const bounds=passage.getBoundingClientRect();
 readingLocation.hidden=!(bounds.top<innerHeight-110&&bounds.bottom>105);
}
window.addEventListener('scroll',toggleReadingLocation,{passive:true});
window.addEventListener('resize',toggleReadingLocation);

const id=()=>`${state.book+1}.${state.chapter+1}.${state.verse+1}`;
function fillChapters(select,bookIndex,chapter){select.replaceChildren();for(let i=0;i<books[bookIndex].chapters;i++)select.add(new Option(String(i+1),i));select.value=chapter}
function populateChapter(){fillChapters($('chapter'),state.book,state.chapter);$('book').value=state.book;$('jump-book').value=state.book;fillChapters($('jump-chapter'),state.book,state.chapter);window.ReaderBookPicker?.sync()}
// ---- the open book (book-view.js). "Scroll" in the Aa menu goes back to one long passage.
let turnDir=0,bookAt=[];
// Highlights use the Bible Wall's own list, so a verse marked here is marked there too, and the backup already covers it.
const WALL_HL='scripture-atlas-wall-highlights-v1',hlKey=()=>`${books[state.book]?.name} ${state.chapter+1}`;
const hlAll=()=>{try{return JSON.parse(localStorage.getItem(WALL_HL)||'{}')||{}}catch{return {}}};
const markLayer=document.createElement('div');markLayer.className='b-marks';markLayer.setAttribute('aria-hidden','true');
const marks=window.ReaderMarks?.createMarks({stage:$('book-stage'),layer:markLayer,skip:'sup',units:()=>[...$('passage').querySelectorAll('.verse')],key:e=>Number(e.id.slice(1)),
 get:()=>hlAll()[hlKey()]||[],set:list=>{const all=hlAll();if(list.length)all[hlKey()]=list.map(({v,s,e,c,id})=>({v,s,e,c,id}));else delete all[hlKey()];try{localStorage.setItem(WALL_HL,JSON.stringify(all))}catch{alert('This browser could not save that highlight.')}},
 turn:d=>bookView?.on?bookTurn(d):move(d),measure:f=>bookView?bookView.flat(f):f(),point:(x,y)=>bookView?bookView.point(x,y):[x,y]});
let marksFor='';
let lampBox=null;const savedZoom=()=>{try{return Number(localStorage.getItem('sa-reader-zoom'))||1}catch{return 1}};
const bookView=window.FocusBookView&&$('book-stage')?window.FocusBookView.create({art:'reader-art/',onPinch:()=>marks?.cancel(),onZoom:z=>{try{localStorage.setItem('sa-reader-zoom',String(z))}catch{}lampBox?.showZoom()},main:$('book-scene'),stage:$('book-stage'),body:$('passage'),head:$('book-chapter'),go:d=>move(d),onLeaf:bookLeaf,layer:markLayer,onLayout:()=>marks?.draw(),paint:marks?.paint}):null;
bookView?.zoomTo(savedZoom(),true);bookView?.use(document.documentElement.classList.contains('book'));window.FocusBook=bookView;
function bookLeaf(l){
 $('page-count').textContent=`${l.leaf+1}${l.last>l.leaf+1?'–'+l.last:''} / ${l.leaves}`;
 $('page-back').disabled=!bookView.can(-1);$('page-on').disabled=!bookView.can(1);
 if(state.view!=='chapter')return;
 // Bookmarks, notes, the saved place and the audio start follow the first verse on the open page.
 if(bookView.shows($('v'+(state.verse+1))))return;
 const v=l.leaf===0?1:Number(bookView.firstVerse()?.id.slice(1));if(!v||v-1===state.verse)return;
 state.verse=v-1;updateReadingLocation();$('bookmark').textContent=personal.bookmarks.includes(id())?'★':'☆';$('note').value=personal.notes[id()]||'';
 personal.positions[state.slot]={book:state.book,chapter:state.chapter,verse:state.verse};save();history.replaceState(null,'',`#${id()}`);
}
let sceneSeen=false;
function showBook(target,dir){
 if(!bookView?.on)return;
 if(!bookAt.length)books.reduce((n,b,i)=>(bookAt[i]=n,n+b.chapters),0);
 const name=books[state.book].name,box=$('book-chapter'),opens=state.chapter===0&&(state.view==='chapter'||state.verse===0),h=document.createElement('b'),s=document.createElement('span');
 h.textContent=opens?name:`${name} ${state.chapter+1}`;s.textContent=state.view==='chapter'?(opens?(books[state.book].chapters>1?'Chapter 1':''):''):$('range').textContent;
 box.className='b-chapter'+(opens?' opens':'');box.replaceChildren(h,...(s.textContent?[s]:[]));
 bookView.show({page:bookAt[state.book]+state.chapter+1,total:bookAt[65]+books[65].chapters,title:`${name} ${state.chapter+1}`,prev:!$('prev').disabled,next:!$('next').disabled,at:dir?null:target});
 // The book opens filling the screen. The site menu is a scroll up, the study tools a scroll down.
 if(!dir&&(target||!sceneSeen))$('book-scene').scrollIntoView({block:'start'});sceneSeen=true;
}
function bookTurn(d){if(!bookView?.on)return;const r=$('book-scene').getBoundingClientRect();if(r.top<0||r.bottom>innerHeight+60)$('book-scene').scrollIntoView({block:'start',behavior:'smooth'});bookView.turn(d)}
if(bookView&&marks){
 $('book-dock').append(marks.makeTray());$('mark-toggle').onclick=()=>marks.on?marks.close():marks.open();
 // The reading lamp: brightness, warmth and side. An older light setting carries over.
 const R=window.ReaderMarks,shine=R.createLamp($('book-scene')),lit=v=>{shine(v);$('lamp-level').textContent=Math.round(v.b)+'%'};let lamp;
 try{lamp=JSON.parse(localStorage.getItem('sa-reader-lamp'))||R.fromOld(localStorage.getItem('sa-reader-light'))}catch{lamp=R.fromOld(0)}
 lampBox=R.lampPanel(lamp,v=>{lit(v);try{localStorage.setItem('sa-reader-lamp',JSON.stringify(v))}catch{}},{get:savedZoom,set:z=>bookView.zoomTo(z)});lit(lamp);$('lamp-panel').append(lampBox);R.popover($('open-lamp'),$('lamp-panel'));
 new ResizeObserver(()=>{if(!bookView.on)marks.draw()}).observe($('passage'));
 window.addEventListener('storage',e=>{if(e.key===WALL_HL)marks.draw()});window.addEventListener('themechange',()=>marks.draw());
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&marks.on)marks.close()});
}
if(bookView){
 // The book takes whatever height the bar leaves, so it moves down and shrinks while the player is open.
 {const bar=document.querySelector('.reader-top'),scene=$('book-scene');let was=0;new ResizeObserver(()=>{const h=Math.round(bar.offsetHeight);if(h===was)return;const first=!was;was=h;scene.style.setProperty('--bar',h+'px');const r=scene.getBoundingClientRect();if(!first&&bookView.on&&r.top<innerHeight*.7&&r.bottom>innerHeight*.4)scene.scrollIntoView({block:'start'})}).observe(bar)}
 $('page-back').onclick=()=>bookTurn(-1);$('page-on').onclick=()=>bookTurn(1);
 document.addEventListener('keydown',e=>{if(!bookView.on||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest?.('input,select,textarea,summary,.reader-map-map'))return;const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();bookTurn(d)}});
 const mark=()=>{const on=bookView.on,white=document.documentElement.dataset.paper==='white';$('as-book').setAttribute('aria-pressed',on);$('as-scroll').setAttribute('aria-pressed',!on);$('paper-aged').setAttribute('aria-pressed',!white);$('paper-white').setAttribute('aria-pressed',white)};
 const as=on=>{if(bookView.on===on)return;bookView.use(on);try{localStorage.setItem('sa-reader-book',on?'1':'0')}catch{}mark();render()};
 const paper=p=>{document.documentElement.dataset.paper=p;try{localStorage.setItem('sa-reader-paper',p)}catch{}mark()};
 $('as-book').onclick=()=>as(true);$('as-scroll').onclick=()=>as(false);$('paper-aged').onclick=()=>paper('aged');$('paper-white').onclick=()=>paper('white');mark();
}
async function getBook(b){if(!cache.has(b)){const response=await fetch(`data/${books[b].file}`);if(!response.ok)throw Error('Bible text is unavailable. Finish the offline download while connected.');cache.set(b,await response.json())}return cache.get(b)}
async function normalize(){while(true){let data=await getBook(state.book);if(state.verse<data[state.chapter].length)return;if(state.chapter+1<data.length){state.chapter++;state.verse=0;continue}if(state.book+1<books.length){state.book++;state.chapter=0;state.verse=0;continue}state.verse=data[state.chapter].length-1;return}}
async function move(direction){
 turnDir=direction;
 if(state.view==='chapter'){
   if(direction<0){if(state.chapter>0)state.chapter--;else if(state.book>0){state.book--;state.chapter=books[state.book].chapters-1}else return}
   else{if(state.chapter+1<books[state.book].chapters)state.chapter++;else if(state.book+1<books.length){state.book++;state.chapter=0}else return}
   state.verse=0;
 }else if(direction<0){
   if(state.verse>0)state.verse=Math.max(0,state.verse-state.length);
   else if(state.chapter>0){state.chapter--;state.verse=Math.max(0,(await getBook(state.book))[state.chapter].length-state.length)}
   else if(state.book>0){state.book--;state.chapter=books[state.book].chapters-1;state.verse=Math.max(0,(await getBook(state.book))[state.chapter].length-state.length)}
 }else{state.verse+=state.length;await normalize()}
 render();
}
// KJV supplied words (printed in italics in the KJV) as character ranges per verse; see data/italics.json.
let italics=null;const italicsReady=fetch('data/italics.json?v=1').then(r=>r.ok?r.json():{}).catch(()=>({})).then(d=>(italics=d));
function appendSupplied(container,text,start,ranges){let at=0;for(const [a,b] of ranges){const s=Math.max(a-start,0),e=Math.min(b-start,text.length);if(e<=0||s>=text.length||e<=s)continue;if(s>at)container.append(text.slice(at,s));const i=document.createElement('i');i.className='supplied';i.textContent=text.slice(s,e);container.append(i);at=e}if(at<text.length)container.append(text.slice(at))}
function appendLinkedVerse(container,text,ref){
 const ranges=(italics&&italics[ref])||[];let offset=0;
 for(const part of ScriptureCards.linkNode(text,ref,ScriptureCards.createLink)){
  if(typeof part==='string'){if(ranges.length)appendSupplied(container,part,offset,ranges);else container.append(part);offset+=part.length}
  else{container.append(part);offset+=part.textContent.length}
 }
}
async function render(){const dir=turnDir;turnDir=0;try{await normalize();await italicsReady;const verses=(await getBook(state.book))[state.chapter];await ScriptureCards.readyBook(state.book+1);populateChapter();$('testament').textContent=state.book<39?'OLD TESTAMENT':'NEW TESTAMENT';const introId=books[state.book].name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const introLink=$('intro-link');introLink.hidden=!introId;if(introId){introLink.href='introductions.html#'+introId;introLink.textContent='About '+books[state.book].name+' →'}const first=state.view==='chapter'?0:state.verse,end=state.view==='chapter'?verses.length:Math.min(verses.length,state.verse+state.length);$('title').textContent=`${books[state.book].name} ${state.chapter+1}`;const parallel=$('parallel-link');if(parallel)parallel.href=`parallel.html?book=${state.book+1}&chapter=${state.chapter+1}&verse=${state.verse+1}`;updateReadingLocation();toggleReadingLocation();$('crumb').textContent=books[state.book].name.toUpperCase();$('range').textContent=state.view==='chapter'?`${verses.length} verses${state.slot==='plan'?' · Reading plan':''}`:`Verses ${state.verse+1}–${end}${state.slot==='plan'?' · Reading plan':''}`;if(dir)bookView?.before(dir);$('passage').replaceChildren();let target=null;for(let v=first;v<end;v++){const span=document.createElement('span');span.className='verse';span.id='v'+(v+1);if(state.view==='chapter'&&v===state.verse&&v>0){span.classList.add('verse-target');target=span}const sup=document.createElement('sup');sup.textContent=String(v+1);span.append(sup);appendLinkedVerse(span,verses[v],`${state.book+1}.${state.chapter+1}.${v+1}`);$('passage').append(span)}$('progress').textContent=state.view==='chapter'?'':`${state.verse+1} / ${verses.length}`;{const nm=(b,c)=>`${books[b].name} ${c+1}`;const pb=state.chapter>0?[state.book,state.chapter-1]:state.book>0?[state.book-1,books[state.book-1].chapters-1]:null;const nb=state.chapter+1<books[state.book].chapters?[state.book,state.chapter+1]:state.book<65?[state.book+1,0]:null;$('prev').textContent=state.view==='chapter'?(pb?'← '+nm(...pb):'← Previous'):'← Previous';$('next').textContent=state.view==='chapter'?(nb?nm(...nb)+' →':'Next →'):'Next →'}if(target&&!bookView?.on)requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));$('jump-book').value=String(state.book);fillChapters($('jump-chapter'),state.book,state.chapter);$('prev').disabled=state.book===0&&state.chapter===0&&(state.view==='chapter'||state.verse===0);$('next').disabled=state.book===65&&state.chapter===books[65].chapters-1&&end===verses.length;$('mode').textContent=state.view==='passage'?'Short passages · switch to whole chapter':'Whole chapter · switch to short passages';$('passage-size').value=String(state.length);$('bookmark').textContent=personal.bookmarks.includes(id())?'★':'☆';$('note').value=personal.notes[id()]||'';renderContext(end,first);window.FocusTreasury?.updateReader(books,state.book+1,state.chapter+1,state.verse+1,verses.length);window.ReaderMap?.update(state.book+1,state.chapter+1,first+1,end);personal.positions[state.slot]={book:state.book,chapter:state.chapter,verse:state.verse};save();history.replaceState(null,'',`#${id()}`);showBook(target,dir);if(marksFor!==hlKey()){marksFor=hlKey();marks?.reset()}if(!bookView?.on)marks?.draw()}catch(e){$('passage').textContent=e.message}}
function renderContext(end,first=state.verse){const box=$('context-entries');box.replaceChildren();const visible=new Set(Array.from({length:end-first},(_,i)=>`${state.book+1}.${state.chapter+1}.${first+i+1}`));const matches=referenceEntries.filter(e=>e.refs.some(r=>visible.has(r)));$('context-summary').textContent=matches.length?`${matches.length} linked ${matches.length===1?'entry':'entries'} for this passage. Open an entry to read its sources.`:'Tap linked names and older words in the text for local explanations. Extended passage notes for these verses are still being prepared.';for(const e of matches){const heading=document.createElement('h3');const link=document.createElement('a');link.href=`reference.html#${e.id}`;link.textContent=e.title;heading.append(link);const p=document.createElement('p');p.textContent=e.summary;box.append(heading,p)}}
function start(slot){state.slot=slot;Object.assign(state,personal.positions[slot]||{book:0,chapter:0,verse:0});render();$('sidebar').classList.remove('open')}
function readerHash(){const m=location.hash.match(/^#(\d+)\.(\d+)\.(\d+)$/);if(!m)return null;const [b,c,v]=m.slice(1).map(Number);return books[b-1]&&c>=1&&c<=books[b-1].chapters&&v>=1?{book:b-1,chapter:c-1,verse:v-1}:null}
async function followReaderHash(){const pos=readerHash();if(!pos)return;Object.assign(state,pos);await render();if(!bookView?.on&&state.book===pos.book&&state.chapter===pos.chapter)$('v'+(state.verse+1))?.scrollIntoView({block:'center'});}
async function init(){try{const [bookResponse,referenceResponse]=await Promise.all([fetch('data/books.json'),ScriptureCards.load()]);if(!bookResponse.ok)throw Error('Book index unavailable');books=await bookResponse.json();referenceEntries=referenceResponse;books.forEach((b,i)=>{ $('book').add(new Option(b.name,i));$('jump-book').add(new Option(b.name,i)) });const target=readerHash();if(target)Object.assign(state,target);else if(personal.positions.free)Object.assign(state,personal.positions.free);window.addEventListener('hashchange',followReaderHash);await render()}catch(e){$('passage').textContent=`Unable to load the Bible: ${e.message}`}}
$('menu').onclick=()=>{let open=$('sidebar').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open))};$('book').onchange=()=>{state.book=Number($('book').value);state.chapter=0;populateChapter()};$('jump-book').onchange=()=>{const b=Number($('jump-book').value);fillChapters($('jump-chapter'),b,0);$('jump-go').click()};$('jump-chapter').onchange=()=>$('jump-go').click();
{const pair=(btn,panel,other)=>{const b=$(btn),p=$(panel);if(!b||!p)return;b.onclick=()=>{const open=p.hidden;p.hidden=!open;b.setAttribute('aria-expanded',String(open));const o=other&&$(other);if(open&&o&&!o.hidden&&!(other==='listen-slot'&&bookView?.on)){o.hidden=true;$(other==='listen-slot'?'listen-toggle':'settings-toggle').setAttribute('aria-expanded','false')}}};pair('settings-toggle','reader-settings','listen-slot');pair('listen-toggle','listen-slot','reader-settings')}
{const ls=$('listen-slot'),lt=$('listen-toggle');if(ls&&lt){const chose=localStorage.getItem('sa-listen-open');if(chose==='0'||bookView?.on){ls.hidden=true;lt.setAttribute('aria-expanded','false')}lt.addEventListener('click',()=>{try{localStorage.setItem('sa-listen-open',ls.hidden?'0':'1')}catch{}})}}
{const fs=Number(localStorage.getItem('sa-reader-font'));if(fs>=.85&&fs<=1.5)$('passage').style.fontSize=fs+'em';new MutationObserver(()=>{try{localStorage.setItem('sa-reader-font',String(parseFloat($('passage').style.fontSize)||1))}catch{}}).observe($('passage'),{attributes:true,attributeFilter:['style']})}$('jump-go').onclick=()=>{state.book=Number($('jump-book').value);state.chapter=Number($('jump-chapter').value);state.verse=0;render();$('passage').focus()};$('go').onclick=()=>{state.chapter=Number($('chapter').value);state.verse=0;render();$('sidebar').classList.remove('open')};$('continue').onclick=()=>start('free');$('plan').onclick=()=>start('plan');$('next').onclick=()=>move(1);$('prev').onclick=()=>move(-1);$('mode').onclick=()=>{state.view=state.view==='passage'?'chapter':'passage';try{localStorage.setItem('sa-reader-view',state.view)}catch{}render()};$('passage-size').onchange=()=>{state.length=Number($('passage-size').value);try{localStorage.setItem('sa-reader-length',String(state.length))}catch{}if(state.view==='chapter'){state.view='passage';try{localStorage.setItem('sa-reader-view','passage')}catch{}}render()};$('smaller-text').onclick=()=>{$('passage').style.fontSize=`${Math.max(.85,(parseFloat($('passage').style.fontSize)||1)-.1)}em`};$('larger').onclick=()=>{$('passage').style.fontSize=`${Math.min(1.5,(parseFloat($('passage').style.fontSize)||1)+.1)}em`};$('bookmark').onclick=()=>{const k=id();personal.bookmarks=personal.bookmarks.includes(k)?personal.bookmarks.filter(x=>x!==k):[...personal.bookmarks,k];save();render()};$('notes-toggle').onclick=()=>{$('notes').hidden=!$('notes').hidden};$('save-note').onclick=()=>{personal.notes[id()]=$('note').value;save();$('save-note').textContent='Saved';setTimeout(()=>$('save-note').textContent='Save note',1500)};$('export').onclick=()=>{let blob=new Blob([JSON.stringify({format:'scripture-atlas-v1',data:personal,wallHighlights:JSON.parse(localStorage.getItem('scripture-atlas-wall-highlights-v1')||'{}'),wallCollection:JSON.parse(localStorage.getItem('scripture-atlas-wall-board-v1')||'[]'),referenceReviews:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('sa-reference-review:')).map(k=>[k.slice(20),JSON.parse(localStorage.getItem(k))]))},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='the-focus-word-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};const recoveryKey='scripture-atlas-recovery-v1';
const dataKeys=[key,'scripture-atlas-wall-highlights-v1','scripture-atlas-wall-board-v1'];
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object;
function validVerseRef(ref){if(typeof ref!=='string')return false;const match=ref.match(/^([1-9]|[1-5]\\d|6[0-6])\\.(\\d{1,3})\\.(\\d{1,3})$/);if(!match)return false;const b=+match[1]-1;return +match[2]>=1&&+match[2]<=books[b].chapters&&+match[3]>=1&&+match[3]<=199}
function validateBackup(x){
 if(!plain(x)||x.format!=='scripture-atlas-v1'||!plain(x.data))throw Error('Invalid backup format');
 const d=x.data;if(!plain(d.positions)||!plain(d.notes)||!Array.isArray(d.bookmarks))throw Error('Invalid personal data');
 if(Object.keys(d).some(k=>!['positions','notes','bookmarks'].includes(k))||Object.keys(d.positions).some(k=>!['free','plan'].includes(k)))throw Error('Unknown personal field');
 for(const slot of ['free','plan']){const p=d.positions[slot];if(p!==null&&p!==undefined){if(!plain(p)||Object.keys(p).some(k=>!['book','chapter','verse'].includes(k))||!Number.isInteger(p.book)||p.book<0||p.book>=books.length||!Number.isInteger(p.chapter)||p.chapter<0||p.chapter>=books[p.book].chapters||!Number.isInteger(p.verse)||p.verse<0||p.verse>199)throw Error('Invalid reading position')}}
 if(Object.entries(d.notes).some(([ref,note])=>!validVerseRef(ref)||typeof note!=='string'))throw Error('Invalid notes');
 if(d.bookmarks.some(ref=>!validVerseRef(ref)))throw Error('Invalid bookmarks');
 if(x.wallHighlights!==undefined){if(!plain(x.wallHighlights))throw Error('Invalid Wall highlights');for(const [chapter,marks] of Object.entries(x.wallHighlights)){if(!/^.{1,80} [1-9]\\d{0,2}$/.test(chapter)||!Array.isArray(marks))throw Error('Invalid Wall chapter');for(const mark of marks){if(!plain(mark)||Object.keys(mark).some(k=>!['v','s','e','c','id'].includes(k))||!Number.isInteger(mark.v)||mark.v<1||mark.v>199||!Number.isInteger(mark.s)||mark.s<0||!Number.isInteger(mark.e)||mark.e<=mark.s||typeof mark.c!=='string'||!/^#[0-9a-fA-F]{6}$/.test(mark.c)||typeof mark.id!=='string'||mark.id.length>100)throw Error('Invalid Wall highlight')}}}
 if(x.wallCollection!==undefined){if(!Array.isArray(x.wallCollection))throw Error('Invalid Wall collection');for(const item of x.wallCollection){if(!plain(item)||Object.keys(item).some(k=>!['text','ref','created','source'].includes(k))||typeof item.text!=='string'||typeof item.ref!=='string'||typeof item.created!=='string'||typeof item.source!=='string')throw Error('Invalid Wall item')}}
 if(x.referenceReviews!==undefined){if(!plain(x.referenceReviews))throw Error('Invalid reference reviews');for(const [id,r] of Object.entries(x.referenceReviews)){if(!/^[a-z0-9-]{1,100}$/.test(id)||!plain(r)||Object.keys(r).some(k=>!['checked','note','updated','correction'].includes(k))||r.checked!==undefined&&typeof r.checked!=='boolean'||r.note!==undefined&&typeof r.note!=='string'||r.updated!==undefined&&typeof r.updated!=='string'||r.correction!==undefined&&(!plain(r.correction)||Object.keys(r.correction).some(k=>!['summary','detail'].includes(k))||typeof r.correction.summary!=='string'||r.correction.detail!==undefined&&typeof r.correction.detail!=='string'))throw Error('Invalid reference review')}}
 return x;
}
function snapshotData(){const keys=[...dataKeys,...Object.keys(localStorage).filter(k=>k.startsWith('sa-reference-review:'))];return Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))}
function applySnapshot(snapshot){for(const k of Object.keys(localStorage))if(k.startsWith('sa-reference-review:'))localStorage.removeItem(k);for(const k of dataKeys)localStorage.removeItem(k);for(const [k,v] of Object.entries(snapshot))if((dataKeys.includes(k)||k.startsWith('sa-reference-review:'))&&v!==null)localStorage.setItem(k,v);personal=JSON.parse(localStorage.getItem(key)||'{}');start('free')}
const restore=document.createElement('button');restore.type='button';restore.className='secondary';restore.textContent='Restore previous backup';restore.hidden=!localStorage.getItem(recoveryKey);$('import').closest('label').after(restore);
restore.onclick=()=>{if(!confirm('Restore the data saved before your last import?'))return;try{const previous=JSON.parse(localStorage.getItem(recoveryKey));const current=snapshotData();applySnapshot(previous);localStorage.setItem(recoveryKey,JSON.stringify(current));restore.hidden=false}catch(e){alert('Could not restore previous backup: '+e.message)}};
$('import').onchange=async e=>{try{const file=e.target.files?.[0];if(!file)return;const x=validateBackup(JSON.parse(await file.text()));if(!confirm('Replace current notes, bookmarks, and positions with this backup?'))return;const before=snapshotData();localStorage.setItem(recoveryKey,JSON.stringify(before));restore.hidden=false;try{const next={...before,[key]:JSON.stringify(x.data)};if(x.wallHighlights!==undefined)next['scripture-atlas-wall-highlights-v1']=JSON.stringify(x.wallHighlights);if(x.wallCollection!==undefined)next['scripture-atlas-wall-board-v1']=JSON.stringify(x.wallCollection);if(x.referenceReviews!==undefined){for(const k of Object.keys(next))if(k.startsWith('sa-reference-review:'))delete next[k];for(const [id,r] of Object.entries(x.referenceReviews))next['sa-reference-review:'+id]=JSON.stringify(r)}applySnapshot(next)}catch(err){applySnapshot(before);throw err}}catch(err){alert('Import failed; your previous data was kept. '+err.message)}finally{e.target.value=''}};

let touch=null;$('passage').addEventListener('touchstart',e=>{touch={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});$('passage').addEventListener('touchend',e=>{if(!touch||bookView?.on||marks?.on){touch=null;return}let dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*1.7&&!getSelection()?.toString())move(dx<0?1:-1);touch=null},{passive:true});
const offlineButton=$('offline-download'), offlineStatus=$('offline-status'), offlineProgress=$('offline-progress');
function offlineMessage(data){if(data.type==='OFFLINE_ERROR'){offlineStatus.textContent='Download paused: '+data.message;offlineButton.disabled=false;offlineButton.textContent='Retry download';return}if(data.type!=='OFFLINE_STATUS')return;offlineProgress.max=data.total;offlineProgress.value=data.done;const size=(data.bytes/1048576).toFixed(1);offlineStatus.textContent=data.complete?`Ready offline · ${data.done} files · ${size} MB saved`:`${data.done} of ${data.total} files saved · ${size} MB`;offlineButton.disabled=data.complete;offlineButton.textContent=data.complete?'Download complete':'Download / retry missing files'}
if('serviceWorker'in navigator){navigator.serviceWorker.addEventListener('message',e=>offlineMessage(e.data));navigator.serviceWorker.register('./sw.js').then(async()=>{await navigator.serviceWorker.ready;const controller=navigator.serviceWorker.controller;if(controller)controller.postMessage({type:'OFFLINE_STATUS'});else offlineStatus.textContent='Preparing offline download…'}).catch(e=>{offlineStatus.textContent='Offline setup failed: '+e.message})}else offlineStatus.textContent='Offline download is unavailable in this browser.';
offlineButton.onclick=()=>{const worker=navigator.serviceWorker.controller;if(!worker){offlineStatus.textContent='Preparing offline download. Try again in a moment.';return}offlineButton.disabled=true;offlineStatus.textContent='Downloading missing files…';worker.postMessage({type:'OFFLINE_DOWNLOAD'})};
navigator.serviceWorker?.addEventListener('controllerchange',()=>navigator.serviceWorker.controller?.postMessage({type:'OFFLINE_STATUS'}));init();
let searchWorker=null,searchId=0;
function workerSearch(q){return new Promise((resolve,reject)=>{try{searchWorker||=new Worker('search-worker.js?v=1')}catch(e){reject(e);return}const id=++searchId;const done=e=>{if(e.data?.id!==id)return;searchWorker.removeEventListener('message',done);e.data.error?reject(Error(e.data.error)):resolve(e.data.found.map(([b,c,v,text])=>({b,c,v,text})))};searchWorker.addEventListener('message',done);searchWorker.addEventListener('error',err=>{searchWorker=null;reject(err)},{once:true});searchWorker.postMessage({id,q})})}
async function mainThreadSearch(q){const found=[];for(let b=0;b<books.length;b++){const chapters=await getBook(b);for(let c=0;c<chapters.length;c++)for(let v=0;v<chapters[c].length;v++)if(chapters[c][v].toLowerCase().includes(q))found.push({b,c,v,text:chapters[c][v]})}return found}
$('search').onclick=async()=>{const q=$('query').value.trim().toLowerCase();if(q.length<2)return;$('results').hidden=false;const box=$('matches');box.textContent='Searching the offline Bible…';let found;try{found=await workerSearch(q)}catch{try{found=await mainThreadSearch(q)}catch(e){box.textContent=e.message;return}}
 box.replaceChildren();const count=document.createElement('p');box.append(count);let shown=0;const more=document.createElement('button');more.type='button';more.className='secondary';
 const addPage=()=>{for(const hit of found.slice(shown,shown+100)){const btn=document.createElement('button');btn.className='result';const ref=document.createElement('strong');ref.textContent=`${books[hit.b].name} ${hit.c+1}:${hit.v+1}`;const excerpt=document.createElement('small');excerpt.textContent=hit.text;btn.append(ref,excerpt);btn.onclick=()=>{Object.assign(state,{book:hit.b,chapter:hit.c,verse:hit.v});render();$('passage').scrollIntoView();$('sidebar').classList.remove('open')};box.insertBefore(btn,more)}shown=Math.min(found.length,shown+100);count.textContent=`${found.length} matching verses · showing ${shown}`;more.hidden=shown>=found.length;more.textContent=`Show ${Math.min(100,found.length-shown)} more`};
 more.onclick=addPage;box.append(more);addPage();$('results').scrollIntoView()};
$('query').onkeydown=e=>{if(e.key==='Enter')$('search').click()};
