/* Aerospace & Defence Basics track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aero-value-chain': {
    quiz: [
      { q: 'Why is an airframer called an integrator?', o: ['It builds every part in its own plants', 'It designs, assembles and certifies the aircraft but buys most of its value', 'It only sells aircraft made by others', 'It leases aircraft to airlines'], a: 1,
        why: 'The airframer leads design, final assembly, certification and sales, while engines, systems and many structures come from suppliers.' },
      { q: 'In the lesson\'s fictional $60M aircraft, what share is bought from others?', o: ['25%', '50%', '75%', '90%'], a: 2,
        why: 'Engines 15 + systems 18 + structures 12 = 45 of 60, which is 75%.' },
      { q: 'What does a Tier 2 supplier usually deliver?', o: ['Machined parts, castings or wiring to a Tier 1', 'Whole wings to the airframer', 'Finished aircraft to airlines', 'Leasing contracts'], a: 0,
        why: 'Tier 1 delivers big structures and systems; Tier 2 and 3 supply parts, processes and materials to the tier above.' },
      { q: 'What is the backlog?', o: ['Aircraft waiting for maintenance', 'Parts stored in a warehouse', 'Unpaid supplier invoices', 'Orders taken but not yet delivered'], a: 3,
        why: 'Backlog (受注残) is unfilled orders. For large jets it can cover many years of production and drives supplier planning.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fictional business jet sells for a net $40M. Engines cost $9M, systems $12M and bought structures $7M. What share does the airframer buy in, and what does that tell you about where its risks are?',
      hint: 'Add the bought-in parts, divide by the price, then think about what the airframer cannot control directly.',
      solution: 'Bought in: 9 + 12 + 7 = $28M of $40M = 70%.\nThe airframer keeps $12M (30%) for its own work, design, certification and margin.\nSo its biggest risks sit with suppliers: price rises, late deliveries and quality problems in parts it does not make. Supplier management and good contracts matter as much as its own factory.',
      lang: 'notes'
    }
  },
  'aero-programme-economics': {
    quiz: [
      { q: 'In the fictional programme, in which year does cumulative cash get back to zero?', o: ['Year 6', 'Year 8', 'Year 12', 'Year 15'], a: 2,
        why: 'Development takes the cumulative cash down to −$12 bn; it only returns to zero in year 12.' },
      { q: 'With an 85% learning curve, unit 1 takes 100 thousand hours. About how long does unit 4 take?', o: ['72 thousand hours', '85 thousand hours', '50 thousand hours', '100 thousand hours'], a: 0,
        why: 'Two doublings: 100 × 0.85 × 0.85 ≈ 72.' },
      { q: 'Why are programme delays so expensive?', o: ['Fuel prices rise every year', 'Development money is spent and every late year pushes break-even further out', 'Airlines stop ordering after one year', 'Suppliers get paid twice'], a: 1,
        why: 'The deep hole from development is already dug; delays push back revenue and learning, and can bring penalties.' },
      { q: 'What can reset the learning curve?', o: ['A higher list price', 'More orders in the backlog', 'Selling more spare parts', 'Big design changes or losing experienced staff'], a: 3,
        why: 'Learning comes from repeating the same work with the same people and tools. Changes and turnover undo part of it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A supplier quotes 40 thousand labour hours for unit 1 of a new wing part and expects a 90% learning curve. Estimate the hours for units 2, 4 and 8, and explain why its first-year price might be higher than later.',
      hint: 'Multiply by 0.9 for each doubling of the cumulative number of units.',
      solution: 'Unit 2: 40 × 0.9 = 36 thousand hours.\nUnit 4: 36 × 0.9 = 32.4.\nUnit 8: 32.4 × 0.9 ≈ 29.2.\nEarly units cost more because the team is still learning, so a supplier either prices early units higher or agrees an average price and accepts a loss at the start that it wins back later.',
      lang: 'notes'
    }
  },
  'aero-aftermarket': {
    quiz: [
      { q: 'Why might an engine maker sell an engine below cost?', o: ['To clear old stock', 'Because the law caps engine prices', 'To win an installed base that earns from parts and services for decades', 'Because airlines pay for engines in advance'], a: 2,
        why: 'The aftermarket over 25+ years brings back much more than the loss at the sale.' },
      { q: 'In the lesson, what does a per-flight-hour contract cost per engine per year?', o: ['$800,000', '$250,000', '$3,200,000', '$80,000'], a: 0,
        why: '$250 per flight hour × 3,200 hours = $800,000 a year.' },
      { q: 'Which kind of MRO usually takes the largest share of an airline\'s maintenance spend?', o: ['Line maintenance', 'Engine shop visits', 'Cabin cleaning', 'Component repair'], a: 1,
        why: 'Engine shop visits replace expensive parts, including life-limited parts, so engines are usually the biggest slice.' },
      { q: 'Who carries the reliability risk in a per-flight-hour contract?', o: ['The airline', 'The aircraft lessor', 'The airport', 'The maintenance provider'], a: 3,
        why: 'The airline pays a fixed rate; if the engine needs more work than expected, the provider pays for it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An airline flies an engine 3,000 hours a year. Option 1: a per-flight-hour deal at $240 an hour. Option 2: time and materials, expected to cost $3.9M per shop visit every 5 years. Compare the yearly cost and name one reason to pick each.',
      hint: 'Turn both into a cost per year. Then think about risk and cash flow, not only the average.',
      solution: 'Option 1: 240 × 3,000 = $720,000 a year.\nOption 2: 3.9M ÷ 5 = $780,000 a year on average.\nOption 1 is cheaper here and gives a smooth, predictable cost; the provider carries the risk of bad surprises.\nOption 2 can win if the airline has its own strong engine shop or expects light use, but its costs are lumpy and the risk stays with the airline.',
      lang: 'notes'
    }
  }
});
