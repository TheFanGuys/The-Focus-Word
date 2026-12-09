"use strict";
(function(){
 const clean=code=>{const m=String(code).trim().toUpperCase().match(/^([HG])\s*(\d{1,5})\s*([A-Z]?)$/);return m&&{lang:m[1],base:m[1]+m[2].padStart(4,"0"),suffix:m[3]}};
 const numbers=lemma=>[...new Set(String(lemma).split("/").flatMap(x=>{const m=x.trim().match(/^(\d{1,5})(?:\s*[a-z])?$/i);return m?["H"+m[1].padStart(4,"0")]:[]}))];
 if(typeof module==="object"&&module.exports){module.exports={clean,numbers};return}
 const $=id=>document.getElementById(id), book=$("language-book"), chapter=$("language-chapter"), status=$("language-status");
 const verseList=$("language-verses"), prev=$("language-prev"), next=$("language-next"), dialog=$("lex-dialog");
 const input=$("lex-query"), lexStatus=$("lex-status"), results=$("lex-results"), wordBox=$("lex-word");
 let selected={edition:"H",b:0,c:"1"}, names=[], activeBook, seq=0, searchSeq=0;
 const cache=new Map();
 const create=(tag,name,text)=>{const e=document.createElement(tag);if(name)e.className=name;if(text)e.textContent=text;return e};
 function fetchData(path,gzip=false){
   if(!cache.has(path)){
     const task=fetch(path).then(async r=>{
       if(!r.ok)throw Error("Source file unavailable");
       if(!gzip)return r.json();
       const bytes=new Uint8Array(await r.arrayBuffer());
       if(bytes[0]!==0x1f||bytes[1]!==0x8b)return JSON.parse(new TextDecoder().decode(bytes));
       if(typeof DecompressionStream==="undefined")throw Error("Reading these files needs an up-to-date browser.");
       return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).json();
     });
     cache.set(path,task);task.catch(()=>cache.delete(path));
   }return cache.get(path);
 }
 function normalize(){
  const qs=new URLSearchParams(location.search),edition=qs.get("edition")==="greek"?"G":"H";
  const value=qs.get("book"), requested=value!==null&&/^\d+$/.test(value)?Number(value):edition==="H"?0:3;
  const b=Math.min(edition==="H"?38:26,Math.max(0,requested)),c=qs.get("chapter")||"1";
  return {edition,b,c};
 }
 function openLex(token){
   wordBox.replaceChildren();wordBox.hidden=!token;results.replaceChildren();input.value="";
   searchSeq++;lexStatus.textContent="Start with H for Hebrew or G for Greek.";
   if(!dialog.open)dialog.showModal();
   if(!token){input.focus();return}
   const [surface,lemma,morph]=token, ids=numbers(lemma);
   const label=create("p","lex-result-word",surface);label.lang="he";label.dir="rtl";wordBox.append(label);
   if(morph)wordBox.append(create("p",null,"OSHB grammar: "+morph));
   if(lemma)wordBox.append(create("p","lex-code","OSHB lemma tag: "+lemma));
   for(const id of ids){
     const entry=create("button","secondary",id);entry.type="button";entry.addEventListener("click",()=>lookup(id));wordBox.append(entry);
   }
   if(!ids.length){lexStatus.textContent="This token does not have a base Strong’s number in the source.";return}
   lookup(ids[0]);
 }
 function verseRow(edition, v, content){
   const row=create("li","language-verse");row.id="v"+v;
   const text=create("div","language-script");text.lang=edition==="H"?"he":"grc";text.dir=edition==="H"?"rtl":"ltr";
   if(edition==="G")text.textContent=content;
   else{
     let last="";
     for(const token of content){
       if(typeof token==="string"){text.append(token);last=token;continue}
       if(text.childNodes.length&&last!=="־")text.append(" ");
       if(token[1]||token[2]){
         const word=create("button","lang-word",token[0]);word.type="button";word.setAttribute("aria-label",token[0]+(numbers(token[1]).length?" "+numbers(token[1]).join(", "):""));word.addEventListener("click",()=>openLex(token));text.append(word);
       }else text.append(token[0]);
       last="";
     }
   }
   row.append(create("span","language-number",v),text);return row;
 }
 function selectBooks(edition,b){
  const prefix=edition==="H"?0:39, total=edition==="H"?39:27;
  book.replaceChildren(...names.slice(prefix,prefix+total).map((x,i)=>new Option(x.name,i)));book.value=b;
  $("pick-hebrew").setAttribute("aria-pressed",String(edition==="H"));$("pick-greek").setAttribute("aria-pressed",String(edition==="G"));
 }
 async function render(nextSelection,push=false){
   const token=++seq,{edition,b}=nextSelection;
   selected=nextSelection;selectBooks(edition,b);status.textContent="Loading chapter…";
   verseList.replaceChildren();chapter.disabled=true;prev.disabled=next.disabled=true;
   try{
     const key=(edition==="H"?"he":"gr")+"-"+String(Math.floor(b/5)+1).padStart(2,"0");
     const source=await fetchData("data/languages/"+key+".json.gz",true);
     if(token!==seq)return;
     activeBook=source[b%5];
     const cs=Object.keys(activeBook),c=cs.includes(nextSelection.c)?nextSelection.c:cs[0];
     selected={edition,b,c};
     const q=new URLSearchParams({edition:edition==="H"?"hebrew":"greek",book:b,chapter:c});
     if(push)history.pushState(null,"","languages.html?"+q);
     chapter.replaceChildren(...cs.map(n=>new Option(n,n)));chapter.value=c;chapter.disabled=false;
     const name=book.selectedOptions[0].textContent;
     $("language-chapter-title").textContent=name+" "+c;
     const verses=Object.entries(activeBook[c]);verseList.replaceChildren(...verses.map(([v,text])=>verseRow(edition,v,text)));
     status.textContent=edition==="H"?"Masoretic verse numbering. Tap an underlined word to look it up.":"SBL Greek New Testament verse numbering.";
     prev.disabled=(b===0&&c===cs[0]);next.disabled=(b===(edition==="H"?38:26)&&c===cs.at(-1));
     if(push)$("language-chapter-title").focus({preventScroll:true});
   }catch(e){if(token!==seq)return;status.textContent=e.message+" Open it online first for offline reading."}
 }
 function move(delta){
  const {edition,b,c}=selected, cs=Object.keys(activeBook),to=cs.indexOf(c)+delta;
  if(to>=0&&to<cs.length){render({edition,b,c:cs[to]},true);return}
  // Printed chapter numbers are the source's, not guessed from KJV counts.
  const nextB=b+delta, key=(edition==="H"?"he":"gr")+"-"+String(Math.floor(nextB/5)+1).padStart(2,"0");
  if(nextB<0||nextB>(edition==="H"?38:26))return;
  if(delta>0)render({edition,b:nextB,c:"1"},true);
  else {
    const guard=seq;
    fetchData("data/languages/"+key+".json.gz",true).then(pack=>{if(guard===seq)render({edition,b:nextB,c:Object.keys(pack[nextB%5]).at(-1)},true)}).catch(()=>{if(guard===seq)status.textContent="Could not load the previous book."});
  }
 }
 async function lookup(raw){
  const token=++searchSeq, query=clean(raw);input.value=raw;results.replaceChildren();
  if(!query){lexStatus.textContent="Enter a number such as H7225 or G3056.";return}
  lexStatus.textContent="Loading word lookup…";
  try{
   const {lang,base,suffix}=query;
   const index=await fetchData("data/languages/lex-"+lang.toLowerCase()+".json.gz",true);
   if(token!==searchSeq)return;
   const rows=(index[base]||[]).filter(([id])=>!suffix||id.toUpperCase()===base+suffix);
   lexStatus.textContent=rows.length?base+suffix+" · "+rows.length+(rows.length===1?" entry":" entries"):"No STEP gloss found for "+base+suffix+".";
   for(const [id,word,trans,morph,gloss] of rows){
     const li=create("li"), code=create("strong","lex-code",id), head=create("span","lex-result-word",word);
     head.lang=lang==="H"?"he":"grc";head.dir=lang==="H"?"rtl":"ltr";
     li.append(code,head,create("span",null,trans),create("p","lex-result-gloss",gloss));if(morph)li.append(create("span","lex-code","STEP grammar: "+morph));results.append(li);
   }
  }catch(e){if(token===searchSeq)lexStatus.textContent=e.message;}
 }
 async function init(){
  try{
    names=await fetchData("data/books.json");book.disabled=false;render(normalize());
    $("pick-hebrew").onclick=()=>{if(selected.edition!=="H")render({edition:"H",b:0,c:"1"},true)};
    $("pick-greek").onclick=()=>{if(selected.edition!=="G")render({edition:"G",b:3,c:"1"},true)};
    book.onchange=()=>render({...selected,b:Number(book.value),c:"1"},true);
    chapter.onchange=()=>render({...selected,c:chapter.value},true);
    prev.onclick=()=>move(-1);next.onclick=()=>move(1);
    addEventListener("popstate",()=>render(normalize()));
  }catch(e){status.textContent=e.message;}
 }
 $("open-lex").onclick=()=>openLex(null);
 $("close-lex").onclick=()=>dialog.close();
 $("lex-form").onsubmit=e=>{e.preventDefault();lookup(input.value)};
 if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
 init();
}());
