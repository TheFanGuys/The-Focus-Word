"use strict";
(function(){
 const $=id=>document.getElementById(id), book=$("parallel-book"), chapter=$("parallel-chapter"), verses=$("parallel-verses"), status=$("parallel-status");
 const previous=$("parallel-previous"), next=$("parallel-next");
 const cache=new Map();
 async function load(file){
   if(!cache.has(file)){
     const pending=fetch(file).then(r=>{if(!r.ok)throw Error("Unable to load "+file);return r.json()});
     cache.set(file,pending);
     pending.catch(()=>cache.delete(file));
   }
   return cache.get(file);
 }
 function parse(){
   const q=new URLSearchParams(location.search);
   const int=(key,limit)=>{const v=q.get(key);return v&&/^\d+$/.test(v)?Math.min(limit,Math.max(1,+v)):1};
   const b=int("book",books.length), c=int("chapter",books[b-1].chapters), v=int("verse",999);
   return {b,c,v};
 }
 const url=(b,c,v)=>"parallel.html?"+new URLSearchParams({book:b,chapter:c,verse:v});
 const kjvUrl=(b,c,v)=>"reader.html#"+[b,c,v].join(".");
 const initial=()=>location.hash?location.hash.match(/^#v(\d+)$/)?.[1]:null;
 const node=(tag,name,text)=>{const e=document.createElement(tag);if(name)e.className=name;if(text)e.textContent=text;return e};
 let books, loaded=0;
 function choice(){
   const b=Number(book.value),c=Number(chapter.value);
   if(!b||!c)return; update(b,c,1,true);
 }
 function chapterOptions(b,c){
   chapter.replaceChildren(...Array.from({length:books[b-1].chapters},(_,i)=>new Option(i+1,i+1)));
   chapter.value=c;
 }
 function forVerse(label,edition,text){
   const section=node("div","parallel-edition");
   section.append(node("span","parallel-inline-title",label));
   const line=node("p","parallel-text"+(!text?" parallel-missing":""),text||"Not printed at this number.");
   if(!text)line.setAttribute("aria-label",edition+": not printed at this number.");
   section.append(line);return section;
 }
 function related(items){
   const details=node("details","parallel-links"), summary=node("summary",null,"Related passages ("+items.length+")");
   details.append(summary);
   details.addEventListener("toggle",()=>{
     if(!details.open||details.childElementCount>1)return;
     const list=node("ul");
     for(const ref of items){
       const [start,end]=ref.split("-"), [b,c,v]=start.split(".").map(Number);
       let label=books[b-1].name+" "+c+":"+v;
       if(end){const [eb,ec,ev]=end.split(".").map(Number);label+="–"+(eb!==b?books[eb-1].name+" ":"")+(ec!==c?ec+":":"")+ev}
       const li=node("li"), a=node("a",null,label);a.href=kjvUrl(b,c,v);li.append(a);list.append(li);
     }
     details.append(list);
   });return details;
 }
 async function update(b,c,v,historyPush=false){
   const token=++loaded;
   book.value=b;chapterOptions(b,c);
   if(historyPush)history.pushState(null,"",url(b,c,v));
   $("read-position").href=kjvUrl(b,c,v);
   previous.disabled=b===1&&c===1; next.disabled=b===books.length&&c===books[b-1].chapters;
   $("parallel-heading").textContent=books[b-1].name+" "+c;
   status.textContent="Loading chapter…";
   try{
     const pack=String(Math.floor((b-1)/6)+1).padStart(2,"0"),[k,all]=await Promise.all([load("data/"+books[b-1].file),load("data/parallel/pack-"+pack+".json")]);
     if(token!==loaded)return;
     const verseTexts=k[c-1], other=all[b].bsb[c], refs=all[b].related[c]||{};
     const labels=new Set([...verseTexts.map((_,i)=>String(i+1)),...Object.keys(other)]);
     const ranged=new Set(Object.keys(other).filter(x=>x.includes("-")));
     const ordered=[...labels].filter(n=>!ranged.has(n)).sort((a,z)=>parseInt(a)-parseInt(z)||a.localeCompare(z));
     for(const label of ranged)if(!ordered.includes(label))ordered.splice(ordered.findIndex(n=>parseInt(n)>=parseInt(label)),0,label);
     const rows=ordered.map(label=>{
       const number=Number(label), li=node("li","parallel-verse"),pair=node("div","parallel-pair");
       li.id="v"+label;
       pair.append(node("span","parallel-number",label),forVerse("KJV","King James Version",verseTexts[number-1]),forVerse("BSB","Berean Standard Bible",other[label]));
       li.append(pair); if(refs[label]?.length)li.append(related(refs[label]));return li;
     });
     verses.replaceChildren(...rows);
     status.textContent="Verse numbers as published in each edition.";
     if(v>1){const target=$("v"+v);if(target){target.scrollIntoView({block:"start"});target.classList.add("parallel-current")}}
     else if(historyPush)$("parallel-heading").focus();
   }catch(e){if(token!==loaded)return;verses.replaceChildren();status.textContent="This chapter didn’t load. Reconnect or visit the chapter online once to save its comparison on this device."}
 }
 function move(delta){
   let b=Number(book.value), c=Number(chapter.value)+delta;
   if(c<1){b--;c=books[b-1].chapters}else if(c>books[b-1].chapters){b++;c=1}
   update(b,c,1,true);
 }
 async function init(){
  try{
   books=await load("data/books.json");book.replaceChildren(...books.map((b,i)=>new Option(b.name,i+1)));book.disabled=chapter.disabled=false;
   const {b,c,v}=parse();update(b,c,v||Number(initial())||1);
  }catch(e){status.textContent="Couldn’t load the book index."}
 }
 book.addEventListener("change",()=>update(Number(book.value),1,1,true));
 chapter.addEventListener("change",choice);previous.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));
 addEventListener("popstate",()=>{if(books){const {b,c,v}=parse();update(b,c,v)}});
 if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
 init();
}());
