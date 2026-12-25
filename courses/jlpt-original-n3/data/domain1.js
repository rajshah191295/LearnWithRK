/* JLPT Original N3 · Domain 1: Vocabulary and kanji (文字・語彙). All explanations, example sentences,
   word lists and questions are Learn With RK's own writing (CONTRIBUTING.md). Furigana: 漢字{かんじ}. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Vocabulary and kanji (文字・語彙)",
  "weight": 20,
  "summary": "The first paper of the N3 test (文字・語彙, 30 minutes) checks that you can read and write the kanji of everyday adult life and choose the right word for a context. It has five question types: **kanji reading** (漢字読み), **writing** (表記: picking the kanji for a word in hiragana), **word in context** (文脈規定), **paraphrase** (言い換え類義) and **usage** (用法: which sentence uses a word correctly). N3 is the bridge level: about 650 kanji and 3,700 words, including compound verbs, set phrases, katakana loanwords and onomatopoeia. This domain teaches the most frequent and most tested of them by theme, with the reading traps the test likes.",
  "objectives": [
    "Read and write the N3 kanji for work, daily life, health, society and nature, with their main on and kun readings.",
    "Spot the reading traps: long and short vowels, small っ, voiced sounds (rendaku) and look-alike kanji.",
    "Choose the right word for a sentence from four similar candidates, using collocations (which verb goes with which noun).",
    "Understand and use common compound verbs (〜出す, 〜込む, 〜合う, 〜直す, 〜切る) and set phrases (気がつく, 役に立つ).",
    "Use frequent onomatopoeia and adverbs (はっきり, すっかり, ぎりぎり, わくわく) in the right situation.",
    "Answer paraphrase and usage questions by testing the meaning in each sentence, not by the look of the word."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Read and write N3 kanji by theme",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Read and write N3 kanji for work and the office.",
          "title": "Kanji at work: the office and the job",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "At N3 the kanji move from the classroom (学, 校, 先) to **adult life**: jobs, reports, meetings, salaries. Most of them appear in two-kanji words read with **on-yomi** (音読み), so learning the on reading of each kanji unlocks dozens of words. Rina has just joined Sakura Systems; everything on her first week's notice board uses the kanji below." },
            { "type": "table", "headers": ["Kanji", "On", "Kun", "Meaning", "Our example words"], "rows": [
              ["務", "ム", "つと(める)", "duty", "事務{じむ} office work · 勤務{きんむ} being at work"],
              ["職", "ショク", "—", "job, post", "職場{しょくば} workplace · 就職{しゅうしょく} getting a job"],
              ["係", "ケイ", "かかり", "in charge; relation", "係{かかり}の人 the person in charge · 関係{かんけい} relation"],
              ["担", "タン", "かつ(ぐ)", "carry, bear", "担当{たんとう} in charge of · 負担{ふたん} burden"],
              ["認", "ニン", "みと(める)", "recognise, approve", "確認{かくにん} check · 認{みと}める admit, approve"],
              ["確", "カク", "たし(か)", "certain", "確{たし}かめる make sure · 正確{せいかく} accurate"],
              ["報", "ホウ", "—", "report, news", "報告{ほうこく} report · 情報{じょうほう} information"],
              ["議", "ギ", "—", "discuss", "会議{かいぎ} meeting · 議論{ぎろん} debate"],
              ["談", "ダン", "—", "talk", "相談{そうだん} consultation · 冗談{じょうだん} joke"],
              ["給", "キュウ", "—", "supply, pay", "給料{きゅうりょう} salary · 供給{きょうきゅう} supply"],
              ["届", "—", "とど(く)・とど(ける)", "reach; notify", "届{とど}ける deliver, hand in · 欠席届{けっせきとどけ} absence form"],
              ["頼", "ライ", "たの(む)・たよ(る)", "request; rely", "依頼{いらい} request · 頼{たよ}る depend on"]
            ]},
            { "type": "ex", "ja": "この件{けん}の担当{たんとう}は田中{たなか}さんですから、まず田中{たなか}さんに相談{そうだん}してください。", "en": "Tanaka-san is in charge of this matter, so please talk to Tanaka-san first.", "note": "担当 (in charge) and 相談 (consult) are two of the most frequent office words." },
            { "type": "ex", "ja": "会議{かいぎ}の前{まえ}に、資料{しりょう}の数字{すうじ}が正確{せいかく}かどうか確認{かくにん}しておきます。", "en": "Before the meeting I'll check whether the numbers in the documents are accurate.", "note": "〜ておく = do in advance." },
            { "type": "ex", "ja": "体調{たいちょう}が悪{わる}いときは、朝{あさ}のうちに会社{かいしゃ}に連絡{れんらく}を入{い}れてください。", "en": "When you feel unwell, please contact the company in the morning.", "note": "連絡を入れる is the natural verb for 'get in touch'." },
            { "type": "h", "text": "One kanji, two kinds of reading" },
            { "type": "p", "text": "A kanji alone or with okurigana usually takes the **kun** reading (確{たし}かめる, 届{とど}ける); in a compound it usually takes the **on** reading (確認{かくにん}, 報告{ほうこく}). The kanji-reading question often puts one in a compound and offers the kun reading as a distractor: 「確認」 is never たしにん." },
            { "type": "callout", "kind": "tip", "title": "Exam tip: learn words, not single kanji", "text": "The test never asks for the reading of one kanji on its own: it underlines a **word in a sentence**. Learn each kanji through two or three words you can use (担当, 負担), and say them out loud: wrong options often differ by one sound (たんとう / だんとう / たんどう)." },
            { "type": "scenario", "situation": "Rina's notice says: 「明日{あした}までに休暇{きゅうか}の届{とど}けを事務{じむ}の係{かかり}に出{だ}してください。」 She is not sure what to do.", "question": "What must she hand in, and to whom?", "answer": "A leave form (休暇の届け), by tomorrow, to the person in charge (係) in the office administration section (事務). 届け here is the noun 'notification form', from 届ける." }
          ],
          "keyTerms": [
            { "term": "担当{たんとう}", "def": "being in charge of — この仕事{しごと}の担当{たんとう}はリナさんです。" },
            { "term": "確認{かくにん}する", "def": "to check, confirm — メールを確認{かくにん}してください。" },
            { "term": "相談{そうだん}する", "def": "to consult, talk over — 先輩{せんぱい}に相談{そうだん}しました。" },
            { "term": "報告{ほうこく}", "def": "report — 結果{けっか}を上司{じょうし}に報告{ほうこく}する。" },
            { "term": "職場{しょくば}", "def": "workplace — 職場{しょくば}の雰囲気{ふんいき}がいい。" },
            { "term": "給料{きゅうりょう}", "def": "salary, pay — 給料{きゅうりょう}は毎月{まいつき}25日{にち}です。" },
            { "term": "届{とど}ける", "def": "to deliver; to hand in (a form) — 忘{わす}れ物{もの}を交番{こうばん}に届{とど}けた。" },
            { "term": "頼{たよ}る", "def": "to rely on — 一人{ひとり}で決{き}めずに、先輩{せんぱい}に頼{たよ}ってもいい。" }
          ],
          "examTips": [
            "In a compound, expect the on reading: 確認 = かくにん, never たしにん.",
            "Watch long vowels: 報告 ほうこく, 相談 そうだん, 給料 きゅうりょう all have a long sound that a wrong option drops."
          ],
          "sources": [
            { "title": "JLPT: N1–N5 level summary (Japan Foundation / JEES)", "url": "https://www.jlpt.jp/e/about/levelsummary.html" },
            { "title": "KANJIDIC2 project (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project" }
          ]
        }
      ]
    }
  ],
  "quiz": []
};

window.COURSE_DATA.domains["d1"].tasks[0].lessons.push(
  {
    "id": "1.1.2",
    "skill": "Read and write N3 kanji for daily life, home and health.",
    "title": "Kanji for daily life, home and health",
    "minutes": 14,
    "content": [
      { "type": "p", "text": "Rina's share house is full of N3 kanji: the rubbish rules on the fridge, the medicine box, the electricity bill. These are **everyday** words, so the test puts them in sentences about shopping, cooking, illness and housework. Many of them are kun-reading verbs, which makes okurigana (the hiragana after the kanji) part of what you must know." },
      { "type": "table", "headers": ["Kanji", "On", "Kun", "Meaning", "Our example words"], "rows": [
        ["暮", "ボ", "く(らす)", "live; dusk", "暮{く}らす live · 一人暮{ひとりぐ}らし living alone"],
        ["捨", "シャ", "す(てる)", "throw away", "捨{す}てる throw away · ゴミ捨{す}て場{ば} rubbish point"],
        ["燃", "ネン", "も(える)・も(やす)", "burn", "燃{も}えるゴミ burnable rubbish · 燃料{ねんりょう} fuel"],
        ["汚", "オ", "きたな(い)・よご(れる)", "dirty", "汚{よご}れる get dirty · 汚{きたな}い dirty"],
        ["濯", "タク", "—", "wash, rinse", "洗濯{せんたく} laundry · 洗濯機{せんたくき} washing machine"],
        ["痛", "ツウ", "いた(い)・いた(む)", "pain", "頭痛{ずつう} headache · 痛{いた}み pain"],
        ["薬", "ヤク", "くすり", "medicine", "薬局{やっきょく} pharmacy · 風邪薬{かぜぐすり} cold medicine"],
        ["症", "ショウ", "—", "symptom", "症状{しょうじょう} symptom · 熱中症{ねっちゅうしょう} heatstroke"],
        ["温", "オン", "あたた(かい)", "warm", "温度{おんど} temperature · 温{あたた}める warm up"],
        ["冷", "レイ", "つめ(たい)・ひ(える)・さ(める)", "cold", "冷蔵庫{れいぞうこ} fridge · 冷{ひ}える get cold"],
        ["払", "フツ", "はら(う)", "pay", "支払{しはら}い payment · 払{はら}い戻{もど}し refund"],
        ["片", "ヘン", "かた", "one side; piece", "片付{かたづ}ける tidy up · 片道{かたみち} one way"]
      ]},
      { "type": "ex", "ja": "燃{も}えるゴミは月曜{げつよう}と木曜{もくよう}の朝{あさ}8時{じ}までに出{だ}してください。", "en": "Put out burnable rubbish by 8 a.m. on Mondays and Thursdays.", "note": "A share-house rule written by 原{はら}さん." },
      { "type": "ex", "ja": "昨日{きのう}から頭痛{ずつう}がひどいので、薬局{やっきょく}で薬{くすり}を買{か}ってきました。", "en": "I've had a bad headache since yesterday, so I went and bought medicine at the pharmacy.", "note": "頭痛: 頭 changes to ず, not あたま. 薬局: くすり becomes やっ (small っ)." },
      { "type": "ex", "ja": "電気代{でんきだい}の支払{しはら}いは、コンビニでもできるそうです。", "en": "Apparently you can pay the electricity bill at a convenience store too.", "note": "〜代 (だい) = fee for: 電気代, 食事代, 交通費 uses 費 (ひ) instead." },
      { "type": "h", "text": "Small っ and changed sounds" },
      { "type": "p", "text": "When two on readings meet, the first often shrinks to a small っ: 薬{やく} + 局{きょく} = やっきょく, 学{がく} + 校{こう} = がっこう. And the second kanji of a compound may become voiced (rendaku): 風邪{かぜ} + 薬{くすり} = かぜぐすり, 一人{ひとり} + 暮{く}らし = ひとりぐらし. Reading questions love both changes, because the distractors are the 'unchanged' readings." },
      { "type": "table", "headers": ["Word", "Correct", "Typical wrong options"], "rows": [
        ["薬局", "やっきょく", "やくきょく · やっきょうく"],
        ["一人暮らし", "ひとりぐらし", "ひとりくらし"],
        ["洗濯", "せんたく", "せんだく · せんたっく"],
        ["症状", "しょうじょう", "しょじょう · しょうじょ"]
      ]},
      { "type": "callout", "kind": "tip", "title": "Exam tip: say it, then match", "text": "In 漢字読み, read the whole sentence first, decide the reading in your head, and only then look at the options. If two options differ by a small っ, a dakuten or a long vowel, ask yourself how the word **sounds** when people say it naturally." },
      { "type": "scenario", "situation": "マイ texts Rina: 「洗濯物{せんたくもの}、雨{あめ}で濡{ぬ}れそうだから中{なか}に入{い}れておいたよ！」", "question": "What did Mai do, and why?", "answer": "She brought the laundry inside (中に入れておいた) because it looked like it would get wet in the rain (濡れそう). 洗濯物 = the washing, read せんたくもの." }
    ],
    "keyTerms": [
      { "term": "暮{く}らす", "def": "to live, get by — 東京{とうきょう}で一人{ひとり}で暮{く}らしています。" },
      { "term": "捨{す}てる", "def": "to throw away — 古{ふる}い雑誌{ざっし}を捨{す}てた。" },
      { "term": "洗濯{せんたく}", "def": "laundry, washing — 週末{しゅうまつ}にまとめて洗濯{せんたく}する。" },
      { "term": "頭痛{ずつう}", "def": "headache — 寝不足{ねぶそく}で頭痛{ずつう}がする。" },
      { "term": "薬局{やっきょく}", "def": "pharmacy — 駅前{えきまえ}の薬局{やっきょく}は夜{よる}9時{じ}まで開{あ}いている。" },
      { "term": "症状{しょうじょう}", "def": "symptom — どんな症状{しょうじょう}がありますか。" },
      { "term": "支払{しはら}い", "def": "payment — 支払{しはら}いはカードでお願{ねが}いします。" },
      { "term": "冷{ひ}える", "def": "to get cold, be chilled — 夜{よる}は冷{ひ}えるので上着{うわぎ}を持{も}って行{い}こう。" }
    ],
    "examTips": [
      "Small っ (薬局 やっきょく) and rendaku (一人暮らし ひとりぐらし) are the two sound changes most often tested.",
      "冷 has three kun readings: 冷たい (つめたい), 冷える (ひえる), 冷める (さめる). The okurigana tells you which."
    ],
    "sources": [
      { "title": "KANJIDIC2 project (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project" },
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  },
  {
    "id": "1.1.3",
    "skill": "Read and write N3 kanji for society, news, travel and nature.",
    "title": "Kanji for society, news, travel and nature",
    "minutes": 15,
    "content": [
      { "type": "p", "text": "N3 reading texts include short news items, notices from the city office and travel information, so the test expects kanji for **society** (政治, 経済), **events** (事故, 災害) and **nature and weather** (環境, 晴れ). On Rina's trip to Kyoto, the station screens and weather news are full of them." },
      { "type": "table", "headers": ["Kanji", "On", "Kun", "Meaning", "Our example words"], "rows": [
        ["政", "セイ", "—", "government", "政治{せいじ} politics · 政府{せいふ} government"],
        ["経", "ケイ", "へ(る)", "pass through; manage", "経済{けいざい} economy · 経験{けいけん} experience"],
        ["済", "サイ", "す(む)", "finish; settle", "経済{けいざい} economy · 済{す}む be finished"],
        ["故", "コ", "ゆえ", "accident; reason", "事故{じこ} accident · 故障{こしょう} breakdown"],
        ["災", "サイ", "わざわ(い)", "disaster", "災害{さいがい} disaster · 火災{かさい} fire"],
        ["環", "カン", "—", "ring", "環境{かんきょう} environment"],
        ["境", "キョウ", "さかい", "border", "国境{こっきょう} national border · 境{さかい} boundary"],
        ["遅", "チ", "おく(れる)・おそ(い)", "late", "遅刻{ちこく} being late · 遅{おく}れる be delayed"],
        ["込", "—", "こ(む)", "crowded; into", "込{こ}む be crowded · 申{もう}し込{こ}む apply"],
        ["観", "カン", "—", "view", "観光{かんこう} sightseeing · 観客{かんきゃく} audience"],
        ["晴", "セイ", "は(れる)", "clear up", "晴{は}れ fine weather · 快晴{かいせい} clear sky"],
        ["暖", "ダン", "あたた(かい)", "warm (weather)", "暖房{だんぼう} heating · 温暖化{おんだんか} global warming"]
      ]},
      { "type": "ex", "ja": "大雨{おおあめ}の影響{えいきょう}で、京都{きょうと}行{ゆ}きの電車{でんしゃ}が30分{ぷん}ほど遅{おく}れています。", "en": "Because of heavy rain, trains to Kyoto are running about 30 minutes late.", "note": "〜の影響で = because of the effect of; a fixed news phrase." },
      { "type": "ex", "ja": "週末{しゅうまつ}の京都{きょうと}は観光客{かんこうきゃく}でとても込{こ}んでいました。", "en": "Kyoto at the weekend was very crowded with tourists.", "note": "込む (be crowded) can also be written 混む; both are correct." },
      { "type": "ex", "ja": "地球{ちきゅう}の環境{かんきょう}を守{まも}るために、私{わたし}たちにできることを考{かんが}えましょう。", "en": "Let's think about what we can do to protect the global environment." },
      { "type": "h", "text": "Look-alike kanji" },
      { "type": "p", "text": "The writing question (表記) gives a word in hiragana and four kanji spellings. The wrong ones usually swap in a **look-alike** or **sound-alike** kanji. Learn these pairs side by side." },
      { "type": "table", "headers": ["Pair", "Readings", "How to tell them apart"], "rows": [
        ["環 / 還", "カン / カン", "環 has 王 (a jewel ring): 環境. 還 has 辶 (movement): 返還 (return)."],
        ["境 / 鏡", "キョウ / キョウ", "境 has 土 (land: a border). 鏡 has 金 (metal: a mirror, かがみ)."],
        ["暖 / 援", "ダン / エン", "暖 has 日 (sun: warmth). 援 has 扌 (hand: help, 応援)."],
        ["績 / 積", "セキ / セキ", "績 has 糸 (成績 results). 積 has 禾 (積もる pile up)."],
        ["検 / 険", "ケン / ケン", "検 has 木 (検査 inspection). 険 has 阝 (危険 danger)."]
      ]},
      { "type": "callout", "kind": "tip", "title": "Exam tip: radicals carry meaning", "text": "When two spellings share a sound, the **radical** (部首) usually decides: water words take 氵, speech words 言, hand actions 扌, metal 金, thread 糸. Ask what the word means, then pick the kanji whose radical fits." },
      { "type": "scenario", "situation": "The station display reads 「人身事故{じんしんじこ}のため、運転{うんてん}を見合{みあ}わせています。」 Rina's train is not moving.", "question": "What does the notice mean?", "answer": "Because of an accident involving a person, the service is suspended (運転を見合わせる = hold off running trains). 事故 = じこ; 見合わせる is a polite news word for 'suspend for now'." }
    ],
    "keyTerms": [
      { "term": "経済{けいざい}", "def": "economy — 観光{かんこう}は町{まち}の経済{けいざい}を支{ささ}えている。" },
      { "term": "経験{けいけん}", "def": "experience — 海外{かいがい}で働{はたら}いた経験{けいけん}がある。" },
      { "term": "事故{じこ}", "def": "accident — 交差点{こうさてん}で事故{じこ}があった。" },
      { "term": "災害{さいがい}", "def": "disaster — 災害{さいがい}に備{そな}えて水{みず}を買{か}っておく。" },
      { "term": "環境{かんきょう}", "def": "environment, surroundings — 静{しず}かな環境{かんきょう}で勉強{べんきょう}したい。" },
      { "term": "遅{おく}れる", "def": "to be late, delayed — 電車{でんしゃ}が10分{ぷん}遅{おく}れた。" },
      { "term": "観光{かんこう}", "def": "sightseeing, tourism — 京都{きょうと}へ観光{かんこう}に行{い}く。" },
      { "term": "影響{えいきょう}", "def": "influence, effect — 台風{たいふう}の影響{えいきょう}で休校{きゅうこう}になった。" }
    ],
    "examTips": [
      "表記 distractors are look-alikes (環/還, 境/鏡) or sound-alikes (検/険): check the radical against the meaning.",
      "News phrases like 〜の影響で and 運転を見合わせる appear in reading and listening as well as vocabulary."
    ],
    "sources": [
      { "title": "KANJIDIC2 project (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project" },
      { "title": "JLPT: N1–N5 level summary", "url": "https://www.jlpt.jp/e/about/levelsummary.html" }
    ]
  },
  {
    "id": "1.1.4",
    "skill": "Answer kanji reading and writing (表記) questions using reading rules and okurigana.",
    "title": "Reading and writing questions: rules and traps",
    "minutes": 13,
    "content": [
      { "type": "p", "text": "Two question types test kanji directly. **漢字読み**: a word in kanji is underlined; choose its reading. **表記**: a word in hiragana is underlined; choose its kanji. Both take about 20 seconds each if you know the word, so the time you save here pays for the reading section later." },
      { "type": "h", "text": "Five patterns the options follow" },
      { "type": "table", "headers": ["Trap", "Correct", "Distractor", "What to check"], "rows": [
        ["Long vs short vowel", "表現{ひょうげん}", "ひょげん", "Is there an う/お sound after the first syllable?"],
        ["Small っ", "結果{けっか}", "けつか", "Does the first kanji end in つ/く before a k/s/t/p sound?"],
        ["Voiced or not", "交番{こうばん}", "こうはん", "Rendaku and fixed words: 番 is ばん here."],
        ["Wrong on reading", "直接{ちょくせつ}", "じきせつ", "直 is ちょく in most compounds (じき only in 正直 しょうじき)."],
        ["Okurigana (表記)", "短{みじか}い", "短かい", "Adjectives keep い outside; verbs keep the changing part outside."]
      ]},
      { "type": "ex", "ja": "テストの結果{けっか}は来週{らいしゅう}メールで知{し}らせます。", "en": "We will tell you the test results by email next week.", "note": "結果 = けっか (けつ + か → けっか)." },
      { "type": "ex", "ja": "この言葉{ことば}は、日本語{にほんご}でどう表現{ひょうげん}すればいいですか。", "en": "How should I express this word in Japanese?", "note": "表現: both 表 (ひょう) and 現 (げん) are long or nasal sounds." },
      { "type": "ex", "ja": "わからないことは、担当者{たんとうしゃ}に直接{ちょくせつ}聞{き}いてください。", "en": "Please ask the person in charge directly about anything you don't understand." },
      { "type": "h", "text": "Okurigana in the writing question" },
      { "type": "p", "text": "In 表記 one option may have the right kanji but the wrong okurigana: 新{あたら}しい, not 新らしい or 新しいい. The rule of thumb: the part of the word that **changes** when you conjugate stays in hiragana (新しい → 新しくない), plus a few fixed extras (少{すく}ない, 短{みじか}い, 必{かなら}ず)." },
      { "type": "callout", "kind": "warning", "title": "Don't overthink familiar words", "text": "If an option looks exactly like a word you have read many times, trust it. Most mistakes in this section come from changing a right first answer after staring at look-alike options." },
      { "type": "scenario", "situation": "A 表記 question underlines 「こしょう」 in 「エレベーターがこしょうしているので、階段{かいだん}を使{つか}ってください。」 The options are 古障 · 故障 · 故症 · 固障.", "question": "Which is correct, and how do you know?", "answer": "故障 (breakdown). 故 is the 'accident / cause' kanji from 事故, and 障 means obstacle (障害). 古 and 固 sound the same but mean old and hard; 症 is the illness kanji (症状), which fits a person, not a lift." }
    ],
    "keyTerms": [
      { "term": "結果{けっか}", "def": "result — 検査{けんさ}の結果{けっか}が出{で}た。" },
      { "term": "表現{ひょうげん}", "def": "expression — 気持{きも}ちを言葉{ことば}で表現{ひょうげん}する。" },
      { "term": "直接{ちょくせつ}", "def": "directly — 直接{ちょくせつ}会{あ}って話{はな}したい。" },
      { "term": "故障{こしょう}", "def": "breakdown, out of order — コピー機{き}が故障{こしょう}している。" },
      { "term": "交番{こうばん}", "def": "police box — 道{みち}がわからなければ交番{こうばん}で聞{き}こう。" },
      { "term": "送{おく}り仮名{がな}", "def": "okurigana, the hiragana written after a kanji — 新{あたら}しい の「しい」。" }
    ],
    "examTips": [
      "Decide the reading before you look at the options; then pick the one that matches your sound exactly.",
      "表記 distractors are wrong in only one place: one kanji or the okurigana. Check both halves of the word."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
      { "title": "JMdict dictionary project (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project" }
    ]
  }
);

window.COURSE_DATA.domains["d1"].tasks.push({
  "id": "1.2",
  "title": "Choose, paraphrase and use N3 vocabulary",
  "lessons": [
    {
      "id": "1.2.1",
      "skill": "Choose the right word for a context using collocations, people and feeling words, and katakana loanwords.",
      "title": "Words in context: collocations, feelings and katakana",
      "minutes": 15,
      "content": [
        { "type": "p", "text": "In **文脈規定** (word in context) a sentence has a blank and four words of the same type: four nouns, four verbs or four adverbs. All four are real words, so the question is which one **fits naturally**. The key is the **collocation**: which noun goes with which verb (連絡を取る, 予約を入れる), and which word suits the feeling of the sentence." },
        { "type": "h", "text": "Noun + verb pairs worth learning as one unit" },
        { "type": "table", "headers": ["Phrase", "Meaning", "Not usually"], "rows": [
          ["連絡{れんらく}を取{と}る", "get in touch", "連絡をする is fine, but not 連絡を持つ"],
          ["予約{よやく}を入{い}れる", "make a booking", "予約を置く"],
          ["責任{せきにん}を取{と}る", "take responsibility", "責任をする"],
          ["迷惑{めいわく}をかける", "cause trouble for someone", "迷惑をする"],
          ["影響{えいきょう}を与{あた}える", "have an influence", "影響を出す"],
          ["注意{ちゅうい}を払{はら}う", "pay attention", "注意を入れる"],
          ["時間{じかん}がかかる", "take time", "時間がなる"],
          ["気{き}を配{くば}る", "be attentive to others", "気を分ける"]
        ]},
        { "type": "ex", "ja": "遅{おく}れてしまって、皆{みな}さんにご迷惑{めいわく}をおかけしました。", "en": "I'm sorry for the trouble I caused everyone by being late.", "note": "迷惑をかける; the humble form is ご迷惑をおかけする." },
        { "type": "ex", "ja": "木村{きむら}さんのデザインは、チームの考{かんが}え方{かた}に大{おお}きな影響{えいきょう}を与{あた}えた。", "en": "Kimura-san's design had a big influence on the team's way of thinking." },
        { "type": "h", "text": "Feelings and people" },
        { "type": "table", "headers": ["Word", "Meaning", "Typical sentence"], "rows": [
          ["緊張{きんちょう}する", "be nervous", "面接{めんせつ}の前{まえ}はいつも緊張{きんちょう}する。"],
          ["がっかりする", "be disappointed", "旅行{りょこう}が中止{ちゅうし}になってがっかりした。"],
          ["感動{かんどう}する", "be moved", "あの映画{えいが}には本当{ほんとう}に感動{かんどう}した。"],
          ["満足{まんぞく}する", "be satisfied", "結果{けっか}に満足{まんぞく}している。"],
          ["性格{せいかく}", "personality", "マイは明{あか}るい性格{せいかく}だ。"],
          ["態度{たいど}", "attitude", "店員{てんいん}の態度{たいど}が悪{わる}かった。"]
        ]},
        { "type": "h", "text": "Katakana words at N3" },
        { "type": "p", "text": "Expect office and daily-life loanwords: スケジュール (schedule), アイデア (idea), ミス (mistake), チェック (check), キャンセル (cancel), サイズ (size), レシート (receipt), ストレス (stress), マナー (manners), プラン (plan). They appear as options in 文脈規定 and as the answer in 言い換え (e.g. 予定 ≈ スケジュール)." },
        { "type": "ex", "ja": "急{きゅう}な用事{ようじ}ができたので、レストランの予約{よやく}をキャンセルした。", "en": "Something urgent came up, so I cancelled the restaurant booking." },
        { "type": "callout", "kind": "tip", "title": "Exam tip: read past the blank", "text": "The word right after the blank (を入れる, がかかる, に与える) often decides the answer. Read to the end of the sentence before choosing, and say the whole phrase to yourself: the natural one 'sounds' right." },
        { "type": "scenario", "situation": "A question reads: 「初{はじ}めての発表{はっぴょう}だったので、とても（　　）した。」 Options: 緊張 · 感動 · 満足 · 注意.", "question": "Which word fits, and why are the others wrong?", "answer": "緊張 (nervous): a first presentation makes you nervous, and ので gives the reason. 感動 (moved) and 満足 (satisfied) describe feelings after something good happens, and 注意した means 'was careful / warned', which does not follow 'because it was my first time'." }
      ],
      "keyTerms": [
        { "term": "迷惑{めいわく}をかける", "def": "to cause trouble — 近所{きんじょ}に迷惑{めいわく}をかけないように。" },
        { "term": "影響{えいきょう}を与{あた}える", "def": "to influence — 子{こ}どもに影響{えいきょう}を与{あた}える。" },
        { "term": "連絡{れんらく}を取{と}る", "def": "to get in touch — 昔{むかし}の友達{ともだち}と連絡{れんらく}を取{と}った。" },
        { "term": "緊張{きんちょう}する", "def": "to be nervous — 人前{ひとまえ}で話{はな}すと緊張{きんちょう}する。" },
        { "term": "がっかりする", "def": "to be disappointed — 試合{しあい}に負{ま}けてがっかりした。" },
        { "term": "態度{たいど}", "def": "attitude, manner — まじめな態度{たいど}で取{と}り組{く}む。" },
        { "term": "性格{せいかく}", "def": "personality — 彼{かれ}は落{お}ち着{つ}いた性格{せいかく}だ。" },
        { "term": "キャンセル", "def": "cancellation — 予約{よやく}をキャンセルする。" }
      ],
      "examTips": [
        "Learn nouns with their verb: 迷惑をかける, 影響を与える, 連絡を取る. The test checks the pair, not the noun alone.",
        "All four options are real words of the same type; eliminate by meaning and by collocation."
      ],
      "sources": [
        { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
        { "title": "JMdict dictionary project (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project" }
      ]
    },
    {
      "id": "1.2.2",
      "skill": "Understand compound verbs (〜出す, 〜込む, 〜合う, 〜直す, 〜切る, 〜始める/終わる) and common set phrases.",
      "title": "Compound verbs and set phrases",
      "minutes": 15,
      "content": [
        { "type": "p", "text": "A **compound verb** (複合動詞) joins the ます-stem of one verb to a second verb that adds a meaning: 書{か}く + 直{なお}す = 書き直す (rewrite). At N3 a handful of second verbs do most of the work. Once you know what each one adds, you can guess words you have never seen." },
        { "type": "table", "headers": ["Second verb", "Adds the idea of", "Examples"], "rows": [
          ["〜出{だ}す", "suddenly start; take out", "泣{な}き出{だ}す burst into tears · 思{おも}い出{だ}す recall"],
          ["〜込{こ}む", "into; thoroughly", "申{もう}し込{こ}む apply · 飛{と}び込{こ}む jump in · 考{かんが}え込{こ}む brood"],
          ["〜合{あ}う", "each other; match", "話{はな}し合{あ}う discuss · 似合{にあ}う suit · 助{たす}け合{あ}う help each other"],
          ["〜直{なお}す", "do again, properly", "やり直{なお}す redo · 見直{みなお}す review"],
          ["〜切{き}る", "completely; to the end", "使{つか}い切{き}る use up · 売{う}り切{き}れる sell out"],
          ["〜続{つづ}ける", "keep on", "降{ふ}り続{つづ}ける keep falling · 待{ま}ち続{つづ}ける keep waiting"],
          ["〜忘{わす}れる", "forget to", "書{か}き忘{わす}れる forget to write · 言{い}い忘{わす}れる"],
          ["〜かける", "half-way; start to", "読{よ}みかけの本{ほん} a half-read book · 話{はな}しかける speak to"]
        ]},
        { "type": "ex", "ja": "人気{にんき}のケーキは、昼{ひる}前{まえ}にもう売{う}り切{き}れていた。", "en": "The popular cake was already sold out before noon." },
        { "type": "ex", "ja": "田中{たなか}さんに言{い}われて、報告書{ほうこくしょ}を最初{さいしょ}から書{か}き直{なお}しました。", "en": "Tanaka-san told me to, so I rewrote the report from the beginning." },
        { "type": "ex", "ja": "新{あたら}しいルールについて、チームでよく話{はな}し合{あ}って決{き}めましょう。", "en": "Let's discuss the new rule properly as a team and then decide." },
        { "type": "ex", "ja": "電車{でんしゃ}の中{なか}で、急{きゅう}に赤{あか}ちゃんが泣{な}き出{だ}した。", "en": "On the train, a baby suddenly burst into tears.", "note": "〜出す = start suddenly; 〜始める = start (neutral)." },
        { "type": "h", "text": "Set phrases with 気 and other everyday idioms" },
        { "type": "table", "headers": ["Phrase", "Meaning"], "rows": [
          ["気{き}がつく", "notice; be attentive"],
          ["気{き}にする / 気{き}になる", "worry about / be on your mind"],
          ["気{き}をつける", "be careful"],
          ["役{やく}に立{た}つ", "be useful"],
          ["腹{はら}が立{た}つ", "get angry"],
          ["手{て}に入{い}れる", "obtain, get hold of"],
          ["目{め}を通{とお}す", "look over, skim"],
          ["間{ま}に合{あ}う", "be in time; be enough"]
        ]},
        { "type": "callout", "kind": "tip", "title": "Exam tip: split the compound", "text": "Faced with an unknown compound, split it: 見 + 直す = look again → review. Then check the sentence: is it about doing something **again**, **completely**, **together**? That is usually enough for 文脈規定 and 用法." },
        { "type": "scenario", "situation": "原{はら}さん says to the house: 「来月{らいげつ}の掃除{そうじ}当番{とうばん}、みんなで話{はな}し合{あ}って決{き}めてね。表{ひょう}は明日{あした}までに目{め}を通{とお}しておいて。」", "question": "What two things should the housemates do?", "answer": "Decide next month's cleaning rota together by discussion (話し合って決める), and look over the chart by tomorrow (目を通しておく)." }
      ],
      "keyTerms": [
        { "term": "申{もう}し込{こ}む", "def": "to apply, sign up — 日本語{にほんご}の試験{しけん}に申{もう}し込{こ}んだ。" },
        { "term": "話{はな}し合{あ}う", "def": "to discuss together — 問題{もんだい}について話{はな}し合{あ}う。" },
        { "term": "書{か}き直{なお}す", "def": "to rewrite — メールを丁寧{ていねい}に書{か}き直{なお}した。" },
        { "term": "売{う}り切{き}れる", "def": "to sell out — チケットはすぐ売{う}り切{き}れた。" },
        { "term": "思{おも}い出{だ}す", "def": "to recall — 子{こ}どものころを思{おも}い出{だ}す。" },
        { "term": "気{き}がつく", "def": "to notice — 財布{さいふ}がないことに気{き}がついた。" },
        { "term": "役{やく}に立{た}つ", "def": "to be useful — この辞書{じしょ}はとても役{やく}に立{た}つ。" },
        { "term": "目{め}を通{とお}す", "def": "to look over — 会議{かいぎ}の前{まえ}に資料{しりょう}に目{め}を通{とお}す。" },
        { "term": "間{ま}に合{あ}う", "def": "to be in time — 走{はし}ったら終電{しゅうでん}に間{ま}に合{あ}った。" }
      ],
      "examTips": [
        "〜直す = again, 〜合う = together, 〜切る = completely, 〜出す = suddenly start: these four solve most compound-verb items.",
        "Set phrases are tested as a whole: 気がつく (notice) and 気をつける (be careful) are a favourite pair of distractors."
      ],
      "sources": [
        { "title": "JMdict dictionary project (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project" },
        { "title": "JLPT: N1–N5 level summary", "url": "https://www.jlpt.jp/e/about/levelsummary.html" }
      ]
    }
  ]
});

window.COURSE_DATA.domains["d1"].tasks[1].lessons.push(
  {
    "id": "1.2.3",
    "skill": "Use frequent onomatopoeia (擬音語・擬態語) and degree/time adverbs correctly.",
    "title": "Onomatopoeia and adverbs",
    "minutes": 14,
    "content": [
      { "type": "p", "text": "Japanese uses sound and manner words (**擬音語・擬態語**) far more than English: they describe feelings, states and the way something is done. At N3 they appear in 文脈規定 blanks and in listening, where friends talk casually. Many come in a repeated form (いらいら) or with っ and り (はっきり, すっきり)." },
      { "type": "table", "headers": ["Word", "Feeling or state", "Our example"], "rows": [
        ["わくわく", "excited, looking forward", "明日{あした}の旅行{りょこう}が楽{たの}しみでわくわくする。"],
        ["いらいら", "irritated, impatient", "電車{でんしゃ}が来{こ}なくていらいらした。"],
        ["どきどき", "heart pounding (nerves, love)", "発表{はっぴょう}の前{まえ}はどきどきする。"],
        ["のんびり", "relaxed, unhurried", "休{やす}みの日{ひ}は家{いえ}でのんびりする。"],
        ["ぐっすり", "(sleep) soundly", "疲{つか}れていたのでぐっすり眠{ねむ}れた。"],
        ["はっきり", "clearly", "意見{いけん}をはっきり言{い}う。"],
        ["すっきり", "refreshed, neat", "部屋{へや}を片付{かたづ}けたらすっきりした。"],
        ["ぎりぎり", "only just, at the last moment", "締{し}め切{き}りぎりぎりに出{だ}した。"],
        ["ぴったり", "exactly right, a perfect fit", "このシャツはサイズがぴったりだ。"],
        ["そっくり", "look exactly alike", "マイはお母{かあ}さんにそっくりだ。"]
      ]},
      { "type": "ex", "ja": "朝{あさ}寝坊{ねぼう}して、会議{かいぎ}にぎりぎり間{ま}に合{あ}った。", "en": "I overslept and only just made it to the meeting in time." },
      { "type": "ex", "ja": "久{ひさ}しぶりに温泉{おんせん}に入{はい}って、のんびりした。", "en": "I took a hot-spring bath for the first time in ages and relaxed." },
      { "type": "h", "text": "Adverbs that change the meaning of the sentence" },
      { "type": "table", "headers": ["Adverb", "Meaning", "Grammar partner"], "rows": [
        ["すっかり", "completely (a change)", "すっかり忘{わす}れていた / すっかり元気{げんき}になった"],
        ["なかなか", "(not) easily; quite", "なかなか〜ない = hardly ever / won't easily"],
        ["めったに", "rarely", "めったに〜ない (always with negative)"],
        ["必{かなら}ずしも", "not necessarily", "必ずしも〜わけではない"],
        ["せっかく", "with much effort; kindly", "せっかく作{つく}ったのに… (a wasted effort)"],
        ["いきなり", "abruptly, without warning", "いきなり雨{あめ}が降{ふ}り出{だ}した"],
        ["そろそろ", "soon, it's about time", "そろそろ帰{かえ}りましょう"],
        ["どうしても", "no matter what; just can't", "どうしても行{い}きたい / どうしても覚{おぼ}えられない"]
      ]},
      { "type": "ex", "ja": "引{ひ}っ越{こ}しの準備{じゅんび}で忙{いそが}しくて、マイの誕生日{たんじょうび}をすっかり忘{わす}れていた。", "en": "I was so busy getting ready to move that I completely forgot Mai's birthday." },
      { "type": "ex", "ja": "田中{たなか}さんはめったに怒{おこ}らないが、その日{ひ}は少{すこ}し厳{きび}しかった。", "en": "Tanaka-san rarely gets angry, but that day he was a little strict.", "note": "めったに always needs a negative verb." },
      { "type": "callout", "kind": "tip", "title": "Exam tip: adverbs bring grammar with them", "text": "Several adverbs only work with a negative (めったに〜ない, ちっとも〜ない, 少しも〜ない) or with a particular ending (まるで〜ようだ, たぶん〜だろう). If the sentence ends in a positive verb, any 'negative-only' option is wrong." },
      { "type": "scenario", "situation": "Rina writes: 「新{あたら}しい靴{くつ}を買{か}ったら、サイズが（　　）で、すごく歩{ある}きやすい。」 Options: ぴったり · そっくり · ぎりぎり · すっかり.", "question": "Which word fits?", "answer": "ぴったり: the size fits perfectly. そっくり means two things look alike, ぎりぎり means only just (in time or size, with a sense of 'barely'), and すっかり describes a complete change." }
    ],
    "keyTerms": [
      { "term": "わくわく", "def": "excited, looking forward — 初{はじ}めての旅行{りょこう}でわくわくしている。" },
      { "term": "いらいら", "def": "irritated — 渋滞{じゅうたい}でいらいらする。" },
      { "term": "ぎりぎり", "def": "only just, at the last moment — ぎりぎりで電車{でんしゃ}に乗{の}れた。" },
      { "term": "ぴったり", "def": "a perfect fit, exactly — この仕事{しごと}は彼女{かのじょ}にぴったりだ。" },
      { "term": "すっかり", "def": "completely — すっかり暗{くら}くなった。" },
      { "term": "めったに〜ない", "def": "rarely — 彼{かれ}はめったに遅刻{ちこく}しない。" },
      { "term": "せっかく", "def": "with effort / kindly (so it would be a waste) — せっかく来{き}たのに、店{みせ}が休{やす}みだった。" },
      { "term": "のんびり", "def": "relaxed, at ease — 週末{しゅうまつ}はのんびり過{す}ごす。" }
    ],
    "examTips": [
      "Negative-only adverbs (めったに, ちっとも, 少しも) cannot fill a blank before a positive verb.",
      "Group onomatopoeia by feeling: excited (わくわく), nervous (どきどき), irritated (いらいら), relaxed (のんびり)."
    ],
    "sources": [
      { "title": "JMdict dictionary project (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project" },
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" }
    ]
  },
  {
    "id": "1.2.4",
    "skill": "Answer paraphrase (言い換え類義) and usage (用法) questions, including transitive/intransitive verb pairs.",
    "title": "Paraphrase, usage and verb pairs",
    "minutes": 15,
    "content": [
      { "type": "p", "text": "**言い換え類義** (paraphrase) underlines a word or phrase and asks which option has the closest meaning. **用法** (usage) gives one word and four sentences: only one uses it naturally. Both test whether you really know a word's meaning **and** the situations it belongs to." },
      { "type": "h", "text": "Paraphrase pairs worth knowing" },
      { "type": "table", "headers": ["Underlined", "Closest meaning", "Note"], "rows": [
        ["たびたび", "何度{なんど}も", "many times"],
        ["ほぼ", "だいたい", "almost, roughly"],
        ["さっそく", "すぐに", "at once (in response to something)"],
        ["きつい", "大変{たいへん}だ / 小{ちい}さすぎる", "two meanings: hard (work) or tight (clothes)"],
        ["くたくただ", "とても疲{つか}れている", "exhausted"],
        ["延期{えんき}する", "日{ひ}にちを後{あと}にする", "postpone; not 中止 (cancel)"],
        ["収穫{しゅうかく}", "取{と}り入{い}れ", "harvest"],
        ["スケジュール", "予定{よてい}", "schedule"]
      ]},
      { "type": "ex", "ja": "台風{たいふう}のため、イベントは来週{らいしゅう}に延期{えんき}されました。", "en": "Because of the typhoon, the event has been postponed to next week.", "note": "延期 = moved to a later date. 中止 = cancelled. A common paraphrase trap." },
      { "type": "ex", "ja": "メールをいただいたので、さっそく資料{しりょう}を送{おく}りました。", "en": "I received your email, so I sent the documents right away." },
      { "type": "h", "text": "Transitive and intransitive pairs (自動詞・他動詞)" },
      { "type": "p", "text": "A transitive verb (他動詞) takes を and someone does it; an intransitive verb (自動詞) takes が and it just happens. Usage questions often put the wrong one of a pair in a sentence." },
      { "type": "table", "headers": ["自動詞 (が)", "他動詞 (を)", "Meaning"], "rows": [
        ["ドアが開{あ}く", "ドアを開{あ}ける", "open"],
        ["電気{でんき}が消{き}える", "電気{でんき}を消{け}す", "go out / turn off"],
        ["お湯{ゆ}が沸{わ}く", "お湯{ゆ}を沸{わ}かす", "boil"],
        ["値段{ねだん}が上{あ}がる", "値段{ねだん}を上{あ}げる", "rise / raise"],
        ["予定{よてい}が決{き}まる", "予定{よてい}を決{き}める", "be decided / decide"],
        ["荷物{にもつ}が届{とど}く", "荷物{にもつ}を届{とど}ける", "arrive / deliver"],
        ["人{ひと}が集{あつ}まる", "人{ひと}を集{あつ}める", "gather"],
        ["服{ふく}が汚{よご}れる", "服{ふく}を汚{よご}す", "get dirty / make dirty"]
      ]},
      { "type": "ex", "ja": "会議{かいぎ}の日程{にってい}がやっと決{き}まったので、皆{みな}さんに連絡{れんらく}します。", "en": "The meeting date has finally been decided, so I'll let everyone know.", "note": "が決まる (intransitive): nobody is named as the decider." },
      { "type": "ol", "items": ["How to solve a usage question: say the word's core meaning in English (or simple Japanese).", "Put that meaning into each sentence and ask: does it make sense here?", "Check the grammar partner: the particle (が/を), a negative, the kind of noun.", "Pick the one sentence where meaning and grammar both work; the others usually belong to a near-synonym."] },
      { "type": "callout", "kind": "tip", "title": "Exam tip: each wrong sentence wants another word", "text": "In 用法, each wrong option is a sentence that would be fine with a **different** word. If you can name that other word (延期 → this one wants 中止), you can be sure the option is wrong." },
      { "type": "scenario", "situation": "A usage question for 「延期」: (1) 雨{あめ}で運動会{うんどうかい}が来週{らいしゅう}に延期{えんき}になった。 (2) 店{みせ}が閉{し}まったので、買{か}い物{もの}を延期{えんき}した。 (3) 会議{かいぎ}で新{あたら}しい案{あん}を延期{えんき}した。 (4) 電車{でんしゃ}が延期{えんき}して遅刻{ちこく}した。", "question": "Which sentence is correct?", "answer": "(1). 延期 means moving a planned event to a later date. (2) is a personal errand, where あきらめた or 後にした is natural; (3) wants 提案した or 見送った; (4) wants 遅れた, because trains are delayed, not postponed." }
    ],
    "keyTerms": [
      { "term": "延期{えんき}", "def": "postponement — 試合{しあい}が雨{あめ}で延期{えんき}になった。" },
      { "term": "中止{ちゅうし}", "def": "cancellation — 大雨{おおあめ}で花火大会{はなびたいかい}が中止{ちゅうし}になった。" },
      { "term": "さっそく", "def": "at once, without delay — 届{とど}いた本{ほん}をさっそく読{よ}んだ。" },
      { "term": "たびたび", "def": "often, repeatedly — たびたびご連絡{れんらく}してすみません。" },
      { "term": "くたくた", "def": "exhausted — 一日中{いちにちじゅう}歩{ある}いてくたくただ。" },
      { "term": "沸{わ}く／沸{わ}かす", "def": "(water) boils / to boil — お湯{ゆ}が沸{わ}いたら火{ひ}を止{と}めて。" },
      { "term": "決{き}まる／決{き}める", "def": "be decided / decide — 旅行{りょこう}の日{ひ}が決{き}まった。" },
      { "term": "自動詞{じどうし}・他動詞{たどうし}", "def": "intransitive (が) and transitive (を) verbs — 窓{まど}が開{あ}く／窓{まど}を開{あ}ける。" }
    ],
    "examTips": [
      "In 言い換え, the right option keeps the whole sentence's meaning, not just a similar feeling (延期 ≠ 中止).",
      "In 用法, check the particle: a が sentence needs the intransitive verb, a を sentence the transitive one."
    ],
    "sources": [
      { "title": "JLPT: test sections and question types", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
      { "title": "JMdict dictionary project (EDRDG)", "url": "https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project" }
    ]
  }
);

window.COURSE_DATA.domains["d1"].quiz = [
  {"id":"d1-q1","skill":"1.1.1","type":"single","difficulty":"easy","question":"「この件{けん}の担当は木村{きむら}さんです。」の「担当」の読み方として最もよいものはどれですか。","options":["だんとう","たんとう","たんど","かつとう"],"answer":[1],"explanation":"担当 is read たんとう (in charge): 担 = タン, 当 = トウ with a long vowel. だんとう wrongly voices the first sound, たんど drops the long vowel, and かつとう borrows the kun reading of 担 (担ぐ かつぐ), which is not used in compounds."},
  {"id":"d1-q2","skill":"1.1.2","type":"single","difficulty":"medium","question":"「駅前{えきまえ}の薬局で風邪薬{かぜぐすり}を買{か}いました。」の「薬局」の読み方として最もよいものはどれですか。","options":["やくきょく","くすりきょく","やっきょうく","やっきょく"],"answer":[3],"explanation":"薬局 = やっきょく. When やく meets a k-sound, the く shrinks to a small っ (やく + きょく → やっきょく). やくきょく is the 'unchanged' trap, くすりきょく wrongly uses the kun reading, and やっきょうく adds a long vowel that is not there."},
  {"id":"d1-q3","skill":"1.1.4","type":"single","difficulty":"easy","question":"「検査{けんさ}の結果は来週{らいしゅう}わかります。」の「結果」の読み方として最もよいものはどれですか。","options":["けっか","けつか","けっが","けか"],"answer":[0],"explanation":"結果 = けっか (result): けつ + か becomes けっか with a small っ. けつか ignores the sound change, けっが voices か for no reason, and けか drops the っ entirely."},
  {"id":"d1-q4","skill":"1.1.3","type":"single","difficulty":"medium","question":"「子{こ}どもが安心{あんしん}して遊{あそ}べる環境を作{つく}りたい。」の「環境」の読み方として最もよいものはどれですか。","options":["かんけい","かんきょ","がんきょう","かんきょう"],"answer":[3],"explanation":"環境 = かんきょう (environment). 境 is キョウ with a long vowel. かんきょ drops the long vowel, がんきょう voices the first kana, and かんけい is a different word (関係, relation) that sounds similar."},
  {"id":"d1-q5","skill":"1.1.4","type":"single","difficulty":"medium","question":"「会議{かいぎ}のしりょうを人数分{にんずうぶん}コピーしておいてください。」の「しりょう」を漢字で書くとき、最もよいものはどれですか。","options":["資料","試料","資科","支料"],"answer":[0],"explanation":"資料 (documents, materials) is the office word. 試料 is a real but technical word meaning a test sample, which does not fit meeting handouts. 資科 swaps 料 for the look-alike 科 (subject), and 支料 uses the sound-alike 支 (branch, support)."},
  {"id":"d1-q6","skill":"1.1.1","type":"single","difficulty":"medium","question":"「出{で}かける前{まえ}に、ガスの火{ひ}が消{き}えているかたしかめた。」の「たしかめた」を漢字で書くとき、最もよいものはどれですか。","options":["確しかめた","確めた","碓かめた","確かめた"],"answer":[3],"explanation":"確かめる: the kanji 確 covers たし, and かめる stays in hiragana. 確しかめた repeats しか, 確めた drops か, and 碓 is a look-alike kanji (a mortar): its right-hand part is 隹, not the 寉 of 確."},
  {"id":"d1-q7","skill":"1.2.1","type":"single","difficulty":"easy","question":"「夜{よる}遅{おそ}くに大{おお}きな音{おと}で音楽{おんがく}を聞{き}くと、近所{きんじょ}の人{ひと}に迷惑を（　　）しまう。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["して","かけて","与{あた}えて","出{だ}して"],"answer":[1],"explanation":"The fixed pair is 迷惑をかける (cause trouble). 迷惑をする is not used for causing trouble, 与える pairs with 影響 (influence), and 出す does not combine with 迷惑."},
  {"id":"d1-q8","skill":"1.2.3","type":"single","difficulty":"easy","question":"「寝坊{ねぼう}したが、走{はし}ったので9時{じ}の電車{でんしゃ}に（　　）間{ま}に合{あ}った。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["ぎりぎり","すっかり","ぴったり","のんびり"],"answer":[0],"explanation":"ぎりぎり間に合う = only just make it in time, which matches oversleeping and running. すっかり (completely) describes a change, ぴったり (exactly right) would suggest a perfect fit rather than a narrow escape, and のんびり (relaxed) contradicts running."},
  {"id":"d1-q9","skill":"1.2.1","type":"single","difficulty":"medium","question":"「金曜日{きんようび}の夜{よる}、7時{じ}にレストランの予約を（　　）。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["置{お}いた","かけた","入{い}れた","取{と}り出{だ}した"],"answer":[2],"explanation":"予約を入れる (make a booking) is the natural collocation; 予約する and 予約を取る also exist. 置く, かける and 取り出す do not pair with 予約."},
  {"id":"d1-q10","skill":"1.2.4","type":"single","difficulty":"easy","question":"「注文{ちゅうもん}した本{ほん}が届{とど}いたので、さっそく読{よ}み始{はじ}めた。」の「さっそく」に意味が最も近いものはどれですか。","options":["ゆっくり","すぐに","やっと","もう一度{いちど}"],"answer":[1],"explanation":"さっそく = at once, right after something happens, so すぐに is closest. ゆっくり means slowly, やっと means finally (after a long wait), and もう一度 means once more."},
  {"id":"d1-q11","skill":"1.2.4","type":"single","difficulty":"medium","question":"「雨{あめ}のため、サッカーの試合{しあい}は延期になった。」の「延期になった」に意味が最も近いものはどれですか。","options":["行{おこな}わないことになった","時間{じかん}が短{みじか}くなった","別{べつ}の場所{ばしょ}で行{おこな}うことになった","別{べつ}の日{ひ}に行{おこな}うことになった"],"answer":[3],"explanation":"延期 = postponement: the match will be held on a later day. 行わないことになった is 中止 (cancellation), the classic trap; the other two change the length or the place, not the date."},
  {"id":"d1-q12","skill":"1.2.2","type":"single","difficulty":"medium","question":"「似合う」の使い方として最もよいものはどれですか。","options":["この料理{りょうり}はワインによく似合う。","その赤{あか}いセーター、マイによく似合っているね。","二人{ふたり}の意見{いけん}がやっと似合った。","このかぎはドアに似合わない。"],"answer":[1],"explanation":"似合う = (clothes, colours, a style) suit a person. Food and wine 合う (go well together); opinions 一致する or 合う; a key 合う or 入る the door. Each wrong sentence needs 合う, not 似合う."},
  {"id":"d1-q13","skill":"1.2.3","type":"single","difficulty":"hard","question":"「めったに」の使い方として最もよいものはどれですか。","options":["兄{あに}はめったに運動{うんどう}するので、とても元気{げんき}だ。","この町{まち}では、冬{ふゆ}でも雪{ゆき}はめったに降{ふ}らない。","めったに遅{おく}れて、すみませんでした。","宿題{しゅくだい}がめったに終{お}わったので、遊{あそ}びに行{い}こう。"],"answer":[1],"explanation":"めったに must be followed by a negative and means 'rarely': 雪はめったに降らない. Option 1 needs よく (often), option 3 needs ずいぶん or 大変, and option 4 needs やっと: all three are positive sentences, so めったに cannot work."},
  {"id":"d1-q14","skill":"1.2.2","type":"single","difficulty":"easy","question":"「人気{にんき}のパンは、昼{ひる}前{まえ}に全部{ぜんぶ}売り（　　）しまった。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["切{き}れて","直{なお}して","合{あ}って","込{こ}んで"],"answer":[0],"explanation":"売り切れる = sell out completely (〜切る/切れる = to the end). 売り直す (sell again) and 売り合う (sell to each other) make no sense here, and 売り込む means to promote or push a product."},
  {"id":"d1-q15","skill":"1.2.4","type":"single","difficulty":"medium","question":"「最後{さいご}に部屋{へや}を出{で}る人{ひと}は、電気{でんき}を（　　）ください。」（　　）に入{い}れるのに最もよいものはどれですか。","options":["消{き}えて","消{け}して","切{き}れて","止{と}まって"],"answer":[1],"explanation":"電気を needs a transitive verb (他動詞): 消す, so 消してください. 消える (go out) and 切れる (run out, be cut off) are intransitive and take が, and 止まる is intransitive too (stop by itself)."},
  {"id":"d1-q16","skill":"1.2.2","type":"multi","difficulty":"hard","question":"「気」を使った表現が正しく使われている文を二つ選んでください。","options":["道{みち}が凍{こお}っているから、運転{うんてん}に気をつけてね。","財布{さいふ}を落{お}としたことに、家{いえ}に帰{かえ}ってから気がついた。","明日{あした}の試験{しけん}が気をつけて、眠{ねむ}れない。","彼{かれ}は人{ひと}の話{はなし}によく気がついて、何{なに}も聞{き}いていない。","この辞書{じしょ}はとても気に立{た}つ。"],"answer":[0,1],"explanation":"気をつける = be careful (option 1) and 気がつく = notice (option 2) are used correctly. Option 3 needs 気になって (be on one's mind), option 4 contradicts itself (気がつく means noticing, yet he hears nothing), and option 5 mixes up 役に立つ (be useful)."}
];
