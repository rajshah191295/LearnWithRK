/* Retail track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-market': {
    quiz: [
      { q: 'Why do Japanese konbini get several deliveries a day?', o: ['Tiny shelves and short-life food need frequent, fresh refills', 'Trucks are cheaper at night', 'The law requires it', 'They have large back rooms'], a: 0,
        why: 'Small stores with bento, bread and chilled food need small, frequent, temperature-sorted deliveries to stay full and fresh.' },
      { q: 'How does a semi-self register (セミセルフレジ) work?', o: ['Customers scan and pay themselves', 'Staff scan items; customers pay at a machine', 'A robot scans everything', 'Customers pay by phone before entering'], a: 1,
        why: 'Trained staff keep scanning (fewer errors); paying moves to machines, so lanes serve more customers per hour.' },
      { q: 'What are お中元 and お歳暮?', o: ['Konbini services', 'Point programmes', 'Summer and year-end gift seasons', 'Tax rules'], a: 2,
        why: 'Ochūgen (summer) and oseibo (year end) are gift seasons that matter a lot for department stores.' },
      { q: 'About what share of payments in Japan was cashless in 2023?', o: ['Under 1 in 10', 'Over 9 in 10', 'About 7 in 10', 'About 4 in 10'], a: 3,
        why: 'About 4 in 10 (2023), and rising. Cash, cards, IC cards and QR apps all work side by side at the till.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas grocery chain plans its first store in a Japanese city, near a station. List five design choices that differ from its big suburban stores at home.',
      hint: 'Think about how people arrive, how often they shop, shelf space, fresh food, payments and points.',
      solution: '1. Smaller store, smaller pack sizes: people walk and shop often.\n2. More ready-to-eat food (bento, salads), with several deliveries a day.\n3. Accept many payment types: cash, cards, IC cards, QR apps.\n4. A point card or app (or join a shared points programme).\n5. Semi-self or self-checkout to cope with staff shortages, and prices shown tax-inclusive (総額表示).',
      lang: 'notes'
    }
  },
  'client-case': {
    quiz: [
      { q: 'Why did the project fix the item master before building the forecast?', o: ['A forecast on bad data orders the wrong thing faster', 'The model needed less data', 'It was cheaper to skip', 'The law required it'], a: 0,
        why: '15% of records had wrong case sizes or status. Bad master data turns a good forecast into bad orders.' },
      { q: 'What did the 5 control stores show?', o: ['That the pilot failed', 'That the season, not the system, caused the gain', 'That the gain came from the new ordering, not the season', 'That more stores were needed'], a: 2,
        why: 'Control stores kept manual ordering and barely moved (stockouts 6.0 → 5.8%), so the pilot gain is due to the change.' },
      { q: 'Why plan the business case on half the pilot gain?', o: ['The CFO asked for a smaller number', 'Pilots get extra care; full rollouts usually achieve less', 'Half the stores will not use it', 'Tax rules'], a: 1,
        why: 'Under-promise: ¥430.2M a year planned instead of ¥860.4M still pays back in about 10 months, and trust grows when results beat the plan.' },
      { q: 'Which timing is the riskiest for a rollout wave in Japan?', o: ['A quiet week in June', 'Golden Week or the year-end peak', 'A Tuesday morning', 'Right after the pilot review'], a: 1,
        why: 'Peaks bring unusual demand and busy staff; a new ordering system should not go live then.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You present the Aozora Foods pilot to the steering committee. Write the five points of your one-page summary: problem, what you tested, results, business case and the decision you ask for.',
      hint: 'Use the lesson’s numbers. A decision request should be specific: what, how many stores, by when, with what conditions.',
      solution: 'Problem: hand orders take 90 min a day per store; stockouts 6.0%, waste 2.4% of sales.\nTest: 8 weeks, 5 pilot vs 5 control stores, after fixing item master data.\nResults: stockouts 3.5%, waste 1.8%, ordering 30 min; control stores barely changed.\nBusiness case: about ¥7.2M per store a year; planned on half the gain → ¥430.2M a year, payback ~10 months.\nDecision: approve Wave 1 (20 stores) from month 2, avoiding Golden Week, with data owners named per category.',
      lang: 'notes'
    }
  },
  'point-cards': {
    quiz: [
      { q: 'Members spend ¥30B a year and earn 1 point (¥1) per ¥100. How many points are issued?', o: ['¥30M', '¥3B', '¥300M', '¥240M'], a: 2,
        why: '¥30B × 1% = ¥300M of points. ¥240M is the part that gets used (80%).' },
      { q: 'What is breakage?', o: ['Points issued but never used', 'A broken card reader', 'Points used on double-point days', 'The fee for a shared programme'], a: 0,
        why: 'Points that expire or are forgotten. Here ¥60M of the ¥300M. Until used or expired, the balance is a liability.' },
      { q: 'Members spend more than non-members. Why is that not proof the programme works?', o: ['Members use more coupons', 'The data is personal', 'Points cost money', 'Heavy shoppers are the ones who join (selection bias)'], a: 3,
        why: 'The true lift is measured with a random holdout group of members who get no offers.' },
      { q: 'Under Japan’s APPI, what should a retailer do before sharing ID-POS data with partners?', o: ['Nothing, if the data is useful', 'State the purpose and get consent', 'Delete the data', 'Only share it on paper'], a: 1,
        why: 'Personal data needs a stated purpose, and sharing with third parties generally needs consent. (General education, not legal advice.)' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Marketing proposes double points every weekend. Weekend member sales are ¥10B a year. Estimate the extra cost and the extra sales needed to pay for it at 30% gross margin.',
      hint: 'Double points add another 1% of weekend member sales as points. Assume the same 80% redemption rate.',
      solution: 'Extra points issued: ¥10B × 1% = ¥100M; at 80% redemption the cost is about ¥80M a year.\nBreak-even: extra gross margin must reach ¥80M → extra sales = ¥80M ÷ 30% ≈ ¥267M a year (about +2.7% on weekend member sales).\nTest it first: run double points in some stores or for a random group, and compare with a holdout.',
      lang: 'notes'
    }
  }
});
