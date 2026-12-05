# The Focus Word — review prototype

Static GitHub Pages prototype. No account, backend, build step, or runtime API.

## Review locally

Run `python -m http.server 8000` in this directory and open `http://localhost:8000/`. Service workers require localhost or HTTPS. In Safari, visit the site online and wait for the initial offline download to finish before trying airplane mode. Use Menu → Offline download for progress and retry.

## Scope of this prototype

- 66-book KJV text, short passage navigation, chapter mode, swipe, free/plan positions, basic full-text search, verse bookmarks and passage notes, JSON export/import.
- Offline service worker precaches the complete text and basic app shell.
- The app includes initial verse explanations, two detailed book introductions, and a nine-place coordinate atlas. Larger encyclopedia coverage, timelines, and device accessibility testing remain in progress.
- Passage boundaries are currently selectable at three, five, or eight verses, pending editorial section markers. The displayed KJV words are never replaced.
- `data/provenance.json` records the source intermediary and source-origin claim. The current original eBible USFM archive was independently compared with all 31,102 bundled verses. See KJV-COLLATION.md for the exact hash and formatting limits.

## Source and integrity

The `tools/extract.py` script extracts the KJV `.bbl` from the `michaelshimeles/bible` project. Its metadata identifies the original eBible `eng-kjv2006` USFM package and a source archive SHA-256. The extractor checks its own binary, contiguous verse numbering, 66 books, 1,189 chapters, 31,102 verses, and exact byte boundaries. This is a structural verification, not an independent collation against the original USFM. The source binary is not bundled in this ZIP; the extracted text and provenance are.

The Archive item `aebhw25` is not included. See `sources.html` for editorial policy.

## Release gates

Source wording collation is complete. Remaining: full reference coverage, actual iPhone Safari offline and screen-reader checks, image provenance, atlas expansion, and SEO pages. Do not publish this prototype as an authoritative finished reference.

## Revision 2

Reference publication visual hierarchy; labeled 3/5/8 verse selector and separate text-size controls; chapter Previous/Next opens full adjacent chapter; iOS and PWA icon assets; service worker cache name bumped to `scripture-atlas-v2`. Increment the cache version with every future published update.

## Revision 3

Visible book/chapter jump on the reading page, including iPhone width. The reference and atlas navigation labels indicate forthcoming sections until reviewed content is ready. Cache version `scripture-atlas-v3`.

## Revision 4

Proposed cross, open-book, and cartographic icon integrated in iOS/PWA icon sizes and masthead. Service worker cache name bumped to `scripture-atlas-v4`. See `PROJECT-PLAN.md` for the work remaining before release.
# Visual Bible Wall (draft)

Open `wall.html` from the primary navigation to browse all 66 books visually. Its chapter reader reads the bundled KJV data; React 18.3.1 and the 96 optimized book, scene, and illustrated chapter-map images are local. Wall highlights and selected passages are stored on this device and included when exporting a backup from the main reader. `wall-collection.html` displays passages saved with the Wall's Canvas action.

The Wall art was adapted from the owner's Focus Word repository. See `WALL-ASSET-INVENTORY.json` for source commit, source and transformed file hashes, and sizes. Third-party image provenance and iPhone/offline acceptance remain pending before release. The illustrated chapter maps organize scenes and chapters; do not treat them as verified geographic maps.


## Offline reference catalog (revision 24)

`tools/build_reference_index.py` extracts structured names, types and verse references from STEP Bible TIPNR at commit `5de0a47` under CC BY 4.0, and verifies that each linked surface form occurs in the bundled KJV verse. The output includes 3,483 distinct name records and 24,435 linked occurrences. The source’s AI descriptions are excluded. Original KJV English glossary drafts cover 53 older words. See `reference/catalog/manifest.json` for the source SHA-256 and counts. Attribution: Tyndale House Cambridge and STEPBible.org, https://github.com/STEPBible/STEPBible-Data . Thirteen distinct indexed identities have original explanatory drafts in `reference/editorial.json`, and twenty frequently encountered names and terms absent from the index have original drafts in `reference/entries.json`. These drafts await owner review. The remaining index cards show biblical evidence and a conspicuous article-pending note; they are not completed encyclopedia articles. Each entry accepts an owner review note and checked status on the current device, included in the reader JSON backup. `tools/add_reference_foundations.py` reproduces the supplemental entries from the pinned KJV data.

The Reference Library has group cards (people, places, words, historic dictionaries), subgroup and A–Z filters, a global title search, and 100-result pages with next/previous controls. All matching entries remain reachable. The bundled historical dictionary is the public-domain CrossWire Smith 1884 module with 4,639 records. Easton has not yet been restored; the former NEUU 8,449-record bundle was withdrawn. Each historic article is labeled by edition, with scripture references and any 5,000-character truncation notice. Source identity is preserved; same-name people are not silently merged. `reference/dictionaries/manifest.json` records hashes, modifications, and sizes. These old dictionary articles provide substantial offline context but do not replace contemporary editorial checks.
The dictionary's search index is divided into 26 letter files to keep each GitHub Pages asset small and verifiable. A fresh offline download includes all 52 article shards and the 26 index shards.

## Medium batch — November 26, 2026 (cache v90)

- **Journeys** now reads verses from the verified `data/NN.json` files instead of its own embedded copy. That copy was an older eBible edition and differed from the collated text in 580 verses. journeys.html shrank from 5.3 MB to 1.05 MB. Journeys still uses its bundled Leaflet map engine; moving it to MapLibre is future work.
- **MapLibre GL JS 5.17.0** (BSD-3-Clause, npm) is bundled under `vendor/maplibre-gl-5.17.0/` instead of being loaded from unpkg.
- **Journeys fonts** (Cinzel, Alegreya, Alegreya Sans; SIL OFL, @fontsource 5.3.0) are bundled under `vendor/fonts/` instead of Google Fonts.
- **Content-Security-Policy** on every page: scripts come only from this site, and tiles and audio stream over https.
- **Atlas display names:** the 72 numbered OpenBible names (e.g. "Ai 1") show a reader label such as "Ai (Et Tell)" through a `display` field (`tools/atlas_display.py`). The `name` field keeps the dataset ID for matching. 11 empty passage excerpts were filled from the bundled KJV.
- **KJV supplied-word italics:** `data/italics.json` holds 21,163 ranges from the eBible OSIS file, aligned to the collated verses (`tools/build_italics.py`). The words themselves are unchanged.
- **One primary menu** (Read · Introductions · Doctrine · Library · Atlas · Wall · About) on the regular pages. The Wall and Journeys are full-screen and keep their back buttons.
- **Not done:** ISBE 1915 and Keil & Delitzsch. The pinned CrossWire module downloads were not reachable from the build environment.

## Low batch — November 26, 2026 (cache v92)

- **Type:** Source Serif 4 (reading) and Source Sans 3 (interface), SIL OFL, self-hosted in `vendor/fonts/`. They replace Georgia and system fonts in `style.css`.
- **Citations:** a "Cite this page" line with a stable URL, revision date and Copy button on every Library entry, book introduction and doctrine article (`cite.js`).
- **Search-engine pages:** `tools/build_static_pages.py` generates `bible/` (an index, 66 book pages and 1,189 chapter pages, with KJV italics), plus `sitemap.xml` and `robots.txt`. These pages are not in the offline download. Rebuild after any text or italics change.
- **Search:** full-Bible search runs in `search-worker.js`, with a main-thread fallback. Results page through 100 at a time, so every match is reachable.

## Source corrections — November 26, 2026 (cache v94)

The book introductions named modern scholars for views their cited books do not contain. Corrected:
- **Micah, Nahum, Habakkuk, Zephaniah, Haggai, Malachi:** removed statements attributed to John Barton's *Joel and Obadiah* commentary, which does not treat these books. Replaced them with widely agreed dating facts tied to verses.
- **Joel, Obadiah:** the Barton citation now gives its real title.
- **Jude, 2 Peter:** cite Bauckham's *Jude, 2 Peter* (WBC 50, 1983). **Revelation:** cites his *Theology of the Book of Revelation* (1993).
- **2 Corinthians:** Betz's commentary concerns chapters 8–9, not 10–13.
- **1–2 Chronicles:** cite Noth's *The Chronicler's History*, not *The Deuteronomistic History*.
- **Wellhausen:** English translation dated 1885.
- Every modern-scholar citation is labeled "not yet checked against the text". The JFB links still point to CCEL's table of contents rather than each book's page; book-specific links and claim-by-claim checks remain to do.

## JFB checks — November 26, 2026 (cache v95)

- Every introduction now links its own JFB (1871) page on CCEL instead of the table of contents. Genesis–Esther link to the verse-by-verse commentary because this CCEL edition has no separate introduction for those books.
- JFB's actual position was read and summarized into the authorship section of Daniel, Isaiah, Jonah, 2 Peter, John, Ephesians, 1 Timothy and Matthew. Their status reads "JFB checked 2026-11-26 · other sources not yet verified".
- Every modern scholar named in an introduction now has a listed source; 19 books gained Raymond E. Brown's *An Introduction to the New Testament* (1997). Two attributions that did not match the scholar's known work were rewritten without the name: Sanders on 1 Corinthians and Duhm on Zechariah 9–14.

## JFB checks complete — November 26, 2026 (cache v96)

All 49 books with a JFB (1871) introduction on CCEL (Job–Malachi and Matthew–Revelation) now state JFB's actual position, read from the CCEL page on 2026-11-26. Their status reads "JFB checked 2026-11-26 · other sources not yet verified". Genesis–Esther (17 books) have no separate JFB introduction in this edition and keep "sources listed, not yet verified"; they need another free conservative source, such as ISBE 1915, for authorship. JFB is quoted as a historic 1871 source; some of its dates, such as Nineveh's fall, are now superseded and are noted where they appear.

## Atlas home and your own images — November 26, 2026 (cache v97)

- `atlas-home.html` is the Atlas landing page, with two choices: Place Atlas (`atlas.html`) and Bible Journeys. The menu's Atlas item opens it, and the map and Journeys each have a "← Atlas" button back to it.
- `user-images.js`: every atlas place card and every Library entry (wherever "Search images" appears) can hold the user's own images. Add a photo from the device (resized to 1,400 px JPEG) or paste an https image address. Images are stored only on that device, in IndexedDB. They are not in the JSON backup and are never published.

## Genesis–Esther sources — November 26, 2026 (cache v98)

The 17 books without a JFB introduction (Genesis–Esther) now state a conservative scholarly position, each read online on 2026-11-26:
- **Genesis–Numbers:** the ISBE (1915) article "Pentateuch", which defends Mosaic authorship and critiques the documentary theory. Genesis also cites the Keil & Delitzsch introduction on the book's single author; their Genesis page could only be read on the armeniancathedral.org mirror.
- **Deuteronomy–Esther:** the Keil & Delitzsch introductions on sacred-texts.com, or the armeniancathedral.org mirror for Genesis, Judges and Ruth.
- Note that ISBE is not uniformly conservative: its "Joshua, Book of" article (A. S. Geden) accepts the documentary analysis, so it was not used as the conservative voice for Joshua.
Every introduction now reads "checked 2026-11-26 · other sources not yet verified". Modern scholars' books remain unread, and no human reviewer has signed off.

## Tours and Walk it — November 26, 2026 (cache v103)

- `tour.html?t=churches|voyage` with `tour.js` and `data/tours.json`: guided 3D map tours with numbered stops, a route line, the KJV passage for each stop, Previous/Next and a Play flyover. Stops marked `approx` (Philadelphia, and the Acts 27–28 harbours outside the atlas data) use usual identifications and are labeled approximate; route lines are reconstructions.
- `walk.html` with `walk.js`: straight-line distance, days on foot (route assumed about 30% longer, 20–30 km a day) and an elevation profile sampled from Mapterhorn terrarium tiles (online only).
- Atlas home: new "Tours & tools" section.
- Atlas places: "Bethlehem 1" now shows as "Bethlehem of Judah" and "Bethlehem 2" as "Bethlehem of Zebulun". The starting view now shows Bethlehem of Judah; it had been showing the Galilee site.

## Places as you read — November 26, 2026 (cache v104)

- `reader-map.js`: under each chapter in the reader, a "Places in this chapter" list (works offline). Places named in the verses on screen are highlighted. "Show map" loads a small satellite map on demand and remembers the choice.
- `tools/build_place_links.py` builds two files:
  - `data/place-links.json`: STEP TIPNR place identities linked to atlas records. It links 218 identities, reaching 215 of 270 atlas places. A link is made only by a unique name or a shared verse, preferring the identity's primary name; ambiguous names are left unlinked.
  - `data/place-names.json`: a direct KJV name list of 70 well-known cities. It fills gaps in the STEP index, which has no New Testament occurrences of Jerusalem or Bethlehem. Jericho and Babylon are chosen by Testament (Herodian Jericho in the Gospels; Babylon in Revelation). Common words, frequent personal names and multi-site names are excluded.

## Empires through time (v105)
- `empires.html` / `empires.js`: six eras (Persia c. 500 BC to Rome AD 117) with KJV passages, on an offline base map.
- Borders: Ancient World Mapping Center geodata (ODbL 1.0, derived from the Barrington Atlas), simplified by `tools/build_maps.py` into `data/empires.geojson`. Under ODbL this derived database stays open under the same license.
- Base map: Natural Earth 10m land, lakes and rivers (public domain) in `data/base-land.geojson` and `data/base-water.geojson`.
- Egypt, the twelve tribes, David and Solomon, Israel and Judah, Assyria and Babylon (v106): no open dataset exists, so these are hand-drawn approximate outlines in `tools/approx_shapes.py`, shown with dashed borders and labelled approximate in the app.

## Offline Place Atlas map (v108)
- The Place Atlas draws the stored Natural Earth land, seas and rivers under the satellite layer, so the interactive map (pins, search, place cards) keeps working with no signal. The old drawn overview is now only a last resort if the map engine itself cannot start.

## Jerusalem through the ages (v109)
- `jerusalem.html` reuses `empires.js` (now configured by `data-eras` / `data-shapes` on `<body>`). Six eras: City of David, Solomon, Hezekiah, Nehemiah, the time of Jesus, the Old City today.
- Wall outlines in `data/jerusalem.geojson` are hand-drawn and approximate. Modern gate and landmark positions use Wikipedia coordinates (Damascus, Herod's, Lions', Golden, Dung, Zion, Jaffa and New Gates; Dome of the Rock; Al-Aqsa; Holy Sepulchre; Bethesda; Gethsemane; Tower of David). Gihon, Siloam and the valley lines are approximate.

## Cleaner reading page (v110)
- `index.html`: one sticky bar (book, chapter, ▶ Listen, Aa settings), whole chapter by default (short passages still in Aa), linked verse highlighted and scrolled to, one Previous/Next chapter row.
- The audio timing recorder moved to `recorder.html` (linked in the Menu as "Audio timing tool"); `audio-chapter-tags.js` no longer loads on the reading page.

## Follow-along audio (v113)
- `audio-player.js` reads `data/audio-timing/NN.json` when present: Play starts at the chapter being read, Last/Next chapter move the audio, the page turns with the reader, and the current verse (and word, via the CSS Highlight API) is highlighted. Without timing data the player behaves as before.
- Timing comes from `.github/workflows/audio-timing.yml` (manual run) using `tools/align_audio.py`.

## Doctrine rebuilt (v116)
- 26 topics in 7 groups from `data/doctrine.json`, built and checked by `tools/build_doctrine.py` from `tools/doctrine_content.py`. Verse text is rendered from the bundled KJV; creed excerpts are verified word for word against public-domain texts from NonlinearFruit/Creeds.json. Positions of Catholic, Orthodox, Lutheran, Reformed, Anglican, Baptist, Methodist and Pentecostal churches are summarised and cited to their standard documents (Schaff, Creeds of Christendom). Awaiting pastoral review.

## World religions and sacred texts (v117)
- `religions.html`: six faith profiles (Christianity, Judaism, Islam, Hinduism, Buddhism, Taoism and Confucianism) and a side-by-side chart, from `data/religions/religions.json`. Follower figures: Pew Research Center (June 2025), 2020 estimates.
- `texts.html`: reader for `data/religions/texts/`. Built by `tools/build_religion_texts.py` (Quran, Pickthall 1930, PD in the US; Dhammapada and SN 56.11, Sujato, CC0; Bhagavad Gita, Arnold 1885; Upanishads, Paramananda 1919; Analects, Legge 1861; Tao Te Ching, Legge 1891, via Standard Ebooks) and `tools/fetch_sefaria.py` via the Religion texts workflow (Mishnah, Kulp, CC BY; Talmud Bavli, William Davidson Edition, CC BY-NC: non-commercial use with attribution to Sefaria/Koren).
- Religions added to the top menu on every page, including the static Bible pages.

## Five-item menu and Study hub (v119)
- Top menu on every page (and in `tools/build_static_pages.py`): Read · Study · Atlas · Wall · About.
- `study.html` gathers Introductions, Doctrine, Library, World religions and Sacred texts; those pages share a tab row. The reader links every book to its introduction.

## Study & Research page (v120)
- `study.html` is generated by `tools/build_study.py`: study tools plus the verified open Bible data source list (Chris Fogarty, checked Nov 25, 2026), all 39 links, license badges, and "Used in The Focus Word" markers. Research-library styling (`.rs-*` in style.css); Study tabs restyled to match.

## Journeys: animation, real paths, six new journeys (v124)
- `tools/patch_journeys_anim.py`: a traveler (on foot or by ship) moves along each leg as the red line draws; Play waits for each leg (duration by distance).
- `tools/build_journey_paths.py`: land legs follow UBS Bible Routes (© United Bible Societies 2023, Dr. Leen Ritmeyer, CC BY-SA 4.0) where a route passes both stops; derived path data is CC BY-SA 4.0. 185 of 225 land legs.
- `tools/journeys_new.py` + `tools/add_journeys.py`: Joshua & the Conquest, The Judges, Ruth, Samuel & Saul, Solomon, and Kings, Assyria & Babylon (69 stops; every KJV reference checked).

## Journeys: keep the journey in focus (v127)
- `tools/patch_journeys_focus.py`: other place dots fade until zoom 10 (still tappable); stops show progress (visited filled gold, upcoming hollow, current larger); stop labels carry the stop number and "+N more" visits; a **Whole journey** button fits the entire route above the panel; tapping the stop counter lists every stop by period for jumping. No data or KJV text changed.

## The Tabernacle in 3D (v128)
- `tabernacle.html`: a three.js model of the Tabernacle built to the cubits in Exodus 25–27 and 36–38 (1 unit = 1 cubit), linked from Atlas → Tours & tools. Ten guided stops (overview, gate, brasen altar, laver, tent and coverings, table, candlestick, altar of incense, vail, ark and mercy seat); tap any piece or its label to open it. Each stop shows exact KJV passages loaded from `data/NN.json` and a separately labeled "New Testament connections" section. Where Scripture gives no size or placement (laver, candlestick shape, court spacing, cherubims), the card says so.
- three.js 0.160.0 (MIT) bundled at `vendor/three-0.160.0/` with OrbitControls; the page and engine are in the offline CORE list.

## Quick review of suggested audio times (v133)
- `recorder.html` now opens with a **Quick review** card (`audio-review.js`). For the chapter open in the reader it plays about four seconds around each Whisper-suggested verse start from `data/audio-timing/NN.json`, lets the owner nudge it (±0.1 s / ±½ s), and saves approvals as `status: "reviewed-suggestion"` with `suggestedMs` and `adjustMs` in the same local draft store and export as REC marks. A last step reviews the chapter end. Approvals stay local drafts: publishing still means writing `review.status = "verified"` and `review.sourceSha1` into the timing file from an exported review.
- Fixed: verse REC drafts were read back from the wrong shape on page load, so earlier verse marks could be lost at the next save. Both the old `{schema,sections}` and current shapes now load.
- Playback in the card has not yet been tested on a real iPhone.
