/* Scripture Gathers: decorative motion only while a page is really loading. */
(()=>{
 const doc=document, root=doc.documentElement;
 const library=/(^|\/)reference\.html$/.test(location.pathname);
 const isReady=()=>library?root.dataset.libraryReady==='1':doc.readyState==='complete';
 if(isReady())return;
 const base=doc.currentScript?.src||location.href;
 const asset=name=>new URL('landing/art/'+name,base).href;
 const readyEvent=library?'focus-library-ready':'load';
 let host,video,finished=false;
 const finish=()=>{
  if(finished)return;
  finished=true;
  clearTimeout(showTimer);clearTimeout(safetyTimer);
  window.removeEventListener(readyEvent,finish);
  window.removeEventListener('pagehide',finish);
  if(video){video.pause();video.removeAttribute('src');video.load()}
  host?.remove();
 };
 const show=()=>{
  if(finished)return;
  if(isReady()){finish();return}
  host=doc.createElement('div');host.id='focus-page-loading';
  const shadow=host.attachShadow({mode:'open'});
  shadow.innerHTML=`<style>
   :host{all:initial;position:fixed;inset:0;z-index:2147481000;display:grid;place-items:center;pointer-events:none;color-scheme:dark;background:#050608;animation:enter .18s ease-out both}
   .seal{display:grid;justify-items:center;gap:.85rem;text-align:center;color:#e6c9a1}
   .art{position:relative;width:min(92vw,420px,60vh);aspect-ratio:3/4;max-height:80vh;mask-image:radial-gradient(ellipse at center,#000 54%,transparent 84%)}
   .art img,.art video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
   .art video:not(.playing),[hidden]{visibility:hidden}
   .label{font:600 12px/1.3 Georgia,serif;letter-spacing:.24em;text-transform:uppercase;margin:.1rem 0 0}
   @keyframes enter{from{opacity:0}to{opacity:1}}
   @media(prefers-reduced-motion:reduce){:host{animation:none}}
  </style><div class="seal" role="status" aria-live="polite"><div class="art" aria-hidden="true"></div><p class="label">Loading page</p></div>`;
  const art=shadow.querySelector('.art');
  const still=()=>{if(finished||art.querySelector('img'))return;
   const img=doc.createElement('img');img.alt='';img.src=asset('scripture-gathers-still.webp');art.prepend(img);
  };
  (doc.body||root).append(host);
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.onLine===false||navigator.connection?.saveData){still();return}
  video=doc.createElement('video');
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.autoplay=true;
  video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('aria-hidden','true');
  video.addEventListener('playing',()=>{if(!finished)video.classList.add('playing')},{once:true});
  video.addEventListener('error',still,{once:true});
  art.append(video);
  video.src=asset('scripture-gathers.mp4');
  video.play()?.catch(still);
 };
 const showTimer=setTimeout(show,240),safetyTimer=setTimeout(finish,8000);
 window.addEventListener(readyEvent,finish,{once:true});
 window.addEventListener('pagehide',finish,{once:true});
})();
