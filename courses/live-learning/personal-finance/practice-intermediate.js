/* Personal Finance Basics track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons (intermediate.js). People and figures are fictional examples. General education, not financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pf-compound': {
    quiz: [
      { q: '¥1,000,000 earns 5% a year, compounded yearly. How much interest is earned in <b>year 2</b>?',
        o: ['¥50,000', '¥100,000', '¥52,500', '¥55,000'], a: 2,
        why: 'After year 1 the balance is ¥1,050,000, and 5% of that is ¥52,500. The extra ¥2,500 is interest on interest.' },
      { q: '¥30,000 a month for 20 years at 0% gives ¥7,200,000. About how much at 5% a year?',
        o: ['¥12,331,010', '¥7,560,000', '¥9,849,060', '¥14,400,000'], a: 0,
        why: 'Monthly compounding at 5% gives about ¥12.33M. ¥9.85M is the 3% result.' },
      { q: 'By the <b>rule of 72</b>, how long does money take to double at 8% a year?',
        o: ['About 6 years', 'About 9 years', 'About 12 years', 'About 72 years'], a: 1,
        why: '72 ÷ 8 = 9. The rule is a quick estimate, not an exact answer.' },
      { q: 'Which change usually adds the most to the final amount of a long saving plan?',
        o: ['Checking the balance more often', 'Switching banks every year', 'Picking a lucky start date', 'Starting years earlier'], a: 3,
        why: 'Time is the lever: starting 10 years later turned ¥12.3M into about ¥4.7M in the lesson, with the same monthly amount and rate.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hana (25) and Kenji (35) both plan to save ¥20,000 a month until 55 at an example rate of 5% a year. Without exact maths, explain who ends with more and why, and give one risk they should keep in mind.',
      hint: 'Count the years each one saves, and remember that the last years add the most growth. Then think about what “example rate” means.',
      solution: 'Hana saves for 30 years, Kenji for 20. Hana pays in ¥2.4M more, but she ends with far more than that difference, because her money has 10 extra years to compound and the late years add the most growth (rule of 72: about 14 years to double at 5%).\nRisk: 5% is an example. Real returns go up and down, can be negative for years, and fees, taxes and inflation reduce the real result.',
      lang: 'notes'
    }
  },
  'pf-debt': {
    quiz: [
      { q: 'A ¥300,000 card balance at 15% a year. About how much interest is charged in the <b>first month</b>?',
        o: ['¥45,000', '¥3,750', '¥15,000', '¥1,500'], a: 1,
        why: '15% ÷ 12 = 1.25% a month, and 1.25% of ¥300,000 is ¥3,750. ¥45,000 is a full year of interest.' },
      { q: 'Paying ¥10,000 a month, how long does the ¥300,000 balance take to clear in the lesson?',
        o: ['30 months', '11 months', '38 months', '60 months'], a: 2,
        why: 'Interest eats much of each small payment, so it takes 38 months and ¥78,356 of interest.' },
      { q: 'Debts: card ¥300,000 at 15%, store loan ¥80,000 at 9%, car loan ¥900,000 at 2.5%. With the <b>avalanche</b> method, which gets the extra money first?',
        o: ['The card at 15%', 'The store loan, the smallest balance', 'The car loan, the biggest balance', 'All three equally'], a: 0,
        why: 'Avalanche targets the highest rate first, which costs the least in total. Smallest-first is the snowball method.' },
      { q: 'Aoi has ¥200,000 in a 0% account and a ¥150,000 card balance at 15%, plus a separate emergency fund. What makes most sense?',
        o: ['Keep both: savings feel safer', 'Pay only the minimum to keep cash', 'Invest the ¥200,000 to beat 15%', 'Use the spare cash to clear the card balance'], a: 3,
        why: 'Clearing a 15% balance is a sure 15% saving. With an emergency fund already in place, spare cash at 0% is better used on the debt.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Daichi owes ¥400,000 on a card at 15% a year and pays ¥10,000 a month on a revolving plan. He can find ¥15,000 more a month. Explain what happens to the first month’s interest, what he should change, and one habit to stop.',
      hint: 'Work out 1.25% of the balance. Then compare how much of a ¥10,000 and a ¥25,000 payment reaches the balance.',
      solution: 'Month 1 interest: 400,000 × 1.25% = ¥5,000. With ¥10,000 only ¥5,000 cuts the balance; with ¥25,000, ¥20,000 does, four times as much.\nChange: raise the payment to ¥25,000 (or switch off the fixed revolving amount) and put any bonus on the card too.\nStop: new card spending while paying off. Put the card away and pay by debit or cash until the balance is ¥0.',
      lang: 'notes'
    }
  },
  'pf-insurance': {
    quiz: [
      { q: 'Which risk is most worth insuring?',
        o: ['A cracked phone screen', 'Large damages you owe after your bike hits someone', 'A cold that needs a doctor visit', 'Losing an umbrella'], a: 1,
        why: 'Rare but very costly risks are what insurance is for. The others are affordable from the budget or savings.' },
      { q: 'In the risk matrix, what do you do with a risk that is <b>common and cheap</b>?',
        o: ['Budget for it', 'Insure it', 'Ignore it', 'Avoid it at any cost'], a: 0,
        why: 'You will pay it regularly anyway, so plan it into the budget. A policy would just add costs.' },
      { q: 'A ¥1,000,000 hospital bill in Japan. What share does a typical working-age adult with public health insurance pay at the counter?',
        o: ['10%', '20%', '30%', '100%'], a: 2,
        why: 'Most working-age adults pay 30% (here ¥300,000), and the High-Cost Medical Expense Benefit then caps the month by income.' },
      { q: 'Before buying a new medical policy, what should you check first?',
        o: ['Which policy has the nicest advert', 'How many policies your friends have', 'Only the monthly premium', 'What public, employer and savings cover you already have'], a: 3,
        why: 'Buy only for the gap. Public insurance, employer cover and your emergency fund may already cover most of the risk.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sora (30) is single, rents, rides a bike to work and has a 3-month emergency fund. A salesperson offers: a phone warranty, a large whole-life savings policy and a medical policy. Which risks would you cover, and how?',
      hint: 'Place each risk in the matrix: likelihood × cost. Ask what Sora already has: public health insurance, savings, no dependants.',
      solution: 'Phone damage: rare and cheap, pay from savings, skip the warranty.\nMedical costs: public health insurance and the monthly cap already cover a lot; with an emergency fund, extra medical cover is optional. Check the official source for the current limits.\nLife cover: no one depends on Sora’s income, so a large life policy is not needed now; review when that changes.\nBike accident liability: rare and very costly, so get personal liability cover (it is often cheap or an add-on to other insurance).',
      lang: 'notes'
    }
  }
});
