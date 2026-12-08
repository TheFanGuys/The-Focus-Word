"use strict";
const sections={
 atlas:{label:"Browse the Atlas",url:"atlas.html",scenes:[
 ["Jerusalem","Place Atlas · Judea","See the city of the Temple, the Mount of Olives, and the events of Jesus’ final week in their geographic setting.","Read alongside Matthew 21–28.","live-atlas","Place Atlas · satellite terrain and the Jerusalem card","Open Jerusalem guide","jerusalem-walk.html"],
 ["Capernaum","Place Atlas · Galilee","Visit the lakeside town where Jesus taught in the synagogue and called fishermen to follow him.","Read alongside Mark 1:16–34.","capernaum","Capernaum · artistic reconstruction","Open Capernaum guide","capernaum-walk.html"]
 ]},
 journeys:{label:"See the Atlas hub",url:"atlas-home.html",scenes:[
 ["The Exodus","Bible Journeys · Torah","Follow Israel from Egypt toward Sinai and into the wilderness. Watch how the places and the story unfold together.","Read alongside Exodus 12–19.","journeys","Bible Journeys · map artwork","Open Bible Journeys","journeys.html"],
 ["Paul’s travels","Bible Journeys · Acts","Trace the spread of the gospel as Paul travels from city to city across the eastern Mediterranean.","Read alongside Acts 13–28.","journeys","Bible Journeys · map artwork","Open Bible Journeys","journeys.html"]
 ]},
 generations:{label:"Open Generations",url:"generations.html",scenes:[
 ["Eden","Generations · The beginning","Start where Genesis begins. Follow Adam’s family and the lines that branch through Noah, Abraham, and David.","Read alongside Genesis 2–5.","eden","Eden · Generations timeline artwork","Trace the family line","generations.html"],
 ["Bethlehem","Generations · The Golden Thread","Follow the line through David to Jesus. The animation and person cards give names on the family tree a place in the larger story.","Read alongside Matthew 1 and Luke 3.","bethlehem","Bethlehem · Generations timeline artwork","Open the animation","generations.html"]
 ]},
 wall:{label:"Open Bible Wall",url:"wall.html",scenes:[
 ["Genesis","Bible Wall · Old Testament","Start with creation, the fall, and God’s promise to Abraham. On the wall, artwork for all 66 books opens into book introductions and chapter reading.","From creation to Joseph in Egypt.","live-wall","Bible Wall · 2 Chronicles, Ezra, and Nehemiah on the wall","Open Bible Wall","wall.html"],
 ["John","Bible Wall · New Testament","See the Gospel of John on the wall. Open the book to read its introduction or jump into the chapter list, from “In the beginning was the Word” to the risen Christ.","From John 1:1 to the shores of Galilee in John 21.","live-wall","Bible Wall · view of the illustrated book gallery","Open Bible Wall","wall.html"]
 ]}
};
const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll("[data-mode]")];
const gallery=$("feature-preview");
const featureNames={atlas:"Place Atlas",journeys:"Bible Journeys",generations:"Generations",wall:"Bible Wall"};
let active="atlas", openedBy=null;
document.querySelectorAll("[data-home]").forEach(a=>a.addEventListener("click",e=>{
 if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
 e.preventDefault();
 if(!gallery.hidden){gallery.hidden=true;buttons.forEach(b=>b.setAttribute("aria-expanded","false"));}
 document.querySelector(".prayer-disclosure").open=false;
 history.replaceState(null,"",a.href);
 document.getElementById("headline").focus({preventScroll:true});
 window.scrollTo({top:0,behavior:"instant"});
}));
function show(mode,n=0){
 const section=sections[mode];if(!section)return;
 active=mode;
 const [title,kicker,description,reference,art,caption,action,url]=section.scenes[n];
 buttons.forEach(b=>b.setAttribute("aria-expanded",String(b.dataset.mode===mode)));
 $("feature-preview-label").textContent=featureNames[mode]+" preview";
 ["title","kicker","description","reference"].forEach((name,i)=>{$("scene-"+name).textContent=[title,kicker,description,reference][i];});
 const figure=$("scene-figure");figure.dataset.era=art;
 const img=$("scene-art");if(img.getAttribute("src")!=="landing/art/"+art+".webp")img.src="landing/art/"+art+".webp";img.alt=caption;
 $("scene-figure-caption").textContent=caption;
 $("scene-action").textContent=action;$("scene-action").href=url;
 const m=$("mode-action");m.textContent=section.label;m.href=section.url;m.hidden=section.url===url;

 [...$("scene-choices").children].forEach((b,i)=>{b.textContent=section.scenes[i][0];b.setAttribute("aria-pressed",String(i===n));});
}
function openPreview(mode, trigger){
 openedBy=trigger;
 show(mode);
 gallery.hidden=false;
 $("scene-title").focus({preventScroll:true});
 gallery.scrollIntoView({block:"start"});
}
function closePreview(){
 gallery.hidden=true;
 buttons.forEach(b=>b.setAttribute("aria-expanded","false"));
 if(openedBy)openedBy.focus();
}
buttons.forEach(b=>b.addEventListener("click",()=>openPreview(b.dataset.mode,b)));
document.querySelectorAll("[data-jump]").forEach(a=>a.addEventListener("click",e=>{
 e.preventDefault();
 openPreview(a.dataset.jump,a);
}));
$("close-preview").addEventListener("click",closePreview);
gallery.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();closePreview();}});
$("scene-choices").addEventListener("click",e=>{const b=e.target.closest("button[data-scene]");if(b)show(active,Number(b.dataset.scene));});
