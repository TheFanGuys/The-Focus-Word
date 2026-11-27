#!/usr/bin/env python3
"""Convert public-domain / CC0 sacred texts into data/religions/texts/<id>.json.
Usage: python tools/build_religion_texts.py <download dir>
Sources (all downloaded from GitHub mirrors):
  Quran, Pickthall (1930)        GITenberg/Three-Translations-of-The-Koran--Al-Qur-an--side-by-side_16955 (only the Pickthall lines)
  Dhammapada + SN 56.11, Sujato  suttacentral/bilara-data (CC0)
  Bhagavad Gita, Arnold (1885)   GITenberg/The-Song-Celestial ... _2388
  Upanishads, Paramananda (1919) GITenberg/The-Upanishads_3283
  Analects, Legge (1861)         GITenberg/The-Analects-of-Confucius-from-the-Chinese-Classics_3330
  Tao Te Ching, Legge (1891)     standardebooks/laozi_tao-te-ching_james-legge
"""
import glob, html, json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
D = Path(sys.argv[1])
OUT = ROOT / 'data/religions/texts'

def gut(pattern):
    t = open(glob.glob(str(D / pattern))[0], encoding='utf-8', errors='replace').read().replace('\r', '')
    a = re.search(r'\*\*\* ?START OF.*?\*\*\*', t); b = re.search(r'\*\*\* ?END OF', t)
    return t[a.end() if a else 0:b.start() if b else len(t)]

def write(id, meta, sections):
    n = sum(len(s['items']) for s in sections)
    json.dump({'id': id, **meta, 'sections': sections}, open(OUT / f'{id}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{id}: {len(sections)} sections, {n} items, {round((OUT / f"{id}.json").stat().st_size / 1024)} KB')

def quran():
    t = gut('Three-Translations*/*.txt')
    secs = []
    for m in re.finditer(r'Chapter (\d+):\s*\n\s*\n\s*(.+?)\n(.*?)(?=\n\s*Chapter \d+:|\Z)', t, re.S):
        items = [{'n': j + 1, 'text': re.sub(r'\s+', ' ', p).strip()} for j, (c, v, p) in enumerate(re.findall(r'^(\d{0,3})\.(\d{1,3})\s*\n.*?^P: (.*?)(?=\n\s*\n)', m[3], re.S | re.M))]
        secs.append({'title': f'{m[1]}. ' + m[2].strip().title().replace('Al-', 'al-'), 'items': items})
    write('quran', {'title': 'The Quran', 'tradition': 'islam', 'translator': 'Marmaduke Pickthall', 'year': 1930, 'license': 'Public domain in the United States', 'source': 'Project Gutenberg #16955 (Pickthall column only)', 'unit': 'verse'}, secs)

def dhammapada():
    files = sorted(glob.glob(str(D / 'bilara-data/translation/en/sujato/sutta/kn/dhp/*.json')), key=lambda f: int(re.search(r'dhp(\d+)', f)[1]))
    secs, cur = [], None
    for f in files:
        for k, v in json.load(open(f)).items():
            m = re.match(r'dhp(\d+):(\d+)(?:\.(\d+))?', k)
            if m[3]:
                if re.match(r'\d+\. ', v.strip()):
                    cur = {'title': v.strip(), 'items': []}; secs.append(cur)
                continue
            n = int(m[1])
            if not cur['items'] or cur['items'][-1]['n'] != n:
                cur['items'].append({'n': n, 'text': ''})
            cur['items'][-1]['text'] += v.strip() + '\n'
    for s in secs:
        for it in s['items']: it['text'] = it['text'].strip()
    write('dhammapada', {'title': 'The Dhammapada', 'tradition': 'buddhism', 'translator': 'Bhikkhu Sujato', 'year': 2021, 'license': 'CC0 (public domain dedication)', 'source': 'SuttaCentral bilara-data', 'unit': 'verse'}, secs)

def first_sermon():
    d = json.load(open(glob.glob(str(D / 'bilara-data/translation/en/sujato/sutta/sn/sn56/sn56.11_*.json'))[0]))
    paras = {}
    for k, v in d.items():
        m = re.match(r'sn56\.11:(\d+)\.', k)
        if m and int(m[1]) > 0: paras.setdefault(int(m[1]), []).append(v.strip())
    items = [{'n': n, 'text': ' '.join(p)} for n, p in sorted(paras.items())]
    write('first-sermon', {'title': 'The First Sermon (Rolling Forth the Wheel of Dhamma, SN 56.11)', 'tradition': 'buddhism', 'translator': 'Bhikkhu Sujato', 'year': 2018, 'license': 'CC0 (public domain dedication)', 'source': 'SuttaCentral bilara-data', 'unit': 'paragraph'}, [{'title': 'Rolling Forth the Wheel of Dhamma', 'items': items}])

def gita():
    t = gut('The-Song-Celestial*/*.txt')
    parts = re.split(r'\n\s*CHAPTER ([IVXL]+)\s*\n', t)
    secs = []
    for i in range(1, len(parts), 2):
        body = re.split(r'\n\s*HERE ENDETH', parts[i + 1])[0]
        blocks = [re.sub(r'[ \t]+\n', '\n', '\n'.join(l.strip() for l in b.strip().split('\n'))) for b in re.split(r'\n\s*\n', body) if b.strip()]
        secs.append({'title': f'Chapter {len(secs) + 1}', 'items': [{'n': j + 1, 'text': b} for j, b in enumerate(blocks)]})
    write('bhagavad-gita', {'title': 'The Bhagavad Gita (The Song Celestial)', 'tradition': 'hinduism', 'translator': 'Sir Edwin Arnold', 'year': 1885, 'license': 'Public domain', 'source': 'Project Gutenberg #2388', 'unit': 'passage'}, secs)

def upanishads():
    t = gut('The-Upanishads*/*.txt')
    secs = []
    for name in ['Isa', 'Katha', 'Kena', 'Mundaka', 'Mandukya']:
        m = re.search(r'\n\s{10,}' + name + r'-Upanishad\s*\n(.*?)Here ends this Upanishad', t, re.S)
        if not m: continue
        blocks = [re.sub(r'\s+', ' ', b).strip() for b in re.split(r'\n\s*\n', m[1]) if b.strip() and not re.fullmatch(r'\s*' + name + r'-Upanishad\s*', b, re.I)]
        secs.append({'title': f'{name} Upanishad', 'items': [{'n': j + 1, 'text': b} for j, b in enumerate(blocks)]})
    write('upanishads', {'title': 'The Upanishads (selected)', 'tradition': 'hinduism', 'translator': 'Swami Paramananda', 'year': 1919, 'license': 'Public domain', 'source': 'Project Gutenberg #3283', 'unit': 'passage', 'note': 'This translation includes the translator’s short introductions and comments between the verses.'}, secs)

def analects():
    t = gut('The-Analects*/*.txt')
    parts = re.split(r'\n(BOOK [IVXL]+\.\s+[^\n]*)\n', t)
    secs = []
    for i in range(1, len(parts), 2):
        body = parts[i + 1]
        chaps = re.split(r'\n\s*CHAP(?:TER|\.) ([IVXL]+)\.\s*', '\n' + body)
        items = [{'n': len(chaps[1:j:2]) + 1, 'text': re.sub(r'\s+', ' ', chaps[j + 1]).strip()} for j in range(1, len(chaps), 2)]
        if items: secs.append({'title': parts[i].strip().title(), 'items': items})
    write('analects', {'title': 'The Analects of Confucius', 'tradition': 'chinese', 'translator': 'James Legge', 'year': 1861, 'license': 'Public domain', 'source': 'Project Gutenberg #3330', 'unit': 'chapter'}, secs)

def tao():
    s = open(D / 'laozi_tao-te-ching_james-legge/src/epub/text/tao-te-ching.xhtml', encoding='utf-8').read()
    secs = []
    for m in re.finditer(r'<section id="chapter-(\d+)".*?</h3>(.*?)</section>', s, re.S):
        body = re.sub(r'<a [^>]*noteref[^>]*>.*?</a>', '', m[2])
        paras = [html.unescape(re.sub(r'\s+', ' ', re.sub(r'<br/>', '\n', re.sub(r'<(?!br/)[^>]+>', '', p)))).strip() for p in re.findall(r'<p[^>]*>(.*?)</p>', body, re.S)]
        secs.append({'title': f'Chapter {m[1]}', 'items': [{'n': j + 1, 'text': p} for j, p in enumerate(paras) if p]})
    write('tao-te-ching', {'title': 'The Tao Te Ching', 'tradition': 'chinese', 'translator': 'James Legge', 'year': 1891, 'license': 'Public domain', 'source': 'Standard Ebooks', 'unit': 'paragraph'}, secs)

OUT.mkdir(parents=True, exist_ok=True)
for f in (quran, dhammapada, first_sermon, gita, upanishads, analects, tao): f()
