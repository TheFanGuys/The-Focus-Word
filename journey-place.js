/* City and place details for Bible Journeys. */
(() => {
  'use strict';
  const books = {Gen:'Genesis',Exod:'Exodus',Lev:'Leviticus',Num:'Numbers',Deut:'Deuteronomy',Josh:'Joshua',Judg:'Judges',Ruth:'Ruth','1Sam':'1 Samuel','2Sam':'2 Samuel','1Kgs':'1 Kings','2Kgs':'2 Kings','1Chr':'1 Chronicles','2Chr':'2 Chronicles',Ezra:'Ezra',Neh:'Nehemiah',Esth:'Esther',Job:'Job',Ps:'Psalms',Prov:'Proverbs',Eccl:'Ecclesiastes',Song:'Song of Solomon',Isa:'Isaiah',Jer:'Jeremiah',Lam:'Lamentations',Ezek:'Ezekiel',Dan:'Daniel',Hos:'Hosea',Joel:'Joel',Amos:'Amos',Obad:'Obadiah',Jonah:'Jonah',Mic:'Micah',Nah:'Nahum',Hab:'Habakkuk',Zeph:'Zephaniah',Hag:'Haggai',Zech:'Zechariah',Mal:'Malachi',Matt:'Matthew',Mark:'Mark',Luke:'Luke',John:'John',Acts:'Acts',Rom:'Romans','1Cor':'1 Corinthians','2Cor':'2 Corinthians',Gal:'Galatians',Eph:'Ephesians',Phil:'Philippians',Col:'Colossians','1Thess':'1 Thessalonians','2Thess':'2 Thessalonians','1Tim':'1 Timothy','2Tim':'2 Timothy',Titus:'Titus',Phlm:'Philemon',Heb:'Hebrews',Jas:'James','1Pet':'1 Peter','2Pet':'2 Peter','1John':'1 John','2John':'2 John','3John':'3 John',Jude:'Jude',Rev:'Revelation'};
  const bookKeys = Object.keys(books);
  const guides = {
    a15257a: ['Walk Jerusalem', 'jerusalem-walk.html', 'jerusalem-ad30.webp'],
    a217d18: ['Enter Babylon', 'babylon-walk.html', 'babylon-c575bc.webp'],
    af2161c: ['Explore Capernaum', 'capernaum-walk.html', 'capernaum-ad30.webp']
  };
  let dialog, title, body, opener, version = 0, data;
  const fetchData = path => fetch(path).then(res => res.ok ? res.json() : null).catch(() => null);
  function getData() {
    return data ||= Promise.all([
      fetchData('data/atlas-places.json?v=36'),
      fetchData('data/atlas-articles.json?v=3'),
      fetchData('data/atlas-evidence.json')
    ]).then(([places, articles, evidence]) => ({
      places: new Map((places?.places || []).map(place => [place.id, place])),
      articles: articles?.cards || {},
      nearby: articles?.nearby || {},
      evidence: evidence?.cards || {}
    }));
  }
  function create(tag, content, cls) {
    const el = document.createElement(tag);
    if (content) el.textContent = content;
    if (cls) el.className = cls;
    return el;
  }
  function link(label, href) {
    if (!label || !href) return null;
    let url;
    try { url = new URL(href, location.href); } catch { return null; }
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (url.hostname === 'thefocusword.com' && url.pathname === '/' && !url.search && /^#\d+\.\d+\.\d+$/.test(url.hash)) {
      href = './' + url.hash;
      url = new URL(href, location.href);
    }
    const el = create('a', label);
    el.href = href;
    if (url.origin !== location.origin) {
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
    return el;
  }
  function verse(ref, label) {
    if (!ref) return null;
    const [key, chapter, number] = String(ref).split('.');
    if (!/^\d+$/.test(chapter) || !/^\d+$/.test(number)) return null;
    const book = /^\d+$/.test(key) ? Number(key) : bookKeys.indexOf(key) + 1;
    if (!bookKeys[book - 1]) return null;
    return link(label || `${books[bookKeys[book - 1]]} ${chapter}:${number}`, `./#${book}.${chapter}.${number}`);
  }
  function section(title, content) {
    const nodes = content.filter(Boolean);
    if (!nodes.length) return;
    const el = create('section');
    el.append(create('h3', title), ...nodes);
    body.append(el);
  }
  function list(items) {
    const children = items.filter(Boolean);
    if (!children.length) return null;
    const parent = create('ul');
    children.forEach(child => {
      const li = create('li');
      li.append(child);
      parent.append(li);
    });
    return parent;
  }
  function render({place, stops}, datasets) {
    const record = datasets?.places.get(place.id);
    const article = datasets?.articles[place.id];
    const evidence = datasets?.evidence[place.id];
    const guide = guides[place.id];
    const current = body.contains(document.activeElement) ? document.activeElement.getAttribute('href') : null;
    const scroll = body.scrollTop;
    title.textContent = record?.display || record?.name || place.n;
    body.replaceChildren();
    const geo = record?.modern || place.d;
    const alternate = record?.alternative_sites || [];
    const proposed = alternate.length || place.alt > 1;
    const kind = record?.type || place.t;
    const type = kind ? kind.replace(/[-_]/g, ' ').replace(/^./, s => s.toUpperCase()) : '';
    const coords = [place.lat, place.lon].every(Number.isFinite) ? [place.lat.toFixed(4), place.lon.toFixed(4)].join(', ') : '';
    const meta = [
      type, geo && geo !== title.textContent ? (proposed ? 'Proposed modern site: ' : 'Modern location: ') + geo : '', coords
    ].filter(Boolean);
    if (meta.length) body.append(create('p', meta.join(' · '), 'journey-place-meta'));
    if (guide) {
      const hero = create('img', null, 'journey-place-image');
      hero.src = 'images/atlas/cities/' + guide[2];
      hero.alt = '';
      hero.width = 1536;
      hero.height = 1024;
      hero.addEventListener('error', () => hero.closest('figure')?.remove(), {once: true});
      const figure = create('figure', null, 'journey-place-figure');
      figure.append(hero, create('figcaption', 'Historical illustration'));
      body.append(figure);
    }
    const quick = [
      guide && link(guide[0], guide[1]),
      record ? link('Open in Place Atlas', 'atlas.html#' + encodeURIComponent(place.id)) : link('Explore the Place Index', 'atlas-index.html')
    ].filter(Boolean);
    const actions = create('div', null, 'journey-place-actions');
    actions.append(...quick);
    body.append(actions);
    const overview = article?.overview || evidence?.setting || record?.context;
    if (overview) section('Why it matters', [create('p', overview)]);
    for (const group of article?.sections || []) {
      const items = (group.items || []).map(([text, ref]) => {
        const verseLink = verse(ref);
        const row = create('span', text);
        if (verseLink) row.append(' ', verseLink);
        return row;
      });
      section(group.title, [list(items)]);
    }
    const identification = article?.identification || evidence?.identification;
    section('Location and identification', [
      identification && create('p', identification),
      alternate.length ? create('p', 'Other proposed sites: ' + alternate.join('; ') + '.') : null
    ]);
    const archaeology = (article?.archaeology || []).map(({description, label, url}) => {
      const row = create('div');
      const source = link(label, url);
      if (description) row.append(create('p', description));
      if (source) row.append(source);
      return row;
    });
    section('Archaeology', [list(archaeology)]);
    const refs = [
      ...(evidence?.evidence || []).map(({ref, label}) => verse(ref, label)),
      ...(record?.passages || []).map(({ref, label}) => verse(ref, label)),
      ...(place.v || []).map(ref => verse(ref))
    ];
    const seen = new Set();
    const verses = refs.filter(ref => {
      if (!ref || seen.has(ref.href)) return false;
      seen.add(ref.href);
      return true;
    });
    if (verses.length > 12) {
      const more = create('details');
      more.append(create('summary', `Show all ${verses.length} linked verses`), list(verses.slice(12)));
      section('Read in Scripture', [list(verses.slice(0, 12)), more]);
    } else section('Read in Scripture', [list(verses)]);
    const nearby = (datasets?.nearby[place.id] || []).map(({name, id, km}) =>
      link(name + ' · ' + (km === 0 ? 'same mapped point' : new Intl.NumberFormat('en', {maximumFractionDigits: 1}).format(km) + ' km straight line'), 'atlas.html#' + encodeURIComponent(id))
    );
    section('Nearby places', [list(nearby)]);
    section('Journey stops', [list((stops || []).map(stop => link(stop.title, stop.href)))]);
    const sources = (article?.sources || []).map(({label, url}) => link(label, url));
    if (!sources.length) sources.push(link('OpenBible Bible Geocoding', 'https://www.openbible.info/geo/'));
    section('Sources · online', [list(sources)]);
    const search = encodeURIComponent(title.textContent + ' biblical place');
    section('Explore online', [list([
      link('Search the web', 'https://duckduckgo.com/?q=' + search),
      link('Search images', 'https://duckduckgo.com/?iax=images&ia=images&q=' + search)
    ])]);
    body.scrollTop = scroll;
    if (current) Array.from(body.querySelectorAll('a')).find(el => el.getAttribute('href') === current)?.focus({preventScroll:true});
  }
  function makeDialog() {
    dialog = create('dialog', null, 'journey-place-dialog');
    dialog.setAttribute('aria-labelledby', 'journey-place-title');
    const header = create('header');
    const heading = create('div');
    heading.append(create('p', 'JOURNEY PLACE', 'journey-place-kicker'));
    title = create('h2');
    title.id = 'journey-place-title';
    heading.append(title);
    const close = create('button', '×', 'journey-place-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close place card');
    close.setAttribute('autofocus', '');
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', evt => {
      if (evt.target === dialog && evt.detail > 0) {
        const bounds = dialog.getBoundingClientRect();
        if (evt.clientX < bounds.left || evt.clientX > bounds.right || evt.clientY < bounds.top || evt.clientY > bounds.bottom) dialog.close();
      }
    });
    dialog.addEventListener('close', () => {
      if (!dialog.open) opener?.focus({preventScroll: true});
    });
    header.append(heading, close);
    body = create('div', null, 'journey-place-body');
    dialog.append(header, body);
    document.body.append(dialog);
  }
  window.JourneyPlace = {
    open(request) {
      if (!request?.place?.id || !request.place.n) return;
      if (!dialog) makeDialog();
      if (!dialog.open) opener = document.activeElement;
      const token = ++version;
      body.scrollTop = 0;
      render(request);
      if (!dialog.open) dialog.showModal();
      getData().then(datasets => {
        if (token === version && dialog.open) render(request, datasets);
      });
    },
    close() { if (dialog?.open) dialog.close(); }
  };
})();
