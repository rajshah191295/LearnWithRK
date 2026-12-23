/* Project Management track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'project-basics': {
    quiz: [
      {
        q: 'Which of these is a <b>project</b> rather than operations?',
        o: [
          'Answering the clinic’s phone every morning',
          'Paying staff at the end of each month',
          'Moving the clinic’s bookings to a new website by August',
          'Cleaning the waiting room every evening'
        ],
        a: 2,
        why: 'A project is temporary and makes something new: it has a start, an end and an output. The other three repeat with no end, so they are operations.'
      },
      {
        q: 'The team costs $5k a week and needs 1.2 weeks per feature. The sponsor adds 2 features to a 12-week plan. With the same team, what happens?',
        o: [
          'Nothing: good teams absorb small changes',
          'About 2.4 weeks and $12k more',
          'Only the cost changes',
          'Quality goes up'
        ],
        a: 1,
        why: '2 × 1.2 = 2.4 extra weeks, and 2.4 × $5k = $12k. The triple constraint makes this visible so the sponsor can choose.'
      },
      {
        q: 'The launch date is fixed by law and the scope just grew. Which response is the trap?',
        o: [
          'Cut lower-value features',
          'Add a developer for a few weeks',
          'Ask the sponsor to choose between options',
          'Quietly shorten testing so the date holds'
        ],
        a: 3,
        why: 'Cutting quality hides the problem until users find the bugs. The honest options trade scope or cost, decided openly by the sponsor.'
      },
      {
        q: 'What gives a project manager the authority to start using the budget?',
        o: [
          'A project charter signed by the sponsor',
          'A team meeting',
          'A Gantt chart',
          'The first status report'
        ],
        a: 0,
        why: 'The charter authorises the project: it names the sponsor and the PM, states why and the goal, and sets budget and dates.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rina at Copperleaf Books is asked to “sort out the online shop”. There is no end date, no budget and no sponsor. Write the first draft of a one-page charter: why, goal, sponsor, PM, budget, dates and three success criteria.',
      hint: 'Turn the vague request into a temporary piece of work with an end. Make the goal and success criteria measurable. Name one sponsor who can make trade-offs.',
      solution: '# Charter · Copperleaf online shop refresh\nWhy:     40% of carts are abandoned at checkout\nGoal:    new checkout live by 30 September\nSponsor: Head of Sales (owns the budget)\nPM:      Rina\nBudget:  $45k ± 10%\nDates:   1 June → 30 September\nSuccess: abandoned carts 40% → 25% by December;\n         checkout under 2 minutes; no lost orders\nOut of scope: new product photos, a mobile app',
      lang: 'notes'
    }
  },
  'wbs': {
    quiz: [
      {
        q: 'Which is the best name for a WBS element?',
        o: [
          'Write the code',
          'Hold weekly meetings',
          'Test plan',
          'Work hard on design'
        ],
        a: 2,
        why: 'A WBS lists deliverables (nouns). “Test plan” is a thing that either exists or not; the others are activities.'
      },
      {
        q: 'Launch has data migration (32h) and go-live (12h). The team realises nobody trains the front desk. Which rule caught this?',
        o: [
          'The 8/80 rule',
          'The 100% rule',
          'The critical path',
          'The triple constraint'
        ],
        a: 1,
        why: 'The 100% rule says the children must contain all the work of the parent. A launch without training is not the whole launch.'
      },
      {
        q: 'A work package is estimated at 120 hours. What does the 8/80 rule suggest?',
        o: [
          'Split it into smaller packages',
          'Leave it: big packages are easier',
          'Delete it from the WBS',
          'Give it to the project manager'
        ],
        a: 0,
        why: 'Over about 80 hours, a package is hard to estimate and progress is hard to see. Split it — here into 64h and 56h.'
      },
      {
        q: 'Why does the WBS include a “project management” branch?',
        o: [
          'To make the plan look bigger',
          'Because the client asks for it',
          'It replaces the schedule',
          'Planning, status and meetings are real work that must be estimated'
        ],
        a: 3,
        why: 'In the lesson it was 64 of 452 hours (14%). Leave it out and the plan is short by that much.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Draw a WBS (as an indented list) for moving a 20-person office to a new floor. Use 4–5 level 2 deliverables, 2–3 work packages each with hours, and check the 100% rule.',
      hint: 'Think of the things that exist at the end: a ready floor, moved IT, moved furniture, informed people. Do not forget project management. Any package over 80 hours?',
      solution: '1 New floor ready\n  1.1 Floor plan · 16h\n  1.2 Network and power points · 60h\n2 IT moved\n  2.1 Inventory of devices · 12h\n  2.2 Move and test PCs and phones · 40h\n3 Furniture moved\n  3.1 Packing plan and labels · 8h\n  3.2 Movers booked and supervised · 24h\n4 People ready\n  4.1 Move-day guide · 8h\n  4.2 Seating chart · 6h\n5 Project management\n  5.1 Planning · 12h\n  5.2 Status and move-day control · 16h\n100% check: cleaning the old floor? → add 3.3 · 8h',
      lang: 'notes'
    }
  },
  'estimation': {
    quiz: [
      {
        q: 'O = 6, M = 8, P = 16 days. What is the PERT mean?',
        o: ['8.0 days', '9.0 days', '10.0 days', '16.0 days'],
        a: 1,
        why: '(6 + 4×8 + 16) / 6 = 54 / 6 = 9.0. The triangular mean would be 10.0.'
      },
      {
        q: 'Three tasks in a row have σ = 1.7, 1.2 and 1.7 days. Roughly what is the σ of the whole path?',
        o: ['4.5 days', '1.7 days', '2.6 days', '0.6 days'],
        a: 2,
        why: 'Add the variances, not the σ values: √(2.78 + 1.36 + 2.78) ≈ √6.9 ≈ 2.6 days. Early and late tasks partly cancel out.'
      },
      {
        q: 'The path’s PERT total is 23.5 days with σ = 2.6. Which date has roughly 84% confidence?',
        o: ['21 days', '23.5 days', '28.8 days', '26.1 days'],
        a: 3,
        why: 'Mean + 1σ ≈ 84% for a roughly normal total: 23.5 + 2.6 ≈ 26.1. Mean + 2σ (≈ 28.8) gives about 98%.'
      },
      {
        q: 'Why is adding up only the “most likely” values a problem?',
        o: [
          'Durations are skewed late, so the total is too optimistic',
          'Most likely values are always too high',
          'It double-counts risks',
          'It is fine; PERT is only for very big projects'
        ],
        a: 0,
        why: 'Things can go much worse but only a little better. In the lesson, “most likely” added to 21 days while PERT gave 23.5.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Your team gives three estimates (days) for two tasks in a row: Design O=3 M=5 P=10, Build O=8 M=10 P=20. Work out each PERT mean and σ, the path total, the path σ, and a date you could promise with about 84% confidence.',
      hint: 'PERT = (O + 4M + P) / 6; σ = (P − O) / 6. Add the means. Add the variances (σ²), then take the square root.',
      solution: 'Design: (3 + 20 + 10) / 6 = 5.5   σ = 7/6 ≈ 1.17\nBuild:  (8 + 40 + 20) / 6 ≈ 11.3  σ = 12/6 = 2.0\nPath mean ≈ 5.5 + 11.3 = 16.8 days\nPath σ = √(1.36 + 4.0) = √5.36 ≈ 2.3 days\n84% ≈ 16.8 + 2.3 ≈ 19.1 → promise about 19–20 days\n(Sum of M was 15: too optimistic.)',
      lang: 'notes'
    }
  }
});
