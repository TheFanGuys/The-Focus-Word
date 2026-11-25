# Scripture Atlas — review prototype

Static GitHub Pages prototype. No account, backend, build step, or runtime API.

## Review locally

Run `python -m http.server 8000` in this directory and open `http://localhost:8000/`. Service workers require localhost or HTTPS. In Safari, visit the site online and wait for the initial offline download to finish before trying airplane mode. The offline download UI and completion indicator are still to be built.

## Scope of this prototype

- 66-book KJV text, short passage navigation, chapter mode, swipe, free/plan positions, basic full-text search, verse bookmarks and passage notes, JSON export/import.
- Offline service worker precaches the complete text and basic app shell.
- No reviewed explanations, encyclopedia, maps, timelines, book introductions, SEO chapter pages, reading plan schedule, or accessibility device testing yet.
- Passage boundaries are currently selectable at three, five, or eight verses, pending editorial section markers. The displayed KJV words are never replaced.
- `data/provenance.json` records the source intermediary and source-origin claim. The primary eBible package has not been independently acquired and compared; text approval is pending.

## Source and integrity

The `tools/extract.py` script extracts the KJV `.bbl` from the `michaelshimeles/bible` project. Its metadata identifies the original eBible `eng-kjv2006` USFM package and a source archive SHA-256. The extractor checks its own binary, contiguous verse numbering, 66 books, 1,189 chapters, 31,102 verses, and exact byte boundaries. This is a structural verification, not an independent collation against the original USFM. The source binary is not bundled in this ZIP; the extracted text and provenance are.

The Archive item `aebhw25` is not included. See `sources.html` for editorial policy.

## Release gates

Original USFM hash and verse comparison; licensed and cited resource articles; actual iPhone Safari and screen-reader checks; offline completion signal and further update behavior; map rights and coverage; SEO pages; final review and owner approval. Do not publish this prototype as an authoritative finished reference.

## Revision 2

Reference publication visual hierarchy; labeled 3/5/8 verse selector and separate text-size controls; chapter Previous/Next opens full adjacent chapter; iOS and PWA icon assets; service worker cache name bumped to `scripture-atlas-v2`. Increment the cache version with every future published update.

## Revision 3

Visible book/chapter jump on the reading page, including iPhone width. The reference and atlas navigation labels indicate forthcoming sections until reviewed content is ready. Cache version `scripture-atlas-v3`.

## Revision 4

Proposed cross, open-book, and cartographic icon integrated in iOS/PWA icon sizes and masthead. Service worker cache name bumped to `scripture-atlas-v4`. See `PROJECT-PLAN.md` for the work remaining before release.
# Visual Bible Wall (draft)

Open `wall.html` from the primary navigation to browse all 66 books visually. Its chapter reader reads the bundled KJV data; React 18.3.1 and the 96 optimized book, scene, and illustrated chapter-map images are local. Wall highlights and selected passages are stored on this device and included when exporting a backup from the main reader. `wall-collection.html` displays passages saved with the Wall's Canvas action.

The Wall art was adapted from the owner's Focus Word repository. See `WALL-ASSET-INVENTORY.json` for source commit, source and transformed file hashes, and sizes. Third-party image provenance and iPhone/offline acceptance remain pending before release. The illustrated chapter maps organize scenes and chapters; do not treat them as verified geographic maps.

