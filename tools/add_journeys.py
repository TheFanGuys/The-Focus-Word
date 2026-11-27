#!/usr/bin/env python3
"""Merge tools/journeys_new.py into journeys.html, checking every KJV reference and place id."""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
from journeys_new import NEW, ORDER_AFTER
BN = {'Josh': 6, 'Judg': 7, 'Ruth': 8, '1Sam': 9, '2Sam': 10, '1Kgs': 11, '2Kgs': 12, 'Jer': 24}
NAMES = {'Josh': 'Joshua', 'Judg': 'Judges', 'Ruth': 'Ruth', '1Sam': '1 Samuel', '2Sam': '2 Samuel', '1Kgs': '1 Kings', '2Kgs': '2 Kings', 'Jer': 'Jeremiah'}
page = ROOT / 'journeys.html'; s = page.read_text()
m = re.search(r'(<script[^>]*id="dJourneys"[^>]*>)(.*?)(</script>)', s, re.S); J = json.loads(m.group(2))
places = {p['id'] for p in json.loads(re.search(r'<script[^>]*id="dPlaces"[^>]*>(.*?)</script>', s, re.S).group(1))}
def check(book, ref):
    c1, v1, *rest = map(int, re.findall(r'\d+', ref)); text = json.loads((ROOT / f'data/{BN[book]:02d}.json').read_text())
    c2, v2 = (rest + [None, None])[:2] if len(rest) == 2 else (c1, rest[0] if rest else v1)
    assert c1 <= len(text) and v1 <= len(text[c1 - 1]) and c2 <= len(text) and v2 <= len(text[c2 - 1]), (book, ref)
for k, j in NEW.items():
    for key, pid in j['P'].items(): assert pid in places, (k, key, pid)
    for st in j['stops']:
        r, extra = {}, []
        for b, ref in st['r'].items():
            check(b.strip(), ref)
            if b.endswith(' '):
                c, v = re.match(r'(\d+):(\d+)', ref).groups(); extra.append([f"{NAMES[b.strip()]} {ref.replace('-', '–')}", f"{BN[b.strip()]}.{c}.{v}"])
            else: r[b] = ref
        st['r'] = r
        if extra: st['extraRefs'] = extra
    J[k] = j
    if k in J['__order']: J['__order'].remove(k)
    J['__order'].insert(J['__order'].index(ORDER_AFTER[k]) + 1, k)
s = s[:m.start(2)] + json.dumps(J, ensure_ascii=False, separators=(',', ':')) + s[m.end(2):]
page.write_text(s)
print('journeys:', J['__order'], '| stops added:', sum(len(j['stops']) for j in NEW.values()))
