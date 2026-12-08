"use strict";
(function () {
  const prayers = [
  [
    "Be still",
    "Psalm 46:10",
    "Be still, and know that I am God",
    "Father, quiet the noise I carry into this day. Help me listen before I speak, and trust You with what I cannot settle by worrying. In Jesus’ name, amen.",
    "19.46.10"
  ],
  [
    "Daily bread",
    "Matthew 6:11",
    "Give us this day our daily bread.",
    "Father, give us what we need for today. Keep me from overlooking the hands You use to provide for me, and show me where I can share what You’ve given. In Jesus’ name, amen.",
    "40.6.11"
  ],
  [
    "When fear rises",
    "Psalm 56:3",
    "What time I am afraid, I will trust in thee.",
    "Lord, You know what I’m afraid to face. Give me enough courage for the next faithful step, and remind me that I do not take it alone. In Jesus’ name, amen.",
    "19.56.3"
  ],
  [
    "A guarded tongue",
    "Psalm 141:3",
    "Set a watch, O LORD, before my mouth; keep the door of my lips.",
    "Lord, guard my words before I say them. When I’m quick to defend myself or get the last word, give me the strength to listen and answer gently. In Jesus’ name, amen.",
    "19.141.3"
  ],
  [
    "Ask for wisdom",
    "James 1:5",
    "If any of you lack wisdom, let him ask of God",
    "Father, I don’t see the whole picture. Give me wisdom for the decisions in front of me, humility to hear good counsel, and courage to do what’s right. In Jesus’ name, amen.",
    "59.1.5"
  ],
  [
    "Mercy for this morning",
    "Lamentations 3:23",
    "They are new every morning: great is thy faithfulness.",
    "Father, thank You that yesterday’s failures did not exhaust Your mercy. Help me own what I did wrong, make it right where I can, and start again in Your grace. In Jesus’ name, amen.",
    "25.3.23"
  ],
  [
    "Peace in the waiting",
    "Philippians 4:6",
    "in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.",
    "Father, I bring You the things I can’t hurry or control. Help me thank You for what is already in my hands while I wait for what is still unanswered. In Jesus’ name, amen.",
    "50.4.6"
  ],
  [
    "A clean heart",
    "Psalm 51:10",
    "Create in me a clean heart, O God; and renew a right spirit within me.",
    "Lord, bring into the light what I’ve been excusing. Make my repentance honest, and give me a heart that wants to obey You even when no one is watching. In Jesus’ name, amen.",
    "19.51.10"
  ],
  [
    "Rest for the weary",
    "Matthew 11:28",
    "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
    "Lord Jesus, I come to You tired, not pretending otherwise. Teach me to receive Your rest and to set down burdens You never asked me to carry. Amen.",
    "40.11.28"
  ],
  [
    "The work of our hands",
    "Psalm 90:17",
    "establish thou the work of our hands upon us",
    "Father, let the work I do today serve someone besides me. Make me careful with the small things and honest when no one would know the difference. In Jesus’ name, amen.",
    "19.90.17"
  ],
  [
    "Forgive as forgiven",
    "Ephesians 4:32",
    "forgiving one another, even as God for Christ’s sake hath forgiven you.",
    "Father, remind me how much I’ve been forgiven in Christ. Give me the willingness to let go of revenge, and wisdom to pursue peace without pretending the hurt did not happen. Amen.",
    "49.4.32"
  ],
  [
    "A lamp for the next step",
    "Psalm 119:105",
    "Thy word is a lamp unto my feet, and a light unto my path.",
    "Lord, I want the whole road laid out before me. Let Your Word give me enough light for the next step, and give me faith to take it. In Jesus’ name, amen.",
    "19.119.105"
  ],
  [
    "Christ is risen",
    "1 Corinthians 15:4",
    "And that he was buried, and that he rose again the third day according to the scriptures:",
    "Father, thank You that the grave did not hold Jesus. Let His resurrection steady me in sorrow and change how I live today. Amen.",
    "46.15.4"
  ],
  [
    "Help my unbelief",
    "Mark 9:24",
    "Lord, I believe; help thou mine unbelief.",
    "Lord Jesus, I believe, and I still have doubts I don’t know how to answer. Meet me in them. Keep me close to You instead of letting embarrassment drive me away. Amen.",
    "41.9.24"
  ],
  [
    "A neighbor in need",
    "Mark 12:31",
    "Thou shalt love thy neighbour as thyself.",
    "Father, help me notice the person it would be easier to pass by today. Give me the time and patience to offer the kind of help I would want to receive. In Jesus’ name, amen.",
    "41.12.31"
  ],
  [
    "Strength in weakness",
    "2 Corinthians 12:9",
    "My grace is sufficient for thee: for my strength is made perfect in weakness.",
    "Lord Jesus, I don’t have to hide my limits from You. Give me the humility to ask for help and the grace to go on when I can’t do it all myself. Amen.",
    "47.12.9"
  ],
  [
    "The Shepherd’s care",
    "Psalm 23:1",
    "The LORD is my shepherd; I shall not want.",
    "Lord, lead me away from the things that promise much and leave me empty. Teach me to recognize Your care in ordinary things and to follow where You lead. Amen.",
    "19.23.1"
  ],
  [
    "A willing spirit",
    "Matthew 26:41",
    "the spirit indeed is willing, but the flesh is weak.",
    "Father, You know where my resolve usually fails. Help me see temptation before I give it room, and make me willing to take the way out You provide. In Jesus’ name, amen.",
    "40.26.41"
  ],
  [
    "Teach me Your way",
    "Psalm 86:11",
    "Teach me thy way, O LORD; I will walk in thy truth",
    "Lord, don’t let me bend the truth around what I already want. Show me where I need to change direction, and help me follow through. In Jesus’ name, amen.",
    "19.86.11"
  ],
  [
    "Bear the burden",
    "Galatians 6:2",
    "Bear ye one another’s burdens, and so fulfil the law of Christ.",
    "Lord Jesus, bring to mind someone who is carrying too much alone. Show me one thing I can do to lighten that load, and keep me from stopping at good intentions. Amen.",
    "48.6.2"
  ],
  [
    "The God of all comfort",
    "2 Corinthians 1:4",
    "Who comforteth us in all our tribulation",
    "Father, draw near to those who are grieving today. Give me the humility to sit with sorrow I can’t fix, and let the comfort You’ve given me become comfort I can offer. In Jesus’ name, amen.",
    "47.1.4"
  ],
  [
    "A faithful witness",
    "Acts 1:8",
    "and ye shall be witnesses unto me",
    "Lord Jesus, let the people around me see that my hope is in You. When it’s time to speak, give me plain words and a gentle spirit. When it’s time to act, don’t let me settle for words. Amen.",
    "44.1.8"
  ],
  [
    "Hands open",
    "2 Corinthians 9:7",
    "for God loveth a cheerful giver.",
    "Father, loosen my grip on what I have. Make me glad to give without needing credit, and attentive enough to give what will actually help. In Jesus’ name, amen.",
    "47.9.7"
  ],
  [
    "Walk humbly",
    "Micah 6:8",
    "to do justly, and to love mercy, and to walk humbly with thy God?",
    "Lord, make me fair when fairness costs me, quick to show mercy when someone fails, and humble enough to admit when I’m the one who needs correction. Amen.",
    "33.6.8"
  ],
  [
    "Give thanks",
    "1 Thessalonians 5:18",
    "In every thing give thanks",
    "Father, open my eyes to the gifts I’ve started taking for granted. Let gratitude make me more generous, not less honest about the things that are hard. In Jesus’ name, amen.",
    "52.5.18"
  ],
  [
    "Abide in Christ",
    "John 15:5",
    "for without me ye can do nothing.",
    "Lord Jesus, keep me close to You when the day gets busy. Let whatever good comes from my words and work grow out of life with You. Amen.",
    "43.15.5"
  ],
  [
    "Slow to wrath",
    "James 1:19",
    "let every man be swift to hear, slow to speak, slow to wrath:",
    "Father, when I feel my temper rise, help me pause long enough to hear what the other person is saying. Give me strength to walk away from a quarrel without walking away from love. In Jesus’ name, amen.",
    "59.1.19"
  ],
  [
    "When the road is unclear",
    "Proverbs 3:5",
    "Trust in the LORD with all thine heart; and lean not unto thine own understanding.",
    "Lord, guide me when my own judgment isn’t enough. Keep me from mistaking what is familiar for what is faithful, and give me peace as I wait for a clearer way forward. Amen.",
    "20.3.5"
  ],
  [
    "Come boldly",
    "Hebrews 4:16",
    "Let us therefore come boldly unto the throne of grace",
    "Father, thank You that I can come to You because of Jesus. Give me grace for the need I’m tempted to keep to myself and mercy where I keep falling short. Amen.",
    "58.4.16"
  ],
  [
    "Love that stays",
    "1 Corinthians 13:4",
    "Charity suffereth long, and is kind",
    "Father, make my love patient enough to stay when kindness is inconvenient. Help me serve the people closest to me without counting how much I’ve done for them. In Jesus’ name, amen.",
    "46.13.4"
  ],
  [
    "New in Christ",
    "2 Corinthians 5:17",
    "old things are passed away; behold, all things are become new.",
    "Lord Jesus, thank You that my past is not the final word. Help me leave old habits behind and live today like someone You have made new. Amen.",
    "47.5.17"
  ]
];
  const DAY = 86400000;
  const epoch = Date.UTC(2026, 11, 2) / DAY;
  const localDay = date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY;
  const prayerFor = date => {
    const elapsed = localDay(date) - epoch;
    return prayers[((elapsed % prayers.length) + prayers.length) % prayers.length];
  };
  const prayerParts = prayer => {
    const stop = prayer.search(/[.!?]\s/);
    return stop === -1 ? [prayer, ""] : [prayer.slice(0,stop+1),prayer.slice(stop+1).trim()];
  };
  const nextMidnight = date => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  if (typeof module === "object" && module.exports) {
    module.exports = { prayers, prayerFor, nextMidnight, prayerParts };
    return;
  }
  const panel = document.getElementById("daily-prayer");
  if (!panel) return;
  const time = panel.querySelector("time");
  const displayDate = new Intl.DateTimeFormat("en-US", {month:"long",day:"numeric"});
  let rendered = null, timer;
  function refresh() {
    const now = new Date();
    const [title, reference, verse, prayer, passage] = prayerFor(now);
    const day = localDay(now);
    if (rendered !== day) {
      rendered = day;
      time.dateTime = new Date(day * DAY).toISOString().slice(0,10);
      time.textContent = displayDate.format(now);
      panel.querySelector("#prayer-title").textContent = title;
      panel.querySelector("#prayer-verse").textContent = "“" + verse + "”";
      const ref = panel.querySelector("#prayer-ref");
      ref.textContent = reference + " · KJV";
      ref.href = "reader.html#" + passage;
      const [first,rest] = prayerParts(prayer);
      panel.querySelector("#prayer-first").textContent = first;
      panel.querySelector("#prayer-text").textContent = rest;
      panel.querySelector(".prayer-disclosure").open = false;
    }
    clearTimeout(timer);
    timer = setTimeout(refresh, Math.max(50, nextMidnight(now) - now + 50));
  }
  refresh();
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", () => {if (!document.hidden) refresh();});
}());
