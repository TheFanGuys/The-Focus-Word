"""Build credited reading editions and STEP gloss lookups from pinned upstream copies."""
import collections, gzip, json, pathlib, re, subprocess, sys, xml.etree.ElementTree as ET
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=ROOT/'data'/'languages'
HEB="Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal".split()
GRC="Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split()
ns={'o':'http://www.bibletechnologies.net/2003/OSIS/namespace'}
def commit(path): return subprocess.check_output(['git','-C',str(path),'rev-parse','HEAD'],text=True).strip()
def save(name,data):
    raw=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode('utf8')
    (OUT/(name+'.json.gz')).write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
def ids(lemma):
    out=[]
    # OSHB numeric lexemes map to the base Strong number. The exact OSHB tag
    # is preserved for display, and no STEP disambiguated sense is inferred.
    for token in lemma.split('/'):
        m=re.fullmatch(r'(\d{1,5})(?:\s*[a-zA-Z])?',token.strip())
        if m:out.append('H'+m[1].zfill(4))
    return list(dict.fromkeys(out))
def hebrew(path):
    output={}
    for verse in ET.parse(path).getroot().findall('.//o:verse',ns):
        code,c,v=verse.attrib['osisID'].split('.')
        assert v not in output.setdefault(c,{})
        tokens=[]
        for el in verse:
            tag=el.tag.split('}')[-1]
            if tag=='w':
                surface=''.join(el.itertext()).replace('/','')
                if surface:tokens.append([surface,el.get('lemma',''),el.get('morph','')])
            elif tag=='seg':
                mark=''.join(el.itertext())
                if mark:tokens.append(mark)
        assert tokens,(path,c,v)
        output[c][v]=tokens
    return output
def greek(path):
    output={}
    for line in path.read_text(encoding='utf-8-sig').splitlines():
        if '\t' not in line:continue
        key,content=line.split('\t',1)
        match=re.search(r'(\d+):(\d+[a-z]?)$',key)
        assert match,(path,key)
        c,v=match.groups(); assert v not in output.setdefault(c,{})
        output[c][v]=content.strip()
    assert output,path
    return output
def lexicon(path,letter):
    groups=collections.defaultdict(list)
    for line in path.read_text(encoding='utf-8-sig').splitlines():
        f=line.split('\t')
        if not f or not re.fullmatch(letter+r'\d{4,5}[a-zA-Z]?',f[0]):continue
        assert len(f)>=7
        number,dist,unified,word,translit,morph,gloss=f[:7]
        # Only the five index/gloss fields. The separate full Meaning column
        # (including TBESH third-party material) is not distributed.
        if not word or not gloss:continue
        key=re.match(letter+r'\d{4,5}[a-zA-Z]?',dist)
        row=[key[0] if key else number,word,translit,morph,gloss]
        if row not in groups[number]:groups[number].append(row)
    assert len(groups)>4000
    return groups
def main(he,gr,step):
    OUT.mkdir(parents=True,exist_ok=True)
    heb=[hebrew(he/'wlc'/f'{code}.xml') for code in HEB]
    grc=[greek(gr/'data'/'sblgnt'/'text'/f'{code}.txt') for code in GRC]
    entries={}
    for prefix,texts in [('he',heb),('gr',grc)]:
        for start in range(0,len(texts),5):
            save(f'{prefix}-{start//5+1:02}',texts[start:start+5])
    for letter,stem in [('H','TBESH'),('G','TBESG')]:
        source,=list((step/'Lexicons').glob(stem+'*.txt'))
        result=lexicon(source,letter);save('lex-'+letter.lower(),result)
        entries[letter]=sum(map(len,result.values()))
    manifest={'sources':{'hebrew':{'repo':'https://github.com/openscriptures/morphhb','commit':commit(he),'edition':'OSHB v2.2, native Masoretic numbering'},'greek':{'repo':'https://github.com/Faithlife/SBLGNT','commit':commit(gr),'edition':'SBL Greek New Testament, publisher main text; native numbering'},'step':{'repo':'https://github.com/STEPBible/STEPBible-Data','commit':commit(step),'edition':'TBESH and TBESG; gloss, spelling, transliteration and grammar code; no longer definition field'}},
      'books':{'H':HEB,'G':GRC},'verses':{'H':sum(len(c) for b in heb for c in b.values()),'G':sum(len(c) for b in grc for c in b.values())},'lexiconEntries':entries}
    (OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(manifest,ensure_ascii=False,indent=2))
if __name__=='__main__':main(*map(pathlib.Path,sys.argv[1:]))
