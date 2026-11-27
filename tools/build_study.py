#!/usr/bin/env python3
"""Build study.html: the Study hub plus the open Bible data source list (Chris Fogarty, checked Nov 25, 2026)."""
import html, re, sys
sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
from study_inspiration import GROUPS, SHORTLIST
from study_watch import OFFICIAL, CLASSICS as FILMS
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
E_ = html.escape
PD, OPEN, SA, STR, PERM = 'pd', 'open', 'sa', 'strings', 'perm'
LABEL = {PD: ('Public domain', 'Use for anything, including paid apps. No credit required.'),
         OPEN: ('Open license', 'Free for any use, including commercial, with credit (CC BY, MIT).'),
         SA: ('Open, share-alike', 'Like open, but what you build from it must be shared under the same license (CC BY-SA, ODbL).'),
         STR: ('Free with strings', 'Free but limited: non-commercial only, no edits, verse limits, an API key or per-item terms.'),
         PERM: ('Permission needed', 'Copyrighted. Only small quotes without written permission.')}
USED = {'King James Version — eBible.org', 'STEPBible Data (Tyndale House)', 'OpenBible.info Bible Geocoding', 'AWMC GIS data', 'LibriVox', 'Project Gutenberg', 'Pleiades Gazetteer'}
USED.discard('Pleiades Gazetteer')
S = [
 ('bible-texts', 'Bible texts (English)', [
  ('King James Version — eBible.org', 'https://ebible.org/kjv/', 'KJV 1769 text, with or without Apocrypha; many download formats', 'Public domain outside the UK; Crown patent inside the UK (checked)', PD),
  ('Berean Standard Bible', 'https://berean.bible/terms.htm', 'Modern, readable translation', 'Dedicated to the public domain Apr 30, 2023; “all uses freely permitted” (checked)', PD),
  ('World English Bible', 'https://worldenglish.bible/', 'Modern update of the ASV', 'Not copyrighted (checked). The name and logo are trademarks: use the name only on faithful, unchanged copies', PD),
  ('eBible.org translation finder', 'https://ebible.org/find/', 'ASV 1901, YLT 1862, Darby 1890, Douay-Rheims, Geneva 1599, Webster, and hundreds of other languages', 'Each has its own copyright page; older ones are public domain by age', PD),
  ('unfoldingWord ULT / UST', 'https://git.door43.org/unfoldingWord/en_ult', 'Literal (ULT) and simplified (UST) translations', 'CC BY-SA 4.0 (checked). “unfoldingWord” is a registered trademark', SA),
  ('NET Bible', 'https://netbible.com/?p=530', 'Modern translation with 60,000+ translator notes', 'Free for ministry use; commercial use limited to 500 verses; must show “(NET)” and the copyright line (checked)', STR)]),
 ('hebrew-greek', 'Hebrew, Greek and lexicons', [
  ('Open Scriptures Hebrew Bible (morphhb)', 'https://github.com/openscriptures/morphhb', 'Westminster Leningrad Codex Hebrew with word-by-word grammar tags', 'WLC text public domain; tags CC BY 4.0, credit OSHB (checked)', OPEN),
  ('SBL Greek New Testament', 'https://github.com/LogosBible/SBLGNT', 'Critical Greek New Testament text', 'CC BY 4.0 since v1.1, Dec 2022 (checked)', OPEN),
  ('STEPBible Data (Tyndale House)', 'https://github.com/STEPBible/STEPBible-Data', 'Tagged Hebrew OT and Greek NT, Strong’s-linked lexicons (abridged BDB, LSJ), every proper name with references (TIPNR), versification maps', 'CC BY 4.0 (checked). The ESV-tagging file (TTESV) gives no rights to the ESV text itself', OPEN),
  ('Statistical Restoration Greek NT', 'https://github.com/Center-for-New-Testament-Restoration/SR', 'Alternative Greek New Testament text with TSV and USFM exports', 'CC BY 4.0. Editorial differences from other Greek texts should be labeled', OPEN, True),
  ('MACULA Hebrew / Greek', 'https://github.com/Clear-Bible/macula-hebrew', 'Syntax trees, morphology and linguistic annotations (Greek: github.com/Clear-Bible/macula-greek)', 'Rights by component; consult the LICENSE files and attribute the included sources, not just the wrapper', STR, True),
  ('Strong’s Concordance (1890)', 'https://www.gutenberg.org/ebooks/search/?query=Strong%27s+Concordance', 'Strong’s numbers and definitions', 'Public domain by age', PD)]),
 ('people-places', 'People, places, events and cross-references', [
  ('OpenBible.info Bible Geocoding', 'https://github.com/openbibleinfo/Bible-Geocoding-Data', 'Latitude and longitude for every identifiable place in the Bible, with confidence scores; Google Earth KMZ; 512px thumbnails', 'CC BY 4.0, credit OpenBible.info. Parts from OpenStreetMap are ODbL; thumbnails have mixed licenses (checked)', OPEN),
  ('OpenBible.info Cross-References', 'https://www.openbible.info/labs/cross-references/', 'About 340,000 cross-references built on the Treasury of Scripture Knowledge, with vote scores', 'CC BY (confirmed via a project that documents it; main page not rechecked)', OPEN),
  ('CrossReferences.org export', 'https://github.com/CrossReferences-org/bible-cross-references', 'Cross-references as TSV with verse anchors and links; KJV export complete, BSB marked partial', 'CC BY 4.0 data; versions differ', OPEN, True),
  ('Theographic Bible Metadata', 'https://github.com/robertrouse/theographic-bible-metadata', 'Knowledge graph: 3,067 people with family links, 1,298 places, 450 timeline events, 23 groups, Easton’s Dictionary, all linked to KJV verses. JSON, CSV, GeoJSON', 'CC BY-SA 4.0; credit original sources too (checked). Dates follow Floyd Nolen Jones’ chronology', SA),
  ('ACAI (Bible Aquifer)', 'https://github.com/BibleAquifer/ACAI', 'Combined IDs for people, places and groups, merging OpenBible, Theographic and TIPNR', 'CC BY-SA 4.0 (checked)', SA),
  ('UBS Project MARBLE — Bible Routes', 'https://translation.bible/tools-resources/bible-routes-from-ubs-project-marble/', 'Travel routes in the Bible (journeys of Paul, the Exodus and more)', 'CC BY-SA 4.0, credit UBS (checked)', SA)]),
 ('dictionaries', 'Dictionaries and context (new)', [
  ('Tyndale Open Bible Dictionary', 'https://tyndaleopenresources.com/', 'Substantial articles on people, places, concepts and history', 'CC BY-SA 4.0. Adaptations of articles need attribution and share-alike', SA, True),
  ('Bible Aquifer dictionary export', 'https://github.com/BibleAquifer/AquiferOpenBibleDictionary', 'Machine-readable adaptation of the Tyndale dictionary, JSON and Markdown', 'CC BY-SA 4.0. Cite both the adapter and the original', SA, True),
  ('UBS Biblical Hebrew Dictionary', 'https://github.com/ubsicap/ubs-open-license', 'Definitions, senses, domains and references; coverage stated as about 90%', 'CC BY-SA 4.0', SA, True),
  ('UBS Greek New Testament Dictionary', 'https://github.com/ubsicap/ubs-open-license', 'Sense-level lexicon with references, useful for passage-specific word cards', 'CC BY-SA 4.0', SA, True),
  ('UBS flora, fauna and realia', 'https://github.com/ubsicap/ubs-open-license', 'Plants, animals and material objects of the Bible world', 'CC BY-SA 4.0; check each item’s metadata (image rights are listed separately)', SA, True),
  ('Tyndale Open Study Notes', 'https://www.stepbible.org/version.jsp?version=TNotes', 'Modern explanatory study notes', 'Check the edition-specific CC BY-SA terms; keep distinct from Tyndale’s copyrighted Bible texts', SA, True)]),
 ('maps', 'Maps and map tiles', [
  ('Pleiades Gazetteer', 'https://pleiades.stoa.org/downloads', '37,000+ ancient places with coordinates; JSON, CSV, KML; updated often', 'CC BY 3.0 (corrected Nov 26). Not every historical placement is certain', OPEN),
  ('CAWM / AWMC map tiles', 'https://awmc.unc.edu/wordpress/', 'Accurate ancient-world base map tiles for web maps (Leaflet etc.)', 'Updated Nov 26: verify the exact tile service and attribution. The GIS data license is not a tile license; test caching and offline use separately', STR),
  ('AWMC GIS data', 'https://github.com/AWMC/geodata', 'Ancient roads, borders and coastlines as GeoJSON', 'ODbL 1.0. Database share-alike obligations need separate review', SA),
  ('Digital Atlas of the Roman Empire (DARE)', 'https://ancientworldonline.blogspot.com/2014/04/digital-atlas-of-roman-empire.html', 'Roman Empire map tiles in Latin and Greek, zoom 4–11. Tile URL: https://dh.gu.se/tiles/imperium/{z}/{x}/{y}.png', 'CC BY 4.0 (checked; older posts say CC BY-SA 3.0 — credit DARE). Updated Nov 26: recheck current tile terms before embedding or packaging offline', STR),
  ('Itiner-e', 'https://www.itiner-e.org/about', 'Roman road network dataset, downloadable', 'CC BY 4.0 (checked); check the dataset version and citation. Not evidence for a specific biblical itinerary', OPEN),
  ('AWMC printable maps', 'https://awmc.unc.edu/maps/', 'High-resolution wall and classroom maps (Holy Land, Mediterranean)', 'CC BY-NC 4.0, non-commercial; a publishing license is available at low cost (checked)', STR),
  ('Wikimedia Commons', 'https://commons.wikimedia.org/', 'Thousands of Bible maps, photos of sites and historic art', 'A different license on every file: read each file page (not rechecked)', STR),
  ('Library of Congress Maps', 'https://www.loc.gov/maps/', 'Historic maps of Palestine, the Holy Land and more', 'Many say “no known restrictions”; check each item (not rechecked)', PD)]),
 ('apis', 'Bible APIs (for apps)', [
  ('Free Use Bible API (AO Lab)', 'https://bible.helloao.org/', 'JSON API: 1,505 translations in 1,168 languages, no key, no published limits', 'API is MIT. Each translation keeps its own license: 111 public domain, 481 open (CC BY / BY-SA), 913 restricted (NC or ND) (checked)', OPEN),
  ('API.Bible', 'https://api.bible/terms-and-conditions', 'Many copyrighted translations via an API key', 'Free plan is non-commercial; ads or paid features push you to a paid commercial plan; NC Bibles can’t go in money-making apps (checked)', STR),
  ('ESV API', 'https://api.esv.org/', 'ESV text', 'Free for non-commercial sites and apps; the ESV name is a trademark (checked)', STR),
  ('Bible Brain (Faith Comes By Hearing)', 'https://www.faithcomesbyhearing.com/bible-brain/license', 'Audio Bibles in about 2,700 languages, text and video', 'Free key, but a limited, revocable license (checked). Reviews say users can never be charged (not confirmed on the license page)', STR)]),
 ('classics', 'Classic writings: where to get them', [
  ('Project Gutenberg', 'https://www.gutenberg.org/', 'Clean plain text', 'For commercial use, strip the Gutenberg name and header (their trademark rule; not rechecked)', PD),
  ('Wikisource', 'https://en.wikisource.org/', 'Public-domain texts, including many Bible reference works', 'Public domain', PD),
  ('Internet Archive', 'https://archive.org/', 'Scans of original books', 'Check each item’s rights', PD),
  ('CCEL', 'https://www.ccel.org/about/copyright.html', 'A huge library, mostly public-domain books', 'CCEL claims copyright on its formatting, introductions and cover art; a few books are under other publishers’ copyright (checked)', STR),
  ('Blue Letter Bible', 'https://www.blueletterbible.org/about/permissions.cfm', 'Study tools and texts', 'Excerpts OK, even for profit; over 500 words needs permission; no scraping (checked)', STR)]),
 ('media', 'Images, video and audio', [
  ('Sweet Publishing illustrations', 'https://commons.wikimedia.org/wiki/Category:Illustrations_from_Sweet_Publishing', 'Hundreds of Bible story drawings (on FreeBibleImages and Wikimedia Commons)', 'CC BY-SA 3.0, commercial use OK with credit (checked)', SA),
  ('Open Bible Stories', 'https://en.wikisource.org/wiki/Open_Bible_Stories', '50 illustrated Bible stories', 'Text CC BY-SA 4.0; art Sweet Publishing CC BY-SA 3.0 (checked)', SA),
  ('FreeBibleImages', 'https://www.freebibleimages.org/help/reuse/', 'Large library of Bible illustration sets', 'Free for teaching; each set has its own terms. 2–3 images per web page with credit; many sets non-commercial (checked)', STR),
  ('BibleProject', 'https://help.bibleproject.com/hc/en-us/articles/22547623073687', 'Animated videos, posters and podcasts', 'Free to use in apps, but no edits, no paywall, no profit, required credit line, don’t re-upload videos (checked)', STR),
  ('Logos “Free” media', 'https://www.logos.com/copyright-permissions', 'Slides, infographics and art', 'Non-commercial only, no modifying (checked)', STR),
  ('LibriVox', 'https://librivox.org/', 'Volunteer KJV and classic audiobooks', 'Recordings released to the public domain (not rechecked)', PD)]),
 ('restricted', 'Popular but restricted: don’t use without permission', [
  ('NIV (Biblica)', 'https://www.biblica.com/permissions/', 'Modern translation', 'Up to 500 verses, not a full book, under 25% of your work, with the copyright line (checked)', PERM),
  ('ESV (Crossway)', 'https://www.crossway.org/support/esv-bible-permissions/', 'Modern translation', 'Up to 500 verses; the name is trademarked (checked)', PERM),
  ('NKJV and HarperCollins Bibles', 'https://www.harpercollinschristian.com/permissions/', 'Modern translations and study notes', '500 verses; maps, charts and study notes always need written permission (checked)', PERM),
  ('NRSV', None, 'Modern translation', '500 verses, under 50% of the work (checked)', PERM),
  ('NASB (Lockman)', None, 'Modern translation', 'Copyrighted; quote with notice (not rechecked)', PERM),
  ('Tyndale House Greek NT (THGNT)', 'https://tyndale.cam.ac.uk/research/the-greek-new-testament/', 'Greek New Testament', 'Free to read digitally, but “all rights reserved” (checked). Use SBLGNT or STEPBible instead', PERM),
  ('Bible Gateway / YouVersion text', None, 'Many translations online', 'Licensed from publishers; even their KJV has copyrighted BFBS headings (checked)', PERM)])]
CLASSICS = ['Easton’s Bible Dictionary (1897), also included inside Theographic', 'Smith’s Bible Dictionary (1863)', 'International Standard Bible Encyclopedia (1915 edition)', 'Nave’s Topical Bible (1896)', 'Treasury of Scripture Knowledge (1830s)', 'Matthew Henry’s Commentary (1706–1721)', 'Jamieson-Fausset-Brown Commentary (1871)', 'Josephus, Antiquities and Wars (Whiston translation, 1737): first-century history around Jesus', 'Ante-Nicene and Nicene Fathers (Schaff, 1880s): early church writings', 'Spurgeon’s sermons and Treasury of David (1800s)']
TOOLS = [('introductions.html', 'Book introductions', 'Authorship, date, purpose and outline for all 66 books, with sources.'),
         ('doctrine.html', 'Doctrine', '26 core Christian teachings with the KJV verses in full, creeds, and where churches differ.'),
         ('reference.html', 'Reference library', 'People, places and older KJV words, with explanations and sources.'),
         ('religions.html', 'World religions', 'Six major faiths compared on God, sin, salvation, the afterlife and Jesus.'),
         ('texts.html', 'Sacred texts', 'The Quran, Talmud, Mishnah, Bhagavad Gita, Dhammapada, Tao Te Ching and more.'),
         ('sources.html', 'Sources & editorial standards', 'How Scripture Atlas checks its text, notes and maps.')]

LICENSE_LINKS = {
 'King James Version — eBible.org': 'https://ebible.org/Scriptures/details.php?id=eng-kjv2006', 'Berean Standard Bible': 'https://berean.bible/licensing.htm',
 'eBible.org translation finder': 'https://ebible.org/Scriptures/copyright.php', 'unfoldingWord ULT / UST': 'https://git.door43.org/unfoldingWord',
 'Open Scriptures Hebrew Bible (morphhb)': 'https://github.com/openscriptures/morphhb/blob/master/LICENSE.md', 'SBL Greek New Testament': 'https://github.com/Faithlife/SBLGNT',
 'Free Use Bible API (AO Lab)': 'https://github.com/AO-Lab/free-use-bible-api', 'BibleProject': 'https://bibleproject.com/terms-of-use/',
 'ESV (Crossway)': 'https://www.crossway.org/permissions/', 'Project Gutenberg': 'https://www.gutenberg.org/policy/permission.html',
 'Digital Atlas of the Roman Empire (DARE)': 'https://dh.gu.se/dare/', 'Itiner-e': 'https://itiner-e.org/', 'AWMC GIS data': 'https://awmc.unc.edu/gis-data/'}

def badge(k): return f'<span class="lic lic-{k}">{E_(LABEL[k][0])}</span>'

def table(rows):
    out = ['<div class="rs-table-wrap"><table class="rs-table"><thead><tr><th scope="col">Source</th><th scope="col">What you get</th><th scope="col">License</th><th scope="col">Label</th></tr></thead><tbody>']
    for row in rows:
        name, url, what, lic, k = row[:5]; new = len(row) > 5 and row[5]
        n = f'<a href="{E_(url)}" target="_blank" rel="noopener noreferrer">{E_(name)}</a>' if url else E_(name)
        if name in USED: n += ' <span class="rs-used">Used in Scripture Atlas</span>'
        if new: n += ' <span class="rs-new">New</span>'
        lic_link = f' <a href="{E_(LICENSE_LINKS[name])}" target="_blank" rel="noopener noreferrer">License page</a>' if name in LICENSE_LINKS else ''
        what_html = re.sub(r'(https://\S+?)(\.png)', lambda m: f'<code>{E_(m[1] + m[2])}</code>', E_(what))
        out.append(f'<tr><th scope="row" data-label="Source">{n}</th><td data-label="What you get">{what_html}</td><td data-label="License">{E_(lic)}{lic_link}</td><td data-label="Label">{badge(k)}</td></tr>')
    return ''.join(out) + '</tbody></table></div>'

STUDY_BIBLES = [
 ('Ignatius Catholic Study Bible', 'https://ignatius.com/ignatius-catholic-study-bible-2h/', 'Ignatius Press · Old and New Testaments · RSV Second Catholic Edition',
  'A Catholic study Bible edited by Scott Hahn and Curtis Mitch, with verse-by-verse notes, topical essays, word studies, charts and cross-references to the Catechism of the Catholic Church.',
  'Copyrighted by Ignatius Press. Not included in Scripture Atlas; available from the publisher.')]

def study_bibles():
    out = ['<section id="study-bibles" class="rs-section"><h2>Recommended study Bibles</h2><p class="rs-meta">Print and digital study Bibles worth owning. These are copyrighted books: Scripture Atlas links to them but does not include their text or notes.</p><ul class="rs-cards">']
    for name, url, pub, what, rights in STUDY_BIBLES:
        out.append(f'<li class="rs-card"><span class="rs-tag">Study Bible</span><a class="rs-card-title" href="{E_(url)}" target="_blank" rel="noopener noreferrer">{E_(name)}</a><p class="rs-access">{E_(pub)}</p><p>{E_(what)}</p><p class="rs-access"><span class="lic lic-perm">Permission needed</span> {E_(rights)}</p></li>')
    return ''.join(out) + '</ul></section>'

def watch():
    out = ['<section id="watch" class="rs-section"><h2>Watch: films, shows and documentaries</h2><p class="rs-meta">Free to watch · research snapshot, November 26, 2026 · availability can change by title, country and date</p>',
           '<h3>Official free sources</h3><p>Start here. These come from the producers or licensed streamers. Watch and share with their own links; their videos may not be copied into other apps or sites.</p><ul class="rs-cards">']
    for tag, name, url, who, what in OFFICIAL:
        out.append(f'<li class="rs-card"><span class="rs-tag">{E_(tag)} · {E_(who)}</span><a class="rs-card-title" href="{E_(url)}" target="_blank" rel="noopener noreferrer">{E_(name)}</a><p>{E_(what)}</p></li>')
    out.append('</ul><h3>Public-domain classics</h3><p>Silent films made before 1931, whose originals are now public domain in the United States. The music, tinting or restoration added to a particular upload may still be copyrighted, so check the specific copy before reusing it.</p><ul class="rs-list rs-films">')
    for name, what, links in FILMS:
        ls = ' · '.join(f'<a href="{E_(u)}" target="_blank" rel="noopener noreferrer">{E_(l)}</a>' for l, u in links)
        out.append(f'<li><strong>{E_(name)}</strong> <span class="lic lic-pd">Public domain</span><br>{E_(what)} Watch: {ls}</li>')
    out.append('</ul><div class="rs-alert rs-alert-warn" role="note"><strong>Not listed on purpose.</strong> Archive.org also has uploads of studio films such as The Bible (2013), The Ten Commandments (1956), Samson and Delilah (1949) and The Robe (1953), and of the 1979 JESUS film. Those uploads show no permission from the rights holders, so Scripture Atlas does not link to them; use the official sources above instead. The Jesus Film Project’s <a href="https://www.jesusfilm.org/about/faq/" target="_blank" rel="noopener noreferrer">FAQ</a> asks people to share JESUS through its official links. For the public-domain rule, see the <a href="https://www.copyright.gov/what-is-copyright/" target="_blank" rel="noopener noreferrer">US Copyright Office</a>.</div></section>')
    return ''.join(out)

def inspiration():
    n = sum(len(r) for _, r in GROUPS)
    out = [f'<section id="inspiration" class="rs-section"><h2>Interactive Bible experiences</h2><p class="rs-meta">Research snapshot · November 26, 2026 · {n} projects</p>'
           '<div class="rs-alert rs-alert-info" role="note"><strong>Inspiration, not assets to copy.</strong> These are experiences worth studying for ideas. A public website or GitHub repository does not grant rights to its images, 3D models, map tiles or Bible text; check each license before reusing anything. Descriptions come from the creators’ own pages; not all have been tested on iPhone.</div>']
    for title, rows in GROUPS:
        out.append(f'<h3>{E_(title)}</h3><ul class="rs-cards">')
        for tag, name, url, what, idea, access in rows:
            out.append(f'<li class="rs-card"><span class="rs-tag">{E_(tag)}</span><a class="rs-card-title" href="{E_(url)}" target="_blank" rel="noopener noreferrer">{E_(name)}</a><p>{E_(what)}</p><p class="rs-idea"><strong>Idea to study:</strong> {E_(idea)}</p><p class="rs-access">{E_(access)}</p></li>')
        out.append('</ul>')
    out.append('<h3>Features that would fit Scripture Atlas</h3><ol class="rs-shortlist">')
    for t, d, status, href in SHORTLIST:
        st = f'<a href="{href}">{E_(status)}</a>' if href else E_(status)
        cls = 'built' if status.startswith('Built') else 'partly' if status.startswith('Partly') else 'todo'
        out.append(f'<li><strong>{E_(t)}.</strong> {E_(d)} <span class="rs-status rs-status-{cls}">{st}</span></li>')
    out.append('</ol></section>')
    return ''.join(out)

def build():
    d = (ROOT / 'doctrine.html').read_text()
    head = d[:d.index('</head>')]
    head = re.sub(r'<title>.*?</title>', '<title>Study &amp; Research — Scripture Atlas</title>', head)
    head = re.sub(r'<meta name="description"[^>]*>', '<meta name="description" content="Study tools and a verified list of free and open Bible data sources, with license labels.">', head)
    hdr = re.search(r'<header>.*?</header>', d, re.S).group(0).replace('<a class="active" href="study.html">Study</a>', '<span class="active" aria-current="page">Study</span>')
    n = sum(len(r) for _, _, r in S) + len(CLASSICS)
    toc = ''.join(f'<li><a href="#{i}">{E_(t)}</a></li>' for i, t, _ in S)
    body = f'''<main class="rs" id="main">
<div class="rs-banner"><div class="rs-wrap"><p class="rs-crumb"><a href="./">Home</a> <span aria-hidden="true">›</span> Study &amp; Research</p>
<h1>Study &amp; Research</h1><p class="rs-lede">Tools for studying the Bible in context, and a checked list of free and open Bible data: texts, original languages, places, maps, media and the rules for using them.</p></div></div>
<div class="rs-wrap rs-layout">
<aside class="rs-side" aria-label="On this page"><h2>On this page</h2><ol><li><a href="#tools">Study tools</a></li><li><a href="#study-bibles">Recommended study Bibles</a></li><li><a href="#watch">Watch: films and documentaries</a></li><li><a href="#inspiration">Interactive Bible experiences</a></li><li><a href="#data">Open Bible data sources</a><ol>{toc}<li><a href="#source-trail">Keeping the source trail</a></li><li><a href="#classic-list">Public-domain classics</a></li><li><a href="#credits">Sample credit lines</a></li></ol></li></ol></aside>
<div class="rs-content">
<section id="tools" class="rs-section"><h2>Study tools</h2><ul class="rs-tiles">''' + ''.join(f'<li><a class="rs-tile" href="{h}"><span class="rs-tile-title">{E_(t)}</span><span class="rs-tile-text">{E_(x)}</span></a></li>' for h, t, x in TOOLS) + f'''</ul></section>
''' + study_bibles() + watch() + inspiration() + '''<section id="data" class="rs-section"><h2>Free &amp; open Bible data sources</h2>
<p class="rs-meta">Verified license list compiled by Chris Fogarty · checked November 25, updated November 26, 2026 · {n} sources</p>
<div class="rs-alert rs-alert-warn" role="note"><strong>Not legal advice.</strong> Licenses can change, and large collections mix licenses file by file. Re-check the license file before you publish anything.</div>
<h3>How to read the labels</h3><dl class="rs-legend">''' + ''.join(f'<div><dt>{badge(k)}</dt><dd>{E_(LABEL[k][1])}</dd></div>' for k in (PD, OPEN, SA, STR, PERM)) + '''</dl>
<p class="rs-note">“Checked” means the license page or repository was opened and confirmed on November 25, 2026. “By age” means public domain because it was published before 1931 (US rule). Anything that could not be confirmed is marked “not rechecked.”</p>
<div class="rs-alert rs-alert-info" role="note"><strong>Bottom line for a free KJV app.</strong> The safest stack, all commercial-OK: KJV text from eBible.org (public domain), the Berean Standard Bible or World English Bible as a modern translation (public domain), OpenBible.info geocoding and cross-references (CC BY), STEPBible data for Hebrew, Greek and names (CC BY), and Pleiades, CAWM or DARE map tiles (CC BY). Add Theographic only if you accept share-alike on the data you derive from it.</div>
<div class="rs-alert rs-alert-warn" role="note"><strong>Two traps.</strong> (1) In the UK only, the KJV is under Crown letters patent: printing or importing printed copies there needs permission. Outside the UK it is public domain. (2) Don’t copy the KJV from YouVersion or Bible.com: their KJV uses 1954 paragraphing and headings copyrighted by the British and Foreign Bible Society.</div>
<div class="rs-alert rs-alert-info" role="note"><strong>Updated November 26, 2026.</strong> Added the Tyndale Open Bible Dictionary, the UBS Hebrew and Greek dictionaries, UBS flora, fauna and realia, MACULA, the Statistical Restoration Greek NT and a directly licensed cross-reference export. Corrected Pleiades to CC BY 3.0, separated AWMC GIS data (ODbL) from its map tiles, and noted that OpenStreetMap parts and images inside OpenBible geocoding have their own terms. For public-domain classics, the original work, transcription, notes, cover and branding can each have different rights. A free website, public repository or free API is not itself a reuse license.</div>
''' + ''.join(f'<section id="{i}" class="rs-sub"><h3>{k + 1}. {E_(t)}</h3>{table(rows)}</section>' for k, (i, t, rows) in enumerate(S)) + '''
<section id="source-trail" class="rs-sub"><h3>Keeping the source trail</h3><p>For each imported file, record:</p><ul class="rs-list"><li>Publisher, exact title and edition, and the download URL</li><li>Retrieval date, declared license and the license URL</li><li>Any embedded upstream source and the required attribution text</li><li>What was changed, and whether it is bundled for offline use</li></ul><p>Keep separate fields for what the Bible text states, the source tradition, uncertain identifications and editorial interpretation. CC BY-SA generally applies to adaptations of the licensed material, not automatically to every independently written part of an app; ODbL applies to databases under its own terms.</p><p><strong>Order of work for reference cards:</strong> 1. Match the STEPBible TIPNR identity to exact KJV passages. 2. Draft an original plain-English answer from those passages. 3. Consult Tyndale/UBS sources for context and record them. 4. For geography, compare OpenBible with Pleiades and tag uncertainty. 5. Keep independent review status separate from drafting.</p></section>
<section id="classic-list" class="rs-sub"><h3>Public-domain classics</h3><p>All public domain by age. Get the raw text from Project Gutenberg, Wikisource or Internet Archive rather than sites that add their own copyright to the formatting.</p><ul class="rs-list">''' + ''.join(f'<li>{E_(c)}</li>' for c in CLASSICS) + '''</ul></section>
<section id="credits" class="rs-sub"><h3>Sample credit lines</h3><ul class="rs-list rs-credits"><li>Place data from OpenBible.info, CC BY 4.0.</li><li>Hebrew/Greek data from STEPBible.org (Tyndale House, Cambridge), CC BY 4.0.</li><li>People/places/events from Theographic Bible Metadata by Robert Rouse, CC BY-SA 4.0.</li><li>Map tiles © Ancient World Mapping Center / CAWM, CC BY 4.0. · Pleiades Gazetteer, CC BY.</li><li>Scripture quotations from the Berean Standard Bible — public domain. (optional)</li></ul></section>
</section>
<p class="rs-updated">Page last updated November 26, 2026. External links open in a new tab.</p>
</div></div></main>'''
    (ROOT / 'study.html').write_text(head + '</head><body class="rs-body">' + hdr + body + '\n</body></html>\n')
    print('study.html written,', n, 'sources')

if __name__ == '__main__':
    build()
