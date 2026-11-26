"""Build a whole-corpus, identity-specific evidence queue without promoting research leads.
Run: python checks/build-reference-evidence-queue.py
"""
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8'))
def save(path, value):
    (ROOT / path).write_text(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')) + '\n', encoding='utf-8')

index = read('reference/catalog/index.json')
catalog = {key: value for letter in 'abcdefghijklmnopqrstuvwxyz'
           for key, value in read(f'reference/catalog/{letter}.json').items()}
contextual = read('reference/contextual.json')
editorial = read('reference/editorial.json')
historic = read('reference/historic-links.json')
links = {ref: spans for book in range(1, 67)
         for ref, spans in read(f'reference/catalog/links-{book:02}.json').items()}
books = {book: read(f'data/{book:02}.json') for book in range(1, 67)}
assert len(index) == len(catalog) == 3483
names = defaultdict(set)
for meta in index:
    names[meta['title'].casefold()].add(meta['id'])
queue = []
for meta in index:
    identity = meta['id']
    if identity in contextual or identity in editorial:
        continue
    record = catalog[identity]
    refs = record['refs']
    exact, ambiguous = [], []
    for ref in refs:
        book, chapter, verse = map(int, ref.split('.'))
        assert books[book][chapter-1][verse-1]
        spans = links.get(ref, [])
        if any(span[2:] == [identity] for span in spans):
            exact.append(ref)
        elif any(identity in span[2:] for span in spans):
            ambiguous.append(ref)
    lead = historic.get(identity)
    cited = sorted(set(lead['refs']) & set(exact), key=lambda r: tuple(map(int, r.split('.')))) if lead else []
    assert not lead or cited == sorted(set(lead['refs']), key=lambda r: tuple(map(int, r.split('.'))))
    item = {
        'id': identity, 'name': meta['title'], 'identityLabel': meta['identity'],
        'category': meta['category'], 'sameSpellingIds': sorted(names[meta['title'].casefold()] - {identity}),
        'linkedPassages': refs, 'singleIdentityPassages': exact,
        'ambiguousPassages': ambiguous,
        'smithExactPassageLead': {'id': lead['smithId'], 'refs': cited} if cited else None,
        'evidenceClass': 'exact-passage-source-lead' if cited else
                         'direct-kjv-research' if exact else 'unresolved-identity',
        'geographyStatus': 'proposed identification requires separate site evidence' if meta['category'] == 'Place' else None,
        'reviewStatus': 'No direct answer drafted; identity and source review pending'
    }
    queue.append(item)
assert len(queue) + len(set(contextual) | set(editorial)) == len(index)
assert len(queue) == 2142, len(queue)
summary = {
    'indexedIdentities': len(index), 'explained': len(index)-len(queue),
    'remaining': len(queue), 'independentlyReviewed': 0,
    'byCategory': dict(Counter(item['category'] for item in queue)),
    'byEvidenceClass': dict(Counter(item['evidenceClass'] for item in queue)),
    'sameSpellingCollision': sum(bool(item['sameSpellingIds']) for item in queue),
    'ambiguousPassage': sum(bool(item['ambiguousPassages']) for item in queue),
    'smithExactPassageLeads': sum(bool(item['smithExactPassageLead']) for item in queue)
}
save('reference/evidence-queue.json', {'summary': summary, 'identities': queue})
print(json.dumps(summary, sort_keys=True))
