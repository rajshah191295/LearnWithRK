/* JLPT Original N3 · Domain 3: Reading (読解). Every passage is invented by Learn With RK; none is based on
   a real article, book or past test. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Reading (読解)",
  "weight": 30,
  "summary": "Reading shares the 70-minute 文法・読解 paper with grammar, so speed matters as much as understanding. N3 has four reading question types: **short texts** (内容理解・短文, about 150–200 characters: notices, emails, memos), **mid-length texts** (内容理解・中文, about 350 characters: essays, blogs, explanations), **a long text** (内容理解・長文, about 550 characters, several questions on the writer's main point), and **information retrieval** (情報検索, about 600 characters: flyers, timetables, guides, where you find the facts that match a person's conditions). This domain teaches how to read each type with our own original passages, plus the written-style grammar and reference words that make Japanese texts hard.",
  "objectives": [
    "Read notices, emails and memos and find what the reader must do, by when.",
    "Follow the logic of a mid-length essay and explain an underlined part or a reason.",
    "Identify the writer's main opinion in a long text, separating it from examples and other people's views.",
    "Find the right information in a flyer or timetable quickly, by matching each condition.",
    "Understand written-style Japanese (である体, 〜ず, 〜ており, 〜にもかかわらず) and reference words (それ, このような).",
    "Manage time across the 文法・読解 paper so the long and information texts are not rushed."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Read N3 texts by length and purpose",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Plan the 文法・読解 paper: question types, time per text and a reading routine.",
          "title": "How N3 reading works and how to plan your time",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "In 70 minutes you answer the grammar questions **and** all the reading. Many learners run out of time on the last two texts, which carry several points each. A plan stops that: grammar fast (about 15 minutes), then reading in order, with a fixed budget per text." },
            { "type": "table", "headers": ["Type", "Text", "Questions per text", "Time budget"], "rows": [
              ["文法 (grammar)", "single sentences and one short essay", "about 23 in all", "about 15 min"],
              ["短文 (short)", "notice, email, memo (~150–200 字)", "1 each, several texts", "about 3 min each"],
              ["中文 (mid)", "essay, blog, explanation (~350 字)", "about 3", "about 7 min each"],
              ["長文 (long)", "essay or article (~550 字)", "about 4", "about 10 min"],
              ["情報検索 (information)", "flyer, guide, timetable (~600 字)", "about 2", "about 6 min"]
            ]},
            { "type": "p", "text": "The numbers are approximate: the official guide says the count varies by test, and our mock exams follow the same mix. Leave 3–5 minutes at the end to check marked answers." },
            { "type": "h", "text": "A routine for every text" },
            { "type": "ol", "items": ["Read the **question** first, so you know what you are looking for.", "Read the text once, at normal speed, marking the sentence that answers the question.", "Compare that sentence with the options: the right one says the **same thing in other words**.", "Reject options that are true in the text but do not answer this question."] },
            { "type": "ex", "ja": "筆者{ひっしゃ}が最{もっと}も言{い}いたいことは何{なん}ですか。", "en": "What does the writer most want to say?", "note": "The classic long-text question: look for opinion endings (〜と思う, 〜べきだ, 〜のではないだろうか)." },
            { "type": "ex", "ja": "この文章{ぶんしょう}を書{か}いた人{ひと}は、何{なに}をしなければなりませんか。", "en": "What must the person who wrote this do?" },
            { "type": "ex", "ja": "「それ」とは何{なに}を指{さ}していますか。", "en": "What does 'それ' refer to?", "note": "Reference questions: the answer is usually in the sentence just before." },
            { "type": "callout", "kind": "tip", "title": "Exam tip: paraphrase, not copy", "text": "Correct options rarely repeat the text word for word; they paraphrase it (締め切り → 出す日). Options that copy phrases from the text are often traps that change one detail (who, when or why)." },
            { "type": "scenario", "situation": "With 20 minutes left, Rina still has the long text and the information text to do.", "question": "Which should she do first?", "answer": "The information text (情報検索) is usually faster per point: she can scan for conditions without reading every line. Doing it first (about 6 minutes) and then the long text (about 10) protects the points; if time runs out mid-way through a long text, she has still banked the quicker ones." }
          ],
          "keyTerms": [
            { "term": "読解{どっかい}", "def": "reading comprehension — 読解{どっかい}の問題{もんだい}は時間{じかん}が足{た}りなくなりやすい。" },
            { "term": "内容理解{ないようりかい}", "def": "content comprehension (short, mid, long texts) — 文章{ぶんしょう}の内容{ないよう}を理解{りかい}する。" },
            { "term": "情報検索{じょうほうけんさく}", "def": "information retrieval — 案内{あんない}から必要{ひつよう}な情報{じょうほう}を探{さが}す。" },
            { "term": "筆者{ひっしゃ}", "def": "the writer — 筆者{ひっしゃ}の考{かんが}えに合{あ}うものを選{えら}ぶ。" },
            { "term": "指{さ}す", "def": "to refer to, point to — 「それ」は前{まえ}の文{ぶん}を指{さ}している。" },
            { "term": "文章{ぶんしょう}", "def": "a text, piece of writing — 次{つぎ}の文章{ぶんしょう}を読{よ}んで答{こた}えなさい。" }
          ],
          "examTips": [
            "Read the question before the text, every time.",
            "Budget: grammar ~15 min, short texts ~3 min each, mid ~7, long ~10, information ~6, plus a few minutes to check."
          ],
          "sources": [
            { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
            { "title": "JLPT: official sample questions (link only)", "url": "https://www.jlpt.jp/e/samples/forlearners.html" }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Read short texts (notices, emails, memos) and find the action, the deadline and the reason.",
          "title": "Short texts: notices, emails and memos",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Short texts are **practical**: a notice in a building, an email between colleagues, a memo left on a desk. The question nearly always asks what someone must do, what has changed, or why the text was written. Three things to underline: **the action** (〜てください, 〜ようお願いします), **the deadline or date**, and **any change** (変更, 中止, ただし)." },
            { "type": "h", "text": "Our sample: an email at Sakura Systems" },
            { "type": "p", "text": "【件名{けんめい}：来週{らいしゅう}の打{う}ち合{あ}わせについて】　リナさん　お疲{つか}れさまです。田中{たなか}です。来週{らいしゅう}水曜日{すいようび}のABC社{しゃ}との打{う}ち合{あ}わせですが、先方{せんぽう}の都合{つごう}で木曜日{もくようび}の午後{ごご}2時{じ}に変更{へんこう}になりました。場所{ばしょ}は同{おな}じ第{だい}2会議室{かいぎしつ}です。リナさんには新{あたら}しいアプリの画面{がめん}を説明{せつめい}してもらいたいので、月曜日{げつようび}までに説明用{せつめいよう}の資料{しりょう}を作{つく}って、私{わたし}に送{おく}ってください。よろしくお願{ねが}いします。" },
            { "type": "table", "headers": ["What to find", "In this email"], "rows": [
              ["What changed?", "The meeting moved from Wednesday to Thursday 2 p.m. (変更になりました). Room unchanged."],
              ["Why?", "先方の都合: the client's convenience."],
              ["What must Rina do?", "Make the explanation materials and send them to Tanaka-san."],
              ["By when?", "By Monday (月曜日までに)."]
            ]},
            { "type": "ex", "ja": "先方{せんぽう}の都合{つごう}で、打{う}ち合{あ}わせの日時{にちじ}が変更{へんこう}になりました。", "en": "Because of the other party's schedule, the meeting date and time have changed.", "note": "先方 = the other party (client); 都合 = convenience, circumstances." },
            { "type": "ex", "ja": "参加{さんか}を希望{きぼう}する方{かた}は、15日{にち}までに受付{うけつけ}にお申{もう}し込{こ}みください。", "en": "Anyone who wishes to take part, please apply at reception by the 15th." },
            { "type": "ex", "ja": "なお、駐車場{ちゅうしゃじょう}はございませんので、公共{こうきょう}の交通機関{こうつうきかん}をご利用{りよう}ください。", "en": "Please note that there is no car park, so use public transport.", "note": "なお = 'please also note': extra information that often answers a question." },
            { "type": "callout", "kind": "tip", "title": "Exam tip: ただし and なお", "text": "Notices put the twist after **ただし** (however, with this exception) or **なお** (additionally). Questions love those sentences: 'You can use the room until 9, ただし weekends until 6' changes the answer for a Saturday." },
            { "type": "scenario", "situation": "A notice in the share house: 「来週{らいしゅう}月曜日{げつようび}、水道{すいどう}工事{こうじ}のため、午前{ごぜん}10時{じ}から12時{じ}まで水{みず}が出{で}ません。ただし、トイレは使{つか}えます。」", "question": "On Monday at 11 a.m., can Mai take a shower? Can she use the toilet?", "answer": "No shower: there is no water from 10 to 12 because of plumbing work. But the toilet can be used (ただし…使えます). The ただし sentence is the exception the question tests." }
          ],
          "keyTerms": [
            { "term": "変更{へんこう}", "def": "change (of a plan) — 予定{よてい}が変更{へんこう}になった。" },
            { "term": "都合{つごう}", "def": "convenience, circumstances — 都合{つごう}のいい日{ひ}を教{おし}えてください。" },
            { "term": "先方{せんぽう}", "def": "the other party (e.g. a client) — 先方{せんぽう}に確認{かくにん}します。" },
            { "term": "ただし", "def": "however, provided that (an exception) — 入場{にゅうじょう}無料{むりょう}。ただし、子{こ}どもは大人{おとな}と一緒{いっしょ}に。" },
            { "term": "なお", "def": "in addition, please note — なお、雨{あめ}の場合{ばあい}は中止{ちゅうし}です。" },
            { "term": "〜までに", "def": "by (a deadline) — 金曜日{きんようび}までに出{だ}してください。" },
            { "term": "申{もう}し込{こ}み", "def": "application — 申{もう}し込{こ}みはメールで受{う}け付{つ}けます。" }
          ],
          "examTips": [
            "Underline the action, the deadline and any change; the question is almost always about one of them.",
            "までに = by (a deadline); まで = until (a continuing state). A favourite option trap."
          ],
          "sources": [
            { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
          ]
        }
      ]
    }
  ],
  "quiz": []
};

window.COURSE_DATA.domains["d3"].tasks[0].lessons.push(
  {
    "id": "3.1.3",
    "skill": "Follow the logic of mid-length texts (essays, blogs) and explain reasons and underlined parts.",
    "title": "Mid-length texts: essays and blogs",
    "minutes": 16,
    "content": [
      { "type": "p", "text": "Mid-length texts (about 350 characters) are personal essays, blog posts or short explanations. Each comes with about three questions, usually in the order of the text: one on a **reason** (なぜですか), one on an **underlined part** (〜とはどういうことか), and one on the **writer's feeling or idea**. The answers sit in different paragraphs, so you can answer as you read." },
      { "type": "h", "text": "Our sample: Rina's blog" },
      { "type": "p", "text": "日本{にほん}に来{き}て一番{いちばん}驚{おどろ}いたのは、電車{でんしゃ}の中{なか}がとても静{しず}かなことだ。インドでは、電車{でんしゃ}の中{なか}で家族{かぞく}や友達{ともだち}と大{おお}きな声{こえ}で話{はな}すのは普通{ふつう}のことだ。だから最初{さいしょ}は、①みんな怒{おこ}っているのかと思{おも}った。" },
      { "type": "p", "text": "しかし、しばらく住{す}んでみて、そうではないとわかった。朝{あさ}の電車{でんしゃ}は、多{おお}くの人{ひと}にとって一日{いちにち}の中{なか}で数少{かずすく}ない一人{ひとり}になれる時間{じかん}なのだ。本{ほん}を読{よ}んだり、目{め}を閉{と}じて休{やす}んだりしている人{ひと}を見{み}ると、静{しず}かさは冷{つめ}たさではなく、お互{たが}いへの思{おも}いやりなのだと感{かん}じる。" },
      { "type": "p", "text": "今{いま}では私{わたし}も、通勤{つうきん}の30分{ぷん}を日本語{にほんご}の本{ほん}を読{よ}む時間{じかん}にしている。インドに帰{かえ}ったら、今度{こんど}は②静{しず}かな電車{でんしゃ}が恋{こい}しくなるかもしれない。" },
      { "type": "table", "headers": ["Question", "Where the answer is", "Answer"], "rows": [
        ["①「みんな怒っているのか」と思ったのはなぜか。", "Paragraph 1: だから points back", "In India people talk loudly on trains, so silence seemed unusual."],
        ["筆者は電車の静かさをどう考えるようになったか。", "Paragraph 2: 〜ではなく、〜なのだ", "Not coldness but consideration for each other (思いやり)."],
        ["②「静かな電車が恋しくなる」とはどういうことか。", "Paragraph 3: 今度は", "Back in India she may miss Japan's quiet trains, because she now values that quiet time."]
      ]},
      { "type": "ex", "ja": "静{しず}かさは冷{つめ}たさではなく、お互{たが}いへの思{おも}いやりなのだ。", "en": "The quiet is not coldness but consideration for each other.", "note": "AではなくBだ: the writer's point is always B." },
      { "type": "ex", "ja": "しばらく住{す}んでみて、そうではないとわかった。", "en": "After living here for a while, I realised that wasn't so.", "note": "そう points back to the first impression: everyone being angry." },
      { "type": "ex", "ja": "通勤{つうきん}の時間{じかん}を、日本語{にほんご}の本{ほん}を読{よ}む時間{じかん}にしている。", "en": "I use my commute as time for reading Japanese books.", "note": "AをBにする = make A into B, use A as B." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: signal words show the writer's turn", "text": "In essays the opinion usually comes after a turn: **しかし**, **ところが**, **〜ではなく〜**, **実は**. The first paragraph often gives a first impression that the writer later corrects; an option that repeats the first impression is a trap." },
      { "type": "scenario", "situation": "A question asks: 「筆者{ひっしゃ}は、日本{にほん}の電車{でんしゃ}についてどう思{おも}っているか。」 One option is 「人{ひと}が冷{つめ}たくて、話{はな}しにくい。」", "question": "Why is this option tempting but wrong?", "answer": "It echoes the writer's first impression (paragraph 1) and uses the word 冷たさ from paragraph 2, but the writer explicitly rejects it: 静かさは冷たさではなく、思いやりだ. The right option paraphrases the corrected view." }
    ],
    "keyTerms": [
      { "term": "驚{おどろ}く", "def": "to be surprised — 物価{ぶっか}の高{たか}さに驚{おどろ}いた。" },
      { "term": "普通{ふつう}", "def": "normal, ordinary — それはこの国{くに}では普通{ふつう}のことだ。" },
      { "term": "思{おも}いやり", "def": "consideration, thoughtfulness — 思{おも}いやりのある人{ひと}になりたい。" },
      { "term": "お互{たが}い", "def": "each other — お互{たが}いに助{たす}け合{あ}う。" },
      { "term": "恋{こい}しい", "def": "to miss, long for — 故郷{こきょう}の料理{りょうり}が恋{こい}しい。" },
      { "term": "AではなくB", "def": "not A but B (the point is B) — 問題{もんだい}は時間{じかん}ではなく、お金{かね}だ。" },
      { "term": "通勤{つうきん}", "def": "commuting — 通勤{つうきん}に1時間{じかん}かかる。" }
    ],
    "examTips": [
      "Mid-length questions usually follow the order of the paragraphs; answer each as you reach its paragraph.",
      "The writer's first impression is often corrected later; do not choose an option based on paragraph 1 alone."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  },
  {
    "id": "3.1.4",
    "skill": "Find the writer's main point in a long text (長文), separating opinion from examples.",
    "title": "The long text: finding the writer's main point",
    "minutes": 17,
    "content": [
      { "type": "p", "text": "The long text (about 550 characters) is an essay or explanation with about four questions. The last question is almost always **筆者が最も言いたいこと** (what the writer most wants to say). Long texts follow a pattern: a topic or common belief → examples or experience → a turn → the writer's opinion, usually in the **last paragraph**." },
      { "type": "h", "text": "Our sample: an essay by 原さん, the share-house owner" },
      { "type": "p", "text": "シェアハウスを始{はじ}めて十年{じゅうねん}になる。始{はじ}めたころは、住人{じゅうにん}どうしのトラブルを防{ふせ}ぐために、細{こま}かいルールをたくさん作{つく}った。ゴミの出{だ}し方{かた}、お風呂{ふろ}の時間{じかん}、台所{だいどころ}の使{つか}い方{かた}。壁{かべ}には注意{ちゅうい}の紙{かみ}がどんどん増{ふ}えていった。" },
      { "type": "p", "text": "ところが、ルールが増{ふ}えるほど、住人{じゅうにん}の会話{かいわ}は減{へ}っていった。何{なに}か問題{もんだい}があっても、本人{ほんにん}に直接{ちょくせつ}言{い}わずに、私{わたし}に「ルール違反{いはん}です」とメールが来{く}るようになったのだ。" },
      { "type": "p", "text": "そこで三年前{さんねんまえ}、思{おも}い切{き}ってルールを五{いつ}つだけにした。その代{か}わりに、月{つき}に一度{いちど}、みんなで夕食{ゆうしょく}を作{つく}る日{ひ}を始{はじ}めた。最初{さいしょ}は面倒{めんどう}だと言{い}う人{ひと}もいたが、一緒{いっしょ}に料理{りょうり}をするうちに、困{こま}ったことを気軽{きがる}に話{はな}せる関係{かんけい}ができてきた。" },
      { "type": "p", "text": "共同生活{きょうどうせいかつ}で大切{たいせつ}なのは、完全{かんぜん}なルールではなく、問題{もんだい}が起{お}きたときに話{はな}し合{あ}える関係{かんけい}だと私{わたし}は思{おも}う。紙{かみ}に書{か}いたルールは、人{ひと}と人{ひと}との会話{かいわ}の代{か}わりにはならないのである。" },
      { "type": "table", "headers": ["Paragraph", "Role", "Key sentence"], "rows": [
        ["1", "Background: many rules", "細かいルールをたくさん作った"],
        ["2", "Problem (turn: ところが)", "ルールが増えるほど、会話は減っていった"],
        ["3", "Change and result", "ルールを五つだけにした / 話せる関係ができてきた"],
        ["4", "Opinion (main point)", "大切なのは…ルールではなく、話し合える関係だと私は思う"]
      ]},
      { "type": "ex", "ja": "ルールが増{ふ}えるほど、住人{じゅうにん}の会話{かいわ}は減{へ}っていった。", "en": "The more the rules increased, the less the residents talked.", "note": "〜ほど here: as one thing grows, the other changes." },
      { "type": "ex", "ja": "思{おも}い切{き}ってルールを五{いつ}つだけにした。", "en": "I took the plunge and cut the rules down to just five.", "note": "思い切って = boldly, making a big decision." },
      { "type": "ex", "ja": "紙{かみ}に書{か}いたルールは、人{ひと}と人{ひと}との会話{かいわ}の代{か}わりにはならないのである。", "en": "Rules written on paper cannot replace conversation between people.", "note": "〜のである: written-style emphasis, typical of a concluding sentence." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: the main point is general, not an episode", "text": "The 'most wants to say' option states a **general idea** (共同生活で大切なのは…). Options that describe one event from the story (月に一度夕食を作った) are true but too narrow; options that exaggerate (ルールは全部いらない) go beyond the text." },
      { "type": "scenario", "situation": "Options for 筆者が最も言いたいこと: (1) シェアハウスにはルールが必要ない。(2) みんなで夕食を作ると、料理が上手になる。(3) 共同生活では、話し合える関係のほうがルールより大切だ。(4) 問題があったら、管理人にメールで知らせるべきだ。", "question": "Which is right?", "answer": "(3), a paraphrase of the last paragraph. (1) exaggerates: he kept five rules. (2) is a detail not claimed. (4) is the behaviour he describes as the problem." }
    ],
    "keyTerms": [
      { "term": "防{ふせ}ぐ", "def": "to prevent — 事故{じこ}を防{ふせ}ぐためにルールを作{つく}る。" },
      { "term": "増{ふ}える／減{へ}る", "def": "to increase / to decrease — 観光客{かんこうきゃく}が増{ふ}えて、住民{じゅうみん}が減{へ}った。" },
      { "term": "思{おも}い切{き}って", "def": "boldly, taking the plunge — 思{おも}い切{き}って髪{かみ}を短{みじか}くした。" },
      { "term": "その代{か}わりに", "def": "instead, in return — 肉{にく}を減{へ}らして、その代{か}わりに野菜{やさい}を増{ふ}やした。" },
      { "term": "気軽{きがる}に", "def": "casually, without hesitation — 何{なん}でも気軽{きがる}に聞{き}いてください。" },
      { "term": "関係{かんけい}", "def": "relationship — 近所{きんじょ}の人{ひと}といい関係{かんけい}を作{つく}る。" },
      { "term": "〜のである", "def": "written-style emphasis (= 〜のだ) — これが私{わたし}の答{こた}えなのである。" }
    ],
    "examTips": [
      "Look for the opinion in the last paragraph: 〜と思う, 〜のではないだろうか, 〜べきだ, 〜のである.",
      "Reject main-point options that are only one example from the story, or that go further than the writer does."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  }
);

window.COURSE_DATA.domains["d3"].tasks.push({
  "id": "3.2",
  "title": "Reading skills: information, reference words and written style",
  "lessons": [
    {
      "id": "3.2.1",
      "skill": "Find information in flyers, guides and timetables (情報検索) by matching each condition.",
      "title": "Information retrieval: flyers, guides and timetables",
      "minutes": 15,
      "content": [
        { "type": "p", "text": "In **情報検索** you do not read the text from top to bottom. The question describes a person and their **conditions** (day, budget, age, what they want), and you search the flyer or table for the one option that meets **all** of them. It is closer to a puzzle than to reading, and it is often the quickest points in the paper." },
        { "type": "h", "text": "Our sample: a community centre course guide" },
        { "type": "table", "headers": ["講座{こうざ} (course)", "曜日{ようび}・時間{じかん}", "料金{りょうきん} (4回{かい})", "注意{ちゅうい}"], "rows": [
          ["A 初{はじ}めての書道{しょどう}", "土曜{どよう} 10:00–12:00", "4,000円{えん}", "道具{どうぐ}は貸{か}し出{だ}しあり（1回{かい}200円{えん}）"],
          ["B やさしい和食{わしょく}", "水曜{すいよう} 18:30–20:30", "6,000円{えん}", "材料費{ざいりょうひ}込{こ}み・エプロン持参{じさん}"],
          ["C 着物{きもの}の着{き}方{かた}", "日曜{にちよう} 13:00–15:00", "5,000円{えん}", "着物{きもの}の貸{か}し出{だ}しなし"],
          ["D 夜{よる}の茶道{さどう}", "金曜{きんよう} 19:00–20:30", "4,800円{えん}", "市内{しない}在住{ざいじゅう}・在勤{ざいきん}の方{かた}は500円{えん}引{び}き"]
        ]},
        { "type": "p", "text": "Question: リナさんは市内{しない}の会社{かいしゃ}で働{はたら}いている。平日{へいじつ}は18時{じ}まで仕事{しごと}がある。平日{へいじつ}の夜{よる}に、道具{どうぐ}や材料{ざいりょう}を自分{じぶん}で用意{ようい}しなくてもいい講座{こうざ}に、5,000円{えん}以内{いない}で参加{さんか}したい。どれを選{えら}ぶか。" },
        { "type": "ol", "items": ["Weekday evening after 18:00 → B (Wed 18:30) or D (Fri 19:00).", "Budget 5,000 yen or less → B costs 6,000 (out); D costs 4,800, and she works in the city, so 4,300.", "Nothing to prepare → D lists no items to bring; B needs an apron anyway.", "Answer: D. Every condition is checked, including the discount note."] },
        { "type": "ex", "ja": "市内{しない}に在住{ざいじゅう}、または在勤{ざいきん}の方{かた}は、料金{りょうきん}が500円{えん}安{やす}くなります。", "en": "People who live or work in the city get 500 yen off.", "note": "在住 = residing; 在勤 = working (in the area)." },
        { "type": "ex", "ja": "材料費{ざいりょうひ}は料金{りょうきん}に含{ふく}まれていますが、エプロンは各自{かくじ}でご用意{ようい}ください。", "en": "The cost of ingredients is included in the fee, but please bring your own apron." },
        { "type": "ex", "ja": "定員{ていいん}になり次第{しだい}、受付{うけつけ}を終了{しゅうりょう}いたします。", "en": "Registration will close as soon as the course is full.", "note": "〜次第 = as soon as; a common flyer phrase." },
        { "type": "callout", "kind": "tip", "title": "Exam tip: list the conditions first", "text": "Before looking at the flyer, write the person's conditions as a short list (平日夜 / ≤5,000円 / 持ち物なし). Then cross out options one condition at a time. The trap is usually in the small print: 込み, 別途, 割引, 要予約, 在住のみ." },
        { "type": "scenario", "situation": "マイ, a student who lives in the next city, wants a weekend course and has kimono at home.", "question": "Which courses are possible, and which is cheapest?", "answer": "Weekend: A (Saturday) and C (Sunday). A costs 4,000 yen (+200 per lesson if she borrows tools); C costs 5,000 and she can use her own kimono. Cheapest is A, even with tool hire (4,800). She gets no city discount, but only D offers one anyway." }
      ],
      "keyTerms": [
        { "term": "料金{りょうきん}", "def": "fee, charge — 料金{りょうきん}は入口{いりぐち}で払{はら}ってください。" },
        { "term": "〜込{こ}み", "def": "including — 税込{ぜいこ}み、送料込{そうりょうこ}み。" },
        { "term": "別途{べっと}", "def": "separately, extra — 材料費{ざいりょうひ}は別途{べっと}かかります。" },
        { "term": "持参{じさん}", "def": "bringing (your own) — 昼食{ちゅうしょく}は各自{かくじ}持参{じさん}してください。" },
        { "term": "在住{ざいじゅう}", "def": "residing in — 東京{とうきょう}在住{ざいじゅう}の方{かた}。" },
        { "term": "定員{ていいん}", "def": "capacity, maximum number — 定員{ていいん}は20名{めい}です。" },
        { "term": "〜次第{しだい}", "def": "as soon as — 決{き}まり次第{しだい}、連絡{れんらく}します。" },
        { "term": "以内{いない}", "def": "within, no more than — 5,000円{えん}以内{いない}で買{か}える。" }
      ],
      "examTips": [
        "Check every condition, including footnotes (※) and discounts; one missed note changes the answer.",
        "Words like 込み (included), 別途 (extra) and 要予約 (booking needed) are where the traps hide."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
      ]
    },
    {
      "id": "3.2.2",
      "skill": "Resolve reference words (それ, この, そういう) and explain underlined parts.",
      "title": "Reference words and underlined parts",
      "minutes": 13,
      "content": [
        { "type": "p", "text": "Japanese texts avoid repeating nouns: they use **reference words** (指示語) such as それ, これ, その〜, このような〜, そういう〜. Questions ask 「それ」は何を指すか or 「このような変化」とはどんな変化か. The answer is almost always **before** the word, usually in the sentence immediately before." },
        { "type": "table", "headers": ["Word", "Points to", "Example"], "rows": [
          ["それ／その", "something just mentioned (a thing, an event, a whole sentence)", "財布を落とした。それに気づいたのは駅だった。"],
          ["これ／この", "something just mentioned that the writer focuses on; or what comes next", "これが私の考えだ。"],
          ["そういう／そのような", "a kind or type described before", "そういう人は少なくない。"],
          ["このように", "summarises everything said so far", "このように、問題は多い。"]
        ]},
        { "type": "ex", "ja": "最近{さいきん}、駅前{えきまえ}に自転車{じてんしゃ}を貸{か}す店{みせ}が増{ふ}えた。それを使{つか}って通勤{つうきん}する人{ひと}も多{おお}い。", "en": "Recently, bike-rental shops have increased near the station. Many people use them to commute.", "note": "それ = the rental bikes (from those shops)." },
        { "type": "ex", "ja": "木村{きむら}さんは失敗{しっぱい}しても、決{けっ}して人{ひと}のせいにしない。そういうところを私{わたし}は尊敬{そんけい}している。", "en": "Kimura-san never blames others, even when she fails. I respect that about her.", "note": "そういうところ = her habit of not blaming others." },
        { "type": "ex", "ja": "このように、小{ちい}さな工夫{くふう}で毎日{まいにち}の生活{せいかつ}は楽{らく}になる。", "en": "In this way, small ideas can make daily life easier.", "note": "このように introduces the conclusion." },
        { "type": "h", "text": "Checking your answer" },
        { "type": "p", "text": "Put your candidate answer **in place of** the reference word and read the sentence again. If it makes sense and matches the text, it is right. This substitution test also works for underlined phrases: replace the phrase with each option and see which keeps the meaning." },
        { "type": "callout", "kind": "tip", "title": "Exam tip: the nearest candidate is usually right", "text": "When two earlier nouns could fit, the closer one (or the whole previous sentence) is usually the answer. Options that point to something two paragraphs back, or to something that comes later, are common traps." },
        { "type": "scenario", "situation": "Text: 「マイは毎朝{まいあさ}、駅{えき}まで歩{ある}く途中{とちゅう}で単語{たんご}を十個{じっこ}覚{おぼ}える。これを一年{いちねん}続{つづ}けたら、三千{さんぜん}以上{いじょう}の単語{たんご}を覚{おぼ}えられた。」", "question": "What does これ refer to?", "answer": "Learning ten words every morning on the walk to the station. Substitute it: 毎朝単語を十個覚えることを一年続けたら… makes sense. 'Walking to the station' alone is too narrow." }
      ],
      "keyTerms": [
        { "term": "指示語{しじご}", "def": "reference words (これ, それ, あれ…) — 指示語{しじご}が指{さ}す内容{ないよう}を探{さが}す。" },
        { "term": "そういう", "def": "that kind of — そういう考{かんが}え方{かた}もある。" },
        { "term": "このように", "def": "in this way (summary) — このように、結果{けっか}は大{おお}きく変{か}わった。" },
        { "term": "工夫{くふう}", "def": "a clever idea, ingenuity — 料理{りょうり}に工夫{くふう}をする。" },
        { "term": "尊敬{そんけい}する", "def": "to respect — 両親{りょうしん}を尊敬{そんけい}している。" },
        { "term": "下線部{かせんぶ}", "def": "the underlined part — 下線部{かせんぶ}の意味{いみ}として正{ただ}しいものはどれか。" }
      ],
      "examTips": [
        "Look back first: the referent is usually in the sentence right before.",
        "Substitute each option for the reference word; the one that keeps the sentence natural and true is correct."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
      ]
    },
    {
      "id": "3.2.3",
      "skill": "Understand written-style Japanese: である体, 〜ず(に), 〜ており, 〜にもかかわらず, formal vocabulary.",
      "title": "Written style: である, 〜ず, 〜ており and formal words",
      "minutes": 14,
      "content": [
        { "type": "p", "text": "Essays and articles at N3 are written in **plain written style**, not the です/ます of conversation. Sentences end in 〜である or 〜だ, verbs are linked with the ます-stem instead of て (調べ、考える), and some forms appear that you rarely hear in speech. Recognising them keeps your reading speed up." },
        { "type": "table", "headers": ["Written", "Spoken equivalent", "Meaning"], "rows": [
          ["〜である", "〜だ／〜です", "is (formal statement)"],
          ["〜ず(に)", "〜ないで", "without doing"],
          ["〜ており", "〜ていて", "is doing, and …"],
          ["ます-stem、(連用中止)", "〜て、", "and (linking clauses): 駅に着き、電話した"],
          ["〜にもかかわらず", "〜のに", "despite"],
          ["〜とされる", "〜と言われている", "is said / considered to be"],
          ["〜ではないだろうか", "〜じゃないかな", "isn't it the case that (soft opinion)"],
          ["〜わけではない", "〜ってわけじゃない", "it doesn't mean that"]
        ]},
        { "type": "ex", "ja": "多{おお}くの若者{わかもの}は、朝食{ちょうしょく}を食{た}べずに家{いえ}を出{で}ている。", "en": "Many young people leave home without eating breakfast." },
        { "type": "ex", "ja": "この町{まち}の人口{じんこう}は年々{ねんねん}減{へ}っており、店{みせ}も少{すく}なくなっている。", "en": "The town's population is falling year by year, and shops are becoming fewer too." },
        { "type": "ex", "ja": "雨{あめ}にもかかわらず、祭{まつ}りには大勢{おおぜい}の人{ひと}が集{あつ}まった。", "en": "Despite the rain, a large crowd gathered for the festival." },
        { "type": "ex", "ja": "大切{たいせつ}なのは、失敗{しっぱい}を恐{おそ}れずに挑戦{ちょうせん}し続{つづ}けることではないだろうか。", "en": "Isn't what matters to keep trying without fearing failure?", "note": "〜ではないだろうか: a soft way of stating the writer's opinion. Treat it as a strong clue to the main point." },
        { "type": "callout", "kind": "tip", "title": "Exam tip: soft endings are strong opinions", "text": "Japanese writers often state their main point softly: 〜ではないだろうか, 〜のではないか, 〜と言えるだろう. Do not read these as uncertainty. In a 'what does the writer think' question, the sentence with one of these endings is usually the answer's source." },
        { "type": "scenario", "situation": "A sentence: 「この方法{ほうほう}は簡単{かんたん}であるにもかかわらず、あまり知{し}られていない。」", "question": "What is the writer saying about the method?", "answer": "It is simple, yet it is not well known. 〜であるにもかかわらず = despite being; the writer implies more people should know it. Watch for options that say 'it is not well known because it is difficult': the text says the opposite." }
      ],
      "keyTerms": [
        { "term": "〜である", "def": "written 'is' — 健康{けんこう}は大切{たいせつ}である。" },
        { "term": "〜ずに", "def": "without doing — 辞書{じしょ}を使{つか}わずに読{よ}んだ。" },
        { "term": "〜ており", "def": "written 〜ていて — 現在{げんざい}調査{ちょうさ}を進{すす}めており、結果{けっか}は来月{らいげつ}出{で}る。" },
        { "term": "〜にもかかわらず", "def": "despite — 忙{いそが}しいにもかかわらず、来{き}てくれた。" },
        { "term": "〜ではないだろうか", "def": "isn't it that (soft opinion) — もっと休{やす}むべきではないだろうか。" },
        { "term": "年々{ねんねん}", "def": "year by year — 年々{ねんねん}暑{あつ}くなっている。" },
        { "term": "挑戦{ちょうせん}する", "def": "to take on a challenge — 新{あたら}しい仕事{しごと}に挑戦{ちょうせん}する。" }
      ],
      "examTips": [
        "〜ず(に) is the written 〜ないで: 食べずに = without eating. Don't mistake it for a past tense.",
        "Soft opinion endings (〜ではないだろうか) mark the writer's real view."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
        { "title": "JLPT: N1–N5 level summary", "url": "https://www.jlpt.jp/e/about/levelsummary.html" }
      ]
    }
  ]
});

window.COURSE_DATA.domains["d3"].quiz = [
  {"id":"d3-q1","skill":"3.1.2","type":"single","difficulty":"easy","passage":"【さくら荘{そう}にお住{す}まいの皆様{みなさま}へ】\n\n来月{らいげつ}1日{ついたち}から、自転車{じてんしゃ}置{お}き場{ば}を利用{りよう}する方{かた}は、登録{とうろく}シールを自転車{じてんしゃ}に貼{は}ってください。シールは管理人室{かんりにんしつ}でお渡{わた}しします（無料{むりょう}）。シールのない自転車{じてんしゃ}は、15日{にち}以降{いこう}、移動{いどう}させていただく場合{ばあい}があります。\n\n管理人{かんりにん}　原{はら}","question":"自転車{じてんしゃ}置{お}き場{ば}を使{つか}いたい人{ひと}は、何{なに}をしなければなりませんか。","options":["15日{にち}までに自転車{じてんしゃ}を別{べつ}の場所{ばしょ}に移動{いどう}する。","管理人室{かんりにんしつ}でお金{かね}を払{はら}って、シールを買{か}う。","管理人室{かんりにんしつ}でシールをもらって、自転車{じてんしゃ}に貼{は}る。","来月{らいげつ}1日{ついたち}に管理人室{かんりにんしつ}へ自転車{じてんしゃ}を持{も}って行{い}く。"],"answer":[2],"explanation":"The notice asks users to get a free sticker (無料) at the manager's room and put it on their bike. Option 2 is wrong because the sticker is free, option 1 confuses the warning (bikes without stickers may be moved after the 15th) with an instruction, and nothing says to bring the bike to the office."},
  {"id":"d3-q2","skill":"3.1.2","type":"single","difficulty":"medium","passage":"リナさん\n\nお疲{つか}れさまです。木村{きむら}です。\n昨日{きのう}いただいた画面{がめん}の案{あん}、とてもわかりやすかったです。一つだけ、ボタンの色{いろ}がお客様{きゃくさま}のロゴの色{いろ}と違{ちが}うので、そこだけ直{なお}していただけますか。色{いろ}の番号{ばんごう}は添付{てんぷ}のファイルに書{か}いてあります。急{いそ}ぎではないので、金曜日{きんようび}の打{う}ち合{あ}わせに間{ま}に合{あ}えば大丈夫{だいじょうぶ}です。","question":"リナさんは何{なに}をしなければなりませんか。","options":["金曜日{きんようび}までに、ボタンの色{いろ}を直{なお}す。","今日{きょう}中{じゅう}に、新{あたら}しい画面{がめん}の案{あん}を全部{ぜんぶ}作{つく}り直{なお}す。","お客様{きゃくさま}にロゴの色{いろ}の番号{ばんごう}を聞{き}く。","金曜日{きんようび}の打{う}ち合{あ}わせで、色{いろ}について説明{せつめい}する。"],"answer":[0],"explanation":"Kimura-san asks Rina to fix only the button colour (そこだけ直して) in time for Friday's meeting. The rest of the design was fine, so no full redo; the colour code is already in the attachment, so she need not ask the client; and explaining at the meeting is not requested."},
  {"id":"d3-q3","skill":"3.1.2","type":"single","difficulty":"medium","passage":"リナへ\n\n冷蔵庫{れいぞうこ}のケーキ、原{はら}さんからのおみやげだよ。一人{ひとり}一個{いっこ}ずつだから、好{す}きなのを食{た}べてね。ただし、いちごのは原{はら}さんの分{ぶん}だから残{のこ}しておいて。私{わたし}は先{さき}にチョコのをもらいました！\n\nマイ","question":"リナさんが食{た}べてもいいケーキはどれですか。","options":["いちごのケーキ","チョコのケーキ","残{のこ}っているケーキ全部{ぜんぶ}","いちごとチョコ以外{いがい}のケーキ一個{いっこ}"],"answer":[3],"explanation":"One cake each; the strawberry one is Hara-san's (ただし…残しておいて) and Mai already took the chocolate one. So Rina may eat one of the others. The ただし sentence is the exception that the question turns on."},
  {"id":"d3-q4","skill":"3.1.3","type":"single","difficulty":"medium","passage":"私{わたし}の会社{かいしゃ}では、去年{きょねん}から週{しゅう}に二日{ふつか}、家{いえ}で仕事{しごと}ができるようになった。最初{さいしょ}は、通勤{つうきん}しなくていいので楽{らく}だと喜{よろこ}んでいた。\n\nしかし、しばらくすると①困{こま}ったことが出{で}てきた。家{いえ}では、仕事{しごと}と休{やす}みの区別{くべつ}がつかないのだ。夜{よる}になってもついメールを見{み}てしまい、気{き}がつくと一日中{いちにちじゅう}パソコンの前{まえ}にいる。\n\nそこで、家{いえ}で働{はたら}く日{ひ}も朝{あさ}は必{かなら}ず外{そと}を十五分{じゅうごふん}歩{ある}き、それから仕事{しごと}を始{はじ}めることにした。夕方{ゆうがた}六時{ろくじ}にはパソコンを閉{と}じて、また少{すこ}し歩{ある}く。短{みじか}い散歩{さんぽ}が、私{わたし}にとっての「通勤{つうきん}」になったのである。（田中{たなか}）","question":"①「困{こま}ったこと」とは何{なに}ですか。","options":["会社{かいしゃ}に行{い}く日{ひ}が減{へ}って、同僚{どうりょう}と話{はな}せなくなったこと","通勤{つうきん}しないので、運動{うんどう}が足{た}りなくなったこと","家{いえ}のパソコンが古{ふる}くて、仕事{しごと}が遅{おそ}くなったこと","家{いえ}では仕事{しごと}の時間{じかん}と休{やす}みの時間{じかん}が分{わ}けにくいこと"],"answer":[3],"explanation":"The next sentence explains it: 家では、仕事と休みの区別がつかない (he can't separate work and rest at home). Talking to colleagues and an old computer are never mentioned; lack of exercise is a reasonable guess, but the text gives the work/rest problem as the reason."},
  {"id":"d3-q5","skill":"3.1.3","type":"single","difficulty":"medium","passage":"私{わたし}の会社{かいしゃ}では、去年{きょねん}から週{しゅう}に二日{ふつか}、家{いえ}で仕事{しごと}ができるようになった。最初{さいしょ}は、通勤{つうきん}しなくていいので楽{らく}だと喜{よろこ}んでいた。\n\nしかし、しばらくすると①困{こま}ったことが出{で}てきた。家{いえ}では、仕事{しごと}と休{やす}みの区別{くべつ}がつかないのだ。夜{よる}になってもついメールを見{み}てしまい、気{き}がつくと一日中{いちにちじゅう}パソコンの前{まえ}にいる。\n\nそこで、家{いえ}で働{はたら}く日{ひ}も朝{あさ}は必{かなら}ず外{そと}を十五分{じゅうごふん}歩{ある}き、それから仕事{しごと}を始{はじ}めることにした。夕方{ゆうがた}六時{ろくじ}にはパソコンを閉{と}じて、また少{すこ}し歩{ある}く。短{みじか}い散歩{さんぽ}が、私{わたし}にとっての「通勤{つうきん}」になったのである。（田中{たなか}）","question":"筆者{ひっしゃ}が散歩{さんぽ}を「通勤{つうきん}」と言{い}っているのはなぜですか。","options":["散歩{さんぽ}しながら会社{かいしゃ}のメールを読{よ}んでいるから","散歩{さんぽ}の道{みち}が会社{かいしゃ}までの道{みち}と同{おな}じだから","会社{かいしゃ}が、散歩{さんぽ}の時間{じかん}も仕事{しごと}の時間{じかん}だと決{き}めたから","散歩{さんぽ}が、仕事{しごと}を始{はじ}める時{とき}と終{お}わる時{とき}の区切{くぎ}りになっているから"],"answer":[3],"explanation":"He walks before starting and after closing the computer at six, so the walk marks the start and end of work, like a commute did. Nothing says he reads email while walking (that was the problem), the route is not mentioned, and the company made no such rule."},
  {"id":"d3-q6","skill":"3.1.4","type":"single","difficulty":"hard","passage":"絵{え}を描{か}くのが好{す}きだと言{い}うと、「才能{さいのう}があっていいですね」とよく言{い}われる。しかし、私{わたし}は自分{じぶん}に特別{とくべつ}な才能{さいのう}があるとは思{おも}っていない。\n\n学生{がくせい}のころ、私{わたし}の絵{え}は友達{ともだち}の中{なか}でも上手{じょうず}なほうではなかった。ただ、毎日{まいにち}一枚{いちまい}、どんなに小{ちい}さくても描{か}くことだけは続{つづ}けた。駅{えき}で見{み}た人{ひと}、カフェのカップ、窓{まど}から見{み}える木{き}。うまく描{か}けない日{ひ}のほうが多{おお}かったが、一年{いちねん}たって最初{さいしょ}のころの絵{え}と比{くら}べると、①その差{さ}に自分{じぶん}でも驚{おどろ}いた。\n\n上手{じょうず}な人{ひと}を見{み}ると、私{わたし}たちはつい「あの人{ひと}は特別{とくべつ}だ」と考{かんが}えてしまう。そう考{かんが}えれば、自分{じぶん}がやらない理由{りゆう}になるからだ。でも、多{おお}くの場合{ばあい}、違{ちが}いを生{う}むのは才能{さいのう}よりも、小{ちい}さなことを毎日{まいにち}続{つづ}けたかどうかではないだろうか。（木村{きむら}）","question":"筆者{ひっしゃ}が最{もっと}も言{い}いたいことは何{なん}ですか。","options":["絵{え}が上手{じょうず}になるには、上手{じょうず}な人{ひと}の絵{え}をまねするのがいい。","才能{さいのう}がない人{ひと}は、絵{え}を描{か}くのをやめたほうがいい。","うまくできない日{ひ}が多{おお}いなら、休{やす}んだほうがいい。","差{さ}を生{う}むのは、才能{さいのう}よりも小{ちい}さなことを毎日{まいにち}続{つづ}けることだ。"],"answer":[3],"explanation":"The last sentence, softened with 〜ではないだろうか, is the main point: what makes the difference is continuing small things every day rather than talent. Copying others is never mentioned, option 2 contradicts the writer, and she kept drawing even on bad days."},
  {"id":"d3-q7","skill":"3.1.4","type":"single","difficulty":"medium","passage":"絵{え}を描{か}くのが好{す}きだと言{い}うと、「才能{さいのう}があっていいですね」とよく言{い}われる。しかし、私{わたし}は自分{じぶん}に特別{とくべつ}な才能{さいのう}があるとは思{おも}っていない。\n\n学生{がくせい}のころ、私{わたし}の絵{え}は友達{ともだち}の中{なか}でも上手{じょうず}なほうではなかった。ただ、毎日{まいにち}一枚{いちまい}、どんなに小{ちい}さくても描{か}くことだけは続{つづ}けた。駅{えき}で見{み}た人{ひと}、カフェのカップ、窓{まど}から見{み}える木{き}。うまく描{か}けない日{ひ}のほうが多{おお}かったが、一年{いちねん}たって最初{さいしょ}のころの絵{え}と比{くら}べると、①その差{さ}に自分{じぶん}でも驚{おどろ}いた。\n\n上手{じょうず}な人{ひと}を見{み}ると、私{わたし}たちはつい「あの人{ひと}は特別{とくべつ}だ」と考{かんが}えてしまう。そう考{かんが}えれば、自分{じぶん}がやらない理由{りゆう}になるからだ。でも、多{おお}くの場合{ばあい}、違{ちが}いを生{う}むのは才能{さいのう}よりも、小{ちい}さなことを毎日{まいにち}続{つづ}けたかどうかではないだろうか。（木村{きむら}）","question":"①「その差{さ}」とは何{なに}と何{なに}の差{さ}ですか。","options":["一年後{いちねんご}の自分{じぶん}の絵{え}と、最初{さいしょ}のころの自分{じぶん}の絵{え}","自分{じぶん}の絵{え}と、友達{ともだち}の絵{え}","うまく描{か}けた日{ひ}の絵{え}と、うまく描{か}けなかった日{ひ}の絵{え}","駅{えき}で描{か}いた絵{え}と、カフェで描{か}いた絵{え}"],"answer":[0],"explanation":"その points back within the same sentence: 一年たって最初のころの絵と比べると — her drawings after a year compared with her first ones. Her friends' drawings appear earlier but are not what she compares; the other two pairs are not compared in the text."},
  {"id":"d3-q8","skill":"3.2.1","type":"single","difficulty":"medium","passage":"【みどり市{し}スポーツセンター　プール利用案内{りようあんない}】\n\n・営業時間{えいぎょうじかん}：平日{へいじつ} 9:00〜21:00 ／ 土日{どにち}・祝日{しゅくじつ} 9:00〜18:00（毎週{まいしゅう}月曜日{げつようび}休{やす}み）\n・料金{りょうきん}（2時間{じかん}）：大人{おとな} 600円{えん}　中学生{ちゅうがくせい}以下{いか} 300円{えん}　65歳{さい}以上{いじょう} 300円{えん}\n・みどり市{し}在住{ざいじゅう}の方{かた}は100円{えん}引{び}き（住所{じゅうしょ}がわかるものを見{み}せてください）\n・水泳帽{すいえいぼう}は必{かなら}ずかぶってください（受付{うけつけ}で200円{えん}で販売{はんばい}しています）","question":"みどり市{し}に住{す}んでいる大人{おとな}のリナさんは、日曜日{にちようび}の夕方{ゆうがた}4時{じ}からプールを利用{りよう}したい。水泳帽{すいえいぼう}を持{も}っていないので、受付{うけつけ}で買{か}う。全部{ぜんぶ}でいくら払{はら}いますか。","options":["600円{えん}","500円{えん}","800円{えん}","700円{えん}"],"answer":[3],"explanation":"Adult 600 yen − 100 yen city-resident discount = 500, plus a swim cap at 200 = 700 yen. Sunday is open until 18:00, so 16:00 is fine. 500 forgets the cap, 800 forgets the discount, and 600 forgets both changes."},
  {"id":"d3-q9","skill":"3.2.1","type":"single","difficulty":"medium","passage":"【みどり市{し}スポーツセンター　プール利用案内{りようあんない}】\n\n・営業時間{えいぎょうじかん}：平日{へいじつ} 9:00〜21:00 ／ 土日{どにち}・祝日{しゅくじつ} 9:00〜18:00（毎週{まいしゅう}月曜日{げつようび}休{やす}み）\n・料金{りょうきん}（2時間{じかん}）：大人{おとな} 600円{えん}　中学生{ちゅうがくせい}以下{いか} 300円{えん}　65歳{さい}以上{いじょう} 300円{えん}\n・みどり市{し}在住{ざいじゅう}の方{かた}は100円{えん}引{び}き（住所{じゅうしょ}がわかるものを見{み}せてください）\n・水泳帽{すいえいぼう}は必{かなら}ずかぶってください（受付{うけつけ}で200円{えん}で販売{はんばい}しています）","question":"仕事{しごと}が平日{へいじつ}の夜{よる}7時{じ}に終{お}わる田中{たなか}さんが、仕事{しごと}の後{あと}に2時間{じかん}泳{およ}げるのはいつですか。","options":["月曜日{げつようび}から金曜日{きんようび}まで毎日{まいにち}","火曜日{かようび}から金曜日{きんようび}まで","土曜日{どようび}と日曜日{にちようび}だけ","どの日{ひ}も泳{およ}げない"],"answer":[1],"explanation":"On weekdays the pool is open until 21:00, so 19:00–21:00 works, but it is closed every Monday. That leaves Tuesday to Friday. Weekends close at 18:00, before his work ends, and Monday is the trap in option 1."},
  {"id":"d3-q10","skill":"3.2.2","type":"single","difficulty":"easy","passage":"最近{さいきん}、会社{かいしゃ}の近{ちか}くに小{ちい}さな図書館{としょかん}ができた。昼休{ひるやす}みに一人{ひとり}で静{しず}かに本{ほん}が読{よ}める場所{ばしょ}は、このあたりでは珍{めずら}しい。それで、私{わたし}は週{しゅう}に二回{にかい}、そこで昼{ひる}ご飯{はん}の後{あと}の時間{じかん}を過{す}ごしている。","question":"「そこ」は何{なに}を指{さ}していますか。","options":["会社{かいしゃ}","会社{かいしゃ}の近{ちか}くの図書館{としょかん}","このあたりの店{みせ}","昼{ひる}ご飯{はん}を食{た}べる場所{ばしょ}"],"answer":[1],"explanation":"そこ refers back to the place just described: the small library near the office, where one can read quietly. Substitute it: 会社の近くの図書館で…時間を過ごしている. The office itself is the reference point, not the place she goes."},
  {"id":"d3-q11","skill":"3.2.3","type":"single","difficulty":"medium","passage":"この町{まち}では、若{わか}い人{ひと}が都会{とかい}へ出{で}ていくため、人口{じんこう}が年々{ねんねん}減{へ}っている。にもかかわらず、町{まち}の夏祭{なつまつ}りは毎年{まいとし}にぎやかだ。祭{まつ}りの日{ひ}だけは、都会{とかい}に住{す}む人{ひと}たちも家族{かぞく}を連{つ}れて帰{かえ}ってくるからである。","question":"祭{まつ}りがにぎやかなのはなぜですか。","options":["町{まち}の人口{じんこう}が増{ふ}えているから","若{わか}い人{ひと}が都会{とかい}へ出{で}ていかなくなったから","町{まち}を出{で}た人{ひと}たちが、祭{まつ}りの日{ひ}に戻{もど}ってくるから","都会{とかい}の人{ひと}が観光{かんこう}に来{く}るようになったから"],"answer":[2],"explanation":"The last sentence gives the reason (〜からである): people who moved to the city come back with their families for the festival. にもかかわらず signals that the lively festival is surprising given the falling population, so options 1 and 2 contradict the text; option 4 talks about tourists, not former residents."},
  {"id":"d3-q12","skill":"3.1.1","type":"single","difficulty":"easy","question":"読解{どっかい}問題{もんだい}を解{と}くときの方法{ほうほう}として、最{もっと}もよいものはどれですか。","options":["本文{ほんぶん}を二回{にかい}ゆっくり読{よ}んでから、質問{しつもん}を読{よ}む。","先{さき}に質問{しつもん}を読{よ}んで、何{なに}を探{さが}すか決{き}めてから本文{ほんぶん}を読{よ}む。","本文{ほんぶん}と同{おな}じ言葉{ことば}が一番{いちばん}多{おお}い選択肢{せんたくし}を選{えら}ぶ。","わからない言葉{ことば}が出{で}てきたら、意味{いみ}がわかるまで先{さき}に進{すす}まない。"],"answer":[1],"explanation":"Reading the question first tells you what to look for, which saves time. Reading twice before seeing the question wastes minutes, options that copy the text's words are often traps that change one detail, and stopping at every unknown word breaks your time plan."},
  {"id":"d3-q13","skill":"3.1.2","type":"single","difficulty":"hard","passage":"【会議室{かいぎしつ}の予約{よやく}について】\n\n会議室{かいぎしつ}は、社内{しゃない}システムで前日{ぜんじつ}の17時{じ}まで予約{よやく}できます。当日{とうじつ}の予約{よやく}はできません。ただし、空{あ}いている場合{ばあい}に限{かぎ}り、受付{うけつけ}に直接{ちょくせつ}申{もう}し出{で}れば、1時間{じかん}まで使{つか}うことができます。なお、使用後{しようご}はホワイトボードを消{け}してください。\n\n総務部{そうむぶ}","question":"今日{きょう}急{きゅう}に会議室{かいぎしつ}を30分{ぷん}使{つか}いたくなった人{ひと}は、どうすればいいですか。","options":["社内{しゃない}システムで予約{よやく}する。","使{つか}えないので、明日{あした}の分{ぶん}を予約{よやく}する。","会議室{かいぎしつ}が空{あ}いていれば、受付{うけつけ}に直接{ちょくせつ}言{い}う。","総務部{そうむぶ}にメールで申{もう}し込{こ}む。"],"answer":[2],"explanation":"Same-day booking in the system is not possible, but ただし: if the room is free, you can ask reception directly and use it for up to an hour (30 minutes is fine). Option 2 ignores the ただし exception, option 1 is not possible on the day, and email to 総務部 is not mentioned."},
  {"id":"d3-q14","skill":"3.2.3","type":"single","difficulty":"medium","question":"「彼{かれ}は朝{あさ}ご飯{はん}を食{た}べずに出{で}かけた。」と意味が最も近いものはどれですか。","options":["彼{かれ}は朝{あさ}ご飯{はん}を食{た}べてから出{で}かけた。","彼{かれ}は朝{あさ}ご飯{はん}を食{た}べないで出{で}かけた。","彼{かれ}は出{で}かけたあとで、朝{あさ}ご飯{はん}を食{た}べた。","彼{かれ}は朝{あさ}ご飯{はん}を食{た}べながら出{で}かけた。"],"answer":[1],"explanation":"〜ずに is the written form of 〜ないで (without doing). 食べてから means after eating, the third option adds information not in the sentence, and 〜ながら means while eating."},
  {"id":"d3-q15","skill":"3.1.3","type":"multi","difficulty":"hard","passage":"私{わたし}の会社{かいしゃ}では、去年{きょねん}から週{しゅう}に二日{ふつか}、家{いえ}で仕事{しごと}ができるようになった。最初{さいしょ}は、通勤{つうきん}しなくていいので楽{らく}だと喜{よろこ}んでいた。\n\nしかし、しばらくすると①困{こま}ったことが出{で}てきた。家{いえ}では、仕事{しごと}と休{やす}みの区別{くべつ}がつかないのだ。夜{よる}になってもついメールを見{み}てしまい、気{き}がつくと一日中{いちにちじゅう}パソコンの前{まえ}にいる。\n\nそこで、家{いえ}で働{はたら}く日{ひ}も朝{あさ}は必{かなら}ず外{そと}を十五分{じゅうごふん}歩{ある}き、それから仕事{しごと}を始{はじ}めることにした。夕方{ゆうがた}六時{ろくじ}にはパソコンを閉{と}じて、また少{すこ}し歩{ある}く。短{みじか}い散歩{さんぽ}が、私{わたし}にとっての「通勤{つうきん}」になったのである。（田中{たなか}）","question":"本文{ほんぶん}の内容{ないよう}と合{あ}っているものを二{ふた}つ選{えら}んでください。","options":["筆者{ひっしゃ}は、家{いえ}で働{はたら}けるようになったとき、最初{さいしょ}は喜{よろこ}んだ。","筆者{ひっしゃ}は、毎日{まいにち}家{いえ}で仕事{しごと}をしている。","筆者{ひっしゃ}は、家{いえ}で働{はたら}く日{ひ}は六時{ろくじ}に仕事{しごと}を終{お}えるようにしている。","筆者{ひっしゃ}は、夜{よる}もメールを見{み}るのは大切{たいせつ}だと考{かんが}えている。","筆者{ひっしゃ}の会社{かいしゃ}は、社員{しゃいん}に散歩{さんぽ}をすすめている。"],"answer":[0,2],"explanation":"He was pleased at first (楽だと喜んでいた) and now closes the computer at six on home-working days. He works from home only two days a week, he sees late-night email as the problem, and the walking is his own idea, not the company's."}
];
