/* Course facts, study roadmap and reference pages. examInfo facts change: they come from the official BJT
   site (checked 2026-12); anything not confirmed there says "check the official page". */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "BJT",
  "name": "BJT ビジネス日本語能力テスト (Business Japanese Proficiency Test)",
  "level": "One test for all levels; results from J5 (lowest) to J1+ (highest)",
  "status": "Offered as a computer-based test (CBT) at test centres (checked 2026-12)",
  "questions": "About 80 multiple-choice questions in three parts: Part 1 聴解 (listening, about 30), Part 2 聴読解 (listening and reading, about 30), Part 3 読解 (reading, about 20)",
  "duration": "About 105 minutes",
  "durationNote": "Roughly 45 min for 聴解, 30 min for 聴読解 and 30 min for 読解; check the official page for the current timing.",
  "scoring": "Score from 0 to 800 with a level: J5 (0–199), J4 (200–319), J3 (320–419), J2 (420–529), J1 (530–599), J1+ (600–800). There is no pass or fail.",
  "passingScore": 700,
  "price": "Check the official page (fees differ in Japan and overseas)",
  "languages": "Japanese test content; check the official page for the language of instructions",
  "delivery": "CBT at test centres in Japan and other countries; book through the official site",
  "validity": "Score reports do not expire, but employers and visa rules may ask for a recent score; check with the organisation that asks for it",
  "retake": "Check the official page for how often you can retake the test",
  "officialUrl": "https://www.kanken.or.jp/bjt/",
  "domains": [
    { "n": 1, "title": "Part 1 · 聴解 Listening Comprehension", "weight": 30 },
    { "n": 2, "title": "Part 2 · 聴読解 Listening and Reading", "weight": 25 },
    { "n": 3, "title": "Part 3 · 読解 Reading Comprehension", "weight": 25 },
    { "n": 4, "title": "Business Japanese Skills (敬語, Writing and Workplace Etiquette)", "weight": 20 }
  ],
  "audience": "Non-native speakers who use or plan to use Japanese at work: job seekers in Japan, staff of Japanese companies, and students preparing for employment. The test measures practical communication in business situations, not grammar knowledge alone.",
  "notes": [
    "This is an independent study guide. It is not affiliated with, sponsored by or endorsed by the Japan Kanji Aptitude Testing Foundation（日本漢字能力検定協会）, which runs the BJT.",
    "Every dialogue, email, document and question in this course is our own writing; none is taken from official sample questions, past tests or textbooks.",
    "Listening cannot be played on this site, so listening items are written dialogue scripts (「部長：…」). Read each script once at speaking pace and answer without looking back.",
    "The domain weights are this course's own split: the three official parts by their approximate question counts, plus a cross-cutting business-skills domain (敬語, writing, etiquette) that every part tests.",
    "Japanese employers and some immigration point schemes refer to BJT scores; check the current threshold with the organisation that asks for it."
  ],
  "sources": [
    { "title": "BJT Business Japanese Proficiency Test (official site, checked 2026-12)", "url": "https://www.kanken.or.jp/bjt/" },
    { "title": "敬語の指針 (Agency for Cultural Affairs)", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf" }
  ],
  "examsIntro": "Two practice papers of 50 questions each, timed at 105 minutes like the real BJT. Questions follow the order of the real test: listening scripts, then listening-and-reading items with a document written out, then reading, then business-skills items. The real test scores 0–800 with levels J5–J1+; the estimate shown here uses this site's standard 100–1000 practice scale, where 700 is a sensible target (roughly J2 or better on the real test).",
  "servicesTitle": "Question styles cheat sheet"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "The test and business-Japanese basics", hours: "4–5 h", items: [
    { id: "r1a", t: "Read lesson 1.1.1 (format, score and levels)", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1b", t: "敬語 lessons: 尊敬語・謙譲語 and common errors", link: "#learn-d4", auto: "task:4.1" },
    { id: "r1c", t: "Run the flashcards once", link: "#flashcards" }] },
  { n: 2, label: "Week", title: "Part 1 · 聴解 (30%)", hours: "5 h", items: [
    { id: "r2a", t: "Single remarks and indirect expressions", link: "#learn-d1", auto: "task:1.2" },
    { id: "r2b", t: "Meetings, numbers and schedule changes", link: "#learn-d1", auto: "task:1.3" },
    { id: "r2c", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 3, label: "Week", title: "Part 2 · 聴読解 (25%)", hours: "4–5 h", items: [
    { id: "r3a", t: "Situations, tables and schedules", link: "#learn-d2", auto: "task:2.1" },
    { id: "r3b", t: "Charts, documents and notices", link: "#learn-d2", auto: "task:2.2" },
    { id: "r3c", t: "Score 80%+ on the Domain 2 quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 4, label: "Week", title: "Part 3 · 読解 (25%)", hours: "4–5 h", items: [
    { id: "r4a", t: "Vocabulary and formal grammar", link: "#learn-d3", auto: "task:3.1" },
    { id: "r4b", t: "Expressions, long documents and emails", link: "#learn-d3", auto: "task:3.2" },
    { id: "r4c", t: "Score 80%+ on the Domain 3 quiz", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 5, label: "Week", title: "Business writing and workplace etiquette (20%)", hours: "4 h", items: [
    { id: "r5a", t: "Business email and documents", link: "#learn-d4", auto: "task:4.2" },
    { id: "r5b", t: "Phone, meetings, visits and office vocabulary", link: "#learn-d4", auto: "task:4.3" },
    { id: "r5c", t: "Score 80%+ on the Domain 4 quiz", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 6, label: "Week", title: "Practice exams and review", hours: "5 h", items: [
    { id: "r6a", t: "Sit Practice Exam 1 (105 minutes, no notes)", link: "#exams", auto: "exam:exam1" },
    { id: "r6b", t: "Take a weak-skills quiz on your misses", link: "#quiz", auto: "quizany:weak" },
    { id: "r6c", t: "Sit Practice Exam 2", link: "#exams", auto: "exam:exam2" },
    { id: "r6d", t: "Book the test on the official site", link: "https://www.kanken.or.jp/bjt/" }] }
];
window.COURSE_DATA.resources = [
  { "category": "Official exam", "title": "BJT ビジネス日本語能力テスト official site", "url": "https://www.kanken.or.jp/bjt/", "why": "Current format, test dates, centres, fees, score levels and official guidance. Check it before booking." },
  { "category": "Keigo", "title": "敬語の指針 (Agency for Cultural Affairs)", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf", "why": "The government's guide to honorific language: the five-type classification and many workplace examples." },
  { "category": "Organisation", "title": "Japan Kanji Aptitude Testing Foundation", "url": "https://www.kanken.or.jp/", "why": "The foundation that runs the BJT and the Kanji Kentei." }
];
window.COURSE_DATA.services = [
  { "name": "場面把握問題 (Part 1)", "what": "Picture of a workplace scene plus spoken options; choose the fitting utterance.", "businessUse": "Greetings, leaving the office, receiving guests, interrupting a boss.", "pricing": "About 10 items", "chooseWhen": "Eliminate by relationship (ウチ/ソト) first, then by moment.", "examAngle": "All options are grammatical; only one fits the relationship.", "sources": [{ "title": "BJT official site", "url": "https://www.kanken.or.jp/bjt/" }] },
  { "name": "発言聴解問題 (Part 1)", "what": "One remark, several replies; no picture.", "businessUse": "Requests phrased as questions, hints, thanks, apologies.", "pricing": "About 10 items", "chooseWhen": "Name the speech act (request, hint, check) before the replies.", "examAngle": "Echo and tense traps.", "sources": [] },
  { "name": "総合聴解問題 (Part 1)", "what": "Longer meeting, briefing or phone call with a question.", "businessUse": "Decisions, owners, deadlines, plan changes.", "pricing": "About 10 items", "chooseWhen": "Note who / what / by when; listen for やっぱり and じゃあ.", "examAngle": "The first plan mentioned is often not final.", "sources": [] },
  { "name": "状況把握問題 (Part 2)", "what": "Pictures of possible actions plus a conversation.", "businessUse": "What the listener does next.", "pricing": "About 10 items", "chooseWhen": "Name each picture during the preview.", "examAngle": "Finished tasks (もう済んだ) are distractors.", "sources": [] },
  { "name": "資料聴読解問題 (Part 2)", "what": "Table, schedule, chart or price list plus spoken conditions.", "businessUse": "Booking rooms, choosing trains, reading sales charts.", "pricing": "About 10 items", "chooseWhen": "Filter rows by each condition; a preference breaks ties.", "examAngle": "以上／未満 boundaries and 前年比 calculations.", "sources": [] },
  { "name": "総合聴読解問題 (Part 2)", "what": "Longer document plus a conversation that updates it.", "businessUse": "Changed meeting times, new expense rules.", "pricing": "About 10 items", "chooseWhen": "Answer from the updated picture.", "examAngle": "Options copied from the document are traps.", "sources": [] },
  { "name": "語彙・文法問題 (Part 3)", "what": "Gap-fill with business vocabulary and formal grammar.", "businessUse": "Set phrases, collocations, 〜につき, 〜次第.", "pricing": "Several items", "chooseWhen": "Swap the pattern for its plain meaning.", "examAngle": "Near-synonyms that differ in register.", "sources": [] },
  { "name": "表現読解問題 (Part 3)", "what": "Choose the appropriate expression for a document.", "businessUse": "Polite refusals, apologies, requests to clients.", "pricing": "Several items", "chooseWhen": "Read the sentence after the gap for the purpose.", "examAngle": "Correct but blunt options lose.", "sources": [] },
  { "name": "総合読解問題 (Part 3)", "what": "Long reports, minutes, proposals and email threads.", "businessUse": "Finding conclusions, actions and deadlines.", "pricing": "Several items", "chooseWhen": "Read questions first; jump to 結論 or 決定事項.", "examAngle": "Negative endings (見送る) and final-line conditions.", "sources": [] }
];
window.COURSE_DATA.glossary = [
  { "term": "聴解（ちょうかい）", "def": "Listening comprehension; Part 1 of the BJT.", "domain": 1 },
  { "term": "場面把握（ばめんはあく）", "def": "Grasping a scene and choosing what fits it.", "domain": 1 },
  { "term": "発言（はつげん）", "def": "A remark or statement.", "domain": 1 },
  { "term": "婉曲表現（えんきょくひょうげん）", "def": "Indirect expression used to soften refusals or requests.", "domain": 1 },
  { "term": "検討（けんとう）", "def": "Consideration; 検討します is often a soft no.", "domain": 1 },
  { "term": "前倒し（まえだおし）", "def": "Moving a schedule earlier.", "domain": 1 },
  { "term": "延期（えんき）", "def": "Postponement.", "domain": 1 },
  { "term": "納品（のうひん）", "def": "Delivery of goods.", "domain": 1 },
  { "term": "聴読解（ちょうどっかい）", "def": "Listening while reading a picture or document; Part 2 of the BJT.", "domain": 2 },
  { "term": "状況把握（じょうきょうはあく）", "def": "Understanding a situation shown in pictures.", "domain": 2 },
  { "term": "定員（ていいん）", "def": "Capacity of a room or event.", "domain": 2 },
  { "term": "未満（みまん）", "def": "Less than, not inclusive.", "domain": 2 },
  { "term": "前年比（ぜんねんひ）", "def": "Year-on-year comparison; 前年比120% = a 20% rise.", "domain": 2 },
  { "term": "横ばい（よこばい）", "def": "Flat; no meaningful change.", "domain": 2 },
  { "term": "割合（わりあい）", "def": "Ratio or share.", "domain": 2 },
  { "term": "掲示（けいじ）", "def": "A posted notice.", "domain": 2 },
  { "term": "申込書（もうしこみしょ）", "def": "Application form.", "domain": 2 },
  { "term": "読解（どっかい）", "def": "Reading comprehension; Part 3 of the BJT.", "domain": 3 },
  { "term": "つきましては", "def": "Formal 'therefore / in this regard' before a request.", "domain": 3 },
  { "term": "ご査収（さしゅう）ください", "def": "Please check and accept the attached item.", "domain": 3 },
  { "term": "〜次第（しだい）", "def": "As soon as (verb stem); depending on (noun).", "domain": 3 },
  { "term": "〜かねます", "def": "Polite 'cannot'.", "domain": 3 },
  { "term": "〜をもって", "def": "As of (a date); by means of.", "domain": 3 },
  { "term": "議事録（ぎじろく）", "def": "Minutes of a meeting.", "domain": 3 },
  { "term": "見送る（みおくる）", "def": "To decline or pass for now.", "domain": 3 },
  { "term": "各位（かくい）", "def": "To all concerned; addresses a group.", "domain": 3 },
  { "term": "尊敬語（そんけいご）", "def": "Respectful language that raises the other person's actions.", "domain": 4 },
  { "term": "謙譲語（けんじょうご）", "def": "Humble language that lowers your own side's actions.", "domain": 4 },
  { "term": "丁寧語（ていねいご）", "def": "Polite です/ます style.", "domain": 4 },
  { "term": "二重敬語（にじゅうけいご）", "def": "Double honorific, e.g. おっしゃられる; an error.", "domain": 4 },
  { "term": "ウチ／ソト", "def": "Insider/outsider distinction that decides whose actions get honorifics.", "domain": 4 },
  { "term": "報連相（ほうれんそう）", "def": "報告・連絡・相談: reporting, informing and consulting.", "domain": 4 },
  { "term": "稟議書（りんぎしょ）", "def": "Internal document circulated for approval.", "domain": 4 },
  { "term": "決裁（けっさい）", "def": "Final approval by a person with authority.", "domain": 4 },
  { "term": "根回し（ねまわし）", "def": "Informal groundwork to win support before a meeting.", "domain": 4 },
  { "term": "上座（かみざ）", "def": "Seat of honour, usually farthest from the door.", "domain": 4 },
  { "term": "折り返し（おりかえし）", "def": "Calling back.", "domain": 4 },
  { "term": "御中（おんちゅう）", "def": "Used after a company or department name when addressing it.", "domain": 4 }
];
