/* JLPT Original N4 · Domain 4: Listening (聴解). Every dialogue is invented by Learn With RK (CONTRIBUTING.md).
   Audio is generated in the browser (Web Speech API); `listen` blocks and question `audio` (scripts/jlpt_engine_ext.py). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "Listening (聴解)",
  "weight": 25,
  "summary": "The listening paper lasts 35 minutes and has four question types at N4: task-based comprehension (課題理解: what will the person do?), point comprehension (ポイント理解: why, what, which?), utterance expressions (発話表現: what do you say in this situation?) and quick response (即時応答: choose the best reply). Each dialogue is played once. This domain explains how each type works, gives you original dialogues to play with the browser's Japanese voice, and trains the signal words that decide the answer.",
  "objectives": [
    "Catch the final decision in a dialogue, even after changes of plan.",
    "Hear numbers, times, dates and prices accurately.",
    "Find the reason or key point while ignoring distractors that are also mentioned.",
    "Understand casual contractions (〜てる, 〜ちゃう, 〜なきゃ, 〜って).",
    "Choose natural set phrases for everyday situations and replies."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "Task-based listening (課題理解)",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Identify what a person will do first or next after a dialogue with changes of plan.",
          "title": "What will they do? Following the decision",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "In 課題理解 you hear the situation and the question **before** the dialogue, so you know what to listen for: usually 'what will the man / woman do first (まず) / next (このあと)?'. The dialogue mentions several possible tasks; most are cancelled, given to someone else or moved to later. Only the **final decision** counts."
            },
            {
              "type": "listen",
              "title": "At the office: preparing for a meeting",
              "lines": [
                {
                  "who": "田中",
                  "ja": "リナさん、明日{あした}の会議{かいぎ}の準備{じゅんび}、お願{ねが}いできる？"
                },
                {
                  "who": "リナ",
                  "ja": "はい。資料{しりょう}をコピーしましょうか。"
                },
                {
                  "who": "田中",
                  "ja": "コピーは木村{きむら}さんがしてくれるから大丈夫{だいじょうぶ}。それより、会議室{かいぎしつ}の予約{よやく}がまだなんだ。"
                },
                {
                  "who": "リナ",
                  "ja": "わかりました。プロジェクターも用意{ようい}しますか。"
                },
                {
                  "who": "田中",
                  "ja": "うん、でもそれは明日{あした}の朝{あさ}でいいよ。まず予約{よやく}をお願{ねが}い。"
                },
                {
                  "who": "リナ",
                  "ja": "はい、すぐします。"
                }
              ],
              "en": "Question: リナさんはこのあとまず何{なに}をしますか。 Answer: book the meeting room. Copying is Kimura-san's job, and the projector can wait until tomorrow morning."
            },
            {
              "type": "listen",
              "title": "At the share house: a shopping request",
              "lines": [
                {
                  "who": "原",
                  "ja": "マイさん、スーパーに行{い}くなら、牛乳{ぎゅうにゅう}と卵{たまご}を買{か}ってきてくれる？"
                },
                {
                  "who": "マイ",
                  "ja": "いいですよ。パンもいりますか。"
                },
                {
                  "who": "原",
                  "ja": "パンはまだあるからいいわ。あ、卵{たまご}は昨日{きのう}リナさんが買{か}ってくれたんだった。"
                },
                {
                  "who": "マイ",
                  "ja": "じゃあ、牛乳{ぎゅうにゅう}だけですね。"
                },
                {
                  "who": "原",
                  "ja": "ええ。それと、トイレットペーパーもお願{ねが}い。"
                }
              ],
              "en": "Question: マイさんは何{なに}を買{か}いますか。 Answer: milk and toilet paper. Eggs were already bought, and bread is not needed."
            },
            {
              "type": "table",
              "headers": [
                "Signal",
                "Meaning",
                "What it does to the task list"
              ],
              "rows": [
                [
                  "まず / 先{さき}に",
                  "first",
                  "marks the answer to 'what first?'"
                ],
                [
                  "それより",
                  "rather than that",
                  "replaces the previous idea"
                ],
                [
                  "〜でいい / 〜でいいよ",
                  "… is fine",
                  "often moves a task to later"
                ],
                [
                  "〜なくてもいい / 大丈夫{だいじょうぶ}",
                  "no need",
                  "cancels a task"
                ],
                [
                  "やっぱり",
                  "after all",
                  "changes the plan back or to something new"
                ],
                [
                  "〜てから",
                  "after doing …",
                  "sets the order of two tasks"
                ],
                [
                  "じゃあ",
                  "well then",
                  "introduces the decision"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "コピーはしなくてもいいですよ。木村{きむら}さんがしてくれますから。",
              "en": "You don't need to make the copies. Kimura-san will do them."
            },
            {
              "type": "ex",
              "ja": "やっぱり、資料{しりょう}を直{なお}してから送{おく}ってください。",
              "en": "Actually, please send the documents after you've corrected them."
            },
            {
              "type": "ex",
              "ja": "それは明日{あした}の朝{あさ}でいいよ。まず予約{よやく}をお願{ねが}い。",
              "en": "That can wait until tomorrow morning. Please do the booking first."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Take notes as a list while you listen, and cross items out when you hear しなくてもいい, 大丈夫, 〜さんがしてくれる or 〜でいい. Whatever is left after the last じゃあ / まず is the answer."
            },
            {
              "type": "scenario",
              "situation": "A dialogue ends: 男「じゃあ、先{さき}に昼{ひる}ご飯{はん}を食{た}べてから、銀行{ぎんこう}に行{い}こう。」",
              "question": "What will the man do first?",
              "answer": "Eat lunch. 〜てから sets the order: lunch first, then the bank. Learners who catch only the last word (銀行) choose the bank."
            }
          ],
          "keyTerms": [
            {
              "term": "課題理解{かだいりかい}",
              "def": "task-based comprehension: what will the person do?"
            },
            {
              "term": "まず",
              "def": "first — まず手{て}を洗{あら}ってください。"
            },
            {
              "term": "それより",
              "def": "rather than that — それより、早{はや}く帰{かえ}ったほうがいいよ。"
            },
            {
              "term": "やっぱり",
              "def": "after all — やっぱり、行{い}くのをやめます。"
            },
            {
              "term": "〜なくてもいい",
              "def": "don't have to — 明日{あした}は来{こ}なくてもいいです。"
            },
            {
              "term": "予約{よやく}",
              "def": "reservation — 会議室{かいぎしつ}を予約{よやく}します。"
            },
            {
              "term": "用意{ようい}する",
              "def": "prepare, get ready — 飲{の}み物{もの}を用意{ようい}します。"
            }
          ],
          "examTips": [
            "The question is played first: note whether it asks まず (first) or このあと (next).",
            "Tasks taken by someone else (〜さんがしてくれる) are distractors."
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
        },
        {
          "id": "4.1.2",
          "skill": "Hear numbers, times, dates and prices accurately in dialogues.",
          "title": "Numbers, times, dates and prices",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "Many listening answers are a number: a time, a date, a price, how many people. The dialogue usually gives **two or three numbers** and corrects one of them. Learn the irregular readings so they don't slow you down, and always wait for the final, agreed number."
            },
            {
              "type": "listen",
              "title": "Booking a restaurant by phone",
              "lines": [
                {
                  "who": "店員",
                  "ja": "はい、レストランさくらです。"
                },
                {
                  "who": "リナ",
                  "ja": "土曜日{どようび}の夜{よる}、予約{よやく}をお願{ねが}いしたいんですが。"
                },
                {
                  "who": "店員",
                  "ja": "何名様{なんめいさま}ですか。"
                },
                {
                  "who": "リナ",
                  "ja": "四人{よにん}です。あ、すみません、五人{ごにん}になるかもしれません。"
                },
                {
                  "who": "店員",
                  "ja": "では、五名様{ごめいさま}でお取{と}りしておきますね。お時間{じかん}は？"
                },
                {
                  "who": "リナ",
                  "ja": "七時{しちじ}はどうですか。"
                },
                {
                  "who": "店員",
                  "ja": "七時{しちじ}はいっぱいでして…七時半{しちじはん}なら空{あ}いております。"
                },
                {
                  "who": "リナ",
                  "ja": "じゃあ、七時半{しちじはん}でお願{ねが}いします。"
                }
              ],
              "en": "The booking: five people at 7:30 on Saturday. Four and seven o'clock are mentioned first and then changed."
            },
            {
              "type": "listen",
              "title": "Shopping for a sweater",
              "lines": [
                {
                  "who": "マイ",
                  "ja": "すみません、このセーター、いくらですか。"
                },
                {
                  "who": "店員",
                  "ja": "三千八百円{さんぜんはっぴゃくえん}です。今日{きょう}は二枚{にまい}買{か}うと、二枚目{にまいめ}が半額{はんがく}になりますよ。"
                },
                {
                  "who": "マイ",
                  "ja": "へえ。じゃあ、この色{いろ}違{ちが}いのも買{か}います。"
                }
              ],
              "en": "Mai pays 3,800 + 1,900 (half price) = 5,700 yen."
            },
            {
              "type": "table",
              "headers": [
                "Item",
                "Watch out for",
                "Readings"
              ],
              "rows": [
                [
                  "4 · 7 · 9",
                  "two readings each",
                  "よん/し · なな/しち · きゅう/く"
                ],
                [
                  "o'clock",
                  "irregular",
                  "四時{よじ} · 七時{しちじ} · 九時{くじ}"
                ],
                [
                  "minutes",
                  "ふん / ぷん",
                  "一分{いっぷん} · 三分{さんぷん} · 十分{じゅっぷん}"
                ],
                [
                  "dates",
                  "special days",
                  "四日{よっか} · 八日{ようか} · 九日{ここのか} · 二十日{はつか}"
                ],
                [
                  "hundreds",
                  "sound change",
                  "三百{さんびゃく} · 六百{ろっぴゃく} · 八百{はっぴゃく}"
                ],
                [
                  "thousands",
                  "sound change",
                  "三千{さんぜん} · 八千{はっせん} · 一万{いちまん}"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "来月{らいげつ}の四日{よっか}に引{ひ}っ越{こ}します。",
              "en": "I'm moving on the 4th of next month."
            },
            {
              "type": "ex",
              "ja": "会議{かいぎ}は九時{くじ}十五分{じゅうごふん}からです。",
              "en": "The meeting is from 9:15."
            },
            {
              "type": "ex",
              "ja": "全部{ぜんぶ}で八千三百円{はっせんさんびゃくえん}です。",
              "en": "That's 8,300 yen altogether."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Write every number you hear in a column, then cross out the ones that get corrected (〜かもしれません, 〜はいっぱいで, じゃあ…). For prices, listen for discounts (半額, 〜円引き) and 'per person' or 'altogether' (一人, 全部で)."
            },
            {
              "type": "scenario",
              "situation": "A dialogue: 女「集合{しゅうごう}は八時{はちじ}でしたよね。」男「いえ、電車{でんしゃ}が変{か}わったので、八時半{はちじはん}になりました。」",
              "question": "What time do they meet?",
              "answer": "8:30. The woman's 8:00 is corrected by the man (いえ…八時半になりました)."
            }
          ],
          "keyTerms": [
            {
              "term": "何名様{なんめいさま}",
              "def": "how many people (polite, in shops)"
            },
            {
              "term": "〜目{め}",
              "def": "-th (ordinal) — 二枚目{にまいめ}, 三日目{みっかめ}"
            },
            {
              "term": "全部{ぜんぶ}で",
              "def": "altogether — 全部{ぜんぶ}でいくらですか。"
            },
            {
              "term": "集合{しゅうごう}",
              "def": "meeting up (at a set place) — 駅{えき}に九時{くじ}集合{しゅうごう}"
            },
            {
              "term": "空{あ}いている",
              "def": "free, available — 七時{しちじ}なら空{あ}いています。"
            },
            {
              "term": "四日{よっか} / 八日{ようか} / 二十日{はつか}",
              "def": "4th / 8th / 20th of the month"
            },
            {
              "term": "〜円引{えんび}き",
              "def": "… yen off — 百円引{ひゃくえんび}き"
            }
          ],
          "examTips": [
            "The first number mentioned is rarely the answer; wait for the correction.",
            "Practise hearing 七 as しち and なな, and 四 as よ / よん."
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
    },
    {
      "id": "4.2",
      "title": "Point comprehension and natural speech (ポイント理解)",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Find the reason or key point in a dialogue while ignoring mentioned distractors.",
          "title": "Why? What? Catching the point",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "In ポイント理解 you hear the question first and then get a few seconds to read the options. The dialogue mentions **every option**, but only one answers the question. The typical pattern: someone guesses a reason, the other person says いや / ううん / それもあるけど, and then gives the real one."
            },
            {
              "type": "listen",
              "title": "Why was Kimura-san late?",
              "lines": [
                {
                  "who": "リナ",
                  "ja": "木村{きむら}さん、おはようございます。今日{きょう}はちょっと遅{おそ}かったですね。電車{でんしゃ}ですか。"
                },
                {
                  "who": "木村",
                  "ja": "ううん、電車{でんしゃ}は大丈夫{だいじょうぶ}だったんだけど、家{いえ}を出{で}るときに雨{あめ}が降{ふ}ってきてね。"
                },
                {
                  "who": "リナ",
                  "ja": "あ、かさを取{と}りに戻{もど}ったんですか。"
                },
                {
                  "who": "木村",
                  "ja": "いや、かさはあったんだけど、自転車{じてんしゃ}で来{こ}られなくなったから、バスにしたんだ。それで遅{おそ}くなっちゃった。"
                }
              ],
              "en": "Question: 木村{きむら}さんはどうして遅{おく}れましたか。 Answer: the rain meant he couldn't cycle, so he took the bus. The train and the umbrella are both rejected."
            },
            {
              "type": "listen",
              "title": "What is Mai looking forward to most in Kyoto?",
              "lines": [
                {
                  "who": "リナ",
                  "ja": "京都{きょうと}、楽{たの}しみだね。マイは何{なに}が一番{いちばん}楽{たの}しみ？"
                },
                {
                  "who": "マイ",
                  "ja": "お寺{てら}もいいけど、やっぱり食{た}べ物{もの}かな。湯豆腐{ゆどうふ}を食{た}べてみたいんだ。"
                },
                {
                  "who": "リナ",
                  "ja": "着物{きもの}は？着{き}てみたいって言{い}ってたよね。"
                },
                {
                  "who": "マイ",
                  "ja": "うん、それも楽{たの}しみだけど、高{たか}いから今回{こんかい}はやめとく。"
                }
              ],
              "en": "Question: マイさんは京都{きょうと}で何{なに}が一番{いちばん}楽{たの}しみですか。 Answer: the food (yudofu). Temples are 'also good' and the kimono is dropped this time."
            },
            {
              "type": "table",
              "headers": [
                "Question word",
                "Listen for",
                "Typical distractor"
              ],
              "rows": [
                [
                  "どうして / なぜ",
                  "〜から / 〜んだ / それで",
                  "a guess by the other person, then いや"
                ],
                [
                  "何{なに}が一番{いちばん}",
                  "やっぱり / 一番{いちばん}",
                  "〜もいいけど (also good, but)"
                ],
                [
                  "何{なに}を / どれを",
                  "the item after じゃあ / にする",
                  "items rejected with 〜はちょっと"
                ],
                [
                  "いつ / 何時{なんじ}",
                  "the final agreed time",
                  "the first time suggested"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "実{じつ}は、昨日{きのう}から熱{ねつ}があるんです。",
              "en": "Actually, I've had a fever since yesterday.",
              "note": "実{じつ}は often introduces the real reason."
            },
            {
              "type": "ex",
              "ja": "お寺{てら}もいいけど、やっぱり食{た}べ物{もの}かな。",
              "en": "Temples are nice too, but I guess it's the food after all."
            },
            {
              "type": "ex",
              "ja": "かさはあったんだけど、自転車{じてんしゃ}で来{こ}られなくなったから、バスにしたんだ。",
              "en": "I had an umbrella, but I couldn't come by bike, so I took the bus."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Use the reading time to underline the difference between the options. When you hear ううん, いや, それもあるけど or 〜んじゃなくて, the option just mentioned is out and the real answer is coming."
            },
            {
              "type": "scenario",
              "situation": "女「新{あたら}しいパソコン、どうして買{か}わなかったの？高{たか}かった？」男「値段{ねだん}はよかったんだけど、重{おも}すぎてね。毎日{まいにち}持{も}って歩{ある}くから。」",
              "question": "Why didn't he buy it?",
              "answer": "It was too heavy to carry every day. The price is mentioned but rejected (値段はよかったんだけど)."
            }
          ],
          "keyTerms": [
            {
              "term": "ポイント理解{りかい}",
              "def": "point comprehension: why / what / which"
            },
            {
              "term": "実{じつ}は",
              "def": "actually, the truth is — 実{じつ}は、行{い}けないんです。"
            },
            {
              "term": "それで",
              "def": "so, and that's why — それで遅{おく}れました。"
            },
            {
              "term": "戻{もど}る",
              "def": "go back, return — 家{いえ}に戻{もど}りました。"
            },
            {
              "term": "〜もいいけど",
              "def": "… is nice too, but — 海{うみ}もいいけど、山{やま}がいい。"
            },
            {
              "term": "今回{こんかい}",
              "def": "this time — 今回{こんかい}はやめます。"
            },
            {
              "term": "値段{ねだん}",
              "def": "price — 値段{ねだん}が高{たか}いです。"
            }
          ],
          "examTips": [
            "All options are usually mentioned; the answer follows a denial (いや / ううん).",
            "Use the reading time to see what makes the options different."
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
        },
        {
          "id": "4.2.2",
          "skill": "Understand casual contractions and sentence-final particles in conversation.",
          "title": "Casual speech and contractions",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "Friends and colleagues talking casually shorten their verbs. On paper you know 〜ておく and 〜てしまう; in listening you hear 〜とく and 〜ちゃう. N4 dialogues between friends use these all the time, so learn to hear the long form inside the short one."
            },
            {
              "type": "table",
              "headers": [
                "You hear",
                "Full form",
                "Meaning"
              ],
              "rows": [
                [
                  "〜てる",
                  "〜ている",
                  "is doing / is in a state"
                ],
                [
                  "〜とく",
                  "〜ておく",
                  "do in advance"
                ],
                [
                  "〜ちゃう / 〜じゃう",
                  "〜てしまう / 〜でしまう",
                  "end up doing; finish"
                ],
                [
                  "〜なきゃ",
                  "〜なければ(ならない)",
                  "have to"
                ],
                [
                  "〜なくちゃ",
                  "〜なくては(いけない)",
                  "have to"
                ],
                [
                  "〜って",
                  "〜と(言{い}う) / 〜という",
                  "(someone) says; quote"
                ],
                [
                  "〜んだ / 〜の？",
                  "〜のだ / 〜のですか",
                  "explanation / asking for one"
                ],
                [
                  "じゃ",
                  "では",
                  "well, then; (negative) じゃない"
                ]
              ]
            },
            {
              "type": "listen",
              "title": "Friends: a test moved forward",
              "lines": [
                {
                  "who": "マイ",
                  "ja": "ねえ、明日{あした}のテスト、勉強{べんきょう}しとかなきゃ。"
                },
                {
                  "who": "リナ",
                  "ja": "え、明日{あした}だっけ？来週{らいしゅう}って言{い}ってなかった？"
                },
                {
                  "who": "マイ",
                  "ja": "先生{せんせい}が急{きゅう}に変{か}えちゃったんだって。"
                },
                {
                  "who": "リナ",
                  "ja": "そうなんだ。がんばってね。"
                }
              ],
              "en": "Mai has to study because her teacher suddenly moved the test to tomorrow (it was going to be next week)."
            },
            {
              "type": "listen",
              "title": "End of the day at the office",
              "lines": [
                {
                  "who": "田中",
                  "ja": "リナさん、まだ残{のこ}ってるの？"
                },
                {
                  "who": "リナ",
                  "ja": "はい、このメールだけ送{おく}っちゃいます。"
                },
                {
                  "who": "田中",
                  "ja": "無理{むり}しなくていいよ。明日{あした}でも間{ま}に合{あ}うから。"
                },
                {
                  "who": "リナ",
                  "ja": "ありがとうございます。じゃあ、資料{しりょう}だけ保存{ほぞん}しといて、帰{かえ}ります。"
                }
              ],
              "en": "Rina decides to save her documents and go home; the email can wait until tomorrow."
            },
            {
              "type": "ex",
              "ja": "ごめん、宿題{しゅくだい}、家{いえ}に忘{わす}れてきちゃった。",
              "en": "Sorry, I've left my homework at home."
            },
            {
              "type": "ex",
              "ja": "田中{たなか}さん、今日{きょう}は来{こ}られないって。",
              "en": "Tanaka-san says he can't come today."
            },
            {
              "type": "ex",
              "ja": "もう十時{じゅうじ}だ。そろそろ寝{ね}なくちゃ。",
              "en": "It's already ten. I need to go to bed soon."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "〜って at the end of a sentence usually means 'I heard / someone said'. In the second dialogue, Rina's final plan is in 保存しといて、帰ります: save (保存しておいて) and go home, not send the email."
            },
            {
              "type": "scenario",
              "situation": "女「この資料{しりょう}、コピーしといてくれる？」",
              "question": "What is she asking?",
              "answer": "To make a copy of the document in advance (コピーしておいてくれる？). 〜とく = 〜ておく, and くれる？ makes it a casual request."
            }
          ],
          "keyTerms": [
            {
              "term": "〜てる",
              "def": "casual 〜ている — 何{なに}してるの？"
            },
            {
              "term": "〜とく",
              "def": "casual 〜ておく — 予約{よやく}しとくね。"
            },
            {
              "term": "〜ちゃう",
              "def": "casual 〜てしまう — 食{た}べちゃった。"
            },
            {
              "term": "〜なきゃ",
              "def": "casual 'have to' — 行{い}かなきゃ。"
            },
            {
              "term": "〜って",
              "def": "casual quote: they say — 雨{あめ}だって。"
            },
            {
              "term": "無理{むり}しない",
              "def": "don't overdo it — 無理{むり}しないでね。"
            },
            {
              "term": "保存{ほぞん}する",
              "def": "save (a file) — ファイルを保存{ほぞん}します。"
            }
          ],
          "examTips": [
            "Rebuild the full form in your head: しとかなきゃ = しておかなければ.",
            "〜って言ってた = someone said; the information is second-hand."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "JLPT: N1–N5 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            }
          ]
        }
      ]
    },
    {
      "id": "4.3",
      "title": "Utterance expressions and quick response (発話表現・即時応答)",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Choose what to say in an everyday situation (requests, offers, permission, set phrases).",
          "title": "What do you say? Utterance expressions",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "In 発話表現 you see a picture with an arrow pointing to one person and hear a short description of the situation. Then three phrases are played; you choose what that person says. Since we have no pictures here, our scenes are described in words. The key is the **function**: asking for something, offering, asking permission, or a fixed greeting."
            },
            {
              "type": "listen",
              "title": "Leaving the office before others",
              "lines": [
                {
                  "who": "ナレーター",
                  "ja": "会社{かいしゃ}で、先{さき}に帰{かえ}ります。何{なん}と言{い}いますか。"
                },
                {
                  "who": "1",
                  "ja": "お先{さき}に失礼{しつれい}します。"
                },
                {
                  "who": "2",
                  "ja": "いってきます。"
                },
                {
                  "who": "3",
                  "ja": "おじゃましました。"
                }
              ],
              "en": "Answer: 1. いってきます is for leaving home (you will come back), and おじゃましました is for leaving someone's house."
            },
            {
              "type": "listen",
              "title": "Borrowing a pen",
              "lines": [
                {
                  "who": "ナレーター",
                  "ja": "ペンを忘{わす}れました。となりの人{ひと}に何{なん}と言{い}いますか。"
                },
                {
                  "who": "1",
                  "ja": "ペンを貸{か}してもらえませんか。"
                },
                {
                  "who": "2",
                  "ja": "ペンを借{か}りてもらえませんか。"
                },
                {
                  "who": "3",
                  "ja": "ペンを貸{か}してあげましょうか。"
                }
              ],
              "en": "Answer: 1. You want the other person to lend (貸す) it to you. 借りてもらう would mean asking them to borrow one, and 貸してあげましょうか is an offer to lend yours."
            },
            {
              "type": "table",
              "headers": [
                "Situation",
                "Natural phrase"
              ],
              "rows": [
                [
                  "leaving work before others",
                  "お先{さき}に失礼{しつれい}します"
                ],
                [
                  "entering someone's home",
                  "おじゃまします"
                ],
                [
                  "entering a teacher's or boss's room",
                  "失礼{しつれい}します"
                ],
                [
                  "asking permission",
                  "〜てもいいですか / 〜てもよろしいですか"
                ],
                [
                  "offering help",
                  "〜ましょうか / 手伝{てつだ}いましょうか"
                ],
                [
                  "polite request",
                  "〜てもらえませんか / 〜ていただけませんか"
                ],
                [
                  "visiting a sick person",
                  "お大事{だいじ}に (said when leaving)"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "窓{まど}を開{あ}けてもいいですか。",
              "en": "May I open the window?"
            },
            {
              "type": "ex",
              "ja": "荷物{にもつ}、重{おも}そうですね。持{も}ちましょうか。",
              "en": "Your bags look heavy. Shall I carry them?"
            },
            {
              "type": "ex",
              "ja": "早{はや}くよくなってくださいね。お大事{だいじ}に。",
              "en": "Get well soon. Take care."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Decide the function before the options play: 'I want something' → 〜てもらえませんか; 'I'll do something for you' → 〜ましょうか; 'Is it OK if I …' → 〜てもいいですか. Wrong options are often the right words with the wrong direction (貸す / 借りる, あげる / もらう)."
            },
            {
              "type": "scenario",
              "situation": "Rina is at a café. The person at the next table has a free chair, and her friend is coming.",
              "question": "What does she say: この席{せき}、空{あ}いていますか / この席{せき}、座{すわ}りましょうか / この席{せき}、どうぞ?",
              "answer": "この席{せき}、空{あ}いていますか (Is this seat free?). 座りましょうか would be an odd offer, and どうぞ is what the other person would say."
            }
          ],
          "keyTerms": [
            {
              "term": "発話表現{はつわひょうげん}",
              "def": "utterance expressions: what do you say in this situation?"
            },
            {
              "term": "お先{さき}に失礼{しつれい}します",
              "def": "excuse me for leaving first (at work)"
            },
            {
              "term": "おじゃまします",
              "def": "said when entering someone's home"
            },
            {
              "term": "〜てもいいですか",
              "def": "may I … — 写真{しゃしん}を撮{と}ってもいいですか。"
            },
            {
              "term": "〜ましょうか",
              "def": "shall I … (offer) — 窓{まど}を閉{し}めましょうか。"
            },
            {
              "term": "〜てもらえませんか",
              "def": "could you … for me — 少{すこ}し待{ま}ってもらえませんか。"
            },
            {
              "term": "お大事{だいじ}に",
              "def": "take care (to someone who is ill)"
            }
          ],
          "examTips": [
            "Find the function first: request, offer, permission or greeting.",
            "Check direction words (貸す・借りる, あげる・もらう) in every option."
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
        },
        {
          "id": "4.3.2",
          "skill": "Choose the best reply to a single spoken line (quick response).",
          "title": "Quick response: choosing the reply",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "In 即時応答 you hear one short line and then three replies, with no picture and no printed text. You must react fast. Most lines are a question, a request, an offer, an invitation, an apology or thanks, and each has a small set of natural replies. Wrong replies often **repeat a word** from the line but answer a different function."
            },
            {
              "type": "listen",
              "title": "A request to the team lead",
              "lines": [
                {
                  "who": "女",
                  "ja": "田中{たなか}さん、この資料{しりょう}、見{み}ていただけますか。"
                },
                {
                  "who": "1",
                  "ja": "はい、いいですよ。そこに置{お}いておいてください。"
                },
                {
                  "who": "2",
                  "ja": "はい、見{み}てもらいました。"
                },
                {
                  "who": "3",
                  "ja": "いいえ、見{み}せてください。"
                }
              ],
              "en": "Answer: 1. It accepts the request. 2 repeats 見る in the wrong direction and tense; 3 makes no sense as a reply to a request."
            },
            {
              "type": "listen",
              "title": "Thanks after a meal",
              "lines": [
                {
                  "who": "男",
                  "ja": "今日{きょう}はごちそうさまでした。"
                },
                {
                  "who": "1",
                  "ja": "いただきます。"
                },
                {
                  "who": "2",
                  "ja": "いいえ、また来{き}てくださいね。"
                },
                {
                  "who": "3",
                  "ja": "はい、ごちそうしました。"
                }
              ],
              "en": "Answer: 2. The host modestly declines thanks and invites the guest again. いただきます is said before eating; 3 copies the word but is not a natural reply."
            },
            {
              "type": "table",
              "headers": [
                "You hear",
                "Natural replies"
              ],
              "rows": [
                [
                  "お先{さき}に失礼{しつれい}します。",
                  "お疲{つか}れさまでした。"
                ],
                [
                  "遅{おく}れてすみません。",
                  "いいえ、大丈夫{だいじょうぶ}ですよ。"
                ],
                [
                  "手伝{てつだ}いましょうか。",
                  "ありがとうございます。お願{ねが}いします。 / 大丈夫{だいじょうぶ}です。"
                ],
                [
                  "よかったら、いっしょに行{い}きませんか。",
                  "ええ、ぜひ。 / すみません、その日{ひ}はちょっと…。"
                ],
                [
                  "これ、つまらないものですが。",
                  "わあ、ありがとうございます。"
                ],
                [
                  "いつ日本{にほん}に来{き}たんですか。",
                  "去年{きょねん}の四月{しがつ}です。"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "すみません、その日{ひ}はちょっと用事{ようじ}があって…。",
              "en": "Sorry, I have something on that day…",
              "note": "The polite way to decline: ちょっと + trailing off."
            },
            {
              "type": "ex",
              "ja": "お疲{つか}れさまでした。気{き}をつけて帰{かえ}ってくださいね。",
              "en": "Thanks for your hard work. Get home safely."
            },
            {
              "type": "ex",
              "ja": "いいえ、大丈夫{だいじょうぶ}ですよ。まだ始{はじ}まっていませんから。",
              "en": "No problem. It hasn't started yet."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Name the function of the line in one word (request? invitation? apology?) before the replies start. Be suspicious of a reply that repeats the key word of the line: it is the most common trap in 即時応答."
            },
            {
              "type": "scenario",
              "situation": "You hear: 「この席{せき}、空{あ}いていますか。」 Replies: 1 はい、どうぞ。 2 はい、空{あ}けました。 3 いいえ、座{すわ}りません。",
              "question": "Which reply is natural?",
              "answer": "1 はい、どうぞ. 2 copies 空く in the wrong form (空けました = I emptied it), and 3 answers a different question."
            }
          ],
          "keyTerms": [
            {
              "term": "即時応答{そくじおうとう}",
              "def": "quick response: choose the best reply to one line"
            },
            {
              "term": "お疲{つか}れさまでした",
              "def": "thanks for your work (reply to お先に失礼します)"
            },
            {
              "term": "ごちそうさまでした",
              "def": "thank you for the meal"
            },
            {
              "term": "その日{ひ}はちょっと…",
              "def": "that day is a bit … (polite refusal)"
            },
            {
              "term": "用事{ようじ}",
              "def": "errand, something to do — 用事{ようじ}があります。"
            },
            {
              "term": "つまらないものですが",
              "def": "it's only a small thing (when giving a gift)"
            },
            {
              "term": "気{き}をつけて",
              "def": "take care — 気{き}をつけて帰{かえ}ってね。"
            }
          ],
          "examTips": [
            "Name the function first; then the right reply is usually obvious.",
            "Replies that echo a word from the line are often traps."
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
      "id": "d4-q1",
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "easy",
      "audio": [
        {
          "who": "男",
          "ja": "リナさん、お客様{きゃくさま}が来{く}る前{まえ}に、ちょっと手伝{てつだ}ってくれる？"
        },
        {
          "who": "女",
          "ja": "はい。お茶{ちゃ}を用意{ようい}しましょうか。"
        },
        {
          "who": "男",
          "ja": "お茶{ちゃ}はあとでいいよ。先{さき}に会議室{かいぎしつ}の机{つくえ}を並{なら}べてくれる？"
        },
        {
          "who": "女",
          "ja": "わかりました。資料{しりょう}も机{つくえ}の上{うえ}に置{お}きますか。"
        },
        {
          "who": "男",
          "ja": "資料{しりょう}は僕{ぼく}が持{も}っていくから大丈夫{だいじょうぶ}。"
        }
      ],
      "question": "Listen. What will the woman do first?",
      "options": [
        "Arrange the desks in the meeting room.",
        "Make tea for the guests.",
        "Put documents on the desks.",
        "Fetch the documents."
      ],
      "answer": [
        0
      ],
      "explanation": "Script: 男「…ちょっと手伝ってくれる？」女「お茶を用意しましょうか。」男「お茶はあとでいいよ。先に会議室の机を並べてくれる？」女「資料も机の上に置きますか。」男「資料は僕が持っていくから大丈夫。」 Tea can wait (あとでいい), the man brings the documents himself (大丈夫), so first she arranges the desks (先に…並べて)."
    },
    {
      "id": "d4-q2",
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "原",
          "ja": "明日{あした}のパーティー、マイさんは飲{の}み物{もの}をお願{ねが}いできる？"
        },
        {
          "who": "マイ",
          "ja": "はい。ジュースとお茶{ちゃ}でいいですか。"
        },
        {
          "who": "原",
          "ja": "お茶{ちゃ}はたくさんあるから、ジュースだけでいいわ。あと、紙{かみ}のコップもお願{ねが}い。"
        },
        {
          "who": "マイ",
          "ja": "わかりました。お皿{さら}はどうしますか。"
        },
        {
          "who": "原",
          "ja": "お皿{さら}はリナさんが買{か}ってくるって。"
        }
      ],
      "question": "Listen. What will Mai buy?",
      "options": [
        "Juice and tea",
        "Paper cups and plates",
        "Tea and plates",
        "Juice and paper cups"
      ],
      "answer": [
        3
      ],
      "explanation": "Script: 原「…飲み物をお願いできる？」マイ「ジュースとお茶でいいですか。」原「お茶はたくさんあるから、ジュースだけでいいわ。あと、紙のコップもお願い。」マイ「お皿はどうしますか。」原「お皿はリナさんが買ってくるって。」 Tea is cancelled and plates are Rina's job, so Mai buys juice and paper cups."
    },
    {
      "id": "d4-q3",
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "easy",
      "audio": [
        {
          "who": "女",
          "ja": "明日{あした}、駅{えき}に九時{くじ}でいい？"
        },
        {
          "who": "男",
          "ja": "うーん、九時{くじ}はちょっと早{はや}いな。十時{じゅうじ}はどう？"
        },
        {
          "who": "女",
          "ja": "十時{じゅうじ}だと、お寺{てら}が込{こ}むよ。九時半{くじはん}にしない？"
        },
        {
          "who": "男",
          "ja": "わかった。じゃあ、九時半{くじはん}ね。"
        }
      ],
      "question": "Listen. What time will they meet?",
      "options": [
        "9:00",
        "10:00",
        "9:30",
        "10:30"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: 女「明日、駅に九時でいい？」男「九時はちょっと早いな。十時はどう？」女「十時だと、お寺が込むよ。九時半にしない？」男「わかった。じゃあ、九時半ね。」 Nine is too early, ten is too crowded; they settle on 九時半 (9:30) after じゃあ."
    },
    {
      "id": "d4-q4",
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "男",
          "ja": "すみません、このかさ、いくらですか。"
        },
        {
          "who": "女",
          "ja": "千二百円{せんにひゃくえん}です。こちらの小{ちい}さいのは八百円{はっぴゃくえん}です。"
        },
        {
          "who": "男",
          "ja": "じゃあ、大{おお}きいのを二本{にほん}ください。"
        }
      ],
      "question": "Listen. How much does the man pay?",
      "options": [
        "1,200 yen",
        "1,600 yen",
        "2,000 yen",
        "2,400 yen"
      ],
      "answer": [
        3
      ],
      "explanation": "Script: 男「このかさ、いくらですか。」女「千二百円です。こちらの小さいのは八百円です。」男「じゃあ、大きいのを二本ください。」 Two large umbrellas at 1,200 yen = 2,400 yen. 1,600 yen is two small ones; 2,000 yen is one of each."
    },
    {
      "id": "d4-q5",
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "女",
          "ja": "引{ひ}っ越{こ}しはいつですか。"
        },
        {
          "who": "男",
          "ja": "最初{さいしょ}は三日{みっか}の予定{よてい}だったんですが、トラックが空{あ}いていなくて、八日{ようか}になりました。"
        }
      ],
      "question": "Listen. On which day of the month is the man moving?",
      "options": [
        "The 3rd",
        "The 4th",
        "The 8th",
        "The 20th"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: 女「引っ越しはいつですか。」男「最初は三日の予定だったんですが、トラックが空いていなくて、八日になりました。」 三日 (みっか, 3rd) was the old plan; it changed to 八日 (ようか, 8th). ようか is easy to confuse with よっか (4th)."
    },
    {
      "id": "d4-q6",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "easy",
      "audio": [
        {
          "who": "男",
          "ja": "マイさん、昨日{きのう}のパーティー、どうして来{こ}なかったの？忙{いそが}しかった？"
        },
        {
          "who": "女",
          "ja": "ううん、行{い}くつもりだったんだけど、急{きゅう}に熱{ねつ}が出{で}ちゃって。"
        },
        {
          "who": "男",
          "ja": "えっ、大丈夫{だいじょうぶ}？"
        },
        {
          "who": "女",
          "ja": "うん、もう下{さ}がったよ。"
        }
      ],
      "question": "Listen. Why didn't Mai come to the party?",
      "options": [
        "She was busy.",
        "She suddenly got a fever.",
        "She forgot about it.",
        "She had a part-time shift."
      ],
      "answer": [
        1
      ],
      "explanation": "Script: 男「どうして来なかったの？忙しかった？」女「ううん、行くつもりだったんだけど、急に熱が出ちゃって。」 'Busy' is the man's guess, denied by ううん; the reason is 急に熱が出ちゃって (I suddenly got a fever)."
    },
    {
      "id": "d4-q7",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "女",
          "ja": "木村{きむら}さん、新{あたら}しいアプリのデザイン、どこが一番{いちばん}大変{たいへん}でしたか。"
        },
        {
          "who": "男",
          "ja": "色{いろ}を決{き}めるのも時間{じかん}がかかったけど、一番{いちばん}大変{たいへん}だったのは、ボタンの場所{ばしょ}かな。何回{なんかい}も変{か}えたからね。"
        }
      ],
      "question": "Listen. What was hardest for Kimura-san?",
      "options": [
        "Deciding where to put the buttons.",
        "Writing the text.",
        "Choosing the colours.",
        "Drawing the logo."
      ],
      "answer": [
        0
      ],
      "explanation": "Script: 女「どこが一番大変でしたか。」男「色を決めるのも時間がかかったけど、一番大変だったのは、ボタンの場所かな。何回も変えたからね。」 Colours took time too (〜も…けど), but 一番大変だった is the button positions."
    },
    {
      "id": "d4-q8",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "男",
          "ja": "リナさん、京都{きょうと}のお土産{みやげ}、何{なに}にしたの？"
        },
        {
          "who": "女",
          "ja": "最初{さいしょ}はお菓子{かし}にしようと思{おも}ったんですが、みんなで分{わ}けにくいので、お茶{ちゃ}にしました。"
        },
        {
          "who": "男",
          "ja": "へえ、いいね。"
        }
      ],
      "question": "Listen. What souvenir did Rina choose?",
      "options": [
        "Sweets",
        "Tea",
        "Chopsticks",
        "A fan"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: 男「京都のお土産、何にしたの？」女「最初はお菓子にしようと思ったんですが、みんなで分けにくいので、お茶にしました。」 Sweets were her first idea (最初は…と思った), but she chose tea (お茶にしました) because sweets are hard to share."
    },
    {
      "id": "d4-q9",
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "女",
          "ja": "ねえ、レポート、もう出{だ}しちゃった？"
        },
        {
          "who": "男",
          "ja": "ううん、まだ。今晩{こんばん}やっとかなきゃ。明日{あした}までだって。"
        }
      ],
      "question": "Listen. Which is true?",
      "options": [
        "He has already handed in the report.",
        "He must do the report tonight; it is due tomorrow.",
        "The report is due tonight.",
        "She hasn't started her report yet."
      ],
      "answer": [
        1
      ],
      "explanation": "Script: 女「レポート、もう出しちゃった？」男「ううん、まだ。今晩やっとかなきゃ。明日までだって。」 やっとかなきゃ = やっておかなければ (I have to do it tonight), and 明日までだって = I hear it's due tomorrow."
    },
    {
      "id": "d4-q10",
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "男",
          "ja": "田中{たなか}さん、今日{きょう}の飲{の}み会{かい}、来{こ}られないって。"
        },
        {
          "who": "女",
          "ja": "えー、残念{ざんねん}。仕事{しごと}？"
        },
        {
          "who": "男",
          "ja": "うん、大阪{おおさか}の出張{しゅっちょう}が長{なが}くなっちゃったんだって。"
        }
      ],
      "question": "Listen. Why can't Tanaka-san come tonight?",
      "options": [
        "His business trip to Osaka has run long.",
        "He is ill.",
        "He forgot about the party.",
        "He has a family event."
      ],
      "answer": [
        0
      ],
      "explanation": "Script: 男「田中さん、今日の飲み会、来られないって。」女「仕事？」男「うん、大阪の出張が長くなっちゃったんだって。」 〜って reports what Tanaka-san said; 長くなっちゃった = 長くなってしまった (ran longer than planned)."
    },
    {
      "id": "d4-q11",
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "easy",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "友{とも}だちの家{いえ}に入{はい}ります。何{なん}と言{い}いますか。"
        },
        {
          "who": "1",
          "ja": "いってらっしゃい。"
        },
        {
          "who": "2",
          "ja": "おじゃまします。"
        },
        {
          "who": "3",
          "ja": "ただいま。"
        },
        {
          "who": "4",
          "ja": "お帰{かえ}りなさい。"
        }
      ],
      "question": "Listen to the situation and the four phrases. Which phrase is right?",
      "options": [
        "1",
        "2",
        "3",
        "4"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: 友だちの家に入ります。何と言いますか。 1 いってらっしゃい。 2 おじゃまします。 3 ただいま。 4 お帰りなさい。 Entering someone else's home: おじゃまします. ただいま is for coming back to your own home."
    },
    {
      "id": "d4-q12",
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "先生{せんせい}の部屋{へや}で、窓{まど}を開{あ}けたいです。何{なん}と言{い}いますか。"
        },
        {
          "who": "1",
          "ja": "窓{まど}を開{あ}けてもよろしいですか。"
        },
        {
          "who": "2",
          "ja": "窓{まど}が開{あ}いていますか。"
        },
        {
          "who": "3",
          "ja": "窓{まど}を開{あ}けてあげます。"
        },
        {
          "who": "4",
          "ja": "窓{まど}を開{あ}けたことがありますか。"
        }
      ],
      "question": "Listen to the situation and the four phrases. Which phrase is right?",
      "options": [
        "1",
        "2",
        "3",
        "4"
      ],
      "answer": [
        0
      ],
      "explanation": "Script: 先生の部屋で、窓を開けたいです。 1 窓を開けてもよろしいですか。 2 窓が開いていますか。 3 窓を開けてあげます。 4 窓を開けたことがありますか。 You want permission: 〜てもよろしいですか (polite 〜てもいいですか). 開けてあげます sounds pushy to a teacher."
    },
    {
      "id": "d4-q13",
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "同僚{どうりょう}が重{おも}そうな箱{はこ}を運{はこ}んでいます。何{なん}と言{い}いますか。"
        },
        {
          "who": "1",
          "ja": "運{はこ}んでもらいましょうか。"
        },
        {
          "who": "2",
          "ja": "手伝{てつだ}いましょうか。"
        },
        {
          "who": "3",
          "ja": "運{はこ}んでくれませんか。"
        },
        {
          "who": "4",
          "ja": "手伝{てつだ}ってください。"
        }
      ],
      "question": "Listen to the situation and the four phrases. Which phrase is right?",
      "options": [
        "1",
        "2",
        "3",
        "4"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: 同僚が重そうな箱を運んでいます。 1 運んでもらいましょうか。 2 手伝いましょうか。 3 運んでくれませんか。 4 手伝ってください。 You are offering help: 〜ましょうか. Options 3 and 4 ask the colleague to help you, the wrong direction."
    },
    {
      "id": "d4-q14",
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "easy",
      "audio": [
        {
          "who": "男",
          "ja": "遅{おく}れてすみません。"
        },
        {
          "who": "1",
          "ja": "はい、遅{おく}れました。"
        },
        {
          "who": "2",
          "ja": "どういたしまして。"
        },
        {
          "who": "3",
          "ja": "いいえ、大丈夫{だいじょうぶ}ですよ。"
        },
        {
          "who": "4",
          "ja": "遅{おく}れてもいいですか。"
        }
      ],
      "question": "Listen to the line and the four replies. Which reply is best?",
      "options": [
        "1",
        "2",
        "3",
        "4"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: 男「遅れてすみません。」 1 はい、遅れました。 2 どういたしまして。 3 いいえ、大丈夫ですよ。 4 遅れてもいいですか。 An apology is answered with いいえ、大丈夫ですよ. どういたしまして answers thanks, not an apology; 1 and 4 echo 遅れる."
    },
    {
      "id": "d4-q15",
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "easy",
      "audio": [
        {
          "who": "女",
          "ja": "よかったら、週末{しゅうまつ}いっしょに映画{えいが}を見{み}に行{い}きませんか。"
        },
        {
          "who": "1",
          "ja": "ええ、行{い}きませんよ。"
        },
        {
          "who": "2",
          "ja": "いいですね。ぜひ。"
        },
        {
          "who": "3",
          "ja": "はい、見{み}に行{い}きました。"
        },
        {
          "who": "4",
          "ja": "映画{えいが}はよかったですね。"
        }
      ],
      "question": "Listen to the line and the four replies. Which reply is best?",
      "options": [
        "1",
        "2",
        "3",
        "4"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: 女「よかったら、週末いっしょに映画を見に行きませんか。」 1 ええ、行きませんよ。 2 いいですね。ぜひ。 3 はい、見に行きました。 4 映画はよかったですね。 〜ませんか is an invitation, not a negative question: accept with いいですね、ぜひ. 3 and 4 use the past tense for a future plan."
    },
    {
      "id": "d4-q16",
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "easy",
      "audio": [
        {
          "who": "男",
          "ja": "お先{さき}に失礼{しつれい}します。"
        },
        {
          "who": "1",
          "ja": "失礼{しつれい}しました。"
        },
        {
          "who": "2",
          "ja": "いってきます。"
        },
        {
          "who": "3",
          "ja": "お先{さき}にどうぞ。"
        },
        {
          "who": "4",
          "ja": "お疲{つか}れさまでした。"
        }
      ],
      "question": "Listen to the line and the four replies. Which reply is best?",
      "options": [
        "1",
        "2",
        "3",
        "4"
      ],
      "answer": [
        3
      ],
      "explanation": "Script: 男「お先に失礼します。」 1 失礼しました。 2 いってきます。 3 お先にどうぞ。 4 お疲れさまでした。 The set reply to a colleague leaving first is お疲れさまでした. お先にどうぞ ('after you') echoes お先 but means something else."
    },
    {
      "id": "d4-q17",
      "skill": "4.3.2",
      "type": "multi",
      "difficulty": "medium",
      "audio": [
        {
          "who": "女",
          "ja": "その荷物{にもつ}、重{おも}そうですね。手伝{てつだ}いましょうか。"
        }
      ],
      "question": "Listen to the line. Which TWO replies are natural?",
      "options": [
        "ありがとうございます。お願{ねが}いします。",
        "はい、手伝{てつだ}いましょう。",
        "大丈夫{だいじょうぶ}です。見{み}た目{め}より軽{かる}いですから。",
        "いいえ、手伝{てつだ}ってください。",
        "はい、手伝{てつだ}ってあげます。"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Script: 女「その荷物、重そうですね。手伝いましょうか。」 An offer can be accepted (ありがとうございます。お願いします) or politely declined (大丈夫です…). The other replies repeat 手伝う in forms that do not answer an offer."
    }
  ]
};
