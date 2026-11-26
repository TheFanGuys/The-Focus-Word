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
