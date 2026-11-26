/* Full-Bible search off the main thread so typing and scrolling stay smooth. */
const books={};
async function load(n){if(!books[n]){const r=await fetch(`data/${String(n).padStart(2,'0')}.json`);if(!r.ok)throw Error('Bible text is unavailable. Finish the offline download while connected.');books[n]=await r.json()}return books[n]}
self.onmessage=async e=>{const {id,q}=e.data;try{const found=[];for(let b=1;b<=66;b++){const chapters=await load(b);for(let c=0;c<chapters.length;c++)for(let v=0;v<chapters[c].length;v++)if(chapters[c][v].toLowerCase().includes(q))found.push([b-1,c,v,chapters[c][v]])}self.postMessage({id,found})}catch(err){self.postMessage({id,error:err.message})}};
