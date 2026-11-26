"""Check literal claims in generated short reference cards against linked KJV spans."""
import re
import runpy
from collections import Counter
from pathlib import Path

data = runpy.run_path(str(Path(__file__).with_name('build-reference-coverage.py')))
drafts, confirmed, index, links = (data[name] for name in ('drafts', 'confirmed', 'index', 'links'))
counts = Counter()
for meta in index:
    draft = drafts.get(meta['id'])
    if not draft:
        continue
    label = draft['evidence'][0]['label']
    if not (label.startswith('KJV family list under ') or
            label == 'KJV genealogy; both names separately linked' or
            label.startswith('KJV geographic wording: ')):
        continue
    ref = draft['evidence'][0]['ref']
    positions = [(start, surface, verse) for passage, start, surface, verse in confirmed[meta['id']]
                 if passage == ref and surface.casefold() == meta['title'].casefold()]
    assert positions, (meta['id'], ref)
    if label.startswith('KJV family list under '):
        group = label.split('under ', 1)[1]
        pattern = re.compile(r'\b(?:sons|children) of ' + re.escape(group) +
                             r'(?: were| are)?[;:]\s*(?:(?:and )?[A-Z][A-Za-z-]+,?\s*)*$', re.I)
        assert any(pattern.search(verse[:start]) for start, _, verse in positions), meta['id']
        counts['family list'] += 1
    elif label == 'KJV genealogy; both names separately linked':
        valid = False
        for start, surface, verse in positions:
            match = re.search(r'\b([A-Z][A-Za-z-]+) begat $', verse[max(0, start-60):start])
            if not match:
                continue
            base = max(0, start-60)
            valid |= any(left == base+match.start(1) and right == base+match.end(1) and len(ids) == 1
                         for left, right, *ids in links[int(ref.split('.')[0])][ref])
        assert valid, meta['id']
        counts['begat relationship'] += 1
    else:
        form = label.split(': ', 1)[1]
        assert any(re.search(r'\b' + re.escape(form) + r' (?:of )?$', verse[max(0, start-30):start], re.I)
                   for start, _, verse in positions), meta['id']
        counts['geographic form'] += 1
print(dict(counts))
ledger = data['ledger']
for row in ledger['identityLedger']:
    for candidate in row['exactPassageSmithCandidates']:
        assert len(data['titles'][row['title'].casefold()]) == 1
        assert len(data['historic_titles'][row['title'].casefold()]) == 1
        assert candidate['id'] in data['smith']
        cited = data['smith_refs'](data['smith'][candidate['id']]['article'])
        linked = {ref for ref, *_ in confirmed[row['id']]}
        assert candidate['refs'] and set(candidate['refs']) <= cited & linked, row['id']
print('exact-passage historic candidates:', ledger['identitiesWithExactPassageSmithCandidate'])
