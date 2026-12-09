const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'),crypto=require('node:crypto');
const site=path.resolve(__dirname,'..'),d=path.join(site,'data/audio-verse-starts');
const m=require('../data/audio-verse-starts/manifest.json'), inv=require('../audio/source-inventory.json');
const recordings=new Map(inv.sections.map(s=>[s.section,s]));
const packs=new Map(), byBook=new Map();let verses=0,chapters=0,checked=0;
for(const file of m.files){
  const raw=fs.readFileSync(path.join(d,file.file));
  assert.equal(raw.length,file.bytes);
  assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),file.sha256);
  const pack=JSON.parse(raw);packs.set(file.file,pack);
  for(const [b,rows] of Object.entries(pack)){
    const book=Number(b),seq=Math.floor((book-1)/6)+1;
    assert.equal(file.file,'pack-'+String(seq).padStart(2,'0')+'.json');
    assert(!byBook.has(book));byBook.set(book,rows);
    const kjv=JSON.parse(fs.readFileSync(path.join(site,'data',b.padStart(2,'0')+'.json')));
    const original=JSON.parse(fs.readFileSync(path.join(site,'data/audio-timing',b.padStart(2,'0')+'.json'))).chapters;
    for(const [c,v] of Object.entries(rows)){
      const [section,sha,isChecked,starts]=v,src=recordings.get(section);
      assert.equal(src.book,book);assert.equal(src.sha1,sha);
      assert(+c>=src.chapterStart&&+c<=src.chapterEnd);
      assert.equal(kjv[c-1].length,starts.length);
      assert([0,1].includes(isChecked));
      let last=-1, hits=0;
      for(const [i,t] of starts.entries()){
        if(t===null)continue;
        assert(Number.isSafeInteger(t)&&t>=0&&t>last&&t<src.durationSec*1000);
        assert.equal(t,Math.round(original[c].verses[i][0]*1000));
        last=t;hits++;
      }
      assert(hits);chapters++;verses+=hits;
      if(isChecked){assert.equal(book,43);assert.equal(+c,3);checked+=hits;}
    }
  }
}
assert.equal(byBook.size,66);assert([...byBook.values()].every(rows=>Object.keys(rows).length>0));
assert.equal(chapters,m.summary.available_chapters);assert.equal(verses,m.summary.available_verses);
assert.equal(checked,36);assert.equal(m.summary.total_verses-verses,m.summary.excluded_verses);
assert.equal(m.excluded.reduce((n,x)=>n+x.verses.length,0),m.summary.excluded_verses);
assert.equal(byBook.get(43)[3][3][0],754140);assert.equal(byBook.get(43)[3][3][15],889390);
assert(!byBook.get(2)[22]);assert(byBook.get(39)[1][3].includes(null));
console.log(`${verses} valid available starts across all 66 books. ${checked} checked, ${verses-checked} estimated, ${m.summary.excluded_verses} held back.`);
