/* Logistics & Warehousing track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lg-tms-routing': {
    quiz: [
      { q: 'The route in the order received is 109.9 km; the optimised route is 63.8 km. About how much driving is saved?', o: ['About 15%', 'About 58%', 'About 30%', 'About 42%'], a: 3,
        why: '63.8 ÷ 109.9 ≈ 0.58, so the new route is about 58% of the old one: a saving of about 42%.' },
      { q: 'A van that holds 120 cases carries 96 cases. What is its fill rate?', o: ['80%', '96%', '125%', '24%'], a: 0,
        why: 'Fill rate = load ÷ capacity = 96 ÷ 120 = 80%.' },
      { q: 'Why is the shortest route not always the one the TMS should choose?', o: ['Short routes use more fuel', 'Some stops have time windows, and roads, parking and driver hours add limits', 'Customers prefer long routes', 'Carriers are paid only for long routes'], a: 1,
        why: 'Café Mori must be served by 10:30. A plan must meet time windows and real limits such as parking and driver hours, not only distance.' },
      { q: 'Two trucks go to the same area at 45% and 40% full. What does consolidation give?', o: ['Two trucks at 85% each', 'One truck at 42.5%', 'One truck at 85% and one trip saved', 'No change, because loads cannot be mixed'], a: 2,
        why: 'Combining the loads gives one truck at 45 + 40 = 85%, saving a trip, its cost and its driver hours (if the goods can travel together).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A delivery company has 40 vans that leave the depot every morning with an average fill rate of 60%. Many routes overlap. List four actions to raise fill rate and cut kilometres, and say which data from the TMS you would check first.',
      hint: 'Think of orders (when and how big), vehicles (size), routes (overlap) and customers (delivery days and windows).',
      solution: 'Data first: fill rate and km per route, stops per route, overlap of postcodes between routes, time windows.\nActions:\n1. Re-plan routes daily with a routing engine instead of fixed routes.\n2. Use smaller vans or fewer vans on light days.\n3. Agree fixed delivery days with regular customers so orders can be consolidated.\n4. Share loads or swap areas with a partner carrier on thin routes.\nMeasure: fill rate, km per parcel, on-time rate (must not fall).',
      lang: 'notes'
    }
  },
  'lg-inventory-accuracy': {
    quiz: [
      { q: '10 of 12 counted locations match the record. What is the location accuracy?', o: ['83.3%', '98.3%', '120%', '16.7%'], a: 0,
        why: '10 ÷ 12 = 83.3%. Many sites aim for 99% or better, so this area needs a root-cause review.' },
      { q: 'GRN-500 shows 50 in the system and 50 counted, but two locations are wrong. What does this show?', o: ['The count was wrong', 'Unit totals can balance while locations are wrong', 'Accuracy is 100%', 'The system has a bug'], a: 1,
        why: '5 cases moved from A-01-2 to B-02-1 without a scan: one location is 5 short, the other 5 over, so the total still matches. Pickers are still sent to the wrong place.' },
      { q: 'What should you do after finding a count difference?', o: ['Only change the record to match the count', 'Ignore it if the total units match', 'Find the cause, fix the process, and correct the record with a reason code', 'Wait for the yearly stocktake'], a: 2,
        why: 'Correcting only the number lets the same error happen again. Fix the cause (here: moves without RF tasks), then adjust with a reason code.' },
      { q: 'A: 200 locations counted 12 times a year, B: 600 × 4, C: 1,200 × 1. With 250 working days, how many locations a day?', o: ['6', '60', '2,000', '24'], a: 3,
        why: '2,400 + 2,400 + 1,200 = 6,000 counts a year; 6,000 ÷ 250 = 24 locations a day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 3PL client complains that orders are often short-shipped although the stock report shows enough stock. Location accuracy has never been measured. Write a four-week plan to find out what is wrong and fix it.',
      hint: 'Measure first (by location, blind counts), then find causes, then change the process, then keep counting.',
      solution: 'Week 1: Blind-count the 200 most-picked locations; measure location accuracy and list every difference.\nWeek 2: Root-cause each difference (unscanned moves, wrong put-away, mis-picks, damage); look at who, when and which process.\nWeek 3: Fix the top causes: moves only by RF task, scan-to-confirm at put-away, a damage process; train the team; correct records with reason codes.\nWeek 4: Start daily ABC cycle counting in the WMS; report location accuracy weekly to the client with a 99% target.',
      lang: 'notes'
    }
  },
  'lg-automation-ai': {
    quiz: [
      { q: 'Robots cost ¥120M and save ¥54M of labour a year, with ¥9M maintenance. What is the payback?', o: ['About 2.2 years', 'About 13 years', 'About 2.7 years', 'About 1 year'], a: 2,
        why: 'Net saving = ¥54M − ¥9M = ¥45M a year. Payback = ¥120M ÷ ¥45M ≈ 2.7 years.' },
      { q: 'What is the main idea of goods-to-person picking?', o: ['Stock comes to a fixed station, so pickers stop walking', 'Customers pick their own goods', 'Pickers carry more items per trip', 'Goods are shipped without picking'], a: 0,
        why: 'Robots bring shelves or totes to the picker. Walking was most of the pick time, so the rate can rise a lot.' },
      { q: 'The robot system stops and the manual fallback gives 40% of normal output. Which plan reduces this risk most?', o: ['Buy more robots of the same kind', 'Turn off monitoring to avoid alarms', 'Never update the software', 'A trained manual process, spare parts on site and a vendor response time in the contract'], a: 3,
        why: 'A single point of failure needs a tested fallback and fast repair. More of the same robots does not help if the shared system or network is down.' },
      { q: 'Wednesday’s forecast is 6,100 orders with 3 lines each. Pickers do 120 lines an hour on 8-hour shifts. How many pickers?', o: ['19', '20', '153', '25'], a: 1,
        why: '6,100 × 3 = 18,300 lines; ÷ 120 = 152.5 hours; ÷ 8 = 19.06, rounded up to 20 pickers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client asks: "Should we buy AMRs for our DC?" Write the five questions you would answer before saying yes or no, and the one number you would want from a pilot.',
      hint: 'Think about volume and growth, current productivity, data, peak, risk and payback.',
      solution: '1. What is the order profile (lines per order, SKUs, growth) and is it stable?\n2. What is today’s pick rate, and how much of the time is walking?\n3. Is master data (sizes, weights) and location accuracy good enough?\n4. How big is the peak versus an average day, and what is the overflow plan?\n5. What is the fallback if the system stops, and what support does the vendor give?\nPilot number: lines per hour on our own orders (with accuracy), to compute a real payback.',
      lang: 'notes'
    }
  }
});
