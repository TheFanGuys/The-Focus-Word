"""Build Smith dictionary shards from the pinned CrossWire RawLD module.

Usage: python3 checks/import-crosswire-smith.py /path/to/Smith.zip
Requires only Python's standard library. Re-download URL and hashes are in the manifest.
"""
import hashlib
import json
import re
import struct
import sys
import zipfile
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

URL = 'https://www.crosswire.org/ftpmirror/pub/sword/packages/rawzip/Smith.zip'
ZIP_SHA256 = '88a2c2d11f70b2484fa39d61a8e821849dca799d51e1593e8a2839f6313a8f9a'
ROOT = Path(__file__).resolve().parents[1] / 'reference/dictionaries'
LETTERS = 'abcdefghijklmnopqrstuvwxyz'

class PlainText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
    def handle_starttag(self, tag, attrs):
        if tag in ('br', 'p', 'div', 'li'):
            self.parts.append('\n')
    def handle_endtag(self, tag):
        if tag in ('p', 'div', 'li'):
            self.parts.append('\n')
    def handle_data(self, data):
        self.parts.append(data)
    def get_text(self):
        return '\n'.join(re.sub(r'[ \t\r\f\v]+', ' ', line).strip() for line in ''.join(self.parts).splitlines() if line.strip())

def sha(data):
    return hashlib.sha256(data).hexdigest()

def write(path, data, records):
    encoded = json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    (ROOT / path).write_bytes(encoded)
    records.append({'path': path, 'sha256': sha(encoded), 'bytes': len(encoded)})

archive = Path(sys.argv[1]).read_bytes()
if sha(archive) != ZIP_SHA256:
    raise SystemExit('Smith.zip SHA-256 changed; inspect the exact module before importing')
with zipfile.ZipFile(sys.argv[1]) as z:
    index = z.read('modules/lexdict/rawld/smith/smith.idx')
    data = z.read('modules/lexdict/rawld/smith/smith.dat')
    conf = z.read('mods.d/smith.conf')
if b'DistributionLicense=Public Domain' not in conf or b'Version=1.3' not in conf:
    raise SystemExit('Unexpected CrossWire source metadata')
if len(index) % 6:
    raise SystemExit('Malformed RawLD offset index')
shards = {letter: {} for letter in LETTERS}
indices = {letter: [] for letter in LETTERS}
used = Counter()
max_length = 0
for offset in range(0, len(index), 6):
    start, size = struct.unpack_from('<IH', index, offset)
    if not size or start + size > len(data):
        raise SystemExit('Invalid RawLD record offset')
    raw = data[start:start + size].decode('latin-1')
    heading, separator, body = raw.partition('\n')
    if not separator:
        raise SystemExit('Record without heading and body')
    title = heading.strip().title()
    letter = title[0].lower()
    if letter not in shards:
        raise SystemExit(f'Unexpected heading: {heading}')
    parser = PlainText()
    parser.feed(body)
    article = parser.get_text()
    if not article:
        raise SystemExit(f'Empty article: {title}')
    slug = re.sub(r'[^a-z0-9]+', '-', heading.lower()).strip('-')
    used[slug] += 1
    entry_id = 'dict-smith-' + slug + (f'-{used[slug]}' if used[slug] > 1 else '')
    identity = title + (f' (historic entry {used[slug]})' if used[slug] > 1 else '')
    entry = {'id': entry_id, 'title': title, 'identity': identity, 'category': 'Historic dictionary',
             'subgroup': 'Smith', 'summary': article[:240].rsplit(' ', 1)[0] + ('…' if len(article) > 240 else ''),
             'article': article, 'source': "William Smith, Smith's Bible Dictionary (CrossWire module, 1884 edition)",
             'sourceUrl': URL, 'status': 'Historic source · not independently reviewed', 'refs': []}
    shards[letter][entry_id] = entry
    indices[letter].append({k: entry[k] for k in ('id', 'title', 'identity', 'category', 'subgroup')})
    indices[letter][-1]['letter'] = letter
    max_length = max(max_length, len(article))
# Remove only old dictionary outputs: generated shards and indexes, not arbitrary files.
for path in ROOT.glob('easton-?.json'):
    path.unlink()
for path in ROOT.glob('smith-?.json'):
    path.unlink()
for path in ROOT.glob('index-?.json'):
    path.unlink()
files = []
for letter in LETTERS:
    write(f'smith-{letter}.json', shards[letter], files)
    write(f'index-{letter}.json', indices[letter], files)
count = sum(map(len, shards.values()))
write('index.json', {'entries': count, 'letters': list(LETTERS), 'sources': ['Smith']}, files)
manifest = {'source': 'CrossWire SWORD Smith RawLD module 1.3', 'url': URL,
            'source_download_sha256': sha(archive), 'source_zip_bytes': len(archive),
            'source_files_sha256': {'smith.idx': sha(index), 'smith.dat': sha(data), 'smith.conf': sha(conf)},
            'underlying_edition': "William Smith, Smith's Bible Dictionary (1884)",
            'source_license': 'Public Domain (CrossWire module metadata)',
            'attribution': 'William Smith; CrossWire / The SWORD Project',
            'modifications': 'Parsed independent RawLD records, removed ThML markup, normalized whitespace; retained repeated headings as separate records; no character limit or merging.',
            'rights_checked': '2026-11-25', 'entries': count, 'distinct_headings': len(used),
            'max_article_characters': max_length, 'files': files}
(ROOT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(f'{count} records, {len(used)} distinct headings, {max_length} longest article; {len(files)} generated files')
