/* Mobility & MaaS track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons' fixed data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'maas-dispatch': {
    quiz: [
      { q: 'Car A is 0.8 km away across a river, car B 1.9 km away on the same side. Dispatch picks B. Why?', o: ['B has a higher driver rating', 'B can arrive sooner: 4 minutes against 9', 'A is too close to accept the ride', 'B is cheaper to run'], a: 1,
        why: 'Dispatch matches on ETA, the real drive time. A must drive to the only bridge and back, so its 0.8 km straight line becomes 9 minutes.' },
      { q: 'Two riders and two cars: first come gives a total wait of 15 minutes, batch matching 11. What does batch matching trade for this?', o: ['A few seconds of delay before the match', 'A higher fare for both riders', 'Lower driver pay', 'Turning off live traffic data'], a: 0,
        why: 'Batch matching collects requests for a short window, then solves the pairing for everyone. The small delay buys lower total and worst-case waits.' },
      { q: 'What is the GPS trace of a trip mainly used for?', o: ['Choosing the driver for the next ride', 'Showing ads during the trip', 'Evidence for the fare and complaints, and better future ETAs', 'Setting the driver’s commission'], a: 2,
        why: 'The trace records route, distance and time. It backs the fare, settles disputes and trains the ETA model.' },
      { q: 'Which KPI shows that dispatch is promising pickups it cannot keep?', o: ['Average fare', 'Number of drivers registered', 'App downloads', 'Rider cancellations after a match'], a: 3,
        why: 'When the quoted pickup time is too optimistic, riders cancel while waiting. Cancellations after a match, read with pickup ETA, reveal it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A taxi app in a city split by a railway line sees many cancellations on the east side at 8 am. Give three things you would check and one change you would test.',
      hint: 'Compare quoted and real pickup times, and look at how cars cross the railway.',
      solution: 'Check: 1) quoted vs real pickup ETA on the east side (is the ETA too optimistic?); 2) whether matched cars often sit on the west side and must use a level crossing or bridge; 3) how long riders wait before cancelling. Test: match by road ETA including crossing delays, with a short batch window at 7–9 am, and compare cancellations for two weeks.',
      lang: 'notes'
    }
  },
  'maas-platform': {
    quiz: [
      { q: 'Which open format describes a bus operator’s stops, routes and timetables?', o: ['GBFS', 'GTFS-Realtime', 'GTFS', 'An API gateway'], a: 2,
        why: 'GTFS (General Transit Feed Specification) holds the planned service. GTFS-Realtime adds live delays, and GBFS covers shared bikes and scooters.' },
      { q: 'A trip costs ¥200 (bike) + ¥280 (rail) + ¥300 (bus). With a 5% platform fee from operators, what does the rail operator receive?', o: ['¥266', '¥280', '¥294', '¥39'], a: 0,
        why: '¥280 × 0.95 = ¥266. The platform keeps ¥39 in total across the three legs (5% of ¥780).' },
      { q: 'The bike is held and the bus seat booked, but the train booking fails. What should the booking service do?', o: ['Charge the rider for the two legs that worked', 'Release the other holds so the trip is all or nothing', 'Retry the train every minute for an hour', 'Send the rider to the station to buy a ticket'], a: 1,
        why: 'A half-booked trip strands the rider. Booking should be all legs or none, releasing holds when one leg fails.' },
      { q: 'Why is settlement a separate service from payment?', o: ['Because payment is done by the operators', 'Because settlement only runs once a year', 'Because riders pay each operator directly', 'Because it makes many payouts with fees, refunds and reports on its own schedule'], a: 3,
        why: 'Payment is one charge to the rider; settlement splits money across operators, handles refunds and fees, and needs its own audit trail and timing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are scoping a MaaS app for a city with one rail operator, two bus companies and a bike share. Write the integration list: for each operator, which data feed and which booking or payment interface you need.',
      hint: 'Use the lesson’s five parts: planner data (static and live), booking, payment and settlement, accounts.',
      solution: 'Rail: GTFS timetable + GTFS-Realtime delays; ticket issue API or QR ticket; monthly settlement report. Bus A and B: GTFS + GTFS-Realtime (or vehicle positions); seat booking only if on-demand, else ticket API; settlement. Bike share: GBFS for free bikes per dock; unlock and end-ride API; per-minute charge passed to payment. Platform: one account with consent, one payment provider, settlement with a 5% fee, data warehouse for KPIs.',
      lang: 'notes'
    }
  },
  'maas-kpis': {
    quiz: [
      { q: 'A fleet of 40 cars is booked 288 hours in a day. What is its utilisation?', o: ['72%', '25%', '30%', '12%'], a: 2,
        why: 'Utilisation = booked hours ÷ car-hours = 288 ÷ (40 × 24 = 960) = 30%.' },
      { q: 'Each car costs ¥5,700 a day and earns ¥900 per booked hour. What is the break-even utilisation?', o: ['26.4%', '30%', '15.8%', '63%'], a: 0,
        why: '¥5,700 ÷ (24 × ¥900 = ¥21,600) = 26.4%. Below that share of hours, every car loses money.' },
      { q: 'A rainy week drops utilisation to 25%. What happens to the margin per car per day?', o: ['It stays at ¥780', 'It rises, because fewer trips mean less cleaning', 'It falls to exactly zero', 'It becomes −¥300, because revenue falls to ¥5,400'], a: 3,
        why: '25% × 24 h × ¥900 = ¥5,400, against a cost of ¥5,700, so each car loses ¥300 a day. Daily costs do not fall with bookings.' },
      { q: 'Adding 10 cars raises availability from 62% to 74% but cuts margin per car from ¥780 to ¥240. How should a team read this?', o: ['As a free win: more cars are always better', 'As a trade-off between service and margin to decide on purpose', 'As proof the new cars are broken', 'As a reason to raise prices at once'], a: 1,
        why: 'More cars put one closer to more members, but bookings grow slower than the fleet, so each car earns less. It is a choice, not a free gain.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A parking company offers 10 new spots at ¥1,500 a day instead of the usual ¥1,200. Using the lesson’s numbers (other costs ¥4,500 per car-day, ¥900 per booked hour), what utilisation do cars in those spots need to break even?',
      hint: 'Add the new parking price to the other daily costs, then divide by what a fully booked day earns.',
      solution: 'Daily cost = ¥4,500 + ¥1,500 = ¥6,000. A fully booked day earns 24 × ¥900 = ¥21,600. Break-even = ¥6,000 ÷ ¥21,600 ≈ 27.8%, up from 26.4%. Take the spots only if demand there is expected above about 28%, or negotiate the price down.',
      lang: 'notes'
    }
  }
});
