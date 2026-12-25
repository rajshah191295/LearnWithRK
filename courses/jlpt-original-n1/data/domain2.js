/* JLPT Original N1 · Domain 2: Grammar (文法).
   Every explanation, example sentence and question is original Learn With RK writing (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Grammar (文法)",
  "weight": 20,
  "summary": "N1 grammar is mostly the grammar of formal writing and speeches: patterns such as 〜をもって, 〜ならでは, 〜んばかりに and 〜たりとも that rarely appear in conversation but fill editorials, notices and ceremonies. The test has three grammar question types: choosing the right form (文法形式の判断), building a sentence and finding the word in the ★ slot (文の組み立て), and choosing forms that fit a whole text (文章の文法). This domain groups the patterns by meaning, shows how each one attaches, and contrasts it with the patterns it is confused with, then teaches strategies for sentence building and text grammar.",
  "objectives": [
    "Recognise and use N1 patterns of time, limit, evaluation, appearance, condition and inevitability.",
    "Attach each pattern to the right form (dictionary form, ない-form, noun, volitional…).",
    "Separate look-alike patterns by nuance: 〜が早いか / 〜や否や / 〜なり, 〜ならでは / 〜ならいざしらず.",
    "Order four fragments correctly and find the ★ word quickly.",
    "Choose connectives and sentence endings that fit the logic of a whole passage.",
    "Use and understand formal business keigo found in N1 texts and dialogues."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Formal written patterns: time, evaluation and emphasis",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Use N1 patterns of immediate sequence and starting or ending points (〜が早いか, 〜や否や, 〜なり, 〜を皮切りに, 〜を限りに, 〜をもって).",
          "title": "Time patterns: the moment something happens, start and end points",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "N1 has several ways to say 'as soon as', and the test asks you to tell them apart. **〜が早いか** and **〜や否や** are written-style and describe someone else's action happening immediately; **〜なり** describes a person doing something unexpected right after an action. A second group marks a **starting point** (〜を皮切りに) or an **end point** (〜を限りに, 〜をもって)."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Form",
                "Meaning",
                "Watch out"
              ],
              "rows": [
                [
                  "〜が早いか",
                  "V-dict / V-た + が早いか",
                  "the instant …, (next action)",
                  "Written. The second part is a fact, never a request or will."
                ],
                [
                  "〜や否や",
                  "V-dict + や否や",
                  "no sooner had … than",
                  "Very formal; also 〜や alone."
                ],
                [
                  "〜なり",
                  "V-dict + なり",
                  "right after … (surprising action)",
                  "Same subject in both parts; not for yourself."
                ],
                [
                  "〜そばから",
                  "V-dict / V-た + そばから",
                  "no sooner … than (again and again)",
                  "Repeated, usually frustrating."
                ],
                [
                  "〜を皮切りに",
                  "N + を皮切りに",
                  "starting with …, (then many more)",
                  "Something that spreads or continues."
                ],
                [
                  "〜を限りに",
                  "N (time) + を限りに",
                  "as of … (and never again)",
                  "Ends a habit or service: 今日を限りに."
                ],
                [
                  "〜をもって",
                  "N + をもって",
                  "as of (time); by means of",
                  "Formal notices: 本日をもって終了いたします."
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "ベルが鳴るが早いか、生徒たちは教室を飛び出していった。",
              "en": "The instant the bell rang, the students rushed out of the classroom."
            },
            {
              "type": "ex",
              "ja": "新製品が発売されるや否や、問い合わせの電話が殺到{さっとう}した。",
              "en": "No sooner was the new product released than the phones were flooded with enquiries."
            },
            {
              "type": "ex",
              "ja": "部長は会議室に入ってくるなり、資料を机にたたきつけた。",
              "en": "The moment he walked into the meeting room, the department head slammed the papers on the desk."
            },
            {
              "type": "ex",
              "ja": "片付けるそばから、子どもがおもちゃを散らかしていく。",
              "en": "No sooner do I tidy up than the children scatter their toys again."
            },
            {
              "type": "ex",
              "ja": "東京公演を皮切りに、全国二十都市でツアーが行われる。",
              "en": "Starting with the Tokyo show, the tour will visit twenty cities across the country."
            },
            {
              "type": "ex",
              "ja": "当店は、本日をもちまして閉店いたします。長年のご愛顧{あいこ}、誠にありがとうございました。",
              "en": "This shop will close as of today. Thank you very much for your patronage over the years.",
              "note": "をもちまして = the polite form of をもって in announcements."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Do not use for yourself",
              "text": "〜なり and 〜が早いか describe what someone was seen doing. ×私は家に帰るなり寝るつもりだ is wrong: they cannot take intention, requests or the future. Use 〜たらすぐ instead."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "If the second clause contains a request, an invitation or a plan (〜てください, 〜つもりだ), all the 'as soon as' patterns of N1 are wrong; look for 〜次第 (N2) or 〜たらすぐ."
            },
            {
              "type": "scenario",
              "situation": "A notice at the share house reads: 「ゴミ置き場の利用時間は、今月末（　　）変更となります。」",
              "question": "Which fits: をもって・を皮切りに・や否や・なり?",
              "answer": "をもって. It marks the point in time at which the change takes effect, in notice style. を皮切りに needs a series that starts there; や否や and なり need a verb."
            }
          ],
          "keyTerms": [
            {
              "term": "〜が早いか",
              "def": "the instant … — 席に着くが早いか、食べ始めた"
            },
            {
              "term": "〜や否{いな}や",
              "def": "no sooner … than — 発表されるや否や売り切れた"
            },
            {
              "term": "〜なり",
              "def": "right after (unexpected act) — 顔を見るなり泣き出した"
            },
            {
              "term": "〜そばから",
              "def": "no sooner … than (repeatedly) — 覚えるそばから忘れる"
            },
            {
              "term": "〜を皮切{かわき}りに",
              "def": "starting with — 大阪を皮切りに全国へ"
            },
            {
              "term": "〜を限{かぎ}りに",
              "def": "as of … (ending) — 今日を限りにタバコをやめる"
            },
            {
              "term": "〜をもって",
              "def": "as of; by means of — 本日をもって終了"
            }
          ],
          "examTips": [
            "N1 'as soon as' patterns cannot end in a request, intention or command.",
            "〜を皮切りに needs a continuing series; 〜を限りに ends something."
          ],
          "sources": [
            {
              "title": "JLPT: N1 level summary",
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
          "skill": "Use N1 patterns of uniqueness, worth and strong feeling (〜ならでは, 〜に足る, 〜に堪えない, 〜にかたくない, 〜を禁じ得ない, 〜てやまない).",
          "title": "Evaluation patterns: uniqueness, worth and strong feeling",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "Essays, reviews and speeches evaluate things: what is **unique** to a place or person (〜ならでは), what is **worth** doing (〜に足る), what is **unbearable** to see or hear (〜に堪えない), what is **easy to imagine** (〜にかたくない), and feelings one **cannot hold back** (〜を禁じ得ない, 〜てやまない). These patterns are fixed phrases with limited partners, which makes them easy points once you know the partners."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Form",
                "Meaning",
                "Usual partners"
              ],
              "rows": [
                [
                  "〜ならでは",
                  "N + ならでは(の)",
                  "only … could; unique to",
                  "京都ならではの風景, プロならではの技"
                ],
                [
                  "〜に足る",
                  "V-dict / N + に足る",
                  "worth …, adequate for",
                  "信頼に足る, 満足するに足る"
                ],
                [
                  "〜に堪えない",
                  "V-dict / N + に堪えない",
                  "too awful to …; deeply (feel)",
                  "見るに堪えない, 感謝に堪えない"
                ],
                [
                  "〜に堪える",
                  "V-dict / N + に堪える",
                  "worth …, can stand",
                  "鑑賞に堪える作品"
                ],
                [
                  "〜にかたくない",
                  "N / V-dict + にかたくない",
                  "not hard to (imagine)",
                  "想像にかたくない, 察するにかたくない"
                ],
                [
                  "〜を禁じ得ない",
                  "N + を禁じ得ない",
                  "cannot help feeling",
                  "怒り／涙／同情を禁じ得ない"
                ],
                [
                  "〜てやまない",
                  "V-て + やまない",
                  "never stop (hoping…)",
                  "願ってやまない, 期待してやまない"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "町家{まちや}の並ぶ細い路地{ろじ}は、京都ならではの景色だ。",
              "en": "Narrow lanes lined with old townhouses are a sight you only find in Kyoto."
            },
            {
              "type": "ex",
              "ja": "彼の報告は具体的なデータに基づいており、信頼に足るものだ。",
              "en": "His report is based on concrete data and is worthy of trust."
            },
            {
              "type": "ex",
              "ja": "ネット上の誹謗中傷{ひぼうちゅうしょう}は、読むに堪えないものばかりだった。",
              "en": "The online abuse was nothing but things too ugly to read."
            },
            {
              "type": "ex",
              "ja": "突然職を失った人々の不安は、想像にかたくない。",
              "en": "It is not hard to imagine the anxiety of people who suddenly lost their jobs."
            },
            {
              "type": "ex",
              "ja": "被災地{ひさいち}の映像を見て、涙を禁じ得なかった。",
              "en": "Watching the footage from the disaster area, I could not hold back my tears."
            },
            {
              "type": "ex",
              "ja": "皆様のますますのご活躍を願ってやみません。",
              "en": "I sincerely wish you all continued success.",
              "note": "A set phrase for the end of speeches and formal letters."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Two meanings of 〜に堪えない",
              "text": "With 見る/聞く/読む it means 'too awful to …' (見るに堪えない). With feeling nouns (感謝, 喜び) it means 'I feel … deeply': 感謝の念に堪えません. Context decides."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "These patterns rarely take a first-person intention. 〜を禁じ得ない and 〜てやまない express the speaker's feeling; 〜にかたくない and 〜に足る express a judgement. Match the pattern to whether the sentence is about feeling or judgement."
            },
            {
              "type": "scenario",
              "situation": "木村さん shows Rina hand-made paper from a small workshop in Kyoto: 「この手触りは、職人の手作業（　　）ですね。」",
              "question": "Which fits: ならでは・に足る・にかたくない・を禁じ得ない?",
              "answer": "ならでは. 〜ならではですね = this is something only a craftsman's handwork can produce; in speech the noun after ならではの is often dropped. The other patterns express worth, imagination or feelings."
            }
          ],
          "keyTerms": [
            {
              "term": "〜ならでは",
              "def": "unique to — 地元ならではの味"
            },
            {
              "term": "〜に足{た}る",
              "def": "worthy of — 尊敬に足る人物"
            },
            {
              "term": "〜に堪{た}えない",
              "def": "too awful to; deeply feel — 聞くに堪えない"
            },
            {
              "term": "〜にかたくない",
              "def": "not hard to — 想像にかたくない"
            },
            {
              "term": "〜を禁{きん}じ得{え}ない",
              "def": "cannot help feeling — 同情を禁じ得ない"
            },
            {
              "term": "〜てやまない",
              "def": "never cease to — 成功を祈ってやまない"
            }
          ],
          "examTips": [
            "Learn the fixed partners: 想像にかたくない, 信頼に足る, 涙を禁じ得ない.",
            "〜ならでは attaches to a noun that is a person, place or group with a special quality."
          ],
          "sources": [
            {
              "title": "JLPT: N1 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            }
          ]
        },
        {
          "id": "2.1.3",
          "skill": "Use N1 patterns of emphasis and minimum (〜たりとも, 〜だに, 〜すら, 〜といえども, 〜にして, 〜からある).",
          "title": "Emphasis patterns: not even one, even for, only at this level",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "Formal Japanese emphasises by naming an extreme case. **〜たりとも** after a minimum unit (一円, 一秒) means 'not even one'; **〜だに** after 想像/夢 means 'not even (imagine)'; **〜といえども** means 'even though it is …'; **〜にして** marks the level at which something finally or only happens; **〜からある** stresses a large amount."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Form",
                "Meaning",
                "Example frame"
              ],
              "rows": [
                [
                  "〜たりとも",
                  "一 + counter + たりとも + negative",
                  "not even one",
                  "一日たりとも休まない"
                ],
                [
                  "〜だに",
                  "想像／夢／考える + だに",
                  "not even (in thought); just …ing",
                  "想像するだに恐ろしい, 夢にだに思わなかった"
                ],
                [
                  "〜すら",
                  "N (+ particle) + すら",
                  "even (extreme example)",
                  "名前すら知らない"
                ],
                [
                  "〜といえども",
                  "N / plain form + といえども",
                  "even though, even if (it is)",
                  "専門家といえども判断は難しい"
                ],
                [
                  "〜にして",
                  "N + にして",
                  "only at (this level); and also",
                  "七十歳にして初めて, 天才にして努力家"
                ],
                [
                  "〜からある",
                  "number + からある (N)",
                  "as much as, no less than",
                  "三十キロからある荷物"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "この試合だけは、一瞬{いっしゅん}たりとも気を抜くことはできない。",
              "en": "In this match above all, we cannot relax our attention for even a moment."
            },
            {
              "type": "ex",
              "ja": "大地震がこの町を襲うなんて、考えるだに恐ろしい。",
              "en": "Just thinking about a major earthquake hitting this town is frightening."
            },
            {
              "type": "ex",
              "ja": "社長といえども、会社の規則を守らなければならない。",
              "en": "Even the company president has to follow the company rules."
            },
            {
              "type": "ex",
              "ja": "祖母は八十歳にして、初めてスマートフォンを手にした。",
              "en": "My grandmother got her first smartphone at the age of eighty."
            },
            {
              "type": "ex",
              "ja": "彼は重さ二十キロからある機材を一人で運んだ。",
              "en": "He carried equipment weighing a good twenty kilos by himself."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "たりとも needs a minimum",
              "text": "〜たりとも follows 一 + counter (一円, 一人, 一日) or a word meaning a tiny amount (一瞬). ×三日たりとも is wrong. The sentence ends in a negative or a prohibition."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "〜といえども is close to 〜でも but formal; it is often followed by a statement of difficulty or duty (〜なければならない, 〜は難しい). In ★ questions, 〜といえども usually comes right after the noun it emphasises."
            },
            {
              "type": "scenario",
              "situation": "The office has a new security rule: 「社外の人に顧客情報を一件（　　）漏らしてはならない。」",
              "question": "Which fits: たりとも・だに・からある・にして?",
              "answer": "たりとも. 一件 is a minimum unit and the sentence ends in a prohibition (漏らしてはならない): not even one record may be leaked."
            }
          ],
          "keyTerms": [
            {
              "term": "〜たりとも",
              "def": "not even one — 一円たりとも無駄にしない"
            },
            {
              "term": "〜だに",
              "def": "not even; just (thinking) — 想像するだに恐ろしい"
            },
            {
              "term": "〜といえども",
              "def": "even though it is — 子どもといえども容赦しない"
            },
            {
              "term": "〜にして",
              "def": "only at (this point) — 三度目にしてようやく成功"
            },
            {
              "term": "〜からある",
              "def": "no less than — 百人からある参加者"
            },
            {
              "term": "〜すら",
              "def": "even — 水すら飲めなかった"
            }
          ],
          "examTips": [
            "〜たりとも = minimum unit + negative.",
            "〜だに combines with very few verbs: 想像する, 考える, 夢にも."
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
      "id": "2.2",
      "title": "Manner, condition and inevitability",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Use N1 patterns of appearance, covering and tendency (〜んばかりに, 〜とばかりに, 〜めく, 〜ずくめ, 〜まみれ, 〜きらいがある).",
          "title": "Appearance patterns: as if, covered in, tends to",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "N1 describes people and things vividly. **〜んばかりに** says something is so intense it almost happens (泣き出さんばかりに); **〜とばかりに** says someone acts as if saying a line ('now's my chance!'). **〜めく** means 'show signs of', **〜ずくめ** 'nothing but (good/black…)', **〜まみれ** 'covered in (dirt, sweat)', and **〜きらいがある** 'has an (unfortunate) tendency'."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Form",
                "Meaning",
                "Nuance"
              ],
              "rows": [
                [
                  "〜んばかりに",
                  "V-ない stem + んばかりに (する→せんばかりに)",
                  "as if about to …",
                  "Almost happens, but does not."
                ],
                [
                  "〜とばかりに",
                  "phrase / N + とばかりに",
                  "as if to say …",
                  "Shown by attitude, not words."
                ],
                [
                  "〜めく",
                  "N + めく／めいた",
                  "show signs of, seem like",
                  "春めく, 皮肉めいた言い方"
                ],
                [
                  "〜ずくめ",
                  "N + ずくめ",
                  "entirely, nothing but",
                  "いいことずくめ, 黒ずくめ"
                ],
                [
                  "〜まみれ",
                  "N + まみれ",
                  "covered all over in (unpleasant)",
                  "泥まみれ, 汗まみれ, 借金まみれ"
                ],
                [
                  "〜きらいがある",
                  "V-dict / Nの + きらいがある",
                  "tends to (a bad habit)",
                  "Critical, used about others."
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "優勝が決まった瞬間、選手たちは飛び上がらんばかりに喜んだ。",
              "en": "The moment the win was confirmed, the players were so happy they almost jumped into the air."
            },
            {
              "type": "ex",
              "ja": "店員の説明が終わると、客は待ってましたとばかりに質問を始めた。",
              "en": "As soon as the shop assistant finished, the customers started asking questions, as if they had been waiting for that moment."
            },
            {
              "type": "ex",
              "ja": "三月に入り、日差しもだいぶ春めいてきた。",
              "en": "Now that it is March, the sunshine has started to feel like spring."
            },
            {
              "type": "ex",
              "ja": "台風のあと、子どもたちは泥まみれになって庭を片付けた。",
              "en": "After the typhoon, the children got covered in mud tidying up the garden."
            },
            {
              "type": "ex",
              "ja": "彼は結論を急ぐきらいがあるので、データを確認してもらったほうがいい。",
              "en": "He tends to jump to conclusions, so it is better to have him check the data."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Form of 〜んばかり",
              "text": "Attach to the ない-stem: 言わんばかり, 泣き出さんばかり; する becomes せんばかり. Before a noun use 〜んばかりの: あふれんばかりの笑顔."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "〜まみれ is for unpleasant liquids or particles and abstract burdens (借金); 〜ずくめ is for the same thing everywhere, often good (ごちそうずくめ). 〜だらけ (N2) is the general 'full of'. Check what the noun is before choosing."
            },
            {
              "type": "scenario",
              "situation": "At a client meeting the client's manager says nothing but keeps looking at his watch while 田中さん speaks.",
              "question": "Complete in N1 style: 先方の部長は「早く終わらせろ」と（　　）、何度も時計を見ていた。",
              "answer": "とばかりに. The manager never said the words; his behaviour said them. 〜んばかりに would need a verb in ない-stem form."
            }
          ],
          "keyTerms": [
            {
              "term": "〜んばかりに",
              "def": "as if about to — 泣かんばかりに頼む"
            },
            {
              "term": "〜とばかりに",
              "def": "as if to say — ここぞとばかりに攻める"
            },
            {
              "term": "〜めく",
              "def": "show signs of — 冗談めいた口調"
            },
            {
              "term": "〜ずくめ",
              "def": "nothing but — 規則ずくめの生活"
            },
            {
              "term": "〜まみれ",
              "def": "covered in — 汗まみれ"
            },
            {
              "term": "〜きらいがある",
              "def": "tends to (bad habit) — 物事を悲観的に考えるきらいがある"
            }
          ],
          "examTips": [
            "〜んばかり uses the ない-stem; 〜とばかり follows a quoted thought.",
            "Choose between まみれ / ずくめ / だらけ by the noun's nature."
          ],
          "sources": [
            {
              "title": "JLPT: N1 level summary",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Use N1 patterns of condition and concession (〜ようが, 〜であれ, 〜ならいざしらず, 〜ないまでも, 〜とあれば, 〜なくして(は)).",
          "title": "Condition and concession patterns",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "Arguments need 'whatever happens', 'if it is for …' and 'without … there is no …'. **〜ようが／〜ようと** means 'no matter …'; **〜であれ** 'whether it is … or'; **〜ならいざしらず** 'if it were … it might be different, but'; **〜ないまでも** 'even if not (fully) …, at least'; **〜とあれば** 'if it is for (a special reason)'; **〜なくして(は)** 'without … (it is impossible)'."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Form",
                "Meaning",
                "Compare"
              ],
              "rows": [
                [
                  "〜ようが／〜ようと",
                  "V-volitional + が／と",
                  "no matter …",
                  "〜ようが〜まいが = whether or not"
                ],
                [
                  "〜であれ",
                  "N + であれ",
                  "whatever / whoever … is",
                  "〜であれ〜であれ = whether A or B"
                ],
                [
                  "〜ならいざしらず",
                  "N + ならいざしらず",
                  "… would be one thing, but",
                  "Contrasts an exception with the real case."
                ],
                [
                  "〜ないまでも",
                  "V-ない + までも",
                  "even if not …, at least",
                  "Second part: 〜べきだ／〜てほしい"
                ],
                [
                  "〜とあれば",
                  "N / plain + とあれば",
                  "if it is (for) …",
                  "Strong motivation: 子どものためとあれば"
                ],
                [
                  "〜なくして(は)",
                  "N + なくして(は)",
                  "without …, (impossible)",
                  "Followed by a negative or ありえない."
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "周りに何と言われようが、自分で決めた道を進むつもりだ。",
              "en": "Whatever people around me say, I intend to follow the path I have chosen."
            },
            {
              "type": "ex",
              "ja": "理由が何であれ、無断欠勤{むだんけっきん}は認められない。",
              "en": "Whatever the reason, absence without notice is not acceptable."
            },
            {
              "type": "ex",
              "ja": "初心者ならいざしらず、経験十年のベテランがこんなミスをするとは。",
              "en": "If he were a beginner it would be one thing, but for a ten-year veteran to make a mistake like this…"
            },
            {
              "type": "ex",
              "ja": "毎日とは言わないまでも、週に一度は運動したほうがいい。",
              "en": "Even if not every day, you should exercise at least once a week."
            },
            {
              "type": "ex",
              "ja": "お客様のご要望とあれば、休日でも対応いたします。",
              "en": "If it is what a customer wants, we will respond even on holidays."
            },
            {
              "type": "ex",
              "ja": "チーム全員の協力なくしては、この計画の成功はありえない。",
              "en": "Without the cooperation of the whole team, this plan cannot succeed."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Volitional form needed",
              "text": "〜ようが uses the volitional form: 言われようが, 雨が降ろうが, 高かろうが (い-adjective), 不便だろうが. A dictionary form here is wrong."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "〜なくして(は) always leads to an impossible or negative result. If the blank sits before ありえない／できない and the noun is something essential (努力, 協力, 理解), 〜なくして is a strong candidate."
            },
            {
              "type": "scenario",
              "situation": "マイ wants Rina to come to her university festival on a weekday. Rina is busy, but Mai says it is for her final performance. Rina: 「マイの最後の舞台（　　）、休みを取ってでも行くよ。」",
              "question": "Which fits: とあれば・であれ・ならいざしらず・なくしては?",
              "answer": "とあれば. 'If it is for your last performance, I will go even if I have to take a day off': a special reason motivating an action."
            }
          ],
          "keyTerms": [
            {
              "term": "〜ようが／〜ようと",
              "def": "no matter — 誰が反対しようが実行する"
            },
            {
              "term": "〜であれ",
              "def": "whatever/whoever — 誰であれ規則は守るべきだ"
            },
            {
              "term": "〜ならいざしらず",
              "def": "would be one thing, but — 子どもならいざしらず"
            },
            {
              "term": "〜ないまでも",
              "def": "even if not, at least — 謝らないまでも説明はすべきだ"
            },
            {
              "term": "〜とあれば",
              "def": "if it is for — 家族のためとあれば"
            },
            {
              "term": "〜なくして(は)",
              "def": "without (impossible) — 努力なくして成功なし"
            }
          ],
          "examTips": [
            "Check the form: volitional for 〜ようが, noun for 〜であれ and 〜なくして.",
            "〜ないまでも is followed by a lower but still expected level: 〜くらいは, 〜べきだ."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "2.2.3",
          "skill": "Use N1 patterns of inevitability, necessity and purpose (〜ずにはおかない, 〜ないではすまない, 〜を余儀なくされる, 〜までもない, 〜には及ばない, 〜べく, 〜べからず).",
          "title": "Inevitability, necessity and formal purpose",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "These patterns state what **must** or **need not** happen. **〜ずにはおかない** says something will inevitably cause a reaction; **〜ないではすまない** says one cannot get away without doing something; **〜を余儀なくされる** says circumstances forced something. **〜までもない** and **〜には及ばない** say something is unnecessary. **〜べく** (in order to) and **〜べからず** (must not) are classical forms found in notices and formal writing."
            },
            {
              "type": "table",
              "headers": [
                "Pattern",
                "Form",
                "Meaning",
                "Note"
              ],
              "rows": [
                [
                  "〜ずにはおかない",
                  "V-ない stem + ずにはおかない",
                  "will surely (cause)",
                  "Subject is a thing or work: 人を感動させずにはおかない"
                ],
                [
                  "〜ないではすまない",
                  "V-ない + ではすまない",
                  "cannot get away without",
                  "Social duty: 謝らないではすまない"
                ],
                [
                  "〜を余儀なくされる",
                  "N + を余儀なくされる",
                  "be forced to",
                  "中止／変更／撤退を余儀なくされる"
                ],
                [
                  "〜までもない",
                  "V-dict + までもない",
                  "no need to (it is obvious)",
                  "言うまでもない"
                ],
                [
                  "〜には及ばない",
                  "V-dict / N + には及ばない",
                  "no need to (do that much)",
                  "Polite: ご心配には及びません"
                ],
                [
                  "〜べく",
                  "V-dict + べく (する→すべく)",
                  "in order to (formal)",
                  "Not with requests."
                ],
                [
                  "〜べからず",
                  "V-dict + べからず",
                  "must not (signs)",
                  "芝生に入るべからず"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "この映画の結末は、観客を涙させずにはおかないだろう。",
              "en": "The ending of this film is bound to move audiences to tears."
            },
            {
              "type": "ex",
              "ja": "大事な資料を失くしたのだから、上司に報告しないではすまない。",
              "en": "Since I lost an important document, I can't get away without reporting it to my boss."
            },
            {
              "type": "ex",
              "ja": "資金不足により、プロジェクトは計画の縮小{しゅくしょう}を余儀なくされた。",
              "en": "Because of a shortage of funds, the project was forced to scale down its plan."
            },
            {
              "type": "ex",
              "ja": "この程度の修正なら、わざわざ会議を開くまでもない。",
              "en": "For a correction this small, there's no need to go to the trouble of holding a meeting."
            },
            {
              "type": "ex",
              "ja": "新しい市場に進出すべく、海外の企業と提携した。",
              "en": "In order to enter a new market, we formed a tie-up with an overseas company."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "〜べく vs 〜ために",
              "text": "〜べく is formal and cannot end in a request or command: ×合格すべく勉強しなさい. Use 〜ために there. Note する → すべく (also するべく)."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "〜を余儀なくされる takes a noun of change (中止, 延期, 撤退, 変更) and the subject is the person or organisation affected. The active form 〜を余儀なくさせる has the cause as subject: 台風が予定の変更を余儀なくさせた."
            },
            {
              "type": "scenario",
              "situation": "Rina worries she must thank the client in person after a small favour. 田中さん: 「メールで十分だよ。わざわざ訪問する（　　）。」",
              "question": "Which fits: には及ばない・ずにはおかない・べからず・を余儀なくされる?",
              "answer": "には及ばない (also までもない). It says visiting is more than necessary. The others express inevitability, prohibition or being forced."
            }
          ],
          "keyTerms": [
            {
              "term": "〜ずにはおかない",
              "def": "will inevitably — 聞く人を驚かせずにはおかない"
            },
            {
              "term": "〜ないではすまない",
              "def": "cannot get away without — 弁償しないではすまない"
            },
            {
              "term": "〜を余儀{よぎ}なくされる",
              "def": "be forced to — 撤退を余儀なくされる"
            },
            {
              "term": "〜までもない",
              "def": "no need to — 言うまでもない"
            },
            {
              "term": "〜には及{およ}ばない",
              "def": "no need to go as far as — お礼には及びません"
            },
            {
              "term": "〜べく",
              "def": "in order to (formal) — 期待に応えるべく努力する"
            },
            {
              "term": "〜べからず",
              "def": "must not (signs) — 立ち入るべからず"
            }
          ],
          "examTips": [
            "〜を余儀なくされる + noun of change; passive subject = the one forced.",
            "〜べく cannot end in a command or request."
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
      "id": "2.3",
      "title": "Sentence building and grammar in a text",
      "lessons": [
        {
          "id": "2.3.1",
          "skill": "Order four fragments and find the ★ word (文の組み立て), including sentences with formal business keigo.",
          "title": "Sentence building (★) and formal keigo",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "In 文の組み立て you get a sentence with four blanks, one marked ★, and four fragments. You must put the fragments in order and choose the one that lands on ★. N1 sentences often contain long noun modifiers and keigo, so a method beats intuition: **pair the fragments that must touch first**, then fix the pairs to what comes before and after the blanks."
            },
            {
              "type": "ol",
              "items": [
                "Find fragments that end in something that needs a partner: a particle (〜を, 〜に), a pattern piece (〜といえども, 〜ならでは), or a modifier (〜の, 〜た).",
                "Make pairs: a noun ending fragment + a fragment starting with a particle, a verb form + a pattern that needs it (V-dict + や否や).",
                "Look at the words right before the first blank and right after the last blank: they decide the first and last fragments.",
                "Read the whole sentence once in order before you choose; check the ★ position again (it is often the 3rd slot, but not always)."
              ]
            },
            {
              "type": "ex",
              "ja": "今回の不具合は、長年この製品の開発に携わってきた田中さん ＿ ＿ ★ ＿ 問題だった。（1 といえども 2 気づかない 3 なかなか 4 ような）",
              "en": "Order: 1 といえども 3 なかなか 2 気づかない 4 ような → ★ = 2 気づかない. 'This defect was a problem that even Tanaka, who has worked on the product for years, would hardly notice.'",
              "note": "といえども follows the noun (田中さん); ような links to 問題."
            },
            {
              "type": "ex",
              "ja": "本日は、＿ ＿ ★ ＿ 、誠にありがとうございます。（1 ご出席 2 お足元の悪い 3 いただき 4 中を）",
              "en": "Order: 2 お足元の悪い 4 中を 1 ご出席 3 いただき → ★ = 1 ご出席. 'Thank you very much for attending today despite the bad weather.'",
              "note": "お足元の悪い中 = in spite of bad weather: a set phrase in speeches."
            },
            {
              "type": "h",
              "text": "Formal keigo you will meet in N1 texts and dialogues"
            },
            {
              "type": "table",
              "headers": [
                "Expression",
                "Type",
                "Meaning",
                "Plain"
              ],
              "rows": [
                [
                  "存じます／存じ上げる",
                  "humble",
                  "think / know (a person)",
                  "思う／知る"
                ],
                [
                  "賜る",
                  "humble",
                  "receive (from a superior)",
                  "もらう"
                ],
                [
                  "ご高配",
                  "honorific noun",
                  "your kind consideration",
                  "配慮"
                ],
                [
                  "〜させていただく",
                  "humble",
                  "do (with your permission)",
                  "する"
                ],
                [
                  "お越しになる",
                  "honorific",
                  "come",
                  "来る"
                ],
                [
                  "拝見する／拝読する",
                  "humble",
                  "see / read",
                  "見る／読む"
                ],
                [
                  "ご査収ください",
                  "set phrase",
                  "please check (the attached)",
                  "確認して受け取って"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "平素{へいそ}より格別{かくべつ}のご高配を賜り、厚く御礼申し上げます。",
              "en": "We are deeply grateful for your continued special consideration.",
              "note": "A typical opening line of a formal business letter."
            },
            {
              "type": "ex",
              "ja": "資料を添付{てんぷ}いたしましたので、ご査収{さしゅう}のほどよろしくお願いいたします。",
              "en": "I have attached the documents; please check them."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Fragments that start with a particle (を, に, と) cannot be first after another particle. Fragments with 〜の or a verb in plain form usually modify the noun directly after them. Eliminate impossible pairs before trying full orders."
            },
            {
              "type": "scenario",
              "situation": "Rina must order: 新製品の ＿ ＿ ★ ＿ 予定です。（1 発表会を 2 皮切りに 3 東京での 4 全国を回る）",
              "question": "What lands on ★?",
              "answer": "2 皮切りに. Pairs first: 東京での + 発表会を (modifier + noun), 発表会を + 皮切りに (を皮切りに is one pattern), and 全国を回る modifies 予定. Order: 3 東京での 1 発表会を 2 皮切りに 4 全国を回る 予定です. 'Starting with a launch event in Tokyo, we plan to tour the country.'"
            }
          ],
          "keyTerms": [
            {
              "term": "文の組み立て",
              "def": "sentence building: order four fragments, choose the ★ one"
            },
            {
              "term": "存{ぞん}じます",
              "def": "I think / know (humble) — 光栄に存じます"
            },
            {
              "term": "賜{たまわ}る",
              "def": "to receive (humble) — ご指導を賜る"
            },
            {
              "term": "ご高配{こうはい}",
              "def": "your kind consideration — ご高配を賜り"
            },
            {
              "term": "ご査収{さしゅう}ください",
              "def": "please check and accept (the attachment)"
            },
            {
              "term": "お足元の悪い中",
              "def": "despite the bad weather (speech set phrase)"
            },
            {
              "term": "拝読{はいどく}する",
              "def": "to read (humble) — お手紙を拝読しました"
            }
          ],
          "examTips": [
            "Pair fragments by grammar before ordering the whole sentence.",
            "Use the word before the first blank and after the last blank as anchors."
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
          "id": "2.3.2",
          "skill": "Choose connectives, reference words and sentence endings that fit a whole passage (文章の文法).",
          "title": "Grammar in a text: connectives, stance and reference",
          "minutes": 20,
          "content": [
            {
              "type": "p",
              "text": "In 文章の文法 a short essay has four or five blanks. Each blank tests **text logic**: a connective (ひいては, ましてや, とはいえ), a reference word (こうした, その), or a **sentence ending** that shows the writer's stance (〜にほかならない, 〜というものだ, 〜のではないだろうか, 〜ものと思われる). Read the sentences before and after the blank, not just the blank's own sentence."
            },
            {
              "type": "table",
              "headers": [
                "Item",
                "Function",
                "Meaning",
                "Example"
              ],
              "rows": [
                [
                  "ひいては",
                  "connective: extension",
                  "and by extension, eventually",
                  "個人の健康、ひいては社会の活力"
                ],
                [
                  "ましてや",
                  "connective: a fortiori",
                  "much less, let alone",
                  "大人でも難しい。ましてや子どもには無理だ"
                ],
                [
                  "とはいえ",
                  "connective: concession",
                  "that said, even so",
                  "便利だ。とはいえ、課題も多い"
                ],
                [
                  "〜にほかならない",
                  "ending: assertion",
                  "is nothing other than",
                  "成功は努力の結果にほかならない"
                ],
                [
                  "〜というものだ",
                  "ending: general truth",
                  "that is what … is",
                  "それが親心というものだ"
                ],
                [
                  "〜ものと思われる",
                  "ending: cautious inference",
                  "it is believed that",
                  "原因は寒波にあるものと思われる"
                ],
                [
                  "〜のではないだろうか",
                  "ending: soft claim",
                  "isn't it the case that",
                  "見直すべきではないだろうか"
                ],
                [
                  "こうした",
                  "reference",
                  "this kind of (just mentioned)",
                  "こうした問題を解決するには"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "地域の小さな店を守ることは、住民の暮らし、ひいては町の将来を守ることにつながる。",
              "en": "Protecting small local shops leads to protecting residents' lives and, ultimately, the town's future."
            },
            {
              "type": "ex",
              "ja": "プロでも予測が難しいのだから、ましてや素人{しろうと}に分かるはずがない。",
              "en": "Even professionals find it hard to predict, so an amateur certainly couldn't know."
            },
            {
              "type": "ex",
              "ja": "在宅勤務は通勤の負担を減らす。とはいえ、すべての仕事に向いているわけではない。",
              "en": "Working from home reduces the burden of commuting. That said, it is not suited to every job."
            },
            {
              "type": "ex",
              "ja": "彼がここまで来られたのは、周囲の支えがあったからにほかならない。",
              "en": "The only reason he got this far is that the people around him supported him."
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Reading the writer's stance",
              "text": "Endings rank how strongly the writer commits: 〜にほかならない／〜に違いない (strong) > 〜と言える > 〜のではないだろうか (soft suggestion) > 〜ものと思われる (cautious, report-like). The test often asks which ending matches the tone of the rest of the essay."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "For connective blanks, label the relation between the two sentences first (addition, contrast, cause, example, extension), then choose. If both sides point the same way and the second is bigger, think ひいては; if the second is an even harder case, think ましてや."
            },
            {
              "type": "scenario",
              "situation": "An essay says: 「AIは多くの作業を効率化する。（　　）、最終的な判断まで任せてよいかは別の問題だ。」",
              "question": "Which connective fits: ひいては・ましてや・とはいえ・すなわち?",
              "answer": "とはいえ. The first sentence grants a benefit, the second raises a limit: a concession. ひいては would extend the benefit; すなわち would restate it."
            }
          ],
          "keyTerms": [
            {
              "term": "ひいては",
              "def": "and by extension — 会社、ひいては業界全体"
            },
            {
              "term": "ましてや",
              "def": "let alone — ましてや初心者には無理だ"
            },
            {
              "term": "とはいえ",
              "def": "that said — とはいえ油断はできない"
            },
            {
              "term": "〜にほかならない",
              "def": "nothing other than — 愛情の表れにほかならない"
            },
            {
              "term": "〜というものだ",
              "def": "that is what … is — それが人生というものだ"
            },
            {
              "term": "〜ものと思{おも}われる",
              "def": "it is thought that (cautious) — 影響は続くものと思われる"
            },
            {
              "term": "文章の文法",
              "def": "grammar in a text: blanks in a whole passage"
            }
          ],
          "examTips": [
            "Label the logical relation before choosing a connective.",
            "Match the strength of the sentence ending to the writer's tone."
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
      "id": "d2-q1",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n当美術館は、三月三十一日（　　）、改装のため一時休館いたします。",
      "options": [
        "をもって",
        "を皮切りに",
        "や否や",
        "なり"
      ],
      "answer": [
        0
      ],
      "explanation": "をもって marks the date from which something takes effect, in formal notices. を皮切りに needs a series of events that starts there, and や否や / なり must follow a verb."
    },
    {
      "id": "d2-q2",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n娘は学校から帰ってくる（　　）、自分の部屋に閉じこもってしまった。",
      "options": [
        "を限りに",
        "とあれば",
        "にして",
        "なり"
      ],
      "answer": [
        3
      ],
      "explanation": "V-dict + なり = right after, followed by an unexpected action by the same person: she came home and immediately shut herself in. を限りに and にして follow nouns; とあれば is a condition."
    },
    {
      "id": "d2-q3",
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n地元の漁師が営むこの食堂では、港町（　　）新鮮な魚料理が味わえる。",
      "options": [
        "ならでは",
        "ならではの",
        "ならいざしらず",
        "なくしては"
      ],
      "answer": [
        1
      ],
      "explanation": "The blank is followed by a noun phrase (新鮮な魚料理), so the noun-modifying form ならではの is needed: fish dishes you only get in a port town. ならでは alone cannot modify a noun, and ならいざしらず means 'it would be one thing if…'."
    },
    {
      "id": "d2-q4",
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n長年住み慣れた家を突然失った人々の悲しみは、想像（　　）。",
      "options": [
        "に足る",
        "にかたくない",
        "を禁じ得ない",
        "てやまない"
      ],
      "answer": [
        1
      ],
      "explanation": "想像にかたくない (not hard to imagine) is a fixed phrase. 想像に足る would mean 'worth imagining', 〜を禁じ得ない needs を and a feeling noun, and てやまない needs a て-form."
    },
    {
      "id": "d2-q5",
      "skill": "2.1.3",
      "type": "single",
      "difficulty": "easy",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n試験まであと一週間だ。一日（　　）無駄にはできない。",
      "options": [
        "からある",
        "にして",
        "たりとも",
        "といえども"
      ],
      "answer": [
        2
      ],
      "explanation": "一日たりとも + negative = not even a single day. からある stresses a large amount, にして marks a level reached, and といえども needs a noun that is an extreme case (専門家といえども)."
    },
    {
      "id": "d2-q6",
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n合格の知らせを聞いた母は、今にも泣き出さ（　　）表情で私を抱きしめた。",
      "options": [
        "めいた",
        "とばかりの",
        "んばかりに",
        "んばかりの"
      ],
      "answer": [
        3
      ],
      "explanation": "The ない-stem 泣き出さ + ん + ばかり is the pattern, and before the noun 表情 the form is んばかりの. んばかりに would modify a verb, not a noun; とばかり follows a quoted phrase, not a ない-stem."
    },
    {
      "id": "d2-q7",
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\nどんなに反対され（　　）、私はこの研究を最後までやり遂げるつもりだ。",
      "options": [
        "ようが",
        "るなり",
        "ないまでも",
        "たりとも"
      ],
      "answer": [
        0
      ],
      "explanation": "反対され (passive stem) + よう (volitional) + が = no matter how much I am opposed; どんなに signals 'no matter'. ないまでも means 'even if not', which reverses the logic."
    },
    {
      "id": "d2-q8",
      "skill": "2.2.3",
      "type": "single",
      "difficulty": "hard",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n記録的な大雪のため、主催者は大会の延期を（　　）。",
      "options": [
        "余儀なくさせた",
        "免れなかった",
        "禁じ得なかった",
        "余儀なくされた"
      ],
      "answer": [
        3
      ],
      "explanation": "The organisers are the ones forced, so the passive を余儀なくされた is right. 余儀なくさせた would need the cause (大雪) as subject. 〜を禁じ得ない is for feelings, and 延期を免れる does not fit."
    },
    {
      "id": "d2-q9",
      "skill": "2.2.3",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n新しい技術を一日も早く現場に届ける（　　）、開発チームは昼夜を問わず作業を続けている。",
      "options": [
        "までもなく",
        "べく",
        "べからず",
        "ずにはおかず"
      ],
      "answer": [
        1
      ],
      "explanation": "V-dict + べく = in order to (formal), and the main clause is a fact, not a request. べからず is a prohibition on signs; までもなく means 'without needing to'."
    },
    {
      "id": "d2-q10",
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の　★　に入る最もよいものはどれですか。\nこの店のケーキは、甘いものが苦手な　＿＿　＿＿　★　＿＿　おいしい。",
      "options": [
        "私",
        "思わず",
        "でさえ",
        "おかわりしたくなるほど"
      ],
      "answer": [
        1
      ],
      "explanation": "Order: 私 + でさえ + 思わず + おかわりしたくなるほど + おいしい. 'Even I, who don't like sweet things, find them so good I want a second one.' 私 must follow the modifier 苦手な, でさえ attaches to it, and 思わず modifies the verb in the last fragment. The 3rd slot (★) is 思わず."
    },
    {
      "id": "d2-q11",
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "次の文の　★　に入る最もよいものはどれですか。\n社員一人一人の　＿＿　＿＿　★　＿＿　ありえなかった。",
      "options": [
        "努力",
        "なくして",
        "今回の",
        "受注は"
      ],
      "answer": [
        2
      ],
      "explanation": "Order: 努力 + なくして + 今回の + 受注は + ありえなかった. 'Without each employee's effort, this order could never have been won.' 一人一人の needs a noun (努力), 〜なくして follows it, and 今回の modifies 受注. The third blank (★) is 今回の."
    },
    {
      "id": "d2-q12",
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の　★　に入る最もよいものはどれですか。\n先日はご多忙の　＿＿　＿＿　★　＿＿　、誠にありがとうございました。",
      "options": [
        "お時間を",
        "いただき",
        "割いて",
        "ところ"
      ],
      "answer": [
        2
      ],
      "explanation": "Order: ところ + お時間を + 割いて + いただき. ご多忙のところ (although you are very busy) is a set phrase, then お時間を割いていただき (you kindly made time). ★ = 割いて. いただき must be last because it connects to 、誠にありがとうございました."
    },
    {
      "id": "d2-q13",
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "駅前の商店街では、ここ数年、空き店舗が目立つようになった。（　　）、若い人たちが空き店舗を借りてカフェや雑貨店を開く動きも出てきている。",
      "question": "文章の（　　）に入る最もよいものはどれですか。",
      "options": [
        "その一方で",
        "ひいては",
        "ましてや",
        "要するに"
      ],
      "answer": [
        0
      ],
      "explanation": "The first sentence describes decline, the second a positive counter-movement: a contrast, so その一方で. ひいては extends the same direction, ましてや needs an even stronger case, and 要するに summarises."
    },
    {
      "id": "d2-q14",
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "hard",
      "passage": "便利な道具は、私たちから考える機会を奪う面もある。地図アプリに頼りきって道を覚えなくなったのは、その一例（　　）。",
      "question": "文章の（　　）に入る最もよいものはどれですか。",
      "options": [
        "にほかならない",
        "といったところだ",
        "であるまいか",
        "どころではない"
      ],
      "answer": [
        0
      ],
      "explanation": "The writer gives a clear example to support the claim, so a firm assertion fits: その一例にほかならない (is nothing other than one example). であるまいか is not a correct form (ではあるまいか would be), といったところだ means 'about, roughly', and どころではない means 'not the time for'."
    },
    {
      "id": "d2-q15",
      "skill": "2.2.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "次の文の（　　）に入れられるものを二つ選んでください。\n理由が（　　）、会議を無断で欠席するのは許されない。",
      "options": [
        "何であれ",
        "どうであろうと",
        "何ならいざしらず",
        "何なくしては",
        "何とあれば"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "何であれ and どうであろうと both mean 'whatever (the reason)'. ならいざしらず needs a specific exceptional case, なくしては means 'without', and とあれば gives a motivating reason; none can take 何 in this way."
    }
  ]
};
