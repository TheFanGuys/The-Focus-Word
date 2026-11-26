# Workstream 2: offline dictionary and reference lookup

Base: `b0df45d1f8fae49d92254bd6170ced89b75d2626` (main, 2026-11-25).

## Published source status

The existing `reference/dictionaries/manifest.json` pins NEUU `b8e82aa7ca847f4d97fb432cd965e398a111333c`, records per-file transformed SHA-256, input SHA-256, bytes, and attribution to M. G. Easton, William Smith, and NEUU. NEUU's upstream parser identifies CCEL ThML XML through `jncraton/ccel-paragraphs` as input. Its CC BY 4.0 label covers its claimed dataset license; it does not establish permission to redistribute CCEL's exact XML transcription. CCEL's republication policy requests contact for republication. The rights question remains unresolved; this branch does not claim clearance or replace the historical text with a newly verified transcription. Integration should settle the exact input permission or replace the files from a documented independent edition before asserting distribution is cleared. See `RESOURCE-REGISTER.md` for the fuller source assessment. No new historical prose was bundled here.

## Measured baseline and changes

- 8,449 historic records across 52 Easton/Smith letter data shards; 26 independent letter indexes. Manifest records 9,836,591 transformed bytes. 69 entries carry the explicit 5,000-character source-limit warning; longest recorded article is 5,000 characters. The other entries cannot be proven complete solely from their length. No additional article text was shortened by this branch.
- Verse links use book-specific `links-NN.json` with exact character offsets and explicit identity IDs. Positions containing several IDs display a choice before opening the identity. Historic dictionary matches are attached only if the name is unique in the catalog, avoiding automatic conflation of homonyms. This is not a complete alias or identity audit across all verses.
- A verse card's historical lookup now requests the one `index-X.json` corresponding to its first letter. Global browse/search still intentionally loads all 26 letter indexes. Closing or navigating away from an in-flight popup invalidates its pending lookup.
- The short popup displays the source-limit warning when an article has one; the full reference entry already displays that warning.

## Remaining integration work

Resolve CCEL input rights or replace the bundle using an independently documented source and rerun the importer. Audit the 94 multiple-identity positions and aliases against the exact KJV passages, including reader and Wall behavior on a real phone. The data manifest and service worker are shared integration files; integration must bump the worker version and verify fresh and upgraded offline installs before release. Full independent scholarly article review belongs to workstream 3.

## Follow-up integrity check

`python3 checks/reference-integrity.py` checks every published name position against the locally bundled KJV and distinct catalog IDs. It reports 24,435 positions in 11,642 verses, covering 3,483 indexed identities, 94 ambiguous positions, and zero invalid offsets, missing IDs, or partial words. This is structural validation, not a judgment that every identity is historically correct. Historic title matches no longer overwrite an indexed person's or place's direct answer; they remain separately labeled historical reading with an explicit warning that spelling alone does not establish identity.

## Documented Smith replacement candidate

CrossWire's [Smith module](https://www.crosswire.org/sword/modules/ModInfo.jsp?modName=Smith) identifies its 1884 edition as public domain. Importer `checks/import-crosswire-smith.py` pins the raw ZIP's SHA-256 and checks the module's public-domain license field, extracts its RawLD `.idx` and `.dat` directly, and produces the 26 index shards and 26 article shards with per-file hashes. The source ZIP hash is `88a2c2d11f70b2484fa39d61a8e821849dca799d51e1593e8a2839f6313a8f9a`. This branch replaces the NEUU/CCEL-derived Easton and Smith shards. It contains 4,639 distinct historic records under 4,561 headings; repeated headings are separate; longest article is 29,088 characters. No article is cut to 5,000 characters. Loss relative to the old bundle: 3,810 historic records (primarily Easton), which can be restored later from a separately documented source. This is a historical dictionary layer, not a substitute for original identity-aware articles.

The source page and service worker on this branch reflect the replacement; they are shared integration files and require conflict review. Pages serves these files publicly even while the repository is private. After integration, verify fresh and upgraded offline installs and purge old cache versions on activation through service worker v38 or a later merged version.
