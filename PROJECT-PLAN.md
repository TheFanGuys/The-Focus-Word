# Scripture Atlas — completion plan

Working title and draft icon. Owner approval is required before any public release or replacement of FocusWord.

## Current status

- [x] Discovery: Christian deep study first; general readers second; neutral editorial voice; 66-book KJV; short passages; separate free and plan positions.
- [x] Reader prototype: complete extracted KJV, navigation, local search, local notes/bookmarks and JSON backup; provisional offline cache.
- [x] Visible book/chapter jump; revised reference-style visual direction; cross-and-research home-screen icon candidate.
- [ ] Final name and visual identity approved by owner.
- [ ] Full text, research content, offline behavior, and iPhone experience independently verified.

## P0 — trustworthy foundation (release blockers)

1. **KJV edition audit.** Acquire the original eBible `eng-kjv2006` USFM package, verify the recorded SHA-256, independently parse it, compare all 31,102 verses byte-for-byte with the extracted data, and record intentional differences in punctuation, italics, headings, and supplied words. Keep the source archive and conversion script provenance. The existing count check is insufficient.
2. **Reader reliability.** Replace fixed-length groups with reviewed section boundaries where useful while retaining 3/5/8 verse preference; test cross-chapter/book transitions, exact progress persistence, bookmarks and notes after updates. Ensure chapter mode always begins at verse one.
3. **Offline install.** Show download progress, completion, measured bytes, errors, and a retry control. Test a fresh iPhone Safari install in airplane mode, upgrades, quota limits, and interrupted downloads. Keep offline assets and runtime requests under explicit versions; bump service worker cache on every release.
4. **Editorial and rights register.** Record source, edition, license, attribution, URL, revision date, and reviewer for each bundled text, map, image, font, dictionary, and article. No borrowed reference content without reuse rights.
5. **Accessibility and security.** Keyboard, VoiceOver, focus after navigation, reduced motion, tap targets, contrast, text zoom, and safe rendering of imported notes and external links.

## P1 — the encyclopedia itself

6. **Book introductions for all 66 books.** Structure, date and authorship discussions, literary genre, historical setting, key passages, maps where relevant, and sourced disagreements. Mark each introduction's review status.
7. **Verse-linked explanations.** Start with frequently confusing KJV words, idioms, measures, names, and difficult sentences across all biblical genres. Each entry shows the exact verse, a contextual definition, supporting sources, and clearly labeled interpretive alternatives. Review every use before linking; never substitute wording in the Bible text.
8. **Searchable reference library.** People, places, events, dictionary terms, themes, cross-references, and cultural background. Stable IDs and explicit verse-to-entry links; avoid unreviewed generated assertions.
9. **Atlas and timeline.** Produce or license locally bundled base maps and annotated location layers; distinguish biblical names, modern geography, approximate routes, disputed sites, and uncertain dates. Keep a light essential set offline.
10. **Study tools.** Topic trails, reading plans with separate saved progress, passage questions, comparison of interpretive traditions, a beginner guide and a source-evaluation guide. Build only against reviewed data.
11. **External resource directory.** Curate by purpose and perspective; describe each destination, verify links, label online-only resources, and schedule periodic checks.

## P2 — publication quality

12. **Information architecture and visual identity.** Owner chooses final name and reviews desktop/mobile designs for reader, article, atlas, and search. Establish typographic scale, icon system, maps, illustrations, and compact navigation. Research material must be real and readable in the design previews.
13. **Static SEO.** Generate crawlable book, chapter, and reviewed resource pages with canonical titles/descriptions and a sitemap. Keep local notes private and unindexed.
14. **Performance and data.** Measure total offline bytes, cache strategy, search latency on older iPhones, update behavior, and storage backup/import across schema versions.
15. **Release tests and evidence.** Automated KJV integrity and link checks; manual iPhone Safari and desktop navigation, airplane-mode install, VoiceOver and keyboard, restore from backup, search accuracy, map attribution, and citation audit. Document results and open issues.
16. **Owner review.** Present release candidate, content coverage inventory, licensing register, size, test results, and remaining limitations. Publish to a new GitHub Pages destination only after explicit approval. Never replace FocusWord without separate approval.

## Expanded research intake

The user supplied a broad collection of texts, manuscripts, archaeology, maps, lexicons, Second Temple sources, Talmud, Crusades, and modern Jewish/Zionism history resources. See `RESOURCE-REGISTER.md` for provisional placement and rights status. Prioritize STEP Bible data and OpenBible geocoding for vetted offline derivatives; keep museum/manuscript images and publisher articles as online links until explicit reuse rights are verified. Later-history topics belong in labeled annexes.

## Immediate next build slice

- [x] Add a searchable reference landing page and six verse-linked editorial draft entries. Independent scholarly review remains open.
- Establish a structured book-introduction schema and source register, then draft Genesis and John introductions as editorial examples.
- Create a map prototype using original/licensed base artwork and disclose uncertain locations.
- Build a measurable offline install status and run actual iPhone Safari verification.

## Owner decisions still open

- Final name (Scripture Atlas is provisional) and icon acceptance.
- First reference emphasis: archaic words, places/maps, or historical context. Current working order: archaic words → context → maps.
- Who may sign off scholarly articles, and whether the owner wants to review every article or approve editorial batches.
- Whether the Apocrypha is explained in a reference article only or becomes a separate optional text collection later.
