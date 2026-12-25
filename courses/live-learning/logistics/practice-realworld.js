/* Logistics & Warehousing track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lesson data in realworld.js. Rules are described as of 2026: general education, not legal advice.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lg-last-mile': {
    quiz: [
      { q: 'A van and driver cost ¥30,000 a day. The urban route delivers 132 parcels. What is the cost per delivered parcel?', o: ['About ¥200', 'About ¥132', 'About ¥227', 'About ¥370'], a: 2,
        why: '¥30,000 ÷ 132 ≈ ¥227. Cost per parcel falls when more parcels are delivered for the same day cost.' },
      { q: 'Why does a rural route cost more per parcel than an urban one?', o: ['Fewer parcels share the same day cost of van and driver', 'Rural customers order heavier goods', 'Fuel is more expensive in the countryside', 'Rural parcels need signatures'], a: 0,
        why: 'Density: with long distances between stops, a rural route delivers only 47 parcels, so each costs about ¥638.' },
      { q: 'Which change removes failed first attempts for the parcels it covers?', o: ['A bigger van', 'Delivering faster', 'Driving at night', 'Delivering 30 parcels to a locker that customers empty themselves'], a: 3,
        why: 'Customers collect from a locker when they like, so there is no "nobody home". It also turns many stops into one.' },
      { q: 'Failures fall from 18 to 6 on a 150-parcel route. What is the new cost per parcel (day cost ¥30,000)?', o: ['¥227', '¥208', '¥200', '¥250'], a: 1,
        why: '150 − 6 = 144 delivered; ¥30,000 ÷ 144 ≈ ¥208.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An online shop in Japan sees 15% of parcels fail on the first attempt in one city. Design a four-part plan to cut redelivery (再配達), and say how you would measure success and which trade-off worries you most.',
      hint: 'Think before dispatch (choices for the customer), on the day (messages), and at the door (lockers, 置き配).',
      solution: 'Plan:\n1. At checkout: offer time slots, store pickup and lockers; remember each customer’s choice.\n2. Day before / on the day: send an ETA and a one-click reschedule link.\n3. Offer 置き配 with photo proof for customers who opt in.\n4. Put lockers at stations and large apartment blocks on the worst routes.\nMeasure: first-attempt delivery rate per area, cost per delivered parcel, complaints about lost parcels.\nTrade-off: 置き配 theft and damage; start with opt-in, photo proof and a clear claims process.',
      lang: 'notes'
    }
  },
  'lg-japan-2024': {
    quiz: [
      { q: 'From April 2024, what is the annual overtime cap for truck drivers in Japan (as of 2026)?', o: ['720 hours', '960 hours', '3,300 hours', 'No cap'], a: 1,
        why: '960 hours a year applies to truck drivers. 720 hours is the cap for most other workers; 3,300 hours is the yearly restraint-time standard, a different measure.' },
      { q: 'In the example, a one-way day is 14 hours because of 2 hours waiting and hand loading. What brings it to 11.5 hours?', o: ['Driving faster', 'Skipping breaks', 'Booked dock slots (30 minutes waiting) and pallets instead of hand loading', 'Starting earlier in the morning'], a: 2,
        why: 'Waiting falls from 2 h to 0.5 h and hand loading/unloading (2 h) becomes pallet work (1 h): 14 − 1.5 − 1 = 11.5 hours. Breaks and safe speeds are not optional.' },
      { q: 'What is relay transport (中継輸送)?', o: ['Drivers from both ends meet at a midpoint, swap trailers and drive home the same day', 'One driver drives through the night', 'Goods are flown instead of trucked', 'Two drivers share one cab and swap seats'], a: 0,
        why: 'Each driver covers half the route and returns home, so each day stays within limits (11 hours in the example) and nobody sleeps away from home.' },
      { q: 'Why are shippers (荷主) part of the solution?', o: ['They own the trucks', 'They set the overtime cap', 'They pay the drivers directly', 'Their dock waiting times, loading methods and order patterns use up driver hours'], a: 3,
        why: 'Waiting at docks, hand loading and small, late orders are decided by shippers. The revised laws therefore put efficiency duties on shippers too, and large shippers must appoint a chief logistics officer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You advise a food maker in Saitama. Trucks wait 2–3 hours at its dock, loading is by hand, and it ships to Osaka every day with one driver per truck. Write five actions for the next 12 months, ordered by how quickly they can start.',
      hint: 'Start with things the shipper controls (dock, loading, order timing), then transport design (relay, modal shift), then governance.',
      solution: '1. Now: introduce a dock booking system; measure waiting per truck every day.\n2. 1–3 months: palletise outbound loads; agree pallet exchange with carriers.\n3. 3–6 months: fix order cut-offs with customers so loads are full and ready on time.\n4. 6–12 months: test relay transport at a midpoint or rail for part of the Osaka volume.\n5. Ongoing: name a logistics lead (and a chief logistics officer if the company is a large shipper under the law), review freight rates and waiting time with carriers each quarter.',
      lang: 'notes'
    }
  },
  'lg-client-case': {
    quiz: [
      { q: '720 of 6,000 orders miss the 15:00 cut-off. What is the on-time rate?', o: ['72.0%', '98.0%', '88.0%', '12.0%'], a: 2,
        why: '(6,000 − 720) ÷ 6,000 = 88.0%. 12% is the late share, not the on-time rate.' },
      { q: 'Orders arrive in a hump, but staff is flat all day. What is the first fix in the plan?', o: ['Hire twice as many people', 'Shift start times so capacity follows the order curve', 'Ask customers to order less', 'Buy robots before the peak'], a: 1,
        why: 'The same people, moved to the hours when orders arrive, cut the 15:00 backlog from 720 to 120 orders. It is fast, cheap and measurable.' },
      { q: 'Why change one cause per phase instead of everything at once?', o: ['So each change can be measured before the next one', 'Because consultants are paid by the week', 'Because the WMS can only take one change', 'It is a legal rule in Japan'], a: 0,
        why: 'If everything changes together, nobody knows what worked, and problems are hard to trace. Phases also spread the load on the floor team.' },
      { q: 'Pick rate rises from 85 to 110 lines per hour for about 18,000–18,250 lines a day. What happens to picker hours?', o: ['They rise to about 250 hours', 'They stay at about 206 hours', 'They fall to about 100 hours', 'They fall from about 206 to about 166 hours'], a: 3,
        why: 'Before: 5,840 orders × 3 lines ÷ 85 ≈ 206.1 h. After: 6,080 × 3 ÷ 110 ≈ 165.8 h, even with slightly more capacity.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 3PL site misses its cut-off on Mondays only. Write the first three analyses you would run and the data you need for each, then one quick fix you could test next Monday.',
      hint: 'Compare Monday with other days: orders per hour, staff per hour, and what happens at the dock.',
      solution: '1. Orders per hour, Monday vs other days (OMS/WMS order release times): is there a weekend backlog arriving at 07:00?\n2. Staff hours per hour (time clock) vs workload: are Monday shifts the same as Tuesday?\n3. Dock log (arrival, loading start, departure): do Monday inbound trucks block outbound loading?\nQuick test: start one extra team two hours earlier on Monday only, release the weekend backlog as the first wave, and measure the 15:00 backlog.',
      lang: 'notes'
    }
  }
});
