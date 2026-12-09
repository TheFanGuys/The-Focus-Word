"""Apply the site owner's complete Quick review for John 3.

Usage: python tools/apply-john3-audio-review.py path/to/timing-export.json
Validation is fail-closed. The raw personal export is not a repository asset.
"""
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
load = lambda name: json.loads((root / name).read_text())
source = load('audio/source-inventory.json')
raw = json.loads(Path(sys.argv[1]).read_text())
target = root / 'data/audio-timing/43.json'
timings = json.loads(target.read_text())
chapter = timings['chapters']['3']
scripture = load('data/43.json')[2]
assert len(scripture) == len(chapter['verses']) == 36
assert raw['schema'] == 'scripture-atlas-audio-timing-drafts-v1'
assert raw['sourceId'] == 'librivox-armenta-kjv-original-128k'
recording = next(s for s in source['sections'] if s['section'] == 99)
assert recording['book'] == 43 and recording['chapterStart'] <= 3 <= recording['chapterEnd']
reviewed = raw['verses']['099']
assert reviewed['file'] == recording['file'] == chapter['file']
assert reviewed['sha1'] == recording['sha1'] == '9832ab0e961f8a51f0012ac66993caae93206ce5'
assert chapter['section'] == 99
rows = reviewed['verses']
keys = [f'43.3.{i}' for i in range(1,37)]
assert set(rows) == set(keys), 'Need all 36 verses and only the expected verses'
prev = -1
for i,key in enumerate(keys):
    row = rows[key]
    start = row['startMs']
    assert row['status'] == 'reviewed-suggestion' and row['reviewSource'].startswith('quick-review')
    assert row['reviewedAt'] and type(start) is int and start > prev
    if i < 35:
        assert start == row['suggestedMs'] + row['adjustMs']
        assert row['suggestedMs'] == round(chapter['verses'][i][0]*1000) or start == round(chapter['verses'][i][0]*1000)
        assert row['endMs'] == rows[keys[i+1]]['startMs'] and row['endBasis'] == 'next-start'
    else:
        # Recorder saves the final chapter-end review over the last row's
        # suggestion metadata while retaining its already approved start.
        assert start == round(chapter['verses'][i][0]*1000)
        assert row['endMs'] == row['suggestedMs'] + row['adjustMs']
    prev = start
    chapter['verses'][i][0] = start / 1000
last = rows[keys[-1]]
assert last['endBasis'] == 'reviewed' and type(last['endMs']) is int
assert prev < last['endMs'] < recording['durationSec']*1000
assert last['endMs'] < timings['chapters']['4']['start']*1000
chapter['start'] = rows[keys[0]]['startMs']/1000
chapter['end'] = last['endMs']/1000
chapter['review'] = {
    'status':'verified', 'sourceSha1':recording['sha1'],
    'verifiedBy':'Site owner, Quick review listening export',
    'reviewedOn':raw['exportedAt'][:10],
    'verseStartsVerified':36, 'chapterEndVerified':True, 'wordStartsVerified':False
}
target.write_text(json.dumps(timings, ensure_ascii=False, separators=(',',':'))+'\n')
print(f'Validated John 3:1–36, chapter ends at {chapter["end"]:.2f}s. Exact words stay unreviewed.')
