/* Supply Chain Management track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'scm-case': {
    quiz: [
      { q: 'What did the project team do before choosing a planning tool?', o: ['Signed a 5-year licence', 'Measured a baseline and found the root causes', 'Hired more planners', 'Cut safety stock on every item'], a: 1,
        why: 'Baseline KPIs and root causes (spreadsheets, wrong lead times, no S&OP) came first. The tool was chosen last, to support the new process.' },
      { q: 'Cost of goods is ¥21,900 million. Stock falls from 80 to 66 days. How much cash is freed?', o: ['¥840 million', '¥168 million', '¥4,800 million', '¥1,400 million'], a: 0,
        why: '14 days × 21,900 ÷ 365 = ¥840 million. ¥168 million is the yearly holding cost saved at 20%.' },
      { q: 'Sales overrode 40% of forecasts and accuracy fell by 3 points. What fixed it?', o: ['Banning all overrides', 'Firing the sales team', 'Overrides only with a reason code, measured with FVA', 'Doubling the safety stock'], a: 2,
        why: 'Reason codes keep useful local knowledge (a new store, a lost customer) and stop habit-driven changes. Overrides fell to 10%.' },
      { q: 'Why pilot in one category before rolling out?', o: ['It is required by law', 'It avoids training anyone', 'Pilots are cheaper software licences', 'To test the design, find surprises and prove the value on real data'], a: 3,
        why: 'The pilot found the override problem early, and its numbers convinced the business to roll out.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a one-paragraph value case for a CFO: a client with cost of goods of ¥7,300 million wants to cut stock from 70 to 60 days, with a 20% holding cost rate.',
      hint: 'Cash freed = cost of goods × days cut ÷ 365; yearly saving = cash freed × holding rate.',
      solution: 'Cutting 10 days of stock at the same service frees 7,300 × 10 ÷ 365 = ¥200 million of cash once, and saves about ¥40 million a year in holding cost (20%). We will prove it in a pilot first, measuring forecast accuracy, OTIF and days of stock against today\'s baseline, so the board sees service hold while cash comes back.',
      lang: 'notes'
    }
  },
  'scm-japan': {
    quiz: [
      { q: 'What is the "2024 problem" in Japanese logistics?', o: ['A new customs code', 'From April 2024, truck drivers\' overtime is capped at 960 hours a year', 'A rise in fuel tax', 'A ban on night deliveries'], a: 1,
        why: 'The cap on drivers\' overtime, with an ageing workforce, cuts trucking capacity and forces new delivery designs.' },
      { q: 'How does relay trucking help on a 500 km Tokyo–Osaka run?', o: ['Trucks drive faster', 'Goods go by rail instead', 'Two drivers swap trailers halfway and each gets home the same day', 'One driver drives both ways at night'], a: 2,
        why: 'Each driver covers 250 km out and 250 km back, about 7 hours of driving, instead of one driver spending a night away.' },
      { q: 'What is a PSI (生販在) meeting?', o: ['A monthly balance of production, sales and inventory: Japan\'s form of S&OP', 'A safety inspection', 'A customs audit', 'A supplier price negotiation'], a: 0,
        why: 'PSI stands for production, sales and inventory. It plays the same role as S&OP.' },
      { q: 'What did the 2011 earthquake teach supply chains?', o: ['Only tier-1 suppliers matter', 'Lean production should be abandoned', 'Japan should stop making chips', 'Hidden tier-2 sources can stop whole industries, so map deeper tiers'], a: 3,
        why: 'One damaged chip plant stopped car lines around the world. Firms now map tier 2 and 3, add second sites and run BCP drills.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A food maker in Saitama ships daily by truck to stores in Fukuoka, about 1,000 km away. Drivers can no longer fit the trip in the rules. Suggest three options and one trade-off for each.',
      hint: 'Think about modal shift, relays, joint delivery and stock location.',
      solution: '1. Modal shift to rail or ferry for the long leg: fewer driver hours, but longer lead time and fixed departure times.\n2. A relay or a stocking point in western Japan: drivers get home, but more handling and some stock to hold.\n3. Joint delivery with other makers to the same stores: fewer trucks, but shared schedules and data.\nAlso agree wider delivery windows with customers to cut waiting time.',
      lang: 'notes'
    }
  },
  'scm-incident': {
    quiz: [
      { q: 'Coated stock is 10,000 pans and demand 2,500 a week. How long does it last with no other supply?', o: ['10 weeks', '2.5 weeks', '4 weeks', '6 weeks'], a: 2,
        why: '10,000 ÷ 2,500 = 4 weeks. With the plant down for 10 weeks, doing nothing leaves 6 weeks with nothing to sell.' },
      { q: 'With the second source (14,000 pans over 10 weeks), how many pans are short?', o: ['1,000', '15,000', '0', '6,000'], a: 0,
        why: '25,000 demand − 10,000 stock − 14,000 from the second source = 1,000 short, all in weeks 9 and 10. 96% is served.' },
      { q: 'Why allocate scarce supply by past orders rather than by what customers order now?', o: ['It is faster to calculate', 'Customers prefer it', 'It is required by Incoterms', 'Otherwise customers order extra to get more, starting a bullwhip'], a: 3,
        why: 'If orders decide the share, everyone inflates orders. History-based fair share removes that incentive.' },
      { q: 'What is the aim of a blameless review after the incident?', o: ['Find who to punish', 'Find what helped and what to fix in systems and processes, with owners and dates', 'Write a press release', 'Close the incident quickly'], a: 1,
        why: 'People speak openly when they are not blamed, so the real causes (an old tier-2 map, slow allocation rules) get fixed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your only label printer supplier has a cyber attack and cannot ship for 3 weeks. You hold 1 week of labels. Write your first-hour checklist.',
      hint: 'Roles, facts, options, allocation, communication.',
      solution: '1. Open a war room: incident lead, supply, sales, IT security, comms; next update time.\n2. Facts: exact label stock by type, open orders, the supplier\'s recovery estimate.\n3. Options: other label suppliers, printing in-house, simpler labels approved by quality.\n4. Allocation: which products and customers get labels first if stock runs out.\n5. Communication: tell key customers today with dates; sales do not promise beyond the plan.',
      lang: 'notes'
    }
  }
});
