const assert=require('node:assert/strict'),fs=require('node:fs'), path=require('node:path'),crypto=require('node:crypto'),{gunzipSync}=require('node:zlib');
const root=path.resolve(__dirname,'..');
const json=path=>JSON.parse(fs.readFileSync(path));
const manifest=json(root+'/data/treasury/manifest.json');
const books=json(root+'/data/books.json').map(b=>json(root+'/data/'+b.file));
const found=new Set(), packs=new Map();let sources=0,links=0,groups=0;
function point(p,bound=0){const m=p.match(/^(\d+)\.(\d+)\.(\d+)$/);assert(m,p);const [b,c,v]=m.slice(1).map(Number);assert(books[b-1]?.[c-1]&&v>=bound&&v<=books[b-1][c-1].length,p);return (b*1000+c)*1000+v;}
for(const file of manifest.files){
  const raw=fs.readFileSync(path.join(root,'data/treasury',file.path));
  assert.equal(raw.length,file.size);assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),file.sha256);
  const data=JSON.parse(gunzipSync(raw));packs.set(file.path,data);
  for(const [b,items] of Object.entries(data)){
    assert(!found.has(b));found.add(b);assert.equal(manifest.books[b],file.path);
    for(const [cv,entries] of Object.entries(items)){
      point(b+'.'+cv,1);assert(entries.length);sources++;
      for(const [label,refs] of entries){
        assert(label&&refs.length&&!label.includes('\uFFFD'));assert.equal(new Set(refs).size,refs.length);groups++;
        for(const ref of refs){
          const [s,e]=ref.split('-');const first=point(s);
          if(e)assert(point(e)>=first,ref);
          links++;
        }
      }
    }
  }
}
assert.equal(found.size,66);assert.equal(sources,manifest.stats.linked_verses);assert.equal(links,manifest.stats.destination_links);assert.equal(groups,manifest.stats.phrase_groups);
const get=(b,c,v)=>packs.get(manifest.books[b])[b][c+'.'+v];
assert(get(43,3,16).some(([k,v])=>k==='God'&&v.includes('45.5.8')));
assert(get(1,1,1).some(([k,v])=>k==='beginning'&&v.includes('43.1.1-43.1.3')));
assert(get(66,22,20).some(([k,v])=>k==='which'&&v.includes('66.22.18')));
console.log(`${sources} source verses, ${groups} phrase groups, ${links} validated reference destinations`);
