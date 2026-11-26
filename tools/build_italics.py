"""Build data/italics.json: KJV supplied-word (italic) ranges aligned to the bundled, collated verses.

Source: https://raw.githubusercontent.com/seven1m/open-bibles/master/eng-kjv.osis.xml
(eBible.org KJV via Haiola OSIS, 2013; public domain outside the UK). SHA-256 eeeae647fc28360ce47f9c0d5cc3b397b7fdd9913fe53dc9f44eb6deee50e253
Only <transChange type="added"> spans whose words match the bundled verse exactly are kept;
the bundled KJV wording is never changed.
Run: python tools/build_italics.py path/to/eng-kjv.osis.xml .
"""
import re,json,sys,difflib,html
osis_path,root=sys.argv[1],sys.argv[2]
s=open(osis_path,encoding='utf-8').read()
books=json.load(open(f'{root}/data/books.json'))
# OSIS book order -> 1..66
order=[]
APOC={'Tob','Jdt','EsthGr','Wis','Sir','Bar','EpJer','PrAzar','Sus','Bel','1Macc','2Macc','1Esd','PrMan','2Esd'}
for m in re.finditer(r'<div type="book" osisID="([^"]+)"',s):
    if m.group(1) not in APOC: order.append(m.group(1))
assert len(order)==66, len(order)
bnum={o:i+1 for i,o in enumerate(order)}
verses={}
for m in re.finditer(r'<verse osisID="([^"]+)" sID="([^"]+)"[^>]*/>(.*?)<verse eID="\2"\s*/>',s,re.S):
    oid,body=m.group(1),m.group(3)
    bk,c,v=oid.split('.')
    if bk not in bnum: continue
    # build plain text + italic spans
    body=re.sub(r'<note\b.*?</note>','',body,flags=re.S)
    out='';spans=[];pos=0
    for tok in re.split(r'(<transChange type="added">|</transChange>|<[^>]+>)',body):
        if tok=='<transChange type="added">': start=len(out); continue
        if tok=='</transChange>': spans.append([start,len(out)]); continue
        if tok.startswith('<'): continue
        out+=html.unescape(tok)
    verses[f'{bnum[bk]}.{c}.{v}']=(out,spans)
def norm(text,spans):
    # collapse whitespace, remapping offsets
    res='';mp=[]
    prev_space=True
    for i,ch in enumerate(text):
        if ch.isspace():
            if prev_space: mp.append(len(res)); continue
            res+=' ';prev_space=True;mp.append(len(res)-1);continue
        mp.append(len(res));res+=ch;prev_space=False
    mp.append(len(res))
    lead=0
    ns=[[mp[a],mp[b]] for a,b in spans]
    r2=res.rstrip(); 
    return r2,[[a,min(b,len(r2))] for a,b in ns]
it={};kept=dropped=0;cache={}
for key,(text,spans) in verses.items():
    if not spans: continue
    b,c,v=map(int,key.split('.'))
    if b not in cache: cache[b]=json.load(open(f'{root}/data/{b:02d}.json'))
    try: target=cache[b][c-1][v-1]
    except IndexError: dropped+=len(spans); continue
    src,ns=norm(text,spans)
    good=[]
    if src==target:
        cand=ns
        mapping=None
    else:
        sm=difflib.SequenceMatcher(None,src,target,autojunk=False)
        def mp(i):
            for tag,i1,i2,j1,j2 in sm.get_opcodes():
                if tag=='equal' and i1<=i<=i2: return j1+(i-i1)
            return None
        cand=[]
        for a,bb in ns:
            ma,mb=mp(a),mp(bb)
            if ma is not None and mb is not None: cand.append([ma,mb])
            else: dropped+=1
    for a,bb in cand:
        # trim spaces inside span
        while a<bb and target[a]==' ': a+=1
        while bb>a and target[bb-1]==' ': bb-=1
        seg=src[[x for x in ns][0][0]:0] if False else None
        if a<bb: good.append([a,bb]); kept+=1
        else: dropped+=1
    # verify each kept span's text equals the italic text in source
    srcwords=[src[x:y].strip() for x,y in ns]
    ok=[g for g in good if target[g[0]:g[1]] in srcwords]
    dropped+=len(good)-len(ok); kept-=len(good)-len(ok)
    if ok: it[key]=ok
print('osis verses',len(verses),'spans kept',kept,'dropped',dropped,'verses with italics',len(it))
json.dump(it,open(f'{root}/data/italics.json','w'),separators=(',',':'))
for k in ['1.1.2','1.1.4','1.2.21','43.1.1','19.23.4']:
    if k in it:
        b,c,v=map(int,k.split('.')); t=cache.get(b) or json.load(open(f'{root}/data/{b:02d}.json')); t=t[c-1][v-1]
        print(k, ' | '.join(t[a:z] for a,z in it[k]))
