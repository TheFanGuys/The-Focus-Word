"use strict";
(function(){
  const art=[
    {id:"tomb",url:"landing/art/cross.webp",title:"The empty tomb",credit:"Artwork from Generations"},
    {id:"gospels",url:"landing/art/hero/gospels.webp",title:"The land of the Gospels",credit:"Artwork from Bible Wall"},
    {id:"jerusalem",url:"landing/art/jerusalem.webp",title:"Jerusalem",credit:"Reconstruction from Place Atlas"},
    {id:"exodus",url:"landing/art/hero/exodus.webp",title:"The crossing of the sea",credit:"Exodus artwork from Bible Wall"},
    {id:"history",url:"landing/art/hero/history.webp",title:"A city on a hill",credit:"Artwork from Bible Wall"}
  ];
  const RESUME_AFTER_MS=60000;
  const nextId=previous=>art[(art.findIndex(image=>image.id===previous)+1)%art.length].id;
  const resumeIsVisit=(hiddenAt,now)=>hiddenAt!==null&&now-hiddenAt>=RESUME_AFTER_MS;
  if(typeof module==="object"&&module.exports){module.exports={art,nextId,resumeIsVisit};return}
  const rotationKey="tfw.hero.last.v1", visitKey="tfw.hero.visit.v1";
  function read(space,key){try{return window[space].getItem(key)}catch{return null}}
  function write(space,key,value){try{window[space].setItem(key,value)}catch{}}
  const nav=performance.getEntriesByType("navigation")[0]?.type;
  const url=new URL(location.href);
  const returning=url.searchParams.get("return")==="1";
  let current=null, pending=null, hiddenAt=null;
  function syncCredit(){
    const image=art.find(item=>item.id===current);
    const name=document.getElementById("hero-art-title");
    const credit=document.getElementById("hero-art-credit");
    if(image&&name&&credit){name.textContent=image.title;credit.textContent=image.credit}
  }
  function apply(id){
    const image=art.find(item=>item.id===id);
    if(!image)return;
    current=id;
    document.documentElement.style.setProperty("--hero-art", 'url("'+new URL(image.url,location.href).href+'")');
    document.documentElement.dataset.heroArtwork=id;
    write("sessionStorage",visitKey,id);
    syncCredit();
  }
  function choose(last){return nextId(last)}
  const saved=read("sessionStorage",visitKey);
  if((returning||nav==="back_forward")&&art.some(item=>item.id===saved)){
    apply(saved);
  }else{
    const id=choose(read("localStorage",rotationKey)||saved);
    apply(id);
    write("localStorage",rotationKey,id);
  }
  if(returning){
    url.searchParams.delete("return");
    history.replaceState(history.state,"",url);
  }
  document.addEventListener("DOMContentLoaded",syncCredit,{once:true});
  window.addEventListener("pagehide",()=>{hiddenAt=null;pending=null;});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){hiddenAt=Date.now();pending=null;return}
    const rotate=resumeIsVisit(hiddenAt,Date.now());
    hiddenAt=null;
    if(!rotate)return;
    const deviceNext=choose(read("localStorage",rotationKey)||current);
    const id=deviceNext===current?nextId(current):deviceNext;
    const image=art.find(item=>item.id===id);
    const request=new Image();
    pending=request;
    request.onload=()=>{
      if(pending!==request||document.hidden)return;
      pending=null;
      apply(image.id);
      write("localStorage",rotationKey,image.id);
    };
    request.src=image.url;
  });
}());
