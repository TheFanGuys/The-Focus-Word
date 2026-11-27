#!/usr/bin/env python3
"""Check and build data/doctrine.json. Usage: python tools/build_doctrine.py <Creeds.json/creeds dir>"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
from doctrine_content import A, GROUPS, SOURCES, CREED_FILES

def text_of(doc, d):
    data = d['Data']
    if isinstance(data, dict):
        return data['Content']
    out = []
    for c in data:
        for s in c.get('Sections', []):
            out.append(s['Content'])
    return ' '.join(out)

def main(creed_dir):
    creeds = {k: re.sub(r'\s+', ' ', text_of(k, json.load(open(Path(creed_dir) / (f + '.json'))))) for k, f in CREED_FILES.items()}
    books = json.load(open(ROOT / 'data/books.json'))
    bible = {}
    errors = []
    ids = {a['id'] for a in A}
    for a in A:
        for r in a['verses']:
            m = re.fullmatch(r'(\d+)\.(\d+)\.(\d+)(?:-(\d+))?', r)
            b, c, v, w = int(m[1]), int(m[2]), int(m[3]), int(m[4] or m[3])
            text = bible.setdefault(b, json.load(open(ROOT / f'data/{b:02d}.json')))
            if c > len(text) or w > len(text[c - 1]) or v > w:
                errors.append(f"{a['id']}: bad ref {r}")
        for key, label, ex in a['creeds']:
            if re.sub(r'\s+', ' ', ex) not in creeds[key]:
                errors.append(f"{a['id']}: creed excerpt not found in {key}: {ex[:60]}")
        for s in a['sources']:
            if s not in SOURCES:
                errors.append(f"{a['id']}: unknown source {s}")
        for r in a['related']:
            if r not in ids:
                errors.append(f"{a['id']}: unknown related {r}")
        if a['group'] not in GROUPS:
            errors.append(f"{a['id']}: unknown group")
    if errors:
        print('\n'.join(errors)); sys.exit(1)
    out = {'schema': 'scripture-atlas-doctrine-v2', 'reviewed': False,
           'note': 'Broad historic Christian teaching with differences noted. Verse text is drawn from the bundled KJV; creed excerpts are checked word for word against public-domain texts. Awaiting review by a pastor or theologian.',
           'groups': GROUPS, 'sources': {k: {'title': t, 'url': u} for k, (t, u) in SOURCES.items()},
           'articles': [{**a, 'creeds': [{'doc': k, 'label': l, 'text': t} for k, l, t in a['creeds']], 'questions': [{'q': q, 'a': x} for q, x in a['questions']], 'differ': [{'who': w, 'text': t} for w, t in a['differ']]} for a in A]}
    (ROOT / 'data/doctrine.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"{len(A)} articles, {sum(len(a['verses']) for a in A)} verse refs, {sum(len(a['creeds']) for a in A)} creed excerpts: all checked")

if __name__ == '__main__':
    main(sys.argv[1])
