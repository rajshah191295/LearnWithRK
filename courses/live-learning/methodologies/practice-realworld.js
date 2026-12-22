/* Software Development Methodologies track — "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'choosing-method': {
    quiz: [
      {
        q: 'In a weighted decision matrix, what do the <b>weights</b> describe?',
        o: [
          'How good each method is in general',
          'How strongly each trait applies to this particular project',
          'How many people prefer each method',
          'How long each method takes to learn'
        ],
        a: 1,
        why: 'Weights describe the project (e.g. “requirements will change a lot” = 5). Scores describe how well each method copes with each trait. Keeping them apart stops people bending the numbers toward a favourite.'
      },
      {
        q: 'Weights are 5, 2, 1 and a method scores 4, 3, 5 on those traits. What is its weighted total?',
        o: ['12', '24', '31', '60'],
        a: 2,
        why: '5×4 + 2×3 + 1×5 = 20 + 6 + 5 = 31.'
      },
      {
        q: 'The top two methods score 56 and 52 out of 70. What should you do?',
        o: [
          'Pick the 56 — the numbers have decided',
          'Treat it as a close call: discuss it, test the weights, and consider a hybrid',
          'Throw the matrix away',
          'Add more traits until one method clearly wins'
        ],
        a: 1,
        why: 'A gap of about 6% is within the noise of the weights and scores. Use it as a reason to talk, check sensitivity and perhaps combine the strengths of both.'
      },
      {
        q: 'Which project most suits a plan-driven (Waterfall or V-Model) approach?',
        o: [
          'A new consumer app whose features depend on user feedback',
          'An internal tool where the users sit next to the team',
          'A regulatory system with stable rules, a fixed legal deadline and strict audit',
          'A support team handling unpredictable tickets every day'
        ],
        a: 2,
        why: 'Stable requirements, a fixed date and heavy documentation needs favour planning up front. The app suits Scrum; the ticket stream suits Kanban.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> FitTrack (fictional) wants a new booking app for its gyms. The design will change after the first members try it, the marketing team wants a first version in 3 months, the client’s product manager can join every week, and there is little regulation. Build a quick weighted matrix (3–5 traits) for Waterfall, Scrum and Kanban, and recommend one.',
      hint: 'Weight the traits 1–5 for FitTrack, score each method 1–5 on each trait, multiply and add. Then sense-check: is the gap big? What about the team and the contract?',
      solution: [
        '# Model answer',
        'Traits (weight): change 5 · early release 4 · customer time 4 · audit 1',
        '',
        'Scores        change  release  customer  audit   total',
        'Waterfall       1        1        2        5     5+4+8+5    = 22',
        'Scrum           5        4        5        2     25+16+20+2 = 63',
        'Kanban          4        5        3        2     20+20+12+2 = 54',
        '',
        'Recommendation: Scrum, 2-week sprints, first release after ~6 sprints.',
        'Gap to Kanban is 9 of 70 (13%) — clear enough, but check:',
        '- Has the team done Scrum? If not, budget training and a coach.',
        '- Contract: price per sprint, not one fixed price for all features.',
        'Revisit after the first release.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'contracts-agile': {
    quiz: [
      {
        q: 'In an agile project, which corners of the iron triangle are usually <b>fixed</b>?',
        o: ['Scope only', 'Time and cost', 'Scope and time', 'None of them'],
        a: 1,
        why: 'A fixed team works in fixed-length sprints, so time and cost are fixed; scope flexes, with the most valuable items done first.'
      },
      {
        q: 'Why do fixed-price quotes often include a <b>risk buffer</b>?',
        o: [
          'Because the law requires it',
          'Because the vendor carries the risk if the work takes longer than estimated',
          'To pay for the client’s testers',
          'Because agile teams are more expensive'
        ],
        a: 1,
        why: 'Under fixed price (請負 ukeoi) the vendor must deliver the agreed result for the agreed price, so they price in the uncertainty.'
      },
      {
        q: 'What is a <b>swap clause</b>?',
        o: [
          'The client can swap vendors at any time',
          'A new requirement can enter if an item of the same size and lower priority leaves, at no extra cost',
          'Developers can swap teams each sprint',
          'The price swaps from fixed to hourly after a deadline'
        ],
        a: 1,
        why: 'It lets scope change without a new price or date, as long as the total size stays the same.'
      },
      {
        q: 'Which statement about <b>準委任 (jun-inin)</b> is correct?',
        o: [
          'The vendor must deliver a finished system or pay a penalty',
          'It pays for professional work done with due care; the vendor does not promise a finished result',
          'It is only used for hardware purchases',
          'It is the same as a fixed-price contract'
        ],
        a: 1,
        why: '準委任 (quasi-mandate) pays for work done carefully, not for a guaranteed result — which suits iterative work where the client steers. 請負 is the contract for a finished result.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client asks your company to build a new customer portal. They have a rough list of 25 features, want a launch in 6 months, and insist on a fixed price. You expect many features to change after the first user tests. Propose a contract approach.',
      hint: 'Think about which parts are uncertain, who carries which risk, and how change will be handled. You can split the work into stages.',
      solution: [
        '# Model answer',
        '1. Stage 1 — discovery, 4 weeks, 準委任 (time & materials):',
        '   prioritise the 25 features, test prototypes, estimate in points.',
        '2. Stage 2 — build, priced per 2-week sprint (fixed price per sprint),',
        '   with a cap on the total and a launch date fixed.',
        '3. Scope by priority: must-haves first; a swap clause lets new',
        '   features in if equal-size lower-priority ones come out.',
        '4. Either side may stop after any sprint with short notice.',
        '5. Product owner from the client joins every sprint review.',
        '6. If the client still needs one fixed price: fix only the',
        '   must-haves, and price every other change by change request.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'japanese-si': {
    quiz: [
      {
        q: 'Which phase defines the screens, reports and interfaces that users will see?',
        o: ['要件定義 youken teigi', '基本設計 kihon sekkei', '詳細設計 shousai sekkei', '製造 seizou'],
        a: 1,
        why: '基本設計 (also called 外部設計, external design) describes the system as users see it. 詳細設計 then designs the inside of the programs.'
      },
      {
        q: 'In the three-level V of this lesson, which test level checks the work of <b>基本設計</b>?',
        o: ['単体テスト (unit test)', '結合テスト (integration test)', '総合テスト (system test)', '受入テスト (acceptance test)'],
        a: 1,
        why: 'Unit tests mirror 詳細設計, integration tests mirror 基本設計, and system tests mirror 要件定義. The client’s acceptance test checks the business need. (Companies that add a separate プログラム設計 level shift each pair down by one.)'
      },
      {
        q: 'What is <b>検収 (kenshuu)</b>?',
        o: [
          'The first meeting with a new client',
          'A code-review tool',
          'The client’s formal acceptance of the delivered system, which often triggers payment',
          'A unit test standard'
        ],
        a: 2,
        why: 'After 受入テスト the client signs off the delivery (often with a 検収書). Under a 請負 contract, payment usually follows 検収.'
      },
      {
        q: 'A module of 10 KLOC had 600 test cases and found 3 bugs. The baseline is 40–80 tests/KLOC and 1.5–3.5 bugs/KLOC. What do you conclude?',
        o: [
          'Perfect quality — release it',
          'Test density is fine (60) but bug density is low (0.3) — check whether the tests are strong enough',
          'Test density is too low',
          'Both numbers are inside the baseline'
        ],
        a: 1,
        why: '600 ÷ 10 = 60 tests/KLOC (inside the range); 3 ÷ 10 = 0.3 bugs/KLOC (below it). Too few bugs is a warning sign: the tests may be weak, so investigate before celebrating.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join an SI project at Sakura Systems as a developer from overseas. In your first week you hear: “基本設計のレビューが終わったので、来週から詳細設計です。結合テストの品質分析は課長に報告します。” Explain to a new teammate, in plain English, what phase the project is in and what will happen next.',
      hint: 'Translate each term, place it on the V, and say what documents and reviews come with it.',
      solution: [
        '# Model answer',
        '“The review of the basic design (基本設計, the screens and interfaces',
        'the client approved) is finished, so next week we start detailed',
        'design (詳細設計) — designing the programs inside.',
        'Then we code (製造) and run unit tests (単体テスト) against that',
        'detailed design.',
        'Later, after integration testing (結合テスト), we write a quality',
        'analysis (品質分析): test cases and bugs per KLOC compared with',
        'the baseline — and report it to the section manager (課長).',
        'Every design document gets a review (レビュー) with recorded',
        'findings before the next phase.”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'waterfall-to-agile': {
    quiz: [
      {
        q: 'What is the best first step when moving a team from waterfall to agile?',
        o: [
          'Buy an agile tool for everyone',
          'Switch every team to Scrum on the same day',
          'Agree the problem and a measurable goal with business and IT',
          'Cancel all documentation'
        ],
        a: 2,
        why: 'Start with why: agree what hurts (e.g. 180-day lead time) and a goal. The method is then chosen and judged against that goal.'
      },
      {
        q: 'Velocity drops in the pilot’s second sprint. What is the most likely explanation?',
        o: [
          'Agile does not work for this team',
          'A normal dip while people learn new habits',
          'The developers are not working hard',
          'Story points were calculated wrongly'
        ],
        a: 1,
        why: 'An early dip (a J-curve) is common. Look for causes in the retrospective and judge after several sprints.'
      },
      {
        q: 'Stories pile up in the “test” column at the end of each sprint. Which change helps most?',
        o: [
          'Add a separate test sprint after every two sprints',
          'Make the Definition of Done include testing, and test during the sprint',
          'Remove the test column from the board',
          'Make sprints longer'
        ],
        a: 1,
        why: 'Testing at the end of each sprint is a mini waterfall. A Definition of Done that includes testing, plus testers working with developers, keeps work flowing.'
      },
      {
        q: 'Which set of measures is most useful to show the change worked?',
        o: [
          'Number of meetings and lines of code',
          'Lead time for changes, deployment frequency and change failure rate',
          'Velocity compared between teams',
          'Hours worked per person'
        ],
        a: 1,
        why: 'These DORA-style measures show speed and stability for users. Velocity is a planning tool for one team, not a productivity score to compare teams.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your department (four teams, all waterfall, releases twice a year) wants to “become agile”. Your manager asks you for a one-page plan for the first six months.',
      hint: 'Why, who first, how to train, what to keep, what to measure, and when to spread.',
      solution: [
        '# Model answer · six-month plan',
        'Month 0 — Why: workshop with business + IT. Measure today:',
        '  lead time, releases per year, hotfix rate. Goal: changes',
        '  reach users within a month.',
        'Month 1 — Pilot: one willing team; a real product owner from',
        '  the business; a trained Scrum Master; 2 days of training',
        '  for the whole team, manager included.',
        'Months 1–3 — Sprints: 2 weeks. Expect a dip. Retro every sprint;',
        '  Definition of Done includes testing.',
        'Keep: architecture notes, security sign-off, client acceptance',
        '  (now per release). Change: contract to per-sprint (準委任).',
        'Month 4 — Review the numbers with management.',
        'Month 6 — Spread to 1–2 teams, coached by the pilot.',
        '  A team with interrupt-driven work may choose Kanban instead.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
