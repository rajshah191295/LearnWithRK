/* Strategy & Business Models track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'vrio': {
    quiz: [
      { q: 'Every warehouse has forklifts and racks. What does VRIO call them?',
        o: ['A lasting edge', 'Competitive parity', 'A temporary edge', 'An unused edge'], a: 1,
        why: 'They are valuable but not rare. You need them to compete, but they give no edge over rivals.' },
      { q: 'Rivals could build cold storage in about two years. Which gate does it fail?',
        o: ['Hard to copy (I)', 'Valuable (V)', 'Rare (R)', 'Organised (O)'], a: 0,
        why: 'It is valuable and rare today, but can be imitated in time, so the edge is only temporary.' },
      { q: 'Kaze has years of order data that nobody analyses. What is missing?',
        o: ['Value', 'Rarity', 'Being organised to use it', 'Nothing, it is a lasting edge'], a: 2,
        why: 'The resource passes V, R and I, but the firm is not organised to use it, so it brings no advantage yet.' },
      { q: 'Why is the route-planning software hard to copy?',
        o: ['It has a patent that lasts forever', 'It is cheap to build', 'Rivals are not allowed to make software', 'It was built over eight years, with many linked parts and know-how in people and data'], a: 3,
        why: 'History, many linked parts and tacit know-how make imitation slow and costly. Patents expire, and nothing stops rivals from trying.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Run a VRIO check on four resources of a local bakery chain: ovens, a 50-year-old secret recipe, a loyalty app bought from a common vendor, and a team of bakers trained over 10 years. Give the result for each and say where to invest.',
      hint: 'Go gate by gate: valuable? rare? hard to copy? organised to use? Stop at the first “no”.',
      solution: '# Model answer\n- Ovens: valuable, not rare → parity\n- Loyalty app from a common vendor: valuable, not rare → parity\n- Secret recipe: valuable, rare, hard to copy; used in every shop → lasting edge (protect it)\n- Trained bakers: valuable, rare, hard to copy (10 years of skill); organised only if training and pay keep them → lasting edge if retained\n- Invest in: keeping and training bakers, and building the brand around the recipe',
      lang: 'notes'
    }
  },

  'platforms': {
    quiz: [
      { q: '3 households and 3 cleaners give 9 possible matches. How many with 6 of each?',
        o: ['12', '18', '36', '72'], a: 2,
        why: 'Possible matches = households × cleaners = 6 × 6 = 36. Doubling both sides gives four times the matches.' },
      { q: 'What is the cold-start problem?',
        o: ['Neither side wants to join an empty platform', 'Servers are slow in winter', 'Prices are too low at launch', 'The app has too many features'], a: 0,
        why: 'Households wait for cleaners and cleaners wait for jobs. Platforms break the loop by subsidising one side and starting small.' },
      { q: 'Tasuki keeps 15% of a ¥4,000 booking. With 5,000 bookings a month, what does it earn?',
        o: ['¥600', '¥20M', '¥300k', '¥3M'], a: 3,
        why: '¥4,000 × 15% = ¥600 per booking; × 5,000 = ¥3,000,000 a month.' },
      { q: 'After a good first match, a household books the cleaner directly. What is this risk called?',
        o: ['Going around the platform (disintermediation)', 'Multi-homing', 'Network effect', 'Take rate'], a: 0,
        why: 'Users skip the platform to save the fee. Value that only exists inside the app (payments, insurance, reviews) helps keep them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You launch a platform that matches retired engineers with small factories that need advice. Describe how you would solve the cold start, how you would charge, and one way to stop users going around you.',
      hint: 'Which side is harder to get? Where would you start so the network feels full? What could only exist inside your platform?',
      solution: '# Model answer\n- Cold start: recruit 30 retired engineers first through alumni groups; guarantee a paid first job\n- Start in one industrial area (one city) so matches happen quickly\n- Charge: factories pay a 20% fee on each job; engineers join free\n- Keep users: contracts, insurance and invoicing handled inside the platform; ratings that help engineers win more jobs',
      lang: 'notes'
    }
  },

  'ltv-cac': {
    quiz: [
      { q: 'Monthly margin per customer is ¥4,000 and churn is 2.5% a month. What is the simple LTV?',
        o: ['¥100,000', '¥160,000', '¥40,000', '¥10,000'], a: 1,
        why: 'LTV = margin ÷ churn = ¥4,000 ÷ 0.025 = ¥160,000. The average customer stays 1 ÷ 0.025 = 40 months.' },
      { q: '¥30M of sales and marketing brought 600 new customers. What is CAC?',
        o: ['¥5,000', '¥18,000', '¥50,000', '¥500,000'], a: 2,
        why: 'CAC = spend ÷ new customers = ¥30,000,000 ÷ 600 = ¥50,000.' },
      { q: 'Simple payback is 12.5 months. Why does the lesson say month 15?',
        o: ['Because of tax', 'Because the price rises', 'Because CAC grows over time', 'Because some customers leave each month, so margin builds up more slowly'], a: 3,
        why: 'Simple payback assumes every customer stays. With 2.5% churn the expected margin per customer adds up more slowly, so CAC is covered in month 15.' },
      { q: 'Churn doubles to 5%. What happens to LTV ÷ CAC?',
        o: ['It falls from 3.2 to 1.6', 'It doubles to 6.4', 'It stays at 3.2', 'It falls to 0.8'], a: 0,
        why: 'LTV halves to ¥4,000 ÷ 0.05 = ¥80,000; ¥80,000 ÷ ¥50,000 = 1.6.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A meal-kit subscription earns ¥3,000 margin a month per customer; 8% cancel each month. Ads cost ¥24M for 1,000 new customers. Compute LTV, CAC, LTV ÷ CAC and simple payback, then give two actions.',
      hint: 'LTV = margin ÷ churn. CAC = spend ÷ new customers. Simple payback = CAC ÷ monthly margin.',
      solution: '# Model answer\n- LTV: 3,000 ÷ 0.08 = ¥37,500\n- CAC: 24,000,000 ÷ 1,000 = ¥24,000\n- LTV ÷ CAC: about 1.6, too low\n- Simple payback: 24,000 ÷ 3,000 = 8 months (longer with churn)\n- Action 1: cut churn with flexible pauses instead of cancel\n- Action 2: move spend from ads to a referral offer with a lower CAC',
      lang: 'notes'
    }
  }
});
