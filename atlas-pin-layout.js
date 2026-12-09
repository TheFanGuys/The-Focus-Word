"use strict";
(function(){
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  // Input order is priority order. Retain the highest priority label at its
  // actual map anchor; every obscured label is reachable through that group.
  function groupPins(items){
    const visible=[];
    for(const item of items){
      let group=visible.find(g=>overlaps(g.leader,item));
      if(!group){group={leader:item,members:[]};visible.push(group)}
      group.members.push(item);
    }
    return visible;
  }
  if(typeof module==="object"&&module.exports)module.exports={groupPins,overlaps};
  else window.AtlasPinLayout={groupPins};
}());
