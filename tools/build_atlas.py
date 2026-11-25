"""Build a compact offline place index from OpenBible.info's licensed data.

Download ancient.jsonl from the pinned source revision, then run:
python tools/build_atlas.py ancient.jsonl
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
NAMES = {'Jerusalem', 'Nazareth', 'Capernaum', 'Caesarea', 'Joppa',
         'Shechem', 'Hebron', 'Damascus', 'Mount Sinai'}
REFS = {'Jerusalem': '40.21.10', 'Nazareth': '42.1.26',
        'Capernaum': '40.4.13', 'Caesarea': '44.10.1',
        'Joppa': '44.9.36', 'Shechem': '1.33.18', 'Hebron': '1.13.18',
        'Damascus': '44.9.2', 'Mount Sinai': '2.19.11'}
places = []
for line in pathlib.Path(sys.argv[1]).read_text().splitlines():
    place = json.loads(line)
    name = place['friendly_id']
    if name not in NAMES:
        continue
    extra = json.loads(place['extra'])
    association = extra['associations'][0]
    resolution = place['identifications'][0]['resolutions'][0]
    lon, lat = map(float, resolution['lonlat'].split(','))
    places.append({'id': place['id'], 'name': name,
                   'modern': association['name'], 'lon': lon, 'lat': lat,
                   'confidence_score': association['score'],
                   'alternatives': len(extra['associations']) - 1,
                   'ref': REFS[name]})
assert len(places) == len(NAMES)
places.sort(key=lambda x: x['name'])
out = {'source': 'OpenBible.info Bible Geocoding Data',
       'source_commit': '7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f',
       'source_file': 'data/ancient.jsonl', 'license': 'CC BY 4.0',
       'modifications': 'Selected nine entries and one preferred point per entry; omitted geometry, images, and other source fields.',
       'places': places}
(ROOT / 'data/atlas-places.json').write_text(json.dumps(out, indent=2) + '\n')
