let latest=0,books=null,cache=new Map();
onmessage=async({data})=>{
 const {query,token}=data;latest=token;
 try{
  if(!books){const r=await fetch('data/books.json');if(!r.ok)throw Error('Book index unavailable');books=await r.json()}
  const q=query.toLocaleLowerCase(),hits=[];
  for(let b=0;b<books.length;b++){
   if(token!==latest)return;
   let chapters=cache.get(b);
   if(!chapters){const r=await fetch('data/'+books[b].file);if(!r.ok)throw Error('Bible text unavailable at '+books[b].name);chapters=await r.json();cache.set(b,chapters)}
   chapters.forEach((chapter,c)=>chapter.forEach((text,v)=>{if(text.toLocaleLowerCase().includes(q))hits.push({b,c,v,text})}));
   if((b+1)%6===0)postMessage({type:'progress',token,done:b+1});
  }
  if(token===latest)postMessage({type:'done',token,hits});
 }catch(e){if(token===latest)postMessage({type:'error',token,message:e.message})}
};