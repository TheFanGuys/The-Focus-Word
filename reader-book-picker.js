"use strict";
(function(){
  const tidy=name=>name.toLowerCase().trim().replace(/\s+/g," ").replace(/^([123])\s*(?=[a-z])/,"$1 ");
  function matchesBook(name,query){
    const text=tidy(query);
    const canonical=tidy(name);
    return canonical.startsWith(text)||canonical.replace(/^[123] /,"").startsWith(text);
  }
  if(typeof module==="object"&&module.exports){module.exports={matchesBook};return}
  const get=id=>document.getElementById(id);
  const select=get("jump-book"), picker=get("book-picker"), toggle=get("book-picker-toggle");
  if(!select||!picker?.showModal||!toggle)return;
  const current=get("book-picker-current"), search=get("book-picker-search");
  const list=get("book-picker-results"), status=get("book-picker-status");
  const close=get("book-picker-close");
  function sync(){
    const option=select.selectedOptions[0];
    if(!option)return;
    current.textContent=option.textContent;
    toggle.setAttribute("aria-label","Choose a book, current book "+option.textContent);
    const label=document.querySelector('label[for="jump-book"]');
    if(label)label.hidden=true;
    select.hidden=true;
    toggle.hidden=false;
    const category=window.BibleCategories?.byBook(Number(option.value)+1);
    if(category)toggle.style.setProperty("--book-category",category.light);
    window.BibleCategoryTabs?.sync();
  }
  function choose(value){
    const changed=select.value!==value;
    picker.close();
    if(changed){select.value=value;sync();select.dispatchEvent(new Event("change",{bubbles:true}));}
  }
  function render(){
    const options=[...select.options].filter(option=>matchesBook(option.textContent,search.value));
    const rows=options.map(option=>{
      const item=document.createElement("li");
      const button=document.createElement("button");
      button.type="button";
      button.dataset.bookValue=option.value;
      button.textContent=option.textContent;
      const category=window.BibleCategories?.byBook(Number(option.value)+1);
      if(category){button.style.setProperty("--book-category",category.light);button.classList.add("category-coded");}
      if(option.value===select.value)button.setAttribute("aria-current","true");
      item.append(button);
      return item;
    });
    list.replaceChildren(...rows);
    list.scrollTop=0;
    status.textContent=options.length ? options.length+" "+(options.length===1?"book":"books") : "No books match. Try a different name.";
  }
  toggle.addEventListener("click",()=>{
    if(picker.open)return;
    search.value="";
    render();
    picker.showModal();
    search.focus();
  });
  close.addEventListener("click",()=>picker.close());
  picker.addEventListener("click",event=>{if(event.target===picker){const r=picker.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)picker.close();}});
  search.addEventListener("input",render);
  list.addEventListener("click",event=>{const button=event.target.closest("[data-book-value]");if(button)choose(button.dataset.bookValue);});
  picker.addEventListener("keydown",event=>{
    if(event.isComposing)return;
    const active=document.activeElement;
    const buttons=[...list.querySelectorAll("button")];
    if(active===search&&event.key==="Enter"){event.preventDefault();if(buttons.length)choose(buttons[0].dataset.bookValue);return;}
    if(!["ArrowDown","ArrowUp"].includes(event.key)||!buttons.length)return;
    const index=buttons.indexOf(active);
    if(active!==search&&index<0)return;
    event.preventDefault();
    if(event.key==="ArrowUp"&&index===0){search.focus();return;}
    const next=index<0?(event.key==="ArrowDown"?0:buttons.length-1):Math.min(buttons.length-1,index+(event.key==="ArrowDown"?1:-1));
    buttons[next]?.focus();
  });
  window.ReaderBookPicker={sync};
  sync();
}());
