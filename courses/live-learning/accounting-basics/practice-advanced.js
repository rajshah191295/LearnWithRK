/* Accounting & Finance for Non-finance People track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'break-even': {
    quiz: [
      { q: 'Price ¥500 a cup, variable cost ¥200, fixed costs ¥1.8M a month. What is the break-even?',
        o: ['3,600 cups', '9,000 cups', '6,000 cups', '2,571 cups'], a: 2,
        why: 'Contribution = ¥500 − ¥200 = ¥300. ¥1,800,000 ÷ ¥300 = 6,000 cups. 3,600 would divide by the full price.' },
      { q: 'Which cost is usually <b>variable</b> for the kiosk?',
        o: ['Paper cups', 'Monthly rent', 'The manager’s salary', 'The espresso machine lease'], a: 0,
        why: 'Cups rise with every coffee sold. Rent, salary and leases stay the same within a normal range of sales.' },
      { q: 'At 7,000 cups profit is ¥0.30M; at 7,700 cups it is ¥0.51M. Why does a 10% sales rise give +70% profit?',
        o: ['Variable costs fall as you sell more', 'The price rises automatically', 'Tax goes down', 'Fixed costs are already covered, so each extra cup adds its full ¥300'], a: 3,
        why: 'Above break-even, extra cups only carry their variable cost. That is operating leverage, and it works the same way downwards.' },
      { q: 'The price rises to ¥550 and volume stays the same. What happens to break-even?',
        o: ['It rises to about 6,500 cups', 'It falls to about 5,143 cups', 'It stays at 6,000', 'It falls to 3,273 cups'], a: 1,
        why: 'Contribution becomes ¥350, so ¥1,800,000 ÷ ¥350 ≈ 5,143 cups. The big if: customers keep buying at the new price.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team runs a paid online workshop. Fixed costs per run: venue platform ¥60,000, trainer ¥240,000. Each attendee costs ¥3,000 (materials, payment fees) and pays ¥15,000. You usually get 30 attendees. Is it worth running? What is the margin of safety?',
      hint: 'Find the contribution per attendee, then the break-even number of attendees, then compare with 30.',
      solution: 'Fixed costs = ¥300,000. Contribution = ¥15,000 − ¥3,000 = ¥12,000.\nBreak-even = ¥300,000 ÷ ¥12,000 = 25 attendees.\nAt 30 attendees: profit = 30 × ¥12,000 − ¥300,000 = ¥60,000.\nMargin of safety: 5 attendees, about 17% of expected sales. Worth running, but thin: lower the trainer cost per run or add an early-bird push to reach 35.',
      lang: 'notes'
    }
  },
  'working-capital': {
    quiz: [
      { q: 'DIO 60 days, DSO 45 days, DPO 30 days. What is the cash conversion cycle?',
        o: ['135 days', '15 days', '45 days', '75 days'], a: 3,
        why: 'DIO + DSO − DPO = 60 + 45 − 30 = 75 days: the time cash is out of the business.' },
      { q: 'Sales are ¥365M a year. DSO falls from 45 to 30 days. About how much cash is freed?',
        o: ['¥15M', '¥1M', '¥45M', '¥30M'], a: 0,
        why: 'About ¥1.0M of sales a day × 15 fewer days ≈ ¥15M less tied up in receivables.' },
      { q: 'Which change makes the cash gap <b>longer</b>?',
        o: ['Customers pay in 30 days instead of 45', 'Holding beans for 75 days instead of 60', 'Paying suppliers in 45 days instead of 30', 'Selling stock faster'], a: 1,
        why: 'More inventory days add to the cycle. The other three shorten it.' },
      { q: 'A profitable company doubles its sales in a year and runs short of cash. What is the most likely reason?',
        o: ['Its profit margin must be negative', 'Depreciation used up the cash', 'Receivables and inventory grew with sales and tied up cash before customers paid', 'Tax is paid in advance on all sales'], a: 2,
        why: 'Growth needs working capital first. Without a cash plan or credit line, fast growth can starve a profitable business of cash.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You manage a small IT services team. Clients are invoiced at month end and pay at the end of the following month (about 60 days after the work starts, on average). Your contractors are paid within 30 days. Monthly billing is ¥10M. Finance says the team “uses too much cash”. Suggest three changes and estimate what one of them frees.',
      hint: 'Think about when you invoice, when clients pay, and when you pay. One day of billing is about ¥10M ÷ 30.',
      solution: 'Changes: (1) invoice milestones or mid-month instead of only at month end; (2) agree 30-day payment with new clients, or ask for a deposit at the start; (3) send invoices on day 1 and follow up on overdue ones within a week.\nEstimate: one day of billing ≈ ¥10M ÷ 30 ≈ ¥0.33M. If clients paid 15 days sooner, about ¥5M less cash is tied up.\nKeep contractor payments on time: paying small suppliers late is unfair and, in Japan, can break subcontracting rules.',
      lang: 'notes'
    }
  },
  'red-flags': {
    quiz: [
      { q: 'Sales +10%, receivables +50%. What is the best first question?',
        o: ['Are customers paying slower, or were sales booked too early?', 'Should we buy the shares now?', 'Did tax rates change?', 'Is the logo new?'], a: 0,
        why: 'Receivables growing much faster than sales point to slower collection or aggressive revenue recognition. Ask before you conclude.' },
      { q: 'Net profit ¥10M includes a one-off ¥3M land sale gain. Last year profit was ¥8M with no one-offs. Underlying profit…',
        o: ['rose 25%', 'rose 12.5%', 'stayed the same', 'fell 12.5%'], a: 3,
        why: 'Underlying profit = ¥10M − ¥3M = ¥7M, against ¥8M: (7 − 8) ÷ 8 = −12.5%.' },
      { q: 'Profit rose while operating cash flow fell from ¥9M to ¥2M. What does this suggest?',
        o: ['The business is clearly healthier', 'Profit is not turning into cash; check receivables, inventory and non-cash gains', 'Depreciation is too high', 'Nothing: cash and profit never match'], a: 1,
        why: 'Cash and profit differ year to year, but a growing gap is a warning sign worth explaining.' },
      { q: 'You found four red flags in a supplier’s accounts. What should you do?',
        o: ['Accuse them of fraud', 'Ignore them: the auditor signed', 'Ask them for explanations, read the notes and compare several years before deciding', 'Cancel every contract today'], a: 2,
        why: 'Flags are questions. There may be honest reasons, like a big year-end order. Get answers, then decide on terms or limits.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fictional software reseller, Kawa Tech, reports revenue ¥500M → ¥600M, net profit ¥30M → ¥45M, receivables ¥60M → ¥130M, operating cash flow ¥35M → ¥5M. It wants you to sign a 3-year exclusive deal. Spot the flags and write three questions for its CFO.',
      hint: 'Compare growth rates: revenue, profit, receivables. Then compare profit with operating cash flow.',
      solution: 'Flags: revenue +20% but receivables +117% (more than doubled); profit +50% while operating cash flow fell from ¥35M to ¥5M.\nQuestions: (1) Which customers make up the jump in receivables, and how many are overdue? (2) How do you recognise revenue on multi-year licences, and did that change this year? (3) Does profit include any one-off or non-cash gains?\nUntil the answers are clear: shorter commitment, or payment terms that protect us.',
      lang: 'notes'
    }
  }
});
