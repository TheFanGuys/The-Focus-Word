"""Add original editorial drafts for high-frequency names absent from TIPNR's exact-name index.

Titles and summaries are source-linked; the user reviews each draft in the app.
"""
import json, re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
path=root/'reference/entries.json'
entries=[entry for entry in json.loads(path.read_text()) if not entry['id'].startswith('expl-')]
books=json.loads((root/'data/books.json').read_text())
terms={
'Abraham':('Person','Abraham was called by God to leave his homeland. Genesis presents him as the ancestor of Israel through Isaac and describes God’s covenant promises to him.','Genesis 12–25 follows his journey, the promises of land and descendants, his relationship with Sarah and Hagar, and the birth of Isaac. Paul later discusses Abraham as an example of faith.',['1.12.1','1.15.6','1.17.1','1.21.3','45.4.3']),
'Jerusalem':('Place','Jerusalem is the city associated with David’s kingship, the temple, and many of the final events of Jesus’ earthly life. It remains a living modern city.','David captured the city and made it his capital. Solomon built the first temple there. The city was destroyed by Babylon in the sixth century BC and later rebuilt; the Gospels locate Jesus’ final week and crucifixion in Jerusalem. Biblical uses may refer to the city, its inhabitants, or a theological image.',['10.5.6','11.6.1','12.25.9','42.19.41','44.2.5']),
'Bethlehem':('Place','Bethlehem is a town in Judah associated with David’s family and named as the birthplace of Jesus in Matthew and Luke.','Ruth’s story is set in Bethlehem. David is linked to the town through Jesse. Micah speaks of a ruler from Bethlehem, and Matthew applies the text to Jesus. Distinguish Bethlehem in Judah from another place of that name mentioned elsewhere.',['8.1.1','9.16.1','33.5.2','40.2.1','42.2.4']),
'Egypt':('Place','Egypt is the country south and west of Canaan where the family of Jacob settled and from which the Exodus story says God brought Israel.','Genesis recounts Joseph’s rise in Egypt and the migration of Jacob’s household. Exodus begins with Israel’s enslavement and tells of Moses leading the people out. Egypt also appears in later prophetic writings and the account of Jesus’ childhood.',['1.46.1','2.1.8','2.12.31','40.2.13']),
'Israel':('Name or title','Israel can mean Jacob, his descendants, the people or kingdom associated with them, or, in some contexts, the land. Check the sentence before choosing a meaning.','Genesis gives Jacob the name Israel. Exodus uses it for his descendants. After Solomon’s reign, the northern kingdom is often called Israel in distinction from Judah. New Testament writers also use the name in discussions of God’s people.',['1.32.28','2.1.1','11.12.20','45.9.6']),
'Nazareth':('Place','Nazareth is a town in Galilee where Jesus grew up; the Gospels call him Jesus of Nazareth.','Luke places the announcement to Mary in Nazareth. Matthew says Jesus’ family settled there after returning from Egypt. The Gospels associate Nazareth with Jesus’ upbringing and his public identity.',['40.2.23','42.1.26','42.4.16']),
'Galilee':('Place','Galilee is the northern region of the land where much of Jesus’ public ministry takes place in the Gospels.','The Gospels describe Jesus teaching in Galilean towns and around the Sea of Galilee. The region is broader than a single town or lake; individual place identifications should be checked separately.',['40.4.12','40.4.23','41.1.14']),
'Jordan':('Place','The Jordan is a river flowing through the region east of the central hill country toward the Dead Sea. Biblical narratives associate it with Israel’s entry into the land and John’s baptisms.','Joshua describes Israel crossing the Jordan. The Gospels place John the Baptist’s activity in or near the Jordan and report Jesus’ baptism there. Exact baptism locations remain debated.',['6.3.14','40.3.5','41.1.9']),
'Christ':('Name or title','Christ is a title for Jesus meaning the anointed one, corresponding to Messiah. It is not his family name.','The New Testament identifies Jesus as the Christ and connects that claim to Israel’s hopes and God’s saving work. Read each use in context: sometimes it appears in a confession, sometimes as part of a customary designation for Jesus.',['40.16.16','43.1.41','44.2.36']),
'Messiah':('Name or title','Messiah means anointed one. The New Testament uses the term to identify Jesus as the promised Christ.','John 1:41 explicitly connects Messiah and Christ in translation. Jewish hopes regarding an anointed king were not all identical; the Gospels describe how Jesus’ followers came to understand the title through his life, death, and resurrection.',['43.1.41','43.4.25']),
'Holy Ghost':('Name or title','Holy Ghost is the KJV’s name for the Holy Spirit. In the New Testament, the Spirit is associated with God’s presence, guidance, and power.','The Gospels describe the Spirit’s role in Jesus’ ministry. Acts recounts the Spirit coming upon Jesus’ followers at Pentecost. “Ghost” here is older English for spirit, not a claim about a haunting or a deceased person.',['40.3.11','43.14.26','44.2.4']),
'Pharaoh':('Name or title','Pharaoh is a title for an Egyptian ruler, not the personal name of one man. Different biblical passages can refer to different pharaohs.','Exodus does not give the personal name of the ruler confronted by Moses. Genesis speaks of a pharaoh in Joseph’s story, and later histories refer to other Egyptian kings. Do not merge them into one person.',['1.41.1','2.5.1','12.23.29']),
'Samaritan':('Name or title','A Samaritan is a person associated with Samaria and its religious community. In the Gospels, encounters with Samaritans expose tensions and challenge expectations.','John 4 recounts Jesus speaking with a Samaritan woman; Luke 10 tells the parable commonly called the Good Samaritan. The narratives should not be reduced to a simple modern ethnic label.',['42.10.33','43.4.9']),
'propitiation':('KJV wording','In passages about Jesus, propitiation describes his saving work in relation to sin and God. Translators and Christian traditions differ on how best to explain its full force.','Romans 3:25 and 1 John 2:2 are key passages. Some explanations emphasize the turning away of wrath; others emphasize atonement or expiation. Read the surrounding argument rather than importing one technical definition everywhere.',['45.3.25','62.2.2','62.4.10']),
'publican':('KJV wording','A publican in the Gospels is a tax collector, often viewed with suspicion by others in the story.','Matthew is called from a tax booth; Jesus’ parable contrasts a Pharisee and a publican at prayer. The word does not mean the modern owner of a pub.',['40.9.9','42.18.10']),
'mammon':('KJV wording','Mammon means wealth or riches in Jesus’ teaching. The point is the competing loyalty wealth can demand.','In the Sermon on the Mount, Jesus says one cannot serve God and mammon. Luke also uses the expression in teaching about the use of money.',['40.6.24','42.16.9']),
'charity':('KJV wording','Charity often means love in KJV New Testament passages, especially the love described in 1 Corinthians 13.','Modern English often limits charity to donations. In 1 Corinthians 13, Paul describes an enduring way of relating to other people, broader than giving money.',['46.13.1','46.13.4','46.13.13']),
'grace':('KJV wording','Grace in many biblical passages concerns God’s favor and gift. Its meaning in a sentence depends on who gives it and what the passage describes.','Ephesians 2:8–9 connects salvation by grace with faith and God’s gift. John 1:17 contrasts grace and truth through Jesus Christ with the law given by Moses.',['43.1.17','49.2.8']),
'covenant':('KJV wording','A covenant is a binding relationship or agreement. The Bible describes distinct covenants, so the parties and promises matter.','Genesis 9 describes God’s covenant with Noah; Genesis 17 speaks to Abraham; Exodus 24 concerns Israel at Sinai; Luke 22 speaks of the new testament or covenant in Jesus’ blood.',['1.9.9','1.17.7','2.24.8','42.22.20']),
'justification':('KJV wording','Justification refers to being declared or regarded as righteous in biblical discussions of faith, law, and God’s judgment.','Romans and Galatians develop Paul’s arguments about justification. Christian traditions differ in how they explain its relationship to sanctification, faith, and works; do not settle that debate from a single isolated verse.',['45.4.25','45.5.16'])
}
for title,(category,summary,detail,highlights) in terms.items():
 import re
 pattern=re.compile(r'(?<!\w)'+re.escape(title)+r'(?!\w)',re.I)
 refs=[]
 for b,book in enumerate(books,1):
  chapters=json.loads((root/'data'/book['file']).read_text())
  for c,chapter in enumerate(chapters,1):
   for v,text in enumerate(chapter,1):
    if pattern.search(text):refs.append(f'{b}.{c}.{v}')
 if not refs:continue
 # Build a full verse-to-entry link set. Distinct identities with the same surface
 # name must still be resolved by the catalog's ambiguity UI.
 evidence=[{'ref':ref} for ref in highlights if ref in refs]
 entries.append({'id':'expl-'+re.sub('[^a-z0-9]+','-',title.lower()).strip('-'),'title':title,'category':category,
                 'allVerses':True,'refs':refs[:12],'summary':summary,'detail':detail,'evidence':evidence,
                 'status':'Editorial draft · owner review pending','source':'Original editorial draft based on the cited KJV passages; owner review pending'})
path.write_text(json.dumps(entries,ensure_ascii=False,separators=(',',':'))+'\n')
print('added',len(terms),'foundations; total',len(entries))
