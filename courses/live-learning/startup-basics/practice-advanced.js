/* Startup Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sb-runway': {
    quiz: [
      { q: 'Cash is ¥60M, monthly costs are ¥6M and revenue is ¥1M. What is the runway?',
        o: ['10 months', '12 months', '60 months', '6 months'], a: 1,
        why: 'Net burn = ¥6M − ¥1M = ¥5M; ¥60M ÷ ¥5M = 12 months. Dividing by gross burn (¥6M) gives 10 and ignores revenue.' },
      { q: 'Fundraising takes about six months and the zero-cash date is month 12. When should Aya start?',
        o: ['Month 11', 'Month 12', 'By month 6', 'After the zero-cash date'], a: 2,
        why: 'She needs about six months, so she must start by month 6, while runway still looks healthy to investors.' },
      { q: 'Costs drop by ¥0.5M and revenue grows by ¥0.5M. What is the new runway with ¥60M?',
        o: ['12 months', '13 months', '20 months', '15 months'], a: 3,
        why: 'Net burn falls from ¥5M to ¥4M; ¥60M ÷ ¥4M = 15 months. Both moves together cut ¥1M.' },
      { q: 'What does <b>default alive</b> mean?',
        o: ['On current growth and costs, the company reaches profit before cash runs out', 'The company has raised a Series A', 'The founders are still working full time', 'Revenue is above zero'], a: 0,
        why: 'It is a question about the current path: without new money, do revenue and costs meet in time?' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your startup has ¥36M, spends ¥4M a month and earns ¥1M a month. Work out the runway and the month you must start raising, then list two levers you would pull first.',
      hint: 'Net burn first. Then subtract about six months of fundraising time from the runway.',
      solution: 'Net burn = ¥3M; runway = 12 months; start raising by month 6. Levers: pause two planned hires (costs) and move the top 20 trial customers to paid plans (revenue). Recalculate runway every month.',
      lang: 'notes'
    }
  },
  'sb-dilution': {
    quiz: [
      { q: 'An investor puts in ¥100M at a pre-money valuation of ¥400M. What is the post-money valuation?',
        o: ['¥300M', '¥400M', '¥500M', '¥4,000M'], a: 2,
        why: 'Post-money = pre-money + new money = ¥400M + ¥100M = ¥500M.' },
      { q: 'In that round, what share does the investor own?',
        o: ['25%', '20%', '10%', '40%'], a: 1,
        why: '¥100M ÷ ¥500M = 20%. 25% comes from dividing by the pre-money, a common mistake.' },
      { q: 'Aya owns 40%. A Series A investor takes 20%. What does Aya own afterwards?',
        o: ['32%', '20%', '40%', '36%'], a: 0,
        why: 'Existing owners keep 80% of their share: 40% × 0.8 = 32%.' },
      { q: 'What is <b>J-KISS</b>?',
        o: ['A Japanese tax form', 'A government grant for startups', 'A type of bank loan', 'A standard seed convertible contract used in Japan'], a: 3,
        why: 'J-KISS is a convertible instrument for seed deals; it usually turns into shares at the next priced round. Check the official documents and a lawyer for details.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two founders own 50% each. A seed fund offers ¥50M at ¥200M pre-money. Then a Series A brings ¥300M at ¥1,200M pre-money. Work out everyone’s share after each round.',
      hint: 'Investor % = new money ÷ post-money. Everyone else is multiplied by (1 − investor %).',
      solution: 'Seed: post ¥250M, fund 20%, founders 40% each. Series A: post ¥1,500M, new investor 20%; founders 40% × 0.8 = 32% each, seed fund 20% × 0.8 = 16%. Total 32 + 32 + 16 + 20 = 100%.',
      lang: 'notes'
    }
  },
  'sb-pmf': {
    quiz: [
      { q: 'Which retention curve shows product-market fit?',
        o: ['One that keeps falling toward zero', 'One that drops at first, then flattens', 'One that only shows total sign-ups', 'One that starts at 50%'], a: 1,
        why: 'A flat tail means a core group keeps getting value. Falling to zero means everyone eventually leaves.' },
      { q: 'v1 retention falls to 11% after six months. What should Aya do first?',
        o: ['Double the ad budget', 'Hire more sales people', 'Raise prices', 'Fix retention before spending on growth'], a: 3,
        why: 'More ads only pour more users into a leaky bucket. Narrow the segment and fix the core job first.' },
      { q: 'In the survey, 46% say “very disappointed”. How does that compare to the common bar?',
        o: ['Below the 40% bar', 'Above the 40% bar', 'Exactly at the bar', 'There is no bar'], a: 1,
        why: '46% is above the common 40% benchmark (the Sean Ellis test), so it supports fit, together with the flat curve.' },
      { q: 'What is a <b>cohort</b>?',
        o: ['Users grouped by the month they started', 'All users of a competitor', 'The sales team', 'A type of survey'], a: 0,
        why: 'Following one start-month group over time shows retention clearly, without new sign-ups hiding the trend.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your app’s monthly cohort retention is 100, 60, 40, 30, 22, 16%. Is there fit? Write two changes you would try and how you would know they worked.',
      hint: 'Look at whether the curve is still falling at the end. Then think about narrowing the segment or fixing the core job.',
      solution: 'No fit yet: it is still falling by about a quarter each month. Try (1) focusing on the user group with the best retention, and (2) improving the first-week experience of the core feature. It worked if new cohorts flatten (for example above 30% from month 3) and the “very disappointed” share rises toward 40%.',
      lang: 'notes'
    }
  }
});
