const assert = require('node:assert/strict');
const {validate,restore,snapshot} = require('../backup.js');
function store(initial={}) {const map=new Map(Object.entries(initial));return {get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem(k,v){map.set(k,v)},removeItem:k=>map.delete(k)}}
const data={positions:{free:{book:0,chapter:0,verse:0},plan:null},notes:{'1.1.1':'A note'},bookmarks:['1.1.1']};
const valid={format:'scripture-atlas-v1',data,wallHighlights:{'Genesis 1':[{verse:1,start:0,end:3,color:'#abc'}]},wallCollection:[{ref:'Genesis 1:1',text:'In the beginning'}],referenceReviews:{'step-00001':{checked:false,note:'Review',updated:'2026-11-25'}}};
let checks=0;
for (const change of [v=>v.data.notes['bad']='bad',v=>v.data.bookmarks.push('66.999.1'),v=>v.data.positions.free.book=66,v=>v.referenceReviews['step-00001'].note=1,v=>v.wallCollection={},v=>v.wallHighlights['Genesis 1']='bad',v=>v.format='other']) {const v=structuredClone(valid);change(v);assert.throws(()=>validate(v));checks++}
const s=store({'scripture-atlas-v1':JSON.stringify(data),'scripture-atlas-wall-board-v1':'[]','sa-reference-review:old':JSON.stringify({checked:true,note:'old',updated:''})});
const before=snapshot(s);restore(s,valid);assert.deepEqual(JSON.parse(s.getItem('scripture-atlas-pre-import-v1')),before);assert.equal(s.getItem('sa-reference-review:old'),null);assert.deepEqual(snapshot(s),valid);checks+=3;
const bad=structuredClone(valid);bad.data.notes['1.1.1']=null;const current=snapshot(s);assert.throws(()=>restore(s,bad));assert.deepEqual(snapshot(s),current);checks+=2;
console.log(`${checks} backup assertions passed`);
