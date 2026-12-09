const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {gunzipSync} = require('node:zlib');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,'data/classics',file));
const json = f => JSON.parse(f.endsWith('.gz')?gunzipSync(read(f)):read(f));
const manifest = json('manifest.json');
const idx = json('headings.json.gz');
const ids = new Set();
const metadata = Object.values(idx).flat();
const packs = new Map();
const expected = {easton:3963,isbe:9349};
for (const file of [manifest.index,...manifest.easton.files,...manifest.isbe.files]) {
  const data = read(file.path);
  assert.equal(data.length,file.bytes);
  assert.equal(crypto.createHash('sha256').update(data).digest('hex'),file.sha256);
  if (file !== manifest.index) packs.set(file.path,json(file.path));
}
for (const [book,rows] of Object.entries(idx)) {
  assert.equal(rows.length,expected[book]); assert.equal(rows.length,manifest[book].entries);
  for (const [id,title,file] of rows) {
    assert.match(id,new RegExp('^'+book+'-\\d+$')); assert(!ids.has(id)); ids.add(id); assert(title.trim());
    const [paras,refs] = packs.get(file)[id];
    assert(Array.isArray(paras)&&Array.isArray(refs));
    assert(paras.length||refs.length); assert(paras.every(p=>p.trim()&&!p.includes('\x00')));
  }
}
for (const pack of packs.values()) for (const [,refs] of Object.values(pack)) assert(refs.every(r=>ids.has(r)));
assert.equal([...packs.values()].reduce((n,pack)=>n+Object.keys(pack).length,0),ids.size);
assert.equal(manifest.isbe.empty_source_headings.length,31);
assert.equal(manifest.easton.empty_source_headings.length,0);
function entry(work,title) {
  const [id,,file] = idx[work].find(([,t])=>t===title);
  return packs.get(file)[id];
}
assert.match(entry('easton','Bethlehem')[0].join(' '),/House of bread/);
assert.match(entry('isbe','Jerusalem')[0].join(' '),/Excavations and Antiquities/i);
assert(entry('isbe','Jerusalem')[0].length>70);
assert(entry('isbe','Bethlehem')[1].some(id=>metadata.some(r=>r[0]===id && /^Ephrath/i.test(r[1]))));
const lib = fs.readFileSync(path.join(root,'reference.html'),'utf8');
assert((lib.match(/href="classics.html"/g)||[]).length===2&&!lib.includes('Easton, 1915 ISBE, Nave'));
console.log(ids.size+' searchable entries, all pack checksums and article links validated');
