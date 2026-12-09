"""Build a compact, on-demand index from the existing KJV audio alignments.

This is structural validation and a low-confidence filter, not an acoustic
review. Only explicitly checked data may leave the estimated category.
"""
from collections import Counter
import hashlib, json, math
from pathlib import Path

root=Path(__file__).resolve().parents[1]
out=root/'data/audio-verse-starts'
out.mkdir(parents=True,exist_ok=True)
def read(p):return json.loads((root/p).read_text())
def write(p,value):
    raw=(json.dumps(value,separators=(',',':'),ensure_ascii=False)+'\n').encode()
    (out/p).write_bytes(raw)
    return {'file':p,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}
def finite(x):return type(x) in (int,float) and math.isfinite(x)

inv={s['section']:s for s in read('audio/source-inventory.json')['sections']}
summary=Counter();kept={};excluded=[]
threshold=.80
for book in range(1,67):
    text=read(f'data/{book:02}.json')
    timing=read(f'data/audio-timing/{book:02}.json')['chapters']
    active={};kept[book]=active
    for number,verses in enumerate(text,1):
        total=len(verses);summary['total_chapters']+=1;summary['total_verses']+=total
        ch=timing.get(str(number),{});section=inv.get(ch.get('section'));rows=ch.get('verses',[])
        review=ch.get('review') or {}
        def flag(reason,vs=None):
            excluded.append({'book':book,'chapter':number,'reason':reason,'verses':vs or list(range(1,total+1)),'original_word_match':ch.get('match')})
        if not section or (section['book'],section['file'])!=(book,ch.get('file')) or not section['chapterStart']<=number<=section['chapterEnd']:
            flag('recording_not_matched');continue
        if len(rows)!=total:
            flag('verse_count_mismatch');continue
        checked=bool(review.get('status')=='verified' and review.get('sourceSha1')==section['sha1'] and review.get('verseStartsVerified')==total and review.get('chapterEndVerified') and finite(ch.get('end')))
        if not checked and (not finite(ch.get('match')) or ch['match']<threshold):
            flag('low_alignment_match');continue
        ends=ch.get('end') if checked else section['durationSec']
        neighbor=timing.get(str(number+1),{})
        if not checked and neighbor.get('section')==section['section'] and finite(neighbor.get('match')) and neighbor['match']>=threshold and finite(neighbor.get('start')):
            ends=min(ends,neighbor['start'])
        starts=[row[0] if row else None for row in rows]
        if not finite(ch.get('start')) or starts[0]!=ch['start'] or not 0<=ch['start']<ends<=section['durationSec']:
            flag('invalid_chapter_range');continue
        candidates=[round(t*1000) if finite(t) and ch['start']<=t<ends else None for t in starts]
        collisions=set();seen=None
        for i,t in enumerate(candidates):
            if t is None:continue
            if seen is not None and t<=seen[0]:
                collisions.update((i,seen[1]))
            else:seen=(t,i)
        for i in collisions:candidates[i]=None
        blocked=[i for i,t in enumerate(candidates,1) if t is None]
        if checked and blocked:
            raise RuntimeError(f'Cannot publish incomplete reviewed chapter: {book}.{number}')
        if blocked:flag('ambiguous_or_unusable_verse_start',blocked)
        available=total-len(blocked)
        if available:
            active[number]=[section['section'],section['sha1'],int(checked),candidates]
            summary['available_chapters']+=1;summary['available_verses']+=available
            summary['checked_verses' if checked else 'estimated_verses']+=available
    if active:summary['available_books']+=1

files=[write(f'pack-{ix:02}.json',{b:kept[b] for b in range(first,min(67,first+6))})
       for ix,first in enumerate(range(1,67,6),1)]
summary['excluded_verses']=summary['total_verses']-summary['available_verses']
assert sum(len(x['verses']) for x in excluded)==summary['excluded_verses']
assert summary['checked_verses']==36 and summary['total_chapters']==1189 and summary['total_verses']==31102
write('manifest.json',{'source':'Bundled KJV LibriVox section inventory and data/audio-timing','minimum_estimated_chapter_word_match':threshold,
                       'summary':dict(summary),'excluded':excluded,'files':files})
print(json.dumps(dict(summary),indent=2))
print('Review queue:',[(r['book'],r['chapter'],r['reason'],len(r['verses'])) for r in excluded])
