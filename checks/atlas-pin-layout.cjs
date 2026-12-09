const test=require('node:test'), assert=require('node:assert/strict');
const {groupPins,overlaps}=require('../atlas-pin-layout.js');
const p=(id,left,top=0)=>({id,left,right:left+40,top,bottom:top+20});
test('overlap keeps the selected anchor and all places are directly selectable',()=>{
 const result=groupPins([p('Jerusalem',0),p('Bethany',15),p('Bethlehem',30),p('Jericho',66)]);
 assert.deepEqual(result.map(g=>g.members.map(m=>m.id)),[['Jerusalem','Bethany','Bethlehem'],['Jericho']]);
 assert.ok(!overlaps(result[0].leader,result[1].leader));
});
test('zoom separation restores individual labels; identical coordinates remain grouped',()=>{
 assert.equal(groupPins([p('Dan',0),p('Hazor',90)]).length,2);
 assert.equal(groupPins([p('Dan',0),p('Alternate Dan',0)])[0].members.length,2);
});
