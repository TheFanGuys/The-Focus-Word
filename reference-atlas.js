/* Reuse the Place Atlas profile inside a Library entry with a known map match. */
(() => {
  'use strict';
  let placesRequest, articlesRequest;
  function json(path) {
    return fetch(path).then(r => {
      if (!r.ok) throw new Error('Atlas data unavailable');
      return r.json();
    });
  }
  function places() {
    return placesRequest ||= json('data/atlas-places.json?v=36')
      .then(data => data.places || [])
      .catch(err => { placesRequest = null; throw err; });
  }
  function articles() {
    return articlesRequest ||= json('data/atlas-articles.json?v=3')
      .catch(err => { articlesRequest = null; throw err; });
  }
  const nameKey = s => String(s || '').normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/\s+\d+$/, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '');
  function match(entry, available) {
    if (entry.category !== 'Place') return null;
    // An editorial ID is authoritative even where two places have the same name.
    const exact = entry.atlasId || entry.id?.match(/^(?:atlas|place)-(a[0-9a-f]+)$/i)?.[1];
    if (exact) return available.find(p => p.id === exact) || null;
    const name = nameKey(entry.title);
    if (!name) return null;
    const refs = new Set([...(entry.refs || []), ...(entry.evidence || []).map(e => e.ref)].filter(Boolean));
    const candidates = available.filter(place => (nameKey(place.name) === name || nameKey(place.display) === name)
      && (refs.has(place.ref) || (place.passages || []).some(p => refs.has(p.ref))));
    // A shared spelling with conflicting verse evidence must not open a guessed pin.
    return candidates.length === 1 ? candidates[0] : null;
  }
  const mapUrl = id => 'atlas.html#' + encodeURIComponent(id);
  async function render(entry) {
    if (entry.category !== 'Place') return null;
    try {
      const place = match(entry, await places());
      if (!place) return null;
      const map = document.createElement('a');
      map.href = mapUrl(place.id);
      map.textContent = 'Open this place on the map →';
      const label = document.createElement('strong');
      label.textContent = 'Place Atlas';
      const shelf = document.createElement('div');
      shelf.className = 'reference-atlas-links';
      shelf.append(label, map);
      let profile = null;
      if (window.AtlasArticle) {
        try {
          const data = await articles();
          profile = window.AtlasArticle.render({
            place, article: data.cards?.[place.id], nearby: data.nearby?.[place.id] || [],
            selectNearby: id => { window.location.href = mapUrl(id); }
          });
        } catch { /* the exact map link still works without the profile pack */ }
      }
      const block = document.createElement('section');
      block.className = 'reference-atlas';
      block.setAttribute('aria-label', 'Place Atlas card');
      block.append(shelf);
      if (profile) block.append(profile);
      return block;
    } catch { return null; }
  }
  window.ReferenceAtlas = {render, match};
})();
