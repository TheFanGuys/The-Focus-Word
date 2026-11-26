/* Scripture Atlas citation line: "Cite this page" with a stable URL and a Copy button. */
window.SACite=(()=>{
  const fmt=d=>d.toISOString().slice(0,10);
  function text(title,hash,revised){
    const url=new URL(location.pathname+(hash?'#'+hash:''),location.origin).href;
    return `Scripture Atlas, “${title},”${revised?` revised ${revised},`:''} ${url} (accessed ${fmt(new Date())}).`;
  }
  function element(title,hash,revised){
    const box=document.createElement('p');box.className='cite-line';
    const label=document.createElement('strong');label.textContent='Cite this page: ';
    const body=document.createElement('span');body.textContent=text(title,hash,revised);
    const copy=document.createElement('button');copy.type='button';copy.className='secondary cite-copy';copy.textContent='Copy citation';
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(body.textContent);copy.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(body);const s=getSelection();s.removeAllRanges();s.addRange(r);copy.textContent='Selected — copy it'}setTimeout(()=>copy.textContent='Copy citation',2500)};
    box.append(label,body,' ',copy);return box;
  }
  return {text,element};
})();
