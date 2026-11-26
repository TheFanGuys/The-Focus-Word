"""Build data/place-links.json: STEP TIPNR place identity -> Place Atlas record id.

A link is made only when it is safe:
- the name matches exactly one atlas record and only one STEP place identity has that name, or
- the STEP identity and one atlas record share at least one verse.
Ambiguous names with no shared verse are left unlinked rather than guessed.
Run: python tools/build_place_links.py
"""
import collections
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
index = json.loads((ROOT / 'reference/catalog/index.json').read_text())
catalog = {}
for letter in 'abcdefghijklmnopqrstuvwxyz':
    catalog.update(json.loads((ROOT / f'reference/catalog/{letter}.json').read_text()))
atlas = json.loads((ROOT / 'data/atlas-places.json').read_text())['places']
norm = lambda n: re.sub(r'[^a-z]', '', n.lower())
by_name = collections.defaultdict(list)
for p in atlas:
    by_name[norm(re.sub(r' \d+$', '', p['name']))].append(p)
step_places = [e for e in index if e['category'] == 'Place']
names_of = lambda e: [norm(n) for n in [e['title'], *e['identity'].split(',')] if n.strip()]
primary = lambda e: norm(e['identity'].split(',')[0])
primary_count = collections.Counter(primary(e) for e in step_places)
links, unique, by_verse, skipped = {}, 0, 0, []
for e in step_places:
    candidates = {p['id']: p for n in names_of(e) for p in by_name.get(n, [])}.values()
    candidates = list(candidates)
    if not candidates:
        continue
    refs = set(catalog.get(e['id'], {}).get('refs', []))
    overlap = [p for p in candidates if refs & {q['ref'] for q in p.get('passages', [])}]
    first = by_name.get(primary(e), [])
    base = lambda p: norm(re.sub(r' \d+$', '', p['name']))
    preferred = [p for p in overlap if base(p) == primary(e)]
    if len(overlap) == 1 or len(preferred) == 1:
        links[e['id']] = (preferred or overlap)[0]['id']; by_verse += 1
    elif not overlap and len(first) == 1 and primary_count[primary(e)] == 1:
        links[e['id']] = first[0]['id']; unique += 1
    else:
        skipped.append(e['identity'])
(ROOT / 'data/place-links.json').write_text(json.dumps(links, sort_keys=True, separators=(',', ':')) + '\n')
print(f'linked {len(links)} (unique name {unique}, shared verse {by_verse}); left ambiguous {len(skipped)}: {sorted(set(skipped))[:25]}')

# ---- Direct KJV name list (supplements the STEP index, which lacks some New Testament occurrences, e.g. Jerusalem in Luke).
# Only well-known city names that are not common English words; names that are also frequent personal names
# (Shechem, Haran, Jezreel) or that denote several sites (Ramah, Mizpah, Gibeah) or a region (Samaria) are left out.
DIRECT = {
    'Jerusalem': 'Jerusalem', 'Bethlehem': 'Bethlehem 1', 'Nazareth': 'Nazareth', 'Capernaum': 'Capernaum',
    'Bethany': 'Bethany 1', 'Nain': 'Nain', 'Emmaus': 'Emmaus', 'Bethphage': 'Bethphage', 'Damascus': 'Damascus',
    'Joppa': 'Joppa', 'Caesarea Philippi': 'Caesarea Philippi', 'Caesarea': 'Caesarea', 'Antioch in Pisidia': 'Antioch 2',
    'Antioch': 'Antioch 1', 'Ephesus': 'Ephesus', 'Corinth': 'Corinth', 'Athens': 'Athens', 'Philippi': 'Philippi',
    'Thessalonica': 'Thessalonica', 'Berea': 'Berea', 'Rome': 'Rome', 'Tarsus': 'Tarsus', 'Lystra': 'Lystra',
    'Derbe': 'Derbe', 'Iconium': 'Iconium', 'Troas': 'Troas', 'Miletus': 'Miletus', 'Smyrna': 'Smyrna',
    'Pergamos': 'Pergamum', 'Thyatira': 'Thyatira', 'Sardis': 'Sardis', 'Laodicea': 'Laodicea', 'Colosse': 'Colossae',
    'Tyre': 'Tyre', 'Sidon': 'Sidon', 'Gaza': 'Gaza', 'Hebron': 'Hebron', 'Beer-sheba': 'Beersheba 1', 'Beth-el': 'Bethel 1',
    'Shiloh': 'Shiloh', 'Gibeon': 'Gibeon', 'Megiddo': 'Megiddo', 'Nineveh': 'Nineveh', 'Lachish': 'Lachish',
    'Ashkelon': 'Ashkelon', 'Ashdod': 'Ashdod', 'Ekron': 'Ekron', 'Sinai': 'Mount Sinai', 'Zion': 'Zion',
    'Gadara': 'Gadara', 'Paphos': 'Paphos', 'Perga': 'Perga', 'Cyrene': 'Cyrene', 'Alexandria': 'Alexandria',
    'Ziklag': 'Ziklag', 'Anathoth': 'Anathoth', 'Tekoa': 'Tekoa', 'Shunem': 'Shunem', 'Mahanaim': 'Mahanaim',
    'Penuel': 'Penuel', 'Jabesh-gilead': 'Jabesh-gilead', 'Ramoth-gilead': 'Ramoth-gilead', 'Heshbon': 'Heshbon',
    'Zoar': 'Zoar', 'Sodom': 'Sodom', 'Gomorrah': 'Gomorrah', 'Ptolemais': 'Ptolemais', 'Kirjath-jearim': 'Kiriath-jearim',
    'Gath': 'Gath 1', 'Ur': 'Ur 1',
}
by_atlas_name = {p['name']: p['id'] for p in atlas}
names = [[kjv, by_atlas_name[a]] for kjv, a in sorted(DIRECT.items(), key=lambda kv: -len(kv[0])) if a in by_atlas_name]
by_testament = {'Jericho': {'ot': by_atlas_name['Jericho 1'], 'nt': by_atlas_name['Jericho 2']},
                'Babylon': {'ot': by_atlas_name['Babylon 1'], 'nt': by_atlas_name['Babylon 1'], 'rev': by_atlas_name['Babylon 3']}}
(ROOT / 'data/place-names.json').write_text(json.dumps({'names': names, 'byTestament': by_testament}, separators=(',', ':')) + '\n')
print('direct names', len(names))
