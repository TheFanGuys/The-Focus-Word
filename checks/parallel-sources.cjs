const assert=require('node:assert/strict'),path=require('node:path');
const read=p=>require(path.join('..','data',p));
const books=read('books.json'), kjv=books.map(x=>read(x.file)), manifest=read('parallel/manifest.json');
let counts={books:0,verses:0,refs:0};
const valid=(b,c,v)=>!!kjv[b-1]?.[c-1]?.[v-1];
for(let i=1;i<=11;i++)for(const [b,s] of Object.entries(read('parallel/pack-'+String(i).padStart(2,'0')+'.json'))){
 counts.books++;assert.equal(Object.keys(s.bsb).length,books[b-1].chapters);
 for(const chapter of Object.values(s.bsb))for(const t of Object.values(chapter)){assert.ok(t.trim());counts.verses++}
 for(const [c,chapter] of Object.entries(s.related))for(const [v,references] of Object.entries(chapter)){
  assert.ok(valid(b,c,v));assert.ok(references.length<=8);assert.equal(new Set(references).size,references.length);
  for(const r of references){for(const ref of r.split('-'))assert.ok(valid(...ref.split('.').map(Number)),r);counts.refs++}
 }
}
assert.equal(counts.books,66);assert.equal(counts.verses,manifest.bsb.verseLabels);assert.equal(counts.refs,manifest.related.selected);
const john=read('parallel/pack-08.json')['43'];assert.ok(john.bsb['3']['16']);assert.ok(john.related['3']['16'].includes('45.5.8'));
console.log(counts);
