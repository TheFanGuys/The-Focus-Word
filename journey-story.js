/* The map follows a drawn route; narration stays anchored to its sourced stops. */
(() => {
  'use strict';
  let ui, previousKey;
  const create = (tag, cls) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    return el;
  };
  const build = () => {
    const host = document.getElementById('journey-story');
    if (!host) return null;
    host.setAttribute('aria-label', 'Journey narration');
    const top = create('div', 'jstory-top');
    const stage = create('span', 'jstory-stage');
    const path = create('span', 'jstory-path');
    const title = create('h3', 'jstory-title');
    const body = create('p', 'jstory-copy');
    const source = create('p', 'jstory-source');
    const track = create('div', 'jstory-track');
    const fill = create('span');
    track.setAttribute('aria-hidden', 'true');
    top.append(stage, path);
    track.append(fill);
    // The parent panel is already aria-live. The progress bar changes only
    // through CSS, not through text or live-region accessibility properties.
    host.append(top, title, body, source, track);
    return {host, stage, path, title, body, source, fill};
  };
  const clean = value => typeof value === 'string' ? value.trim() : '';
  const names = {
    Gen: 'Genesis', Exod: 'Exodus', Lev: 'Leviticus', Num: 'Numbers', Deut: 'Deuteronomy',
    Josh: 'Joshua', Judg: 'Judges', '1Sam': '1 Samuel', '2Sam': '2 Samuel',
    '1Kgs': '1 Kings', '2Kgs': '2 Kings', '1Chr': '1 Chronicles', '2Chr': '2 Chronicles',
    Ps: 'Psalms', Isa: 'Isaiah', Jer: 'Jeremiah', Ezek: 'Ezekiel', Dan: 'Daniel',
    Matt: 'Matthew', Rom: 'Romans', '1Cor': '1 Corinthians', '2Cor': '2 Corinthians',
    Phil: 'Philippians', Heb: 'Hebrews', Jas: 'James', '1Pet': '1 Peter',
    '2Pet': '2 Peter', Rev: 'Revelation'
  };
  const reference = (stop) => {
    const entry = Object.entries(stop?.r || {})[0];
    return entry ? `${names[entry[0]] || entry[0]} ${entry[1]}` : '';
  };
  const excerpt = value => {
    const string = clean(value);
    if (!string) return '';
    if (string.length < 146) return string;
    const endings = [...string.matchAll(/[.!?]['"”’]?(?=\s|$)/g)];
    const end = endings.find(m => m.index > 38 && m.index < 145);
    if (end) return string.slice(0, end.index + end[0].length);
    return string.slice(0, 140).replace(/\s+\S*$/, '') + '…';
  };
  const name = stop => clean(stop?.name);
  const title = stop => clean(stop?.t);
  function update({stop, previous, route, phase, fraction, miles} = {}) {
    if (!stop) return reset();
    ui ||= build();
    if (!ui) return;
    const moving = phase === 'travel' && !!previous;
    const progress = moving && Number.isFinite(fraction) ? Math.max(0, Math.min(1, fraction)) : moving ? 0 : 1;
    const destination = name(stop);
    const origin = name(previous);
    const routeName = clean(route?.name);
    const changingPlace = !!(destination && origin && destination !== origin);
    const path = moving && changingPlace ? `${origin} → ${destination}` : destination || routeName;
    const stage = !moving ? 'At this stop' : progress < .3 ? 'Leaving' : progress < .68 ? 'On the way' : 'Coming up';
    const key = JSON.stringify([stop.k, stop.i, destination, title(stop), previous?.i, stage]);
    ui.host.hidden = false;
    ui.fill.style.setProperty('--jstory-progress', progress);
    if (key === previousKey) return;
    previousKey = key;
    let heading, copy, citedStop;
    if (!moving) {
      heading = title(stop);
      copy = excerpt(stop.h) || excerpt(stop.s);
      citedStop = stop;
    } else if (progress < .3) {
      heading = title(previous) || origin;
      copy = excerpt(previous.s) || excerpt(previous.h);
      citedStop = previous;
    } else if (progress < .68) {
      heading = changingPlace ? `Toward ${destination}` : title(stop);
      const distance = Number.isFinite(miles) && miles >= 1
        ? `About ${Math.round(miles).toLocaleString('en-US')} mi ${stop.sea ? 'by sea' : 'along the mapped route'}.`
        : '';
      const context = excerpt(stop.note) || excerpt(stop.h) || excerpt(stop.s);
      copy = [distance, context].filter(Boolean).join(' ');
      citedStop = undefined;
    } else {
      heading = title(stop) || destination;
      copy = excerpt(stop.s) || excerpt(stop.h);
      citedStop = stop;
    }
    for (const [el, value] of [
      [ui.stage, stage], [ui.path, path], [ui.title, heading], [ui.body, copy], [ui.source, reference(citedStop)]
    ]) {
      if (el.textContent !== value) el.textContent = value;
    }
  }
  function reset() {
    previousKey = undefined;
    if (ui) ui.host.hidden = true;
  }
  window.JourneyStory = Object.freeze({update, reset});
})();
