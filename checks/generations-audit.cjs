/* Verify Generations graph links, KJV excerpts, renderer and playback timing. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = process.argv[2] || process.cwd();
const html = fs.readFileSync(process.argv[3] || path.join(root, 'generations.html'), 'utf8');
const dataPath = path.join(root, 'data');
const D = JSON.parse(html.match(/^const D=(.+);$/m)[1]);
const byId = Object.fromEntries(D.people.map(p => [p.id,p]));
assert.equal(D.people.length,Object.keys(byId).length);
const known = id => Object.hasOwn(byId,id);
for(const p of D.people) {
  for(const k of ['p','p2','m','spouse','led']) if(p[k]) assert(known(p[k]),p.id+': '+k);
  for(const r of p.refs||[]) assert(Object.hasOwn(D.verses,r),p.id+': '+r);
}
for(const ids of Object.values(D.paths)) assert(ids.every(known));
for(const step of D.thread) assert(known(step.id));
let verseCount=0;
const books = new Map(JSON.parse(fs.readFileSync(path.join(dataPath,'books.json'))).map(b=>[
  b.name.toLowerCase().replaceAll(' ','-'), JSON.parse(fs.readFileSync(path.join(dataPath,b.file)))
]));
for(const [ref,v] of Object.entries(D.verses)) {
  const m=/bible\/([^/]+)\/(\d+)\.html#v(\d+)/.exec(v.u);
  assert(m,ref);assert(fs.existsSync(path.join(root,'bible',m[1],m[2]+'.html')),ref+' chapter missing');
  for(const [number,text] of v.v){
    assert.equal(books.get(m[1])?.[Number(m[2])-1]?.[number-1],text,ref+' verse '+number);
    verseCount++;
  }
}
const kin=html.slice(html.indexOf('function kin('),html.indexOf('function personLink('));
const ctx=vm.createContext({D,byId,emblem:()=>'',esc:s=>String(s).replaceAll('"','&quot;')});
const exposed=vm.runInContext(kin+'\n({lineRelations,partners,familyTree})',ctx);
let links=0;
for(const p of D.people) {
  const out=exposed.familyTree(p);
  for(const m of out.matchAll(/data-p="([^"]+)"/g)){assert(known(m[1]),p.id);links++}
  for(const r of exposed.lineRelations(p)){
    if(r.id&&r.back) assert(exposed.familyTree(byId[r.id]).includes('data-p="'+p.id+'"'),p.id+' reverse '+r.id);
  }
}
for (const [id,r1,r2] of [['joseph','Matthew 1:16','Luke 3:23'],['shealtiel','Matthew 1:12','Luke 3:27'],['salah','Genesis 11:12','Luke 3:35–36'],['zerubbabel','Shealtiel','Pedaiah']]) {
  const tree=exposed.familyTree(byId[id]);assert(tree.includes(r1)&&tree.includes(r2)&&!tree.includes('>PARENTS<'),id);
}
assert(exposed.familyTree(byId.jesus).includes('Legal father'));
assert(exposed.familyTree(byId.tamar).includes('not her husband'));
assert(exposed.familyTree(byId.mary).includes('not named as her father'));
const clocks=html.slice(html.indexOf('function stepAt('),html.indexOf('function yearLabel('));
const pacing=html.slice(html.indexOf('function paceSteps('),html.indexOf('function buildSteps('));
const timeCtx=vm.createContext({steps:[
  {y0:-4000,y1:-2500,caps:[],thread:true},
  {y0:-2500,y1:-2460,caps:[],thread:true},
  {y0:-2460,y1:-2450,caps:[],thread:true}
],H:844,nowY:312,D});
const time=vm.runInContext(clocks+pacing+'\npaceSteps(); ({ steps, advanceTimeline, targetScale, yearAt})',timeCtx);
assert(time.steps[0].dur>=9&&time.steps[1].dur===4.8);
assert.equal(time.yearAt(1),-2500);
assert(Math.abs(time.advanceTimeline(.99,.20)-(1+(.20-.01*time.steps[0].dur)/time.steps[1].dur))<1e-9);
assert(Math.abs(time.targetScale(0,1)-time.targetScale(1))<1e-9);
assert.equal(time.advanceTimeline(2,100),2.999);
console.log(D.people.length+' cards; '+links+' rendered mini-tree links; '+Object.keys(D.verses).length+' chapters/refs and '+verseCount+' KJV verse excerpts; chronology/pace checks passed.');
