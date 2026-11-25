"""Bundle attributed historic dictionary excerpts from a pinned CC BY dataset.

Supply a local path to neuu-org/bible-dictionary-dataset; each entry preserves
its dictionary identity and is presented as dated source material, not a new
Scripture Atlas editorial article.
"""
import hashlib,json,re,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
src=Path(sys.argv[1]);out=root/'reference/dictionaries';out.mkdir(parents=True,exist_ok=True)
commit='b8e82aa7ca847f4d97fb432cd965e398a111333c'
assert (src/'.git').exists() and __import__('subprocess').check_output(['git','-C',str(src),'rev-parse','HEAD'],text=True).strip()==commit
license_sha=hashlib.sha256((src/'LICENSE').read_bytes()).hexdigest()
index=[];files=[]
books=json.loads((root/'data/books.json').read_text())
book_numbers={book['name'].lower():i for i,book in enumerate(books,1)}
chapters={i:json.loads((root/'data'/book['file']).read_text()) for i,book in enumerate(books,1)}
for source in ['easton','smith']:
 for letter in 'abcdefghijklmnopqrstuvwxyz':
  source_file=src/'data/02_sources'/source/(letter+'.json')
  data=json.loads(source_file.read_text()) if source_file.exists() else {};shard={}
  for key,record in data.items():
   title=record.get('name','').strip();definition=next((d['text'].strip() for d in record.get('definitions',[]) if d.get('text')),None)
   if not title or not definition:continue
   slug=re.sub('[^a-z0-9]+','-',key.lower()).strip('-')
   entry_id=f'dict-{source}-{slug}'
   if entry_id in shard:continue
   refs=[]
   for source_ref in record.get('scripture_refs',[]):
    parsed=re.fullmatch(r'(.+?)\s+(\d+):(\d+)',source_ref.get('reference',''))
    if not parsed:continue
    b=book_numbers.get(parsed[1].lower());c=int(parsed[2]);v=int(parsed[3])
    if b and 0<c<=len(chapters[b]) and 0<v<=len(chapters[b][c-1]):
     ref=f'{b}.{c}.{v}'
     if ref not in refs:refs.append(ref)
   entry={'id':entry_id,'title':title,'category':'Historic dictionary','subgroup':source.title(),
          'summary':definition.split('\n')[0][:350].strip(), 'article':definition,
          'source':f"{source.title()}’s Bible Dictionary ({'1897' if source=='easton' else '1863'}), via NEUU Bible Dictionary Dataset (CC BY 4.0)",
          'sourceUrl':'https://github.com/neuu-org/bible-dictionary-dataset',
          'status':'Historic source · context and identification need review',
          'refs':refs[:120], 'excerptLimit':'Source dataset limits dictionary text to 5,000 characters per entry; some articles are truncated.' if len(definition)>=4990 else ''}
   shard[entry_id]=entry
   index.append({'id':entry_id,'title':title,'identity':title,'category':'Historic dictionary','subgroup':source.title(),'letter':letter})
  target=out/(source+'-'+letter+'.json');target.write_text(json.dumps(shard,ensure_ascii=False,separators=(',',':')))
  files.append({'path':target.name,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':target.stat().st_size,'source_sha256':hashlib.sha256(source_file.read_bytes()).hexdigest() if source_file.exists() else None})
(out/'index.json').write_text(json.dumps(index,ensure_ascii=False,separators=(',',':')))
manifest={'source':'neuu-org/bible-dictionary-dataset','commit':commit,'license':'CC BY 4.0','license_sha256':license_sha,
          'underlying_editions':['Easton 1897','Smith 1863'],'attribution':'Matthew George Easton; William Smith; NEUU, https://github.com/neuu-org/bible-dictionary-dataset',
          'modifications':'Separated source records into local letter shards; retained plain text and source identity; retained source dataset 5,000-character article truncation; did not merge same-name people.',
          'entries':len(index),'bytes':sum(f['bytes'] for f in files),'files':files}
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('entries',len(index),'bytes',manifest['bytes'])
