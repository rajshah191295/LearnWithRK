/* Project Management track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'critical-path': {
    quiz: [
      {
        q: 'Testing depends on Backend (EF 25), Frontend (EF 22) and Content (EF 11). What is Testing’s early start?',
        o: ['11', '22', '25', '58'],
        a: 2,
        why: 'In the forward pass a task starts when ALL its predecessors are done: the latest early finish, max(25, 22, 11) = 25.'
      },
      {
        q: 'Content has ES 5 and LS 19. What is its float?',
        o: ['14 days', '5 days', '19 days', '0 days'],
        a: 0,
        why: 'Float = LS − ES = 19 − 5 = 14. Content can slip 14 days before it delays the project.'
      },
      {
        q: 'The critical path is 34 days. Content (float 14) slips 5 days and Backend (float 0) slips 2. When does the project end?',
        o: ['Day 34', 'Day 39', 'Day 41', 'Day 36'],
        a: 3,
        why: 'Content’s slip is absorbed by its float. Backend is critical, so its 2 days move the end to day 36.'
      },
      {
        q: 'You crash Backend from 12 to 9 days and the project goes from 34 to 31 days. Why not crash it to 6 days for 28?',
        o: [
          'Crashing only works once',
          'Frontend becomes critical at 31: shortening Backend further saves nothing',
          'Backend would then have negative float',
          'The critical path cannot change'
        ],
        a: 1,
        why: 'At 9 days, A→B→D→F→G is also 31 days. Two critical paths: to go faster you must shorten both (or a task they share).'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> A small event project: A Book venue 3d; B Invite guests 4d (after A); C Order catering 2d (after A); D Print badges 1d (after B); E Run event 1d (after C and D). Do the forward and backward pass, give every float and the critical path.',
      hint: 'Forward: ES = latest EF before it. Backward from the end: LF = earliest LS after it. Float = LS − ES.',
      solution: 'Forward: A 0–3 · B 3–7 · C 3–5 · D 7–8 · E 8–9 → end day 9\nBackward: E 8–9 · D 7–8 · B 3–7 · C LF 8, LS 6 · A 0–3\nFloat: A 0, B 0, D 0, E 0, C = 6 − 3 = 3\nCritical path: A → B → D → E = 3 + 4 + 1 + 1 = 9 days\nCatering can slip 3 days; invitations cannot slip at all.',
      lang: 'notes'
    }
  },
  'risk-register': {
    quiz: [
      {
        q: 'The test server went down this morning. Is this a risk or an issue?',
        o: [
          'A risk, scored 5 × 5',
          'An issue: it has already happened, so fix it now',
          'An opportunity',
          'Neither; ignore it'
        ],
        a: 1,
        why: 'Risks are uncertain future events. Something that has happened is an issue: log it and act on it now.'
      },
      {
        q: 'A risk has probability 4 and impact 4. With the bands 15+ red, 8–14 amber, 7 or less green, what is it?',
        o: ['8, amber', '16, amber', '16, red', '4, green'],
        a: 2,
        why: '4 × 4 = 16, which is 15 or more: red. Act on it first.'
      },
      {
        q: 'The clinic decides not to store any health notes on the website, so the privacy risk cannot happen. Which response is that?',
        o: ['Avoid', 'Transfer', 'Mitigate', 'Accept'],
        a: 0,
        why: 'Avoiding changes the plan so the risk is gone. Transferring moves the cost to someone else; mitigating only lowers P or I.'
      },
      {
        q: 'Three accepted risks: 30% × $8k, 40% × $6k and 30% × $5k. What reserve does expected value suggest?',
        o: ['$19k', '$3k', '$8k', '$6.3k'],
        a: 3,
        why: '$2.4k + $2.4k + $1.5k = $6.3k. Expected value sizes the reserve; it will not cover the worst case of every risk at once.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kenji runs a 3-month project to move Harbor Tools’ customer database to the cloud. Write a short risk register: 4 risks (cause → risk → effect), each with P, I, score, response type, owner and a trigger. Include one opportunity.',
      hint: 'Think about people, data, suppliers, and the go-live weekend. Use all four threat responses if you can. What would make a risk start to happen (the trigger)?',
      solution: 'R1 Because only one DBA knows the old schema, she may be\n   unavailable at cut-over → delay. P3 I4 = 12 · Mitigate:\n   pair + runbook · Owner: Kenji · Trigger: leave request\nR2 Old data has duplicates → reports wrong after move.\n   P4 I3 = 12 · Mitigate: trial migration in month 1 · Dana\nR3 Cloud region outage on go-live weekend. P1 I5 = 5 ·\n   Transfer: provider SLA + rollback plan · Kenji\nR4 Customers emailed in the wrong language. P2 I2 = 4 ·\n   Accept: fix on report · Mio · Trigger: first complaint\nO1 Cloud backups may replace a paid tool → Exploit:\n   check licence end date in week 2 · Kenji',
      lang: 'notes'
    }
  },
  'stakeholder-plan': {
    quiz: [
      {
        q: 'The finance lead rarely asks about the project but can stop its budget. Where do they go on the grid?',
        o: [
          'Low power, high interest: keep informed',
          'High power, low interest: keep satisfied',
          'Low power, low interest: monitor',
          'Not a stakeholder'
        ],
        a: 1,
        why: 'They have power but little interest. Keep them satisfied with short, relevant updates — no long reports.'
      },
      {
        q: 'The front-desk staff are resistant to the new booking site. What does the lesson suggest first?',
        o: [
          'Ask the sponsor to order them to use it',
          'Leave them out of the plan',
          'Ask what they fear, then involve them (testing, guide, launch help)',
          'Send them a longer report'
        ],
        a: 2,
        why: 'Resistance is often a reasonable fear (here: double work). Involving them turns users into supporters.'
      },
      {
        q: 'Which is a <b>pull</b> communication?',
        o: [
          'A steering meeting',
          'A monthly budget email',
          'A phone call to the sponsor',
          'A status dashboard people open when they need it'
        ],
        a: 3,
        why: 'Pull: information is available and people look it up. Push: you send it. Interactive: two-way, such as meetings.'
      },
      {
        q: 'In month 3, privacy becomes a hot topic and the privacy officer’s interest jumps. What should you do?',
        o: [
          'Move them to “manage closely” and update the communication plan',
          'Nothing: the map was made at kickoff',
          'Remove them from the plan',
          'Wait for the closing report'
        ],
        a: 0,
        why: 'Stakeholders move on the map. Revisit it regularly and change who hears what, and how often.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Priya leads a project to bring in a new expense app at a 200-person firm. List 5 stakeholders, place each on the power × interest grid, note one engagement gap, and write 3 rows of a communication plan (who, what, how, when).',
      hint: 'Who pays, who uses it, who approves, who can stop it? Who will feel extra work? Pick meet / push / pull for each row.',
      solution: 'CFO — high power, high interest → manage closely\nIT security — high power, low interest → keep satisfied\nEmployees — low power, high interest → keep informed\nFinance clerks — users; resistant (fear of re-learning)\nApp vendor — monitor\nGap: finance clerks resistant → supportive:\n  two clerks in the pilot, quick guide, drop-in hours\nPlan:\n  CFO · progress + risks · meet · every 2 weeks\n  Employees · “how to claim” guide · push · 1 week before\n  All · FAQ page · pull · from launch',
      lang: 'notes'
    }
  }
});
