/* Personal Finance Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Japan rules as of 2026: education only, check the official source.
 * People and figures are fictional examples. General education, not financial advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Cash flow and budget',
      rows: [
        ['Take-home pay', 'Gross pay minus social insurance and taxes; the number to plan with'],
        ['Surplus', 'Take-home − fixed costs − variable costs; negative means debt or savings drain'],
        ['Savings rate', 'Surplus ÷ take-home; track it monthly'],
        ['50/30/20', 'Needs / wants / savings: a starting split, adjust for high rent'],
        ['Pay yourself first', 'Automatic transfer to savings on payday (先取り貯蓄)'],
        ['Big items first', 'Rent, phone plan, insurance: one change saves every month']
      ]
    },
    {
      h: 'Safety net and debt',
      rows: [
        ['Emergency fund', '3 months of essential costs first, 6+ if income is irregular'],
        ['Where to keep it', 'Separate savings account with instant access, not shares'],
        ['Monthly interest', 'Yearly rate ÷ 12: 15% a year = 1.25% a month'],
        ['Revolving trap', 'Small fixed payments (リボ払い): ¥300,000 at 15% with ¥10,000/month takes 38 months'],
        ['Avalanche / snowball', 'Highest rate first (cheapest) / smallest balance first (quick wins)'],
        ['Stop adding', 'No new card spending while paying off']
      ]
    },
    {
      h: 'Insurance',
      rows: [
        ['Risk matrix', 'Likelihood × cost: budget, pay from savings, insure, or avoid'],
        ['Insure', 'Rare and very costly: liability, term life while others depend on you'],
        ['Skip', 'Rare and cheap: small warranties, covered by the emergency fund'],
        ['Japan health', 'Most working-age adults pay 30%; the High-Cost Medical Expense Benefit caps a month by income'],
        ['Before you buy', 'List public, employer and savings cover; buy only for the gap']
      ]
    },
    {
      h: 'Tax and accounts (Japan, as of 2026)',
      rows: [
        ['National income tax', '5% to ¥1.95M · 10% to ¥3.3M · 20% to ¥6.95M · 23% · 33% · 40% · 45% (taxable income)'],
        ['Marginal vs average', 'Rate on the next yen vs total tax ÷ income (¥5M taxable: 20% vs 11.45%)'],
        ['Deduction value', 'Amount × marginal rate (¥100,000 at 20% = ¥20,000)'],
        ['Resident tax', 'About 10%, on last year’s income, from June'],
        ['NISA', 'Tax-free gains; ¥1.2M tsumitate + ¥2.4M growth a year; ¥18M lifetime'],
        ['iDeCo', 'Contributions deducted from income; generally locked until 60; limits depend on your work']
      ]
    },
    {
      h: 'Growing money',
      rows: [
        ['Compounding', 'Interest on interest: ¥30,000/month for 20 years ≈ ¥12.3M at 5% vs ¥7.2M at 0%'],
        ['Rule of 72', '72 ÷ yearly rate ≈ years to double'],
        ['Averaging in', 'Same amount every month; average cost ends below average price'],
        ['Fees', '1.5% vs 0.1% on the same plan ≈ ¥1.78M less after 20 years'],
        ['Diversify', 'Broad, low-cost index fund rather than one company'],
        ['Honesty', 'Returns are never guaranteed; invest money you will not need for years']
      ]
    },
    {
      h: 'Japan words (JP / EN)',
      rows: [
        ['手取り', 'Take-home pay'],
        ['給与明細 / 源泉徴収', 'Payslip / tax withheld from pay'],
        ['年末調整 / 確定申告', 'Year-end adjustment by employer / yearly tax return'],
        ['住民税', 'Resident tax'],
        ['国民健康保険 / 国民年金', 'National Health Insurance / National Pension (self-employed)'],
        ['高額療養費制度', 'High-Cost Medical Expense Benefit']
      ]
    }
  ],
  project: {
    title: 'Your One-Page Money Plan',
    intro: 'Build a one-page plan for your own money (or for a fictional person if you prefer): where it comes from, where it goes, how you are protected and how it grows. You use every level of the track, and the result is a page you can review every few months.',
    steps: [
      '<b>Track one month.</b> Write down take-home pay and every cost for one normal month, split into fixed and variable. Work out the surplus and savings rate.',
      '<b>Set a budget.</b> Start from 50/30/20, adjust to your rent, and set one automatic payday transfer.',
      '<b>Size the emergency fund.</b> Add up essential costs, set a 3-month target, and work out how many months it will take.',
      '<b>List your debts.</b> For each: balance, rate, monthly payment. Choose avalanche or snowball and write the order.',
      '<b>Check insurance.</b> Put your risks in the 2 × 2 matrix. Note what public and employer cover you already have and the one gap you would insure.',
      '<b>Taxes and accounts.</b> Find your marginal rate on a payslip or tax slip, and decide whether NISA, iDeCo or both fit your goals.',
      '<b>Write your priority ladder.</b> Where would a ¥300,000 bonus go, in order? Assign every yen.'
    ],
    starter: [
      '# My money plan (as of: month, year)',
      '',
      '## Cash flow',
      '- Take-home pay: ¥',
      '- Fixed costs: ¥    Variable costs: ¥',
      '- Surplus: ¥    Savings rate: %',
      '',
      '## Budget and payday transfer',
      '- Needs / wants / savings: % / % / %',
      '- Automatic transfer on payday: ¥ to',
      '',
      '## Safety net',
      '- Essential costs a month: ¥',
      '- Emergency fund target (3 months): ¥    Months to reach: ',
      '',
      '## Debts (order: avalanche / snowball)',
      '- Name · balance · rate · payment',
      '',
      '## Insurance',
      '- Already covered by: ',
      '- One gap to insure: ',
      '',
      '## Tax and accounts',
      '- Marginal rate: %    NISA: yes/no    iDeCo: yes/no',
      '',
      '## Priority ladder for a ¥300,000 bonus',
      '1. ',
      '2. ',
      '3. ',
      '4. '
    ].join('\n'),
    done: [
      'Every number on the page comes from a real (or clearly fictional) month, and the surplus is checked by subtraction',
      'There is one automatic payday transfer with an amount and a date',
      'The emergency fund target and the months to reach it are written down',
      'Debts are listed in a clear payoff order',
      'The insurance section names what you already have and one gap',
      'The priority ladder assigns every yen of the ¥300,000 bonus'
    ],
    stretch: [
      'Add a 20-year projection of your monthly investing at 3% and 5% using the compounding formula, and note that returns are not guaranteed.',
      'Plan the year-2 resident tax drop or a move to freelance work: what changes in each section?',
      'Review the plan with a partner or a friend and agree on one change each.'
    ]
  }
};
