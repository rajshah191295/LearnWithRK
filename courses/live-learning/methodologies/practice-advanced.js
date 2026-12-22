/* Software Development Methodologies — "Check yourself" quizzes and "What would you do?" tasks for the advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lean': {
    quiz: [
      { q: 'In Lean, who defines <b>value</b>?', o: ['The project manager', 'The customer', 'The most senior developer', 'The tools vendor'], a: 1,
        why: 'Value is what the customer would pay for. Everything that does not add it is waste (muda), even if it keeps people busy.' },
      { q: 'Which software waste matches the factory waste <b>inventory</b>?', o: ['Task switching', 'Defects', 'Partially done work', 'Extra features'], a: 2,
        why: 'Code, designs or specs that are started but not delivered sit like stock in a warehouse: they cost money and hide problems.' },
      { q: 'A request takes 30 days from idea to release. People actively worked on it for 6 days. What is the <b>flow efficiency</b>?', o: ['6%', '20%', '24%', '80%'], a: 1,
        why: 'Flow efficiency = work time ÷ lead time = 6 ÷ 30 = 20%. The other 24 days were waiting.' },
      { q: 'Your value-stream map shows a 9-day wait for the monthly release window. What is the <b>Lean</b> first move?', o: ['Ask developers to code faster', 'Shrink that wait, e.g. automate deploys so you can release any day', 'Add a second approval step', 'Hire more testers for the test step'], a: 1,
        why: 'Attack the biggest wait first. Making already-short work steps faster barely changes the lead time.' }
    ],
    tryit: {
      task: '<b>Map it.</b> Pick one small feature your team (or a practice project) delivered recently. List its steps from idea to customer. For each step write the work time and the wait time before it, then calculate lead time and flow efficiency. Which wait would you attack first, and how?',
      hint: 'Wait time = days the item sat in a queue (backlog, review, test environment, release approval). Work time = days someone was actively on it. Flow efficiency = work ÷ (work + wait).',
      solution: [
        'Feature: “export orders to CSV”',
        'Backlog     wait 10 d · analyse 1 d',
        'Code review wait 3 d  · build   3 d',
        'Test env    wait 4 d  · test    1 d',
        'Release     wait 7 d  · deploy  0.5 d',
        'Work 5.5 d, waiting 24 d, lead time 29.5 d',
        'Flow efficiency = 5.5 ÷ 29.5 ≈ 19%',
        'Attack first: the backlog queue (10 d) —',
        '  limit work in progress and refine smaller items.',
        'Next: release window (7 d) → automated deploys.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'scaling-agile': {
    quiz: [
      { q: 'How many communication paths are there between <b>6 teams</b> (one per pair)?', o: ['6', '12', '15', '36'], a: 2,
        why: 'n × (n − 1) ÷ 2 = 6 × 5 ÷ 2 = 15. The number grows much faster than the number of teams.' },
      { q: 'What is a <b>feature team</b>?', o: ['A team that owns one technical layer, such as the database', 'A cross-functional team that delivers customer features end to end', 'A team of only product owners', 'A temporary team for bug fixing'], a: 1,
        why: 'Feature teams have all the skills they need (UI, API, data, test), so a feature does not wait in handoffs between layer teams.' },
      { q: 'In <b>LeSS</b>, how many product backlogs are there for one product with several teams?', o: ['One per team', 'One per sprint', 'One for the whole product', 'None — teams pick their own work'], a: 2,
        why: 'LeSS uses one Product Owner and one product backlog, so there is a single priority order across all teams.' },
      { q: 'On the program board, Team A plans a feature in Sprint 2 that needs Team B’s work planned for Sprint 3. What should happen?', o: ['Nothing — sort it out in Sprint 3', 'Fix it in planning: move B’s work earlier, re-order A’s work, or remove the dependency', 'Ask Team A to work overtime', 'Cancel the feature'], a: 1,
        why: 'Joint planning exists to find these clashes early. Better still is to remove the dependency, for example by letting one team own the feature end to end.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura Systems has 5 component teams (Web UI, Mobile UI, API, Database, QA). Every feature needs at least 3 teams, and sprint reviews show “team progress” but rarely a working feature. The CTO asks you whether to adopt a big scaling framework. Write your advice in 5–7 lines.',
      hint: 'Think: reduce dependencies before coordinating them. Feature teams? One backlog? Shared cadence? What is the smallest change to try first?',
      solution: [
        'First reduce dependencies, then decide on a framework.',
        '1. Re-form into 3–4 cross-functional feature teams',
        '   (UI + API + DB + test skills in each team).',
        '2. One Product Owner, one product backlog, one priority order.',
        '3. Align sprint dates; plan the next 2–3 sprints together',
        '   with a simple board showing remaining dependencies.',
        '4. One joint review where the working product is demoed.',
        'Re-check after 2–3 months: if coordination is still hard,',
        'pick a light framework (e.g. LeSS) for the gaps that remain.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'hybrid': {
    quiz: [
      { q: 'What does <b>Water-Scrum-Fall</b> describe?', o: ['A waterfall project with daily stand-ups added', 'Upfront planning, sprints in the middle, then a long test-and-release phase', 'Scrum with two-week sprints', 'A Kanban board with waterfall columns'], a: 1,
        why: 'The development team works in sprints, but planning before and release after stay big and sequential.' },
      { q: 'What is the <b>main risk</b> of Water-Scrum-Fall?', o: ['Too many releases', 'Users give feedback only at the end, when change is expensive', 'Too little documentation', 'Sprints are too short'], a: 1,
        why: 'If nothing reaches real users until the end, the team learns too late whether it built the right thing.' },
      { q: 'In a good hybrid, what should a <b>stage gate</b> check?', o: ['That every document template is filled in', 'Evidence of outcomes, such as pilot results and open defects', 'How many hours each person worked', 'Whether the team used the right tool'], a: 1,
        why: 'Gates give management control. Checking outcomes keeps that control without forcing big documents up front.' },
      { q: 'Which part of a project best suits a <b>plan-driven</b> approach?', o: ['New mobile screens for a pilot group', 'Ordering custom hardware with a 12-week delivery time', 'A/B tests on a landing page', 'Trying three UI layouts'], a: 1,
        why: 'Hardware is costly to change and has fixed lead times, so it pays to plan it upfront. The other options are cheap to change and uncertain — good for iteration.' }
    ],
    tryit: {
      task: '<b>Fix the plan.</b> A ShopCo project plan has: 3 months of requirements and design, 4 months of sprints, then 3 months of system test, UAT and release. The sponsor wants to keep budget control. Redesign it as a hybrid in 5–7 lines: when do real users first see something, and what do the gates check?',
      hint: 'Shorten the upfront part, release to pilot users early and often, move testing into each sprint, and make gates look at evidence.',
      solution: [
        'Weeks 1–3: inception — vision, risks, budget range, first backlog.',
        'Gate 1: go / no-go on vision and budget range.',
        'Then 2-week sprints with testing inside each sprint.',
        'Pilot release to ~200 users every 2 sprints (first at ~week 7).',
        'Gate 2 (each quarter): pilot usage, defects, spend vs value',
        '  → continue, change scope, or stop.',
        'Keep plan-driven only where needed: payment provider',
        '  contract, data migration cut-over date.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'devops-cd': {
    quiz: [
      { q: 'What is <b>DevOps</b> mainly about?', o: ['A tool for building containers', 'Development and operations sharing one goal and responsibility', 'A job title for people who write scripts', 'Releasing only once a year'], a: 1,
        why: 'DevOps is a way of working: one team builds and runs the software, supported by automation and measurement (CALMS).' },
      { q: 'Continuous <b>Delivery</b> vs Continuous <b>Deployment</b>?', o: ['They are the same', 'Delivery keeps every change releasable and a person decides when; Deployment releases every passing change automatically', 'Delivery is for mobile, Deployment for web', 'Deployment skips tests'], a: 1,
        why: 'Both rely on one automated pipeline. The difference is only the last step: a human decision or none.' },
      { q: 'Which of these is <b>not</b> one of the DORA four keys?', o: ['Deployment frequency', 'Lines of code per developer', 'Change failure rate', 'Lead time for changes'], a: 1,
        why: 'The four keys are deployment frequency, lead time for changes, change failure rate and time to restore. Lines of code measures activity, not delivery.' },
      { q: 'A team deploys 40 times in a quarter and 2 deploys cause an incident. What is the <b>change failure rate</b>?', o: ['2%', '5%', '20%', '40%'], a: 1,
        why: '2 ÷ 40 = 5%. It is the share of deployments that cause a failure in production.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team releases once a month on a Friday night. Releases often break and take hours to fix, so management wants to release <b>less</b> often. Write a short counter-proposal (5–7 lines) using small batches, a pipeline and the DORA four keys.',
      hint: 'Fewer releases means bigger batches and more risk per release. What would you automate first, and which numbers would you track to prove it works?',
      solution: [
        'Problem: big monthly batches → many changes per release,',
        '  hard to find which one broke, slow to roll back.',
        'Proposal:',
        '1. One automated pipeline: build, tests, staging smoke test.',
        '2. Red pipeline = stop and fix first.',
        '3. Release weekly, then daily, in small batches (feature flags).',
        '4. Track the four keys monthly: deploy frequency, lead time,',
        '   change failure rate, time to restore.',
        'Success = failure rate and restore time go down as frequency rises.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
