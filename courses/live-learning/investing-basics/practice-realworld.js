/* Financial Investing Basics track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. Rules as of 2026.
 * General education, not financial advice: check the official sources. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nisa-plan': {
    quiz: [
      { q: 'What is the most you can put into NISA in one year (as of 2026)?',
        o: ['¥1.2M', '¥2.4M', '¥3.6M', '¥18M'], a: 2,
        why: 'Tsumitate quota ¥1.2M + growth quota ¥2.4M = ¥3.6M a year. ¥18M is the lifetime limit.' },
      { q: 'Aoi invests ¥50,000 a month. How many years until she fills the ¥18M lifetime limit?',
        o: ['5 years', '30 years', '15 years', '36 years'], a: 1,
        why: '¥50,000 × 12 = ¥600,000 a year. ¥18,000,000 ÷ ¥600,000 = 30 years.' },
      { q: 'Aoi sells holdings she bought for ¥600,000, now worth ¥1,000,000. What happens to her lifetime room?',
        o: ['¥600,000 of room comes back the next year', '¥1,000,000 comes back at once', 'Nothing comes back', 'Her account closes'], a: 0,
        why: 'Room is counted at purchase cost, and it is restored from the following year, still within the yearly limits.' },
      { q: 'Which statement about NISA is <b>true</b>?',
        o: ['Losses reduce tax on your other gains', 'Gains become taxable after 5 years', 'You can open NISA accounts at several firms in the same year', 'Growth in value does not use up lifetime room'], a: 3,
        why: 'The limit counts what you paid. Value growth stays tax-free and uses no room. NISA losses do not count for tax, and you hold one NISA account at a time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sora (fictional), 24, starts work in Tokyo in April. Take-home pay is ¥230,000 a month, costs about ¥180,000, and he has ¥200,000 in savings. Sketch a first-year NISA plan for him in 4–5 lines. Education, not advice.',
      hint: 'Cushion first, then a monthly amount he can keep up, then which quota and what kind of fund.',
      solution: '1. Build cash first: aim for a few months of costs (for example ¥540,000) in deposits; he has ¥200,000.\n2. Of the ¥50,000 surplus: ¥30,000 to cash until the cushion is full, ¥20,000 into NISA from the start.\n3. Use the tsumitate quota with one low-cost, broadly diversified fund, bought automatically on payday.\n4. When the cushion is full, raise NISA to ¥40,000–50,000.\n5. Check the rules on the FSA’s NISA site, and do not stop the plan in a market fall.',
      lang: 'notes'
    }
  },
  'money-order': {
    quiz: [
      { q: 'Kenta has ¥400,000 of card debt at 15% and ¥80,000 a month spare. What comes first?',
        o: ['Start iDeCo for the tax deduction', 'Pay off the card debt', 'Buy shares that pay dividends', 'Put it all in NISA'], a: 1,
        why: 'Paying it off is a sure 15% saving in interest (about ¥60,000 a year). It takes 5 months at ¥80,000.' },
      { q: 'Kenta’s costs are ¥220,000 a month. What is a six-month emergency fund?',
        o: ['¥660,000', '¥1,800,000', '¥480,000', '¥1,320,000'], a: 3,
        why: '6 × ¥220,000 = ¥1,320,000. Some people aim for three months; the point is to never sell investments to pay bills.' },
      { q: 'Why might Kenta use NISA before iDeCo?',
        o: ['NISA money can be withdrawn any time; iDeCo is locked until 60', 'NISA gives a bigger tax deduction', 'iDeCo is not allowed for employees', 'NISA has no limits'], a: 0,
        why: 'iDeCo gives a deduction but locks the money; NISA is flexible. Many people use both, iDeCo only for money they are sure about.' },
      { q: 'Kenta plans a wedding in 3 years. Where should that money sit?',
        o: ['A stock fund for growth', 'iDeCo', 'Deposits or other safe savings', 'Split equally among 3 stock funds'], a: 2,
        why: 'Money needed within about 5 years should not face a market fall right before the date.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Mai (fictional), 35, has ¥100,000 a month spare, ¥1,500,000 in savings (costs ¥250,000 a month), no debt, and a company DC plan still in its default deposit product. She wants to buy a flat in 4 years (deposit ¥3,000,000). Write her order of decisions.',
      hint: 'Check the cushion, separate the flat money by time, then long-term investing and the DC.',
      solution: '1. Cushion: 6 × ¥250,000 = ¥1,500,000. She has it. Keep it in cash.\n2. Flat in 4 years: save toward ¥3,000,000 in deposits, for example ¥60,000 a month (about ¥2,880,000 in 4 years, plus any bonus).\n3. Long-term: the other ¥40,000 a month into NISA with a low-cost broad fund.\n4. DC: review the default deposit product; with 25+ years to go, she can read the plan’s fund list and choose a mix she can live with.\n5. iDeCo only for money she is sure she will not need before 60. General education; check official limits.',
      lang: 'notes'
    }
  },
  'red-flags': {
    quiz: [
      { q: '“Guaranteed 3% a month.” About what yearly return is that?',
        o: ['36%', '42.6%', '3%', '12%'], a: 1,
        why: '1.03 to the power 12 ≈ 1.426, so about 42.6% a year, guaranteed. No honest investment promises that.' },
      { q: 'A fund earns ¥400 a year per ¥10,000 unit but pays out ¥1,200. After 5 years the unit price is…',
        o: ['¥10,000', '¥12,000', '¥8,000', '¥6,000'], a: 3,
        why: 'Each year ¥800 more is paid out than earned: ¥10,000 − 5 × ¥800 = ¥6,000. Part of the payouts was her own money.' },
      { q: 'What is the first thing to check about a firm offering investments in Japan?',
        o: ['Whether it is on the FSA’s register of licensed firms', 'How many followers it has', 'Whether its website looks professional', 'Whether a friend already joined'], a: 0,
        why: 'Firms selling investments must be registered; the FSA publishes the list. Followers and websites prove nothing.' },
      { q: 'Yui already sent money to a suspicious platform, which now asks for a “release fee” to withdraw. What should she do?',
        o: ['Pay the fee to get her money back', 'Send more to show trust', 'Stop paying and get help, for example from the consumer hotline 188 or the police', 'Delete the messages and forget it'], a: 2,
        why: '“Fees to withdraw” are a classic second stage of a scam. Stop, keep the records, and get help quickly.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your aunt (fictional) was offered, at a free seminar, a “premium” fund: 3% sales fee, 2.2% yearly fee, generous monthly payouts, and a gift if she signs today. She plans to put in ¥5,000,000. Write a short message to her with the questions she should ask and what she should check.',
      hint: 'Turn the fees into yen, ask where payouts come from, and name the pressure tactic.',
      solution: 'Before signing, could you ask for these in writing?\n1. Costs in yen: 3% = ¥150,000 on day one; 2.2% ≈ ¥110,000 every year.\n2. What has the fund actually earned after fees over 5–10 years, and how much of each payout is a return of your own money (元本払戻金)?\n3. Is the firm registered with the FSA? (Check the FSA’s list.)\nThe “sign today” gift is pressure: a good product will still be there next week. Compare with a low-cost index fund first.',
      lang: 'notes'
    }
  }
});
