/* JLPT Original N1 · Domain 4: Listening (聴解).
   All dialogues and talks are invented for this course and played by the browser's Japanese voice. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "Listening (聴解)",
  "weight": 30,
  "summary": "The N1 listening section lasts 55 minutes and has five question types: task-based comprehension (課題理解), point comprehension (ポイント理解), gist (概要理解), quick response (即時応答) and integrated comprehension (統合理解). The audio is natural-speed Japanese with contractions, indirect expressions and business keigo, and you hear each item only once. This domain explains how each type is built, what to listen for, the spoken forms that cause trouble, and the language of meetings, client calls and lectures. Every dialogue has a play button and a script you can open after listening.",
  "objectives": [
    "Decide what a speaker will do first in a task-based item, filtering out tasks already done or cancelled.",
    "Catch the reason or feeling asked for in point comprehension, ignoring tempting details.",
    "Grasp a speaker's main point in a monologue without a printed question (概要理解).",
    "Respond appropriately to a single line in quick response, including keigo and indirect speech.",
    "Combine information from a long conversation and options to answer integrated questions.",
    "Understand contractions, casual speech and indirect refusals of natural spoken Japanese."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "Task, point and gist questions",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Answer task-based comprehension items (課題理解): decide what the speaker must do next.",
          "title": "Task-based comprehension: what happens next",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "In 課題理解 you hear a situation and a question **before** the conversation, then a dialogue in which someone is told or decides what to do. The question is usually 「男の人はこのあとまず何をしなければなりませんか」. The trap: the dialogue mentions several tasks, but some are **already done**, some are **cancelled** and some come **later**. Only one is 'first'."
            },
            {
              "type": "listen",
              "title": "At Sakura Systems: preparing for a client visit",
              "lines": [
                {
                  "who": "田中",
                  "ja": "リナさん、明日のみどり商事さんとの打ち合わせなんだけど、準備はどう？"
                },
                {
                  "who": "リナ",
                  "ja": "はい、資料はもう印刷してあります。あと、会議室の予約がまだなので、これからしようと思っていたんですが。"
                },
                {
                  "who": "田中",
                  "ja": "あ、会議室は先方の希望で、オンラインに変わったんだ。だから予約はいらないよ。"
                },
                {
                  "who": "リナ",
                  "ja": "そうでしたか。じゃあ、印刷した資料は…。"
                },
                {
                  "who": "田中",
                  "ja": "データで送ればいいね。ただ、送る前に、三ページ目の数字が古いままだから、そこを直しておいて。送るのはそれからでいいから。"
                },
                {
                  "who": "リナ",
                  "ja": "分かりました。すぐやります。"
                }
              ],
              "en": "Rina has printed the materials; the meeting room is no longer needed (the meeting is online). She must first fix the old figures on page 3, then send the data. Answer: correct page 3."
            },
            {
              "type": "ex",
              "ja": "会議室は先方の希望で、オンラインに変わったんだ。",
              "en": "At the client's request, the meeting has changed to online.",
              "note": "A cancelled task: booking the room."
            },
            {
              "type": "ex",
              "ja": "送る前に、三ページ目の数字を直しておいて。",
              "en": "Before you send it, fix the figures on page 3.",
              "note": "〜前に / 〜てから / それから: order words decide 'first'."
            },
            {
              "type": "ex",
              "ja": "資料はもう印刷してあります。",
              "en": "I have already printed the materials.",
              "note": "〜てある / もう〜た = done already: not the answer."
            },
            {
              "type": "listen",
              "title": "At the share house: before the trip to Kyoto",
              "lines": [
                {
                  "who": "マイ",
                  "ja": "原さん、週末京都に行くんですけど、留守の間、何かしておくことありますか。"
                },
                {
                  "who": "原",
                  "ja": "そうだね、ごみの日が土曜だから、金曜の夜に出しといてくれる？ああ、でも、燃えるごみは今朝私が出したから、いいや。"
                },
                {
                  "who": "マイ",
                  "ja": "じゃあ、資源ごみだけですね。"
                },
                {
                  "who": "原",
                  "ja": "資源ごみは来週だよ。それより、ベランダの植木。水やりを誰かに頼んでおいてくれると助かるな。"
                },
                {
                  "who": "マイ",
                  "ja": "分かりました。リナに頼んでみます。"
                }
              ],
              "en": "Garbage is no longer needed (already taken out / next week). Mai's task: ask someone (Rina) to water the plants."
            },
            {
              "type": "table",
              "headers": [
                "Signal",
                "Meaning for the answer"
              ],
              "rows": [
                [
                  "もう〜た／〜てある／〜ておいた",
                  "already done → not the answer"
                ],
                [
                  "〜なくていい／いらない／いいや",
                  "cancelled → not the answer"
                ],
                [
                  "まず／先に／〜前に",
                  "first → strong candidate"
                ],
                [
                  "〜てから／それから／あとで",
                  "later → not first"
                ],
                [
                  "それより",
                  "the speaker changes priority → listen carefully"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Look at the four options (printed in the test) while the situation is read. During the dialogue, cross out each option as it becomes 'done', 'cancelled' or 'later'. The last option standing is usually the answer."
            },
            {
              "type": "scenario",
              "situation": "Options: 1 会議室を予約する 2 資料を印刷する 3 三ページ目を直す 4 資料をメールで送る (first dialogue).",
              "question": "Which does Rina do first?",
              "answer": "3. Printing is done, booking is cancelled, and sending comes after the correction (送るのはそれからでいい)."
            }
          ],
          "keyTerms": [
            {
              "term": "課題理解{かだいりかい}",
              "def": "task-based comprehension: what to do next"
            },
            {
              "term": "先方{せんぽう}",
              "def": "the other party, the client"
            },
            {
              "term": "〜ておく／〜とく",
              "def": "do in advance — 出しといて = 出しておいて"
            },
            {
              "term": "〜なくていい",
              "def": "don't have to — 予約しなくていい"
            },
            {
              "term": "それから",
              "def": "after that — 送るのはそれから"
            },
            {
              "term": "打{う}ち合{あ}わせ",
              "def": "a (work) meeting"
            }
          ],
          "examTips": [
            "Cross out tasks that are done, cancelled or later.",
            "Order words (まず, 〜前に, 〜てから) decide what comes first."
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
          "id": "4.1.2",
          "skill": "Answer point comprehension items (ポイント理解): catch the reason, feeling or key point asked for.",
          "title": "Point comprehension: reasons and feelings",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "In ポイント理解 you hear the question first, then get about 20 seconds to read the options, then the dialogue. The question asks for one point: **why** someone did something, what they are **worried** about, what they **most** want. Speakers usually mention several reasons, and the one asked for often comes after **一番**, **何より**, **実は** or a correction like **〜というより**."
            },
            {
              "type": "listen",
              "title": "Why Kimura changed her design",
              "lines": [
                {
                  "who": "リナ",
                  "ja": "木村さん、アプリのトップ画面、デザインを変えたんですね。色が明るくなって、いいと思います。"
                },
                {
                  "who": "木村",
                  "ja": "ありがとう。色も変えたけど、実は一番の理由はボタンの位置なの。"
                },
                {
                  "who": "リナ",
                  "ja": "ボタンですか。"
                },
                {
                  "who": "木村",
                  "ja": "うん、使ってくれてる高齢のお客さんから、予約ボタンが小さくて押しにくいって声が多くてね。色はそのついでに調整した感じ。"
                },
                {
                  "who": "リナ",
                  "ja": "なるほど。使う人の声だったんですね。"
                }
              ],
              "en": "Question: why did Kimura change the design? Main reason: elderly users found the booking button small and hard to press; the colour change was incidental."
            },
            {
              "type": "ex",
              "ja": "色も変えたけど、実は一番の理由はボタンの位置なの。",
              "en": "I changed the colour too, but actually the main reason is the button's position.",
              "note": "実は + 一番の理由: the answer follows."
            },
            {
              "type": "ex",
              "ja": "色はそのついでに調整した感じ。",
              "en": "I adjusted the colours while I was at it.",
              "note": "ついでに = incidentally: a secondary point."
            },
            {
              "type": "listen",
              "title": "Mai talks about choosing a seminar",
              "lines": [
                {
                  "who": "リナ",
                  "ja": "ゼミ、結局どこにしたの？"
                },
                {
                  "who": "マイ",
                  "ja": "都市計画のゼミ。先生が有名だからって思われがちなんだけど、そういうわけじゃなくて。"
                },
                {
                  "who": "リナ",
                  "ja": "じゃあ、なんで？"
                },
                {
                  "who": "マイ",
                  "ja": "現地調査が多いんだって。教室で聞くより、実際の町を歩いて考えたいんだよね。まあ、友達が多いのも少しはあるけど。"
                }
              ],
              "en": "Question: why did Mai choose the seminar? Not because the professor is famous; mainly because there is a lot of fieldwork (walking real towns)."
            },
            {
              "type": "ex",
              "ja": "先生が有名だからって思われがちなんだけど、そういうわけじゃなくて。",
              "en": "People tend to think it's because the professor is famous, but that's not it.",
              "note": "〜わけじゃなくて rejects a tempting option."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "The rejected reason",
              "text": "Test writers put the reason the speaker denies (先生が有名だから) among the options. Listen for そういうわけじゃなくて, 〜というより, 〜もあるけど: what follows or precedes them tells you which reason is real and which is secondary."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Use the 20 seconds to read the options and note how they differ (reason A, B, C, D). Then listen only for those differences instead of trying to remember everything."
            },
            {
              "type": "scenario",
              "situation": "Options for the seminar dialogue: 1 先生が有名だから 2 友達が多いから 3 現地調査が多いから 4 教室の授業が好きだから.",
              "question": "Which is right?",
              "answer": "3. 1 is explicitly denied, 2 is only a small factor (少しはある), and 4 is the opposite of what she wants."
            }
          ],
          "keyTerms": [
            {
              "term": "ポイント理解{りかい}",
              "def": "point comprehension: a reason, feeling or key fact"
            },
            {
              "term": "実{じつ}は",
              "def": "actually (the real point follows)"
            },
            {
              "term": "一番{いちばん}の理由{りゆう}",
              "def": "the main reason"
            },
            {
              "term": "ついでに",
              "def": "while at it, incidentally"
            },
            {
              "term": "〜がち",
              "def": "tend to — 思われがち"
            },
            {
              "term": "そういうわけじゃなくて",
              "def": "that's not the reason (rejects an idea)"
            }
          ],
          "examTips": [
            "Read the options in the 20-second pause and note their differences.",
            "Reasons the speaker denies or calls minor are distractors."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "4.1.3",
          "skill": "Answer gist items (概要理解): grasp a speaker's main point or attitude from a monologue or dialogue.",
          "title": "Gist: the speaker's main point",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "In 概要理解 **nothing is printed**: you hear the situation, the talk (often a monologue on the radio, in a class or at a meeting), and then the question and four spoken options. The question asks for the **theme** (何について話していますか) or the speaker's **main point / attitude** (話の内容は何ですか, どう考えていますか). Take short notes in Japanese or English while listening."
            },
            {
              "type": "listen",
              "title": "A radio talk on morning routines",
              "lines": [
                {
                  "who": "話し手",
                  "ja": "朝の時間を有効に使おうと、早起きを勧める本がたくさん出ています。確かに、静かな朝は集中しやすい。でも、夜型の人が無理に早起きしても、日中に眠くなるだけということもあります。大事なのは、何時に起きるかより、自分が一番頭の働く時間を知って、そこに大切な仕事を置くことではないでしょうか。"
                }
              ],
              "en": "Main point: rather than when you get up, what matters is knowing your own best hours and putting important work there."
            },
            {
              "type": "ex",
              "ja": "確かに、静かな朝は集中しやすい。でも、",
              "en": "Admittedly, quiet mornings make it easier to concentrate. But…",
              "note": "確かに〜でも = concession; the point comes after でも."
            },
            {
              "type": "ex",
              "ja": "大事なのは、何時に起きるかより、自分が一番頭の働く時間を知ることではないでしょうか。",
              "en": "What matters, I think, is not what time you get up but knowing when your mind works best."
            },
            {
              "type": "listen",
              "title": "A manager's talk at a morning meeting",
              "lines": [
                {
                  "who": "部長",
                  "ja": "先月、お客様からのお問い合わせが三割増えました。新機能が注目されている証拠で、うれしいことです。ただ、返信までの時間が長くなっているという声も届いています。そこで今月から、よくある質問をまとめたページを作り、担当者の負担を減らしたいと思います。皆さんの協力をお願いします。"
                }
              ],
              "en": "Main point: to reduce response time and staff burden, they will make an FAQ page this month."
            },
            {
              "type": "ex",
              "ja": "そこで今月から、よくある質問をまとめたページを作りたいと思います。",
              "en": "So from this month, I would like to create a page that gathers frequently asked questions.",
              "note": "そこで introduces the action that answers the problem."
            },
            {
              "type": "table",
              "headers": [
                "Note-taking line",
                "What to write"
              ],
              "rows": [
                [
                  "Topic",
                  "早起き / 問い合わせ増"
                ],
                [
                  "Concession",
                  "確かに朝は集中しやすい / うれしいこと"
                ],
                [
                  "Turn",
                  "でも / ただ"
                ],
                [
                  "Point",
                  "自分の時間を知る / FAQページで負担減"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Gist answers are general. An option that repeats one striking detail (三割増えた) is usually wrong; the right option summarises the whole talk, especially what follows でも, ただ, そこで or 大事なのは."
            },
            {
              "type": "scenario",
              "situation": "Spoken options for the radio talk: 1 早起きの良さ 2 夜型の人の悩み 3 自分に合った時間の使い方 4 朝の静かさ.",
              "question": "Which is the theme?",
              "answer": "3. The speaker concedes the merit of mornings but argues for using your own best hours. 1 and 4 are the concession; 2 is a supporting detail."
            }
          ],
          "keyTerms": [
            {
              "term": "概要理解{がいようりかい}",
              "def": "gist comprehension: theme or main point"
            },
            {
              "term": "夜型{よるがた}",
              "def": "night owl (opposite: 朝型)"
            },
            {
              "term": "有効{ゆうこう}に",
              "def": "effectively — 時間を有効に使う"
            },
            {
              "term": "そこで",
              "def": "so, therefore (introduces an action)"
            },
            {
              "term": "大事{だいじ}なのは〜",
              "def": "what matters is … (main point marker)"
            },
            {
              "term": "負担{ふたん}",
              "def": "burden — 負担を減らす"
            }
          ],
          "examTips": [
            "Nothing is printed: take short notes on topic, turn and point.",
            "The answer summarises the whole talk, not one detail."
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
      "id": "4.2",
      "title": "Quick response and integrated listening",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Choose the right reply to a single line in quick response (即時応答), including keigo, irony and indirect meaning.",
          "title": "Quick response: reading the intention behind one line",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "即時応答 is the largest group of listening questions at N1. You hear **one short line** and **three spoken replies**, with no printed text, and choose the natural reply. N1 lines are rarely literal: 「よくそんなこと言えるね」 is criticism, not praise; 「お先に失礼します」 needs 「お疲れさまでした」. The key is the **intention** of the line: a request, a complaint, an apology, irony, an offer."
            },
            {
              "type": "listen",
              "title": "Five quick-response lines with the best replies",
              "lines": [
                {
                  "who": "A",
                  "ja": "あれ、まだ残ってたの？てっきりもう帰ったかと思った。"
                },
                {
                  "who": "B",
                  "ja": "ええ、明日の資料がなかなか終わらなくて。"
                },
                {
                  "who": "A",
                  "ja": "このデザイン、木村さんにしては珍しく地味だね。"
                },
                {
                  "who": "B",
                  "ja": "今回はお客様の希望で、あえて落ち着いた色にしたそうですよ。"
                },
                {
                  "who": "A",
                  "ja": "せっかくだから、もう一杯いかがですか。"
                },
                {
                  "who": "B",
                  "ja": "ありがとうございます。では、お言葉に甘えて。"
                },
                {
                  "who": "A",
                  "ja": "それ、言ってくれればよかったのに。"
                },
                {
                  "who": "B",
                  "ja": "すみません、お忙しそうだったので、つい。"
                },
                {
                  "who": "A",
                  "ja": "この件は、私の一存では決めかねます。"
                },
                {
                  "who": "B",
                  "ja": "では、ご検討のうえ、改めてご連絡いただけますか。"
                }
              ],
              "en": "1 surprise that B is still here → explain why; 2 'unusually plain for Kimura' → give the reason; 3 an offer → accept politely; 4 mild complaint → apologise with a reason; 5 'I can't decide alone' → ask them to reply after considering."
            },
            {
              "type": "ex",
              "ja": "てっきりもう帰ったかと思った。",
              "en": "I was sure you had already gone home.",
              "note": "てっきり〜と思った = I wrongly assumed."
            },
            {
              "type": "ex",
              "ja": "私の一存では決めかねます。",
              "en": "I cannot decide this on my own authority.",
              "note": "〜かねる = cannot (politely); a soft refusal."
            },
            {
              "type": "ex",
              "ja": "では、お言葉に甘えて。",
              "en": "Then I'll gladly accept your kind offer."
            },
            {
              "type": "ex",
              "ja": "言ってくれればよかったのに。",
              "en": "You should have told me.",
              "note": "〜ばよかったのに = mild complaint or regret; reply with an apology."
            },
            {
              "type": "listen",
              "title": "Casual quick responses at the share house",
              "lines": [
                {
                  "who": "マイ",
                  "ja": "え、もう食べちゃったの？みんなで食べようって言ったじゃん。"
                },
                {
                  "who": "リナ",
                  "ja": "ごめん、おなかすいてて、つい。"
                },
                {
                  "who": "原",
                  "ja": "悪いけど、明日の朝、ちょっと早めに出てもらえる？"
                },
                {
                  "who": "リナ",
                  "ja": "いいですよ。何時ごろがいいですか。"
                },
                {
                  "who": "マイ",
                  "ja": "このケーキ、手作りにしてはよくできてるでしょ。"
                },
                {
                  "who": "リナ",
                  "ja": "うん、お店のかと思った。"
                }
              ],
              "en": "1 complaint (you ate already?) → apology; 2 request (leave a bit early tomorrow) → agree and ask the time; 3 pride (good for home-made) → praise."
            },
            {
              "type": "table",
              "headers": [
                "Line pattern",
                "Real intention",
                "Natural reply type"
              ],
              "rows": [
                [
                  "〜ばよかったのに",
                  "complaint",
                  "apology + reason"
                ],
                [
                  "〜かねます／〜しかねます",
                  "polite refusal",
                  "accept, propose next step"
                ],
                [
                  "てっきり〜と思った",
                  "surprise",
                  "explain"
                ],
                [
                  "〜にしては",
                  "contrast with expectation",
                  "give the reason"
                ],
                [
                  "よく〜ね／〜とはね",
                  "often irony",
                  "apology or defence"
                ],
                [
                  "〜てもらえると助かるんだけど",
                  "request",
                  "agree / say when"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Echo traps",
              "text": "Wrong replies often repeat a word from the line (地味 → 「地味な服が好きです」). A reply that sounds similar but does not answer the intention is the most common distractor."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Decide the intention in one word (complaint, offer, refusal) during the line, then judge each reply against that word. Do not wait for all three replies before thinking; mark your best guess as you go."
            },
            {
              "type": "scenario",
              "situation": "Line: 「この資料、もう少し早く出してもらえると助かるんだけどな。」 Replies: 1 はい、助かりました。 2 すみません、次からは前日までにお出しします。 3 いえ、早くはありません。",
              "question": "Which reply fits?",
              "answer": "2. The line is a polite complaint/request; the natural reply apologises and promises. 1 echoes 助かる with the wrong meaning; 3 contradicts the speaker rudely."
            }
          ],
          "keyTerms": [
            {
              "term": "即時応答{そくじおうとう}",
              "def": "quick response: choose the natural reply"
            },
            {
              "term": "てっきり",
              "def": "surely (but wrongly) — てっきり休みだと思った"
            },
            {
              "term": "〜かねる",
              "def": "cannot (polite) — お答えしかねます"
            },
            {
              "term": "一存{いちぞん}",
              "def": "one's own discretion — 私の一存では"
            },
            {
              "term": "お言葉に甘{あま}えて",
              "def": "accepting a kind offer"
            },
            {
              "term": "〜にしては",
              "def": "considering, for — 新人にしては上手だ"
            },
            {
              "term": "〜ばよかったのに",
              "def": "should have (complaint)"
            }
          ],
          "examTips": [
            "Name the intention of the line in one word, then judge replies.",
            "Replies that echo a word from the line are often traps."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "Agency for Cultural Affairs: 敬語の指針 (Guidelines on keigo, PDF)",
              "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf"
            }
          ]
        },
        {
          "id": "4.2.2",
          "skill": "Answer integrated listening items (統合理解): combine information from a long talk or a three-person conversation.",
          "title": "Integrated listening: comparing options while you listen",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "統合理解 is the last part. In the first item, three people discuss options and reach a decision; nothing is printed and you answer one spoken question. In the second item, you hear a description of **several options** (e.g. four courses or four products), then two people discuss them, and you answer **two questions**, one for each person, using printed option names. **Take notes in a grid** as you listen."
            },
            {
              "type": "listen",
              "title": "Choosing a team-building activity (three people)",
              "lines": [
                {
                  "who": "田中",
                  "ja": "来月のチームの親睦会、どうしようか。候補は、料理教室、ボウリング、京都への日帰り旅行、それから社内でのバーベキュー。"
                },
                {
                  "who": "木村",
                  "ja": "日帰り旅行は楽しそうだけど、移動に時間がかかるし、費用も一番高いですよね。"
                },
                {
                  "who": "リナ",
                  "ja": "バーベキューは準備や片付けが大変そうです。料理教室なら、みんなで協力できていいと思います。"
                },
                {
                  "who": "木村",
                  "ja": "でも、料理教室は定員が八人までだって。うちは十人いるから…。"
                },
                {
                  "who": "田中",
                  "ja": "それは困るね。じゃあ、全員参加できて、費用もかからないのにしよう。"
                }
              ],
              "en": "Travel: long and expensive. BBQ: lots of preparation. Cooking class: max 8 (they are 10). Decision: bowling (everyone can join, low cost)."
            },
            {
              "type": "ex",
              "ja": "料理教室は定員が八人までだって。",
              "en": "They say the cooking class takes eight people at most.",
              "note": "〜だって = I hear (reported speech)."
            },
            {
              "type": "ex",
              "ja": "全員参加できて、費用もかからないのにしよう。",
              "en": "Let's choose one that everyone can join and that doesn't cost much.",
              "note": "The decision is stated as criteria: match them to the remaining option."
            },
            {
              "type": "listen",
              "title": "Four online courses, then a couple discusses",
              "lines": [
                {
                  "who": "案内",
                  "ja": "市の生涯学習センターでは、四つのオンライン講座を開いています。一つ目は、プログラミング入門。週二回、夜の講座です。二つ目は、写真の撮り方。週末の午前に実際に町を歩きます。三つ目は、日本の歴史。録画を好きな時間に見られます。四つ目は、ビジネス英語。平日の昼休みに三十分ずつ行います。"
                },
                {
                  "who": "男",
                  "ja": "僕は平日の夜は残業が多いから、決まった時間のは難しいな。好きな時間に見られるのがいい。"
                },
                {
                  "who": "女",
                  "ja": "私は外に出て、体を動かしながら学べるのがいいな。週末なら時間もあるし。"
                }
              ],
              "en": "Man: cannot do fixed weekday evenings → the history course (recorded). Woman: wants to go outside on weekends → the photography course."
            },
            {
              "type": "ex",
              "ja": "決まった時間のは難しいな。好きな時間に見られるのがいい。",
              "en": "Fixed times are hard for me. I'd like one I can watch whenever I want."
            },
            {
              "type": "table",
              "headers": [
                "Course",
                "When",
                "Feature",
                "Who fits"
              ],
              "rows": [
                [
                  "1 プログラミング入門",
                  "weekday nights ×2",
                  "fixed time",
                  "—"
                ],
                [
                  "2 写真の撮り方",
                  "weekend mornings",
                  "walk the town",
                  "Woman"
                ],
                [
                  "3 日本の歴史",
                  "any time",
                  "recorded",
                  "Man"
                ],
                [
                  "4 ビジネス英語",
                  "weekday lunch",
                  "30 minutes",
                  "—"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Draw a quick grid with one row per option as the first speaker describes them. Write only key features (time, place, price). When each person speaks, tick the conditions they mention; the option meeting all of them is the answer."
            },
            {
              "type": "scenario",
              "situation": "In the three-person dialogue, an option says 「料理教室」.",
              "question": "Why is it wrong even though Rina liked it?",
              "answer": "Kimura points out its capacity is 8 and the team has 10; Tanaka then sets the criterion 'everyone can join'. Bowling is the only option not ruled out."
            }
          ],
          "keyTerms": [
            {
              "term": "統合理解{とうごうりかい}",
              "def": "integrated comprehension (listening)"
            },
            {
              "term": "親睦会{しんぼくかい}",
              "def": "social gathering to build friendship"
            },
            {
              "term": "定員{ていいん}",
              "def": "capacity, limit on numbers"
            },
            {
              "term": "〜だって",
              "def": "I hear that (casual reported speech)"
            },
            {
              "term": "候補{こうほ}",
              "def": "candidate, option"
            },
            {
              "term": "生涯学習{しょうがいがくしゅう}",
              "def": "lifelong learning"
            }
          ],
          "examTips": [
            "Make a grid of options and features during the description.",
            "Decisions are often stated as criteria, not names."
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
      "id": "4.3",
      "title": "Real spoken Japanese: casual speech, business and lectures",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Understand contractions, casual forms and fillers of natural spoken Japanese.",
          "title": "Spoken forms: contractions and casual speech",
          "minutes": 16,
          "content": [
            {
              "type": "p",
              "text": "N1 audio is natural-speed conversation, so written forms are shortened: 〜ておく becomes **〜とく**, 〜てしまう becomes **〜ちゃう**, 〜と言っていた becomes **〜って**. Fillers (**えっと, まあ, なんか**) and sentence-final particles (**〜じゃん, 〜っけ, 〜わけ？**) carry meaning too. If you only know the written forms, you will miss the answer even when you know every word."
            },
            {
              "type": "table",
              "headers": [
                "Spoken",
                "Full form",
                "Meaning"
              ],
              "rows": [
                [
                  "やっとく",
                  "やっておく",
                  "do in advance"
                ],
                [
                  "忘れちゃった",
                  "忘れてしまった",
                  "forgot (regret)"
                ],
                [
                  "行かなきゃ／行かなくちゃ",
                  "行かなければならない",
                  "must go"
                ],
                [
                  "来るって",
                  "来ると言っていた",
                  "said they'll come"
                ],
                [
                  "何だっけ",
                  "何だったか",
                  "what was it again"
                ],
                [
                  "言ったじゃん",
                  "言ったじゃないか",
                  "I told you, didn't I"
                ],
                [
                  "見てる",
                  "見ている",
                  "is watching"
                ],
                [
                  "そんなこと言ったって",
                  "そんなことを言っても",
                  "even if you say that"
                ]
              ]
            },
            {
              "type": "listen",
              "title": "Mai and Rina in the kitchen",
              "lines": [
                {
                  "who": "マイ",
                  "ja": "ねえ、原さん、今夜遅くなるって。夕飯、先に食べちゃっていいって言ってたよ。"
                },
                {
                  "who": "リナ",
                  "ja": "そっか。じゃあ、原さんの分、取っとこうか。"
                },
                {
                  "who": "マイ",
                  "ja": "うん。あ、そういえば、明日のごみ当番、誰だっけ。"
                },
                {
                  "who": "リナ",
                  "ja": "マイじゃん。先週代わってあげたでしょ。"
                },
                {
                  "who": "マイ",
                  "ja": "あ、そうだった。忘れるとこだった。"
                }
              ],
              "en": "Hara will be late and said they can eat first; they will save some food for Hara; tomorrow's garbage duty is Mai's (Rina swapped last week)."
            },
            {
              "type": "ex",
              "ja": "今夜遅くなるって。先に食べちゃっていいって言ってたよ。",
              "en": "He says he'll be late tonight. He said it's fine if we eat first."
            },
            {
              "type": "ex",
              "ja": "原さんの分、取っとこうか。",
              "en": "Shall we save Hara's share?",
              "note": "取っとこう = 取っておこう."
            },
            {
              "type": "ex",
              "ja": "明日のごみ当番、誰だっけ。",
              "en": "Whose turn is it to take out the garbage tomorrow, again?"
            },
            {
              "type": "listen",
              "title": "Two colleagues after a meeting",
              "lines": [
                {
                  "who": "男",
                  "ja": "さっきの会議、なんか結論出たような出てないような感じだったね。"
                },
                {
                  "who": "女",
                  "ja": "まあね。部長、やるとは言ってないけど、だめとも言ってないし。"
                },
                {
                  "who": "男",
                  "ja": "じゃあ、とりあえず進めといていいってことかな。"
                },
                {
                  "who": "女",
                  "ja": "うーん、それはちょっと…。確認してからのほうが無難じゃない？"
                }
              ],
              "en": "The meeting was vague; the woman suggests confirming with the manager before going ahead (無難 = safe)."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "「それはちょっと…」 and 「うーん」 signal disagreement or refusal, even without a negative verb. In point and task questions, these hesitations often reverse what the other person just proposed."
            },
            {
              "type": "scenario",
              "situation": "In the second dialogue, the question is 「女の人はこのあとどうすればいいと言っていますか」.",
              "question": "What is the answer?",
              "answer": "Check with the manager before proceeding. The man's idea (とりあえず進めといていい) is rejected by 「それはちょっと…」 and replaced by 確認してからのほうが無難."
            }
          ],
          "keyTerms": [
            {
              "term": "〜ちゃう",
              "def": "= 〜てしまう — 食べちゃった"
            },
            {
              "term": "〜とく",
              "def": "= 〜ておく — 予約しとく"
            },
            {
              "term": "〜って",
              "def": "= 〜と言っていた / 〜という"
            },
            {
              "term": "〜っけ",
              "def": "what was it again? — いつだっけ"
            },
            {
              "term": "〜じゃん",
              "def": "isn't it / I told you — 言ったじゃん"
            },
            {
              "term": "それはちょっと…",
              "def": "soft refusal / disagreement"
            },
            {
              "term": "無難{ぶなん}",
              "def": "safe, without risk — 無難な選択"
            }
          ],
          "examTips": [
            "Convert contractions to full forms in your head while listening.",
            "Hesitations like それはちょっと… usually mean 'no'."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "4.3.2",
          "skill": "Follow business conversations: meetings, client calls, indirect refusals and keigo.",
          "title": "Business listening: meetings, client calls and soft refusals",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "At N1 many dialogues happen at work: meetings, phone calls with clients, a boss giving instructions. Japanese business speech avoids a direct 'no'. Refusals sound like **「検討させていただきます」**, **「少々難しいかと…」**, **「前向きに考えたいのですが」**. Keigo also tells you **who is speaking to whom**, which helps with 'who will do it' questions."
            },
            {
              "type": "listen",
              "title": "A client call",
              "lines": [
                {
                  "who": "リナ",
                  "ja": "お世話になっております。さくらシステムズのリナでございます。佐藤様はいらっしゃいますか。"
                },
                {
                  "who": "佐藤",
                  "ja": "はい、佐藤です。いつもありがとうございます。"
                },
                {
                  "who": "リナ",
                  "ja": "先日ご提案した追加機能の件ですが、ご検討いただけましたでしょうか。"
                },
                {
                  "who": "佐藤",
                  "ja": "ええ、社内でも話し合ったんですが、内容はとてもいいと思います。ただ、今年度の予算ではちょっと厳しいというのが正直なところでして…。"
                },
                {
                  "who": "リナ",
                  "ja": "さようでございますか。では、来年度に向けて、改めてご提案させていただいてもよろしいでしょうか。"
                },
                {
                  "who": "佐藤",
                  "ja": "ええ、ぜひお願いします。"
                }
              ],
              "en": "The client likes the proposal but cannot afford it this year (a soft refusal). Rina offers to propose again for next fiscal year, and the client agrees."
            },
            {
              "type": "ex",
              "ja": "今年度の予算ではちょっと厳しいというのが正直なところでして…。",
              "en": "To be honest, it's rather difficult with this year's budget…",
              "note": "A soft 'no' for now: ちょっと厳しい."
            },
            {
              "type": "ex",
              "ja": "来年度に向けて、改めてご提案させていただいてもよろしいでしょうか。",
              "en": "Would it be all right if we made the proposal again for next fiscal year?"
            },
            {
              "type": "ex",
              "ja": "前向きに検討させていただきます。",
              "en": "We will consider it positively.",
              "note": "Often polite language for 'not now'; listen to what follows."
            },
            {
              "type": "listen",
              "title": "A short team meeting",
              "lines": [
                {
                  "who": "田中",
                  "ja": "テストの日程ですが、リリースが一週間早まったので、来週中に終わらせる必要があります。"
                },
                {
                  "who": "木村",
                  "ja": "画面の修正はあと二日で終わりますが、その後のテストまで私一人では難しいかと…。"
                },
                {
                  "who": "田中",
                  "ja": "そうですね。じゃあ、テストはリナさんにお願いしてもいいですか。"
                },
                {
                  "who": "リナ",
                  "ja": "はい、承知しました。木村さんの修正が終わり次第、始めます。"
                }
              ],
              "en": "Release moved up a week. Kimura finishes the screen fixes in two days; Rina will do the testing once the fixes are done."
            },
            {
              "type": "table",
              "headers": [
                "Soft expression",
                "Real meaning"
              ],
              "rows": [
                [
                  "検討させていただきます",
                  "probably no / not decided"
                ],
                [
                  "少々難しいかと…",
                  "no"
                ],
                [
                  "〜というのが正直なところでして",
                  "the honest situation is (negative)"
                ],
                [
                  "考えておきます",
                  "polite no"
                ],
                [
                  "承知しました／かしこまりました",
                  "yes, understood"
                ],
                [
                  "〜次第",
                  "as soon as (business)"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "When a question asks whether the client accepted, listen for what comes after ただ／ですが: that is the real answer. Positive words before it (内容はとてもいい) are politeness, not agreement."
            },
            {
              "type": "scenario",
              "situation": "Question on the meeting: 「テストはいつ、誰が始めますか」.",
              "question": "Answer?",
              "answer": "Rina, as soon as Kimura's screen fixes are done (in about two days). Kimura said she could not do the testing alone (難しいかと…), so Tanaka gave it to Rina."
            }
          ],
          "keyTerms": [
            {
              "term": "検討{けんとう}させていただきます",
              "def": "we will consider it (often a soft no)"
            },
            {
              "term": "〜かと…",
              "def": "trailing soft opinion — 難しいかと…"
            },
            {
              "term": "さようでございますか",
              "def": "is that so (very polite)"
            },
            {
              "term": "承知{しょうち}しました",
              "def": "understood, certainly"
            },
            {
              "term": "今年度{こんねんど}",
              "def": "this fiscal year"
            },
            {
              "term": "〜次第{しだい}",
              "def": "as soon as — 終わり次第始めます"
            },
            {
              "term": "早{はや}まる",
              "def": "to be moved earlier — 予定が早まる"
            }
          ],
          "examTips": [
            "After ただ / ですが comes the real answer in business talk.",
            "Keigo tells you who is the client and who is the staff."
          ],
          "sources": [
            {
              "title": "Agency for Cultural Affairs: 敬語の指針 (Guidelines on keigo, PDF)",
              "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "4.3.3",
          "skill": "Follow lectures, news and broadcasts using signposting words and structure.",
          "title": "Lectures and broadcasts: following the structure",
          "minutes": 16,
          "content": [
            {
              "type": "p",
              "text": "Gist and integrated items often use **lecture-style** speech: a university class, a news report, a museum guide. These talks are organised, and speakers announce the structure: **まず／次に／最後に**, **ここで問題になるのは**, **言い換えれば**, **つまり**. Following these signposts lets you predict where the main point will come."
            },
            {
              "type": "listen",
              "title": "A lecture on festivals and local communities",
              "lines": [
                {
                  "who": "講師",
                  "ja": "今日は、地域の祭りが果たす役割について考えます。まず、祭りは観光客を呼ぶ行事として注目されがちです。しかし、ここで問題になるのは、祭りを支える担い手が減っていることです。準備には何か月もかかり、その多くは住民のボランティアに頼っています。言い換えれば、祭りが続くかどうかは、観光客の数ではなく、地域の人間関係にかかっているのです。"
                }
              ],
              "en": "Main point: whether a festival survives depends not on tourist numbers but on local relationships (the people who support it)."
            },
            {
              "type": "ex",
              "ja": "ここで問題になるのは、祭りを支える担い手が減っていることです。",
              "en": "The issue here is that the number of people who support festivals is falling.",
              "note": "ここで問題になるのは = the key problem follows."
            },
            {
              "type": "ex",
              "ja": "言い換えれば、祭りが続くかどうかは、地域の人間関係にかかっているのです。",
              "en": "In other words, whether a festival continues depends on relationships in the community."
            },
            {
              "type": "listen",
              "title": "A local news report",
              "lines": [
                {
                  "who": "アナウンサー",
                  "ja": "次のニュースです。さくら市は、来年四月から、市内の主な道路に自転車専用レーンを設けると発表しました。市によりますと、ここ五年で自転車の事故が二割増えており、歩行者との接触を減らすことが目的です。工事は今年の秋から始まる予定です。"
                }
              ],
              "en": "Sakura City will introduce bike lanes on main roads from April next year, because bicycle accidents rose 20% in five years; the aim is fewer collisions with pedestrians. Work starts this autumn."
            },
            {
              "type": "ex",
              "ja": "市によりますと、ここ五年で自転車の事故が二割増えております。",
              "en": "According to the city, bicycle accidents have increased by 20% over the last five years.",
              "note": "〜によりますと = according to (news style)."
            },
            {
              "type": "table",
              "headers": [
                "Signpost",
                "What follows"
              ],
              "rows": [
                [
                  "まず／次に／最後に",
                  "parts of the talk in order"
                ],
                [
                  "ここで問題になるのは",
                  "the key problem"
                ],
                [
                  "言い換えれば／つまり",
                  "the main point restated"
                ],
                [
                  "〜によりますと",
                  "the source of information (news)"
                ],
                [
                  "〜が目的です",
                  "the purpose: often asked"
                ],
                [
                  "〜予定です",
                  "the schedule: start dates are often asked"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "In news items, separate three times: when it was announced, when it starts (来年四月), and when preparation starts (今年の秋). Questions like 「いつから自転車レーンが使えますか」 test exactly this difference."
            },
            {
              "type": "scenario",
              "situation": "Spoken question on the lecture: 「講師は、祭りが続くために何が大切だと言っていますか」.",
              "question": "Answer?",
              "answer": "地域の人間関係 (the relationships among local people who support it). The lecturer contrasts it with tourist numbers using 〜ではなく after 言い換えれば."
            }
          ],
          "keyTerms": [
            {
              "term": "担{にな}い手{て}",
              "def": "the people who carry something on, bearers"
            },
            {
              "term": "言{い}い換{か}えれば",
              "def": "in other words"
            },
            {
              "term": "〜にかかっている",
              "def": "depends on — 成功は準備にかかっている"
            },
            {
              "term": "〜によりますと",
              "def": "according to (news)"
            },
            {
              "term": "設{もう}ける",
              "def": "to set up, establish — レーンを設ける"
            },
            {
              "term": "果{は}たす",
              "def": "to fulfil (a role) — 役割を果たす"
            }
          ],
          "examTips": [
            "Signposts predict where the main point comes.",
            "In news, separate announcement, start and preparation dates."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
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
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "会社で女の人と男の人が話しています。男の人はこのあとまず何をしなければなりませんか。"
        },
        {
          "who": "女",
          "ja": "山田さん、来週の研修の件、会場の予約は済んだ？"
        },
        {
          "who": "男",
          "ja": "はい、昨日済ませました。あとは参加者に案内のメールを送るだけです。"
        },
        {
          "who": "女",
          "ja": "あ、その前に、講師の先生に資料の締め切りを確認してくれる？案内に資料のことも書きたいから。"
        },
        {
          "who": "男",
          "ja": "分かりました。すぐ連絡します。"
        }
      ],
      "question": "男の人はこのあとまず何をしなければなりませんか。",
      "options": [
        "会場を予約する",
        "参加者にメールを送る",
        "講師に締め切りを確認する",
        "研修の資料を作る"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: the venue was booked yesterday (済ませました). He was going to email participants, but the woman says その前に, check the deadline for materials with the lecturer. So first: contact the lecturer. Sending the email comes after; making the materials is the lecturer's job."
    },
    {
      "id": "d4-q2",
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "シェアハウスで女の学生と管理人が話しています。女の学生はこのあと何をしますか。"
        },
        {
          "who": "女",
          "ja": "原さん、来月から友達が一週間泊まりに来たいって言ってるんですけど、大丈夫ですか。"
        },
        {
          "who": "原",
          "ja": "一週間ね。三日以内なら届けだけでいいんだけど、それを超えるなら、ほかの住人の了解が必要なんだ。"
        },
        {
          "who": "女",
          "ja": "じゃあ、みんなに聞いてみます。"
        },
        {
          "who": "原",
          "ja": "うん。それで全員がいいって言ったら、この用紙に名前と日にちを書いて出してね。"
        }
      ],
      "question": "女の学生はこのあと何をしますか。",
      "options": [
        "用紙に友達の名前を書いて出す",
        "原さんに届けを出す",
        "友達に三日以内にするよう頼む",
        "ほかの住人に了解を取る"
      ],
      "answer": [
        3
      ],
      "explanation": "Script: stays over three days need the other residents' agreement; only after everyone agrees does she submit the form (それで全員がいいって言ったら). So her next step is asking the residents. The form is the later step, and a simple notice only applies to stays of three days or less."
    },
    {
      "id": "d4-q3",
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "男の人と女の人が話しています。女の人はどうして引っ越すことにしましたか。"
        },
        {
          "who": "男",
          "ja": "引っ越すんだって？今のところ、駅から近くて便利だったのに。"
        },
        {
          "who": "女",
          "ja": "うん、便利だったんだけどね。在宅勤務が増えて、仕事用の部屋がどうしても欲しくなって。家賃は少し上がるけど、仕方ないかな。"
        },
        {
          "who": "男",
          "ja": "そうか。今は在宅の人、多いもんね。"
        }
      ],
      "question": "女の人はどうして引っ越すことにしましたか。",
      "options": [
        "駅から遠かったから",
        "家賃が高かったから",
        "仕事用の部屋が欲しいから",
        "会社に近い所に住みたいから"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: she works from home more and really wants a room for work. The current place was close to the station (so option 1 is the opposite), and rent will actually go up (仕方ない), so cost is not the reason."
    },
    {
      "id": "d4-q4",
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "男の人と女の人が新しいアプリについて話しています。男の人が一番心配しているのは何ですか。"
        },
        {
          "who": "女",
          "ja": "新しい家計簿アプリ、来月公開だね。デザインもいいし、評判になりそう。"
        },
        {
          "who": "男",
          "ja": "うん。機能は自信があるんだ。ただ、銀行の口座とつなぐ機能があるでしょう。個人情報の扱いについて、利用者にちゃんと説明できているかどうかが、正直一番気になってて。"
        },
        {
          "who": "女",
          "ja": "確かに、そこは大事だよね。"
        }
      ],
      "question": "男の人が一番心配しているのは何ですか。",
      "options": [
        "アプリのデザインが評判にならないこと",
        "機能が十分ではないこと",
        "公開日に間に合わないこと",
        "個人情報について説明が足りないこと"
      ],
      "answer": [
        3
      ],
      "explanation": "Script: he is confident about the features (自信がある); what worries him most (一番気になってて) is whether users get a proper explanation of how personal data is handled. The design is praised by the woman, not a worry."
    },
    {
      "id": "d4-q5",
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "会社で取引先の人と男の人が電話で話しています。取引先の人は、提案についてどう答えましたか。"
        },
        {
          "who": "男",
          "ja": "先日の新しい料金プランのご提案ですが、いかがでしょうか。"
        },
        {
          "who": "女",
          "ja": "はい、内容は大変魅力的だと思っております。ただ、今の契約がまだ半年残っておりまして、その間は変更が難しいかと…。"
        },
        {
          "who": "男",
          "ja": "さようでございますか。では、契約の更新時期に改めてご相談させてください。"
        }
      ],
      "question": "取引先の人は、提案についてどう答えましたか。",
      "options": [
        "今は変更できない",
        "すぐにプランを変更したい",
        "料金が高すぎる",
        "内容に魅力を感じない"
      ],
      "answer": [
        0
      ],
      "explanation": "Script: the client finds the content attractive (so 4 is wrong), but with six months left on the contract, a change is 難しいかと… — a soft 'no' for now. Price is never mentioned."
    },
    {
      "id": "d4-q6",
      "skill": "4.1.3",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "ラジオで男の人が話しています。"
        },
        {
          "who": "男",
          "ja": "最近、何でもスマートフォンで調べられるようになりました。知りたいことがすぐ分かるのは便利です。でも、すぐに答えが見つかると、自分で考える前に調べてしまう癖がつきます。分からないことがあったら、まず五分だけ自分で考えてみる。それだけで、記憶への残り方がずいぶん違うのです。"
        },
        {
          "who": "ナレーター",
          "ja": "男の人が最も言いたいことは何ですか。"
        }
      ],
      "question": "男の人が最も言いたいことは何ですか。",
      "options": [
        "スマートフォンは使わないほうがいい",
        "調べる前に少し自分で考えることが大切だ",
        "何でもすぐに調べる習慣をつけるべきだ",
        "記憶力を高めるには毎日五分の練習が必要だ"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: phones are convenient (でも) but make us look things up before thinking; try thinking for five minutes first. The point: think a little before searching. Option 1 is too strong; option 4 misreads 五分 as daily memory training."
    },
    {
      "id": "d4-q7",
      "skill": "4.3.3",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "大学の授業で先生が話しています。"
        },
        {
          "who": "先生",
          "ja": "古い町並みを守る、と聞くと、建物をそのまま残すことを思い浮かべるでしょう。もちろんそれも大事です。しかし、人が住まなくなった町並みは、いくら外見を保っても、やがて傷んでいきます。言い換えれば、町並みを守るとは、そこで暮らし続ける人の生活を守ることなのです。"
        },
        {
          "who": "ナレーター",
          "ja": "先生は、町並みを守るとはどういうことだと言っていますか。"
        }
      ],
      "question": "先生は、町並みを守るとはどういうことだと言っていますか。",
      "options": [
        "建物の外見を元の通りに直すこと",
        "観光客が来やすいように整備すること",
        "そこに住む人の暮らしを守ること",
        "古い建物を新しく建て替えること"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: after 言い換えれば, the lecturer says protecting a townscape means protecting the lives of the people who keep living there. Keeping buildings as they are is the concession (もちろんそれも大事), not the main point."
    },
    {
      "id": "d4-q8",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "easy",
      "audio": [
        {
          "who": "女",
          "ja": "お先に失礼します。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "お疲れさまでした。",
        "いただきます。",
        "お待たせしました。",
        "どういたしまして。"
      ],
      "answer": [
        0
      ],
      "explanation": "Script: 「お先に失礼します」 is said when leaving work before others; the set reply is 「お疲れさまでした」. The other phrases belong to meals, keeping someone waiting and replying to thanks."
    },
    {
      "id": "d4-q9",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "男",
          "ja": "あれ、てっきり今日は休みだと思ってたよ。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "はい、休みでよかったです。",
        "午後から急な打ち合わせが入りまして。",
        "いえ、思っていません。",
        "じゃあ、明日休みます。"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: 'Oh, I was sure you were off today.' The speaker is surprised; the natural reply explains why you came in: an urgent meeting was scheduled. Option 1 accepts the wrong assumption, and option 3 answers 思う literally."
    },
    {
      "id": "d4-q10",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "女",
          "ja": "この企画書、部長に出す前に一度目を通してもらえると助かるんだけど。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "ええ、部長に出しておきました。",
        "目が疲れているので、助かります。",
        "いいですよ。今日中に見ておきます。",
        "部長が目を通してくれるそうです。"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: a request to look over a proposal before it goes to the manager. The natural reply agrees and says when. Option 2 echoes 目 and 助かる with no sense; option 1 claims to have submitted it, which was not asked."
    },
    {
      "id": "d4-q11",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "男",
          "ja": "新人にしては、ずいぶん落ち着いて説明できてたね。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "ありがとうございます。実はかなり緊張していました。",
        "はい、まだ新人ではありません。",
        "すみません、もっと落ち着きます。",
        "新人のころは大変でしたね。"
      ],
      "answer": [
        0
      ],
      "explanation": "Script: 'For a newcomer, you explained very calmly.' 〜にしては here is praise, so thanking is natural. Option 3 treats it as criticism, and option 2 contradicts a fact."
    },
    {
      "id": "d4-q12",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "女",
          "ja": "申し訳ございませんが、そのご要望にはお応えしかねます。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "では、よろしくお願いします。応えていただけて安心しました。",
        "そうですか。では、ほかに方法がないか教えていただけますか。",
        "いえ、お応えしなくてもかまいません。",
        "かしこまりました。すぐにお応えします。"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: 「お応えしかねます」 is a polite refusal (cannot meet the request). A natural reply accepts and asks for alternatives. Option 1 misunderstands it as acceptance, and option 3 reverses the roles."
    },
    {
      "id": "d4-q13",
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "会社で三人が、新しいパソコンについて話しています。"
        },
        {
          "who": "男1",
          "ja": "チームのパソコンを買い替えるんだけど、候補は四つ。A は一番安いけど重い。B は軽くて電池が長持ち、ただ値段は高め。C は画面が大きいけど持ち運びには向かない。D は軽いけど電池が短い。"
        },
        {
          "who": "女",
          "ja": "うちは客先に行くことが多いから、重いのと画面が大きいのはやめたほうがいいと思う。"
        },
        {
          "who": "男2",
          "ja": "外で一日使うことも多いし、電池が持たないと困るよね。予算はなんとかなるでしょう。"
        },
        {
          "who": "男1",
          "ja": "じゃあ、それにしよう。"
        },
        {
          "who": "ナレーター",
          "ja": "どのパソコンを買うことにしましたか。"
        }
      ],
      "question": "どのパソコンを買うことにしましたか。",
      "options": [
        "A",
        "B",
        "C",
        "D"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: they visit clients often, so heavy (A) and large-screen (C) are out; they use it outside all day, so short battery (D) is out; budget can be managed, so B (light, long battery, pricier) is chosen."
    },
    {
      "id": "d4-q14",
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "ラジオで、美術館の案内を聞いて、夫婦が話しています。"
        },
        {
          "who": "案内",
          "ja": "市立美術館では、四つの特別企画を行っています。一つ目は、子ども向けの絵画教室で、土曜の午後です。二つ目は、学芸員による解説ツアーで、平日の午前十一時から。三つ目は、夜間開館で、金曜日は夜八時まで開いています。四つ目は、写真撮影が自由な展示室で、毎日見られます。"
        },
        {
          "who": "夫",
          "ja": "僕は平日は仕事だから、仕事帰りに寄れるのがいいな。"
        },
        {
          "who": "妻",
          "ja": "私はせっかくなら、作品について詳しい話を聞きながら回りたい。平日も休みが取れるし。"
        },
        {
          "who": "ナレーター",
          "ja": "質問は二つです。一つ目の質問。夫はどの企画に行きますか。"
        }
      ],
      "question": "夫はどの企画に行きますか。",
      "options": [
        "子ども向けの絵画教室",
        "学芸員による解説ツアー",
        "写真撮影が自由な展示室",
        "金曜日の夜間開館"
      ],
      "answer": [
        3
      ],
      "explanation": "Script: the husband works on weekdays and wants to stop by on his way home from work, which only the Friday late opening (until 8 pm) allows. The wife's choice would be the curator's tour (detailed explanations, weekday morning)."
    },
    {
      "id": "d4-q15",
      "skill": "4.3.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "次の話し言葉と、その元の形の組み合わせとして正しいものを二つ選んでください。",
      "options": [
        "やっとく ＝ やっておく",
        "忘れちゃった ＝ 忘れてしまった",
        "来るって ＝ 来ないで",
        "何だっけ ＝ 何でもいい",
        "行かなきゃ ＝ 行ってもいい"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "〜とく is the contraction of 〜ておく and 〜ちゃう of 〜てしまう. 来るって = 来ると言っていた (said they'll come), 何だっけ = 何だったか (what was it again), and 行かなきゃ = 行かなければならない (must go)."
    }
  ]
};
