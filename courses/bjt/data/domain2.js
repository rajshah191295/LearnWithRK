/* Domain 2 · Part 2 聴読解 (listening plus reading). The audio part of each item is a written script and the
   visual part (picture, chart, schedule, notice) is described in text. Everything is our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Part 2 · 聴読解 Listening and Reading",
  "weight": 25,
  "summary": "Part 2 of the BJT, 聴読解（ちょうどっかい）, combines what you hear with what you see: a picture of a situation, a table of meeting rooms, a sales chart, a schedule, a notice or a form. You must connect the two quickly, because the audio plays once and the document only makes sense through it. The part has about 30 questions in roughly 30 minutes, so speed of scanning matters as much as vocabulary. In this course the visual is written out as text (【資料】) and the audio as a script.",
  "objectives": [
    "Predict what happens next in a pictured workplace situation (状況把握問題).",
    "Find the row, slot or option in a table or schedule that matches spoken conditions (資料聴読解問題).",
    "Read Japanese business charts and describe trends with words such as 前年比, 増加, 横ばい and 割合.",
    "Combine a memo or document with a conversation to decide the right action (総合聴読解問題).",
    "Understand notices, guides and application forms (掲示, 案内, 申込書) and spot conditions and exceptions."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Link what you hear to a situation or a document",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Predict the next action from a dialogue and a pictured situation (状況把握問題).",
          "title": "状況把握問題: What Happens Next?",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "In 状況把握（じょうきょうはあく）問題 the screen shows a picture or a set of pictures (a desk, a phone message slip, four possible actions) while you hear a short conversation. The question usually asks **what the person will do next** or **which picture matches**. The picture gives you the candidates before the audio starts, so use the preview time." },
            { "type": "ol", "items": [
              "Before the audio: name each picture in a few words (copying, calling, emailing, going out).",
              "During the audio: listen for the decision, not the first idea mentioned.",
              "After the audio: check that your choice matches **who** does it and **when**."
            ]},
            { "type": "scenario", "situation": "[Document] Four pictures: (A) making copies, (B) phoning a client, (C) booking a meeting room on a PC, (D) going out to the bank.\n[Listening script] 先輩：明日の会議、資料のコピーはもう済んだ？\n後輩：はい、さっき終わりました。\n先輩：じゃあ、取引先の山口さんに、時間の確認の電話をしておいて。会議室は私が取ったから。", "question": "What will the junior employee do next?", "answer": "(B) Phone the client. The copies are already done, and the senior has booked the room. Picture (A) is the trap because copying was mentioned first." },
            { "type": "callout", "kind": "tip", "title": "Words that close a topic", "text": "もう済んだ／さっき終わりました／それは大丈夫 all mean a task is finished. Remove those pictures from the candidates as soon as you hear them." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Questions often ask about the listener, not the speaker. Underline mentally which person the question is about while the pictures are shown." }
          ],
          "keyTerms": [
            { "term": "状況把握（じょうきょうはあく）", "def": "Understanding the situation; Part 2 items built on a picture." },
            { "term": "済む（すむ）", "def": "To be finished; 「もう済んだ？」 = 'Is it done already?'" },
            { "term": "取引先（とりひきさき）", "def": "Business partner, client or supplier." },
            { "term": "確認（かくにん）", "def": "Confirmation, checking." }
          ],
          "examTips": [
            "Use the picture preview to name every option before the audio starts.",
            "Tasks reported as done are distractors.",
            "Check whose action the question asks about."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Find the item in a table or schedule that meets spoken conditions (資料聴読解問題).",
          "title": "資料聴読解問題: Tables and Schedules",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "資料聴読解（しりょうちょうどっかい）問題 shows a document such as a list of meeting rooms, a train timetable, a price list or a staff schedule, and the conversation sets **conditions**: number of people, budget, time, equipment. You must find the one row that meets them all." },
            { "type": "table", "headers": ["部屋", "定員", "プロジェクター", "料金（1時間）"], "rows": [
              ["A会議室", "6名", "なし", "2,000円"],
              ["B会議室", "10名", "あり", "4,000円"],
              ["C会議室", "12名", "なし", "3,500円"],
              ["D会議室", "20名", "あり", "6,000円"]
            ]},
            { "type": "scenario", "situation": "[Listening script] 課長：来週の打ち合わせ、8人くらいなんだ。スライドを映したいから、プロジェクターは必要だね。予算はできるだけ抑えたいな。", "question": "Which room should be booked?", "answer": "B会議室. Eight people rule out A (6 seats); a projector rules out C; between B and D, B is cheaper. D meets every need but ignores 「予算はできるだけ抑えたい」, so it is the tempting wrong answer." },
            { "type": "h", "text": "Condition words to catch" },
            { "type": "ul", "items": [
              "以上（いじょう）/ 以下（いか）: inclusive limits; 10名以上 includes 10.",
              "未満（みまん）: less than, not including; 10名未満 = up to 9.",
              "〜以内（いない）: within; 予算は5万円以内 = 50,000 yen or less.",
              "できるだけ / なるべく: as much as possible, a preference that breaks ties."
            ]},
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Cross out rows as each condition is heard. The last condition is often a preference (cheapest, earliest, nearest) that decides between two rows that both qualify." }
          ],
          "keyTerms": [
            { "term": "定員（ていいん）", "def": "Capacity; the maximum number of people." },
            { "term": "以上／以下（いじょう／いか）", "def": "Or more / or less, both inclusive." },
            { "term": "未満（みまん）", "def": "Less than, not inclusive." },
            { "term": "予算（よさん）", "def": "Budget." },
            { "term": "打ち合わせ（うちあわせ）", "def": "A working meeting to arrange details." }
          ],
          "examTips": [
            "Treat each spoken condition as a filter on the table.",
            "A preference such as できるだけ安く decides the final choice.",
            "Watch 以上 versus 未満: they differ by one at the boundary."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Read charts, documents and notices while listening",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Read Japanese business charts and trend words such as 前年比, 増加, 横ばい and 割合.",
          "title": "Reading Business Charts: 前年比, 増加, 横ばい",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Sales reports and meetings describe numbers with a small set of trend words. In the BJT a speaker describes a graph and you choose which chart matches, or you see a chart and choose the sentence that describes it correctly. Knowing the words precisely is most of the work." },
            { "type": "table", "headers": ["Word", "Reading", "Meaning"], "rows": [
              ["増加／増える", "ぞうか／ふえる", "Increase"],
              ["減少／減る", "げんしょう／へる", "Decrease"],
              ["横ばい", "よこばい", "Flat, no real change"],
              ["急増／急減", "きゅうぞう／きゅうげん", "Sharp rise / sharp fall"],
              ["前年比", "ぜんねんひ", "Compared with the previous year"],
              ["前月比", "ぜんげつひ", "Compared with the previous month"],
              ["割合／シェア", "わりあい", "Proportion, share"],
              ["上回る／下回る", "うわまわる／したまわる", "Exceed / fall below"],
              ["過去最高", "かこさいこう", "Record high"]
            ]},
            { "type": "scenario", "situation": "[Document] 売上高（百万円）: 2023年 80、2024年 100、2025年 95\n[Listening script] 部長：昨年は大きく伸びたけど、今年はわずかに減少したね。", "question": "Is the 部長's comment consistent with the data, and what is the 2025 change 前年比?", "answer": "Yes. 2024 rose by 25% (80 → 100) and 2025 fell slightly (100 → 95), which is **前年比5%減**. A statement such as 「2年連続で増加」 (two years of growth in a row) would contradict the data." },
            { "type": "callout", "kind": "warning", "title": "Base year trap", "text": "前年比120% means this year is 1.2 times last year (a 20% rise), not a 120% rise. 前年比20%増 says the same thing." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Check the units in the chart title (千円, 百万円, 件, %) before comparing numbers, and check which pair of years or months the speaker compares." }
          ],
          "keyTerms": [
            { "term": "前年比（ぜんねんひ）", "def": "Year-on-year comparison." },
            { "term": "横ばい（よこばい）", "def": "Flat; staying at about the same level." },
            { "term": "上回る（うわまわる）", "def": "To exceed a target or figure." },
            { "term": "割合（わりあい）", "def": "Ratio or share of a whole." },
            { "term": "売上高（うりあげだか）", "def": "Sales revenue." }
          ],
          "examTips": [
            "前年比120% = a 20% increase.",
            "横ばい means no meaningful change; it is not a small rise.",
            "Units in the chart heading change the meaning of every number."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Combine a document with a conversation to decide the right action (総合聴読解問題).",
          "title": "総合聴読解問題: Document plus Conversation",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "総合聴読解（そうごうちょうどっかい）問題 gives a fuller document, such as an email, a meeting agenda, a draft press release or an expense rule, and a conversation about it. Usually the conversation **adds or corrects** something the document says, and the question asks what to do now. The answer needs both sources." },
            { "type": "h", "text": "A three-step routine" },
            { "type": "ol", "items": [
              "Skim the document's heading, dates and numbers before the audio.",
              "During the audio, mark what is **changed** (変更), **added** (追加) or **removed** (削除).",
              "Answer from the updated picture, not from the document alone."
            ]},
            { "type": "scenario", "situation": "[Document] 社内研修のお知らせ: 日時 6月10日（火）14:00〜16:00、場所 5階大会議室、持ち物 ノートパソコン\n[Listening script] 総務：研修の件ですが、講師の都合で、開始が15時に変更になりました。終わりの時間は変わりません。それから、パソコンは会場で用意しますので、持って来なくて大丈夫です。", "question": "What should participants do on 10 June?", "answer": "Go to the 5th-floor large meeting room at 15:00, without a laptop; the session ends at 16:00. Answers with 14:00 or 'bring a laptop' follow the document and ignore the spoken update." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "If an option repeats the document word for word, ask whether the audio changed that detail. The BJT likes options that would have been right before the update." }
          ],
          "keyTerms": [
            { "term": "総合聴読解（そうごうちょうどっかい）", "def": "Integrated listening and reading: a document plus a conversation." },
            { "term": "変更（へんこう）", "def": "Change." },
            { "term": "追加（ついか）", "def": "Addition." },
            { "term": "削除（さくじょ）", "def": "Deletion." },
            { "term": "総務（そうむ）", "def": "General affairs department." }
          ],
          "examTips": [
            "The audio usually updates the document; answer from the update.",
            "Note which details stay the same (終わりの時間は変わりません).",
            "Options copied from the document are frequent traps."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "2.2.3",
          "skill": "Understand notices, guides and forms (掲示, 案内, 申込書), including conditions and exceptions.",
          "title": "Notices, Guides and Forms",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "Offices are full of short official texts: a notice on the lift (掲示), a guide to a new expense system (案内), an application form (申込書). They use compact written style with many kanji compounds. In the BJT you hear a colleague's question and look at the notice to find the answer." },
            { "type": "table", "headers": ["Expression", "Reading", "Meaning"], "rows": [
              ["〜のこと", "", "Must do (instruction): 事前に申請のこと"],
              ["〜は不可", "ふか", "Not allowed"],
              ["要予約", "ようよやく", "Reservation required"],
              ["〜に限る", "かぎる", "Limited to"],
              ["ただし〜", "", "However (an exception follows)"],
              ["記入例", "きにゅうれい", "Sample of a filled-in form"],
              ["押印", "おういん", "Affixing a seal"]
            ]},
            { "type": "scenario", "situation": "[Document] 【掲示】駐車場利用について: 利用は来客に限る。社員の利用は不可。ただし、重い荷物を運ぶ場合は、総務課に事前申請のこと。\n[Listening script] 社員：明日、展示会の機材を車で運びたいんだけど、会社の駐車場、使えるかな。", "question": "What should the employee do?", "answer": "Apply to the 総務課 in advance. Staff normally cannot use the car park, but the ただし clause makes an exception for carrying heavy loads with prior application. Answering 'No, staff cannot use it' stops before the exception." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "In a notice, ただし and 〜を除く (except) are where the answer usually hides. Read the line after them twice." }
          ],
          "keyTerms": [
            { "term": "掲示（けいじ）", "def": "A posted notice." },
            { "term": "申込書（もうしこみしょ）", "def": "Application form." },
            { "term": "申請（しんせい）", "def": "Formal application or request for approval." },
            { "term": "ただし", "def": "However; introduces an exception or condition." },
            { "term": "要予約（ようよやく）", "def": "Reservation required." }
          ],
          "examTips": [
            "The exception after ただし usually decides the answer.",
            "Learn notice style endings: 〜のこと, 〜は不可, 〜に限る.",
            "Match the person in the audio to the group the notice addresses (社員, 来客, 新入社員)."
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
      "id": "d2-q01", "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "[Document] Four pictures: (A) sending a fax, (B) printing a report, (C) making tea for guests, (D) calling a taxi.\n[Listening script] 課長：お客様、そろそろお帰りになるから、タクシーを1台呼んでくれる？お茶はもういいよ。\nWhat will the listener do?",
      "options": ["(A) Send a fax", "(B) Print a report", "(C) Make tea for the guests", "(D) Call a taxi"],
      "answer": [3],
      "explanation": "The 課長 asks for a taxi for the departing guests and says tea is no longer needed (お茶はもういい). Picture (C) is the trap because tea is mentioned, but もういい cancels it."
    },
    {
      "id": "d2-q02", "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "[Document] A phone memo on a desk: 「佐々木様（西日本物産）より　14:20　お電話あり。折り返しお願いします。」\n[Listening script] 同僚：あ、そのメモ、佐々木様からなんだけど、さっきもう一度お電話があって、明日の朝こちらから掛け直してほしいって。\nWhat should the memo's owner do?",
      "options": ["Call 佐々木様 back immediately", "Call 佐々木様 tomorrow morning", "Wait for 佐々木様 to call again", "Send 佐々木様 an email today"],
      "answer": [1],
      "explanation": "The memo said to call back, but the colleague reports a second call: 佐々木様 wants a call tomorrow morning. Calling immediately follows the old memo and ignores the update."
    },
    {
      "id": "d2-q03", "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "[Document] 新幹線 東京発 大阪行: のぞみ1号 7:00発→9:30着 14,500円 / のぞみ3号 7:30発→10:00着 14,500円 / ひかり5号 7:10発→10:05着 13,800円 / こだま7号 6:50発→10:50着 11,000円\n[Listening script] 部長：大阪の会議は10時半からだから、駅から会場まで20分かかるとして、10時15分までには着きたいな。料金は気にしなくていいけど、なるべく遅く出たい。\nWhich train fits?",
      "options": ["のぞみ1号", "のぞみ3号", "ひかり5号", "こだま7号"],
      "answer": [1],
      "explanation": "Trains arriving by 10:15 are のぞみ1号, のぞみ3号 and ひかり5号; こだま arrives too late. Among those, the latest departure is のぞみ3号 at 7:30. ひかり5号 is tempting because it is cheaper, but the 部長 said price does not matter."
    },
    {
      "id": "d2-q04", "skill": "2.1.2", "type": "multi", "difficulty": "hard",
      "question": "[Document] 仕出し弁当メニュー: 幕の内 1,200円（10個以上で注文可） / 和風 900円（5個以上） / 洋風 1,000円（5個以上） / 特上 2,500円（3個以上）\n[Listening script] 課長：明日の昼、来客を含めて8人分お弁当を頼みたいんだ。1人1,000円以内で、全員同じものにしよう。\nWhich TWO menus meet all the conditions? (Select two.)",
      "options": ["幕の内", "和風", "洋風", "特上", "None of them"],
      "answer": [1, 2],
      "explanation": "Eight boxes at 1,000 yen or less (以内 includes 1,000): 和風 (900円, min 5) and 洋風 (1,000円, min 5) both qualify. 幕の内 needs at least 10 boxes and costs more, and 特上 is far over budget."
    },
    {
      "id": "d2-q05", "skill": "2.2.1", "type": "single", "difficulty": "easy",
      "question": "[Document] 問い合わせ件数: 1月 210件、2月 205件、3月 212件\nWhich sentence describes the data best?",
      "options": ["問い合わせ件数は急増している。", "問い合わせ件数はほぼ横ばいである。", "問い合わせ件数は毎月減少している。", "3月は1月の2倍になった。"],
      "answer": [1],
      "explanation": "The figures move between 205 and 212, so ほぼ横ばい (roughly flat) fits. 急増 means a sharp rise, and 毎月減少 is wrong because March went up again."
    },
    {
      "id": "d2-q06", "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "[Listening script] 部長：今年度の売上は前年比125%、つまり過去最高となりました。\nLast year's sales were 400 million yen. What were this year's sales?",
      "options": ["425 million yen", "500 million yen", "525 million yen", "900 million yen"],
      "answer": [1],
      "explanation": "前年比125% means this year is 1.25 times last year: 400 × 1.25 = 500 million yen. 525 (adding 125) and 900 (reading it as a 125% increase) are common misreadings of 前年比."
    },
    {
      "id": "d2-q07", "skill": "2.2.1", "type": "multi", "difficulty": "hard",
      "question": "[Document] 地域別売上の割合（今年）: 関東 45%、関西 30%、九州 15%、その他 10%。昨年: 関東 50%、関西 25%、九州 15%、その他 10%。\nWhich TWO statements are supported by the data? (Select two.)",
      "options": ["関西の割合は昨年を上回った。", "関東の割合は昨年より増加した。", "九州の割合は横ばいだった。", "関東の売上額は確実に減少した。", "その他の割合は急増した。"],
      "answer": [0, 2],
      "explanation": "関西 rose from 25% to 30% (上回った) and 九州 stayed at 15% (横ばい). 関東's share fell, but shares alone cannot prove the sales amount fell, because total sales may have grown; that is the subtle trap."
    },
    {
      "id": "d2-q08", "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "[Document] 出張旅費規程（抜粋）: 宿泊費の上限 1泊10,000円。領収書は出張後1週間以内に経理課へ提出。\n[Listening script] 経理：今月から、宿泊費の上限が1万2千円に上がりました。提出先も、経理課ではなく各部の部長になりましたので、ご注意ください。\nAn employee stayed one night at a hotel costing 11,500 yen. What is correct?",
      "options": ["11,500 yen is over the limit; submit the receipt to 経理課", "11,500 yen is within the limit; submit the receipt to the department head", "11,500 yen is within the limit; submit the receipt to 経理課", "Only 10,000 yen is paid; submit the receipt to the department head"],
      "answer": [1],
      "explanation": "The spoken update raises the limit to 12,000 yen and moves submission to each department head, so 11,500 yen is covered and goes to the 部長. The options with 経理課 or a 10,000 yen cap follow the outdated document."
    },
    {
      "id": "d2-q09", "skill": "2.2.2", "type": "single", "difficulty": "hard",
      "question": "[Document] 会議の議題: ①新製品の価格（15分） ②販売店キャンペーン（20分） ③来期の採用計画（25分）\n[Listening script] 司会：本日は人事部長が急用で欠席のため、3番目の議題は来週に回します。その代わり、1番目の議題に時間を多めに取りたいと思います。\nWhich agenda items will be discussed today?",
      "options": ["Only the hiring plan", "Pricing and the dealer campaign", "All three items as planned", "Pricing and the hiring plan"],
      "answer": [1],
      "explanation": "Item ③ (hiring plan) moves to next week because the HR head is absent, leaving pricing (with extra time) and the dealer campaign. 'All three as planned' ignores the spoken change."
    },
    {
      "id": "d2-q10", "skill": "2.2.3", "type": "single", "difficulty": "easy",
      "question": "[Document] 【お知らせ】3階給湯室は、工事のため11月5日（水）〜7日（金）使用不可。期間中は4階給湯室をご利用ください。\nOn 6 November, where can staff make tea?",
      "options": ["In the 3rd-floor kitchenette", "In the 4th-floor kitchenette", "Nowhere in the building", "Only after 7 November in the 3rd-floor kitchenette"],
      "answer": [1],
      "explanation": "The 3rd-floor kitchenette is closed (使用不可) from 5 to 7 November, and the notice directs staff to the 4th floor. The last option is true about the reopening but does not answer where tea can be made on the 6th."
    },
    {
      "id": "d2-q11", "skill": "2.2.3", "type": "multi", "difficulty": "medium",
      "question": "[Document] 社内英会話講座 申込案内: 対象 入社2年目以上の社員。定員20名（先着順）。受講料 会社負担。ただし、出席率が8割未満の場合は自己負担とする。申込は10月15日まで、所属長の承認を得た上で人事部へ。\nWhich TWO statements are correct? (Select two.)",
      "options": ["New employees in their first year can apply", "Applicants need their manager's approval before applying", "If attendance is below 80%, the employee pays the fee", "Places are given by lottery", "Applications are sent to each manager"],
      "answer": [1, 2],
      "explanation": "The form requires approval from 所属長 first (承認を得た上で) and makes the fee personal if attendance is under 80% (8割未満). It is for second-year staff and above, uses 先着順 (first come, first served), not a lottery, and goes to 人事部, not the manager."
    },
    {
      "id": "d2-q12", "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "[Document] 今週の予定表（営業部 高橋）: 月 終日外出 / 火 午前 会議・午後 在席 / 水 午前 在席・午後 出張 / 木 終日出張 / 金 終日在席\n[Listening script] 取引先：高橋さんと30分ほど直接お会いしたいのですが、できれば今週の早いうちに、午後でお願いできますか。\nWhen should the meeting be proposed?",
      "options": ["Monday afternoon", "Tuesday afternoon", "Wednesday afternoon", "Friday afternoon"],
      "answer": [1],
      "explanation": "高橋 is in the office on Tuesday afternoon, Wednesday morning and all Friday. The client wants an afternoon slot early in the week, so Tuesday afternoon fits. Friday afternoon is possible but not 早いうち, and Wednesday afternoon is a business trip."
    }
  ]
};
