/* Electricity Markets & Retail track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'em-spike-case': {
    quiz: [
      { q: 'Winter demand is 200 MWh a day and 75% is hedged. How much is open to the spot price each day?',
        o: ['150 MWh', '75 MWh', '50 MWh', '200 MWh'], a: 2,
        why: '25% of 200 MWh = 50 MWh a day is bought at the spot price.' },
      { q: 'On a day at ¥120, what extra cost do the 50 open MWh bring compared with the ¥14 plan?',
        o: ['¥5.3M', '¥6.0M', '¥0.7M', '¥21.2M'], a: 0,
        why: '50,000 kWh × (120 − 14) = 50,000 × 106 = ¥5.3M in a single day.' },
      { q: 'Why does a price spike become a cash problem, not only a profit problem?',
        o: ['Customers get refunds', 'The hedge must be paid twice', 'JEPX closes for a week', 'Market and imbalance bills are due within days, while customers pay next month'], a: 3,
        why: 'Cash goes out fast to the market and comes in slowly from customers, so a retailer can run out of cash before the loss shows in the accounts.' },
      { q: 'Why was option A, raising prices at once, rejected?',
        o: ['Prices can never change in Japan', 'Fixed contracts need notice, and a surprise rise breaks trust', 'It would make the spike worse', 'The grid company sets retail prices'], a: 1,
        why: 'Fixed-price contracts set terms the retailer must respect, including notice of changes. A sudden rise also drives churn and complaints.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the risk manager after the spike. Draft a one-paragraph proposal to the board with three rules that would have limited the damage, each with a number.',
      hint: 'Think about the open share, a stress-test price and a cash buffer.',
      solution: 'Example: 1) <b>Hedge ratio</b>: keep 75–90% of expected winter demand fixed at least one month ahead. 2) <b>Stress test</b>: every quarter, run an eight-day path peaking at ¥150 per kWh and show the cash need. 3) <b>Cash buffer</b>: hold cash plus a committed credit line at least equal to that stress-test loss (here about ¥15–20M). Also: pause aggressive sales when the open share is above 25%.',
      lang: 'notes'
    }
  },
  'em-billing-case': {
    quiz: [
      { q: 'What is a parallel run in a billing replacement?',
        o: ['Running two call centres at once', 'Billing half the customers on each system', 'Running old and new systems on the same meter data and comparing every bill', 'Testing the new system with made-up data only'], a: 2,
        why: 'Same input into both systems, compare every output. Each difference is fixed or explained before go-live.' },
      { q: 'Round 1 found 1,800 differences among 120,000 bills. What share is that?',
        o: ['1.5%', '0.15%', '15%', '18%'], a: 0,
        why: '1,800 ÷ 120,000 = 0.015 = 1.5%.' },
      { q: 'The largest cause was rounding each line vs rounding the total. What is the right fix?',
        o: ['Ignore it: it is only ¥1', 'Always copy the old system', 'Round randomly', 'Decide the correct rule from the menu terms, write it in the spec, and make the new system follow it'], a: 3,
        why: 'Rounding is a business rule. The business owner decides which is right, the spec records it, and any change for customers is explained.' },
      { q: 'Which is part of a sound go-live gate?',
        o: ['The new system is faster', 'Zero unexplained differences over several clean cycles, and a rehearsed rollback', 'The vendor says it is ready', 'One test bill printed correctly'], a: 1,
        why: 'Evidence over several cycles, plus a way back if the switch fails, is what lets a steering committee approve cut-over.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> In round 2, 240 bills still differ. 150 are customers who moved in mid-month, 60 had a meter exchange, 30 have no clear pattern. Plan the next two weeks.',
      hint: 'Group by cause, decide which system is right for each group, and do not move on with unexplained cases.',
      solution: '1) <b>Move-ins (150)</b>: check the proration rule for tier limits and basic charge; fix the new system or document an old-system bug. 2) <b>Meter exchanges (60)</b>: check that readings from both meters are joined for the month. 3) <b>No pattern (30)</b>: look at each bill by hand with the business owner; these often reveal data-migration errors. Rerun all 240, then a full round 3. Go-live waits until every difference is fixed or explained and signed off.',
      lang: 'notes'
    }
  },
  'em-japan-market': {
    quiz: [
      { q: 'How many areas does Japan\'s power system have, and how many trade on JEPX?',
        o: ['9 areas, all on JEPX', '10 areas; 9 trade on JEPX (Okinawa is not linked)', '47 areas, one per prefecture', '2 areas: east and west'], a: 1,
        why: 'There are ten areas, each with its own grid company. Okinawa is not linked to the main grid, so nine areas trade on JEPX.' },
      { q: 'Why can\'t power flow freely between eastern and western Japan?',
        o: ['East runs at 50 Hz and west at 60 Hz, linked only by frequency converters', 'There is a law against it', 'The east uses direct current', 'JEPX only trades in the west'], a: 0,
        why: 'The two halves run at different frequencies, and the converters between them have limited capacity.' },
      { q: 'When do JEPX area prices differ from the system price?',
        o: ['Every slot, always', 'Only on public holidays', 'When the interconnection lines between areas are full', 'When OCCTO asks for it'], a: 2,
        why: 'This is market splitting: if the lines are full, each side clears at its own price.' },
      { q: 'When do bids for JEPX\'s day-ahead market close?',
        o: ['One hour before each slot', 'At midnight', 'At 17:00 on the day', 'At 10:00 the day before delivery'], a: 3,
        why: 'The day-ahead (spot) auction closes at 10:00 the day before. Trading after that happens in the intraday market until one hour before each slot.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A European energy company wants to sell to small businesses in the Kansai and Kyushu areas. Write a short entry plan: the first five things to set up, and one market risk specific to these areas.',
      hint: 'Use the entry checklist, then think about area prices in the west.',
      solution: 'Set up: 1) retailer <b>registration</b> with METI; 2) JEPX membership and a <b>balancing group</b>; 3) <b>wheeling</b> contracts with the Kansai and Kyushu grid companies; 4) OCCTO links for plans and switching; 5) CIS, billing and meter data, with <b>Japanese</b> contract papers and support. Market risk: <b>area price splits</b>. Kyushu prices can be very low at midday with solar and higher in the evening, so price menus on area prices and slot shapes, not the system price.',
      lang: 'notes'
    }
  }
});
