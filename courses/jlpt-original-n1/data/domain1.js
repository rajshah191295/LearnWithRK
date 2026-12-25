/* JLPT Original N1 · Domain 1: Vocabulary and kanji (文字・語彙).
   Every explanation, example sentence and question is original Learn With RK writing (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Vocabulary and kanji (文字・語彙)",
  "weight": 20,
  "summary": "At N1 the vocabulary section has four question types: kanji reading (漢字読み), word in context (文脈規定), paraphrase (言い換え類義) and usage (用法). There is no orthography or word-formation part at this level, so the weight falls on reading uncommon kanji compounds correctly and on knowing precisely how an abstract word behaves in a sentence. This domain teaches the most tested kanji by theme, the readings that trap even advanced learners, the abstract nouns, loanwords, adverbs and onomatopoeia of newspapers and business, and a method for usage questions. The target is roughly 2,000 kanji and 10,000 words; we cannot list them all, so we focus on the families that appear again and again.",
  "objectives": [
    "Read N1 kanji compounds accurately, including voicing (連濁), small っ, long vowels and special readings.",
    "Recognise the kun-readings with okurigana that appear in formal writing (携わる, 培う, 賄う, 赴く…).",
    "Choose the word that fits a context from four near-synonyms, using collocation and register.",
    "Paraphrase N1 words and set expressions with a simpler equivalent.",
    "Judge whether a word is used naturally in a sentence (用法) by checking meaning, collocation and grammar.",
    "Use N1 adverbs, loanwords and onomatopoeia with the right nuance."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Read N1 kanji accurately (漢字読み)",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Read the kanji of society, politics and economy in on-reading compounds and kun-reading verbs.",
          "title": "Kanji of society, politics and the economy",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "N1 reading passages and kanji questions lean heavily on the language of newspapers: policy, the economy, companies and public life. Most of these kanji are read with their **on-reading** inside a two-kanji compound (削減, 抑制), but many also have a formal **kun-reading** verb with okurigana (削る, 抑える). Learn both together: the verb gives you the meaning, the compound gives you the reading you will be tested on."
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
                  "策",
                  "サク",
                  "—",
                  "plan, measure",
                  "政策{せいさく} policy · 対策{たいさく} countermeasure · 方策{ほうさく} means"
                ],
                [
                  "削",
                  "サク",
                  "けず(る)",
                  "shave, cut",
                  "削減{さくげん} reduction · 削除{さくじょ} deletion"
                ],
                [
                  "抑",
                  "ヨク",
                  "おさ(える)",
                  "hold down",
                  "抑制{よくせい} restraint · 抑圧{よくあつ} oppression"
                ],
                [
                  "緩",
                  "カン",
                  "ゆる(い)・ゆる(む)",
                  "loose, ease",
                  "緩和{かんわ} easing · 緩{ゆる}やか gentle"
                ],
                [
                  "衰",
                  "スイ",
                  "おとろ(える)",
                  "decline",
                  "衰退{すいたい} decline · 老衰{ろうすい} old age"
                ],
                [
                  "促",
                  "ソク",
                  "うなが(す)",
                  "urge",
                  "促進{そくしん} promotion · 催促{さいそく} reminder"
                ],
                [
                  "潤",
                  "ジュン",
                  "うるお(う)",
                  "moisten, enrich",
                  "潤沢{じゅんたく} ample · 利潤{りじゅん} profit"
                ],
                [
                  "賄",
                  "ワイ",
                  "まかな(う)",
                  "cover (costs)",
                  "賄賂{わいろ} bribe · 費用を賄{まかな}う cover the cost"
                ],
                [
                  "携",
                  "ケイ",
                  "たずさ(わる)",
                  "carry, engage in",
                  "提携{ていけい} tie-up · 開発に携{たずさ}わる work on development"
                ],
                [
                  "充",
                  "ジュウ",
                  "あ(てる)",
                  "fill, allot",
                  "拡充{かくじゅう} expansion · 充実{じゅうじつ} fullness"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "人件費{じんけんひ}の削減{さくげん}だけでは、会社の衰退{すいたい}は止められない。",
              "en": "Cutting labour costs alone will not stop the company's decline."
            },
            {
              "type": "ex",
              "ja": "政府{せいふ}は消費を促{うなが}すため、規制{きせい}の緩和{かんわ}に踏{ふ}み切った。",
              "en": "To encourage spending, the government went ahead with deregulation."
            },
            {
              "type": "ex",
              "ja": "新しいサービスの運営費{うんえいひ}は、広告収入{こうこくしゅうにゅう}で賄{まかな}っている。",
              "en": "The running costs of the new service are covered by advertising income.",
              "note": "賄う = to cover a cost with a source of money. The compound 賄賂 (bribe) uses the on-reading ワイ."
            },
            {
              "type": "h",
              "text": "Where the reading traps are"
            },
            {
              "type": "ul",
              "items": [
                "**Long vowel or not:** 抑制 is よくせい (long), 削除 is さくじょ (short じょ, not じょう).",
                "**Voicing:** 提携 is ていけい, not ていげい; 催促 is さいそく, not さいぞく.",
                "**Small っ:** 発足 is ほっそく (not はつそく); 合併 is がっぺい.",
                "**Same kanji, two readings:** 利潤 (じゅん) vs 潤う (うるおう): the compound never uses the kun."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "In 漢字読み the four options usually differ by one sound only: a long vowel, a voiced consonant or a small っ. Say each option silently and compare it with the reading you know from a real word, e.g. 抑制 → 抑える has よく, not よう."
            },
            {
              "type": "scenario",
              "situation": "リナ reads a headline on the train: 「物価高を受け、市が子育て支援策を拡充」. She knows 支援 but hesitates over 拡充.",
              "question": "How is 拡充 read, and what does the headline mean?",
              "answer": "かくじゅう. 拡 (カク, widen) + 充 (ジュウ, fill): the city is expanding its child-raising support measures in response to high prices."
            }
          ],
          "keyTerms": [
            {
              "term": "削減{さくげん}",
              "def": "reduction, cut — 経費{けいひ}を削減する"
            },
            {
              "term": "抑制{よくせい}",
              "def": "restraint, curbing — 物価上昇{ぶっかじょうしょう}を抑制する"
            },
            {
              "term": "緩和{かんわ}",
              "def": "easing, relaxation — 規制緩和 deregulation"
            },
            {
              "term": "衰退{すいたい}",
              "def": "decline (of an industry, town) — 地方{ちほう}の衰退"
            },
            {
              "term": "促{うなが}す",
              "def": "to urge, to prompt — 注意{ちゅうい}を促す"
            },
            {
              "term": "賄{まかな}う",
              "def": "to cover (costs) — 会費{かいひ}で費用を賄う"
            },
            {
              "term": "携{たずさ}わる",
              "def": "to be engaged in — 教育{きょういく}に携わる"
            },
            {
              "term": "拡充{かくじゅう}",
              "def": "expansion, enhancement — 制度{せいど}を拡充する"
            }
          ],
          "examTips": [
            "Compare options sound by sound: long vowels, voicing and small っ are the usual traps.",
            "Learn the kun verb with the compound: 抑える ↔ 抑制, 促す ↔ 促進."
          ],
          "sources": [
            {
              "title": "JLPT: N1 level summary (Japan Foundation / JEES)",
              "url": "https://www.jlpt.jp/e/about/levelsummary.html"
            },
            {
              "title": "KANJIDIC2 project (EDRDG)",
              "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project"
            }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Read kun-reading verbs and adjectives of formal writing and special readings (熟字訓) that N1 tests.",
          "title": "Formal kun-readings and special readings",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "A favourite N1 trap is a kanji you know well in a compound appearing as a **kun-reading verb or adjective** in a formal sentence: 遂げる, 培う, 赴く, 潔い, 著しい. Learners often try an on-reading and fail. A second group is **熟字訓**, whole-word readings that ignore the individual kanji (相撲, 為替, 時雨)."
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Reading",
                "Meaning",
                "Related compound"
              ],
              "rows": [
                [
                  "遂げる",
                  "とげる",
                  "achieve, accomplish",
                  "遂行{すいこう} execution"
                ],
                [
                  "培う",
                  "つちかう",
                  "cultivate (skills, trust)",
                  "培養{ばいよう} culture"
                ],
                [
                  "赴く",
                  "おもむく",
                  "proceed to (a place)",
                  "赴任{ふにん} taking up a post"
                ],
                [
                  "潔い",
                  "いさぎよい",
                  "graceful, manly (accepting)",
                  "潔白{けっぱく} innocence"
                ],
                [
                  "著しい",
                  "いちじるしい",
                  "remarkable, striking",
                  "著名{ちょめい} famous"
                ],
                [
                  "免れる",
                  "まぬかれる",
                  "escape, avoid",
                  "免除{めんじょ} exemption"
                ],
                [
                  "損なう",
                  "そこなう",
                  "harm, spoil",
                  "損害{そんがい} damage"
                ],
                [
                  "顧みる",
                  "かえりみる",
                  "look back, consider",
                  "顧客{こきゃく} client"
                ],
                [
                  "為替",
                  "かわせ",
                  "exchange (money)",
                  "熟字訓"
                ],
                [
                  "名残",
                  "なごり",
                  "trace, lingering feeling",
                  "熟字訓"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "チームは三年かけて、新システムの開発を成{な}し遂{と}げた。",
              "en": "The team spent three years and finally completed the new system."
            },
            {
              "type": "ex",
              "ja": "海外勤務{かいがいきんむ}で培{つちか}った交渉力{こうしょうりょく}が、今の仕事に生きている。",
              "en": "The negotiating skill I built up working abroad is useful in my current job."
            },
            {
              "type": "ex",
              "ja": "部長{ぶちょう}は自分の判断ミスを潔{いさぎよ}く認めた。",
              "en": "The department head admitted his error of judgement without making excuses."
            },
            {
              "type": "ex",
              "ja": "京都の町には、昔の都{みやこ}の名残{なごり}があちこちに見られる。",
              "en": "Traces of the old capital can be seen all over Kyoto."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Classic confusions",
              "text": "免れる is まぬかれる (まぬがれる is also heard, but tests give まぬかれる). 損なう is そこなう, not そんなう. 著しい has six kana before the い: いちじるしい."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "If the underlined word has okurigana (〜う, 〜る, 〜い), expect a kun-reading. Options with an on-reading plus okurigana (×ばいう for 培う) are almost always distractors."
            },
            {
              "type": "scenario",
              "situation": "田中さん tells Rina: 「来月から大阪支社{おおさかししゃ}に赴任することになった」. Rina's dictionary app shows 赴く in a related sentence.",
              "question": "Read 赴任 and 赴く, and say how they are related.",
              "answer": "赴任 = ふにん (moving to take up a post); 赴く = おもむく (to go to a place, formal). Same kanji: on-reading フ in the compound, kun-reading おもむ(く) as a verb."
            }
          ],
          "keyTerms": [
            {
              "term": "遂{と}げる",
              "def": "to accomplish — 目標{もくひょう}を成し遂げる"
            },
            {
              "term": "培{つちか}う",
              "def": "to cultivate (skill, trust) — 信頼{しんらい}を培う"
            },
            {
              "term": "赴{おもむ}く",
              "def": "to proceed to (formal) — 現地{げんち}に赴く"
            },
            {
              "term": "潔{いさぎよ}い",
              "def": "graceful in accepting; clean — 潔く負けを認める"
            },
            {
              "term": "著{いちじる}しい",
              "def": "remarkable, marked — 著しい成長"
            },
            {
              "term": "免{まぬか}れる",
              "def": "to escape (danger, blame) — 責任{せきにん}を免れる"
            },
            {
              "term": "顧{かえり}みる",
              "def": "to look back on; to take into account — 危険を顧みず"
            },
            {
              "term": "名残{なごり}",
              "def": "trace, remains; lingering regret — 名残{なごり}惜{お}しい"
            }
          ],
          "examTips": [
            "Okurigana after the kanji signals a kun-reading.",
            "Keep a list of 熟字訓 (為替, 名残, 相撲, 時雨, 雪崩) and review it weekly."
          ],
          "sources": [
            {
              "title": "JMdict project (EDRDG)",
              "url": "https://www.edrdg.org/jmdict/j_jmdict.html"
            },
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "1.1.3",
          "skill": "Read kanji of science, health, environment and law, and separate look-alike kanji.",
          "title": "Kanji of science, health, environment and law; look-alikes",
          "minutes": 16,
          "content": [
            {
              "type": "p",
              "text": "Reading passages at N1 often come from popular science, medicine, the environment and public rules. These fields use kanji that look alike but read differently (**微** and **徴**, **偏** and **遍**, **拘** and **抱**). The phonetic part of a kanji often gives the on-reading: 偏・編・遍 all read ヘン; 微 reads ビ; 徴 reads チョウ."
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
                  "微",
                  "ビ",
                  "—",
                  "tiny",
                  "微妙{びみょう} subtle · 微量{びりょう} trace amount"
                ],
                [
                  "徴",
                  "チョウ",
                  "—",
                  "sign, collect",
                  "特徴{とくちょう} feature · 象徴{しょうちょう} symbol"
                ],
                [
                  "偏",
                  "ヘン",
                  "かたよ(る)",
                  "lean, biased",
                  "偏見{へんけん} prejudice · 偏る be one-sided"
                ],
                [
                  "遍",
                  "ヘン",
                  "—",
                  "everywhere",
                  "普遍{ふへん} universal"
                ],
                [
                  "枯",
                  "コ",
                  "か(れる)",
                  "wither",
                  "枯渇{こかつ} depletion"
                ],
                [
                  "汚",
                  "オ",
                  "よご(す)・けが(れる)",
                  "dirty",
                  "汚染{おせん} pollution"
                ],
                [
                  "症",
                  "ショウ",
                  "—",
                  "illness, symptom",
                  "症状{しょうじょう} symptom · 後遺症{こういしょう} after-effect"
                ],
                [
                  "拘",
                  "コウ",
                  "—",
                  "seize, adhere",
                  "拘束{こうそく} restraint · 拘{こだわ}る insist on"
                ],
                [
                  "訴",
                  "ソ",
                  "うった(える)",
                  "sue, appeal",
                  "訴訟{そしょう} lawsuit"
                ],
                [
                  "弊",
                  "ヘイ",
                  "—",
                  "harm, our (humble)",
                  "弊害{へいがい} harmful effect · 弊社{へいしゃ} our company"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "工場排水{こうじょうはいすい}による川の汚染{おせん}は、ここ十年で著しく改善した。",
              "en": "River pollution from factory waste water has improved markedly over the last ten years."
            },
            {
              "type": "ex",
              "ja": "睡眠不足{すいみんぶそく}が続くと、集中力の低下{ていか}などの症状{しょうじょう}が現れる。",
              "en": "If lack of sleep continues, symptoms such as poor concentration appear."
            },
            {
              "type": "ex",
              "ja": "データが一部の年代{ねんだい}に偏{かたよ}っていると、結論{けつろん}も偏りかねない。",
              "en": "If the data is skewed towards certain age groups, the conclusion may be skewed too."
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Phonetic families",
              "text": "Use the shared part: 責・積・績 → セキ; 微 ≠ 徴; 偏・編・遍 → ヘン; 抗・航・坑 → コウ. It is not a perfect rule, but it rescues many guesses."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Science and law words also appear in 文脈規定 (word in context). Learn the typical verb partner: 資源が枯渇する, 訴訟を起こす, 症状が現れる, 偏見を抱く."
            },
            {
              "type": "scenario",
              "situation": "マイ is writing a report on water resources and asks Rina to check: 「地下水の枯渇が深刻化している」.",
              "question": "How is 枯渇 read and what does it mean?",
              "answer": "こかつ: running dry, depletion. 枯 = wither (か-れる), 渇 = thirst (カツ, かわ-く). 'Groundwater depletion is becoming serious.'"
            }
          ],
          "keyTerms": [
            {
              "term": "特徴{とくちょう}",
              "def": "feature, characteristic — 最大{さいだい}の特徴"
            },
            {
              "term": "普遍{ふへん}的",
              "def": "universal — 普遍的な価値{かち}"
            },
            {
              "term": "偏見{へんけん}",
              "def": "prejudice — 偏見を持つ/抱く"
            },
            {
              "term": "枯渇{こかつ}",
              "def": "depletion, drying up — 資源{しげん}が枯渇する"
            },
            {
              "term": "汚染{おせん}",
              "def": "pollution, contamination — 大気汚染"
            },
            {
              "term": "訴訟{そしょう}",
              "def": "lawsuit — 訴訟を起こす"
            },
            {
              "term": "弊害{へいがい}",
              "def": "harmful effect, drawback — 弊害が生じる"
            },
            {
              "term": "拘束{こうそく}",
              "def": "restraint, binding — 時間に拘束される"
            }
          ],
          "examTips": [
            "Use the phonetic component to guess on-readings of unfamiliar compounds.",
            "Learn each noun with its usual verb: 枯渇する, 生じる, 起こす."
          ],
          "sources": [
            {
              "title": "KANJIDIC2 project (EDRDG)",
              "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project"
            }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Choose the word that fits the context (文脈規定)",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Use the abstract nouns of N1 essays and news with their typical collocations.",
          "title": "Abstract nouns and their partners",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "N1 essays argue about ideas, so they are full of **abstract nouns**: signs, drawbacks, compromise, breakthroughs. In 文脈規定 questions all four options are often real words with related meanings; what decides the answer is the **collocation**, the verb or adjective the noun normally goes with. Learn each noun as a phrase, never alone."
            },
            {
              "type": "table",
              "headers": [
                "Noun",
                "Reading",
                "Meaning",
                "Typical partner"
              ],
              "rows": [
                [
                  "兆し",
                  "きざし",
                  "sign, omen (of change)",
                  "回復の兆しが見える"
                ],
                [
                  "弊害",
                  "へいがい",
                  "harmful side effect",
                  "弊害が生じる・弊害をもたらす"
                ],
                [
                  "妥協",
                  "だきょう",
                  "compromise",
                  "妥協する・妥協を許さない"
                ],
                [
                  "打開",
                  "だかい",
                  "breakthrough (of a deadlock)",
                  "局面を打開する"
                ],
                [
                  "発足",
                  "ほっそく",
                  "launch (of an organisation)",
                  "委員会が発足する"
                ],
                [
                  "見通し",
                  "みとおし",
                  "outlook, prospect",
                  "見通しが立つ・見通しが甘い"
                ],
                [
                  "裏付け",
                  "うらづけ",
                  "backing, evidence",
                  "データの裏付けがある"
                ],
                [
                  "趣旨",
                  "しゅし",
                  "purpose, gist",
                  "会の趣旨を説明する"
                ],
                [
                  "格差",
                  "かくさ",
                  "gap, disparity",
                  "格差が広がる・格差を是正する"
                ],
                [
                  "誤算",
                  "ごさん",
                  "miscalculation",
                  "思わぬ誤算が生じた"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "長く続いた不況{ふきょう}にも、ようやく回復の兆しが見えてきた。",
              "en": "Even the long recession is finally showing signs of recovery."
            },
            {
              "type": "ex",
              "ja": "話し合いは平行線{へいこうせん}をたどり、局面{きょくめん}を打開する案は出なかった。",
              "en": "The talks went nowhere, and no proposal came up that could break the deadlock."
            },
            {
              "type": "ex",
              "ja": "その主張{しゅちょう}には、データによる裏付けが欠けている。",
              "en": "That claim lacks backing from data."
            },
            {
              "type": "ex",
              "ja": "地域間{ちいきかん}の格差を是正{ぜせい}するため、新しい制度が発足した。",
              "en": "A new system was launched to correct the disparity between regions."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Read the words right before and after the blank first: 〜が見える, 〜を是正する, 〜が立つ. Then ask which noun can stand in that slot. Meaning alone often leaves two options; collocation leaves one."
            },
            {
              "type": "scenario",
              "situation": "In a meeting 田中さん says the release schedule is uncertain: 「まだリリースの（　）が立たない」. Options: 見通し・見込み・見積もり・見解.",
              "question": "Which word fits?",
              "answer": "見通し. 〜が立つ collocates with 見通し (and 目処). 見込み usually goes with 〜がある/ない, 見積もり with 〜を出す, 見解 with 〜を示す."
            }
          ],
          "keyTerms": [
            {
              "term": "兆{きざ}し",
              "def": "sign, symptom of change — 回復の兆し"
            },
            {
              "term": "妥協{だきょう}",
              "def": "compromise — 妥協を許さない"
            },
            {
              "term": "打開{だかい}",
              "def": "breaking a deadlock — 局面を打開する"
            },
            {
              "term": "発足{ほっそく}",
              "def": "launch of an organisation — 新組織が発足する"
            },
            {
              "term": "見通{みとお}し",
              "def": "outlook — 見通しが立つ/甘い"
            },
            {
              "term": "裏付{うらづ}け",
              "def": "backing, proof — 裏付けを取る"
            },
            {
              "term": "趣旨{しゅし}",
              "def": "purpose, aim — 趣旨に賛同する"
            },
            {
              "term": "是正{ぜせい}",
              "def": "correction (of an unfair state) — 格差を是正する"
            }
          ],
          "examTips": [
            "Learn nouns with their verb partner; collocation decides most 文脈規定 items.",
            "Watch for register: 発足 is for organisations, 開始 for activities."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "JMdict project (EDRDG)",
              "url": "https://www.edrdg.org/jmdict/j_jmdict.html"
            }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Use katakana loanwords and business vocabulary with their Japanese meaning, which can differ from English.",
          "title": "Loanwords and business vocabulary",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "N1 tests katakana words that have settled into business and media Japanese. Some match English closely (リスク), but many have shifted: **ノルマ** is a sales quota, **クレーム** is a complaint, **キャリア** often means one's career history, and **ニュアンス** is a subtle shade of meaning. Learn the Japanese use, not the English source."
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Japanese meaning",
                "Example collocation"
              ],
              "rows": [
                [
                  "コンセンサス",
                  "agreement reached by everyone",
                  "コンセンサスを得る"
                ],
                [
                  "ノウハウ",
                  "practical know-how",
                  "ノウハウを蓄積する"
                ],
                [
                  "ノルマ",
                  "quota (often imposed)",
                  "ノルマを課す・達成する"
                ],
                [
                  "ブランク",
                  "gap (career, practice)",
                  "三年のブランクがある"
                ],
                [
                  "ニーズ",
                  "needs of customers",
                  "ニーズに応える"
                ],
                [
                  "リストラ",
                  "lay-offs, restructuring",
                  "リストラに遭う"
                ],
                [
                  "ネック",
                  "bottleneck, obstacle",
                  "費用がネックになる"
                ],
                [
                  "タイムリー",
                  "well-timed",
                  "タイムリーな話題"
                ],
                [
                  "シビア",
                  "strict, harsh",
                  "シビアな評価"
                ],
                [
                  "デリケート",
                  "sensitive (topic)",
                  "デリケートな問題"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "社内のコンセンサスを得るまでに、思ったより時間がかかった。",
              "en": "It took longer than expected to reach agreement inside the company."
            },
            {
              "type": "ex",
              "ja": "導入{どうにゅう}したいのは山々{やまやま}だが、初期費用{しょきひよう}がネックになっている。",
              "en": "We would love to introduce it, but the initial cost is the obstacle."
            },
            {
              "type": "ex",
              "ja": "木村さんは育児{いくじ}で二年のブランクがあったが、すぐに勘{かん}を取り戻した。",
              "en": "Kimura had a two-year gap for childcare, but quickly got her feel for the work back."
            },
            {
              "type": "h",
              "text": "Business words written in kanji"
            },
            {
              "type": "ul",
              "items": [
                "**採算** (さいさん) profitability — 採算が合わない／取れない",
                "**手薄** (てうす) short-handed, poorly covered — 警備が手薄だ",
                "**目処** (めど) prospect, target — 完成の目処が立つ",
                "**根回し** (ねまわし) laying the groundwork in advance — 会議の前に根回しをする",
                "**一任** (いちにん) leaving entirely to someone — 判断を部長に一任する"
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "When a katakana word is an option, check its Japanese collocation: ノルマは課す/達成する, ニーズに応える, ネックになる. Distractors are often katakana words that fit the English meaning but not the Japanese phrase."
            },
            {
              "type": "scenario",
              "situation": "Before a client meeting, 田中さん visits each department head one by one to explain the proposal privately.",
              "question": "Which business word describes what he is doing?",
              "answer": "根回し (ねまわし): quietly building support before the formal meeting so that the decision goes smoothly."
            }
          ],
          "keyTerms": [
            {
              "term": "コンセンサス",
              "def": "consensus — コンセンサスを得る"
            },
            {
              "term": "ノウハウ",
              "def": "know-how — ノウハウを蓄積{ちくせき}する"
            },
            {
              "term": "ネック",
              "def": "bottleneck, sticking point — 費用がネックだ"
            },
            {
              "term": "ブランク",
              "def": "gap, time away — ブランクがある"
            },
            {
              "term": "採算{さいさん}",
              "def": "profitability — 採算が合わない"
            },
            {
              "term": "目処{めど}",
              "def": "prospect, target — 目処が立つ"
            },
            {
              "term": "根回{ねまわ}し",
              "def": "groundwork before a decision — 事前に根回しする"
            },
            {
              "term": "一任{いちにん}",
              "def": "leaving a decision to someone — 判断を一任する"
            }
          ],
          "examTips": [
            "Japanese loanwords often have a narrower meaning than the English source.",
            "Learn the verb that goes with each katakana noun."
          ],
          "sources": [
            {
              "title": "JMdict project (EDRDG)",
              "url": "https://www.edrdg.org/jmdict/j_jmdict.html"
            }
          ]
        },
        {
          "id": "1.2.3",
          "skill": "Use N1 adverbs and onomatopoeia (擬音語・擬態語) with the right nuance.",
          "title": "Adverbs and onomatopoeia",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "Adverbs decide the tone of a sentence, and N1 loves them: some only go with negatives (**一向に**, **到底**), some express an emotional state (**しみじみ**, **つくづく**), and some belong to formal writing (**いたって**, **おのずと**). Onomatopoeia at N1 is mostly **擬態語** describing manner and state: relationships that are **ぎくしゃく**, a plan that goes **すんなり**."
            },
            {
              "type": "table",
              "headers": [
                "Word",
                "Meaning",
                "Pattern / partner",
                "Our example"
              ],
              "rows": [
                [
                  "一向に",
                  "not at all (yet)",
                  "+ negative",
                  "一向に改善しない"
                ],
                [
                  "到底",
                  "no way, utterly",
                  "+ negative / impossible",
                  "到底間に合わない"
                ],
                [
                  "いたって",
                  "very, extremely (formal)",
                  "+ adjective",
                  "いたって元気だ"
                ],
                [
                  "おのずと",
                  "naturally, of itself",
                  "+ result",
                  "答えはおのずと見えてくる"
                ],
                [
                  "つくづく",
                  "deeply, keenly (realise)",
                  "+ 思う／感じる",
                  "つくづく嫌になる"
                ],
                [
                  "しみじみ",
                  "quietly, from the heart",
                  "+ 感じる／語る",
                  "しみじみと語る"
                ],
                [
                  "ひたすら",
                  "single-mindedly",
                  "+ action",
                  "ひたすら練習する"
                ],
                [
                  "ぎくしゃく",
                  "awkward, strained",
                  "関係が〜する",
                  "二人の関係がぎくしゃくする"
                ],
                [
                  "すんなり",
                  "smoothly, without trouble",
                  "〜決まる／通る",
                  "案がすんなり通った"
                ],
                [
                  "うんざり",
                  "fed up",
                  "〜する",
                  "長い会議にうんざりする"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "何度メールを送っても、先方{せんぽう}からの返事は一向に来ない。",
              "en": "However many emails I send, there is still no reply at all from the other side."
            },
            {
              "type": "ex",
              "ja": "この量を明日までに一人で終わらせるなんて、到底無理だ。",
              "en": "Finishing this amount by tomorrow on my own is completely impossible."
            },
            {
              "type": "ex",
              "ja": "原さんは、若いころの苦労{くろう}をしみじみと語ってくれた。",
              "en": "Hara-san talked to us quietly and feelingly about the hardships of his youth."
            },
            {
              "type": "ex",
              "ja": "担当者{たんとうしゃ}が替{か}わってから、取引先{とりひきさき}との関係がぎくしゃくしている。",
              "en": "Since the person in charge changed, the relationship with the client has been strained."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Negative-only adverbs",
              "text": "一向に, 到底, 必ずしも, 一概に, あながち, まんざら are followed by a negative (or an expression of impossibility). If the blank is followed by an affirmative verb, these are wrong."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "In 文脈規定, check what follows the blank: a negative ending, 思う/感じる, or a result verb narrows the adverb options immediately."
            },
            {
              "type": "scenario",
              "situation": "マイ: 「試験の前日{ぜんじつ}、一晩中{ひとばんじゅう}（　）単語を覚えたよ。」 Options: ひたすら・一向に・いたって・おのずと.",
              "question": "Which adverb fits?",
              "answer": "ひたすら (single-mindedly). 一向に needs a negative, いたって modifies an adjective, おのずと describes something happening by itself."
            }
          ],
          "keyTerms": [
            {
              "term": "一向{いっこう}に",
              "def": "not at all (with negative) — 一向に減らない"
            },
            {
              "term": "到底{とうてい}",
              "def": "utterly (with negative) — 到底できない"
            },
            {
              "term": "いたって",
              "def": "extremely (formal) — いたって健康だ"
            },
            {
              "term": "おのずと",
              "def": "naturally, of itself — おのずと分かる"
            },
            {
              "term": "つくづく",
              "def": "keenly, deeply — つくづく思う"
            },
            {
              "term": "しみじみ",
              "def": "deeply, quietly felt — しみじみ感じる"
            },
            {
              "term": "ぎくしゃく",
              "def": "strained, awkward — 関係がぎくしゃくする"
            },
            {
              "term": "すんなり",
              "def": "smoothly, easily — すんなり決まる"
            }
          ],
          "examTips": [
            "Negative-only adverbs are a frequent trap: check the end of the sentence.",
            "Onomatopoeia questions test the subject: 関係がぎくしゃく, not 道がぎくしゃく."
          ],
          "sources": [
            {
              "title": "JMdict project (EDRDG)",
              "url": "https://www.edrdg.org/jmdict/j_jmdict.html"
            }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "Paraphrase and usage (言い換え類義・用法)",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Paraphrase N1 words and set phrases with a plainer synonym (言い換え類義).",
          "title": "Paraphrase: N1 words and their plain equivalents",
          "minutes": 16,
          "content": [
            {
              "type": "p",
              "text": "In 言い換え類義 the underlined word is a difficult N1 item and the right option is a plainer word with **the same meaning in that sentence**. The distractors are usually words that share a kanji or sit in the same topic but mean something else. Build pairs: one hard word, one everyday word."
            },
            {
              "type": "table",
              "headers": [
                "N1 word",
                "Reading",
                "Plain equivalent",
                "Meaning"
              ],
              "rows": [
                [
                  "ありふれた",
                  "ありふれた",
                  "よくある・平凡な",
                  "commonplace"
                ],
                [
                  "おびただしい",
                  "おびただしい",
                  "非常に多い",
                  "vast in number"
                ],
                [
                  "ことごとく",
                  "ことごとく",
                  "全部・すべて",
                  "every single one"
                ],
                [
                  "かねがね",
                  "かねがね",
                  "以前から",
                  "for a long time (already)"
                ],
                [
                  "さしあたり",
                  "さしあたり",
                  "とりあえず・今のところ",
                  "for the time being"
                ],
                [
                  "もっぱら",
                  "もっぱら",
                  "主に・ほとんど",
                  "mainly, exclusively"
                ],
                [
                  "手分けする",
                  "てわけする",
                  "分担する",
                  "divide the work"
                ],
                [
                  "念を押す",
                  "ねんをおす",
                  "確認する",
                  "make sure, remind"
                ],
                [
                  "気が置けない",
                  "きがおけない",
                  "遠慮しなくていい",
                  "can relax with (a person)"
                ],
                [
                  "腑に落ちない",
                  "ふにおちない",
                  "納得できない",
                  "not convinced"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "お名前はかねがね伺{うかが}っておりました。",
              "en": "I have heard your name for a long time.",
              "note": "かねがね = 以前から; a polite phrase on first meeting someone you have heard about."
            },
            {
              "type": "ex",
              "ja": "週末はもっぱら家でプログラミングの勉強をしている。",
              "en": "At weekends I mostly study programming at home."
            },
            {
              "type": "ex",
              "ja": "説明を聞いても、どうも腑{ふ}に落ちない点がある。",
              "en": "Even after the explanation, there is something I am not convinced about."
            },
            {
              "type": "ex",
              "ja": "マイとは気が置けない仲{なか}なので、何でも話せる。",
              "en": "Mai and I are so close that I can talk to her about anything."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "False friend",
              "text": "気が置けない means you can relax with someone, the opposite of what many learners guess (they read it as 'cannot relax'). Tests use this trap."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Put each option into the sentence in place of the underlined part and reread the whole sentence. The answer keeps both meaning and tone; options that change the logic (all → many, before → after) are out."
            },
            {
              "type": "scenario",
              "situation": "田中さん: 「新機能の仕様はさしあたりこのままでいこう。」",
              "question": "Which paraphrase keeps the meaning: 結局・とりあえず・ぜひ・必ず?",
              "answer": "とりあえず. さしあたり = for now, until we decide otherwise. 結局 (in the end) changes the meaning to a final decision."
            }
          ],
          "keyTerms": [
            {
              "term": "ありふれた",
              "def": "commonplace = よくある — ありふれた話"
            },
            {
              "term": "おびただしい",
              "def": "enormous in number = 非常に多い — おびただしい数"
            },
            {
              "term": "ことごとく",
              "def": "all, without exception = すべて — ことごとく失敗した"
            },
            {
              "term": "かねがね",
              "def": "for a long time = 以前から — かねがね伺っております"
            },
            {
              "term": "さしあたり",
              "def": "for the time being = とりあえず"
            },
            {
              "term": "もっぱら",
              "def": "mainly, solely = 主に — もっぱらの評判"
            },
            {
              "term": "腑{ふ}に落ちない",
              "def": "unconvincing = 納得できない"
            },
            {
              "term": "気が置けない",
              "def": "easy to be with = 遠慮しなくていい"
            }
          ],
          "examTips": [
            "Substitute each option into the sentence and reread.",
            "Beware of options that share a kanji with the underlined word but mean something else."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            }
          ]
        },
        {
          "id": "1.3.2",
          "skill": "Judge whether a word is used correctly in a sentence (用法), with a focus on compound verbs and set phrases.",
          "title": "Usage questions: compound verbs and set phrases",
          "minutes": 18,
          "content": [
            {
              "type": "p",
              "text": "In 用法 you see one word and four sentences that all contain it; only one uses it naturally. The wrong sentences usually have the right general meaning but break a **collocation**, use the word with the **wrong kind of subject**, or put it in the wrong **grammar frame**. Compound verbs (複合動詞) are ideal test material because each has a narrow meaning."
            },
            {
              "type": "table",
              "headers": [
                "Compound verb",
                "Meaning",
                "Natural use",
                "Typical misuse"
              ],
              "rows": [
                [
                  "見合わせる",
                  "postpone, call off for now",
                  "運転を見合わせる",
                  "× 二つの資料を見合わせて違いを探す (use 見比べる)"
                ],
                [
                  "打ち切る",
                  "cut off, discontinue",
                  "交渉／連載を打ち切る",
                  "× 髪を打ち切る"
                ],
                [
                  "取り組む",
                  "tackle, work on",
                  "課題に取り組む",
                  "× 電車に取り組む"
                ],
                [
                  "持ち込む",
                  "bring in; take (a matter) to",
                  "議論を次回に持ち込む",
                  "× 気持ちを持ち込んで笑う"
                ],
                [
                  "食い違う",
                  "conflict, not match",
                  "証言が食い違う",
                  "× 料理を食い違う"
                ],
                [
                  "差し支える",
                  "be a problem, interfere",
                  "仕事に差し支える",
                  "× 友人を差し支える"
                ],
                [
                  "見落とす",
                  "overlook",
                  "誤りを見落とす",
                  "× 景色を見落として感動する"
                ],
                [
                  "立て替える",
                  "pay for someone for now",
                  "代金を立て替える",
                  "× 家を立て替える (that is 建て替える)"
                ]
              ]
            },
            {
              "type": "ex",
              "ja": "大雨の影響{えいきょう}で、全線{ぜんせん}の運転を見合わせております。",
              "en": "Because of the heavy rain, services on all lines are suspended for the time being."
            },
            {
              "type": "ex",
              "ja": "二人の証言{しょうげん}が食い違っているため、調査が長引いている。",
              "en": "The two people's statements conflict, so the investigation is dragging on."
            },
            {
              "type": "ex",
              "ja": "タクシー代は私が立て替えておくので、後で精算{せいさん}してください。",
              "en": "I'll pay the taxi fare for now; please settle up with me later."
            },
            {
              "type": "h",
              "text": "A four-step check for 用法"
            },
            {
              "type": "ol",
              "items": [
                "Recall the core meaning in one plain word (見合わせる = 中止して様子を見る).",
                "In each sentence, find the noun the word connects to (運転を, 顔を…).",
                "Ask whether a Japanese speaker would put those two together (collocation).",
                "Check the frame: transitive or intransitive, に or を, positive or negative context."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam tip",
              "text": "Many wrong options would be right with a different word: 家を立て替える is wrong only because the right word is 建て替える. If a sentence makes sense with a near-homophone or a sister word, it is the trap."
            },
            {
              "type": "scenario",
              "situation": "リナ writes in a report: 「体調不良が業務に差し支えないよう、早めに休みます。」 木村さん reads it.",
              "question": "Is 差し支える used correctly here?",
              "answer": "Yes. 差し支える = to interfere with / cause a problem for something, and it takes に: 業務に差し支える. The sentence means she will rest early so that feeling unwell does not affect her work."
            }
          ],
          "keyTerms": [
            {
              "term": "見合{みあ}わせる",
              "def": "to put off for now — 運転を見合わせる"
            },
            {
              "term": "打{う}ち切{き}る",
              "def": "to discontinue — 交渉を打ち切る"
            },
            {
              "term": "取{と}り組{く}む",
              "def": "to tackle — 環境問題に取り組む"
            },
            {
              "term": "食{く}い違{ちが}う",
              "def": "to conflict, differ — 意見が食い違う"
            },
            {
              "term": "差{さ}し支{つか}える",
              "def": "to interfere with — 仕事に差し支える"
            },
            {
              "term": "立{た}て替{か}える",
              "def": "to pay on someone's behalf — 代金を立て替える"
            },
            {
              "term": "見落{みお}とす",
              "def": "to overlook — ミスを見落とす"
            }
          ],
          "examTips": [
            "Find the noun each option links the word to and test the collocation.",
            "Watch for sister words and homophones (立て替える / 建て替える)."
          ],
          "sources": [
            {
              "title": "JLPT: test sections and question types",
              "url": "https://www.jlpt.jp/e/guideline/testsections.html"
            },
            {
              "title": "JMdict project (EDRDG)",
              "url": "https://www.edrdg.org/jmdict/j_jmdict.html"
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
      "question": "＿＿＿の言葉の読み方として最もよいものはどれですか。\n景気の悪化を受けて、政府は物価の上昇を＿抑制＿する方針を示した。",
      "options": [
        "おくせい",
        "よくせ",
        "ようせい",
        "よくせい"
      ],
      "answer": [
        3
      ],
      "explanation": "抑制 is よくせい: 抑 = ヨク (as in 抑圧) and 制 = セイ with a long vowel. よくせ drops the long vowel, and ようせい confuses 抑 with 要/容."
    },
    {
      "id": "d1-q2",
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "＿＿＿の言葉の読み方として最もよいものはどれですか。\n彼は長年の研究で＿培った＿知識を、地域の子どもたちのために役立てている。",
      "options": [
        "ばいった",
        "やしなった",
        "つちかった",
        "たがやった"
      ],
      "answer": [
        2
      ],
      "explanation": "培う is read つちかう: to build up knowledge or trust over time. やしなう is written 養う, and ばいった wrongly attaches okurigana to the on-reading バイ (培養)."
    },
    {
      "id": "d1-q3",
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "＿＿＿の言葉の読み方として最もよいものはどれですか。\n担当者は自分の非を＿潔く＿認め、関係者に謝罪した。",
      "options": [
        "いさぎよく",
        "きよく",
        "こころよく",
        "いさましく"
      ],
      "answer": [
        0
      ],
      "explanation": "潔い is いさぎよい: accepting something honestly without excuses. 快く (こころよく) means willingly and 勇ましく (いさましく) means bravely; both are real words with different kanji."
    },
    {
      "id": "d1-q4",
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "hard",
      "question": "＿＿＿の言葉の読み方として最もよいものはどれですか。\n新しい組織は来年四月に＿発足＿する予定だ。",
      "options": [
        "はつそく",
        "はつあし",
        "ほっそく",
        "はつぞく"
      ],
      "answer": [
        2
      ],
      "explanation": "発足 is ほっそく: 発 reads ほっ here, as in 発作 (ほっさ). はつそく follows the usual reading of 発 but is wrong here, and はつあし mixes in the kun-reading of 足."
    },
    {
      "id": "d1-q5",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "（　　）に入れるのに最もよいものはどれですか。\n交渉は行き詰まっていたが、双方が少しずつ譲歩したことで、ようやく局面を（　　）することができた。",
      "options": [
        "打診",
        "打開",
        "打算",
        "打撃"
      ],
      "answer": [
        1
      ],
      "explanation": "局面を打開する (break a deadlock) is a fixed collocation, and 行き詰まっていた (was stuck) signals it. 打診 means sounding someone out, and 打算 means selfish calculation; neither collocates with 局面."
    },
    {
      "id": "d1-q6",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "（　　）に入れるのに最もよいものはどれですか。\n売り上げは三か月連続で増えており、景気回復の（　　）が見え始めている。",
      "options": [
        "合図",
        "予告",
        "前置き",
        "兆し"
      ],
      "answer": [
        3
      ],
      "explanation": "〜の兆しが見える (signs of … appear) is the natural phrase for an early sign of change. 予告 is an announcement in advance, 前置き an introduction to a talk, and 合図 a deliberate signal; none 'appears' from data."
    },
    {
      "id": "d1-q7",
      "skill": "1.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "（　　）に入れるのに最もよいものはどれですか。\n新しい設備を導入したいが、初期費用の高さが（　　）になっている。",
      "options": [
        "ネック",
        "ニーズ",
        "ノルマ",
        "ブランク"
      ],
      "answer": [
        0
      ],
      "explanation": "ネックになる means 'is the bottleneck / sticking point', which matches the contrast が (we want it, but…). ニーズ are customer needs, ノルマ an imposed quota, ブランク a gap in time."
    },
    {
      "id": "d1-q8",
      "skill": "1.2.3",
      "type": "single",
      "difficulty": "medium",
      "question": "（　　）に入れるのに最もよいものはどれですか。\n何度も催促しているのに、注文した部品は（　　）届かない。",
      "options": [
        "いたって",
        "一向に",
        "おのずと",
        "ひたすら"
      ],
      "answer": [
        1
      ],
      "explanation": "一向に + negative = still not at all, which fits 届かない after repeated reminders. いたって modifies adjectives (いたって元気), おのずと means 'of itself', and ひたすら describes a person's effort, not a delivery."
    },
    {
      "id": "d1-q9",
      "skill": "1.2.3",
      "type": "single",
      "difficulty": "hard",
      "question": "（　　）に入れるのに最もよいものはどれですか。\n部署の統合以来、二つのチームの関係はどうも（　　）している。",
      "options": [
        "すんなり",
        "うっとり",
        "ぎくしゃく",
        "しみじみ"
      ],
      "answer": [
        2
      ],
      "explanation": "関係がぎくしゃくする = relations are strained, a natural result of a merger, and どうも hints at something not going well. すんなり (smoothly) cannot take している in this sense, and うっとり (entranced) and しみじみ (deeply felt) describe a person's feelings."
    },
    {
      "id": "d1-q10",
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "＿＿＿の言葉に意味が最も近いものはどれですか。\n休日は＿もっぱら＿読書をして過ごしている。",
      "options": [
        "たまに",
        "一緒に",
        "急いで",
        "主に"
      ],
      "answer": [
        3
      ],
      "explanation": "もっぱら means mainly or almost exclusively, so 主に is closest. たまに (occasionally) reverses the frequency."
    },
    {
      "id": "d1-q11",
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "＿＿＿の言葉に意味が最も近いものはどれですか。\n部長の説明には、どうも＿腑に落ちない＿ところがある。",
      "options": [
        "納得できない",
        "聞き取れない",
        "気に入らない",
        "思い出せない"
      ],
      "answer": [
        0
      ],
      "explanation": "腑に落ちない = something does not make sense to you, you are not convinced: 納得できない. 気に入らない (don't like it) is tempting but is about taste, not understanding."
    },
    {
      "id": "d1-q12",
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "＿＿＿の言葉に意味が最も近いものはどれですか。\n原さんとは＿気が置けない＿付き合いが続いている。",
      "options": [
        "いつも緊張する",
        "遠慮しなくていい",
        "あまり信用できない",
        "ほとんど会わない"
      ],
      "answer": [
        1
      ],
      "explanation": "気が置けない describes a relationship where you can relax and need not hold back: 遠慮しなくていい. Many learners take it as 'cannot relax' or 'cannot trust'; those are the traps."
    },
    {
      "id": "d1-q13",
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "次の言葉の使い方として最もよいものはどれですか。\n「見合わせる」",
      "options": [
        "台風の接近に伴い、本日の屋外イベントの開催を見合わせることにした。",
        "旅行の写真を家族と見合わせて、楽しかった日々を思い出した。",
        "新しい靴を買う前に、いくつかの店の値段を見合わせた。",
        "鏡で自分の顔を見合わせてから、面接会場に入った。"
      ],
      "answer": [
        0
      ],
      "explanation": "見合わせる here means to hold off / postpone for now: 開催を見合わせる. Comparing prices is 見比べる, and you look at yourself in a mirror (鏡を見る); 顔を見合わせる means two people exchange looks, not looking at your own face."
    },
    {
      "id": "d1-q14",
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "hard",
      "question": "次の言葉の使い方として最もよいものはどれですか。\n「差し支える」",
      "options": [
        "重い荷物を持つ母を、横から差し支えて歩いた。",
        "夜遅くまで起きていると、翌日の仕事に差し支える。",
        "この橋は太い柱が差し支えているので丈夫だ。",
        "友人の意見を差し支えて、計画を変更した。"
      ],
      "answer": [
        1
      ],
      "explanation": "差し支える means to interfere with or cause trouble for something, and takes に: 仕事に差し支える. The other sentences use it as if it meant 'support' (支える), which is the trap built on the shared kanji."
    },
    {
      "id": "d1-q15",
      "skill": "1.1.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "次の言葉のうち、読み方が正しいものを二つ選んでください。",
      "options": [
        "提携（ていけい）",
        "催促（さいぞく）",
        "削除（さくじょう）",
        "拡充（かくじゅう）",
        "利潤（りうるお）"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "提携 = ていけい and 拡充 = かくじゅう are correct. 催促 is さいそく (no voicing), 削除 is さくじょ (short vowel), and 潤 in a compound uses the on-reading ジュン: りじゅん."
    }
  ]
};
