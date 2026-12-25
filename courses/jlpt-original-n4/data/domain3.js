/* JLPT Original N4 · Domain 3: Reading (読解). Every passage is invented by Learn With RK (CONTRIBUTING.md).
   Furigana: 漢字{かんじ}. Question passages use the `passage` field (scripts/jlpt_engine_ext.py). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Reading (読解)",
  "weight": 15,
  "summary": "Reading shares the 55-minute second paper with grammar, so time is tight. N4 has three reading question types: short texts of about 100–200 characters with one question each (notices, memos, emails), a mid-length text of about 450 characters with several questions (an essay or diary), and information retrieval, where you find the facts that match a person's conditions in a timetable, an ad or a schedule. This domain shows how to read each type with original passages from Rina's world.",
  "objectives": [
    "Find the instruction, change or request in a short notice, memo or email.",
    "Follow reasons, feelings and reference words (それ, その…) in a mid-length text.",
    "Match a person's conditions against a timetable, price list or ad.",
    "Use the question first, then scan for the key sentence, to save time."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Read short texts: notices, memos and emails",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Find the key instruction in a short notice or memo.",
          "title": "Notices and memos",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "A short-text question (内容理解・短文) gives you one notice, memo or message and asks one question: usually **what must someone do** or **which statement is true**. The text is short, so the trap is not length but detail: a time limit, an exception, or who the instruction is for."
            },
            {
              "type": "h",
              "text": "Passage: a notice from Hara-san"
            },
            {
              "type": "ex",
              "ja": "シェアハウスのみなさんへ　来週{らいしゅう}の水曜日{すいようび}、午前{ごぜん}十時{じゅうじ}から午後{ごご}三時{さんじ}まで、水道{すいどう}の工事{こうじ}があります。この時間{じかん}は、台所{だいどころ}とおふろの水{みず}が使{つか}えません。",
              "en": "To everyone in the share house: next Wednesday, from 10 a.m. to 3 p.m., there will be work on the water pipes. During this time the kitchen and bath water cannot be used."
            },
            {
              "type": "ex",
              "ja": "水{みず}が必要{ひつよう}な人{ひと}は、火曜日{かようび}の夜{よる}までにペットボトルの水{みず}を買{か}っておいてください。洗濯{せんたく}は水曜日{すいようび}の夕方{ゆうがた}からできます。原{はら}",
              "en": "Anyone who needs water, please buy bottled water by Tuesday night. You can do laundry from Wednesday evening. — Hara"
            },
            {
              "type": "scenario",
              "situation": "Question: この お知{し}らせを 読{よ}んで、水{みず}が必要{ひつよう}な人{ひと}は 何{なに}を しなければ なりませんか。",
              "question": "What must people who need water do?",
              "answer": "Buy bottled water by Tuesday night (火曜日{かようび}の夜{よる}までに…買{か}っておいてください). The tempting wrong answer is 'do laundry on Wednesday evening': that is something they may do, not something they must do."
            },
            {
              "type": "h",
              "text": "Words that carry the instruction"
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Meaning",
                "Why it matters"
              ],
              "rows": [
                [
                  "お知{し}らせ",
                  "notice",
                  "title of most notices"
                ],
                [
                  "〜までに",
                  "by (a deadline)",
                  "the deadline is often the answer"
                ],
                [
                  "〜てください / 〜ないでください",
                  "please do / don't",
                  "the instruction itself"
                ],
                [
                  "ただし",
                  "however, but (exception)",
                  "the exception is a favourite question"
                ],
                [
                  "〜こと",
                  "rule ending (must …)",
                  "ごみは分{わ}けること = sort your rubbish"
                ],
                [
                  "必要{ひつよう}な人{ひと}は",
                  "those who need …",
                  "the instruction is only for some people"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "会議室{かいぎしつ}は自由{じゆう}に使{つか}えます。ただし、使{つか}ったあとは必{かなら}ず電気{でんき}を消{け}すこと。",
              "en": "The meeting room is free to use. However, always switch off the lights after using it."
            },
            {
              "type": "ex",
              "ja": "三階{さんがい}のプリンターが壊{こわ}れているので、今週{こんしゅう}は二階{にかい}のプリンターを使{つか}ってください。",
              "en": "The third-floor printer is broken, so please use the second-floor printer this week."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Read the question before the text. If it asks 'what must you do', hunt for 〜てください, 〜こと and 〜までに. If it asks 'which is true', check every option against one sentence of the text; wrong options usually change a day, a time or who does it."
            }
          ],
          "keyTerms": [
            {
              "term": "お知{し}らせ",
              "def": "notice, announcement — 工事{こうじ}のお知{し}らせ"
            },
            {
              "term": "〜までに",
              "def": "by (deadline) — 金曜日{きんようび}までに出{だ}してください。"
            },
            {
              "term": "ただし",
              "def": "however (exception) — ただし、日曜日{にちようび}は休{やす}みです。"
            },
            {
              "term": "必要{ひつよう}",
              "def": "necessary — パスポートが必要{ひつよう}です。"
            },
            {
              "term": "工事{こうじ}",
              "def": "construction work — 道{みち}の工事{こうじ}"
            },
            {
              "term": "自由{じゆう}に",
              "def": "freely — 自由{じゆう}に使{つか}ってください。"
            },
            {
              "term": "〜こと",
              "def": "rule ending: must — 九時{くじ}までに来{く}ること。"
            }
          ],
          "examTips": [
            "Deadlines (〜までに) and exceptions (ただし) are where most short-text questions are decided.",
            "Check who the instruction is for: 必要な人は, 初めての人は, 学生は."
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
          "id": "3.1.2",
          "skill": "Work out who must do what in a short email or chat message.",
          "title": "Emails and messages",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Emails and chat messages often contain **a change** (a new time or place) and **requests** to several people. The question usually asks what one person must do. Read with a pen: mark each name and the request next to it."
            },
            {
              "type": "h",
              "text": "Passage: an email from Tanaka-san"
            },
            {
              "type": "ex",
              "ja": "件名{けんめい}：金曜日{きんようび}の会議{かいぎ}について　チームのみなさん、金曜日{きんようび}の会議{かいぎ}ですが、お客様{きゃくさま}の都合{つごう}で、午後{ごご}二時{にじ}からに変{か}わりました。場所{ばしょ}は同{おな}じ三階{さんがい}の会議室{かいぎしつ}です。",
              "en": "Subject: About Friday's meeting. Team, Friday's meeting has moved to 2 p.m. because of the client's schedule. The place is the same: the third-floor meeting room."
            },
            {
              "type": "ex",
              "ja": "リナさんは、新{あたら}しいアプリの説明{せつめい}をお願{ねが}いします。資料{しりょう}は木曜日{もくようび}までに私{わたし}に送{おく}ってください。木村{きむら}さんは、デザインの資料{しりょう}を十部{じゅうぶ}コピーしておいてください。田中{たなか}",
              "en": "Rina, please present the new app. Send me your documents by Thursday. Kimura-san, please make ten copies of the design documents in advance. — Tanaka"
            },
            {
              "type": "scenario",
              "situation": "Question: リナさんは 木曜日{もくようび}までに 何{なに}を しますか。",
              "question": "What does Rina do by Thursday?",
              "answer": "Send her documents to Tanaka-san. Copying ten sets is Kimura-san's job, a classic trap: the right action, but for the wrong person."
            },
            {
              "type": "h",
              "text": "Email phrases"
            },
            {
              "type": "table",
              "headers": [
                "Phrase",
                "Meaning"
              ],
              "rows": [
                [
                  "件名{けんめい}",
                  "subject line"
                ],
                [
                  "〜について",
                  "about, regarding"
                ],
                [
                  "〜ですが、",
                  "(introduces the topic) about …,"
                ],
                [
                  "〜に変{か}わりました / 変更{へんこう}になりました",
                  "has changed to"
                ],
                [
                  "〜ではなく",
                  "not … but"
                ],
                [
                  "お願{ねが}いします / 〜てもらえますか",
                  "please / could you"
                ],
                [
                  "返事{へんじ}をください",
                  "please reply"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Passage: a chat message from Mai"
            },
            {
              "type": "ex",
              "ja": "リナ、ごめん！今日{きょう}の映画{えいが}、急{きゅう}にバイトが入{はい}っちゃって、行{い}けなくなった。明日{あした}の夜{よる}はどう？チケットはまだ買{か}ってないから、大丈夫{だいじょうぶ}だよ。",
              "en": "Rina, sorry! I suddenly got a part-time shift, so I can't make today's film. How about tomorrow night? I haven't bought the tickets yet, so it's fine."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "In casual messages, watch for contracted forms: 入っちゃって = 入ってしまって, 買ってない = 買っていない. The question 'what does Mai suggest?' is answered by the sentence ending in 〜はどう？ or 〜ない？"
            }
          ],
          "keyTerms": [
            {
              "term": "件名{けんめい}",
              "def": "subject (of an email)"
            },
            {
              "term": "〜について",
              "def": "about — 旅行{りょこう}についてのメール"
            },
            {
              "term": "変{か}わる",
              "def": "change — 時間{じかん}が変{か}わりました。"
            },
            {
              "term": "〜ではなく",
              "def": "not … but — 月曜日{げつようび}ではなく火曜日{かようび}です。"
            },
            {
              "term": "返事{へんじ}",
              "def": "reply — 早{はや}く返事{へんじ}をください。"
            },
            {
              "term": "急{きゅう}に",
              "def": "suddenly — 急{きゅう}に雨{あめ}が降{ふ}ってきました。"
            },
            {
              "term": "〜部{ぶ}",
              "def": "counter for copies — 資料{しりょう}を五部{ごぶ}コピーします。"
            }
          ],
          "examTips": [
            "Mark each name with its request; the wrong options often give another person's task.",
            "If the time or place changes, the new information comes after に変わりました or ではなく."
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
      "id": "3.2",
      "title": "Read mid-length texts: essays and blogs",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Follow the story, reasons and feelings in a mid-length essay.",
          "title": "Essays and diaries",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "The mid-length text (内容理解・中文) is about 450 characters with three or four questions, which usually go **in the order of the text**: an early detail, a reason (なぜ), a reference word or feeling, and finally the writer's main point, often in the last paragraph. Here is Rina's essay for her Japanese class."
            },
            {
              "type": "h",
              "text": "Passage: わたしの好{す}きな場所{ばしょ}"
            },
            {
              "type": "ex",
              "ja": "わたしは四月{しがつ}に日本{にほん}に来{き}て、東京{とうきょう}の会社{かいしゃ}で働{はたら}いています。会社{かいしゃ}の近{ちか}くに小{ちい}さいカフェがあって、わたしは毎朝{まいあさ}そこでコーヒーを飲{の}んでから会社{かいしゃ}へ行{い}きます。",
              "en": "I came to Japan in April and work at a company in Tokyo. There's a small café near the office, and every morning I have coffee there before going to work."
            },
            {
              "type": "ex",
              "ja": "初{はじ}めてそのカフェに行{い}ったとき、わたしは日本語{にほんご}がほとんど話{はな}せませんでした。メニューも読{よ}めなかったので、写真{しゃしん}を指{ゆび}でさして注文{ちゅうもん}しました。すると、店{みせ}の人{ひと}が「ホットですか、アイスですか」とゆっくり聞{き}いてくれました。わたしはそれがとてもうれしかったです。",
              "en": "The first time I went, I could hardly speak Japanese. I couldn't read the menu either, so I ordered by pointing at a photo. Then the staff member asked me slowly, 'Hot or iced?' That made me very happy."
            },
            {
              "type": "ex",
              "ja": "それから、店{みせ}の人{ひと}は毎朝{まいあさ}一{ひと}つずつ新{あたら}しい言葉{ことば}を教{おし}えてくれるようになりました。今{いま}では、天気{てんき}や週末{しゅうまつ}の予定{よてい}について、少{すこ}し話{はな}せるようになりました。",
              "en": "After that, the staff member started teaching me one new word every morning. Now I can talk a little about the weather and my weekend plans."
            },
            {
              "type": "ex",
              "ja": "あのカフェは、わたしにとってコーヒーを飲{の}む場所{ばしょ}だけではありません。小{ちい}さな日本語{にほんご}の教室{きょうしつ}なのです。",
              "en": "For me, that café is not just a place to drink coffee. It is a small Japanese classroom."
            },
            {
              "type": "table",
              "headers": [
                "Question type",
                "Typical stem",
                "Where to look"
              ],
              "rows": [
                [
                  "Detail",
                  "〜は いつ / どこで …しましたか",
                  "the paragraph with that time or place"
                ],
                [
                  "Reason",
                  "どうして …ですか",
                  "just before 〜ので / 〜から / 〜のです"
                ],
                [
                  "Reference word",
                  "「それ」は 何{なん}ですか",
                  "the sentence just before それ"
                ],
                [
                  "Feeling",
                  "どんな 気持{きも}ちでしたか",
                  "adjectives: うれしい, さびしい, 安心{あんしん}する"
                ],
                [
                  "Main point",
                  "この人{ひと}が 一番{いちばん} 言{い}いたいことは 何{なん}ですか",
                  "the last paragraph, often with 〜のです"
                ]
              ]
            },
            {
              "type": "scenario",
              "situation": "Question: 「それ」は どんな ことですか。 (second paragraph)",
              "question": "What does それ refer to?",
              "answer": "The staff member asking her slowly, 'Hot or iced?' (店{みせ}の人{ひと}がゆっくり聞{き}いてくれたこと). それ points back to the sentence just before it, not to the menu she couldn't read."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "The last paragraph usually holds the main point, often with 〜のです or 〜と思います. Options that are true details from earlier paragraphs are the trap for 'what does the writer most want to say?'."
            }
          ],
          "keyTerms": [
            {
              "term": "ほとんど〜ない",
              "def": "hardly, almost not — ほとんど話{はな}せませんでした。"
            },
            {
              "term": "注文{ちゅうもん}する",
              "def": "order (food, goods) — コーヒーを注文{ちゅうもん}しました。"
            },
            {
              "term": "すると",
              "def": "and then, thereupon — ボタンを押{お}した。すると、ドアが開{あ}いた。"
            },
            {
              "term": "〜ずつ",
              "def": "each, at a time — 一{ひと}つずつ覚{おぼ}えます。"
            },
            {
              "term": "〜にとって",
              "def": "for, to (someone) — わたしにとって大切{たいせつ}な場所{ばしょ}"
            },
            {
              "term": "〜だけではない",
              "def": "not only — 安{やす}いだけではありません。"
            },
            {
              "term": "言葉{ことば}",
              "def": "word, language — 新{あたら}しい言葉{ことば}"
            }
          ],
          "examTips": [
            "Questions follow the order of the text: use that to find the right paragraph fast.",
            "For それ / その, look at the sentence just before; for main point, look at the end."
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
        },
        {
          "id": "3.2.2",
          "skill": "Track reference words, reasons and the writer's change of mind in a blog post.",
          "title": "Reference words and reasons",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "N4 texts often tell a small story with a turn: something goes wrong, someone reacts, and the writer learns something. The questions test whether you can follow **reference words** (この, その, それ) and **reasons** across sentences. Here is Mai's blog post."
            },
            {
              "type": "h",
              "text": "Passage: はじめてのアルバイト"
            },
            {
              "type": "ex",
              "ja": "先月{せんげつ}から、駅前{えきまえ}のパン屋{や}でアルバイトをしています。朝{あさ}六時{ろくじ}から九時{くじ}までなので、大学{だいがく}の授業{じゅぎょう}の前{まえ}に働{はたら}けます。",
              "en": "Since last month I've had a part-time job at the bakery in front of the station. It's from 6 to 9 a.m., so I can work before my university classes."
            },
            {
              "type": "ex",
              "ja": "始{はじ}めた日{ひ}、わたしは大{おお}きな失敗{しっぱい}をしてしまいました。お客様{きゃくさま}にお釣{つ}りを百円{ひゃくえん}多{おお}く渡{わた}してしまったのです。店長{てんちょう}に話{はな}したら、しかられると思{おも}っていました。",
              "en": "On my first day I made a big mistake. I gave a customer 100 yen too much change. I thought I would be scolded if I told the manager."
            },
            {
              "type": "ex",
              "ja": "でも、店長{てんちょう}は怒{おこ}りませんでした。「だれでも最初{さいしょ}は失敗{しっぱい}するよ。大切{たいせつ}なのは、すぐに話{はな}すことだ」と言{い}ってくれました。わたしはその言葉{ことば}を聞{き}いて、安心{あんしん}しました。",
              "en": "But the manager didn't get angry. She said, 'Everyone makes mistakes at first. What matters is telling someone straight away.' Hearing those words, I felt relieved."
            },
            {
              "type": "ex",
              "ja": "それから、お金{かね}を渡{わた}す前{まえ}に、必{かなら}ず二回{にかい}数{かぞ}えるようにしています。今{いま}は、失敗{しっぱい}したら、すぐに人{ひと}に話{はな}そうと思{おも}っています。",
              "en": "Since then I always count money twice before handing it over. Now I think that if I make a mistake, I'll tell someone straight away."
            },
            {
              "type": "table",
              "headers": [
                "Marker",
                "What it does",
                "Where the answer is"
              ],
              "rows": [
                [
                  "この / これ",
                  "points to something just mentioned or close to the writer",
                  "usually the same or previous sentence"
                ],
                [
                  "その / それ",
                  "points back to something just said",
                  "the sentence before"
                ],
                [
                  "〜のです / 〜んです",
                  "explains a reason or the background",
                  "the sentence itself is the explanation"
                ],
                [
                  "でも / しかし",
                  "turn in the story",
                  "what follows is the important part"
                ],
                [
                  "それから",
                  "after that (a change starts)",
                  "the writer's new habit or opinion"
                ]
              ]
            },
            {
              "type": "scenario",
              "situation": "Question: 「その言葉{ことば}」とは どんな 言葉{ことば}ですか。",
              "question": "What are 'those words'?",
              "answer": "The manager's words: everyone makes mistakes at first, and what matters is telling someone straight away. The wrong options will mention Mai's own fear (しかられる) or the 100 yen, which come before but are not 'words' anyone said to her."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "When a question asks why the writer felt something (どうして安心しましたか), the reason is usually in the same or previous sentence, and often comes right after a turn word such as でも. Expectations (〜と思っていました) are often the opposite of what really happened."
            }
          ],
          "keyTerms": [
            {
              "term": "失敗{しっぱい}",
              "def": "mistake, failure — 失敗{しっぱい}してしまいました。"
            },
            {
              "term": "安心{あんしん}する",
              "def": "feel relieved — 結果{けっか}を聞{き}いて安心{あんしん}しました。"
            },
            {
              "term": "怒{おこ}る",
              "def": "get angry — 父{ちち}に怒{おこ}られました。"
            },
            {
              "term": "渡{わた}す",
              "def": "hand over — 資料{しりょう}を渡{わた}します。"
            },
            {
              "term": "数{かぞ}える",
              "def": "count — お金{かね}を数{かぞ}えます。"
            },
            {
              "term": "最初{さいしょ}",
              "def": "first, beginning — 最初{さいしょ}は難{むずか}しかったです。"
            },
            {
              "term": "〜のです",
              "def": "explanatory ending — 遅{おく}れたのです。"
            }
          ],
          "examTips": [
            "A sentence ending in 〜のです often answers a 'why' question.",
            "〜と思っていました (I had thought …) often sets up a surprise; the answer is what actually happened."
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
      "id": "3.3",
      "title": "Find information in timetables, ads and schedules",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Match a person's conditions against a timetable or schedule.",
          "title": "Timetables and schedules",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "In information retrieval (情報検索), you do **not** read the whole text. The question describes a person with conditions (day, time, budget, level). You check each option against those conditions and cross out what fails. Rina and Mai are choosing a bus tour for their Kyoto trip."
            },
            {
              "type": "h",
              "text": "Passage: 京都{きょうと}一日{いちにち}バスツアー"
            },
            {
              "type": "table",
              "headers": [
                "コース",
                "出発{しゅっぱつ}",
                "帰{かえ}り",
                "大人{おとな}",
                "学生{がくせい}",
                "日{ひ}"
              ],
              "rows": [
                [
                  "A　お寺{てら}めぐり",
                  "9:00",
                  "15:30",
                  "4,000円{えん}",
                  "3,000円{えん}",
                  "毎日{まいにち}"
                ],
                [
                  "B　竹林{ちくりん}さんぽ",
                  "10:00",
                  "14:00",
                  "3,500円{えん}",
                  "2,500円{えん}",
                  "土{ど}・日{にち}"
                ],
                [
                  "C　着物{きもの}体験{たいけん}",
                  "13:00",
                  "17:30",
                  "6,000円{えん}",
                  "5,000円{えん}",
                  "毎日{まいにち}"
                ],
                [
                  "D　夜{よる}のライトアップ",
                  "17:00",
                  "21:00",
                  "3,000円{えん}",
                  "2,000円{えん}",
                  "金{きん}・土{ど}"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "※学生{がくせい}の方{かた}は、学生証{がくせいしょう}を見{み}せてください。",
              "en": "* Students, please show your student ID."
            },
            {
              "type": "ex",
              "ja": "※申{もう}し込{こ}みは、出発{しゅっぱつ}の前{まえ}の日{ひ}の午後{ごご}五時{ごじ}までです。",
              "en": "* Applications close at 5 p.m. on the day before departure."
            },
            {
              "type": "scenario",
              "situation": "Question: リナさん（会社員{かいしゃいん}）とマイさん（学生{がくせい}）は、土曜日{どようび}の朝{あさ}に出発{しゅっぱつ}して、午後{ごご}三時{さんじ}までに帰{かえ}りたいです。二人{ふたり}でいくら払{はら}いますか。",
              "question": "Which tour fits, and how much do they pay together?",
              "answer": "B (Saturday, 10:00–14:00): Rina pays the adult price 3,500円 and Mai the student price 2,500円, so 6,000円. A returns at 15:30, too late; C and D start in the afternoon or evening."
            },
            {
              "type": "h",
              "text": "Method"
            },
            {
              "type": "ol",
              "items": [
                "Read the question and list the conditions: Saturday · morning start · back by 3 p.m. · one adult, one student.",
                "Cross out options that fail one condition (A: back 15:30 ✗; C: starts 13:00 ✗; D: evening ✗).",
                "Calculate only for what is left, and read the notes (※) for extra costs or limits."
              ]
            },
            {
              "type": "ex",
              "ja": "※雨{あめ}の日{ひ}は、Bコースは別{べつ}のお寺{てら}に行{い}きます。",
              "en": "* On rainy days, Course B visits a different temple instead.",
              "note": "Notes marked ※ often hold the deciding detail."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Information retrieval is the fastest reading question if you start from the conditions, not the text. Two options often fit all but one condition; the note under the table (※, ただし) usually rules one out."
            }
          ],
          "keyTerms": [
            {
              "term": "出発{しゅっぱつ}",
              "def": "departure — 九時{くじ}に出発{しゅっぱつ}します。"
            },
            {
              "term": "申{もう}し込{こ}み",
              "def": "application, booking — 申{もう}し込{こ}みは明日{あした}までです。"
            },
            {
              "term": "大人{おとな}",
              "def": "adult — 大人{おとな}一枚{いちまい}、子{こ}ども二枚{にまい}"
            },
            {
              "term": "学生証{がくせいしょう}",
              "def": "student ID — 学生証{がくせいしょう}を見{み}せてください。"
            },
            {
              "term": "払{はら}う",
              "def": "pay — カードで払{はら}えますか。"
            },
            {
              "term": "体験{たいけん}",
              "def": "experience (hands-on) — 料理{りょうり}体験{たいけん}"
            },
            {
              "term": "別{べつ}の",
              "def": "another, different — 別{べつ}の日{ひ}にしましょう。"
            }
          ],
          "examTips": [
            "List the conditions first; cross out options one condition at a time.",
            "Read every ※ note: extra fees and exceptions live there."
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
          "id": "3.3.2",
          "skill": "Calculate prices and apply conditions from an ad or price list.",
          "title": "Ads and price lists",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "Ads and price lists add arithmetic: hourly vs daily prices, discounts, extra fees. The numbers are simple; the difficulty is choosing **which** price applies. Rina wants to rent a bicycle near the office."
            },
            {
              "type": "h",
              "text": "Passage: さくら町{まち}レンタサイクル"
            },
            {
              "type": "table",
              "headers": [
                "",
                "1時間{いちじかん}",
                "1日{いちにち}",
                "1か月{いっかげつ}"
              ],
              "rows": [
                [
                  "普通{ふつう}の自転車{じてんしゃ}",
                  "200円{えん}",
                  "1,000円{えん}",
                  "3,000円{えん}（学生{がくせい} 2,500円{えん}）"
                ],
                [
                  "電動{でんどう}自転車{じてんしゃ}",
                  "300円{えん}",
                  "1,500円{えん}",
                  "—"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "※初{はじ}めて使{つか}う方{かた}は、受付{うけつけ}で身分証明書{みぶんしょうめいしょ}を見{み}せてください。",
              "en": "* First-time users, please show ID at the counter."
            },
            {
              "type": "ex",
              "ja": "※返{かえ}す時間{じかん}に遅{おく}れた場合{ばあい}は、三十分{さんじゅっぷん}ごとに百円{ひゃくえん}かかります。",
              "en": "* If you return the bike late, it costs 100 yen for every 30 minutes."
            },
            {
              "type": "ex",
              "ja": "※雨{あめ}の日{ひ}は、1日{いちにち}料金{りょうきん}が半額{はんがく}になります。",
              "en": "* On rainy days, the one-day price is half."
            },
            {
              "type": "scenario",
              "situation": "Question: 雨{あめ}の日{ひ}に、リナさんは電動{でんどう}自転車{じてんしゃ}を六時間{ろくじかん}使{つか}います。一番{いちばん}安{やす}い料金{りょうきん}はいくらですか。",
              "question": "What is the cheapest price?",
              "answer": "750円. Hourly: 6 × 300 = 1,800円. One-day: 1,500円, halved on a rainy day = 750円. The trap is 1,500円 (forgetting the rainy-day note) or 1,800円 (hourly)."
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Meaning"
              ],
              "rows": [
                [
                  "料金{りょうきん}",
                  "fee, charge"
                ],
                [
                  "〜ごとに",
                  "every … (三十分{さんじゅっぷん}ごとに = every 30 minutes)"
                ],
                [
                  "半額{はんがく}",
                  "half price"
                ],
                [
                  "割引{わりびき}",
                  "discount (一割引{いちわりびき} = 10% off)"
                ],
                [
                  "無料{むりょう}",
                  "free of charge"
                ],
                [
                  "〜場合{ばあい}は",
                  "in the case of …"
                ],
                [
                  "〜以上{いじょう} / 〜以下{いか}",
                  "… or more / … or less"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Always compare at least two prices (hourly vs daily, adult vs student) before answering, then apply the ※ notes. Write the sum in the margin; the options usually include every wrong calculation."
            }
          ],
          "keyTerms": [
            {
              "term": "料金{りょうきん}",
              "def": "fee, charge — 電気{でんき}の料金{りょうきん}"
            },
            {
              "term": "無料{むりょう}",
              "def": "free — 子{こ}どもは無料{むりょう}です。"
            },
            {
              "term": "半額{はんがく}",
              "def": "half price — 今日{きょう}は半額{はんがく}です。"
            },
            {
              "term": "割引{わりびき}",
              "def": "discount — 学生{がくせい}割引{わりびき}があります。"
            },
            {
              "term": "〜場合{ばあい}",
              "def": "in case of — 雨{あめ}の場合{ばあい}は中止{ちゅうし}です。"
            },
            {
              "term": "〜ごとに",
              "def": "every — 一時間{いちじかん}ごとにバスが来{き}ます。"
            },
            {
              "term": "〜以上{いじょう}",
              "def": "or more — 三人{さんにん}以上{いじょう}"
            },
            {
              "term": "身分証明書{みぶんしょうめいしょ}",
              "def": "ID document — 身分証明書{みぶんしょうめいしょ}が必要{ひつよう}です。"
            }
          ],
          "examTips": [
            "以上 / 以下 include the number itself (3人以上 = 3 or more).",
            "Options list every wrong sum: do the calculation, don't guess from the list."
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
      "id": "d3-q1",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "easy",
      "passage": "お知{し}らせ\n\n三階{さんがい}のコーヒーマシンが壊{こわ}れたので、今週{こんしゅう}は使{つか}えません。コーヒーが飲{の}みたい人{ひと}は、二階{にかい}の休憩室{きゅうけいしつ}のマシンを使{つか}ってください。ただし、二階{にかい}のマシンは午後{ごご}六時{ろくじ}に止{と}まります。新{あたら}しいマシンは来週{らいしゅう}の月曜日{げつようび}に来{く}る予定{よてい}です。\n\n総務{そうむ}　木下{きのした}",
      "question": "Which statement is true according to the notice?",
      "options": [
        "The third-floor machine will be repaired this week.",
        "The second-floor machine is broken.",
        "This week, no coffee machine can be used after 6 p.m.",
        "The new machine arrives this Monday."
      ],
      "answer": [
        2
      ],
      "explanation": "The third-floor machine is broken all week, and the second-floor machine stops at 6 p.m. (ただし…午後六時に止まります), so after six there is none. The new machine comes next Monday (来週の月曜日), not this Monday."
    },
    {
      "id": "d3-q2",
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "easy",
      "passage": "リナさん\n\n明日{あした}のデザインの確認{かくにん}ですが、わたしが午前中{ごぜんちゅう}病院{びょういん}に行{い}くことになったので、午後{ごご}一時{いちじ}からにしてもいいですか。場所{ばしょ}は会議室{かいぎしつ}ではなく、わたしの席{せき}で大丈夫{だいじょうぶ}です。それから、確認{かくにん}の前{まえ}に、新{あたら}しい画面{がめん}の写真{しゃしん}を送{おく}っておいてもらえると助{たす}かります。\n\n木村{きむら}",
      "question": "What does Kimura-san want Rina to do before the check?",
      "options": [
        "Book the meeting room for 1 p.m.",
        "Go to the hospital with Kimura-san.",
        "Send photos of the new screens.",
        "Come to the office in the morning."
      ],
      "answer": [
        2
      ],
      "explanation": "The request is 新しい画面の写真を送っておいてもらえると助かります (it would help if you sent the screen photos in advance). The meeting room is explicitly not needed (会議室ではなく), and the hospital visit is Kimura-san's own."
    },
    {
      "id": "d3-q3",
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "easy",
      "passage": "リナさん\n\n明日{あした}のデザインの確認{かくにん}ですが、わたしが午前中{ごぜんちゅう}病院{びょういん}に行{い}くことになったので、午後{ごご}一時{いちじ}からにしてもいいですか。場所{ばしょ}は会議室{かいぎしつ}ではなく、わたしの席{せき}で大丈夫{だいじょうぶ}です。それから、確認{かくにん}の前{まえ}に、新{あたら}しい画面{がめん}の写真{しゃしん}を送{おく}っておいてもらえると助{たす}かります。\n\n木村{きむら}",
      "question": "Where and when will the design check take place?",
      "options": [
        "In the meeting room at 1 p.m.",
        "At Kimura-san's desk at 1 p.m.",
        "At Kimura-san's desk in the morning.",
        "At the hospital in the afternoon."
      ],
      "answer": [
        1
      ],
      "explanation": "The time moves to 午後一時 and the place is わたしの席 (Kimura-san's desk), not the meeting room. 〜ではなく marks the old or rejected option."
    },
    {
      "id": "d3-q4",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "easy",
      "passage": "原{はら}さんへ\n\n今日{きょう}は友{とも}だちの家{いえ}に泊{と}まるので、晩{ばん}ご飯{はん}はいりません。明日{あした}の朝{あさ}九時{くじ}ごろ帰{かえ}ります。冷蔵庫{れいぞうこ}のケーキは、みなさんで食{た}べてください。\n\nマイ",
      "question": "What will Mai do?",
      "options": [
        "Eat dinner at the share house tonight.",
        "Stay at a friend's house and come back tomorrow morning.",
        "Come home at about 9 tonight.",
        "Buy a cake for everyone tomorrow."
      ],
      "answer": [
        1
      ],
      "explanation": "Mai is staying at a friend's (友だちの家に泊まる) and returns at about 9 tomorrow morning (明日の朝九時ごろ). She does not need dinner, and the cake is already in the fridge."
    },
    {
      "id": "d3-q5",
      "skill": "3.1.1",
      "type": "multi",
      "difficulty": "medium",
      "passage": "みなさん、来週{らいしゅう}の火曜日{かようび}は、ビルの電気{でんき}の点検{てんけん}があるので、会社{かいしゃ}に入{はい}れません。その日{ひ}は家{いえ}で仕事{しごと}をしてください。会議{かいぎ}はオンラインでします。月曜日{げつようび}に帰{かえ}るとき、パソコンを忘{わす}れずに持{も}って帰{かえ}ってくださいね。\n\n田中{たなか}",
      "question": "Which TWO statements are true?",
      "options": [
        "Next Tuesday everyone works from home.",
        "The meeting is cancelled.",
        "Staff should take their computers home on Monday.",
        "The building opens again on Tuesday afternoon.",
        "The electrical check is on Monday."
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "On Tuesday no one can enter, so 家で仕事をしてください, and on Monday they must take their PCs home (パソコンを…持って帰って). The meeting is not cancelled but moved online (オンラインでします), and the check is on Tuesday."
    },
    {
      "id": "d3-q6",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "わたしがシェアハウスを始{はじ}めた理由{りゆう}\n\n十年前{じゅうねんまえ}、子{こ}どもたちが大人{おとな}になって家{いえ}を出{で}たあと、わたしは大{おお}きい家{いえ}に一人{ひとり}で住{す}むことになりました。部屋{へや}が五{いつ}つもあるのに、使{つか}うのは二{ふた}つだけでした。夜{よる}、静{しず}かな家{いえ}にいると、とてもさびしい気持{きも}ちになりました。\n\nそんなとき、近所{きんじょ}の大学{だいがく}の先生{せんせい}から、留学生{りゅうがくせい}が安{やす}く住{す}める部屋{へや}を探{さが}していると聞{き}きました。わたしは少{すこ}し心配{しんぱい}でしたが、空{あ}いている部屋{へや}を貸{か}してみることにしました。\n\n最初{さいしょ}に来{き}たのは、ベトナムから来{き}た学生{がくせい}でした。彼{かれ}は毎晩{まいばん}台所{だいどころ}で国{くに}の料理{りょうり}を作{つく}って、わたしにも食{た}べさせてくれました。わたしは彼{かれ}に日本{にほん}の料理{りょうり}を教{おし}えました。\n\n今{いま}、この家{いえ}には五人{ごにん}が住{す}んでいます。国{くに}も年{とし}も違{ちが}いますが、みんなで晩{ばん}ご飯{はん}を食{た}べる日{ひ}もあります。家{いえ}は前{まえ}より少{すこ}しうるさくなりましたが、わたしはもうさびしくありません。\n\n原{はら}",
      "question": "Why did Hara-san feel lonely ten years ago?",
      "options": [
        "She lived alone in a big, quiet house after her children left.",
        "Her students had all gone back to their countries.",
        "She could not find anyone to rent her rooms.",
        "Her neighbours were too noisy at night."
      ],
      "answer": [
        0
      ],
      "explanation": "The first paragraph says her children grew up and left, she lived alone in a big house, and the quiet house at night made her lonely. Students only appear later, as the solution."
    },
    {
      "id": "d3-q7",
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "わたしがシェアハウスを始{はじ}めた理由{りゆう}\n\n十年前{じゅうねんまえ}、子{こ}どもたちが大人{おとな}になって家{いえ}を出{で}たあと、わたしは大{おお}きい家{いえ}に一人{ひとり}で住{す}むことになりました。部屋{へや}が五{いつ}つもあるのに、使{つか}うのは二{ふた}つだけでした。夜{よる}、静{しず}かな家{いえ}にいると、とてもさびしい気持{きも}ちになりました。\n\nそんなとき、近所{きんじょ}の大学{だいがく}の先生{せんせい}から、留学生{りゅうがくせい}が安{やす}く住{す}める部屋{へや}を探{さが}していると聞{き}きました。わたしは少{すこ}し心配{しんぱい}でしたが、空{あ}いている部屋{へや}を貸{か}してみることにしました。\n\n最初{さいしょ}に来{き}たのは、ベトナムから来{き}た学生{がくせい}でした。彼{かれ}は毎晩{まいばん}台所{だいどころ}で国{くに}の料理{りょうり}を作{つく}って、わたしにも食{た}べさせてくれました。わたしは彼{かれ}に日本{にほん}の料理{りょうり}を教{おし}えました。\n\n今{いま}、この家{いえ}には五人{ごにん}が住{す}んでいます。国{くに}も年{とし}も違{ちが}いますが、みんなで晩{ばん}ご飯{はん}を食{た}べる日{ひ}もあります。家{いえ}は前{まえ}より少{すこ}しうるさくなりましたが、わたしはもうさびしくありません。\n\n原{はら}",
      "question": "What does そんなとき (at such a time) refer to?",
      "options": [
        "When the university teacher visited her.",
        "When she was living alone and feeling lonely.",
        "When the Vietnamese student cooked for her.",
        "When five people lived in the house."
      ],
      "answer": [
        1
      ],
      "explanation": "そんな points back to the paragraph just before: living alone in a big, quiet house and feeling lonely. The teacher's news is what happened at that time, not what そんなとき refers to."
    },
    {
      "id": "d3-q8",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "わたしがシェアハウスを始{はじ}めた理由{りゆう}\n\n十年前{じゅうねんまえ}、子{こ}どもたちが大人{おとな}になって家{いえ}を出{で}たあと、わたしは大{おお}きい家{いえ}に一人{ひとり}で住{す}むことになりました。部屋{へや}が五{いつ}つもあるのに、使{つか}うのは二{ふた}つだけでした。夜{よる}、静{しず}かな家{いえ}にいると、とてもさびしい気持{きも}ちになりました。\n\nそんなとき、近所{きんじょ}の大学{だいがく}の先生{せんせい}から、留学生{りゅうがくせい}が安{やす}く住{す}める部屋{へや}を探{さが}していると聞{き}きました。わたしは少{すこ}し心配{しんぱい}でしたが、空{あ}いている部屋{へや}を貸{か}してみることにしました。\n\n最初{さいしょ}に来{き}たのは、ベトナムから来{き}た学生{がくせい}でした。彼{かれ}は毎晩{まいばん}台所{だいどころ}で国{くに}の料理{りょうり}を作{つく}って、わたしにも食{た}べさせてくれました。わたしは彼{かれ}に日本{にほん}の料理{りょうり}を教{おし}えました。\n\n今{いま}、この家{いえ}には五人{ごにん}が住{す}んでいます。国{くに}も年{とし}も違{ちが}いますが、みんなで晩{ばん}ご飯{はん}を食{た}べる日{ひ}もあります。家{いえ}は前{まえ}より少{すこ}しうるさくなりましたが、わたしはもうさびしくありません。\n\n原{はら}",
      "question": "How does Hara-san feel about the share house now?",
      "options": [
        "She regrets renting out the rooms.",
        "She wants the house to be quiet again.",
        "She is worried because the residents are all different.",
        "The house is noisier, but she is no longer lonely."
      ],
      "answer": [
        3
      ],
      "explanation": "The last sentence: 家は前より少しうるさくなりましたが、わたしはもうさびしくありません. The noise is mentioned, but as a small price she is happy to pay; nothing suggests regret or worry now."
    },
    {
      "id": "d3-q9",
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "さくら町{まち}市民{しみん}センター　日本語{にほんご}教室{きょうしつ}（十月{じゅうがつ}）\n\nはじめてクラス　月{げつ}・木{もく}　19:00〜20:30　ひらがなから　無料{むりょう}\n会話{かいわ}クラス　水{すい}　19:00〜20:30　少{すこ}し話{はな}せる人{ひと}　1回{いっかい}300円{えん}\n漢字{かんじ}クラス　土{ど}　10:00〜11:30　N4〜N3　1回{いっかい}300円{えん}\n仕事{しごと}の日本語{にほんご}　土{ど}　14:00〜16:00　N3以上{いじょう}　1回{いっかい}500円{えん}\n\n※申{もう}し込{こ}みは、クラスの三日前{みっかまえ}までに、センターの受付{うけつけ}でしてください。\n※漢字{かんじ}クラスは、教科書代{きょうかしょだい}1,000円{えん}が別{べつ}にかかります。",
      "question": "Rina (N4 level) can only study at weekends and wants to learn kanji. How much will she pay for her first class?",
      "options": [
        "300 yen",
        "1,300 yen",
        "1,000 yen",
        "500 yen"
      ],
      "answer": [
        1
      ],
      "explanation": "The kanji class (Saturday, N4–N3) costs 300 yen per class, plus a separate 1,000-yen textbook fee (教科書代…別にかかります): 1,300 yen. 300 yen forgets the note; the work class needs N3 or above."
    },
    {
      "id": "d3-q10",
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "さくら町{まち}市民{しみん}センター　日本語{にほんご}教室{きょうしつ}（十月{じゅうがつ}）\n\nはじめてクラス　月{げつ}・木{もく}　19:00〜20:30　ひらがなから　無料{むりょう}\n会話{かいわ}クラス　水{すい}　19:00〜20:30　少{すこ}し話{はな}せる人{ひと}　1回{いっかい}300円{えん}\n漢字{かんじ}クラス　土{ど}　10:00〜11:30　N4〜N3　1回{いっかい}300円{えん}\n仕事{しごと}の日本語{にほんご}　土{ど}　14:00〜16:00　N3以上{いじょう}　1回{いっかい}500円{えん}\n\n※申{もう}し込{こ}みは、クラスの三日前{みっかまえ}までに、センターの受付{うけつけ}でしてください。\n※漢字{かんじ}クラスは、教科書代{きょうかしょだい}1,000円{えん}が別{べつ}にかかります。",
      "question": "To join a Saturday class, by when and where must you apply?",
      "options": [
        "By Wednesday, at the centre's reception.",
        "By Friday, by phone.",
        "By Thursday, online.",
        "On the day, in the classroom."
      ],
      "answer": [
        0
      ],
      "explanation": "Applications close three days before the class (三日前までに) and are made at the reception (センターの受付で). Three days before Saturday is Wednesday."
    },
    {
      "id": "d3-q11",
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "easy",
      "passage": "さくら駅{えき} → 市民{しみん}病院{びょういん}　バス時刻表{じこくひょう}（平日{へいじつ}）\n\n7:50　8:20　8:50　9:30　10:30\n\n病院{びょういん}まで約{やく}25分{ふん}かかります。\n※土曜日{どようび}・日曜日{にちようび}は、1時間{いちじかん}に1本{いっぽん}です。",
      "question": "On a weekday Rina reaches the station at 8:30 and must be at the hospital by 9:30. Which bus should she take?",
      "options": [
        "7:50",
        "8:20",
        "9:30",
        "8:50"
      ],
      "answer": [
        3
      ],
      "explanation": "She arrives at 8:30, so the 8:20 has gone. The 8:50 bus takes about 25 minutes and arrives around 9:15, in time. The 9:30 bus would arrive about 9:55, too late."
    },
    {
      "id": "d3-q12",
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "hard",
      "passage": "さくら町{まち}レンタサイクル\n\n普通{ふつう}の自転車{じてんしゃ}　1時間{いちじかん}200円{えん}　1日{いちにち}1,000円{えん}\n電動{でんどう}自転車{じてんしゃ}　1時間{いちじかん}300円{えん}　1日{いちにち}1,500円{えん}\n\n※返{かえ}す時間{じかん}に遅{おく}れた場合{ばあい}は、30分{さんじゅっぷん}ごとに100円{ひゃくえん}かかります。\n※雨{あめ}の日{ひ}は、1日{いちにち}料金{りょうきん}が半額{はんがく}になります。",
      "question": "On a sunny day Mai rents an ordinary bicycle for 2 hours, but returns it 1 hour late. How much does she pay?",
      "options": [
        "400 yen",
        "500 yen",
        "1,000 yen",
        "600 yen"
      ],
      "answer": [
        3
      ],
      "explanation": "Two hours cost 2 × 200 = 400 yen. One hour late is two 30-minute blocks: 2 × 100 = 200 yen. Total 600 yen. 500 yen counts only one late block; the half-price rule is for rainy days only."
    },
    {
      "id": "d3-q13",
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "わたしは去年{きょねん}の春{はる}から、自転車{じてんしゃ}で会社{かいしゃ}に通{かよ}っています。前{まえ}は電車{でんしゃ}を使{つか}っていましたが、朝{あさ}の電車{でんしゃ}はとても込{こ}んでいて、会社{かいしゃ}に着{つ}く前{まえ}に疲{つか}れてしまいました。\n\n自転車{じてんしゃ}にしてから、朝{あさ}の時間{じかん}が楽{たの}しくなりました。季節{きせつ}によって町{まち}の花{はな}や木{き}の色{いろ}が変{か}わるのがわかります。それに、体{からだ}も前{まえ}より元気{げんき}になりました。\n\nでも、困{こま}ることもあります。雨{あめ}の日{ひ}は自転車{じてんしゃ}に乗{の}れないので、結局{けっきょく}電車{でんしゃ}を使{つか}います。また、夏{なつ}は会社{かいしゃ}に着{つ}くと汗{あせ}をたくさんかいているので、着替{きが}えを持{も}っていかなければなりません。\n\nそれでも、わたしはこれからも自転車{じてんしゃ}で通{かよ}いたいと思{おも}っています。\n\n木村{きむら}",
      "question": "Why did Kimura-san stop commuting by train?",
      "options": [
        "The train was too expensive.",
        "He moved closer to the office.",
        "The morning trains were so crowded that he was tired before work.",
        "His doctor told him to exercise."
      ],
      "answer": [
        2
      ],
      "explanation": "朝の電車はとても込んでいて、会社に着く前に疲れてしまいました: crowding made him tired before he even arrived. Price, moving house and a doctor are never mentioned."
    },
    {
      "id": "d3-q14",
      "skill": "3.2.2",
      "type": "multi",
      "difficulty": "medium",
      "passage": "わたしは去年{きょねん}の春{はる}から、自転車{じてんしゃ}で会社{かいしゃ}に通{かよ}っています。前{まえ}は電車{でんしゃ}を使{つか}っていましたが、朝{あさ}の電車{でんしゃ}はとても込{こ}んでいて、会社{かいしゃ}に着{つ}く前{まえ}に疲{つか}れてしまいました。\n\n自転車{じてんしゃ}にしてから、朝{あさ}の時間{じかん}が楽{たの}しくなりました。季節{きせつ}によって町{まち}の花{はな}や木{き}の色{いろ}が変{か}わるのがわかります。それに、体{からだ}も前{まえ}より元気{げんき}になりました。\n\nでも、困{こま}ることもあります。雨{あめ}の日{ひ}は自転車{じてんしゃ}に乗{の}れないので、結局{けっきょく}電車{でんしゃ}を使{つか}います。また、夏{なつ}は会社{かいしゃ}に着{つ}くと汗{あせ}をたくさんかいているので、着替{きが}えを持{も}っていかなければなりません。\n\nそれでも、わたしはこれからも自転車{じてんしゃ}で通{かよ}いたいと思{おも}っています。\n\n木村{きむら}",
      "question": "Which TWO problems with cycling does Kimura-san mention?",
      "options": [
        "On rainy days he has to take the train after all.",
        "There is nowhere to park at the office.",
        "In summer he must bring a change of clothes.",
        "The roads are dangerous in the morning.",
        "The bicycle often breaks down."
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "The third paragraph (でも、困ることもあります) lists rain (結局電車を使います) and summer sweat (着替えを持っていかなければなりません). Parking, danger and breakdowns are not in the text."
    },
    {
      "id": "d3-q15",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "わたしは去年{きょねん}の春{はる}から、自転車{じてんしゃ}で会社{かいしゃ}に通{かよ}っています。前{まえ}は電車{でんしゃ}を使{つか}っていましたが、朝{あさ}の電車{でんしゃ}はとても込{こ}んでいて、会社{かいしゃ}に着{つ}く前{まえ}に疲{つか}れてしまいました。\n\n自転車{じてんしゃ}にしてから、朝{あさ}の時間{じかん}が楽{たの}しくなりました。季節{きせつ}によって町{まち}の花{はな}や木{き}の色{いろ}が変{か}わるのがわかります。それに、体{からだ}も前{まえ}より元気{げんき}になりました。\n\nでも、困{こま}ることもあります。雨{あめ}の日{ひ}は自転車{じてんしゃ}に乗{の}れないので、結局{けっきょく}電車{でんしゃ}を使{つか}います。また、夏{なつ}は会社{かいしゃ}に着{つ}くと汗{あせ}をたくさんかいているので、着替{きが}えを持{も}っていかなければなりません。\n\nそれでも、わたしはこれからも自転車{じてんしゃ}で通{かよ}いたいと思{おも}っています。\n\n木村{きむら}",
      "question": "What does Kimura-san most want to say?",
      "options": [
        "Cycling has some problems, but he wants to keep doing it.",
        "Everyone should stop taking the train.",
        "Cycling is only good in spring.",
        "He will go back to the train next year."
      ],
      "answer": [
        0
      ],
      "explanation": "The last line, それでも…これからも自転車で通いたい, sums up the essay: despite the problems, he will continue. The other options either overgeneralise or contradict the ending."
    },
    {
      "id": "d3-q16",
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "カフェ・みどり　ランチメニュー（11:00〜14:00）\n\nカレーセット　900円{えん}\nパスタセット　1,000円{えん}\n日替{ひが}わりランチ　800円{えん}\n\n※セットにはサラダと飲{の}み物{もの}がつきます。\n※ケーキをつける場合{ばあい}は、プラス300円{えん}です。\n※学生{がくせい}は、学生証{がくせいしょう}を見{み}せると100円{ひゃくえん}引{び}きです。",
      "question": "Mai, a student, orders the curry set with cake and shows her student ID. How much does she pay?",
      "options": [
        "1,100 yen",
        "800 yen",
        "1,200 yen",
        "1,300 yen"
      ],
      "answer": [
        0
      ],
      "explanation": "Curry set 900 + cake 300 = 1,200 yen, minus 100 yen for the student ID = 1,100 yen. 1,200 yen forgets the student discount; 800 yen is the daily lunch price."
    }
  ]
};
