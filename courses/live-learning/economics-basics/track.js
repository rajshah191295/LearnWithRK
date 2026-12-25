/* Economics Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. People, companies and figures are fictional examples. General education, not financial advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Choices and markets',
      rows: [
        ['Scarcity', 'Wants have no limit; people, time, land and machines do, so we must choose'],
        ['Opportunity cost', 'The value of the best alternative you give up (time counts too; sunk costs do not)'],
        ['PPF', 'All best output mixes: on it = efficient, inside = waste, outside = not yet; growth shifts it out'],
        ['Demand / supply', 'Price ↑ → quantity demanded ↓ / quantity supplied ↑'],
        ['Equilibrium', 'Where demand meets supply; surplus pushes the price down, shortage pushes it up'],
        ['Shift vs movement', 'Own price → slide along the curve; income, tastes, costs, technology → the curve shifts']
      ]
    },
    {
      h: 'Elasticity and pricing',
      rows: [
        ['Price elasticity', '% change in quantity ÷ % change in price'],
        ['Elastic (above 1)', 'Price ↑ → revenue ↓; close substitutes, big share of budget, wants'],
        ['Inelastic (below 1)', 'Price ↑ → revenue ↑; needs, few substitutes, small share of budget'],
        ['Gross profit', '(Price − cost per unit) × units: compare options on profit, not price'],
        ['Break-even volume', 'Old profit ÷ new margin per unit: the most volume you can lose'],
        ['Test before roll-out', 'Pilot stores vs similar control stores, with a stop rule']
      ]
    },
    {
      h: 'Measuring the economy',
      rows: [
        ['GDP', 'Market value of final goods and services made in a country in a period'],
        ['Value added', 'Sales minus bought-in inputs; adding value added avoids double counting'],
        ['Spending view', 'GDP = C + I + G + (X − M)'],
        ['Real vs nominal', 'Real removes price changes: real growth ≈ nominal growth − inflation'],
        ['CPI', 'Cost of a fixed basket over time; index = basket now ÷ base × 100'],
        ['Real wage', '≈ wage growth − inflation (+2% − 3% ≈ −1%)']
      ]
    },
    {
      h: 'Money, interest and central banks',
      rows: [
        ['Compound interest', 'Value = start × (1 + r)ⁿ; ¥1M at 3% for 10 years ≈ ¥1.34M'],
        ['Rule of 72', 'Years to double ≈ 72 ÷ rate in %'],
        ['Real interest rate', '≈ nominal rate − inflation'],
        ['Policy rate', 'Short-term rate a central bank steers; loan, mortgage and bond rates follow'],
        ['Transmission', 'Rates → borrowing and spending, currency → demand → inflation, with a lag of a year or two'],
        ['Bank of Japan', '2% price stability target since 2013; negative rate 2016 → ended March 2024 (check its site for today’s rate)']
      ]
    },
    {
      h: 'Trade and market failure',
      rows: [
        ['Absolute advantage', 'Fewer resources per unit than another producer'],
        ['Comparative advantage', 'Lower opportunity cost: specialise in it and trade at a price between both sides’ costs'],
        ['Exchange rate', '¥ per $1; more yen per dollar = weaker yen (円安): exporters and tourism gain, importers pay more'],
        ['Hedge', 'Forward contract fixes a future rate; natural hedge matches currencies of costs and sales'],
        ['Externality', 'Cost or benefit outside the deal; social cost = private cost + external cost'],
        ['Fixes', 'Pigouvian tax, tradable permits, rules, subsidies; public goods, hidden information, market power also fail']
      ]
    },
    {
      h: 'Japanese terms',
      rows: [
        ['需要 / 供給', 'juyō / kyōkyū · demand / supply'],
        ['機会費用', 'kikai hiyō · opportunity cost'],
        ['国内総生産 (GDP)', 'kokunai sō seisan · gross domestic product'],
        ['物価 / 消費者物価指数', 'bukka / shōhisha bukka shisū · prices / consumer price index'],
        ['金利 / 日本銀行', 'kinri / Nippon Ginkō · interest rate / Bank of Japan'],
        ['円安 / 円高 / 値上げ', 'en-yasu / en-daka / neage · weak yen / strong yen / price rise']
      ]
    }
  ],
  project: {
    title: 'Economic Briefing for a Small Business',
    intro: 'Write a two-page briefing for a fictional small business in Japan (a café, a bakery, a parts maker or an online shop) on how prices, interest rates and the yen affect it over the next year. You will use every level of the track: markets, elasticity, inflation, rates, trade and a real decision.',
    steps: [
      '<b>Pick the business.</b> Name it, say what it sells, to whom, and list its 3 biggest costs with a monthly figure for each (fictional but realistic).',
      '<b>Map its market.</b> Sketch demand and supply for its main product. Name two things that could shift demand and two that could shift supply this year.',
      '<b>Estimate elasticity.</b> Use a past price change (invented) to estimate elasticity, and say whether a 5% price rise would raise or lower revenue.',
      '<b>Inflation check.</b> Build a mini cost basket for the business and compute its own cost inflation for the year.',
      '<b>Interest and currency.</b> Give the business a loan (fixed or variable) and, if it imports, a dollar cost. Stress-test both: rates +1 point, yen 10% weaker.',
      '<b>Decide.</b> Recommend one pricing decision with a break-even volume, a pilot plan and a stop rule.',
      '<b>Write it up.</b> Two pages: situation, numbers, risks, recommendation, and what you would watch each month.'
    ],
    starter: [
      '# Briefing · [business name]',
      '## 1. The business',
      'Sells: …  ·  Customers: …',
      'Costs per month: … / … / …',
      '',
      '## 2. Market',
      'Demand shifters: … , …',
      'Supply shifters: … , …',
      '',
      '## 3. Elasticity',
      'Past change: price … → … , volume … → …',
      'Elasticity ≈ …  → a 5% rise would … revenue',
      '',
      '## 4. Cost inflation',
      'Basket last year ¥… → this year ¥…  (= …%)',
      '',
      '## 5. Stress tests',
      'Loan ¥… at …% → +1 pt: interest ¥… , cover …×',
      'Dollar cost $… at ¥… → 10% weaker yen: ¥…',
      '',
      '## 6. Recommendation',
      'Decision: …  · Break-even volume: …',
      'Pilot: …  · Stop rule: …',
      '',
      '## 7. Watch monthly',
      'CPI · central bank decisions · ¥/$ · own sales'
    ].join('\n'),
    done: [
      'Every number on the page is computed from your own stated inputs, and the maths checks out.',
      'The briefing names at least one demand shift and one supply shift and their effect on price and quantity.',
      'The elasticity estimate leads to a clear revenue conclusion.',
      'Both stress tests (rates +1 point, yen 10% weaker) are shown with their yen effect.',
      'The recommendation has a break-even volume, a pilot with a control group and a stop rule.',
      'The page says the figures are fictional and that it is general education, not financial advice.'
    ],
    stretch: [
      'Add a sensitivity table: profit for two elasticities and two exchange rates.',
      'Compare a fixed and a variable loan over 3 years under two rate paths.',
      'Look up the latest CPI release from the Statistics Bureau of Japan and the Bank of Japan’s latest policy statement, and say what they mean for the business.'
    ]
  }
};
