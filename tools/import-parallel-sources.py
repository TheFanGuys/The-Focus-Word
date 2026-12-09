"""Build the offline BSB comparison and related-passage files from publisher downloads."""
import collections, hashlib, json, pathlib, re, sys, zipfile
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=ROOT/'data'/'parallel'
BOOKS=json.loads((ROOT/'data/books.json').read_text())
USFM="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split()
OSIS="Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split()
SIDES=dict(zip(OSIS,range(1,67)))
TOP=8
EXCLUDED_PARA={'h','toc1','toc2','toc3','mt1','mt2','mt3','mt4','s','s1','s2','s3','s4','r','d','sp','rem','cl','cp','ms','ms1','ms2','sr','mr','qa','lit','cd','sd','sd1','sd2','ip','imt','imt1','imt2','is','is1','iot','io1'}
def read_bsb(z,code):
    chapters={}
    chapter=key=None
    pieces=[]
    def flush():
        if chapter and key:
            # Fragments surrounding inline formatting must not acquire extra spaces.
            value=re.sub(r'\s+',' ', ''.join(pieces)).strip()
            assert value and key not in chapters[chapter], (code,chapter,key,value)
            chapters[chapter][key]=value
        pieces.clear()
    def walk(node):
        nonlocal chapter,key
        if isinstance(node,str):
            if key: pieces.append(node)
            return
        typ, marker=node.get('type'),node.get('marker')
        if typ in ('book','note','ref') or marker in EXCLUDED_PARA: return
        if typ=='chapter':
            flush();chapter=str(int(node['number']));key=None;chapters[chapter]={}
        elif typ=='verse':
            flush();key=node['number']
        else:
            if typ=='para' and pieces: pieces.append(' ')
            for c in node.get('content',[]):walk(c)
    walk(json.loads(z.read(code+'.usj')));flush()
    return chapters
def reference(s):
    b,c,v=s.split('.');return SIDES[b],int(c),int(v)
def dump(name,payload):
    (OUT/name).write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n')
def main(bsb,refs):
    OUT.mkdir(parents=True,exist_ok=True)
    kjv=[json.loads((ROOT/'data'/b['file']).read_text()) for b in BOOKS]
    is_valid=lambda x: 1<=x[1]<=len(kjv[x[0]-1]) and 1<=x[2]<=len(kjv[x[0]-1][x[1]-1])
    with zipfile.ZipFile(bsb) as z: texts=[read_bsb(z,code) for code in USFM]
    for k,bt in enumerate(texts):assert len(bt)==len(kjv[k]), (USFM[k],len(bt))
    votes=collections.defaultdict(list); dropped=0
    with zipfile.ZipFile(refs) as z:
        rows=z.read('cross_references.txt').decode('utf-8-sig').splitlines()
    for row in rows[1:]:
        try:
            start,dst,score=row.split('\t'); first,*last=dst.split('-')
            origin,a,b=reference(start),reference(first),reference(last[0]) if last else None
            if b and (b[0]!=a[0] or b<a):raise ValueError("invalid range")
            if not all(is_valid(x) for x in [origin,a]+([b] if b else [])):raise ValueError("not a KJV reference")
            votes[origin].append((int(score),a,b or a))
        except (ValueError,KeyError,IndexError):dropped+=1
    kept=0
    for start in range(0,66,6):
        bundle={}
        for k in range(start,min(start+6,66)):
            b=k+1; bsb_book=texts[k]; targets={}
            for ci,ch in enumerate(kjv[k],1):
                vm={}
                for v in range(1,len(ch)+1):
                    result=[]; seen=set()
                    for score,a,z in sorted(votes.get((b,ci,v),()),key=lambda x:(-x[0],x[1],x[2])):
                        if (a,z) in seen: continue
                        seen.add((a,z)); result.append('.'.join(map(str,a))+('-'+'.'.join(map(str,z)) if z!=a else ''))
                        if len(result)==TOP: break
                    if result:vm[str(v)]=result;kept+=len(result)
                if vm:targets[str(ci)]=vm
            bundle[str(b)]={'bsb':bsb_book,'related':targets}
        dump(f'pack-{start//6+1:02}.json',bundle)
    manifest={'bsb':{'source':'https://bereanbible.com/bsb_usj.zip','edition':'Third printing (publisher USJ download)','sha256':hashlib.sha256(pathlib.Path(bsb).read_bytes()).hexdigest(),'books':len(texts),'verseLabels':sum(len(c) for b in texts for c in b.values()),'format':'Verse text only (headings, notes, layout omitted). Verse labels preserved.'},'related':{'source':'https://a.openbible.info/data/cross-references.zip','sha256':hashlib.sha256(pathlib.Path(refs).read_bytes()).hexdigest(),'header':rows[0],'rows':len(rows)-1,'skipped':dropped,'selected':kept,'policy':f'Up to {TOP} highest-voted distinct links per KJV reference. Target ranges retained; links outside the local KJV numbering excluded. No ESV quotations imported.'}}
    dump('manifest.json',manifest); print(json.dumps(manifest,indent=2))
if __name__=='__main__':main(*sys.argv[1:])
