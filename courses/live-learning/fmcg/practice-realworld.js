/* Consumer Goods & FMCG track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-market': {
    quiz: [
      { q: 'Under the one-third rule, by which day must a product with 180 days of shelf life reach the store?', o: ['Day 30', 'Day 90', 'Day 120', 'Day 60'], a: 3,
        why: 'One third of 180 days is 60. Stores then take it off sale after the second third (day 120).' },
      { q: 'What is the one-third rule?', o: ['A trade custom between makers and retailers', 'A law in the Food Labeling Act', 'A tax rule', 'A rule for imported goods only'], a: 0,
        why: 'It is a business custom, not a law, which is why the industry can move some categories to a one-half rule.' },
      { q: 'Since April 2024, what is the yearly overtime cap for truck drivers?', o: ['360 hours', '720 hours', '960 hours', 'No cap'], a: 2,
        why: 'The 960-hour cap tightened transport capacity: the “2024 problem”.' },
      { q: 'Three makers send trucks 40%, 35% and 45% full to the same DC. Shared, how many trucks are needed?', o: ['1', '2', '3', '4'], a: 1,
        why: '40 + 35 + 45 = 120% of one truck, so 2 trucks at 60% each.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A European biscuit maker wants to launch in Japan next spring. Write five points of advice about the market customs and logistics it must plan for.',
      hint: 'Think about the shelf-change calendar, wholesalers and rebates, delivery-date rules, labels and truck capacity.',
      solution: '1. Timing: retailers change shelves in spring and autumn; present to buyers months before the spring change.\n2. Route: work with a national wholesaler and expect rebate terms; budget for them.\n3. Dates: plan stock so goods reach stores within the delivery deadline (one-third or one-half of shelf life); long shipping times from Europe eat into it.\n4. Labels: Japanese labels under the Food Labeling Act, including the eight mandatory allergens (wheat, egg and milk are likely in biscuits).\n5. Logistics: expect longer order lead times and fewer delivery days; join shared delivery where possible.',
      lang: 'notes'
    }
  },
  'tpm-case': {
    quiz: [
      { q: 'Hoshino’s gross sales are ¥60bn and trade spend is ¥12bn. What share of gross sales is trade spend?', o: ['12%', '25%', '20%', '48%'], a: 2,
        why: '¥12bn ÷ ¥60bn = 20%. Net sales are ¥48bn.' },
      { q: 'Of 1,200 promotions, 180 had ROI below −50% and 300 between −50% and 0. What share lost money?', o: ['40%', '15%', '25%', '60%'], a: 0,
        why: '(180 + 300) ÷ 1,200 = 40%.' },
      { q: 'What does it mean to book a promotion’s cost when it is agreed?', o: ['Pay the retailer in advance', 'Wait for the retailer’s deduction', 'Never record it', 'Accrue the expected cost, so gross-to-net has no month-end surprise'], a: 3,
        why: 'Accruing at agreement shows the cost in the right month, before deductions arrive.' },
      { q: 'Why run a pilot with two key accounts before roll-out?', o: ['It is required by law', 'To prove the process and benefits before the system goes wide', 'Because the software only supports two accounts', 'To avoid training'], a: 1,
        why: 'A pilot finds process and data problems cheaply and gives evidence for the go / no-go gate.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the consultant. Write a one-page plan for the first 8 weeks (discovery) of a TPM project at a mid-size food maker: what you look at, who you interview, and what you hand over at the end.',
      hint: 'Money (trade spend by type and account), process (how deals are planned and settled), data (masters, POS), and people.',
      solution: 'Weeks 1–2: collect a year of trade spend by type and account, open deductions, and the gross-to-net bridge; interview the CFO, sales director, 3 key-account managers and the deductions team.\nWeeks 3–5: map the deal process from plan to settlement; score a sample of promotions with baseline and uplift; check customer and SKU master quality and POS data available.\nWeeks 6–7: design the to-be process, roles and data flow; draft KPIs (accrual error, open deductions, promotion ROI).\nWeek 8: hand over findings with yen impact, the to-be design, pilot accounts and success criteria, a roadmap and a business case.',
      lang: 'notes'
    }
  },
  'buyer-jbp': {
    quiz: [
      { q: 'Hoshino makes 30% of category sales and has 44 of 200 facings. What is its share of shelf?', o: ['30%', '44%', '27%', '22%'], a: 3,
        why: '44 ÷ 200 = 22%, well below its 30% share of sales.' },
      { q: 'Why does Hoshino offer to drop three of its own slow SKUs?', o: ['To build credibility and free shelf space for better items', 'Because the law requires it', 'To lower its list price', 'Because the buyer asked for a listing fee'], a: 0,
        why: 'Giving before asking shows the maker thinks about the whole shelf, not only its own brand.' },
      { q: 'A 5% growth rebate applies to sales above ¥360M. Sales reach ¥390M. What is the rebate?', o: ['¥19.5M', '¥3M', '¥1.5M', '¥18M'], a: 2,
        why: '(¥390M − ¥360M) × 5% = ¥1.5M: the same as the fee, but paid only if the shelf works.' },
      { q: 'What should a buyer meeting start with?', o: ['Your brand’s new advertising', 'The category’s performance and where shoppers are going', 'The listing fee', 'Your price increase'], a: 1,
        why: 'The buyer is measured on the whole category. Start with her problem and data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Prepare a one-page outline for a 30-minute meeting with a drugstore buyer whose snack category fell 3%. Your brand has 25% of sales and 18% of the shelf. Include your ask and the terms you would offer.',
      hint: 'Category first, fair share, give before you ask, terms tied to results, and a plan you will review together.',
      solution: '1. Category picture (5 min): sales −3%; which segments and shoppers are leaving, from POS and panel data.\n2. Opportunity (5 min): growing segments (e.g. protein snacks, small packs) the shelf under-serves.\n3. Fair share (5 min): 25% of sales on 18% of shelf; our items run out of stock more often.\n4. Proposal (10 min): remove our two slowest SKUs; add facings for two fast items; expected category growth.\n5. Terms (5 min): instead of a fixed fee, a growth rebate above an agreed plan, one display-led promotion per quarter, shared weekly POS and a quarterly review in a joint business plan.',
      lang: 'notes'
    }
  }
});
