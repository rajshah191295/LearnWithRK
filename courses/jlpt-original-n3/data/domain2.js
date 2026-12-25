/* JLPT Original N3 · Domain 2: Grammar (文法). Our own explanations, example sentences and questions. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Grammar (文法)",
  "weight": 20,
  "summary": "Grammar is tested in the first part of the 70-minute 文法・読解 paper. There are three question types: **choosing the grammar form** that fits a sentence (文の文法1), **sentence building** (文の文法2), where you put four pieces in order and mark the one in the ★ position, and **grammar in a text** (文章の文法), where blanks in a short essay test connectors, reference words and sentence endings. N3 grammar is where Japanese starts to sound adult: patterns for time (〜うちに, 〜たとたん), cause (〜おかげで, 〜せいで), contrast (〜くせに, 〜わりに), viewpoint (〜にとって, 〜に対して), judgement (〜わけだ, 〜はずだ), and the passive, causative and keigo forms used at work.",
  "objectives": [
    "Form and use the main N3 patterns for time, cause, condition, contrast, viewpoint and judgement.",
    "Tell apart look-alike patterns (おかげで/せいで, わけだ/はずだ, について/に対して, 〜のに/〜くせに).",
    "Use passive, causative, causative-passive and basic keigo (尊敬語・謙譲語) in work and daily situations.",
    "Use giving and receiving forms for favours and requests (〜てもらう, 〜ていただけませんか, 〜させていただく).",
    "Solve ★ sentence-building questions by finding fixed chunks and the sentence's skeleton.",
    "Fill blanks in a text with the right connector, reference word or ending by following the writer's logic."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Learn N3 grammar patterns by meaning",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Use time and sequence patterns: 〜うちに, 〜最中に, 〜たとたん, 〜ところ(だ/に), 〜てからでないと.",
          "title": "Time and sequence: うちに, 最中に, たとたん, ところ",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "N3 adds patterns that say **exactly when** something happens relative to something else: before a state ends (〜うちに), in the middle of an action (〜最中に), the instant after (〜たとたん), and at a precise stage (〜ところだ). They are tested both as grammar items and in listening, where the timing often decides the answer." },
            { "type": "table", "headers": ["Pattern", "Form", "Meaning", "Note"], "rows": [
              ["〜うちに", "V dictionary/ている/ない + うちに · い-adj + うちに · な-adj な + うちに · N の + うちに", "while (a state lasts), before it changes", "Do something now, because later it will be harder: 若{わか}いうちに, 熱{あつ}いうちに"],
              ["〜最中{さいちゅう}に", "V ている + 最中に · N の + 最中に", "right in the middle of", "Usually an interruption: 会議{かいぎ}の最中に電話{でんわ}が鳴{な}った"],
              ["〜たとたん(に)", "V た-form + とたん", "the moment that; just as", "Something unexpected follows; not for your own planned action"],
              ["〜ところだ", "V dict / ている / た + ところだ", "about to / in the middle of / just did", "Stage of an action: 出{で}るところ, 食{た}べているところ, 着{つ}いたところ"],
              ["〜てからでないと", "V て-form + からでないと〜ない", "not until after; only once", "A condition that must come first"]
            ]},
            { "type": "ex", "ja": "日本{にほん}にいるうちに、一度{いちど}富士山{ふじさん}に登{のぼ}ってみたい。", "en": "While I'm in Japan, I want to climb Mount Fuji at least once.", "note": "〜うちに: the chance will end when Rina leaves." },
            { "type": "ex", "ja": "大事{だいじ}な会議{かいぎ}の最中{さいちゅう}に、パソコンが急{きゅう}に止{と}まってしまった。", "en": "Right in the middle of an important meeting, my computer suddenly froze." },
            { "type": "ex", "ja": "家{いえ}を出{で}たとたん、大雨{おおあめ}が降{ふ}り出{だ}した。", "en": "The moment I left the house, it started pouring.", "note": "The result is outside the speaker's control: typical of 〜たとたん." },
            { "type": "ex", "ja": "今{いま}ちょうど駅{えき}に着{つ}いたところだから、あと5分{ふん}で行{い}くね。", "en": "I've just arrived at the station, so I'll be there in five minutes." },
            { "type": "ex", "ja": "この薬{くすり}は、医者{いしゃ}に相談{そうだん}してからでないと飲{の}めません。", "en": "You can't take this medicine until you have talked to a doctor." },
            { "type": "callout", "kind": "warning", "title": "〜たとたん vs 〜てすぐ", "text": "〜たとたん cannot be followed by your own intention or a request: ✗ 家に帰ったとたん、宿題をしよう. Use 〜たらすぐ or 〜てすぐ for planned actions. The test likes to offer たとたん in a sentence that ends with 〜ましょう or 〜てください." },
            { "type": "scenario", "situation": "マイ says: 「（　　）うちに食{た}べてね。せっかく作{つく}ったんだから。」 Options: 冷{つめ}たい · 温{あたた}かい · 冷{さ}めた · 作{つく}った.", "question": "Which fits?", "answer": "温かい: eat it while it is still warm (before it gets cold). 〜うちに marks a state that will change, so the state must be the good one you want to use now." }
          ],
          "keyTerms": [
            { "term": "〜うちに", "def": "while (a state lasts) — 明{あか}るいうちに帰{かえ}りましょう。" },
            { "term": "〜ないうちに", "def": "before (something happens) — 雨{あめ}が降{ふ}らないうちに洗濯物{せんたくもの}を入{い}れよう。" },
            { "term": "〜最中{さいちゅう}に", "def": "right in the middle of — 食事{しょくじ}の最中{さいちゅう}に地震{じしん}があった。" },
            { "term": "〜たとたん", "def": "the moment that — 立{た}ち上{あ}がったとたん、めまいがした。" },
            { "term": "〜ところだ", "def": "about to / just now (stage of an action) — 今{いま}から出{で}かけるところだ。" },
            { "term": "〜てからでないと", "def": "not until after — 予約{よやく}してからでないと入{はい}れない。" }
          ],
          "examTips": [
            "〜たとたん is followed by an unexpected event, never by a plan, request or invitation.",
            "〜ところだ: dictionary form = about to, ている = in the middle of, た = just finished. The verb form decides the meaning."
          ],
          "sources": [
            { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
            { "title": "JLPT: N1–N5 level summary", "url": "https://www.jlpt.jp/e/about/levelsummary.html" }
          ]
        }
      ]
    }
  ],
  "quiz": []
};

window.COURSE_DATA.domains["d2"].tasks[0].lessons.push(
  {
    "id": "2.1.2",
    "skill": "Express cause and reason with 〜おかげで, 〜せいで, 〜ため(に), 〜によって, 〜から(こそ).",
    "title": "Cause and reason: おかげで, せいで, ために, によって",
    "minutes": 15,
    "content": [
      { "type": "p", "text": "At N4 you used から and ので. N3 adds cause patterns that **carry the speaker's feeling**: thanks to (〜おかげで), it's the fault of (〜せいで), and the formal 〜ため(に) and 〜によって used in notices and news." },
      { "type": "table", "headers": ["Pattern", "Form", "Feeling", "Typical use"], "rows": [
        ["〜おかげで", "plain form + おかげで · N の + おかげで", "positive: grateful", "先輩{せんぱい}のおかげで合格{ごうかく}できた"],
        ["〜せいで", "plain form + せいで · N の + せいで", "negative: blame", "寝不足{ねぶそく}のせいで頭{あたま}が痛{いた}い"],
        ["〜ため(に)", "plain form + ため · N の + ため", "neutral, formal", "notices: 工事{こうじ}のため通行止{つうこうど}め"],
        ["〜によって／による", "N + によって", "formal cause (news)", "台風{たいふう}による被害{ひがい}"],
        ["〜からこそ", "plain form + からこそ", "precisely because", "Stresses the reason: 好{す}きだからこそ厳{きび}しくする"]
      ]},
      { "type": "ex", "ja": "田中{たなか}さんが丁寧{ていねい}に教{おし}えてくれたおかげで、仕事{しごと}にすぐ慣{な}れた。", "en": "Thanks to Tanaka-san teaching me carefully, I got used to the job quickly." },
      { "type": "ex", "ja": "昨日{きのう}コーヒーを飲{の}みすぎたせいで、夜{よる}なかなか眠{ねむ}れなかった。", "en": "Because I drank too much coffee yesterday, I could hardly sleep at night." },
      { "type": "ex", "ja": "電気{でんき}工事{こうじ}のため、明日{あした}の午前中{ごぜんちゅう}はエレベーターが使{つか}えません。", "en": "Because of electrical work, the lift cannot be used tomorrow morning.", "note": "〜ため in a notice: neutral and formal." },
      { "type": "ex", "ja": "失敗{しっぱい}したからこそ、学{まな}べたことがたくさんある。", "en": "It's precisely because I failed that there is so much I could learn." },
      { "type": "h", "text": "Sarcastic おかげで" },
      { "type": "p", "text": "おかげで is sometimes used ironically for a bad result: 「君{きみ}がしゃべったおかげで、全部{ぜんぶ}ばれたよ。」 (Thanks to you talking, everything came out.) In the test, choose by the result: a good result → おかげで; a bad one → せいで, unless the sentence is clearly sarcastic." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: look at the second half first", "text": "Read the result clause before choosing: できた, 助かった, 慣れた → おかげで; 遅れた, 失敗した, 痛い → せいで. 〜ため and 〜によって fit formal written sentences, especially notices." },
      { "type": "scenario", "situation": "Rina writes in her diary: 「雨{あめ}の（　　）、楽{たの}しみにしていた花火大会{はなびたいかい}が中止{ちゅうし}になった。」 Options: おかげで · せいで · くせに · わりに.", "question": "Which fits?", "answer": "せいで: the rain caused a bad result (the fireworks were cancelled). おかげで is for good results, and くせに / わりに are contrast patterns, not cause." }
    ],
    "keyTerms": [
      { "term": "〜おかげで", "def": "thanks to (good result) — 皆{みな}さんのおかげで、成功{せいこう}しました。" },
      { "term": "〜せいで", "def": "because of, the fault of (bad result) — 渋滞{じゅうたい}のせいで遅刻{ちこく}した。" },
      { "term": "〜ため(に)", "def": "because of (formal) — 大雪{おおゆき}のため、電車{でんしゃ}が止{と}まっている。" },
      { "term": "〜によって", "def": "due to; by (formal) — 地震{じしん}によって道路{どうろ}が壊{こわ}れた。" },
      { "term": "〜からこそ", "def": "precisely because — 大切{たいせつ}だからこそ、ちゃんと話{はな}したい。" }
    ],
    "examTips": [
      "Good result → おかげで; bad result → せいで. Check the end of the sentence before you choose.",
      "〜ため has two meanings: purpose (V dictionary form + ため = in order to) and cause (past or state + ため). The test may mix them."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  },
  {
    "id": "2.1.3",
    "skill": "Use condition and contrast patterns: 〜としたら, 〜ば〜ほど, 〜のに, 〜くせに, 〜わりに, 〜一方で, 〜ても.",
    "title": "Conditions and contrast: ばほど, としたら, くせに, わりに",
    "minutes": 16,
    "content": [
      { "type": "p", "text": "Contrast patterns say 'B is not what you would expect from A'. N3 has several, and they differ in **feeling**: neutral surprise (〜わりに), the speaker's frustration (〜のに), open criticism of someone (〜くせに). Condition patterns add the hypothetical 〜としたら and the proportional 〜ば〜ほど." },
      { "type": "table", "headers": ["Pattern", "Form", "Meaning", "Nuance"], "rows": [
        ["〜ば〜ほど", "Vば + V dict + ほど · い-adj ければ + い + ほど", "the more …, the more …", "なら for な-adj: 静{しず}かなら静かなほど"],
        ["〜としたら／とすれば", "plain form + としたら", "if we suppose that", "Hypothesis, often about an unlikely case"],
        ["〜のに", "plain form + のに (な-adj/N: なのに)", "even though (and I'm unhappy)", "Speaker's disappointment"],
        ["〜くせに", "plain form + くせに (N の, な-adj な)", "even though (criticism)", "About someone else; rude in polite speech"],
        ["〜わりに(は)", "plain form + わりに · N の + わりに", "considering; for a …", "Neutral: 値段{ねだん}のわりにおいしい"],
        ["〜一方{いっぽう}(で)", "plain form + 一方で", "while; on the other hand", "Two contrasting facts, often formal"]
      ]},
      { "type": "ex", "ja": "日本語{にほんご}は勉強{べんきょう}すればするほど、おもしろくなる。", "en": "The more you study Japanese, the more interesting it gets." },
      { "type": "ex", "ja": "もし宝{たから}くじが当{あ}たったとしたら、何{なに}に使{つか}いますか。", "en": "If you won the lottery, what would you spend it on?" },
      { "type": "ex", "ja": "一生懸命{いっしょうけんめい}準備{じゅんび}したのに、発表{はっぴょう}は中止{ちゅうし}になった。", "en": "Even though I prepared so hard, the presentation was cancelled.", "note": "〜のに: the speaker's disappointment." },
      { "type": "ex", "ja": "弟{おとうと}は自分{じぶん}では何{なに}もしないくせに、文句{もんく}ばかり言{い}う。", "en": "My little brother does nothing himself, yet all he does is complain.", "note": "〜くせに: criticism of another person." },
      { "type": "ex", "ja": "この店{みせ}のラーメンは、値段{ねだん}が安{やす}いわりに量{りょう}が多{おお}い。", "en": "The ramen at this shop is generous for the price." },
      { "type": "callout", "kind": "warning", "title": "くせに is about others, not you", "text": "〜くせに criticises someone, so it is unnatural with 私 as the subject and impolite to a superior. If the sentence is about the speaker's own effort (私は〜のに…), choose 〜のに. If it is a neutral evaluation (年のわりに若く見える), choose 〜わりに." },
      { "type": "scenario", "situation": "木村{きむら}さん says about a new café: 「駅{えき}から遠{とお}い（　　）、いつもお客{きゃく}さんがいっぱいだね。」 Options: わりに · くせに · ほど · としたら.", "question": "Which fits?", "answer": "わりに: considering it is far from the station, it is always full. This is a neutral observation, so くせに (criticism) is wrong; ほど and としたら do not express contrast." }
    ],
    "keyTerms": [
      { "term": "〜ば〜ほど", "def": "the more …, the more — 練習{れんしゅう}すればするほど上手{じょうず}になる。" },
      { "term": "〜としたら", "def": "if we suppose — 留学{りゅうがく}するとしたら、どこがいい？" },
      { "term": "〜のに", "def": "even though (disappointment) — 約束{やくそく}したのに来{こ}なかった。" },
      { "term": "〜くせに", "def": "even though (criticism) — 知{し}っているくせに教{おし}えてくれない。" },
      { "term": "〜わりに", "def": "considering, for — 彼{かれ}は年{とし}のわりに若{わか}く見{み}える。" },
      { "term": "〜一方{いっぽう}で", "def": "while, on the other hand — 便利{べんり}な一方{いっぽう}で、問題{もんだい}もある。" }
    ],
    "examTips": [
      "〜ば〜ほど repeats the same word: 読めば読むほど. An option with two different verbs is wrong.",
      "のに = speaker's disappointment, くせに = criticism of someone else, わりに = neutral 'considering'."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  }
);

window.COURSE_DATA.domains["d2"].tasks[0].lessons.push(
  {
    "id": "2.1.4",
    "skill": "Use viewpoint and topic patterns: 〜について, 〜に対して, 〜にとって, 〜として, 〜に関して, 〜をはじめ, 〜によると.",
    "title": "Viewpoint and topic: について, に対して, にとって, として",
    "minutes": 15,
    "content": [
      { "type": "p", "text": "These compound particles all translate loosely as 'about', 'for' or 'towards' in English, which is why the test loves to mix them up. The trick is to learn **what kind of word comes after each one**." },
      { "type": "table", "headers": ["Pattern", "Meaning", "What follows", "Example"], "rows": [
        ["〜について", "about (topic)", "verbs of speaking, thinking, researching", "日本{にほん}の歴史{れきし}について調{しら}べる"],
        ["〜に関{かん}して", "regarding (formal 〜について)", "same, in writing and notices", "この件{けん}に関して質問{しつもん}があります"],
        ["〜に対{たい}して", "towards; in contrast to", "attitudes, actions aimed at someone", "お客{きゃく}さんに対して丁寧{ていねい}に話{はな}す"],
        ["〜にとって", "for, from the point of view of", "evaluations: 大切{たいせつ}だ, 難{むずか}しい", "私{わたし}にとって家族{かぞく}は一番{いちばん}大切{たいせつ}だ"],
        ["〜として", "as (in the role of)", "a role, status or capacity", "通訳{つうやく}として会議{かいぎ}に出{で}る"],
        ["〜をはじめ(として)", "starting with, such as", "a typical example, then others", "京都{きょうと}をはじめ、多{おお}くの町{まち}"],
        ["〜によると／によれば", "according to", "a source, then hearsay (そうだ/らしい)", "天気予報{てんきよほう}によると雨{あめ}だそうだ"]
      ]},
      { "type": "ex", "ja": "新{あたら}しいアプリについて、来週{らいしゅう}お客様{きゃくさま}に説明{せつめい}します。", "en": "Next week we will explain the new app to the client." },
      { "type": "ex", "ja": "外国人{がいこくじん}の私{わたし}にとって、敬語{けいご}は一番{いちばん}難{むずか}しい。", "en": "For me, as a foreigner, keigo is the hardest thing." },
      { "type": "ex", "ja": "田中{たなか}さんは、後輩{こうはい}に対{たい}してもいつも丁寧{ていねい}な言葉{ことば}を使{つか}う。", "en": "Tanaka-san always uses polite language, even towards junior colleagues." },
      { "type": "ex", "ja": "リナはチームの代表{だいひょう}として、発表会{はっぴょうかい}に参加{さんか}した。", "en": "Rina took part in the presentation event as the team's representative." },
      { "type": "ex", "ja": "ニュースによると、今年{ことし}の桜{さくら}は例年{れいねん}より早{はや}く咲{さ}くそうだ。", "en": "According to the news, the cherry blossoms will bloom earlier than usual this year.", "note": "〜によると pairs with hearsay endings: 〜そうだ, 〜らしい, 〜ということだ." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: にとって needs an evaluation", "text": "〜にとって is followed by a judgement word (大切だ, 難しい, ありがたい, 問題だ). If the second half is an action aimed at a person (話す, 怒る, 親切にする), the answer is 〜に対して." },
      { "type": "scenario", "situation": "A sentence: 「この町{まち}の人々{ひとびと}（　　）、祭{まつ}りは一年{いちねん}で一番{いちばん}大切{たいせつ}な行事{ぎょうじ}だ。」 Options: にとって · に対して · について · として.", "question": "Which fits?", "answer": "にとって: from the townspeople's point of view, the festival is the most important event (an evaluation: 大切だ). に対して would need an action towards them; について would need a verb like 話す; として would make the people a role." }
    ],
    "keyTerms": [
      { "term": "〜について", "def": "about — 将来{しょうらい}について考{かんが}える。" },
      { "term": "〜に対{たい}して", "def": "towards; in contrast to — 質問{しつもん}に対{たい}して答{こた}える。" },
      { "term": "〜にとって", "def": "for, from the viewpoint of — 子{こ}どもにとって遊{あそ}びは大切{たいせつ}だ。" },
      { "term": "〜として", "def": "as (a role) — 趣味{しゅみ}として写真{しゃしん}を撮{と}る。" },
      { "term": "〜に関{かん}して", "def": "regarding (formal) — 料金{りょうきん}に関{かん}してはこちらをご覧{らん}ください。" },
      { "term": "〜をはじめ", "def": "starting with, including — 社長{しゃちょう}をはじめ、全員{ぜんいん}が参加{さんか}した。" },
      { "term": "〜によると", "def": "according to — 噂{うわさ}によると、彼{かれ}は結婚{けっこん}するらしい。" }
    ],
    "examTips": [
      "について/に関して + speaking or thinking verbs; に対して + an action or attitude aimed at someone; にとって + an evaluation.",
      "〜によると is almost always followed by そうだ / らしい / ということだ; use that ending as a clue."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  },
  {
    "id": "2.1.5",
    "skill": "Express judgement and likelihood: 〜はずだ, 〜わけだ/わけではない/わけにはいかない, 〜べきだ, 〜に違いない, 〜らしい/〜ようだ/〜っぽい.",
    "title": "Judgement and likelihood: はず, わけ, べき, に違いない",
    "minutes": 17,
    "content": [
      { "type": "p", "text": "These sentence endings show **how sure the speaker is** and **why**. They are among the most tested N3 items, because each has a close neighbour: はず (expected from facts) vs に違いない (strong personal conviction); わけだ (so that's why) vs わけではない (it's not that) vs わけにはいかない (I can't, for social reasons)." },
      { "type": "table", "headers": ["Pattern", "Meaning", "Form", "Example"], "rows": [
        ["〜はずだ", "should be (logical expectation)", "plain + はず (N の, な-adj な)", "もう着{つ}いているはずだ"],
        ["〜はずがない", "there's no way that", "plain + はずがない", "彼{かれ}が嘘{うそ}をつくはずがない"],
        ["〜わけだ", "so that's why; no wonder", "plain + わけだ", "3年{ねん}住{す}んでいたなら、上手{じょうず}なわけだ"],
        ["〜わけではない", "it doesn't mean that; not necessarily", "plain + わけではない", "嫌{きら}いなわけではない"],
        ["〜わけにはいかない", "can't (because of duty, manners)", "V dict + わけにはいかない", "休{やす}むわけにはいかない"],
        ["〜べきだ", "should (moral / advice)", "V dict + べきだ (する→すべき)", "約束{やくそく}は守{まも}るべきだ"],
        ["〜に違{ちが}いない", "must be, I'm sure", "plain + に違いない (N/な-adj directly)", "犯人{はんにん}は彼{かれ}に違{ちが}いない"],
        ["〜らしい／〜ようだ／〜っぽい", "seems (hearsay / evidence / -ish)", "らしい: heard; ようだ: I judge; っぽい: casual 'kind of'", "子{こ}どもっぽい, 風邪{かぜ}っぽい"]
      ]},
      { "type": "ex", "ja": "木村{きむら}さんは昨日{きのう}京都{きょうと}を出{で}たから、もう東京{とうきょう}に着{つ}いているはずだ。", "en": "Kimura-san left Kyoto yesterday, so she should already be in Tokyo." },
      { "type": "ex", "ja": "マイは毎日{まいにち}アニメを見{み}ているそうだ。日本語{にほんご}が上手{じょうず}なわけだ。", "en": "Apparently Mai watches anime every day. No wonder her Japanese is good." },
      { "type": "ex", "ja": "日本{にほん}に住{す}んでいるからといって、日本料理{にほんりょうり}が作{つく}れるわけではない。", "en": "Just because I live in Japan doesn't mean I can cook Japanese food." },
      { "type": "ex", "ja": "明日{あした}は大切{たいせつ}な発表{はっぴょう}があるので、熱{ねつ}があっても休{やす}むわけにはいかない。", "en": "I have an important presentation tomorrow, so I can't take the day off even with a fever." },
      { "type": "ex", "ja": "人{ひと}に借{か}りたものは、早{はや}く返{かえ}すべきだ。", "en": "You should return things you borrow from people quickly." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: わけにはいかない vs できない", "text": "〜わけにはいかない means 'I can physically do it, but my situation or conscience won't let me'. If the reason in the sentence is duty, manners or other people (大事な会議がある, お世話になった人だから), choose わけにはいかない; if it is ability (泳げない), it is just できない." },
      { "type": "scenario", "situation": "Rina hears that Tanaka-san lived in America for ten years. She says: 「だから英語{えいご}がペラペラな（　　）ね。」 Options: わけです · はずです · べきです · わけではありません.", "question": "Which fits?", "answer": "わけです: 'So that's why his English is fluent' — Rina has just learned the reason. はずです would be a prediction before knowing, べき is advice, and わけではありません denies the idea." }
    ],
    "keyTerms": [
      { "term": "〜はずだ", "def": "should be (expected) — 会議{かいぎ}は3時{じ}に終{お}わるはずだ。" },
      { "term": "〜はずがない", "def": "there's no way — あの店{みせ}が休{やす}むはずがない。" },
      { "term": "〜わけだ", "def": "so that's why — 雪{ゆき}が降{ふ}っている。寒{さむ}いわけだ。" },
      { "term": "〜わけではない", "def": "it's not (necessarily) that — 全部{ぜんぶ}わかるわけではない。" },
      { "term": "〜わけにはいかない", "def": "can't (for social or moral reasons) — 約束{やくそく}したから、行{い}かないわけにはいかない。" },
      { "term": "〜べきだ", "def": "should, ought to — 困{こま}っている人{ひと}は助{たす}けるべきだ。" },
      { "term": "〜に違{ちが}いない", "def": "must be, surely — あの行列{ぎょうれつ}はおいしい店{みせ}に違{ちが}いない。" },
      { "term": "〜っぽい", "def": "-ish, seems like (casual) — 今日{きょう}はちょっと熱{ねつ}っぽい。" }
    ],
    "examTips": [
      "はず = what logic predicts; わけだ = the conclusion you reach after learning a reason.",
      "〜ないわけにはいかない (double negative) = must, have no choice but to. Read negatives slowly."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  },
  {
    "id": "2.1.6",
    "skill": "Use passive, causative, causative-passive forms and work keigo (尊敬語・謙譲語).",
    "title": "Passive, causative and keigo at work",
    "minutes": 18,
    "content": [
      { "type": "p", "text": "Who does what to whom? N3 tests the verb forms that change the answer: **passive** (受身: be done to; also the 'suffering' passive), **causative** (使役: make / let someone do), **causative-passive** (使役受身: be made to do), and **keigo** (敬語), which Rina needs every day at Sakura Systems." },
      { "type": "table", "headers": ["Form", "Group 1 (書く)", "Group 2 (食べる)", "する / 来る", "Meaning"], "rows": [
        ["Passive", "書かれる", "食べられる", "される / 来られる", "be written; (suffer when someone) writes"],
        ["Causative", "書かせる", "食べさせる", "させる / 来させる", "make / let (someone) write"],
        ["Causative-passive", "書かされる (書かせられる)", "食べさせられる", "させられる / 来させられる", "be made to write (against my will)"]
      ]},
      { "type": "ex", "ja": "電車{でんしゃ}の中{なか}で、隣{となり}の人{ひと}に足{あし}を踏{ふ}まれた。", "en": "On the train, the person next to me stepped on my foot.", "note": "Passive with the person who suffers as the subject." },
      { "type": "ex", "ja": "昨日{きのう}は雨{あめ}に降{ふ}られて、びしょぬれになった。", "en": "Yesterday I got caught in the rain and was soaked.", "note": "The 'suffering passive' works even with intransitive verbs." },
      { "type": "ex", "ja": "子{こ}どものころ、母{はは}に毎日{まいにち}ピアノを練習{れんしゅう}させられた。", "en": "As a child, my mother made me practise the piano every day.", "note": "Causative-passive: I did it, but not by choice." },
      { "type": "ex", "ja": "体調{たいちょう}が悪{わる}いので、今日{きょう}は早{はや}めに帰{かえ}らせていただけませんか。", "en": "I'm not feeling well; could you let me go home early today?", "note": "Causative + いただけませんか = a very polite request for permission." },
      { "type": "h", "text": "Keigo you will hear at work" },
      { "type": "table", "headers": ["Plain", "尊敬語 (raises the other person)", "謙譲語 (lowers yourself)"], "rows": [
        ["行く・来る・いる", "いらっしゃる", "参{まい}る・おる"],
        ["言う", "おっしゃる", "申{もう}す・申し上げる"],
        ["見る", "ご覧{らん}になる", "拝見{はいけん}する"],
        ["食べる・飲む", "召{め}し上{あ}がる", "いただく"],
        ["する", "なさる", "いたす"],
        ["知っている", "ご存{ぞん}じだ", "存{ぞん}じている"],
        ["regular verbs", "お＋ます-stem＋になる (お待ちになる)", "お＋ます-stem＋する (お持ちする)"]
      ]},
      { "type": "callout", "kind": "warning", "title": "Exam tip: who is the subject?", "text": "Keigo questions are really subject questions. If the customer or boss does the action, choose 尊敬語 (ご覧になる, いらっしゃる). If you or your company does it, choose 謙譲語 (拝見する, 参る). A sentence about your own boss, spoken to an outside client, uses 謙譲語 for the boss too." },
      { "type": "scenario", "situation": "On the phone, a client asks for 田中{たなか}さん. Rina must say Tanaka-san is out.", "question": "Which is right: 「田中{たなか}さんはいらっしゃいません」 or 「田中{たなか}は席{せき}を外{はず}しております」?", "answer": "「田中は席を外しております」. To someone outside the company, your own colleagues are 'inside', so Rina drops さん and uses the humble おる. いらっしゃる would raise her own colleague above the client." }
    ],
    "keyTerms": [
      { "term": "受身{うけみ}", "def": "passive (be done to) — 先生{せんせい}にほめられた。" },
      { "term": "使役{しえき}", "def": "causative (make / let do) — 子{こ}どもに野菜{やさい}を食{た}べさせる。" },
      { "term": "使役受身{しえきうけみ}", "def": "be made to do — 先輩{せんぱい}にお酒{さけ}を飲{の}まされた。" },
      { "term": "〜させていただく", "def": "humbly do (with permission) — 説明{せつめい}させていただきます。" },
      { "term": "いらっしゃる", "def": "(honorific) go, come, be — 社長{しゃちょう}は会議室{かいぎしつ}にいらっしゃいます。" },
      { "term": "拝見{はいけん}する", "def": "(humble) see, look at — 資料{しりょう}を拝見{はいけん}しました。" },
      { "term": "召{め}し上{あ}がる", "def": "(honorific) eat, drink — どうぞ召{め}し上{あ}がってください。" },
      { "term": "申{もう}す", "def": "(humble) say, be called — サクラシステムズのリナと申{もう}します。" }
    ],
    "examTips": [
      "Causative-passive = 'was made to' (often complaining). Group 1 has a short form: 書かされる, 待たされる.",
      "In keigo items, decide the subject first: other person → 尊敬語; me or my side → 謙譲語."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
      { "title": "JLPT: N1–N5 level summary", "url": "https://www.jlpt.jp/e/about/levelsummary.html" }
    ]
  }
);

window.COURSE_DATA.domains["d2"].tasks[0].lessons.push(
  {
    "id": "2.1.7",
    "skill": "Use giving/receiving for favours, requests and purpose: 〜てもらう/〜てくれる, 〜ていただけませんか, 〜てほしい, 〜ように(言う), 〜ために.",
    "title": "Favours, requests and purpose: てもらう, てほしい, ように",
    "minutes": 16,
    "content": [
      { "type": "p", "text": "Japanese marks **who benefits** from an action. 〜てくれる (someone does it for me), 〜てもらう (I get someone to do it) and 〜てあげる (I do it for someone) appear in almost every listening dialogue. N3 builds on them for requests (〜てもらえませんか), wishes (〜てほしい) and reported instructions (〜ように言われた)." },
      { "type": "table", "headers": ["Pattern", "Meaning", "Example"], "rows": [
        ["〜てくれる／くださる", "someone does (for me / my side)", "田中{たなか}さんが手伝{てつだ}ってくれた"],
        ["〜てもらう／いただく", "I have someone do", "田中{たなか}さんに手伝{てつだ}ってもらった"],
        ["〜てもらえませんか／いただけませんか", "could you … (polite request)", "もう一度{いちど}説明{せつめい}していただけませんか"],
        ["〜てほしい", "I want (someone) to …", "マイにもっと早{はや}く起{お}きてほしい"],
        ["〜ように言{い}う／頼{たの}む", "tell / ask someone to …", "早{はや}く帰{かえ}るように言われた"],
        ["〜ように (purpose)", "so that (with potential / ない / non-volitional verbs)", "よく見{み}えるように前{まえ}に座{すわ}る"],
        ["〜ために (purpose)", "in order to (with volitional verbs)", "日本{にほん}で働{はたら}くために日本語{にほんご}を勉強{べんきょう}する"]
      ]},
      { "type": "ex", "ja": "引{ひ}っ越{こ}しのとき、原{はら}さんが車{くるま}を貸{か}してくれて、本当{ほんとう}に助{たす}かった。", "en": "When I moved, Hara-san lent me his car, which was a huge help." },
      { "type": "ex", "ja": "すみません、この書類{しょるい}の書{か}き方{かた}を教{おし}えていただけませんか。", "en": "Excuse me, could you tell me how to fill in this form?" },
      { "type": "ex", "ja": "田中{たなか}さんに、明日{あした}までに企画書{きかくしょ}を出{だ}すように言{い}われました。", "en": "Tanaka-san told me to hand in the proposal by tomorrow." },
      { "type": "ex", "ja": "忘{わす}れないように、スマホのカレンダーに入{い}れておこう。", "en": "I'll put it in my phone calendar so that I don't forget.", "note": "〜ないように: purpose with a negative → ように, not ために." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: ように vs ために", "text": "Use **ために** when the purpose is something you do on purpose (働くために, 買うために) and the subject is the same. Use **ように** with potential forms (話せるように), negatives (忘れないように) and things not fully under control (よく見えるように). An option with 〜できるために is almost always wrong." },
      { "type": "scenario", "situation": "Rina wants Tanaka-san to check her email before she sends it to a client.", "question": "Which is the most natural request: 「チェックしてあげてください」, 「チェックしていただけませんか」 or 「チェックしてくれてもいいです」?", "answer": "「チェックしていただけませんか」 is a polite request to a superior. 〜てあげて would ask him to do it for a third person, and 〜てくれてもいい sounds like a grudging permission, which is rude." }
    ],
    "keyTerms": [
      { "term": "〜てくれる", "def": "someone does for me — 友達{ともだち}が駅{えき}まで送{おく}ってくれた。" },
      { "term": "〜てもらう", "def": "have someone do — 先生{せんせい}に作文{さくぶん}を直{なお}してもらった。" },
      { "term": "〜ていただけませんか", "def": "could you please — 少{すこ}し待{ま}っていただけませんか。" },
      { "term": "〜てほしい", "def": "want someone to — 両親{りょうしん}に元気{げんき}でいてほしい。" },
      { "term": "〜ように言{い}う", "def": "tell someone to — 医者{いしゃ}にお酒{さけ}を控{ひか}えるように言{い}われた。" },
      { "term": "〜ように", "def": "so that — 聞{き}こえるように大{おお}きい声{こえ}で話{はな}す。" },
      { "term": "〜ために", "def": "in order to — 家{いえ}を買{か}うために貯金{ちょきん}している。" }
    ],
    "examTips": [
      "Check the particle: 〜に〜てもらう (the helper takes に); 〜が〜てくれる (the helper takes が).",
      "ために + volitional verb, same subject; ように + potential, negative or non-volitional verb."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  }
);

window.COURSE_DATA.domains["d2"].tasks.push({
  "id": "2.2",
  "title": "Solve sentence-building and text-grammar questions",
  "lessons": [
    {
      "id": "2.2.1",
      "skill": "Solve ★ sentence-building questions (文の組み立て) by finding chunks and the sentence skeleton.",
      "title": "Sentence building: the ★ question",
      "minutes": 15,
      "content": [
        { "type": "p", "text": "In **文の組み立て** you see a sentence with four blanks, one marked ★, and four pieces. Put the pieces in order and choose the one that lands on ★. You never write the whole order, but you need it to be sure. The good news: Japanese grammar is strict about what attaches to what, so the pieces 'click' together." },
        { "type": "h", "text": "A four-step method" },
        { "type": "ol", "items": [
          "Read the words **before and after** the blanks: they tell you what the first and last pieces must connect to.",
          "Find **fixed chunks**: a pattern split in two (〜わけには + いかない, 〜に + 対して, 〜ば + 〜ほど).",
          "Build the **skeleton**: modifiers come before the noun they describe; the verb comes last.",
          "Write the order as numbers (2 4 1 3), then read the whole sentence once to check it sounds natural."
        ]},
        { "type": "table", "headers": ["Sentence", "Pieces", "Order (★ = 3rd)"], "rows": [
          ["この店{みせ}は ＿ ＿ ★ ＿ 人気{にんき}がある。", "1 わりに 2 値段{ねだん}が 3 料理{りょうり}がおいしいので 4 安{やす}い", "2 4 1 3 → ★ = 1 わりに"],
          ["約束{やくそく}したので、＿ ＿ ★ ＿。", "1 いかない 2 行{い}かない 3 には 4 わけ", "2 4 3 1 → ★ = 3 には"]
        ]},
        { "type": "ex", "ja": "この店{みせ}は値段{ねだん}が安{やす}いわりに料理{りょうり}がおいしいので人気{にんき}がある。", "en": "This restaurant is popular because the food is good for the price.", "note": "値段が安い (subject + adjective) must come before わりに." },
        { "type": "ex", "ja": "約束{やくそく}したので、行{い}かないわけにはいかない。", "en": "I promised, so I can't not go (I have to go).", "note": "Fixed chunk: V-ない + わけにはいかない." },
        { "type": "ex", "ja": "マイが作{つく}ってくれたケーキは、見{み}た目{め}よりずっとおいしかった。", "en": "The cake Mai made for me tasted much better than it looked.", "note": "Relative clause マイが作ってくれた comes before the noun ケーキ." },
        { "type": "callout", "kind": "tip", "title": "Exam tip: start from the end", "text": "The piece next to the sentence end (or to the particle after the last blank) is often the easiest to place. A verb in dictionary form before a noun? That noun must follow it. Place the sure pieces first and the ★ piece falls into place." },
        { "type": "scenario", "situation": "「日本語{にほんご}は ＿ ＿ ★ ＿ なると思{おも}う。」 Pieces: 1 ほど 2 勉強{べんきょう}すれば 3 おもしろく 4 する.", "question": "What is the order, and which piece is ★?", "answer": "2 4 1 3: 勉強すれば する ほど おもしろく なる. The ★ (third blank) is 1 ほど. The chunk 〜ば〜ほど needs the same verb twice, and おもしろく must sit right before なる." }
      ],
      "keyTerms": [
        { "term": "文{ぶん}の組{く}み立{た}て", "def": "sentence building: the ★ ordering question — 4つの言葉{ことば}を正{ただ}しく並{なら}べる。" },
        { "term": "並{なら}べ替{か}え", "def": "rearranging (another name for the ★ question) — 言葉{ことば}を並{なら}べ替{か}える。" },
        { "term": "修飾{しゅうしょく}", "def": "modification: a word or clause describing a noun — 赤{あか}い花{はな}、昨日{きのう}買{か}った本{ほん}。" },
        { "term": "〜わけにはいかない", "def": "can't (social reasons); a chunk often split across ★ pieces — 今{いま}やめるわけにはいかない。" },
        { "term": "〜ば〜ほど", "def": "the more … the more; the verb is repeated — 見{み}れば見{み}るほど好{す}きになる。" }
      ],
      "examTips": [
        "Write the order as numbers in the margin; never trust a guess about ★ alone.",
        "Split patterns (わけ + には + いかない, に + 対して) are the backbone of most ★ items."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
        { "title": "JLPT: official sample questions (link only)", "url": "https://www.jlpt.jp/e/samples/forlearners.html" }
      ]
    },
    {
      "id": "2.2.2",
      "skill": "Fill blanks in a text (文章の文法) with connectors, reference words and sentence endings.",
      "title": "Grammar in a text: connectors, こそあど and endings",
      "minutes": 16,
      "content": [
        { "type": "p", "text": "**文章の文法** gives a short essay (often a learner's composition or a column) with four or five blanks. The options are connectors (しかし, そのため), reference words (この, そういう), or whole endings (〜てしまった, 〜ようになった). To answer, you must follow the **writer's logic** across sentences, not just the grammar of one line." },
        { "type": "table", "headers": ["Connector", "Logic", "Example idea"], "rows": [
          ["しかし／ところが", "contrast (ところが: surprising)", "I expected A. ところが, B happened."],
          ["そのため／だから", "result", "It rained. そのため, the event was cancelled."],
          ["それに／しかも", "adding a point", "It's cheap. しかも, it's tasty."],
          ["つまり", "in other words", "summary or restatement"],
          ["たとえば", "for example", "a concrete case follows"],
          ["それでも", "even so", "a result that goes against the first sentence"],
          ["ところで", "by the way (new topic)", "rare in essays, common in conversation"]
        ]},
        { "type": "ex", "ja": "日本{にほん}に来{く}る前{まえ}は、敬語{けいご}はとても難{むずか}しいと思{おも}っていた。ところが、使{つか}ってみると意外{いがい}に楽{たの}しかった。", "en": "Before coming to Japan I thought keigo was very hard. But when I actually used it, it was surprisingly fun." },
        { "type": "ex", "ja": "この町{まち}は駅{えき}から近{ちか}い。しかも、家賃{やちん}が安{やす}い。", "en": "This town is close to the station. What's more, rent is cheap." },
        { "type": "ex", "ja": "毎朝{まいあさ}自転車{じてんしゃ}で通勤{つうきん}している。そのおかげで、前{まえ}より体{からだ}が軽{かる}くなった。", "en": "I cycle to work every morning. Thanks to that, I feel lighter than before.", "note": "その refers back to the whole previous sentence." },
        { "type": "h", "text": "Reference words and endings" },
        { "type": "p", "text": "こ-words (この, こういう) point to something just mentioned or about to be explained; そ-words (その, そういう) point back to what the reader has just read. For endings, check **time and viewpoint**: a change over time wants 〜ようになった, a regret wants 〜てしまった, a writer's opinion wants 〜のではないだろうか or 〜と思う." },
        { "type": "callout", "kind": "tip", "title": "Exam tip: read two sentences around the blank", "text": "Never decide a connector from the sentence it sits in. Read the sentence **before** and **after** the blank, summarise each in three words, and ask: is the second one a contrast, a result, an addition or an example?" },
        { "type": "scenario", "situation": "Rina's composition: 「最初{さいしょ}は満員電車{まんいんでんしゃ}が苦手{にがて}だった。（　　）、今{いま}は本{ほん}を読{よ}む時間{じかん}として楽{たの}しんでいる。」 Options: だから · しかし · たとえば · それに.", "question": "Which connector fits?", "answer": "しかし: the second sentence contrasts with the first (disliked crowded trains → now enjoys the time). だから would make enjoyment the result of disliking, たとえば needs an example, and それに adds a similar point." }
      ],
      "keyTerms": [
        { "term": "ところが", "def": "however (unexpectedly) — 晴{は}れると思{おも}った。ところが、雨{あめ}になった。" },
        { "term": "そのため", "def": "because of that — 事故{じこ}があった。そのため、道{みち}が込{こ}んでいる。" },
        { "term": "しかも", "def": "what's more — 安{やす}い。しかも、おいしい。" },
        { "term": "つまり", "def": "in other words — 母{はは}の妹{いもうと}、つまり叔母{おば}だ。" },
        { "term": "それでも", "def": "even so — 何度{なんど}も失敗{しっぱい}した。それでも、あきらめなかった。" },
        { "term": "〜ようになった", "def": "came to (a change) — 納豆{なっとう}が食{た}べられるようになった。" }
      ],
      "examTips": [
        "Connector blanks are about the relation between two sentences: summarise both before choosing.",
        "そ-words usually point back to the sentence just before; find what they replace and test it in the blank."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
      ]
    }
  ]
});

window.COURSE_DATA.domains["d2"].quiz = [
  {"id":"d2-q1","skill":"2.1.1","type":"single","difficulty":"easy","question":"「料理{りょうり}が温{あたた}かい（　　）、早{はや}く食{た}べてください。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["あいだに","最中{さいちゅう}に","とたんに","うちに"],"answer":[3],"explanation":"〜うちに = while a state lasts, before it changes: eat it while it is still warm. あいだに needs a stretch of time (休みのあいだに), とたんに needs a past verb and an unexpected result, and 最中に describes the middle of an activity, not a state like 'warm'."},
  {"id":"d2-q2","skill":"2.1.1","type":"single","difficulty":"medium","question":"「ドアを開{あ}けた（　　）、猫{ねこ}が部屋{へや}に飛{と}び込{こ}んできた。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["とたん","うちに","ところに","からでないと"],"answer":[0],"explanation":"〜たとたん = the instant after, followed by something unexpected (a cat rushing in). うちに cannot follow a past verb this way, ところに would need a stage (開けようとしたところに), and からでないと needs a negative ending."},
  {"id":"d2-q3","skill":"2.1.2","type":"single","difficulty":"easy","question":"「先輩{せんぱい}がアドバイスをしてくれた（　　）、面接{めんせつ}に合格{ごうかく}できました。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["せいで","くせに","わりに","おかげで"],"answer":[3],"explanation":"The result (passing the interview) is good and the speaker is grateful, so おかげで. せいで is for bad results, くせに criticises someone, and わりに means 'considering', which does not fit a cause."},
  {"id":"d2-q4","skill":"2.1.3","type":"single","difficulty":"medium","question":"「兄{あに}は自分{じぶん}では料理{りょうり}をしない（　　）、私{わたし}の料理{りょうり}には文句{もんく}ばかり言{い}う。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["くせに","おかげで","としたら","ほど"],"answer":[0],"explanation":"〜くせに criticises another person: he never cooks, yet he complains. おかげで is cause with gratitude, としたら is a hypothesis, and ほど expresses degree, not contrast."},
  {"id":"d2-q5","skill":"2.1.3","type":"single","difficulty":"medium","question":"「この本{ほん}は、読{よ}めば（　　）おもしろくなる。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["読{よ}んだほど","読{よ}むだけ","読{よ}めるほど","読{よ}むほど"],"answer":[3],"explanation":"〜ば〜ほど repeats the same verb: Vば + V dictionary form + ほど → 読めば読むほど. 読んだほど uses the past form, 読めるほど switches to the potential, and 読むだけ changes the meaning to 'only'."},
  {"id":"d2-q6","skill":"2.1.4","type":"single","difficulty":"medium","question":"「留学生{りゅうがくせい}（　　）、アルバイトは日本語{にほんご}を練習{れんしゅう}するいいチャンスだ。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["に対{たい}して","について","によって","にとって"],"answer":[3],"explanation":"〜にとって + an evaluation (いいチャンスだ): from the students' viewpoint. に対して needs an action aimed at someone, について needs a verb of speaking or thinking, and によって gives a cause or means."},
  {"id":"d2-q7","skill":"2.1.4","type":"single","difficulty":"hard","question":"「店長{てんちょう}は、お客{きゃく}さんの質問{しつもん}（　　）いつも丁寧{ていねい}に答{こた}えている。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["にとって","として","に対{たい}して","をはじめ"],"answer":[2],"explanation":"〜に対して marks the target of an action or response: answering the customers' questions. にとって needs an evaluation, として marks a role, and をはじめ introduces the first of several examples."},
  {"id":"d2-q8","skill":"2.1.5","type":"single","difficulty":"medium","question":"「彼女{かのじょ}は10年{ねん}もフランスに住{す}んでいたそうだ。フランス語{ご}が上手{じょうず}な（　　）。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["わけだ","べきだ","わけではない","はずがない"],"answer":[0],"explanation":"わけだ = 'no wonder': the speaker has just learned the reason (ten years in France). べきだ is advice, わけではない denies the statement, and はずがない ('no way') contradicts the logic."},
  {"id":"d2-q9","skill":"2.1.5","type":"single","difficulty":"hard","question":"「お世話{せわ}になった先生{せんせい}の結婚式{けっこんしき}だから、仕事{しごと}が忙{いそが}しくても行{い}かない（　　）。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["わけだ","はずだ","に違{ちが}いない","わけにはいかない"],"answer":[3],"explanation":"〜ないわけにはいかない = I can't not go (social duty to a teacher who helped me) → I must go. わけだ and はずだ do not fit after a negative here, and に違いない would make it a guess about the speaker's own plans."},
  {"id":"d2-q10","skill":"2.1.6","type":"single","difficulty":"medium","question":"「子{こ}どものころ、嫌{きら}いなにんじんを母{はは}に無理{むり}やり（　　）。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["食{た}べられた","食{た}べさせた","食{た}べさせられた","食{た}べてもらった"],"answer":[2],"explanation":"Causative-passive 食べさせられた = I was made to eat (無理やり, against my will). 食べられた is passive or potential, 食べさせた would mean I made someone eat, and 食べてもらった means I had someone eat as a favour."},
  {"id":"d2-q11","skill":"2.1.6","type":"single","difficulty":"hard","question":"（電話{でんわ}で、社外{しゃがい}の人{ひと}に）「申{もう}し訳{わけ}ございません。田中{たなか}はただいま席{せき}を外{はず}して（　　）。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["いらっしゃいます","おります","なさいます","ございます"],"answer":[1],"explanation":"To an outside caller, your own colleague is on your side, so use the humble おります. いらっしゃいます would raise your colleague above the client, なさいます is honorific する, and ございます is the polite form of ある, not of いる with a person."},
  {"id":"d2-q12","skill":"2.1.7","type":"single","difficulty":"medium","question":"「財布{さいふ}を忘{わす}れない（　　）、玄関{げんかん}に置{お}いておこう。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["ために","ように","とたん","おかげで"],"answer":[1],"explanation":"With a negative verb (忘れない), purpose is expressed with ように. ために needs a volitional verb in the plain form (財布を持って行くために), とたん needs a past verb, and おかげで expresses cause."},
  {"id":"d2-q13","skill":"2.2.1","type":"single","difficulty":"medium","question":"「この店{みせ}は ＿＿ ＿＿ ★ ＿＿ いつも込{こ}んでいる。」 1 わりに 2 安{やす}い 3 おいしいので 4 値段{ねだん}が　★に入{はい}るものはどれですか。","options":["1 わりに","2 安{やす}い","3 おいしいので","4 値段{ねだん}が"],"answer":[0],"explanation":"Order: 4 値段が 2 安い 1 わりに 3 おいしいので → この店は値段が安いわりにおいしいので、いつも込んでいる. The third blank (★) is 1 わりに. わりに must follow the clause it comments on (値段が安い)."},
  {"id":"d2-q14","skill":"2.2.1","type":"single","difficulty":"hard","question":"「明日{あした}は大事{だいじ}な試験{しけん}なので、＿＿ ＿＿ ★ ＿＿。」 1 いかない 2 遅刻{ちこく}する 3 には 4 わけ　★に入{はい}るものはどれですか。","options":["1 いかない","2 遅刻{ちこく}する","3 には","4 わけ"],"answer":[2],"explanation":"Order: 2 遅刻する 4 わけ 3 には 1 いかない → 遅刻するわけにはいかない (I can't be late). The third blank (★) is 3 には. The chunk わけにはいかない never splits in another order."},
  {"id":"d2-q15","skill":"2.2.2","type":"single","difficulty":"medium","passage":"私{わたし}は去年{きょねん}から自転車{じてんしゃ}で会社{かいしゃ}に通{かよ}っている。最初{さいしょ}は坂{さか}が多{おお}くて大変{たいへん}だった。（　　）、半年{はんとし}ほどたつと、坂{さか}もあまり苦{く}にならなくなった。今{いま}では、電車{でんしゃ}より自転車{じてんしゃ}のほうが気持{きも}ちがいいと感{かん}じている。","question":"（　　）に入{い}れるのに最もよいものはどれですか。","options":["そのため","たとえば","しかし","しかも"],"answer":[2],"explanation":"The sentence before says cycling was hard; the sentence after says the hills stopped bothering her: a contrast, so しかし. そのため would make 'no longer hard' the result of 'hard', たとえば needs an example, and しかも adds a similar point."},
  {"id":"d2-q16","skill":"2.2.2","type":"single","difficulty":"hard","passage":"私{わたし}は日本{にほん}に来{き}たころ、納豆{なっとう}のにおいがどうしても苦手{にがて}だった。でも、シェアハウスの友達{ともだち}が毎朝{まいあさ}おいしそうに食{た}べているのを見{み}ているうちに、少{すこ}しずつ食{た}べられる（　　）。今{いま}では、ご飯{はん}に納豆{なっとう}がないと物足{ものた}りないくらいだ。","question":"（　　）に入{い}れるのに最もよいものはどれですか。","options":["ようにした","ことになった","ようになった","ことにした"],"answer":[2],"explanation":"〜ようになった describes a gradual change in ability or habit (could not eat it → became able to). ようにした and ことにした describe the writer's own decision or effort, and ことになった a decision made by circumstances or others; none fits 'little by little, while watching my friend'."}
];
