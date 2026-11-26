# Scripture Atlas — completion plan

Working title and draft icon. Iterative Scripture Atlas GitHub Pages updates are authorized. Do not replace FocusWord without separate approval or call the encyclopedia complete before coverage and testing are complete.

## Current status

### Reference expansion, revision 24

The prior 17-entry reference desk was inadequate for the requested encyclopedia. A licensed STEP TIPNR derivative now adds **3,483 distinct indexed names** and **24,435 exact KJV surface occurrences in 11,642 verses**; 94 positions have multiple possible identities and must present a choice. A separate original 53-term KJV English glossary links common archaic forms. Together with the 17 previously drafted entries, the library lists 3,553 entries. The name data includes people, places and other named referents, but the shorter first-verse summaries are **not** full encyclopedic articles. STEP's AI-authored descriptions are deliberately excluded. The historical NEUU dictionary transcriptions are not bundled because CCEL's republication policy still needs clarification. The offline install must include 66 book link files, 26 letter files, the catalog index, and glossary; measure download bytes and test an actual iPhone. Next: build independently sourced full articles, grow the archaic and semantic lexicon, resolve unlinked name spellings, quantify coverage against every unique KJV token, and improve place identifications.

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
16. **Owner review.** Present release candidate, content coverage inventory, licensing register, size, test results, and remaining limitations. Continue authorized updates to the existing Scripture Atlas GitHub Pages site and verify each deployment. Never replace FocusWord without separate approval.

## Expanded research intake

The user supplied a broad collection of texts, manuscripts, archaeology, maps, lexicons, Second Temple sources, Talmud, Crusades, and modern Jewish/Zionism history resources. See `RESOURCE-REGISTER.md` for provisional placement and rights status. Prioritize STEP Bible data and OpenBible geocoding for vetted offline derivatives; keep museum/manuscript images and publisher articles as online links until explicit reuse rights are verified. Later-history topics belong in labeled annexes.

## Focus Word Bible Wall migration — requested

Bring the existing animated and interactive Bible Wall from `TheFanGuys/FocusWord` into Scripture Atlas as a first-class visual route, preserving its imagery and usable functions while making **every displayed biblical verse KJV**. Inspect the source `wall.html`, `FocusWordBibleWall.tsx`, and `images/wall/`; do not modify or replace the Focus Word site. The source currently uses React from an online CDN and fetches `bible-api.com` with `translation=web` in its chapter reader. Neither dependency satisfies the offline KJV requirement.

Implementation in progress: `wall.html` now loads local React 18.3.1 and the local KJV chapter data. The app links to the Wall, and 96 Focus Word images have been resized into local WebP assets with original and transformed hashes in `WALL-ASSET-INVENTORY.json`. The chapter reader retains selection highlights and saves selections to local notes or a Wall collection; backups include both. Syntax, asset count, and verse mapping have been checked. Browser interaction, iPhone Safari, offline installation, image provenance, and independent editorial review are still open. The Wall is live as an iterative build; iPhone, offline, and feature-parity acceptance remain open.

- **Visual and asset inventory:** Preserve the continuous perspective wall, 39 Old Testament and 27 New Testament book plaques, cinematic book art, section environment/panorama images, and available illustrated book maps. Inventory exact files and eliminate duplicate copies and 1-byte placeholder files. Retain intended image crops, reflections, lighting, parallax, transitions, and responsive presentation. Record authorship, license, provenance, attribution, dimensions, and file sizes before bundling. The owner's Focus Word repository contains the art, but repository ownership alone does not establish rights to any third-party artwork inside it.
- **Navigation and interactions:** Preserve inertial wheel/swipe/drag and arrow-key traversal, focused-book highlighting, book search/type-to-find, plaque selection, book detail screens, chapter list, illustrated map hotspots, map/list switch, image pinch/double-tap zoom and pan, back navigation, chapter-to-chapter navigation, and the existing text-selection highlight colors/actions where they can be adapted. Audit the source's exact controls against an acceptance checklist before declaring feature parity.
- **KJV integration:** Use Scripture Atlas's bundled `data/books.json` and `data/01.json`–`data/66.json` as the single reading source for the Wall. Remove the WEB API fetch and any fallback that can show a non-KJV translation. Link Wall book/chapter/verse selections into the main reader's stable reference hash (`#book.chapter.verse`). Keep chapter text, selections, copied verses, saved highlights, and study actions in KJV. Verify references and text against the original KJV source during the edition audit; label existing edition conventions accurately.
- **Personal data:** Map Wall highlights into a documented Scripture Atlas storage namespace with export/import coverage. Replace Focus Word's journal/canvas postMessage actions with working Scripture Atlas destinations or equivalent local actions, preserving the selected KJV text and reference. Do not silently discard an action that existed in the Wall.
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
- Inventory Focus Word Wall controls and assets, then implement its offline KJV chapter reader and visual navigation in Scripture Atlas.
- [x] Add measured offline file count/bytes and a retry control for interrupted downloads (service worker v8).
- [ ] Verify fresh iPhone Safari download, airplane mode, update behavior, and large-art storage quota in person.

## Owner decisions still open

- Final name (Scripture Atlas is provisional) and icon acceptance.
- First reference emphasis: archaic words, places/maps, or historical context. Current working order: archaic words → context → maps.
- Who may sign off scholarly articles, and whether the owner wants to review every article or approve editorial batches.
- Whether the Apocrypha is explained in a reference article only or becomes a separate optional text collection later.
