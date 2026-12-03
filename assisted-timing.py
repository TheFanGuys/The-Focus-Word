#!/usr/bin/env python3
"""Generate review-only timing suggestions from word-level ASR/forced alignment.

Input JSON: {"segments":[{"words":[{"word":"In","start":29.8,"end":30.0},...]}]}.
Run an aligner against the *actual recording*, including its introduction; do not
force the biblical transcript across the introduction. No output is approved.
"""
import argparse
import hashlib
import json
import re
from difflib import SequenceMatcher
from pathlib import Path

SOURCE_SHA1 = '0ae7a05d12aa510694926d03487bfe9e88c45925'
SOURCE_BYTES = 61354441
SOURCE_FILE = 'bible_001_kjv_128kb.mp3'

def tokens(text):
    return re.findall(r"[a-z0-9]+", text.lower().replace('’', "'"))

def words_from(data):
    segments = data.get('segments', [])
    return [w for segment in segments for w in segment.get('words', [])
            if isinstance(w.get('start'), (int, float)) and isinstance(w.get('end'), (int, float))
            and w['end'] > w['start'] >= 0]

def propose(audio, book_json, aligned):
    raw = Path(audio).read_bytes()
    if len(raw) != SOURCE_BYTES or hashlib.sha1(raw).hexdigest() != SOURCE_SHA1:
        raise ValueError('Recording differs from pinned section 001; no suggestions generated')
    verses = book_json[0]
    expected = []
    for number, verse in enumerate(verses, 1):
        for token in tokens(verse):
            expected.append((number, token))
    words = words_from(aligned)
    spoken = [(i, t) for i, w in enumerate(words) for t in tokens(w.get('word', ''))]
    matcher = SequenceMatcher(None, [x[1] for x in expected], [x[1] for x in spoken], autojunk=False)
    matches = {}
    flags = []
    for tag, a, b, c, d in matcher.get_opcodes():
        if tag != 'equal':
            flags.append({'kind': {'insert':'extra-speech', 'delete':'omitted-or-unrecognized',
                                   'replace':'text-mismatch'}[tag], 'expectedTokens': [x[1] for x in expected[a:b]],
                          'spokenTokens': [x[1] for x in spoken[c:d]], 'wordRange': [spoken[c][0], spoken[d-1][0]] if c<d else None})
        else:
            for k in range(b-a):
                matches[a+k] = spoken[c+k][0]
    result = {}
    for verse in range(1, len(verses)+1):
        positions = [i for i, (v, _) in enumerate(expected) if v == verse]
        found = [matches[i] for i in positions if i in matches]
        if not found: flags.append({'kind':'missing-verse', 'verse':verse}); continue
        start, end = words[min(found)]['start'], words[max(found)]['end']
        coverage = len(found)/len(positions)
        if coverage < 0.9: flags.append({'kind':'low-text-coverage', 'verse':verse, 'fraction':round(coverage,3)})
        result[f'1.1.{verse}'] = {'startMs':round(start*1000), 'endMs':round(end*1000),
                                 'matchedTokens':len(found), 'expectedTokens':len(positions),
                                 'status':'suggested-unreviewed', 'flags':[] if coverage>=0.9 else ['low-text-coverage']}
    return {'schema':'scripture-atlas-audio-suggestions-v1', 'sourceId':'librivox-armenta-kjv-original-128k',
            'section':'001', 'file':SOURCE_FILE, 'sha1':SOURCE_SHA1,
            'sha256':hashlib.sha256(raw).hexdigest(), 'bytes':len(raw),
            'timebase':'milliseconds from original MP3 start', 'book':1, 'chapter':1,
            'review':'suggested-unreviewed', 'verses':result, 'flags':flags,
            'intro':'Speech before the first matched verse is excluded from Bible text; listen and verify.'}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--audio', required=True); p.add_argument('--genesis', required=True,
        help='App Genesis JSON (data/books.json entry file); chapter 1 is element 0')
    p.add_argument('--words', required=True, help='Word-level ASR/alignment JSON with segments[].words[]')
    p.add_argument('--output', required=True)
    a=p.parse_args()
    result=propose(a.audio,json.loads(Path(a.genesis).read_text()),json.loads(Path(a.words).read_text()))
    Path(a.output).write_text(json.dumps(result,indent=2)+'\n')
    print(f"Suggested {len(result['verses'])} verses; {len(result['flags'])} review flags; 0 reviewed.")

if __name__=='__main__': main()
