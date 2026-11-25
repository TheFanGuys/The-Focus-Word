# KJV source collation — 25 November 2026

The bundled 66-book text has been compared independently with the current
eBible `eng-kjv2006` USFM archive. The audit script is `tools/audit_ebible.py`.

| Item | Result |
|---|---|
| Source | https://ebible.org/Scriptures/eng-kjv2006_usfm.zip |
| Downloaded archive SHA-256 | `b6faa67117ccaba49df9e7df224a553f11758ae7c5d58f0f7979e2b73ac4480b` |
| Previously recorded intermediary source hash | `77bbe9c78f4f588b1465e49ddad986293a09e7f4b140abe7248232c8c5ae2a5b` |
| Scope | 66 source files; 1,189 chapters; 31,102 verses |
| Text comparison | Zero differences in words and punctuation after removing USFM apparatus and normalizing eight spaces immediately after opening parentheses |

The archive hash differs from the one recorded by the intermediary extractor.
The source archive currently served by eBible was dated 15 November 2026.
This report identifies the exact archive actually downloaded and compared;
it does not claim byte identity with the earlier intermediary archive.

## Text conventions

The app keeps the wording and punctuation of the compared source. It removes
USFM headings, word-level Strong tags, footnotes, paragraph symbols, and
supplied-word formatting. In particular, approximately 20,887 `\\add` spans
in the USFM source are displayed as ordinary text. These formatting and
apparatus omissions are separate from the zero-difference verse wording result.
The eight parenthesis spaces are at Genesis 19:20; Numbers 31:53;
Deuteronomy 1:2, 3:9, 3:19; 1 Kings 9:11; 1 Chronicles 7:14; Luke 2:2.

To reproduce: download the archive at the URL above, verify its SHA-256, then
run `python tools/audit_ebible.py eng-kjv2006_usfm.zip`. The script exits on
unexpected chapter/verse counts and prints every wording difference.

The source's usage declaration is recorded at
https://ebible.org/details.php?id=eng-kjv2006. Redistribution still requires
checking the jurisdiction where the site is used; the source describes its
public-domain status outside the UK.
