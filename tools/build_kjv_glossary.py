"""Original short definitions for recurring KJV English; independent editorial review pending."""
import json,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
terms={
'afore':'before','anon':'at once or soon','asswaged':'subsided or became less severe','begat':'became the father of','beseech':'earnestly ask','betwixt':'between','bruit':'report or news spread abroad','chide':'argue or rebuke','concupiscence':'strong desire, often desire condemned in context','conversation':'conduct or way of life in many KJV passages','countenance':'face, facial expression, or favor depending on context','despitefully':'spitefully or with deliberate contempt','divers':'various or several','draught':'a drain or privy in its New Testament setting','durst':'dared','ensample':'example','entreat':'ask earnestly or treat in a stated way, depending on context','fain':'gladly, eagerly, or wishing to','feigned':'pretended or not sincere','froward':'contrary, stubborn, or perverse','gainsay':'contradict or speak against','hasted':'hurried','holpen':'helped','husbandman':'farmer or cultivator','kine':'cattle, especially cows','kinsfolk':'relatives','lest':'so that something does not happen','loins':'the lower back or hips; also a figurative reference to descendants','meat':'food generally, not necessarily animal flesh','meet':'suitable or fitting when used as an adjective','nigh':'near','peradventure':'perhaps','privity':'private knowledge','quick':'living or alive in phrases such as “quick and dead”','raiment':'clothing','reins':'kidneys in older English; sometimes a figure for inner thoughts','shew':'show','shewed':'showed','smote':'struck','sojourn':'live temporarily away from one’s home','succour':'help or relief','sundry':'various','thee':'you, as the object of an action','thine':'yours; also “your” before some vowel sounds','thither':'to that place','thou':'you, as the subject of a sentence','thy':'your','twain':'two','verily':'truly','vex':'trouble or distress','wist':'knew','wot':'know','ye':'you, usually as the subject in older English','yoke':'a wooden harness for draft animals; also a figure for a burden or bond'
}
books=json.loads((root/'data/books.json').read_text());out=[]
for word,definition in terms.items():
 refs=[];pattern=re.compile(r'(?<!\w)'+re.escape(word)+r'(?!\w)',re.I)
 for b,book in enumerate(books,1):
  for c,chapter in enumerate(json.loads((root/'data'/book['file']).read_text()),1):
   for v,text in enumerate(chapter,1):
    if pattern.search(text):refs.append(f'{b}.{c}.{v}')
 if not refs:continue
 out.append({'id':'kjv-'+word,'title':word,'category':'KJV English','refs':refs[:12],'allVerses':True,'summary':f'In KJV English, “{word}” can mean {definition}. Read the surrounding sentence to check the sense in each passage.','status':'Original glossary draft · context review pending'})
(root/'reference/glossary.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(len(out),'glossary entries',sum(len(e['refs']) for e in out),'sample passages')
