/* JLPT Original N4 · Domain 1: Vocabulary & kanji (文字・語彙). All teaching text, examples and questions are
   original Learn With RK writing (CONTRIBUTING.md). Furigana: 漢字{かんじ}. Blocks ex/listen: scripts/jlpt_engine_ext.py. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Vocabulary & kanji (文字・語彙)",
  "weight": 30,
  "summary": "The first paper of N4 (25 minutes) tests about 300 kanji and 1,500 words. You read kanji aloud (漢字読み), pick the right kanji for a word in kana (表記), choose the word that fits a sentence (文脈規定), find a sentence with the same meaning (言い換え類義) and spot the sentence where a word is used correctly (用法). This domain teaches the most frequent N4 kanji by theme, the everyday vocabulary of work and home, verb pairs, counters and adverbs, all through Rina's life at Sakura Systems and the share house.",
  "objectives": [
    "Read and write about 120 of the most tested N4 kanji, including their special readings.",
    "Use work, home and health vocabulary in natural sentences.",
    "Tell 自動詞 from 他動詞 pairs and choose the right particle (が or を).",
    "Count things with the right counter and sound change (いっぽん, さんぼん…).",
    "Answer paraphrase and usage questions by checking meaning, collocation and grammar."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Read and write N4 kanji by theme",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Read and write kanji for family, people and the body.",
          "title": "Kanji: family, people and the body",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Rina is writing a self-introduction for the team page at Sakura Systems. She needs the kanji for her family and for the people around her. At N4 these words come up in almost every reading text, so learn them as **whole words**, not as single characters."
            },
            {
              "type": "table",
              "headers": [
                "Kanji",
                "On",
                "Kun",
                "Meaning",
                "Our example words"
              ],
              "rows": [
                [
                  "兄",
                  "ケイ・キョウ",
                  "あに",
                  "older brother",
                  "兄{あに}, お兄{にい}さん, 兄弟{きょうだい}"
                ],
                [
                  "弟",
                  "ダイ・テイ",
                  "おとうと",
                  "younger brother",
                  "弟{おとうと}, 兄弟{きょうだい}"
                ],
                [
                  "姉",
                  "シ",
                  "あね",
                  "older sister",
                  "姉{あね}, お姉{ねえ}さん"
                ],
                [
                  "妹",
                  "マイ",
                  "いもうと",
                  "younger sister",
                  "妹{いもうと}, 姉妹{しまい}"
                ],
                [
                  "親",
                  "シン",
                  "おや・した(しい)",
                  "parent; close",
                  "両親{りょうしん}, 親切{しんせつ}"
                ],
                [
                  "族",
                  "ゾク",
                  "—",
                  "family group",
                  "家族{かぞく}"
                ],
                [
                  "体",
                  "タイ",
                  "からだ",
                  "body",
                  "体{からだ}, 体重{たいじゅう}"
                ],
                [
                  "頭",
                  "トウ・ズ",
                  "あたま",
                  "head",
                  "頭{あたま}, 頭痛{ずつう}"
                ],
                [
                  "顔",
                  "ガン",
                  "かお",
                  "face",
                  "顔{かお}, 顔色{かおいろ}"
                ],
                [
                  "医",
                  "イ",
                  "—",
                  "medicine",
                  "医者{いしゃ}, 医学{いがく}"
                ],
                [
                  "者",
                  "シャ",
                  "もの",
                  "person",
                  "医者{いしゃ}, 学者{がくしゃ}"
                ],
                [
                  "員",
                  "イン",
                  "—",
                  "member",
                  "会社員{かいしゃいん}, 店員{てんいん}"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "兄{あに}は大阪{おおさか}で医者{いしゃ}をしています。",
              "en": "My older brother works as a doctor in Osaka.",
              "note": "Your own family: 兄{あに}. Someone else's: お兄{にい}さん."
            },
            {
              "type": "ex",
              "ja": "リナさんの家族{かぞく}は何人{なんにん}ですか。— 両親{りょうしん}と妹{いもうと}と私{わたし}の四人{よにん}です。",
              "en": "How many people are in your family, Rina? — Four: my parents, my younger sister and me."
            },
            {
              "type": "ex",
              "ja": "木村{きむら}さん、顔色{かおいろ}が悪{わる}いですよ。頭{あたま}が痛{いた}いんですか。",
              "en": "Kimura-san, you look pale. Do you have a headache?"
            },
            {
              "type": "ex",
              "ja": "駅{えき}の店員{てんいん}さんがとても親切{しんせつ}でした。",
              "en": "The shop assistant at the station was very kind.",
              "note": "親切{しんせつ} is a な-adjective: 親切{しんせつ}な人{ひと}."
            },
            {
              "type": "h",
              "text": "Reading traps"
            },
            {
              "type": "ul",
              "items": [
                "**Long vowels:** きょうだい (兄弟) is tested against きょだい; しんせつ against しんせっつ.",
                "**Small っ and voicing:** 頭痛 is ずつう (ズ, not トウ); 学者 is がくしゃ.",
                "**Same kanji, two readings:** 頭 is あたま alone but ず/とう in compounds; 体 is からだ alone but たい in 体重."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "In 漢字読み questions the four options usually differ by one sound: a long vowel, a small っ, a voiced mark (゛) or a small ゃゅょ. Say the word to yourself slowly before you look at the options."
            },
            {
              "type": "scenario",
              "situation": "Rina writes: 「私{わたし}にはお姉{ねえ}さんが一人{ひとり}います。」 for her team-page introduction.",
              "question": "Is the word for her sister right?",
              "answer": "No. About your **own** family you use the plain humble words: 姉{あね}が一人{ひとり}います。 お姉{ねえ}さん is for someone else's sister, or for calling your own sister directly."
            }
          ],
          "keyTerms": [
            {
              "term": "家族{かぞく}",
              "def": "family — 家族{かぞく}は四人{よにん}です。"
            },
            {
              "term": "兄弟{きょうだい}",
              "def": "brothers and sisters, siblings — 兄弟{きょうだい}がいますか。"
            },
            {
              "term": "両親{りょうしん}",
              "def": "parents (one's own) — 両親{りょうしん}はインドに住{す}んでいます。"
            },
            {
              "term": "体{からだ}",
              "def": "body; health — 体{からだ}に気{き}をつけてください。"
            },
            {
              "term": "頭{あたま}",
              "def": "head — 頭{あたま}が痛{いた}いです。"
            },
            {
              "term": "顔{かお}",
              "def": "face — 顔{かお}を洗{あら}います。"
            },
            {
              "term": "医者{いしゃ}",
              "def": "doctor — 医者{いしゃ}に行{い}ったほうがいいですよ。"
            },
            {
              "term": "会社員{かいしゃいん}",
              "def": "company employee — 父{ちち}は会社員{かいしゃいん}です。"
            },
            {
              "term": "親切{しんせつ}",
              "def": "kind (な-adj.) — 親切{しんせつ}な人{ひと}"
            }
          ],
          "examTips": [
            "Learn kanji inside words: 家族, 両親, 兄弟 are tested as words, not single characters.",
            "Watch your-family vs other-family words (兄/お兄さん, 母/お母さん) in reading and grammar questions."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "EDRDG: KANJIDIC project (kanji readings data)",
              "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project"
            }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Read and write kanji for time, days and seasons, including special readings.",
          "title": "Kanji: time, days and seasons",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Plans, schedules and diaries fill the N4 reading paper, so time kanji are everywhere. This lesson adds the seasons, the parts of the day and the week, plus the **special readings** that cannot be guessed from the single kanji."
            },
            {
              "type": "table",
              "headers": [
                "Kanji",
                "On",
                "Kun",
                "Meaning",
                "Our example words"
              ],
              "rows": [
                [
                  "春",
                  "シュン",
                  "はる",
                  "spring",
                  "春{はる}, 春休{はるやす}み"
                ],
                [
                  "夏",
                  "カ",
                  "なつ",
                  "summer",
                  "夏{なつ}, 夏休{なつやす}み"
                ],
                [
                  "秋",
                  "シュウ",
                  "あき",
                  "autumn",
                  "秋{あき}"
                ],
                [
                  "冬",
                  "トウ",
                  "ふゆ",
                  "winter",
                  "冬{ふゆ}"
                ],
                [
                  "朝",
                  "チョウ",
                  "あさ",
                  "morning",
                  "朝{あさ}ご飯{はん}, 毎朝{まいあさ}"
                ],
                [
                  "昼",
                  "チュウ",
                  "ひる",
                  "noon, daytime",
                  "昼休{ひるやす}み"
                ],
                [
                  "夕",
                  "セキ",
                  "ゆう",
                  "evening",
                  "夕方{ゆうがた}, 夕飯{ゆうはん}"
                ],
                [
                  "夜",
                  "ヤ",
                  "よる",
                  "night",
                  "夜{よる}, 今夜{こんや}"
                ],
                [
                  "晩",
                  "バン",
                  "—",
                  "evening",
                  "今晩{こんばん}, 晩{ばん}ご飯{はん}"
                ],
                [
                  "曜",
                  "ヨウ",
                  "—",
                  "day of the week",
                  "曜日{ようび}, 日曜日{にちようび}"
                ],
                [
                  "週",
                  "シュウ",
                  "—",
                  "week",
                  "毎週{まいしゅう}, 先週{せんしゅう}"
                ],
                [
                  "末",
                  "マツ",
                  "すえ",
                  "end",
                  "週末{しゅうまつ}, 年末{ねんまつ}"
                ],
                [
                  "早",
                  "ソウ",
                  "はや(い)",
                  "early",
                  "早{はや}い, 早朝{そうちょう}"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "週末{しゅうまつ}はマイさんと京都{きょうと}へ行{い}く予定{よてい}です。",
              "en": "This weekend I plan to go to Kyoto with Mai."
            },
            {
              "type": "ex",
              "ja": "毎朝{まいあさ}七時{しちじ}に起{お}きて、夜{よる}は十一時{じゅういちじ}ごろ寝{ね}ます。",
              "en": "I get up at seven every morning and go to bed around eleven at night."
            },
            {
              "type": "ex",
              "ja": "今晩{こんばん}、いっしょに晩{ばん}ご飯{はん}を食{た}べませんか。",
              "en": "Would you like to have dinner together this evening?"
            },
            {
              "type": "ex",
              "ja": "今朝{けさ}は電車{でんしゃ}がとても込{こ}んでいました。",
              "en": "The train was very crowded this morning.",
              "note": "今朝 is read けさ, never こんあさ."
            },
            {
              "type": "h",
              "text": "Special readings to learn by heart"
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Reading",
                "Meaning"
              ],
              "rows": [
                [
                  "今朝",
                  "けさ",
                  "this morning"
                ],
                [
                  "今年",
                  "ことし",
                  "this year"
                ],
                [
                  "一昨日",
                  "おととい",
                  "the day before yesterday"
                ],
                [
                  "明後日",
                  "あさって",
                  "the day after tomorrow"
                ],
                [
                  "一日",
                  "ついたち / いちにち",
                  "1st of the month / one day"
                ],
                [
                  "二十日",
                  "はつか",
                  "20th of the month; twenty days"
                ],
                [
                  "八日",
                  "ようか",
                  "8th of the month; eight days"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Special readings such as 今朝 (けさ) and 今年 (ことし) are favourite 漢字読み items, because the 'logical' reading (こんあさ, こんねん) looks plausible. If an option looks too regular for a word you know is special, it is the trap."
            },
            {
              "type": "scenario",
              "situation": "Hara-san tells the share house: 「ごみの日{ひ}は毎週{まいしゅう}火曜日{かようび}と金曜日{きんようび}です。」",
              "question": "Rina has rubbish on Thursday morning. Can she put it out?",
              "answer": "No. 毎週{まいしゅう} means every week, and the days are Tuesday (火曜日) and Friday (金曜日). She waits until Friday."
            }
          ],
          "keyTerms": [
            {
              "term": "週末{しゅうまつ}",
              "def": "weekend — 週末{しゅうまつ}は何{なに}をしますか。"
            },
            {
              "term": "毎朝{まいあさ}",
              "def": "every morning — 毎朝{まいあさ}ジョギングします。"
            },
            {
              "term": "夕方{ゆうがた}",
              "def": "early evening — 夕方{ゆうがた}から雨{あめ}が降{ふ}ります。"
            },
            {
              "term": "今晩{こんばん}",
              "def": "this evening — 今晩{こんばん}は家{いえ}にいます。"
            },
            {
              "term": "今朝{けさ}",
              "def": "this morning (special reading) — 今朝{けさ}は寒{さむ}かったです。"
            },
            {
              "term": "今年{ことし}",
              "def": "this year (special reading) — 今年{ことし}の夏{なつ}は暑{あつ}いです。"
            },
            {
              "term": "曜日{ようび}",
              "def": "day of the week — 何曜日{なんようび}ですか。"
            },
            {
              "term": "夏休{なつやす}み",
              "def": "summer holidays — 夏休{なつやす}みに国{くに}へ帰{かえ}ります。"
            }
          ],
          "examTips": [
            "Memorise the special readings table; at least one usually appears across the vocabulary paper.",
            "In information-retrieval texts, 曜日 abbreviations like (月)(水)(金) mean Monday, Wednesday, Friday."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "EDRDG: KANJIDIC project (kanji readings data)",
              "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project"
            }
          ]
        },
        {
          "id": "1.1.3",
          "skill": "Read and write kanji for places, buildings and travel.",
          "title": "Kanji: places, town and travel",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Directions, travel plans and town notices use a small set of place kanji again and again. Many of them work as **suffixes**: 〜館 (a public building), 〜院 (an institution), 〜屋 (a shop), 〜室 (a room). Knowing the suffix lets you guess new words."
            },
            {
              "type": "table",
              "headers": [
                "Kanji",
                "On",
                "Kun",
                "Meaning",
                "Our example words"
              ],
              "rows": [
                [
                  "駅",
                  "エキ",
                  "—",
                  "station",
                  "駅{えき}, 駅前{えきまえ}"
                ],
                [
                  "町",
                  "チョウ",
                  "まち",
                  "town",
                  "町{まち}, 町長{ちょうちょう}"
                ],
                [
                  "村",
                  "ソン",
                  "むら",
                  "village",
                  "村{むら}"
                ],
                [
                  "都",
                  "ト・ツ",
                  "みやこ",
                  "capital",
                  "京都{きょうと}, 都合{つごう}"
                ],
                [
                  "道",
                  "ドウ",
                  "みち",
                  "road, way",
                  "道{みち}, 北海道{ほっかいどう}"
                ],
                [
                  "館",
                  "カン",
                  "—",
                  "public building",
                  "図書館{としょかん}, 美術館{びじゅつかん}"
                ],
                [
                  "院",
                  "イン",
                  "—",
                  "institution",
                  "病院{びょういん}, 大学院{だいがくいん}"
                ],
                [
                  "屋",
                  "オク",
                  "や",
                  "shop; roof",
                  "本屋{ほんや}, 部屋{へや}"
                ],
                [
                  "室",
                  "シツ",
                  "—",
                  "room",
                  "教室{きょうしつ}, 会議室{かいぎしつ}"
                ],
                [
                  "銀",
                  "ギン",
                  "—",
                  "silver",
                  "銀行{ぎんこう}"
                ],
                [
                  "図",
                  "ズ・ト",
                  "はか(る)",
                  "map, drawing",
                  "地図{ちず}, 図書館{としょかん}"
                ],
                [
                  "旅",
                  "リョ",
                  "たび",
                  "journey",
                  "旅行{りょこう}, 旅館{りょかん}"
                ],
                [
                  "近",
                  "キン",
                  "ちか(い)",
                  "near",
                  "近{ちか}く, 近所{きんじょ}"
                ],
                [
                  "遠",
                  "エン",
                  "とお(い)",
                  "far",
                  "遠{とお}い"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "駅前{えきまえ}の本屋{ほんや}で京都{きょうと}の地図{ちず}を買{か}いました。",
              "en": "I bought a map of Kyoto at the bookshop in front of the station."
            },
            {
              "type": "ex",
              "ja": "図書館{としょかん}は銀行{ぎんこう}のとなりにあります。",
              "en": "The library is next to the bank."
            },
            {
              "type": "ex",
              "ja": "京都{きょうと}では古{ふる}い旅館{りょかん}に泊{と}まりたいです。",
              "en": "In Kyoto I want to stay at an old Japanese inn."
            },
            {
              "type": "ex",
              "ja": "すみません、病院{びょういん}へ行{い}く道{みち}を教{おし}えてください。",
              "en": "Excuse me, could you tell me the way to the hospital?"
            },
            {
              "type": "h",
              "text": "Words that break the pattern"
            },
            {
              "type": "ul",
              "items": [
                "**部屋** is へや: a special reading, not ぶや.",
                "**図書館** uses ト (としょかん), but **地図** uses ズ (ちず).",
                "**都合** (つごう, convenience) uses ツ: 都合{つごう}がいい = it suits me.",
                "**近所** (きんじょ, neighbourhood) is on-reading, but **近く** (ちかく) is kun-reading."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "表記 questions often offer a real kanji with the wrong suffix: 図書館 vs 図書間, 病院 vs 病員. Check that the last kanji means the right kind of place: 館 building, 院 institution, 員 member, 間 interval."
            },
            {
              "type": "scenario",
              "situation": "Rina's message to Mai: 「土曜日{どようび}、美術館{びじゅつかん}の前{まえ}で会{あ}いましょう。」 Mai answers: 「ごめん、土曜日{どようび}は都合{つごう}が悪{わる}い。」",
              "question": "What does Mai mean?",
              "answer": "Saturday does not suit her (都合{つごう}が悪{わる}い = it is inconvenient / I have a conflict). It does not mean she is ill."
            }
          ],
          "keyTerms": [
            {
              "term": "図書館{としょかん}",
              "def": "library — 図書館{としょかん}で勉強{べんきょう}します。"
            },
            {
              "term": "病院{びょういん}",
              "def": "hospital, clinic — 病院{びょういん}へ行{い}きます。"
            },
            {
              "term": "部屋{へや}",
              "def": "room (special reading) — 部屋{へや}を掃除{そうじ}します。"
            },
            {
              "term": "地図{ちず}",
              "def": "map — 地図{ちず}を見{み}ながら歩{ある}きました。"
            },
            {
              "term": "旅行{りょこう}",
              "def": "trip, travel — 京都{きょうと}へ旅行{りょこう}します。"
            },
            {
              "term": "近所{きんじょ}",
              "def": "neighbourhood — 近所{きんじょ}にスーパーがあります。"
            },
            {
              "term": "都合{つごう}",
              "def": "convenience, circumstances — 都合{つごう}がいい日{ひ}を教{おし}えてください。"
            },
            {
              "term": "会議室{かいぎしつ}",
              "def": "meeting room — 会議室{かいぎしつ}は三階{さんがい}です。"
            }
          ],
          "examTips": [
            "Learn suffix kanji (館・院・屋・室・員) as families; they decide many 表記 answers.",
            "都合がいい / 都合が悪い appear in invitations and scheduling dialogues in listening."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "EDRDG: KANJIDIC project (kanji readings data)",
              "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project"
            }
          ]
        },
        {
          "id": "1.1.4",
          "skill": "Read and write common N4 verb kanji and tell look-alike kanji apart.",
          "title": "Kanji: everyday verbs",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "N4 adds many verb kanji. The kanji carries the meaning and the **okurigana** (the kana after it) carries the form: 始{はじ}まる / 始{はじ}める. In 表記 questions you must choose both the right kanji and the right okurigana."
            },
            {
              "type": "table",
              "headers": [
                "Kanji",
                "On",
                "Kun",
                "Meaning",
                "Our example words"
              ],
              "rows": [
                [
                  "起",
                  "キ",
                  "お(きる)",
                  "get up",
                  "起{お}きる, 起{お}こす"
                ],
                [
                  "始",
                  "シ",
                  "はじ(める)",
                  "begin",
                  "始{はじ}まる, 開始{かいし}"
                ],
                [
                  "終",
                  "シュウ",
                  "お(わる)",
                  "end",
                  "終{お}わる, 終電{しゅうでん}"
                ],
                [
                  "送",
                  "ソウ",
                  "おく(る)",
                  "send",
                  "送{おく}る, 放送{ほうそう}"
                ],
                [
                  "借",
                  "シャク",
                  "か(りる)",
                  "borrow",
                  "借{か}りる"
                ],
                [
                  "貸",
                  "タイ",
                  "か(す)",
                  "lend",
                  "貸{か}す"
                ],
                [
                  "売",
                  "バイ",
                  "う(る)",
                  "sell",
                  "売{う}る, 売{う}り場{ば}"
                ],
                [
                  "持",
                  "ジ",
                  "も(つ)",
                  "hold, have",
                  "持{も}つ, 気持{きも}ち"
                ],
                [
                  "待",
                  "タイ",
                  "ま(つ)",
                  "wait",
                  "待{ま}つ"
                ],
                [
                  "開",
                  "カイ",
                  "あ(く)・ひら(く)",
                  "open",
                  "開{あ}ける, 開始{かいし}"
                ],
                [
                  "閉",
                  "ヘイ",
                  "し(める)・と(じる)",
                  "close",
                  "閉{し}める"
                ],
                [
                  "着",
                  "チャク",
                  "き(る)・つ(く)",
                  "wear; arrive",
                  "着{き}る, 着{つ}く"
                ],
                [
                  "乗",
                  "ジョウ",
                  "の(る)",
                  "ride",
                  "乗{の}る, 乗{の}り換{か}え"
                ],
                [
                  "働",
                  "ドウ",
                  "はたら(く)",
                  "work",
                  "働{はたら}く"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "図書館{としょかん}で日本語{にほんご}の本{ほん}を二冊{にさつ}借{か}りました。",
              "en": "I borrowed two Japanese books from the library."
            },
            {
              "type": "ex",
              "ja": "会議{かいぎ}は十時{じゅうじ}に始{はじ}まって、十一時半{じゅういちじはん}に終{お}わります。",
              "en": "The meeting starts at ten and ends at half past eleven."
            },
            {
              "type": "ex",
              "ja": "駅{えき}に着{つ}いたら、電話{でんわ}してください。迎{むか}えに行{い}きます。",
              "en": "Call me when you arrive at the station. I'll come to pick you up.",
              "note": "着{つ}く = arrive; 着{き}る = put on (a shirt, jacket)."
            },
            {
              "type": "ex",
              "ja": "マイさんにかさを貸{か}しましたが、まだ返{かえ}してもらっていません。",
              "en": "I lent Mai my umbrella, but she hasn't given it back yet."
            },
            {
              "type": "h",
              "text": "Look-alike kanji"
            },
            {
              "type": "table",
              "headers": [
                "Pair",
                "How to tell them apart"
              ],
              "rows": [
                [
                  "待 (wait) · 持 (hold) · 特 (special)",
                  "彳 'going' radical = waiting on the road; 扌 hand radical = holding; 牛 = special"
                ],
                [
                  "借 (borrow) · 貸 (lend)",
                  "借{か}りる takes から/に: 友{とも}だちに借{か}りる. 貸{か}す: 友{とも}だちに貸{か}す."
                ],
                [
                  "開 (open) · 閉 (close) · 間 (between)",
                  "all have the gate 門; 开 inside = open, 才 inside = closed, 日 inside = interval"
                ],
                [
                  "売 (sell) · 読 (read)",
                  "読 has the speech radical 言"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "In 表記 questions, check the okurigana last: 始める vs 始る vs 始じめる. Only one option has the standard spelling. Many learners pick the right kanji with the wrong kana."
            },
            {
              "type": "scenario",
              "situation": "Tanaka-san asks Rina: 「その資料{しりょう}、ちょっと貸{か}してくれる？」",
              "question": "Who will hold the document after this, and which verb would Rina use to describe it later?",
              "answer": "Tanaka-san will hold it. Rina lent it: 田中{たなか}さんに資料{しりょう}を貸{か}しました. Tanaka-san would say: リナさんに借{か}りました."
            }
          ],
          "keyTerms": [
            {
              "term": "始{はじ}まる / 始{はじ}める",
              "def": "(something) begins / begin (something) — 授業{じゅぎょう}が始{はじ}まります。"
            },
            {
              "term": "終{お}わる",
              "def": "end, finish — 仕事{しごと}が終{お}わりました。"
            },
            {
              "term": "借{か}りる",
              "def": "borrow — 友{とも}だちに辞書{じしょ}を借{か}ります。"
            },
            {
              "term": "貸{か}す",
              "def": "lend — 友{とも}だちにペンを貸{か}します。"
            },
            {
              "term": "送{おく}る",
              "def": "send; see someone off — メールを送{おく}ります。"
            },
            {
              "term": "着{つ}く",
              "def": "arrive — 駅{えき}に着{つ}きました。"
            },
            {
              "term": "乗{の}り換{か}える",
              "def": "change trains — 新宿{しんじゅく}で乗{の}り換{か}えます。"
            },
            {
              "term": "働{はたら}く",
              "def": "work — 東京{とうきょう}の会社{かいしゃ}で働{はたら}いています。"
            },
            {
              "term": "気持{きも}ち",
              "def": "feeling — 気持{きも}ちがいいです。"
            }
          ],
          "examTips": [
            "借りる / 貸す and 着る / 着く are classic traps in both reading and context questions.",
            "Check okurigana in every 表記 option before choosing."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "EDRDG: KANJIDIC project (kanji readings data)",
              "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project"
            }
          ]
        },
        {
          "id": "1.1.5",
          "skill": "Read and write N4 adjective kanji and choose between same-sound kanji.",
          "title": "Kanji: describing words",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Adjective kanji usually come in **opposite pairs**: 重{おも}い / 軽{かる}い, 広{ひろ}い / 狭{せま}い. Learn them together and you halve the work. This lesson also covers words that sound the same but take different kanji, a favourite 表記 trap."
            },
            {
              "type": "table",
              "headers": [
                "Kanji",
                "On",
                "Kun",
                "Meaning",
                "Our example words"
              ],
              "rows": [
                [
                  "重",
                  "ジュウ",
                  "おも(い)",
                  "heavy",
                  "重{おも}い, 体重{たいじゅう}"
                ],
                [
                  "軽",
                  "ケイ",
                  "かる(い)",
                  "light",
                  "軽{かる}い"
                ],
                [
                  "暑",
                  "ショ",
                  "あつ(い)",
                  "hot (weather)",
                  "暑{あつ}い"
                ],
                [
                  "寒",
                  "カン",
                  "さむ(い)",
                  "cold (weather)",
                  "寒{さむ}い"
                ],
                [
                  "強",
                  "キョウ",
                  "つよ(い)",
                  "strong",
                  "強{つよ}い, 勉強{べんきょう}"
                ],
                [
                  "弱",
                  "ジャク",
                  "よわ(い)",
                  "weak",
                  "弱{よわ}い"
                ],
                [
                  "広",
                  "コウ",
                  "ひろ(い)",
                  "wide",
                  "広{ひろ}い, 広告{こうこく}"
                ],
                [
                  "低",
                  "テイ",
                  "ひく(い)",
                  "low",
                  "低{ひく}い"
                ],
                [
                  "短",
                  "タン",
                  "みじか(い)",
                  "short",
                  "短{みじか}い"
                ],
                [
                  "明",
                  "メイ",
                  "あか(るい)",
                  "bright",
                  "明{あか}るい, 説明{せつめい}"
                ],
                [
                  "暗",
                  "アン",
                  "くら(い)",
                  "dark",
                  "暗{くら}い"
                ],
                [
                  "悪",
                  "アク",
                  "わる(い)",
                  "bad",
                  "悪{わる}い"
                ],
                [
                  "便",
                  "ベン・ビン",
                  "たよ(り)",
                  "convenience; mail",
                  "便利{べんり}, 不便{ふべん}"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "この部屋{へや}は広{ひろ}くて明{あか}るいですね。",
              "en": "This room is spacious and bright, isn't it?"
            },
            {
              "type": "ex",
              "ja": "今日{きょう}は風{かぜ}が強{つよ}くて、とても寒{さむ}いです。",
              "en": "The wind is strong today and it is very cold."
            },
            {
              "type": "ex",
              "ja": "新{あたら}しいパソコンは軽{かる}くて便利{べんり}です。",
              "en": "The new computer is light and convenient."
            },
            {
              "type": "ex",
              "ja": "駅{えき}から遠{とお}いので、少{すこ}し不便{ふべん}です。",
              "en": "It is far from the station, so it is a little inconvenient."
            },
            {
              "type": "h",
              "text": "Same sound, different kanji: あつい"
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Meaning",
                "Our example"
              ],
              "rows": [
                [
                  "暑い",
                  "hot weather, hot room",
                  "今日{きょう}は暑{あつ}いですね。"
                ],
                [
                  "熱い",
                  "hot to the touch (things, drinks)",
                  "このコーヒーは熱{あつ}いです。"
                ],
                [
                  "厚い",
                  "thick (books, clothes)",
                  "厚{あつ}い本{ほん}を読{よ}みました。"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "When a 表記 item asks for あつい, さむい or つめたい, ask: is it the weather or a thing you touch? 暑い / 寒い are for the air around you; 熱い / 冷たい are for things."
            },
            {
              "type": "scenario",
              "situation": "Kimura-san hands Rina a cup and says: 「気{き}をつけて。まだあついよ。」",
              "question": "Which kanji fits あつい here?",
              "answer": "熱{あつ}い, because it is a drink you touch. 暑{あつ}い would be for the weather or the room."
            }
          ],
          "keyTerms": [
            {
              "term": "重{おも}い / 軽{かる}い",
              "def": "heavy / light — この荷物{にもつ}は重{おも}いです。"
            },
            {
              "term": "広{ひろ}い / 狭{せま}い",
              "def": "spacious / cramped — 広{ひろ}い部屋{へや}"
            },
            {
              "term": "明{あか}るい / 暗{くら}い",
              "def": "bright / dark — 明{あか}るい人{ひと} also means a cheerful person."
            },
            {
              "term": "便利{べんり} / 不便{ふべん}",
              "def": "convenient / inconvenient (な-adj.) — 便利{べんり}な場所{ばしょ}"
            },
            {
              "term": "暑{あつ}い / 熱{あつ}い",
              "def": "hot weather / hot thing — 熱{あつ}いお茶{ちゃ}"
            },
            {
              "term": "強{つよ}い / 弱{よわ}い",
              "def": "strong / weak — 風{かぜ}が強{つよ}い"
            },
            {
              "term": "短{みじか}い",
              "def": "short (length, time) — 髪{かみ}を短{みじか}く切{き}りました。"
            },
            {
              "term": "説明{せつめい}",
              "def": "explanation — 説明{せつめい}がわかりやすいです。"
            }
          ],
          "examTips": [
            "Learn adjectives in opposite pairs; context questions often hinge on choosing the opposite.",
            "あつい / さむい / つめたい: weather vs things decides the kanji."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "EDRDG: KANJIDIC project (kanji readings data)",
              "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project"
            }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Use everyday vocabulary by theme",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Use N4 vocabulary for work, meetings and the office.",
          "title": "Words: work and the office",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Rina's first weeks at Sakura Systems are full of new words. Most of them are **する-nouns**: a noun that becomes a verb with する (準備{じゅんび} → 準備{じゅんび}する). Learn which particle each one takes and you can use it at once."
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Reading",
                "Meaning",
                "Our example phrase"
              ],
              "rows": [
                [
                  "会議",
                  "かいぎ",
                  "meeting",
                  "会議{かいぎ}に出{で}る"
                ],
                [
                  "資料",
                  "しりょう",
                  "documents, materials",
                  "資料{しりょう}をコピーする"
                ],
                [
                  "準備",
                  "じゅんび",
                  "preparation",
                  "会議{かいぎ}の準備{じゅんび}をする"
                ],
                [
                  "予定",
                  "よてい",
                  "plan, schedule",
                  "来週{らいしゅう}の予定{よてい}"
                ],
                [
                  "連絡",
                  "れんらく",
                  "contact, message",
                  "田中{たなか}さんに連絡{れんらく}する"
                ],
                [
                  "説明",
                  "せつめい",
                  "explanation",
                  "使{つか}い方{かた}を説明{せつめい}する"
                ],
                [
                  "相談",
                  "そうだん",
                  "consultation, advice",
                  "先輩{せんぱい}に相談{そうだん}する"
                ],
                [
                  "残業",
                  "ざんぎょう",
                  "overtime",
                  "今日{きょう}は残業{ざんぎょう}がある"
                ],
                [
                  "出張",
                  "しゅっちょう",
                  "business trip",
                  "大阪{おおさか}へ出張{しゅっちょう}する"
                ],
                [
                  "受付",
                  "うけつけ",
                  "reception desk",
                  "受付{うけつけ}で名前{なまえ}を書{か}く"
                ],
                [
                  "社長",
                  "しゃちょう",
                  "company president",
                  "社長{しゃちょう}に会{あ}う"
                ],
                [
                  "給料",
                  "きゅうりょう",
                  "salary",
                  "給料{きゅうりょう}が上{あ}がる"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "田中{たなか}さんに会議{かいぎ}の資料{しりょう}をメールで送{おく}りました。",
              "en": "I emailed the meeting documents to Tanaka-san."
            },
            {
              "type": "ex",
              "ja": "明日{あした}から二日間{ふつかかん}、大阪{おおさか}へ出張{しゅっちょう}します。",
              "en": "From tomorrow I am going on a two-day business trip to Osaka."
            },
            {
              "type": "ex",
              "ja": "わからないことがあったら、いつでも相談{そうだん}してくださいね。",
              "en": "If there is anything you don't understand, feel free to ask me any time.",
              "note": "Tanaka-san to Rina on her first day."
            },
            {
              "type": "ex",
              "ja": "電車{でんしゃ}が遅{おく}れて会社{かいしゃ}に間{ま}に合{あ}わないときは、必{かなら}ず連絡{れんらく}してください。",
              "en": "When your train is late and you can't get to the office on time, be sure to let us know."
            },
            {
              "type": "h",
              "text": "Useful office verbs"
            },
            {
              "type": "ul",
              "items": [
                "**間{ま}に合{あ}う**: be in time (会議{かいぎ}に間{ま}に合{あ}う).",
                "**休{やす}みを取{と}る**: take a day off.",
                "**手伝{てつだ}う**: help with a task (準備{じゅんび}を手伝{てつだ}う).",
                "**調{しら}べる**: look up, check (ネットで調{しら}べる)."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "文脈規定 (choose the word for the blank) often puts two する-nouns side by side: 連絡 vs 相談, 準備 vs 予定. Read the whole sentence: 相談 needs a problem or question; 連絡 is just passing on information."
            },
            {
              "type": "scenario",
              "situation": "Rina will be 15 minutes late because of a train delay. Kimura-san tells her: 「遅{おく}れるときは、田中{たなか}さんに（　　）してね。」",
              "question": "Which word fits: 相談{そうだん}, 連絡{れんらく} or 準備{じゅんび}?",
              "answer": "連絡{れんらく}: she just needs to tell Tanaka-san. 相談{そうだん} would mean asking for advice, which is not the point."
            }
          ],
          "keyTerms": [
            {
              "term": "会議{かいぎ}",
              "def": "meeting — 三時{さんじ}から会議{かいぎ}があります。"
            },
            {
              "term": "資料{しりょう}",
              "def": "documents, materials — 資料{しりょう}を準備{じゅんび}します。"
            },
            {
              "term": "準備{じゅんび}",
              "def": "preparation — 旅行{りょこう}の準備{じゅんび}をします。"
            },
            {
              "term": "予定{よてい}",
              "def": "plan, schedule — 週末{しゅうまつ}の予定{よてい}は？"
            },
            {
              "term": "連絡{れんらく}",
              "def": "contact, getting in touch — あとで連絡{れんらく}します。"
            },
            {
              "term": "相談{そうだん}",
              "def": "consultation, asking advice — 先生{せんせい}に相談{そうだん}します。"
            },
            {
              "term": "出張{しゅっちょう}",
              "def": "business trip — 来週{らいしゅう}、出張{しゅっちょう}します。"
            },
            {
              "term": "残業{ざんぎょう}",
              "def": "overtime — 毎日{まいにち}残業{ざんぎょう}しています。"
            },
            {
              "term": "間{ま}に合{あ}う",
              "def": "be in time — 急{いそ}げば間{ま}に合{あ}います。"
            }
          ],
          "examTips": [
            "Know the particle each する-noun takes: 〜に連絡する, 〜に相談する, 〜の準備をする.",
            "Office vocabulary dominates N4 listening task questions (what will the man do next?)."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "EDRDG: JMdict dictionary project",
              "url": "https://www.edrdg.org/jmdict/j_jmdict.html"
            }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Use N4 vocabulary for home life, chores and health.",
          "title": "Words: home, chores and health",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "At the share house Hara-san keeps the rules simple, but every rule has its own vocabulary: rubbish days, laundry, cleaning. And when someone catches a cold, the health words appear. These words are typical of N4 notices and dialogues."
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Reading",
                "Meaning",
                "Our example phrase"
              ],
              "rows": [
                [
                  "引っ越し",
                  "ひっこし",
                  "moving house",
                  "来月{らいげつ}引{ひ}っ越{こ}しする"
                ],
                [
                  "生活",
                  "せいかつ",
                  "daily life",
                  "日本{にほん}の生活{せいかつ}に慣{な}れる"
                ],
                [
                  "洗濯",
                  "せんたく",
                  "laundry",
                  "洗濯{せんたく}をする"
                ],
                [
                  "掃除",
                  "そうじ",
                  "cleaning",
                  "部屋{へや}を掃除{そうじ}する"
                ],
                [
                  "片付ける",
                  "かたづける",
                  "tidy up",
                  "机{つくえ}の上{うえ}を片付{かたづ}ける"
                ],
                [
                  "熱",
                  "ねつ",
                  "fever",
                  "熱{ねつ}がある / 熱{ねつ}が出{で}る"
                ],
                [
                  "薬",
                  "くすり",
                  "medicine",
                  "薬{くすり}を飲{の}む"
                ],
                [
                  "けが",
                  "けが",
                  "injury",
                  "足{あし}にけがをする"
                ],
                [
                  "具合",
                  "ぐあい",
                  "condition (health, machine)",
                  "具合{ぐあい}が悪{わる}い"
                ],
                [
                  "入院",
                  "にゅういん",
                  "hospital stay",
                  "一週間{いっしゅうかん}入院{にゅういん}する"
                ],
                [
                  "注意",
                  "ちゅうい",
                  "care, warning",
                  "火{ひ}に注意{ちゅうい}する"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "燃{も}えるごみは火曜日{かようび}と金曜日{きんようび}の朝{あさ}に出{だ}してください。",
              "en": "Please put burnable rubbish out on Tuesday and Friday mornings.",
              "note": "A line from Hara-san's house rules."
            },
            {
              "type": "ex",
              "ja": "熱{ねつ}があるので、今日{きょう}は会社{かいしゃ}を休{やす}みます。",
              "en": "I have a fever, so I'm taking today off work."
            },
            {
              "type": "ex",
              "ja": "マイさん、具合{ぐあい}はどう？薬{くすり}は飲{の}んだ？",
              "en": "Mai, how are you feeling? Did you take your medicine?"
            },
            {
              "type": "ex",
              "ja": "日本{にほん}の生活{せいかつ}にもう慣{な}れましたか。",
              "en": "Have you got used to life in Japan yet?"
            },
            {
              "type": "h",
              "text": "Collocations to learn as one chunk"
            },
            {
              "type": "ul",
              "items": [
                "**薬{くすり}を飲{の}む**: take medicine (not 食{た}べる).",
                "**風邪{かぜ}をひく**: catch a cold.",
                "**熱{ねつ}が出{で}る / 熱{ねつ}がある**: get / have a fever.",
                "**けがをする**: get hurt.",
                "**ごみを出{だ}す**: put out the rubbish."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "用法 questions test collocations: a sentence like 薬を食べました or 風邪をもらいました is the wrong use. When you meet a new noun, learn the verb that goes with it."
            },
            {
              "type": "scenario",
              "situation": "Rina sees a sign in the kitchen: 「使{つか}ったお皿{さら}はすぐに洗{あら}って、片付{かたづ}けてください。」",
              "question": "What two things should she do after eating?",
              "answer": "Wash the plates right away (すぐに洗{あら}う) and put them away (片付{かたづ}ける). 片付{かたづ}ける means to tidy or put things back in place."
            }
          ],
          "keyTerms": [
            {
              "term": "引{ひ}っ越{こ}し",
              "def": "moving house — 引{ひ}っ越{こ}しを手伝{てつだ}います。"
            },
            {
              "term": "生活{せいかつ}",
              "def": "daily life — 東京{とうきょう}の生活{せいかつ}は楽{たの}しいです。"
            },
            {
              "term": "洗濯{せんたく}",
              "def": "laundry — 週末{しゅうまつ}に洗濯{せんたく}します。"
            },
            {
              "term": "掃除{そうじ}",
              "def": "cleaning — 毎朝{まいあさ}部屋{へや}を掃除{そうじ}します。"
            },
            {
              "term": "片付{かたづ}ける",
              "def": "tidy up, put away — おもちゃを片付{かたづ}けて。"
            },
            {
              "term": "熱{ねつ}",
              "def": "fever — 熱{ねつ}が三十八度{さんじゅうはちど}あります。"
            },
            {
              "term": "具合{ぐあい}",
              "def": "condition — 体{からだ}の具合{ぐあい}が悪{わる}いです。"
            },
            {
              "term": "慣{な}れる",
              "def": "get used to — 仕事{しごと}に慣{な}れました。"
            },
            {
              "term": "風邪{かぜ}をひく",
              "def": "catch a cold — 風邪{かぜ}をひいてしまいました。"
            }
          ],
          "examTips": [
            "Notices about rubbish, laundry and quiet hours are typical short reading texts at N4.",
            "具合 works for people and machines: パソコンの具合が悪い."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "EDRDG: JMdict dictionary project",
              "url": "https://www.edrdg.org/jmdict/j_jmdict.html"
            }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "Master word skills: verb pairs, counters, paraphrase and usage",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Choose between intransitive and transitive verb pairs (自動詞・他動詞).",
          "title": "Verb pairs: 開く or 開ける?",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "Japanese has many verb **pairs**. The 自動詞 (intransitive) says what happens: ドアが開{あ}く (the door opens). The 他動詞 (transitive) says what someone does to something: ドアを開{あ}ける (someone opens the door). The particle tells you which one you need: **が + 自動詞**, **を + 他動詞**."
            },
            {
              "type": "table",
              "headers": [
                "自動詞 (が…)",
                "他動詞 (を…)",
                "Meaning"
              ],
              "rows": [
                [
                  "開{あ}く",
                  "開{あ}ける",
                  "open"
                ],
                [
                  "閉{し}まる",
                  "閉{し}める",
                  "close"
                ],
                [
                  "始{はじ}まる",
                  "始{はじ}める",
                  "begin"
                ],
                [
                  "止{と}まる",
                  "止{と}める",
                  "stop"
                ],
                [
                  "つく",
                  "つける",
                  "come on / switch on"
                ],
                [
                  "消{き}える",
                  "消{け}す",
                  "go out / switch off, erase"
                ],
                [
                  "入{はい}る",
                  "入{い}れる",
                  "go in / put in"
                ],
                [
                  "出{で}る",
                  "出{だ}す",
                  "come out / take out, submit"
                ],
                [
                  "壊{こわ}れる",
                  "壊{こわ}す",
                  "break"
                ],
                [
                  "落{お}ちる",
                  "落{お}とす",
                  "fall / drop"
                ],
                [
                  "決{き}まる",
                  "決{き}める",
                  "be decided / decide"
                ],
                [
                  "集{あつ}まる",
                  "集{あつ}める",
                  "gather"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "風{かぜ}で窓{まど}が開{あ}きました。",
              "en": "The window opened because of the wind.",
              "note": "No one did it: が + 開く."
            },
            {
              "type": "ex",
              "ja": "木村{きむら}さんが窓{まど}を開{あ}けました。",
              "en": "Kimura-san opened the window.",
              "note": "Someone did it: を + 開ける."
            },
            {
              "type": "ex",
              "ja": "会議室{かいぎしつ}の電気{でんき}がついていますよ。だれかいますか。",
              "en": "The lights in the meeting room are on. Is someone there?"
            },
            {
              "type": "ex",
              "ja": "すみません、コピー機{き}を壊{こわ}してしまいました。",
              "en": "I'm sorry, I've broken the copier.",
              "note": "壊{こわ}す (を) admits you did it; 壊{こわ}れました (が) just reports it is broken."
            },
            {
              "type": "ex",
              "ja": "旅行{りょこう}の日{ひ}が決{き}まったら、教{おし}えてください。",
              "en": "Let me know once the date of the trip has been decided."
            },
            {
              "type": "h",
              "text": "Shapes that help you guess"
            },
            {
              "type": "ul",
              "items": [
                "〜aru (自) / 〜eru (他): 始{はじ}まる / 始{はじ}める, 決{き}まる / 決{き}める, 集{あつ}まる / 集{あつ}める.",
                "〜eru (自) / 〜su (他): 壊{こわ}れる / 壊{こわ}す, 消{き}える / 消{け}す.",
                "〜u (自) / 〜eru (他): 開{あ}く / 開{あ}ける, つく / つける.",
                "These are tendencies, not rules: 入{はい}る / 入{い}れる and 出{で}る / 出{だ}す must be learned."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "In grammar and context questions, look at the particle before the blank first. を before the blank means a 他動詞; が means a 自動詞. Later this links to 〜ている (state after a 自動詞) and 〜てある (state someone prepared, with a 他動詞)."
            },
            {
              "type": "scenario",
              "situation": "Rina arrives first at the office. The door is already unlocked and open. She tells Tanaka-san on chat.",
              "question": "Should she write ドアが開{あ}いていました or ドアを開{あ}けていました?",
              "answer": "ドアが開{あ}いていました. She is describing a state she found, with no actor. ドアを開{あ}けていました would mean someone was in the act of opening it."
            }
          ],
          "keyTerms": [
            {
              "term": "自動詞{じどうし}",
              "def": "intransitive verb: something happens (が) — ドアが開{あ}く"
            },
            {
              "term": "他動詞{たどうし}",
              "def": "transitive verb: someone acts on something (を) — ドアを開{あ}ける"
            },
            {
              "term": "始{はじ}まる / 始{はじ}める",
              "def": "begin — 会議{かいぎ}が始{はじ}まる / 会議{かいぎ}を始{はじ}める"
            },
            {
              "term": "消{き}える / 消{け}す",
              "def": "go out / switch off — 電気{でんき}を消{け}してください。"
            },
            {
              "term": "壊{こわ}れる / 壊{こわ}す",
              "def": "break — パソコンが壊{こわ}れた。"
            },
            {
              "term": "落{お}ちる / 落{お}とす",
              "def": "fall / drop — 財布{さいふ}を落{お}としました。"
            },
            {
              "term": "決{き}まる / 決{き}める",
              "def": "be decided / decide — 日{ひ}にちが決{き}まりました。"
            },
            {
              "term": "集{あつ}まる / 集{あつ}める",
              "def": "gather — 駅{えき}の前{まえ}に集{あつ}まってください。"
            }
          ],
          "examTips": [
            "Particle first: が → 自動詞, を → 他動詞.",
            "A 他動詞 + てしまいました often signals an apology (財布を落としてしまいました)."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "EDRDG: JMdict dictionary project",
              "url": "https://www.edrdg.org/jmdict/j_jmdict.html"
            }
          ]
        },
        {
          "id": "1.3.2",
          "skill": "Count with the right counter and sound change, and use common N4 adverbs.",
          "title": "Counters and adverbs",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "Counters attach to numbers and change sound with 1, 3, 6, 8 and 10. Adverbs, on the other hand, change the feeling of the whole sentence, and some of them **require** a negative ending. Both are small words that decide many vocabulary questions."
            },
            {
              "type": "table",
              "headers": [
                "Counter",
                "Used for",
                "1",
                "3",
                "6 / 8 / 10"
              ],
              "rows": [
                [
                  "〜本",
                  "long thin things (pens, bottles)",
                  "いっぽん",
                  "さんぼん",
                  "ろっぽん / はっぽん / じゅっぽん"
                ],
                [
                  "〜杯",
                  "cups, glasses",
                  "いっぱい",
                  "さんばい",
                  "ろっぱい / はっぱい / じゅっぱい"
                ],
                [
                  "〜匹",
                  "small animals",
                  "いっぴき",
                  "さんびき",
                  "ろっぴき / はっぴき / じゅっぴき"
                ],
                [
                  "〜階",
                  "floors",
                  "いっかい",
                  "さんがい",
                  "ろっかい / はっかい / じゅっかい"
                ],
                [
                  "〜回",
                  "times (occasions)",
                  "いっかい",
                  "さんかい",
                  "ろっかい / はっかい / じゅっかい"
                ],
                [
                  "〜冊",
                  "books",
                  "いっさつ",
                  "さんさつ",
                  "ろくさつ / はっさつ / じゅっさつ"
                ],
                [
                  "〜枚",
                  "flat things (paper, shirts)",
                  "いちまい",
                  "さんまい",
                  "ろくまい / はちまい / じゅうまい"
                ],
                [
                  "〜台",
                  "machines, cars",
                  "いちだい",
                  "さんだい",
                  "ろくだい / はちだい / じゅうだい"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "コーヒーを一日{いちにち}に三杯{さんばい}も飲{の}みます。",
              "en": "I drink as many as three cups of coffee a day.",
              "note": "も after a number = 'as many as'."
            },
            {
              "type": "ex",
              "ja": "会議室{かいぎしつ}は三階{さんがい}です。エレベーターを使{つか}ってください。",
              "en": "The meeting room is on the third floor. Please use the lift."
            },
            {
              "type": "ex",
              "ja": "原{はら}さんの家{いえ}には猫{ねこ}が二匹{にひき}います。",
              "en": "There are two cats at Hara-san's house."
            },
            {
              "type": "ex",
              "ja": "この問題{もんだい}はなかなか難{むずか}しくて、ちっともわかりません。",
              "en": "This problem is quite hard, and I don't understand it at all."
            },
            {
              "type": "ex",
              "ja": "京都{きょうと}に来{き}たら、ぜひ連絡{れんらく}してくださいね。",
              "en": "If you come to Kyoto, please be sure to get in touch."
            },
            {
              "type": "h",
              "text": "Adverbs that decide the ending"
            },
            {
              "type": "table",
              "headers": [
                "Adverb",
                "Meaning",
                "Ending it needs"
              ],
              "rows": [
                [
                  "ちっとも / ぜんぜん",
                  "not at all",
                  "〜ない"
                ],
                [
                  "なかなか",
                  "not easily (with 〜ない); quite (with adj.)",
                  "〜ない or an adjective"
                ],
                [
                  "必{かなら}ず",
                  "without fail",
                  "positive: 必{かなら}ず来{き}てください"
                ],
                [
                  "きっと",
                  "surely (speaker's belief)",
                  "〜でしょう / 〜と思{おも}う"
                ],
                [
                  "ぜひ",
                  "by all means",
                  "〜てください / 〜たい"
                ],
                [
                  "たしか",
                  "if I remember right",
                  "a fact you are not sure of"
                ],
                [
                  "そろそろ",
                  "it's about time",
                  "〜ます / 〜ましょう"
                ],
                [
                  "ずいぶん",
                  "very, quite (surprise)",
                  "adjective / change"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "If the sentence ends in 〜ない, adverbs like ちっとも and なかなか become likely answers. If it ends in 〜てください or 〜たい, think ぜひ. The ending of the sentence is your best clue in adverb blanks."
            },
            {
              "type": "scenario",
              "situation": "Mai says: 「このパズル、（　　）できない…。」",
              "question": "Which fits: ぜひ, なかなか, きっと?",
              "answer": "なかなか: with a negative it means 'I just can't manage it'. ぜひ needs a wish or request, and きっと needs a belief (〜でしょう)."
            }
          ],
          "keyTerms": [
            {
              "term": "〜本{ほん}",
              "def": "counter for long thin things: いっぽん, にほん, さんぼん"
            },
            {
              "term": "〜杯{はい}",
              "def": "counter for cups and glasses: いっぱい, さんばい"
            },
            {
              "term": "〜階{かい}",
              "def": "counter for floors: いっかい, にかい, さんがい"
            },
            {
              "term": "〜回{かい}",
              "def": "counter for times: 週{しゅう}に二回{にかい}"
            },
            {
              "term": "ちっとも〜ない",
              "def": "not at all — ちっとも疲{つか}れていません。"
            },
            {
              "term": "なかなか〜ない",
              "def": "not easily — バスがなかなか来{き}ません。"
            },
            {
              "term": "必{かなら}ず",
              "def": "without fail — 必{かなら}ず宿題{しゅくだい}を出{だ}してください。"
            },
            {
              "term": "ぜひ",
              "def": "by all means — ぜひ来{き}てください。"
            },
            {
              "term": "そろそろ",
              "def": "it's about time — そろそろ帰{かえ}りましょう。"
            }
          ],
          "examTips": [
            "Counter readings with 3 (さんぼん, さんがい) and 1/6/8/10 (small っ) appear in reading questions and listening numbers.",
            "Check the sentence ending before choosing an adverb."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "EDRDG: JMdict dictionary project",
              "url": "https://www.edrdg.org/jmdict/j_jmdict.html"
            }
          ]
        },
        {
          "id": "1.3.3",
          "skill": "Answer paraphrase (言い換え類義) and usage (用法) questions.",
          "title": "Paraphrase and usage questions",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "Two question types test whether you really know a word. **言い換え類義** gives a sentence and asks which option means almost the same. **用法** gives one word and four sentences; only one uses the word naturally. Both reward knowing meaning **and** the words that go with it."
            },
            {
              "type": "h",
              "text": "Common paraphrase pairs"
            },
            {
              "type": "table",
              "headers": [
                "Sentence with…",
                "≈ means about the same as…"
              ],
              "rows": [
                [
                  "部屋{へや}を掃除{そうじ}しました",
                  "部屋{へや}をきれいにしました"
                ],
                [
                  "原{はら}さんは留守{るす}です",
                  "原{はら}さんは家{いえ}にいません"
                ],
                [
                  "けさ寝坊{ねぼう}しました",
                  "けさ遅{おそ}く起{お}きました"
                ],
                [
                  "この道{みち}は危{あぶ}ないです",
                  "この道{みち}は気{き}をつけたほうがいいです"
                ],
                [
                  "試験{しけん}に受{う}かりました",
                  "試験{しけん}に合格{ごうかく}しました"
                ],
                [
                  "駅{えき}まで送{おく}ります",
                  "駅{えき}までいっしょに行{い}きます"
                ],
                [
                  "もう少{すこ}し小{ちい}さい声{こえ}で話{はな}してください",
                  "もう少{すこ}し静{しず}かに話{はな}してください"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "原{はら}さんは今{いま}、留守{るす}です。",
              "en": "Hara-san is out right now (not at home).",
              "note": "留守{るす} = away from home; 留守番{るすばん} = looking after the house."
            },
            {
              "type": "ex",
              "ja": "けさは寝坊{ねぼう}して、朝{あさ}ご飯{はん}を食{た}べる時間{じかん}がありませんでした。",
              "en": "I overslept this morning and had no time for breakfast."
            },
            {
              "type": "ex",
              "ja": "マイさんは大学{だいがく}の試験{しけん}に合格{ごうかく}しました。",
              "en": "Mai passed her university exam."
            },
            {
              "type": "h",
              "text": "How to solve a usage question"
            },
            {
              "type": "ol",
              "items": [
                "Say the meaning of the word in English first (e.g. 届{とど}ける = deliver something to a person or place).",
                "For each sentence, ask: does the meaning fit, and does the particle or partner word fit?",
                "Reject sentences where another word would be more natural (e.g. 届ける used for 'send an email' → 送{おく}る is natural).",
                "The right sentence often looks plain; the wrong ones often look clever."
              ]
            },
            {
              "type": "ex",
              "ja": "駅{えき}で拾{ひろ}った財布{さいふ}を交番{こうばん}に届{とど}けました。",
              "en": "I took the wallet I found at the station to the police box.",
              "note": "Natural use of 届{とど}ける."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Common trap",
              "text": "In 言い換え, an option can use words from the original sentence but change the meaning (e.g. 留守です → 家にいます). Options that reuse words are often traps; options that rephrase are often right."
            },
            {
              "type": "scenario",
              "situation": "Usage question for 「さす」: (a) 雨{あめ}なので、かさをさしました。 (b) 帽子{ぼうし}をさしました。 (c) 写真{しゃしん}をさしました。 (d) 電話{でんわ}をさしました。",
              "question": "Which is correct?",
              "answer": "(a). You かさをさす (open an umbrella). Hats are かぶる, photos are 撮{と}る, phone calls are かける."
            }
          ],
          "keyTerms": [
            {
              "term": "留守{るす}",
              "def": "being away from home — 両親{りょうしん}は留守{るす}です。"
            },
            {
              "term": "寝坊{ねぼう}する",
              "def": "oversleep — 寝坊{ねぼう}して遅刻{ちこく}しました。"
            },
            {
              "term": "合格{ごうかく}する",
              "def": "pass (an exam) — 試験{しけん}に合格{ごうかく}しました。"
            },
            {
              "term": "届{とど}ける",
              "def": "deliver, take to — 荷物{にもつ}を届{とど}けます。"
            },
            {
              "term": "危{あぶ}ない",
              "def": "dangerous — 危{あぶ}ないですから、走{はし}らないで。"
            },
            {
              "term": "かさをさす",
              "def": "put up an umbrella — 雨{あめ}なので、かさをさします。"
            },
            {
              "term": "帽子{ぼうし}をかぶる",
              "def": "wear a hat — 帽子{ぼうし}をかぶって出{で}かけます。"
            },
            {
              "term": "遅刻{ちこく}する",
              "def": "be late — 会議{かいぎ}に遅刻{ちこく}しました。"
            }
          ],
          "examTips": [
            "言い換え: translate the underlined part into English, then find the option with the same English.",
            "用法: check the partner words (particle, object, verb) in every sentence, not only the meaning."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "JLPT: official sample questions (try them on the official site)",
              "url": "https://www.jlpt.jp/e/samples/forlearners.html"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q1",
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "How is the bold word read? 私{わたし}には**兄弟**がいません。",
      "options": [
        "きょうだい",
        "きょだい",
        "けいてい",
        "きょうてい"
      ],
      "answer": [
        0
      ],
      "explanation": "兄弟 is きょうだい with a long vowel (きょう). きょだい drops the long vowel and means 'huge' (巨大); けいてい and きょうてい use the wrong on-readings for this word."
    },
    {
      "id": "d1-q2",
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "easy",
      "question": "How is the bold word read? **今朝**は雨{あめ}が降{ふ}っていました。",
      "options": [
        "こんあさ",
        "けさ",
        "いまあさ",
        "きょうあさ"
      ],
      "answer": [
        1
      ],
      "explanation": "今朝 has a special reading: けさ (this morning). こんあさ follows the single-kanji readings and looks logical, which is exactly why it is the trap."
    },
    {
      "id": "d1-q3",
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "easy",
      "question": "How is the bold word read? 駅{えき}で**地図**をもらいました。",
      "options": [
        "ちと",
        "じず",
        "ちず",
        "ちづ"
      ],
      "answer": [
        2
      ],
      "explanation": "地図 is ちず: 図 reads ズ here. ちと mixes in the ト of 図書館 (としょかん); じず and ちづ change the voicing."
    },
    {
      "id": "d1-q4",
      "skill": "1.1.5",
      "type": "single",
      "difficulty": "medium",
      "question": "Which kanji is right for the bold word? 今日{きょう}は**あつい**ですね。三十五度{さんじゅうごど}もありますよ。",
      "options": [
        "熱い",
        "厚い",
        "暑い",
        "圧い"
      ],
      "answer": [
        2
      ],
      "explanation": "The sentence is about the weather (35 degrees), so 暑い. 熱い is for things you touch, such as tea; 厚い means thick. 圧い is not a word."
    },
    {
      "id": "d1-q5",
      "skill": "1.1.4",
      "type": "single",
      "difficulty": "medium",
      "question": "Which spelling is right for the bold word? 会議{かいぎ}は十時{じゅうじ}に**はじまります**。",
      "options": [
        "始まります",
        "初まります",
        "始じまります",
        "治まります"
      ],
      "answer": [
        0
      ],
      "explanation": "The verb 'begin' is 始まる. 初 means 'first' (初めて), 始じまります has extra okurigana, and 治まる means 'calm down'."
    },
    {
      "id": "d1-q6",
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "easy",
      "question": "Which kanji is right for the bold word? 毎日{まいにち}**としょかん**で勉強{べんきょう}しています。",
      "options": [
        "図書館",
        "図書間",
        "図書官",
        "地書館"
      ],
      "answer": [
        0
      ],
      "explanation": "A library is a public building, so the last kanji is 館. 間 means interval and 官 means official; 地 is the ち of 地図, not と."
    },
    {
      "id": "d1-q7",
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Which kanji is right for the bold word? 私{わたし}の**かぞく**は四人{よにん}です。",
      "options": [
        "家旅",
        "家続",
        "宿族",
        "家族"
      ],
      "answer": [
        3
      ],
      "explanation": "Family is 家族: 家 (house) + 族 (family group). 旅 (journey) looks similar to 族 and is the visual trap."
    },
    {
      "id": "d1-q8",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the word for the blank. 電車{でんしゃ}が遅{おく}れたので、会議{かいぎ}に（　　）。",
      "options": [
        "連絡しませんでした",
        "準備しませんでした",
        "相談しませんでした",
        "間に合いませんでした"
      ],
      "answer": [
        3
      ],
      "explanation": "The train was late, so the natural result is 'I wasn't in time' (間に合いませんでした). The other verbs are office words but do not follow from a late train."
    },
    {
      "id": "d1-q9",
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the word for the blank. 寒{さむ}いので、窓{まど}を（　　）ください。",
      "options": [
        "閉まって",
        "消えて",
        "開いて",
        "閉めて"
      ],
      "answer": [
        3
      ],
      "explanation": "を before the blank needs a transitive verb, and cold weather means closing: 閉めてください. 閉まる is intransitive (が), 開く means open, and 消える is for lights."
    },
    {
      "id": "d1-q10",
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the word for the blank. 雨{あめ}の日{ひ}は、バスが（　　）来{き}ません。",
      "options": [
        "ぜひ",
        "きっと",
        "なかなか",
        "必ず"
      ],
      "answer": [
        2
      ],
      "explanation": "With a negative ending, なかなか means 'it just doesn't come'. ぜひ needs a wish or request, きっと a belief, and 必ず a positive certainty."
    },
    {
      "id": "d1-q11",
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "easy",
      "question": "How is the bold part read? コンビニでジュースを**3本**買{か}いました。",
      "options": [
        "さんぼん",
        "さんほん",
        "さんぽん",
        "みほん"
      ],
      "answer": [
        0
      ],
      "explanation": "After 3, 本 becomes ぼん: さんぼん. ぽん is used after 1, 6, 8 and 10 (いっぽん, ろっぽん…)."
    },
    {
      "id": "d1-q12",
      "skill": "1.3.3",
      "type": "single",
      "difficulty": "medium",
      "question": "Which sentence means almost the same? 原{はら}さんは今{いま}、**留守**です。",
      "options": [
        "原{はら}さんは今{いま}、寝{ね}ています。",
        "原{はら}さんは今{いま}、家{いえ}にいません。",
        "原{はら}さんは今{いま}、忙{いそが}しいです。",
        "原{はら}さんは今{いま}、家{いえ}にいます。"
      ],
      "answer": [
        1
      ],
      "explanation": "留守 means being away from home, so 家にいません. 家にいます is the exact opposite and reuses words from the topic, the typical trap."
    },
    {
      "id": "d1-q13",
      "skill": "1.3.3",
      "type": "single",
      "difficulty": "medium",
      "question": "Which sentence means almost the same? けさ**寝坊しました**。",
      "options": [
        "けさ遅{おそ}く寝{ね}ました。",
        "けさ遅{おそ}く起{お}きました。",
        "けさ早{はや}く起{お}きました。",
        "けさよく寝{ね}ました。"
      ],
      "answer": [
        1
      ],
      "explanation": "寝坊する is to oversleep, that is, to get up late (遅く起きる). 遅く寝ました is about going to bed late, which shares the kanji 寝 but not the meaning."
    },
    {
      "id": "d1-q14",
      "skill": "1.3.3",
      "type": "single",
      "difficulty": "hard",
      "question": "Which sentence uses **届ける** correctly?",
      "options": [
        "友{とも}だちにメールを届{とど}けました。",
        "忘{わす}れ物{もの}を受付{うけつけ}に届{とど}けました。",
        "毎朝{まいあさ}、駅{えき}まで歩{ある}いて届{とど}けます。",
        "来年{らいねん}、大学{だいがく}を届{とど}けたいです。"
      ],
      "answer": [
        1
      ],
      "explanation": "届ける means taking a thing to a person or place: lost property to reception. For email the natural verb is 送る; walking to the station is 行く; finishing university is 卒業する."
    },
    {
      "id": "d1-q15",
      "skill": "1.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Which sentence is natural?",
      "options": [
        "風邪{かぜ}なので、薬{くすり}を食{た}べました。",
        "風邪{かぜ}なので、熱{ねつ}をしました。",
        "風邪{かぜ}なので、薬{くすり}を飲{の}みました。",
        "風邪{かぜ}なので、けがを飲{の}みました。"
      ],
      "answer": [
        2
      ],
      "explanation": "Medicine is 飲む in Japanese, even tablets. A fever is 熱が出る / 熱がある, and けが goes with する. These collocations are what 用法 questions test."
    },
    {
      "id": "d1-q16",
      "skill": "1.3.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "Which TWO sentences use the verb pair correctly?",
      "options": [
        "会議{かいぎ}が始{はじ}まりました。",
        "財布{さいふ}が落{お}としました。",
        "窓{まど}を閉{し}まりました。",
        "電気{でんき}が消{き}えました。",
        "パソコンを壊{こわ}れました。"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "が goes with the intransitive verb: 会議が始まる, 電気が消える. 財布が落とした needs 落ちた; 窓を閉まった needs 閉めた; パソコンを壊れた needs 壊した (or パソコンが壊れた)."
    },
    {
      "id": "d1-q17",
      "skill": "1.1.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "Which TWO words have a special reading that cannot be built from the single kanji?",
      "options": [
        "先週",
        "今年",
        "毎朝",
        "二十日",
        "夕方"
      ],
      "answer": [
        1,
        3
      ],
      "explanation": "今年 is ことし and 二十日 is はつか: both special readings. 先週 (せんしゅう), 毎朝 (まいあさ) and 夕方 (ゆうがた) are built from normal readings."
    }
  ]
};
