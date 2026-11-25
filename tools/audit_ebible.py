"""Compare bundled KJV verses with a pinned eBible USFM archive.

Usage: python tools/audit_ebible.py /path/to/eng-kjv2006_usfm.zip
Does not rewrite the Bible. Reports differences for editorial collation.
"""
import hashlib
import json
import pathlib
import re
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
archive = pathlib.Path(sys.argv[1])
expected = json.loads((ROOT / 'data/books.json').read_text())
files = []
differences = []
verse_count = 0

def plain(text):
    text = re.sub(r'\\(?:f|x)\s[\s\S]*?\\(?:f|x)\*', '', text)
    text = re.sub(r'\\\+?w\s+([^|\\]+)\|[^\\]*?\\\+?w\*', r'\1', text)
    text = re.sub(r'\\(?:[a-zA-Z0-9+]+)\*?', '', text)
    text = text.replace('¶', '')
    # The intermediary extractor drops a space immediately after eight opening
    # parentheses; account for that documented typographic convention.
    return ' '.join(text.split()).replace('( ', '(')

with zipfile.ZipFile(archive) as z:
    names = sorted(n for n in z.namelist() if n.endswith('.usfm'))
    assert len(names) == 66, len(names)
    for book_index, (name, book) in enumerate(zip(names, expected), 1):
        source = z.read(name).decode('utf-8-sig')
        chapters = [[] for _ in range(book['chapters'])]
        chapter = 0
        current = None
        for line in source.splitlines():
            match = re.match(r'\\c\s+(\d+)', line)
            if match:
                chapter = int(match.group(1))
                current = None
                continue
            match = re.match(r'\\v\s+(\d+)\s+(.*)', line)
            if match:
                current = int(match.group(1))
                assert chapter and current == len(chapters[chapter-1])+1, (name, chapter, current)
                chapters[chapter-1].append(match.group(2))
            elif current and line and not re.match(r'\\(?:p|q\d*|m|b|s\d*|r|d|sp)\s*$', line):
                # Continuation text belongs to the current verse, not a heading.
                if not re.match(r'\\(?:s\d*|r|d|sp)\s+', line):
                    chapters[chapter-1][-1] += ' ' + line
        bundled = json.loads((ROOT / 'data' / book['file']).read_text())
        assert len(chapters) == len(bundled), name
        for ch, (source_verses, bundled_verses) in enumerate(zip(chapters, bundled), 1):
            if len(source_verses) != len(bundled_verses):
                differences.append({'ref': f'{book_index}.{ch}', 'kind': 'count', 'source': len(source_verses), 'bundled': len(bundled_verses)})
                continue
            for v, (source_text, bundled_text) in enumerate(zip(source_verses, bundled_verses), 1):
                verse_count += 1
                source_text = plain(source_text)
                if source_text != bundled_text:
                    differences.append({'ref': f'{book_index}.{ch}.{v}', 'source': source_text, 'bundled': bundled_text})
        files.append(name)

result = {'source_url': 'https://ebible.org/Scriptures/eng-kjv2006_usfm.zip',
          'archive_sha256': hashlib.sha256(archive.read_bytes()).hexdigest(),
          'source_files': len(files), 'compared_verses': verse_count,
          'difference_count': len(differences), 'differences': differences}
assert verse_count == 31102, verse_count
print(json.dumps(result, ensure_ascii=False, indent=2))
