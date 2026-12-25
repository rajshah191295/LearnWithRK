/* Domain 1 · Part 1 聴解 (listening). Listening cannot be played on this page, so every listening item is a
   written dialogue script. Everything is our own writing (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Part 1 · 聴解 Listening Comprehension",
  "weight": 30,
  "summary": "Part 1 of the BJT is 聴解（ちょうかい）, pure listening: you hear short scenes, single remarks and longer meetings from Japanese workplaces and choose the best answer. It is the largest part of the test (about 30 questions in roughly 45 minutes) and it rewards hearing intention, not just words: an indirect refusal, a polite request hidden in a question, a deadline that moves. Because audio cannot play here, this course writes every listening item as a script (「部長：…」). Read each script once at speaking pace, then answer without looking back, to train the same one-pass habit.",
  "objectives": [
    "Describe the BJT CBT format, the 0–800 score scale and the J5–J1+ levels, and plan time across the three parts.",
    "Choose the utterance that fits a workplace situation in 場面把握問題 (scene-grasp items).",
    "Pick the natural reply to a single remark in 発言聴解問題, including requests phrased as questions.",
    "Recognise 婉曲表現 (indirect expressions) such as 「ちょっと…」 and 「検討します」 and decode what the speaker really means.",
    "Track who will do what by when in a meeting or briefing (総合聴解問題).",
    "Catch numbers, dates and schedule changes such as 前倒し and 延期 on one hearing."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Know the test and handle scene-based listening",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Explain the BJT CBT format, score scale and levels, and plan a strategy for each part.",
          "title": "BJT at a Glance: Format, 0–800 Score and J5–J1+",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "The BJT ビジネス日本語能力テスト measures how well you can **use Japanese to get work done**: understanding a manager's instruction, reading a client's email, judging what to say on the phone. It is run by the Japan Kanji Aptitude Testing Foundation（日本漢字能力検定協会）and taken on a computer (CBT) at test centres. There is **no pass or fail**: you receive a score from **0 to 800** and a level from **J5 to J1+**." },
            { "type": "h", "text": "The three parts" },
            { "type": "table", "headers": ["Part", "Japanese name", "What you do", "Approx. size"], "rows": [
              ["Part 1", "聴解（ちょうかい）", "Listen to scenes, remarks and conversations; choose the answer", "about 30 questions, about 45 min"],
              ["Part 2", "聴読解（ちょうどっかい）", "Listen while looking at a picture, chart or document", "about 30 questions, about 30 min"],
              ["Part 3", "読解（どっかい）", "Read vocabulary items, expressions and longer documents", "about 20 questions, about 30 min"]
            ]},
            { "type": "p", "text": "In total that is **about 80 questions in about 105 minutes**. Each part has three question styles; this course gives each style its own lesson. Exact counts and times can change, so confirm them on the official page before you book." },
            { "type": "h", "text": "Levels" },
            { "type": "table", "headers": ["Level", "Score band", "Rough meaning"], "rows": [
              ["J1+", "600–800", "Handles almost any business situation accurately"],
              ["J1", "530–599", "Communicates appropriately in most business situations"],
              ["J2", "420–529", "Communicates fairly well in many business situations"],
              ["J3", "320–419", "Limited communication in some business situations"],
              ["J4", "200–319", "Minimal business communication"],
              ["J5", "0–199", "Little business communication yet"]
            ]},
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "All three parts feed one total score, and there is no separate pass mark for each part. A weak part pulls the whole score down, so do not drop listening practice because reading feels safer." },
            { "type": "scenario", "situation": "An engineer needs a business-Japanese certificate for a job application in Tokyo. The employer asks for \"J2 or higher\".", "question": "What score should the engineer aim for, and which skill should practice focus on first?", "answer": "J2 starts at **420**, so aim for a practice score comfortably above that (around 450) to allow for test-day nerves. Part 1 listening is the biggest part and there is no written support, so daily script-reading and listening practice gives the largest gain." }
          ],
          "keyTerms": [
            { "term": "BJT", "def": "Business Japanese Proficiency Test（ビジネス日本語能力テスト）, scored 0–800." },
            { "term": "CBT", "def": "Computer-based testing: the BJT is taken on a computer at a test centre." },
            { "term": "J1+", "def": "The top BJT level, 600–800 points." },
            { "term": "聴解（ちょうかい）", "def": "Listening comprehension; Part 1 of the BJT." },
            { "term": "聴読解（ちょうどっかい）", "def": "Listening plus reading; Part 2 of the BJT." },
            { "term": "読解（どっかい）", "def": "Reading comprehension; Part 3 of the BJT." }
          ],
          "examTips": [
            "Know the level bands: questions in this course sometimes ask you to read a score report.",
            "There is no pass mark; employers and visa rules set their own thresholds.",
            "Budget your energy: Part 1 comes first and is the longest."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Choose the utterance that best fits a workplace scene (場面把握問題).",
          "title": "場面把握問題: Saying the Right Thing for the Scene",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "In 場面把握（ばめんはあく）問題 you see a picture of a workplace scene, hear three or four short utterances, and choose the one that fits. The trap is that **every option is grammatical Japanese**; only one matches the **relationship** (boss, colleague, client) and the **moment** (arriving, leaving, apologising, asking)." },
            { "type": "h", "text": "Three questions to ask yourself" },
            { "type": "ol", "items": [
              "**Who** is speaking to whom? Inside the company (ウチ) or to a client (ソト)?",
              "**What** is happening right now: greeting, request, apology, offer, leaving early?",
              "**What level** of politeness fits: 丁寧語 for colleagues, 尊敬語/謙譲語 for clients and senior staff?"
            ]},
            { "type": "table", "headers": ["Scene", "Fits", "Does not fit"], "rows": [
              ["Leaving before your boss", "お先に失礼します。", "お疲れさまでした。(said to someone who is leaving)"],
              ["Colleague is leaving", "お疲れさまでした。", "ご苦労さまでした。(sounds top-down to a senior)"],
              ["Entering a meeting room", "失礼します。", "お邪魔しました。(said when leaving a home)"],
              ["Handing a client a document", "こちらが資料でございます。", "これ、資料です。"],
              ["Asking a boss for a moment", "今、少しよろしいでしょうか。", "ちょっと聞いていい？"]
            ]},
            { "type": "callout", "kind": "warning", "title": "Classic trap", "text": "「ご苦労さま」 is used by a senior to a junior. Saying it to your 部長（ぶちょう） is a scene-grasp error even though the words are polite." },
            { "type": "scenario", "situation": "[Listening script] (Picture: a staff member is at reception; a visitor has just arrived for a 2 p.m. appointment with 山本部長.)\n来客：2時に山本部長とお約束している、ABC商事の佐藤です。", "question": "What should the receptionist say?", "answer": "「佐藤様でいらっしゃいますね。お待ちしておりました。ただいま山本を呼んでまいりますので、少々お待ちください。」 It confirms the guest with 尊敬語, refers to the receptionist's own boss without さん or 部長 (ウチ/ソト), and uses humble 呼んでまいります." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Eliminate options by relationship first (wrong ウチ/ソト), then by timing (wrong moment). The last two candidates usually differ in one honorific verb." }
          ],
          "keyTerms": [
            { "term": "場面把握（ばめんはあく）", "def": "Grasping the scene: choosing what fits a pictured situation." },
            { "term": "お先に失礼します", "def": "Said when you leave work before others." },
            { "term": "お疲れさまです", "def": "All-purpose greeting among colleagues; also said to someone leaving." },
            { "term": "ウチ／ソト", "def": "Insider/outsider distinction that decides whose actions get honorifics." },
            { "term": "失礼します", "def": "Said when entering a room or office, and when hanging up or leaving." }
          ],
          "examTips": [
            "Read the picture for clues: who is standing, who holds the document, whether a guest is present.",
            "If an option uses さん or a title for your own boss when speaking to a client, eliminate it.",
            "Greeting set phrases are a reliable source of points: learn them as fixed chunks."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" },
            { "title": "敬語の指針 (Agency for Cultural Affairs)", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf" }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Respond to single remarks and hear what is meant",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Pick the natural reply to a single workplace remark (発言聴解問題).",
          "title": "発言聴解問題: Replying to One Remark",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "In 発言聴解（はつげんちょうかい）問題 you hear **one remark** and three replies, with no picture. You must decide what the speaker **wants**: information, an action, permission or reassurance. Japanese often phrases requests as questions or statements, so the literal meaning is a weak guide." },
            { "type": "table", "headers": ["You hear", "What it really is", "Good reply"], "rows": [
              ["この資料、明日までにまとめてもらえる？", "A request with a deadline", "はい、明日の午前中にお渡しします。"],
              ["会議室、もう予約してある？", "A check (and maybe a hint to do it)", "すみません、まだです。すぐ予約します。"],
              ["この部屋、ちょっと暑いですね。", "A hint to adjust the air-conditioning", "エアコンの温度を下げましょうか。"],
              ["お先に失礼します。", "Leaving", "お疲れさまでした。"],
              ["先日はどうもありがとうございました。", "Thanks for a past favour", "いえいえ、こちらこそありがとうございました。"]
            ]},
            { "type": "h", "text": "Distractor patterns" },
            { "type": "ul", "items": [
              "**Echo trap**: the wrong reply repeats a word from the remark (資料, 会議室) but does not answer it.",
              "**Tense trap**: replying in the past to a future request, e.g. 「はい、まとめました」 to 「まとめてもらえる？」.",
              "**Politeness trap**: a correct meaning at the wrong level, e.g. casual 「いいよ」 to a client."
            ]},
            { "type": "scenario", "situation": "[Listening script] 課長：山田さん、悪いんだけど、この見積書（みつもりしょ）、先方にファクスしといてくれる？", "question": "Which reply is best: 「はい、承知しました。すぐ送ります。」 / 「はい、ファクスはあちらにあります。」 / 「いいえ、悪くないです。」", "answer": "「はい、承知しました。すぐ送ります。」 The 課長 is making a request (〜しといてくれる？ = please do it). The second reply answers a question nobody asked (where the fax is), and the third takes 悪いんだけど literally, when it is only a cushion phrase meaning 'sorry to bother you'." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Before the options play, name the speech act in one word in your head: request, check, hint, greeting, thanks, apology. Then pick the reply that completes that act." }
          ],
          "keyTerms": [
            { "term": "発言聴解（はつげんちょうかい）", "def": "Listening to a single remark and choosing the best reply." },
            { "term": "〜てもらえる？／〜てくれる？", "def": "Casual request forms used by seniors to juniors." },
            { "term": "承知しました（しょうちしました）", "def": "Polite 'understood / certainly', standard reply to an instruction." },
            { "term": "かしこまりました", "def": "Very polite 'certainly', common to clients and customers." },
            { "term": "クッション言葉", "def": "Softening phrases such as 悪いんだけど or 恐れ入りますが placed before a request." }
          ],
          "examTips": [
            "Replies that repeat a key word from the remark are often the trap.",
            "Match tense: a request about the future needs a reply about the future.",
            "A hint (暑いですね) wants an offer (〜ましょうか), not agreement alone."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Decode indirect expressions (婉曲表現) such as refusals, doubts and soft requests.",
          "title": "婉曲表現: Hearing the Indirect 'No'",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Japanese business speech avoids a blunt 「できません」 or 「いやです」. Instead speakers use 婉曲表現（えんきょくひょうげん）, indirect expressions, and trust the listener to understand. The BJT tests this heavily: a question asks 'What does the client mean?' and the right answer is usually **less positive** than the words sound." },
            { "type": "table", "headers": ["Expression", "Literal feel", "Usual meaning"], "rows": [
              ["それはちょっと…", "That is a little…", "No / that is difficult."],
              ["検討（けんとう）します／前向きに検討します", "We will consider it", "Often a soft no, or not decided; 前向きに is more hopeful."],
              ["難しいかもしれませんね", "It may be difficult", "Very likely no."],
              ["考えておきます", "I will think about it", "Usually no."],
              ["社に持ち帰って相談します", "I'll take it back to the company", "Cannot decide alone; no answer today."],
              ["〜していただけると助かるのですが", "It would help if you could…", "A polite request."],
              ["申し訳ないんですが、その日は…", "Sorry, that day is…", "That day is not possible."]
            ]},
            { "type": "callout", "kind": "note", "title": "Unfinished sentences", "text": "A sentence that trails off with 〜が… or 〜けど… usually signals a problem or a refusal. 「行きたいんですが…」 means the speaker cannot go." },
            { "type": "scenario", "situation": "[Listening script] 営業：来月から価格を5パーセント上げさせていただきたいのですが。\n取引先：うーん、5パーセントですか。うちとしては、ちょっと厳しいですね。上とも相談してみますが…。", "question": "What is the client's position?", "answer": "The client is reluctant and has not accepted. ちょっと厳しい = it is hard for us, and 相談してみますが… with a trailing が signals that approval is unlikely. Answers such as 'The client agreed to the increase' take the polite wording at face value." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "When an option says the speaker agreed, accepted or decided, check for any softener (ちょっと, 検討, 〜が…) in the script. If one is there, that option is almost always wrong." }
          ],
          "keyTerms": [
            { "term": "婉曲表現（えんきょくひょうげん）", "def": "Indirect expressions that soften refusals, criticism or requests." },
            { "term": "検討（けんとう）", "def": "Consideration; 「検討します」 often means no decision or a soft no." },
            { "term": "前向きに（まえむきに）", "def": "Positively; 前向きに検討 signals real interest." },
            { "term": "持ち帰る（もちかえる）", "def": "Take a matter back to one's company to decide later." },
            { "term": "厳しい（きびしい）", "def": "Severe; in negotiation, 'hard for us to accept'." }
          ],
          "examTips": [
            "Answers that turn a soft refusal into agreement are the most common trap.",
            "Trailing が／けど at the end of a turn usually hides a 'but'.",
            "前向きに検討 is the hopeful version; plain 検討します is neutral to negative."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "Follow longer conversations, numbers and changes",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Track decisions, owners and deadlines in a meeting or briefing (総合聴解問題).",
          "title": "総合聴解問題: Meetings and Briefings",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "総合聴解（そうごうちょうかい）問題 plays a longer exchange: a short meeting, a briefing from a manager, a phone call between companies. Questions ask **what was decided**, **who will do what**, or **what the listener should do next**. Several things are mentioned and then changed or cancelled, so the first plan you hear is often not the final one." },
            { "type": "h", "text": "Take notes in three columns" },
            { "type": "table", "headers": ["誰が (who)", "何を (what)", "いつまでに (by when)"], "rows": [
              ["田中", "資料修正", "水曜"],
              ["鈴木", "会議室予約 → 取り消し", "—"],
              ["自分", "先方へ連絡", "今日中"]
            ]},
            { "type": "h", "text": "Signal words that change the plan" },
            { "type": "ul", "items": [
              "やっぱり / やはり: 'after all', the speaker reverses an earlier idea.",
              "それより / それよりも: 'rather than that', a better option is coming.",
              "とりあえず: 'for now', a temporary step, not the final decision.",
              "じゃあ、そういうことで: the decision is final; what was said just before is the answer."
            ]},
            { "type": "scenario", "situation": "[Listening script] 課長：来週の研修、会場は本社の会議室でいいかな。\n林：本社だと参加者が入りきらないと思います。30人ですから。\n課長：そうか。じゃあ、駅前の貸会議室にしよう。林さん、予約をお願い。\n林：はい。案内メールはどうしますか。\n課長：それは場所が決まってから、私が送るよ。", "question": "What will 林 do first?", "answer": "Book the rental meeting room near the station. The 本社 room was rejected (too small for 30), and the 課長 will send the invitation email after the venue is fixed. An answer like 'send the guide email' gives Hayashi the 課長's task." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Read the question before the audio if the screen shows it. Questions asking 'what will the woman do first' need the **first** action of **that** person, not the most important action in the meeting." }
          ],
          "keyTerms": [
            { "term": "総合聴解（そうごうちょうかい）", "def": "Integrated listening: longer conversations with one or more questions." },
            { "term": "やっぱり／やはり", "def": "After all; often marks a reversal of an earlier plan." },
            { "term": "とりあえず", "def": "For the time being; a provisional step." },
            { "term": "担当（たんとう）", "def": "The person in charge of a task." },
            { "term": "貸会議室（かしかいぎしつ）", "def": "A rented meeting room outside the office." }
          ],
          "examTips": [
            "The final decision usually comes after a signal word such as やっぱり or じゃあ.",
            "Check whose action the question asks about; distractors give another speaker's task.",
            "Note deadlines with the person: 'Tanaka-Wed' is enough."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "1.3.2",
          "skill": "Catch numbers, dates, times and schedule changes in speech on one hearing.",
          "title": "Numbers, Dates and Schedule Changes",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "Business listening is full of figures: prices, quantities, times, dates and percentages. The BJT often states one number, then **changes** it (前倒し = move earlier, 延期 = postpone, 変更 = change). Listening for the change word is as important as hearing the number." },
            { "type": "table", "headers": ["Word", "Reading", "Meaning", "Example"], "rows": [
              ["前倒し", "まえだおし", "Bring forward", "納期を1週間前倒しする"],
              ["延期", "えんき", "Postpone", "会議を来週に延期する"],
              ["繰り上げる", "くりあげる", "Move earlier", "開始を30分繰り上げる"],
              ["繰り下げる", "くりさげる", "Move later", "締め切りを1日繰り下げる"],
              ["中止", "ちゅうし", "Cancel", "雨天のため中止"],
              ["割", "わり", "Ten percent", "2割引 = 20% off"]
            ]},
            { "type": "h", "text": "Number pitfalls" },
            { "type": "ul", "items": [
              "**万（まん）** = 10,000: 150万円 is 1.5 million yen. Convert carefully.",
              "**〜日（か）** dates: 4日（よっか）, 8日（ようか）, 20日（はつか） are easy to mishear.",
              "**午前／午後** and 24-hour times: 15時 = 3 p.m.",
              "**翌週（よくしゅう）** = the following week; **再来週（さらいしゅう）** = the week after next."
            ]},
            { "type": "scenario", "situation": "[Listening script] 取引先：先日ご依頼の部品ですが、20日（はつか）納品の予定でしたよね。\n担当：はい。\n取引先：実は工場の都合で、3日ほど遅れそうなんです。\n担当：そうですか…。それでは23日ですね。", "question": "When will the parts be delivered?", "answer": "On the 23rd. The original date was the 20th, and the supplier delays it by about three days. The trap option is the 20th, the first date heard." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Write the first number, then an arrow when a change word appears: 20 → +3 → 23. Many wrong options are the original value or a miscalculation such as 17." }
          ],
          "keyTerms": [
            { "term": "前倒し（まえだおし）", "def": "Moving a schedule earlier." },
            { "term": "延期（えんき）", "def": "Postponement." },
            { "term": "納品（のうひん）", "def": "Delivery of goods." },
            { "term": "割（わり）", "def": "Unit of ten percent; 3割 = 30%." },
            { "term": "翌週（よくしゅう）", "def": "The following week." },
            { "term": "再来週（さらいしゅう）", "def": "The week after next." }
          ],
          "examTips": [
            "The first number you hear is often the distractor.",
            "Learn 割 and 万 by heart; percentages and yen amounts appear in many items.",
            "Mind irregular date readings (4日, 8日, 20日)."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q01", "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "A job advertisement asks for \"BJT J1 or higher\". A candidate's score report shows 545 points. What does this mean?",
      "options": ["The candidate has J2 and does not meet the requirement", "The candidate has J1 and meets the requirement", "The candidate has J1+ and exceeds the requirement", "The BJT has no levels, so the report cannot be compared"],
      "answer": [1],
      "explanation": "J1 covers 530–599 points, so 545 meets a J1 requirement. J2 ends at 529, which is the tempting answer if you misremember the bands, and J1+ starts at 600."
    },
    {
      "id": "d1-q02", "skill": "1.1.1", "type": "multi", "difficulty": "medium",
      "question": "Which TWO statements about the BJT CBT format are correct? (Select two.)",
      "options": ["It has three parts: 聴解, 聴読解 and 読解", "It has a separate written essay section", "Results are reported as a score from 0 to 800 with a level", "Candidates must pass each part separately", "It is always taken on paper in a large hall"],
      "answer": [0, 2],
      "explanation": "The BJT has three parts (listening, listening-reading, reading) and reports one score from 0 to 800 with a level from J5 to J1+. There is no essay, no per-part pass mark, and the current format is computer-based at test centres, not paper."
    },
    {
      "id": "d1-q03", "skill": "1.1.2", "type": "single", "difficulty": "easy",
      "question": "[Listening script] (Picture: It is 6 p.m. A junior employee is putting on a coat while the section manager is still working.)\nWhat should the junior employee say?",
      "options": ["お疲れさまでした。", "ご苦労さまでした。", "お先に失礼します。", "お邪魔しました。"],
      "answer": [2],
      "explanation": "The person leaving first says 「お先に失礼します」. 「お疲れさまでした」 is what the manager would say back to someone leaving, so it is the tempting mix-up; 「ご苦労さま」 is used top-down, and 「お邪魔しました」 is for leaving someone's home."
    },
    {
      "id": "d1-q04", "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "[Listening script] (Picture: A client calls and asks for 鈴木部長, who is the listener's own boss and is in a meeting.)\nWhich reply fits the scene?",
      "options": ["鈴木部長は今、会議に出ていらっしゃいます。", "申し訳ございません。鈴木はただいま会議中でございます。", "鈴木さんは会議中なので、また電話してください。", "部長は会議中ですが、どうしますか。"],
      "answer": [1],
      "explanation": "To an outsider you refer to your own boss by surname only and use humble or neutral forms: 「鈴木はただいま会議中でございます」. The first option is tempting because it sounds very polite, but it gives 尊敬語 (いらっしゃいます) and the title 部長 to your own side, which breaks the ウチ/ソト rule."
    },
    {
      "id": "d1-q05", "skill": "1.2.1", "type": "single", "difficulty": "easy",
      "question": "[Listening script] 先輩：この会議室、ちょっと暗くない？\nWhich reply is the most natural?",
      "options": ["はい、暗いです。", "電気をつけましょうか。", "会議室は3階にあります。", "いいえ、会議はまだです。"],
      "answer": [1],
      "explanation": "The remark is a hint that the room should be brighter, so offering to turn on the light completes it. 「はい、暗いです」 only agrees and leaves the problem; the other two echo words (会議室, 会議) without answering."
    },
    {
      "id": "d1-q06", "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "[Listening script] 部長：悪いけど、明日の朝までにこの報告書に目を通しておいてもらえるかな。\nWhich reply is best?",
      "options": ["はい、もう目を通しました。", "いいえ、悪くないです。", "承知しました。明日の朝までに拝見しておきます。", "報告書は明日の朝できます。"],
      "answer": [2],
      "explanation": "The 部長 asks the listener to read the report by tomorrow morning; 「承知しました。明日の朝までに拝見しておきます」 accepts it with humble 拝見. 「もう目を通しました」 answers in the past tense and does not fit a request about the future; 「悪くないです」 misreads the cushion phrase 悪いけど."
    },
    {
      "id": "d1-q07", "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "[Listening script] 営業：来週、新しいシステムのデモをさせていただけないでしょうか。\n顧客：そうですねえ…。来週はちょっと立て込んでいまして…。\nWhat does the customer mean?",
      "options": ["Next week is fine for the demo", "Next week is difficult because they are busy", "They want the demo moved to today", "They have already bought the system"],
      "answer": [1],
      "explanation": "立て込んでいる means very busy, and ちょっと with a trailing sentence signals a soft refusal: next week does not work. Reading the polite tone as agreement (the first option) is the classic trap."
    },
    {
      "id": "d1-q08", "skill": "1.2.2", "type": "multi", "difficulty": "hard",
      "question": "A client says each of the following after hearing a proposal. Which TWO most likely signal that the client is NOT ready to accept? (Select two.)",
      "options": ["ぜひ進めてください。", "社に持ち帰って検討させていただきます。", "条件面がちょっと…。", "では、この内容で契約しましょう。", "すぐに発注書をお送りします。"],
      "answer": [1, 2],
      "explanation": "「持ち帰って検討」 means no decision today, and 「条件面がちょっと…」 is an indirect objection to the terms. The other three are clear acceptances (please proceed, let's sign, I'll send the purchase order)."
    },
    {
      "id": "d1-q09", "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "[Listening script] 課長：新商品の説明会、資料は森さんにお願いしようと思ってたんだけど…。\n森：すみません、来週は出張が入っていまして。\n課長：そうか。じゃあ、資料は小川さんに頼もう。森さんは出張から戻ったら、アンケートの集計をお願い。\nWho will prepare the materials?",
      "options": ["森さん", "課長", "小川さん", "森さんと小川さん"],
      "answer": [2],
      "explanation": "The 課長 first planned to ask 森, but 森 has a business trip, so the materials go to 小川 (じゃあ marks the new decision). 森 will tally the survey after returning; choosing 森 means stopping at the first plan you heard."
    },
    {
      "id": "d1-q10", "skill": "1.3.1", "type": "single", "difficulty": "hard",
      "question": "[Listening script] 部長：取引先への訪問、木曜にしようか。\n中村：木曜は先方が休みだそうです。金曜の午後はいかがでしょうか。\n部長：金曜の午後は役員会なんだよ。やっぱり来週の月曜の朝にしよう。中村さん、先方に連絡しておいて。\nWhat will 中村 do?",
      "options": ["Contact the client to arrange a visit on Monday morning", "Contact the client to arrange a visit on Friday afternoon", "Attend the board meeting on Friday", "Visit the client alone on Thursday"],
      "answer": [0],
      "explanation": "Thursday fails (client closed), Friday afternoon fails (board meeting), and やっぱり introduces the final choice: Monday morning, with 中村 asked to contact the client. Friday afternoon is the tempting option because 中村 proposed it."
    },
    {
      "id": "d1-q11", "skill": "1.3.2", "type": "single", "difficulty": "medium",
      "question": "[Listening script] 担当：ご注文の500個ですが、在庫が足りず、まず300個を今週お送りして、残りは来週になります。\nHow many units will arrive next week?",
      "options": ["500", "300", "800", "200"],
      "answer": [3],
      "explanation": "Of 500 units, 300 ship this week, so the remaining 200 come next week. 300 is the number actually spoken and is the trap; 500 is the total order."
    },
    {
      "id": "d1-q12", "skill": "1.3.2", "type": "multi", "difficulty": "hard",
      "question": "[Listening script] 課長：プロジェクトの締め切り、15日だったけど、先方の要望で1週間前倒しになったよ。それと、中間報告も3日繰り上げて5日にしてほしいそうだ。\nWhich TWO statements are correct? (Select two.)",
      "options": ["The final deadline is now the 8th", "The final deadline is now the 22nd", "The interim report was originally due on the 8th", "The interim report is now due on the 2nd", "Nothing changed"],
      "answer": [0, 2],
      "explanation": "前倒し by one week moves the 15th to the 8th, and moving the interim report three days earlier to the 5th means it was originally the 8th. The 22nd treats 前倒し as a delay, and the 2nd subtracts three days from the new date instead of reading it as the new date."
    }
  ]
};
