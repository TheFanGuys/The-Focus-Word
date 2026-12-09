const assert=require('node:assert/strict'), fs=require('node:fs'), p=require('node:path'), crypto=require('node:crypto'), {gunzipSync}=require('node:zlib');
const root=p.resolve(__dirname,'..');
const read=f=>fs.readFileSync(p.join(root,'data/nave',f));
const readJSON=f=>JSON.parse(f.endsWith('.gz')?gunzipSync(read(f)):read(f));
const m=readJSON('manifest.json'), rows=readJSON('index.json.gz');
const ids=new Set(rows.map(([x])=>x));
const books=JSON.parse(fs.readFileSync(p.join(root,'data/books.json'))).map(b=>JSON.parse(fs.readFileSync(p.join(root,'data',b.file))));
const packs = new Map();
for(const f of m.files){
  const b=read(f.path);assert.equal(b.length,f.bytes);
  assert.equal(crypto.createHash('sha256').update(b).digest('hex'),f.sha256);
  if(f.path.startsWith('pack-'))packs.set(Number(f.path.slice(5,7)),readJSON(f.path));
}
function valid([b,c,v]){
  assert(Number.isInteger(b)&&Number.isInteger(c)&&Number.isInteger(v));
  assert(books[b-1]?.[c-1]&&v>=0&&v<=books[b-1][c-1].length);
}
assert.equal(ids.size,5322); assert.equal(m.topics,ids.size);
let verses=0,topics=0;
for(const [id,title,pack] of rows){
  assert(title.trim()); assert(packs.get(pack)[id].length);
  for(const [kind,line] of packs.get(pack)[id]){
    assert([0,1,2].includes(kind)); assert(line.length);
    for(const part of line){
      if(typeof part==='string')continue;
      if(part[0]==='t'){assert(ids.has(part[1]));topics++;}
      else {valid(part);if(part[4])valid(part[4]);verses++;}
    }
  }
}
assert.equal(verses,m.stats.reader_links);assert.equal(topics,m.stats.topic_links);
function tokens(title){const [id,,pack]=rows.find(([,t])=>t===title);return packs.get(pack)[id].flatMap(([,xs])=>xs);}
const forgiveness=tokens('Forgiveness');
assert(forgiveness.some(t=>Array.isArray(t)&&t[0]===42&&t[1]===23&&t[2]===34));
assert(forgiveness.some(t=>Array.isArray(t)&&t[0]===57&&t[1]===1&&t[2]===10&&t[3]==='Phm 1:10-18'));
assert(tokens('Faith').some(t=>Array.isArray(t)&&t[0]===49&&t[1]===2&&t[2]===8));
console.log(`${ids.size} indexed topics; ${verses} validated KJV destinations and ${topics} topic links`);
