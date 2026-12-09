/* Original open-Bible loading mark. It never delays navigation or blocks input. */
(()=>{
 const doc=document, root=doc.documentElement;
 const library=/(^|\/)reference\.html$/.test(location.pathname);
 if(library?root.dataset.libraryReady==='1':doc.readyState==='complete')return;
 let host,finished=false;
 const readyEvent=library?'focus-library-ready':'load';
 const finish=()=>{
  if(finished)return;
  finished=true;clearTimeout(showTimer);clearTimeout(safetyTimer);
  window.removeEventListener(readyEvent,finish);
  window.removeEventListener('pagehide',finish);
  host?.remove();
 };
 const show=()=>{
  if(finished)return;
  if(library?root.dataset.libraryReady==='1':doc.readyState==='complete'){finish();return}
  host=doc.createElement('div');host.id='focus-page-loading';
  const shadow=host.attachShadow({mode:'open'});
  shadow.innerHTML=`<style>
    :host{all:initial;position:fixed;inset:0;z-index:2147481000;display:grid;place-items:center;pointer-events:none;color-scheme:dark;background:radial-gradient(ellipse at 50% 46%,#2b2114f5 0%,#131314ed 45%,#090d14e8 100%);animation:appear .18s ease-out both}
    .seal{text-align:center;color:#fff0cc;padding:20px 12px 22px;width:min(83vw,320px);display:grid;justify-items:center}
    svg{display:block;width:min(56vw,206px);height:auto;overflow:visible;margin-bottom:13px}
    .halo{transform-origin:50% 46%;animation:breathe 2.6s ease-in-out infinite alternate}
    .leaf{transform-origin:50% 71%;animation:leaf 1.9s ease-in-out infinite}
    strong{font:600 clamp(17px,4.7vw,23px)/1.25 Georgia,serif;letter-spacing:.07em;text-shadow:0 1px 10px #b77a3c}
    p{font:600 11px/1.4 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;margin:9px 0 0;color:#e0be87}
    @keyframes appear{from{opacity:0}to{opacity:1}}
    @keyframes breathe{from{opacity:.63;transform:scale(.96)}to{opacity:1;transform:scale(1.035)}}
    @keyframes leaf{0%,100%{opacity:.18;transform:scaleX(.62)}50%{opacity:.72;transform:scaleX(1)}}
    @media(prefers-reduced-motion:reduce){:host,.halo,.leaf{animation:none!important}}
  </style><div class="seal" role="status" aria-live="polite" aria-atomic="true">
    <svg viewBox="0 0 220 154" aria-hidden="true" focusable="false">
     <defs><radialGradient id="light"><stop stop-color="#ffedb7" stop-opacity=".58"/><stop offset=".48" stop-color="#d79543" stop-opacity=".23"/><stop offset="1" stop-color="#bb6e2e" stop-opacity="0"/></radialGradient><linearGradient id="paper" x2=".2" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff2cf"/><stop offset="1" stop-color="#c5985a"/></linearGradient><linearGradient id="gilt"><stop stop-color="#7d4a2c"/><stop offset=".5" stop-color="#ffdd96"/><stop offset="1" stop-color="#a46535"/></linearGradient></defs>
     <g class="halo"><ellipse cx="110" cy="69" rx="99" ry="76" fill="url(#light)"/><circle cx="110" cy="65" r="61" fill="none" stroke="#d1a268" stroke-opacity=".35"/><circle cx="110" cy="65" r="66" fill="none" stroke="#e5b678" stroke-opacity=".16" stroke-dasharray="1 4"/><path d="M110 24v44m-19-28h38" stroke="#fff0c8" stroke-width="2" stroke-linecap="round"/><path d="M60 40h12m-6-6v12m86 8h10m-5-5v10m-27-37h8m-4-4v8" stroke="#eed09a" stroke-opacity=".67" stroke-linecap="round"/></g>
     <path d="M20 106c30-9 61-8 90 11 29-19 60-20 90-11l-4 20c-38-3-58 2-86 12-28-10-48-15-86-12z" fill="#42251c" stroke="url(#gilt)" stroke-width="1.6"/>
     <path d="M28 101c31-12 58-7 82 10 24-17 51-22 82-10l-3 21c-32-4-54 4-79 12-25-8-47-16-79-12z" fill="#967047" stroke="#cfac71" stroke-width="1.2"/>
     <path d="M28 94c31-13 57-10 82 10 25-20 51-23 82-10l-4 23c-32-4-55 3-78 14-23-11-46-18-78-14z" fill="url(#paper)" stroke="#ffe2a9" stroke-width="1.3"/>
     <path d="M110 104v27m-67-29c20-5 39-2 55 8m-55-2c21-4 39 0 55 8m79-14c-20-5-39-2-55 8m55-2c-21-4-39 0-55 8" fill="none" stroke="#85582f" stroke-opacity=".7" stroke-linecap="round"/>
     <path class="leaf" d="M110 104c17-16 34-24 55-25-19 6-37 16-55 34z" fill="#fff7dc"/>
     <path d="m108 130-1 15 6-3 6 3-3-16" fill="#ad583d" stroke="#e0a179" stroke-width=".7"/>
    </svg><strong>Jesus • God • The Bible</strong><p>Loading page</p>
  </div>`;
  (doc.body||root).append(host);
 };
 const showTimer=setTimeout(show,180),safetyTimer=setTimeout(finish,5500);
 window.addEventListener(readyEvent,finish,{once:true});
 window.addEventListener('pagehide',finish,{once:true});
})();
