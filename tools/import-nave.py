"""Rebuild Nave data from CrossWire's pinned public domain Nave 3.0 ZIP.

Usage: python3 tools/import-nave.py /path/to/Nave.zip
"""
import gzip, hashlib, json, re, struct, sys, zipfile, zlib
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'data/nave'
ZIP_SHA = '52d9b7cde04c2abb5187ae804bcb97d93c7344a1358539f50ebc178ac0c945f0'
SOURCE = 'https://crosswire.org/sword/modules/ModInfo.jsp?modName=Nave'
DOWNLOAD = 'https://crosswire.org/ftpmirror/pub/sword/packages/rawzip/Nave.zip'
OSIS = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split()
BOOK = {k:i+1 for i,k in enumerate(OSIS)}
READER = [json.loads((ROOT / 'data' / meta['file']).read_text()) for meta in json.loads((ROOT / 'data/books.json').read_text())]
STATS = Counter()
assert len(READER) == len(OSIS) == 66

def sha(data):
    return hashlib.sha256(data).hexdigest()

def extract(filename):
    assert sha(filename.read_bytes()) == ZIP_SHA, 'Unexpected ZIP; verify the edition before importing'
    p = 'modules/lexdict/zld/nave/dict.'
    with zipfile.ZipFile(filename) as z:
        conf = z.read('mods.d/nave.conf').decode()
        for line in ('Version=3.0','DistributionLicense=Public Domain','SourceType=TEI','Encoding=UTF-8'):
            assert line in conf.splitlines(), line
        i,d,x,b = (z.read(p+f) for f in ('idx','dat','zdx','zdt'))
    blocks = []
    for off,size in struct.iter_unpack('<II',x):
        assert size > 0 and off + size <= len(b)
        blocks.append(zlib.decompress(b[off:off+size]))
    for off,size in struct.iter_unpack('<II',i):
        assert size > 0 and off+size <= len(d)
        key,pointer = d[off:off+size].split(b'\n',1)
        bn,entry = struct.unpack('<II',pointer)
        block = blocks[bn]
        count, = struct.unpack_from('<I',block)
        assert entry < count
        off,size = struct.unpack_from('<II',block,4+8*entry)
        assert off >= 4+8*count and off+size <= len(block) and block[off+size-1] == 0
        yield key.decode().strip(),block[off:off+size-1].decode()

class Rows(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows, self.line, self.ref, self.kind = [], [], None, 0
        self.title = ''
    def flush(self, kind=0):
        if any(t[0] != 's' or t[1].strip() for t in self.line):
            self.rows.append((self.kind,self.line))
        self.line, self.kind = [], kind
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'entryfree':
            self.title = a.get('n','')
        if tag in ('lb','item','list'):
            self.flush({'lb':1,'item':2,'list':0}[tag])
        if tag == 'ref':
            self.ref = (a.get('osisref',''), a.get('target',''),[])
    def handle_endtag(self, tag):
        if tag in ('item','list'):
            self.flush()
        if tag == 'ref' and self.ref is not None:
            iso,target,parts = self.ref
            self.line.append(('r',''.join(parts),iso,target))
            self.ref = None
    def handle_data(self, data):
        data = re.sub(r'\s+',' ',data)
        if self.ref is not None:
            self.ref[2].append(data)
        else:
            self.line.append(('s',data))

def point(value):
    m = re.fullmatch(r'([1-3]?[A-Za-z]+)\.(\d+)(?:\.(\d+))?',value)
    if not m or m[1] not in BOOK:
        return None
    return (BOOK[m[1]],int(m[2]),int(m[3] or 0))

def valid(p):
    return p and 1 <= p[1] <= len(READER[p[0]-1]) and 0 <= p[2] <= len(READER[p[0]-1][p[1]-1])

def resolve(iso,label,suffix=''):
    a,sep,b = iso.partition('-')
    start, end = point(a),point(b) if sep else None
    if not start:
        return None
    # CrossWire splits some visible citations (e.g. “Phm 1:10-18”)
    # after the chapter token. The visible suffix includes the true verse.
    if suffix:
        if not re.fullmatch(r'(?:(?:[1-3]\s*)?[a-zA-Z]+\.?\s*)?\d+',label.strip()) or sep:
            return None
        m = re.fullmatch(r':(\d+)(?:-(\d+))?',suffix)
        if not m:
            return None
        start = (*start[:2],int(m[1]))
        end = (*start[:2],int(m[2])) if m[2] else None
    elif sep and not end:
        return None
    if not valid(start) or (end is not None and (not valid(end) or start > end)):
        return None
    if re.search(r'\d:0+\b',label+suffix):
        return None
    return start,end

def emit(lines,keys):
    final = []
    for kind,line in lines:
        out=[]
        for i,t in enumerate(line):
            label=t[1]
            if t[0]=='s':
                out.append(label); continue
            iso,target=t[2:]
            if iso:
                suffix=''
                if i+1 < len(line) and line[i+1][0] == 's':
                    nexttext=line[i+1][1]
                    m=re.match(r'^(:\d+(?:-\d+)?)',nexttext)
                    if m: suffix=m[1];line[i+1]=('s',nexttext[len(suffix):])
                dest=resolve(iso,label,suffix)
                label+=suffix
                if dest:
                    start,end=dest
                    out.append([*start,label]+([list(end)] if end else []))
                    STATS['reader_links']+=1
                else:
                    out.append(label)
                    STATS['references_kept_as_text']+=1
            elif target.lower().startswith('nave:') and target[5:].strip().upper() in keys:
                out.append(['t',keys[target[5:].strip().upper()],label]);STATS['topic_links']+=1
            else:
                out.append(label);STATS['unresolved_topic_labels']+=1
        # Remove the typesetter's repeated arrow; render the hierarchy visually.
        if out and isinstance(out[0],str):
            out[0]=re.sub(r'^\s*→\s*','',out[0]).lstrip()
        if out and isinstance(out[-1],str): out[-1]=out[-1].rstrip()
        if any(out):
            final.append([kind,out])
    return final

def write(name,value):
    raw=json.dumps(value,ensure_ascii=False,separators=(',',':')).encode()
    if name.endswith('.gz'): raw=gzip.compress(raw,mtime=0)
    (DEST/name).write_bytes(raw)
    return {'path':name,'bytes':len(raw),'sha256':sha(raw)}

def start(path):
    DEST.mkdir(parents=True,exist_ok=True)
    entries=[]; keys={}
    for id,(k,text) in enumerate(extract(path),1):
        parser=Rows()
        parser.feed(text);parser.close();parser.flush()
        title=parser.title or k
        if title.isupper():
            title=re.sub(r"(?<=[a-z])'S\b","'s",title.title())
            title=re.sub(r"(?i)(?<=\s)(?:of|the|and|for|in|to|a|an|by|with|from|on)(?=\s)",lambda m:m[0].lower(),title)
        keys.setdefault(k.upper(),id); entries.append((id,title,parser.rows))
    idx,pack,files,size,num=[],{},[],0,1
    for id,title,lines in entries:
        article=emit(lines,keys)
        if not article:
            STATS['empty_topics']+=1
            # Keep the upstream identity navigable rather than silently mapping it elsewhere.
        weight=len(json.dumps(article,ensure_ascii=False).encode())
        if pack and size+weight>1350000:
            files.append(write(f'pack-{num:02}.json.gz',pack));num+=1;pack={};size=0
        pack[id]=article;size+=weight;idx.append([id,title,num])
    if pack: files.append(write(f'pack-{num:02}.json.gz',pack))
    files.append(write('index.json.gz',idx))
    manifest={'work':"Orville J. Nave, Nave’s Topical Bible",'source':SOURCE,'source_zip':DOWNLOAD,'source_zip_sha256':ZIP_SHA,
              'module_version':'3.0','license':'Public domain (CrossWire module metadata)','topics':len(idx),'stats':STATS,'files':files}
    write('manifest.json',manifest)
    print(json.dumps({'topics':len(idx),'stats':STATS,'packs':num}))

if __name__=='__main__':
    start(Path(sys.argv[1]))
