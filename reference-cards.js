/* Shared, offline reference cards. Entries remain separate from the KJV text. */
window.ScriptureCards = (() => {
  let entries = [];
  let dialog, returnFocus;
  const escape = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function matches(text, ref) {
    const found = [];
    for (const entry of entries) {
      if (!entry.refs.includes(ref)) continue;
      const names = [entry.title, ...(entry.aliases || [])];
      for (const name of names) {
        const pattern = new RegExp(`(^|[^\\p{L}])(${escape(name)})(?=$|[^\\p{L}])`, 'giu');
        let match;
        while ((match = pattern.exec(text))) found.push({start:match.index + match[1].length,end:match.index + match[0].length,entry});
      }
    }
    return found.sort((a,b) => a.start-b.start || b.end-a.end).filter((m,i,all) => !all.slice(0,i).some(n => m.start < n.end && m.end > n.start));
  }
  function open(entry, trigger) {
    returnFocus = trigger;
    if (!dialog) {
      dialog = document.createElement('dialog'); dialog.className = 'reference-dialog';
      dialog.addEventListener('close', () => returnFocus?.focus());
      document.body.append(dialog);
    }
    dialog.replaceChildren();
    const close = document.createElement('button'); close.type='button'; close.textContent='Close'; close.className='secondary'; close.onclick=()=>dialog.close();
    const heading=document.createElement('h2'); heading.textContent=entry.title;
    const type=document.createElement('div'); type.className='eyebrow'; type.textContent=entry.category;
    const summary=document.createElement('p'); summary.textContent=entry.summary;
    const more=document.createElement('a'); more.href=`reference.html#${encodeURIComponent(entry.id)}`; more.textContent='Read more in the reference library →';
    dialog.append(close,type,heading,summary,more);
    if(entry.atlasId){const map=document.createElement('p'),link=document.createElement('a');link.href=`atlas.html#${encodeURIComponent(entry.atlasId)}`;link.textContent='Explore this place in the atlas →';map.append(link);dialog.append(map)}
    dialog.showModal();close.focus();
  }
  function linkNode(text,ref,makeLink) {
    const parts=[];let offset=0;
    for(const match of matches(text,ref)){if(match.start<offset)continue;parts.push(text.slice(offset,match.start));parts.push(makeLink(text.slice(match.start,match.end),match.entry));offset=match.end}
    parts.push(text.slice(offset));return parts;
  }
  function createLink(label,entry){const button=document.createElement('button');button.type='button';button.className='verse-term';button.textContent=label;button.setAttribute('aria-label',`${label}, explanation`);button.onclick=()=>open(entry,button);return button}
  async function load(){const response=await fetch('reference/entries.json?v=23');if(response.ok)entries=await response.json();return entries}
  return {load,matches,linkNode,createLink,open,get entries(){return entries}};
})();
