/* Personal Finance Basics track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons (core.js). People and figures are fictional examples. General education, not financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pf-cash-flow': {
    quiz: [
      { q: 'Aoi’s gross pay is ¥350,000 and deductions are ¥75,000. Which number should she <b>plan her month</b> with?',
        o: ['¥350,000, because it is on her contract', '¥275,000, her take-home pay', '¥425,000, gross plus deductions', '¥50,000, her surplus'], a: 1,
        why: 'Only take-home pay reaches her account. Deductions for social insurance and taxes are gone before she can spend anything.' },
      { q: 'Which of these is a <b>fixed</b> cost?',
        o: ['Eating out with friends', 'Taxi rides', 'Monthly rent', 'Weekend shopping'], a: 2,
        why: 'Rent stays the same every month. The others change with your choices, so they are variable costs.' },
      { q: 'Take-home ¥275,000, fixed ¥103,000, variable ¥122,000. What is the <b>surplus</b>?',
        o: ['¥172,000', '¥153,000', '¥225,000', '¥50,000'], a: 3,
        why: '275,000 − 103,000 − 122,000 = 50,000. ¥225,000 is total spending, not what is left.' },
      { q: 'One month Aoi spends ¥20,000 more than her take-home pay. What actually happens?',
        o: ['The gap is paid by card debt or by her savings', 'Nothing: it evens out by itself', 'Her employer covers it', 'Her savings rate becomes 0% but no money moves'], a: 0,
        why: 'Money out above money in has to come from somewhere: borrowing or savings. A negative surplus always has a cost.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Ken’s take-home pay is ¥240,000. Rent ¥78,000, phone ¥9,000, insurance ¥5,000, food ¥45,000, transport ¥10,000, going out ¥40,000, other ¥23,000. Work out his fixed costs, variable costs, surplus and savings rate.',
      hint: 'Fixed costs are the ones that stay the same each month. Surplus = take-home − fixed − variable; savings rate = surplus ÷ take-home.',
      solution: 'Fixed: 78,000 + 9,000 + 5,000 = ¥92,000.\nVariable: 45,000 + 10,000 + 40,000 + 23,000 = ¥118,000.\nSurplus: 240,000 − 92,000 − 118,000 = ¥30,000.\nSavings rate: 30,000 ÷ 240,000 = 12.5%.\nNext step: track one real month to check these numbers before cutting anything.',
      lang: 'notes'
    }
  },
  'pf-budget': {
    quiz: [
      { q: 'With 50/30/20 and take-home pay of ¥275,000, how much goes to <b>savings</b>?',
        o: ['¥55,000', '¥82,500', '¥137,500', '¥70,000'], a: 0,
        why: '20% of 275,000 is 55,000. ¥137,500 is the 50% for needs and ¥82,500 the 30% for wants.' },
      { q: 'Which is a <b>want</b>, not a need?',
        o: ['Electricity', 'A commuter pass for work', 'A streaming subscription', 'Basic groceries'], a: 2,
        why: 'You can live and work without a streaming service. The others keep you housed, fed and able to get to work.' },
      { q: 'Aoi’s savings are short of plan. Which change helps <b>most for the least effort</b>?',
        o: ['Skipping one coffee a week', 'Switching to a cheaper phone plan', 'Checking her balance every day', 'Paying cash for lunch'], a: 1,
        why: 'One change to a big fixed cost saves money every month with no daily willpower. Here ¥7,000 a month.' },
      { q: 'What does <b>pay yourself first</b> mean?',
        o: ['Buy something nice on payday', 'Save whatever is left at the end of the month', 'Pay all bills before anything else', 'Move savings out automatically on payday, then spend the rest'], a: 3,
        why: 'Saving first makes savings the default. Saving what is left usually means saving nothing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Mei’s take-home pay is ¥300,000. She spends ¥180,000 on needs, ¥90,000 on wants and saves ¥30,000. Compare her month with 50/30/20 and suggest two changes.',
      hint: 'Work out the three plan amounts first, then see which category is furthest from plan. Look for a big item to change.',
      solution: 'Plan: needs ¥150,000, wants ¥90,000, savings ¥60,000.\nNeeds are ¥30,000 over plan; wants are on plan; savings are ¥30,000 short.\n1. Attack a big need: a cheaper phone or insurance plan, or a lower rent at the next move.\n2. Set an automatic transfer on payday, first ¥40,000, then raise it as needs come down.\nIf rent stays high, a 60/20/20 split is fine as long as savings stay on the list.',
      lang: 'notes'
    }
  },
  'pf-emergency-fund': {
    quiz: [
      { q: 'Essential costs are ¥150,000 a month. What is a <b>3-month</b> emergency fund?',
        o: ['¥150,000', '¥300,000', '¥450,000', '¥900,000'], a: 2,
        why: '3 × 150,000 = 450,000. ¥900,000 would be the 6-month level.' },
      { q: 'Which is a good use of the emergency fund?',
        o: ['A big sale on a new TV', 'An urgent repair after the laptop you work on breaks', 'The yearly car tax', 'A holiday you booked months ago'], a: 1,
        why: 'Only real, unplanned emergencies. Known costs like taxes or trips belong in the budget or a sinking fund.' },
      { q: 'Where should an emergency fund be kept?',
        o: ['In a separate savings account you can use today', 'In a single company’s shares, for growth', 'In your wallet', 'In a fund you cannot sell for 5 years'], a: 0,
        why: 'It must be there at full value on the day you need it. Shares can fall exactly when jobs are lost.' },
      { q: 'Who should aim for <b>6 months or more</b>?',
        o: ['Anyone with a credit card', 'A student living with parents', 'Someone who never eats out', 'A freelancer whose income changes every month'], a: 3,
        why: 'Irregular or single-source income needs a bigger buffer. The same goes for a single earner with children.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Taro’s essential costs are ¥120,000 a month. He can save ¥40,000 a month and has ¥0 now. Set a target, say how long it takes, and say where he keeps it.',
      hint: 'Target = months × essential costs. Time = target ÷ monthly saving.',
      solution: 'First target: 3 × 120,000 = ¥360,000. At ¥40,000 a month: 360,000 ÷ 40,000 = 9 months.\nLater target: 6 months = ¥720,000 if his job is less stable.\nKeep it in a separate savings account with instant access, set up as an automatic transfer on payday.\nIf he uses it, refill it before restarting other goals.',
      lang: 'notes'
    }
  }
});
