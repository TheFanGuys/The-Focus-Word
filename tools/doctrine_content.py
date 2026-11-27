"""Doctrine articles for Scripture Atlas: broad historic Christian teaching, with differences noted.
Verse text is never typed here: refs are rendered from the bundled KJV. Creed excerpts must appear
word for word in the public-domain texts from NonlinearFruit/Creeds.json (checked by build_doctrine.py).
Traditions' positions are summarised in our own words and cited to their standard documents."""

GROUPS = ['God', 'Humanity and sin', 'Jesus Christ', 'The Holy Spirit', 'Salvation', 'The Church', 'Last things']

A = []
def art(**k): A.append(k)

art(id='god', group='God', title='One God',
    answer='There is one living and true God, who made all things and is eternal, all-powerful, holy and loving. Christians share this confession with the Old Testament: “the LORD our God is one LORD.”',
    plain='The Bible never argues that God exists; it begins with him. He is spirit, has no beginning, cannot be measured or contained, and is completely good and just. He is also personal: he speaks, hears prayer, makes promises and keeps them, and the New Testament sums up his character with “God is love.”',
    verses=['5.6.4', '23.45.5', '43.4.24', '19.90.2', '62.4.8'],
    creeds=[('nicene', 'Nicene Creed (381)', 'We believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible.'),
            ('wcf', 'Westminster Confession 2.1 (1647)', 'There is but one only living and true God, who is infinite in being and perfection')],
    questions=[('If God is one, why do Christians speak of Father, Son and Holy Ghost?', 'Christians hold that the one God exists as three persons. That is not three gods but one God, as the Trinity article explains.'),
               ('Can God be known?', 'Scripture says creation shows his power (Romans 1:20) but that he is known personally through his word and above all through Jesus Christ (John 1:18).')],
    differ=[('All traditions', 'Catholic, Orthodox and Protestant churches all confess one God, almighty Creator, as in the Nicene Creed.'),
            ('Emphasis', 'Eastern Orthodox theology stresses that God’s essence is beyond knowing while he is truly known in his energies (his actions); Western theology has more often described God through a list of attributes, as the Westminster Confession does.')],
    related=['trinity', 'creation', 'scripture'], sources=['nicene', 'wcf'])

art(id='trinity', group='God', title='The Trinity',
    answer='The one God exists eternally as three persons: the Father, the Son and the Holy Ghost. Each is fully God, and yet there is one God.',
    plain='The word “Trinity” is not in the Bible, but the teaching is drawn from it. Scripture insists there is one God, yet speaks of the Father as God, the Son as God and the Holy Ghost as God, and names all three together. The church used the word to hold these truths together without dividing God into three or blending the persons into one.',
    verses=['40.28.19', '40.3.16-17', '47.13.14', '43.14.16-17', '43.1.1'],
    creeds=[('athanasian', 'Athanasian Creed (c. 500)', 'that we worship one God in Trinity, and Trinity in Unity; neither confounding the Persons, nor dividing the Essence.'),
            ('wcf', 'Westminster Confession 2.3 (1647)', 'In the unity of the Godhead there be three persons, of one substance, power, and eternity')],
    questions=[('Is the Trinity a contradiction?', 'Not in the creeds’ terms: God is one in one sense (being) and three in another (persons). It is a mystery beyond full understanding, not a mathematical claim that one equals three.'),
               ('Where is the Trinity in the Old Testament?', 'Christians see hints, such as God speaking as “us” (Genesis 1:26) and the Spirit of God at work, but the teaching is mainly drawn from the New Testament.')],
    differ=[('The Spirit’s procession', 'Western churches (Catholic and most Protestants) say the Spirit proceeds “from the Father and the Son” (the filioque). The Eastern Orthodox reject that added phrase and confess the Spirit proceeds from the Father. This was a major cause of the split of 1054.'),
            ('Outside the creeds', 'Groups such as Jehovah’s Witnesses, Latter-day Saints and Oneness Pentecostals reject the Trinity as defined at Nicaea; historic Catholic, Orthodox and Protestant churches regard it as essential.')],
    related=['god', 'deity-of-christ', 'holy-spirit'], sources=['nicene', 'athanasian', 'wcf'])

art(id='creation', group='God', title='Creation',
    answer='God created the heavens and the earth out of nothing, by his word, and declared his creation very good. Everything that exists depends on him.',
    plain='Genesis opens with God creating by speaking. The world is not divine, not an accident and not evil; it is God’s good work, and people are placed in it to care for it. The New Testament adds that all things were made through the Son.',
    verses=['1.1.1', '1.1.31', '58.11.3', '51.1.16-17', '19.33.6'],
    creeds=[('apostles', 'Apostles’ Creed', 'I believe in God, the Father almighty, creator of heaven and earth.'),
            ('wcf', 'Westminster Confession 4.1 (1647)', 'in the beginning, to create or make of nothing the world, and all things therein, whether visible or invisible, in the space of six days, and all very good.')],
    questions=[('How old is the earth?', 'The Bible does not give a date. Christians who read Genesis 1 as six ordinary days usually hold to a young earth; others read the days as ages or as a literary framework and accept an old earth.'),
               ('Is creation still good after the fall?', 'Yes, though damaged. Paul says creation “groaneth” and waits to be set free (Romans 8:21–22).')],
    differ=[('How to read Genesis 1', 'Young-earth creation, old-earth (day-age) views, the framework view and theistic evolution are all held by Christians in different churches. All affirm that God is Creator; they differ over how and when.'),
            ('Official positions', 'The Catholic Church accepts that evolution may be compatible with faith provided God creates each human soul. Many conservative Protestant bodies leave the question open; some require a young earth.')],
    related=['god', 'humanity', 'sin'], sources=['apostles', 'wcf'])

art(id='scripture', group='God', title='The Bible as God’s word',
    answer='The Scriptures were written by human authors moved by the Holy Ghost, so that they are God’s word. They are profitable for teaching and make a person wise unto salvation through faith in Christ.',
    plain='Christians believe God speaks through the Bible. Its writers used their own languages, styles and situations, but what they wrote is “given by inspiration of God”. Jesus treated the Old Testament as God’s word, and the apostles’ writings were received by the church as Scripture alongside it.',
    verses=['55.3.15-17', '61.1.20-21', '43.10.35', '19.119.105', '23.40.8'],
    creeds=[('wcf', 'Westminster Confession 1.4 (1647)', 'dependeth not upon the testimony of any man or church, but wholly upon God (who is truth itself), the Author thereof')],
    questions=[('Who decided which books are in the Bible?', 'Christians hold that the church recognised, rather than created, the books God had given. The New Testament list was widely settled by the late 300s.'),
               ('Does inspiration mean God dictated every word?', 'Most traditions say no: God guided human authors, who wrote in their own styles.')],
    differ=[('Scripture and tradition', 'Protestants hold “Scripture alone” as the final authority. Catholics hold Scripture and Sacred Tradition together, interpreted by the Church’s teaching office (Council of Trent, Session 4, 1546). The Orthodox see Scripture as the heart of Holy Tradition.'),
            ('Which books', 'Catholic and Orthodox Bibles include books Protestants call the Apocrypha, such as Tobit and 1–2 Maccabees. The KJV of 1611 printed them in a separate section between the Testaments.'),
            ('Inerrancy', 'Many evangelicals hold that Scripture is without error in all it affirms (Chicago Statement, 1978); others limit this to matters of faith and practice.')],
    related=['god', 'church'], sources=['wcf', 'schaff2', 'chicago'])

art(id='angels', group='God', title='Angels and Satan',
    answer='God created angels as spirits who serve him. Some fell, led by Satan, the devil, who opposes God and deceives people, but Christ has defeated him and his end is certain.',
    plain='Angels appear throughout Scripture as God’s messengers and servants, such as Gabriel at the announcement of Jesus’ birth. Satan is not God’s equal opposite but a created being in rebellion. The New Testament says Christ came to destroy the works of the devil and that Satan will finally be cast down.',
    verses=['58.1.14', '42.1.26', '60.5.8', '62.3.8', '66.20.10'],
    creeds=[('wcf', 'Westminster Confession 33.1 (1647)', 'not only the apostate angels shall be judged')],
    questions=[('Do people become angels when they die?', 'No. Scripture treats angels and human beings as different kinds of creature; believers are raised as resurrected people.'),
               ('Should Christians fear the devil?', 'They are told to resist him and stand firm, trusting that “greater is he that is in you, than he that is in the world” (1 John 4:4).')],
    differ=[('Guardian angels and saints', 'Catholic and Orthodox traditions teach guardian angels and honour archangels such as Michael with feast days; many Protestants believe angels protect God’s people without assigning one to each person.'),
            ('Spiritual warfare', 'Pentecostal and charismatic churches give more attention to casting out demons and spiritual warfare than most other traditions.')],
    related=['god', 'sin', 'second-coming'], sources=['wcf'])

art(id='humanity', group='Humanity and sin', title='People made in God’s image',
    answer='God made human beings, male and female, in his own image. Every person has dignity and worth, and was made to know God, love others and care for creation.',
    plain='Being made “in the image of God” sets people apart from the rest of creation. It is the basis for the value of every human life and for the command not to murder. The New Testament says Christ is the true image of God, and that believers are being renewed into his likeness.',
    verses=['1.1.26-27', '1.2.7', '1.9.6', '19.8.4-5', '47.3.18'],
    creeds=[],
    questions=[('Is the image of God lost because of sin?', 'Damaged but not lost: Genesis 9:6 and James 3:9 still speak of people as made in God’s likeness after the fall.'),
               ('Do people have a soul?', 'Christians generally say yes. Scripture speaks of body and spirit, and of the soul surviving death; some describe people as body and soul, others as body, soul and spirit.')],
    differ=[('Body, soul and spirit', 'Some Christians hold that a person has two parts (body and soul), others three (body, soul and spirit, after 1 Thessalonians 5:23).'),
            ('Origin of the soul', 'Catholic teaching holds that God creates each soul directly; some Protestants hold that the soul is passed on from parents.')],
    related=['creation', 'sin', 'sanctification'], sources=[])

art(id='sin', group='Humanity and sin', title='Sin and the fall',
    answer='Adam and Eve disobeyed God, and sin and death entered the world through them. Every person since has sinned and needs God’s forgiveness.',
    plain='Sin is more than breaking rules: it is turning away from God, failing to love him and others as we should. Genesis 3 tells how the first people chose their own way, and the rest of the Bible traces the result: broken relationships, suffering and death. Scripture is honest that “all have sinned,” and it presents the good news of Christ against that background.',
    verses=['1.3.6', '45.5.12', '45.3.23', '45.6.23', '24.17.9', '62.1.8-9'],
    creeds=[('wcf', 'Westminster Confession 6.2 (1647)', 'By this sin they fell from their original righteousness and communion with God')],
    questions=[('If I didn’t eat the fruit, why am I affected?', 'Christians teach that humanity is united with Adam, so his fall affected all his descendants, much as Christ’s obedience benefits all who are united to him (Romans 5:18–19).'),
               ('Are some sins worse than others?', 'All sin separates from God, yet Scripture also speaks of greater and lesser sins (John 19:11).')],
    differ=[('Original sin', 'Catholic teaching holds that all inherit original sin, which baptism removes, though an inclination to sin remains (Council of Trent, Session 5, 1546). Reformed and Lutheran confessions teach that the fall corrupted every part of human nature (Augsburg Confession Art. 2; Westminster 6). Orthodox theology stresses inherited mortality and corruption more than inherited guilt.'),
            ('How free is the will?', 'Calvinists hold that sinners cannot turn to God unless he first renews them. Arminians and Wesleyans hold that God’s grace enables every person to respond freely. Catholic and Orthodox teaching speaks of grace and free will cooperating.')],
    related=['humanity', 'atonement', 'grace'], sources=['wcf', 'schaff2', 'schaff3'])

art(id='deity-of-christ', group='Jesus Christ', title='Jesus is God the Son',
    answer='Jesus Christ is the eternal Son of God: “the Word was with God, and the Word was God,” and all things were made by him.',
    plain='The New Testament does not present Jesus as a great teacher only. He forgives sins, receives worship, and is called God. Thomas, seeing the risen Jesus, called him “My Lord and my God.” The church confessed that the Son is not a created being but shares the Father’s divine nature.',
    verses=['43.1.1-3', '43.1.14', '43.20.28', '58.1.3', '50.2.9-11', '51.2.9'],
    creeds=[('nicene', 'Nicene Creed (381)', 'God of God, Light of Light, very God of very God; begotten, not made, being of one substance with the Father')],
    questions=[('Did Jesus ever claim to be God?', 'He said “Before Abraham was, I am” (John 8:58) and “I and my Father are one” (John 10:30), and his hearers understood these as claims to deity.'),
               ('Why does Jesus pray to the Father?', 'Christians hold that the Son is a distinct person from the Father, and as a man he prayed and depended on the Father.')],
    differ=[('Shared confession', 'Catholic, Orthodox and Protestant churches all confess the full deity of Christ in the words of the Nicene Creed.'),
            ('Groups outside the creeds', 'Jehovah’s Witnesses teach that the Son is a created being; Latter-day Saints teach that the Father and Son are separate divine beings. Historic churches regard these as departures from the faith of Nicaea.')],
    related=['trinity', 'incarnation', 'resurrection'], sources=['nicene', 'chalcedon'])

art(id='incarnation', group='Jesus Christ', title='God became man',
    answer='The eternal Son of God became a real human being, Jesus of Nazareth, without ceasing to be God. He is one person, truly God and truly man.',
    plain='“The Word was made flesh, and dwelt among us.” Jesus was born, grew, ate, slept, wept, was tempted and died, yet without sin. The church’s council at Chalcedon (451) said his divine and human natures are united in one person without being mixed or divided.',
    verses=['43.1.14', '50.2.6-8', '58.2.14-17', '58.4.15', '42.2.52'],
    creeds=[('chalcedon', 'Definition of Chalcedon (451)', 'truly God and truly man, consisting also of a reasonable soul and body'),
            ('chalcedon', 'Definition of Chalcedon (451)', 'recognized in two natures, without confusion, without change, without division, without separation')],
    questions=[('Why did God become man?', 'To live the obedient life people owed, to die for sinners as one of them, and to bring humanity to God (Hebrews 2:17).'),
               ('Could Jesus have sinned?', 'All agree he never sinned. Theologians differ on whether it was possible; most say his temptations were real yet he could not have fallen.')],
    differ=[('Chalcedon', 'Catholic, Orthodox and most Protestant churches accept Chalcedon. The Oriental Orthodox churches (Coptic, Ethiopian, Armenian, Syriac) did not accept its wording, preferring “one incarnate nature of God the Word,” though recent dialogues say both sides mean much the same.'),
            ('Mary as “God-bearer”', 'Chalcedon calls Mary the God-bearer (Theotokos), meaning the one she bore is God. Protestants generally accept the term’s intent; Catholic and Orthodox devotion to Mary goes further than Protestants accept.')],
    related=['deity-of-christ', 'virgin-birth', 'atonement'], sources=['chalcedon', 'wcf'])

art(id='virgin-birth', group='Jesus Christ', title='The virgin birth',
    answer='Jesus was conceived by the Holy Ghost and born of the Virgin Mary, without a human father.',
    plain='Matthew and Luke both say Mary was a virgin when she conceived, and that the child was from the Holy Ghost. Matthew sees in it the fulfilment of Isaiah’s sign of a virgin bearing a son called Emmanuel, “God with us.”',
    verses=['40.1.18', '40.1.22-23', '42.1.34-35', '23.7.14'],
    creeds=[('apostles', 'Apostles’ Creed', 'who was conceived by the Holy Spirit, born of the Virgin Mary')],
    questions=[('Does Isaiah 7:14 really mean “virgin”?', 'The Hebrew word means a young woman of marriageable age; the Greek translation used by Matthew has the word for virgin. Christians read the prophecy as fulfilled in a fuller sense in Jesus.'),
               ('Why does it matter?', 'It shows Jesus’ life began by God’s act, not human effort, and fits his identity as both God and man.')],
    differ=[('Shared confession', 'All historic churches confess the virgin birth in the creeds.'),
            ('Mary afterwards', 'Catholic and Orthodox churches teach that Mary remained a virgin for life and that the Lord’s “brethren” were relatives; most Protestants hold that Mary and Joseph later had children (Mark 6:3). Catholics also teach Mary’s Immaculate Conception (1854) and Assumption (1950), which Protestants reject.')],
    related=['incarnation', 'deity-of-christ'], sources=['apostles', 'schaff2'])

art(id='atonement', group='Jesus Christ', title='The cross',
    answer='Christ died for our sins according to the Scriptures. By his death he bore the penalty of sin, reconciled sinners to God and defeated evil.',
    plain='The cross is at the centre of the New Testament. Jesus said he came “to give his life a ransom for many.” Paul and Peter explain his death as a sacrifice for sins, the just dying for the unjust to bring people to God. The Old Testament sacrifices pointed ahead to it.',
    verses=['46.15.3', '41.10.45', '45.3.24-26', '60.2.24', '60.3.18', '23.53.5-6'],
    creeds=[('nicene', 'Nicene Creed (381)', 'Who, for us men and for our salvation, came down from heaven'),
            ('nicene', 'Nicene Creed (381)', 'and was crucified also for us under Pontius Pilate')],
    questions=[('Why did Jesus have to die?', 'Scripture says “without shedding of blood is no remission” (Hebrews 9:22). God is both just and merciful, and the cross shows both.'),
               ('Did Jesus die for everyone?', 'Christians differ: see below.')],
    differ=[('Pictures of the atonement', 'Christ as a substitute who bore sin’s penalty (stressed by Reformed and evangelical churches), Christ the victor over sin, death and the devil (stressed in Orthodox theology), and Christ’s death as satisfaction and example are all found in Scripture. Traditions emphasise them differently.'),
            ('For whom did Christ die?', 'Calvinists teach that Christ’s death secured salvation for the elect (“limited” or definite atonement). Catholics, Orthodox, Lutherans, Wesleyans and many Baptists teach that Christ died for all, though not all receive it.'),
            ('The Mass', 'Catholic teaching holds that the Mass makes present the one sacrifice of the cross (Council of Trent, Session 22, 1562). Protestants reject any repetition or re-offering of Christ’s sacrifice (Hebrews 10:10–14).')],
    related=['justification', 'grace', 'lords-supper'], sources=['nicene', 'schaff2', 'lbc'])

art(id='resurrection', group='Jesus Christ', title='The resurrection of Jesus',
    answer='Jesus rose bodily from the dead on the third day. The tomb was empty, and he appeared to many witnesses.',
    plain='The resurrection is the foundation of the Christian hope. The risen Jesus could be touched and ate with his disciples; he was not a ghost or a vision. Paul lists witnesses, including more than five hundred at once, and says that if Christ is not raised, faith is in vain.',
    verses=['46.15.3-8', '42.24.39-43', '43.20.27', '46.15.14', '46.15.20-22'],
    creeds=[('nicene', 'Nicene Creed (381)', 'and the third day He rose again, according to the Scriptures')],
    questions=[('Could the disciples have been mistaken?', 'The New Testament points to the empty tomb, many witnesses on separate occasions, and the change in the disciples, who were willing to suffer for what they said they had seen.'),
               ('What does it mean for believers?', 'Christ is the “firstfruits”: his resurrection is the pattern and promise of theirs (1 Corinthians 15:20–23).')],
    differ=[('Shared confession', 'All historic Christian churches confess the bodily resurrection; it is not a point of division between them.'),
            ('Liberal theology', 'Some modern theologians have reinterpreted the resurrection as spiritual or symbolic. Catholic, Orthodox and evangelical churches reject this.')],
    related=['ascension', 'death', 'deity-of-christ'], sources=['nicene'])

art(id='ascension', group='Jesus Christ', title='Ascension and reign',
    answer='Forty days after rising, Jesus ascended into heaven, where he reigns at the right hand of the Father and intercedes for his people.',
    plain='Luke and Acts describe Jesus being taken up as the disciples watched. Being “seated at the right hand” means he rules with the Father’s authority. Hebrews says he is now the great high priest who prays for believers.',
    verses=['44.1.9-11', '42.24.50-51', '58.7.25', '49.1.20-22', '45.8.34'],
    creeds=[('apostles', 'Apostles’ Creed', 'he ascended into heaven, he is seated at the right hand of the Father')],
    questions=[('Where is Jesus now?', 'In heaven, in his risen body, and present to believers by his Spirit (Matthew 28:20).'),
               ('Why did he leave?', 'Jesus said it was good for the disciples, because he would send the Comforter (John 16:7).')],
    differ=[('Christ’s body and the Supper', 'How Christ’s ascended body relates to the Lord’s Supper is a real difference: see that article.')],
    related=['resurrection', 'second-coming', 'holy-spirit'], sources=['apostles'])

art(id='holy-spirit', group='The Holy Spirit', title='The Holy Ghost',
    answer='The Holy Ghost is God, the third person of the Trinity. He gives new life, lives in believers, gives gifts to the church and makes people more like Christ.',
    plain='The Spirit is not a force but a person who teaches, comforts and can be grieved. Jesus promised the Comforter would come, and at Pentecost the Spirit was poured out on the church. Scripture describes the Spirit’s work as new birth, assurance, guidance, gifts for serving others, and fruit such as love, joy and peace.',
    verses=['43.14.26', '43.16.13', '44.2.1-4', '43.3.5-6', '48.5.22-23', '46.12.4-7'],
    creeds=[('nicene', 'Nicene Creed (381)', 'the Lord and Giver of Life')],
    questions=[('Is the Holy Ghost the same as the Holy Spirit?', 'Yes. The KJV uses both; “Ghost” was the older English word for spirit.'),
               ('How do I know if I have the Spirit?', 'Scripture says every believer has the Spirit (Romans 8:9) and points to faith in Christ and the Spirit’s fruit as evidence.')],
    differ=[('Spiritual gifts today', 'Pentecostal and charismatic Christians hold that all the gifts, including tongues and prophecy, continue today. Many Reformed and Baptist Christians hold that some gifts ceased with the apostles. Many others are open but cautious.'),
            ('Baptism in the Spirit', 'Classical Pentecostals teach a baptism in the Holy Spirit after conversion, with speaking in tongues as the first sign (Assemblies of God, Statement of Fundamental Truths 7–8). Most other traditions teach that every believer receives the Spirit at conversion, or, in Catholic, Orthodox and Anglican practice, in baptism and confirmation or chrismation.'),
            ('Procession', 'The Western filioque (“and the Son”) is rejected by the Orthodox; see the Trinity article.')],
    related=['trinity', 'sanctification', 'church'], sources=['nicene', 'wcf', 'ag'])

art(id='grace', group='Salvation', title='Salvation by grace',
    answer='Salvation is God’s free gift, not something earned. “By grace are ye saved through faith; and that not of yourselves: it is the gift of God.”',
    plain='Grace is God’s undeserved kindness. The Bible says people cannot save themselves by good works, because all have sinned. God saves out of mercy, through Christ. Good works follow as the fruit of salvation, not the cause of it.',
    verses=['49.2.8-10', '56.3.5', '45.6.23', '45.11.6', '43.3.16'],
    creeds=[('wcf', 'Westminster Confession 11.1 (1647)', 'which faith they have not of themselves, it is the gift of God.')],
    questions=[('If salvation is free, do good works matter?', 'Yes: Ephesians 2:10 says believers are “created in Christ Jesus unto good works.” They are the result of grace, not the price of it.'),
               ('Can anyone be saved?', 'The invitation is to all: “whosoever believeth in him” (John 3:16).')],
    differ=[('Grace and cooperation', 'All historic churches say salvation is by God’s grace. Catholics and Orthodox teach that people cooperate with grace, and that grace enables real merit. Lutheran and Reformed churches teach that people contribute nothing to their justification. Wesleyans teach “prevenient grace” that enables everyone to respond.'),
            ('Election', 'Calvinists hold that God chose the elect unconditionally; Arminians hold that God’s choice relates to foreseen faith; Lutherans affirm election to salvation but deny election to damnation.')],
    related=['justification', 'repentance-faith', 'atonement'], sources=['wcf', 'lbc', 'schaff2', 'schaff3'])

art(id='repentance-faith', group='Salvation', title='Repentance and faith',
    answer='God calls everyone to repent, turning from sin to God, and to believe the gospel, trusting Jesus Christ for salvation.',
    plain='Jesus began preaching, “Repent ye, and believe the gospel.” Repentance is a change of mind and direction, not only feeling sorry. Faith is not just agreeing with facts but trusting Christ himself. The two go together, like turning away from one thing and toward another.',
    verses=['41.1.15', '44.2.38', '44.20.21', '45.10.9-10', '58.11.6', '62.1.9'],
    creeds=[('wcf', 'Westminster Confession 15.1 (1647)', 'Repentance unto life is an evangelical grace')],
    questions=[('What if I still struggle with sin?', 'Repentance is ongoing. The apostle John writes to believers that if they confess their sins, God is faithful to forgive (1 John 1:9).'),
               ('How much faith is enough?', 'Jesus spoke of faith “as a grain of mustard seed” (Matthew 17:20). What saves is the one trusted, not the size of the faith.')],
    differ=[('Repentance and sacraments', 'Catholics and Orthodox teach that sins after baptism are forgiven through the sacrament of confession (penance) with a priest. Protestants confess to God directly, sometimes with a pastor or fellow believer (James 5:16).'),
            ('The “sinner’s prayer”', 'Many evangelical churches invite people to pray to receive Christ. Others stress baptism, catechism or the ongoing life of faith rather than a single moment.')],
    related=['grace', 'justification', 'baptism'], sources=['wcf', 'schaff2'])

art(id='justification', group='Salvation', title='Justification by faith',
    answer='God declares sinners righteous in his sight because of Christ, and this is received by faith. “Therefore being justified by faith, we have peace with God.”',
    plain='To be justified is to be counted right with God, as a judge declares someone not guilty. Paul says this happens “freely by his grace through the redemption that is in Christ Jesus,” received by faith and not by works of the law. James adds that real faith shows itself in works.',
    verses=['45.3.24-26', '45.5.1', '45.4.5', '48.2.16', '59.2.17-18', '47.5.21'],
    creeds=[('wcf', 'Westminster Confession 11.1 (1647)', 'by pardoning their sins, and by accounting and accepting their persons as righteous')],
    questions=[('Do Paul and James disagree?', 'Most interpreters say no: Paul denies that works earn acceptance with God; James denies that a faith without works is real faith.'),
               ('Is justification a one-time event?', 'Protestants see it as a once-for-all declaration; Catholics see it as beginning at baptism and able to grow or be lost.')],
    differ=[('The Reformation’s key issue', 'Lutheran and Reformed churches teach justification by faith alone, with Christ’s righteousness credited to the believer (Augsburg Confession Art. 4; Westminster 11). The Council of Trent taught that justification includes inner renewal and that faith alone is not sufficient (Session 6, 1547).'),
            ('Later dialogue', 'In the Joint Declaration on the Doctrine of Justification (1999), Lutherans and Catholics stated a shared understanding of basic truths, while differences remain.'),
            ('Orthodox view', 'Orthodox theology frames salvation more as theosis, being united with God and transformed, than in courtroom language.')],
    related=['grace', 'sanctification', 'atonement'], sources=['wcf', 'schaff2', 'schaff3'])

art(id='sanctification', group='Salvation', title='Growing in holiness',
    answer='God makes believers holy over time, by his Spirit and word, so that they become more like Christ in thought and life.',
    plain='Sanctification means being set apart for God and made holy. It is God’s work, yet believers are called to take part: to pray, read Scripture, worship, resist sin and love others. Growth is gradual and often slow, but God promises to finish what he has started.',
    verses=['52.4.3', '50.2.12-13', '50.1.6', '47.3.18', '58.12.14', '45.12.1-2'],
    creeds=[('wcf', 'Westminster Confession 13.1 (1647)', 'they more and more quickened and strengthened, in all saving graces, to the practice of true holiness')],
    questions=[('Will I ever stop sinning in this life?', 'Most traditions say not completely; John writes, “If we say that we have no sin, we deceive ourselves” (1 John 1:8).'),
               ('What are the means of growth?', 'Scripture, prayer, the church’s fellowship and, for many traditions, the sacraments.')],
    differ=[('Christian perfection', 'John Wesley and the Holiness movement taught that believers may reach “entire sanctification,” a perfect love free of wilful sin, in this life. Reformed and Lutheran churches teach that sin remains until death.'),
            ('Theosis', 'Orthodox Christians describe the goal as theosis, sharing in God’s life through grace (2 Peter 1:4).')],
    related=['justification', 'holy-spirit', 'assurance'], sources=['wcf', 'schaff3'])

art(id='assurance', group='Salvation', title='Assurance and perseverance',
    answer='Believers can know they have eternal life, and they are kept by God’s power. Christians differ over whether a true believer can finally fall away.',
    plain='John wrote his letter so that believers “may know that ye have eternal life.” Jesus said no one can pluck his sheep from his hand. Scripture also contains serious warnings against falling away, and Christians read these passages together in different ways.',
    verses=['62.5.13', '43.10.27-29', '45.8.38-39', '50.1.6', '58.6.4-6', '61.1.10'],
    creeds=[('wcf', 'Westminster Confession 17.1 (1647)', 'can neither totally nor finally fall away from the state of grace')],
    questions=[('What about the warning passages in Hebrews?', 'Calvinists read them as warnings God uses to keep believers, or as describing people who were never truly converted; Arminians read them as a real danger of falling away.'),
               ('Is assurance presumption?', 'Protestants say assurance rests on Christ’s promise, not one’s own goodness.')],
    differ=[('“Once saved, always saved”', 'Reformed and most Baptist churches teach the perseverance of the saints. Lutherans, Methodists, Pentecostals, Catholics and Orthodox teach that a believer can fall from grace, and many add that repentance can restore.'),
            ('Assurance', 'The Council of Trent taught that no one can know with the certainty of faith that he is justified apart from special revelation (Session 6, 1547). Protestants generally hold that ordinary believers may have assurance.')],
    related=['justification', 'sanctification', 'grace'], sources=['wcf', 'lbc', 'schaff2'])

art(id='church', group='The Church', title='The Church',
    answer='The Church is the people of God, the body of Christ, made up of all who belong to him in every age and place, gathered in local congregations to worship, learn and serve.',
    plain='The New Testament calls the Church the body of Christ, the bride of Christ and God’s household. Its first members “continued stedfastly in the apostles’ doctrine and fellowship, and in breaking of bread, and in prayers.” Christ is its head.',
    verses=['40.16.18', '44.2.42', '46.12.27', '49.4.4-6', '49.5.25', '58.10.24-25'],
    creeds=[('nicene', 'Nicene Creed (381)', 'And we believe in one holy catholic and apostolic Church.')],
    questions=[('What does “catholic” mean in the creeds?', 'Universal: the whole church throughout the world, not only the Roman Catholic Church.'),
               ('Do I need a church to be a Christian?', 'Scripture assumes believers belong to a local fellowship and warns against “forsaking the assembling of ourselves together” (Hebrews 10:25).')],
    differ=[('Which is the true Church?', 'The Catholic Church teaches that the Church of Christ subsists in the Catholic Church, led by the pope as successor of Peter. The Orthodox regard their communion as the one Church. Protestants see the true Church wherever the gospel is preached and the sacraments rightly given (Augsburg Confession Art. 7).'),
            ('Church government', 'Episcopal (bishops: Catholic, Orthodox, Anglican, Methodist), presbyterian (elders) and congregational (each congregation governs itself: Baptists and many others).')],
    related=['baptism', 'lords-supper', 'prayer'], sources=['nicene', 'wcf', 'lbc', 'schaff2', 'schaff3'])

art(id='baptism', group='The Church', title='Baptism',
    answer='Jesus commanded his followers to baptise in the name of the Father, the Son and the Holy Ghost. Baptism marks a person’s union with Christ and entry into his Church.',
    plain='Baptism with water is practised by nearly all Christians. In Romans 6 Paul links it to being buried and raised with Christ. Churches agree it is commanded and significant, but differ over who should be baptised, how, and what baptism does.',
    verses=['40.28.19-20', '44.2.38-41', '45.6.3-4', '51.2.12', '60.3.21', '44.8.36-38'],
    creeds=[('wcf', 'Westminster Confession 28.4 (1647)', 'but also the infants of one or both believing parents are to be baptized.'),
            ('lbc', 'Second London Baptist Confession 29.2 (1689)', 'Those who do actually professe repentance towards God, faith in, and obedience, to our Lord Jesus, are the only proper subjects of this ordinance.')],
    questions=[('Is baptism necessary for salvation?', 'See below: churches answer differently. Most agree the thief on the cross was saved without it (Luke 23:43).'),
               ('Should I be re-baptised?', 'Churches that baptise infants recognise one baptism in the Trinity’s name; Baptists ask for baptism after personal faith.')],
    differ=[('Infants or believers', 'Catholic, Orthodox, Lutheran, Reformed, Anglican and Methodist churches baptise infants of believing families. Baptists, Pentecostals and many independent churches baptise only those who profess faith.'),
            ('What baptism does', 'Catholics, Orthodox and Lutherans teach that baptism brings new birth and forgiveness (Trent, Session 7; Augsburg Art. 9). Reformed churches call it a sign and seal of God’s covenant. Baptists call it an ordinance of obedience that pictures salvation already received.'),
            ('How', 'Baptists require immersion (1689 Confession 29.4); the Orthodox immerse infants three times; others pour or sprinkle.')],
    related=['church', 'lords-supper', 'repentance-faith'], sources=['wcf', 'lbc', 'schaff2', 'schaff3'])

art(id='lords-supper', group='The Church', title='The Lord’s Supper',
    answer='On the night he was betrayed, Jesus took bread and the cup and said, “This do in remembrance of me.” Christians share this meal to remember his death and to have communion with him and with each other.',
    plain='Called the Lord’s Supper, Communion, the Eucharist or the Mass, this meal has been at the centre of Christian worship from the beginning. Paul says it shows the Lord’s death “till he come,” and warns against taking it carelessly. How Christ is present in it is one of the deepest differences between churches.',
    verses=['46.11.23-26', '40.26.26-28', '46.10.16-17', '43.6.53-56', '44.2.42'],
    creeds=[('wcf', 'Westminster Confession 29.7 (1647)', 'yet as really, but spiritually, present to the faith of believers in that ordinance')],
    questions=[('Who may take communion?', 'Practice varies: some churches welcome all baptised believers, others only their own members.'),
               ('How often?', 'Weekly in Catholic, Orthodox, Lutheran, Anglican and many other churches; monthly or quarterly in many evangelical churches.')],
    differ=[('Catholic', 'The bread and wine become the body and blood of Christ while keeping their appearance (transubstantiation), and the Mass is a sacrifice (Council of Trent, Sessions 13 and 22).'),
            ('Orthodox', 'Teaches a real change into Christ’s body and blood, and generally prefers to call it a mystery rather than define how.'),
            ('Lutheran', 'Christ’s body and blood are truly present in the Supper and given with the bread and wine (Augsburg Art. 10); later Lutheran teaching says “in, with and under.”'),
            ('Reformed and Anglican', 'Christ is truly but spiritually present, received by faith (Westminster 29.7).'),
            ('Baptist and many evangelicals', 'A memorial of Christ’s death and a proclamation of the gospel; Christ is present by his Spirit with his people (1689 Confession 30).')],
    related=['church', 'baptism', 'atonement'], sources=['wcf', 'lbc', 'schaff2', 'schaff3'])

art(id='prayer', group='The Church', title='Prayer',
    answer='Prayer is talking with God, the Father, through the Son, by the Holy Ghost. Jesus taught his disciples to pray and promised that God hears his children.',
    plain='Jesus gave the Lord’s Prayer as a pattern: praise, God’s kingdom and will, daily needs, forgiveness, and protection from evil. Scripture invites believers to bring every care to God with thanksgiving, and promises that the Spirit helps when we do not know what to pray.',
    verses=['40.6.9-13', '50.4.6-7', '45.8.26', '59.5.16', '52.5.17', '54.2.5'],
    creeds=[],
    questions=[('Does God always answer prayer?', 'Christians believe God always hears and answers in his wisdom, sometimes with yes, sometimes no, sometimes wait (2 Corinthians 12:8–9).'),
               ('Do I have to use special words?', 'No. Jesus warned against “vain repetitions” (Matthew 6:7). Set prayers and spontaneous prayers are both used in Scripture.')],
    differ=[('Asking the saints', 'Catholic and Orthodox Christians ask Mary and the saints to pray for them, as one asks a friend. Protestants pray to God alone through Christ, the “one mediator” (1 Timothy 2:5).'),
            ('Set prayers', 'Liturgical churches (Catholic, Orthodox, Lutheran, Anglican) use set prayers and prayer books; many evangelical and Pentecostal churches favour spontaneous prayer, and Pentecostals pray in tongues.')],
    related=['church', 'holy-spirit'], sources=[])

art(id='death', group='Last things', title='Death and the resurrection of the dead',
    answer='At death the body returns to dust and the soul goes to God. At Christ’s return all the dead will be raised bodily, believers to everlasting life.',
    plain='Christians do not believe death is the end, nor that the goal is to escape the body forever. Paul says to be “absent from the body” is to be “present with the Lord,” and that at the last day the dead will be raised with new, imperishable bodies.',
    verses=['21.12.7', '47.5.8', '50.1.23', '46.15.42-44', '43.5.28-29', '52.4.13-14'],
    creeds=[('apostles', 'Apostles’ Creed', 'the resurrection of the body, and the life everlasting.'),
            ('wcf', 'Westminster Confession 32.1 (1647)', 'but their souls (which neither die nor sleep), having an immortal subsistence, immediately return to God who gave them.')],
    questions=[('Do believers go straight to heaven?', 'Most Christians say the soul is with Christ immediately (Luke 23:43), awaiting the resurrection of the body.'),
               ('Is cremation wrong?', 'Most churches today permit it; Scripture does not forbid it, and God’s power to raise the dead is not limited by what happens to a body.')],
    differ=[('Purgatory', 'Catholic teaching holds that some who die in God’s grace undergo purification before heaven, and that prayers for them help (Council of Trent, Session 25, 1563). Protestants reject purgatory (Westminster 32.1: “the Scripture acknowledgeth none” besides heaven and hell). The Orthodox pray for the dead but do not define purgatory.'),
            ('Soul sleep', 'Seventh-day Adventists and some others teach that the dead are unconscious until the resurrection.')],
    related=['resurrection', 'second-coming', 'heaven-hell'], sources=['apostles', 'wcf', 'schaff2'])

art(id='second-coming', group='Last things', title='The return of Christ and the judgment',
    answer='Jesus Christ will return visibly in glory to judge the living and the dead, and to make all things new. No one knows the day or the hour.',
    plain='The angels at the ascension promised that “this same Jesus” will come again in like manner. The New Testament calls believers to live watchfully and hopefully. Christ will judge all people, and his kingdom will have no end.',
    verses=['44.1.11', '52.4.16-17', '40.24.36', '40.25.31-32', '47.5.10', '66.22.20'],
    creeds=[('nicene', 'Nicene Creed (381)', 'and He shall come again, with glory, to judge the quick and the dead; whose kingdom shall have no end.'),
            ('wcf', 'Westminster Confession 33.1 (1647)', 'God hath appointed a day wherein he will judge the world in righteousness by Jesus Christ')],
    questions=[('Can we know when Jesus will return?', 'Jesus said “of that day and hour knoweth no man” (Matthew 24:36). Date-setting has always failed.'),
               ('What is the rapture?', 'From 1 Thessalonians 4:17, “caught up.” Some teach a rapture of the church before a seven-year tribulation; others see it as part of the single visible return.')],
    differ=[('The millennium (Revelation 20)', 'Amillennialists (most Catholic, Orthodox, Lutheran and many Reformed) read the thousand years as the present age of Christ’s reign. Premillennialists expect Christ to return before a literal thousand-year reign; dispensational premillennialists add a pre-tribulation rapture. Postmillennialists expect the gospel to bring a long era of blessing before Christ returns.'),
            ('Shared ground', 'All historic churches confess the personal return of Christ and final judgment in the words of the creeds.')],
    related=['ascension', 'death', 'heaven-hell'], sources=['nicene', 'wcf', 'lbc'])

art(id='heaven-hell', group='Last things', title='Heaven and hell',
    answer='Those who belong to Christ will live with God forever in a new heaven and a new earth, where there is no more death or sorrow. Those who reject God will be separated from him in judgment.',
    plain='Scripture’s final picture is not of souls floating in clouds but of God dwelling with his people in a renewed creation. Jesus also spoke soberly about hell, more than anyone else in the Bible. Christians hold both truths: God’s mercy to all who come to him, and the seriousness of rejecting him.',
    verses=['66.21.1-4', '43.14.2-3', '40.25.46', '53.1.8-9', '42.16.23-26', '61.3.9'],
    creeds=[('wcf', 'Westminster Confession 33.2 (1647)', 'then shall the righteous go into everlasting life')],
    questions=[('Will we know each other in heaven?', 'Scripture suggests so: Moses and Elijah were recognised at the transfiguration, and Paul expects to see the Thessalonians (1 Thessalonians 2:19).'),
               ('How could a loving God allow hell?', 'Christians answer that God is both loving and just, does not want any to perish (2 Peter 3:9), and has provided a way of rescue at great cost to himself.')],
    differ=[('The nature of hell', 'The traditional view, held by Catholic, Orthodox and most Protestant churches, is conscious everlasting punishment. Some evangelicals hold annihilationism (the lost finally cease to exist). A minority hope that all will eventually be saved; the historic churches reject this as doctrine.'),
            ('Those who never heard', 'Some hold that only those who hear and believe the gospel can be saved; others, including Catholic teaching since Vatican II, allow that God may save some who never heard through Christ in ways known to him.')],
    related=['death', 'second-coming', 'grace'], sources=['wcf', 'lbc'])

SOURCES = {
    'nicene': ('Nicene Creed (381), public-domain English text', 'https://github.com/NonlinearFruit/Creeds.json/blob/master/creeds/nicene_creed.json'),
    'apostles': ('Apostles’ Creed, public-domain English text', 'https://github.com/NonlinearFruit/Creeds.json/blob/master/creeds/apostles_creed.json'),
    'athanasian': ('Athanasian Creed, public-domain English text', 'https://github.com/NonlinearFruit/Creeds.json/blob/master/creeds/athanasian_creed.json'),
    'chalcedon': ('Definition of Chalcedon (451), public-domain English text', 'https://github.com/NonlinearFruit/Creeds.json/blob/master/creeds/chalcedonian_definition.json'),
    'wcf': ('Westminster Confession of Faith (1647)', 'https://github.com/NonlinearFruit/Creeds.json/blob/master/creeds/westminster_confession_of_faith.json'),
    'lbc': ('Second London Baptist Confession (1689)', 'https://github.com/NonlinearFruit/Creeds.json/blob/master/creeds/london_baptist_1689.json'),
    'chicago': ('Chicago Statement on Biblical Inerrancy (1978)', 'https://github.com/NonlinearFruit/Creeds.json/blob/master/creeds/chicago_statement_on_biblical_inerrancy.json'),
    'schaff2': ('Philip Schaff, The Creeds of Christendom, vol. 2: Greek and Latin creeds, including the Council of Trent and Orthodox confessions (1877)', 'https://ccel.org/ccel/schaff/creeds2/creeds2.i.html'),
    'schaff3': ('Philip Schaff, The Creeds of Christendom, vol. 3: Evangelical Protestant creeds, including the Augsburg Confession, Thirty-Nine Articles and Methodist Articles (1877)', 'https://ccel.org/ccel/schaff/creeds3/creeds3.i.html'),
    'ag': ('Assemblies of God, Statement of Fundamental Truths', 'https://ag.org/Beliefs/Statement-of-Fundamental-Truths'),
}
CREED_FILES = {'nicene': 'nicene_creed', 'apostles': 'apostles_creed', 'athanasian': 'athanasian_creed', 'chalcedon': 'chalcedonian_definition', 'wcf': 'westminster_confession_of_faith', 'lbc': 'london_baptist_1689'}
