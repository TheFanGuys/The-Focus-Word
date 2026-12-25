(function(){
"use strict";
const groups=window.BibleCategories?.groups;
const scene=document.getElementById("book-scene"), stage=document.getElementById("book-stage"),win=scene?.querySelector(".b-window"),select=document.getElementById("jump-book");
if(!groups||!scene||!stage||!win||!select)return;
const edge=document.createElement("nav");edge.id="category-edge";edge.setAttribute("aria-label","Bible category tabs");scene.append(edge);
const dlg=document.createElement("dialog");dlg.id="category-sheet";dlg.setAttribute("aria-labelledby","category-title");document.body.append(dlg);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
function highlight(){const i=Number(select.value)+1;edge.querySelectorAll("button").forEach((b,k)=>b.setAttribute("aria-current",i>=groups[k].start&&i<=groups[k].end?"true":"false"))}
function position(){
 const s=scene.getBoundingClientRect(),st=getComputedStyle(stage),m=new DOMMatrix(st.transform==="none"?undefined:st.transform),mobile=innerWidth<=600,width=mobile?40:109;
 const origin=st.transformOrigin.split(" "),ox=parseFloat(origin[0])||0,oy=parseFloat(origin[1])||0;
 const sx=stage.offsetLeft,sy=stage.offsetTop,x=win.offsetLeft+win.offsetWidth;
 const start=win.offsetTop+Math.min(49,win.offsetHeight*.07),step=Math.min(mobile?51:57,(win.offsetHeight-80)/8);
 edge.querySelectorAll("button").forEach((b,i)=>{
  const y=Math.min(start+i*step+(i>=4?9:0),win.offsetTop+win.offsetHeight-28);
  const p=m.transformPoint(new DOMPoint(x-ox,y-oy));const xx=sx+ox+p.x/p.w,yy=sy+oy+p.y/p.w;
  b.style.left=Math.max(0,Math.min(s.width-width-2,xx-(mobile?22:5)))+"px";b.style.top=yy+"px";
  b.classList.toggle("small",mobile);b.textContent=mobile?groups[i].short:groups[i].label;
  b.hidden=xx<0||xx>s.width+30||yy<0||yy>s.height-25;
 });
 highlight();
}
const verseBooks=new Map();
async function getVerse(book,ch,v){try{if(!verseBooks.has(book))verseBooks.set(book,fetch("data/"+String(book).padStart(2,"0")+".json").then(r=>{if(!r.ok)throw Error();return r.json()}).catch(()=>null));return (await verseBooks.get(book))?.[ch-1]?.[v-1]||""}catch{return ""}}
function openRef(book,chapter,verse){dlg.close();const target="#"+[book,chapter,verse].join(".");if(location.hash!==target)location.hash=target;else document.getElementById("passage")?.focus()}
function show(k){
 if(!select.options.length)return;
 const g=groups[k];dlg.replaceChildren();dlg.style.setProperty("--section-color",g.light);
 const header=el("header"),title=el("div"),h=el("h2",g.label);h.id="category-title";title.append(el("small",(g.start<40?"OLD":"NEW")+" TESTAMENT"),h,el("span",String(g.end-g.start+1)+" books","category-count"));const done=el("button","Done");done.type="button";done.onclick=()=>dlg.close();header.append(title,done);dlg.append(header,el("p",g.overview,"category-overview"));
 const root=el("div",null,"group-list");
 (g.subgroups||[[null,g.start,g.end]]).forEach(([heading,a,z])=>{if(heading)root.append(el("h3",heading));const grid=el("div",null,"book-grid");root.append(grid);for(let i=a;i<=z;i++){const b=el("button",select.options[i-1]?.textContent||"");b.type="button";if(i===Number(select.value)+1)b.setAttribute("aria-current","true");b.onclick=()=>{dlg.close();select.value=String(i-1);select.dispatchEvent(new Event("change",{bubbles:true}));highlight()};grid.append(b)}});
 dlg.append(root,el("h3","Key passages","category-key"));
 for(const [book,ch,v,label] of g.refs){const button=el("button",null,"verse-link");button.type="button";button.append(el("strong",select.options[book-1]?.textContent+" "+ch+":"+v),el("span",label));const quote=el("span",null,"verse-quote");button.append(quote);getVerse(book,ch,v).then(text=>{if(text)quote.textContent=text});button.onclick=()=>openRef(book,ch,v);dlg.append(button)}
 dlg.showModal();done.focus();
}
groups.forEach((g,i)=>{const b=el("button",g.label);b.type="button";b.setAttribute("aria-label",g.label);b.setAttribute("aria-haspopup","dialog");b.style.setProperty("--tab",g.color);b.style.setProperty("--tab-light",g.light);b.onclick=()=>show(i);edge.append(b)});
new ResizeObserver(position).observe(win);new MutationObserver(position).observe(stage,{attributes:true,attributeFilter:["style"]});new MutationObserver(position).observe(win,{attributes:true,attributeFilter:["style"]});new MutationObserver(highlight).observe(select,{childList:true});select.addEventListener("change",highlight);window.addEventListener("resize",position);window.addEventListener("hashchange",()=>setTimeout(highlight,300));setTimeout(position,500);
window.BibleCategoryTabs={sync:highlight};
})();
