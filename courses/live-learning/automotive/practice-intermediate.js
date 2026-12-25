/* Automotive track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (Tahara plant, Hoshizora Minato). People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aut-takt-oee': {
    quiz: [
      { q: 'A line runs 900 minutes a day and demand rises to 1,200 cars. What is the new takt time?',
        o: ['50 s', '40 s', '45 s', '60 s'], a: 2,
        why: '900 × 60 = 54,000 s ÷ 1,200 cars = 45 s. Every station must now finish in 45 s, so the line must be re-balanced.' },
      { q: 'One station needs 56 s and the takt is 50 s. What happens if nothing changes?',
        o: ['The whole line can only run at 56 s per car', 'Only that station slows down', 'The other stations speed up', 'Nothing, takt is only a target'], a: 0,
        why: 'A moving line runs at the pace of its slowest station. Work must be moved, simplified or automated until every station fits the takt.' },
      { q: 'Availability 90%, performance 94.4%, quality 98.0%. What is the OEE?',
        o: ['94.1%', '90%', '98%', 'About 83.3%'], a: 3,
        why: 'OEE multiplies the three: 0.90 × 0.944 × 0.980 ≈ 0.833. Three small losses add up to a big one.' },
      { q: 'What does a kanban card do?',
        o: ['Records the car’s VIN', 'Signals that a used bin must be refilled', 'Stops the line when a defect is found', 'Shows the takt time at a station'], a: 1,
        why: 'Kanban pulls parts: when a bin is used up, its card goes back to the store, which refills exactly that. Stopping the line is the andon’s job.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Line 2 is 180 cars a day short of demand (OEE 83.3%). Your manager suggests a Saturday shift. Write 3–4 sentences on what you would look at first.',
      hint: 'Which of the three OEE losses is biggest, and how many cars is each one worth?',
      solution: 'I would split the 180 lost cars by cause. Availability lost 90 minutes, which at 50 s is 108 cars; performance lost 54 cars to small stops; quality lost 18 cars to rework. Downtime is the biggest loss, so I would look at breakdowns and changeovers first. A Saturday shift costs overtime every week, while fixing even half the downtime gives back 54 cars a day.',
      lang: 'notes'
    }
  },
  'aut-order-to-delivery': {
    quiz: [
      { q: 'In the lesson, how much of the 25 days from order to keys is the car actually being built?',
        o: ['About 1 day', '5 days', '14 days', '25 days'], a: 0,
        why: 'Build takes about a day. Most of the time is waiting in the order bank, the frozen period, transport and dealer preparation.' },
      { q: 'Why is the build sequence frozen a few days before production?',
        o: ['To give dealers time to sell the car', 'Because the paint shop needs a week', 'So suppliers can build and deliver parts in exact build order', 'Because the law requires it'], a: 2,
        why: 'Seats, harnesses and other parts arrive just in time and in sequence. Suppliers need a fixed order a few days ahead.' },
      { q: 'Dealers hold 4,500 cars and sell 150 a day. What are the days of supply?',
        o: ['45 days', '300 days', '15 days', '30 days'], a: 3,
        why: '4,500 ÷ 150 = 30 days: the stock would last a month at today’s sales rate.' },
      { q: 'What is the main downside of building to stock?',
        o: ['Customers wait longer', 'Cars sit in yards, cost money every day and often need discounts', 'Suppliers cannot deliver in sequence', 'Plants must stop more often'], a: 1,
        why: 'Stock gives fast delivery but ties up money, space and value. In the lesson, 30 days cost about ¥30,000 per car sold.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora wants to cut order-to-delivery from 25 to 18 days without adding stock. Using the lesson’s timeline, propose where to find the 7 days.',
      hint: 'Look at the longest phase first. Which waits could become shorter with better planning?',
      solution: 'The order bank (14 days) is the biggest target: better forecasting and offering popular configurations could cut it to about 9 days. Faster registration and preparation at the dealer could save 1 day, and better transport planning 1 more. The frozen period (3 days) and build (1 day) are hard to cut because suppliers depend on them. That gives roughly 7 days without more stock.',
      lang: 'notes'
    }
  },
  'aut-systems-map': {
    quiz: [
      { q: 'Which system holds the bill of materials and engineering change orders?',
        o: ['MES', 'DMS', 'PLM', 'ERP'], a: 2,
        why: 'PLM (product lifecycle management) owns designs, the BOM and changes. ERP then uses the BOM for purchasing and cost.' },
      { q: 'Which system records which part lot went into which car?',
        o: ['MES traceability', 'The dealer’s DMS', 'EDI', 'The connected-car cloud'], a: 0,
        why: 'MES records lots and serial numbers against the VIN as the car is built.' },
      { q: 'What links data about one car across PLM, MES, DMS and the connected cloud?',
        o: ['The part number', 'The dealer code', 'The order number', 'The VIN'], a: 3,
        why: 'The 17-character VIN is unique to each car and appears in production, sales, service and vehicle data.' },
      { q: 'A defect traces to one lot used in 4,800 of 120,000 cars. What share of cars does the campaign need to cover?',
        o: ['100%', '4%', '0.4%', '40%'], a: 1,
        why: '4,800 ÷ 120,000 = 4%. Good traceability turns a full recall into a small, targeted campaign.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora’s quality team says: "We can never tell which cars have a bad part, so every recall covers the whole model." Write 3–4 sentences on what to fix in the systems.',
      hint: 'Where should the link between part lot and car be recorded, and how do other systems reach it?',
      solution: 'MES should record the lot or serial number of every critical part against the VIN at the station that fits it. Suppliers should send lot data with each delivery by EDI, so lots can be traced back to their production. A data platform should join these records with warranty claims from the DMS and signals from connected cars. Then a recall can be limited to the VINs that received the bad lots.',
      lang: 'notes'
    }
  },
  'aut-plant-kpis': {
    quiz: [
      { q: '18,000 of 20,000 cars pass every check without rework. What is the first pass yield?',
        o: ['88%', '92%', '90%', '10%'], a: 2,
        why: '18,000 ÷ 20,000 = 90%. The other 10% needed some rework before shipping.' },
      { q: 'What is a Pareto chart used for?',
        o: ['Sorting causes by size to find the few that make most of the problem', 'Showing a KPI over time', 'Comparing plants by output', 'Planning the build sequence'], a: 0,
        why: 'Sorted by size, causes usually show that a few make most of the problem. In the lesson, three causes made 70% of rework.' },
      { q: 'Why is warranty cost per car a lagging KPI?',
        o: ['It is only measured once a year', 'It is less important than FPY', 'It is reported by dealers', 'Faults reach customers months after the cars were built'], a: 3,
        why: 'A claim today reflects a car built weeks or months ago. FPY and HPV show today’s plant.' },
      { q: '430,000 labour hours build 20,000 cars. What is HPV?',
        o: ['20', '21.5', '43', '2.15'], a: 1,
        why: '430,000 ÷ 20,000 = 21.5 hours per vehicle. Rework adds hours, so it often moves with FPY.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You run the next monthly review. The plant manager wants to add six more KPIs to the board. Write 3–4 sentences in reply.',
      hint: 'What happens when there are too many KPIs? How do drill-downs help instead?',
      solution: 'I would keep the board to a few KPIs that each have an owner and a target: FPY, HPV, claims per 1,000 at 3 months in service and warranty cost per car. More KPIs on the board make it harder to see what to act on. Detailed measures belong in drill-downs, like the Pareto of rework causes, used when a top KPI turns red. I would add a new KPI only if it changes a decision we make.',
      lang: 'notes'
    }
  }
});
