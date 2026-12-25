/* Economics Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'central-bank': {
    quiz: [
      {
        q: 'Inflation is 5% and the target is 2%. What does a central bank usually do first?',
        o: ['Cut the policy rate to boost spending', 'Raise the policy rate to cool demand', 'Print a new currency', 'Set prices for key goods'],
        a: 1,
        why: 'A higher policy rate makes borrowing dearer and saving more attractive, slowing spending and, with a lag, inflation.'
      },
      {
        q: 'Which is the right order of the transmission after a rate rise?',
        o: ['Inflation falls → loan rates rise → spending slows', 'Spending slows → policy rate rises → loan rates rise', 'Policy rate rises → loan rates rise → spending slows → inflation slows', 'Loan rates fall → spending rises → inflation slows'],
        a: 2,
        why: 'The policy rate feeds into loan and bond rates, which change borrowing and spending, which changes demand and finally prices.'
      },
      {
        q: 'Why do central banks act on <b>forecasts</b> rather than today’s inflation?',
        o: ['Because policy takes a year or two to have its full effect', 'Because today’s inflation is a secret', 'Because forecasts are always right', 'Because the law forbids using current data'],
        a: 0,
        why: 'Long and variable lags mean today’s decision mostly affects inflation one to two years ahead.'
      },
      {
        q: 'In March 2024 the Bank of Japan…',
        o: ['introduced a negative interest rate for the first time', 'abolished its 2% inflation target', 'stopped publishing its policy rate', 'ended its negative interest rate policy, its first rate rise in 17 years'],
        a: 3,
        why: 'The negative rate was introduced in 2016 and ended in March 2024. The 2% price stability target, set in 2013, remained.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You run a small furniture shop that sells many items on credit plans. The central bank has just raised rates and signalled more rises. List three effects you expect on your business in the next year and one action for each.',
      hint: 'Follow the chain: credit costs → customers’ spending → your own loans and stock. Do not forget the currency if you import wood or furniture.',
      solution: [
        '# Model answer',
        '1. Credit plans dearer → fewer big purchases.',
        '   Action: promote smaller items; offer a short 0% plan if margins allow.',
        '2. Your own variable loan costs more.',
        '   Action: cut slow-moving stock; consider fixing part of the loan.',
        '3. If the currency strengthens, imported furniture gets cheaper.',
        '   Action: renegotiate supplier prices; review your price list.',
        '',
        'Watch: the central bank statement and inflation forecasts.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'comparative-advantage': {
    quiz: [
      {
        q: 'Aoland needs 2 h for rice and 4 h for chips. What is the opportunity cost of one chip in Aoland?',
        o: ['4 rice', '½ rice', '2 rice', '1 rice'],
        a: 2,
        why: 'The 4 hours for one chip could make 4 ÷ 2 = 2 rice. In Midoria (6 h each) a chip costs only 1 rice.'
      },
      {
        q: 'Aoland is faster at both goods. Which statement is true?',
        o: ['Aoland has an absolute advantage in both, but a comparative advantage only in rice', 'Aoland has a comparative advantage in both goods', 'Midoria cannot gain from trade', 'Trade can help only Midoria'],
        a: 0,
        why: 'No one can have a comparative advantage in everything: it is about relative cost. Aoland gives up less to make rice; Midoria gives up less to make chips.'
      },
      {
        q: 'Midoria trades 10 chips for 15 rice (1.5 rice per chip). Why does this price work for both?',
        o: ['Because it equals Aoland’s own cost', 'Because it is the world average', 'Because Midoria makes more chips', 'Because it is between their own costs: 1 rice (Midoria) and 2 rice (Aoland)'],
        a: 3,
        why: 'Midoria gets more than its cost of 1 rice per chip; Aoland pays less than its cost of 2. Any price strictly between makes both better off.'
      },
      {
        q: 'After trade, both countries have 5 more rice. Why might some people in Aoland still oppose trade?',
        o: ['Because Aoland’s total output falls', 'Because Aoland’s chip workers face cheaper imports and may lose jobs', 'Because rice prices always rise with trade', 'Because opportunity cost doubles'],
        a: 1,
        why: 'National gains can hide local losses. Workers and firms in shrinking industries need time, training and support to move.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a two-person team, Kenta writes a report in 4 hours and builds a slide deck in 2 hours. Yui needs 6 hours for the report and 3 hours for the deck. You need both done by Friday. Who should do what, and why?',
      hint: 'Compute each person’s opportunity cost of the deck in “reports”. Kenta is faster at both, but that is not the question.',
      solution: [
        '# Model answer',
        'Kenta: 1 deck = 2 h = ½ report.  Yui: 1 deck = 3 h = ½ report.',
        'Equal opportunity costs → no comparative advantage here!',
        'So split by time available: Kenta does the report (4 h),',
        'Yui does the deck (3 h): both finish in parallel.',
        '',
        'Lesson: gains from specialisation come from DIFFERENT',
        'opportunity costs. Here the gain is only from working in parallel.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'market-failure': {
    quiz: [
      {
        q: 'A paper mill’s waste costs neighbours ¥150 per pack, but the mill does not pay it. What is this?',
        o: ['A public good', 'A price ceiling', 'A negative externality', 'A sunk cost'],
        a: 2,
        why: 'An externality is a cost (or benefit) for people outside the trade that is not in the price.'
      },
      {
        q: 'In the lesson, the market makes 400 packs, but the best amount for society is 300. Why?',
        o: ['Because buyers want fewer packs', 'Because the market price ignores the ¥150 external cost, so packs are too cheap', 'Because the mills are inefficient', 'Because the government sets the price at ¥300'],
        a: 1,
        why: 'With the external cost left out, supply is too low on the chart and the price too low, so more is made than is worth making.'
      },
      {
        q: 'What is the deadweight loss of the 100 extra packs?',
        o: ['½ × 100 × ¥150 = ¥7,500 a day', '100 × ¥150 = ¥15,000 a day', '400 × ¥150 = ¥60,000 a day', '¥150 a day'],
        a: 0,
        why: 'The loss is the triangle between social cost and demand over the extra 100 packs: ½ × 100 × 150 = ¥7,500.'
      },
      {
        q: 'What is the difference between a pollution tax and a cap-and-trade system?',
        o: ['A tax bans pollution; permits allow it', 'There is no difference', 'Permits are paid by consumers; taxes by firms', 'A tax fixes the price and lets quantity adjust; a cap fixes the quantity and lets the price adjust'],
        a: 3,
        why: 'Both put a price on pollution. A tax sets the price per unit; cap-and-trade sets the total amount and the permit market sets the price.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A city centre has traffic jams every weekday morning. Drivers do not pay for the delay and pollution they cause others. Propose one market-based fix and one rule-based fix, with one risk for each.',
      hint: 'Identify the external cost. A market-based fix puts a price on it; a rule-based fix limits it directly.',
      solution: [
        '# Model answer',
        'External cost: each car slows everyone else and adds pollution.',
        '',
        'Market-based: congestion charge at peak hours.',
        '  Risk: hits low-income drivers hardest → use revenue for buses.',
        'Rule-based: some streets closed to private cars at peak.',
        '  Risk: traffic moves to other streets; shops lose access.',
        '',
        'Measure before and after: travel times, air quality, footfall.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
