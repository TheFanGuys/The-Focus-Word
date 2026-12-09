(() => {
  'use strict';
  const $ = id => document.getElementById('classic-' + id);
  const sourceNames = {easton:'Easton (1897)', isbe:'ISBE (1915)'};
  const moduleNames = {easton:'Easton', isbe:'ISBE'};
  const state = { rows:[], byId:new Map(), results:[], limit:30, current:'', seq:0 };
  const packs = new Map();
  const key = s => s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
  const exact = s => key(s).replaceAll(' ','');
  const count = new Intl.NumberFormat();
  const path = 'data/classics/';
  function getPack(name) {
    if (!packs.has(name)) packs.set(name, fetch(path + name).then(async r => {
      if (!r.ok) throw new Error('Reference unavailable');
      const buffer = new Uint8Array(await r.arrayBuffer());
      if (buffer[0] !== 31 || buffer[1] !== 139) return JSON.parse(new TextDecoder().decode(buffer));
      const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
      return new Response(stream).json();
    }).catch(err => { packs.delete(name); throw err; }));
    return packs.get(name);
  }
  function linkParams(id) {
    const p = new URLSearchParams();
    if ($('query').value.trim()) p.set('q',$('query').value.trim());
    if ($('source').value !== 'all') p.set('source',$('source').value);
    if (id) p.set('entry',id);
    return 'classics.html' + (p.size ? '?' + p : '');
  }
  function currentUrl(push) { history[push ? 'pushState' : 'replaceState'](null,'',linkParams(state.current)); }
  function resultLink(row, showSource) {
    const node = document.createElement('a'); node.href = linkParams(row.id);
    const label = document.createElement('span'); label.textContent = row.title; node.append(label);
    if (showSource) {
      const short = document.createElement('small'); short.textContent = sourceNames[row.source]; node.append(short);
      if (row.id === state.current) node.setAttribute('aria-current','true');
    }
    node.addEventListener('click',e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (row.id !== state.current) { state.current = row.id; currentUrl(true); }
      renderResults();
      open(row,true);
    });
    return node;
  }
  function renderResults() {
    const fragment = document.createDocumentFragment();
    for (const row of state.results.slice(0,state.limit)) {
      const li = document.createElement('li'); li.append(resultLink(row,true)); fragment.append(li);
    }
    const list = $('results'), y = list.scrollTop;
    list.replaceChildren(fragment); list.scrollTop = y;
    $('more').hidden = state.results.length <= state.limit;
  }
  function browse() {
    const q = key($('query').value), joined = exact(q), terms = q.split(' ');
    const source = $('source').value;
    const scored = [];
    for (const row of state.rows) {
      if (source !== 'all' && source !== row.source) continue;
      if (!q) scored.push([row,0]);
      else if (row.joined === joined) scored.push([row,4]);
      else if (row.key.startsWith(q) || row.joined.startsWith(joined)) scored.push([row,3]);
      else if (terms.every(t => row.terms.some(w => w.startsWith(t)))) scored.push([row,2]);
      else if (row.key.includes(q)) scored.push([row,1]);
    }
    scored.sort((a,b) => b[1]-a[1] || a[0].title.localeCompare(b[0].title) || a[0].source.localeCompare(b[0].source));
    state.results = scored.map(x=>x[0]); state.limit = 30; $('results').scrollTop = 0;
    $('status').textContent = !scored.length ? 'No titles found. Try a shorter spelling.' :
      count.format(scored.length) + (q ? (scored.length === 1 ? ' matching title' : ' matching titles') : ' titles to browse');
    renderResults();
  }
  async function open(row, moveFocus) {
    const seq = ++state.seq, heading = $('title');
    heading.textContent = row?.title || 'Open an entry';
    $('edition').textContent = row ? sourceNames[row.source] : 'Reading desk';
    $('body').replaceChildren(); $('see-also').replaceChildren(); $('compare').replaceChildren(); $('compare').hidden = true; $('credit-link').hidden = true;
    $('read-status').textContent = row ? 'Opening article…' : 'Choose a matching title to read its article here.';
    if (!row) return;
    if (moveFocus) { heading.focus({preventScroll:true}); $('reading').scrollIntoView({block:'start'}); }
    try {
      const pack = await getPack(row.pack);
      if (seq !== state.seq) return;
      const [paras, links] = pack[row.id];
      const fragment = document.createDocumentFragment();
      for (const line of paras) { const p = document.createElement('p'); p.textContent = line; fragment.append(p); }
      $('body').append(fragment);
      const related = links.map(id => state.byId.get(id)).filter(Boolean);
      const other = state.rows.filter(r => r.joined === row.joined && r.source !== row.source);
      for (const alternate of other) {
        const a = resultLink(alternate,false);
        a.textContent = 'Read this title in ' + sourceNames[alternate.source] + ' →';
        $('compare').append(a); $('compare').hidden = false;
      }
      for (const [name, rows] of [['See also',related]]) if (rows.length) {
        const h = document.createElement('h3'); h.textContent = name;
        const list = document.createElement('ul');
        for (const row of rows) { const li = document.createElement('li'); li.append(resultLink(row,false)); list.append(li); }
        $('see-also').append(h,list);
      }
      const credit = $('credit-link'); credit.textContent = 'Source: ' + sourceNames[row.source] + ' · CrossWire';
      credit.href = 'https://crosswire.org/sword/modules/ModInfo.jsp?modName=' + moduleNames[row.source];
      credit.hidden = false; $('read-status').textContent = '';
    } catch {
      if (seq !== state.seq) return;
      $('read-status').textContent = 'Couldn’t load this article. Check your connection or try again.';
      const retry = document.createElement('button'); retry.type = 'button'; retry.textContent = 'Retry article';
      retry.addEventListener('click',()=>open(row,false),{once:true}); $('body').append(retry);
    }
  }
  function fromUrl() {
    const p = new URLSearchParams(location.search);
    $('query').value = (p.get('q') || '').slice(0,100);
    const source = p.get('source');
    $('source').value = Object.hasOwn(sourceNames,source) ? source : 'all';
    state.current = state.byId.has(p.get('entry')) ? p.get('entry') : '';
    browse(); open(state.byId.get(state.current),Boolean(state.current));
  }
  $('query').addEventListener('input',()=>{browse();currentUrl(false);});
  $('source').addEventListener('change',()=>{browse();currentUrl(false);});
  $('search').addEventListener('submit',e=>{e.preventDefault();$('results').querySelector('a')?.focus();});
  $('more').addEventListener('click',()=>{const old=state.limit;state.limit+=30;renderResults();$('results').children[old]?.firstElementChild?.focus();});
  async function init(){
    $('retry').hidden = true; $('status').textContent = 'Loading the title index…';
    try {
      const index = await getPack('headings.json.gz');
      state.rows = Object.entries(index).flatMap(([source,rows])=>rows.map(([id,title,pack])=>{
        const normalized=key(title);
        return {id,title,pack,source,key:normalized,joined:exact(title),terms:normalized.split(' ')};
      }));
      state.byId = new Map(state.rows.map(r=>[r.id,r]));
      $('query').disabled = $('source').disabled = false;
      fromUrl();
    } catch { $('status').textContent = 'Couldn’t load the title index.'; $('retry').hidden = false; }
  }
  for (const suggestion of document.querySelectorAll('.classic-suggestions a')) {
    suggestion.addEventListener('click',e=>{
      if ($('query').disabled || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button) return;
      e.preventDefault(); $('query').value = new URL(suggestion.href).searchParams.get('q');
      browse(); currentUrl(true); $('query').focus({preventScroll:true});
    });
  }
  $('retry').addEventListener('click',init);
  addEventListener('popstate',()=>{if(state.rows.length)fromUrl();});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
  init();
})();
