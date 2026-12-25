/* How to Learn a New Domain Fast track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons (advanced.js). People, companies and figures are fictional examples.
 * Laws are described in outline as of 2026: general education, not legal or tax advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kpis-computed': {
    quiz: [
      {
        q: 'Sales reports a fill rate of 94% and the warehouse 98% for the same week. What is the most likely reason?',
        o: [
          'One of the teams made a typing mistake',
          'They use different formulas: order lines vs units',
          'The warehouse counts a different week',
          'Fill rate cannot be measured for food'
        ],
        a: 1,
        why: 'Sales counts lines shipped in full (1,880 ÷ 2,000 = 94%); the warehouse counts units (49,000 ÷ 50,000 = 98%). Both are right; the names must differ.'
      },
      {
        q: 'Sales are ¥400M and cost of goods is ¥340M. What is the gross margin?',
        o: ['85%', '17.6%', '15%', '¥340M'],
        a: 2,
        why: '(400 − 340) ÷ 400 = 60 ÷ 400 = 15%. Dividing by cost (60 ÷ 340 ≈ 17.6%) gives the markup, a different KPI.'
      },
      {
        q: 'Average stock is ¥170M and the cost of goods sold in a 30-day month is ¥340M. How many days of stock is that?',
        o: ['15 days', '2 days', '60 days', '30 days'],
        a: 0,
        why: '170 ÷ 340 × 30 = 15 days. The stock turns over twice a month.'
      },
      {
        q: 'Which four things should you ask about any KPI?',
        o: [
          'Owner, colour, chart type and target',
          'Who likes it, who hates it, since when, and why',
          'Its name in English, in Japanese, its unit and its trend',
          'Numerator, denominator, period and source'
        ],
        a: 3,
        why: 'With these four you can recompute the number yourself and see why two reports differ.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client’s dashboard shows “on-time delivery 97%” and the customer service team says “we are late all the time”. Write the questions you would ask, and two possible formulas that could explain the gap.',
      hint: 'Think about what counts as “on time”, what is counted (trucks, drops, order lines), and which period and source are used.',
      solution: 'Questions: what is the numerator and denominator (trucks, drops or order lines)? What counts as on time (promised window, or same day)? Which period? Which system records the arrival time (driver app or planned time)? Possible formulas: (1) trucks that left the depot on schedule ÷ all trucks = 97%, which ignores late drops along the route; (2) drops inside the promised 30-minute window ÷ all drops, which may be much lower, and is what customers feel. Agree one definition, name both in the glossary, and recompute from raw data.',
      lang: 'notes'
    }
  },
  'regulations-risks': {
    quiz: [
      {
        q: 'Under Japan’s qualified invoice system (from October 2023), what must an invoice show that a plain receipt may not?',
        o: [
          'The customer’s bank account',
          'The issuer’s registration number and the tax per tax rate',
          'The maker of every product',
          'A company seal on every page'
        ],
        a: 1,
        why: 'A qualified invoice shows the issuer’s registration number and amounts and tax per rate (8% / 10%), among other items. As always, confirm details with tax experts.'
      },
      {
        q: 'Hoshi Foods sells ¥100,000 of food at 8% and ¥20,000 of beer at 10% on one invoice. What is the total tax?',
        o: ['¥12,000', '¥9,600', '¥10,000', '¥8,000'],
        a: 2,
        why: '¥100,000 × 8% = ¥8,000 and ¥20,000 × 10% = ¥2,000, so ¥10,000. Alcohol is not covered by the reduced rate.'
      },
      {
        q: 'A risk has likelihood 2 and impact 5. Another has likelihood 3 and impact 4. Which scores higher?',
        o: ['The second (12 vs 10)', 'The first (10 vs 12)', 'They are equal', 'Impact always wins, so the first'],
        a: 0,
        why: 'Score = likelihood × impact: 3 × 4 = 12 beats 2 × 5 = 10. Still, a high-impact risk like a recall needs a plan even with a lower score.'
      },
      {
        q: 'What is the best thing to do with a top risk such as “we cannot trace a lot in a recall”?',
        o: [
          'Write it in the risk register and review it at the end of the project',
          'Leave it to the client’s legal team',
          'Ignore it until the first real recall',
          'Turn it into a requirement (lot number on every shipment) and a test (a recall drill)'
        ],
        a: 3,
        why: 'Risks the team can act on become requirements, controls and tests with owners and dates.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You start a project for a small clinic chain’s booking system. List the kinds of rules that might touch the process, map each to a process step, and write a risk register with three risks scored by likelihood × impact.',
      hint: 'Follow the patient from booking to payment. Think about personal and health data, payments, and records that must be kept.',
      solution: 'Process: book → remind → check in → treat → pay → follow up. Rules (to confirm with the client’s experts): personal and health data protection (book, remind, follow up); payment and receipt rules (pay); record keeping (treat). Risks: R1 health data sent to the wrong patient by reminder email, likelihood 2 × impact 5 = 10 → requirement: verified contact data, test for mismatched records; R2 double booking in busy hours, 4 × 2 = 8 → requirement: slot locking; R3 lost bookings when the system is down, 2 × 3 = 6 → requirement: offline list and recovery plan.',
      lang: 'notes'
    }
  },
  'where-it-ai-helps': {
    quiz: [
      {
        q: 'Hoshi Foods retypes 300 delivery slips a day at 2 minutes each. How many hours a day could an integration save?',
        o: ['5 hours', '10 hours', '20 hours', '600 hours'],
        a: 1,
        why: '300 × 2 = 600 minutes = 10 hours a day. At ¥2,500 an hour and 22 days, that is ¥550k a month.'
      },
      {
        q: 'Which pain is the best fit for <b>AI</b> rather than plain IT?',
        o: [
          'Copying delivery slip data from the WMS to accounting',
          'Sending an email when an order is confirmed',
          'Reading handwritten fax orders into the order system',
          'Calculating tax per line on an invoice'
        ],
        a: 2,
        why: 'Handwritten, messy input is where AI (AI-OCR) helps. The others are rule-based and need plain integration or code.'
      },
      {
        q: 'On a value vs effort matrix, where are the <b>quick wins</b>?',
        o: ['High value, low effort', 'High value, high effort', 'Low value, low effort', 'Low value, high effort'],
        a: 0,
        why: 'Quick wins give the most value for the least work. High value with high effort is a big bet.'
      },
      {
        q: 'The client wants an AI demand forecast for fresh food. What should you check first?',
        o: [
          'Which AI vendor is the most famous',
          'Whether the forecast can be shown on a phone',
          'Whether the staff like the idea of AI',
          'Whether there is enough clean sales history, and who will act on and check the forecast'
        ],
        a: 3,
        why: 'Without good data, a forecast cannot be trusted; without an owner who checks and uses it, it changes nothing.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A hotel’s front desk team lists these pains: guests’ questions by email (80 a day, 6 min each), retyping booking-site reservations (40 a day, 3 min), checking room cleaning status by phone (50 calls, 2 min). Size each in hours a day, choose IT, AI or process change, and pick a quick win.',
      hint: 'Volume × minutes ÷ 60 gives hours a day. Ask which work is rule-based and which needs reading free text.',
      solution: 'Emails: 80 × 6 = 480 min = 8 h/day → AI drafts answers from FAQs with staff review (human in the loop). Reservations: 40 × 3 = 120 min = 2 h/day → plain IT: connect the booking site to the hotel system. Cleaning status: 50 × 2 = 100 min ≈ 1.7 h/day → process change plus a simple status screen. Quick win: the booking integration (low effort, rule-based, no data risk); the email assistant is higher value but needs FAQ data and a review step.',
      lang: 'notes'
    }
  },
  'validating-understanding': {
    quiz: [
      {
        q: 'Ken explains invoicing back to Mori-san from accounting. Why is this useful?',
        o: [
          'It shows the client the team is working hard',
          'The expert’s corrections reveal exactly what was misunderstood',
          'It replaces the need for written minutes',
          'It is required by the contract'
        ],
        a: 1,
        why: 'Explaining back turns hidden gaps into visible corrections, like returns and the holiday rule.'
      },
      {
        q: 'The team’s model gives ¥401.8M and the client’s report ¥400.0M. What should they do?',
        o: [
          'Accept it: 0.45% is close enough',
          'Change the model to output ¥400.0M',
          'Find the cause of the ¥1.8M gap, such as a missing rule',
          'Ask the client to fix their report'
        ],
        a: 2,
        why: 'The gap was returns, missing from the model. Small gaps usually hide a real rule that the system must handle.'
      },
      {
        q: 'An invoice shows 10 packs of tofu but the delivery slip says 8. What rule does this reveal?',
        o: [
          'Invoice what was delivered, not what was ordered',
          'Always invoice the ordered quantity',
          'Tofu is not invoiced',
          'The slip is always wrong'
        ],
        a: 0,
        why: 'Tracing one real order end to end shows which document drives the next. Here the delivered quantity drives the invoice.'
      },
      {
        q: 'What is a <b>confidence map</b> for?',
        o: [
          'Ranking team members by skill',
          'Showing the client how confident the vendor feels',
          'Replacing the glossary',
          'Showing which areas are understood well and where to dig next'
        ],
        a: 3,
        why: 'Rate each area high, medium or low; low areas get the next hearing, and well-understood ones are confirmed in writing.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> After two weeks on a new insurance-claims project, your manager asks: “Do we understand the business well enough to start design?” Plan how you will prove it in one week.',
      hint: 'Use the four checks: explain it back, trace a real case, reconcile real numbers, and a confidence map with written confirmation.',
      solution: '1) Explain-back: 15 minutes with a claims supervisor; note every correction. 2) Trace three real claims (simple, rejected, partial payment) through every form and system. 3) Reconcile last month’s paid claims total from our rules against the finance report; explain every gap. 4) Confidence map per area (intake, assessment, payment, fraud checks, reporting); schedule hearings for low areas. 5) Send a summary and the updated glossary for written confirmation. Start design for areas rated high; hold the rest.',
      lang: 'notes'
    }
  }
});
