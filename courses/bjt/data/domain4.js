/* Domain 4 of the BJT course: Business Japanese skills (敬語, writing and workplace etiquette).
   Everything is our own writing: explanations, dialogues, emails and questions (CONTRIBUTING.md).
   Content blocks: p, h, ul, ol, table, callout, scenario. **bold** works inside text. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "Business Japanese Skills (敬語, Writing and Workplace Etiquette)",
  "weight": 20,
  "summary": "This domain is cross-cutting: the BJT has no separate section called 'keigo' or 'etiquette', yet every part of the test (聴解, 聴読解 and 読解) quietly checks it. A listening item may hinge on whether a receptionist treats their own manager as ウチ, a reading item may ask you to spot the unnatural line in an email, and an audio-plus-document item may test whether you know who sits where in a taxi. You will learn the three types of 敬語 and the most common mistakes, the fixed structure of business emails and documents, and the routines of phone calls, meetings, visits and office vocabulary. Master these and many 'which response is most appropriate?' questions become quick points.",
  "objectives": [
    "Choose the correct 尊敬語, 謙譲語 or 丁寧語 form of common verbs, and apply the ウチ/ソト rule when talking about your own company to outsiders.",
    "Spot and correct typical keigo errors such as 二重敬語, バイト敬語 and overuse of させていただく.",
    "Read and write a business email with the standard parts: 件名, 宛名, greeting, 名乗り, body, closing and signature.",
    "Recognize the purpose and structure of common business documents (稟議書, 報告書, 議事録, 依頼状, お詫び状).",
    "Handle a business phone call: answering, transferring, responding when the person is out, taking a message and confirming by 復唱.",
    "Apply meeting, visit and seating etiquette (報連相, 名刺交換, 上座・下座, アポイント) to choose the most appropriate action in a scenario.",
    "Understand everyday office vocabulary for departments, job titles, approvals, scheduling and billing."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "敬語 (honorific language): choose the right level of politeness for the listener and the person being talked about",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Choose the correct 尊敬語, 謙譲語 or 丁寧語 form and apply the ウチ/ソト rule when speaking about your own company to outsiders.",
          "title": "Respectful, Humble and Polite Forms (尊敬語・謙譲語・丁寧語) and ウチ/ソト",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Business Japanese uses three main kinds of 敬語. **尊敬語（そんけいご）** raises the person who does the action (a customer, a client, your boss when talking inside the company). **謙譲語（けんじょうご）** lowers yourself or your side so that the other person is relatively raised. **丁寧語（ていねいご）** is the neutral polite style with です/ます and ございます, which makes the whole sentence polite to the listener. The Agency for Cultural Affairs guideline 敬語の指針 splits 謙譲語 further (謙譲語I and 謙譲語II/丁重語, plus 美化語), but for the BJT the three-way split plus the ウチ/ソト rule is what you use most." },
            { "type": "table", "headers": ["Plain verb", "尊敬語 (raise the other person)", "謙譲語 (lower yourself)", "丁寧語"], "rows": [
              ["いる (be)", "いらっしゃる / おいでになる", "おる", "います"],
              ["行く (go)", "いらっしゃる", "伺う（うかがう）/ 参る（まいる）", "行きます"],
              ["来る (come)", "いらっしゃる / お越しになる / お見えになる", "参る", "来ます"],
              ["言う (say)", "おっしゃる", "申す / 申し上げる", "言います"],
              ["見る (see)", "ご覧になる", "拝見する（はいけんする）", "見ます"],
              ["食べる・飲む", "召し上がる（めしあがる）", "いただく", "食べます・飲みます"],
              ["する (do)", "なさる", "いたす", "します"],
              ["知る (know)", "ご存じだ（ごぞんじだ）", "存じる（ぞんじる）/ 存じ上げる", "知っています"],
              ["会う (meet)", "お会いになる", "お目にかかる", "会います"],
              ["もらう (receive)", "お受け取りになる", "いただく / 頂戴する（ちょうだいする）", "もらいます"]
            ]},
            { "type": "p", "text": "Verbs without a special form follow patterns: 尊敬語 **お/ご〜になる** (お待ちになる, ご利用になる) or **〜れる/られる** (書かれる, lighter in tone), and 謙譲語 **お/ご〜する/いたす** (お持ちします, ご案内いたします)." },
            { "type": "p", "text": "**The ウチ/ソト rule.** Who counts as 'your side' changes with the listener. Inside your company you use 尊敬語 for your manager: 「田中部長はもうお帰りになりましたか。」 But when you speak to someone from **outside** (a client, a supplier, a caller), your whole company becomes ウチ, so your own boss is lowered like yourself: no さん, no title after the name, and 謙譲語. The model sentence is **「田中は席を外しております。」** (Tanaka is away from the desk), not 「田中部長はいらっしゃいません」." },
            { "type": "ul", "items": [
              "To outsiders, put the title before the name or drop it: 「部長の田中が申しておりました」.",
              "Refer to your company humbly as 弊社（へいしゃ）or わたくしども, and to the other company as 御社（おんしゃ, spoken）or 貴社（きしゃ, written）.",
              "Family members follow the same rule: to outsiders, 父・母, not お父さん・お母さん."
            ]},
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "In 聴解 items, first decide **who is the listener** and **whose side each person is on**. If a receptionist says 「山本課長はいらっしゃいません」 to a caller from another company, that choice is wrong even though the keigo itself is grammatically 'polite'." },
            { "type": "scenario", "situation": "A client, Ms. Ito of Hikari Trading, visits your office and asks: 「村上部長はいらっしゃいますか。」 Your manager Murakami has gone to a meeting outside and returns at 3 p.m.", "question": "How should you answer?", "answer": "「申し訳ございません。村上はただいま外出しておりまして、3時に戻る予定でございます。」 Murakami is ウチ when you talk to a client, so drop 部長, use おる/〜ております, and add 申し訳ございません as a cushion. Repeating the client's 尊敬語 (いらっしゃいます) about your own boss is the classic trap." }
          ],
          "keyTerms": [
            { "term": "尊敬語（そんけいご）", "def": "Respectful language that raises the person who performs the action, e.g. いらっしゃる, おっしゃる, ご覧になる." },
            { "term": "謙譲語（けんじょうご）", "def": "Humble language that lowers the speaker or the speaker's side, e.g. 伺う, 申す, 拝見する." },
            { "term": "丁寧語（ていねいご）", "def": "Polite style (です/ます, ございます) that shows respect to the listener." },
            { "term": "ウチ/ソト", "def": "In-group and out-group. To outsiders, your own company members, including bosses, are treated as in-group and spoken of humbly." },
            { "term": "弊社（へいしゃ）/ 御社（おんしゃ）・貴社（きしゃ）", "def": "Humble word for 'our company' and respectful words for 'your company' (御社 in speech, 貴社 in writing)." },
            { "term": "ご存じ（ごぞんじ）/ 存じる（ぞんじる）", "def": "Respectful and humble forms of 知る (to know)." }
          ],
          "examTips": [
            "Questions often hide the answer in one verb: 伺う vs いらっしゃる, or 拝見する vs ご覧になる. Ask yourself whose action the verb describes.",
            "When an outsider is the listener, any option that uses さん, a title after the name or 尊敬語 for your own colleague is almost certainly wrong.",
            "いただく is humble (your action of receiving or eating); 召し上がる is respectful (the guest's eating). Mixing them up is a common distractor."
          ],
          "sources": [
            { "title": "敬語の指針 (文化審議会答申, Agency for Cultural Affairs)", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf" },
            { "title": "BJTビジネス日本語能力テスト (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "4.1.2",
          "skill": "Spot and correct common keigo errors such as 二重敬語, バイト敬語, overuse of させていただく and 尊敬語 used for your own side.",
          "title": "Common Keigo Errors (二重敬語, バイト敬語 and させていただく)",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "Many keigo mistakes come from trying **too hard** to be polite. The BJT likes to offer an option that sounds extra polite but is actually unnatural or wrong, next to a simpler option that is correct. Learn the four error families below and you can eliminate distractors quickly." },
            { "type": "p", "text": "**Error 1: 二重敬語（にじゅうけいご）, double honorifics.** A 二重敬語 stacks two honorifics of the same kind on one word. おっしゃる is already 尊敬語, so adding られる gives **おっしゃられる** (wrong). Likewise ご覧になられる, お帰りになられる. On the humble side, 「お伺いさせていただきます」 piles 伺う + お〜する-style + させていただく; plain 「伺います」 is better. Note that 敬語の指針 accepts a few doubled forms as established custom (お伺いする, お召し上がりになる), but the safe exam choice is the simple correct form." },
            { "type": "table", "headers": ["Unnatural", "Natural", "Why"], "rows": [
              ["部長がおっしゃられました", "部長がおっしゃいました", "おっしゃる is already 尊敬語; られる doubles it."],
              ["資料をご覧になられましたか", "資料をご覧になりましたか", "ご覧になる is already 尊敬語."],
              ["明日お伺いさせていただきます", "明日伺います / お伺いします", "Three humble layers; one is enough."],
              ["こちらがご注文の品になります", "こちらがご注文の品でございます", "バイト敬語: なります means 'becomes'; use でございます."],
              ["ご注文は以上でよろしかったでしょうか", "ご注文は以上でよろしいでしょうか", "バイト敬語: the past た is unnecessary for a present confirmation."],
              ["1万円からお預かりします", "1万円お預かりします", "バイト敬語: から is redundant."],
              ["（取引先に）佐藤部長がおっしゃっていました", "部長の佐藤が申しておりました", "尊敬語 used for your own side in front of an outsider."]
            ]},
            { "type": "ul", "items": [
              "**Error 2: バイト敬語** (also called コンビニ敬語 or マニュアル敬語) are service-counter habits such as 「〜になります」「〜でよろしかったでしょうか」「〜のほう」. They sound casual or odd in a business meeting.",
              "**Error 3: させていただく overuse.** させていただく literally means 'do with your permission and to my benefit'. It fits when you really need the listener's permission or receive a favour: 「本日は早退させていただけますでしょうか」. It is overused in 「説明させていただきます」 repeated in every sentence, or 「休ませていただいております」 about a company holiday that needs nobody's permission (「休業しております」 is enough).",
              "**い抜き/ら抜き** and casual words (すいません, 了解です to a superior) also count as register errors; prefer 申し訳ございません and 承知いたしました／かしこまりました."
            ]},
            { "type": "p", "text": "**Error 4: wrong direction.** Using 謙譲語 for the customer (「受付で伺ってください」: 伺う lowers the customer) or 尊敬語 for yourself (「私がご覧になります」) is the most serious mistake. Correct: 「受付でお尋ねください」「私が拝見します」." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "When two options differ only in politeness, do not automatically pick the longer one. Check for doubled honorifics, a misplaced なります or よろしかった, and the direction of each verb. The BJT rewards the **appropriate** form, not the most elaborate one." },
            { "type": "scenario", "situation": "A new employee writes to a client: 「先日は弊社の新製品をご覧になられ、誠にありがとうございました。来週、改めてお伺いさせていただきます。」", "question": "What two fixes would you make?", "answer": "Change ご覧になられ to **ご覧いただき** (or ご覧になり) to remove the double honorific, and change お伺いさせていただきます to **伺います** or お伺いいたします. Both versions are polite and natural; the originals sound clumsy rather than respectful." }
          ],
          "keyTerms": [
            { "term": "二重敬語（にじゅうけいご）", "def": "Using two honorifics of the same kind on one word, e.g. おっしゃられる, ご覧になられる." },
            { "term": "バイト敬語 / マニュアル敬語", "def": "Service-counter expressions such as 〜になります and 〜でよろしかったでしょうか that are inappropriate in business settings." },
            { "term": "させていただく", "def": "Humble 'do with your permission'; correct when permission or a favour is involved, but often overused." },
            { "term": "承知いたしました（しょうちいたしました）", "def": "Humble 'understood'; the business replacement for 了解です or わかりました." },
            { "term": "でございます", "def": "The polite (丁寧語) form of です, used instead of 〜になります in service and business speech." }
          ],
          "examTips": [
            "If an option contains おっしゃられる, ご覧になられる or お越しになられる, it is a 二重敬語 distractor.",
            "〜になります is only correct when something really changes: 「4月から料金が1,000円になります」 is fine; 「こちらが資料になります」 is not.",
            "Treat repeated させていただく as a warning sign, especially when no permission is involved."
          ],
          "sources": [
            { "title": "敬語の指針 (文化審議会答申, Agency for Cultural Affairs)", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf" },
            { "title": "BJTビジネス日本語能力テスト (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        }
      ]
    },
    {
      "id": "4.2",
      "title": "Business writing: read and write emails and documents in the expected structure and register",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Read and write a business email with the standard structure (件名, 宛名, greeting, 名乗り, body, closing, signature) and suitable cushion words.",
          "title": "Business Email Structure (ビジネスメールの構成)",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Japanese business emails follow a predictable order. Because the order is fixed, BJT 読解 questions can ask 'where should this sentence go?' or 'which part is inappropriate?' Knowing the template lets you read fast and spot the odd line." },
            { "type": "ol", "items": [
              "**件名（けんめい）**: specific and short, often with a bracket: 【ご確認のお願い】11月分お見積りについて.",
              "**宛名（あてな）**: company, department, name. Use **様** for a person and **御中（おんちゅう）** for a company or department. Never both: 「営業部 御中 鈴木様」 is wrong; write 「営業部 鈴木様」.",
              "**挨拶**: 「いつもお世話になっております。」 to outsiders. 「お疲れ様です。」 is for colleagues inside the company.",
              "**名乗り（なのり）**: 「株式会社ミライ技研の山下でございます。」",
              "**本文**: purpose first, then details. Use 下記（かき）and 記 for lists of dates or items.",
              "**結び（むすび）**: 「何卒（なにとぞ）よろしくお願いいたします。」 or 「ご検討のほど、よろしくお願いいたします。」",
              "**署名（しょめい）**: name, company, department, phone, email."
            ]},
            { "type": "h", "text": "Cushion words (クッション言葉) and useful phrases" },
            { "type": "table", "headers": ["Expression", "Use"], "rows": [
              ["恐れ入りますが（おそれいりますが）", "Before a request or question: 恐れ入りますが、ご確認いただけますでしょうか。"],
              ["お手数ですが（おてすうですが）／お手数をおかけしますが", "When asking someone to do extra work."],
              ["あいにく", "Before bad news: あいにく、その日は先約がございます。"],
              ["差し支えなければ（さしつかえなければ）", "'If you don't mind', before a personal or optional request."],
              ["取り急ぎ（とりいそぎ）", "'For now, quickly': 取り急ぎ、受領のご連絡まで。Fine for a quick acknowledgement; avoid it to someone very senior or in an apology."],
              ["恐縮（きょうしゅく）ですが", "Very polite 'I'm sorry to trouble you, but'."]
            ]},
            { "type": "callout", "kind": "example", "title": "Model email (our own)", "text": "件名：【日程調整のお願い】新システムご説明の件 / 株式会社ハルカ物産 総務部 森様 / いつもお世話になっております。株式会社ミライ技研の山下でございます。先日お話しした新システムについて、ご説明の機会をいただきたく、ご連絡いたしました。恐れ入りますが、下記の候補日からご都合のよい日時をお知らせいただけますでしょうか。（候補日：12月8日 午後／12月10日 午前）お忙しいところ恐縮ですが、何卒よろしくお願いいたします。" },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Email questions often test the **opening line** and the **宛名**. Watch for 御中 + 様 together, お疲れ様です sent to an outside client, and a missing 名乗り. Also check that the 件名 matches the body; a mismatched subject is a common 'what is wrong' answer." },
            { "type": "scenario", "situation": "You receive a large file from a client late on Friday and you cannot review it until Monday.", "question": "What short reply is appropriate?", "answer": "「資料をお送りいただき、ありがとうございます。内容を確認のうえ、週明けに改めてご連絡いたします。取り急ぎ、受領のご連絡まで。」 It thanks the sender, confirms receipt and sets an expectation. 取り急ぎ is acceptable here because the purpose is a quick acknowledgement." }
          ],
          "keyTerms": [
            { "term": "件名（けんめい）", "def": "Email subject line; should state the topic specifically." },
            { "term": "御中（おんちゅう）", "def": "Honorific added to a company or department name when no individual is named; not combined with 様." },
            { "term": "お世話になっております", "def": "Standard opening greeting to people outside the company." },
            { "term": "名乗り（なのり）", "def": "Stating your company and name at the start of an email or call." },
            { "term": "クッション言葉", "def": "Softening phrases such as 恐れ入りますが and お手数ですが placed before requests or refusals." },
            { "term": "取り急ぎ（とりいそぎ）", "def": "'In haste, for now'; used for quick acknowledgements, not for formal or apologetic messages." },
            { "term": "署名（しょめい）", "def": "Signature block with name, company and contact details." }
          ],
          "examTips": [
            "様 for people, 御中 for organizations; any option combining them is wrong.",
            "お疲れ様です is internal; to clients start with いつもお世話になっております (or 初めてご連絡いたします for a first contact).",
            "Requests should be softened (恐れ入りますが, お手数ですが) and phrased as questions such as 〜いただけますでしょうか rather than commands."
          ],
          "sources": [
            { "title": "BJTビジネス日本語能力テスト (official site)", "url": "https://www.kanken.or.jp/bjt/" },
            { "title": "敬語の指針 (文化審議会答申, Agency for Cultural Affairs)", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf" }
          ]
        },
        {
          "id": "4.2.2",
          "skill": "Recognize the purpose and structure of common business documents and read them efficiently by finding the conclusion and 5W1H.",
          "title": "Business Documents (稟議書, 報告書, 議事録 and Letters)",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "BJT 読解 and 聴読解 items often show a short document (a memo, a report, minutes or a formal letter) and ask what it is for, who must act, or what was decided. Knowing what each document type is supposed to contain tells you **where to look** for the answer." },
            { "type": "table", "headers": ["Document", "Purpose", "Key things to find"], "rows": [
              ["稟議書（りんぎしょ）", "Asks several managers in turn to approve a proposal (a purchase, a contract, hiring).", "件名, 目的, 金額, 理由, approval stamps (決裁欄)."],
              ["報告書（ほうこくしょ）", "Reports results: a business trip, sales, an incident.", "結論, 経緯, 今後の対応."],
              ["議事録（ぎじろく）", "Records a meeting.", "日時, 出席者, 議題, 決定事項, 宿題/担当者 and 期限."],
              ["依頼状（いらいじょう）", "Formal request letter to another company.", "What is asked, by when, why."],
              ["お詫び状（おわびじょう）", "Formal apology letter.", "Apology, cause, countermeasure, repeated apology."],
              ["見積書・請求書", "Quotation and invoice.", "金額, 納期, 支払期限."]
            ]},
            { "type": "h", "text": "Two writing principles: 結論から and 5W1H" },
            { "type": "ul", "items": [
              "**結論から（けつろんから）**: put the conclusion first, then reasons and details. A report that starts 「結論から申し上げますと、A案を推奨いたします。」 is model Japanese business style.",
              "**5W1H**: いつ・どこで・だれが・なにを・なぜ・どのように. Good reports and minutes answer all six; questions often ask which one is missing.",
              "Use 箇条書き（かじょうがき, bullet points）and numbers rather than long sentences."
            ]},
            { "type": "h", "text": "Formal letters: 拝啓・敬具 and 時候の挨拶" },
            { "type": "p", "text": "Paper letters (依頼状, お詫び状, invitations) open with a 頭語（とうご）and close with a matching 結語（けつご）: **拝啓（はいけい）… 敬具（けいぐ）** is standard; 謹啓（きんけい）… 謹白（きんぱく）is more formal. After 拝啓 comes a **時候の挨拶（じこうのあいさつ）**, a seasonal greeting such as 「新緑の候（しんりょくのこう）」 in May or 「師走の候（しわすのこう）」 in December, followed by 「貴社ますますご清栄（せいえい）のこととお喜び申し上げます。」 Apology letters often skip the seasonal greeting and start with 前略 or go straight to the apology. Emails normally do not use 拝啓/敬具 at all." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "For a 議事録 question, scan straight to 決定事項 and the person in charge (担当). For a 稟議書, the answer is usually in 目的 or 金額. For a letter, the first sentence after the greetings (「さて、」) is where the real purpose begins." },
            { "type": "scenario", "situation": "Your team wants to buy ten new laptops costing 1.5 million yen. Your manager says: 「じゃあ、稟議を上げておいて。」", "question": "What are you being asked to do?", "answer": "Prepare a 稟議書: a document stating the purpose, cost, reason and expected effect of the purchase, and route it through the approval chain (課長 → 部長 → ...) until the person with authority gives 決裁. It is not a report of something already done; it is a request for approval before spending." }
          ],
          "keyTerms": [
            { "term": "稟議書（りんぎしょ）", "def": "A proposal circulated to managers for approval before an action such as a purchase." },
            { "term": "議事録（ぎじろく）", "def": "Minutes of a meeting, listing attendees, agenda, decisions and action items." },
            { "term": "報告書（ほうこくしょ）", "def": "A report on results or events, ideally starting with the conclusion." },
            { "term": "お詫び状（おわびじょう）", "def": "A formal letter of apology explaining cause and countermeasures." },
            { "term": "拝啓（はいけい）/ 敬具（けいぐ）", "def": "Standard opening and closing words of a formal letter; they must be used as a pair." },
            { "term": "時候の挨拶（じこうのあいさつ）", "def": "Seasonal greeting placed after 拝啓 in a formal letter." }
          ],
          "examTips": [
            "Learn which document goes with which verb: 稟議を上げる/回す, 議事録をとる/作成する, 報告書を提出する.",
            "If asked what a document is for, the title and the sentence after 「さて、」 usually settle it.",
            "拝啓 pairs with 敬具; an option pairing 拝啓 with 草々 or 謹白 is a mismatch."
          ],
          "sources": [
            { "title": "BJTビジネス日本語能力テスト (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        }
      ]
    },
    {
      "id": "4.3",
      "title": "Workplace interaction: handle calls, meetings, visits and office vocabulary appropriately",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Handle a business phone call: answer with 名乗り, transfer the call, respond when the person is out, take a message and confirm by 復唱.",
          "title": "Phone Etiquette (電話応対)",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Phone calls are one of the most common settings in BJT 聴解. The flow is almost always the same, so the test asks you to choose the most appropriate **next line**. Learn the standard phrases for each step." },
            { "type": "table", "headers": ["Step", "Typical phrase"], "rows": [
              ["Answer and 名乗る", "「お電話ありがとうございます。ミライ技研営業部の山下でございます。」 (after 3+ rings: 「お待たせいたしました。」)"],
              ["Greet the caller", "「いつもお世話になっております。」"],
              ["取り次ぎ (transfer)", "「鈴木でございますね。少々お待ちください。」"],
              ["Person is out (不在)", "「申し訳ございません。あいにく鈴木はただいま席を外しております／外出しております／本日休みをいただいております。」"],
              ["Offer options", "「戻りましたら、こちらから折り返しお電話いたしましょうか。」「よろしければ、ご伝言を承りましょうか。」"],
              ["Take a 伝言 and 復唱", "「念のため、復唱いたします。〇〇社の田村様、お電話番号は03-XXXX-XXXX、明日の会議の時間変更の件でございますね。」"],
              ["Close", "「わたくし、山下が承りました。失礼いたします。」 Let the caller hang up first."]
            ]},
            { "type": "h", "text": "Key points" },
            { "type": "ul", "items": [
              "Your colleague is ウチ: say 鈴木, not 鈴木課長 or 鈴木さん, and never いらっしゃいません.",
              "Do not give the reason for absence in detail or a colleague's private mobile number; give a return time if you know it.",
              "**折り返し（おりかえし）** means calling back. The polite offer is for your side to call back, not to ask the caller to call again.",
              "**復唱（ふくしょう）** means repeating key information (name, number, date, matter) to confirm it. Always state your own name at the end so the caller knows who took the message.",
              "If you can't hear: 「恐れ入りますが、お電話が少々遠いようでございます。」 Avoid 「もしもし」 repeatedly or 「聞こえません」."
            ]},
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "When the colleague is out, the best option usually does three things: apologizes (申し訳ございません／あいにく), states the situation humbly (〜ております), and offers a next step (折り返し or 伝言). An option that just says when they will be back and asks the caller to call again is usually the weaker choice." },
            { "type": "scenario", "situation": "「お電話ありがとうございます。アオバ商事総務部でございます。」 Caller: 「ニシキ工業の大川と申します。佐々木部長はいらっしゃいますか。」 Sasaki is in a meeting until 4 p.m.", "question": "What is the best reply?", "answer": "「ニシキ工業の大川様でいらっしゃいますね。いつもお世話になっております。申し訳ございません、佐々木はただいま会議中でございまして、4時に終わる予定です。終わり次第、こちらから折り返しお電話いたしましょうか。」 It confirms the caller, treats Sasaki as ウチ, gives a time and offers a callback." }
          ],
          "keyTerms": [
            { "term": "取り次ぎ（とりつぎ）", "def": "Passing a call or visitor on to the right person." },
            { "term": "不在（ふざい）", "def": "Being absent or away; 席を外す (away from desk), 外出 (out of the office), 休み (off)." },
            { "term": "伝言（でんごん）", "def": "A message left for someone; 伝言を承る（うけたまわる）= humbly take a message." },
            { "term": "折り返し（おりかえし）", "def": "Calling back; 折り返しお電話いたします = I/we will call you back." },
            { "term": "復唱（ふくしょう）", "def": "Repeating key details back to confirm them." },
            { "term": "承る（うけたまわる）", "def": "Humble form of 聞く/受ける; used when receiving a message or order." }
          ],
          "examTips": [
            "Listen for the caller's name and company; good responses repeat them with 様 to confirm.",
            "復唱 is the expected step after receiving numbers, dates or names; an option that skips it may be the 'what should the person do next?' answer.",
            "The listener who hangs up last is the one receiving the call or the junior party; the caller (or senior) hangs up first."
          ],
          "sources": [
            { "title": "BJTビジネス日本語能力テスト (official site)", "url": "https://www.kanken.or.jp/bjt/" },
            { "title": "敬語の指針 (文化審議会答申, Agency for Cultural Affairs)", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf" }
          ]
        },
        {
          "id": "4.3.2",
          "skill": "Apply meeting, 報連相, visit, business-card and seating etiquette to choose the most appropriate action in a workplace scenario.",
          "title": "Meetings, 報連相, Visits, 名刺交換 and Seating (席次)",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Many BJT items describe a situation (a visit to a client, a meeting, a delay on a project) and ask what the person should do. The answers rely on shared Japanese workplace habits. The most important is **報連相（ほうれんそう）**: 報告 (report), 連絡 (inform), 相談 (consult)." },
            { "type": "ul", "items": [
              "**報告（ほうこく）**: report progress and results to the person who gave the task, especially bad news, and do it early. 「結論から申し上げますと、納期が2日遅れる見込みです。」",
              "**連絡（れんらく）**: share facts that others need (schedule changes, absences) without your own opinion.",
              "**相談（そうだん）**: ask for advice before deciding alone, especially when a problem appears. 「少しご相談したいことがあるのですが、今よろしいでしょうか。」"
            ]},
            { "type": "h", "text": "Visits, アポイント and 名刺交換" },
            { "type": "ol", "items": [
              "Make an **アポイント** (appointment) in advance and confirm the day before. Arrive about 5 minutes early, not 20.",
              "At reception: 「本日2時に営業部の森様とお約束をいただいております、ミライ技研の山下と申します。」",
              "**名刺交換（めいしこうかん）**: the visitor and the junior person offer first, standing, holding the card with both hands so the other person can read it, saying 「ミライ技研の山下と申します。よろしくお願いいたします。」 Receive with both hands: 「頂戴いたします。」",
              "Keep received cards on the table (on your card case) in seating order during the meeting; don't write on them or put them in your pocket.",
              "Leave on time; send a thank-you email the same day."
            ]},
            { "type": "h", "text": "席次（せきじ）: 上座・下座" },
            { "type": "table", "headers": ["Place", "上座（かみざ, most honored）", "下座（しもざ, most junior）"], "rows": [
              ["Meeting / reception room", "Farthest from the door (often on a sofa)", "Nearest the door"],
              ["Taxi (driven by a professional)", "Rear seat behind the driver", "Front passenger seat (pays, gives directions)"],
              ["Car driven by your boss or client", "Front passenger seat (to keep the driver company)", "Rear middle seat"],
              ["Elevator", "Back of the car, far from the buttons", "Next to the control panel (operates the buttons)"],
              ["Train (four facing seats)", "Window seat facing forward", "Aisle seat facing backward"]
            ]},
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Seating questions look like trivia but follow one logic: the honored person gets the **safest, most comfortable seat farthest from the entrance or from 'work'** (paying, pressing buttons, serving). Taxis and owner-driven cars are the classic contrast to remember." },
            { "type": "scenario", "situation": "You realize a delivery for an important client will be one day late. Your manager is busy, and you think you can fix it quietly by asking a colleague to work late.", "question": "What does 報連相 say you should do?", "answer": "Report to your manager now, conclusion first (「納品が1日遅れる見込みです」), and consult on the plan before acting alone. Bad news must travel up quickly so the manager can contact the client; hiding it, even with good intentions, breaks 報連相." }
          ],
          "keyTerms": [
            { "term": "報連相（ほうれんそう）", "def": "報告・連絡・相談: report, inform and consult; the basic habit of workplace communication." },
            { "term": "アポイント（アポ）", "def": "An appointment arranged in advance with a client or visitor." },
            { "term": "名刺交換（めいしこうかん）", "def": "Business card exchange; visitors and juniors offer first, using both hands." },
            { "term": "上座（かみざ）", "def": "The seat of honor, usually farthest from the door." },
            { "term": "下座（しもざ）", "def": "The lowest seat, usually nearest the door or the controls." },
            { "term": "頂戴いたします（ちょうだいいたします）", "def": "Humble 'I receive it', said when accepting a business card or document." }
          ],
          "examTips": [
            "In 報連相 scenarios the right answer reports or consults early; options that 'solve it alone first, report later' are distractors.",
            "Taxi: behind the driver is 上座. Owner-driven car: the front passenger seat is 上座.",
            "In 名刺交換, the visitor offers first even if the host is more senior."
          ],
          "sources": [
            { "title": "BJTビジネス日本語能力テスト (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "4.3.3",
          "skill": "Understand everyday office vocabulary for departments, job titles, approvals, scheduling, staffing and billing.",
          "title": "Office Vocabulary (部署, 役職 and Workplace Terms)",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "BJT listening passages are full of office words that rarely appear in general textbooks. If you miss 直行直帰 or 決裁 you can misunderstand who is where and who decides. Learn these as a set." },
            { "type": "h", "text": "役職 (job titles), highest to lowest" },
            { "type": "table", "headers": ["役職", "Reading", "Typical English"], "rows": [
              ["社長", "しゃちょう", "President / CEO"],
              ["部長", "ぶちょう", "Department head / general manager"],
              ["課長", "かちょう", "Section manager"],
              ["係長", "かかりちょう", "Subsection chief / team leader"],
              ["主任", "しゅにん", "Senior staff / chief (first supervisory level)"],
              ["（一般）社員", "しゃいん", "Staff member"]
            ]},
            { "type": "p", "text": "Other titles you may hear: 会長（かいちょう, chair）, 取締役（とりしまりやく, director on the board）, 専務・常務 (senior directors). Inside the company, the title alone works as a respectful form of address: 「部長、少しよろしいでしょうか。」 (「部長様」 is wrong; the title already shows respect)." },
            { "type": "h", "text": "Work and approval terms" },
            { "type": "table", "headers": ["Term", "Meaning"], "rows": [
              ["部署（ぶしょ）", "Department or section: 営業部, 経理部, 総務部, 人事部."],
              ["決裁（けっさい）", "Formal approval by the person with authority: 部長の決裁が下りる."],
              ["稟議（りんぎ）", "The approval-by-circulation process; 稟議を通す."],
              ["根回し（ねまわし）", "Informal groundwork: talking to key people before a meeting so the proposal goes smoothly."],
              ["直行直帰（ちょっこうちょっき）", "Going straight from home to a client and straight home afterwards, without visiting the office."],
              ["内線（ないせん）/ 外線（がいせん）", "Internal extension call / outside line."],
              ["有給（ゆうきゅう）", "Paid leave (有給休暇); 有給を取る."],
              ["出向（しゅっこう）", "Being seconded to a related company while staying employed by your own."],
              ["異動（いどう）", "Transfer to another department or branch (人事異動)."],
              ["締め切り（しめきり）", "Deadline."],
              ["見積書（みつもりしょ）", "Quotation (price estimate before ordering)."],
              ["請求書（せいきゅうしょ）", "Invoice (request for payment after delivery)."],
              ["納期（のうき）", "Delivery date / lead time."]
            ]},
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Pairs that sound alike or appear together are favorite distractors: **見積書 vs 請求書** (before vs after the sale), **異動 vs 出向** (inside the company vs to another company), **決裁 vs 決済**（けっさい, settlement of payment）. Read the kanji carefully in 読解." },
            { "type": "scenario", "situation": "A whiteboard in the office reads: 「木村：A社 直行直帰」「林：有給」「大野：内線215」. A client calls asking for Kimura.", "question": "What do you tell the client?", "answer": "Kimura went straight to a client and will go home from there, so Kimura will not return to the office today. Say: 「申し訳ございません。木村は本日外出しておりまして、社には戻らない予定でございます。よろしければ、ご伝言を承りましょうか。」 You don't need to name A社 to another client." }
          ],
          "keyTerms": [
            { "term": "決裁（けっさい）", "def": "Approval by the person with authority to decide." },
            { "term": "根回し（ねまわし）", "def": "Informal consultation with stakeholders before a formal decision." },
            { "term": "直行直帰（ちょっこうちょっき）", "def": "Going directly to and returning directly from an outside appointment without stopping at the office." },
            { "term": "異動（いどう）/ 出向（しゅっこう）", "def": "Internal transfer / secondment to another company." },
            { "term": "見積書（みつもりしょ）/ 請求書（せいきゅうしょ）", "def": "Quotation issued before ordering / invoice issued for payment." },
            { "term": "納期（のうき）", "def": "The agreed delivery date." },
            { "term": "締め切り（しめきり）", "def": "Deadline for submitting something." }
          ],
          "examTips": [
            "Know the title order 社長 > 部長 > 課長 > 係長 > 主任; questions may ask who has authority to approve.",
            "根回し is positive groundwork in Japanese business, not 'manipulation'; it often explains why a meeting decision was quick.",
            "When a passage says someone is 直行 or 直帰, update your picture of where that person is at each time of day."
          ],
          "sources": [
            { "title": "BJTビジネス日本語能力テスト (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d4-q01", "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "You will visit a client's office tomorrow. Which sentence correctly describes your own action in an email to the client?",
      "options": ["明日、御社にいらっしゃいます。", "明日、御社に行かれます。", "明日、御社に伺います。", "明日、御社にお越しになります。"],
      "answer": [2],
      "explanation": "伺う is the 謙譲語 of 行く/訪ねる, so it lowers your own action and correctly respects the client. いらっしゃいます and お越しになります are 尊敬語, which would wrongly raise yourself, and 行かれます is also a respectful form."
    },
    {
      "id": "d4-q02", "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "A caller from another company asks: 「中村課長はいらっしゃいますか。」 Your manager Nakamura has stepped away from the desk. What is the most appropriate reply?",
      "options": ["申し訳ございません。中村はただいま席を外しております。", "申し訳ございません。中村課長はただいま席を外していらっしゃいます。", "すみません、中村さんは今いらっしゃいません。", "中村課長は席を外されています。"],
      "answer": [0],
      "explanation": "To an outside caller your own manager is ウチ, so you drop the title and use humble 〜ております: 「中村は…席を外しております」. The tempting second option keeps 課長 and uses 尊敬語 (いらっしゃいます) for your own side, which breaks the ウチ/ソト rule even though it sounds polite."
    },
    {
      "id": "d4-q03", "skill": "4.1.2", "type": "multi", "difficulty": "medium",
      "question": "Which two sentences contain a 二重敬語 (double honorific)? (Select two.)",
      "options": ["社長はもうお帰りになりました。", "部長がそのようにおっしゃられました。", "お客様が資料を拝見しました。", "皆様、こちらをご覧になられましたか。", "先生は何を召し上がりますか。"],
      "answer": [1, 3],
      "explanation": "おっしゃる and ご覧になる are already 尊敬語, so adding られる makes おっしゃられる and ご覧になられる double honorifics. The option with 拝見 is wrong for a different reason: it uses 謙譲語 for the customer's action (wrong direction), but it is not a 二重敬語."
    },
    {
      "id": "d4-q04", "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "In a meeting with a client, a junior employee hands over a document and says: 「こちらが今回のお見積りになります。金額はこちらでよろしかったでしょうか。」 Which version is most appropriate?",
      "options": ["こちらが今回のお見積りになられます。金額はこちらでよろしかったでしょうか。", "こちらが今回のお見積りでございます。金額はこちらでよろしいでしょうか。", "こちらが今回のお見積りとなっております。金額のほうはよろしかったですか。", "こちらが今回のお見積りでございます。金額はこちらでよろしかったでございますか。"],
      "answer": [1],
      "explanation": "〜になります and 〜でよろしかったでしょうか are バイト敬語; the natural business forms are 〜でございます and 〜でよろしいでしょうか. The fourth option fixes the first half but keeps the unnecessary past tense and adds an awkward でございますか, so it is still unnatural."
    },
    {
      "id": "d4-q05", "skill": "4.2.1", "type": "single", "difficulty": "easy",
      "question": "You are sending a general enquiry to the personnel department of a company and do not know any individual's name. How should you write the 宛名?",
      "options": ["株式会社サクラ電機 人事部 御中 様", "株式会社サクラ電機 人事部 様", "株式会社サクラ電機 人事部 ご担当者 御中", "株式会社サクラ電機 人事部 御中"],
      "answer": [3],
      "explanation": "御中 is used after a company or department name when no individual is named, so 「人事部 御中」 is correct. 「ご担当者 御中」 is tempting, but ご担当者 refers to a person, so it should take 様 (ご担当者様); 御中 and 様 are never combined."
    },
    {
      "id": "d4-q06", "skill": "4.2.1", "type": "multi", "difficulty": "hard",
      "question": "A new employee drafted this email to a client: 「件名：お見積りの件 / 株式会社ナギサ物流 総務部 御中 小池様 / お疲れ様です。株式会社ミライ技研の山下でございます。先日ご依頼いただいたお見積りを添付いたしました。恐れ入りますが、ご確認いただけますでしょうか。よろしくお願いいたします。」 Which two parts should be corrected? (Select two.)",
      "options": ["The 件名 should be removed because subjects are optional in business email.", "The greeting お疲れ様です should be changed to いつもお世話になっております.", "恐れ入りますが should be deleted because cushion words sound weak.", "The 宛名 should be 「総務部 小池様」, without 御中.", "The 名乗り 「山下でございます」 should be changed to 「山下様です」."],
      "answer": [1, 3],
      "explanation": "お疲れ様です is an internal greeting, so to a client it should be いつもお世話になっております, and 御中 must not be combined with a personal name plus 様. Removing 恐れ入りますが is tempting if you think shorter is better, but the cushion word is exactly what makes the request polite, so it should stay."
    },
    {
      "id": "d4-q07", "skill": "4.2.2", "type": "single", "difficulty": "medium",
      "question": "Your section wants to sign a new annual maintenance contract worth 3 million yen, which needs the approval of the 課長, 部長 and 取締役 in turn. Which document should you prepare?",
      "options": ["議事録", "お詫び状", "請求書", "稟議書"],
      "answer": [3],
      "explanation": "A 稟議書 is circulated to managers in order to obtain approval (決裁) before an action such as signing a contract. A 議事録 records what was said and decided at a meeting; it does not request approval, and 請求書 is an invoice issued after delivery."
    },
    {
      "id": "d4-q08", "skill": "4.2.2", "type": "single", "difficulty": "hard",
      "question": "You must write a short report to your manager about a trade show. Which opening best follows Japanese business-writing principles?",
      "options": ["8時に会社を出発し、電車で会場に向かいました。会場は大変混雑しており、まず受付で…", "結論から申し上げますと、展示会で新規見込み客を12社獲得し、うち3社と来週商談の予定です。詳細は以下のとおりです。", "拝啓 師走の候、ますますご清栄のこととお喜び申し上げます。さて、展示会について…", "展示会は大変勉強になり、個人的にもとても楽しい一日でした。"],
      "answer": [1],
      "explanation": "Reports should state the conclusion first and give concrete results (5W1H, numbers), then details, which is what the second option does. The first option is tempting because it is detailed and chronological, but it buries the result; the 拝啓/時候の挨拶 opening is for formal external letters, not an internal report."
    },
    {
      "id": "d4-q09", "skill": "4.3.1", "type": "multi", "difficulty": "medium",
      "question": "「お電話ありがとうございます。アオバ商事営業部でございます。」 Caller: 「ニシキ工業の大川と申します。鈴木課長をお願いできますか。」 Suzuki is out visiting a client until about 5 p.m. Which two responses are appropriate? (Select two.)",
      "options": ["鈴木課長は今いらっしゃいません。5時ごろお戻りになります。", "申し訳ございません。あいにく鈴木は外出しておりまして、5時ごろ戻る予定でございます。", "鈴木さんはいつ戻るかわからないので、後でまたかけてください。", "鈴木は外出中です。鈴木の携帯番号をお伝えしますので、直接お電話ください。", "よろしければ、戻り次第こちらから折り返しお電話いたしましょうか。"],
      "answer": [1, 4],
      "explanation": "The good replies apologize, treat Suzuki as ウチ (鈴木, 〜ております), give a return time, and offer a callback (折り返し) from your side. The first option is tempting because it sounds polite, but it uses 課長 and 尊敬語 (いらっしゃいません, お戻りになります) for your own colleague; giving out a private mobile number is also inappropriate."
    },
    {
      "id": "d4-q10", "skill": "4.3.1", "type": "single", "difficulty": "easy",
      "question": "A caller asks you to pass on a message and gives her name, company and phone number. What should you do before ending the call?",
      "options": ["Say 「わかりました。伝えておきます。」 and hang up first to save the caller's time.", "Ask the caller to send the same information by email, because phone messages are unreliable.", "Repeat the name, number and message back (復唱), then give your own name: 「わたくし、山下が承りました。」", "Promise that the colleague will definitely call back within ten minutes."],
      "answer": [2],
      "explanation": "復唱 confirms the key details, and stating your own name tells the caller who is responsible for the message. Hanging up first with わかりました is tempting because it is quick, but わかりました is too casual and the person receiving the call should let the caller hang up first."
    },
    {
      "id": "d4-q11", "skill": "4.3.2", "type": "multi", "difficulty": "hard",
      "question": "You and your manager are taking a client to a restaurant. Which two statements about seating and etiquette are correct? (Select two.)",
      "options": ["In a taxi, the front passenger seat is the 上座 because it has the best view.", "In a taxi, the client should sit in the rear seat behind the driver.", "In a meeting room, the seat nearest the door is the 上座 so the guest can leave easily.", "When exchanging business cards at the client's office, the host should always offer first.", "In an elevator, the most junior person stands by the control panel and operates the buttons."],
      "answer": [1, 4],
      "explanation": "In a taxi driven by a professional, the seat behind the driver is the 上座, and in an elevator the junior person stands by the buttons (下座). The front passenger seat is tempting, but in a taxi it is the 下座 where the junior person pays and gives directions; it becomes 上座 only when the boss or client is driving their own car."
    },
    {
      "id": "d4-q12", "skill": "4.3.3", "type": "single", "difficulty": "hard",
      "question": "A colleague's message says: 「明日はB社へ直行直帰します。見積書は本日中に部長の決裁をいただき、B社にお渡しする予定です。」 What does this mean?",
      "options": ["Tomorrow the colleague will go straight from home to Company B and go home afterwards without coming to the office; the quotation will get the department head's approval today.", "Tomorrow the colleague will come to the office first, then visit Company B; the invoice will be paid by the department head today.", "Tomorrow the colleague will work from home; the department head will settle the payment for the quotation.", "Tomorrow the colleague will be seconded to Company B; the department head has already sent an invoice."],
      "answer": [0],
      "explanation": "直行直帰 means going directly to and from an outside appointment without stopping at the office, and 決裁 is approval by someone with authority; 見積書 is a quotation. The second option is tempting if you confuse 見積書 with 請求書 (invoice) or 決裁 with 決済 (payment settlement), but both readings change the meaning."
    }
  ]
};
