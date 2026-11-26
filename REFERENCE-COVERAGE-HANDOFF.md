# Reference corpus pass — November 26, 2026

Run `python checks/build-reference-coverage.py` to regenerate `reference/contextual.json` and `reference/coverage-ledger.json` from the bundled exact KJV, STEP identity shards and links, glossary, Smith heading indexes, and editorial overlays. Run `python checks/reference-integrity.py` to validate all linked offsets. The ledger includes one row per distinct identity, one row per glossary headword, and frequency/verse counts for every unique KJV token. A Smith title match is recorded only as a candidate; no historic article is attributed to a STEP identity automatically.

| Measure | Count |
|---|---:|
| Indexed distinct identities | 3,483 (2,681 people; 746 places; 56 other names/titles) |
| KJV name positions linked | 24,435 across 11,642 verses; 94 ambiguous positions |
| Shared spellings among identities | 518 |
| Historic Smith records / headings | 4,639 / 4,561 |
| Glossary headwords | 53 |
| KJV word tokens / unique tokens | 790,532 / 12,676 |
| Exact occurrences of the 53 glossary headwords | 21,292 |
| Distinct identities with a direct contextual draft | 391 (373 new literal kinship/role identifications, 18 prior full cited editorial drafts) |
| Full cited editorial drafts among indexed identities | 18 |
| Independently reviewed identity articles | 0 |
| Indexed identities still lacking a direct answer | 3,092 |

The new contextual cards say only what one unambiguous linked verse explicitly calls a person (son, daughter, priest, prophet, scribe, Levite). They point to that verse, retain the licensed STEP index trail, and carry a pending-review label. This is useful short context, not a full biography or editorial sign-off. The 53 glossary definitions remain context-review pending; the exact-token inventory is a coverage denominator, not an assertion that all 12,676 tokens need explanations. No place entry was silently expanded through a same-spelling Smith match. Continue passage-specific place and term work, stronger exact-edition source relationships, independent review, and iPhone/airplane-mode verification. PR #5 edits `reference/entries.json` and introductions; merge those separately before integrating shared UI or service-worker files.

## Personal correction while reading

Reader and Bible Wall popups and full Reference Library cards now show **Edit this reference card**. A correction is stored under the existing `sa-reference-review:<id>` record, labeled as personal, and shown above the unchanged published explanation. It is included in the reader's JSON backup and restored on import, including correction-only records. Editing does not imply independent editorial review or change the KJV. The owner can remove a correction. Cache v67 includes these UI changes. Test edit, reload, offline use, export, import, and removal on an actual iPhone before claiming device verification.

## Passage role expansion — November 26, 2026

A second full-index pass added 41 single-ID, passage-bound person drafts for explicit king, father, brother, wife, and mother phrases. The scanner requires an exact linked surface, checks the verse offset, and rejects a hyphenated next name that would be truncated. It does not assign a Smith article or claim a wider biography. The updated ledger records 432 directly explained identities (414 short contextual drafts plus 18 full cited drafts), 3,051 indexed only, and zero independently reviewed. The contextual file has 414 generated drafts; 53 glossary headwords remain context-review pending. This pass added no researched place identification or independently reviewed KJV term use. JS full-corpus validation checked all 24,435 offsets with zero structural errors and matched the 41 new drafts to their exact verse and role phrase; Python syntax parsed locally. Actual iPhone correction/backup/offline update and GitHub Pages behavior remain open. Coordinate PR #5's entries and introductions at integration.

## Place-context pass — November 26, 2026

Branch `audit/reference-place-context` starts at main `7058adac6e827ed270496d3e8a54710bc032ef28`. A full atlas-to-identity scan found 140 of 270 mapped records with exactly one singly linked STEP place identity whose exact title and KJV passage agree. This pass adds 140 KJV-linked place drafts with short passage excerpts, proposed modern map location, location uncertainty, pinned OpenBible geocoding commit and distinct atlas record ID. Shared spellings, numbered alternatives and unlinked passages do not cause automatic attachment. The place summary now leads in reader and Wall dialogs; the existing atlas context, modern candidate and link remain available. Offline cache v68 includes the new data and UI.

Measured ledger: 3,483 indexed identities; 572 directly explained (554 contextual drafts plus 18 full cited drafts); 2,911 indexed only; zero independently reviewed. The 53 glossary headwords remain context-review pending. All 140 new evidence refs and exact linked surfaces were checked against KJV and atlas records with no errors; 24,435 name positions previously passed the full structural scan. Python generator syntax and changed JS syntax passed. Full Python regeneration against a local checkout, real iPhone edit/backup/offline update, and Pages deployment remain open. PR #5 continues to own `reference/entries.json` and introductions, unchanged here. Atlas points are proposed, not proven identifications; 130 atlas records still lacked this exact match, and the remaining 606 indexed places require other passage/source work.

## KJV English form expansion — November 26, 2026

Branch `audit/reference-archaic-forms` adds 31 original short glossary drafts, with three verified KJV passage examples per headword and exact-token links across the reader and Wall. The 84 total glossary headwords occur 31,223 times as exact KJV tokens (the new 31 account for 9,931). The glossary remains context-review pending: some forms can vary by context, and this pass does not mark every occurrence independently reviewed. The 3,483-identity ledger remains 572 directly explained and 2,911 indexed only, with zero independent reviews. Cache v69 includes updated glossary and card script; `reference/entries.json` and introductions owned by PR #5 remain untouched. All 93 new example references contained the exact token; Python generator and JS syntax passed. Full regeneration, actual iPhone/offline/update tests and Pages deployment remain open.

## Further person appositions — November 26, 2026

Branch `audit/reference-kinship-roles`, based on main `a120552c96e8b4294df8f59cc48d15581a7b83da`, adds 194 single-ID person drafts from immediate KJV son/daughter/king appositions. It excludes names matched only as hyphenated substrings and comma-delimited king phrases that can refer to an earlier person (e.g., Talmai son of Ammihud, king of Geshur). Each card has an exact KJV verse, licensed STEP identity index trail and review-pending label. The reproducible generator, contextual data, ledger, reader/Wall/Library cache references and offline cache v70 are updated. New ledger: 766/3,483 directly explained (748 contextual drafts plus 18 full cited drafts), 2,717 indexed only, 0 independently reviewed; 84 glossary headwords remain context-review pending. All 194 new refs, linked offsets, whole-name boundaries and literal role phrases were checked with no errors; Python and changed JS syntax passed. Full Python regeneration, iPhone correction/backup/offline update, and Pages behavior remain to be verified. PR #5's entries and introductions remain separate.

## Genealogy and numbered atlas identities — November 26, 2026

Branch `audit/reference-genealogy-numbered-places` starts from `efc7a27baa769b10d31520922289bb487eeb14a3`. A full-index pass adds 64 direct KJV genealogy drafts from singly linked `begat`, `bare`, or explicit father phrases. It avoids treating “bare Abram a son” as saying Abram was the child and instead uses Hagar’s later explicit Ishmael verse. It also links 48 numbered atlas records to distinct STEP place IDs by exact KJV passage and unambiguous identity; numbered names alone are insufficient. This resolves both Antioch identities by their different Acts passages. The ledger now shows 878/3,483 directly explained (860 generated contextual drafts plus 18 full cited drafts); 2,605 indexed only; 0 independently reviewed. There are 188 passage-bound atlas place drafts from the two atlas passes, and 84 glossary headwords remain context-review pending. The 112 new evidence links, whole-name offsets and atlas record relationships were checked; Python and changed JS syntax passed. Cache v71 includes the changes. Full Python regeneration, iPhone editing/backup/offline update, and Pages deployment require separate verification. PR #5 continues to own entries and introductions.
