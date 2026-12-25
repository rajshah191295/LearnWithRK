/* JLPT Original N3 · Domain 4: Listening (聴解). All dialogues are invented by Learn With RK and played by the
   browser's Japanese voice (no audio files). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "Listening (聴解)",
  "weight": 30,
  "summary": "The listening paper lasts 40 minutes and is a third of your score (0–60 points, with a minimum of 19). Each item is played **once**. N3 has five question types: **task-based** (課題理解: what will the person do first?), **point comprehension** (ポイント理解: why, what, which), **gist** (概要理解: what is the speaker's main point? no question before the talk), **utterance expressions** (発話表現: what do you say in this situation?) and **quick response** (即時応答: choose the right reply to one line). This domain explains how each type works, with original dialogues at Sakura Systems, the share house and around town, and trains the casual speech and keigo that make N3 listening hard.",
  "objectives": [
    "Know the five N3 listening types, their order and what to listen for in each.",
    "In task-based items, track changes of plan and find the first action.",
    "In point items, use the question heard first to focus on one detail (reason, feeling, thing).",
    "In gist items, identify the speaker's overall opinion or purpose without a question in advance.",
    "Choose natural expressions for requests, apologies and offers, and natural replies to one-line remarks.",
    "Understand contracted casual speech (〜ちゃう, 〜なきゃ, 〜って) and service keigo (〜でございます, 〜いただけますか)."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "Master the listening question types with a question in advance",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Know the N3 listening format: five question types, single play, and how to use the question and options.",
          "title": "How N3 listening works",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "Everything in the listening paper is heard **once**. For some types you hear the question before the conversation and see options printed (or pictures); for others you see nothing at all and must choose from options that are only spoken. Knowing which is which tells you where to put your attention." },
            { "type": "table", "headers": ["Type", "About how many", "Printed?", "Listen for"], "rows": [
              ["1 課題理解 (task)", "6", "question heard first; options printed (sometimes pictures)", "what the person will do next / first"],
              ["2 ポイント理解 (point)", "6", "question heard first; time to read the options", "one detail: reason, feeling, thing"],
              ["3 概要理解 (gist)", "3", "nothing printed; question after the talk", "the speaker's main point or purpose"],
              ["4 発話表現 (utterance)", "4", "a picture with an arrow", "what that person should say"],
              ["5 即時応答 (quick response)", "9", "nothing printed", "the natural reply to one line"]
            ]},
            { "type": "p", "text": "The numbers vary by test; the official guide lists the types, not fixed counts. In this course the `audio` button plays the script with your browser's Japanese voice; the transcript is behind **Show script**, and in quizzes it is in the explanation." },
            { "type": "listen", "title": "A sample task item: at the office", "lines": [
              { "who": "ナレーター", "ja": "会社{かいしゃ}で男{おとこ}の人{ひと}と女{おんな}の人{ひと}が話{はな}しています。女{おんな}の人{ひと}はこのあと何{なに}をしますか。" },
              { "who": "田中", "ja": "リナさん、明日{あした}の会議{かいぎ}の資料{しりょう}、もうコピーした？" },
              { "who": "リナ", "ja": "いえ、これからです。10部{ぶ}でいいですか。" },
              { "who": "田中", "ja": "あ、コピーの前{まえ}に、3ページ目{め}の数字{すうじ}をもう一度{いちど}確認{かくにん}してくれる？昨日{きのう}変{か}わったから。" },
              { "who": "リナ", "ja": "わかりました。すぐ見{み}ます。" },
              { "who": "ナレーター", "ja": "女{おんな}の人{ひと}はこのあと何{なに}をしますか。" }
            ], "en": "Rina was about to copy the documents, but Tanaka-san asks her to check the numbers on page 3 first. Answer: check the numbers (then copy)." },
            { "type": "ex", "ja": "女{おんな}の人{ひと}はこのあとまず何{なに}をしますか。", "en": "What will the woman do first after this?", "note": "まず = first: listen for 〜の前に and 先に." },
            { "type": "ex", "ja": "男{おとこ}の人{ひと}はどうして遅{おく}れましたか。", "en": "Why was the man late?", "note": "A point-comprehension question: one reason." },
            { "type": "ex", "ja": "話{はな}している人{ひと}は、何{なに}について話{はな}していますか。", "en": "What is the speaker talking about?", "note": "A gist question, heard only after the talk." },
            { "type": "listen", "title": "A sample quick-response item", "lines": [
              { "who": "女", "ja": "すみません、この席{せき}、空{あ}いてますか。" },
              { "who": "男", "ja": "ええ、どうぞ。" }
            ], "en": "'Excuse me, is this seat free?' — 'Yes, go ahead.' In the test you hear three possible replies and choose the natural one." },
            { "type": "callout", "kind": "tip", "title": "Exam tip: decide and move on", "text": "Because nothing is replayed, never keep thinking about the last item while the next one starts. Mark your best answer at once; a missed beginning costs more than one uncertain answer." },
            { "type": "scenario", "situation": "During the gist section, Rina tries to write down every word the speaker says.", "question": "Why is that a poor strategy?", "answer": "Gist items ask for the overall point, which often comes at the end (〜と思います, つまり…). Writing every word makes her miss the structure. Better: note only key words and the speaker's opinion phrases." }
          ],
          "keyTerms": [
            { "term": "聴解{ちょうかい}", "def": "listening comprehension — 聴解{ちょうかい}は一回{いっかい}しか聞{き}けない。" },
            { "term": "課題理解{かだいりかい}", "def": "task-based comprehension — このあと何{なに}をするか選{えら}ぶ。" },
            { "term": "ポイント理解{りかい}", "def": "point comprehension — 理由{りゆう}や気持{きも}ちなど一{ひと}つの点{てん}を聞{き}き取{と}る。" },
            { "term": "概要理解{がいようりかい}", "def": "gist comprehension — 話{はなし}の全体{ぜんたい}の内容{ないよう}をつかむ。" },
            { "term": "発話表現{はつわひょうげん}", "def": "utterance expressions — この場面{ばめん}で何{なん}と言{い}うか選{えら}ぶ。" },
            { "term": "即時応答{そくじおうとう}", "def": "quick response — 短{みじか}い発話{はつわ}に合{あ}う返事{へんじ}を選{えら}ぶ。" },
            { "term": "まず", "def": "first of all — まず資料{しりょう}を確認{かくにん}してください。" }
          ],
          "examTips": [
            "Types 1 and 2 give you the question first: use it to decide what detail to catch.",
            "Types 3 and 5 print nothing: listen to the whole item, then choose."
          ],
          "sources": [
            { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
            { "title": "JLPT: official sample questions (link only)", "url": "https://www.jlpt.jp/e/samples/forlearners.html" }
          ]
        }
      ]
    }
  ],
  "quiz": []
};

window.COURSE_DATA.domains["d4"].tasks[0].lessons.push(
  {
    "id": "4.1.2",
    "skill": "Answer task-based items (課題理解): follow changes of plan and find the first or next action.",
    "title": "Task-based listening: what will they do first?",
    "minutes": 15,
    "content": [
      { "type": "p", "text": "In **課題理解** someone gets instructions or makes a plan, and you choose what they will do **next** or **first**. The conversation almost always contains a **change**: an idea is rejected, an order is swapped, or something turns out to be already done. The options list all the actions mentioned, so the order is what you are tested on." },
      { "type": "table", "headers": ["Signal", "What it does", "Example"], "rows": [
        ["〜の前{まえ}に／先{さき}に", "moves an action earlier", "コピーの前に確認して"],
        ["それはいいよ／しなくていい", "cancels an action", "会議室の予約はしなくていいよ"],
        ["もう〜てある／やっておいた", "already done → not next", "メールはもう送ってあるから"],
        ["あ、そうだ／やっぱり", "a change of mind is coming", "やっぱり、先にお客さんに電話して"],
        ["〜てから", "fixes the order", "部長に見せてから送って"]
      ]},
      { "type": "listen", "title": "At the share house: preparing a party", "lines": [
        { "who": "ナレーター", "ja": "シェアハウスで女{おんな}の学生{がくせい}と男{おとこ}の人{ひと}が話{はな}しています。女{おんな}の学生{がくせい}はこのあとまず何{なに}をしますか。" },
        { "who": "マイ", "ja": "原{はら}さん、今夜{こんや}のパーティー、私{わたし}、飲{の}み物{もの}を買{か}いに行{い}ってきますね。" },
        { "who": "原", "ja": "あ、飲{の}み物{もの}はさっき注文{ちゅうもん}したから、夕方{ゆうがた}届{とど}くよ。それより、お皿{さら}が足{た}りないんだ。隣{となり}の部屋{へや}から借{か}りてきてくれる？" },
        { "who": "マイ", "ja": "はい。じゃあ、そのあとで部屋{へや}の飾{かざ}りつけをします。" },
        { "who": "原", "ja": "うん、お願{ねが}い。飾{かざ}りはリナさんが帰{かえ}ってきたら一緒{いっしょ}にやって。" },
        { "who": "ナレーター", "ja": "女{おんな}の学生{がくせい}はこのあとまず何{なに}をしますか。" }
      ], "en": "Mai offers to buy drinks, but Hara-san has already ordered them. He asks her to borrow plates from next door first; decorating comes later with Rina. Answer: borrow plates." },
      { "type": "listen", "title": "At the office: before the client visit", "lines": [
        { "who": "ナレーター", "ja": "会社{かいしゃ}で男{おとこ}の人{ひと}と女{おんな}の人{ひと}が話{はな}しています。女{おんな}の人{ひと}は何{なに}をしなければなりませんか。" },
        { "who": "田中", "ja": "リナさん、3時{じ}にお客様{きゃくさま}がいらっしゃるから、準備{じゅんび}をお願{ねが}いできる？" },
        { "who": "リナ", "ja": "はい。会議室{かいぎしつ}の予約{よやく}と、お茶{ちゃ}の用意{ようい}ですね。" },
        { "who": "田中", "ja": "会議室{かいぎしつ}は木村{きむら}さんがもう取{と}ってくれたよ。お茶{ちゃ}はいいから、プロジェクターがちゃんと動{うご}くか見{み}ておいてくれる？先週{せんしゅう}調子{ちょうし}が悪{わる}かったんだ。" },
        { "who": "リナ", "ja": "わかりました。" },
        { "who": "ナレーター", "ja": "女{おんな}の人{ひと}は何{なに}をしなければなりませんか。" }
      ], "en": "The room is already booked by Kimura-san and tea is not needed (お茶はいいから). Rina must check that the projector works." },
      { "type": "ex", "ja": "飲{の}み物{もの}はさっき注文{ちゅうもん}したから、夕方{ゆうがた}届{とど}くよ。", "en": "I ordered the drinks a while ago, so they'll arrive this evening.", "note": "An action already done: cross it out." },
      { "type": "ex", "ja": "お茶{ちゃ}はいいから、プロジェクターを見{み}ておいてくれる？", "en": "Never mind the tea; could you check the projector?", "note": "〜はいいから = there's no need for …; a common cancellation." },
      { "type": "ex", "ja": "部長{ぶちょう}に見{み}せてから、お客様{きゃくさま}に送{おく}ってください。", "en": "Show it to the department head before sending it to the client.", "note": "〜てから fixes the order: show first, then send." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: cross out as you listen", "text": "Look at the four printed options before the dialogue starts. As you listen, cross out each one that is cancelled (いい, しなくていい) or already done (もう〜た). The option left standing that comes **first** in time is the answer." },
      { "type": "scenario", "situation": "Options for the office item: A 会議室を予約する B お茶を用意する C プロジェクターを確認する D 木村さんに連絡する.", "question": "Which is right, and why are A and B tempting?", "answer": "C. A and B are the two jobs Rina names herself, so they are the first ones you hear, but Tanaka-san cancels both: the room is already booked and tea is not needed. D is never asked for." }
    ],
    "keyTerms": [
      { "term": "〜の前{まえ}に", "def": "before … — 出{で}かける前{まえ}に電話{でんわ}して。" },
      { "term": "〜はいいから", "def": "never mind …, no need for — 片付{かたづ}けはいいから、早{はや}く帰{かえ}って。" },
      { "term": "〜ておく", "def": "do in advance — 資料{しりょう}を印刷{いんさつ}しておく。" },
      { "term": "〜てある", "def": "has been done (a result remains) — 窓{まど}はもう閉{し}めてある。" },
      { "term": "やっぱり", "def": "after all (change of mind) — やっぱり、明日{あした}にしよう。" },
      { "term": "注文{ちゅうもん}する", "def": "to order — ネットで本{ほん}を注文{ちゅうもん}した。" },
      { "term": "調子{ちょうし}が悪{わる}い", "def": "not working well, out of sorts — パソコンの調子{ちょうし}が悪{わる}い。" }
    ],
    "examTips": [
      "The first plan you hear is usually changed. Wait for the final agreement (わかりました, じゃあ〜ね).",
      "Cancel words: いい(よ), しなくていい, 大丈夫; already done: もう〜た, 〜てある, 〜ておいた."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  },
  {
    "id": "4.1.3",
    "skill": "Answer point-comprehension items (ポイント理解): catch one detail such as a reason or feeling.",
    "title": "Point comprehension: catching the reason",
    "minutes": 14,
    "content": [
      { "type": "p", "text": "In **ポイント理解** you hear the question first and then have about 20 seconds to read the options. The question asks for **one point**: why, what, which, how the person feels. The dialogue mentions several plausible reasons, but only one is the real one. The speaker often says what it is **not** before saying what it is." },
      { "type": "table", "headers": ["Pattern", "What follows", "Example"], "rows": [
        ["〜っていうか／というより", "the real point, correcting the first", "忙しいっていうか、疲れてるんだ"],
        ["〜わけじゃなくて", "denies a reason, then gives the real one", "嫌いなわけじゃなくて、時間がないの"],
        ["実{じつ}は", "the true reason or news", "実は、来月引っ越すんです"],
        ["一番{いちばん}の理由{りゆう}は", "the main reason", "一番の理由は値段です"],
        ["〜んです／〜んだ", "explanation", "電車が止まっちゃったんです"]
      ]},
      { "type": "listen", "title": "At the café: why is Rina tired?", "lines": [
        { "who": "ナレーター", "ja": "カフェで男{おとこ}の人{ひと}と女{おんな}の人{ひと}が話{はな}しています。女{おんな}の人{ひと}はどうして疲{つか}れていますか。" },
        { "who": "木村", "ja": "リナさん、なんだか眠{ねむ}そうだね。昨日{きのう}も遅{おそ}くまで仕事{しごと}？" },
        { "who": "リナ", "ja": "いえ、仕事{しごと}は早{はや}く終{お}わったんです。でも、来週{らいしゅう}日本語{にほんご}の試験{しけん}があるので、夜{よる}2時{じ}まで勉強{べんきょう}してて。" },
        { "who": "木村", "ja": "そうか。シェアハウス、うるさいの？" },
        { "who": "リナ", "ja": "いえ、みんな静{しず}かですよ。ただ、試験{しけん}のことを考{かんが}えると、なかなか眠{ねむ}れなくて。" },
        { "who": "ナレーター", "ja": "女{おんな}の人{ひと}はどうして疲{つか}れていますか。" }
      ], "en": "Not work (it finished early) and not noise (housemates are quiet). She studied until 2 a.m. for next week's exam and can't sleep for thinking about it." },
      { "type": "listen", "title": "On the phone: why can't Mai come?", "lines": [
        { "who": "ナレーター", "ja": "女{おんな}の学生{がくせい}と男{おとこ}の学生{がくせい}が電話{でんわ}で話{はな}しています。女{おんな}の学生{がくせい}はどうして土曜日{どようび}に行{い}けませんか。" },
        { "who": "男", "ja": "マイ、土曜日{どようび}のハイキング、来{こ}られないって本当{ほんとう}？雨{あめ}の予報{よほう}だから？" },
        { "who": "マイ", "ja": "ううん、雨{あめ}は平気{へいき}なんだけど、実{じつ}はアルバイトの人{ひと}が急{きゅう}に休{やす}んで、代{か}わりに入{はい}ることになっちゃったの。" },
        { "who": "男", "ja": "そっか、残念{ざんねん}。じゃあ、また今度{こんど}ね。" }
      ], "en": "Not the rain (平気 = fine). A co-worker suddenly took the day off and Mai has to cover the shift at her part-time job." },
      { "type": "ex", "ja": "仕事{しごと}は早{はや}く終{お}わったんです。でも、夜{よる}2時{じ}まで勉強{べんきょう}してて。", "en": "Work finished early. But I was studying until 2 a.m.", "note": "でも turns away from the first idea; the reason follows." },
      { "type": "ex", "ja": "雨{あめ}は平気{へいき}なんだけど、実{じつ}はアルバイトが入{はい}っちゃったの。", "en": "The rain's no problem, but actually I ended up with a shift at work.", "note": "〜けど, 実は… : the real reason comes after." },
      { "type": "ex", "ja": "嫌{きら}いなわけじゃなくて、時間{じかん}がないんです。", "en": "It's not that I dislike it; I just don't have time." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: use the reading time", "text": "In the 20 seconds before the dialogue, read the four options and note how they differ (work / noise / exam / illness). Then listen for which one the speaker **confirms**. Options the speaker denies (いえ, ううん, 〜わけじゃない) are traps you will hear clearly." },
      { "type": "scenario", "situation": "Options for the café item: 1 仕事が遅くまであったから 2 シェアハウスがうるさいから 3 試験の勉強で遅くまで起きていたから 4 体の調子が悪いから.", "question": "Which is right?", "answer": "3. Work and noise are both mentioned and both denied (いえ…). Illness is never mentioned. The exam study until 2 a.m. and worrying about it are the real reasons." }
    ],
    "keyTerms": [
      { "term": "実{じつ}は", "def": "actually, the truth is — 実{じつ}は、会社{かいしゃ}を辞{や}めるんです。" },
      { "term": "〜わけじゃない", "def": "it's not that — 行{い}きたくないわけじゃない。" },
      { "term": "平気{へいき}", "def": "fine, not bothered — 寒{さむ}いのは平気{へいき}です。" },
      { "term": "代{か}わりに", "def": "instead, in place of — 先輩{せんぱい}の代{か}わりに会議{かいぎ}に出{で}た。" },
      { "term": "予報{よほう}", "def": "forecast — 天気予報{てんきよほう}では雪{ゆき}だ。" },
      { "term": "眠{ねむ}れない", "def": "can't sleep — 暑{あつ}くて眠{ねむ}れない。" }
    ],
    "examTips": [
      "Denied reasons (いえ, ううん, 〜わけじゃない) will be in the options: cross them out.",
      "The true reason often follows でも, 実は, or 〜んです."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  },
  {
    "id": "4.1.4",
    "skill": "Answer gist items (概要理解): grasp the speaker's main point or purpose from a monologue or talk.",
    "title": "Gist listening: the speaker's main point",
    "minutes": 14,
    "content": [
      { "type": "p", "text": "In **概要理解** you hear a monologue or short dialogue with **no question in advance** and **nothing printed**. Afterwards you hear the question and four spoken options. The question is about the whole: what the speaker thinks, what the talk is mainly about, or why they are calling. Details matter less than **structure**: topic → reasons or examples → conclusion." },
      { "type": "table", "headers": ["Part of the talk", "Typical phrases"], "rows": [
        ["Topic", "今日{きょう}は〜についてお話{はな}しします / 〜って知{し}ってる？"],
        ["Contrast or turn", "でも / ところが / 確{たし}かに〜けど"],
        ["Conclusion / opinion", "つまり / ですから / 〜と思{おも}います / 〜ほうがいいんじゃないでしょうか"]
      ]},
      { "type": "listen", "title": "A radio talk about walking", "lines": [
        { "who": "ナレーター", "ja": "ラジオで男{おとこ}の人{ひと}が話{はな}しています。" },
        { "who": "男", "ja": "健康{けんこう}のために、ジムに通{かよ}おうと思{おも}っている方{かた}も多{おお}いでしょう。確{たし}かにジムは便利{べんり}です。でも、高{たか}いお金{かね}を払{はら}っても、忙{いそが}しくて行{い}かなくなる人{ひと}が少{すく}なくありません。そこでおすすめしたいのが、毎日{まいにち}の生活{せいかつ}の中{なか}で歩{ある}く時間{じかん}を増{ふ}やすことです。一駅{ひとえき}前{まえ}で降{お}りる、エレベーターではなく階段{かいだん}を使{つか}う。それだけでも、続{つづ}ければ十分{じゅうぶん}な運動{うんどう}になるんです。" },
        { "who": "ナレーター", "ja": "男{おとこ}の人{ひと}は何{なに}について話{はな}していますか。" }
      ], "en": "Gyms are convenient but many people stop going. He recommends adding walking to daily life (getting off a stop early, taking stairs). Main point: everyday walking is enough exercise if you keep it up." },
      { "type": "listen", "title": "A voicemail from the share-house owner", "lines": [
        { "who": "ナレーター", "ja": "留守番電話{るすばんでんわ}のメッセージを聞{き}いています。" },
        { "who": "原", "ja": "もしもし、リナさん、原{はら}です。今日{きょう}、リナさん宛{あ}ての荷物{にもつ}が届{とど}いたので、私{わたし}の部屋{へや}で預{あず}かっています。ちょっと大{おお}きくて重{おも}いので、帰{かえ}ってきたら声{こえ}をかけてください。一緒{いっしょ}に運{はこ}びましょう。夜{よる}10時{じ}までは起{お}きていますから。" },
        { "who": "ナレーター", "ja": "原{はら}さんが電話{でんわ}をした一番{いちばん}の目的{もくてき}は何{なん}ですか。" }
      ], "en": "A heavy parcel for Rina arrived and Hara-san is keeping it. Purpose: to tell her to call on him when she gets home so they can carry it together." },
      { "type": "ex", "ja": "確{たし}かにジムは便利{べんり}です。でも、行{い}かなくなる人{ひと}が少{すく}なくありません。", "en": "Gyms are certainly convenient. But quite a few people stop going.", "note": "確かに〜でも: the speaker's real view follows でも." },
      { "type": "ex", "ja": "そこでおすすめしたいのが、歩{ある}く時間{じかん}を増{ふ}やすことです。", "en": "So what I'd like to recommend is increasing the time you spend walking.", "note": "そこで + おすすめしたいのは: the main point is announced." },
      { "type": "ex", "ja": "帰{かえ}ってきたら声{こえ}をかけてください。", "en": "Please give me a shout when you get back.", "note": "声をかける = speak to, call on someone." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: wait for the turn", "text": "Gist talks often begin with a common view the speaker does **not** share (ジムに通う人が多い). Listen for **でも / ところが / そこで**: what follows is the main point. Options that describe only the opening are traps." },
      { "type": "scenario", "situation": "Spoken options for the radio talk: 1 ジムの料金について 2 ジムの選び方について 3 生活の中で運動する方法について 4 階段の危険について.", "question": "Which is the gist?", "answer": "3: ways to exercise within daily life (walking more). The gym is only the opening contrast, so 1 and 2 are traps; stairs are an example, and their danger is never mentioned." }
    ],
    "keyTerms": [
      { "term": "確{たし}かに〜でも", "def": "certainly …, but (concession then opinion) — 確{たし}かに安{やす}い。でも、品質{ひんしつ}が心配{しんぱい}だ。" },
      { "term": "そこで", "def": "so, therefore (introduces a solution) — そこで、新{あたら}しい方法{ほうほう}を考{かんが}えた。" },
      { "term": "おすすめ", "def": "recommendation — この店{みせ}のおすすめは何{なん}ですか。" },
      { "term": "預{あず}かる", "def": "to look after, keep (for someone) — 荷物{にもつ}をお預{あず}かりします。" },
      { "term": "声{こえ}をかける", "def": "to call out to, speak to — 困{こま}っている人{ひと}に声{こえ}をかけた。" },
      { "term": "目的{もくてき}", "def": "purpose — 電話{でんわ}の目的{もくてき}は何{なん}ですか。" }
    ],
    "examTips": [
      "No question before gist items: listen for the structure, not every detail.",
      "The opening is often a view the speaker rejects; the point follows でも / そこで / つまり."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  }
);

window.COURSE_DATA.domains["d4"].tasks.push({
  "id": "4.2",
  "title": "Respond naturally and decode real spoken Japanese",
  "lessons": [
    {
      "id": "4.2.1",
      "skill": "Choose natural expressions for a situation (発話表現): requests, permission, offers, apologies.",
      "title": "Utterance expressions: what do you say?",
      "minutes": 14,
      "content": [
        { "type": "p", "text": "In **発話表現** you see a picture: a person with an arrow, in a situation (a shop, an office, a train). You hear a short description and three phrases, and choose what the person with the arrow should say. Most items test **who does the action** (asking a favour vs offering help) and **politeness** (to a boss, a stranger, a friend)." },
        { "type": "table", "headers": ["Purpose", "Natural phrase", "Easily confused with"], "rows": [
          ["Ask a favour", "〜ていただけませんか / 〜てもらえる？", "〜てあげましょうか (an offer)"],
          ["Ask permission", "〜てもいいですか / 〜させていただけますか", "〜てください (a request to them)"],
          ["Offer help", "〜ましょうか / お〜しましょうか", "〜てもらえますか (asking them)"],
          ["Apologise for leaving early", "お先{さき}に失礼{しつれい}します", "お疲{つか}れさまでした (said to the one leaving)"],
          ["Enter a room", "失礼{しつれい}します", "お邪魔{じゃま}しました (when leaving a home)"]
        ]},
        { "type": "listen", "title": "Picture: Rina's colleague is carrying many boxes", "lines": [
          { "who": "ナレーター", "ja": "同僚{どうりょう}が重{おも}そうな荷物{にもつ}をたくさん持{も}っています。何{なん}と言{い}いますか。" },
          { "who": "女", "ja": "1　手伝{てつだ}ってもらえますか。" },
          { "who": "女", "ja": "2　一つ持{も}ちましょうか。" },
          { "who": "女", "ja": "3　持{も}っていただけませんか。" }
        ], "en": "Answer 2 (an offer: shall I carry one?). Options 1 and 3 ask the colleague for help, the opposite direction." },
        { "type": "listen", "title": "Picture: Rina wants to leave the office before her boss", "lines": [
          { "who": "ナレーター", "ja": "仕事{しごと}が終{お}わりました。上司{じょうし}より先{さき}に帰{かえ}ります。何{なん}と言{い}いますか。" },
          { "who": "女", "ja": "1　お疲{つか}れさまでした。" },
          { "who": "女", "ja": "2　お先{さき}に失礼{しつれい}します。" },
          { "who": "女", "ja": "3　お邪魔{じゃま}しました。" }
        ], "en": "Answer 2. お疲れさまでした is what the people staying say to the one leaving; お邪魔しました is said when leaving someone's home." },
        { "type": "ex", "ja": "すみません、窓{まど}を開{あ}けてもいいですか。", "en": "Excuse me, may I open the window?", "note": "Asking permission: the speaker will do it." },
        { "type": "ex", "ja": "よろしければ、駅{えき}までご案内{あんない}しましょうか。", "en": "If you like, shall I show you the way to the station?", "note": "Offer: ご + noun + しましょうか (humble)." },
        { "type": "ex", "ja": "この資料{しりょう}、明日{あした}までに見{み}ていただけませんか。", "en": "Could you look at these documents by tomorrow?", "note": "Request to a superior." },
        { "type": "callout", "kind": "tip", "title": "Exam tip: who will act?", "text": "Before the options, decide **who should do the action** in the picture. If the arrow person will act, look for 〜ましょうか / 〜てもいいですか. If they want the other person to act, look for 〜てもらえますか / 〜ていただけませんか. Half the wrong options reverse this." },
        { "type": "scenario", "situation": "Picture: Mai is in a shop and wants to try on a jacket.", "question": "Which is natural: 「着{き}てみてもいいですか」, 「着{き}てみてください」 or 「着{き}てみましょうか」?", "answer": "「着てみてもいいですか」 (May I try it on?). 着てみてください tells the shop assistant to try it on, and 着てみましょうか offers to do something for them." }
      ],
      "keyTerms": [
        { "term": "〜ましょうか", "def": "shall I … (an offer) — 荷物{にもつ}、持{も}ちましょうか。" },
        { "term": "〜てもいいですか", "def": "may I … — ここに座{すわ}ってもいいですか。" },
        { "term": "〜てもらえますか", "def": "could you … (request) — ちょっと手伝{てつだ}ってもらえますか。" },
        { "term": "お先{さき}に失礼{しつれい}します", "def": "excuse me for leaving first — 今日{きょう}はお先{さき}に失礼{しつれい}します。" },
        { "term": "お疲{つか}れさまでした", "def": "thank you for your work (to someone finishing) — 一日{いちにち}お疲{つか}れさまでした。" },
        { "term": "お邪魔{じゃま}しました", "def": "thank you for having me (leaving a home) — 遅{おそ}くまでお邪魔{じゃま}しました。" }
      ],
      "examTips": [
        "Offer (〜ましょうか) vs request (〜てもらえますか): decide who acts before you listen to the options.",
        "Set phrases for leaving work and visiting homes are tested every year in some form."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
      ]
    },
    {
      "id": "4.2.2",
      "skill": "Choose the natural reply to a one-line remark (即時応答).",
      "title": "Quick response: the natural reply",
      "minutes": 14,
      "content": [
        { "type": "p", "text": "**即時応答** is the largest listening type: about nine items, each a single line followed by three replies. Nothing is printed. The line is often casual or indirect, and the wrong replies are designed to catch learners who react to a **word** instead of the **meaning**: a reply that repeats a word from the line is often wrong." },
        { "type": "table", "headers": ["Line you hear", "It really means", "Natural reply"], "rows": [
          ["この仕事{しごと}、今日{きょう}中{じゅう}にやってもらえないかな。", "a request", "はい、なんとかやってみます。"],
          ["もう少{すこ}し早{はや}く来{く}ればよかったのに。", "mild complaint (you were late)", "すみません、道{みち}が込{こ}んでいて。"],
          ["あれ、まだいたの？", "surprise you are still here", "ええ、もう少{すこ}しで終{お}わります。"],
          ["それ、私{わたし}がやっとこうか？", "an offer", "ありがとう、助{たす}かる。"],
          ["さっきの話{はなし}、なかったことにしてくれる？", "please forget what I said", "わかりました。"]
        ]},
        { "type": "listen", "title": "Three replies: a request from Tanaka-san", "lines": [
          { "who": "田中", "ja": "リナさん、悪{わる}いけど、このメール、英語{えいご}に訳{やく}してもらえないかな。" },
          { "who": "女", "ja": "1　いいえ、訳{やく}していません。" },
          { "who": "女", "ja": "2　はい、いつまでにすればいいですか。" },
          { "who": "女", "ja": "3　悪{わる}くないと思{おも}います。" }
        ], "en": "Answer 2. 〜てもらえないかな is a soft request; Rina accepts and asks for the deadline. 1 answers a different question; 3 reacts to the word 悪い." },
        { "type": "listen", "title": "Three replies: a friend at the share house", "lines": [
          { "who": "マイ", "ja": "あれ、リナ、今日{きょう}は会社{かいしゃ}休{やす}みだったっけ？" },
          { "who": "女", "ja": "1　うん、今日{きょう}は祝日{しゅくじつ}だよ。" },
          { "who": "女", "ja": "2　うん、休{やす}んでもいいよ。" },
          { "who": "女", "ja": "3　ううん、会社{かいしゃ}に行{い}こうか。" }
        ], "en": "Answer 1. 〜だったっけ? checks something you half remember ('Was today a day off?'). 2 gives permission and 3 makes a strange suggestion." },
        { "type": "ex", "ja": "悪{わる}いけど、ちょっと手伝{てつだ}ってもらえない？", "en": "Sorry, but could you help me a bit?", "note": "悪いけど = sorry to bother you; it is not about something being bad." },
        { "type": "ex", "ja": "明日{あした}の会議{かいぎ}、何時{なんじ}からだったっけ。", "en": "What time was tomorrow's meeting again?", "note": "〜っけ: checking a fact you forgot." },
        { "type": "ex", "ja": "そんなに無理{むり}しなくてもいいのに。", "en": "You didn't need to push yourself that hard.", "note": "Natural reply: いえ、大丈夫です／ありがとうございます。" },
        { "type": "callout", "kind": "tip", "title": "Exam tip: the echo trap", "text": "If a reply repeats a striking word from the line (悪い → 悪くない), be suspicious. Ask instead: is the line a **request, offer, complaint, question or greeting**? Then pick the reply that fits that function." },
        { "type": "scenario", "situation": "You hear: 「この席{せき}、使{つか}ってもかまいませんか。」 Replies: 1 はい、かまいました。 2 ええ、どうぞ。 3 いいえ、使{つか}っていません。", "question": "Which is natural?", "answer": "2. The speaker asks permission (〜てもかまいませんか = may I?). 1 echoes かまう in a wrong form, and 3 answers 'are you using it?' with a confusing negative." }
      ],
      "keyTerms": [
        { "term": "悪{わる}いけど", "def": "sorry, but (before a request) — 悪{わる}いけど、先{さき}に帰{かえ}るね。" },
        { "term": "〜っけ", "def": "(checking a half-remembered fact) — 彼{かれ}の名前{なまえ}、何{なん}だっけ。" },
        { "term": "〜てもかまわない", "def": "it's all right to — 鉛筆{えんぴつ}で書{か}いてもかまいません。" },
        { "term": "なんとか", "def": "somehow, one way or another — なんとか間{ま}に合{あ}わせます。" },
        { "term": "助{たす}かる", "def": "to be a help, be saved — 手伝{てつだ}ってくれて助{たす}かった。" },
        { "term": "無理{むり}する", "def": "to overdo it — 無理{むり}しないでね。" }
      ],
      "examTips": [
        "Identify the function of the line (request, offer, complaint, check) before judging the replies.",
        "A reply that repeats a word from the line is often the trap."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
      ]
    },
    {
      "id": "4.2.3",
      "skill": "Understand contracted casual speech: 〜ちゃう, 〜てる, 〜とく, 〜なきゃ, 〜って, 〜んだ.",
      "title": "Casual speech and contractions",
      "minutes": 14,
      "content": [
        { "type": "p", "text": "Friends and close colleagues shorten words, and N3 listening uses this speech freely, especially in 即時応答 and dialogues at the share house. If you only know the full forms, you will hear these as new words. Learn each contraction with its full form." },
        { "type": "table", "headers": ["You hear", "Full form", "Meaning"], "rows": [
          ["〜ちゃう／〜じゃう", "〜てしまう／〜でしまう", "end up doing; completely"],
          ["〜てる", "〜ている", "is doing / state"],
          ["〜とく", "〜ておく", "do in advance"],
          ["〜なきゃ／〜なくちゃ", "〜なければならない／〜なくては", "must"],
          ["〜って", "〜と(言う)／〜という／〜は", "quoting; 'they say'; topic"],
          ["〜んだ／〜の", "〜のだ", "explanation"],
          ["〜ちゃだめ", "〜てはだめ", "must not"],
          ["じゃん", "じゃないか", "isn't it? (casual)"]
        ]},
        { "type": "listen", "title": "Mai and Rina in the kitchen", "lines": [
          { "who": "マイ", "ja": "あっ、牛乳{ぎゅうにゅう}、全部{ぜんぶ}飲{の}んじゃった。ごめん！" },
          { "who": "リナ", "ja": "いいよ。私{わたし}、あとでコンビニ行{い}くから、買{か}っとくね。" },
          { "who": "マイ", "ja": "ありがとう。あ、それから、原{はら}さんが明日{あした}ゴミの日{ひ}だって。" },
          { "who": "リナ", "ja": "そうだった。じゃあ、今夜{こんや}中{じゅう}に分{わ}けとかなきゃ。" }
        ], "en": "Mai drank all the milk (飲んじゃった). Rina will buy some (買っとく). Hara-san says tomorrow is rubbish day (〜だって), so Rina must sort the rubbish tonight (分けとかなきゃ)." },
        { "type": "listen", "title": "Kimura-san and Rina after a meeting", "lines": [
          { "who": "木村", "ja": "さっきの会議{かいぎ}、田中{たなか}さん、来月{らいげつ}から大阪{おおさか}に行{い}くんだって。" },
          { "who": "リナ", "ja": "えっ、知{し}らなかった。じゃあ、このプロジェクトはどうなるんですか。" },
          { "who": "木村", "ja": "しばらくはオンラインで見{み}てくれるって。でも、私{わたし}たちでもっと頑張{がんば}らなきゃね。" }
        ], "en": "Kimura-san reports that Tanaka-san is moving to Osaka next month (〜んだって = I heard). He will supervise online for a while, but the team must work harder." },
        { "type": "ex", "ja": "宿題{しゅくだい}、まだ終{お}わってないんだ。今夜{こんや}やらなきゃ。", "en": "I haven't finished my homework yet. I've got to do it tonight." },
        { "type": "ex", "ja": "傘{かさ}、電車{でんしゃ}に忘{わす}れてきちゃった。", "en": "I went and left my umbrella on the train." },
        { "type": "ex", "ja": "明日{あした}の発表{はっぴょう}、資料{しりょう}を印刷{いんさつ}しといてくれる？", "en": "Could you print the materials for tomorrow's presentation in advance?", "note": "〜しといて = しておいて." },
        { "type": "callout", "kind": "tip", "title": "Exam tip: って has many jobs", "text": "〜って can mean 'they say' (雨だって = I hear it'll rain), a quote (行くって言ってた), or a topic (田中さんって優しいね = Tanaka-san is kind, isn't he). In a task question, 〜だって often reports an instruction from someone else: that may be the task." },
        { "type": "scenario", "situation": "You hear: 「ここに自転車{じてんしゃ}止{と}めちゃだめだって。」", "question": "What does it mean?", "answer": "'They say you mustn't park your bike here.' ちゃだめ = てはだめ (must not), and だって reports what someone else said. Not 'I stopped my bike' (止めちゃった would be past)." }
      ],
      "keyTerms": [
        { "term": "〜ちゃう", "def": "= 〜てしまう (end up, completely) — 寝坊{ねぼう}しちゃった。" },
        { "term": "〜とく", "def": "= 〜ておく (in advance) — 予約{よやく}しとくね。" },
        { "term": "〜なきゃ", "def": "= 〜なければ (must) — もう行{い}かなきゃ。" },
        { "term": "〜って", "def": "they say / quote / topic — 明日{あした}休{やす}みだって。" },
        { "term": "〜ちゃだめ", "def": "= 〜てはだめ (must not) — ここで写真{しゃしん}撮{と}っちゃだめ。" },
        { "term": "〜てる", "def": "= 〜ている — 今{いま}、ご飯{はん}食{た}べてる。" }
      ],
      "examTips": [
        "Know the full form of each contraction: ちゃう = てしまう, とく = ておく, なきゃ = なければ.",
        "〜だって / 〜って言ってた report someone else's words; in task items that is often the instruction."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
      ]
    },
    {
      "id": "4.2.4",
      "skill": "Understand service and phone keigo in listening: 〜でございます, お〜ください, 〜いただけますか, 〜かねます.",
      "title": "Keigo on the phone, in shops and at stations",
      "minutes": 14,
      "content": [
        { "type": "p", "text": "Announcements, shop staff and business phone calls use **keigo** that can hide simple meanings: 少々{しょうしょう}お待{ま}ちください is just 'wait a moment'. N3 listening includes these situations in task and point items. You do not need to produce all of it, but you must **recognise** it at speed." },
        { "type": "table", "headers": ["You hear", "Plain meaning"], "rows": [
          ["少々{しょうしょう}お待{ま}ちください", "please wait a moment"],
          ["〜でございます", "= 〜です"],
          ["かしこまりました", "certainly, understood"],
          ["お名前{なまえ}をお伺{うかが}いしてもよろしいですか", "may I ask your name?"],
          ["〜はただいま席{せき}を外{はず}しております", "… is away from the desk right now"],
          ["折{お}り返{かえ}しお電話{でんわ}いたします", "we'll call you back"],
          ["〜いたしかねます", "we cannot … (polite refusal)"],
          ["ご遠慮{えんりょ}ください", "please refrain from (= don't)"]
        ]},
        { "type": "listen", "title": "A phone call to Sakura Systems", "lines": [
          { "who": "リナ", "ja": "はい、サクラシステムズでございます。" },
          { "who": "男", "ja": "ABC社{しゃ}の山本{やまもと}と申{もう}します。田中{たなか}さんはいらっしゃいますか。" },
          { "who": "リナ", "ja": "申{もう}し訳{わけ}ございません。田中{たなか}はただいま会議中{かいぎちゅう}でございます。3時{じ}ごろ終{お}わる予定{よてい}ですので、折{お}り返{かえ}しお電話{でんわ}いたしましょうか。" },
          { "who": "男", "ja": "では、お願{ねが}いします。" }
        ], "en": "Mr Yamamoto calls for Tanaka-san, who is in a meeting until about 3. Rina offers a call back, and he accepts." },
        { "type": "listen", "title": "A station announcement", "lines": [
          { "who": "駅員", "ja": "ご案内{あんない}いたします。ただいま、強風{きょうふう}のため、電車{でんしゃ}が遅{おく}れております。お急{いそ}ぎのところ、ご迷惑{めいわく}をおかけして申{もう}し訳{わけ}ございません。駆{か}け込{こ}み乗車{じょうしゃ}は危険{きけん}ですので、ご遠慮{えんりょ}ください。" }
        ], "en": "Trains are delayed by strong wind; the station apologises and asks people not to rush onto trains (駆け込み乗車 = dashing aboard)." },
        { "type": "ex", "ja": "申{もう}し訳{わけ}ございませんが、こちらでは返品{へんぴん}はいたしかねます。", "en": "I'm very sorry, but we cannot accept returns here.", "note": "〜かねます sounds soft but means 'no'." },
        { "type": "ex", "ja": "お名前{なまえ}とお電話番号{でんわばんごう}をお伺{うかが}いしてもよろしいでしょうか。", "en": "May I ask your name and phone number?" },
        { "type": "ex", "ja": "店内{てんない}での写真撮影{しゃしんさつえい}はご遠慮{えんりょ}ください。", "en": "Please refrain from taking photos inside the shop." },
        { "type": "callout", "kind": "tip", "title": "Exam tip: translate keigo into plain words", "text": "When a long polite sentence starts, keep only the core: **verb + yes/no**. いたしかねます → can't. お待ちいただけますか → please wait. ご遠慮ください → don't. The options in the test are usually in plain Japanese." },
        { "type": "scenario", "situation": "In the phone call above, the question is: 「田中{たなか}さんはこのあとまず何{なに}をしますか。」", "question": "What is the answer?", "answer": "After his meeting ends (around 3), he will call Mr Yamamoto back (折り返し電話する). Rina offered and Mr Yamamoto accepted (では、お願いします). He does not visit ABC or send an email." }
      ],
      "keyTerms": [
        { "term": "少々{しょうしょう}お待{ま}ちください", "def": "please wait a moment — 担当者{たんとうしゃ}に代{か}わりますので、少々{しょうしょう}お待{ま}ちください。" },
        { "term": "かしこまりました", "def": "certainly — かしこまりました。すぐにお持{も}ちします。" },
        { "term": "折{お}り返{かえ}し", "def": "(call) back — 折{お}り返{かえ}しご連絡{れんらく}いたします。" },
        { "term": "〜かねます", "def": "cannot (polite refusal) — その質問{しつもん}にはお答{こた}えしかねます。" },
        { "term": "ご遠慮{えんりょ}ください", "def": "please refrain — おたばこはご遠慮{えんりょ}ください。" },
        { "term": "お伺{うかが}いする", "def": "(humble) ask; visit — ご意見{いけん}をお伺{うかが}いしたいです。" },
        { "term": "席{せき}を外{はず}す", "def": "to be away from one's desk — ただいま席{せき}を外{はず}しております。" }
      ],
      "examTips": [
        "Reduce keigo to its core verb and yes/no: いたしかねます = can't; ご遠慮ください = don't.",
        "On the phone, the company's own staff are spoken of without さん and with humble verbs (おります)."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
      ]
    }
  ]
});

window.COURSE_DATA.domains["d4"].quiz = [
  {"id":"d4-q1","skill":"4.1.2","type":"single","difficulty":"medium","audio":[{"who":"ナレーター","ja":"会社{かいしゃ}で女{おんな}の人{ひと}と男{おとこ}の人{ひと}が話{はな}しています。男{おとこ}の人{ひと}はこのあとまず何{なに}をしますか。"},{"who":"女","ja":"山田{やまだ}さん、来週{らいしゅう}の出張{しゅっちょう}のホテル、もう予約{よやく}した？"},{"who":"男","ja":"いえ、まだです。今{いま}からネットで探{さが}します。"},{"who":"女","ja":"あ、ホテルは会社{かいしゃ}で決{き}まったところがあるから、総務{そうむ}に頼{たの}めばいいよ。それより、新幹線{しんかんせん}の切符{きっぷ}は自分{じぶん}で買{か}わなきゃいけないから、先{さき}にそっちをお願{ねが}い。"},{"who":"男","ja":"わかりました。じゃあ、切符{きっぷ}を買{か}ってから総務{そうむ}に連絡{れんらく}します。"},{"who":"ナレーター","ja":"男{おとこ}の人{ひと}はこのあとまず何{なに}をしますか。"}],"question":"男{おとこ}の人{ひと}はこのあとまず何{なに}をしますか。","options":["ネットでホテルを探{さが}す","総務{そうむ}にホテルの予約{よやく}を頼{たの}む","新幹線{しんかんせん}の切符{きっぷ}を買{か}う","出張{しゅっちょう}の予定{よてい}を女{おんな}の人{ひと}に送{おく}る"],"answer":[2],"explanation":"Script: the man plans to search for a hotel online, but the woman says the company has a set hotel (ask 総務) and he must buy his own shinkansen ticket first (先にそっちを). He agrees: 切符を買ってから総務に連絡します. So first he buys the ticket. Searching online is cancelled, and asking 総務 comes second."},
  {"id":"d4-q2","skill":"4.1.2","type":"single","difficulty":"medium","audio":[{"who":"ナレーター","ja":"シェアハウスで男{おとこ}の人{ひと}と女{おんな}の学生{がくせい}が話{はな}しています。女{おんな}の学生{がくせい}はこのあと何{なに}をしますか。"},{"who":"原","ja":"マイちゃん、明日{あした}新{あたら}しい人{ひと}が引{ひ}っ越{こ}してくるから、空{あ}いている部屋{へや}の掃除{そうじ}を手伝{てつだ}ってくれない？"},{"who":"マイ","ja":"いいですよ。掃除機{そうじき}、かけましょうか。"},{"who":"原","ja":"掃除機{そうじき}はさっき私{わたし}がかけたから、窓{まど}を拭{ふ}いてもらえる？カーテンは私{わたし}が明日{あした}つけるから。"},{"who":"マイ","ja":"わかりました。"},{"who":"ナレーター","ja":"女{おんな}の学生{がくせい}はこのあと何{なに}をしますか。"}],"question":"女{おんな}の学生{がくせい}はこのあと何{なに}をしますか。","options":["掃除機{そうじき}をかける","カーテンをつける","新{あたら}しい人{ひと}を駅{えき}に迎{むか}えに行{い}く","窓{まど}を拭{ふ}く"],"answer":[3],"explanation":"Script: Mai offers to vacuum, but Hara-san already did it (さっき私がかけた) and asks her to wipe the windows; he will put up the curtains tomorrow himself. So Mai wipes the windows. Vacuuming is already done and the curtains are his job."},
  {"id":"d4-q3","skill":"4.2.3","type":"single","difficulty":"hard","audio":[{"who":"ナレーター","ja":"女{おんな}の人{ひと}と男{おとこ}の人{ひと}が話{はな}しています。女{おんな}の人{ひと}はこのあとまず何{なに}をしますか。"},{"who":"木村","ja":"リナさん、田中{たなか}さんが、午後{ごご}のお客{きゃく}さんとの打{う}ち合{あ}わせ、資料{しりょう}を5部{ぶ}印刷{いんさつ}しといてって。"},{"who":"リナ","ja":"はい。あ、でも、プリンターの紙{かみ}、もうなかったと思{おも}います。"},{"who":"木村","ja":"あ、そうだった。紙{かみ}は倉庫{そうこ}にあるから、取{と}ってこなきゃね。"},{"who":"リナ","ja":"じゃあ、取{と}ってきます。"},{"who":"ナレーター","ja":"女{おんな}の人{ひと}はこのあとまず何{なに}をしますか。"}],"question":"女{おんな}の人{ひと}はこのあとまず何{なに}をしますか。","options":["倉庫{そうこ}に紙{かみ}を取{と}りに行{い}く","資料{しりょう}を5部{ぶ}印刷{いんさつ}する","田中{たなか}さんに資料{しりょう}について聞{き}く","お客{きゃく}さんに連絡{れんらく}する"],"answer":[0],"explanation":"Script: Tanaka-san's message (印刷しといてって = print them in advance, he says) is passed on, but the printer has no paper, which is in the storeroom (取ってこなきゃ). Rina goes to fetch it first; printing comes after. 〜といて = 〜ておいて, 〜なきゃ = must."},
  {"id":"d4-q4","skill":"4.1.3","type":"single","difficulty":"medium","audio":[{"who":"ナレーター","ja":"男{おとこ}の人{ひと}と女{おんな}の人{ひと}が話{はな}しています。男{おとこ}の人{ひと}はどうして引{ひ}っ越{こ}しますか。"},{"who":"女","ja":"引{ひ}っ越{こ}すんだって？今{いま}の部屋{へや}、駅{えき}から遠{とお}かったもんね。"},{"who":"男","ja":"いや、駅{えき}は自転車{じてんしゃ}ですぐだから、別{べつ}にいいんだ。家賃{やちん}も安{やす}いし。実{じつ}は、隣{となり}の建物{たてもの}の工事{こうじ}が来年{らいねん}まで続{つづ}くらしくて、朝{あさ}からうるさくて仕事{しごと}にならないんだよ。"},{"who":"女","ja":"そうなんだ。それは大変{たいへん}だね。"},{"who":"ナレーター","ja":"男{おとこ}の人{ひと}はどうして引{ひ}っ越{こ}しますか。"}],"question":"男{おとこ}の人{ひと}はどうして引{ひ}っ越{こ}しますか。","options":["駅{えき}から遠{とお}いから","家賃{やちん}が高{たか}いから","工事{こうじ}の音{おと}がうるさいから","仕事{しごと}の場所{ばしょ}が変{か}わったから"],"answer":[2],"explanation":"Script: the woman guesses distance from the station; he denies it (別にいいんだ) and says rent is cheap. 実は: construction next door will last until next year and the noise stops him working. Options 1 and 2 are mentioned and denied; a change of workplace is never mentioned."},
  {"id":"d4-q5","skill":"4.1.3","type":"single","difficulty":"medium","audio":[{"who":"ナレーター","ja":"女{おんな}の学生{がくせい}と男{おとこ}の学生{がくせい}が話{はな}しています。女{おんな}の学生{がくせい}は映画{えいが}のどこが一番{いちばん}よかったと言{い}っていますか。"},{"who":"男","ja":"昨日{きのう}の映画{えいが}、どうだった？有名{ゆうめい}な俳優{はいゆう}が出{で}てたよね。"},{"who":"マイ","ja":"うん。俳優{はいゆう}もよかったけど、私{わたし}は音楽{おんがく}が一番{いちばん}よかったな。最後{さいご}の場面{ばめん}の曲{きょく}を聞{き}いて、泣{な}いちゃった。話{はなし}はちょっとわかりにくかったけどね。"},{"who":"ナレーター","ja":"女{おんな}の学生{がくせい}は映画{えいが}のどこが一番{いちばん}よかったと言{い}っていますか。"}],"question":"女{おんな}の学生{がくせい}は映画{えいが}のどこが一番{いちばん}よかったと言{い}っていますか。","options":["俳優{はいゆう}","最後{さいご}の場面{ばめん}の景色{けしき}","話{はなし}","音楽{おんがく}"],"answer":[3],"explanation":"Script: 俳優もよかったけど、私は音楽が一番よかったな — the actors were good, but the music was best; the song in the last scene made her cry. The story was hard to follow, and the last scene is mentioned for its song, not its scenery."},
  {"id":"d4-q6","skill":"4.2.4","type":"single","difficulty":"hard","audio":[{"who":"ナレーター","ja":"店{みせ}で店員{てんいん}と男{おとこ}の人{ひと}が話{はな}しています。男{おとこ}の人{ひと}はどうしてシャツを返{かえ}せませんか。"},{"who":"男","ja":"すみません、昨日{きのう}ここで買{か}ったシャツなんですが、サイズが合{あ}わなくて。返品{へんぴん}できますか。"},{"who":"店員","ja":"レシートはお持{も}ちでしょうか。"},{"who":"男","ja":"はい、これです。"},{"who":"店員","ja":"申{もう}し訳{わけ}ございません。こちらはセール品{ひん}でございますので、返品{へんぴん}はいたしかねます。サイズの交換{こうかん}でしたら、できますが…。"},{"who":"ナレーター","ja":"男{おとこ}の人{ひと}はどうしてシャツを返{かえ}せませんか。"}],"question":"男{おとこ}の人{ひと}はどうしてシャツを返{かえ}せませんか。","options":["レシートを持{も}っていないから","買{か}ってから時間{じかん}がたちすぎたから","サイズの交換{こうかん}をしたから","セールで買{か}ったものだから"],"answer":[3],"explanation":"Script: he has the receipt and bought it yesterday, but セール品でございますので、返品はいたしかねます — sale items cannot be returned (〜かねます = polite 'cannot'). An exchange for another size is possible, but he has not done it."},
  {"id":"d4-q7","skill":"4.1.4","type":"single","difficulty":"medium","audio":[{"who":"ナレーター","ja":"会社{かいしゃ}の朝{あさ}の会{かい}で、男{おとこ}の人{ひと}が話{はな}しています。"},{"who":"田中","ja":"最近{さいきん}、メールの返事{へんじ}が遅{おそ}いというお客様{きゃくさま}の声{こえ}が増{ふ}えています。もちろん、みなさん忙{いそが}しいのはよくわかっています。すぐに答{こた}えられない質問{しつもん}もあるでしょう。でも、そういうときでも、「確認{かくにん}して、明日{あした}までにお返事{へんじ}します」と一言{ひとこと}送{おく}るだけで、お客様{きゃくさま}は安心{あんしん}します。まずは受{う}け取{と}ったことを早{はや}く伝{つた}える。これをチーム全員{ぜんいん}でやっていきましょう。"},{"who":"ナレーター","ja":"男{おとこ}の人{ひと}が一番{いちばん}言{い}いたいことは何{なん}ですか。"}],"question":"男{おとこ}の人{ひと}が一番{いちばん}言{い}いたいことは何{なん}ですか。","options":["お客様{きゃくさま}の質問{しつもん}には、すべてその日{ひ}のうちに答{こた}えるべきだ。","すぐ答{こた}えられなくても、メールを受{う}け取{と}ったことを早{はや}く知{し}らせるべきだ。","忙{いそが}しいときは、メールの返事{へんじ}が遅{おそ}くなってもしかたがない。","お客様{きゃくさま}にはメールではなく電話{でんわ}で答{こた}えたほうがいい。"],"answer":[1],"explanation":"Script summary: customers say replies are slow; even when you can't answer at once, a quick line saying you'll reply by tomorrow reassures them. まずは受け取ったことを早く伝える is the point. Option 1 goes too far (he accepts that some questions take time), option 3 is the excuse he turns away from with でも, and the phone is never suggested."},
  {"id":"d4-q8","skill":"4.1.4","type":"single","difficulty":"hard","audio":[{"who":"ナレーター","ja":"留守番電話{るすばんでんわ}のメッセージを聞{き}いています。"},{"who":"女","ja":"もしもし、さくら歯科{しか}の受付{うけつけ}です。リナ様{さま}、明日{あした}10時{じ}のご予約{よやく}の件{けん}でお電話{でんわ}しました。申{もう}し訳{わけ}ございませんが、先生{せんせい}の都合{つごう}が悪{わる}くなってしまいまして、午後{ごご}2時{じ}か、あさっての10時{じ}に変更{へんこう}していただけないでしょうか。お手数{てすう}ですが、今日{きょう}の6時{じ}までにお電話{でんわ}をいただけると助{たす}かります。"},{"who":"ナレーター","ja":"受付{うけつけ}の人{ひと}は、何{なん}のために電話{でんわ}をしましたか。"}],"question":"受付{うけつけ}の人{ひと}は、何{なん}のために電話{でんわ}をしましたか。","options":["予約{よやく}の時間{じかん}を変{か}えてもらうため","予約{よやく}をキャンセルしたことを伝{つた}えるため","明日{あした}の予約{よやく}を確認{かくにん}するため","新{あたら}しい先生{せんせい}を紹介{しょうかい}するため"],"answer":[0],"explanation":"Script summary: the dentist can't make tomorrow at 10, so the receptionist asks Rina to move to 2 p.m. or the day after at 10, and to call back by 6. The purpose is to change the appointment time. It is not cancelled, not simply confirmed, and no new dentist is mentioned."},
  {"id":"d4-q9","skill":"4.2.1","type":"single","difficulty":"easy","audio":"友達{ともだち}の家{いえ}で、遅{おそ}くまで遊{あそ}びました。これから帰{かえ}ります。何{なん}と言{い}いますか。","question":"（絵{え}の代{か}わりに音声{おんせい}で場面{ばめん}を聞{き}きます）この人{ひと}は何{なん}と言{い}いますか。","options":["お邪魔{じゃま}しました。","お先{さき}に失礼{しつれい}します。","お疲{つか}れさまでした。","いらっしゃいませ。"],"answer":[0],"explanation":"Situation: leaving a friend's home after a long visit. お邪魔しました is the set phrase when leaving someone's home. お先に失礼します is for leaving work before others, お疲れさまでした is said to someone who has finished work, and いらっしゃいませ is a shop's welcome."},
  {"id":"d4-q10","skill":"4.2.1","type":"single","difficulty":"medium","audio":"電車{でんしゃ}で、お年寄{としよ}りが重{おも}そうな荷物{にもつ}を棚{たな}に上{あ}げようとしています。何{なん}と言{い}いますか。","question":"（絵{え}の代{か}わりに音声{おんせい}で場面{ばめん}を聞{き}きます）この人{ひと}は何{なん}と言{い}いますか。","options":["上{あ}げていただけませんか。","上{あ}げてもいいですか。","上{あ}げたほうがいいですよ。","お上{あ}げしましょうか。"],"answer":[3],"explanation":"Situation: an elderly person is struggling to lift a heavy bag onto the rack. The speaker offers help: お上げしましょうか (humble offer, 'shall I lift it for you?'). 上げていただけませんか asks them to lift it, 上げてもいいですか sounds like asking permission for your own bag, and 上げたほうがいい is advice."},
  {"id":"d4-q11","skill":"4.2.1","type":"single","difficulty":"medium","audio":"会議中{かいぎちゅう}に、上司{じょうし}の説明{せつめい}がよく聞{き}こえませんでした。何{なん}と言{い}いますか。","question":"（絵{え}の代{か}わりに音声{おんせい}で場面{ばめん}を聞{き}きます）この人{ひと}は何{なん}と言{い}いますか。","options":["もう一度{いちど}言{い}ってあげましょうか。","すみません、もう一度{いちど}おっしゃっていただけますか。","もう一度{いちど}申{もう}し上{あ}げてください。","よく聞{き}こえたと思{おも}います。"],"answer":[1],"explanation":"Situation: you missed your boss's explanation. You ask politely: もう一度おっしゃっていただけますか (おっしゃる = honorific 'say'). 言ってあげましょうか offers to repeat it yourself, 申し上げて is humble and cannot describe the boss's action, and option 4 says the opposite."},
  {"id":"d4-q12","skill":"4.2.2","type":"single","difficulty":"easy","audio":[{"who":"男","ja":"この傘{かさ}、ちょっと借{か}りてもいい？"}],"question":"（返事{へんじ}を選{えら}びます）最{もっと}もよい返事{へんじ}はどれですか。","options":["うん、借{か}りたよ。","うん、いいよ。明日{あした}返{かえ}してね。","ううん、貸{か}してあげて。","うん、借{か}りてもいいって。"],"answer":[1],"explanation":"Line: 'Can I borrow this umbrella?' The natural reply gives permission: うん、いいよ。明日返してね. 借りたよ echoes the verb in the past, 貸してあげて tells someone else to lend it, and 借りてもいいって reports another person's words."},
  {"id":"d4-q13","skill":"4.2.2","type":"single","difficulty":"medium","audio":[{"who":"女","ja":"あれ、もう帰{かえ}るの？まだ6時{じ}だよ。"}],"question":"（返事{へんじ}を選{えら}びます）最{もっと}もよい返事{へんじ}はどれですか。","options":["うん、6時{じ}に帰{かえ}ったよ。","うん、まだ帰{かえ}らないよ。","じゃあ、一緒{いっしょ}に6時{じ}にしよう。","うん、今日{きょう}は約束{やくそく}があるんだ。"],"answer":[3],"explanation":"Line: 'Huh, you're leaving already? It's only six.' A natural reply explains why: 今日は約束があるんだ (I have plans today). The first answers about the past, the second contradicts うん, and the third reacts to the number 6 without meaning."},
  {"id":"d4-q14","skill":"4.2.2","type":"single","difficulty":"hard","audio":[{"who":"男","ja":"悪{わる}いんだけど、この書類{しょるい}、明日{あした}の朝{あさ}までに見{み}といてもらえないかな。"}],"question":"（返事{へんじ}を選{えら}びます）最{もっと}もよい返事{へんじ}はどれですか。","options":["いえ、悪{わる}くないですよ。","はい、もう見{み}てもらいました。","わかりました。今夜{こんや}中{じゅう}に見{み}ておきます。","明日{あした}の朝{あさ}、見{み}せてあげます。"],"answer":[2],"explanation":"Line: 'Sorry, but could you look over these papers by tomorrow morning?' (見といて = 見ておいて). Accept the request: わかりました。今夜中に見ておきます. 悪くないですよ reacts to the word 悪い, もう見てもらいました reverses who looks, and 見せてあげます means 'I'll show you'."},
  {"id":"d4-q15","skill":"4.2.2","type":"single","difficulty":"hard","audio":[{"who":"女","ja":"せっかく来{き}てくれたのに、何{なに}もなくてごめんね。"}],"question":"（返事{へんじ}を選{えら}びます）最{もっと}もよい返事{へんじ}はどれですか。","options":["ううん、気{き}にしないで。会{あ}えてうれしいよ。","うん、何{なに}もなかったね。","じゃあ、何{なに}か持{も}ってきてくれる？","せっかくだから、来{こ}なければよかった。"],"answer":[0],"explanation":"Line: 'You came all this way, and I'm sorry I have nothing (to offer you).' The natural reply reassures the host: ううん、気にしないで。会えてうれしいよ. Agreeing (何もなかったね) is rude, asking her to bring something is odd, and option 4 is insulting."}
];
