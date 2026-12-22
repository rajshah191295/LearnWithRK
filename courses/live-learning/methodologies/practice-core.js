/* Software Development Methodologies track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'what-is-sdlc': {
    quiz: [
      {
        q: 'What is the difference between the <b>SDLC</b> and a <b>methodology</b>?',
        o: [
          'They are two names for the same thing',
          'The SDLC is the set of stages; a methodology decides their order, rhythm and roles',
          'The SDLC is only for Waterfall; methodologies are only for Agile',
          'A methodology is a tool, like a ticket system'
        ],
        a: 1,
        why: 'Every project plans, defines requirements, designs, builds, tests and deploys. A methodology (Waterfall, Scrum, Kanban…) decides how those stages are ordered and repeated.'
      },
      {
        q: 'Which stage answers the question “<b>what must the system do?</b>”',
        o: ['Plan', 'Requirements', 'Design', 'Test'],
        a: 1,
        why: 'Requirements describe what the system must do (and how well). Design then decides how it will do it.'
      },
      {
        q: 'ShopCo spent 40 person-weeks on the first release and 12 per year on maintenance. After 5 years, what share of the total went to maintenance?',
        o: ['12%', '40%', '60%', '83%'],
        a: 2,
        why: 'Maintenance = 5 × 12 = 60; total = 40 + 60 = 100, so 60%. Over a long life, maintenance is often the largest cost.'
      },
      {
        q: 'Why should each stage produce a clear <b>output</b> (deliverable)?',
        o: [
          'Because auditors like paperwork',
          'So the next stage can start without guessing',
          'So the project takes longer',
          'Outputs are only needed in Waterfall'
        ],
        a: 1,
        why: 'The output of one stage is the input of the next. How much is written down varies by method, but a clear hand-over is always needed.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> Your team will build a small booking app for a dentist (patients book and cancel appointments online). List the six SDLC stages and, for each, write one concrete question or output for this project.',
      hint: 'Plan, requirements, design, build, test, deploy & maintain. Think: why, what, how, code, proof it works, and life after launch.',
      solution: [
        '# Model answer · dentist booking app',
        '1. Plan: goal = fewer phone calls; 3 people, 10 weeks',
        '2. Requirements: book, cancel, reminder e-mail;',
        '   no double-booking; works on a phone',
        '3. Design: screens (calendar, form), tables',
        '   (patients, slots, bookings), e-mail service',
        '4. Build: code + review; test data for slots',
        '5. Test: two patients book the same slot at once?',
        '   cancel 1 hour before? reminder sent?',
        '6. Deploy & maintain: go live on a quiet day,',
        '   watch errors, fix bugs, add new features',
        'Output chain: plan → spec → design → code → test report → release'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'waterfall': {
    quiz: [
      {
        q: 'What is a <b>phase gate</b> in Waterfall?',
        o: [
          'A firewall between teams',
          'A review and sign-off at the end of a phase before the next one starts',
          'A daily stand-up meeting',
          'The moment users first see the software'
        ],
        a: 1,
        why: 'At a gate the phase output (for example the requirements spec) is reviewed and approved. It then becomes the baseline for the next phase.'
      },
      {
        q: 'A change is requested during testing. Why does it usually cost much more than during requirements?',
        o: [
          'Testers are paid more',
          'It reopens the signed-off spec, design and code, which must all be changed, reviewed and re-tested',
          'Changes are not allowed after testing starts',
          'It does not — a change always costs the same'
        ],
        a: 1,
        why: 'A late change ripples back through every earlier output. Exact ratios vary, but the later a change is found, the more it costs.'
      },
      {
        q: 'What did Royce’s 1970 paper actually say about a single straight pass?',
        o: [
          'It is the only correct way to build software',
          'It is risky; he recommended feedback between phases and building key parts twice',
          'It should take exactly 26 weeks',
          'He did not discuss it'
        ],
        a: 1,
        why: 'The paper drew the cascade but warned that the simple version “invites failure”, and suggested feedback loops and a pilot.'
      },
      {
        q: 'Which project is the <b>best</b> fit for Waterfall?',
        o: [
          'A new social app whose users and features are still unclear',
          'A start-up testing which product customers want',
          'Replacing a payroll calculation whose rules are fixed by law, under a fixed-price contract',
          'A game where fun can only be found by trying'
        ],
        a: 2,
        why: 'Waterfall fits stable, well-understood requirements, fixed contracts and strong documentation needs. Unclear needs call for iterative methods.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the project manager of a 26-week Waterfall project. In week 20 (testing), the client asks for “gift wrapping” at checkout. Describe how you handle the request.',
      hint: 'Think about the change request process, impact on every earlier output, cost and schedule, and who decides.',
      solution: [
        '# Model answer',
        '1. Thank them; log it as a change request (CR).',
        '2. Impact analysis: spec, design, code, tests',
        '   → +3 weeks of work, extra cost, new risks.',
        '3. Give the client options:',
        '   a) add it now: release moves to week 29',
        '   b) keep the date; add it in a follow-up release',
        '   c) drop something else of equal size',
        '4. The client decides; get written approval.',
        '5. Update the baseline: spec, plan, test cases.',
        '6. Lesson: review requirements with real users',
        '   earlier, so such needs show up before sign-off.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'v-model': {
    quiz: [
      {
        q: 'In the V-Model, which test level mirrors <b>requirements</b>?',
        o: ['Unit test', 'Integration test', 'System test', 'Acceptance test'],
        a: 3,
        why: 'Requirements describe what users need, so they are checked by the acceptance test (受入テスト ukeire tesuto), often run by or with the client.'
      },
      {
        q: 'When should the test plan for a level be written in the V-Model?',
        o: [
          'After all code is finished',
          'When its matching design level is done, on the way down the V',
          'Only if bugs are found',
          'During maintenance'
        ],
        a: 1,
        why: 'Writing test plans early finds vague or untestable design, and testers are ready when the code arrives.'
      },
      {
        q: '“Did we build the <b>right thing</b> for users?” is a question of…',
        o: ['Verification', 'Validation', 'Integration', 'Refactoring'],
        a: 1,
        why: 'Validation checks the product against real needs. Verification checks it against the specification (“did we build it right?”).'
      },
      {
        q: 'Which pair is a common mapping in Japanese SI projects?',
        o: [
          '要件定義 youken teigi ↔ 単体テスト tantai tesuto',
          '基本設計 kihon sekkei ↔ 総合テスト sougou tesuto',
          '製造 seizou ↔ 受入テスト ukeire tesuto',
          '詳細設計 shousai sekkei ↔ 受入テスト ukeire tesuto'
        ],
        a: 1,
        why: 'Basic (system) design is checked by the system test (総合テスト). Requirements ↔ acceptance, detailed design ↔ integration, program design ↔ unit. Pairings vary a little between companies.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> A requirement says “The checkout must be fast and easy.” Rewrite it so it can be tested, then write one test idea for each V level (unit, integration, system, acceptance).',
      hint: 'Make it measurable (a time, a number of steps). Then think: one function, parts together, the whole system, real users.',
      solution: [
        '# Model answer',
        'REQ-5: a signed-in customer can pay in at most 3 steps;',
        '       each checkout page responds in under 2 s',
        '       with 200 users online.',
        '',
        'Unit: total() adds tax and shipping correctly',
        'Integration: cart → payment service → order saved',
        'System: load test, 200 users, every page < 2 s;',
        '        count the steps: ≤ 3',
        'Acceptance: 5 real customers buy an item;',
        '        all finish without help',
        'Trace: REQ-5 → 4 test cases (matrix updated)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'iterative-incremental': {
    quiz: [
      {
        q: 'Which description is <b>incremental</b> development?',
        o: [
          'Build a rough version of everything, then refine it',
          'Deliver the system in usable slices, one at a time',
          'Write all documents first, then all code',
          'Test only at the end'
        ],
        a: 1,
        why: 'Incremental = slice by slice (the product grows). Iterative = repeat and refine (the product gets better). Most teams combine both.'
      },
      {
        q: 'ShopCo’s slices are worth 30, 30, 25 and 15 value points, one per 4-week iteration. How much value do users have after week 8?',
        o: ['0%', '30%', '60%', '85%'],
        a: 2,
        why: 'Two slices are live by week 8: 30 + 30 = 60 of 100. With one big release at week 16, users would still have nothing.'
      },
      {
        q: 'Users of v0.1 say search is hard to find. What should an iterative team do?',
        o: [
          'Ignore it — the plan is fixed',
          'Adjust the plan for the next iteration to include easier search',
          'Wait until the final release to fix it',
          'Start the whole project again'
        ],
        a: 1,
        why: 'The point of iterating is to learn: feedback changes the plan for the next iteration, not just the code.'
      },
      {
        q: 'Which is a real <b>risk</b> of iterative and incremental development?',
        o: [
          'Users see working software too early',
          'If the design cannot grow, rework piles up with each increment',
          'There is no testing',
          'It can only be used in Japan'
        ],
        a: 1,
        why: 'Each slice must fit the ones before. Without refactoring and a design that can grow, every increment gets harder. It also needs users who give time.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> A library wants an app where members search books, reserve them, get a pickup notice and pay late fees. Split it into 4 increments of 3 weeks. Which goes first, and what feedback would you ask for after it?',
      hint: 'Put the most useful (or riskiest) slice first. Each slice must be usable on its own.',
      solution: [
        '# Model answer',
        'Inc 1 (wk 1–3): search the catalogue',
        '   → useful alone; ask: can you find books quickly?',
        'Inc 2 (wk 4–6): reserve a book',
        'Inc 3 (wk 7–9): pickup notice (e-mail / push)',
        'Inc 4 (wk 10–12): pay late fees online',
        '   (payment is risky: spike it in inc 1 or 2)',
        'After each: demo to 5 members + librarian,',
        '   update the plan for the next increment.',
        'Each increment runs plan → design → build → test.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
