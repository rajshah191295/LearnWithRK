/* Economics Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'scarcity-choice': {
    quiz: [
      {
        q: 'What is the <b>opportunity cost</b> of a choice?',
        o: ['The money you spend on it', 'The value of the best alternative you give up', 'All the options you did not choose, added together', 'The cost you already paid and cannot get back'],
        a: 1,
        why: 'Opportunity cost is the single best alternative given up, not the sum of all alternatives. Money already spent (a sunk cost) should not drive the choice.'
      },
      {
        q: 'Hoshi Works moves from 40 to 60 bikes a month. On its PPF, scooters fall from 85 to 65. What is the opportunity cost of those 20 bikes?',
        o: ['10 scooters', '65 scooters', '20 scooters', '85 scooters'],
        a: 2,
        why: '85 − 65 = 20 scooters. The cost rises as you make more bikes (5, 10, 20, 30, 35) because the workers best at scooters move last.'
      },
      {
        q: 'Point B (40 bikes, 50 scooters) lies <b>inside</b> the PPF. What does that mean?',
        o: ['It cannot be produced', 'It is the most efficient mix', 'It needs economic growth first', 'Some workers or machines are idle: more of both is possible'],
        a: 3,
        why: 'Inside the curve is waste, not a trade-off. On the curve, 40 bikes allow 85 scooters, so 35 scooters are lost to idle resources.'
      },
      {
        q: 'Which change would shift the whole PPF <b>outward</b>?',
        o: ['Better tools that let each worker make more', 'Choosing more bikes and fewer scooters', 'Leaving some workers idle', 'Raising the selling price of bikes'],
        a: 0,
        why: 'Growth in resources or technology moves the edge of what is possible. Choosing a different mix only moves along the curve; prices do not change what can be made.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have one free Saturday. Options: a paid shift (¥12,000), studying for a certification exam next month, or a trip with friends (costs ¥8,000). List the opportunity cost of each choice, then decide and explain in two lines.',
      hint: 'For each option, ask “what is the best thing I give up?” Count money and time, and think about value later (the exam).',
      solution: [
        '# Model answer',
        'Shift: give up study time (or the trip); gain ¥12,000',
        'Study: give up ¥12,000 of pay (the best alternative)',
        'Trip: give up ¥12,000 of pay, plus pay ¥8,000 → ¥20,000 in money',
        '',
        'Decision: study, if passing the exam raises my pay or',
        'job options more than ¥12,000 is worth to me now.',
        'Note: money already spent on the exam fee is sunk;',
        'it should not decide the choice by itself.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'supply-demand': {
    quiz: [
      {
        q: 'In the iced coffee market, demand is 700 − P and supply is 2P − 200. At what price do they meet?',
        o: ['¥200', '¥300', '¥350', '¥400'],
        a: 1,
        why: '700 − P = 2P − 200 → 900 = 3P → P = ¥300, where both equal 400 cups a day.'
      },
      {
        q: 'At ¥400, buyers want 300 cups and cafés offer 600. What happens next?',
        o: ['A shortage pushes the price up', 'Nothing: the market is in equilibrium', 'A surplus pushes the price down', 'Demand shifts right until it meets supply'],
        a: 2,
        why: 'Supply is greater than demand, so 300 cups go unsold. Sellers cut prices, which raises the quantity demanded and lowers the quantity supplied.'
      },
      {
        q: 'Why does the demand curve slope <b>down</b>?',
        o: ['Sellers lower prices when they make more', 'At higher prices buyers switch to substitutes or buy less', 'The government sets lower prices for larger amounts', 'Costs fall as more cups are made'],
        a: 1,
        why: 'As price rises, some buyers choose tea, make coffee at home or skip it. The other options describe the supply side or policy, not buyers.'
      },
      {
        q: 'A city caps the price of iced coffee at ¥200. What do you expect, using the lesson’s curves?',
        o: ['A surplus of 300 cups', 'No change, because ¥200 is close to ¥300', 'Cafés sell more, because more people want coffee', 'A shortage of 300 cups and queues'],
        a: 3,
        why: 'At ¥200, demand is 500 and supply 200. A price ceiling below equilibrium creates a shortage of 300 cups a day.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A popular band’s concert tickets sell out in minutes at ¥8,000 and appear on resale sites at ¥25,000. Explain what this says about supply and demand, and suggest two ways the organiser could respond.',
      hint: 'Is ¥8,000 above or below the price where demand meets the fixed number of seats? Think about who gets the extra ¥17,000.',
      solution: [
        '# Model answer',
        'Seats are fixed (supply is a vertical line).',
        'At ¥8,000 demand is far larger than the seats: a shortage.',
        'Resale at ¥25,000 shows buyers value seats far above the face price,',
        'and the difference goes to resellers, not the band.',
        '',
        'Options:',
        '1. Raise prices or use tiered / dynamic pricing',
        '2. Keep low prices for fans but use a lottery and',
        '   name-checked tickets to stop resale',
        '3. Add another show (increase supply)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'demand-shifts': {
    quiz: [
      {
        q: 'The price of iced coffee rises and people buy fewer cups. What happened on the chart?',
        o: ['Demand shifted left', 'A movement along the demand curve', 'Supply shifted right', 'Demand shifted right'],
        a: 1,
        why: 'A change in the good’s own price moves along the same demand curve. Demand shifts only when something else changes, such as income or the weather.'
      },
      {
        q: 'A heatwave adds 150 cups at every price (demand becomes 850 − P). With supply 2P − 200, what is the new equilibrium?',
        o: ['¥300 and 400 cups', '¥350 and 350 cups', '¥400 and 450 cups', '¥350 and 500 cups'],
        a: 3,
        why: '850 − P = 2P − 200 → P = 350, and 850 − 350 = 500 cups. Higher demand raises both price and quantity.'
      },
      {
        q: 'Coffee bean prices rise for every café. What is the effect on the market?',
        o: ['Supply shifts left: price up, quantity down', 'Demand shifts left: price down, quantity down', 'Supply shifts right: price down, quantity up', 'Nothing, because buyers do not buy beans'],
        a: 0,
        why: 'Higher input costs mean fewer cups offered at each price: supply shifts left. In the lesson the new crossing is ¥350 and 350 cups.'
      },
      {
        q: 'Tea gets much more expensive. Tea is a <b>substitute</b> for coffee. What happens to coffee?',
        o: ['Coffee demand shifts left', 'Coffee supply shifts left', 'Coffee demand shifts right', 'Only the price of tea changes'],
        a: 2,
        why: 'When a substitute becomes dearer, some buyers switch, so demand for coffee rises at every price (shifts right). For a complement, like pastries, it would be the opposite.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> For each headline, say which curve moves (demand or supply), which way, and what happens to price and quantity: (1) “New robot cuts the cost of making bicycles.” (2) “Remote work cuts demand for city-centre lunch spots.” (3) “Frost destroys a third of the orange harvest.”',
      hint: 'Ask: does this change what buyers want, or what sellers can offer? Then use the four-case table.',
      solution: [
        '# Model answer',
        '1. Bicycles: supply shifts right → price ↓, quantity ↑',
        '2. City lunch: demand shifts left → price ↓, quantity ↓',
        '3. Oranges: supply shifts left → price ↑, quantity ↓',
        '',
        'Check: a price change alone is never a shift;',
        'look for a change in costs, incomes, tastes or weather.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
