/* The Focus Word light/dark theme.
   Loaded in <head> before the page paints so there is no flash.
   Follows the phone/computer setting until the visitor picks one with the switch;
   the choice is saved as scripture-atlas-theme ("light" or "dark") and used on every page. */
(function(){
  var KEY='scripture-atlas-theme', root=document.documentElement;
  var mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
  function saved(){try{var v=localStorage.getItem(KEY);return v==='light'||v==='dark'?v:null}catch(e){return null}}
  function current(){return saved()||(mq&&mq.matches?'dark':'light')}
  var last=null;
  function apply(t){
    var changed=last!==null&&last!==t;last=t;
    root.setAttribute('data-theme',t);
    var m=document.querySelector('meta[name=theme-color]');
    if(m&&!m.dataset.light){m.dataset.light=m.content}
    if(m)m.content=t==='dark'?'#0f1418':m.dataset.light;
    var b=document.querySelectorAll('.theme-toggle');
    for(var i=0;i<b.length;i++){
      b[i].setAttribute('aria-pressed',t==='dark'?'true':'false');
      b[i].setAttribute('aria-label',t==='dark'?'Switch to light mode':'Switch to dark mode');
      b[i].title=b[i].getAttribute('aria-label');
      var ic=b[i].querySelector('.theme-icon');if(ic)ic.textContent=t==='dark'?'☀':'☾';
    }
    if(changed)try{window.dispatchEvent(new CustomEvent('themechange',{detail:t}))}catch(e){}
  }
  apply(current());
  if(mq){var f=function(){if(!saved())apply(current())};mq.addEventListener?mq.addEventListener('change',f):mq.addListener&&mq.addListener(f)}
  window.addEventListener('storage',function(e){if(e.key===KEY)apply(current())});
  window.FocusTheme={get:current,set:function(t){try{localStorage.setItem(KEY,t)}catch(e){}apply(t)},
    toggle:function(){this.set(current()==='dark'?'light':'dark')}};
  function button(cls){
    var b=document.createElement('button');b.type='button';b.className='theme-toggle'+(cls?' '+cls:'');
    b.innerHTML='<span class="theme-icon" aria-hidden="true"></span>';
    b.addEventListener('click',function(){window.FocusTheme.toggle()});return b;
  }
  function mount(){
    /* A page can mark its own spot with data-theme-slot; otherwise the switch goes at the end of the top menu. */
    var slots=document.querySelectorAll('[data-theme-slot]');
    for(var i=0;i<slots.length;i++)if(!slots[i].querySelector('.theme-toggle'))slots[i].appendChild(button(slots[i].getAttribute('data-theme-slot')));
    var head=document.querySelector('.masthead'),nav=document.querySelector('.topnav');
    if(!slots.length&&head&&!head.querySelector('.theme-toggle')){
      var menu=head.querySelector('#menu');head.insertBefore(button('in-head'),menu||null);
    }else if(!slots.length&&nav&&!nav.querySelector('.theme-toggle'))nav.appendChild(button('in-nav'));
    apply(current());
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();

/* Shared loading mark for pages using the site theme. */
(function(){
  const base=document.currentScript?.src;
  if(!base)return;
  const loader=document.createElement('script');
  loader.async=true;
  loader.src=new URL('page-loading.js?v=1',base).href;
  document.head.append(loader);
})();
