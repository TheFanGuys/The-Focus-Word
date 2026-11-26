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
assert len(index) == len(catalog) == 3483 and len(glossary) == 84 and len(dictionary) == 4639
assert len({x['id'] for x in dictionary}) == len(dictionary)

titles = defaultdict(list)
historic_titles = defaultdict(list)
for entry in index: titles[entry['title'].casefold()].append(entry['id'])
for entry in dictionary: historic_titles[entry['title'].casefold()].append(entry['id'])

# A historic citation overlapping one distinct STEP identity is a research
# candidate, not proof that every claim in Smith belongs to that identity.
smith = {entry_id: record for letter in 'abcdefghijklmnopqrstuvwxyz'
         for entry_id, record in read(f'reference/dictionaries/smith-{letter}.json').items()}
book_names = {book['name'].casefold(): number for number, book in enumerate(read('data/books.json'), 1)}
book_pattern = re.compile(r'(?<![A-Za-z])(' + '|'.join(re.escape(name) for name in sorted(book_names, key=len, reverse=True)) + r')\s+(\d+):(\d+)(?:[-–](\d+))?', re.I)
def smith_refs(article):
    refs = set()
    for match in book_pattern.finditer(article):
        book = book_names[match.group(1).casefold()]
        chapter, first = int(match.group(2)), int(match.group(3))
        last = int(match.group(4) or first)
        if not (1 <= chapter <= len(books[book]) and 1 <= first <= last <= len(books[book][chapter-1]) and last-first <= 30):
            continue
        refs.update(f'{book}.{chapter}.{verse}' for verse in range(first, last+1))
    return refs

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

# Broaden literal appositions while retaining passage-specific identity and word boundaries.
# A linked substring inside a hyphenated name is not an independent named person.
appositions = [
    ('son', re.compile(r'^,? (?:the )?son of ([A-Z][a-z]+)\b(?!-)')),
    ('daughter', re.compile(r'^,? (?:the )?daughter of ([A-Z][a-z]+)\b(?!-)')),
    ('king', re.compile(r'^ (?:the )?king of ([A-Z][a-z]+)\b(?!-)')),
]
for meta in index:
    if meta['category'] != 'Person' or meta['id'] in editorial or meta['id'] in drafts:
        continue
    for ref, offset, surface, verse_text in confirmed[meta['id']]:
        if surface.casefold() != meta['title'].casefold():
            continue
        if offset and verse_text[offset - 1] == '-':
            continue
        if verse_text[offset + len(surface):].startswith('-'):
            continue
        for role, pattern in appositions:
            match = pattern.match(verse_text[offset + len(surface):])
            if not match:
                continue
            phrase = f'king of {match.group(1)}' if role == 'king' else f'the {role} of {match.group(1)}'
            drafts[meta['id']] = {
                'summary': f'{meta["title"]} is called {phrase} in this passage ({ref}). This identifies what the KJV says here; the wider life and any same-name people still need research.',
                'evidence': [{'ref': ref, 'label': 'KJV identification in this passage'}],
                'sourceTrail': 'Bundled KJV verse; STEP TIPNR identity and verse index (CC BY 4.0). No Smith identity attribution is asserted.',
                'status': 'Passage-based contextual draft · independent review pending'
            }
            break
        if meta['id'] in drafts:
            break

# Explicit genealogy verbs identify a relationship only when the linked subject
# and the named object occur together. "Bare Abram a son" names a recipient,
# so skip that construction and continue to later passages.
genealogy_patterns = [
    ('begat', re.compile(r'^ begat ([A-Z][a-z]+)\b(?!-)')),
    ('bare', re.compile(r'^ bare ([A-Z][a-z]+)\b(?!-)')),
    ('father', re.compile(r'^ (?:was|is) the father of ([A-Z][a-z]+)\b(?!-)')),
]
for meta in index:
    if meta['category'] != 'Person' or meta['id'] in editorial or meta['id'] in drafts:
        continue
    for ref, offset, surface, verse_text in confirmed[meta['id']]:
        if surface.casefold() != meta['title'].casefold():
            continue
        if (offset and verse_text[offset - 1] == '-') or verse_text[offset + len(surface):].startswith('-'):
            continue
        after = verse_text[offset + len(surface):]
        for role, pattern in genealogy_patterns:
            match = pattern.match(after)
            if not match:
                continue
            if role == 'bare' and re.match(r' (?:a|an) (?:son|daughter)\b', after[match.end():], re.I):
                continue
            phrase = (f'{meta["title"]} begat {match.group(1)}' if role == 'begat'
                      else f'{meta["title"]} bare {match.group(1)}' if role == 'bare'
                      else f'{meta["title"]} is the father of {match.group(1)}')
            drafts[meta['id']] = {
                'summary': f'In {ref}, the KJV says {phrase}. This identifies one relationship in this passage; the wider genealogy and any same-name people still need research.',
                'evidence': [{'ref': ref, 'label': 'KJV relationship in this passage'}],
                'sourceTrail': 'Bundled KJV verse; STEP TIPNR identity and verse index (CC BY 4.0). No Smith identity attribution is asserted.',
                'status': 'Passage-based contextual draft · independent review pending'
            }
            break
        if meta['id'] in drafts:
            break

# A reverse relationship is useful for a parent-name card, but requires both
# names to be separately and unambiguously linked as people in the same verse.
# State the KJV wording rather than inferring biological parentage or a full genealogy.
for meta in index:
    if meta['category'] != 'Person' or meta['id'] in editorial or meta['id'] in drafts:
        continue
    for ref, offset, surface, verse_text in confirmed[meta['id']]:
        if surface.casefold() != meta['title'].casefold():
            continue
        if (offset and verse_text[offset - 1] == '-') or verse_text[offset + len(surface):].startswith('-'):
            continue
        prefix_start = max(0, offset - 100)
        match = re.search(r'([A-Z][A-Za-zæÆ-]+) (?:the )?(son|daughter) of $',
                          verse_text[prefix_start:offset])
        if not match:
            continue
        child_start = prefix_start + match.start(1)
        child_end = prefix_start + match.end(1)
        child_ids = [ids[0] for start, end, *ids in links[int(ref.split('.')[0])][ref]
                     if start == child_start and end == child_end and len(ids) == 1
                     and catalog[ids[0]]['category'] == 'Person']
        if len(child_ids) != 1 or child_ids[0] == meta['id']:
            continue
        child = verse_text[child_start:child_end]
        relation = match.group(2)
        drafts[meta['id']] = {
            'summary': f'In {ref}, the KJV calls {child} the {relation} of {meta["title"]}. This identifies a relationship named in this passage; the wider genealogy and any same-name people still need research.',
            'evidence': [{'ref': ref, 'label': 'KJV relationship; both names linked to distinct people'}],
            'sourceTrail': 'Bundled KJV verse; STEP TIPNR identity and verse index (CC BY 4.0). No Smith identity attribution is asserted.',
            'status': 'Passage-based contextual draft · independent review pending'
        }
        break

# Link an atlas settlement only when its title and a singly linked KJV passage
# Reverse an explicit "X begat Y" only when X and Y are independently linked
# as distinct people at the exact offsets in the same verse.
for meta in index:
    if meta['category'] != 'Person' or meta['id'] in editorial or meta['id'] in drafts:
        continue
    for ref, offset, surface, verse_text in confirmed[meta['id']]:
        if surface.casefold() != meta['title'].casefold():
            continue
        start = max(0, offset - 60)
        match = re.search(r'\b([A-Z][A-Za-z-]+) begat $', verse_text[start:offset])
        if not match:
            continue
        parent_start, parent_end = start + match.start(1), start + match.end(1)
        parent_ids = [ids[0] for left, right, *ids in links[int(ref.split('.')[0])][ref]
                      if left == parent_start and right == parent_end and len(ids) == 1
                      and catalog[ids[0]]['category'] == 'Person']
        if len(parent_ids) != 1 or parent_ids[0] == meta['id']:
            continue
        parent = verse_text[parent_start:parent_end]
        drafts[meta['id']] = {
            'summary': f'In {ref}, the KJV says {parent} begat {meta["title"]}. This is an explicit relationship in this genealogy; it does not settle the wider life or any same-name identity.',
            'evidence': [{'ref': ref, 'label': 'KJV genealogy; both names separately linked'}],
            'sourceTrail': 'Bundled KJV verse; STEP TIPNR distinct person identities and verse index (CC BY 4.0). No same-spelling Smith attribution.',
            'status': 'Passage-based contextual draft · independent review pending'
        }
        break

# Link an atlas settlement only when its title and a singly linked KJV passage
# List membership is useful for the otherwise anonymous genealogical names.
# Stop at punctuation that ends the list, and accept only intervening names and
# conjunctions. "Sons of" can denote descendants or a family group, so do not
# turn it into an unqualified immediate father/son relationship.
family_header = re.compile(r'\b(?:the )?(sons|children) of ([A-Z][A-Za-z-]+)(?: were| are)?[;:]\s*', re.I)
family_names = re.compile(r'(?:(?:and )?[A-Z][A-Za-z-]+,?\s*)*\Z')
for meta in index:
    if meta['category'] != 'Person' or meta['id'] in editorial or meta['id'] in drafts:
        continue
    for ref, offset, surface, verse_text in confirmed[meta['id']]:
        if surface.casefold() != meta['title'].casefold():
            continue
        if (offset and verse_text[offset - 1] == '-') or verse_text[offset + len(surface):].startswith('-'):
            continue
        headers = [match for match in family_header.finditer(verse_text, max(0, offset - 240), offset)
                   if match.end() <= offset and not any(mark in verse_text[match.end():offset] for mark in ';:')
                   and family_names.fullmatch(verse_text[match.end():offset])]
        if not headers:
            continue
        header = headers[-1]
        group = header.group(2)
        drafts[meta['id']] = {
            'summary': f'In {ref}, {meta["title"]} is listed among the {header.group(1).lower()} of {group}. This identifies the named family or descent group in this passage; the wording does not by itself prove {group} was an immediate parent. Same-name people and wider history need separate research.',
            'evidence': [{'ref': ref, 'label': f'KJV family list under {group}'}],
            'sourceTrail': 'Bundled KJV verse; STEP TIPNR distinct person identity and verse index (CC BY 4.0). Family-group wording is kept distinct from a verified immediate parentage claim.',
            'status': 'Passage-based contextual draft · independent review pending'
        }
        break

# Link an atlas settlement only when its title and a singly linked KJV passage
# Sweep every remaining person for an immediate, literal KJV office or role.
# Keep the assertion at the level of the verse; "chief" without a named
# constituency is especially limited and is not treated as a biography.
office_pattern = re.compile(r'^,? (?:the |a |an )?(captain|servant|judge|disciple|apostle|governor|queen|concubine|sister|prince|chief|prophetess|centurion|publican|Pharisee|Sadducee|Levite|scribe|priest|deacon|soldier|eunuch)\b', re.I)
for meta in index:
    if meta['category'] != 'Person' or meta['id'] in editorial or meta['id'] in drafts:
        continue
    for ref, offset, surface, verse_text in confirmed[meta['id']]:
        if surface.casefold() != meta['title'].casefold():
            continue
        if (offset and verse_text[offset - 1] == '-') or verse_text[offset + len(surface):].startswith('-'):
            continue
        match = office_pattern.match(verse_text[offset + len(surface):])
        if not match:
            continue
        role = match.group(1).lower()
        drafts[meta['id']] = {
            'summary': f'In {ref}, the KJV calls {meta["title"]} {"an" if role[0] in "aeiou" else "a"} {role}. This is the role stated in this passage; its scope and any same-name people need further research.',
            'evidence': [{'ref': ref, 'label': f'KJV passage naming the {role}'}],
            'sourceTrail': 'Bundled KJV verse; STEP TIPNR distinct person identity and verse index (CC BY 4.0). No historic Smith record is assigned by spelling.',
            'status': 'Passage-based contextual draft · independent review pending'
        }
        break

# Link an atlas settlement only when its title and a singly linked KJV passage
# identify exactly one distinct STEP place. A matching spelling alone is insufficient.
atlas = read('data/atlas-places.json')
atlas_titles = defaultdict(list)
numbered_atlas_titles = defaultdict(list)
for place in atlas['places']:
    atlas_titles[place['name'].casefold()].append(place)
    numbered_atlas_titles[re.sub(r' [0-9]+$', '', place['name'].casefold())].append(place)
for meta in index:
    if meta['category'] != 'Place' or meta['id'] in editorial or meta['id'] in drafts:
        continue
    options = []
    for place in (atlas_titles[meta['title'].casefold()] or numbered_atlas_titles[meta['title'].casefold()]):
        linked = [(p['ref'], text, offset, surface) for p in place['passages']
                  for ref, offset, surface, text in confirmed[meta['id']]
                  if ref == p['ref'] and surface.casefold() == meta['title'].casefold()]
        if linked:
            options.append((place, linked))
    if len(options) != 1:
        continue
    place, linked = options[0]
    ref, verse_text, offset, surface = linked[0]
    # Quote only a bounded clause containing the actual linked name.
    begin = max(verse_text.rfind(';', 0, offset), verse_text.rfind(':', 0, offset)) + 1
    endings = [p for p in (verse_text.find(';', offset), verse_text.find(':', offset)) if p >= 0]
    end = min(endings) if endings else len(verse_text)
    clause = verse_text[begin:end].strip().rstrip('.,;:')
    if len(clause) > 220:
        begin = verse_text.rfind(' ', 0, max(0, offset - 60)) + 1 if offset > 60 else 0
        boundary = min(len(verse_text), offset + len(surface) + 100)
        end = verse_text.find(' ', boundary) if boundary < len(verse_text) else len(verse_text)
        if end < 0:
            end = len(verse_text)
        clause = ('…' if begin else '') + verse_text[begin:end].strip().rstrip('.,;:') + ('…' if end < len(verse_text) else '')
    uncertainty = ('Alternative proposed sites are recorded in the atlas.'
                   if place.get('alternatives') else
                   'The atlas lists one proposed point; the biblical passage does not prove the modern site.')
    drafts[meta['id']] = {
        'summary': f'{meta["title"]} is a place named in the KJV. In {ref}, the passage says “{clause}.” The atlas’s proposed map location is {place["modern"]}. {uncertainty}',
        'evidence': [{'ref': ref, 'label': 'KJV passage naming this distinct place'}],
        'sourceTrail': f'Bundled KJV verse; STEP TIPNR identity and verse index (CC BY 4.0); OpenBible.info Bible Geocoding Data, commit {atlas["source_commit"]} (CC BY 4.0), atlas record {place["id"]}. Proposed point and site alternatives require independent review.',
        'status': 'Passage-based place draft · location and independent review pending'
    }

# Place names without an atlas match can still have a literal geographic form
# in the KJV. Do not invent a modern coordinate or infer that different places
# sharing a spelling are the same site.
place_forms = [
    ('land', re.compile(r'\bland of $', re.I)),
    ('wilderness', re.compile(r'\bwilderness of $', re.I)),
    ('river', re.compile(r'\briver (?:of )?$', re.I)),
    ('mount', re.compile(r'\bmount $', re.I)),
    ('brook', re.compile(r'\bbrook (?:of )?$', re.I)),
    ('valley', re.compile(r'\bvalley of $', re.I)),
    ('hill', re.compile(r'\bhill of $', re.I)),
    ('plain', re.compile(r'\bplain of $', re.I)),
    ('well', re.compile(r'\bwell (?:of )?$', re.I)),
    ('province', re.compile(r'\bprovince of $', re.I)),
    ('region', re.compile(r'\bregion of $', re.I)),
    ('city', re.compile(r'\bcity (?:of )?$', re.I)),
]
for meta in index:
    if meta['category'] != 'Place' or meta['id'] in editorial or meta['id'] in drafts:
        continue
    for ref, offset, surface, verse_text in confirmed[meta['id']]:
        if surface.casefold() != meta['title'].casefold():
            continue
        if (offset and verse_text[offset - 1] == '-') or verse_text[offset + len(surface):].startswith('-'):
            continue
        for form, pattern in place_forms:
            if not pattern.search(verse_text[max(0, offset - 30):offset]):
                continue
            drafts[meta['id']] = {
                'summary': f'In {ref}, the KJV names {meta["title"]} as a {form}. The verse gives a geographic description, but this card has no verified modern site identification; the wider location and any same-name places still need research.',
                'evidence': [{'ref': ref, 'label': f'KJV geographic wording: {form}'}],
                'sourceTrail': 'Bundled KJV verse; STEP TIPNR distinct place identity and verse index (CC BY 4.0). No modern coordinate or Smith identity attribution is asserted.',
                'status': 'Passage-based place draft · location and independent review pending'
            }
            break
        if meta['id'] in drafts:
            break

# Authored source-first cards are held separately from literal pattern extraction.
# A singly linked exact KJV passage is required; never overwrite a full editorial article.
for identity, card in read('reference/authored-contextual.json').items():
    assert identity in catalog and identity not in editorial
    assert card['summary'] and card['evidence'] and card['sourceTrail']
    assert all(any(ref == position[0] for position in confirmed[identity])
               for ref in (item['ref'] for item in card['evidence']))
    drafts[identity] = card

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
    sense_refs = entry.get('passageSenses', {})
    assert set(sense_refs) <= set(listed)
    missing = [ref for ref in listed if term not in {w.casefold() for w in re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)?", books[int(ref.split('.')[0])][int(ref.split('.')[1])-1][int(ref.split('.')[2])-1])}]
    glossary_ledger.append({'id': entry['id'], 'headword': term,
        'listedPassages': len(listed), 'exactTokenOccurrences': word_occurrences[term],
        'versesWithExactToken': verse_occurrences[term], 'listedPassagesWithoutExactToken': missing,
        'passageSenseDrafts': len(sense_refs),
        'contextReviewed': False})

identity_ledger = []
smith_citation_matches = 0
historic_links = {}
for meta in index:
    entry = catalog[meta['id']]
    overlay = editorial.get(meta['id']) or drafts.get(meta['id'])
    candidate = historic_titles[meta['title'].casefold()]
    citation_matches = []
    if len(titles[meta['title'].casefold()]) == 1 and len(candidate) == 1:
        cited = smith_refs(smith[candidate[0]]['article'])
        citation_matches = sorted(cited.intersection(ref for ref, *_ in confirmed[meta['id']]),
                                  key=lambda ref: tuple(map(int, ref.split('.'))))
        smith_citation_matches += bool(citation_matches)
        if citation_matches:
            historic_links[meta['id']] = {'smithId': candidate[0], 'refs': citation_matches}
    identity_ledger.append({'id': meta['id'], 'title': meta['title'], 'category': meta['category'],
        'indexedPassages': len(entry['refs']), 'unambiguousLinkedPositions': len(confirmed[meta['id']]),
        'sameSpellingIdentities': len(titles[meta['title'].casefold()]),
        'sameSpellingSmithCandidates': historic_titles[meta['title'].casefold()],
        'exactPassageSmithCandidates': [{'id': candidate[0], 'refs': citation_matches}] if citation_matches else [],
        'answerLevel': ('full-cited-draft' if editorial.get(meta['id'], {}).get('detail') and editorial[meta['id']].get('evidence')
                        else 'direct-contextual-draft' if overlay else 'indexed-only'),
        'independentlyReviewed': False})

counts = Counter(x['answerLevel'] for x in identity_ledger)
ledger = {'method': 'Exact KJV tokenization and distinct STEP IDs; historic Smith title overlap and exact cited-verse overlap are research candidates only. Person drafts require singly linked literal roles, appositions, genealogy verbs, two separately linked names in a relationship, or literal family-list membership. Place drafts require one atlas record matched by title and singly linked passage, or a literal KJV geographic form without a modern site claim. No independent review is inferred. Authored source-first person drafts require individually checked exact singly linked KJV verses; historic Smith citation remains a lead, not adopted content.',
    'indexedIdentities': len(index), 'byCategory': dict(Counter(x['category'] for x in index)),
    'linkedNamePositions': linked_positions, 'ambiguousNamePositions': ambiguous,
    'sharedSpellings': sum(len(ids) > 1 for ids in titles.values()),
    'historicSmithRecords': len(dictionary), 'historicSmithHeadings': len({x['title'].casefold() for x in dictionary}),
    'identitiesWithExactPassageSmithCandidate': smith_citation_matches,
    'glossaryHeadwords': len(glossary), 'kjvTokens': total_tokens, 'uniqueKjvTokens': len(word_occurrences),
    'glossaryExactTokenOccurrences': sum(word_occurrences[x['headword']] for x in glossary_ledger),
    'glossaryPassageSenseDrafts': sum(x['passageSenseDrafts'] for x in glossary_ledger),
    'directlyExplainedIdentities': counts['direct-contextual-draft'] + counts['full-cited-draft'],
    'fullCitedDraftIdentities': counts['full-cited-draft'], 'independentlyReviewedIdentities': 0,
    'indexedOnlyIdentities': counts['indexed-only'], 'newContextualDrafts': len(drafts),
    'identityLedger': identity_ledger, 'glossaryLedger': glossary_ledger,
    'termInventory': [{'term': term, 'occurrences': count, 'verses': verse_occurrences[term],
                       'glossaryHeadword': any(g['headword'] == term for g in glossary_ledger)}
                      for term, count in sorted(word_occurrences.items())]}
write('reference/contextual.json', drafts)
write('reference/historic-links.json', historic_links, compact=True)
write('reference/coverage-ledger.json', ledger, compact=True)
print({k: v for k, v in ledger.items() if k not in ('identityLedger', 'glossaryLedger', 'termInventory')})

