/* Japanese Job Hunting track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lesson data. All sentences are original; people and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jjh-map': {
    quiz: [
      { q: 'You have worked for five years and want a new job. Which kind of hiring are you in?',
        o: ['新卒採用 (shinsotsu)', '中途採用 (chūto)', '内々定 (nainaitei)', '書類選考 (shorui senkō)'], a: 1,
        why: '中途採用 is mid-career hiring for people with work experience. 新卒 is for new graduates; 内々定 and 書類選考 are steps, not kinds of hiring.' },
      { q: 'What does 書類選考 mean?',
        o: ['The final interview with an executive', 'Signing the offer', 'Screening of your documents before any interview', 'A written test on the first day'], a: 2,
        why: '書類 = documents, 選考 = selection. Your 履歴書 and 職務経歴書 are read first; only some applicants get an interview.' },
      { q: 'At Harukaze Giken, 120 people applied and 30 passed the documents. What share passed?',
        o: ['25%', '30%', '40%', '12%'], a: 0,
        why: '30 ÷ 120 = 0.25, so 25%. The document step was the biggest drop in the funnel.' },
      { q: 'Under the official guidance for new graduates, when are formal offers given?',
        o: ['On 1 March of the final year', 'On 1 June of the final year', 'Any day after graduation', 'From 1 October of the final year'], a: 3,
        why: 'Guidance: company info from March, selection from June, formal offers from 1 October. Earlier promises are informal 内々定.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want to change jobs by next April. Write the five selection steps in Japanese, and next to each one the month you plan to reach it.',
      hint: 'Work backwards from your first day (入社). Leave time for 2–3 interview rounds and your notice period.',
      solution: '応募 (October) → 書類選考 (October) → 面接 一次・二次・最終 (November–December) → 内定 (January) → 入社 (April). Between 内定 and 入社: give notice and hand over your work.',
      lang: 'notes'
    }
  },
  'jjh-posting': {
    quiz: [
      { q: 'A posting says 年収 450万〜650万円. What is the lowest yearly pay in yen?',
        o: ['450,000 yen', '4,500,000 yen', '45,000,000 yen', '45,000 yen'], a: 1,
        why: '万 = 10,000, so 450万 = 450 × 10,000 = 4,500,000 yen.' },
      { q: 'You meet every 必須 item but none of the 歓迎 items. What should you do?',
        o: ['Apply: 歓迎 items are a bonus', 'Do not apply until you meet the 歓迎 items', 'Apply only through an agency', 'Write that you meet them anyway'], a: 0,
        why: '必須 (must) decides if you can apply. 歓迎 (welcome) is nice to have. Never claim skills you do not have.' },
      { q: 'Which line promises two days off every single week?',
        o: ['週休2日制', '週休1日制', '完全週休2日制', '年間休日あり'], a: 2,
        why: 'Only 完全週休2日制 means two days off every week. 週休2日制 means two days off in at least one week a month.' },
      { q: 'What does 契約社員 mean?',
        o: ['A regular employee with no end date', 'A worker sent by an agency', 'A part-time student job', 'An employee on a fixed-term contract'], a: 3,
        why: '契約社員 works on a fixed-term contract. 正社員 is regular with no end date; 派遣 is employed by an agency.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A posting asks for 【必須】PHP 実務2年以上・日本語ビジネスレベル 【歓迎】チームリーダー経験, and says 週休2日制. You have 3 years of PHP and N1. Decide if you apply and write one question you would ask in the interview.',
      hint: 'Compare only the 必須 lines first. Then look for the word that is missing before 週休2日制.',
      solution: 'Apply: both 必須 items are met (PHP 3 years ≥ 2, N1 covers business Japanese). Question: 「休日は週休2日制とのことですが、土曜日の出勤は月に何回ほどありますか。」 (How many Saturdays a month are working days?), because 完全 is missing.',
      lang: 'notes'
    }
  },
  'jjh-rirekisho': {
    quiz: [
      { q: 'Which date goes in the date box of the 履歴書?',
        o: ['The day you started writing it', 'The day you send it or bring it', 'Your birthday', 'The day of the interview, always'], a: 1,
        why: 'The date is “as of” (現在) the day you submit it: when you post or email it, or bring it to the interview.' },
      { q: 'Anna was born on 8 May 1996 and the form is dated 15 January 2027. What age does she write?',
        o: ['満31歳', '満29歳', '満30歳', '満32歳'], a: 2,
        why: 'Her birthday in 2027 has not come yet, so she is 30 full years old (満30歳).' },
      { q: 'What do most people write in 本人希望記入欄 when they have no special request?',
        o: ['なし', '特に希望はありません。給与は高めを希望します。', 'よろしくお願いします。', '貴社の規定に従います。'], a: 3,
        why: '「貴社の規定に従います。」 (“I follow your company’s rules”) is the standard line. Add a request only if it is a real condition.' },
      { q: 'How should you write the JLPT on the form?',
        o: ['日本語能力試験 N2 合格, with the month', 'N2', 'Japanese N2 (good)', 'JLPT N2 level, approx.'], a: 0,
        why: 'Use the official name, the level, 合格 and the month you got it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Fill these four boxes for yourself in Japanese: 日付, 生年月日 (with 満〇歳), 免許・資格 (one item) and 本人希望記入欄.',
      hint: 'Use the day you will send it. Count full years for your age. Use the official name of your certificate.',
      solution: 'Example: 2027年3月1日 現在 ／ 1994年11月20日生（満32歳） ／ 2025年8月 日本語能力試験 N1 合格 ／ 貴社の規定に従います。',
      lang: 'notes'
    }
  },
  'jjh-history': {
    quiz: [
      { q: 'What do you write on the line after your current employer’s 入社?',
        o: ['退社予定', '現在に至る', '以上', '在籍中です'], a: 1,
        why: '現在に至る (“up to the present”) shows you still work there. 以上 comes on the line after it, on the right.' },
      { q: 'You left a company by your own choice. What is the standard phrase?',
        o: ['会社都合により退職', '退職しました（理由は面接で）', '一身上の都合により退社', '契約満了'], a: 2,
        why: '一身上の都合により退社 means “left for personal reasons”. 会社都合 is for reasons on the company side.' },
      { q: 'You entered a company in April 2019. Which 和暦 is correct?',
        o: ['令和元年4月', '平成30年4月', '令和2年4月', '平成31年4月'], a: 3,
        why: '令和 began on 1 May 2019. January–April 2019 is still 平成31年.' },
      { q: 'Where does 以上 go?',
        o: ['Right-aligned on the last line', 'Centred above 学歴', 'After every company', 'In the date box'], a: 0,
        why: '以上 closes the table: right-aligned, on the line after the last entry.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a 学歴・職歴 table for this fictional person: university 2016–2020 (Aoba University, Faculty of Economics), joined Kumo Trading in April 2020, left in September 2024 by own choice, joined Mori Logistics in October 2024 and still works there.',
      hint: 'Two centred headings, one line per event, then the two closing lines.',
      solution: '学歴 / 2016 4 青葉大学 経済学部 入学 / 2020 3 青葉大学 経済学部 卒業 / 職歴 / 2020 4 株式会社クモ商事 入社 / 2024 9 一身上の都合により退社 / 2024 10 株式会社モリ物流 入社 / 現在に至る / 以上 (right).',
      lang: 'notes'
    }
  }
});
