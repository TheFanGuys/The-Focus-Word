'use strict';

(() => {
  const get = id => document.getElementById(id);
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const localNum = num => num.toLocaleString('en-US');
  const labelCount = (n, term) => localNum(n) + ' ' + term + (n === 1 ? '' : 's');
  const normalize = text => String(text ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en-US').replace(/[^a-z0-9]+/g, ' ').trim();
  const sourceBase = 'https://www.openbible.info/geo/ancient/';
  const step = 24;
  const q = get('gaz-query');
  const types = get('gaz-type');
  const only = get('gaz-atlas-only');
  const results = get('gaz-results');
  const status = get('gaz-status');
  const more = get('gaz-more');
  let matches = [];
  let rendered = 0;
  let rows = [];
  let books = [];

  function link(label, href, cls = '') {
    const a = make('a', label, cls);
    a.href = href;
    return a;
  }
  function refLink(ref) {
    const [book, chap, verse] = ref.split('.').map(Number);
    return link((books[book - 1] || 'Bible') + ' ' + chap + ':' + verse, './#' + ref);
  }
  function pointText(point) {
    const f = (n, pos, neg) => Math.abs(n).toFixed(4) + '° ' + (n < 0 ? neg : pos);
    return f(point[0], 'N', 'S') + ', ' + f(point[1], 'E', 'W');
  }
  function card(p) {
    const li = make('li');
    li.dataset.placeId = p.id;
    const top = make('div', '', 'gaz-hit-top');
    top.append(make('h2', p.display || p.name), make('span', p.type, 'gaz-tag'));
    li.append(top);
    if (p.display && p.display !== p.name) li.append(make('p', 'Index entry: ' + p.name, 'gaz-names'));
    if (p.site) li.append(make('p', 'Proposed identification: ' + p.site));
    li.append(make('p', p.point ? 'Proposed point: ' + pointText(p.point) : 'No proposed point in the catalog.'));
    if (Number(p.candidates) > 1) {
      li.append(make('p', labelCount(p.candidates, 'candidate location') + ' in the source.', 'gaz-names'));
    }
    const actions = make('div', '', 'gaz-actions');
    if (p.atlas) actions.append(link('Open Place Atlas card', 'atlas.html#' + encodeURIComponent(p.id), 'gaz-card-view'));
    actions.append(link('OpenBible source', sourceBase + encodeURIComponent(p.id) + '/' + encodeURIComponent(p.slug), 'gaz-card-view'));
    li.append(actions);
    if (p.refs.length) {
      const details = make('details', '', 'gaz-refs');
      const summary = make('summary', labelCount(p.refs.length, 'KJV reference'));
      details.append(summary);
      details.addEventListener('toggle', () => {
        if (!details.open || details.children.length > 1) return;
        const ls = make('div', '', 'gaz-ref-list');
        for (const ref of p.refs) ls.append(refLink(ref));
        details.append(ls);
      });
      li.append(details);
    }
    return li;
  }
  function showPage(focusFirst = false) {
    const next = matches.slice(rendered, rendered + step);
    const first = next[0]?.id;
    const fragment = document.createDocumentFragment();
    for (const p of next) fragment.append(card(p));
    results.append(fragment);
    rendered += next.length;
    more.hidden = matches.length <= rendered;
    status.textContent = matches.length ? 'Showing ' + localNum(rendered) + ' of ' + labelCount(matches.length, 'place') + '.'
      : 'No matching places. Try a different name or clear the filters.';
    if (focusFirst && first) {
      const h = results.querySelector('[data-place-id="' + first + '"] h2');
      if (h) { h.tabIndex = -1; h.focus(); }
    }
  }
  function filter() {
    const query = normalize(q.value);
    const tokens = query.split(/ +/).filter(Boolean);
    matches = rows.filter(p => (!only.checked || p.atlas) && (!types.value || types.value === p.type) &&
      tokens.every(token => p.search.includes(token)));
    if (query) {
      const rank = p => p.title === query ? 0 : p.title.startsWith(query) ? 1 : p.siteTerm.startsWith(query) ? 2 : 3;
      matches.sort((a, b) => rank(a) - rank(b));
    }
    results.replaceChildren();
    rendered = 0;
    showPage();
  }
  async function load() {
    try {
      const r = await fetch('data/atlas-index.json?v=1');
      if (!r.ok) throw new Error('Place index not available');
      const payload = await r.json();
      books = payload.books;
      rows = payload.places.map(p => ({
        ...p, title: normalize(p.name), siteTerm: normalize(p.site),
        search: normalize([p.name, p.display, p.site, p.type].filter(Boolean).join(' '))
      }));
      get('gaz-total').textContent = labelCount(rows.length, 'indexed place');
      get('gaz-atlas-count').textContent = labelCount(rows.filter(p => p.atlas).length, 'Place Atlas card');
      for (const t of [...new Set(rows.map(p => p.type))].sort()) {
        const opt = make('option', t.charAt(0).toUpperCase() + t.slice(1));
        opt.value = t;
        types.append(opt);
      }
      get('gaz-filters').hidden = false;
      filter();
    } catch (e) {
      get('gaz-total').textContent = 'Place index unavailable';
      status.textContent = 'The place file could not be loaded. Try again while connected, or open the Place Atlas map.';
    }
  }
  q.addEventListener('input', filter);
  only.addEventListener('change', filter);
  types.addEventListener('change', filter);
  more.addEventListener('click', () => showPage(true));
  get('gaz-filters').addEventListener('submit', e => { e.preventDefault(); filter(); });
  load();
})();
