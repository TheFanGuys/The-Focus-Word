#!/usr/bin/env python3
"""Download the Mishnah (Kulp, CC BY) and Babylonian Talmud (William Davidson Edition, CC BY-NC) in English
from Sefaria's public export and convert them to data/religions/texts/{mishnah,talmud}/<tractate>.json.
Runs on GitHub Actions (storage.googleapis.com is not reachable from every sandbox)."""
import html, json, re, sys, urllib.parse, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
BASE = 'https://storage.googleapis.com/sefaria-export/'
WANT = {'Mishnah': 'Mishnah Yomit by Dr. Joshua Kulp', 'Talmud': 'William Davidson Edition - English'}
OK = {'CC-BY', 'CC-BY-NC', 'Public Domain', 'CC0'}
SEDARIM = ['Seder Zeraim', 'Seder Moed', 'Seder Nashim', 'Seder Nezikin', 'Seder Kodashim', 'Seder Tahorot']

def get(url):
    with urllib.request.urlopen(url, timeout=120) as r:
        return json.load(r)

def clean(t):
    t = re.sub(r'<sup.*?</sup>|<i class="footnote">.*?</i>', '', t, flags=re.S)
    t = re.sub(r'<(?!/?(?:b|strong|i|em)>)[^>]+>', '', t)
    t = t.replace('<strong>', '<b>').replace('</strong>', '</b>').replace('<em>', '<i>').replace('</em>', '</i>')
    return html.unescape(re.sub(r'\s+', ' ', t)).strip()

def main():
    books = get('https://raw.githubusercontent.com/Sefaria/Sefaria-Export/master/books.json')['books']  # index lives in the GitHub repo
    index = {'mishnah': [], 'talmud': []}
    for b in books:
        cats = b.get('categories', [])
        kind = 'Mishnah' if cats[:1] == ['Mishnah'] and len(cats) == 2 else 'Talmud' if cats[:2] == ['Talmud', 'Bavli'] and len(cats) == 3 else None
        if not kind or b.get('versionTitle') != WANT[kind] or (cats[-1] not in SEDARIM):
            continue
        d = get(b['json_url'])
        lic = d.get('license', '')
        if lic not in OK:
            print('skip (license):', b['title'], lic); continue
        title = b['title'].replace('Mishnah ', '') if kind == 'Mishnah' else b['title']
        slug = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
        secs = []
        for i, part in enumerate(d['text']):
            items = [{'n': j + 1, 'text': clean(x)} for j, x in enumerate(part if isinstance(part, list) else [part]) if isinstance(x, str) and clean(x)]
            if not items: continue
            label = f'Chapter {i + 1}' if kind == 'Mishnah' else f'Daf {i // 2 + 1}{"ab"[i % 2]}'
            secs.append({'title': label, 'items': items})
        folder = 'mishnah' if kind == 'Mishnah' else 'talmud'
        out = ROOT / f'data/religions/texts/{folder}'
        out.mkdir(parents=True, exist_ok=True)
        meta = {'id': f'{folder}-{slug}', 'title': f'{"Mishnah" if kind == "Mishnah" else "Talmud"}: {title}', 'tradition': 'judaism',
                'translator': d.get('versionSource', '') and WANT[kind], 'license': lic, 'source': 'Sefaria (' + WANT[kind] + ')', 'sourceUrl': d.get('versionSource', ''),
                'unit': 'mishnah' if kind == 'Mishnah' else 'passage', 'html': True, 'sections': secs}
        (out / f'{slug}.json').write_text(json.dumps(meta, ensure_ascii=False, separators=(',', ':')))
        index[folder].append({'slug': slug, 'title': title, 'seder': cats[-1].replace('Seder ', ''), 'sections': len(secs), 'license': lic})
        print(kind, title, lic, len(secs), flush=True)
    for k, v in index.items():
        v.sort(key=lambda x: (SEDARIM.index('Seder ' + x['seder']), 0))
        (ROOT / f'data/religions/texts/{k}/index.json').write_text(json.dumps(v, ensure_ascii=False, indent=1))
    print({k: len(v) for k, v in index.items()})

if __name__ == '__main__':
    main()
