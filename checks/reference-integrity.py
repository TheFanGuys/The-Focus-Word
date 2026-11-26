"""Check the shipped verse-to-identity index against the bundled KJV."""
import json
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
catalog = {item['id']: item for item in json.loads((root / 'reference/catalog/index.json').read_text())}
assert len(catalog) == 3483
positions = 0
ambiguous = 0
verses = set()
identities = set()
errors = []
for book in range(1, 67):
    chapters = json.loads((root / f'data/{book:02}.json').read_text())
    links = json.loads((root / f'reference/catalog/links-{book:02}.json').read_text())
    for ref, spans in links.items():
        parts = ref.split('.')
        if len(parts) != 3 or int(parts[0]) != book:
            errors.append((ref, 'wrong book'))
            continue
        try:
            text = chapters[int(parts[1]) - 1][int(parts[2]) - 1]
        except IndexError:
            errors.append((ref, 'missing verse'))
            continue
        verses.add(ref)
        for start, end, *ids in spans:
            positions += 1
            ambiguous += len(ids) > 1
            if not (0 <= start < end <= len(text)) or not ids or any(i not in catalog for i in ids):
                errors.append((ref, 'invalid offset or identity'))
                continue
            identities.update(ids)
            # Offsets are UTF-16 string positions in JavaScript; KJV data is
            # predominantly ASCII, but check that directly before slicing.
            if len(text.encode('utf-16-le')) // 2 != len(text):
                errors.append((ref, 'non-BMP character needs UTF-16 offset audit'))
            if start and text[start-1].isalpha() or end < len(text) and text[end].isalpha():
                errors.append((ref, 'partial word'))
print(f'{positions} linked positions in {len(verses)} verses; {len(identities)} identities; {ambiguous} ambiguous positions; {len(errors)} errors')
for error in errors[:20]:
    print('ERROR', *error)
assert not errors
