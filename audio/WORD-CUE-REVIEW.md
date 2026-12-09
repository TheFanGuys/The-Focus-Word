# KJV word-start audio

This draft wires **Pick a start word → tap a word → Play** into the existing
LibriVox player. A verse-and-word selector provides an alternative to tapping
text. Neither the KJV text nor the audio files are changed.

The 1,189 bundled chapter alignments contain estimated word positions.
No chapter currently has a published listening review. The word picker
must not treat a good recognition score or an interpolated start as reviewed.

To release a chapter:
1. Verify the original recording's SHA-1 against audio/source-inventory.json.
2. Review chapter and verse boundaries, then listen across the proposed word
   boundaries against the local KJV text. Correct any shifted starts, repeated
   or omitted speech; do not mark mismatched words as usable.
3. Check each enabled verse's token count and that its times are ordered and
   within the exact recording. Publish the existing chapter review record
   (status verified and the matching sourceSha1), and add wordStartsVerified
   true only after the separate word-start review passes.
4. On iPhone Safari, test a fresh streaming start and a previously saved
   recording, plus play/pause, a word in linked or italic text, and leaving a
   chapter with a word selected. Check the first spoken word, not just the clock.

Prototype QA used an isolated playback fixture to check John 3:16:
tap or select “loved,” press Play, and see the selected position. The actual
published timings also exercised the unavailable path. No source review files,
fixtures, MP3s, or invented review approvals are included in the draft.
