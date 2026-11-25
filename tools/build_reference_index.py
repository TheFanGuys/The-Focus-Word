"""Build compact, attributed reference data from pinned STEP TIPNR and bundled KJV.

Do not import TIPNR's AI-generated Brief/Short/Article fields. Names, types and
verse references are used only when the exact name occurs in the KJV verse.
"""
import hashlib
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1])
BOOKS = json.loads((ROOT / 'data/books.json').read_text())
ABBR = 'Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev'.split()
BOOK_NUM = {name: i+1 for i,name in enumerate(ABBR)}
OUT = ROOT / 'reference' / 'catalog'; OUT.mkdir(parents=True,exist_ok=True)
VERSE = {}
for b,book in enumerate(BOOKS,1):
    for c,chapter in enumerate(json.loads((ROOT/'data'/book['file']).read_text()),1):
        for v,text in enumerate(chapter,1): VERSE[f'{b}.{c}.{v}'] = text

records=[];current=None;category=None
for line in SOURCE.read_text(encoding='utf-8-sig').splitlines():
    cols=line.split('\t')
    if cols[0].startswith('$=========='):
        if current: records.append(current)
        category=cols[0].split('==========',1)[1].strip()
        current={'category':category,'names':set(),'refs':set(),'unique':''} if category.startswith(('PERSON','PLACE','OTHER')) and 'EXCLUDED' not in category else None
        continue
    if not current:continue
    if cols[0].startswith('– Named') and len(cols)>4:
        name=cols[3].split(' =')[0].strip()
        if name and name[0].isalpha() and not any(c in name for c in '<>|'):current['names'].add(name)
        for raw in cols[4].split(';'):
            m=re.search(r'\b([1-3]?[A-Za-z]{2,3})\.(\d+)\.(\d+)',raw)
            if m and m[1] in BOOK_NUM:
                ref=f'{BOOK_NUM[m[1]]}.{int(m[2])}.{int(m[3])}'
                if ref in VERSE:current['refs'].add(ref)
    elif cols[0].startswith('– Total') and len(cols)>2:current['unique']=cols[2].strip() or cols[1].strip()
if current:records.append(current)

catalog={}; links=defaultdict(list); rejected=0; ambiguous=0
for n,record in enumerate(records):
    names=sorted(record['names'],key=len,reverse=True)
    if not names:continue
    matches=[]
    for ref in sorted(record['refs'],key=lambda s:tuple(map(int,s.split('.')))):
        text=VERSE[ref]
        spans=[]
        for name in names:
            for m in re.finditer(r'(?<!\w)'+re.escape(name)+r'(?!\w)',text,re.I):
                if any(a<m.end() and m.start()<b for a,b in spans):continue
                spans.append((m.start(),m.end()))
        if spans:matches.append((ref,spans))
        else:rejected+=1
    if not matches:continue
    identity=record['unique'] or names[-1]
    key=f'step-{n:05d}'
    category='Person' if record['category'].startswith('PERSON') else 'Place' if record['category'].startswith('PLACE') else 'Name or title'
    first=matches[0][0];b,c,v=map(int,first.split('.'))
    catalog[key]={'id':key,'title':names[-1],'identity':identity,'category':category,'refs':[ref for ref,_ in matches],
                  'summary':f'{category} named in {BOOKS[b-1]["name"]} {c}:{v}. “{VERSE[first][:220]}”',
                  'source':'STEP TIPNR (structured names and verse references, CC BY 4.0); KJV surface form checked locally',
                  'status':'Indexed name · article pending'}
    for ref,spans in matches:
        for start,end in spans:links[ref].append([start,end,key])

# If a surface spelling and position map to multiple entities, retain no inferred
# identity: present choices in the card instead of silently choosing one.
for ref,items in links.items():
    byspan=defaultdict(list)
    for start,end,key in items:byspan[start,end].append(key)
    links[ref]=[[start,end,*sorted(set(keys))] for (start,end),keys in sorted(byspan.items())]
    ambiguous+=sum(len(row)>3 for row in links[ref])

for b in range(1,67):
    subset={ref:items for ref,items in links.items() if int(ref.split('.')[0])==b}
    (OUT/f'links-{b:02d}.json').write_text(json.dumps(subset,separators=(',',':'),ensure_ascii=False))
for letter in 'abcdefghijklmnopqrstuvwxyz':
    subset={key:value for key,value in catalog.items() if value['title'][0].lower()==letter}
    (OUT/f'{letter}.json').write_text(json.dumps(subset,separators=(',',':'),ensure_ascii=False))
index=[{'id':key,'title':e['title'],'identity':e['identity'],'category':e['category'],'letter':e['title'][0].lower()} for key,e in catalog.items()]
(OUT/'index.json').write_text(json.dumps(index,separators=(',',':'),ensure_ascii=False))
manifest={'source_commit':'5de0a47f35f0fc13dfe1430d104e5db8a4285f9c','source_sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
          'source_file':SOURCE.name,'license':'CC BY 4.0','attribution':'Tyndale House Cambridge and STEPBible.org; https://github.com/STEPBible/STEPBible-Data',
          'modifications':'Extracted structured names and original references; omitted all AI-generated descriptions; linked only exact KJV surface names in referenced verses.',
          'entries':len(catalog),'verses_with_names':len(links),'linked_occurrences':sum(map(len,links.values())),'ambiguous_occurrences':ambiguous,'unmatched_source_refs':rejected}
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps(manifest,indent=2))
