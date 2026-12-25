/* Financial Investing Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People and figures are fictional examples. Rules as of 2026.
 * General education, not financial or tax advice: check the official sources. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core ideas',
      rows: [
        ['Inflation', 'Prices rise over time, so cash slowly buys less'],
        ['Real return', 'Return minus inflation, roughly: what extra you can actually buy'],
        ['Compounding', 'Growth earns growth; time matters more than the monthly amount'],
        ['Rule of 72', '72 ÷ yearly rate ≈ years to double (72 ÷ 6% = 12 years)'],
        ['Time horizon', 'Money needed within a few years stays in cash or deposits']
      ]
    },
    {
      h: 'Risk and diversification',
      rows: [
        ['Risk (volatility)', 'How widely returns swing around their average'],
        ['Volatility drag', '+50% then −50% leaves 75%: big swings cost growth'],
        ['Diversification', 'Spread over many investments so one failure costs little'],
        ['Market risk', 'A market-wide fall hits almost everything; spreading cannot remove it'],
        ['Recovery maths', 'After −35% you need +53.8% to get back; after −50%, +100%']
      ]
    },
    {
      h: 'Funds and costs',
      rows: [
        ['Index fund', 'Holds a whole market list in its weights; low cost'],
        ['Active fund', 'A manager picks; higher fees; most trail their index over long periods'],
        ['信託報酬 (trust fee)', 'Yearly fund fee, taken from fund assets every day'],
        ['Sales fee / ノーロード', 'Fee when buying / no sales fee'],
        ['基準価額', 'The price of one fund unit'],
        ['Fee drag', '0.1% vs 1.5% on ¥1M over 30 years at 5%: about ¥4.2M vs ¥2.8M']
      ]
    },
    {
      h: 'Building and keeping a portfolio',
      rows: [
        ['Asset allocation', 'The stock / bond / cash mix; it sets most of the ride'],
        ['Rebalancing', 'Move back to target once a year or when 5+ points off; new money first'],
        ['Monthly investing (つみたて)', 'Fixed amount on payday; cheap months buy more units'],
        ['Lump sum vs monthly', 'Lump sum often wins in rising markets; monthly wins on habit and regret'],
        ['Fall plan', 'Decide in calm times what you will (and will not) do in a 30% fall']
      ]
    },
    {
      h: 'Japan: accounts and tax (as of 2026)',
      rows: [
        ['Taxable account', 'Gains and dividends taxed 20.315% (15.315% national + 5% local)'],
        ['特定口座 (源泉徴収あり)', 'Broker calculates and withholds tax; usually no return needed for it'],
        ['NISA quotas', 'Tsumitate ¥1.2M + growth ¥2.4M = ¥3.6M a year; lifetime ¥18M at cost (growth ≤ ¥12M)'],
        ['NISA rules', 'Tax-free with no end date; losses do not offset other gains; room freed at cost next year'],
        ['iDeCo', 'Contributions deductible; locked until 60 in principle; limits depend on your job'],
        ['Official sources', 'FSA NISA pages · official iDeCo site · National Tax Agency']
      ]
    },
    {
      h: 'Protect yourself',
      rows: [
        ['Order of decisions', 'Costly debt → emergency fund → NISA / iDeCo → taxable account'],
        ['Red flags', 'Guarantees, pressure, unregistered firm, fees not in yen, unclear, personal account'],
        ['元本払戻金', 'A payout that is your own money returned, not profit'],
        ['FSA register', 'Check that a firm selling investments is licensed'],
        ['188', 'Japan’s consumer hotline, for worries about a product or a scam']
      ]
    }
  ],
  project: {
    title: 'Write a One-Page Investment Plan',
    intro: 'Write a one-page investment plan for a fictional person, or for yourself, using every level of this track. The plan should be clear enough that the person could follow it on a bad day in the market, without asking anyone. This is a learning exercise: use example numbers and check official sources for real rules.',
    steps: [
      '<b>Pick a person.</b> Age, take-home pay, monthly costs, savings, any debt, and two goals with dates (for example “flat deposit in 4 years”, “retirement at 65”).',
      '<b>Sort the money by time.</b> List what is needed within about 5 years and keep it in deposits. Set an emergency fund of 3–6 months of costs.',
      '<b>Set the order.</b> Costly debt first, then the cushion, then long-term investing. Write the monthly amount for each phase and how long it lasts.',
      '<b>Choose the mix.</b> Pick a stock/bond mix and show what it might lose in a bad year (stocks −40%, bonds +2%). Explain why the person could live with it.',
      '<b>Choose accounts and funds.</b> Decide how much goes to NISA (which quota), iDeCo (only money for after 60) and a taxable account. Describe the kind of fund: broad, low-cost, and its yearly fee.',
      '<b>Run the numbers.</b> Estimate the value after 10, 20 and 30 years at an example 3% and 5%, and show how much a 1.5% fee would cost compared with 0.1%.',
      '<b>Write the rules.</b> When to rebalance (for example once a year or 5 points off), what to do in a 30% fall, and the red flags that mean “walk away”.'
    ],
    starter: 'A one-page plan (notes or a document) with these headings: Person · Money by time · Order and phases · Mix · Accounts and funds · Numbers · Rules · Sources checked.',
    done: [
      'Near-term money and an emergency fund are kept out of investments',
      'Each phase has a monthly amount in yen and a length in months',
      'The mix comes with its example bad-year loss',
      'NISA amounts stay within ¥1.2M / ¥2.4M a year and ¥18M lifetime',
      'Projections at 3% and 5%, and the cost of a higher fee, are shown',
      'The plan says what to do in a 30% fall, and lists the official sources to check'
    ],
    stretch: [
      'Add a second person with a different horizon (for example 55 years old) and compare the two plans.',
      'Model a 35% fall in year 3 and show the holder vs panic-seller outcome for your person.',
      'Add the company DC: what the default product is, and the mix you would review it towards.'
    ]
  }
};
