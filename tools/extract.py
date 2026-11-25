"""Extract verse text from bible-rs KJV .bbl; fail on structural mismatches."""
import hashlib, json, pathlib, re, struct, sys, zstandard

src = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).resolve().parents[1] / 'data'
raw = src.read_bytes()
assert raw[:4] == b'BIBL' and struct.unpack_from('<H', raw, 4)[0] == 1
meta_len = struct.unpack_from('<I', raw, 6)[0]
meta = json.loads(raw[10:10 + meta_len])
body_len = struct.unpack_from('<I', raw, 10 + meta_len)[0]
body = zstandard.ZstdDecompressor().decompress(raw[14 + meta_len:], max_output_size=body_len)
assert len(body) == body_len and len(meta['books']) == 66
pos = 0
def take(n):
    global pos
    b = body[pos:pos+n]; assert len(b) == n
    pos += n
    return b
def u32(): return struct.unpack('<I', take(4))[0]
text = take(u32()); take(u32())  # extra mark payload
counts = struct.unpack('<1189H', take(2378))
n = u32(); assert n == sum(counts)
nums = take(n); ends = take(n)
lengths = struct.unpack(f'<{n}H', take(n*2))
take(n*4)  # mark and span counts, irrelevant to exact verse wording
assert sum(lengths) == len(text)
books = re.findall(r'book!\(\s*"[^"]+"\s*,\s*"[^"]+"\s*,\s*"[^"]+"\s*,\s*"[^"]+"\s*,\s*(\d+)\s*,', (src.parents[2] / 'crates/core/src/books.rs').read_text())
assert len(books) == 66 and sum(map(int, books)) == 1189
out.mkdir(exist_ok=True)
cursor = ci = vi = 0
catalog = []
for bi, (book, total) in enumerate(zip(meta['books'], map(int, books))):
    chapters = []
    for ch in range(total):
        verses = []
        for expected in range(1, counts[ci]+1):
            size = lengths[vi]
            assert nums[vi] == expected and ends[vi] == expected, (book['short'], ch+1, expected, nums[vi])
            verses.append(text[cursor:cursor+size].decode('utf-8'))
            cursor += size; vi += 1
        chapters.append(verses); ci += 1
    filename = f'{bi+1:02d}.json'
    (out / filename).write_text(json.dumps(chapters, ensure_ascii=False, separators=(',', ':')))
    catalog.append({'name':book['short'], 'chapters':total, 'file':filename})
assert cursor == len(text) and vi == n and ci == 1189
(out / 'books.json').write_text(json.dumps(catalog, separators=(',', ':')))
(out / 'provenance.json').write_text(json.dumps({'source':meta['source'],'source_binary_sha256':hashlib.sha256(raw).hexdigest(),'verse_count':n,'chapter_count':ci,'book_count':66},indent=2))
print(f'Extracted {n} verses, {ci} chapters, 66 books; source sha256 {hashlib.sha256(raw).hexdigest()}')
