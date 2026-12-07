# The Focus Word — completion plan

Working title and draft icon. Iterative The Focus Word GitHub Pages updates are authorized. Do not replace FocusWord without separate approval or call the encyclopedia complete before coverage and testing are complete.

## Current status

### Reference expansion, revision 24

The prior 17-entry reference desk was inadequate for the requested encyclopedia. A licensed STEP TIPNR derivative now adds **3,483 distinct indexed names** and **24,435 exact KJV surface occurrences in 11,642 verses**; 94 positions have multiple possible identities and must present a choice. A separate original 53-term KJV English glossary links common archaic forms. Together with the 17 previously drafted entries, the library lists 3,553 entries. The name data includes people, places and other named referents, but the shorter first-verse summaries are **not** full encyclopedic articles. STEP's AI-authored descriptions are deliberately excluded. A pinned CrossWire Smith replacement is prepared in workstream 2: 4,639 complete historic records under 4,561 headings, without the NEUU/CCEL input. The 3,810-record loss relative to the older dictionary bundle is disclosed; independently sourced Easton and original articles remain future work. The offline install must include 66 book link files, 26 letter files, the catalog index, and glossary; measure download bytes and test an actual iPhone. Next: build independently sourced full articles, grow the archaic and semantic lexicon, resolve unlinked name spellings, quantify coverage against every unique KJV token, and improve place identifications.

- [x] Discovery: Christian deep study first; general readers second; neutral editorial voice; 66-book KJV; short passages; separate free and plan positions.
- [x] Reader prototype: complete extracted KJV, navigation, local search, local notes/bookmarks and JSON backup; provisional offline cache.
- [x] Visible book/chapter jump; revised reference-style visual direction; cross-and-research home-screen icon candidate.
- [ ] Final name and visual identity approved by owner.
- [ ] Full text, research content, offline behavior, and iPhone experience independently verified.

## P0 — trustworthy foundation (release blockers)

1. **KJV edition audit.** [x] Independently compared all 31,102 verses to the current eBible USFM archive. See `KJV-COLLATION.md` for the exact archive hash, eight normalized spaces, and omitted USFM apparatus. Restore supplied-word italics in a future formatting pass.
2. **Reader reliability.** Replace fixed-length groups with reviewed section boundaries where useful while retaining 3/5/8 verse preference; test cross-chapter/book transitions, exact progress persistence, bookmarks and notes after updates. Ensure chapter mode always begins at verse one.
3. **Offline install.** Show download progress, completion, measured bytes, errors, and a retry control. Test a fresh iPhone Safari install in airplane mode, upgrades, quota limits, and interrupted downloads. Keep offline assets and runtime requests under explicit versions; bump service worker cache on every release.
4. **Editorial and rights register.** Record source, edition, license, attribution, URL, revision date, and reviewer for each bundled text, map, image, font, dictionary, and article. No borrowed reference content without reuse rights.
5. **Accessibility and security.** Keyboard, VoiceOver, focus after navigation, reduced motion, tap targets, contrast, text zoom, and safe rendering of imported notes and external links.

## P1 — the encyclopedia itself

6. **Book introductions for all 66 books.** The existing page now has all 66 distinct editorial entries and a searchable dropdown; Genesis and John retain sourced drafts. Expand the remaining entries with book-specific scholarly sources, fuller date and authorship discussions, historical setting, key passages, maps where relevant, and sourced disagreements. Mark each introduction's review status.
7. **Verse-linked explanations.** Start with frequently confusing KJV words, idioms, measures, names, and difficult sentences across all biblical genres. Each entry shows the exact verse, a contextual definition, supporting sources, and clearly labeled interpretive alternatives. Review every use before linking; never substitute wording in the Bible text.
8. **Searchable reference library.** People, places, events, dictionary terms, themes, cross-references, and cultural background. Stable IDs and explicit verse-to-entry links; avoid unreviewed generated assertions. Every person, place, word, and other entry should offer clearly labeled DuckDuckGo web and image search links for the specific term. These are optional online-only outbound searches, never substitutes for the offline card or verified sources; search images are not necessarily authentic historical depictions.
9. **Atlas and timeline.** Produce or license locally bundled base maps and annotated location layers; distinguish biblical names, modern geography, approximate routes, disputed sites, and uncertain dates. Keep a light essential set offline.
10. **Study tools.** Topic trails, reading plans with separate saved progress, passage questions, comparison of interpretive traditions, a beginner guide and a source-evaluation guide. Build only against reviewed data.
11. **External resource directory.** Curate by purpose and perspective; describe each destination, verify links, label online-only resources, and schedule periodic checks.

## P2 — publication quality

12. **Information architecture and visual identity.** Owner chooses final name and reviews desktop/mobile designs for reader, article, atlas, and search. Establish typographic scale, icon system, maps, illustrations, and compact navigation. Research material must be real and readable in the design previews.
13. **Static SEO.** Generate crawlable book, chapter, and reviewed resource pages with canonical titles/descriptions and a sitemap. Keep local notes private and unindexed.
14. **Performance and data.** Measure total offline bytes, cache strategy, search latency on older iPhones, update behavior, and storage backup/import across schema versions.
15. **Release tests and evidence.** Automated KJV integrity and link checks; manual iPhone Safari and desktop navigation, airplane-mode install, VoiceOver and keyboard, restore from backup, search accuracy, map attribution, and citation audit. Document results and open issues.
16. **Owner review.** Present release candidate, content coverage inventory, licensing register, size, test results, and remaining limitations. Continue authorized updates to the existing The Focus Word GitHub Pages site and verify each deployment. Never replace FocusWord without separate approval.

## Expanded research intake

The user supplied a broad collection of texts, manuscripts, archaeology, maps, lexicons, Second Temple sources, Talmud, Crusades, and modern Jewish/Zionism history resources. See `RESOURCE-REGISTER.md` for provisional placement and rights status. Prioritize STEP Bible data and OpenBible geocoding for vetted offline derivatives; keep museum/manuscript images and publisher articles as online links until explicit reuse rights are verified. Later-history topics belong in labeled annexes.

## Focus Word Bible Wall migration — requested

Bring the existing animated and interactive Bible Wall from `TheFanGuys/FocusWord` into The Focus Word as a first-class visual route, preserving its imagery and usable functions while making **every displayed biblical verse KJV**. Inspect the source `wall.html`, `FocusWordBibleWall.tsx`, and `images/wall/`; do not modify or replace the Focus Word site. The source currently uses React from an online CDN and fetches `bible-api.com` with `translation=web` in its chapter reader. Neither dependency satisfies the offline KJV requirement.

Implementation in progress: `wall.html` now loads local React 18.3.1 and the local KJV chapter data. The app links to the Wall, and 96 Focus Word images have been resized into local WebP assets with original and transformed hashes in `WALL-ASSET-INVENTORY.json`. The chapter reader retains selection highlights and saves selections to local notes or a Wall collection; backups include both. Syntax, asset count, and verse mapping have been checked. Browser interaction, iPhone Safari, offline installation, image provenance, and independent editorial review are still open. The Wall is live as an iterative build; iPhone, offline, and feature-parity acceptance remain open.

- **Visual and asset inventory:** Preserve the continuous perspective wall, 39 Old Testament and 27 New Testament book plaques, cinematic book art, section environment/panorama images, and available illustrated book maps. Inventory exact files and eliminate duplicate copies and 1-byte placeholder files. Retain intended image crops, reflections, lighting, parallax, transitions, and responsive presentation. Record authorship, license, provenance, attribution, dimensions, and file sizes before bundling. The owner's Focus Word repository contains the art, but repository ownership alone does not establish rights to any third-party artwork inside it.
- **Navigation and interactions:** Preserve inertial wheel/swipe/drag and arrow-key traversal, focused-book highlighting, book search/type-to-find, plaque selection, book detail screens, chapter list, illustrated map hotspots, map/list switch, image pinch/double-tap zoom and pan, back navigation, chapter-to-chapter navigation, and the existing text-selection highlight colors/actions where they can be adapted. Audit the source's exact controls against an acceptance checklist before declaring feature parity.
- **KJV integration:** Use The Focus Word's bundled `data/books.json` and `data/01.json`–`data/66.json` as the single reading source for the Wall. Remove the WEB API fetch and any fallback that can show a non-KJV translation. Link Wall book/chapter/verse selections into the main reader's stable reference hash (`#book.chapter.verse`). Keep chapter text, selections, copied verses, saved highlights, and study actions in KJV. Verify references and text against the original KJV source during the edition audit; label existing edition conventions accurately.
- **Personal data:** Map Wall highlights into a documented The Focus Word storage namespace with export/import coverage. Replace Focus Word's journal/canvas postMessage actions with working The Focus Word destinations or equivalent local actions, preserving the selected KJV text and reference. Do not silently discard an action that existed in the Wall.
- **Offline and performance:** Bundle required runtime code locally or port the Wall to plain HTML/CSS/JS so it has no CDN requirement. Include essential artwork in a versioned offline download, display measured bytes and download progress, and provide an explicit optional download for large art/map sets if necessary. Test Safari touch gestures, scroll conflicts, memory, update behavior, reduced motion, keyboard access, VoiceOver names, image failure fallbacks, and airplane mode. Keep the Wall reachable from the app's primary navigation.
- **Map accuracy:** Review each illustrated map and hotspot as artwork versus historical geography. Add dates, source references, uncertainty labels, and clear visual treatment for approximate or disputed locations before presenting a map as geographic fact. Retain decorative art when appropriate, but label it as illustrative.
- **Acceptance:** Compare each Wall screen and interaction with Focus Word on iPhone Safari and desktop. Verify all 66 books, every accessible chapter, KJV-only displayed text, restored highlights, offline operation, and asset attribution. Document remaining gaps and obtain owner review before calling the Wall feature complete.

## Site icon and thumbnail

The supplied navy-and-gold cross, world map, and open-Bible image is the source artwork for `icons/icon-180.png`, `icon-192.png`, and `icon-512.png`; the current manifest and Apple touch icon point to those resized versions. Treat it as the provisional site thumbnail/Home Screen identity pending owner approval. Inspect legibility at small sizes, image cropping, background fill, and iPhone Safari installation before approving the final icon.

## Immediate next build slice

### Reference cards, revision 23

The reader and Wall now share a local, keyboard-accessible explanation dialog. Matching is scoped by exact verse reference, with aliases for variant KJV spellings; tapping a linked term opens a short card, then a full local reference entry or the atlas for places. Current coverage is **17 entries** (the previous six plus nine atlas places and two people). These are passage-grounded drafts, not comprehensive coverage or a scholarly sign-off. The Wall preserves existing highlight actions; matching inside a highlighted text segment is intentionally left to review. Next: pin and audit the 1915 ISBE transcription and NEUU dictionary dataset, build a normalized person/place/term index with source and identity disambiguation, audit every match across all 31,102 verses, and add cited long-form articles. Record measured indexed verse and entity coverage rather than claiming every occurrence from a title match.

- [x] Add a searchable reference landing page and six verse-linked editorial draft entries. Expand coverage across the canon.
- [x] Add structured Genesis and John introduction drafts with passage links and online-only source citations. Expand coverage across the canon.
- [x] Replace the coordinate plot with a satellite and 3D terrain view, a labeled Street detail switch, and a satellite fallback. Add local Bible context and multiple KJV links for the initial nine places. Imagery and terrain tiles require internet; city-scale satellite detail is limited by the 10 m source resolution.
- [ ] Expand place coverage beyond nine using attributed OpenBible.info or History Globe CC BY 4.0 data; add source-specific uncertainty and verse-to-place links. Test map tilt, zoom, layer switch, and responsiveness on an actual iPhone. Plan an offline geographic basemap rather than implying streamed tiles are cached.
- Inventory Focus Word Wall controls and assets, then implement its offline KJV chapter reader and visual navigation in The Focus Word.
- [x] Add measured offline file count/bytes and a retry control for interrupted downloads (service worker v8).
- [ ] Verify fresh iPhone Safari download, airplane mode, update behavior, and large-art storage quota in person.

## Owner decisions still open

- Final name (The Focus Word is provisional) and icon acceptance.
- First reference emphasis: archaic words, places/maps, or historical context. Current working order: archaic words → context → maps.
- Who may sign off scholarly articles, and whether the owner wants to review every article or approve editorial batches.
- Whether the Apocrypha is explained in a reference article only or becomes a separate optional text collection later.


## Formal audit response — November 25, 2026 (commit a82b31c)

The external AI role audit graded the working app C and the research-grade goal D. These are audit findings, not a completed independent re-audit. Recheck counts against each future release. The goal of straight A means every gate below has recorded evidence; no grade is self-awarded solely because tasks were checked off.

### Gate 0 — publication integrity (first)
- [ ] State the site's historic Christian confession in its own editorial standard and Jesus article: Jesus Christ is the eternal Son of God (John 1:1–3); he died for our sins according to the Scriptures, was buried, and rose again on the third day according to the Scriptures (1 Corinthians 15:3–4). Have the owner review the exact wording. Keep biblical text distinct from commentary; label historical debate without ambiguity about the site's confession.
- [x] Replace NEUU Easton/Smith distribution with pinned CrossWire Smith in PR #3; verify Pages deployment and cache purge before treating live remediation as complete. Original audit criterion: identify the exact CCEL XML editions and transcription permissions, document written permission or an independently cleared replacement, and make the public bundle match that decision. If permission is unresolved, remove the bundled 8,449 entries and related cached copies from the live deployment, while retaining original articles and indexes. Record upstream 5,000-character truncation wherever excerpts remain.
- [ ] Correct sources.html: identify EOX imagery, Mapterhorn terrain, OpenFreeMap street tiles, the map engine, and Wall artwork with exact version, provider, attribution, use terms, online requirement, and last check. Remove the inaccurate no-third-party-layer assertion.
- [ ] Update RESOURCE-REGISTER.md to separate currently bundled material, cleared reuse, conditional candidates, and online-only links; record original hashes and transformations. The KJV collation is reported as 31,102 verses with zero differences under documented normalization; independent source-file reproduction and omitted USFM conventions still need explicit verification.

### Gate 1 — working reader and honest discovery
- [ ] Link About this book from the reader for all 66 introductions, including deep links and keyboard access. Confirm each book route.
- [ ] Rename “Search every entry” to the actual title/identity/category scope until article-body and verse searches exist. Show scope and result limits; distinguish duplicate names by identity, era, and verses.
- [ ] Move “Review next entry” and device-local ✓ reviewed controls behind clearly marked author mode. Public editorial status requires a recorded reviewer, date, decision, and evidence, never a visitor's local click.
- [ ] Fix dictionary dialog error handling after close/navigation, and load only relevant index shards. Validate backup schema, lengths, keys, and values; save a recoverable previous backup before replacement and test corrupt inputs.
- [ ] Benchmark full-Bible search on an actual target iPhone; move scan/index work off the UI thread, expose all results through pagination, and record query latency and interface responsiveness.

### Gate 2 — researched content, measured coverage
- [ ] Review 64 remaining draft book introductions one by one for authorship, dating, structure, genre, interpretive claims, book-specific scholarly sources, uncertainty, and theological coherence. Record reviewer/date; do not claim all 66 reviewed because all 66 exist.
- [ ] Publish a coverage ledger with separate counts for KJV verses, distinct indexed names (audit: 3,483), indexed occurrences, atlas locations (audit: 270), historic dictionary entries (audit: 8,449, subject to rights), short cards, full cited articles, and reviewed articles. Recompute automatically per release.
- [ ] Build articles in batches beginning with Jesus, high-use people, places, archaic KJV words, and hard passages. Every article starts with a direct answer, then precise KJV links, primary/historical evidence, relevant dating, competing identifications or interpretations, claim-level citations, source editions, uncertainty, and reviewer/date/status. Human review must check imported nineteenth-century assertions.
- [ ] For each place, distinguish biblical name, proposed modern site, contemporary city, archaeology, and modern imagery; cite site-specific evidence and alternatives. A geographic index point alone is not archaeological proof. Expand beyond 270 by evidence and identity quality, not a quota.

### Gate 3 — atlas, offline behavior, and accessibility
- [ ] Disclose 1.3× terrain vertical exaggeration in the atlas UI; label modern imagery/street data and online-only elevation/tiles. Pin the map engine as a local versioned asset if its license permits, with integrity and update record. Provide genuinely local place cards and an offline geographic fallback; do not count streamed imagery or map engine as offline.
- [ ] Establish consistent header, passage picker, and navigation across reader, reference, atlas, and optional Wall. Remove maximum-scale=1 from Wall; verify readable minimum mobile type, zoom, tap targets, focus, contrast, and reduced motion.
- [ ] Test a real iPhone Safari installation with airplane mode, first download, interrupted download, update, quota, Wall art and gestures, map fallback, search, and backup restore. Record device/iOS/browser versions, build SHA, steps, observed results, defects and retest. Run VoiceOver and keyboard tests. Automated link, license-manifest, KJV integrity, missing citation, and broken reference checks complement device tests.

### Release evidence and order
1. Repair critical confession/rights/sources statements, then route and status truthfulness.
2. Fix reliability and record real phone/offline/accessibility tests; release measured fixes.
3. Review introductions and a bounded article corpus; publish honest coverage metrics.
4. Expand the corpus and geography in cited batches; repeat quality and regression checks.
5. Seek an independent follow-up audit using the published evidence. An A requires verified integrity, licensed assets, substantive reviewed explanations, reliable navigation/search, accessible phone use, and a truthful offline claim.

Owner-authorized iterative GitHub Pages deployment continues; verify the live deployment and cache version after changes. Do not replace FocusWord without separate approval.


## Execution board — audit-to-A build plan (owner direction, November 25, 2026)

This board supersedes the older “Immediate next build slice” when priorities conflict. Iterate on the authorized live The Focus Word site in small, working deployments. No invented completion dates or fictional human sign-offs. Record actual commit, test evidence, and coverage after each slice.

| Sprint | Work to ship | Done when |
|---|---|---|
| 1. Truth and access | Publish the full confession in editorial standard and Jesus article; correct sources page and online labels; add all 66 reader → introduction links; scope search wording; remove public review controls; fix Wall zoom restriction. | Owner's confession text is present with John 1:1–3 and 1 Corinthians 15:3–4; all 66 links resolve; public claims match code; iPhone can zoom the Wall. |
| 2. Offline dictionary and reference engine | Trace NEUU inputs and exact reuse terms while retaining the current dictionary through assessment; if unresolved, replace via a documented independent Easton/Smith transcription and re-run import. Build an identity-aware index by book/verse, alias, person/place/term type and same-name disambiguation. Preserve 8,449-entry functionality or report a measured replacement count. | Provenance, hashes and attribution are recorded; every published dictionary file is covered; no silent truncation; lookups open the correct identity from reader and Wall without loading all 26 indexes. |
| 3. Research content | Review all 66 introductions; create real, original articles for key figures, locations and old KJV expressions; upgrade place cards with period, role, proposed identification, archaeology, alternatives and precise sources. Prioritize Jesus and high-frequency entries; continue in batches until every indexed person/place and every identified unfamiliar term has at least a useful answer, then deepen articles. | Coverage dashboard separates index, short answer, full article and reviewed counts. All 66 introductions have recorded source/review states; no generated placeholder passes for a researched article. |
| 4. Navigation and search | One passage picker and predictable header across reader, reference, atlas and Wall; full-text and verse reference search with indexed aliases and pagination; search in a worker; robust error and empty states. | Actual phone measurements show usable typing and scrolling during full search; all results reachable; ambiguous names present clear choices; every destination has a route back to the verse. |
| 5. Atlas and visual polish | Local versioned map engine; online modern satellite/street/terrain labels and 1.3× terrain disclosure; local offline place list and geographic overview; source-specific confidence and evidence; readable mobile typography and Wall controls. | Each mapped marker has a local card and verse route; online layers fail gracefully; modern and ancient labels cannot be confused; iPhone pinch, tilt, zoom and layer switching have recorded checks. |
| 6. Reliability and independent re-audit | Validate import and retain recovery copy; test service-worker updates, storage quota, offline reading/Wall/reference, VoiceOver, keyboard, reduced motion, and text scaling. Generate automated KJV integrity, broken link, missing evidence and provenance checks. | A test matrix lists device, OS, build SHA, pass/fail and retest. Submit an evidence packet for independent audit, address findings and repeat until each domain passes. |

### Editorial production rules
- The index is a discovery aid, not the finished encyclopedia. For each indexed person/place and each selected KJV term, provide at minimum a direct local answer, relevant exact verses, disambiguation and a clearly labeled status. Do not claim universal term coverage until the term inventory has been audited against every verse.
- Article layout: direct answer → biblical evidence → relevant historical/linguistic evidence → debated points → precise sources and editions → editorial status. Put original synthesis in The Focus Word; historic dictionary text is a clearly labeled historical source.
- Review queue: draft → fact checked → theological checked → publication reviewed. AI assistance is disclosed as drafting or checking, never impersonated as an independent credentialed scholar. Owner can approve publication text; outside scholarly sign-off is recorded only when it actually occurs.
- Track counts in generated release evidence: 31,102 verses; 66 introductions (reviewed separately); indexed names and verse matches; locally explained identities; full/reviewed articles; places with evidence cards; KJV term occurrences; bundled dictionary entries; offline bytes. Automated counts never substitute for article quality.

### Release acceptance scorecard
- **Theology:** the stated confession is unmistakable; no site-authored entry contradicts it; difficult readings are labeled as interpretations.
- **Sources and rights:** exact dataset and asset provenance and credits match the deployed files; dictionary-source question is concluded with documented basis or replacement.
- **Research:** 66 genuinely reviewed introductions; useful answers for indexed entities and selected terms; material historical/geographic claims have specific citations and uncertainty.
- **Product:** complete KJV reader and Wall use the same verses; every book intro reachable; search complete and responsive; backups recoverable; consistent navigation.
- **Field:** actual iPhone Safari, VoiceOver, keyboard, offline update, map fallback and Wall controls pass the recorded matrix.
- **Audit:** independent follow-up scores each domain against published evidence; unresolved critical/high defects block an A claim.

Start Sprint 1 immediately, then proceed through the board. A numerical target for article count is a planning measure only; the required outcome is broad useful coverage plus demonstrably reviewed depth.

## Separate-chat execution

Use `WORKSTREAMS.md` for seven numbered chat assignments, branch/PR boundaries, integration order, and required handoff. The integration chat maintains this plan and verifies deployed SHA and field evidence. Workstreams can proceed concurrently without treating another chat's work as finished.

## Historical witness collection — edition-first intake

Build offline full-text readers from independently documented editions after the dictionary deployment. Candidate choices are Project Gutenberg Whiston *Antiquities* (#2848), Perseus Church–Brodribb *Annals* (CC BY-SA 4.0, especially 15.44), Project Gutenberg *Didache* (#42053), and Project Gutenberg Roberts–Donaldson *Writings of the Apostolic Fathers* (#77576) for 1 Clement, Polycarp and the authentic shorter Ignatian letters. Candidate Cureton 1855 *Spicilegium Syriacum* for Mara bar Serapion needs exact digital transcription inspection. Store edition, translator, rights, file hash, attribution, modifications, size and reviewed passage anchors. The Didache's compilation date is debated; do not present AD 50–70 as settled. Ignatius has authentic/expanded/spurious textual traditions; label each distinctly. Josephus *Antiquities* 18.3.3 has disputed Christian wording; 20.9.1 refers to James. Tacitus *Annals* 15.44 attributes the execution to Pilate. Mara's wise king is not explicitly named.

Make the full original historical text navigable by book/chapter/section and cite linked passages from original explanatory cards. Keep direct evidence, manuscript variation and modern discussion visually separate. Do not imply that these sources prove every claim or adopt the site's theological confession.

## Reference navigation consolidation

The research links directory now lives under the existing Reference Library at `reference.html#research-sources`. The old `resources.html` URL redirects there. The offline entry browser and historic dictionary remain on `reference.html`; `sources.html` retains source provenance and editorial standards. Verify the anchor, old bookmark redirect, mobile layout, and offline load on deployment.

## Reference source intake guide

The Reference Library now lists 13 sources or source families by deployed status and full-local-import potential. Four entries describe currently bundled KJV, STEP names, selected OpenBible locations, and Smith; the others are candidates/evaluation items only. Next imports: full BSB text with edition/verse collation, original-language word data, cross-references, then exact public-domain encyclopedia editions. Track actual imported bytes and coverage in the release ledger; the intake guide is not a claim that those candidates are already installed.

## Next release target — Place Atlas

The atlas is the next product workflow after the source guide. Acceptance: audit the existing 270 selectable atlas records and their local evidence; add substantive in-app cards for named cities with exact KJV passages, proposed current site, alternate identification when contested, historical setting, confidence and source trail; connect relevant reader/Wall name cards to the correct place ID. Publish separate counts for mapped points, useful evidence cards, and independently reviewed cards. Keep essential place cards offline. Measure payload and test no-network list/card behavior. Test close zoom with English modern labels and preserve the existing 10 m satellite detail limit; label ancient basemap and route overlays as reconstructions. Verify iPhone Safari pan, tilt, markers, layer switch and fallback before claiming device success.

Dataset order from the attached November 25 source list: (1) use pinned OpenBible.info CC BY 4.0 geocoding records and uncertainty; (2) cross-check ancient names and alternate sites against a pinned Pleiades release (CC BY 3.0); (3) evaluate CAWM CC BY 4.0 ancient basemap for an optional online layer while retaining modern street detail for city zoom; (4) consider UBS MARBLE routes CC BY-SA 4.0, reviewed per route, and Itiner-e Roman roads CC BY 4.0 for a clearly dated later layer. DARE and AWMC GIS need exact current file/terms checks. No external tile service is an offline basemap by itself. Record attribution, download hashes, size, transformations and cache behavior in the resource register before bundling.

### Atlas release ledger — November 25, 2026

Merged workstream 4 PR #9 (atlas merge SHA `852670b4625f22ce81b5af727bdc40ba0c98dbb7`): 270 mapped points remain in the local OpenBible-derived index; 22 receive original expanded city evidence drafts (20,222-byte JSON), with explicit uncertainty, selected KJV passages and source trail. Independently reviewed cards: **0**. Other 248 cards retain brief indexed context. A coordinate-only schematic supports map failure/offline use; it is not a licensed terrain basemap. Offline CORE includes the evidence JSON, while modern satellite, elevation, street tiles and map engine require the network. Syntax and referential integrity checks passed; iPhone Safari, VoiceOver, offline upgrade and live Pages tests remain release checks. New OpenBible/Pleiades/CAWM imports have not occurred in this change.

## City imagery handoff — November 25, 2026

The atlas now offers direct online Google Earth and Google Maps satellite links for every one of the 270 proposed points. These provide modern city close-ups without claiming Google's imagery is an ancient reconstruction or bundling it offline. The in-app 10 m Sentinel mosaic stays as-is. Check the links on iPhone Safari and assess any future high-resolution in-app provider's access terms, attribution, key/billing needs and offline restrictions before adoption.

## CAWM Ancient World layer — November 25, 2026

An online-only reconstructed ancient map style was added using the official CAWM XYZ tile endpoint and CC BY 4.0 attribution. It supplements the modern satellite and street modes; it does not sharpen satellite photography. Source availability is an open release risk: a Jerusalem tile request returned HTTP 503 in the development environment and a cloud browser reported a protocol error. Test at least one tile and map switch on iPhone Safari; keep the offline schematic and place cards. Do not claim CAWM tiles are available offline or identify a site solely from a historical label.

## Audio listening feedback — November 25, 2026

The owner listened to the live Michael Armenta narration and approved the voice. On Genesis section 001 the owner observed about 29–30 seconds of introductory speech before the Bible text begins. This is a user observation, not a measured chapter or verse timestamp; do not apply it automatically to other sections. The audio player offers a manual 30-second skip. Phase 3 must determine and verify the actual scripture start and chapter/verse boundaries for every section before automatic skipping, highlighting, or tap-to-seek. Confirm audio behavior on an actual iPhone separately.

## Audio phase 2 offline follow-up — November 25, 2026

Phase 2 player now offers an explicit save/remove control for the current original 128 kbps recording section. It checks available storage, downloaded byte length, and Archive-provided SHA-1 before saving in a separate Cache Storage namespace; saved audio is prepared as a local blob for offline playback, while the Bible's ordinary offline download excludes MP3s. Previous/next recording controls navigate to catalog section starts. Catalog labels cover 1,189 chapters but internal starts in 127 multi-chapter recordings remain untimed; text chapter controls do not seek audio. Deuteronomy 25 and Acts 10 overlap. This is functional section-level playback, not chapter-accurate completion. Field-test on iPhone Safari: download, airplane mode, play, resume, deletion, quota failure and storage eviction; confirm source quality and alignment beyond the owner-approved Genesis voice sample. Phase 3 verse highlighting remains pending exact chapter and verse timing.

## Owner-assisted chapter timing — November 25, 2026

The audio reader includes an optional manual chapter-start workspace. While a matching section is loaded, the owner can select a chapter, mark the exact playback position, revise or remove it, and continue to the next unmarked chapter. Marks autosave on that device under `scripture-atlas-audio-chapter-tags-v1` and export as `scripture-atlas-chapter-tags-v1` JSON for upload to this chat; a validated restore input is available. Export bundles original section file, Archive SHA-1 and byte count, `book.chapter` and absolute `startMs`, capture date and an `user-marked-unreviewed` label. An imported file must match the app's section inventory. User marks do not change released chapter navigation until independently checked against the recording and KJV and promoted to a reviewed timing sidecar. No verse timings, spoken-verse highlighting or tap-to-seek are claimed. Check iPhone Safari tagging, browser storage and exported file import before sign-off.

## Audio player UI consolidation — November 25, 2026

Chapter selection and **Mark start now** appear beside Play/Pause in the same audio player. Playback clock and saved mark progress remain visible; chapter and recording navigation, speed, seek, offline controls, and the mark list/export stay in the same panel. The expandable area holds saved marks, corrections, import and export. Manual marks remain device-local, unreviewed, and do not drive automatic chapter seeking or phase 3 verse highlighting. Reconcile `index.html` and `sw.js` with the concurrent phase 3 PR before integrating it.

## Unified audio timing console — November 25, 2026

The audio player now has a single manual timing console with four actions: Start chapter, End chapter, Start verse, End verse. Buttons remain disabled until the matching recording is loaded (and end requires an existing start); the last action lights up and a saved-time status confirms capture. Chapter and verse are selected within the same panel. Each mark records milliseconds against the original section and is labeled unreviewed. Existing chapter marks stay in `scripture-atlas-audio-chapter-tags-v1`; verse drafts use `scripture-atlas-audio-verse-drafts-v1`. A combined export `scripture-atlas-audio-timing-drafts-v1` includes both and can be restored alongside older chapter or verse export formats. User marks do not activate public chapter/verse seeking or highlighting. Phase 3 PR must reconcile its separate verse capture UI and preserve these local marks before merge.


## Compact recorder controls — November 25, 2026

The audio timing workspace now presents two compact, dimensional, illuminated start controls beside playback: Chapter start and Verse start. Capturing a later start in the same source section automatically closes the latest earlier open mark of that kind at the exact same millisecond. Existing explicit end times remain in the saved and exported draft data; the import schema is unchanged. A start for verse 1 of a new chapter can close the prior open verse in that recording. The next selected chapter/verse advances after capture. These marks remain owner drafts and do not activate public chapter seeking, verse highlighting or tap-to-seek. Verify the visual and touch behavior on an actual iPhone Safari; reconcile shared index.html and sw.js with integration and phase 3 PR #17.


## Audio transport and timing progress — November 25, 2026

The playback transport now uses a square raised Play/Pause control with a centered CSS icon; its accessible name and symbol change with playback. Adjacent controls are labeled Previous chapter and Next chapter and move Bible text only. The timing console shows per-chapter verse start counts, closed counts, chapter start status, and a selectable verse grid: unmarked, open start, or closed. These are locally saved owner draft marks, not reviewed synchronization. The final verse/chapter end may remain open until a next start or independent review. Verify iPhone Safari layout, touch targets, playback and persistence on an actual device.


## Matched chapter controls — November 25, 2026

The chapter transport now has three matching square raised controls. Last chapter and Next chapter use muted arrow faces around the red Play/Pause center. The left label is Last chapter; these two controls still navigate Bible text only until reviewed chapter audio offsets exist. The Play/Pause accessible label and icon change with playback. Check the compact layout and touch targets on actual iPhone Safari.


## Compact reading and timing view — November 25, 2026

The transport uses three evenly aligned circular metal-style controls in a single trim. The center Play face is neutral at rest and lights red with a Pause symbol while playing. Existing Last/Next controls navigate Bible text only. Owner draft chapter/verse start ticks appear on the recording seek bar in source-section time (gold chapter, green verse). Untimed verses cannot be placed on a time axis; the compact chapter count shows marked versus total, and the numbered grid remains available in collapsed details. On a narrow screen while passage text is visible, the same two REC controls dock at the bottom for marking while reading; no duplicate capture controls or new timing schema. Export and corrections live in collapsed details. Verify iPhone Safari safe-area, scroll, persistence and all marker positions on device; marks remain unreviewed and do not enable highlighting.


## Reader timing dock correction — November 25, 2026

The long audio storage/source explanation now lives in a collapsed Audio downloads and details section before the Bible passage. On narrow screens when the passage is visible, the existing chapter and verse REC controls form a fixed bottom reading dock with a compact Play/Pause control; the dock no longer requires audio metadata to appear. The passage gains bottom breathing room so the dock does not cover its last line. The same two REC buttons remain the source of timing marks. Verify on an actual iPhone Safari, including scrolling, keyboard/safe area, playback loading, button availability and updates after cache activation. Draft marks remain unreviewed.

A candidate automation route is offline forced alignment of the exact original MP3 sections against independently verified spoken KJV transcript chunks, producing provisional chapter/verse starts with confidence and review flags. Introductory speech, announcements, omissions and re-readings require segmentation and listening review; do not promote automated marks directly to reviewed highlighting.


## Audio timing reader polish — November 25, 2026

The owner reported that the recorder progress and export sections occupy too much of the iPhone reading view, and that the docked Play and REC faces are off center. The timing progress, chapter grid, and export/restore controls now live under a collapsed “Timing progress and tools” menu. The dock's icon is drawn without a hidden text glyph, and REC faces are centered relative to each button. Capturing a chapter start advances the reader text one chapter when the displayed chapter matches the marked chapter and a further chapter remains in the same recording. The audio clock does not jump: the mark is the time at which the next chapter begins. Draft marks remain unreviewed and do not drive synchronized highlighting. Confirm the layout and navigation on an actual iPhone Safari before closing this field issue.


## Owner requirement — assisted audio timing (November 25, 2026)

The owner wants AI or another automatic tool to help mark chapter and verse boundaries in the **exact Michael Armenta LibriVox KJV recordings used by The Focus Word**, rather than manually tapping every start. Treat assisted timing as an explicit phase 3 deliverable. Investigate an offline batch forced-alignment workflow (for example, WhisperX or Montreal Forced Aligner) against the pinned recording files and a checked transcript of what is actually spoken. The approximately 29–30 seconds of introductory speech observed by the owner must be identified per file, not assumed to be identical across all 127 sections. Preserve the original-file timebase, section identifiers, chapter mapping, and current chapter/verse draft import/export format; keep owner-entered marks and use them as review anchors rather than discarding them.

Start with one verified passage and record its source file/hash, transcript differences, proposed word/verse/chapter times, alignment method, and measured boundary error against listening review. Surface low-confidence, omitted, repeated, or extra speech for correction, then expand in batches with a review queue and coverage counts. An automatic candidate must never silently become a reviewed timestamp. Only reviewed verse intervals may enable spoken-verse highlighting and tap-to-seek; personal highlights stay separate. Report the exact chapters and verses reviewed, what remains unverified, and actual iPhone Safari results. The workflow should produce a portable timing export the owner can inspect and upload for review, while keeping manual marking available as a fallback.

## Bible journeys release handoff — November 25, 2026

Added a separate Bible journeys entry point within Place Atlas using the owner-supplied single-file journey tool (`journeys.html`, 5,263,217 bytes). It contains ten journeys and 279 stops; static build checks confirmed embedded data and script syntax. Drawn map and KJV passages are local; optional DARE and OSM tile layers and web fonts require internet. The original journey source files remain in the supplied ZIP; further editing should move them into a maintainable source tree. Remaining checks: reconcile embedded KJV against the app's verified edition, validate source rights/version for map geometry and stop claims, run real iPhone Safari and airplane-mode offline download, then record observed results. This release does not establish independent editorial review of all stops.

## Identity-specific reference batch — November 26, 2026

Five original editorial drafts now enrich distinct indexed identities: Mary the mother of Jesus, Mary of Bethany, Mary Magdalene, John the Baptist, and John son of Zebedee. The editorial overlay rises from 13 to 18 identity records; all five additions have a direct answer, contextual explanation, and exact KJV passage links. This is draft content, not independent scholarly or owner review. Existing 3,483 indexed names remain a discovery index, not 3,483 completed articles. Offline service worker v63 includes the revised overlay and cards. Reader/Wall tap-to-card behavior and iPhone update need live verification after deployment. Workstream 3 PR #5 remains separate for introductions and four other articles.

## Place and KJV wording batch — November 26, 2026

Five local place topics (Caesarea, Capernaum, Damascus, Joppa, Nazareth) have contextual drafts attached to both existing place and atlas card IDs. Their modern city identifications follow the already pinned OpenBible geocoding source; the cards state that a city marker does not locate a biblical house, road encounter, or synagogue, and Capernaum retains its alternative site. Five existing KJV glossary topics (conversation, countenance, draught, meat, quick) now have passage-specific definitions and explanatory drafts. This adds 15 overlay records representing 10 distinct topics; overlay total rises from 18 to 33 records. The underlying 3,483-name index, 53-word glossary and 270 atlas markers are unchanged. All new IDs and evidence verse targets were checked against the local data; no independent editorial or iPhone review is claimed. Offline cache v64 includes the updated text and card script. Recheck real reader and Wall links after live deployment. Workstream 3 PR #5 edits other files and remains a separate integration decision.

## Full reference coverage audit — November 26, 2026

The indexed name catalog has 3,483 identities: 2,681 people, 746 places and 56 names/titles. Only 18 indexed identities have original editorial overlays. The 53-word KJV glossary has five fuller contextual overlays. Smith's historical dictionary has 4,639 records, but title matching is not an identity proof: 1,386 indexed identities have an unshared spelling matching at least one Smith heading, 1,740 have a shared spelling matching a Smith heading, and 357 have neither an original overlay nor any exact Smith title match. These buckets overlap with editorial overlays; do not sum them as completed articles. The 46 local legacy entries include ten overlay records, including paired place and atlas IDs for five topics. The reference reader now exposes full historic articles for shared spellings as explicitly unverified candidates, while keeping the indexed identity distinct; it does not silently attach a same-name article. Cache v65 covers the code change. Next: resolve identity-to-source relationships by passage and edition, expand missing word inventory across all KJV text, write direct contextual answers for indexed names, and review article claims. Count indexed, candidate-source-linked, directly explained, full cited and independently reviewed separately.

## Reference completion handoff — November 26, 2026

The owner rejected five-to-ten-topic releases as the path to the requested comprehensive reference work. The next chat should work across the whole corpus: every indexed person/place/title and an audited inventory of unfamiliar KJV words, with passage-specific identity and meaning. Do not call an index quote, a same-spelling dictionary candidate, or a historic entry a completed explanation.

Current main after PR #36 is merge commit `81b679ad17cfc65e77b65d62b735f7443935269f` and service-worker cache v65. PR #34 added five distinct Mary/John editorial drafts; the owner verified Mary of Bethany from Luke 10:39 and John the Baptist from Matthew 3:1 on iPhone. PR #35 added five place topics and five contextual KJV-word topics, represented by 15 overlay IDs including paired place/atlas cards; live v64 files were checked, but iPhone content testing was not reported. PR #36 exposed clearly qualified links to Smith's full historic articles for shared-name identities; live v65 files were checked, but an installed iPhone update and interaction test were not reported. The overlay file has 33 records: 18 distinct STEP indexed identities, five KJV glossary IDs, and ten paired local place/atlas IDs for five place topics. Those counts are not independent reviews.

Coverage measurement from the pinned catalog and Smith index: 3,483 distinct indexed identities (2,681 people, 746 places, 56 names/titles), 24,435 linked name occurrences, 53 glossary headwords, 4,639 Smith historical records. Eighteen indexed identities have original editorial overlays. 1,386 indexed identities have an unshared title matching a Smith heading; 1,740 share a title matching Smith; 357 have neither an overlay nor an exact Smith title match. Buckets overlap and historic title matches are not proof of identity. Zero independent editorial reviews are documented for these recent overlays. Audit all KJV tokens and senses before claiming word coverage.

Next implementation: build a reproducible coverage ledger from the pinned source files; generate a review queue for all unaddressed identities and KJV terms; improve exact verse/identity disambiguation, including unmatched STEP references, without publishing its unreviewed AI descriptions as scholarship. Use licensed or public-domain exact editions only after version, rights, hash, attribution, and transformation checks. Link a historical article to a specific identity only after passage evidence; retain qualified same-spelling candidate links otherwise. Provide useful direct answers, precise verses, source editions, uncertainty, and review states in broad, validated corpus passes rather than tiny manual batches. Preserve reader and Wall popups, offline function, JSON backup, and existing content. Coordinate open workstream 3 PR #5, which changes introductions and original entries, before merging overlapping files.

Phone field evidence reported by owner: v62 offline download complete at 345 files/29.4 MB; reader, Reference Library, Place Atlas, Bible Wall and Bible Journeys opened offline; Wall swipe/book/illustrated-map zoom, atlas pan/zoom/layer/marker cards including Ancient World, journey movement/timeline/details, and larger text appeared to work. Offline audio and backup restore were skipped. Device/OS/build metadata, VoiceOver, update test, v64/v65 installed behavior, and independent content review remain open; do not recast the owner's quick checks as a full formal test matrix.

## Reference v73 release and remaining phase — November 26, 2026

PR #44 merged as `723258014a7ffe35cf088e59a7b159ae8da9feca`; its GitHub Pages build succeeded, and the live site served service-worker v73, reference-cards.js fetching contextual v73, 1,094 contextual drafts, and a sample new Abda card. A full local generator run over the deployed 66 KJV books, 66 link indexes, 26 identity shards, Smith indexes, glossary, overlays and atlas reproduced 1,112 directly explained identities: 1,094 short contextual drafts plus 18 full cited drafts. The 239 new drafts are 200 reverse son/daughter relationships requiring both names to be singly linked and 39 literal geographic forms without invented modern coordinates. Existing 855 contextual drafts were unchanged. Integrity checked 24,435 name positions, 94 ambiguous positions, zero structural errors; Python and modified JS syntax passed. These checks do not establish independent scholarly review or iPhone interaction.

The remaining reference-phase acceptance target is useful passage-specific in-app explanations for the 2,371 indexed-only identities and the identified unfamiliar KJV terms, with exact verse links, distinct same-name identities, uncertainty, source trails, and honest review labels. The 84 glossary headwords occur as exact tokens but their senses still need context review; the 12,676-token inventory is an audit denominator, not a demand to define every ordinary word. Prioritize a reproducible whole-corpus missing-content queue, researched place identities outside the 270-map-record atlas, explicit passage evidence for person/event context, and term-sense coverage. Do not inflate counts using first-verse index quotes, unverified Smith heading matches, or automatically generated generic text. Coordinate PR #5's 66 introductions and four expanded articles without overwriting its entries/introductions. Preserve exact KJV, reader/Wall/Library card links, local corrections and JSON backup/import, offline assets and v73+ cache versioning. Finish with full regeneration, integrity and meaningful card checks; record actual iPhone edit/reload/export/import/removal, airplane-mode update and Pages SHA separately. No identity or glossary article is documented as independently reviewed yet.

## Reference role pass — November 26, 2026

PR #46 added 53 passage-bound literal person-role drafts across the whole remaining identity index and regenerated the ledger. Current measured coverage is 1,165 directly explained of 3,483 distinct identities, 2,318 indexed only, 18 full cited drafts included in the explained total, zero independently reviewed. All 84 glossary headwords still need sense-by-passage review. These short drafts are not biographies, place identifications, or independently reviewed articles. Continue source-checked person/place research and term sense linking across the full corpus. PR #5's introductions and entries remain separate. See REFERENCE-COVERAGE-HANDOFF.md for method, checks and device/deployment gaps.

## Reference family and source-candidate pass — November 26, 2026

The next whole-index pass adds 176 direct passage cards across family lists, explicit genealogy, and geographic forms. Regenerated coverage: 1,341/3,483 directly explained, 2,142 indexed only, zero independently reviewed; 84 glossary headwords still need sense-by-passage review. The 787 exact-cited Smith overlaps are candidate research relationships only, including 526 indexed-only identities. Continue source-specific writing and identity disambiguation; never count historic source overlap as an explanation. See REFERENCE-COVERAGE-HANDOFF.md for checks and live/device test status.

## Historic exact-citation navigation — November 26, 2026

A 54 KB offline mapping exposes 787 single-title Smith entries only where the historic article cites an exact KJV passage linked to the distinct STEP identity. Of these, 526 identities remain indexed-only: source visibility is useful but not a completed explanation or independent review. Reader, Wall and Library cards label the nineteenth-century source and link to the matching KJV passage. Counts remain 1,341 directly explained, 2,142 indexed only, 84 glossary headwords awaiting context review and zero independently reviewed. See REFERENCE-COVERAGE-HANDOFF.md.

## KJV English passage-sense correction — November 26, 2026

Corrected the misleading universal `draught` gloss: its five exact KJV uses distinguish a drain/privy from a catch of fish. Added passage-specific drafts for all ten `quick` uses and linked both terms to the active verse in reader/Wall cards. This yields 15 passage-sense drafts across two of 84 glossary headwords, zero independently reviewed. Continue the remaining 82 headwords and context-sensitive senses across the exact-token occurrence inventory. See REFERENCE-COVERAGE-HANDOFF.md for tests and release status.

## Next reference phase: whole-corpus source-first drafting — November 26, 2026

The prior literal-pattern passes are too slow to close the remaining queue. Main 3d5781537c21d525a5cd2933e88cb261e898b338 carries 1,341/3,483 directly explained identities (1,323 contextual drafts plus 18 full cited drafts), 2,142 indexed only, and zero independently reviewed. The 84-headword glossary has 15 passage-specific sense drafts covering all occurrences of `draught` and `quick`; the other 82 headwords and context-sensitive occurrences remain open. A separately labeled 787-identity Smith exact-passage citation map includes 526 indexed-only identities. Historic source overlap, index quotations, and generic descriptions are not explanations.

Replace incremental regex-only additions with one reproducible whole-queue pipeline. For every indexed-only identity, assemble its distinct STEP ID, unambiguous linked KJV passages and same-name collisions, existing editorial/contextual/atlas material, and exact-edition historical sources. Partition the queue by evidence: (a) exact-passage source relationship, (b) direct KJV role/family/action/place evidence, (c) disputed or insufficient evidence. Draft useful original answers in large coherent corpus passes, with exact KJV links, specific source trail, uncertainty and review-pending status. A one-verse figure may receive a concise evidence-limited answer; do not invent a biography or modern site. Keep source excerpts separate from authored explanation. Identify unfamiliar KJV terms by passage and distinguish senses, especially polysemous headwords.

After each substantial pass, regenerate the full ledger and validate referenced verse text and span, distinct identity, citation relationship, factual specificity, contradiction/duplicate claims, dictionary rights and offline asset inclusion. Sample and inspect drafts by category and by likely failure mode; send doubtful cases to a research queue rather than count them. Report separate numbers for indexed-only, candidate source, drafted direct answer, full cited draft and independent editorial review. Preserve exact KJV, all three popup surfaces, owner-local edits and JSON backup. Coordinate `reference/entries.json` and introductions with open PR #5. Use dedicated reviewable branches/PRs and deploy checked working increments with cache bump and Pages SHA/live-cache verification.

Release caveat at handoff: PR #49 merged as 3d5781537c21d525a5cd2933e88cb261e898b338, adding cache v77 and the 15 term senses, but its first Pages deploy failed when the deploy job could not locate an artifact that the build log says was uploaded. Retry run 45823594696 remains queued at last check; live site still served v76. Confirm deployment state before claiming v77 live or starting another cache release. Actual iPhone edit, correction backup round trip, and offline upgrade have not been recorded.

## Source-first evidence queue and person pass — November 26, 2026

PR #51 merged as `2be4cff4ef57d27e0fbe0e7eca2bf33d98fc2ea6` from branch `audit/reference-evidence-queue`. The reproducible queue covered all 2,142 previously indexed-only identities, separated 1,587 people, 500 places and 55 other names/titles, and recorded 526 exact-passage Smith leads without promoting historic text into authored answers. A source-first pass authored 67 distinct person cards with exact singly linked KJV passages, explicit CrossWire Smith research-lead trails and pending-review status. The regenerated full ledger records 3,483 indexed identities; 1,408 directly explained (1,390 contextual plus 18 full cited drafts); 2,075 indexed only (1,520 people, 500 places, 55 other); zero independently reviewed. The remaining queue has 459 exact-passage Smith leads, 1,593 other direct KJV research cases and 23 unresolved-identity cases. Glossary remains 15 passage-sense drafts across two of 84 headwords.

Direct data checks verified all 67 distinct IDs, singly linked passage references, status and source trail; no independently checked scholarly review or real iPhone test has occurred. Full Python regeneration, 24,435 offset check, citation/factual spot audit and actual owner correction export/import and offline upgrade remain open. v78 cache references are merged, with Pages SHA/live cache to be checked separately. PR #5 remains open and owns introductions and reference/entries.json. Next: prioritize researched place cards and remaining source leads, audit same-name collisions and unresolved geography, continue passage-specific KJV word senses; update counts only after a validated answer is displayed in all three card surfaces.

## Living Bible Atlas — continuation notes — December 6, 2026

Branch `feature/atlas-cinema` (stacked on `feature/generations-zoom`, PR #133; merge #133 first). Owner approved Phases 1 and 2 of the revised proposal; zero additional spending.

**Done (Phase 1, map):** detail-limit setting and limit note; CAWM fade above zoom 12.5; imagery register `data/atlas-imagery.json` with patch support (no patches enabled); map-to-city flight.

**Done (Phase 2, renderer and tools):** `atlas-cinema.js` WebGL depth-parallax renderer; `atlas-city.js` place-card block, full-screen viewer, period chips, hotspot layer, Then and Now slider (hidden until a licensed modern image exists); `data/atlas-media.json` with the three pilot cities as `awaiting-image`; researched briefs in `docs/atlas-briefs/`; `tools/depth-maker.html`; `tools/cinema-test.html`; `checks/atlas-media-check.py`; cache v139.

**Test results (phone-sized Chromium, software WebGL):** depth-based motion verified on three stand-in paintings (frames compared at 0, 5 and 10 s); flat comparison shows the difference. First camera settings smeared near objects at the frame edge; dolly reduced and focus moved to 0.6, leaving a small edge streak at the end of the push-in on a tree touching the frame edge. Depth tool: 4.2 s per image in the browser here; browser and Python depth maps correlate 0.9996. Offline: new files are precached and the atlas reloads offline with no errors. Reduced motion shows the still and a Motion button.

**Pilot images received (December 6, 2026):** owner supplied `Place-Atlas-City-Reconstructions.zip` (three 1536 x 1024 PNG stills with Depth Anything V2 Small depth maps; supplied maps correlate 0.998–0.9995 with this repository's model). Reviewed against the briefs: no avoid-list items found (no Islamic-era buildings in Jerusalem, no hanging gardens or Persian elements in Babylon, no limestone synagogue or tile roofs in Capernaum). Shortcomings recorded as inferred items in the manifest: Babylon's gate animals look goat-like rather than mušḫuššu dragons and its Processional Way walls are drawn low; Jerusalem's sanctuary is probably too low and the Antonia too large; Capernaum is drawn smaller than the evidence. All three periods are `approved`, converted to WebP (stills 312–404 KB, depth 8–9 KB), listed in `CITY_MEDIA`, cameras tuned per city, and checked frame by frame for edge tearing (none seen).

**Next, in order:**
1. Owner confirms the three scenes on an iPhone. Regenerate Babylon later if more accurate dragon reliefs are wanted (ask ChatGPT for serpent-headed, scaled mušḫuššu dragons alternating with bulls).
2. Real iPhone Safari test: frame rate, heat and battery over 2 minutes, the flight, the viewer in portrait and landscape, VoiceOver labels, reduced motion, airplane mode after viewing.
3. Add hotspots for documented features (with sources) once the real images exist; tune each city's camera.
4. Then expand toward 25 cities, a few at a time.
5. Later (needs approval or hardware): OpenAerialMap patch checks; Esri layer (account and terms); MP4 exports via DepthFlow or Blender; **true cinematic AI video** (Wan 2.2 needs a 24 GB NVIDIA GPU, FramePack 6 GB); Then and Now photos with recorded licences; time slider; offline map packs.

**GitHub Pages budget (checked December 6, 2026 in GitHub Docs):** published sites up to 1 GB, soft bandwidth limit 100 GB a month, files over 100 MiB blocked (warning over 50 MiB). The whole site is about 172 MB; this branch adds about 51 MB (35 MB depth model and 15 MB runtime, both fetched only by the tool page) plus about 0.5 MB of stand-ins; each approved city adds about 0.5–1 MB.
