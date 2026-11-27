#!/usr/bin/env python3
"""Automatic verse and word timing for the LibriVox KJV recordings.

Runs on GitHub Actions (archive.org and model downloads are blocked in some sandboxes).
For each recording of the chosen books it:
  1. downloads the MP3 listed in audio/source-inventory.json and checks its MD5,
  2. transcribes it with faster-whisper, keeping a start time for every word,
  3. lines the recognised words up with the KJV text (data/NN.json) using difflib,
  4. gives every KJV word a time (matched words keep theirs; the rest are interpolated),
  5. writes data/audio-timing/NN.json with chapter, verse and word start times.

Usage: python tools/align_audio.py --books 43 [--model small.en]
"""
import argparse, datetime, difflib, hashlib, json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ARCHIVE = 'https://archive.org/download/bible_kjv_complete_2001_librivox/'
NUM = {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve'}


def norm(w):
    w = w.lower().replace('’', "'")
    w = NUM.get(re.sub(r'\D', '', w), w) if re.fullmatch(r'\W*\d+\W*', w) else w
    return re.sub(r"[^a-z]", '', w)


def key(w):
    """Loose sound-alike key so near-miss spellings of names still match (Jehoshaphat ~ Jehosaphat)."""
    if not w:
        return w
    k = w[0] + re.sub(r'[aeiouyhw]', '', w[1:])
    return re.sub(r'(.)\1+', r'\1', k)


def expected_words(book, c0, c1):
    text = json.loads((ROOT / f'data/{book:02d}.json').read_text())
    toks = []  # (chapter, verse index, word index, normalised word)
    for c in range(c0, c1 + 1):
        for v, verse in enumerate(text[c - 1]):
            for i, w in enumerate(verse.split()):
                n = norm(w)
                if n:
                    toks.append((c, v, i, n))
    return toks


def align(toks, rec):
    """rec: list of (start, end, normalised word). Returns a time per token and a matched flag."""
    a, b = [key(t[3]) for t in toks], [key(r[2]) for r in rec]
    times, hit = [None] * len(a), [False] * len(a)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k], hit[blk.a + k] = rec[blk.b + k][0], True
    known = [i for i, t in enumerate(times) if t is not None]
    if not known:
        return times, hit
    for i in range(len(times)):  # interpolate gaps between matched words
        if times[i] is None:
            prev = max((k for k in known if k < i), default=None)
            nxt = min((k for k in known if k > i), default=None)
            if prev is None:
                times[i] = times[nxt]
            elif nxt is None:
                times[i] = times[prev]
            else:
                times[i] = times[prev] + (times[nxt] - times[prev]) * (i - prev) / (nxt - prev)
    return times, hit


def build_chapters(toks, times, hit, section):
    out = {}
    for (c, v, i, _), t, h in zip(toks, times, hit):
        ch = out.setdefault(str(c), {'section': section['section'], 'file': section['file'], 'verses': [], '_hits': [0, 0]})
        while len(ch['verses']) <= v:
            ch['verses'].append([])
        ch['verses'][v].append(round(t, 2))
        ch['_hits'][0] += h
        ch['_hits'][1] += 1
    for ch in out.values():
        h, n = ch.pop('_hits')
        ch['match'] = round(h / n, 3)
        ch['start'] = ch['verses'][0][0] if ch['verses'] and ch['verses'][0] else None
    return out


def download(section, dest):
    if dest.exists() and hashlib.md5(dest.read_bytes()).hexdigest() == section['md5']:
        return dest
    for attempt in range(4):
        try:
            with urllib.request.urlopen(ARCHIVE + section['file'], timeout=120) as r, open(dest, 'wb') as f:
                while chunk := r.read(1 << 20):
                    f.write(chunk)
            if hashlib.md5(dest.read_bytes()).hexdigest() == section['md5']:
                return dest
            print('  MD5 mismatch, retrying', file=sys.stderr)
        except Exception as e:  # network hiccups on long downloads
            print('  download error:', e, file=sys.stderr)
    raise SystemExit(f"could not download {section['file']}")


def transcribe(path, model):
    segments, _ = model.transcribe(str(path), language='en', beam_size=1, word_timestamps=True,
                                   condition_on_previous_text=False, vad_filter=True)
    rec = []
    for seg in segments:
        for w in seg.words or []:
            n = norm(w.word)
            if n:
                rec.append((w.start, w.end, n))
    return rec


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--books', required=True, help='comma list of book numbers, e.g. 43 or 40,41,42,43')
    ap.add_argument('--model', default='small.en')
    ap.add_argument('--work', default='/tmp/audio-work')
    ap.add_argument('--sections', default='', help='only these recording numbers (comma list); results merge into the existing file, keeping the better match per chapter')
    args = ap.parse_args()
    books = [int(b) for b in args.books.split(',') if b.strip()]
    only = {int(x) for x in args.sections.split(',') if x.strip()}
    inv = json.loads((ROOT / 'audio/source-inventory.json').read_text())
    from faster_whisper import WhisperModel
    model = WhisperModel(args.model, device='cpu', compute_type='int8')
    work = Path(args.work)
    work.mkdir(parents=True, exist_ok=True)
    for book in books:
        outfile = ROOT / f'data/audio-timing/{book:02d}.json'
        chapters = json.loads(outfile.read_text())['chapters'] if only and outfile.exists() else {}
        for s in [s for s in inv['sections'] if s['book'] == book and (not only or s['section'] in only)]:
            print(f"Book {book}: {s['catalogTitle']}", flush=True)
            mp3 = download(s, work / s['file'])
            rec = transcribe(mp3, model)
            (work / (s['file'] + '.words.json')).write_text(json.dumps(rec))  # uploaded as a workflow artifact
            toks = expected_words(book, s['chapterStart'], s['chapterEnd'])
            times, hit = align(toks, rec)
            for c, ch in build_chapters(toks, times, hit, s).items():
                if c not in chapters or ch['match'] > chapters[c]['match']:  # catalogue overlaps: keep the better match
                    chapters[c] = ch
                print(f"  chapter {c}: start {ch['start']}s, {ch['match']:.0%} of words matched", flush=True)
            mp3.unlink()
        out = {'schema': 'scripture-atlas-audio-timing-v1', 'book': book,
               'source': inv['source'], 'method': f'faster-whisper {args.model} word timestamps + difflib alignment to the KJV text; unmatched words interpolated',
               'generated': datetime.date.today().isoformat(),
               'note': 'Times are seconds from the start of each recording file. "match" is the share of KJV words the recogniser heard; below about 0.8 the chapter needs a manual check.',
               'chapters': dict(sorted(chapters.items(), key=lambda kv: int(kv[0])))}
        outfile.write_text(json.dumps(out, separators=(',', ':')))
        print(f'wrote data/audio-timing/{book:02d}.json', flush=True)


if __name__ == '__main__':
    main()
