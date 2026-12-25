/* Accounting & Finance for Non-finance People track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'three-statements': {
    quiz: [
      { q: 'Which statement answers <b>“What do we own and owe on 31 March?”</b>',
        o: ['The P&amp;L', 'The cash flow statement', 'The balance sheet', 'The budget'], a: 2,
        why: 'The balance sheet is a snapshot on one date. The P&amp;L and the cash flow statement cover a period.' },
      { q: 'Hoshi sells beans for ¥300,000 on credit (cost ¥120,000). What does the cash flow statement show that day?',
        o: ['¥0', '+¥300,000', '+¥180,000', '−¥120,000'], a: 0,
        why: 'No cash moved yet. The P&amp;L shows ¥180,000 profit and the balance sheet a ¥300,000 receivable; cash comes when the café pays.' },
      { q: 'The café pays the ¥300,000 a week later. What happens to the P&amp;L?',
        o: ['Revenue rises by ¥300,000', 'Nothing: the sale was already recorded', 'Profit rises by ¥180,000', 'Costs fall by ¥120,000'], a: 1,
        why: 'Under accrual accounting the sale was counted when the beans were delivered. The payment only swaps a receivable for cash.' },
      { q: 'Hoshi buys a ¥200,000 grinder for cash. Where does it show first?',
        o: ['As a ¥200,000 cost in this month’s P&amp;L', 'Only in the budget', 'In financing cash flow', 'As equipment on the balance sheet, and as investing cash flow'], a: 3,
        why: 'Equipment is an asset. Cash goes out under investing; the cost reaches the P&amp;L slowly, through depreciation.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your friend runs a design studio. In March she invoiced ¥2,000,000 (clients pay in 60 days), paid ¥900,000 in costs, and bought a ¥400,000 laptop. She says “I made ¥1.1M but my bank account went down. Is something wrong?” Explain using the three statements.',
      hint: 'Write the month in each statement: what is profit, what is cash, and what sits on the balance sheet?',
      solution: 'Nothing is wrong. P&L: revenue ¥2,000,000 − costs ¥900,000 = ¥1,100,000 profit (the laptop is not a cost yet; it is depreciated over its life).\nCash flow: no client cash yet, −¥900,000 costs, −¥400,000 laptop (investing) = −¥1,300,000.\nBalance sheet: receivables +¥2,000,000, laptop +¥400,000, cash −¥1,300,000 = +¥1,100,000 assets, matched by +¥1,100,000 equity (the profit).\nThe cash arrives when clients pay in May. Plan for the gap, or ask for faster payment.',
      lang: 'notes'
    }
  },
  'pnl': {
    quiz: [
      { q: 'Hoshi’s revenue is ¥120.0M and cost of sales ¥48.0M. What is its gross margin?',
        o: ['40.0%', '60.0%', '72.0%', '15.0%'], a: 1,
        why: 'Gross profit is ¥72.0M; ¥72.0M ÷ ¥120.0M = 60.0%. 40% is the cost share, not the margin.' },
      { q: 'Which line best shows how the <b>core business</b> performs?',
        o: ['Revenue', 'Net profit', 'Operating profit', 'Ordinary profit'], a: 2,
        why: 'Operating profit removes the costs of running the business but not interest, one-off items or tax.' },
      { q: 'In a Japanese GAAP P&amp;L, what is <b>ordinary profit</b> (経常利益)?',
        o: ['Operating profit plus or minus non-operating items such as interest', 'Revenue minus cost of sales', 'Profit after tax', 'Profit before depreciation'], a: 0,
        why: 'Ordinary profit adds non-operating income and subtracts non-operating costs like interest. Hoshi: ¥18.0M − ¥1.0M = ¥17.0M.' },
      { q: 'Next year revenue rises 10% but SG&amp;A rises 25%. What most likely happens to the operating margin?',
        o: ['It rises', 'It stays the same', 'It cannot change', 'It falls, unless the gross margin improves'], a: 3,
        why: 'Overheads grow faster than sales, so a smaller share of each yen reaches operating profit, unless gross margin improves to offset it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fictional bakery, Mugi Bakery, reports: revenue ¥80M, cost of sales ¥36M, SG&amp;A ¥38M, interest ¥0.5M, taxes ¥1.7M. Work out gross profit, operating profit, ordinary profit and net profit, with the gross and operating margins. Which line would you watch?',
      hint: 'Go top-down: subtract one cost group at a time, then divide each profit by revenue.',
      solution: 'Gross profit = 80 − 36 = ¥44M (55.0%).\nOperating profit = 44 − 38 = ¥6M (7.5%).\nOrdinary profit = 6 − 0.5 = ¥5.5M.\nNet profit = 5.5 − 1.7 = ¥3.8M (4.75%).\nWatch SG&A: it eats 38 of the 44 of gross profit, so a small rise in rent or salaries would wipe out most of the operating profit.',
      lang: 'notes'
    }
  },
  'balance-sheet': {
    quiz: [
      { q: 'Hoshi has assets of ¥80M and liabilities of ¥40M. What is its equity?',
        o: ['¥120M', '¥40M', '¥80M', '¥2M'], a: 1,
        why: 'Assets = liabilities + equity, so equity = ¥80M − ¥40M = ¥40M.' },
      { q: 'Hoshi borrows ¥10M from the bank. What happens?',
        o: ['Cash +¥10M and loans +¥10M: both sides grow', 'Profit rises by ¥10M', 'Equity rises by ¥10M', 'Nothing until the loan is repaid'], a: 0,
        why: 'Borrowing brings cash in and creates a debt of the same size. It is not profit, and the owners’ share does not change.' },
      { q: 'Which item is a <b>current</b> liability?',
        o: ['A 10-year bank loan due in 2034', 'Equipment', 'Capital paid in by the owners', 'Supplier bills due next month'], a: 3,
        why: 'Current means due within a year. Equipment is an asset and capital is equity.' },
      { q: 'Current assets ¥53M, current liabilities ¥20M. What is the current ratio?',
        o: ['0.38', '2.65', '33', '1.00'], a: 1,
        why: '¥53M ÷ ¥20M = 2.65. Short-term bills are covered more than twice by assets that turn into cash within a year.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fictional supplier, Tsuki Parts, asks for 90-day payment terms on a big order. Its balance sheet: cash ¥5M, receivables ¥30M, inventory ¥25M, equipment ¥40M; supplier bills ¥35M, short-term loans ¥25M, long-term loans ¥20M. Is it safe to agree? Work out equity and the current ratio first.',
      hint: 'Add up each side, find equity as the difference, then divide current assets by current liabilities.',
      solution: 'Assets = 5 + 30 + 25 + 40 = ¥100M. Liabilities = 35 + 25 + 20 = ¥80M, so equity = ¥20M (thin: 20% of assets).\nCurrent assets = 5 + 30 + 25 = ¥60M; current liabilities = 35 + 25 = ¥60M; current ratio = 1.0, with only ¥5M cash.\nIt can just cover its short-term bills, and only if customers pay and stock sells. I would ask for shorter terms, a deposit, or smaller orders until it shows better cash.',
      lang: 'notes'
    }
  },
  'cash-flow': {
    quiz: [
      { q: 'Why is depreciation <b>added back</b> when working out operating cash flow?',
        o: ['Because it is a tax refund', 'Because it is a cost in the P&amp;L, but no cash left this year', 'Because machines gain value', 'Because the bank pays it'], a: 1,
        why: 'The cash left when the machine was bought (investing). Depreciation spreads that cost over the years without new cash moving.' },
      { q: 'Receivables rose by ¥5.0M this year. What does that do to operating cash flow?',
        o: ['Adds ¥5.0M', 'No effect', 'Reduces it by ¥5.0M', 'Moves it to financing'], a: 2,
        why: 'Sales were counted as profit, but ¥5.0M of them have not been paid yet, so cash is ¥5.0M lower than profit suggests.' },
      { q: 'Operating cash flow ¥12.0M, roaster purchase ¥8.0M. What is free cash flow?',
        o: ['¥4.0M', '¥20.0M', '¥12.0M', '¥1.0M'], a: 0,
        why: 'Free cash flow = operating cash flow − investment = ¥12.0M − ¥8.0M = ¥4.0M. ¥1.0M is the change in cash after financing.' },
      { q: 'A company’s cash went up only because it took a big new loan. Where do you see that?',
        o: ['Operating cash flow', 'Investing cash flow', 'Gross profit', 'Financing cash flow'], a: 3,
        why: 'Loans in and out, and dividends, are financing. Always check which section the cash came from.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fictional shop, Hana Goods, made net profit of ¥10M. Depreciation was ¥3M, receivables rose ¥6M, inventory rose ¥4M, supplier bills rose ¥2M. It bought shelves for ¥5M and repaid ¥1M of loans. Work out operating cash flow, free cash flow and the change in cash. What would you tell the owner?',
      hint: 'Start from profit; add non-cash costs; subtract increases in receivables and inventory; add the increase in supplier bills.',
      solution: 'Operating cash flow = 10 + 3 − 6 − 4 + 2 = ¥5M.\nFree cash flow = 5 − 5 = ¥0.\nChange in cash = 0 − 1 = −¥1M.\nTell the owner: profit is healthy, but half of it is stuck in unpaid invoices and extra stock. Chase receivables and order stock closer to demand before buying more shelves.',
      lang: 'notes'
    }
  }
});
