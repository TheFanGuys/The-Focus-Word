/* Your own images on place cards and Library entries.
   Saved only on this device (IndexedDB). Photos are resized before saving; pasted links load from the web when online. */
window.SAImages=(()=>{
  const DB='scripture-atlas-images',STORE='images';let dbp;
  const open=()=>dbp||=new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{const s=r.result.createObjectStore(STORE,{keyPath:'id',autoIncrement:true});s.createIndex('key','key')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  async function tx(mode,fn){const db=await open();return new Promise((res,rej)=>{const t=db.transaction(STORE,mode);const out=fn(t.objectStore(STORE));t.oncomplete=()=>res(out?.result??out);t.onerror=()=>rej(t.error)})}
  const list=key=>tx('readonly',s=>s.index('key').getAll(key));
  const add=rec=>tx('readwrite',s=>s.add(rec));
  const remove=id=>tx('readwrite',s=>s.delete(id));
  function shrink(file,max=1400){return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.85))};img.onerror=()=>{URL.revokeObjectURL(url);rej(Error('That file could not be read as an image.'))};img.src=url})}
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
  function viewer(src,caption){let d=document.getElementById('sa-image-viewer');if(!d){d=el('dialog','sa-image-viewer');d.id='sa-image-viewer';d.addEventListener('click',e=>{if(e.target===d)d.close()});document.body.append(d)}d.replaceChildren();const close=el('button','secondary','Close');close.type='button';close.onclick=()=>d.close();const img=el('img');img.src=src;img.alt=caption||'Your image';d.append(close,img);if(caption)d.append(el('p',null,caption));d.showModal?.()}
  function attach(container,key,title){
    const box=el('section','sa-images');const h=el('h3',null,'Your images');const note=el('p','sa-images-note','Saved on this device only, for your study. Images from search results are other people’s work and are not checked by Scripture Atlas.');
    const grid=el('div','sa-images-grid');const status=el('p','sa-images-status');status.setAttribute('role','status');
    const pick=el('label','secondary sa-images-btn','＋ Add photo');const file=el('input');file.type='file';file.accept='image/*';file.hidden=true;pick.append(file);
    const pasteBtn=el('button','secondary sa-images-btn sa-images-paste','📋 Paste image');pasteBtn.type='button';
    const pasteBox=el('div','sa-images-pastebox','Press and hold here, then tap Paste');pasteBox.contentEditable='true';pasteBox.setAttribute('role','textbox');pasteBox.setAttribute('aria-label','Paste an image here');pasteBox.hidden=true;
    const linkToggle=el('button','secondary sa-images-btn','＋ Paste image link');linkToggle.type='button';
    const form=el('div','sa-images-link');form.hidden=true;const input=el('input');input.type='url';input.placeholder='https://… image address';input.setAttribute('aria-label','Image address');const cap=el('input');cap.type='text';cap.placeholder='Caption or source (optional)';cap.setAttribute('aria-label','Caption or source');const save=el('button','secondary','Save image');save.type='button';form.append(input,cap,save);
    const tip=el('p','sa-images-tip','Easiest: in image search, press and hold a picture, tap “Copy,” then come back and tap “Paste image.” Nothing is saved to your Photos.');
    const actions=el('div','sa-images-actions');actions.append(pasteBtn,pick,linkToggle);
    box.append(h,grid,actions,pasteBox,form,status,tip,note);container.append(box);
    async function render(){let items=[];try{items=await list(key)}catch{status.textContent='This browser cannot save images here (private browsing may block storage).';return}grid.replaceChildren();for(const it of items){const fig=el('figure','sa-image');const img=el('img');img.src=it.src;img.alt=it.caption||`Your image for ${title}`;img.loading='lazy';img.onclick=()=>viewer(it.src,it.caption);img.onerror=()=>{img.replaceWith(el('span','sa-image-missing','Image link unavailable offline or removed'))};const fc=el('figcaption',null,it.caption||'');const del=el('button','sa-image-remove','Remove');del.type='button';del.onclick=async()=>{if(del.dataset.armed){await remove(it.id);render()}else{del.dataset.armed='1';del.textContent='Tap again to remove';setTimeout(()=>{delete del.dataset.armed;del.textContent='Remove'},3000)}};fig.append(img,fc,del);grid.append(fig)}grid.hidden=!items.length}
    file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;status.textContent='Saving…';try{const src=await shrink(f);await add({key,title,src,caption:'',added:new Date().toISOString(),kind:'photo'});status.textContent='Saved on this device.';render()}catch(e){status.textContent=e.message||'Could not save that image.'}};
    async function saveBlob(blob){status.textContent='Saving…';try{const src=await shrink(blob);await add({key,title,src,caption:'',added:new Date().toISOString(),kind:'pasted'});status.textContent='Saved on this device.';pasteBox.hidden=true;render()}catch(e){status.textContent=e.message||'Could not save that image.'}}
    async function saveLink(url){input.value=url;form.hidden=false;save.click()}
    pasteBtn.onclick=async()=>{
      status.textContent='';
      if(navigator.clipboard?.read){try{const items=await navigator.clipboard.read();for(const it of items){const type=it.types.find(t=>t.startsWith('image/'));if(type)return saveBlob(await it.getType(type))}
        for(const it of items)if(it.types.includes('text/plain')){const t=(await (await it.getType('text/plain')).text()).trim();if(/^https:\/\/\S+$/i.test(t))return saveLink(t)}
        status.textContent='No image on the clipboard. In image search, press and hold a picture and tap “Copy” first.';return}catch{}}
      pasteBox.hidden=false;pasteBox.textContent='';pasteBox.focus();status.textContent='Press and hold the box, then tap Paste.';
    };
    box.addEventListener('paste',e=>{const files=[...(e.clipboardData?.items||[])].filter(i=>i.kind==='file'&&i.type.startsWith('image/')).map(i=>i.getAsFile());
      if(files[0]){e.preventDefault();saveBlob(files[0]);return}
      const t=(e.clipboardData?.getData('text/plain')||'').trim();if(e.target===pasteBox){e.preventDefault();if(/^https:\/\/\S+$/i.test(t))saveLink(t);else status.textContent='That paste had no image. Copy the picture itself, not the page.'}});
    linkToggle.onclick=()=>{form.hidden=!form.hidden;if(!form.hidden)input.focus()};
    save.onclick=async()=>{const url=input.value.trim();if(!/^https:\/\/\S+$/i.test(url)){status.textContent='Paste an image address that starts with https://';return}const test=new Image();status.textContent='Checking the image…';test.onload=async()=>{await add({key,title,src:url,caption:cap.value.trim(),added:new Date().toISOString(),kind:'link'});input.value='';cap.value='';form.hidden=true;status.textContent='Saved. Linked images need internet to show.';render()};test.onerror=()=>{status.textContent='That address did not load as an image. Use “Copy Image Address”, not the page link.'};test.src=url};
    render();return box;
  }
  return {attach};
})();
