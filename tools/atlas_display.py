"""Reader-facing names and missing excerpts for data/atlas-places.json.

OpenBible uses numbered IDs such as "Ai 1" for same-name places. The `name`
field keeps that ID because the reference builder matches on it; `display`
gives readers a clear label, e.g. "Jericho (Tell es Sultan)".
Run: python tools/atlas_display.py   (also called by tools/build_atlas.py)
"""
import collections
import json
import re
from pathlib import Path


OVERRIDES = {'Bethlehem 1': 'Bethlehem of Judah', 'Bethlehem 2': 'Bethlehem of Zebulun'}


def display_name(place):
    if place['name'] in OVERRIDES:
        return OVERRIDES[place['name']]
    base = re.sub(r' \d+$', '', place['name'])
    if base == place['name']:
        return None
    first = place['passages'][0]['label'] if place.get('passages') else ''
    first_book = re.sub(r' \d+:.*$', '', first)
    if first_book == 'Revelation':
        return f'{base} (in Revelation)'
    modern = (place.get('modern') or '').strip()
    if modern and modern.lower() != base.lower() and not modern.lower().startswith('another name'):
        return f'{base} ({modern})'
    return f'{base} ({first_book})' if first_book else base


def apply(data, root):
    cache = {}

    def verse(ref):
        book, chapter, number = map(int, ref.split('.'))
        if book not in cache:
            cache[book] = json.loads((root / f'data/{book:02d}.json').read_text())
        return cache[book][chapter - 1][number - 1]

    filled = 0
    for place in data['places']:
        label = display_name(place)
        if label:
            place['display'] = label
            base = re.sub(r' \d+$', '', place['name'])
            if place.get('context'):
                place['context'] = re.sub(rf'\b{re.escape(place["name"])}\b(?! \d)', base, place['context'])
        else:
            place.pop('display', None)
        for passage in place.get('passages', []):
            if not passage.get('excerpt'):
                passage['excerpt'] = verse(passage['ref'])
                filled += 1
    counts = collections.Counter(p['display'] for p in data['places'] if p.get('display'))
    for place in data['places']:
        if place.get('display') and counts[place['display']] > 1:
            first_book = re.sub(r' \d+:.*$', '', place['passages'][0]['label'])
            place['display'] = place['display'][:-1] + f', {first_book})'
    labels = [p.get('display', p['name']) for p in data['places']]
    assert len(labels) == len(set(labels)), 'duplicate atlas display names'
    return filled


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    path = root / 'data/atlas-places.json'
    data = json.loads(path.read_text())
    filled = apply(data, root)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    print('display names', sum('display' in p for p in data['places']), 'excerpts filled', filled)
