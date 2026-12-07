/* The Focus Word · Editorial Place Atlas cards. */
(function () {
"use strict";
const books = ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah", "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos", "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah", "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation"];
const make = (tag, css, text) => {
  const n = document.createElement(tag);
  if (css) n.className = css;
  if (typeof text === 'string') n.textContent = text;
  return n;
};
const listOf = value => Array.isArray(value) ? value : [];
const validText = value => typeof value === 'string' && value.trim() !== '';
const scriptureLink = ref => {
  const match = typeof ref === 'string' && ref.match(/^([1-9]\d?)\.([1-9]\d{0,2})\.([1-9]\d{0,2})$/);
  if (!match || Number(match[1]) > books.length) return null;
  const label = books[Number(match[1]) - 1] + ' ' + match[2] + ':' + match[3];
  const link = make('a', 'atlas-article-ref', label);
  link.href = './#' + ref;
  link.setAttribute('aria-label', 'Read ' + label + ' in the King James Bible');
  return link;
};
const sourceLink = ({url, label} = {}) => {
  if (!validText(url) || !validText(label)) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    if (parsed.hostname === 'thefocusword.com' && parsed.pathname === '/' && !parsed.search) {
      const local = scriptureLink(parsed.hash.slice(1));
      if (local) { local.textContent = label; return local; }
    }
    const a = make('a', 'atlas-article-source', label);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', label + ' (online; opens in a new tab)');
    return a;
  } catch { return null; }
};
const details = (caption, content) => {
  const d = make('details', 'atlas-article-disclosure');
  const body = make('div', 'atlas-article-body');
  body.append(...content);
  d.append(make('summary', null, caption), body);
  return d;
};
const coords = (lat, lon) => {
  if (![lat, lon].every(Number.isFinite)) return '';
  const part = (n, positive, negative) => Math.abs(n).toFixed(3) + '° ' + (n < 0 ? negative : positive);
  return part(lat, 'N', 'S') + ', ' + part(lon, 'E', 'W');
};
const kmFormat = new Intl.NumberFormat('en', {maximumFractionDigits: 1});
const types = {settlement:'Settlement',town:'Settlement',city:'Settlement',village:'Settlement',region:'Region',island:'Island',river:'River',mountain:'Mountain',road:'Route',battle:'Battle site',sacred:'Sacred site'};
function nearbyBlock(nearby, place, selectNearby) {
  if (typeof selectNearby !== 'function') return null;
  const buttons = make('ul','atlas-article-nearby');
  for (const near of listOf(nearby)) {
    if (!near || !validText(near.id) || near.id === place.id || !validText(near.name) || !Number.isFinite(near.km) || near.km < 0) continue;
    const km = near.km === 0 ? 'Same mapped point' : kmFormat.format(near.km) + ' km';
    const b = make('button','atlas-article-nearby-button');
    b.type = 'button';
    b.append(make('span',null,near.name), make('span','atlas-article-distance',km));
    b.addEventListener('click', () => selectNearby(near.id));
    const li = make('li'); li.append(b); buttons.append(li);
  }
  if (!buttons.children.length) return null;
  return details('Nearby places', [buttons, make('p','atlas-article-meta','Straight-line distances between proposed locations, not travel distances.')]);
}
function render({place, article, nearby, selectNearby} = {}) {
  if (!place) return null;
  const nearbyPanel = nearbyBlock(nearby, place, selectNearby);
  if (!article && !nearbyPanel) return null;
  const wrapper = make('section', 'atlas-article');
  const id = 'atlas-article-heading';
  wrapper.setAttribute('aria-labelledby', id);
  if (!article) {
    wrapper.classList.add('atlas-article-compact');
    const title = make('h3',null,'Explore this area');
    title.id = id;
    wrapper.append(title, nearbyPanel);
    return wrapper;
  }
  const header = make('div','atlas-article-header');
  const type = types[place.type];
  const kicker = make('p','atlas-article-eyebrow',type ? 'Place profile · ' + type : 'Place profile');
  const title = make('h3',null, (place.display || place.name || 'Place') + ' in context');
  title.id = id;
  header.append(kicker,title);
  if (validText(article.overview)) header.append(make('p','atlas-article-lede',article.overview));
  wrapper.append(header);
  const scripture = [];
  const usedRefs = new Set();
  for (const group of listOf(article.sections)) {
    if (!group || !validText(group.title)) continue;
    const rows = make('ul','atlas-article-scripture');
    for (const item of listOf(group.items)) {
      if (!Array.isArray(item) || !validText(item[0])) continue;
      const li = make('li');
      li.append(make('span',null,item[0]));
      const link = scriptureLink(item[1]);
      if (link) { li.append(link); usedRefs.add(item[1]); }
      rows.append(li);
    }
    if (rows.children.length) scripture.push(make('h4',null,group.title), rows);
  }
  const additional = make('ul','atlas-article-scripture atlas-article-passage-list');
  for (const entry of listOf(place.passages)) {
    if (usedRefs.has(entry?.ref)) continue;
    const link = scriptureLink(entry?.ref);
    if (link) {
      usedRefs.add(entry.ref);
      const row = make('li'); row.append(link); additional.append(row);
    }
  }
  if (additional.children.length) {
    if (scripture.length) scripture.push(make('h4',null,'More Bible references'));
    scripture.push(additional);
  }
  if (scripture.length) wrapper.append(details('Biblical context', scripture));
  const geography = make('dl', 'atlas-article-geography');
  const coordinateLabel = coords(place.lat, place.lon);
  if (validText(place.modern)) geography.append(make('dt',null,'Proposed modern identification'), make('dd',null,place.modern));
  if (coordinateLabel) geography.append(make('dt',null,'Proposed map point'), make('dd','atlas-article-coordinates',coordinateLabel));
  const location = geography.children.length ? [geography] : [];
  if (validText(article.identification)) location.push(make('p', null, article.identification));
  const alternatives = listOf(place.alternative_sites).filter(validText);
  if (alternatives.length) location.push(make('p','atlas-article-alternatives','Other proposed locations: ' + alternatives.join('; ') + '.'));
  if (location.length) wrapper.append(details('Location & identification', location));
  const finds = make('ul','atlas-article-finds');
  for (const item of listOf(article.archaeology)) {
    if (!item || !validText(item.description)) continue;
    const link = sourceLink(item);
    if (!link) continue;
    const li = make('li');
    li.append(make('p',null,item.description), link);
    finds.append(li);
  }
  if (nearbyPanel) wrapper.append(nearbyPanel);
  if (finds.children.length) wrapper.append(details('Archaeology', [finds]));
  const citations = make('ul','atlas-article-sources');
  const seen = new Set();
  for (const item of [...listOf(article.sources), ...listOf(article.archaeology)]) {
    if (!item || seen.has(item.url)) continue;
    const link = sourceLink(item);
    if (!link) continue;
    seen.add(item.url);
    const li = make('li'); li.append(link); citations.append(li);
  }
  if (citations.children.length) {
    wrapper.append(details('Sources', [make('p','atlas-article-meta','External links require internet.'),citations]));
  }
  return wrapper;
}
window.AtlasArticle = {render};
}());
