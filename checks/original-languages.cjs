const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{gunzipSync}=require('node:zlib');
const {clean,numbers}=require('../languages.js'), m=require('../data/languages/manifest.json');
const load=f=>JSON.parse(gunzipSync(fs.readFileSync(path.join(__dirname,'../data/languages',f+'.json.gz'))));
for(const [lang,prefix,n] of [['H','he',8],['G','gr',6]]){
 const packs=Array.from({length:n},(_,i)=>load(prefix+'-'+String(i+1).padStart(2,'0'))).flat();
 assert.equal(packs.length,m.books[lang].length);
 let verses=0;
 for(const book of packs)for(const chapter of Object.values(book))for(const v of Object.values(chapter)){
  assert.ok(v.length); verses++;
 }
 assert.equal(verses,m.verses[lang]);
 const lex=load('lex-'+lang.toLowerCase());
 assert.equal(Object.values(lex).reduce((n,rows)=>n+rows.length,0),m.lexiconEntries[lang]);
 for(const rows of Object.values(lex))for(const entry of rows)assert.equal(entry.length,5);
}
assert.deepEqual(numbers('b/7225'),['H7225']);
assert.deepEqual(numbers('c/430 a'),['H0430']);
assert.deepEqual(clean('g 3056'),{lang:'G',base:'G3056',suffix:''});
assert.equal(clean('3056'),null);
const genesis=load('he-01')[0], john=load('gr-01')[3];
assert.equal(genesis['1']['1'][0][1],'b/7225');
assert.ok(john['1']['1'].includes('λόγος'));
assert.ok(load('lex-h').H7225.some(x=>/beginning/i.test(x[4])));
assert.ok(load('lex-g').G3056.some(x=>/word/i.test(x[4])));
console.log({Hebrew:m.verses.H,Greek:m.verses.G,glosses:m.lexiconEntries.H+m.lexiconEntries.G});
