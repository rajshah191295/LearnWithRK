/* Startup Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 14 lessons: problem, customer, market size, MVP, interviews, validation, unit economics, pricing,
 * runway, dilution, product-market fit, pivot, pitching in Japan, the first enterprise customer.
 * Figures are fictional examples. General education, not legal or financial advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Problem and customer',
      rows: [
        ['Problem first', 'Score problems by frequency × pain; look for a workaround people already pay for'],
        ['Problem statement', '[Who] struggles to [do what] because [why], which costs [how much]'],
        ['Segment', 'Same job, same pain, reachable through one channel, has a budget'],
        ['Early adopters', 'Have the problem, know it, have tried to fix it, will try an unfinished product'],
        ['B2B roles', 'User (uses it), buyer (decides), payer (the budget it comes from)'],
        ['Beachhead', 'Win one small segment completely, then move to the next']
      ]
    },
    {
      h: 'Market and MVP',
      rows: [
        ['TAM', 'All customers with the problem × price'],
        ['SAM', 'The part your product and channels can serve today'],
        ['SOM', 'What you can win in 3–5 years: the number to plan with'],
        ['Bottom-up', 'Customers × price × share; check it against how many you can sell each month'],
        ['MVP', 'The smallest experiment that tests the riskiest assumption'],
        ['MVP types', 'Landing page · concierge (by hand) · Wizard of Oz (looks automatic)']
      ]
    },
    {
      h: 'Discovery and validation',
      rows: [
        ['Strong questions', '“Tell me about the last time…” · “What have you tried? What did it cost?”'],
        ['Weak questions', '“Would you use…?” · “Is this a good idea?” · “How much would you pay?”'],
        ['Commitment ladder', 'Compliment → time → reputation → money'],
        ['Hypothesis', 'We believe [who] will [do what]; we are right if [metric] ≥ [line] by [date]'],
        ['Pass line', 'Set before the test; the result decides, not your hopes'],
        ['Vanity metrics', 'Views, likes, praise: easy to grow, decide nothing']
      ]
    },
    {
      h: 'Unit economics and pricing',
      rows: [
        ['ARPU', 'Average revenue per customer per month'],
        ['LTV', 'ARPU × gross margin ÷ monthly churn (simple model)'],
        ['CAC', 'Sales + marketing spend ÷ new customers'],
        ['Payback', 'CAC ÷ monthly gross profit, in months'],
        ['LTV : CAC', '3 or more is a common rule of thumb'],
        ['Pricing', 'Floor = cost to serve; ceiling = customer value; start around 10–30% of value']
      ]
    },
    {
      h: 'Cash and funding',
      rows: [
        ['Net burn', 'Cash out − cash in, per month'],
        ['Runway', 'Cash ÷ net burn; mark the zero-cash date'],
        ['Fundraising time', 'Plan for about six months; start while runway is long'],
        ['Post-money', 'Pre-money + new money'],
        ['Investor share', 'New money ÷ post-money; older owners keep (1 − that share) of theirs'],
        ['Convertibles', 'J-KISS (Japan), SAFE (US): convert to shares at the next priced round']
      ]
    },
    {
      h: 'Fit, pivots and Japan · JP/EN',
      rows: [
        ['Product-market fit', 'Cohort retention flattens; 40% “very disappointed” is a common bar'],
        ['Pivot (ピボット)', 'Change strategy on evidence: zoom in, new segment, new problem'],
        ['PoC (概念実証)', 'Make it paid, time-boxed, measured, with the next step agreed'],
        ['Ringi (稟議)', 'Written proposal approved by each manager in turn'],
        ['Security check sheet (セキュリティチェックシート)', 'Common vendor questionnaire: keep standard answers ready'],
        ['CVC (事業会社系VC)', 'Corporate venture capital: strategic help, possible limits with rivals']
      ]
    }
  ],
  project: {
    title: 'A One-Page Startup Validation Plan',
    intro: 'Take an idea of your own (or the shift-swap example) and write a one-page plan that shows the problem, the customer, the numbers and the first tests. It is the page you would bring to a mentor or an accelerator interview.',
    steps: [
      '<b>Problem.</b> List three problems, score each by frequency × pain, and write a problem statement for the winner.',
      '<b>Customer.</b> Narrow to a segment in three steps, describe the early adopters, and name the user, buyer and payer.',
      '<b>Market.</b> Size TAM, SAM and SOM bottom-up (customers × yearly price × share) and add one sanity check.',
      '<b>Interviews.</b> Write five strong, past-focused questions and the commitment you will ask for at the end.',
      '<b>Riskiest assumption and MVP.</b> Name the assumption that would sink everything, and design a two-week MVP to test it.',
      '<b>Hypothesis.</b> Write it with a metric, a pass line and a deadline, plus one vanity metric you will ignore.',
      '<b>Unit economics.</b> Estimate ARPU, gross margin, churn and CAC; calculate LTV, LTV : CAC and payback.',
      '<b>Cash.</b> With an imagined starting cash and burn, calculate runway and the month you would start raising.'
    ],
    starter: [
      '# One-page validation plan: [idea name]',
      '',
      '## Problem',
      '- Problem statement: [who] struggles to [what] because [why], costing [how much]',
      '- Score: [times a month] × [pain 1-5] = [score]',
      '',
      '## Customer',
      '- Segment: [industry] → [same pain] → [already tried a fix]',
      '- User / buyer / payer:',
      '',
      '## Market (bottom-up, yearly price)',
      '- TAM: [customers] × [price] =',
      '- SAM:',
      '- SOM: [share]% in 3 years =        check: [customers ÷ 36] a month',
      '',
      '## First test',
      '- Riskiest assumption:',
      '- MVP (2 weeks):',
      '- We believe ... We are right if [metric] ≥ [line] by [date]',
      '',
      '## Numbers',
      '- ARPU / margin / churn / CAC:',
      '- LTV:      LTV : CAC:      payback (months):',
      '- Cash / net burn / runway / start raising by month:'
    ].join('\n'),
    done: [
      'The problem statement names who, what, why and the cost',
      'The segment is narrow enough to reach through one channel, with user, buyer and payer named',
      'TAM, SAM and SOM are each written as customers × price, with a sanity check per month',
      'The hypothesis has a metric, a pass line and a deadline set before the test',
      'LTV, CAC, LTV : CAC and payback are calculated and the arithmetic checks out',
      'Runway and the month to start fundraising are stated'
    ],
    stretch: [
      'Run three real customer interviews with your questions and update the plan with their exact words.',
      'Build the landing page or concierge MVP and report the result against your pass line.',
      'Add a Japan section: how approval (ringi), budget timing and security checks would affect your first enterprise sale.'
    ]
  }
};
