# The Focus Word project instructions

## Name — November 28, 2026

This project was renamed from **Scripture Atlas** to **The Focus Word** (tagline: “Explore Scripture in context”) because the old name was already used by another Bible app. The repository is `TheFanGuys/The-Focus-Word`. **The Focus Word** (this site) is a different product from the owner's older **FocusWord** app (`TheFanGuys/FocusWord`); keep the two distinct. Internal storage keys, cache names and backup `format` values still begin with `scripture-atlas-` on purpose so visitors keep their notes, highlights and offline data — do not rename them. Custom domain: thefocusword.com (CNAME file at repo root). Canonical URLs, `sitemap.xml`, `robots.txt` and share tags use https://thefocusword.com/; keep `tools/build_static_pages.py` SITE in step.

## Goal and release authority

Build a credible, source-cited biblical reference work for Christian deep study and a general audience. Maintain a neutral editorial voice that distinguishes historical evidence, straightforward definitions, and differing Christian interpretations. Keep the complete, edition-verified KJV exact and separate from explanations. This is a static GitHub Pages app that works on iPhone Safari, desktop, and offline after installation; no account, paid service, or runtime API for core features. Do not replace FocusWord. The owner has authorized iterative updates to the live The Focus Word GitHub Pages site. Commit and deploy working improvements, verify the Pages run and live behavior, and report actual coverage and limitations. Do not call the still-growing encyclopedia complete or replace FocusWord without separate approval.

## User-approved product choices

- Short passage reading with swipe and Next/Previous across chapters and books; separate free reading and reading-plan positions.
- Visible book and chapter selection; readable chapter mode; notes, highlights, bookmarks, and export/import.
- Reference-style educational presentation. Working name The Focus Word and cross/open-book/research thumbnail remain provisional.
- Bring FocusWord's animated interactive Bible Wall imagery and functions into this app while using locally bundled KJV verse text. Preserve FocusWord itself.
- Atlas: show real geographic terrain as the primary online view, with pan, zoom, tilt, and selectable proposed biblical place markers. The current 2016 EOxCloudless satellite layer has about 10 m native resolution and becomes blurry when enlarged past its detail; provide a labeled Street detail layer for close modern-city inspection. Do not imply the imagery shows ancient streets or buildings.
- Every place card needs useful locally stored context, multiple exact KJV passage links when supported, the proposed modern identification, uncertainty, and a source trail. Expand beyond the initial nine places using licensed OpenBible.info or History Globe data with exact attribution; keep disputed identifications and alternative sites visible.
- Book Introductions now covers all 66 books in the existing in-app section. Use the searchable dropdown rather than a wall of book links. Genesis and John have sourced drafts; the other 64 are editorial drafts that need stronger, book-specific sources, authorship/date discussion, and independent review. Preserve their KJV passage links and honest review labels.
- On every person, place, word, and other reference entry, provide clearly labeled **Search the web** and **Search images** links to DuckDuckGo using the entry's specific title or preferred name as an encoded query. Open these external searches only when tapped, in a new tab with safe `rel` attributes; never make them required for the offline explanation. Label them online-only and distinguish third-party search results and modern imagery from vetted reference evidence or depictions of ancient history.
- Keep the satellite fallback when WebGL is unavailable. Satellite, street, and elevation tiles currently stream online; say so in the UI. The offline core must retain place cards and passage links. Test the 3D interaction, layer switch, labels, and performance on an actual iPhone Safari before claiming those interactions verified.

## Content intake

Read `RESOURCE-REGISTER.md` before adding research sources. Its **Online** label means link and describe; **Candidate** requires exact-edition rights and editorial review before local use. Free viewing does not grant redistribution. Ancient authorship does not clear rights in modern translation, photographs, scans, maps, or transcription.

- Prioritize STEP Bible data and OpenBible Geocoding for licensed offline derivatives, checking file headers, attribution, uncertainty, and image licenses individually. Do not publish STEP's AI-generated proper-noun descriptions as reviewed scholarship.
- Keep academic Bible editions, Sefaria versions, manuscript archives, museum imagery, articles, and Sourcebooks online until edition-specific rights are verified. Sefaria licenses vary by version.
- Record a separate entry for each exact Josephus, Philo, Strong, BDB, LSJ, Thayer, Jastrow, Talmud, and Pseudepigrapha edition or translation. Rodkinson's Talmud is incomplete and dated; later rabbinic texts do not automatically describe first-century practice.
- Place Crusades in a dated later-history annex using Christian, Muslim, Byzantine, and Jewish primary voices. Place Zionism and Jewish anti-Zionism in a separately labeled modern-history guide with documented perspectives. Neither belongs as an unqualified explanation of biblical verses.

## Editorial gates

1. Verify destinations and descriptions; record last-checked date.
2. Before bundling, record exact file/version, rights, attribution, modifications, and size.
3. Separate direct evidence, later interpretation, and current debate. Label uncertain chronology and disputed geography.
4. Keep essential resources offline and mark external links as online-only.
5. Review generated prose and citations before presenting it as reference scholarship.
6. Consult `PROJECT-PLAN.md` for incomplete work and `WALL-ASSET-INVENTORY.json` for copied Wall assets. Bump `sw.js` cache version for every asset or code deployment, then test offline updates.

## November 2026 audit gates

The formal audit response and ordered acceptance criteria are in PROJECT-PLAN.md under “Formal audit response.” Treat its critical confession, dictionary rights, and public sources corrections as the first work. Indexed names and historic dictionary excerpts are not reviewed articles. Publish separate, measured counts for indexed and substantively reviewed content. Real iPhone Safari, VoiceOver, offline Wall/map, import failure, and update checks require recorded results before declaring research-grade quality. The historical dictionary replacement in workstream 2 uses a pinned public-domain CrossWire Smith module; the former NEUU/CCEL files must be absent from deployed assets and the old service-worker caches. Track counts honestly: 4,639 Smith records replace the earlier 8,449-record bundle, with Easton restoration still open. Ensure all 66 reader introduction routes work. Never treat a visitor-local reviewed marker as editorial sign-off.

## Separate-chat execution

The owner is running audit work in separate chats. Read `WORKSTREAMS.md` before making changes. Use its numbered assignments, dedicated branches, draft PRs, shared-file boundaries and handoff format; the integration chat merges and verifies the authorized GitHub Pages updates. Read current repository state each turn; do not overwrite changes from another chat. The ordered audit acceptance criteria are in `PROJECT-PLAN.md`. Do not let administrative coordination prevent implementation within an assigned stream.

## Historical witness editions and publication

Host exact, documented editions of Josephus, Tacitus, the Didache, Ignatius, Polycarp, and Clement in a separately labeled historical texts collection when the edition and transcription reuse are recorded. The original works are ancient, but the edition/translation/scan is the unit of intake. Preserve full text without editorial truncation, cite book/chapter/section, distinguish original testimony from later interpretation, and label contested passages, chronology, and manuscript traditions. Mara bar Serapion is a possible allusion to Jesus, never a certain identification. See RESOURCE-REGISTER.md for approved candidate editions. For this repository, private source control does not make the GitHub Pages site private.

## Reference navigation

Keep one Reference Library at `reference.html`. It contains the offline people/place/word/dictionary browser and the online-only Research sources directory at `#research-sources`. `resources.html` is only a legacy redirect. `sources.html` remains the separate provenance and editorial-method disclosure. Update navigation and offline caching together; do not recreate a competing reference page.

## Local source intake guide

The Reference Library contains a source intake guide listing already bundled material separately from open-license and public-domain candidates. Never label a candidate as installed until full source files are pinned, imported, attributed, checked, and covered by offline download. Preserve the distinction between source text, editorial article, and external research link.

## Next product work: Place Atlas

After the reference source guide, prioritize the atlas. Expand local city/place evidence cards, accurate identity-to-atlas links, proposed modern identifications and alternatives, confidence labels, exact KJV passages, and the offline place view. Use the map/data candidates in RESOURCE-REGISTER.md only after recording a pinned download and license. Modern street/satellite layers and ancient map layers must be explicitly labeled. Do not treat a Roman-era gazetteer or route geometry as direct proof of a biblical location. Preserve workstream 4 boundaries and integrate its PR against current main.

## Place Atlas release note — November 25, 2026

Merged workstream 4 PR #9 (atlas merge SHA `852670b4625f22ce81b5af727bdc40ba0c98dbb7`) adds 22 original city evidence drafts to the existing 270 local proposed points and a local schematic geographic fallback. The drafts show KJV passages, proposed modern identifications and uncertainty; zero have independent scholarly review. The remaining 248 records still need substantive city-specific research. The map fallback is a coordinate overview, not terrain, roads, borders or an ancient reconstruction. Modern satellite/street/elevation tiles and the map engine remain online; 1.3× elevation exaggeration and about 10 m satellite native detail are labeled. Check actual iPhone Safari, VoiceOver, offline install and update after deployment. For the next atlas pass, expand evidence for the remaining places and source any new dataset with a pinned version, rights and provenance before bundling.

## Modern city imagery links — November 25, 2026

Every place card links its proposed coordinates to Google Earth and Google Maps satellite for a sharper modern close-up when online. Google imagery opens on Google's site and is not embedded or cached in The Focus Word. The in-app EOxCloudless Sentinel mosaic remains about 10 m native resolution; additional zoom cannot reveal finer detail. External modern imagery does not establish a biblical identification; disputed sites remain explicitly qualified. Verify Earth/Maps behavior on iPhone Safari and continue independently sourcing any licensed high-resolution layer before adding it to the local map.

## Ancient World layer — November 25, 2026

The atlas provides an online-only CAWM historical cartography layer alongside satellite terrain and modern street detail. Label it reconstructed historical geography, not satellite imagery or proof of a biblical place, and credit the Consortium of Ancient World Mappers and University of Iowa Libraries (CC BY 4.0). The provider's tile endpoint returned HTTP 503 during the initial integration check; retain local place cards and schematic fallback and verify actual tile loading on iPhone before counting the layer as working. No CAWM tiles are bundled offline.

## Bible journeys integration — November 25, 2026

The Place Atlas links to `journeys.html`, the owner's supplied self-contained Bible Journeys tool. It offers ten journeys and 279 stops, bundled KJV passages and drawn geography; external tiles and fonts are optional online resources. Routes, chronology and location choices are reconstructions, with debated sites labeled. The page is included in the offline download cache at version v61. Preserve the separate Place Atlas evidence cards and review individual journey notes, road outlines, archaeology claims, exact data provenance and KJV consistency before presenting them as independently reviewed scholarship. Verify actual iPhone Safari and airplane-mode navigation after deployment.

## Reference completion direction — November 26, 2026

The owner wants comprehensive in-app explanations for every biblical person, place, and unfamiliar KJV term, reached from reader and Wall text. Stop treating tiny hand-written batches as the completion strategy. Use a repeatable whole-corpus coverage ledger and broad, validated source/content passes. Keep 3,483 STEP indexed identities, 4,639 historic Smith records, and 53 glossary headwords distinct from actual contextual answers and independently reviewed articles. The recent 33 editorial overlay records include only 18 indexed identities; PR #36 makes shared-spelling Smith records available as qualified candidates, not verified identity matches. Consult PROJECT-PLAN.md and WORKSTREAMS.md for exact counts, recent release SHA, iPhone evidence and the next handoff. Preserve the site's historic Christian confession and exact KJV; never import STEP's AI descriptions as reviewed scholarship.

## Current reference release — November 26, 2026

The earlier reference counts in this file are historical milestones. PR #44 merged as main `723258014a7ffe35cf088e59a7b159ae8da9feca`, with a successful Pages deployment and live v73 cache/data verification. The reproducible ledger now records 3,483 indexed identities, 1,112 directly explained (1,094 contextual drafts and 18 full cited drafts), 2,371 indexed only, and zero independently reviewed. There are 84 glossary headwords; their occurrence links are not context-reviewed senses. The 4,639 Smith records are historic source records, not 4,639 verified identity articles. For next work read `REFERENCE-COVERAGE-HANDOFF.md`, current `PROJECT-PLAN.md`, and open PR #5 before editing. Preserve owner-local correction and JSON backup behavior; check an actual iPhone edit/reload/export/import/removal and offline update before calling them verified.

## Generations timeline — December 6, 2026

`generations.html` is the owner's animated Adam-to-Jesus genealogy (built in TheFanGuys/Bible-Genealogy, where `index.html` is generated from the same source). It covers 148 entries: both Gospel genealogies (Luke 3 through Nathan, Matthew 1 through Solomon), the women of the line, apostles and church traditions to today, with exact KJV text from `data/NN.json`. Genesis 5 and 11 ages were checked against the KJV (17 begetting ages, 16 lifespans, zero mismatches). Dates after Jacob, Luke/Matthew name-only generations and church-history start points are labeled estimates or reference dates; history captions link online sources. Portraits in `images/generations/` are owner-generated imagined illustrations (see its README), not likenesses. Linked from Study and from Genesis 5 and 11, Ruth 4, 1 Chronicles 1–3, Matthew 1 and Luke 3 (also in `tools/build_static_pages.py`). Cache v134 adds the page, small portraits and era scenes to the offline download; 640 px portraits stream online. Real iPhone Safari and offline checks remain open.

Generations update (December 6, 2026, cache v136): adds the Golden Thread (14 promise points, Gen 3:15 to Luke 2:11, exact KJV; ages for Isaac and Jacob at their promises and most promise years are labeled estimates), a family tree in each person card (only people drawn on the timeline), and "Places in their story" links to `atlas.html#<id>` with a KJV reference for each; atlas identifications stay proposed. Patmos, Egypt and Moab have no atlas entry yet.

Generations and atlas (December 6, 2026, cache v137): the Place Atlas gains Egypt and Moab (OpenBible region records plotted at the source's representative point, labeled as regions) and Patmos, from the same pinned OpenBible commit, so the atlas now has 273 places. Generations adds zoom (pinch, double-tap, buttons, wheel) and tap-to-identify for every line. Faint background lines are illustrations: names only where Scripture gives them (Gen 4:17-22; Gen 10:2, 6, 22), and no recorded years for any; the unscriptural extra lines for Terah were removed.

## Living Bible Atlas: map detail and Atlas Cinema — December 6, 2026 (cache v139)

Owner-approved Phases 1 and 2 of the revised Living Bible Atlas proposal (zero additional spending; no paid services, accounts or subscriptions). True cinematic AI video remains a **future objective, not a cancelled feature**.

- **Map detail limit.** EOxCloudless Sentinel-2 is about 10 m per pixel with native tiles to zoom 14; the map allows zoom 19. A Layers-menu setting (saved as `scripture-atlas-detail-limit`) chooses what happens past zoom 15 on satellite: switch to the street map (default, returns below 14.5), keep stretching, or stop zooming. CAWM fades out above zoom 12.5. Do not upscale satellite imagery with AI.
- **Imagery register.** `data/atlas-imagery.json` records every map source (licence, resolution, account need). Regional high-resolution `patches` draw only inside their `bounds`, above Sentinel-2, and load only when `enabled` with a recorded licence and credit. None are enabled yet; OpenAerialMap (CC BY 4.0) coverage, Esri terms (account) and Maxar (CC BY-NC) are recorded as candidates.
- **City reconstructions.** `data/atlas-media.json` lists cities → periods (several per city allowed), each with still + depth map, camera, documented items (each with an https source), inferred items, method, hotspots, brief and `review` state (`awaiting-image`, `standin`, `pending`, `approved`, `rejected`). The live atlas shows only `approved` periods; `atlas.html?preview=1` also shows `pending` media and stand-ins. Each city may get a licensed modern `now` image for the Then and Now slider (none yet). Hotspots use image coordinates 0..1 and must be labelled documented (with source) or inferred.
- **Renderer.** `atlas-cinema.js` is a plain WebGL 1 depth-parallax renderer (ray-marched occlusion, haze, light; no library). Only one scene animates at a time; scenes pause off-screen and when the page is hidden; adaptive resolution caps at about 1.7 million pixels. Reduced motion (system setting or the card's "Still image" button, saved as `scripture-atlas-cinema-motion`) shows a still frame; no WebGL shows the still image. `atlas-city.js` builds the place-card block, the map-to-city flight (skipped when motion is reduced or offline) and the full-screen viewer (portrait phones get a letterboxed frame). Every image carries the label "AI-assisted reconstruction · illustrative" and a documented/inferred panel; stand-ins say "Stand-in test art · not a reconstruction".
- **Briefs and depth maps.** Researched ChatGPT briefs are in `docs/atlas-briefs/` (Jerusalem AD 30, Babylon c. 575 BC, Capernaum AD 30). `tools/depth-maker.html` makes depth maps on the owner's device with Depth Anything V2 Small (Apache-2.0, quantised ONNX in `tools/models/`, provenance in its README) and onnxruntime-web 1.31.1 (MIT, `vendor/onnxruntime-web-1.31.1/`). Base, Large and Giant Depth Anything models are CC-BY-NC and must not be added. `tools/cinema-test.html` is an unlinked motion test page.
- **Composition rule learned in testing.** Single-image 2.5D smears where a large near object touches the frame edge; keep camera moves small (strength ≤ 0.06, default 0.03) and brief images with simple foregrounds.
- **Adding a city.** Follow `images/atlas/cities/README.md`: research brief → still → depth map → review against the brief → set `review: approved` → add both files to `CITY_MEDIA` in `sw.js` → run `python3 checks/atlas-media-check.py` → bump the cache version. Pilot only Jerusalem, Babylon and Capernaum until real results are reviewed on an iPhone.
- **Pilot status (December 6, 2026):** Jerusalem AD 30, Babylon c. 575 BC and Capernaum AD 30 are approved with owner-supplied stills; their known shortcomings are listed as inferred items in the manifest.
- **Not yet verified on a real device:** iPhone Safari WebGL frame rate and battery use, the depth tool's speed and memory on iPhone, the map flight, and VoiceOver in the viewer. Tests so far ran in a phone-sized Chromium with software WebGL.

Generations background (December 6, 2026, cache v143): before the birth of Jesus the timeline scrolls straight up through 14 tall owner-made aerial paintings of one straight central road, stacked from Eden (bottom) to Bethlehem (top): `images/generations/bg/journey/01.webp` to `14.webp` (1024 x 1536 each). Each scene covers a year range in the `JOURNEY` table in the Generations source; paintings join edge to edge with no fade, and scenes load a few at a time. After AD 0 the era scenes continue as before; if the scenes fail to load, the earlier Bible Wall scenes show.

## Light/dark theme and Generations front page — December 7, 2026 (cache v147)

- **Theme.** `theme.js` loads in `<head>` on every page (added after the `style.css` link, also in `tools/build_static_pages.py`) and sets `html[data-theme=light|dark]` before paint. It follows the device setting until the visitor taps the ☀/☾ switch; the choice is saved as `scripture-atlas-theme` and used on every page. The switch goes into `.masthead` (or `.topnav`), or into any element marked `data-theme-slot`.
- **Dark colours are generated.** After editing `style.css` or the `<style>` blocks of `index.html`, `rebellions.html` or `recorder.html`, run `python3 tools/build_dark_css.py`. It rewrites the block between the `DARK-THEME` markers at the end of `style.css` and the `<style id="dark-theme-page">` tags. Do not hand-edit those generated parts; put hand-set dark rules above the marker.
- **Wall.** The painted Wall stays as artwork in both modes. Its book panel, chapter reader and map panel follow the theme (inline colours remapped at render time; see `__lightStyle` in `wall.html`). While a book is open the site back button, My Wall collection link, caption and version tag are hidden so they don't cover the panel's own back button and text.
- **Generations.** `generations.html` now opens on a scrolling family line (`#line`: one card per generation, picture, years, first KJV reference; Luke/Matthew switch), with "Watch it animated" and "Golden Thread" opening the existing film. "‹ Family line" in the film's top bar returns to the list; URL hashes (`#luke`, `#thread`, `#luke/noah`) still open the film directly. The film stays dark like video; the list and pop-up cards follow the theme (`tools/build_generations_light.py` writes `<style id="light-theme-page">`). **This page is also generated in TheFanGuys/Bible-Genealogy: port these changes there before regenerating, or they will be overwritten.**

## Open-book reader — December 24, 2026 (cache v191)

- `reader.html` shows the passage as an open book by default: aged paper, page edges, and pages that curl over by swipe, tap, the Back/Next bar or arrow keys (one page on phones, two facing pages when there is room). The Aa menu switches between **Open book** and **Scroll** (`sa-reader-book`) and between Aged and White paper (`sa-reader-paper`); dark mode uses dark paper.
- `book-view.js` (no library) lays the real `#passage` text out in CSS columns, so exact KJV text, name cards, italics, bookmarks and audio highlighting are unchanged. A page is drawn to a WebGL texture only while it is moving. Without WebGL or with Reduce Motion, pages change without the curl. The same engine is used in TheFanGuys/Forgotten-Library.
- In the book, the saved place, bookmark, note and "Play from verse" follow the first verse on the open page, unless a linked verse is on it. The Listen panel starts closed in book view unless the visitor has opened it before.
- Tested in phone- and desktop-sized Chromium only. Real iPhone Safari, VoiceOver, live audio follow-along and the offline update remain open checks.

## Highlighter and reading light — December 24, 2026 (cache v192)

- `marks.js` and `marks.css` (shared with TheFanGuys/Forgotten-Library; keep the two copies the same) add a highlighter, eraser and undo to the reader, in both the book and scroll views. The pencil button beside the ★ opens the colour bar.
- Highlights are saved in the Bible Wall's own list, `scripture-atlas-wall-highlights-v1`, under `"<Book> <chapter>"` as `{v,s,e,c,id}` only, so the reader, the Wall and the backup share them. `s` and `e` count letters in the verse text without its number. Do not add fields: the backup check rejects them.
- The Aa menu has a Light slider from daylight to lamp for the open book (`sa-reader-light`).

## Desk, reading lamp and pens — December 24, 2026 (cache v193)

- In book view the book lies tilted on a wooden desk (`#book-scene`) that fills the window. `book-view.js` and `marks.js`/`marks.css` share their code with TheFanGuys/Forgotten-Library.
- The page is tilted with CSS, so any code that measures words must run inside `FocusBook.flat(() => ...)`, and pointer positions must go through `FocusBook.point(x, y)`.
- The lamp button sets brightness, warmth and side, saved as `sa-reader-lamp`. The older `sa-reader-light` is read once and left alone.
- `reader-art/` holds the desk, lamp and cloth pictures. They were generated for this project.
- The side menu sits below the book in book view and beside the text in scroll view, as before.

## Audio strip in the open book — December 24, 2026 (cache v194)

- In book view the player is a strip in `#book-dock` that takes the pens' place while `html.listening` is set. The book never changes size for it.
- The strip is built at the end of `audio-player.js`. The original audio panel is moved into `#player-more` (the "…" window) in book view and back to `#listen-slot` in scroll view. `#listen-slot[hidden]` is still the open or closed state.
- Play starts at the first verse on the open page, using the same opt-in verse starts as Play from verse. Estimated starts still never scroll, turn pages or highlight.

## Zoom — December 24, 2026 (cache v195)

- Pinch, Ctrl+wheel or the Zoom slider in the lamp window zooms the open book from 0.36 to 2.6, saved as `sa-reader-zoom`. The words on each page never change with zoom. Text size does that.
- Zoomed out on a phone or upright tablet, the book shows two facing pages. The lamp stands behind the book and slides into view as the book shrinks (`--free` and `--z` on `#book-scene`).

## Pause button — December 24, 2026 (cache v196)

- `#listen-toggle` shows a pause sign while sound plays, and tapping it pauses. In the open book, tapping it again plays. ✕ on the strip hides the player and leaves the sound on.
- Every pause control calls `pauseAudio()` in `audio-player.js`, which also clears `playIntent` so a later page turn cannot restart the sound.

## Touching the lamp — December 24, 2026 (cache v204)

- Tapping the lamp on the desk steps through five brightness levels (30, 50, 65, 80, 100, then 30 again). Touch and hold, then slide, moves it left or right. The lamp button in the top bar opens the full menu; the lamp itself no longer does.
- The gestures are `draw.touch(box)` in `marks.js`, the same in TheFanGuys/Forgotten-Library.

## Quick find — December 24, 2026 (cache v204)

- `#quick-find-toggle` in the reader's top bar opens `quick-find.js`: all 66 books on colour-coded shelves by kind, each with a one-line main idea. The owner had the earlier page-edge category tabs (PR #193) removed; do not bring those back.
- Thessalonians are listed with Paul's letters to churches and Philemon with the prison letters. Run `node --test checks/quick-find.cjs` after changing shelves.
