/* Asset & Wealth Management track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Figures are fictional examples; NISA limits and the 20.315% tax rate are the rules since January 2024. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Investment trust', '投資信託 (toushi shintaku) · a pooled fund sold to the public'],
        ['Asset manager', '委託会社 / 運用会社 · designs and runs the funds'],
        ['Distributor', '販売会社 · bank, broker or platform that sells funds'],
        ['Trustee bank', '受託会社 · holds the fund\'s assets apart from the manager'],
        ['Ongoing fee', '信託報酬 · % of assets a year, taken daily inside the NAV'],
        ['NAV', '基準価額 · price per 10,000 units in Japanese funds'],
        ['Total net assets', '純資産総額 · assets − liabilities of the whole fund'],
        ['Suitability', '適合性の原則 · advice must fit the client'],
        ['Customer-oriented conduct', '顧客本位の業務運営 · FSA principles: put clients first'],
        ['Settlement', '受渡 · exchange of cash and securities (Japanese shares: T+2)']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['AUM', 'Market value of money managed · grows by flows and markets'],
        ['Revenue yield', 'Revenue ÷ average AUM, in bp · falling = fee compression'],
        ['Organic growth', 'Net flows ÷ starting AUM · positive every year is the goal'],
        ['Operating margin', 'Operating profit ÷ revenue · watch how much it swings with markets'],
        ['Excess return', 'Fund return − benchmark, after fees · positive over 3–5 years'],
        ['Information ratio', 'Excess return ÷ tracking error · higher is better'],
        ['Share of clients in profit', 'Clients with a gain ÷ all clients · an outcome KPI in Japan']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['CRM', 'Client relationships and contacts · client master, meetings, tasks'],
        ['Risk profiler', 'Questionnaire to risk band · answers, scores, review dates'],
        ['OMS', 'Orders, positions, pre-trade compliance · orders, limits, breaches'],
        ['EMS', 'Routes orders to brokers · fills, prices, commissions'],
        ['IBOR / ABOR', 'Live book for traders / official book for the NAV · positions, cash, valuations'],
        ['Transfer agent system', 'Register of unitholders · subscriptions, redemptions, units'],
        ['Security master and price feeds', 'One record per security, independent prices · codes, terms, daily prices']
      ]
    },
    {
      h: 'Formulas',
      rows: [
        ['Revenue', 'AUM × fee rate · ¥ bn × bp ÷ 10 = ¥ m'],
        ['NAV per unit', '(assets − liabilities) ÷ units'],
        ['Daily fee accrual', 'net assets × fee ÷ 365'],
        ['Portfolio volatility (2 assets)', '√(w₁²σ₁² + w₂²σ₂² + 2w₁w₂ρσ₁σ₂)'],
        ['Parametric VaR 95%', '1.645 × volatility × value (simple version)'],
        ['Max drawdown', '(peak − trough) ÷ peak']
      ]
    },
    {
      h: 'Japan quick facts',
      rows: [
        ['Household money', 'About half of financial assets in cash and deposits'],
        ['NISA yearly room', 'Tsumitate ¥1.2 m + growth ¥2.4 m = ¥3.6 m'],
        ['NISA lifetime limit', '¥18 m at cost, growth at most ¥12 m; sold room returns the next year'],
        ['Tax outside NISA', '20.315% on gains and dividends'],
        ['Policy slogan', '貯蓄から投資へ · from savings to investment']
      ]
    }
  ],
  project: {
    title: 'Fee, Risk and Suitability Review for a Client',
    intro: 'You are a junior analyst at a fictional wealth firm. A new client brings an existing portfolio; you review its costs, risk and fit, then write a one-page recommendation with every number shown.',
    steps: [
      '<b>Profile the client.</b> Use the starter facts and the five-question scoring from the Onboarding lesson to find the risk band and capacity for loss.',
      '<b>Cost it in yen.</b> For each fund, work out the yearly ongoing fee in yen and any sales charges paid in the last year.',
      '<b>Measure the risk.</b> Group the holdings into equity and bonds, find the weights, then estimate portfolio volatility (correlation 0.2) and a one-year 95% VaR in yen.',
      '<b>Compare with the model.</b> Put the current mix next to the model portfolio for the client\'s band and list the trades needed to rebalance.',
      '<b>Check conduct.</b> Flag anything that looks like churning or an unsuitable product, and say what you would ask the previous adviser.',
      '<b>Use the tax wrapper.</b> Decide what goes into NISA this year (tsumitate and growth frames) and why.',
      '<b>Write the recommendation.</b> One page: profile, findings, proposed mix, costs before and after in yen, and the review date.'
    ],
    starter: [
      '# Client: Ms Haruka Kudo (fictional), 50, ¥30 m to invest',
      '- Goal: retire at 65 with extra income; horizon 15 years',
      '- Answers: horizon (4), experience (3), 20% fall: hold (3), income steady (4), share invested 70% (2)',
      '- Emergency cash: 6 months kept separately; no loans',
      '',
      '# Current holdings',
      '- Active Japan equity fund A: ¥12 m · fee 1.65% · bought 4 months ago with a 3.3% charge',
      '- Active Japan equity fund B: ¥9 m · fee 1.54% · bought 10 months ago with a 3.3% charge',
      '- Global bond fund: ¥6 m · fee 0.55%',
      '- Cash: ¥3 m',
      '',
      '# Assumptions',
      '- Equity volatility 20%, bonds 5%, correlation 0.2',
      '- Model portfolios: Balanced 50 / 40 / 10 (equity / bonds / cash)',
      '- Low-cost index funds available at 0.10–0.20% a year, no sales charge'
    ].join('\n'),
    done: [
      'Risk band found with the score shown (4 + 3 + 3 + 4 + 2 = 16: Balanced)',
      'Yearly fees in yen for every fund, and their total',
      'Current equity / bonds / cash weights and portfolio volatility, with the formula used',
      'A one-year 95% VaR in yen, with a sentence explaining what it means',
      'A trade list that moves the mix to 50 / 40 / 10',
      'A conduct note on the two recent switches with sales charges',
      'A NISA plan within ¥1.2 m tsumitate and ¥2.4 m growth for this year',
      'Costs before and after the change, in yen per year'
    ],
    stretch: [
      'Add a stress test (equity −30%, bonds +2%) and show the loss in yen.',
      'Show the 15-year difference in fees between the current funds and index funds, assuming no growth.',
      'Write the same recommendation as a short Japanese summary for the client, using the glossary terms.'
    ]
  }
};
