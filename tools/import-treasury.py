"""Import the public-domain CrossWire TSK 1.4 reference groups.

Usage: python3 tools/import-treasury.py /path/to/TSK.zip
The ZIP, packed output and validation counts are pinned in the manifest.
"""
import gzip, hashlib, json, re, struct, sys, zipfile, zlib
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/treasury'
ZIP='6784c7099465995a8e66f02ead82b0bca66603c1bdeaf8332949774b7bfd4293'
BOOKS=json.loads((ROOT/'data/books.json').read_text())
TEXT=[json.loads((ROOT/'data'/b['file']).read_text()) for b in BOOKS]
ABBR='Ge Ex Le Nu De Jos Jud Ru 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Ne Es Job Ps Pr Ec So Isa Jer La Eze Da Ho Joe Am Ob Jon Mic Na Hab Zep Hag Zec Mal Mt Mr Lu Joh Ac Ro 1Co 2Co Ga Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jo 2Jo 3Jo Jude Re'.split()
OSIS='Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split()
def norm(s):return re.sub(r'[^a-z0-9]','',s.lower())
ALIAS={}
assert len(ABBR)==len(OSIS)==len(TEXT)==66
for i,(a,o,b) in enumerate(zip(ABBR,OSIS,BOOKS),1):
    for k in (a,o,b['name']):ALIAS[norm(k)]=i
ALIAS.update({'psa':19,'psalm':19,'joh':43,'phil':50,'jam':59,'judges':7,'phile':57,'philem':57})

STATS=Counter(); MISSED=Counter()
def sha(s):return hashlib.sha256(s).hexdigest()
def valid(p):
    b,c,v=p
    return 1<=b<=66 and 1<=c<=len(TEXT[b-1]) and 0<=v<=len(TEXT[b-1][c-1])

class Lines(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.lines=[];self.parts=[];self.ref=None
    def flush(self):
        if self.parts:self.lines.append(self.parts)
        self.parts=[]
    def handle_starttag(self,t,a):
        if t in ('br','p'):self.flush()
        if t=='scripref':
            self.ref=('outline' if dict(a).get('passage') else 'ref',[])
    def handle_endtag(self,t):
        if t=='scripref' and self.ref:
            self.parts.append((self.ref[0],''.join(self.ref[1]).strip()))
            self.ref=None
    def handle_data(self,s):
        if self.ref:self.ref[1].append(s)
        else:self.parts.append(('cue',s))

def records(path):
    raw=path.read_bytes()
    assert sha(raw)==ZIP,'Source changed; verify edition and license'
    with zipfile.ZipFile(path) as z:
        conf=z.read('mods.d/tsk.conf').decode()
        assert all(k in conf.splitlines() for k in ('Version=1.4','DistributionLicense=Public Domain','ModDrv=zCom','BlockType=BOOK','SourceType=ThML'))
        for t,first,last in (('ot',1,39),('nt',40,66)):
            path='modules/comments/zcom/tsk/'+t+'.bz'
            vi,bi,zipdata=(z.read(path+n) for n in ('v','s','z'))
            cache=[]
            for a,n,raw_n in struct.iter_unpack('<III',bi):
                assert a+n<=len(zipdata)
                block=zlib.decompress(zipdata[a:a+n])
                assert len(block)==raw_n
                cache.append(block)
            idx=list(struct.iter_unpack('<IIH',vi))
            cursor=2 # Whole-Bible and testament headings.
            for b in range(first,last+1):
                cursor+=1 # Book heading.
                for c,chapter in enumerate(TEXT[b-1],1):
                    cursor+=1 # Chapter heading.
                    for v in range(1,len(chapter)+1):
                        bi,start,n=idx[cursor];cursor+=1
                        assert start+n<=len(cache[bi])
                        yield (b,c,v),cache[bi][start:start+n].decode('latin-1')
            assert cursor==len(idx),(t,cursor,len(idx))

def refstr(point):return '.'.join(map(str,point))

def part(value,scope,explicit=False,verse_mode=None):
    b,c=scope
    m=re.fullmatch(r'(\d+)\s*:\s*(\d+)',value)
    if m:
        x,y=map(int,m.groups())
        if not y:return None
        return (b,x,y)
    if value.isdigit():
        n=int(value)
        if not n:return None
        if (explicit and len(TEXT[b-1])>1) or verse_mode is False:
            return (b,n,0)
        return (b,c,n)
    return None

def parse_refs(s,verse):
    # A new source line resets the shorthand to the verse being studied.
    # Within a line, semicolons and commas inherit the previous book/chapter.
    output=[];scope=verse[:2];mode=True
    for segment in re.split(r'[;,]',s):
        seg=segment.strip().rstrip('.').strip()
        if not seg:continue
        seg=re.sub(r'^[*†‡]+\s*','',seg).strip()
        # Explicit book marks reset context, even if working within one book.
        m=re.match(r'^([1-3]?\s*[A-Za-z]+(?:\s+[A-Za-z]+)*)\.?\s+(\d.*)$',seg)
        explicit=False
        if m:
            b=ALIAS.get(norm(m[1]))
            if not b:
                MISSED[seg]+=1;scope=None;continue
            scope=(b,1);seg=m[2];explicit=True;mode=len(TEXT[b-1])==1
        if not scope:
            MISSED[seg]+=1;continue
        a,dash,z=seg.replace('–','-').partition('-')
        start=part(a.strip(),scope,explicit,mode)
        if not start:
            MISSED[seg]+=1
            # Lettered inline notes usually do not affect the book context.
            continue
        scope=start[:2];mode=start[2]>0
        end=part(z.strip(),scope,False,mode) if dash else None
        if dash and not end:
            tail=re.fullmatch(r'\s*([1-3]?\s*[A-Za-z]+(?:\s+[A-Za-z]+)*)\.?\s+(\d.*)',z)
            eb=ALIAS.get(norm(tail[1])) if tail else None
            if eb:end=part(tail[2],(eb,1),True,len(TEXT[eb-1])==1)
        if not valid(start) or dash and (not end or not valid(end) or end<start):
            MISSED[seg]+=1;continue
        if start==verse and not end:
            STATS['self_links_skipped']+=1;continue
        output.append(refstr(start)+(('-'+refstr(end)) if end and end!=start else ''))
    return output

def groups(markup,verse):
    parser=Lines();parser.feed(markup);parser.close();parser.flush()
    out=[];cue='';refs=[]
    def flush():
        if refs:out.append([cue or 'See also',list(dict.fromkeys(refs))])
    for line in parser.lines:
        if any(k=='outline' for k,_ in line):continue
        for kind,value in line:
            if kind=='ref':
                refs.extend(parse_refs(value,verse))
            elif kind=='cue':
                value=re.sub(r'[\s\x7f-\x9f]+',' ',value).strip()
                if not value:continue
                flush();cue=value.rstrip('.').strip();refs=[]
    flush()
    return out

def write(file,value):
    raw=json.dumps(value,ensure_ascii=False,separators=(',',':')).encode()
    if file.endswith('.gz'):raw=gzip.compress(raw,mtime=0)
    (OUT/file).write_bytes(raw)
    return {'path':file,'size':len(raw),'sha256':sha(raw)}

def main(path):
    OUT.mkdir(parents=True,exist_ok=True)
    books={b:{} for b in range(1,67)}
    for verse,markup in records(path):
        STATS['source_verses']+=1
        if not markup.strip():continue
        g=groups(markup,verse)
        if not g:continue
        b,c,v=verse
        books[b][f'{c}.{v}']=g
        STATS['linked_verses']+=1
        STATS['phrase_groups']+=len(g)
        STATS['destination_links']+=sum(len(r) for _,r in g)
    # Stable 6-book packs match the lazy-loading rule in the reader.
    packs=[list(range(i,min(i+6,67))) for i in range(1,67,6)]
    mapping={};files=[]
    for i,members in enumerate(packs,1):
        filename=f'pack-{i:02}.json.gz'
        files.append(write(filename,{b:books[b] for b in members}))
        mapping.update({b:filename for b in members})
    STATS['unlinked_segments']=sum(MISSED.values())
    print(STATS,'examples:',MISSED.most_common(25))
    write('manifest.json',{'work':'Treasury of Scripture Knowledge','module':'CrossWire SWORD TSK 1.4',
      'license':'Public domain','source':'https://crosswire.org/sword/modules/ModInfo.jsp?modName=TSK',
      'source_zip':'https://crosswire.org/ftpmirror/pub/sword/packages/rawzip/TSK.zip','source_zip_sha256':ZIP,
      'stats':STATS,'books':mapping,'files':files})
    return books

if __name__=='__main__':main(Path(sys.argv[1]))
