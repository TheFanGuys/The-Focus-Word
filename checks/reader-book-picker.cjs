const {test}=require('node:test');
const assert=require('node:assert/strict');
const {matchesBook}=require('../reader-book-picker.js');
const books=require('../data/books.json').map(({name})=>name);
const results=q=>books.filter(b=>matchesBook(b,q));
test('filters canonical names by prefix, ignoring case and leading whitespace',()=>{
  assert.deepEqual(results(''),books);
  assert.deepEqual(results(' G '),['Genesis','Galatians']);
  assert.deepEqual(results('gen'),['Genesis']);
  assert.deepEqual(results('ESIS'),[]);
});
test('unprefixed and numbered queries both find the numbered books',()=>{
  assert.deepEqual(results('Joh'),['John','1 John','2 John','3 John']);
  assert.deepEqual(results('2j'),['2 John']);
  assert.deepEqual(results('  2  Tim '),['2 Timothy']);
});
