"""Rebuild reference coverage and conservative, passage-bound contextual drafts.

Run from any directory: python checks/build-reference-coverage.py
No KJV text or historical dictionary article is rewritten by this script.
"""
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def read(path): return json.loads((ROOT / path).read_text())
def write(path, data, compact=False):
    target = ROOT / path
    options = {'ensure_ascii': False, 'sort_keys': True}
    options.update(separators=(',', ':') if compact else None, indent=None if compact else 2)
    target.write_text(json.dumps(data, **options) + '\n')

index = read('reference/catalog/index.json')
catalog = {entry['id']: entry for letter in 'abcdefghijklmnopqrstuvwxyz'
           for entry in read(f'reference/catalog/{letter}.json').values()}
dictionary = [entry for letter in 'abcdefghijklmnopqrstuvwxyz'
              for entry in read(f'reference/dictionaries/index-{letter}.json')]
glossary = read('reference/glossary.json')
legacy = read('reference/entries.json')
editorial = read('reference/editorial.json')
books = {number: read(f'data/{number:02}.json') for number in range(1, 67)}
links = {number: read(f'reference/catalog/links-{number:02}.json') for number in range(1, 67)}
assert len(index) == len(catalog) == 3483 and len(glossary) == 53 and len(dictionary) == 4639
assert len({x['id'] for x in dictionary}) == len(dictionary)

titles = defaultdict(list)
historic_titles = defaultdict(list)
for entry in index: titles[entry['title'].casefold()].append(entry['id'])
for entry in dictionary: historic_titles[entry['title'].casefold()].append(entry['id'])

# A context claim must appear literally in a verse linked to this distinct ID.
# Even when a name has one spelling, a verse with two possible identities is skipped.
confirmed = defaultdict(list)
linked_positions = 0
ambiguous = 0
for number, verses in links.items():
    for ref, spans in verses.items():
        b, c, v = map(int, ref.split('.'))
        assert b == number
        text = books[b][c-1][v-1]
        for start, end, *ids in spans:
            linked_positions += 1
            ambiguous += len(ids) > 1
            assert 0 <= start < end <= len(text) and all(i in catalog for i in ids)
            if len(ids) == 1:
                confirmed[ids[0]].append((ref, start, text[start:end], text))

drafts = {}
for meta in index:
    if meta['category'] != 'Person' or meta['id'] in editorial:
        continue
    name = meta['title']
    if not re.fullmatch(r'[A-Za-z]+', name):
        continue
    # The first claim is a literal KJV identification, not a general biography.
    for ref, offset, surface, text in confirmed[meta['id']]:
        if surface.casefold() != name.casefold():
            continue
        pattern = re.compile(r'\b' + re.escape(surface) +
            r' the (?:(son|daughter) of ([A-Z][a-z]+)|'
            r'(priest|prophet|scribe|Levite))\b')
        match = pattern.match(text, offset)
        if not match:
            continue
        if match.group(1):
            phrase = f'described as the {match.group(1)} of {match.group(2)}'
        else:
            phrase = f'called a {match.group(3)}'
        drafts[meta['id']] = {
            'summary': f'{name} is {phrase} in this passage ({ref}). This identifies what the KJV says here; the wider life and any same-name people still need research.',
            'evidence': [{'ref': ref, 'label': 'KJV identification in this passage'}],
            'sourceTrail': 'Bundled KJV verse; STEP TIPNR identity and verse index (CC BY 4.0). No Smith identity attribution is asserted.',
            'status': 'Passage-based contextual draft · independent review pending'
        }
        break

# Second pass: explicit roles and relationships in singly linked KJV positions.
# Do not infer a biography, political territory, or a Smith article from the phrase.
role_patterns = [
    ('king', re.compile(r'^(?: the | was | is )king of ([A-Z][a-z]+)\b(?!-)')),
    ('brother', re.compile(r'^(?: the | was | is )brother of ([A-Z][a-z]+)\b(?!-)')),
    ('father', re.compile(r'^(?: the | was | is )father of ([A-Z][a-z]+)\b(?!-)')),
    ('wife', re.compile(r'^(?: the | was | is )wife of ([A-Z][a-z]+)\b(?!-)')),
    ('mother', re.compile(r'^(?: the | was | is )mother of ([A-Z][a-z]+)\b(?!-)')),
]
for meta in index:
    if meta['category'] != 'Person' or meta['id'] in editorial or meta['id'] in drafts:
        continue
    name = meta['title']
    for ref, offset, surface, verse_text in confirmed[meta['id']]:
        if surface.casefold() != name.casefold():
            continue
        for role, pattern in role_patterns:
            match = pattern.match(verse_text[offset + len(surface):])
            if not match:
                continue
            description = 'king' if role == 'king' else f'the {role}'
            drafts[meta['id']] = {
                'summary': f'{name} is called {description} of {match.group(1)} in this passage ({ref}). This identifies what the KJV says here; the wider life and any same-name people still need research.',
                'evidence': [{'ref': ref, 'label': 'KJV identification in this passage'}],
                'sourceTrail': 'Bundled KJV verse; STEP TIPNR identity and verse index (CC BY 4.0). No Smith identity attribution is asserted.',
                'status': 'Passage-based contextual draft · independent review pending'
            }
            break
        if meta['id'] in drafts:
            break

word_occurrences = Counter()
verse_occurrences = Counter()
total_tokens = 0
for number, chapters in books.items():
    for chapter, verses in enumerate(chapters, 1):
        for verse, text in enumerate(verses, 1):
            words = re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)?", text)
            total_tokens += len(words)
            word_occurrences.update(w.casefold() for w in words)
            verse_occurrences.update(set(w.casefold() for w in words))

glossary_ledger = []
for entry in glossary:
    term = entry['title'].casefold()
    listed = entry.get('refs', [])
    missing = [ref for ref in listed if term not in {w.casefold() for w in re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)?", books[int(ref.split('.')[0])][int(ref.split('.')[1])-1][int(ref.split('.')[2])-1])}]
    glossary_ledger.append({'id': entry['id'], 'headword': term,
        'listedPassages': len(listed), 'exactTokenOccurrences': word_occurrences[term],
        'versesWithExactToken': verse_occurrences[term], 'listedPassagesWithoutExactToken': missing,
        'contextReviewed': False})

identity_ledger = []
for meta in index:
    entry = catalog[meta['id']]
    overlay = editorial.get(meta['id']) or drafts.get(meta['id'])
    identity_ledger.append({'id': meta['id'], 'title': meta['title'], 'category': meta['category'],
        'indexedPassages': len(entry['refs']), 'unambiguousLinkedPositions': len(confirmed[meta['id']]),
        'sameSpellingIdentities': len(titles[meta['title'].casefold()]),
        'sameSpellingSmithCandidates': historic_titles[meta['title'].casefold()],
        'answerLevel': ('full-cited-draft' if editorial.get(meta['id'], {}).get('detail') and editorial[meta['id']].get('evidence')
                        else 'direct-contextual-draft' if overlay else 'indexed-only'),
        'independentlyReviewed': False})

counts = Counter(x['answerLevel'] for x in identity_ledger)
ledger = {'method': 'Exact KJV tokenization and distinct STEP IDs; historic Smith title overlap is candidate only. Direct contextual drafts require a single-ID linked verse and an explicit KJV kinship or role phrase. No independent review is inferred.',
    'indexedIdentities': len(index), 'byCategory': dict(Counter(x['category'] for x in index)),
    'linkedNamePositions': linked_positions, 'ambiguousNamePositions': ambiguous,
    'sharedSpellings': sum(len(ids) > 1 for ids in titles.values()),
    'historicSmithRecords': len(dictionary), 'historicSmithHeadings': len({x['title'].casefold() for x in dictionary}),
    'glossaryHeadwords': len(glossary), 'kjvTokens': total_tokens, 'uniqueKjvTokens': len(word_occurrences),
    'glossaryExactTokenOccurrences': sum(word_occurrences[x['headword']] for x in glossary_ledger),
    'directlyExplainedIdentities': counts['direct-contextual-draft'] + counts['full-cited-draft'],
    'fullCitedDraftIdentities': counts['full-cited-draft'], 'independentlyReviewedIdentities': 0,
    'indexedOnlyIdentities': counts['indexed-only'], 'newContextualDrafts': len(drafts),
    'identityLedger': identity_ledger, 'glossaryLedger': glossary_ledger,
    'termInventory': [{'term': term, 'occurrences': count, 'verses': verse_occurrences[term],
                       'glossaryHeadword': any(g['headword'] == term for g in glossary_ledger)}
                      for term, count in sorted(word_occurrences.items())]}
write('reference/contextual.json', drafts)
write('reference/coverage-ledger.json', ledger, compact=True)
print({k: v for k, v in ledger.items() if k not in ('identityLedger', 'glossaryLedger', 'termInventory')})
