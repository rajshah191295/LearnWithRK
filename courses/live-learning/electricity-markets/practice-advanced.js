/* Electricity Markets & Retail track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons (Hoshizora Denki, example prices). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'em-hedging': {
    quiz: [
      { q: 'With no hedge, the menu allows ¥14 for energy and the margin is ¥2.0 at that cost. What is the margin per kWh at spot ¥18?',
        o: ['+¥2.0', '−¥4.0', '−¥2.0', '+¥0.7'], a: 2,
        why: 'Margin = 2 + 14 − spot = 2 + 14 − 18 = −¥2.0 per kWh.' },
      { q: '75% of volume is hedged at ¥14.4 and 25% floats. What is the energy cost per kWh at spot ¥30?',
        o: ['¥18.3', '¥30.0', '¥14.4', '¥22.2'], a: 0,
        why: '0.75 × 14.4 + 0.25 × 30 = 10.8 + 7.5 = ¥18.3 per kWh.' },
      { q: 'What does the hedge cost Hoshizora in a calm month at spot ¥14?',
        o: ['Nothing at all', 'Its whole margin', 'A loss of ¥2.3 per kWh', 'A little margin: ¥1.7 instead of ¥2.0 per kWh'], a: 3,
        why: 'The forward at ¥14.4 is a bit above the calm spot price, so 75% of the volume costs ¥0.4 more: the margin drops by about ¥0.3 to ¥1.7.' },
      { q: 'Why is a cold spell especially dangerous even for a hedged retailer?',
        o: ['Hedges stop working in winter', 'Demand rises with the price, so the unhedged share grows when the price is highest', 'The grid company cancels forward contracts', 'Customers stop paying in winter'], a: 1,
        why: 'This is volume risk: the hedge covers a fixed amount, and extra cold-weather demand must be bought at the spike price.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The risk committee asks for a hedge ratio of 50% instead of 75% (forward still ¥14.4). Using the lesson\'s numbers (5,000 MWh, menu allows ¥14, margin ¥2 at that cost), compute the monthly result at spot ¥10 and ¥30, and say which ratio you would recommend.',
      hint: 'Energy cost = 0.5 × 14.4 + 0.5 × spot; margin = 16 − energy cost; × 5,000 MWh.',
      solution: 'At ¥10: cost = 7.2 + 5 = 12.2, margin ¥3.8 → <b>+¥19M</b>. At ¥30: cost = 7.2 + 15 = 22.2, margin −¥6.2 → <b>−¥31M</b>. At 75% the range was +¥13.5M to −¥11.5M. A 50% hedge earns more in cheap months but a ¥30 month costs three months of profit. With thin margins and limited cash, 75% (or a range such as 70–85%) is safer.',
      lang: 'notes'
    }
  },
  'em-rules': {
    quiz: [
      { q: 'Since when can every household in Japan choose its electricity retailer?',
        o: ['April 2016', 'April 2000', 'April 2020', 'April 2005'], a: 0,
        why: 'Full retail liberalisation, including homes, began in April 2016. 2000 and 2005 opened the market to large and high-voltage users.' },
      { q: 'What changed in April 2020?',
        o: ['Households could choose a retailer', 'JEPX was founded', 'The big utilities\' transmission and distribution businesses became separate companies', 'Smart meters became optional'], a: 2,
        why: 'Legal unbundling separated the grid businesses into their own companies, so the wires treat all retailers the same.' },
      { q: 'Which body receives retailers\' plans and runs the switching system?',
        o: ['METI', 'The market watchdog (EGC)', 'JEPX', 'OCCTO'], a: 3,
        why: 'OCCTO coordinates supply and demand across areas, receives plans and runs the switching support system. METI registers retailers; the EGC monitors the market.' },
      { q: 'Which of these is a duty of a registered retailer?',
        o: ['Owning a power plant', 'Explaining contract terms before signing and giving written documents', 'Reading customers\' meters', 'Setting the national renewable surcharge'], a: 1,
        why: 'Retailers must explain terms and provide documents. Meters belong to the grid company, and the surcharge rate is set nationally.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A telecom company wants to sell electricity bundled with phone plans in three months. List the regulatory and partner steps it must finish before its first sale, in order.',
      hint: 'Think about registration, the market, the grid, and the customer-facing paperwork.',
      solution: '1) <b>Register</b> with METI as a retail electricity supplier. 2) Secure supply: join JEPX and/or sign supply contracts, and set up or join a <b>balancing group</b>. 3) Sign <b>wheeling</b> contracts with the grid company in each area. 4) Connect to OCCTO for plans and switching. 5) Prepare <b>contract explanations and written documents</b> (including how any fuel or market adjustment works), complaint handling and data protection. Only then start selling.',
      lang: 'notes'
    }
  },
  'em-ai': {
    quiz: [
      { q: 'A forecast model\'s error falls from 5% to 3% on 5,000 MWh a month. How many fewer MWh are missed?',
        o: ['50 MWh', '100 MWh', '150 MWh', '250 MWh'], a: 1,
        why: '5% of 5,000 = 250 MWh; 3% = 150 MWh. The difference is 100 MWh a month.' },
      { q: 'Each missed kWh costs about ¥6 extra. What does 100 MWh fewer misses save in a year?',
        o: ['¥7.2M', '¥600,000', '¥72M', '¥6M'], a: 0,
        why: '100,000 kWh × ¥6 = ¥600,000 a month, × 12 = ¥7.2M a year.' },
      { q: '2,000 homes each cut 0.5 kWh in a ¥40 slot, and get ¥15 per kWh in points. What does the retailer keep per event?',
        o: ['¥40,000', '¥15,000', '¥80,000', '¥25,000'], a: 3,
        why: '2,000 × 0.5 = 1,000 kWh not bought. Saving 1,000 × 40 minus reward 1,000 × 15 = ¥25,000.' },
      { q: 'Why does using smart-meter data for AI need extra care?',
        o: ['It is too small to be useful', 'It is owned by JEPX', '30-minute data can reveal when people are home, so it needs consent and purpose limits', 'It can only be used once a year'], a: 2,
        why: 'Detailed usage data is personal: it shows daily routines. Use it with consent, for stated purposes, and protect it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers an AI forecast for ¥5M a year and claims it will cut error from 5% to 3.5%. Using the lesson\'s numbers (5,000 MWh a month, ¥6 per missed kWh), decide whether it pays and how you would test the claim.',
      hint: 'Convert the error change to MWh a month, then yen a year, and compare with the fee.',
      solution: 'Missed energy falls from 250 to 175 MWh: 75 MWh × 1,000 × ¥6 = ¥450,000 a month, <b>¥5.4M a year</b>: only just above the ¥5M fee. Before signing, back-test the model on last year\'s slots (especially cold evenings), then run it in parallel live for a month or two. Buy only if the measured saving clearly beats the fee.',
      lang: 'notes'
    }
  }
});
