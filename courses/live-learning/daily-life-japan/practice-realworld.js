/* Japanese for Daily Life in Japan track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons' data. Companies, people and amounts are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dlj-payslip': {
    quiz: [
      { q: 'Base pay ¥280,000, overtime ¥18,000, commuting ¥12,000. What is the 総支給額?',
        o: ['¥280,000', '¥298,000', '¥310,000', '¥258,690'], a: 2,
        why: 'Gross is everything paid: 280,000 + 18,000 + 12,000 = ¥310,000. ¥258,690 is take-home.' },
      { q: 'Why is 住民税 ¥0 on a newcomer’s first payslips?',
        o: ['It is based on last year’s income in Japan, and there was none', 'Foreign residents never pay it', 'The company pays it for you', 'It is paid only in cash'], a: 0,
        why: 'Resident tax is charged on the previous year’s income. It usually starts from June of the following year.' },
      { q: 'Deductions total ¥51,310 on ¥310,000 gross. What is the take-home pay?',
        o: ['¥310,000', '¥244,690', '¥51,310', '¥258,690'], a: 3,
        why: '310,000 − 51,310 = ¥258,690. ¥244,690 is the year-two figure after resident tax starts.' },
      { q: 'What happens in the 年末調整 in December?',
        o: ['Your salary is raised', 'The employer settles the year’s income tax', 'Health insurance stops', 'Resident tax is refunded'], a: 1,
        why: 'Income tax is withheld monthly as an estimate. The year-end adjustment settles it, so many people see a small refund or charge.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new colleague’s payslip: base ¥300,000, commuting ¥10,000; health insurance ¥15,500, pension ¥28,400, employment insurance ¥1,900, income tax ¥7,800, resident tax ¥0. Work out gross and take-home, and warn them about year two (their resident tax will be about ¥15,000).',
      hint: 'Gross = all 支給 lines. Take-home = gross − all 控除 lines. Then subtract the year-two resident tax.',
      solution: [
        '# Payslip check',
        'Gross: 300,000 + 10,000 = ¥310,000',
        'Deductions: 15,500 + 28,400 + 1,900',
        '  + 7,800 = ¥53,600',
        'Take-home: ¥256,400',
        'Year 2 from June: − ¥15,000',
        '  → about ¥241,400 a month',
        '- Example figures; ask HR to confirm'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'dlj-relocation-plan': {
    quiz: [
      { q: 'What breaks the “no address → no bank → no flat” loop in the plan?',
        o: ['Opening the bank account from abroad', 'A short-term furnished flat as the first address', 'Skipping city hall', 'Using a hotel address forever'], a: 1,
        why: 'A monthly flat gives a real address on day one, so city hall, bank and phone can follow in order.' },
      { q: 'The guarantor screening fails for one engineer. What is the fallback in the plan?',
        o: ['Cancel the hire', 'Pay a year of rent in cash without a contract', 'Use a friend’s name', 'The client signs a company lease (法人契約)'], a: 3,
        why: 'With a company lease the company is the tenant, so the employee’s missing credit history matters much less.' },
      { q: 'The temp flat costs ¥190,000 and move-in about ¥399,300 per person. What is the budget for 3 engineers?',
        o: ['¥1,767,900', '¥589,300', '¥1,197,900', '¥570,000'], a: 0,
        why: '(190,000 + 399,300) × 3 = 589,300 × 3 = ¥1,767,900.' },
      { q: 'After moving to the new flat in the <b>same city</b>, what must each engineer file within 14 days?',
        o: ['転入届', '転出届', '転居届', 'Nothing'], a: 2,
        why: 'A move inside the same city is a 転居届. Moving to another city needs 転出届 (old) and 転入届 (new).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client brings 2 designers to Osaka, starting 1 March (peak season). Write a 5-week plan (one line per week), one risk with its fallback, and a budget using a temp flat of ¥160,000 and move-in costs of ¥350,000 each.',
      hint: 'Same sequence: temp address → city hall and SIM → bank → flat search → move. March is busy.',
      solution: [
        '# Osaka relocation · 2 designers',
        'W1 temp flat, city hall, budget SIM',
        'W2 bank accounts; start flat search',
        'W3 viewings and 審査 (book early: March)',
        'W4 sign, move, 転居届',
        'W5 utilities, garbage guide, settle in',
        'Risk: screening fails → 法人契約',
        'Budget: (160,000 + 350,000) × 2',
        '  = ¥1,020,000'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'dlj-leak-call': {
    quiz: [
      { q: 'What do you say first when the management company answers?',
        o: ['Your building, room number and name', 'How angry you are', 'The weather', 'Your bank account'], a: 0,
        why: 'They manage many buildings. ひかりハイツ305号室のナイルです tells them exactly where the problem is.' },
      { q: 'Water is slowly dripping. Which sound word fits?',
        o: ['ジャージャー', 'ポタポタ', 'ドキドキ', 'ペラペラ'], a: 1,
        why: 'ポタポタ is dripping; ジャージャー is pouring. ドキドキ (heartbeat) and ペラペラ (fluent) are unrelated.' },
      { q: 'They say 「明日の午前10時に業者が伺います。」 What is the best reply?',
        o: ['はい。', 'わかりません。', 'いいえ、結構です。', '明日の10時ですね。承知しました。'], a: 3,
        why: 'Repeating the time back (〜ですね) confirms you heard right, then 承知しました politely accepts.' },
      { q: 'Your rug was ruined by the water. What should you check?',
        o: ['Whether the 管理会社 will buy you a new flat', 'Nothing: it is your fault', 'Whether your tenant insurance (火災保険) covers your belongings', 'Whether the neighbour will move out'], a: 2,
        why: 'Tenant fire insurance often includes water damage to your own things. Check your policy and report it with photos.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your water heater (給湯器) stopped this morning: no hot water. Write your phone call to the management company in Japanese, in the order of the lesson (who, what, since when, photo or error code, repeat the visit time).',
      hint: 'Use 〜号室の〜です, 〜が動きません (does not work), 〜から, and 〜ですね to repeat the time.',
      solution: [
        '# My call',
        'ひかりハイツ305号室のナイルです。',
        '給湯器が動きません。お湯が出ません。',
        '今朝からです。',
        '画面にエラー番号が出ています。',
        '写真を送りましょうか。',
        '(staff: 本日15時に業者が伺います)',
        '今日の15時ですね。承知しました。'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
