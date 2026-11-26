"""Rebuild the offline settlement atlas from pinned OpenBible ancient.jsonl.
Usage: python tools/build_atlas.py /path/to/ancient.jsonl
Source revision: 7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f (CC BY 4.0).
"""
import json,re,pathlib,sys
root=pathlib.Path(__file__).resolve().parents[1]
old=json.loads((root/'data/atlas-places.json').read_text()); existing={p['name']:p for p in old['places']}
books=json.loads((root/'data/books.json').read_text()); names={re.sub(r'[^a-z0-9]','',b['name'].lower()):i+1 for i,b in enumerate(books)}
alias=['Gen:Genesis','Exod:Exodus','Lev:Leviticus','Num:Numbers','Deut:Deuteronomy','Josh:Joshua','Judg:Judges','Ruth:Ruth','1Sam:1 Samuel','2Sam:2 Samuel','1Kgs:1 Kings','2Kgs:2 Kings','1Chr:1 Chronicles','2Chr:2 Chronicles','Ezra:Ezra','Neh:Nehemiah','Esth:Esther','Job:Job','Ps:Psalms','Prov:Proverbs','Eccl:Ecclesiastes','Song:Song of Solomon','Isa:Isaiah','Jer:Jeremiah','Lam:Lamentations','Ezek:Ezekiel','Dan:Daniel','Hos:Hosea','Joel:Joel','Amos:Amos','Obad:Obadiah','Jonah:Jonah','Mic:Micah','Nah:Nahum','Hab:Habakkuk','Zeph:Zephaniah','Hag:Haggai','Zech:Zechariah','Mal:Malachi','Matt:Matthew','Mark:Mark','Luke:Luke','John:John','Acts:Acts','Rom:Romans','1Cor:1 Corinthians','2Cor:2 Corinthians','Gal:Galatians','Eph:Ephesians','Phil:Philippians','Col:Colossians','1Thess:1 Thessalonians','2Thess:2 Thessalonians','1Tim:1 Timothy','2Tim:2 Timothy','Titus:Titus','Heb:Hebrews','1Pet:1 Peter','2Pet:2 Peter','Jude:Jude','Rev:Revelation']
lookup={a:names[re.sub(r'[^a-z0-9]','',b.lower())] for a,b in (s.split(':') for s in alias)}
verses={i+1:json.loads((root/'data'/f'{i+1:02}.json').read_text()) for i in range(66)}
rows=[]
for line in open(sys.argv[1]):
 x=json.loads(line); e=json.loads(x['extra']); ids=x.get('identifications',[]); associations=e.get('associations',[])
 if not associations or not ids or not any('settlement' in v.get('types',[]) for v in ids) or not e.get('osises'):continue
 try:
  resolution=ids[0]['resolutions'][0]; lon,lat=map(float,resolution['lonlat'].split(','))
  if not (-180<=lon<=180 and -90<=lat<=90):continue
 except (KeyError,IndexError,ValueError):continue
 refs=[]
 for osis in e['osises']:
  m=re.fullmatch(r'(\w+)\.(\d+)\.(\d+)',osis)
  if not m or m[1] not in lookup:continue
  b,c,v=lookup[m[1]],int(m[2]),int(m[3])
  try:t=verses[b][c-1][v-1]
  except IndexError:continue
  key=f'{b}.{c}.{v}'
  if key not in [z['ref'] for z in refs]:refs.append({'label':f'{books[b-1]["name"]} {c}:{v}','ref':key,'excerpt':t})
 if not refs:continue
 name=x['friendly_id']; assoc=associations[0]
 rows.append((len(e['osises']),{'id':x['id'],'name':name,'modern':assoc['name'],'lon':lon,'lat':lat,'confidence_score':assoc['score'],'alternatives':len(associations)-1,'alternative_sites':[a['name'] for a in associations[1:4]],'ref':refs[0]['ref'],'passages':refs[:4],'type':'settlement'}))
rows.sort(key=lambda z:(-z[0],z[1]['name']))
# Cover the most frequently referenced sites plus selected New Testament and historically prominent locations.
selected={p['id']:p for _,p in rows[:260]}
for _,p in rows:
 if p['name'] in ('Bethany 1','Bethsaida 1','Bethlehem 1','Emmaus','Philippi','Corinth','Thessalonica','Ephesus','Rome','Antioch 1','Antioch 2','Tarsus','Colossae','Laodicea','Pergamum','Smyrna','Sardis','Philadelphia 1','Thyatira','Patmos','Bethsaida 2','Caesarea Philippi','Cana 1','Gadara','Nain','Magdala','Berea','Troas','Athens','Paphos','Lystra','Derbe','Iconium','Miletus','Ptolemais','Sidon','Tyre','Bethlehem 2'):
  selected[p['id']]=p
for p in selected.values():
 if p['name'] in existing:
  prior=existing[p['name']];p['context']=prior['context'];p['passages']=[{**z,'excerpt':next((v['excerpt'] for v in p['passages'] if v['ref']==z['ref']), '')} for z in prior['passages']]+[v for v in p['passages'] if v['ref'] not in [z['ref'] for z in prior['passages']]][:2]
 else:
  first=p['passages'][0]
  p['context']=f'The biblical place index identifies {p["name"]} as a settlement. In {first["label"]}, the KJV reads: “{first["excerpt"][:240]}{"…" if len(first["excerpt"])>240 else ""}” This passage records a biblical mention; the mapped position is a modern geographic proposal.'
 p['passages']=p['passages'][:4]
for p in old['places']:
 if p['id'] not in selected:selected[p['id']]=p
out={k:v for k,v in old.items() if k!='places'}
out['modifications']='Selected frequently cited settlement records and the original nine places; retained proposed points, confidence and alternative site names, omitted source media and geometries. Added KJV passage excerpts and original passage-grounded card text; existing nine editorial descriptions retained.'
out['places']=sorted(selected.values(),key=lambda p:p['name'].lower())
import sys; sys.path.insert(0,str(root/'tools')); import atlas_display; atlas_display.apply(out,root)
(root/'data/atlas-places.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(len(out['places']),sum(bool(p.get('context')) for p in out['places']))
