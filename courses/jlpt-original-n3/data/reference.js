/* JLPT Original N3: test facts, study roadmap, official resources, grammar cheat sheet and glossary.
   Facts checked against https://www.jlpt.jp/e/ in 2026-12 (see examInfo.sources). Everything else is our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "JLPT N3",
  "name": "Japanese-Language Proficiency Test, level N3",
  "level": "N3: the bridge between basic (N5, N4) and advanced (N2, N1) Japanese",
  "status": "Held regularly (checked 2026-12)",
  "questions": "Three papers: Language Knowledge (vocabulary and kanji), Language Knowledge (grammar) and Reading, and Listening. About 100 questions in all; the number varies by test. Multiple choice, four options in most items (three in quick response).",
  "duration": "140 minutes",
  "durationNote": "文字・語彙 (vocabulary) 30 min + 文法・読解 (grammar and reading) 70 min + 聴解 (listening) 40 min, the timing used since 2020. Breaks between papers are not included.",
  "scoring": "Scaled score 0–180 in three sections of 0–60 each: Language Knowledge (vocabulary and grammar), Reading, and Listening. To pass you need **95 points overall** and at least **19 points in each section**.",
  "passingScore": 640,
  "price": "Set by each local host institution and different in every country: check your local host.",
  "languages": "The test is entirely in Japanese, including the instructions. Answers are marked on a paper answer sheet.",
  "delivery": "Paper-based test at test sites. In Japan it is held twice a year (July and December); many other countries hold it once or twice a year.",
  "validity": "Results do not expire, but some employers and schools ask for a recent certificate.",
  "retake": "You can sit the test again at any later session.",
  "officialUrl": "https://www.jlpt.jp/e/",
  "domains": [
    { "n": 1, "title": "Vocabulary and kanji (文字・語彙)", "weight": 20 },
    { "n": 2, "title": "Grammar (文法)", "weight": 20 },
    { "n": 3, "title": "Reading (読解)", "weight": 30 },
    { "n": 4, "title": "Listening (聴解)", "weight": 30 }
  ],
  "audience": "Learners who can read and understand everyday Japanese written texts and natural-speed conversations on familiar topics: roughly 650 kanji and 3,700 words. A common goal for people working or studying in Japan.",
  "notes": [
    "Independent study course, not affiliated with or endorsed by the Japan Foundation or JEES.",
    "The real test uses Japanese-only instructions and paper answer sheets (marksheet). Our mock exams are in Japanese like the real test, but they run in the browser and listening audio is played by your browser's Japanese voice.",
    "In the real test, quick-response items (即時応答) have three spoken options and utterance items (発話表現) show a picture; here every question has four printed options, and pictures are replaced by a spoken description of the situation.",
    "Question counts per section vary by test; the official guide describes the question types, not a fixed number."
  ],
  "sources": [
    { "title": "JLPT official site (Japan Foundation / JEES)", "url": "https://www.jlpt.jp/e/" },
    { "title": "JLPT: test sections and test time", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
    { "title": "JLPT: scoring and pass marks", "url": "https://www.jlpt.jp/e/guideline/results.html" },
    { "title": "JLPT: N1–N5 level summary", "url": "https://www.jlpt.jp/e/about/levelsummary.html" }
  ],
  "examsIntro": "Two full mock exams in the N3 order, 52 questions each and 140 minutes (the official total for all three papers). Mock Exam 1 follows the full official format with every N3 question type. Questions and explanations are in Japanese, like the real test; listening scripts are in the explanations. Your result is shown on the engine's 100–1,000 scale (100 + 900 × share correct). The real test uses 0–180 with a pass mark of 95 and section minimums, so a pass here is set at 640 (about 60% correct), a safe target a little above the real pass share. Aim to be comfortably above it in every domain, not just overall.",
  "servicesTitle": "Core grammar patterns"
};

/* Study plan: 10 weeks. `auto` ticks: task:<id> = lessons read · quiz:<domain> = 80%+ · exam:<id> = sat. */
window.COURSE_DATA.roadmap = [
  { n: 0, label: "Start", title: "Orientation and baseline", hours: "1–2 h", items: [
    { id: "r0a", t: "Read 'How N3 reading works' and 'How N3 listening works'", link: "#lesson-3.1.1" },
    { id: "r0b", t: "Try the Domain 1 quiz cold to see your starting point", link: "#quiz-d1" }] },
  { n: 1, label: "Week", title: "Kanji by theme (Domain 1)", hours: "4–5 h", items: [
    { id: "r1a", t: "Task 1.1 lessons: work, daily life, society kanji and reading traps", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1b", t: "Run the Domain 1 flashcards once", link: "#flashcards" }] },
  { n: 2, label: "Week", title: "Vocabulary in context (Domain 1)", hours: "4–5 h", items: [
    { id: "r2a", t: "Task 1.2 lessons: collocations, compound verbs, onomatopoeia, paraphrase", link: "#learn-d1", auto: "task:1.2" },
    { id: "r2b", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 3, label: "Week", title: "Grammar patterns, part 1 (Domain 2)", hours: "5 h", items: [
    { id: "r3a", t: "Lessons 2.1.1–2.1.4: time, cause, contrast, viewpoint", link: "#learn-d2" },
    { id: "r3b", t: "Write one sentence of your own for each pattern", link: "#reference" }] },
  { n: 4, label: "Week", title: "Grammar patterns, part 2, and test techniques (Domain 2)", hours: "5 h", items: [
    { id: "r4a", t: "Finish Task 2.1: judgement, passive and keigo, favours", link: "#learn-d2", auto: "task:2.1" },
    { id: "r4b", t: "Task 2.2: ★ sentence building and grammar in a text", link: "#learn-d2", auto: "task:2.2" },
    { id: "r4c", t: "Score 80%+ on the Domain 2 quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 5, label: "Week", title: "Reading by text length (Domain 3)", hours: "5 h", items: [
    { id: "r5a", t: "Task 3.1 lessons: time plan, short, mid and long texts", link: "#learn-d3", auto: "task:3.1" },
    { id: "r5b", t: "Time yourself: one mid-length text in 7 minutes", link: "#quiz-d3" }] },
  { n: 6, label: "Week", title: "Reading skills (Domain 3)", hours: "4–5 h", items: [
    { id: "r6a", t: "Task 3.2 lessons: information retrieval, reference words, written style", link: "#learn-d3", auto: "task:3.2" },
    { id: "r6b", t: "Score 80%+ on the Domain 3 quiz", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 7, label: "Week", title: "Listening question types (Domain 4)", hours: "5 h", items: [
    { id: "r7a", t: "Task 4.1 lessons: format, task, point and gist listening", link: "#learn-d4", auto: "task:4.1" },
    { id: "r7b", t: "Play every dialogue twice: once without the script, once with it", link: "#learn-d4" }] },
  { n: 8, label: "Week", title: "Real spoken Japanese (Domain 4)", hours: "5 h", items: [
    { id: "r8a", t: "Task 4.2 lessons: utterances, quick response, casual speech, keigo", link: "#learn-d4", auto: "task:4.2" },
    { id: "r8b", t: "Score 80%+ on the Domain 4 quiz", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 9, label: "Week", title: "Mock Exam 1 and review", hours: "5 h", items: [
    { id: "r9a", t: "Sit Mock Exam 1 (140 minutes, no notes)", link: "#exams", auto: "exam:exam1" },
    { id: "r9b", t: "Take a weak-skills quiz on your missed questions", link: "#quiz-weak", auto: "quizany:weak" }] },
  { n: 10, label: "Week", title: "Mock Exam 2 and final polish", hours: "5 h", items: [
    { id: "r10a", t: "Sit Mock Exam 2 under test conditions", link: "#exams", auto: "exam:exam2" },
    { id: "r10b", t: "Run all flashcards marked unknown, then the grammar cheat sheet", link: "#flashcards" }] }
];

window.COURSE_DATA.resources = [
  { "category": "Official test", "title": "JLPT official site (English)", "url": "https://www.jlpt.jp/e/", "why": "Test dates, registration links, results and news from the organisers." },
  { "category": "Official test", "title": "Test sections and test time", "url": "https://www.jlpt.jp/e/guideline/testsections.html", "why": "The papers, timings and question types for each level." },
  { "category": "Official test", "title": "Scoring and pass marks", "url": "https://www.jlpt.jp/e/guideline/results.html", "why": "How the 0–180 scaled score, sectional minimums and pass marks work." },
  { "category": "Official test", "title": "N1–N5 level summary", "url": "https://www.jlpt.jp/e/about/levelsummary.html", "why": "What 'can read and understand' means at N3, in the organisers' words." },
  { "category": "Official test", "title": "Official sample questions (link only)", "url": "https://www.jlpt.jp/e/samples/forlearners.html", "why": "Try the official samples there to see the real layout; we never copy them." },
  { "category": "Official test", "title": "Overseas test sites and local hosts", "url": "https://www.jlpt.jp/e/application/overseas_list.html", "why": "Find your country's host institution for dates, fees and registration." },
  { "category": "Dictionaries", "title": "JMdict (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project", "why": "Free Japanese–English dictionary data behind many learner apps." },
  { "category": "Dictionaries", "title": "KANJIDIC2 (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project", "why": "Readings and meanings for every kanji, to check our tables." },
  { "category": "Learn With RK", "title": "JLPT N3 animated track", "url": "../live-learning/jlpt-n3/index.html", "why": "The site's own animated walk-through of N3 topics, a good warm-up before each week." }
];

/* Grammar cheat sheet (shown under "Core grammar patterns"): name = pattern, what = meaning,
   businessUse = example, pricing = form, chooseWhen = vs similar patterns, examAngle = how it is tested. */
window.COURSE_DATA.services = [
  { "name": "〜うちに", "what": "while a state lasts; before it changes", "businessUse": "日本{にほん}にいるうちに、富士山{ふじさん}に登{のぼ}りたい。", "pricing": "V dict / ている / ない · い-adj · な-adj な · N の + うちに", "chooseWhen": "Use for a chance that will end. あいだに marks a stretch of time without that 'do it now' feeling.", "examAngle": "Blank before a good state (温かいうちに). ないうちに = before something happens.", "sources": [] },
  { "name": "〜最中{さいちゅう}に", "what": "right in the middle of (and something interrupts)", "businessUse": "会議{かいぎ}の最中{さいちゅう}に電話{でんわ}が鳴{な}った。", "pricing": "V ている + 最中に · N の + 最中に", "chooseWhen": "Stronger than 〜ている時に; almost always followed by an interruption.", "examAngle": "Paired with an unexpected event in the second half.", "sources": [] },
  { "name": "〜たとたん(に)", "what": "the moment that, just as", "businessUse": "家{いえ}を出{で}たとたん、雨{あめ}が降{ふ}り出{だ}した。", "pricing": "V た-form + とたん", "chooseWhen": "The result is unexpected and not the speaker's plan; for plans use 〜たらすぐ.", "examAngle": "Wrong if the sentence ends with a request, invitation or intention.", "sources": [] },
  { "name": "〜ところだ", "what": "about to / in the middle of / just did", "businessUse": "今{いま}、駅{えき}に着{つ}いたところです。", "pricing": "V dict / ている / た + ところだ", "chooseWhen": "The verb form sets the stage: dict = about to, ている = doing, た = just finished.", "examAngle": "Options differ only in the verb form before ところ.", "sources": [] },
  { "name": "〜てからでないと", "what": "not until after; only once", "businessUse": "予約{よやく}してからでないと入{はい}れません。", "pricing": "V て-form + からでないと + negative", "chooseWhen": "Stresses a required first step; 〜てから is neutral sequence.", "examAngle": "The second half must be negative or 'impossible'.", "sources": [] },
  { "name": "〜おかげで", "what": "thanks to (good result)", "businessUse": "先輩{せんぱい}のおかげで、仕事{しごと}にすぐ慣{な}れた。", "pricing": "plain form + おかげで · N の + おかげで", "chooseWhen": "Good result with gratitude; せいで for bad results.", "examAngle": "Decide by the result clause at the end of the sentence.", "sources": [] },
  { "name": "〜せいで", "what": "because of, the fault of (bad result)", "businessUse": "寝不足{ねぶそく}のせいで、頭{あたま}が痛{いた}い。", "pricing": "plain form + せいで · N の + せいで", "chooseWhen": "Bad result and blame; ため is neutral and formal.", "examAngle": "Paired with おかげで as the classic distractor.", "sources": [] },
  { "name": "〜ため(に)", "what": "because of (formal) / in order to", "businessUse": "工事{こうじ}のため、通行止{つうこうど}めです。", "pricing": "plain form + ため · N の + ため", "chooseWhen": "Cause in notices and news; purpose with a volitional dictionary-form verb.", "examAngle": "Notices in reading use ため for reasons.", "sources": [] },
  { "name": "〜ば〜ほど", "what": "the more …, the more …", "businessUse": "練習{れんしゅう}すればするほど、上手{じょうず}になる。", "pricing": "Vば + V dict + ほど · い-adj ければ + い + ほど", "chooseWhen": "Proportional change; the same word is repeated.", "examAngle": "A favourite ★ chunk; options with two different verbs are wrong.", "sources": [] },
  { "name": "〜としたら", "what": "if we suppose that", "businessUse": "留学{りゅうがく}するとしたら、どこがいいですか。", "pricing": "plain form + としたら／とすれば", "chooseWhen": "A hypothesis, often unlikely; たら is a general condition.", "examAngle": "Paired with questions or guesses in the second half.", "sources": [] },
  { "name": "〜のに", "what": "even though (speaker's disappointment)", "businessUse": "頑張{がんば}ったのに、失敗{しっぱい}した。", "pricing": "plain form + のに (な-adj / N + なのに)", "chooseWhen": "The speaker's own frustration; くせに criticises others.", "examAngle": "Contrast with an unhappy feeling.", "sources": [] },
  { "name": "〜くせに", "what": "even though (criticism of someone)", "businessUse": "知{し}っているくせに、教{おし}えてくれない。", "pricing": "plain form + くせに (N の, な-adj な)", "chooseWhen": "About another person, with blame; impolite to superiors.", "examAngle": "Wrong when the subject is 私 or the tone is neutral.", "sources": [] },
  { "name": "〜わりに(は)", "what": "considering, for (a …)", "businessUse": "この店{みせ}は安{やす}いわりにおいしい。", "pricing": "plain form + わりに · N の + わりに", "chooseWhen": "Neutral evaluation against expectation.", "examAngle": "Appears in ★ items after a subject + adjective clause.", "sources": [] },
  { "name": "〜について／〜に関{かん}して", "what": "about, regarding", "businessUse": "新{あたら}しいアプリについて説明{せつめい}します。", "pricing": "N + について／に関して", "chooseWhen": "With speaking, thinking or research verbs; に関して is more formal.", "examAngle": "Distractor against に対して and にとって.", "sources": [] },
  { "name": "〜に対{たい}して", "what": "towards; in contrast to", "businessUse": "お客様{きゃくさま}に対{たい}して丁寧{ていねい}に話{はな}す。", "pricing": "N + に対して", "chooseWhen": "An action or attitude aimed at someone.", "examAngle": "Second half is an action (答える, 怒る), not an evaluation.", "sources": [] },
  { "name": "〜にとって", "what": "for, from the point of view of", "businessUse": "私{わたし}にとって、家族{かぞく}は一番{いちばん}大切{たいせつ}だ。", "pricing": "N + にとって", "chooseWhen": "Followed by an evaluation (大切だ, 難しい).", "examAngle": "Choose it when the second half judges something.", "sources": [] },
  { "name": "〜として", "what": "as (a role or status)", "businessUse": "代表{だいひょう}として会議{かいぎ}に出{で}る。", "pricing": "N + として", "chooseWhen": "A role or capacity, not a viewpoint.", "examAngle": "Distractor in にとって items.", "sources": [] },
  { "name": "〜によると", "what": "according to", "businessUse": "ニュースによると、明日{あした}は雪{ゆき}だそうだ。", "pricing": "N + によると／によれば", "chooseWhen": "Introduces a source; the sentence ends in hearsay.", "examAngle": "Look for そうだ / らしい / ということだ at the end.", "sources": [] },
  { "name": "〜はずだ／〜はずがない", "what": "should be (logical) / there's no way", "businessUse": "もう着{つ}いているはずだ。", "pricing": "plain form + はず (N の, な-adj な)", "chooseWhen": "Expectation from facts; に違いない is personal conviction.", "examAngle": "Distractor against わけだ.", "sources": [] },
  { "name": "〜わけだ", "what": "so that's why; no wonder", "businessUse": "十年{じゅうねん}住{す}んでいたなら、上手{じょうず}なわけだ。", "pricing": "plain form + わけだ", "chooseWhen": "A conclusion after learning a reason; はず predicts before knowing.", "examAngle": "Follows a sentence that gives a new fact.", "sources": [] },
  { "name": "〜わけではない", "what": "it doesn't mean that; not necessarily", "businessUse": "嫌{きら}いなわけではない。", "pricing": "plain form + わけではない", "chooseWhen": "Partial denial; often after 〜からといって.", "examAngle": "Common in reading options and listening explanations.", "sources": [] },
  { "name": "〜わけにはいかない", "what": "can't (for social or moral reasons)", "businessUse": "大事{だいじ}な会議{かいぎ}だから、休{やす}むわけにはいかない。", "pricing": "V dict / ない + わけにはいかない", "chooseWhen": "Duty or manners, not ability (できない).", "examAngle": "A frequent ★ chunk: わけ + には + いかない.", "sources": [] },
  { "name": "〜べきだ", "what": "should, ought to", "businessUse": "約束{やくそく}は守{まも}るべきだ。", "pricing": "V dict + べきだ (する → すべき)", "chooseWhen": "Moral or strong advice; ほうがいい is softer.", "examAngle": "Writer's opinion marker in essays.", "sources": [] },
  { "name": "〜に違{ちが}いない", "what": "must be, surely", "businessUse": "あの行列{ぎょうれつ}は人気{にんき}の店{みせ}に違{ちが}いない。", "pricing": "plain form + に違いない (N / な-adj directly)", "chooseWhen": "Strong personal conviction; はず is based on logic.", "examAngle": "Distractor in はず / わけ items.", "sources": [] },
  { "name": "〜らしい／〜ようだ／〜っぽい", "what": "seems (hearsay / evidence / casual -ish)", "businessUse": "今日{きょう}は風邪{かぜ}っぽい。", "pricing": "plain form + らしい · ようだ · N / ます-stem + っぽい", "chooseWhen": "らしい = heard; ようだ = I judge from evidence; っぽい = casual tendency.", "examAngle": "Tested in listening and in 子どもっぽい-type vocabulary.", "sources": [] },
  { "name": "使役受身{しえきうけみ} 〜させられる", "what": "be made to do (against one's will)", "businessUse": "子{こ}どものころ、ピアノを練習{れんしゅう}させられた。", "pricing": "Group 1: 書かされる · Group 2: 食べさせられる · させられる", "chooseWhen": "The subject did it unwillingly; causative させる = make someone do.", "examAngle": "Options mix passive, causative and causative-passive.", "sources": [] },
  { "name": "〜させていただく", "what": "humbly do (with permission)", "businessUse": "本日{ほんじつ}は早{はや}めに帰{かえ}らせていただきます。", "pricing": "causative て-form + いただく", "chooseWhen": "Your own action, politely; 〜ていただく = someone does it for you.", "examAngle": "Keigo items at work and on the phone.", "sources": [] },
  { "name": "〜ていただけませんか", "what": "could you please (polite request)", "businessUse": "もう一度{いちど}説明{せつめい}していただけませんか。", "pricing": "V て-form + いただけませんか", "chooseWhen": "Requests to superiors or strangers; 〜てもらえる？ to friends.", "examAngle": "Utterance items: choose it when the other person should act.", "sources": [] },
  { "name": "〜ように (purpose / 言う)", "what": "so that / tell someone to", "businessUse": "忘{わす}れないように、メモしておく。", "pricing": "V dict / ない / potential + ように", "chooseWhen": "ように with negatives, potentials and non-volitional verbs; ために with volitional verbs.", "examAngle": "Options 〜ないために / 〜できるために are usually wrong.", "sources": [] },
  { "name": "〜ようになる", "what": "come to (a gradual change)", "businessUse": "納豆{なっとう}が食{た}べられるようになった。", "pricing": "V dict / potential / ない + ようになる", "chooseWhen": "Change in ability or habit; ことになる = decided by circumstances.", "examAngle": "Text-grammar endings: ようになった vs ようにした vs ことにした.", "sources": [] },
  { "name": "〜ずに", "what": "without doing (written 〜ないで)", "businessUse": "朝{あさ}ご飯{はん}を食{た}べずに出{で}かけた。", "pricing": "V ない-stem + ずに (する → せずに)", "chooseWhen": "Written style; 〜ないで in speech.", "examAngle": "Paraphrase and reading items.", "sources": [] },
  { "name": "〜にもかかわらず", "what": "despite", "businessUse": "雨{あめ}にもかかわらず、大勢{おおぜい}の人{ひと}が集{あつ}まった。", "pricing": "plain form / N + にもかかわらず", "chooseWhen": "Formal 'despite'; のに is spoken and carries feeling.", "examAngle": "Signals a surprising fact in reading texts.", "sources": [] }
];

window.COURSE_DATA.glossary = [
  { "term": "文字{もじ}・語彙{ごい}", "def": "The vocabulary and kanji paper (30 minutes at N3).", "domain": 1 },
  { "term": "漢字読{かんじよ}み", "def": "Kanji reading: choose the reading of an underlined word.", "domain": 1 },
  { "term": "表記{ひょうき}", "def": "Orthography: choose the kanji for a word written in hiragana.", "domain": 1 },
  { "term": "文脈規定{ぶんみゃくきてい}", "def": "Word in context: choose the word that fits the blank.", "domain": 1 },
  { "term": "言{い}い換{か}え類義{るいぎ}", "def": "Paraphrase: choose the option closest in meaning.", "domain": 1 },
  { "term": "用法{ようほう}", "def": "Usage: choose the sentence that uses the word correctly.", "domain": 1 },
  { "term": "音読{おんよ}み・訓読{くんよ}み", "def": "On reading (from Chinese, used in compounds) and kun reading (native Japanese, used with okurigana).", "domain": 1 },
  { "term": "送{おく}り仮名{がな}", "def": "Okurigana: the hiragana after a kanji (新しい, 確かめる).", "domain": 1 },
  { "term": "部首{ぶしゅ}", "def": "Radical: the part of a kanji that hints at its meaning (氵 water, 扌 hand).", "domain": 1 },
  { "term": "複合動詞{ふくごうどうし}", "def": "Compound verb: ます-stem + verb (書き直す, 売り切れる).", "domain": 1 },
  { "term": "擬音語{ぎおんご}・擬態語{ぎたいご}", "def": "Sound words and manner words (わくわく, ぎりぎり, すっきり).", "domain": 1 },
  { "term": "自動詞{じどうし}・他動詞{たどうし}", "def": "Intransitive (が: ドアが開く) and transitive (を: ドアを開ける) verbs.", "domain": 1 },
  { "term": "担当{たんとう}", "def": "Being in charge of something.", "domain": 1 },
  { "term": "確認{かくにん}", "def": "Checking, confirming.", "domain": 1 },
  { "term": "相談{そうだん}", "def": "Consultation, talking something over.", "domain": 1 },
  { "term": "報告{ほうこく}", "def": "A report; reporting.", "domain": 1 },
  { "term": "経験{けいけん}", "def": "Experience.", "domain": 1 },
  { "term": "環境{かんきょう}", "def": "Environment, surroundings.", "domain": 1 },
  { "term": "影響{えいきょう}", "def": "Influence, effect (影響を与える, 〜の影響で).", "domain": 1 },
  { "term": "迷惑{めいわく}", "def": "Trouble, nuisance (迷惑をかける).", "domain": 1 },
  { "term": "故障{こしょう}", "def": "Breakdown, out of order.", "domain": 1 },
  { "term": "延期{えんき}", "def": "Postponement (moving to a later date); not the same as 中止, cancellation.", "domain": 1 },
  { "term": "緊張{きんちょう}", "def": "Nervousness, tension.", "domain": 1 },
  { "term": "さっそく", "def": "At once, right away (in response to something).", "domain": 1 },
  { "term": "めったに〜ない", "def": "Rarely (always with a negative).", "domain": 1 },
  { "term": "すっかり", "def": "Completely (a change has happened).", "domain": 1 },
  { "term": "文法{ぶんぽう}", "def": "Grammar; tested in the first part of the 文法・読解 paper.", "domain": 2 },
  { "term": "文{ぶん}の文法{ぶんぽう}1", "def": "Choosing the grammar form that fits a sentence.", "domain": 2 },
  { "term": "文{ぶん}の組{く}み立{た}て (★)", "def": "Sentence building: order four pieces and mark the one in the ★ position.", "domain": 2 },
  { "term": "文章{ぶんしょう}の文法{ぶんぽう}", "def": "Grammar in a text: connectors, reference words and endings in a short essay.", "domain": 2 },
  { "term": "受身{うけみ}", "def": "Passive form (書かれる); also the 'suffering' passive (雨に降られる).", "domain": 2 },
  { "term": "使役{しえき}", "def": "Causative form: make or let someone do (書かせる).", "domain": 2 },
  { "term": "使役受身{しえきうけみ}", "def": "Causative-passive: be made to do (書かされる).", "domain": 2 },
  { "term": "敬語{けいご}", "def": "Polite language: 尊敬語 raises the other person, 謙譲語 lowers yourself, 丁寧語 is です/ます.", "domain": 2 },
  { "term": "尊敬語{そんけいご}", "def": "Honorific forms for others' actions (いらっしゃる, ご覧になる).", "domain": 2 },
  { "term": "謙譲語{けんじょうご}", "def": "Humble forms for your own side's actions (参る, 拝見する).", "domain": 2 },
  { "term": "接続詞{せつぞくし}", "def": "Connectors such as しかし, そのため, それに, つまり.", "domain": 2 },
  { "term": "〜わけだ", "def": "So that's why; no wonder.", "domain": 2 },
  { "term": "〜はずだ", "def": "Should be (logical expectation).", "domain": 2 },
  { "term": "〜おかげで／〜せいで", "def": "Thanks to (good result) / because of (bad result).", "domain": 2 },
  { "term": "読解{どっかい}", "def": "Reading comprehension; shares the 70-minute paper with grammar.", "domain": 3 },
  { "term": "内容理解{ないようりかい}（短文{たんぶん}）", "def": "Short texts (about 150–200 characters): notices, emails, memos.", "domain": 3 },
  { "term": "内容理解{ないようりかい}（中文{ちゅうぶん}）", "def": "Mid-length texts (about 350 characters): essays, blogs, explanations.", "domain": 3 },
  { "term": "内容理解{ないようりかい}（長文{ちょうぶん}）", "def": "A long text (about 550 characters) with several questions on the writer's point.", "domain": 3 },
  { "term": "情報検索{じょうほうけんさく}", "def": "Information retrieval: find what matches a person's conditions in a flyer or table.", "domain": 3 },
  { "term": "筆者{ひっしゃ}", "def": "The writer of a text.", "domain": 3 },
  { "term": "指示語{しじご}", "def": "Reference words (これ, それ, このような) that point to something in the text.", "domain": 3 },
  { "term": "下線部{かせんぶ}", "def": "The underlined part of a text that a question asks about.", "domain": 3 },
  { "term": "ただし", "def": "However, provided that: introduces an exception in notices.", "domain": 3 },
  { "term": "なお", "def": "In addition, please note: adds extra information in notices.", "domain": 3 },
  { "term": "〜込{こ}み／別途{べっと}", "def": "Included / charged separately: small print in flyers.", "domain": 3 },
  { "term": "在住{ざいじゅう}・在勤{ざいきん}", "def": "Living in / working in (an area): conditions for discounts.", "domain": 3 },
  { "term": "〜ではないだろうか", "def": "Isn't it the case that …: a soft way to state the writer's opinion.", "domain": 3 },
  { "term": "聴解{ちょうかい}", "def": "Listening comprehension (40 minutes at N3); each item is played once.", "domain": 4 },
  { "term": "課題理解{かだいりかい}", "def": "Task-based listening: what will the person do next or first?", "domain": 4 },
  { "term": "ポイント理解{りかい}", "def": "Point comprehension: catch one detail such as a reason or feeling.", "domain": 4 },
  { "term": "概要理解{がいようりかい}", "def": "Gist: the speaker's main point, with no question before the talk.", "domain": 4 },
  { "term": "発話表現{はつわひょうげん}", "def": "Utterance expressions: what should the person in the picture say?", "domain": 4 },
  { "term": "即時応答{そくじおうとう}", "def": "Quick response: choose the natural reply to one short line.", "domain": 4 },
  { "term": "〜ちゃう／〜とく／〜なきゃ", "def": "Casual contractions of 〜てしまう / 〜ておく / 〜なければ.", "domain": 4 },
  { "term": "〜って", "def": "Casual quote marker: 'they say', a quotation, or a topic.", "domain": 4 },
  { "term": "折{お}り返{かえ}し", "def": "(Calling) back, in business phone calls.", "domain": 4 },
  { "term": "〜かねます", "def": "Polite refusal: we cannot …", "domain": 4 },
  { "term": "お先{さき}に失礼{しつれい}します", "def": "Said when leaving work before others.", "domain": 4 },
  { "term": "尺度得点{しゃくどとくてん}", "def": "Scaled score: N3 is scored 0–180, pass mark 95, at least 19 in each section.", "domain": 4 },
  { "term": "基準点{きじゅんてん}", "def": "Sectional minimum: the score you need in each section (19 of 60 at N3).", "domain": 4 }
];
