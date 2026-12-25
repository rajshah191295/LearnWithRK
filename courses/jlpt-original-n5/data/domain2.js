/* JLPT Original N5 · Domain 2: Grammar (文法). Original Learn With RK writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Grammar (文法)",
  "weight": 30,
  "summary": "Grammar shares a 40-minute paper with reading. N5 grammar is the skeleton of every simple sentence: です and だ, the topic marker は and the subject marker が, the core particles, い- and な-adjectives, the polite ます forms of verbs, the て-, ない- and た-forms and the patterns built on them, wishes and invitations, existence and comparison, and the small words that join sentences. The test asks you to pick the right form for a blank, to put four pieces in order (the ★ question) and to fill gaps in a short text. Every pattern here has a form table, its meaning, the pattern it is confused with, and example sentences.",
  "objectives": [
    "Build polite sentences with です/ます and their past and negative forms.",
    "Choose between は and が, and between the particles に, で, を, へ, と, から and まで.",
    "Conjugate い- and な-adjectives in present, past, negative and connecting forms.",
    "Make the て-, ない- and た-forms of all three verb groups and use the patterns built on them.",
    "Express wishes, invitations, permission, prohibition, existence and comparison.",
    "Solve sentence-order (★) and text-grammar questions with a reliable method."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Build basic sentences: copula, particles, adjectives and polite verbs",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "です/だ, は vs が, こそあど",
          "title": "です, は and が, and the こ・そ・あ・ど words",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "The simplest Japanese sentence is **A は B です**: ‘As for A, it is B.’ は marks the **topic** (what we are talking about) and です closes the sentence politely. が marks the **subject** when the information is new, after question words, and in a few fixed patterns. Choosing between them is the first grammar point of N5 and one of the most tested."
            },
            {
              "type": "table",
              "headers": [
                "",
                "Polite",
                "Plain (casual)"
              ],
              "rows": [
                [
                  "is",
                  "学生{がくせい}です",
                  "学生{がくせい}だ"
                ],
                [
                  "is not",
                  "学生{がくせい}じゃありません / ではありません",
                  "学生{がくせい}じゃない"
                ],
                [
                  "was",
                  "学生{がくせい}でした",
                  "学生{がくせい}だった"
                ],
                [
                  "was not",
                  "学生{がくせい}じゃありませんでした",
                  "学生{がくせい}じゃなかった"
                ]
              ]
            },
            {
              "type": "h",
              "text": "は or が?"
            },
            {
              "type": "table",
              "headers": [
                "Use が when…",
                "Example",
                "Use は when…",
                "Example"
              ],
              "rows": [
                [
                  "the subject is a question word",
                  "だれが来{き}ましたか。",
                  "you talk about a known topic",
                  "リナさんはエンジニアです。"
                ],
                [
                  "you answer that question",
                  "田中{たなか}さんが来{き}ました。",
                  "you contrast two things",
                  "肉{にく}は食{た}べますが、魚{さかな}は食{た}べません。"
                ],
                [
                  "with 好{す}き, 上手{じょうず}, 分{わ}かる, ある, いる, ほしい",
                  "わたしは犬{いぬ}が好{す}きです。",
                  "with negatives, to limit",
                  "お酒{さけ}は飲{の}みません。"
                ]
              ]
            },
            {
              "type": "h",
              "text": "こ・そ・あ・ど: this, that, that over there, which"
            },
            {
              "type": "table",
              "headers": [
                "",
                "こ (near me)",
                "そ (near you)",
                "あ (far from both)",
                "ど (question)"
              ],
              "rows": [
                [
                  "thing",
                  "これ",
                  "それ",
                  "あれ",
                  "どれ"
                ],
                [
                  "+ noun",
                  "この本{ほん}",
                  "その本{ほん}",
                  "あの本{ほん}",
                  "どの本{ほん}"
                ],
                [
                  "place",
                  "ここ",
                  "そこ",
                  "あそこ",
                  "どこ"
                ],
                [
                  "direction (polite)",
                  "こちら",
                  "そちら",
                  "あちら",
                  "どちら"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "わたしはリナです。インドから来{き}ました。",
              "en": "I'm Rina. I came from India."
            },
            {
              "type": "ex",
              "ja": "だれが窓{まど}を開{あ}けましたか。…マイさんが開{あ}けました。",
              "en": "Who opened the window? … Mai opened it.",
              "note": "Question word + が, and the answer also takes が."
            },
            {
              "type": "ex",
              "ja": "その傘{かさ}はリナさんのですか。…いいえ、わたしのじゃありません。",
              "en": "Is that umbrella yours, Rina? … No, it isn't mine."
            },
            {
              "type": "ex",
              "ja": "わたしは日本{にほん}の音楽{おんがく}が好{す}きです。",
              "en": "I like Japanese music.",
              "note": "好き takes が for the thing liked."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "If the blank comes **right after a question word** (だれ, 何{なに}, どこ, どれ), the particle is almost always が, never は: 「どれ（が）リナさんのかばんですか。」. And これ/それ/あれ stand alone, while この/その/あの must be followed by a noun."
            },
            {
              "type": "scenario",
              "situation": "At the office, Tanaka-san holds up a mug and asks: 「これはだれのですか。」 It belongs to Kimura-san, who sits far away from both of them.",
              "question": "How could Rina answer, and how would Tanaka-san ask ‘which one is Kimura-san's mug?’",
              "answer": "「それは木村{きむら}さんのです。」 (それ, because the mug is near Tanaka-san, the listener). To ask which: 「どれが木村{きむら}さんのカップですか。」 — どれ is a question word, so it takes が."
            }
          ],
          "keyTerms": [
            {
              "term": "AはBです",
              "def": "A is B (polite) — これは本{ほん}です。"
            },
            {
              "term": "〜じゃありません",
              "def": "is not (polite) — 学生{がくせい}じゃありません。"
            },
            {
              "term": "〜でした",
              "def": "was (polite past) — 昨日{きのう}は雨{あめ}でした。"
            },
            {
              "term": "が (subject)",
              "def": "marks the subject after question words and with 好き/ある/いる/分かる"
            },
            {
              "term": "は (topic / contrast)",
              "def": "marks the topic or a contrast — 肉{にく}は食{た}べません。"
            },
            {
              "term": "これ / それ / あれ / どれ",
              "def": "this one / that one (near you) / that one over there / which one"
            },
            {
              "term": "この / その / あの / どの + noun",
              "def": "this / that / that over there / which + noun"
            },
            {
              "term": "ここ / そこ / あそこ / どこ",
              "def": "here / there / over there / where"
            }
          ],
          "examTips": [
            "Question word + が; the answer to it also takes が.",
            "この/その/あの/どの always need a noun after them."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Core particles に で を へ と も の から まで",
          "title": "The core particles: に, で, を, へ, と, も, の, から, まで",
          "minutes": 16,
          "content": [
            {
              "type": "p",
              "text": "Particles are small words that come **after** a noun and show its job in the sentence. N5 has about a dozen, and the grammar paper tests them more than anything else. The trick is to learn each particle by its **jobs**, then to ask which job the blank needs."
            },
            {
              "type": "table",
              "headers": [
                "Particle",
                "Job",
                "Example"
              ],
              "rows": [
                [
                  "を",
                  "object of an action; also the place you move through or leave",
                  "パンを食{た}べます。· 公園{こうえん}を散歩{さんぽ}します。· 部屋{へや}を出{で}ます。"
                ],
                [
                  "に",
                  "time point; destination; where something exists; the person you give to or meet",
                  "7時{しちじ}に起{お}きます。· 会社{かいしゃ}に行{い}きます。· 机{つくえ}の上{うえ}にあります。· 友{とも}だちに会{あ}います。"
                ],
                [
                  "へ",
                  "direction (read え)",
                  "京都{きょうと}へ行{い}きます。"
                ],
                [
                  "で",
                  "place of an action; means or tool; language",
                  "カフェで話{はな}します。· バスで来{き}ました。· 日本語{にほんご}で書{か}きます。"
                ],
                [
                  "と",
                  "and (complete list); together with",
                  "パンと卵{たまご} · マイさんと映画{えいが}を見{み}ます。"
                ],
                [
                  "や",
                  "and (some examples)",
                  "本{ほん}やノートがあります。"
                ],
                [
                  "も",
                  "also, too (replaces は, が, を)",
                  "わたしも行{い}きます。"
                ],
                [
                  "の",
                  "of, ’s (links two nouns)",
                  "会社{かいしゃ}の人{ひと} · リナさんのパソコン"
                ],
                [
                  "から / まで",
                  "from / until (time and place)",
                  "9時{くじ}から5時{ごじ}まで働{はたら}きます。"
                ],
                [
                  "か",
                  "question; or",
                  "コーヒーか紅茶{こうちゃ}"
                ]
              ]
            },
            {
              "type": "h",
              "text": "The three pairs that cause most mistakes"
            },
            {
              "type": "ul",
              "items": [
                "**に vs で for places:** に with *existence* (あります, います, 住{す}んでいます); で with an *action* (食{た}べる, 働{はたら}く, 勉強{べんきょう}する). 図書館{としょかん}にいます vs 図書館{としょかん}で勉強{べんきょう}します.",
                "**に vs へ for destinations:** both work with 行{い}く/来{く}る/帰{かえ}る; へ stresses the direction. Only に works for a time: 3時{さんじ}に.",
                "**と vs や:** と lists everything; や lists examples (…and things like that), often with など."
              ]
            },
            {
              "type": "ex",
              "ja": "毎日{まいにち}、電車{でんしゃ}で会社{かいしゃ}に行{い}きます。",
              "en": "Every day I go to the office by train."
            },
            {
              "type": "ex",
              "ja": "昼{ひる}ごはんは会社{かいしゃ}の近{ちか}くのカフェで食{た}べます。",
              "en": "I eat lunch at a café near the office."
            },
            {
              "type": "ex",
              "ja": "日曜日{にちようび}、マイさんと公園{こうえん}を散歩{さんぽ}しました。",
              "en": "On Sunday I took a walk in the park with Mai.",
              "note": "を = the place you move through."
            },
            {
              "type": "ex",
              "ja": "田中{たなか}さんもコーヒーを飲{の}みますか。",
              "en": "Do you drink coffee too, Mr Tanaka?"
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Look at the **verb at the end** before choosing the particle. あります/います → に; an action verb → で for the place; 行{い}きます → に or へ. Times with numbers take に (3時{さんじ}に), but 今日{きょう}, 明日{あした}, 毎朝{まいあさ} take **no** particle."
            },
            {
              "type": "scenario",
              "situation": "Rina writes in her diary: 「土曜日{どようび}、駅{えき}の前{まえ}（　）マイさん（　）会{あ}いました。それから、デパート（　）買{か}い物{もの}をしました。」",
              "question": "Which particles go in the three blanks?",
              "answer": "で, に, で. 駅の前で (the place where the meeting happened), マイさんに会いました (会う takes に for the person met), デパートで買い物 (place of an action)."
            }
          ],
          "keyTerms": [
            {
              "term": "を",
              "def": "object marker; also the place moved through — 道{みち}を歩{ある}きます。"
            },
            {
              "term": "に (time / destination / existence)",
              "def": "3時{さんじ}に · 学校{がっこう}に行{い}く · 部屋{へや}にいる"
            },
            {
              "term": "で (place of action / means)",
              "def": "図書館{としょかん}で読{よ}む · バスで行{い}く"
            },
            {
              "term": "へ",
              "def": "towards (pronounced え) — 東京{とうきょう}へ行{い}きます。"
            },
            {
              "term": "と / や",
              "def": "and (complete) / and (examples)"
            },
            {
              "term": "も",
              "def": "too, also — わたしも学生{がくせい}です。"
            },
            {
              "term": "〜から〜まで",
              "def": "from … until … — 月曜日{げつようび}から金曜日{きんようび}まで"
            },
            {
              "term": "の",
              "def": "links nouns: AのB = B of A — 日本語{にほんご}の本{ほん}"
            }
          ],
          "examTips": [
            "Existence verbs take に for the place; action verbs take で.",
            "No particle after 今日, 明日, 毎日 and other relative time words."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "2.1.3",
          "skill": "い- and な-adjective forms",
          "title": "い-adjectives and な-adjectives",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Japanese has two kinds of adjectives. **い-adjectives** end in い and change their own ending (高{たか}い → 高{たか}くない → 高{たか}かった). **な-adjectives** behave like nouns: they add な before a noun and use です/じゃありません like a noun does. Knowing which group an adjective belongs to is enough to conjugate it."
            },
            {
              "type": "table",
              "headers": [
                "Form",
                "い-adjective (高い)",
                "な-adjective (静か)"
              ],
              "rows": [
                [
                  "present",
                  "高{たか}いです",
                  "静{しず}かです"
                ],
                [
                  "negative",
                  "高{たか}くないです / 高{たか}くありません",
                  "静{しず}かじゃありません"
                ],
                [
                  "past",
                  "高{たか}かったです",
                  "静{しず}かでした"
                ],
                [
                  "past negative",
                  "高{たか}くなかったです",
                  "静{しず}かじゃありませんでした"
                ],
                [
                  "before a noun",
                  "高{たか}い店{みせ}",
                  "静{しず}かな店{みせ}"
                ],
                [
                  "て-form (and…)",
                  "高{たか}くて",
                  "静{しず}かで"
                ],
                [
                  "adverb",
                  "高{たか}く (〜なります)",
                  "静{しず}かに (〜してください)"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Three special cases"
            },
            {
              "type": "ul",
              "items": [
                "**いい (good)** conjugates from よい: よくない, よかった, よくて. Never いくない or いかった.",
                "**きれい (pretty, clean)** and **きらい (dislike)** end in い but are **な**-adjectives: きれいな部屋{へや}, きれいじゃありません.",
                "Do not add でした to an い-adjective: 高{たか}いでした is wrong; say 高{たか}かったです."
              ]
            },
            {
              "type": "ex",
              "ja": "昨日{きのう}のテストはあまり難{むずか}しくなかったです。",
              "en": "Yesterday's test wasn't very difficult."
            },
            {
              "type": "ex",
              "ja": "京都{きょうと}は古{ふる}くて、きれいな町{まち}です。",
              "en": "Kyoto is an old and beautiful city.",
              "note": "古くて joins two descriptions; きれい is a な-adjective."
            },
            {
              "type": "ex",
              "ja": "このアプリは便利{べんり}ですが、少{すこ}し高{たか}いです。",
              "en": "This app is convenient but a little expensive."
            },
            {
              "type": "ex",
              "ja": "部屋{へや}をきれいにしてください。",
              "en": "Please make the room clean (tidy it up).",
              "note": "な-adjective + に + する = make something …"
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Blanks before a noun test **い vs な**: 「静{しず}か（な）公園{こうえん}」, 「おもしろ（い）本{ほん}」. Blanks that join two adjectives test **くて vs で**: 「安{やす}くて おいしい」, 「元気{げんき}で 明{あか}るい」. And watch the past: 「楽{たの}しかったです」, never 「楽{たの}しいでした」."
            },
            {
              "type": "scenario",
              "situation": "Rina is back from her trip to Kyoto. Mai asks: 「京都{きょうと}はどうでしたか。」 Rina wants to say the weather was good, the temples were beautiful, but the hotel was not quiet.",
              "question": "What could she say?",
              "answer": "「天気{てんき}がよかったです。お寺{てら}はとてもきれいでした。でも、ホテルは静{しず}かじゃありませんでした。」 — いい → よかった; きれい and 静か are な-adjectives, so でした / じゃありませんでした."
            }
          ],
          "keyTerms": [
            {
              "term": "〜くないです",
              "def": "negative of an い-adjective — 高{たか}くないです。"
            },
            {
              "term": "〜かったです",
              "def": "past of an い-adjective — 楽{たの}しかったです。"
            },
            {
              "term": "〜な + noun",
              "def": "な-adjective before a noun — 静{しず}かな部屋{へや}"
            },
            {
              "term": "いい → よかった",
              "def": "past of いい (good) is irregular"
            },
            {
              "term": "〜くて / 〜で",
              "def": "and (joining adjectives) — 安{やす}くて おいしい / 便利{べんり}で 安{やす}い"
            },
            {
              "term": "きれい(な)",
              "def": "pretty, clean — a な-adjective that ends in い"
            },
            {
              "term": "どう / どんな",
              "def": "how / what kind of — 京都{きょうと}はどうでしたか。どんな町{まち}ですか。"
            },
            {
              "term": "とても / 少し",
              "def": "very / a little — とても寒{さむ}いです。"
            }
          ],
          "examTips": [
            "Past of い-adjectives is 〜かったです, never 〜いでした.",
            "きれい and きらい are な-adjectives despite their final い."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "2.1.4",
          "skill": "Verb groups and polite ます forms",
          "title": "Verbs: the three groups and the polite ます forms",
          "minutes": 16,
          "content": [
            {
              "type": "p",
              "text": "Every Japanese verb belongs to one of **three groups**, and the group decides how it conjugates. At N5 you meet the verb first in its polite **ます form** (食{た}べます, 行{い}きます), then in its **dictionary form** (食{た}べる, 行{い}く), which is the form you find in a dictionary and the base for many patterns."
            },
            {
              "type": "table",
              "headers": [
                "Group",
                "How to spot it",
                "Dictionary → ます form"
              ],
              "rows": [
                [
                  "Group 1 (う-verbs)",
                  "ends in う, く, ぐ, す, つ, ぬ, ぶ, む, る (most る-verbs not after e/i sounds)",
                  "書{か}く → 書{か}きます · 飲{の}む → 飲{の}みます · 帰{かえ}る → 帰{かえ}ります"
                ],
                [
                  "Group 2 (る-verbs)",
                  "ends in -iる or -eる",
                  "食{た}べる → 食{た}べます · 見{み}る → 見{み}ます · 起{お}きる → 起{お}きます"
                ],
                [
                  "Group 3 (irregular)",
                  "only two",
                  "する → します · 来{く}る → 来{き}ます"
                ]
              ]
            },
            {
              "type": "table",
              "headers": [
                "",
                "Present / future",
                "Past"
              ],
              "rows": [
                [
                  "affirmative",
                  "行{い}きます",
                  "行{い}きました"
                ],
                [
                  "negative",
                  "行{い}きません",
                  "行{い}きませんでした"
                ],
                [
                  "let's / shall we",
                  "行{い}きましょう / 行{い}きましょうか",
                  "—"
                ],
                [
                  "won't you?",
                  "行{い}きませんか",
                  "—"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Tense in Japanese"
            },
            {
              "type": "p",
              "text": "Japanese has only **non-past** and **past**. 行{い}きます means both ‘I go’ (habit) and ‘I will go’ (future); time words make it clear. Watch for **look-alike group 1 verbs** ending in -eる/-iる: 帰{かえ}る, 入{はい}る, 知{し}る, 走{はし}る are group 1 (帰{かえ}ります, not 帰{かえ}ます)."
            },
            {
              "type": "ex",
              "ja": "明日{あした}、京都{きょうと}へ行{い}きます。",
              "en": "I will go to Kyoto tomorrow."
            },
            {
              "type": "ex",
              "ja": "昨日{きのう}は会社{かいしゃ}に行{い}きませんでした。",
              "en": "I didn't go to the office yesterday."
            },
            {
              "type": "ex",
              "ja": "リナさんは毎晩{まいばん}11時{じゅういちじ}に寝{ね}ます。",
              "en": "Rina goes to bed at 11 every night."
            },
            {
              "type": "ex",
              "ja": "週末{しゅうまつ}は何{なに}をしましたか。…友{とも}だちが家{いえ}に来{き}ました。",
              "en": "What did you do at the weekend? … A friend came to my place."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Past time words (昨日{きのう}, 先週{せんしゅう}, 去年{きょねん}) need **〜ました / 〜ませんでした**. A tempting option is often the right verb in the wrong tense: 「昨日{きのう}、映画{えいが}を（見{み}ました / 見{み}ます）。」 Check the time word before you check the verb."
            },
            {
              "type": "scenario",
              "situation": "Mai asks: 「リナさん、今朝{けさ}何時{なんじ}に起{お}きましたか。」 Rina got up at 6:30 and, unusually, did not eat breakfast.",
              "question": "How does Rina answer in polite past forms?",
              "answer": "「6時半{ろくじはん}に起{お}きました。でも、朝{あさ}ごはんは食{た}べませんでした。」 起きる (group 2) → 起きました; 食べる (group 2) → 食べませんでした. は on 朝ごはん adds the contrast ‘but breakfast, I didn't eat’."
            }
          ],
          "keyTerms": [
            {
              "term": "〜ます / 〜ません",
              "def": "polite non-past affirmative / negative"
            },
            {
              "term": "〜ました / 〜ませんでした",
              "def": "polite past affirmative / negative"
            },
            {
              "term": "group 1 (う-verbs)",
              "def": "書{か}く, 飲{の}む, 帰{かえ}る — change the last sound: 書{か}きます"
            },
            {
              "term": "group 2 (る-verbs)",
              "def": "食{た}べる, 見{み}る — drop る: 食{た}べます"
            },
            {
              "term": "する / 来る",
              "def": "irregular: します / 来{き}ます"
            },
            {
              "term": "起きる (おきる)",
              "def": "to get up — 6時{ろくじ}に起{お}きます。"
            },
            {
              "term": "帰る (かえる)",
              "def": "to go home (group 1!) — 帰{かえ}ります"
            },
            {
              "term": "働く (はたらく)",
              "def": "to work — 会社{かいしゃ}で働{はたら}きます。"
            }
          ],
          "examTips": [
            "Check the time word first: past words need 〜ました.",
            "帰る, 入る, 知る, 走る look like group 2 but are group 1."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Use the て-, ない- and た-forms and the patterns built on them",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "て-form, 〜てください, 〜ています",
          "title": "The て-form: requests, actions in progress and linking",
          "minutes": 17,
          "content": [
            {
              "type": "p",
              "text": "The **て-form** is the most useful verb form in Japanese. On its own it links actions in order (‘…and then…’); with ください it makes a polite request; with います it describes an action in progress or a state. Its formation for group 1 verbs depends on the last sound, so learn the table by rhythm."
            },
            {
              "type": "table",
              "headers": [
                "Dictionary ending",
                "て-form",
                "Examples"
              ],
              "rows": [
                [
                  "う · つ · る (group 1)",
                  "って",
                  "買{か}う → 買{か}って · 待{ま}つ → 待{ま}って · 帰{かえ}る → 帰{かえ}って"
                ],
                [
                  "む · ぶ · ぬ",
                  "んで",
                  "飲{の}む → 飲{の}んで · 遊{あそ}ぶ → 遊{あそ}んで · 死{し}ぬ → 死{し}んで"
                ],
                [
                  "く",
                  "いて",
                  "書{か}く → 書{か}いて (exception: 行{い}く → 行{い}って)"
                ],
                [
                  "ぐ",
                  "いで",
                  "泳{およ}ぐ → 泳{およ}いで"
                ],
                [
                  "す",
                  "して",
                  "話{はな}す → 話{はな}して"
                ],
                [
                  "group 2",
                  "drop る + て",
                  "食{た}べる → 食{た}べて · 見{み}る → 見{み}て"
                ],
                [
                  "group 3",
                  "irregular",
                  "する → して · 来{く}る → 来{き}て"
                ]
              ]
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Meaning",
                "Example"
              ],
              "rows": [
                [
                  "Vて、V",
                  "do … and then …",
                  "顔{かお}を洗{あら}って、朝{あさ}ごはんを食{た}べます。"
                ],
                [
                  "Vてください",
                  "please do …",
                  "ここに名前{なまえ}を書{か}いてください。"
                ],
                [
                  "Vています (action)",
                  "is doing … now",
                  "マイさんは今{いま}、電話{でんわ}をしています。"
                ],
                [
                  "Vています (state / habit)",
                  "is in a state; does regularly",
                  "結婚{けっこん}しています · 東京{とうきょう}に住{す}んでいます · 会社{かいしゃ}で働{はたら}いています"
                ],
                [
                  "Vてから",
                  "after doing …",
                  "宿題{しゅくだい}をしてから、テレビを見{み}ます。"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "すみません、もう少{すこ}しゆっくり話{はな}してください。",
              "en": "Excuse me, please speak a little more slowly."
            },
            {
              "type": "ex",
              "ja": "田中{たなか}さんは今{いま}、会議室{かいぎしつ}で会議{かいぎ}をしています。",
              "en": "Mr Tanaka is having a meeting in the meeting room now."
            },
            {
              "type": "ex",
              "ja": "原{はら}さんはこの近{ちか}くに住{す}んでいます。",
              "en": "Hara-san lives near here.",
              "note": "住む is used with 〜ています for where you live."
            },
            {
              "type": "ex",
              "ja": "駅{えき}で電車{でんしゃ}を降{お}りて、バスに乗{の}ってください。",
              "en": "Get off the train at the station and take a bus."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "知っています / 知りません",
              "text": "‘I know’ is 知{し}っています, but ‘I don't know’ is 知{し}りません (not 知{し}っていません). This pair appears in quick-response listening questions."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Grammar options often differ only in the て-form: 書{か}いて / 書{か}って / 書{か}んで. Run the rhythm in your head: **う・つ・る → って, む・ぶ・ぬ → んで, く → いて, ぐ → いで, す → して**. And remember the one exception, 行{い}って."
            },
            {
              "type": "scenario",
              "situation": "Kimura-san calls the office. Rina answers. Tanaka-san is out at a client and will return at three.",
              "question": "How can Rina say ‘Tanaka-san is out now. Please call again after three’?",
              "answer": "「田中{たなか}さんは今{いま}、出{で}かけています。3時{さんじ}にもう一度{いちど}電話{でんわ}してください。」 出かけています = the state of being out; 電話してください = please call."
            }
          ],
          "keyTerms": [
            {
              "term": "〜てください",
              "def": "please do … — 窓{まど}を開{あ}けてください。"
            },
            {
              "term": "〜ています (action)",
              "def": "is doing … — 今{いま}、勉強{べんきょう}しています。"
            },
            {
              "term": "〜ています (state)",
              "def": "lives / works / is married… — 東京{とうきょう}に住{す}んでいます。"
            },
            {
              "term": "〜て、〜",
              "def": "… and then … — 起{お}きて、シャワーをあびます。"
            },
            {
              "term": "〜てから",
              "def": "after doing … — 食{た}べてから、出{で}かけます。"
            },
            {
              "term": "行く → 行って",
              "def": "the only exception among く-verbs"
            },
            {
              "term": "知っています / 知りません",
              "def": "I know / I don't know"
            },
            {
              "term": "住む (すむ)",
              "def": "to live (in a place) — 京都{きょうと}に住{す}んでいます。"
            }
          ],
          "examTips": [
            "Learn the て-form rhythm; options often differ only there.",
            "‘I don't know’ = 知りません, not 知っていません."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "ない-form, permission and prohibition",
          "title": "The ない-form, permission and prohibition",
          "minutes": 16,
          "content": [
            {
              "type": "p",
              "text": "The **ない-form** is the plain negative (食{た}べない = don't eat). It is also the base of the polite negative request 〜ないでください (please don't…). Together with the て-form it gives the N5 patterns for **permission** (〜てもいいです) and **prohibition** (〜てはいけません), which are everywhere in notices and in listening questions about rules."
            },
            {
              "type": "table",
              "headers": [
                "Group",
                "How",
                "Examples"
              ],
              "rows": [
                [
                  "Group 1",
                  "change the final -u to -a + ない (う → わ)",
                  "書{か}く → 書{か}かない · 飲{の}む → 飲{の}まない · 買{か}う → 買{か}わない"
                ],
                [
                  "Group 2",
                  "drop る + ない",
                  "食{た}べる → 食{た}べない · 見{み}る → 見{み}ない"
                ],
                [
                  "Group 3",
                  "irregular",
                  "する → しない · 来{く}る → 来{こ}ない"
                ],
                [
                  "special",
                  "ある",
                  "ある → ない"
                ]
              ]
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Meaning",
                "Example"
              ],
              "rows": [
                [
                  "Vないでください",
                  "please don't …",
                  "ここで写真{しゃしん}を撮{と}らないでください。"
                ],
                [
                  "Vてもいいです(か)",
                  "you may … / may I …?",
                  "窓{まど}を開{あ}けてもいいですか。"
                ],
                [
                  "Vてはいけません",
                  "you must not …",
                  "教室{きょうしつ}で食{た}べてはいけません。"
                ],
                [
                  "Vなくてもいいです",
                  "you don't have to …",
                  "明日{あした}は来{こ}なくてもいいです。"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Answering permission questions"
            },
            {
              "type": "ul",
              "items": [
                "Yes: 「はい、いいですよ。」 / 「どうぞ。」",
                "No (soft): 「すみません、ちょっと…。」 — the usual polite refusal; the sentence is left unfinished on purpose.",
                "No (rule): 「いいえ、〜てはいけません。」"
              ]
            },
            {
              "type": "ex",
              "ja": "ここに自転車{じてんしゃ}を止{と}めないでください。",
              "en": "Please don't park bicycles here."
            },
            {
              "type": "ex",
              "ja": "すみません、このペンを使{つか}ってもいいですか。…はい、どうぞ。",
              "en": "Excuse me, may I use this pen? … Yes, go ahead."
            },
            {
              "type": "ex",
              "ja": "シェアハウスでは、夜{よる}10時{じゅうじ}のあと、大{おお}きい声{こえ}で話{はな}してはいけません。",
              "en": "In the share house you must not talk loudly after 10 p.m."
            },
            {
              "type": "ex",
              "ja": "土曜日{どようび}は会社{かいしゃ}に来{こ}なくてもいいですよ。",
              "en": "You don't have to come to the office on Saturday."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "In notices and rule dialogues, sort each action into **OK / not OK / not necessary**: 〜てもいい = OK, 〜てはいけません / 〜ないでください = not OK, 〜なくてもいい = not necessary. Questions such as ‘What must the student NOT do?’ are built on exactly this sorting."
            },
            {
              "type": "scenario",
              "situation": "At the share house Hara-san explains: 「台所{だいどころ}は使{つか}ってもいいですよ。でも、夜{よる}12時{じゅうにじ}からは使{つか}わないでください。ごみは月曜日{げつようび}と木曜日{もくようび}に出{だ}してください。」",
              "question": "Can Rina cook at 11 p.m.? At 1 a.m.?",
              "answer": "At 11 p.m., yes (使ってもいい). At 1 a.m., no: after midnight the kitchen must not be used (12時からは使わないでください)."
            }
          ],
          "keyTerms": [
            {
              "term": "〜ない",
              "def": "plain negative — 行{い}かない, 食{た}べない, しない, 来{こ}ない"
            },
            {
              "term": "〜ないでください",
              "def": "please don't … — 遅{おく}れないでください。"
            },
            {
              "term": "〜てもいいです(か)",
              "def": "may / may I … — 写真{しゃしん}を撮{と}ってもいいですか。"
            },
            {
              "term": "〜てはいけません",
              "def": "must not … — ここでたばこを吸{す}ってはいけません。"
            },
            {
              "term": "〜なくてもいいです",
              "def": "don't have to … — 急{いそ}がなくてもいいです。"
            },
            {
              "term": "どうぞ",
              "def": "please, go ahead (offering)"
            },
            {
              "term": "ちょっと…",
              "def": "soft refusal: ‘that's a bit…’"
            },
            {
              "term": "使う (つかう)",
              "def": "to use — パソコンを使{つか}います。"
            }
          ],
          "examTips": [
            "Sort actions in rule texts into OK / not OK / not necessary.",
            "来る → 来ない (こない): a frequent reading and grammar trap."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "2.2.3",
          "skill": "Sequence: た-form, 〜たり, 〜まえに, 〜あとで",
          "title": "Order of actions: た-form, 〜たり〜たり, 〜まえに, 〜あとで",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "The **た-form** is the plain past (食{た}べた = ate). It is made exactly like the て-form with た/だ instead of て/で: 書{か}いて → 書{か}いた, 飲{の}んで → 飲{の}んだ. N5 uses it in casual speech and in the patterns that put actions **in order** or **list examples of activities**."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Form",
                "Meaning",
                "Example"
              ],
              "rows": [
                [
                  "〜たり〜たりします",
                  "Vた + り … Vた + り する",
                  "do things like … and …",
                  "週末{しゅうまつ}は掃除{そうじ}したり、本{ほん}を読{よ}んだりします。"
                ],
                [
                  "〜まえに",
                  "V dictionary form / Nの + まえに",
                  "before …",
                  "寝{ね}るまえに、歯{は}をみがきます。· 食事{しょくじ}のまえに"
                ],
                [
                  "〜たあとで",
                  "Vた / Nの + あとで",
                  "after …",
                  "仕事{しごと}が終{お}わったあとで、カフェに行{い}きます。"
                ],
                [
                  "〜てから",
                  "Vて + から",
                  "after (and then, straight away)",
                  "手{て}を洗{あら}ってから、食{た}べてください。"
                ],
                [
                  "〜ながら",
                  "Vます-stem + ながら",
                  "while doing …",
                  "音楽{おんがく}を聞{き}きながら、勉強{べんきょう}します。"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Which form goes before まえに and あとで?"
            },
            {
              "type": "p",
              "text": "This is the classic trap. **まえに always takes the dictionary form**, even for past events: 「日本{にほん}に来{く}るまえに、日本語{にほんご}を勉強{べんきょう}しました。」 (not 来{き}たまえに). **あとで always takes the た-form**: 「食{た}べたあとで」 (not 食{た}べるあとで)."
            },
            {
              "type": "ex",
              "ja": "日本{にほん}に来{く}るまえに、インドで少{すこ}し日本語{にほんご}を勉強{べんきょう}しました。",
              "en": "Before coming to Japan, I studied a little Japanese in India."
            },
            {
              "type": "ex",
              "ja": "会議{かいぎ}のあとで、木村{きむら}さんとデザインの話{はなし}をしました。",
              "en": "After the meeting I talked about the design with Ms Kimura."
            },
            {
              "type": "ex",
              "ja": "日曜日{にちようび}はマイさんと料理{りょうり}をしたり、映画{えいが}を見{み}たりしました。",
              "en": "On Sunday Mai and I did things like cooking and watching films."
            },
            {
              "type": "ex",
              "ja": "コーヒーを飲{の}みながら、メールを読{よ}みます。",
              "en": "I read emails while drinking coffee."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "In the ★ sentence-order question, まえに and あとで give the order away: the verb piece **ending in る** sits next to まえに, the piece **ending in た** next to あとで. 〜たり also comes in pairs: if you see one 〜たり, look for the second, followed by します."
            },
            {
              "type": "scenario",
              "situation": "A listening question asks: ‘What will Rina do first?’ Rina says: 「シャワーをあびるまえに、ちょっとジョギングします。そのあとで晩{ばん}ごはんを作{つく}ります。」",
              "question": "What is the order of her three actions?",
              "answer": "1 jogging, 2 shower, 3 cooking dinner. 「シャワーをあびるまえに、ジョギング」 means the jogging comes before the shower even though the shower is mentioned first; そのあとで = after that."
            }
          ],
          "keyTerms": [
            {
              "term": "〜た (plain past)",
              "def": "食{た}べた, 行{い}った, 飲{の}んだ, した, 来{き}た"
            },
            {
              "term": "〜たり〜たりする",
              "def": "do things like … and … — 歌{うた}ったり踊{おど}ったりします。"
            },
            {
              "term": "〜まえに",
              "def": "before (dictionary form) — 出{で}かけるまえに"
            },
            {
              "term": "〜たあとで",
              "def": "after (た-form) — 終{お}わったあとで"
            },
            {
              "term": "〜ながら",
              "def": "while — 歩{ある}きながら話{はな}します。"
            },
            {
              "term": "そのあとで / それから",
              "def": "after that / and then"
            },
            {
              "term": "掃除する (そうじする)",
              "def": "to clean — 部屋{へや}を掃除{そうじ}します。"
            },
            {
              "term": "作る (つくる)",
              "def": "to make — 晩{ばん}ごはんを作{つく}ります。"
            }
          ],
          "examTips": [
            "まえに + dictionary form; あとで + た-form — always.",
            "The order you hear things is not always the order they happen: listen for まえに."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "2.2.4",
          "skill": "〜たい, ほしい, 〜ませんか, 〜ましょう",
          "title": "Wants and invitations: 〜たい, ほしい, 〜ませんか, 〜ましょう",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "Wanting and inviting are daily-life functions, so they fill both the grammar and the listening papers. **〜たい** is ‘want to do’, **ほしい** is ‘want a thing’. **〜ませんか** invites politely (‘won't you…?’), **〜ましょう** proposes (‘let's…’) and **〜ましょうか** offers help (‘shall I…?’)."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Form",
                "Meaning",
                "Example"
              ],
              "rows": [
                [
                  "〜たいです",
                  "Vます-stem + たい",
                  "I want to do …",
                  "京都{きょうと}へ行{い}きたいです。"
                ],
                [
                  "〜たくないです",
                  "stem + たくない",
                  "I don't want to …",
                  "今日{きょう}は何{なに}も食{た}べたくないです。"
                ],
                [
                  "Nがほしいです",
                  "noun + が + ほしい",
                  "I want (a thing)",
                  "新{あたら}しいパソコンがほしいです。"
                ],
                [
                  "〜ませんか",
                  "Vます-stem + ませんか",
                  "won't you …? (invitation)",
                  "いっしょに昼{ひる}ごはんを食{た}べませんか。"
                ],
                [
                  "〜ましょう",
                  "Vます-stem + ましょう",
                  "let's …",
                  "駅{えき}で会{あ}いましょう。"
                ],
                [
                  "〜ましょうか",
                  "Vます-stem + ましょうか",
                  "shall I / shall we …?",
                  "荷物{にもつ}を持{も}ちましょうか。"
                ],
                [
                  "N に行{い}きます",
                  "stem / noun + に + 行く",
                  "go (somewhere) to do …",
                  "デパートへ服{ふく}を買{か}いに行{い}きます。"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Answers you should recognise"
            },
            {
              "type": "ul",
              "items": [
                "Accept an invitation: 「いいですね。」 / 「ええ、行{い}きましょう。」",
                "Refuse it politely: 「すみません、その日{ひ}はちょっと…。」",
                "Accept an offer: 「ありがとうございます。お願{ねが}いします。」 · Refuse an offer: 「いいえ、大丈夫{だいじょうぶ}です。」"
              ]
            },
            {
              "type": "ex",
              "ja": "今度{こんど}の土曜日{どようび}、いっしょに花見{はなみ}に行{い}きませんか。",
              "en": "Would you like to go cherry-blossom viewing together this Saturday?"
            },
            {
              "type": "ex",
              "ja": "暑{あつ}いですね。窓{まど}を開{あ}けましょうか。",
              "en": "It's hot, isn't it. Shall I open the window?"
            },
            {
              "type": "ex",
              "ja": "誕生日{たんじょうび}に何{なに}がほしいですか。…新{あたら}しいかばんがほしいです。",
              "en": "What do you want for your birthday? … I want a new bag."
            },
            {
              "type": "ex",
              "ja": "マイさんは大学{だいがく}で経済{けいざい}を勉強{べんきょう}したいと言{い}っています。",
              "en": "Mai says she wants to study economics at university."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Utterance-expression questions show a situation and ask what to say. **Inviting** someone → 〜ませんか; **offering** to do something for them → 〜ましょうか; **asking them** to do something → 〜てください. These three are the usual four-option mix together with one wrong-function sentence."
            },
            {
              "type": "scenario",
              "situation": "Rina's colleague is carrying three heavy boxes to the meeting room.",
              "question": "Which sentence fits: (a) 持{も}ちませんか。 (b) 持{も}ちましょうか。 (c) 持{も}ってください。",
              "answer": "(b) 持ちましょうか — ‘shall I carry them?’ is an offer of help. (a) would invite the colleague to carry them, and (c) asks the colleague to carry them, which they are already doing."
            }
          ],
          "keyTerms": [
            {
              "term": "〜たいです",
              "def": "want to … — 日本{にほん}で働{はたら}きたいです。"
            },
            {
              "term": "Nがほしいです",
              "def": "want (a thing) — 車{くるま}がほしいです。"
            },
            {
              "term": "〜ませんか",
              "def": "won't you …? (invitation) — お茶{ちゃ}を飲{の}みませんか。"
            },
            {
              "term": "〜ましょう",
              "def": "let's … — 始{はじ}めましょう。"
            },
            {
              "term": "〜ましょうか",
              "def": "shall I …? (offer) — 手伝{てつだ}いましょうか。"
            },
            {
              "term": "〜に行きます",
              "def": "go to do … — 映画{えいが}を見{み}に行{い}きます。"
            },
            {
              "term": "いっしょに",
              "def": "together — いっしょに帰{かえ}りましょう。"
            },
            {
              "term": "大丈夫 (だいじょうぶ)",
              "def": "all right, fine; ‘no thanks’ when refusing an offer"
            }
          ],
          "examTips": [
            "Invite = 〜ませんか, offer = 〜ましょうか, request = 〜てください.",
            "ほしい takes が for the thing wanted; 〜たい attaches to the ます-stem."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        }
      ]
    },
    {
      "id": "2.3",
      "title": "Describe, compare and connect; solve ★ and text-grammar questions",
      "lessons": [
        {
          "id": "2.3.1",
          "skill": "あります/います and comparison",
          "title": "Existence and comparison: あります, います, より, いちばん",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Japanese has two verbs for ‘there is’: **あります** for things and plants, **います** for people and animals. They are also used for having (‘I have a meeting’ = 会議{かいぎ}があります). The same lesson covers **comparison**: which of two is more …, and which of many is the most …."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Meaning",
                "Example"
              ],
              "rows": [
                [
                  "[place]に Nがあります",
                  "there is (a thing) in …",
                  "部屋{へや}にテレビがあります。"
                ],
                [
                  "[place]に Nがいます",
                  "there is (a person, animal) in …",
                  "庭{にわ}に猫{ねこ}がいます。"
                ],
                [
                  "Nは [place]にあります/います",
                  "N is in … (N is the topic)",
                  "トイレは二階{にかい}にあります。"
                ],
                [
                  "AはBより〜です",
                  "A is more … than B",
                  "電車{でんしゃ}はバスより速{はや}いです。"
                ],
                [
                  "AとBとどちらが〜ですか",
                  "which is more …, A or B?",
                  "お茶{ちゃ}とコーヒーとどちらが好{す}きですか。"
                ],
                [
                  "Aのほうが〜です",
                  "A is more …",
                  "コーヒーのほうが好{す}きです。"
                ],
                [
                  "[group]で Nがいちばん〜です",
                  "N is the most … in [group]",
                  "季節{きせつ}で夏{なつ}がいちばん好{す}きです。"
                ],
                [
                  "AはBほど〜ないです",
                  "A is not as … as B",
                  "大阪{おおさか}は東京{とうきょう}ほど大{おお}きくないです。"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Topic or new information?"
            },
            {
              "type": "p",
              "text": "「机{つくえ}の上{うえ}に本{ほん}があります。」 introduces the book as new information (が). 「本{ほん}は机{つくえ}の上{うえ}にあります。」 answers ‘where is the book?’ (は). In comparisons, the question word **どちら** and **何{なに} / だれ / どこ** with いちばん take **が**."
            },
            {
              "type": "ex",
              "ja": "会社{かいしゃ}の近{ちか}くに新{あたら}しいカフェがあります。",
              "en": "There is a new café near the office."
            },
            {
              "type": "ex",
              "ja": "会議室{かいぎしつ}にだれがいますか。…田中{たなか}さんと木村{きむら}さんがいます。",
              "en": "Who is in the meeting room? … Mr Tanaka and Ms Kimura are."
            },
            {
              "type": "ex",
              "ja": "東京{とうきょう}と京都{きょうと}とどちらが好{す}きですか。…京都{きょうと}のほうが好{す}きです。",
              "en": "Which do you like better, Tokyo or Kyoto? … I like Kyoto better."
            },
            {
              "type": "ex",
              "ja": "クラスでだれがいちばん背{せ}が高{たか}いですか。",
              "en": "Who is the tallest in the class?"
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Check if the subject is **alive**: 犬{いぬ}, 子{こ}ども, 先生{せんせい} → います; 本{ほん}, 木{き}, 会議{かいぎ}, 時間{じかん} → あります. Comparison questions in reading often hide the answer in **ほど〜ない** (‘not as … as’), which reverses the order you might expect."
            },
            {
              "type": "scenario",
              "situation": "Mai says: 「この店{みせ}のケーキはあの店{みせ}ほどおいしくないけど、安{やす}いよ。」",
              "question": "Which shop's cake is tastier, and what is good about this shop?",
              "answer": "The other shop (あの店) has tastier cake: A ほど〜ない = A is not as … as B. This shop's good point is that it is cheap (安いよ)."
            }
          ],
          "keyTerms": [
            {
              "term": "あります",
              "def": "there is / have (things, events) — 時間{じかん}があります。"
            },
            {
              "term": "います",
              "def": "there is (people, animals) — 兄弟{きょうだい}がいます。"
            },
            {
              "term": "〜より",
              "def": "than — 夏{なつ}は春{はる}より暑{あつ}いです。"
            },
            {
              "term": "〜のほうが",
              "def": "… is more — 電車{でんしゃ}のほうが速{はや}いです。"
            },
            {
              "term": "どちら",
              "def": "which (of two) — どちらがいいですか。"
            },
            {
              "term": "いちばん",
              "def": "the most, number one — いちばん好{す}きな食{た}べ物{もの}"
            },
            {
              "term": "〜ほど〜ない",
              "def": "not as … as — 今日{きょう}は昨日{きのう}ほど寒{さむ}くないです。"
            },
            {
              "term": "速い (はやい)",
              "def": "fast — 新幹線{しんかんせん}は速{はや}いです。"
            }
          ],
          "examTips": [
            "Alive → います; not alive (including events) → あります.",
            "ほど〜ない reverses the comparison: read it twice."
          ],
          "sources": [
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "2.3.2",
          "skill": "Connectors, question words and the ★ method",
          "title": "Connecting sentences, question words, and the ★ and text-grammar questions",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "The last grammar lesson brings everything together. You need the **small words that join ideas** (because, but, and then, when), **question words** with か and も, and a method for the two harder question types: **sentence order (★)** and **text grammar** (blanks in a short passage)."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Meaning",
                "Example"
              ],
              "rows": [
                [
                  "〜から、〜",
                  "because …, (so) …",
                  "雨{あめ}ですから、タクシーで行{い}きます。"
                ],
                [
                  "〜が、〜",
                  "…, but …",
                  "この店{みせ}は安{やす}いですが、遠{とお}いです。"
                ],
                [
                  "そして / それから",
                  "and / and then",
                  "朝{あさ}ごはんを食{た}べました。それから、会社{かいしゃ}に行{い}きました。"
                ],
                [
                  "でも",
                  "but (starts a sentence)",
                  "行{い}きたいです。でも、時間{じかん}がありません。"
                ],
                [
                  "〜とき",
                  "when …",
                  "子{こ}どものとき、インドに住{す}んでいました。· 暇{ひま}なとき · 寒{さむ}いとき"
                ],
                [
                  "〜でしょう",
                  "probably; …, right?",
                  "明日{あした}は雨{あめ}でしょう。"
                ],
                [
                  "何かを / どこかへ",
                  "something / somewhere",
                  "何{なに}か飲{の}みますか。"
                ],
                [
                  "何もV-ません / どこへもV-ません",
                  "nothing / nowhere",
                  "昨日{きのう}はどこへも行{い}きませんでした。"
                ],
                [
                  "もう / まだ",
                  "already / not yet",
                  "もう食{た}べました。· まだ食{た}べていません。"
                ]
              ]
            },
            {
              "type": "h",
              "text": "The ★ sentence-order method"
            },
            {
              "type": "ol",
              "items": [
                "Read the whole sentence with its four blanks; one blank is marked ★. You answer the piece that goes in ★.",
                "Join pieces that **must** stick together: a noun with its particle, an adjective with its noun, a verb before まえに.",
                "Look at what comes **right after the last blank**: it fixes the last piece (e.g. the blank before です must end in a noun or adjective).",
                "Write the full order in the margin, read it once, then pick the ★ piece."
              ]
            },
            {
              "type": "ex",
              "ja": "わたしは ＿＿ ＿＿ ★ ＿＿ が 好{す}きです。（古{ふる}い · 町{まち} · の · 日本{にほん}）",
              "en": "I like the old towns of Japan.",
              "note": "Order: 日本 → の → 古い → 町. 日本の is a fixed pair, 古い must sit right before its noun, and the noun 町 must come last, before が. So ★ = 古い."
            },
            {
              "type": "ex",
              "ja": "わたしは 日本{にほん}の 古{ふる}い 町{まち}が 好{す}きです。",
              "en": "I like the old towns of Japan.",
              "note": "The finished sentence: read it once to check it sounds natural."
            },
            {
              "type": "ex",
              "ja": "今日{きょう}は日曜日{にちようび}ですから、会社{かいしゃ}は休{やす}みです。",
              "en": "Today is Sunday, so the office is closed."
            },
            {
              "type": "ex",
              "ja": "もう宿題{しゅくだい}をしましたか。…いいえ、まだです。",
              "en": "Have you done your homework yet? … No, not yet."
            },
            {
              "type": "ex",
              "ja": "暇{ひま}なとき、何{なに}をしますか。…たいてい音楽{おんがく}を聞{き}きます。",
              "en": "What do you do when you are free? … I usually listen to music."
            },
            {
              "type": "p",
              "text": "**Text grammar (文章の文法).** Text-grammar questions give a short essay by a learner (‘My weekend’, ‘My town’) with numbered blanks. The blanks test **connectors** (でも or それから?), **tense** that must match the story, and **こ・そ words** that point back to something already mentioned. Read one sentence before and one after each blank."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "For connectors, decide the **relationship** first: reason → から; contrast → が / でも; next step → それから; addition → そして. In text grammar, a blank before a sentence that contradicts the previous one is almost always でも."
            },
            {
              "type": "scenario",
              "situation": "A text-grammar passage reads: 「わたしは日曜日{にちようび}、山{やま}へ行{い}きたかったです。（　）、雨{あめ}がふりましたから、家{いえ}で本{ほん}を読{よ}みました。」",
              "question": "Which word fits the blank: それから, そして, でも, だから?",
              "answer": "でも. The writer wanted to go to the mountains, but it rained: the second sentence contradicts the wish. それから and そして add a next step, and だから would make the rain a result of the wish."
            }
          ],
          "keyTerms": [
            {
              "term": "〜から (reason)",
              "def": "because — 疲{つか}れましたから、寝{ね}ます。"
            },
            {
              "term": "〜が / でも",
              "def": "but — 高{たか}いですが、おいしいです。"
            },
            {
              "term": "それから",
              "def": "and then, after that"
            },
            {
              "term": "〜とき",
              "def": "when … — 学生{がくせい}のとき · 暇{ひま}なとき"
            },
            {
              "term": "〜でしょう",
              "def": "probably — 明日{あした}は晴{は}れるでしょう。"
            },
            {
              "term": "何も〜ません",
              "def": "nothing — 何{なに}も買{か}いませんでした。"
            },
            {
              "term": "もう / まだ",
              "def": "already / not yet"
            },
            {
              "term": "★ (並べ替え)",
              "def": "sentence-order question: put four pieces in order, answer the ★ one"
            }
          ],
          "examTips": [
            "★ questions: glue fixed pairs, then work back from what follows the last blank.",
            "Text grammar: read one sentence before and after the blank."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "JLPT: official sample questions (link only)",
              "url": "https://www.jlpt.jp/e/samples/sampleindex.html"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Choose the particle for the blank.\n「だれ（　）この ケーキを つくりましたか。」",
      "options": [
        "は",
        "を",
        "が",
        "に"
      ],
      "answer": [
        2
      ],
      "explanation": "A question word as subject takes が: だれが. は is never used directly after だれ, 何, どこ in a subject position; を would make だれ the object of つくる, which does not make sense here."
    },
    {
      "id": "d2-q2",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Choose the word for the blank.\n「（　）かばんは リナさんのですか。」",
      "options": [
        "これ",
        "それ",
        "その",
        "どれ"
      ],
      "answer": [
        2
      ],
      "explanation": "The blank is followed by a noun (かばん), so you need the noun-modifier form その. これ, それ and どれ stand alone and cannot come directly before a noun."
    },
    {
      "id": "d2-q3",
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "easy",
      "question": "Choose the particle for the blank.\n「まいにち としょかん（　） べんきょうします。」",
      "options": [
        "に",
        "を",
        "で",
        "へ"
      ],
      "answer": [
        2
      ],
      "explanation": "べんきょうします is an action, so the place where it happens takes で. に is for where something exists or a destination; へ only shows direction."
    },
    {
      "id": "d2-q4",
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the particle for the blank.\n「きのう えきの まえで ともだち（　） あいました。」",
      "options": [
        "を",
        "で",
        "に",
        "が"
      ],
      "answer": [
        2
      ],
      "explanation": "会う (meet) takes に for the person you meet: ともだちに あいました. を is a common learner error carried over from English ‘meet someone’; で would mark a place."
    },
    {
      "id": "d2-q5",
      "skill": "2.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the right form.\n「りょこうは とても（　）。」",
      "options": [
        "たのしいでした",
        "たのしかったです",
        "たのしくでした",
        "たのしだったです"
      ],
      "answer": [
        1
      ],
      "explanation": "The past of an い-adjective is 〜かったです: たのしかったです. たのしいでした is the most common learner error (でした belongs to nouns and な-adjectives); the other two are not real forms."
    },
    {
      "id": "d2-q6",
      "skill": "2.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the right form.\n「この へやは（　）、あかるいです。」",
      "options": [
        "ひろいで",
        "ひろくて",
        "ひろいくて",
        "ひろくで"
      ],
      "answer": [
        1
      ],
      "explanation": "To join an い-adjective to another description, change い to くて: ひろくて. 〜で is for な-adjectives and nouns (しずかで); the others mix the two patterns."
    },
    {
      "id": "d2-q7",
      "skill": "2.1.4",
      "type": "single",
      "difficulty": "easy",
      "question": "Choose the right form.\n「せんしゅうの にちようびは どこへも（　）。」",
      "options": [
        "いきませんでした",
        "いきません",
        "いきました",
        "いきましょう"
      ],
      "answer": [
        0
      ],
      "explanation": "せんしゅう (last week) needs the past, and どこへも needs a negative: いきませんでした. いきません is non-past; いきました is positive and clashes with どこへも."
    },
    {
      "id": "d2-q8",
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the right form.\n「すみません、ここに なまえを（　）ください。」",
      "options": [
        "かって",
        "かきて",
        "かんで",
        "かいて"
      ],
      "answer": [
        3
      ],
      "explanation": "書く ends in く, so its て-form is 書いて (かいて). かって is the て-form of 買う or 勝つ; かきて keeps the stem wrongly; かんで follows the む/ぶ/ぬ rule."
    },
    {
      "id": "d2-q9",
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the right form.\n「マイさんは いま へやで テレビを（　）。」",
      "options": [
        "みてください",
        "みています",
        "みました",
        "みたいです"
      ],
      "answer": [
        1
      ],
      "explanation": "いま (now) + an ongoing action = 〜ています: みています. みてください is a request, みました is past, みたいです is a wish; none describes what Mai is doing at this moment."
    },
    {
      "id": "d2-q10",
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the right form.\n「びじゅつかんの なかで しゃしんを（　）いけません。」",
      "options": [
        "とっては",
        "とらないで",
        "とっても",
        "とって"
      ],
      "answer": [
        0
      ],
      "explanation": "Prohibition is 〜てはいけません: とってはいけません. とってもいいです would mean permission; とらないでください is also a prohibition but needs ください, not いけません."
    },
    {
      "id": "d2-q11",
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "hard",
      "question": "Choose the sentence that means ‘You don't have to come tomorrow.’",
      "options": [
        "あした きては いけません。",
        "あした こないで ください。",
        "あした きても いいです。",
        "あした こなくても いいです。"
      ],
      "answer": [
        3
      ],
      "explanation": "〜なくてもいいです = it is not necessary to …: こなくてもいいです. きてはいけません and こないでください forbid coming; きてもいいです gives permission to come."
    },
    {
      "id": "d2-q12",
      "skill": "2.2.3",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the right form.\n「ねる（　）、はを みがきます。」",
      "options": [
        "まえに",
        "あとで",
        "ながら",
        "から"
      ],
      "answer": [
        0
      ],
      "explanation": "ねる is the dictionary form, which goes with まえに: ねるまえに (before going to bed). あとで needs the た-form (ねたあとで); ながら needs the ます-stem; から after a dictionary form would mean ‘because’."
    },
    {
      "id": "d2-q13",
      "skill": "2.2.3",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the right form.\n「しゅうまつは そうじを（　）、かいものを したり します。」",
      "options": [
        "して",
        "するまえに",
        "しながら",
        "したり"
      ],
      "answer": [
        3
      ],
      "explanation": "〜たり comes in pairs: そうじをしたり、かいものをしたりします (things like cleaning and shopping). して would list in order but cannot end in したりします without a first たり."
    },
    {
      "id": "d2-q14",
      "skill": "2.2.4",
      "type": "single",
      "difficulty": "easy",
      "question": "Your friend looks bored. You want to invite them to a film. What do you say?",
      "options": [
        "えいがを みませんか。",
        "えいがを みましょうか。",
        "えいがを みて ください。",
        "えいがを みたいですか。"
      ],
      "answer": [
        0
      ],
      "explanation": "〜ませんか is the polite invitation: えいがを みませんか (won't you watch a film with me?). みましょうか offers to do something for someone; みてください is a request."
    },
    {
      "id": "d2-q15",
      "skill": "2.2.4",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the particle for the blank.\n「あたらしい くつ（　） ほしいです。」",
      "options": [
        "が",
        "を",
        "に",
        "で"
      ],
      "answer": [
        0
      ],
      "explanation": "ほしい is an adjective, so the thing wanted takes が: くつが ほしいです. を is used with 〜たい verbs (くつを かいたい), not with ほしい."
    },
    {
      "id": "d2-q16",
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Choose the right word.\n「にわに いぬが 二ひき（　）。」",
      "options": [
        "あります",
        "います",
        "です",
        "します"
      ],
      "answer": [
        1
      ],
      "explanation": "Dogs are alive, so there is = います. あります is for things and events; です and します do not express existence."
    },
    {
      "id": "d2-q17",
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "「バスは でんしゃほど はやくないです。」 Which is true?",
      "options": [
        "The bus is faster than the train.",
        "The train is faster than the bus.",
        "The bus and the train are equally fast.",
        "The train is not fast."
      ],
      "answer": [
        1
      ],
      "explanation": "A は B ほど〜ない = A is not as … as B. The bus is not as fast as the train, so the train is faster. The first option reverses the comparison, the most tempting trap."
    },
    {
      "id": "d2-q18",
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "hard",
      "question": "Sentence order: which piece goes in ★?\n「きのう ＿＿ ＿＿ ★ ＿＿ ねました。」\n(1 しゅくだい 2 を 3 して 4 から)",
      "options": [
        "しゅくだい",
        "して",
        "を",
        "から"
      ],
      "answer": [
        1
      ],
      "explanation": "The sentence is きのう しゅくだい を して から ねました (yesterday I went to bed after doing my homework). しゅくだい+を is a fixed pair, して+から makes ‘after doing’, and から must touch ねました. The third blank (★) is して."
    },
    {
      "id": "d2-q19",
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Choose the word for the blank.\n「この みせの ラーメンは おいしいです。（　）、すこし たかいです。」",
      "options": [
        "それから",
        "そして",
        "だから",
        "でも"
      ],
      "answer": [
        3
      ],
      "explanation": "Tasty versus a little expensive is a contrast, so でも (but). そして and それから add information without contrast; だから would mean the price is a result of the taste."
    }
  ]
};
