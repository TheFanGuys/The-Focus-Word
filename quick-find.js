"use strict";
/* Quick find: every Bible book on one screen, on colour-coded shelves by kind of book. Opens from the top bar of the reader. */
(function(){
  // [testament, shelf, main idea, colour, [[label, first book, last book], ...]]
  const SHELVES=[
    ["Old Testament","The Law","How it all began, and God’s covenant with Israel","#e3a0ab",[["",1,5]]],
    ["Old Testament","History","Israel in the land, the kings, the exile and the return","#ecd06a",[["",6,17]]],
    ["Old Testament","Wisdom & Poetry","Songs, prayers and wise living","#86cdd9",[["",18,22]]],
    ["Old Testament","Prophets","God’s messages of warning and hope","#8fd08a",[["Major (longer books)",23,27],["Minor (shorter books)",28,39]]],
    ["New Testament","Gospels","The life, death and resurrection of Jesus","#bd9be0",[["",40,43]]],
    ["New Testament","History of the Church","The Holy Spirit and the first churches","#f0a765",[["",44,44]]],
    ["New Testament","Paul’s Letters","The gospel explained, and how to live it","#e6c65c",[["To churches",45,48,52,53],["From prison",49,51,57,57],["Pastoral, to church leaders",54,56]]],
    ["New Testament","General Letters","Holding on to the faith","#6fc4b0",[["",58,65]]],
    ["New Testament","Prophecy","The return of Christ and all things made new","#ee9a7c",[["",66,66]]]
  ];
  const booksOn=run=>{const out=[];for(let i=1;i<run.length;i+=2)for(let n=run[i];n<=run[i+1];n++)out.push(n);return out};
  if(typeof module==="object"&&module.exports){module.exports={SHELVES,booksOn};return}
  const open=document.getElementById("quick-find-toggle"),select=document.getElementById("jump-book");
  const box=document.createElement("dialog");
  if(!open||!select||!box.showModal)return;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  box.id="quick-find";box.setAttribute("aria-labelledby","quick-find-title");document.body.append(box);
  function draw(){
    const head=el("div","qf-head"),title=el("h2","","Quick find"),done=el("button","qf-done","Done"),list=el("div","qf-list");
    title.id="quick-find-title";done.type="button";done.onclick=()=>box.close();head.append(title,done);
    let part="";
    for(const [testament,name,idea,color,runs] of SHELVES){
      if(testament!==part){part=testament;list.append(el("p","qf-part",testament))}
      const shelf=el("section","qf-shelf"),h=el("h3","",name);shelf.style.setProperty("--c",color);shelf.append(h,el("p","qf-idea",idea));
      for(const run of runs){
        if(run[0])shelf.append(el("h4","",run[0]));
        const row=el("div","qf-books");
        for(const n of booksOn(run)){
          const b=el("button","",select.options[n-1]?.textContent);b.type="button";b.dataset.book=n-1;
          if(String(n-1)===select.value)b.setAttribute("aria-current","true");row.append(b);
        }
        shelf.append(row);
      }
      list.append(shelf);
    }
    box.replaceChildren(head,list);
  }
  open.onclick=()=>{
    if(!select.options.length||box.open)return;
    draw();box.showModal();
    box.querySelector("[aria-current]")?.scrollIntoView({block:"center"});box.querySelector(".qf-done").focus({preventScroll:true});
  };
  box.addEventListener("click",e=>{
    if(e.target===box){box.close();return}
    const b=e.target.closest("[data-book]");if(!b)return;box.close();
    if(b.dataset.book!==select.value){select.value=b.dataset.book;select.dispatchEvent(new Event("change",{bubbles:true}))}
  });
}());
