# Batch checklist

Verified against the committed files on 2026-11-26 (branch `claude/finish-batch-2`).

- [x] 1. Journeys birth stop: virgin conception (Matt 1:18, 20; Luke 1:35)
  - Proof: `journeys.html` "Born in Bethlehem" now begins "Mary conceived Jesus by the Holy Ghost while she was a virgin (Matthew 1:18, 20; Luke 1:35)", with all three verses linked. (Commit 2eb1e0e.)
- [x] 2. contextual.json: raw refs like "13.2.32" → readable (count must be 0)
  - Proof: raw refs in card summaries = **0** of 1,390 cards, after a full rebuild.
  - Fixed at the source: `checks/build-reference-coverage.py` now writes readable references, so a rebuild no longer brings the raw codes back. The earlier fix had only edited the output file, and the next rebuild restored 1,323 raw codes.
- [x] 3. Template-only cards → "Index only" + verse links
  - Proof: entries with no draft show "Index only · article pending" with their verse links (`reference-cards.js`, `reference.js`).
  - The repeated boilerplate hedge sentences were removed from the generator. Remaining hedges in 1,390 cards = **0**.
  - Two useful facts were kept as short lines: "Biblical genealogies sometimes use 'son of' for a later descendant." and "No modern site is identified for this place yet."
- [x] 4. style.css: no font under 12px
  - Proof: font declarations under 12 px = **0** in `style.css` (root 17 px; .65rem/.7rem raised to .72rem ≈ 12.2 px), in `journeys.html` (10/11 px raised to 12 px) and in `wall.html` (fontSize 11 raised to 12).
- [x] 5. app.js: backup validation + recovery copy + restore button
  - Proof: `app.js` validates every personal and Wall record (commit 72239de), saves to `scripture-atlas-recovery-v1` before replacing, and shows "Restore previous backup".
- [x] 6. Chronology notes: AD 30/33, Exodus c. 1446 BC, Ai, Jericho
  - Proof: `journeys.html` has "AD 30 or AD 33" with reasons and "c. 1446 BC (early view, from 1 Kings 6:1) or 13th c. BC (late view…)".
  - `data/atlas-places.json` covers Ai (et-Tell vs Khirbet el-Maqatir) and Jericho (Kenyon vs Bryant Wood). (Commit f7c4cf8.)
- [x] 7. Hide "Review next entry" + review-progress unless ?author=1
  - Proof: `reference.js` sets `authorMode=…get('author')==='1'` and `author-review-bar.hidden=!authorMode`. (Commit 6f3111d.)
- [x] 8. introductions.json: every cited verse is a link
  - Proof: 50 links were added. Sections citing a verse that has no link = **0** of 240.
  - Every added link was checked against a verse that exists in the bundled KJV.

Offline cache: `sw.js` VERSION `scripture-atlas-v88-batch-2-complete`; `contextual.json?v=79`, `introductions.json?v=34`.

ALL 8 VERIFIED – READY FOR NEXT PROMPT
