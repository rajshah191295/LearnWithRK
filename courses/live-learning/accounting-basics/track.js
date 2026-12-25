/* Accounting & Finance for Non-finance People track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. People, companies and figures are fictional examples. General education, not financial advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The three statements',
      rows: [
        ['P&L (損益計算書)', 'A period: revenue − costs = profit. “Did we make money?”'],
        ['Balance sheet (貸借対照表)', 'One date: assets = liabilities + equity. “What do we own and owe?”'],
        ['Cash flow statement (キャッシュ・フロー計算書)', 'A period: operating + investing + financing = change in cash'],
        ['Accrual basis', 'Sales and costs count when earned or used, not when cash moves'],
        ['Profit ≠ cash', 'Credit sales, stock, equipment and loan repayments make them differ']
      ]
    },
    {
      h: 'Reading a P&L (Japanese GAAP layers)',
      rows: [
        ['Revenue (売上高)', 'The top line'],
        ['Gross profit (売上総利益)', 'Revenue − cost of sales'],
        ['Operating profit (営業利益)', 'Gross profit − SG&A (販管費): the core business'],
        ['Ordinary profit (経常利益)', 'Operating profit ± non-operating items such as interest'],
        ['Net profit (当期純利益)', 'After extraordinary items (特別損益) and income taxes'],
        ['Margin', 'Any profit ÷ revenue; compare over time and with peers']
      ]
    },
    {
      h: 'Key ratios',
      rows: [
        ['Gross / operating margin', 'Gross or operating profit ÷ revenue'],
        ['ROE', 'Net profit ÷ equity; check debt before praising a high one'],
        ['Current ratio', 'Current assets ÷ current liabilities; above 1 covers short-term bills'],
        ['DSO / DIO / DPO', 'Days to collect / days stock sits / days until we pay suppliers'],
        ['Cash conversion cycle', 'DIO + DSO − DPO, in days'],
        ['Free cash flow', 'Operating cash flow − investment']
      ]
    },
    {
      h: 'Costs, budgets and decisions',
      rows: [
        ['Fixed vs variable', 'Rent and salaries stay; materials and fees grow with each unit'],
        ['Contribution', 'Price − variable cost per unit'],
        ['Break-even', 'Fixed costs ÷ contribution per unit'],
        ['Variance', 'Actual − budget; split into volume (units × budget price) and price (price change × actual units)'],
        ['Depreciation (減価償却)', 'Spreads an asset’s cost over its useful life; added back in cash flow'],
        ['NPV', 'Present value of cash in − investment; positive beats the hurdle rate'],
        ['Payback', 'Investment ÷ yearly cash in; simple but ignores timing']
      ]
    },
    {
      h: 'Japan at work',
      rows: [
        ['Fiscal year', 'Often April–March; budgets are prepared in winter and spring'],
        ['Kessan tanshin (決算短信)', 'Quarterly results summary of listed companies, on TDnet'],
        ['Securities report (有価証券報告書)', 'The full annual report, on EDINET'],
        ['Progress rate (進捗率)', 'Year-to-date result ÷ full-year forecast (業績予想)'],
        ['Ringi (稟議)', 'Approval document that circulates for review and stamps; prepare with nemawashi (根回し)'],
        ['Payment terms', 'Month-end close, pay at the end of the next month is common; check the rules that protect small suppliers']
      ]
    },
    {
      h: 'Red flags to question',
      rows: [
        ['Receivables ≫ sales growth', 'Slow payers, or sales booked early?'],
        ['Inventory piling up', 'Unsold stock; discounts or write-downs may follow'],
        ['Profit up, cash down', 'Profit not turning into cash'],
        ['One-off gains', 'Take them out to see underlying profit'],
        ['Rule', 'Flags are questions, not proof: read the notes and ask']
      ]
    }
  ],
  project: {
    title: 'Read a Company and Write a One-Page Financial Brief',
    intro: 'Pick a company you care about (a client, supplier, employer, or a listed company) and turn its numbers into a one-page brief a busy manager can act on. You practise every lesson: the three statements, margins, cash, ratios, red flags and a recommendation.',
    steps: [
      '<b>Get the numbers.</b> For a listed Japanese company, download the latest kessan tanshin (TDnet or its IR site) and, if you can, the securities report (EDINET). Otherwise use any annual report, or the fictional figures from this track.',
      '<b>Lay out two years.</b> Copy revenue, gross profit, operating profit, net profit, cash, receivables, inventory, current assets, current liabilities, equity and operating cash flow into a small table.',
      '<b>Work out the ratios.</b> Gross and operating margin, ROE, current ratio, days to collect, and the year-on-year change of each line.',
      '<b>Compare profit with cash.</b> Is operating cash flow close to net profit? If not, find the reason: receivables, inventory, one-off items.',
      '<b>Mark red flags.</b> Anything growing much faster than sales, falling margins, or one-off gains. Write each as a question.',
      '<b>Check the forecast.</b> If it is a mid-year report, work out the progress rate against the full-year forecast.',
      '<b>Write the brief.</b> One page: the bottom line first, three key numbers, two risks, your questions and a recommendation (for example, credit terms or contract length).'
    ],
    starter: [
      '# Financial brief: <company> (<period>)',
      'Bottom line: <one sentence>',
      '',
      '# Key numbers (¥ millions)        last year   this year   change',
      '- Revenue',
      '- Operating profit (margin)',
      '- Operating cash flow',
      '',
      '# Health checks',
      '- Current ratio:',
      '- Days to collect:',
      '- Profit vs cash:',
      '',
      '# Red flags (as questions)',
      '- ',
      '',
      '# Recommendation',
      '- '
    ].join('\n'),
    done: [
      'The table has two years and at least eight lines, with sources noted',
      'Margins, current ratio, days to collect and YoY changes are worked out and checked',
      'Profit and operating cash flow are compared, with the main reason for any gap',
      'At least two red flags or risks are written as questions',
      'The brief fits one page and starts with the bottom line and a clear recommendation'
    ],
    stretch: [
      'Add a competitor and compare the ratios side by side.',
      'Add a downside case: what if sales fall 10%? Use the break-even idea.',
      'Track the next quarter’s tanshin and check whether your questions were answered.'
    ]
  }
};
