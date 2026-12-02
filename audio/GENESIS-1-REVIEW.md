# Genesis 1 timing pilot — pending listening review

- Source: Michael Armenta LibriVox KJV, section 001, `bible_001_kjv_128kb.mp3`.
- Local download verified against `audio/source-inventory.json`: 61,354,441 bytes; SHA-1 `0ae7a05d12aa510694926d03487bfe9e88c45925` (December 2, 2026).
- Transcript target: the 31 verses in local `data/01.json`, unchanged. The first verse begins “In the beginning God created the heaven and the earth.”
- Existing automatic proposal from `data/audio-timing/01.json`: Genesis 1:1 at 31.47 s, 1:2 at 37.11 s, 1:31 at 388.07 s; recognizer word match 0.985. These numbers are suggestions, not listening-verified boundaries. Introductory speech precedes the first proposed verse; its exact content and end still require listening.
- Method currently used: faster-whisper `small.en` word timestamps matched to local KJV words with difflib; unmatched words are interpolated. The generated file has no explicit record of repeated, omitted, or extra speech for this passage.
- Review needed: listen to the source around the spoken introduction and every verse transition; correct proposed starts in the timing recorder; export the draft marks; measure boundary error against the suggestions. Check repeated or omitted speech and verify the narration against the local text. Do not mark the chapter verified until all 31 verse boundaries and its source hash have been checked.
- Reviewed coverage: **0 of 31 verses**, **0 of 1 chapter**. iPhone Safari behavior has not been checked in this pass.

The player now requires an explicit `review.status = "verified"` and `review.sourceSha1` matching the inventory before a chapter can automatically seek or highlight. A future publication pass must validate the reviewed times, metadata, and listening record before setting that status. Local REC marks and exports remain unreviewed drafts.
