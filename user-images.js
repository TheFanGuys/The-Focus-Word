/* Your own images on place cards and Library entries.
   Saved only on this device (IndexedDB). Photos are resized before saving; pasted links load from the web when online. */
window.SAImages=(()=>{
  const DB='scripture-atlas-images',STORE='images';let dbp;
  const open=()=>dbp||=new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{const s=r.result.createObjectStore(STORE,{keyPath:'id',autoIncrement:true});s.createIndex('key','key')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  async function tx(mode,fn){const db=await open();return new Promise((res,rej)=>{const t=db.transaction(STORE,mode);const out=fn(t.objectStore(STORE));t.oncomplete=()=>res(out?.result??out);t.onerror=()=>rej(t.error)})}
  const list=key=>tx('readonly',s=>s.index('key').getAll(key));
  const add=rec=>tx('readwrite',s=>s.add(rec));
  const remove=id=>tx('readwrite',s=>s.delete(id));
  function loadImage(src,message){return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>reject(Error(message));
    image.src=src;
  })}
  async function shrink(file,max=1400){
    const url=URL.createObjectURL(file);
    try{
      const img=await loadImage(url,'That file could not be read as an image.');
      const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(img.naturalWidth*k));
      canvas.height=Math.max(1,Math.round(img.naturalHeight*k));
      const ctx=canvas.getContext('2d');
      if(!ctx)throw Error('This browser could not prepare the photo.');
      ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const src=canvas.toDataURL('image/jpeg',.9);
      if(src==='data:,')throw Error('This browser could not prepare the photo.');
      return {src,w:canvas.width,h:canvas.height};
    }finally{URL.revokeObjectURL(url)}
  }
  // An uncropped photo fills only the part of a frame allowed by its aspect ratio.
  // Compare its real pixels to the pixels used by that part of the device display.
  function resolution(w,h,frameWidth,frameHeight,dpr){
    if(!(w>0&&h>0&&frameWidth>0&&frameHeight>0))return null;
    const scale=Math.min(frameWidth/w,frameHeight/h)*Math.max(1,dpr||1);
    const width=Math.ceil(w*scale-1e-6),height=Math.ceil(h*scale-1e-6);
    return {width,height,low:width>w||height>h};
  }
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
  function viewer(src,caption){let d=document.getElementById('sa-image-viewer');if(!d){d=el('dialog','sa-image-viewer');d.id='sa-image-viewer';d.addEventListener('click',e=>{if(e.target===d)d.close()});document.body.append(d)}d.replaceChildren();const close=el('button','secondary','Close');close.type='button';close.onclick=()=>d.close();const img=el('img');img.src=src;img.alt=caption||'Your image';d.append(close,img);if(caption)d.append(el('p',null,caption));d.showModal?.()}
  function attach(container,key,title){
    const place=key.startsWith('place:');
    const box=el('section',place?'sa-images sa-images-place':'sa-images');const h=el('h3',null,'Your images');const note=el('p','sa-images-note','Saved on this device only, for your study. Images from search results are other people’s work and are not checked by The Focus Word.');
    const grid=el('div','sa-images-grid');const status=el('p','sa-images-status');status.setAttribute('role','status');
    const pick=el('button','secondary sa-images-btn','＋ Add photo');pick.type='button';
    const file=el('input');file.type='file';file.accept='image/*';file.hidden=true;
    pick.onclick=()=>file.click();
    const pasteBtn=el('button','secondary sa-images-btn sa-images-paste','📋 Paste image');pasteBtn.type='button';
    const pasteBox=el('div','sa-images-pastebox','Press and hold here, then tap Paste');pasteBox.contentEditable='true';pasteBox.setAttribute('role','textbox');pasteBox.setAttribute('aria-label','Paste an image here');pasteBox.hidden=true;
    const linkToggle=el('button','secondary sa-images-btn','＋ Paste image link');linkToggle.type='button';
    const form=el('div','sa-images-link');form.hidden=true;const input=el('input');input.type='url';input.placeholder='https://… image address';input.setAttribute('aria-label','Image address');const cap=el('input');cap.type='text';cap.placeholder='Caption or source (optional)';cap.setAttribute('aria-label','Caption or source');const save=el('button','secondary','Save image');save.type='button';form.append(input,cap,save);
    const tip=el('p','sa-images-tip','Easiest: in image search, press and hold a picture, tap “Copy,” then come back and tap “Paste image.” Nothing is saved to your Photos.');
    const actions=el('div','sa-images-actions');actions.append(pasteBtn,pick,linkToggle);
    const warning=el('div','sa-images-warning');warning.hidden=true;
    const warningText=el('p','sa-images-warning-text');
    const choose=el('button','secondary','Choose another image');choose.type='button';
    const use=el('button','secondary','Use anyway');use.type='button';
    const warningActions=el('div','sa-images-warning-actions');warningActions.append(choose,use);
    warning.append(warningText,warningActions);
    box.append(h,grid,actions,file,pasteBox,form,status,warning,tip,note);container.append(box);
    let revision=0,pending;
    function begin(){pending=null;warning.hidden=true;status.classList.remove('sa-images-live-only');return ++revision}
    function current(request){return request===revision&&box.isConnected}
    function measure(){
      const hidden=grid.hidden;
      const tile=el('figure','sa-image');tile.setAttribute('aria-hidden','true');
      const frame=el('div','sa-image-fit');
      tile.append(frame);grid.hidden=false;grid.append(tile);
      try{return frame.getBoundingClientRect()}finally{tile.remove();grid.hidden=hidden}
    }
    async function commit(photo,request){
      if(!current(request))return;
      pending=null;warning.hidden=true;status.classList.remove('sa-images-live-only');status.textContent='Saving…';
      try{
        await add({key,title,src:photo.src,caption:photo.caption,added:new Date().toISOString(),kind:photo.kind});
        if(!current(request))return;
        if(photo.kind==='link'){input.value='';cap.value='';form.hidden=true}
        pasteBox.hidden=true;status.textContent=photo.kind==='link'?'Saved. Linked images need internet to show.':'Saved on this device.';
        await render();
      }catch{if(current(request))status.textContent='Could not save that image on this device.'}
    }
    function check(photo,request){
      if(!current(request))return;
      if(place){
        const frame=measure();
        const quality=resolution(photo.w,photo.h,frame.width,frame.height,window.devicePixelRatio);
        if(quality?.low){
          pending={photo,request};
          warningText.textContent='This image may look blurry on this device. It is '+photo.w+' × '+photo.h+' pixels. For a sharp fit, choose an image of the same shape at least '+quality.width+' × '+quality.height+' pixels.';
          status.textContent=warningText.textContent;status.classList.add('sa-images-live-only');
          warning.hidden=false;choose.focus({preventScroll:true});
          return;
        }
      }
      return commit(photo,request);
    }
    use.onclick=()=>{if(pending)return commit(pending.photo,pending.request)};
    choose.onclick=()=>{
      const kind=pending?.photo.kind;begin();status.textContent='';
      if(kind==='link'){form.hidden=false;input.focus();input.select()}
      else if(kind==='pasted'){
        pasteBox.hidden=false;pasteBox.textContent='';pasteBox.focus();
        status.textContent='Copy a larger image, then paste it here.';
      }else file.click();
    };
    async function render(){let items=[];try{items=await list(key)}catch{status.textContent='This browser cannot save images here (private browsing may block storage).';return}grid.replaceChildren();for(const it of items){const fig=el('figure','sa-image');const img=el('img');img.src=it.src;img.alt=it.caption||`Your image for ${title}`;img.loading='lazy';
      let visual=img;
      if(place){
        const trigger=el('button','sa-image-fit');trigger.type='button';trigger.setAttribute('aria-label',`Open photo: ${img.alt}`);
        trigger.onclick=()=>viewer(it.src,it.caption);trigger.append(img);visual=trigger;
      }else img.onclick=()=>viewer(it.src,it.caption);
      img.onerror=()=>visual.replaceWith(el('span','sa-image-missing','Image link unavailable offline or removed'));
      const fc=el('figcaption',null,it.caption||'');const del=el('button','sa-image-remove','Remove');del.type='button';del.onclick=async()=>{if(del.dataset.armed){await remove(it.id);render()}else{del.dataset.armed='1';del.textContent='Tap again to remove';setTimeout(()=>{delete del.dataset.armed;del.textContent='Remove'},3000)}};fig.append(visual,fc,del);grid.append(fig)}grid.hidden=!items.length}
    file.onchange=()=>{const f=file.files[0];file.value='';if(f)return saveBlob(f,'photo')};
    async function saveBlob(blob,kind='pasted'){
      const request=begin();
      status.textContent='Checking the image…';
      try{
        const photo=await shrink(blob,place?2560:1400);
        return check({...photo,caption:'',kind},request);
      }catch(e){if(current(request))status.textContent=e.message||'Could not read that image.'}
    }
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
    save.onclick=async()=>{
      const request=begin(),url=input.value.trim(),caption=cap.value.trim();
      if(!/^https:\/\/\S+$/i.test(url)){
        status.textContent='Paste an image address that starts with https://';return;
      }
      status.textContent='Checking the image…';
      try{
        const test=await loadImage(url,'That address did not load as an image. Use “Copy Image Address”, not the page link.');
        return check({src:url,w:test.naturalWidth,h:test.naturalHeight,caption,kind:'link'},request);
      }catch(e){if(current(request))status.textContent=e.message}
    };
    render();return box;
  }
  return {attach};
})();
