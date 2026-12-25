/* JLPT Original N1 · Domain 3: Reading (読解).
   All passages are invented for this course: no real article, book or past test is used (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Reading (読解)",
  "weight": 30,
  "summary": "The N1 reading section shares one 110-minute paper with vocabulary and grammar, so speed matters as much as understanding. It has six question types: short texts (内容理解・短文), mid-length texts (中文), long texts (長文), integrated comprehension of two texts (統合理解), opinion texts (主張理解) and information retrieval (情報検索). Texts are editorials, essays, columns, business documents and guides on abstract topics. This domain teaches how each type is built, how to find the writer's claim, the signposts of argument, and a time plan, all with original passages set around Sakura Systems and our own essay topics.",
  "objectives": [
    "Identify the purpose of a business email or notice and the action it asks for.",
    "Find the writer's main claim in an essay and separate it from examples and counter-arguments.",
    "Explain what an underlined phrase refers to, using reference words and context.",
    "Compare two texts on the same topic and see where they agree and differ (統合理解).",
    "Follow the argument of a long opinion text to its conclusion (主張理解).",
    "Retrieve information from guides, notices and tables under conditions (情報検索).",
    "Plan time so the whole reading section can be finished."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Short and mid-length texts",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Read short texts (内容理解・短文) such as business emails, notices and short essays, and find their purpose.",
          "title": "Short texts: emails, notices and the point of a paragraph",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "Short texts are about 200 characters: a business email, a notice, or a short essay paragraph, each with one question. For emails and notices the question is almost always **'what is the purpose?'** or **'what must the reader do?'**. For essay paragraphs it is **'what does the writer want to say?'**. The answer is usually in the last one or two sentences, after a turn word such as しかし, ただ or つまり."
            },
            {
              "type": "h",
              "text": "Model text: a business email"
            },
            {
              "type": "p",
              "text": "株式会社みどり商事　営業部　佐藤様\n\nいつもお世話になっております。さくらシステムズの田中です。\n先日ご依頼いただいた予約管理アプリの改修についてご連絡いたします。当初は十月末の納品を予定しておりましたが、テスト段階で一部の機能に不具合が見つかりました。品質を優先し、納品を十一月十五日に変更させていただけないでしょうか。なお、変更後の日程表を添付いたしましたので、ご確認のうえ、今週中にご都合をお知らせいただけますと幸いです。"
            },
            {
              "type": "ex",
              "ja": "品質を優先し、納品を十一月十五日に変更させていただけないでしょうか。",
              "en": "Putting quality first, would you allow us to change the delivery date to 15 November?",
              "note": "The purpose: a request to change the delivery date."
            },
            {
              "type": "ex",
              "ja": "ご確認のうえ、今週中にご都合をお知らせいただけますと幸いです。",
              "en": "Please check it and let us know whether this suits you by the end of this week.",
              "note": "The action asked of the reader: reply this week."
            },
            {
              "type": "ex",
              "ja": "なお、変更後の日程表を添付いたしました。",
              "en": "In addition, I have attached the revised schedule.",
              "note": "なお introduces extra information, not the main point."
            },
            {
              "type": "table",
              "headers": [
                "Signal",
                "What it tells you"
              ],
              "rows": [
                [
                  "〜についてご連絡いたします",
                  "The topic of the email"
                ],
                [
                  "〜ていただけないでしょうか／〜いただけますと幸いです",
                  "The request: often the answer"
                ],
                [
                  "なお／ちなみに",
                  "Extra information; rarely the main point"
                ],
                [
                  "しかし／ただ／とはいえ",
                  "A turn: the writer's real point follows"
                ],
                [
                  "つまり／要するに",
                  "A summary: often the answer to 'what does the writer say?'"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Read the question before the text. If it asks about the reader's action, scan for request forms (〜てください, 〜いただけますか). Wrong options often describe something mentioned in the email that the reader does not need to do."
            },
            {
              "type": "scenario",
              "situation": "A notice in the share house: 「来週の水曜日、建物の点検のため、午前十時から正午まで断水します。点検中は台所と浴室の水が使えませんので、必要な方は前日までに水をくんでおいてください。」",
              "question": "What should residents do?",
              "answer": "Store water by the day before (Tuesday) if they will need it. The water cut and inspection are information; the request is 前日までに水をくんでおいてください."
            }
          ],
          "keyTerms": [
            {
              "term": "内容理解{ないようりかい}",
              "def": "content comprehension (short, mid, long texts)"
            },
            {
              "term": "趣旨{しゅし}",
              "def": "the main point, purpose — 文章の趣旨"
            },
            {
              "term": "なお",
              "def": "in addition (extra information) — なお、詳細は後日お知らせします"
            },
            {
              "term": "〜いただけますと幸{さいわ}いです",
              "def": "I would be grateful if you could …"
            },
            {
              "term": "ご確認のうえ",
              "def": "after checking — ご確認のうえご返信ください"
            },
            {
              "term": "納品{のうひん}",
              "def": "delivery of goods/work — 納品日"
            }
          ],
          "examTips": [
            "Read the question first; for emails look for the request form.",
            "なお introduces extra information; しかし/ただ introduce the point."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "JLPT: sample questions (official, for learners)",
              "url": "https://www.jlpt.jp/e/samples/forlearners.html"
            }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Read mid-length essays (内容理解・中文), explain underlined parts and identify causes and the writer's view.",
          "title": "Mid-length essays: underlined parts, causes and the writer's view",
          "minutes": 22,
          "content": [
            {
              "type": "p",
              "text": "Mid-length texts are about 500 characters, usually an essay or column with three questions: one on an **underlined part** (what does 「それ」 refer to? why does the writer feel this?), one on a **cause or reason**, and one on the **writer's view**. The questions follow the order of the text, so answer each one as soon as you reach its part."
            },
            {
              "type": "h",
              "text": "Model text: a column on city cycling"
            },
            {
              "type": "p",
              "text": "数年前から、自転車で通勤するようになった。きっかけは単純で、満員電車に乗るのが嫌になったからだ。ところが、実際に走ってみると、①思いがけない発見が多かった。毎日同じ道を通っているはずなのに、季節によって街の表情はまったく違う。パン屋の匂いで朝の時刻が分かるようになったし、雨の前には空気の重さが変わることも知った。\n\n一方で、都市の道路が自転車のために作られていないことも痛感した。車道を走れば車に追い立てられ、歩道を走れば歩行者に迷惑をかける。自転車専用の道が少ないのは、行政が自転車を「乗り物」としてより「歩行者の延長」として扱ってきたからではないだろうか。自転車を移動手段として本気で増やしたいのなら、まず道路の使い方そのものを見直す必要がある。"
            },
            {
              "type": "ex",
              "ja": "ところが、実際に走ってみると、思いがけない発見が多かった。",
              "en": "But once I actually started riding, I made many unexpected discoveries.",
              "note": "ところが marks a turn from a simple motive to the real experience."
            },
            {
              "type": "ex",
              "ja": "自転車専用の道が少ないのは、行政が自転車を「歩行者の延長」として扱ってきたからではないだろうか。",
              "en": "Isn't the reason there are so few bike lanes that the authorities have treated bicycles as an extension of pedestrians?",
              "note": "〜のは〜からではないだろうか = the writer's suggested cause."
            },
            {
              "type": "ex",
              "ja": "まず道路の使い方そのものを見直す必要がある。",
              "en": "First of all, the way roads themselves are used needs to be reconsidered.",
              "note": "〜必要がある at the end: the writer's claim."
            },
            {
              "type": "table",
              "headers": [
                "Question type",
                "Where to look",
                "Model answer here"
              ],
              "rows": [
                [
                  "Underlined part ①: what discoveries?",
                  "The sentences right after ①",
                  "Changes in the city through the seasons, smells and air that he noticed while riding"
                ],
                [
                  "Cause: why are bike lanes rare?",
                  "〜のは〜からだ／からではないか",
                  "Authorities treated bikes as an extension of walking"
                ],
                [
                  "Writer's view",
                  "The last sentence(s), 〜必要がある",
                  "Road use itself must be rethought to increase cycling"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "For an underlined part, the explanation is almost always within two sentences before or after it. For the writer's view, wrong options often repeat a detail from the first paragraph (the crowded trains) instead of the conclusion."
            },
            {
              "type": "scenario",
              "situation": "A question asks: 「筆者が自転車通勤を始めた理由は何か。」 One option says 「街の季節の変化を感じたかったから」.",
              "question": "Is that option right?",
              "answer": "No. The reason given is 満員電車に乗るのが嫌になったから. Seasonal changes were a discovery after he started: a classic trap that confuses the result with the cause."
            }
          ],
          "keyTerms": [
            {
              "term": "下線部{かせんぶ}",
              "def": "the underlined part (of a passage)"
            },
            {
              "term": "筆者{ひっしゃ}",
              "def": "the writer — 筆者の考え"
            },
            {
              "term": "痛感{つうかん}する",
              "def": "to feel keenly — 必要性を痛感する"
            },
            {
              "term": "見直{みなお}す",
              "def": "to reconsider, review — 制度を見直す"
            },
            {
              "term": "〜ではないだろうか",
              "def": "isn't it that … (soft claim)"
            },
            {
              "term": "きっかけ",
              "def": "trigger, starting point — 〜がきっかけで"
            }
          ],
          "examTips": [
            "Questions follow text order: answer each as you reach it.",
            "Separate the cause (before the action) from the results (after)."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "3.1.3",
          "skill": "Use the signposts of written argument (partial negation, limitation, double negatives, concession) to read the writer's exact claim.",
          "title": "Signposts of argument: partial negation and hedging",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "Many wrong options in N1 reading are **too strong**: the text says 'not always' and the option says 'never'. Writers hedge with partial negation (**必ずしも〜わけではない**, **〜とは限らない**), limitation (**〜に過ぎない**, **〜にとどまらない**) and double negatives (**〜ないわけにはいかない**, **〜ないこともない**). Reading these precisely is half the reading score."
            },
            {
              "type": "table",
              "headers": [
                "Expression",
                "Meaning",
                "Strength",
                "Trap option would say"
              ],
              "rows": [
                [
                  "必ずしも〜わけではない",
                  "not necessarily",
                  "partial",
                  "決して〜ない (never)"
                ],
                [
                  "〜とは限らない",
                  "is not always",
                  "partial",
                  "いつも〜ない"
                ],
                [
                  "〜に過ぎない",
                  "is merely",
                  "limits",
                  "重要だ"
                ],
                [
                  "〜にとどまらない",
                  "goes beyond",
                  "extends",
                  "〜だけだ"
                ],
                [
                  "〜ないこともない",
                  "it is not impossible / somewhat",
                  "weak yes",
                  "まったくない"
                ],
                [
                  "〜ないわけにはいかない",
                  "cannot avoid doing",
                  "strong duty",
                  "しなくてもいい"
                ],
                [
                  "〜というより(むしろ)",
                  "rather than A, B",
                  "replaces A",
                  "A である"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "高価な道具を使えば、必ずしも良い作品が作れるわけではない。",
              "en": "Using expensive tools does not necessarily mean you can make good work."
            },
            {
              "type": "ex",
              "ja": "データは判断の材料に過ぎず、最終的に決めるのは人間だ。",
              "en": "Data is merely material for a decision; in the end it is people who decide."
            },
            {
              "type": "ex",
              "ja": "祭りの効果は観光客の増加にとどまらず、住民同士のつながりも強めている。",
              "en": "The festival's effect goes beyond more tourists; it also strengthens ties among residents."
            },
            {
              "type": "ex",
              "ja": "問題は技術というより、むしろそれを使う側の意識にある。",
              "en": "The problem lies not so much in the technology as in the attitude of those who use it."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Too strong = wrong",
              "text": "If the text uses a hedge and an option uses 必ず, 決して, すべて, 唯一, 全く, compare carefully: the option is very often a distractor that removes the hedge."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "With 〜というより(むしろ) and 〜ではなく, the writer's point is the second part. Underline mentally what comes after むしろ; that is what the right option paraphrases."
            },
            {
              "type": "scenario",
              "situation": "Text: 「ネットの情報がすべて誤りだというわけではないが、出典を確かめる習慣は欠かせない。」 Option: 「筆者は、ネットの情報は信用できないと考えている」.",
              "question": "Does the option match the writer's view?",
              "answer": "No. The writer explicitly says not all online information is wrong (partial negation) and stresses checking sources. The option overstates the claim."
            }
          ],
          "keyTerms": [
            {
              "term": "必{かなら}ずしも〜わけではない",
              "def": "not necessarily — 必ずしも正しいわけではない"
            },
            {
              "term": "〜とは限{かぎ}らない",
              "def": "not always — 高いものが良いとは限らない"
            },
            {
              "term": "〜に過{す}ぎない",
              "def": "merely — 一例に過ぎない"
            },
            {
              "term": "〜にとどまらない",
              "def": "goes beyond — 国内にとどまらない"
            },
            {
              "term": "〜というより(むしろ)",
              "def": "rather than … — 趣味というよりむしろ仕事だ"
            },
            {
              "term": "〜ないこともない",
              "def": "not entirely impossible — 分からないこともない"
            }
          ],
          "examTips": [
            "Compare the strength of the option with the hedge in the text.",
            "After むしろ / ではなく comes the writer's real point."
          ],
          "sources": [
            {
              "title": "JLPT: N1 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Long, integrated and opinion texts",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Follow the structure of a long text (内容理解・長文) and answer questions on its development and conclusion.",
          "title": "Long texts: mapping the structure",
          "minutes": 24,
          "content": [
            {
              "type": "p",
              "text": "Long texts run to about 1,000 characters with three or four questions. You cannot hold every detail in mind, so **map the structure** as you read: what problem is raised, what the writer's experience or data shows, what counter-view is mentioned, and where the conclusion is. Most long texts follow **problem → background → counter-view → writer's answer**."
            },
            {
              "type": "h",
              "text": "Model text (opening and close): ageing towns"
            },
            {
              "type": "p",
              "text": "私が生まれ育った山あいの町は、今や住民の半数近くが六十五歳以上である。帰省するたびに、閉じた店のシャッターが増えている。こうした光景を前にすると、町はこのまま消えていくしかないのかと考えずにはいられない。\n\n（中略：若者の流出、バスの減便、移住者の試み）\n\nもちろん、人口を昔の水準に戻すことは現実的ではない。しかし、人口が減ることと、町が衰えることは同じではない。少ない人数でも、住民が互いの暮らしを支え合う仕組みがあれば、町は形を変えて生き続けることができる。問われているのは人の数ではなく、つながりの質なのである。"
            },
            {
              "type": "ex",
              "ja": "人口が減ることと、町が衰えることは同じではない。",
              "en": "A shrinking population and a declining town are not the same thing.",
              "note": "The turning point: the writer separates two ideas the reader might link."
            },
            {
              "type": "ex",
              "ja": "問われているのは人の数ではなく、つながりの質なのである。",
              "en": "What is in question is not the number of people but the quality of their connections.",
              "note": "〜ではなく〜なのである: the conclusion."
            },
            {
              "type": "ex",
              "ja": "もちろん、人口を昔の水準に戻すことは現実的ではない。",
              "en": "Of course, returning the population to its former level is not realistic.",
              "note": "もちろん〜。しかし〜 = concession, then the writer's real view."
            },
            {
              "type": "table",
              "headers": [
                "Part",
                "Function",
                "Signal words"
              ],
              "rows": [
                [
                  "Paragraph 1",
                  "Problem raised through a personal scene",
                  "〜たびに, こうした光景"
                ],
                [
                  "Middle",
                  "Background and examples",
                  "例えば, 実際, 〜という"
                ],
                [
                  "Concession",
                  "The writer grants an opposing point",
                  "もちろん, 確かに, 〜かもしれない"
                ],
                [
                  "Conclusion",
                  "The writer's answer",
                  "しかし, 〜のである, 〜ではないか, 〜べきだ"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "The last question of a long text usually asks 「筆者が最も言いたいことは何か」. The answer paraphrases the conclusion (つながりの質), not the vivid opening scene (shutters, elderly residents). Options built from the opening are the trap."
            },
            {
              "type": "scenario",
              "situation": "An option for the main-point question says: 「町を守るためには、若い移住者を増やすことが最も重要だ」.",
              "question": "Why is this wrong for the model text?",
              "answer": "The writer says the issue is the quality of connections, not numbers; increasing population is called unrealistic. The option takes a detail from the middle (移住者の試み) and turns it into the conclusion."
            }
          ],
          "keyTerms": [
            {
              "term": "長文{ちょうぶん}",
              "def": "long text (about 1,000 characters)"
            },
            {
              "term": "中略{ちゅうりゃく}",
              "def": "omission (in a quoted text)"
            },
            {
              "term": "こうした",
              "def": "this kind of (refers back) — こうした状況"
            },
            {
              "term": "もちろん〜。しかし〜",
              "def": "concession then claim"
            },
            {
              "term": "〜のである",
              "def": "emphatic explanation; marks a conclusion"
            },
            {
              "term": "衰{おとろ}える",
              "def": "to decline, weaken — 体力が衰える"
            }
          ],
          "examTips": [
            "Map the text: problem, background, concession, conclusion.",
            "The main-point answer paraphrases the conclusion, not the opening scene."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "3.2.2",
          "skill": "Compare two short texts on one topic (統合理解) and identify common points and differences.",
          "title": "Integrated comprehension: two views on remote work",
          "minutes": 22,
          "content": [
            {
              "type": "p",
              "text": "In 統合理解 you read two texts, A and B, of about 300 characters each on the same topic, then answer two questions such as 「AとBで共通して述べられていることは何か」 and 「AとBの筆者は〜についてどのように考えているか」. Typical option format: 「AもBも〜と述べている」, 「Aは〜と述べ、Bは〜と述べている」."
            },
            {
              "type": "h",
              "text": "Model texts"
            },
            {
              "type": "p",
              "text": "A　在宅勤務の最大の利点は、通勤に使っていた時間を自分のために使えることだ。集中が必要な作業は、話しかけられることのない自宅のほうがはかどる。もっとも、新人のように仕事を覚える段階にある人には、隣で先輩の働き方を見られる職場が欠かせない。働く場所は、仕事の内容と本人の段階に応じて選べるようにすべきだろう。\n\nB　在宅勤務が広がって、会議は効率的になったが、雑談は消えた。何気ない会話から新しいアイデアが生まれることは少なくない。また、困っている同僚に気づく機会も減った。在宅勤務の便利さは認めるが、チームとして成果を上げるには、顔を合わせる日を意識的に設ける必要がある。"
            },
            {
              "type": "ex",
              "ja": "働く場所は、仕事の内容と本人の段階に応じて選べるようにすべきだろう。",
              "en": "People should be able to choose where they work according to the work and their own stage.",
              "note": "A's conclusion: flexibility."
            },
            {
              "type": "ex",
              "ja": "チームとして成果を上げるには、顔を合わせる日を意識的に設ける必要がある。",
              "en": "For a team to achieve results, it is necessary to deliberately set days when people meet face to face.",
              "note": "B's conclusion: planned office days."
            },
            {
              "type": "ex",
              "ja": "在宅勤務の便利さは認めるが、",
              "en": "I acknowledge the convenience of working from home, but…",
              "note": "B also grants a benefit: a common point with A."
            },
            {
              "type": "table",
              "headers": [
                "Point",
                "A",
                "B"
              ],
              "rows": [
                [
                  "Benefit of remote work",
                  "Time saved, concentration",
                  "Efficient meetings, convenience"
                ],
                [
                  "Problem",
                  "Newcomers cannot learn by watching",
                  "Chat and noticing colleagues disappear"
                ],
                [
                  "Conclusion",
                  "Choose the place by task and stage",
                  "Set face-to-face days on purpose"
                ],
                [
                  "Common ground",
                  "Both accept benefits and see value in being together in some cases",
                  "—"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Make a three-row table in your head (benefit, problem, conclusion) for each text. For 'common' questions, an option is right only if both texts really say it; options true for just one text are the main trap."
            },
            {
              "type": "scenario",
              "situation": "Option: 「AもBも、在宅勤務では新しいアイデアが生まれにくいと述べている」.",
              "question": "Right or wrong?",
              "answer": "Wrong. Only B mentions ideas from casual conversation. A talks about newcomers learning by watching. A point found in one text only cannot be 'common'."
            }
          ],
          "keyTerms": [
            {
              "term": "統合理解{とうごうりかい}",
              "def": "integrated comprehension: comparing two texts"
            },
            {
              "term": "共通{きょうつう}して",
              "def": "in common — 共通して述べている"
            },
            {
              "term": "はかどる",
              "def": "to make good progress — 仕事がはかどる"
            },
            {
              "term": "もっとも",
              "def": "however, mind you (adds a reservation)"
            },
            {
              "term": "何気{なにげ}ない",
              "def": "casual, unintentional — 何気ない一言"
            },
            {
              "term": "〜に応{おう}じて",
              "def": "according to — 能力に応じて"
            }
          ],
          "examTips": [
            "Summarise each text as benefit, problem and conclusion.",
            "A 'common' answer must be stated in both texts."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "3.2.3",
          "skill": "Read a long opinion text (主張理解) and grasp the writer's claim and reasoning.",
          "title": "Opinion texts: AI and the future of work",
          "minutes": 24,
          "content": [
            {
              "type": "p",
              "text": "主張理解 gives one long, abstract essay (about 1,000 characters) with three or four questions on the writer's **claim** (主張) and **reasoning**. The writer often starts from a common view, rejects or refines it, and builds an original position. Track **whose voice** each sentence is: a common view (〜と言われる, 〜と考える人が多い), an objection (しかし), or the writer's own view (私は〜と考える)."
            },
            {
              "type": "h",
              "text": "Model text (key passages)"
            },
            {
              "type": "p",
              "text": "AIが人間の仕事を奪うと言われて久しい。確かに、定型的な事務作業の多くは、すでに機械に置き換えられつつある。しかし、こうした議論には一つの前提が隠れている。それは、仕事とは「作業の集まり」だという見方である。\n\n実際の仕事は、作業だけでできているわけではない。依頼主の言葉の裏にある本当の要望をくみ取ること、関係者の利害を調整すること、結果に責任を負うこと。これらはどれも、作業と作業の間にある、名前のつけにくい営みである。AIが作業を引き受けるほど、むしろこうした営みの比重は増していくだろう。\n\nだとすれば、問うべきは「どの仕事がなくなるか」ではなく、「仕事の中の何が人間に残るか」である。そして、それを見極めるには、自分の仕事を作業の一覧としてではなく、人との関わりの連なりとして捉え直す必要があるのではないだろうか。"
            },
            {
              "type": "ex",
              "ja": "こうした議論には一つの前提が隠れている。",
              "en": "Behind this kind of argument lies a hidden assumption.",
              "note": "The writer starts to question the common view."
            },
            {
              "type": "ex",
              "ja": "AIが作業を引き受けるほど、むしろこうした営みの比重は増していくだろう。",
              "en": "The more tasks AI takes on, the more weight these activities will carry.",
              "note": "むしろ = contrary to expectation: the writer's original point."
            },
            {
              "type": "ex",
              "ja": "問うべきは「どの仕事がなくなるか」ではなく、「仕事の中の何が人間に残るか」である。",
              "en": "The question to ask is not which jobs will disappear, but what part of work will remain for humans."
            },
            {
              "type": "table",
              "headers": [
                "Voice",
                "Sentence",
                "Function"
              ],
              "rows": [
                [
                  "Common view",
                  "AIが人間の仕事を奪うと言われて久しい",
                  "Starting point"
                ],
                [
                  "Concession",
                  "確かに、定型的な事務作業の多くは…",
                  "Grants part of the common view"
                ],
                [
                  "Writer's turn",
                  "しかし、こうした議論には一つの前提が隠れている",
                  "Challenges the assumption"
                ],
                [
                  "Claim",
                  "問うべきは…ではなく…である",
                  "Reframes the question"
                ],
                [
                  "Proposal",
                  "捉え直す必要があるのではないだろうか",
                  "What readers should do"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "When a question asks what the writer thinks about the common view, the answer is usually 'partly true but based on a narrow assumption', not 'completely wrong'. Writers at N1 rarely reject a view outright after saying 確かに."
            },
            {
              "type": "scenario",
              "situation": "Question: 「筆者によると、AIの普及によって何が起こると考えられるか」. Option 1: 「人間の仕事はほとんどなくなる」 Option 2: 「作業の間にある人間の営みの重要性が高まる」.",
              "question": "Which option matches?",
              "answer": "Option 2. It paraphrases 「こうした営みの比重は増していく」. Option 1 is the common view the writer questions."
            }
          ],
          "keyTerms": [
            {
              "term": "主張理解{しゅちょうりかい}",
              "def": "understanding the writer's claim (long opinion text)"
            },
            {
              "term": "前提{ぜんてい}",
              "def": "assumption, premise — 〜を前提とする"
            },
            {
              "term": "くみ取{と}る",
              "def": "to grasp (someone's real intention) — 意図をくみ取る"
            },
            {
              "term": "比重{ひじゅう}",
              "def": "relative weight, importance — 比重が増す"
            },
            {
              "term": "見極{みきわ}める",
              "def": "to discern, judge accurately — 本質を見極める"
            },
            {
              "term": "捉{とら}え直{なお}す",
              "def": "to see in a new way — 問題を捉え直す"
            },
            {
              "term": "〜て久{ひさ}しい",
              "def": "it has long been … — 言われて久しい"
            }
          ],
          "examTips": [
            "Track whose voice each sentence is: common view, concession, writer.",
            "After 確かに… しかし…, the writer refines rather than rejects."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        }
      ]
    },
    {
      "id": "3.3",
      "title": "Information retrieval and reading strategy",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Find information in guides, notices and tables under given conditions (情報検索).",
          "title": "Information retrieval: guides, conditions and tables",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "情報検索 gives a page of practical information (about 700 characters): a grant guide, a recruitment notice, a facility's rules, with two questions. Each question describes a person with **conditions** (age, dates, what they want) and asks what they can do or must do. You do not read the page from top to bottom: you **read the question, list the conditions, then scan**."
            },
            {
              "type": "h",
              "text": "Model text: festival volunteer notice"
            },
            {
              "type": "p",
              "text": "みなと町夏まつり　ボランティア募集\n\n■活動日：8月3日（土）・4日（日）　各日 10:00〜21:00（交代制）\n■活動内容：A 会場案内　B ごみの分別指導　C 外国語での案内（英語・中国語など）\n■応募条件：16歳以上（18歳未満の方は保護者の同意書が必要）。Cは日常会話程度の語学力がある方。\n■説明会：7月20日（土）14:00〜　市民センター。参加必須。都合のつかない方は、7月25日までに事務局で個別に説明を受けてください。\n■申し込み：7月15日までに、ウェブサイトの応募フォームから。両日参加できる方を優先します。"
            },
            {
              "type": "ex",
              "ja": "18歳未満の方は保護者の同意書が必要です。",
              "en": "Applicants under 18 need a consent form from a parent or guardian.",
              "note": "未満 = under (not including); 以上 = and over."
            },
            {
              "type": "ex",
              "ja": "都合のつかない方は、7月25日までに事務局で個別に説明を受けてください。",
              "en": "Those who cannot attend should receive an individual briefing at the office by 25 July."
            },
            {
              "type": "ex",
              "ja": "両日参加できる方を優先します。",
              "en": "Priority will be given to those who can take part on both days."
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Meaning",
                "Trap"
              ],
              "rows": [
                [
                  "以上／以下",
                  "… or more / … or less (inclusive)",
                  "16歳以上 includes 16"
                ],
                [
                  "未満",
                  "under (exclusive)",
                  "18歳未満 does not include 18"
                ],
                [
                  "必須",
                  "required",
                  "Missing it disqualifies"
                ],
                [
                  "優先",
                  "priority",
                  "Not a requirement"
                ],
                [
                  "〜に限る",
                  "limited to",
                  "Strict condition"
                ],
                [
                  "要予約／予約不要",
                  "booking required / not required",
                  "Check each item"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Write the person's conditions as a mini-list (17 years old, wants C, free only on Sunday, cannot attend 20 July). Then check each rule: age → consent form; language → C allowed?; briefing → individual briefing by 25 July; priority is not a requirement."
            },
            {
              "type": "scenario",
              "situation": "マイ is 19, speaks Chinese at a daily-conversation level, can help only on 4 August and is busy on 20 July.",
              "question": "What must she do to apply for role C?",
              "answer": "Apply on the web form by 15 July and get an individual briefing at the office by 25 July. She needs no consent form (she is over 18). Being available only one day lowers her priority but does not disqualify her."
            }
          ],
          "keyTerms": [
            {
              "term": "情報検索{じょうほうけんさく}",
              "def": "information retrieval (question type)"
            },
            {
              "term": "未満{みまん}",
              "def": "under, less than (exclusive) — 18歳未満"
            },
            {
              "term": "必須{ひっす}",
              "def": "required — 参加必須"
            },
            {
              "term": "優先{ゆうせん}",
              "def": "priority — 〜を優先する"
            },
            {
              "term": "同意書{どういしょ}",
              "def": "consent form"
            },
            {
              "term": "交代制{こうたいせい}",
              "def": "shift system"
            },
            {
              "term": "〜に限{かぎ}る",
              "def": "limited to — 会員に限る"
            }
          ],
          "examTips": [
            "List the person's conditions before scanning the page.",
            "Separate requirements (必須) from preferences (優先)."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "3.3.2",
          "skill": "Manage time across the N1 language knowledge and reading paper and read faster without losing accuracy.",
          "title": "Time plan and reading speed",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Vocabulary, grammar and reading share **one paper of 110 minutes**. Reading is the part that runs out of time, so decide a plan before test day. A workable split: about **25 minutes** for vocabulary and grammar (they are quick: you know the answer or you don't), and **about 80 minutes** for reading, with a few minutes to check the marksheet."
            },
            {
              "type": "table",
              "headers": [
                "Part",
                "Target time",
                "Tactic"
              ],
              "rows": [
                [
                  "文字・語彙",
                  "about 10 min",
                  "Answer and move on; do not linger"
                ],
                [
                  "文法 (incl. ★ and text grammar)",
                  "about 15 min",
                  "Leave hard ★ items for later"
                ],
                [
                  "短文",
                  "about 2–3 min per text",
                  "Question first, then text"
                ],
                [
                  "中文",
                  "about 5 min per text",
                  "Answer as you read"
                ],
                [
                  "長文・主張理解",
                  "about 10 min each",
                  "Map the structure"
                ],
                [
                  "統合理解",
                  "about 6 min",
                  "Benefit / problem / conclusion for each text"
                ],
                [
                  "情報検索",
                  "about 6 min",
                  "Conditions list, then scan"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "分からない問題に時間をかけすぎず、とりあえず答えを選んで先に進もう。",
              "en": "Don't spend too long on a question you can't answer; pick an answer for now and move on."
            },
            {
              "type": "ex",
              "ja": "設問を先に読んでおけば、本文のどこに注目すべきかが分かる。",
              "en": "If you read the questions first, you know where to focus in the text."
            },
            {
              "type": "ex",
              "ja": "毎日、新聞のコラムを一本、時間を計って読む習慣をつけている。",
              "en": "I've made a habit of reading one newspaper column every day while timing myself."
            },
            {
              "type": "ul",
              "items": [
                "There is no penalty for wrong answers, so never leave a blank on the marksheet.",
                "Train with essays of 1,000 characters: aim to read one in about 4 minutes before answering.",
                "Read in phrases (文節), not character by character; slow down only at turn words (しかし, つまり)."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Information retrieval is often the easiest two points in the reading section, and it comes last. Some test-takers do it right after the vocabulary and grammar part so that they never lose those points to the clock."
            },
            {
              "type": "scenario",
              "situation": "In a practice test Rina finishes vocabulary and grammar in 40 minutes and has only 10 minutes left for the long texts.",
              "question": "What should she change?",
              "answer": "Cap vocabulary and grammar at about 25 minutes, skip and return to hard ★ items, and consider doing 情報検索 earlier. Reading carries more questions and needs most of the 110 minutes."
            }
          ],
          "keyTerms": [
            {
              "term": "設問{せつもん}",
              "def": "a question (on a test)"
            },
            {
              "term": "本文{ほんぶん}",
              "def": "the main text"
            },
            {
              "term": "マークシート",
              "def": "answer sheet marked with pencil"
            },
            {
              "term": "時間配分{じかんはいぶん}",
              "def": "time allocation"
            },
            {
              "term": "とりあえず",
              "def": "for now — とりあえず答えを選ぶ"
            },
            {
              "term": "言語知識{げんごちしき}",
              "def": "language knowledge (vocabulary and grammar)"
            }
          ],
          "examTips": [
            "Fix a time plan: about 25 minutes for language knowledge, the rest for reading.",
            "Never leave a blank: there is no penalty for guessing."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and test times",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "JLPT: scoring and results",
              "url": "https://www.jlpt.jp/e/guideline/results.html"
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
      "passage": "社員各位\n\n来月より、オフィスの会議室の予約方法が変わります。これまでは総務部に直接申し込んでいただいていましたが、今後は社内ポータルの予約システムをご利用ください。なお、システムへのログインには、先週配布した新しいIDが必要です。IDを受け取っていない方は、今月中に総務部までお知らせください。\n\n総務部　木下",
      "question": "このお知らせで、IDを受け取っていない社員がしなければならないことは何か。",
      "options": [
        "来月から総務部に会議室を申し込む",
        "社内ポータルで新しいIDを作る",
        "先週の説明会に参加する",
        "今月中に総務部に連絡する"
      ],
      "answer": [
        3
      ],
      "explanation": "The request for people without an ID is 「今月中に総務部までお知らせください」. Applying to 総務部 directly is the old method that is ending, and the text never says employees create IDs themselves."
    },
    {
      "id": "d3-q2",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "失敗を恐れるなとよく言われる。だが、恐れること自体が悪いわけではない。恐れがあるからこそ、人は準備をし、慎重に考える。問題なのは、恐れのあまり何も始められなくなることだ。恐れを消そうとするより、恐れと付き合いながら一歩を踏み出す方法を考えたい。",
      "question": "筆者の考えに合うものはどれか。",
      "options": [
        "失敗を恐れる気持ちは、早く捨てるべきだ。",
        "恐れは準備につながるので、むしろ大切にしたい。",
        "恐れを持ちながらも行動を始めることが大切だ。",
        "恐れがない人ほど、慎重に考えることができる。"
      ],
      "answer": [
        2
      ],
      "explanation": "The conclusion is 「恐れと付き合いながら一歩を踏み出す方法を考えたい」: act while living with fear. Option 2 is tempting but overstates the point; the writer says fear is not bad in itself, not that we should cherish it. Option 1 contradicts the text."
    },
    {
      "id": "d3-q3",
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "近所の古い銭湯が閉店することになった。最終日、私は久しぶりにのれんをくぐった。湯船につかっていると、隣の老人が「ここで息子に背中の流し方を教えたんだ」と話しかけてきた。その息子も、今では孫を連れて来ていたという。\n\n銭湯は、ただ体を洗う場所ではなかった。①そこでは、見知らぬ者同士が裸で同じ湯につかり、何気ない言葉を交わす。家に風呂がある時代になっても人々が通い続けたのは、そうした場がほかになかったからだろう。\n\n閉店の理由は、燃料費の高騰と後継者がいないことだそうだ。経営の問題としては仕方がない。けれども、失われるのが一軒の店だけではないことを、私たちはもっと意識してもいいのではないか。",
      "question": "①「そこでは」の「そこ」とは何か。",
      "options": [
        "筆者の家の風呂",
        "閉店後の店の跡地",
        "老人の息子の家",
        "近所の古い銭湯"
      ],
      "answer": [
        3
      ],
      "explanation": "The paragraph begins with 銭湯は…, and そこ refers back to the 銭湯 where strangers bathe together. The writer's home bath is mentioned only as the general age of private baths."
    },
    {
      "id": "d3-q4",
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "近所の古い銭湯が閉店することになった。最終日、私は久しぶりにのれんをくぐった。湯船につかっていると、隣の老人が「ここで息子に背中の流し方を教えたんだ」と話しかけてきた。その息子も、今では孫を連れて来ていたという。\n\n銭湯は、ただ体を洗う場所ではなかった。①そこでは、見知らぬ者同士が裸で同じ湯につかり、何気ない言葉を交わす。家に風呂がある時代になっても人々が通い続けたのは、そうした場がほかになかったからだろう。\n\n閉店の理由は、燃料費の高騰と後継者がいないことだそうだ。経営の問題としては仕方がない。けれども、失われるのが一軒の店だけではないことを、私たちはもっと意識してもいいのではないか。",
      "question": "筆者によると、家に風呂がある時代になっても人々が銭湯に通い続けたのはなぜか。",
      "options": [
        "家の風呂より料金が安かったから",
        "燃料費が上がって家で風呂をわかせなくなったから",
        "知らない人と自然に言葉を交わせる場所だったから",
        "子どもに背中の流し方を教える必要があったから"
      ],
      "answer": [
        2
      ],
      "explanation": "The text says people kept coming because there was no other place like that (そうした場), i.e. where strangers share the bath and casual words. Rising fuel costs are the reason for closing, not for visiting; the old man's story is one example, not the general reason."
    },
    {
      "id": "d3-q5",
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "hard",
      "passage": "近所の古い銭湯が閉店することになった。最終日、私は久しぶりにのれんをくぐった。湯船につかっていると、隣の老人が「ここで息子に背中の流し方を教えたんだ」と話しかけてきた。その息子も、今では孫を連れて来ていたという。\n\n銭湯は、ただ体を洗う場所ではなかった。①そこでは、見知らぬ者同士が裸で同じ湯につかり、何気ない言葉を交わす。家に風呂がある時代になっても人々が通い続けたのは、そうした場がほかになかったからだろう。\n\n閉店の理由は、燃料費の高騰と後継者がいないことだそうだ。経営の問題としては仕方がない。けれども、失われるのが一軒の店だけではないことを、私たちはもっと意識してもいいのではないか。",
      "question": "この文章で筆者が最も言いたいことは何か。",
      "options": [
        "銭湯の閉店は経営上やむを得ないので、受け入れるしかない。",
        "銭湯がなくなると、人と人が出会う場も失われることに目を向けるべきだ。",
        "銭湯を守るために、行政が燃料費を補助するべきだ。",
        "銭湯の後継者を育てる仕組みを、地域で作る必要がある。"
      ],
      "answer": [
        1
      ],
      "explanation": "The last sentence (けれども…意識してもいいのではないか) is the claim: what is lost is more than one shop, namely a place where people meet. Option 1 repeats the concession 仕方がない that comes before けれども. Options 3 and 4 propose solutions the writer never mentions."
    },
    {
      "id": "d3-q6",
      "skill": "3.1.3",
      "type": "single",
      "difficulty": "medium",
      "passage": "読書量が多い人ほど文章がうまいとは限らない。大量に読んでも、ただ筋を追うだけでは書く力はあまり伸びない。大切なのは、気に入った文章に出会ったとき、なぜそれが心に残るのかを考えながら読むことである。",
      "question": "筆者の考えに合うものはどれか。",
      "options": [
        "たくさん本を読む人は、必ず文章が下手だ。",
        "読む量よりも、どう読むかが書く力に影響する。",
        "筋を追う読み方は、まったく意味がない。",
        "文章がうまくなるには、まず大量に読むべきだ。"
      ],
      "answer": [
        1
      ],
      "explanation": "〜とは限らない is a partial negation: reading a lot does not always make you a good writer. The writer stresses how you read (thinking about why a passage stays with you). Option 1 turns 'not always good' into 'always bad', and option 3 changes あまり伸びない into まったく意味がない: both are too strong."
    },
    {
      "id": "d3-q7",
      "skill": "3.1.3",
      "type": "single",
      "difficulty": "hard",
      "passage": "地方の祭りを観光資源として生かそうという動きが広がっている。だが、祭りは本来、観光客に見せるために生まれたものではない。もちろん、外から人が訪れることで祭りが続けられるなら、それを否定する理由はない。問題は、見せることが目的になったとき、祭りが地域の人々にとって「自分たちのもの」でなくなってしまうおそれがあることだ。",
      "question": "筆者は、祭りを観光に生かすことについてどう考えているか。",
      "options": [
        "祭りの意味が変わるので、観光に利用すべきではない。",
        "祭りを続けるためには、観光客を増やすことが何より大切だ。",
        "観光に役立つこと自体は否定しないが、地域の人の祭りでなくなる危険がある。",
        "観光客に見せるために、祭りの内容を新しく作り変えるべきだ。"
      ],
      "answer": [
        2
      ],
      "explanation": "The writer concedes (もちろん…否定する理由はない) and then names the risk (問題は…おそれがある). Option 1 is too strong: the writer does not reject tourism. Option 2 reverses the concern."
    },
    {
      "id": "d3-q8",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "hard",
      "passage": "子どものころ、近所の空き地は私たちの王国だった。決まった遊具はなく、木の枝や古いタイヤが何にでも姿を変えた。けんかをすれば年上の子が間に入り、新しい子が来れば、ルールはその場で作り直された。\n\n今、その空き地には住宅が建ち、子どもたちは整備された公園で遊んでいる。公園は安全で清潔だ。ボール遊び禁止、大声禁止といった看板も、近所への配慮としては理解できる。しかし、決められた遊具を決められた通りに使うだけでは、子どもが自分たちで遊びを作り出す余地はほとんどない。\n\n安全を軽んじてよいわけではない。ただ、大人がすべてを先回りして整えるほど、子どもは「工夫する」という経験を奪われていく。必要なのは、危険を取り除くことと同じくらい、余白を残すことなのではないだろうか。",
      "question": "筆者が最も言いたいことは何か。",
      "options": [
        "公園の看板は近所への配慮なので、増やすべきだ。",
        "子どもの安全のためには、空き地より公園のほうがよい。",
        "子どもが自分で遊びを工夫できる余地を残すことが大切だ。",
        "年上の子が年下の子の面倒を見る習慣を取り戻すべきだ。"
      ],
      "answer": [
        2
      ],
      "explanation": "The conclusion is 「危険を取り除くことと同じくらい、余白を残すこと」: leave room for children to invent their own play. Option 2 uses the writer's concession (公園は安全で清潔だ) as if it were the claim, and option 4 inflates a childhood detail."
    },
    {
      "id": "d3-q9",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "子どものころ、近所の空き地は私たちの王国だった。決まった遊具はなく、木の枝や古いタイヤが何にでも姿を変えた。けんかをすれば年上の子が間に入り、新しい子が来れば、ルールはその場で作り直された。\n\n今、その空き地には住宅が建ち、子どもたちは整備された公園で遊んでいる。公園は安全で清潔だ。ボール遊び禁止、大声禁止といった看板も、近所への配慮としては理解できる。しかし、決められた遊具を決められた通りに使うだけでは、子どもが自分たちで遊びを作り出す余地はほとんどない。\n\n安全を軽んじてよいわけではない。ただ、大人がすべてを先回りして整えるほど、子どもは「工夫する」という経験を奪われていく。必要なのは、危険を取り除くことと同じくらい、余白を残すことなのではないだろうか。",
      "question": "公園の看板について、筆者はどう考えているか。",
      "options": [
        "近所のためには理解できるものだ。",
        "子どもの安全をまったく考えていない。",
        "すぐに取り外すべきものだ。",
        "子どもが自分で作ったルールだ。"
      ],
      "answer": [
        0
      ],
      "explanation": "The text says 「近所への配慮としては理解できる」: the writer accepts the reason for the signs, then moves to the problem with 'しかし'. The other options are stronger or unrelated to what the text says."
    },
    {
      "id": "d3-q10",
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "A\n図書館の役割は本を貸すことだけではない。最近は、静かに勉強できる場所を求めて訪れる学生や、仕事をする社会人も多い。誰でも無料で長時間いられる公共の場所は、街の中に意外と少ない。蔵書を増やすことも大切だが、利用者が安心して過ごせる空間を整えることにも、もっと予算を使うべきだ。\n\nB\n電子書籍が普及した今、図書館の存在意義が問われている。しかし、図書館の価値は、本を探しに来た人が思いがけない一冊に出会えることにある。そのためには、司書が選んだ多様な本が棚に並んでいることが欠かせない。場所の快適さばかりを重視して、本そのものへの投資を減らしてはならない。",
      "question": "AとBは、図書館の予算についてどのように述べているか。",
      "options": [
        "AもBも、蔵書を増やすことに予算を集中すべきだと述べている。",
        "Aは空間の整備にも予算を使うべきだと述べ、Bは本への投資を減らすべきではないと述べている。",
        "AもBも、電子書籍に予算を移すべきだと述べている。",
        "Aは本への予算を減らすべきだと述べ、Bは司書を増やすべきだと述べている。"
      ],
      "answer": [
        1
      ],
      "explanation": "A: 空間を整えることにもっと予算を使うべきだ (while saying books matter too). B: 本そのものへの投資を減らしてはならない. Option 4 is the trap: A never says to cut the book budget (蔵書を増やすことも大切だ)."
    },
    {
      "id": "d3-q11",
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "hard",
      "passage": "A\n図書館の役割は本を貸すことだけではない。最近は、静かに勉強できる場所を求めて訪れる学生や、仕事をする社会人も多い。誰でも無料で長時間いられる公共の場所は、街の中に意外と少ない。蔵書を増やすことも大切だが、利用者が安心して過ごせる空間を整えることにも、もっと予算を使うべきだ。\n\nB\n電子書籍が普及した今、図書館の存在意義が問われている。しかし、図書館の価値は、本を探しに来た人が思いがけない一冊に出会えることにある。そのためには、司書が選んだ多様な本が棚に並んでいることが欠かせない。場所の快適さばかりを重視して、本そのものへの投資を減らしてはならない。",
      "question": "AとBで共通して述べられていることは何か。",
      "options": [
        "図書館には、本を貸す以外にも大切な価値がある。",
        "電子書籍の普及で、図書館の利用者は減っている。",
        "図書館の本は、司書が選ぶべきだ。",
        "図書館は、勉強や仕事のための場所になるべきだ。"
      ],
      "answer": [
        0
      ],
      "explanation": "A says the role is not only lending (a public place to stay); B says the value is in chance encounters with books. Both see value beyond simple lending. Options 2 and 3 appear only in B, option 4 only in A."
    },
    {
      "id": "d3-q12",
      "skill": "3.2.3",
      "type": "single",
      "difficulty": "hard",
      "passage": "「効率」という言葉が、あらゆる場面で使われるようになった。会議は短く、移動は速く、学習は最短距離で。無駄を省くことに反対する人はいないだろう。\n\nしかし、何が無駄かは、目的によって変わる。旅先で道に迷った時間は、目的地に着くことだけを考えれば無駄だが、迷ったからこそ出会えた店や人もある。効率を測るには「何のために」という問いが先にあるはずなのに、私たちはいつの間にか、速いこと、短いことそのものを目的にしてしまってはいないだろうか。\n\n効率を追うことは、手段としては正しい。危ういのは、手段が目的に入れ替わったときである。",
      "question": "筆者が最も問題だと考えていることは何か。",
      "options": [
        "会議や移動に時間がかかりすぎること",
        "旅先で道に迷う人が増えていること",
        "速さや短さ自体が目的になってしまうこと",
        "効率を重視する人が少なくなっていること"
      ],
      "answer": [
        2
      ],
      "explanation": "The writer's concern is 「手段が目的に入れ替わったとき」: speed and shortness becoming goals in themselves. Option 1 is the kind of waste most people want to cut, which the writer does not oppose; option 2 is just an example."
    },
    {
      "id": "d3-q13",
      "skill": "3.2.3",
      "type": "single",
      "difficulty": "medium",
      "passage": "「効率」という言葉が、あらゆる場面で使われるようになった。会議は短く、移動は速く、学習は最短距離で。無駄を省くことに反対する人はいないだろう。\n\nしかし、何が無駄かは、目的によって変わる。旅先で道に迷った時間は、目的地に着くことだけを考えれば無駄だが、迷ったからこそ出会えた店や人もある。効率を測るには「何のために」という問いが先にあるはずなのに、私たちはいつの間にか、速いこと、短いことそのものを目的にしてしまってはいないだろうか。\n\n効率を追うことは、手段としては正しい。危ういのは、手段が目的に入れ替わったときである。",
      "question": "道に迷った例は、何を説明するために挙げられているか。",
      "options": [
        "旅行では計画を立てることが大切だということ",
        "無駄かどうかは目的によって変わるということ",
        "効率を追うことは間違っているということ",
        "地図をよく見ないと時間を失うということ"
      ],
      "answer": [
        1
      ],
      "explanation": "The example comes right after 「何が無駄かは、目的によって変わる」 and illustrates it. Option 3 is too strong: the writer says efficiency is right as a means."
    },
    {
      "id": "d3-q14",
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "さくら市　シェアサイクル利用案内\n\n■利用できる方：中学生以上（中学生は保護者の登録が必要）\n■料金：1回利用　最初の30分 150円、以降30分ごとに100円\n　　　　月額プラン　2,000円（1回60分まで何度でも。60分を超えた分は30分ごとに100円）\n■貸出・返却：市内40か所のポートで、24時間可能\n■支払い：クレジットカードまたは交通系ICカード（現金不可）\n■注意：雨の日の利用は自己責任でお願いします。",
      "question": "高校生のリナの友人は、月額プランで一回に90分自転車を使いたい。その日の追加料金はいくらか。",
      "options": [
        "0円",
        "100円",
        "150円",
        "250円"
      ],
      "answer": [
        1
      ],
      "explanation": "On the monthly plan each ride up to 60 minutes is included; the extra 30 minutes cost 100 yen, so 90 minutes = 100 yen extra. 250 yen would be the single-ride price for 90 minutes (150 + 100), which does not apply."
    },
    {
      "id": "d3-q15",
      "skill": "3.3.1",
      "type": "multi",
      "difficulty": "hard",
      "passage": "さくら市　シェアサイクル利用案内\n\n■利用できる方：中学生以上（中学生は保護者の登録が必要）\n■料金：1回利用　最初の30分 150円、以降30分ごとに100円\n　　　　月額プラン　2,000円（1回60分まで何度でも。60分を超えた分は30分ごとに100円）\n■貸出・返却：市内40か所のポートで、24時間可能\n■支払い：クレジットカードまたは交通系ICカード（現金不可）\n■注意：雨の日の利用は自己責任でお願いします。",
      "question": "この案内の内容に合うものを二つ選んでください。",
      "options": [
        "中学生は保護者の登録があれば利用できる。",
        "現金でも料金を払うことができる。",
        "夜中でも自転車を返すことができる。",
        "雨の日は利用できない。",
        "小学生も一回利用なら利用できる。"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Middle-school students can use it with a parent's registration, and rental and return are possible 24 hours. Cash is not accepted (現金不可), rainy days are allowed at your own risk, and users must be at least middle-school age."
    }
  ]
};
