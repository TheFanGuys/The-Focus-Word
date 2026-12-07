"""Build crawlable static KJV pages: bible/index.html, bible/<book>/index.html and
bible/<book>/<chapter>.html, plus sitemap.xml and robots.txt.

These pages are for search engines and shared links. They are not in the offline
download; the app reader remains the main experience. Run: python tools/build_static_pages.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://thefocusword.com/'
books = json.loads((ROOT / 'data/books.json').read_text())
italics = json.loads((ROOT / 'data/italics.json').read_text())
intros = {e['book']: e for e in json.loads((ROOT / 'reference/introductions.json').read_text())}
CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
       "font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")
NAV = [('', 'Read'), ('study.html', 'Study'), ('atlas-home.html', 'Atlas'), ('generations.html', 'Generations'), ('wall.html?rev=13', 'Wall'), ('sources.html', 'About')]


# Chapters that link to the Generations timeline (person id opened there)
GENERATIONS = {"genesis|5": "luke/adam", "genesis|11": "luke/shem", "ruth|4": "luke/boaz", "1-chronicles|1": "luke/adam", "1-chronicles|2": "luke/judah", "1-chronicles|3": "matt/david", "matthew|1": "matt/abraham", "luke|3": "luke/jesus"}
GENERATIONS = {(k.split('|')[0], int(k.split('|')[1])): v for k, v in GENERATIONS.items()}


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')


def page(prefix, title, description, canonical, body):
    nav = ''.join(f'<a href="{prefix}{href}">{label}</a>' for href, label in NAV)
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8">'
            f'<meta http-equiv="Content-Security-Policy" content="{CSP}">'
            f'<meta name="viewport" content="width=device-width, initial-scale=1">'
            f'<title>{html.escape(title)}</title><meta name="description" content="{html.escape(description)}">'
            f'<link rel="canonical" href="{canonical}"><link rel="stylesheet" href="{prefix}style.css"><script src="{prefix}theme.js"></script>'
            f'<link rel="icon" href="{prefix}icons/icon-192.png"></head><body>'
            f'<header><div class="masthead"><a class="brand" href="{prefix}"><img class="brand-mark brand-image" '
            f'src="{prefix}icons/icon-192.png" width="44" height="44" alt=""><span><strong>Scripture Atlas</strong>'
            f'<small>THE BIBLE · IN CONTEXT</small></span></a></div><nav class="topnav" aria-label="Primary">{nav}</nav></header>'
            f'<main class="static-page">{body}</main></body></html>\n')


def verse_html(text, ranges):
    out, at = [], 0
    for a, b in ranges:
        if a < at or b > len(text):
            continue
        out.append(html.escape(text[at:a]))
        out.append(f'<i class="supplied">{html.escape(text[a:b])}</i>')
        at = b
    out.append(html.escape(text[at:]))
    return ''.join(out)


urls = []
(ROOT / 'bible').mkdir(exist_ok=True)
index_items = []
for number, book in enumerate(books, 1):
    name, s = book['name'], slug(book['name'])
    chapters = json.loads((ROOT / f'data/{number:02d}.json').read_text())
    folder = ROOT / 'bible' / s
    folder.mkdir(exist_ok=True)
    index_items.append(f'<li><a href="{s}/">{html.escape(name)}</a></li>')
    for c, verses in enumerate(chapters, 1):
        rows = ''.join(
            f'<span class="verse" id="v{v}"><sup>{v}</sup>{verse_html(t, italics.get(f"{number}.{c}.{v}", []))}</span> '
            for v, t in enumerate(verses, 1))
        prev = (f'<a href="{c - 1}.html">← {html.escape(name)} {c - 1}</a>' if c > 1 else
                (f'<a href="../{slug(books[number - 2]["name"])}/{len(json.loads((ROOT / f"data/{number - 1:02d}.json").read_text()))}.html">← {html.escape(books[number - 2]["name"])}</a>' if number > 1 else ''))
        nxt = (f'<a href="{c + 1}.html">{html.escape(name)} {c + 1} →</a>' if c < len(chapters) else
               (f'<a href="../{slug(books[number]["name"])}/1.html">{html.escape(books[number]["name"])} →</a>' if number < 66 else ''))
        body = (f'<div class="breadcrumb"><a href="../">THE BIBLE</a> <span>›</span> <a href="./">{html.escape(name.upper())}</a></div>'
                f'<h1>{html.escape(name)} {c}</h1><p class="range">King James Version · {len(verses)} verses · '
                f'<a href="../../#{number}.{c}.1">Open in the Scripture Atlas reader →</a></p>'
                + (f'<p class="range"><a href="../../generations.html#{GENERATIONS[(s, c)]}">See this family line in Generations →</a></p>' if (s, c) in GENERATIONS else '')
                + f'<article>{rows}</article><nav class="static-pager">{prev}<span></span>{nxt}</nav>'
                '<p class="aside-note">Text: King James Version (eBible eng-kjv2006, public domain outside the UK); '
                'supplied words in italics. See <a href="../../sources.html">Sources &amp; method</a>.</p>')
        first = verses[0][:150]
        (folder / f'{c}.html').write_text(page('../../', f'{name} {c} (KJV) — Scripture Atlas',
                                               f'{name} chapter {c}, King James Version: {first}', f'{SITE}bible/{s}/{c}.html', body))
        urls.append(f'{SITE}bible/{s}/{c}.html')
    intro = intros.get(number)
    links = ''.join(f'<a href="{c}.html">{c}</a>' for c in range(1, len(chapters) + 1))
    body = (f'<div class="breadcrumb"><a href="../">THE BIBLE</a></div><h1>{html.escape(name)}</h1>'
            + (f'<p>{html.escape(intro["overview"])}</p><p><a href="../../introductions.html#{intro["id"]}">Read the book introduction →</a></p>' if intro else '')
            + f'<h2>Chapters</h2><div class="static-chapters">{links}</div>')
    (folder / 'index.html').write_text(page('../../', f'{name} (KJV) — Scripture Atlas',
                                            f'Read {name} in the King James Version, {len(chapters)} chapters.', f'{SITE}bible/{s}/', body))
    urls.append(f'{SITE}bible/{s}/')
(ROOT / 'bible/index.html').write_text(page('../', 'The King James Bible — Scripture Atlas', 'All 66 books of the King James Version.',
                                            f'{SITE}bible/', '<h1>The King James Bible</h1><ul class="static-books">' + ''.join(index_items) + '</ul>'))
urls.insert(0, f'{SITE}bible/')
main = ['', 'introductions.html', 'doctrine.html', 'reference.html', 'atlas-home.html', 'atlas.html', 'journeys.html', 'sources.html']
urls = [SITE + m for m in main] + urls
(ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                  + ''.join(f'<url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
(ROOT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n')
print('pages', len(urls) - len(main), 'sitemap urls', len(urls))
