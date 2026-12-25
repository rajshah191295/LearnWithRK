/* JLPT Original N1: exam facts, study roadmap, official resources, grammar cheat sheet and glossary.
   Facts checked against the official JLPT site (jlpt.jp) in 2026-12; the explanations are our own words. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "JLPT N1",
  "name": "Japanese-Language Proficiency Test, Level N1 (JLPT Original course)",
  "level": "N1, the highest of five levels: understanding Japanese used in a variety of circumstances",
  "status": "Current format since 2010; test times as revised in 2020 (checked 2026-12)",
  "questions": "Multiple choice on a marksheet, in three scored sections: language knowledge (vocabulary and grammar), reading, and listening. About 70 questions in the first paper and about 35 in listening; the number varies by test.",
  "duration": "165 minutes",
  "durationNote": "言語知識（文字・語彙・文法）・読解 110 minutes + 聴解 55 minutes, with a break between the two papers.",
  "scoring": "Scaled score 0–180: language knowledge 0–60, reading 0–60, listening 0–60. To pass you need 100 overall and at least 19 in each of the three sections.",
  "passingScore": 680,
  "price": "Set by each country's local host institution: check your local host.",
  "languages": "Japanese only (all instructions and questions are in Japanese).",
  "delivery": "Paper-based at test sites. Twice a year in Japan (July and December); once or twice a year in other countries and regions.",
  "validity": "Certificates do not expire, but some employers and schools ask for a recent result.",
  "retake": "You can take the test at any later session; there is no waiting rule beyond the test calendar.",
  "officialUrl": "https://www.jlpt.jp/e/",
  "domains": [
    { "n": 1, "title": "Vocabulary and kanji (文字・語彙)", "weight": 20 },
    { "n": 2, "title": "Grammar (文法)", "weight": 20 },
    { "n": 3, "title": "Reading (読解)", "weight": 30 },
    { "n": 4, "title": "Listening (聴解)", "weight": 30 }
  ],
  "audience": "Advanced learners who want to read newspapers, editorials and specialist texts and follow natural-speed conversations, lectures and news; often needed for work, graduate school and some professional licences in Japan.",
  "notes": [
    "Independent study course, not affiliated with or endorsed by the Japan Foundation or JEES.",
    "The real test uses Japanese-only instructions and paper marksheet answers; this course explains in English (or Japanese on the Japanese site) and plays listening audio with your browser's Japanese voice.",
    "Domain weights in this course follow the share of the score: language knowledge is one third of the score, split here into vocabulary (20) and grammar (20); reading and listening are 30 each.",
    "Question counts per section change from test to test; the counts in our mock exams are close to a typical paper, not an official number."
  ],
  "sources": [
    { "title": "JLPT official site (Japan Foundation / JEES)", "url": "https://www.jlpt.jp/e/" },
    { "title": "JLPT: test sections and test times", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
    { "title": "JLPT: scoring and pass marks", "url": "https://www.jlpt.jp/e/guideline/results.html" },
    { "title": "JLPT: N1–N5 level summary", "url": "https://www.jlpt.jp/e/about/levelsummary.html" }
  ],
  "examsIntro": "Two full mock exams of 60 questions each, in the order and style of the real N1: vocabulary, grammar and reading in Japanese, then listening with audio you play once. Each lasts 165 minutes (110 + 55). The course score uses the 100–1,000 scale (100 + 900 × share correct). We set the target at 680, about 64% correct: that is above the real pass level (100 of 180 overall with at least 19 of 60 in each section), so passing our mocks comfortably is a safe sign. The real test scales scores, so treat our score as an estimate.",
  "servicesTitle": "Core grammar patterns"
};

/* Study plan shown on the Roadmap page (14 weeks). */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "Start · how N1 works", hours: "4 h", items: [
    { id: "r1a", t: "Read the exam facts and scoring rules", link: "#reference" },
    { id: "r1b", t: "Reading strategy: short texts and time plan", link: "#learn-d3", auto: "task:3.3" },
    { id: "r1c", t: "Set a daily habit: one column read with a timer", link: "#reference" }] },
  { n: 2, label: "Week", title: "Kanji: society, economy and formal readings", hours: "5 h", items: [
    { id: "r2a", t: "Task 1.1 lessons (kanji readings)", link: "#learn-d1", auto: "task:1.1" },
    { id: "r2b", t: "Flashcards: Domain 1 kanji", link: "#flashcards" }] },
  { n: 3, label: "Week", title: "Vocabulary in context", hours: "5 h", items: [
    { id: "r3a", t: "Task 1.2 lessons (abstract nouns, loanwords, adverbs)", link: "#learn-d1", auto: "task:1.2" }] },
  { n: 4, label: "Week", title: "Paraphrase and usage", hours: "5 h", items: [
    { id: "r4a", t: "Task 1.3 lessons", link: "#learn-d1", auto: "task:1.3" },
    { id: "r4b", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 5, label: "Week", title: "Grammar: time, evaluation, emphasis", hours: "5 h", items: [
    { id: "r5a", t: "Task 2.1 lessons", link: "#learn-d2", auto: "task:2.1" }] },
  { n: 6, label: "Week", title: "Grammar: manner, condition, inevitability", hours: "5 h", items: [
    { id: "r6a", t: "Task 2.2 lessons", link: "#learn-d2", auto: "task:2.2" },
    { id: "r6b", t: "Review the grammar cheat sheet", link: "#reference" }] },
  { n: 7, label: "Week", title: "Sentence building and text grammar", hours: "5 h", items: [
    { id: "r7a", t: "Task 2.3 lessons", link: "#learn-d2", auto: "task:2.3" },
    { id: "r7b", t: "Score 80%+ on the Domain 2 quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 8, label: "Week", title: "Reading: short and mid-length texts", hours: "5 h", items: [
    { id: "r8a", t: "Task 3.1 lessons", link: "#learn-d3", auto: "task:3.1" }] },
  { n: 9, label: "Week", title: "Reading: long, integrated and opinion texts", hours: "6 h", items: [
    { id: "r9a", t: "Task 3.2 lessons", link: "#learn-d3", auto: "task:3.2" },
    { id: "r9b", t: "Score 80%+ on the Domain 3 quiz", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 10, label: "Week", title: "Listening: task, point and gist", hours: "5 h", items: [
    { id: "r10a", t: "Task 4.1 lessons (play every dialogue)", link: "#learn-d4", auto: "task:4.1" }] },
  { n: 11, label: "Week", title: "Listening: quick response and integrated", hours: "5 h", items: [
    { id: "r11a", t: "Task 4.2 lessons", link: "#learn-d4", auto: "task:4.2" }] },
  { n: 12, label: "Week", title: "Real spoken Japanese", hours: "5 h", items: [
    { id: "r12a", t: "Task 4.3 lessons", link: "#learn-d4", auto: "task:4.3" },
    { id: "r12b", t: "Score 80%+ on the Domain 4 quiz", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 13, label: "Week", title: "Mock Exam 1 and review", hours: "6 h", items: [
    { id: "r13a", t: "Sit Mock Exam 1 (165 minutes, no notes)", link: "#exams", auto: "exam:exam1" },
    { id: "r13b", t: "Run a weak-skills quiz on what you missed", link: "#quiz-weak", auto: "quizany:weak" }] },
  { n: 14, label: "Week", title: "Mock Exam 2 and final review", hours: "6 h", items: [
    { id: "r14a", t: "Sit Mock Exam 2", link: "#exams", auto: "exam:exam2" },
    { id: "r14b", t: "Run all flashcards once more", link: "#flashcards" }] }
];

window.COURSE_DATA.resources = [
  { "category": "Official", "title": "JLPT official site", "url": "https://www.jlpt.jp/e/", "why": "Test dates, application by country, results and certificates." },
  { "category": "Official", "title": "Test sections and test times", "url": "https://www.jlpt.jp/e/guideline/testsections.html", "why": "The sections, question types and minutes for each level." },
  { "category": "Official", "title": "Scoring and pass marks", "url": "https://www.jlpt.jp/e/guideline/results.html", "why": "How scaled scores, sectional minimums and pass marks work." },
  { "category": "Official", "title": "N1–N5 level summary", "url": "https://www.jlpt.jp/e/about/levelsummary.html", "why": "What N1 means: the reading and listening abilities expected." },
  { "category": "Official", "title": "Official sample questions (for learners)", "url": "https://www.jlpt.jp/e/samples/forlearners.html", "why": "See the real question formats. Try them after our mocks; we never copy them." },
  { "category": "Official", "title": "Overseas test sites and local hosts", "url": "https://www.jlpt.jp/e/application/overseas_list.html", "why": "Find your local host for dates and fees outside Japan." },
  { "category": "Dictionary data", "title": "JMdict (EDRDG)", "url": "https://www.edrdg.org/jmdict/j_jmdict.html", "why": "Open Japanese–English dictionary data used by many apps." },
  { "category": "Dictionary data", "title": "KANJIDIC2 (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project", "why": "Readings and meanings for over 13,000 kanji." },
  { "category": "Keigo", "title": "敬語の指針 (Agency for Cultural Affairs, PDF)", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf", "why": "The official guidelines on keigo, useful for business listening and reading." },
  { "category": "Learn With RK", "title": "JLPT N1 animated track", "url": "../live-learning/jlpt-n1/index.html", "why": "Our own animated walkthrough of the N1 level, to review on the go." }
];

window.COURSE_DATA.services = [
  { "name": "〜をもって", "what": "as of (a time); by means of", "businessUse": "本日{ほんじつ}をもちまして、受付を終了いたします。", "pricing": "N + をもって (polite: をもちまして)", "chooseWhen": "Formal notices of an end or start date; を限りに stresses 'never again', を皮切りに starts a series.", "examAngle": "Grammar form questions with dates in notices.", "sources": [] },
  { "name": "〜を皮切りに", "what": "starting with …, (then more)", "businessUse": "東京を皮切りに、全国で説明会を開く。", "pricing": "N + を皮切りに(して)", "chooseWhen": "Needs a series that continues; not for a single event.", "examAngle": "Contrast with をもって / を限りに.", "sources": [] },
  { "name": "〜を限りに", "what": "as of … (ending something)", "businessUse": "今月を限りに、このサービスを終了します。", "pricing": "N (time) + を限りに", "chooseWhen": "Ends a habit or service; をもって is the neutral formal 'as of'.", "examAngle": "Form questions; meaning in notices.", "sources": [] },
  { "name": "〜が早いか", "what": "the instant …", "businessUse": "会議が終わるが早いか、彼は部屋を出ていった。", "pricing": "V-dict / V-た + が早いか", "chooseWhen": "Written narrative about others; no requests or intentions after it.", "examAngle": "Second clause must be a fact.", "sources": [] },
  { "name": "〜や否や", "what": "no sooner … than", "businessUse": "新製品が発表されるや否や、注文が殺到した。", "pricing": "V-dict + や否や", "chooseWhen": "Very formal; なり is for one person's surprising act.", "examAngle": "Choose among N1 'as soon as' forms.", "sources": [] },
  { "name": "〜なり", "what": "right after (unexpected act)", "businessUse": "部長は席に着くなり、資料を読み始めた。", "pricing": "V-dict + なり", "chooseWhen": "Same subject; not for yourself or the future.", "examAngle": "Trap: used with a request or plan.", "sources": [] },
  { "name": "〜ならでは", "what": "unique to, only … could", "businessUse": "老舗{しにせ}ならではの味を守り続けている。", "pricing": "N + ならでは(の)", "chooseWhen": "Positive uniqueness; ならいざしらず is 'it would be one thing if'.", "examAngle": "Form before a noun: ならではの.", "sources": [] },
  { "name": "〜に足る", "what": "worthy of, adequate for", "businessUse": "彼は信頼に足る人物だ。", "pricing": "V-dict / N + に足る", "chooseWhen": "Judgement of worth; に堪える is 'can stand / worth (seeing)'.", "examAngle": "Collocations: 信頼に足る, 満足に足る.", "sources": [] },
  { "name": "〜にかたくない", "what": "not hard to (imagine)", "businessUse": "現場の苦労は想像にかたくない。", "pricing": "想像 / 察する + にかたくない", "chooseWhen": "Only with imagining/guessing words.", "examAngle": "Fixed phrase 想像にかたくない.", "sources": [] },
  { "name": "〜を禁じ得ない", "what": "cannot help feeling", "businessUse": "被害の大きさに驚きを禁じ得ない。", "pricing": "feeling N + を禁じ得ない", "chooseWhen": "Strong, formal feelings; てやまない is a lasting wish.", "examAngle": "Takes を and a feeling noun.", "sources": [] },
  { "name": "〜てやまない", "what": "never cease to (wish, hope)", "businessUse": "皆様のご健康を願ってやみません。", "pricing": "V-て + やまない", "chooseWhen": "Speeches and letters; verbs of wishing or loving.", "examAngle": "Set phrases at the end of speeches.", "sources": [] },
  { "name": "〜たりとも", "what": "not even one", "businessUse": "一日たりとも練習を休まなかった。", "pricing": "一 + counter + たりとも + negative", "chooseWhen": "Needs a minimum unit; すら is a general 'even'.", "examAngle": "Trap: used with 三日 or an affirmative.", "sources": [] },
  { "name": "〜といえども", "what": "even though it is", "businessUse": "専門家といえども、予測は難しい。", "pricing": "N / plain form + といえども", "chooseWhen": "Formal 'even'; often followed by duty or difficulty.", "examAngle": "★ questions: right after its noun.", "sources": [] },
  { "name": "〜にして", "what": "only at (this point); and at the same time", "businessUse": "創業{そうぎょう}十年にして、ようやく黒字になった。", "pricing": "N + にして", "chooseWhen": "Marks the level at which something finally happens.", "examAngle": "Meaning in context.", "sources": [] },
  { "name": "〜んばかりに", "what": "as if about to", "businessUse": "彼女はあふれんばかりの笑顔で迎えてくれた。", "pricing": "V-ない stem + んばかりに／の (する→せん)", "chooseWhen": "Almost happens; とばかりに is 'as if saying'.", "examAngle": "Form: ない-stem; の before a noun.", "sources": [] },
  { "name": "〜とばかりに", "what": "as if to say", "businessUse": "客は待っていたとばかりに質問を始めた。", "pricing": "quoted phrase + とばかりに", "chooseWhen": "Attitude shows the words; んばかり is physical near-action.", "examAngle": "ここぞとばかりに is common.", "sources": [] },
  { "name": "〜きらいがある", "what": "has an (undesirable) tendency", "businessUse": "彼は結論を急ぐきらいがある。", "pricing": "V-dict / Nの + きらいがある", "chooseWhen": "Critical; がちだ is neutral and common.", "examAngle": "Negative context needed.", "sources": [] },
  { "name": "〜ようが／〜ようと", "what": "no matter …", "businessUse": "何と言われようが、方針は変えない。", "pricing": "V-volitional + が／と (い-adj: 〜かろうが)", "chooseWhen": "Concession; 〜ても is neutral.", "examAngle": "Form: volitional, often with どんなに/何と.", "sources": [] },
  { "name": "〜であれ", "what": "whatever/whoever … is", "businessUse": "理由が何であれ、遅刻は困る。", "pricing": "N + であれ", "chooseWhen": "With question words or A であれ B であれ.", "examAngle": "Paired with 何/誰/どんな.", "sources": [] },
  { "name": "〜ならいざしらず", "what": "… would be one thing, but", "businessUse": "新人ならいざしらず、ベテランが同じミスをするとは。", "pricing": "N + ならいざしらず", "chooseWhen": "Contrasts an excusable case with the real one.", "examAngle": "Not to be confused with ならでは.", "sources": [] },
  { "name": "〜ないまでも", "what": "even if not …, at least", "businessUse": "毎日とは言わないまでも、週に一度は連絡してほしい。", "pricing": "V-ない + までも", "chooseWhen": "Followed by a lower expected level (せめて, 〜くらいは).", "examAngle": "Look for せめて in the second clause.", "sources": [] },
  { "name": "〜とあれば", "what": "if it is (for) …", "businessUse": "お客様のためとあれば、休日でも対応します。", "pricing": "N / plain + とあれば", "chooseWhen": "A special reason motivates an action.", "examAngle": "Often 〜のためとあれば.", "sources": [] },
  { "name": "〜なくして(は)", "what": "without … (impossible)", "businessUse": "皆様のご協力なくして、成功はありえません。", "pricing": "N + なくして(は)", "chooseWhen": "Ends in a negative or ありえない.", "examAngle": "Essential nouns: 努力, 協力, 理解.", "sources": [] },
  { "name": "〜ずにはおかない", "what": "will inevitably (cause)", "businessUse": "この作品は見る人を感動させずにはおかない。", "pricing": "V-ない stem + ずにはおかない (する→せず)", "chooseWhen": "Subject is a thing or work; ずにはいられない is the speaker's urge.", "examAngle": "Causative verbs are common.", "sources": [] },
  { "name": "〜ないではすまない", "what": "cannot get away without", "businessUse": "迷惑をかけたのだから、謝らないではすまない。", "pricing": "V-ない + ではすまない (also ずにはすまない)", "chooseWhen": "Social duty; ずにはおかない is inevitability.", "examAngle": "Meaning in context.", "sources": [] },
  { "name": "〜を余儀なくされる", "what": "be forced to", "businessUse": "台風のため、大会は延期を余儀なくされた。", "pricing": "N (change) + を余儀なくされる", "chooseWhen": "Passive: the one forced is the subject.", "examAngle": "Passive vs causative (させる).", "sources": [] },
  { "name": "〜までもない／〜には及ばない", "what": "no need to", "businessUse": "わざわざお越しいただくには及びません。", "pricing": "V-dict + までもない／には及ばない", "chooseWhen": "までもない: obvious; には及ばない: polite 'no need'.", "examAngle": "Set phrase 言うまでもない.", "sources": [] },
  { "name": "〜べく／〜べからず", "what": "in order to / must not", "businessUse": "期待に応えるべく、全力を尽くします。", "pricing": "V-dict + べく／べからず (する→すべく)", "chooseWhen": "べく cannot end in a request; べからず is for signs.", "examAngle": "Form and register.", "sources": [] },
  { "name": "〜にほかならない", "what": "is nothing other than", "businessUse": "この成果は、皆さんの努力の結果にほかならない。", "pricing": "N + にほかならない (also 〜からにほかならない)", "chooseWhen": "Strong assertion; にすぎない belittles.", "examAngle": "Text grammar: matching the writer's tone.", "sources": [] },
  { "name": "ひいては", "what": "and by extension", "businessUse": "社員の健康は、ひいては会社の成長につながる。", "pricing": "A、ひいては B", "chooseWhen": "Same direction, bigger scope; ましてや is a harder case.", "examAngle": "Connective blanks in text grammar.", "sources": [] }
];

window.COURSE_DATA.glossary = [
  { "term": "文字{もじ}・語彙{ごい}", "def": "vocabulary and kanji section", "domain": 1 },
  { "term": "漢字読{かんじよ}み", "def": "kanji reading question type", "domain": 1 },
  { "term": "文脈規定{ぶんみゃくきてい}", "def": "word in context: fill the blank", "domain": 1 },
  { "term": "言{い}い換{か}え類義{るいぎ}", "def": "paraphrase: closest meaning", "domain": 1 },
  { "term": "用法{ようほう}", "def": "usage: which sentence uses the word correctly", "domain": 1 },
  { "term": "熟字訓{じゅくじくん}", "def": "whole-word reading (為替, 名残)", "domain": 1 },
  { "term": "音読{おんよ}み／訓読{くんよ}み", "def": "on-reading / kun-reading", "domain": 1 },
  { "term": "送{おく}り仮名{がな}", "def": "okurigana, kana after a kanji stem", "domain": 1 },
  { "term": "複合動詞{ふくごうどうし}", "def": "compound verb (取り組む, 見合わせる)", "domain": 1 },
  { "term": "擬態語{ぎたいご}", "def": "mimetic word for manner or state (ぎくしゃく)", "domain": 1 },
  { "term": "削減{さくげん}", "def": "reduction, cut", "domain": 1 },
  { "term": "抑制{よくせい}", "def": "restraint, curbing", "domain": 1 },
  { "term": "緩和{かんわ}", "def": "easing, relaxation", "domain": 1 },
  { "term": "衰退{すいたい}", "def": "decline", "domain": 1 },
  { "term": "促{うなが}す", "def": "to urge, prompt", "domain": 1 },
  { "term": "賄{まかな}う", "def": "to cover (costs)", "domain": 1 },
  { "term": "携{たずさ}わる", "def": "to be engaged in", "domain": 1 },
  { "term": "培{つちか}う", "def": "to cultivate (skills, trust)", "domain": 1 },
  { "term": "遂{と}げる", "def": "to accomplish", "domain": 1 },
  { "term": "潔{いさぎよ}い", "def": "graceful in accepting; clean", "domain": 1 },
  { "term": "著{いちじる}しい", "def": "remarkable, marked", "domain": 1 },
  { "term": "顧{かえり}みる", "def": "to look back; to take into account", "domain": 1 },
  { "term": "兆{きざ}し", "def": "sign (of change)", "domain": 1 },
  { "term": "弊害{へいがい}", "def": "harmful effect", "domain": 1 },
  { "term": "打開{だかい}", "def": "breaking a deadlock", "domain": 1 },
  { "term": "見通{みとお}し", "def": "outlook, prospect", "domain": 1 },
  { "term": "採算{さいさん}", "def": "profitability", "domain": 1 },
  { "term": "目処{めど}", "def": "prospect, target", "domain": 1 },
  { "term": "根回{ねまわ}し", "def": "groundwork before a decision", "domain": 1 },
  { "term": "一向{いっこう}に", "def": "not at all (with negative)", "domain": 1 },
  { "term": "到底{とうてい}", "def": "utterly (with negative)", "domain": 1 },
  { "term": "おのずと", "def": "naturally, of itself", "domain": 1 },
  { "term": "腑{ふ}に落{お}ちない", "def": "not convinced", "domain": 1 },
  { "term": "気{き}が置{お}けない", "def": "easy to be with, no need to hold back", "domain": 1 },
  { "term": "文法形式{ぶんぽうけいしき}の判断{はんだん}", "def": "choosing the grammar form", "domain": 2 },
  { "term": "文{ぶん}の組{く}み立{た}て", "def": "sentence building (★ question)", "domain": 2 },
  { "term": "文章{ぶんしょう}の文法{ぶんぽう}", "def": "grammar in a text", "domain": 2 },
  { "term": "敬語{けいご}", "def": "honorific language (尊敬語, 謙譲語, 丁寧語)", "domain": 2 },
  { "term": "謙譲語{けんじょうご}", "def": "humble language (存じます, 賜る)", "domain": 2 },
  { "term": "接続詞{せつぞくし}", "def": "conjunction, connective", "domain": 2 },
  { "term": "〜をもって", "def": "as of; by means of", "domain": 2 },
  { "term": "〜ならでは", "def": "unique to", "domain": 2 },
  { "term": "〜んばかりに", "def": "as if about to", "domain": 2 },
  { "term": "〜たりとも", "def": "not even one", "domain": 2 },
  { "term": "〜を余儀{よぎ}なくされる", "def": "be forced to", "domain": 2 },
  { "term": "読解{どっかい}", "def": "reading comprehension section", "domain": 3 },
  { "term": "内容理解{ないようりかい}", "def": "content comprehension (short, mid, long texts)", "domain": 3 },
  { "term": "統合理解{とうごうりかい}", "def": "integrated comprehension (two texts / combined listening)", "domain": 3 },
  { "term": "主張理解{しゅちょうりかい}", "def": "understanding the writer's claim", "domain": 3 },
  { "term": "情報検索{じょうほうけんさく}", "def": "information retrieval", "domain": 3 },
  { "term": "筆者{ひっしゃ}", "def": "the writer", "domain": 3 },
  { "term": "下線部{かせんぶ}", "def": "the underlined part", "domain": 3 },
  { "term": "設問{せつもん}", "def": "a test question", "domain": 3 },
  { "term": "前提{ぜんてい}", "def": "assumption, premise", "domain": 3 },
  { "term": "未満{みまん}", "def": "under (exclusive)", "domain": 3 },
  { "term": "必須{ひっす}", "def": "required", "domain": 3 },
  { "term": "〜とは限{かぎ}らない", "def": "not always", "domain": 3 },
  { "term": "聴解{ちょうかい}", "def": "listening section", "domain": 4 },
  { "term": "課題理解{かだいりかい}", "def": "task-based comprehension", "domain": 4 },
  { "term": "ポイント理解{りかい}", "def": "point comprehension", "domain": 4 },
  { "term": "概要理解{がいようりかい}", "def": "gist comprehension", "domain": 4 },
  { "term": "即時応答{そくじおうとう}", "def": "quick response", "domain": 4 },
  { "term": "〜かねる", "def": "cannot (polite refusal)", "domain": 4 },
  { "term": "検討{けんとう}させていただきます", "def": "we will consider it (often a soft no)", "domain": 4 },
  { "term": "承知{しょうち}しました", "def": "understood, certainly", "domain": 4 },
  { "term": "〜ちゃう／〜とく", "def": "spoken forms of 〜てしまう / 〜ておく", "domain": 4 },
  { "term": "言{い}い換{か}えれば", "def": "in other words (lecture signpost)", "domain": 4 },
  { "term": "得点区分{とくてんくぶん}", "def": "scoring section (each needs 19/60 at N1)", "domain": 4 },
  { "term": "尺度得点{しゃくどとくてん}", "def": "scaled score", "domain": 4 }
];
