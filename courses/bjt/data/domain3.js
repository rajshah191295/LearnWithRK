/* Domain 3 · Part 3 読解 (reading). Every email, memo and report here is our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Part 3 · 読解 Reading Comprehension",
  "weight": 25,
  "summary": "Part 3 of the BJT, 読解（どっかい）, is reading only: short vocabulary and grammar items, choosing the right expression for a business document, and longer texts such as reports, minutes, proposals and email threads. It has about 20 questions in roughly 30 minutes, so time per question is longer than in the listening parts, but the texts are dense written Japanese with formal grammar (〜につき, 〜の上, 〜にあたり) and many kanji compounds. Success depends on knowing the set phrases of business writing and on reading for the request, the deadline and the action.",
  "objectives": [
    "Choose business vocabulary and set phrases that fit a sentence (語彙・文法問題).",
    "Understand formal written grammar such as 〜につき, 〜の上, 〜にあたり, 〜をもって and 〜次第.",
    "Pick the expression that suits the reader, purpose and register of a business document (表現読解問題).",
    "Read long reports, minutes and proposals for their conclusion and supporting facts (総合読解問題).",
    "Extract the request, deadline and next action from emails and memos quickly."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Vocabulary and grammar in business context",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Choose business vocabulary and set phrases that fit the context (語彙・文法問題).",
          "title": "語彙・文法問題: Business Vocabulary and Set Phrases",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "語彙（ごい）・文法問題 give a sentence from a business document with a gap, and four words or phrases. The options are often **near-synonyms** that differ in register or collocation: 拝見 versus 拝読, 了解 versus 承知, 早急 versus 至急. Learn words as they are used together, not alone." },
            { "type": "table", "headers": ["Set phrase", "Reading", "Use"], "rows": [
              ["つきましては", "", "'Therefore / in this connection', introduces a request after background"],
              ["恐れ入りますが", "おそれいりますが", "Polite cushion before a request"],
              ["ご査収ください", "ごさしゅうください", "Please check and accept (attached files)"],
              ["ご確認のほど、よろしくお願いいたします", "", "Please kindly check"],
              ["ご多忙のところ", "ごたぼうのところ", "Although you are very busy"],
              ["早急に", "さっきゅう／そうきゅうに", "Urgently, promptly"],
              ["取り急ぎ", "とりいそぎ", "Briefly, for now (a quick message before a fuller one)"]
            ]},
            { "type": "h", "text": "Collocations that the BJT checks" },
            { "type": "ul", "items": [
              "会議を**開く**／会議を**行う**, but 予定を**立てる** and 計画を**練る**.",
              "連絡を**取る**, 報告を**上げる**, 許可を**得る**, 承認を**いただく**.",
              "締め切りに**間に合う**, 予算を**オーバーする**／予算を**超える**."
            ]},
            { "type": "scenario", "situation": "[Email] 先日はお打ち合わせのお時間をいただき、ありがとうございました。（　）、お見積書を添付いたしますので、ご査収ください。", "question": "Which fits the gap: つきましては / さて / しかしながら / ところで?", "answer": "**つきましては**. The estimate follows from the meeting just mentioned, and つきましては links that background to the request that follows. さて and ところで open a new topic, which is wrong in this single-topic email, and しかしながら (however) signals a contrast that is not there." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "When two options mean the same thing, choose by register: written business documents prefer the kango (Chinese-origin) word, e.g. 至急 over すぐに, 確認 over チェック." }
          ],
          "keyTerms": [
            { "term": "つきましては", "def": "Formal 'therefore / in this regard', leads into a request." },
            { "term": "ご査収（さしゅう）ください", "def": "Please check and accept the attached or enclosed item." },
            { "term": "取り急ぎ（とりいそぎ）", "def": "In haste, for now; marks a short interim message." },
            { "term": "早急（さっきゅう）", "def": "Urgent, prompt." },
            { "term": "ご多忙（たぼう）のところ", "def": "Although you are busy; a courtesy before a request." }
          ],
          "examTips": [
            "Options are often synonyms; register and collocation decide.",
            "Learn email set phrases as whole chunks.",
            "つきましては needs a reason before it; ところで changes topic."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Understand formal written grammar such as 〜につき, 〜の上, 〜にあたり, 〜をもって and 〜次第.",
          "title": "Formal Written Grammar: 〜につき, 〜の上, 〜にあたり",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Business documents use a formal grammar layer that rarely appears in conversation. Each pattern below has a **plain equivalent**; knowing that pair is the fastest way to read it." },
            { "type": "table", "headers": ["Pattern", "Plain meaning", "Example"], "rows": [
              ["〜につき", "〜なので (because of)", "工事中につき、立入禁止"],
              ["〜の上（で）", "〜してから (after doing)", "内容をご確認の上、ご返送ください"],
              ["〜にあたり／〜にあたって", "〜する時に (on the occasion of)", "新事業の開始にあたり、ご挨拶申し上げます"],
              ["〜をもって", "〜で (as of / by means of)", "本日をもって受付を終了いたします"],
              ["〜次第（しだい）", "〜したらすぐ (as soon as)", "資料が届き次第、お送りします"],
              ["〜に伴い（ともない）", "〜と一緒に変わって (along with)", "移転に伴い、電話番号が変わります"],
              ["〜かねます", "〜できません (cannot, politely)", "その件はお答えしかねます"],
              ["〜に先立ち（さきだち）", "〜の前に (prior to)", "発売に先立ち、説明会を開催します"]
            ]},
            { "type": "callout", "kind": "warning", "title": "Look-alikes", "text": "〜次第 after a verb stem means 'as soon as' (届き次第), but after a noun it means 'depends on' (天候次第). 〜かねます is a polite 'cannot', while 〜かねません means 'might (sadly) happen'." },
            { "type": "scenario", "situation": "[Notice] 誠に勝手ながら、3月31日（　）、本サービスの提供を終了させていただきます。", "question": "Which fits: をもって / につき / に先立ち / 次第?", "answer": "**をもって**: 'as of 31 March'. につき would make the date a reason, に先立ち would mean 'before 31 March', and 次第 does not attach to a date in this sense." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Replace the pattern with its plain equivalent and read the sentence again. If it no longer makes sense, the option is wrong." }
          ],
          "keyTerms": [
            { "term": "〜につき", "def": "Because of (formal written style); also 'per', as in 1人につき." },
            { "term": "〜の上（うえ）", "def": "After doing; ご確認の上 = after checking." },
            { "term": "〜にあたり", "def": "On the occasion of; when starting something." },
            { "term": "〜をもって", "def": "As of (a date); by means of." },
            { "term": "〜次第（しだい）", "def": "As soon as (verb stem); depending on (noun)." },
            { "term": "〜かねます", "def": "Polite 'cannot'." }
          ],
          "examTips": [
            "Swap each pattern for its plain meaning to test the options.",
            "〜かねます (cannot) and 〜かねません (may happen) are a favourite pair.",
            "Dates usually take をもって for an end point."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Read business documents for meaning and action",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Choose the expression that suits the reader, purpose and register of a document (表現読解問題).",
          "title": "表現読解問題: The Right Expression for the Document",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "表現読解（ひょうげんどっかい）問題 show a business document with one sentence underlined or missing, and ask which expression is **most appropriate**. All options are understandable; the right one matches the **reader** (client, boss, all staff), the **purpose** (request, apology, refusal, announcement) and the **medium** (formal letter, internal email, notice)." },
            { "type": "table", "headers": ["Purpose", "Appropriate to a client", "Too casual or wrong"], "rows": [
              ["Refuse politely", "誠に残念ではございますが、今回は見送らせていただきます。", "今回は無理です。"],
              ["Apologise", "多大なるご迷惑をおかけし、誠に申し訳ございません。", "すみませんでした。"],
              ["Ask for a reply", "ご返信いただけますと幸いです。", "返事をください。"],
              ["Ask for patience", "今しばらくお待ちいただけますでしょうか。", "ちょっと待ってください。"]
            ]},
            { "type": "scenario", "situation": "[Email to a client] 先日ご依頼いただいた納期の短縮についてですが、＿＿＿＿＿。何卒ご理解いただけますようお願い申し上げます。", "question": "Which expression fits the underline: 「検討いたしましたが、ご希望に沿うことが難しい状況です」 / 「できません」 / 「やってみます」 / 「前向きに頑張ります」?", "answer": "「検討いたしましたが、ご希望に沿うことが難しい状況です」. The next sentence asks for understanding, so the gap must be a polite refusal. 「できません」 is a refusal but too blunt for a client; the other two promise effort, which contradicts the request for understanding." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Read the sentence after the gap: 何卒ご理解ください signals bad news, ご確認ください signals information, and ご協力ください signals a request." }
          ],
          "keyTerms": [
            { "term": "表現読解（ひょうげんどっかい）", "def": "Reading items that test choosing the appropriate expression." },
            { "term": "見送る（みおくる）", "def": "To pass on, decline for now (polite refusal)." },
            { "term": "幸い（さいわい）です", "def": "I would be grateful; soft request ending." },
            { "term": "何卒（なにとぞ）", "def": "Kindly, earnestly (formal request intensifier)." },
            { "term": "ご希望に沿う（そう）", "def": "To meet your wishes." }
          ],
          "examTips": [
            "The surrounding sentences reveal the purpose; read them first.",
            "Bluntly correct options lose to politely indirect ones for clients.",
            "Promises of effort are wrong when the next line asks for understanding."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" },
            { "title": "敬語の指針 (Agency for Cultural Affairs)", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf" }
          ]
        },
        {
          "id": "3.2.2",
          "skill": "Read long reports, minutes and proposals for their conclusion and supporting facts (総合読解問題).",
          "title": "総合読解問題: Reports, Minutes and Proposals",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "総合読解（そうごうどっかい）問題 give a longer text, sometimes two related texts, and two or three questions. Japanese business documents often put the **conclusion first** (結論から), then reasons, then next steps, and minutes have a fixed layout. Knowing the layout lets you jump to the answer." },
            { "type": "table", "headers": ["Document", "Where the answer usually is"], "rows": [
              ["報告書（ほうこくしょ） report", "件名 and 結論 at the top; 今後の対応 at the end"],
              ["議事録（ぎじろく） minutes", "決定事項 (decisions) and 宿題／課題 (action items with 担当 and 期限)"],
              ["企画書（きかくしょ） proposal", "目的, 概要, 予算, スケジュール, 期待される効果"],
              ["稟議書（りんぎしょ） approval request", "件名, 金額, 理由, and the approval stamps"]
            ]},
            { "type": "scenario", "situation": "[Minutes] 議事録　日時：5月12日　出席者：営業部 4名\n決定事項：①展示会への出展は見送る。②代わりにオンライン説明会を6月に開催する。\n課題：会場（オンライン）の手配 担当：西田 期限：5月20日／告知文の作成 担当：岡 期限：5月23日", "question": "What did the meeting decide about the trade fair, and who must act first?", "answer": "The team will **not** exhibit at the trade fair (見送る = pass on it) and will hold an online briefing in June instead. 西田 acts first: arranging the online venue by 20 May. Reading 出展 alone and missing 見送る leads to the wrong answer." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "Read the questions before the text, then scan headings. In minutes go straight to 決定事項 and 課題; in a report go to 結論 and 今後の対応." }
          ],
          "keyTerms": [
            { "term": "議事録（ぎじろく）", "def": "Minutes of a meeting." },
            { "term": "決定事項（けっていじこう）", "def": "Decisions recorded in the minutes." },
            { "term": "企画書（きかくしょ）", "def": "A proposal document for a plan or project." },
            { "term": "今後の対応（こんごのたいおう）", "def": "Next steps; how the matter will be handled." },
            { "term": "見送る（みおくる）", "def": "To decide not to go ahead for now." }
          ],
          "examTips": [
            "Know where each document type keeps its conclusion.",
            "Negative verbs at the end of a sentence (見送る, 中止とする) reverse the meaning.",
            "Questions about order of actions use 期限 (deadlines)."
          ],
          "sources": [
            { "title": "BJT Business Japanese Proficiency Test (official site)", "url": "https://www.kanken.or.jp/bjt/" }
          ]
        },
        {
          "id": "3.2.3",
          "skill": "Extract the request, deadline and next action from emails and memos quickly.",
          "title": "Reading Emails and Memos Fast",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "Most reading items are emails or internal memos. Business emails follow a fixed pattern (greeting → self-introduction → main point → request → closing), so the useful content is in the middle. Train yourself to find three things in under a minute: **what is asked**, **by when**, and **who must act**." },
            { "type": "ol", "items": [
              "Read the 件名 (subject): it often states the purpose, e.g. 【ご確認依頼】 or 【日程変更のお願い】.",
              "Skip the greeting 「いつもお世話になっております」 and the self-introduction.",
              "Find the request ending: 〜ていただけますでしょうか, 〜をお願いいたします, ご〜ください.",
              "Find the deadline: 〜までに, 〜日（〜）中に, 至急.",
              "Check for attachments (添付) and CC (写し) that tell you who else is involved."
            ]},
            { "type": "scenario", "situation": "[Email] 件名：【ご確認依頼】展示会ブースのレイアウト案\n営業部 各位\nお疲れさまです。総務の川村です。\n来月の展示会のブースレイアウト案を添付いたします。修正点がございましたら、今週金曜日までに川村までご連絡ください。特にない場合は、ご返信には及びません。", "question": "What must sales staff do if they have no changes?", "answer": "Nothing. ご返信には及びません means no reply is necessary. Those who have changes must contact 川村 by Friday. An answer like 'reply to confirm by Friday' misses the last sentence." },
            { "type": "callout", "kind": "exam-tip", "title": "Exam tip", "text": "The last line of an email often contains a condition (特にない場合は…, ご不明な点は…). Questions love to ask about it." }
          ],
          "keyTerms": [
            { "term": "件名（けんめい）", "def": "Email subject line." },
            { "term": "各位（かくい）", "def": "To all concerned (addressing a group)." },
            { "term": "添付（てんぷ）", "def": "Attachment; 添付いたします = I attach." },
            { "term": "〜には及びません（およびません）", "def": "There is no need to…" },
            { "term": "至急（しきゅう）", "def": "Urgent." }
          ],
          "examTips": [
            "Subject tags such as 【ご確認依頼】 tell you the purpose before you read.",
            "Look for the condition in the final lines.",
            "各位 means the message goes to a group; 様 to one person."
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
      "id": "d3-q01", "skill": "3.1.1", "type": "single", "difficulty": "easy",
      "question": "Choose the word that best fills the gap in this email: 「見積書を添付いたしますので、ご（　）ください。」",
      "options": ["査収", "拝見", "承知", "参上"],
      "answer": [0],
      "explanation": "ご査収ください is the set phrase for asking the reader to check and accept an attached document. 拝見 is humble and describes your own reading, so 'ご拝見ください' is wrong; 承知 and 参上 do not fit the phrase."
    },
    {
      "id": "d3-q02", "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "Choose the most natural expression: 「新しいプロジェクトの計画を（　）ため、来週チームで集まることになった。」",
      "options": ["練る", "取る", "上げる", "得る"],
      "answer": [0],
      "explanation": "計画を練る (to work out a plan carefully) is the natural collocation. 取る goes with 連絡, 上げる with 報告 and 得る with 許可; each is a real business collocation, which is why they tempt, but none goes with 計画."
    },
    {
      "id": "d3-q03", "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "Choose the expression for the gap: 「商品が入荷し（　）、ご連絡いたします。」",
      "options": ["次第", "につき", "にあたり", "をもって"],
      "answer": [0],
      "explanation": "Verb stem + 次第 means 'as soon as': we will contact you as soon as the goods arrive. につき would make the arrival a reason, にあたり means 'on the occasion of' and needs a noun or dictionary form, and をもって marks a date or means."
    },
    {
      "id": "d3-q04", "skill": "3.1.2", "type": "single", "difficulty": "hard",
      "question": "A client asks for the cost breakdown of another customer's contract. Which sentence refuses politely and correctly?",
      "options": ["その件につきましては、お答えしかねます。", "その件につきましては、お答えしかねません。", "その件につきましては、お答えしません。", "その件につきましては、お答えになれません。"],
      "answer": [0],
      "explanation": "〜かねます is the polite 'cannot'. 〜かねません means 'might happen' and reverses the meaning, which makes it the trap. 「お答えしません」 is blunt, and お答えになれません wrongly uses 尊敬語 for your own action."
    },
    {
      "id": "d3-q05", "skill": "3.1.2", "type": "multi", "difficulty": "medium",
      "question": "Which TWO sentences use the grammar pattern correctly? (Select two.)",
      "options": ["内容をご確認の上、ご署名ください。", "本日をもって、営業時間を変更いたしました。", "雨につき、昨日は楽しかったです。", "天候次第で、明日すぐに連絡します。", "移転にあたり、昨日は休みました。"],
      "answer": [0, 1],
      "explanation": "ご確認の上 (after checking) and 本日をもって (as of today) are both used correctly. 雨につき needs a formal notice-type result (e.g. 中止), not a personal feeling; 天候次第 means 'depending on the weather' and clashes with すぐに; 移転にあたり needs a formal announcement, not a casual past event."
    },
    {
      "id": "d3-q06", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "[Email to a client] 「このたびは弊社の配送ミスにより、＿＿＿＿＿。今後このようなことがないよう、確認体制を強化いたします。」\nWhich expression best fits the underline?",
      "options": ["ご迷惑をおかけしてしまい、誠に申し訳ございませんでした", "ちょっと遅れてすみません", "配送は難しいものです", "ご理解いただけると嬉しいです"],
      "answer": [0],
      "explanation": "An apology letter to a client about the company's own mistake needs a formal apology: 「ご迷惑をおかけしてしまい、誠に申し訳ございませんでした」. 「ちょっと遅れてすみません」 is an apology but far too casual, and the others shift blame or ask for understanding without apologising."
    },
    {
      "id": "d3-q07", "skill": "3.2.1", "type": "single", "difficulty": "hard",
      "question": "[Email to a supplier] 「ご提案いただいた新しい部品についてですが、社内で検討いたしました結果、＿＿＿＿＿。また機会がございましたら、よろしくお願いいたします。」\nWhich fits best?",
      "options": ["ぜひ採用させていただきます", "今回は見送らせていただくことになりました", "もう少し考えさせてください", "部品は要りません"],
      "answer": [1],
      "explanation": "また機会がございましたら (if there is another chance) shows the answer is a refusal, and 「今回は見送らせていただくことになりました」 refuses politely. 「ぜひ採用」 contradicts the closing line, and 「部品は要りません」 is a refusal but rude."
    },
    {
      "id": "d3-q08", "skill": "3.2.2", "type": "single", "difficulty": "medium",
      "question": "[Report] 件名：4月度 顧客満足度調査の結果について\n結論：満足度は前回比で3ポイント低下した。主な原因は、問い合わせ窓口の待ち時間の長さである。\n今後の対応：5月より窓口の担当者を2名増員し、待ち時間の短縮を図る。\nWhat is the planned response?",
      "options": ["Run another survey in May", "Add two staff to the inquiry desk from May", "Reduce the number of inquiry staff", "Lower prices to raise satisfaction"],
      "answer": [1],
      "explanation": "今後の対応 states that two more staff (2名増員) will join the inquiry desk from May to shorten waiting times. Running another survey is plausible but not written anywhere in the report."
    },
    {
      "id": "d3-q09", "skill": "3.2.2", "type": "multi", "difficulty": "hard",
      "question": "[Minutes] 決定事項：①新システムの導入時期は10月から12月に変更する。②導入前に全社員向け説明会を2回実施する。\n課題：説明会資料の作成（担当：情報システム部・吉田、期限：11月10日）／会場予約（担当：総務部・菊池、期限：10月31日）\nWhich TWO statements are correct? (Select two.)",
      "options": ["The new system will start in October", "Two briefing sessions will be held before the launch", "Yoshida's deadline is earlier than Kikuchi's", "Kikuchi is responsible for booking the venue", "No action items were assigned"],
      "answer": [1, 3],
      "explanation": "The minutes decide on two briefings before launch and give the venue booking to 菊池. The launch moved from October to December, so the October option repeats the old date; 吉田's deadline (10 Nov) is later than 菊池's (31 Oct)."
    },
    {
      "id": "d3-q10", "skill": "3.2.3", "type": "single", "difficulty": "easy",
      "question": "[Email] 件名：【至急】請求書の再発行について\n経理部 山下様\nお疲れさまです。営業部の木村です。\nA社より、先月の請求書の宛名に誤りがあるとの連絡がありました。お手数ですが、本日中に再発行をお願いできますでしょうか。\nWhat is 木村 asking 山下 to do?",
      "options": ["Contact A社 about the wrong address", "Reissue last month's invoice today", "Send this month's invoice early", "Check whether A社 has paid"],
      "answer": [1],
      "explanation": "The request ending お願いできますでしょうか refers to 再発行 (reissue) with the deadline 本日中 (by the end of today). Contacting A社 is tempting because A社 is mentioned, but 木村 already heard from them."
    },
    {
      "id": "d3-q11", "skill": "3.2.3", "type": "single", "difficulty": "medium",
      "question": "[Email] 件名：懇親会出欠のご確認\n部員各位\n来月10日の懇親会について、出欠を今月25日までにご返信ください。なお、欠席の方のみご返信いただく形でも構いません。\nAn employee plans to attend. What must they do?",
      "options": ["Reply by the 25th to say they will attend", "Nothing; only absentees need to reply", "Reply by the 10th of next month", "Pay the fee by the 25th"],
      "answer": [1],
      "explanation": "なお introduces an extra rule: replying only if absent is acceptable (欠席の方のみご返信いただく形でも構いません), so attendees need not reply. 'Reply by the 25th' follows the first sentence and misses the なお line."
    },
    {
      "id": "d3-q12", "skill": "3.1.1", "type": "multi", "difficulty": "medium",
      "question": "Which TWO expressions are suitable for the opening of an email to a client you work with regularly? (Select two.)",
      "options": ["いつもお世話になっております。", "平素は格別のご高配を賜り、厚く御礼申し上げます。", "お疲れさまです。", "お元気？", "ご苦労さまです。"],
      "answer": [0, 1],
      "explanation": "「いつもお世話になっております」 is the standard opening to a client, and 「平素は格別のご高配を賜り…」 is a more formal letter-style version. 「お疲れさまです」 is for colleagues inside the company, which makes it the tempting wrong choice; the others are casual or top-down."
    }
  ]
};
