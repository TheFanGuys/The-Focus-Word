const {test}=require('node:test'),assert=require('node:assert/strict');
const {SHELVES,booksOn}=require('../quick-find.js');
test('every one of the 66 books is on exactly one shelf',()=>{
  const all=SHELVES.flatMap(s=>s[4].flatMap(booksOn)).sort((a,b)=>a-b);
  assert.deepEqual(all,Array.from({length:66},(_,i)=>i+1));
});
