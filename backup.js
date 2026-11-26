/* Backup format v1 remains compatible with existing exports. No imported value is rendered as HTML. */
(function (root) {
  'use strict';
  const PREFIX = 'sa-reference-review:';
  const KEYS = ['scripture-atlas-v1', 'scripture-atlas-wall-highlights-v1', 'scripture-atlas-wall-board-v1'];
  const MAX_FILE = 5 * 1024 * 1024, MAX_NOTE = 20000, MAX_ITEMS = 10000;
  const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
  const verse = value => { const m = /^(?:[1-9]|[1-5][0-9]|6[0-6])\.([1-9]\d{0,2})\.([1-9]\d{0,2})$/.exec(value); return !!m && +m[1] <= 176 && +m[2] <= 176; };
  const reviewId = value => /^(?:step-\d{5}|kjv-[a-z-]+|atlas-[a-z0-9]+|[a-z0-9-]+)$/.test(value) && value.length <= 120;
  function requireObject(value, label, limit = MAX_ITEMS) {
    if (!plain(value) || Object.keys(value).length > limit) throw Error(label + ' has an invalid shape or too many entries');
    return value;
  }
  function validate(value) {
    requireObject(value, 'Backup', 5);
    if (value.format !== 'scripture-atlas-v1') throw Error('Unsupported backup format');
    const data = requireObject(value.data, 'Reader data', 3);
    const positions = requireObject(data.positions, 'Positions', 2);
    for (const key of Object.keys(positions)) if (!['free', 'plan'].includes(key)) throw Error('Unknown position');
    for (const key of ['free', 'plan']) {
      const p = positions[key]; if (p == null) continue;
      requireObject(p, 'Position', 3);
      if (Object.keys(p).some(k => !['book', 'chapter', 'verse'].includes(k)) || !Number.isInteger(p.book) || p.book < 0 || p.book > 65 || !Number.isInteger(p.chapter) || p.chapter < 0 || p.chapter > 175 || !Number.isInteger(p.verse) || p.verse < 0 || p.verse > 175) throw Error('Invalid reading position');
    }
    const notes = requireObject(data.notes, 'Notes');
    for (const [key, note] of Object.entries(notes)) if (!verse(key) || typeof note !== 'string' || note.length > MAX_NOTE) throw Error('Invalid note');
    if (!Array.isArray(data.bookmarks) || data.bookmarks.length > MAX_ITEMS || data.bookmarks.some(v => typeof v !== 'string' || !verse(v))) throw Error('Invalid bookmarks');
    const highlights = requireObject(value.wallHighlights ?? {}, 'Wall highlights');
    for (const [key, entries] of Object.entries(highlights)) {
      if (!/^.{1,80} [1-9]\d{0,2}$/.test(key) || !Array.isArray(entries) || entries.length > MAX_ITEMS || entries.some(v => typeof v !== 'number' && typeof v !== 'string' && !plain(v))) throw Error('Invalid Wall highlights');
    }
    const collection = value.wallCollection ?? [];
    if (!Array.isArray(collection) || collection.length > MAX_ITEMS || collection.some(v => !plain(v))) throw Error('Invalid Wall collection');
    const reviews = requireObject(value.referenceReviews ?? {}, 'Reference reviews');
    for (const [key, review] of Object.entries(reviews)) {
      requireObject(review, 'Reference review', 3);
      if (!reviewId(key) || typeof review.checked !== 'boolean' || typeof review.note !== 'string' || review.note.length > MAX_NOTE || typeof review.updated !== 'string' || review.updated.length > 100) throw Error('Invalid reference review');
    }
    return {format:value.format,data,wallHighlights:highlights,wallCollection:collection,referenceReviews:reviews};
  }
  function snapshot(storage) {
    const reviews = {};
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && k.startsWith(PREFIX)) reviews[k.slice(PREFIX.length)] = JSON.parse(storage.getItem(k));
    }
    return {format:'scripture-atlas-v1',data:JSON.parse(storage.getItem(KEYS[0]) || '{"positions":{"free":null,"plan":null},"notes":{},"bookmarks":[]}'),wallHighlights:JSON.parse(storage.getItem(KEYS[1]) || '{}'),wallCollection:JSON.parse(storage.getItem(KEYS[2]) || '[]'),referenceReviews:reviews};
  }
  function restore(storage, candidate) {
    const backup = validate(candidate);
    const previous = snapshot(storage);
    const previousKeys = Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(k=>k.startsWith(PREFIX));
    const recovery = JSON.stringify(previous);
    if (recovery.length > MAX_FILE) throw Error('Existing data exceeds recovery limit');
    // The recovery record is written first, and retained after success for manual recovery.
    storage.setItem('scripture-atlas-pre-import-v1', recovery);
    try {
      storage.setItem(KEYS[0], JSON.stringify(backup.data));
      storage.setItem(KEYS[1], JSON.stringify(backup.wallHighlights));
      storage.setItem(KEYS[2], JSON.stringify(backup.wallCollection));
      for (const k of previousKeys) storage.removeItem(k);
      for (const [id, review] of Object.entries(backup.referenceReviews)) storage.setItem(PREFIX + id, JSON.stringify(review));
    } catch (error) {
      try {
        storage.setItem(KEYS[0], JSON.stringify(previous.data));
        storage.setItem(KEYS[1], JSON.stringify(previous.wallHighlights));
        storage.setItem(KEYS[2], JSON.stringify(previous.wallCollection));
        for (let i=storage.length-1;i>=0;i--) {const k=storage.key(i);if(k.startsWith(PREFIX)) storage.removeItem(k)}
        for (const [id, review] of Object.entries(previous.referenceReviews)) storage.setItem(PREFIX+id, JSON.stringify(review));
      } catch { throw Error('Import failed; previous data is in scripture-atlas-pre-import-v1. Export it before clearing site data.'); }
      throw error;
    }
    return backup.data;
  }
  root.ScriptureBackup = {validate,snapshot,restore,MAX_FILE};
  if (typeof module !== 'undefined') module.exports = root.ScriptureBackup;
})(typeof globalThis !== 'undefined' ? globalThis : this);
