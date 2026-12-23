/* Product Management track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'prioritisation': {
    quiz: [
      {
        q: 'An idea reaches 1,000 clients a quarter, has impact 2, confidence 50% and effort 2 person-months. What is its <b>RICE</b> score?',
        o: ['500', '1,000', '2,000', '4,000'],
        a: 0,
        why: '1,000 × 2 × 0.5 ÷ 2 = 500.'
      },
      {
        q: 'What does the <b>confidence</b> factor in RICE do?',
        o: [
          'Rewards ideas the PM likes',
          'Lowers the score of ideas backed by guesses rather than evidence',
          'Measures how confident engineers are in the estimate',
          'Doubles the score of urgent ideas'
        ],
        a: 1,
        why: 'Confidence discounts estimates without evidence. A cheap test can raise it — and move the idea up honestly.'
      },
      {
        q: 'In the <b>Kano model</b>, clients don’t praise reminder texts, but are angry when they are missing. What type is that?',
        o: ['Attractive', 'Performance', 'Must-be', 'Indifferent'],
        a: 2,
        why: 'Must-be features only prevent dissatisfaction; having them feels normal.'
      },
      {
        q: 'A loud customer’s request scores low and Kano shows most owners are indifferent. What is the best next step?',
        o: [
          'Build it anyway to keep them happy',
          'Ignore the request and say nothing',
          'Put it on a published “not now” list, tell the customer why, and keep it under review',
          'Delete it from the backlog'
        ],
        a: 2,
        why: 'Saying “not now” openly, with reasons, keeps trust and lets new evidence change the decision later.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Score these three ideas with RICE and decide the order. A: reach 600, impact 3, confidence 80%, effort 3. B: reach 3,000, impact 1, confidence 50%, effort 1. C: reach 1,500, impact 2, confidence 100%, effort 5. Then name one idea whose confidence you would test first, and why.',
      hint: 'RICE = R × I × C ÷ E. Look for a score that depends on a low confidence value.',
      solution: '# Model answer\nA: 600 × 3 × 0.8 ÷ 3 = 480\nB: 3,000 × 1 × 0.5 ÷ 1 = 1,500\nC: 1,500 × 2 × 1.0 ÷ 5 = 600\nOrder: B (1,500) → C (600) → A (480)\nTest first: B — it leads on a 50% guess.\nA cheap test (fake door, 5 calls) confirms\nor drops it before a month of work.',
      lang: 'notes'
    }
  },

  'outcome-roadmaps': {
    quiz: [
      {
        q: 'What goes in the <b>Now</b> column of an outcome roadmap?',
        o: [
          'Every feature promised to sales',
          'The outcome being worked on, with the solutions in test or in build',
          'Ideas for next year',
          'Bugs only'
        ],
        a: 1,
        why: 'Now holds the current outcome and the work toward it. Next and Later hold problems and bets with less detail.'
      },
      {
        q: 'Why do date-based feature roadmaps often break?',
        o: [
          'Engineers work too slowly',
          'Dates are promised before the solution is known, and “done” means shipped rather than worked',
          'Customers don’t read them',
          'They have too few features'
        ],
        a: 1,
        why: 'Committing to a solution and a date before discovery turns guesses into promises — and measures output, not outcome.'
      },
      {
        q: 'Sales needs dates. What is the healthy answer?',
        o: [
          'Never give any dates',
          'Give dates for everything to keep them happy',
          'Give dates for work in delivery, in a separate release plan; give horizons for the rest',
          'Let sales pick the dates'
        ],
        a: 2,
        why: 'Once work is in delivery, the team can estimate it well. Work still in discovery gets a horizon until it is committed.'
      },
      {
        q: 'The goal is no-shows from 20% to 10%; they are now 16%. How far along is the team?',
        o: ['16%', '40%', '60%', '80%'],
        a: 1,
        why: '(20 − 16) ÷ (20 − 10) = 4 ÷ 10 = 40% of the way.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Turn this feature roadmap into Now / Next / Later: “Q1 dark mode, Q1 SMS reminders, Q2 deposits, Q2 staff app, Q3 multi-site support, Q4 analytics dashboard.” Your company goal this year is fewer no-shows and faster onboarding. Write one card per column with an outcome or problem, and say where each feature goes (or if it drops).',
      hint: 'Start from the outcomes, not the features. Features become candidate solutions under a problem — or move to “not now”.',
      solution: '# Model answer\nNOW — Outcome: no-shows 18% → 12%\n  solutions: SMS reminders (building),\n  deposits (to test: do clinics want them?)\nNEXT — Problem: new clinics take 5 days to\n  their first booking (target 2)\n  ideas: staff app logins, guided import\nLATER — Bet: win clinics with 3+ sites\n  (multi-site support lives here)\nNot now: dark mode, analytics dashboard\n  → no link to this year’s outcomes; revisit\nDates only for SMS reminders (in delivery).',
      lang: 'notes'
    }
  },

  'prd-writing': {
    quiz: [
      {
        q: 'What should a PRD start with?',
        o: ['Screen mock-ups', 'The database design', 'The problem and the evidence for it', 'The release date'],
        a: 2,
        why: 'The problem and evidence tell everyone why the work matters; designs and technical details come after, often as links.'
      },
      {
        q: 'What is a <b>guardrail metric</b>?',
        o: [
          'The main metric you want to improve',
          'A metric that must not get worse while you improve the main one',
          'A limit on how many requirements you can write',
          'A security setting'
        ],
        a: 1,
        why: 'For example: cut no-shows (primary) without raising text opt-outs or support calls (guardrails).'
      },
      {
        q: 'Which requirement is <b>testable</b>?',
        o: ['The page should be fast', 'Rescheduling should feel easy', 'The link shows only slots that are free right now', 'Users should love it'],
        a: 2,
        why: 'You can check it directly: book a slot elsewhere and confirm it disappears. The others need a measurable definition first.'
      },
      {
        q: 'Why write a <b>non-goals</b> section?',
        o: [
          'To make the document longer',
          'To list features the team will never build',
          'To say what is out of scope this time, which stops scope creep and misunderstandings',
          'To blame other teams'
        ],
        a: 2,
        why: 'Non-goals make the boundary explicit, so reviewers and stakeholders don’t assume things are included.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a one-page PRD outline for a SlotWise feature: “Waitlist auto-fill — when a booking is cancelled, offer the slot to clients on the clinic’s waitlist.” Include problem and evidence, a primary metric and one guardrail, two non-goals, three requirements with priorities, one open question with an owner, and a launch plan.',
      hint: 'Use the six sections. Keep each to two or three lines. Make every requirement checkable.',
      solution: '# PRD · Waitlist auto-fill\n(v1 draft · owner: Noor)\n1. Problem: cancelled slots stay empty;\n   4 of 6 owners phone a paper waitlist\n2. Metric: refilled slots 20% → 50%\n   in 8 weeks\n   Guardrail: waitlist opt-outs under 3%\n3. Non-goals: payments; booking a client\n   without their consent\n4. Requirements\n   R1 must: text the slot to the first 3\n   R2 must: first to accept gets it\n   R3 should: clinic can pause auto-fill\n5. Open question: how long to hold an\n   offer? owner Lena, by Friday\n6. Launch: 5 pilots → 25% → all;\n   check at week 4',
      lang: 'notes'
    }
  }
});
