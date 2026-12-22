/* Decision Making track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'decision-journal': {
    quiz: [
      {
        q: 'When should you write a decision journal entry?',
        o: [
          'After the outcome is known, so you can explain it',
          'Before the outcome is known, while you are deciding',
          'Only when a decision goes badly',
          'At the end of the year, for all decisions at once'
        ],
        a: 1,
        why: 'Written before the result, the entry records what you really knew and expected. Written after, it mostly records hindsight.'
      },
      {
        q: 'A well-reasoned launch fails because a supplier suddenly went bankrupt. How should you judge the <b>decision</b>?',
        o: [
          'A bad decision — it failed',
          'A good decision with a bad outcome (bad luck), if the risk was not reasonably foreseeable',
          'Impossible to judge at all',
          'A good decision only if the next launch succeeds'
        ],
        a: 1,
        why: 'Judge the decision by the information and reasoning available at the time. Judging only by results is called “resulting”.'
      },
      {
        q: 'Of the 20 things you called “90% likely” last year, 12 happened. What does that suggest?',
        o: [
          'You are well calibrated',
          'You are underconfident',
          'You are overconfident: 12 of 20 is 60%, far below 90%',
          'Nothing — 20 forecasts tell you nothing'
        ],
        a: 2,
        why: 'Calibrated 90% calls should come true about 18 times in 20. Twelve means your 90% really behaves like 60%.'
      },
      {
        q: 'Forecast 0.8, and the event did <b>not</b> happen. What is the Brier score for that one forecast?',
        o: ['0.04', '0.2', '0.64', '0.8'],
        a: 2,
        why: 'Brier = (forecast − outcome)² = (0.8 − 0)² = 0.64. Lower is better; a confident miss is punished hard.'
      }
    ],
    tryit: {
      task: '<b>Try it:</b> pick one real decision you face this month (a purchase, a hire, a project choice). Write a decision journal entry for it, with all six fields, in under 10 minutes.',
      hint: 'Decision, options, what you expect and why, confidence as a number, your current state, and a review date. Make the expectation checkable.',
      solution: [
        '# Model answer',
        'Decision: move the team stand-up from 9:30 to 10:00',
        '  (decided 4 Mar)',
        'Options: keep 9:30 · 10:00 · async written updates',
        'Expect: fewer late joins (now ~3 per week → 0–1),',
        '  because two people do the school run',
        'Confidence: 75% that late joins drop to 1 or fewer',
        'State: calm, but I asked only 3 of 7 people',
        'Review on: 4 Apr — count late joins in the last 2 weeks',
        '',
        '# At review',
        'Note the result, then ask: was the reasoning sound?',
        'Was my 75% about right?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'metric-traps': {
    quiz: [
      {
        q: 'Which statement best describes <b>Goodhart’s law</b>?',
        o: [
          'More data always leads to better decisions',
          'When a measure becomes a target, people optimise the number and it stops reflecting the goal',
          'Averages are always misleading',
          'Only measure what is easy to count'
        ],
        a: 1,
        why: 'Once a number is rewarded, behaviour shifts to move the number — often at the cost of what it was meant to show.'
      },
      {
        q: 'A sales team is rewarded for “number of deals closed”. Which <b>counter-metric</b> best guards against gaming?',
        o: [
          'Number of calls made',
          'Average deal size and customer churn after 6 months',
          'Number of meetings booked',
          'Hours worked'
        ],
        a: 1,
        why: 'Tiny or bad-fit deals would inflate the count. Deal size and churn reveal that, so gaming one number shows up in another.'
      },
      {
        q: 'A book studies 10 famous founders and finds they all took big risks. What is the main problem?',
        o: [
          'The sample is too old',
          'Survivorship bias: many founders who took big risks failed and are not in the book',
          'Founders exaggerate',
          'Ten is an unlucky number'
        ],
        a: 1,
        why: 'You need the failures too. If failed founders took the same risks, risk-taking does not explain success.'
      },
      {
        q: 'Variant B beats A for both new and returning users, but loses in the total. What is the most likely cause?',
        o: [
          'A bug in the totals',
          'Simpson’s paradox: B received a different mix of users',
          'B is truly worse',
          'Returning users do not matter'
        ],
        a: 1,
        why: 'If B got many more of the low-converting group, its total falls even though it wins in each group. Balance the mix or compare by segment.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your manager wants to reward the engineering team for “number of pull requests merged per week”. Write a short reply: the risk, and a better set of metrics.',
      hint: 'Ask how the number could be gamed (Goodhart), then pair it with quality and outcome metrics. Start from the decision or goal.',
      solution: [
        '# Model answer',
        'Goal: ship useful, reliable changes to customers.',
        '',
        'Risk (Goodhart): people may split work into tiny PRs,',
        'skip tests or avoid hard tasks to raise the count.',
        '',
        'Suggested set (track together, not one alone):',
        '- Speed: lead time from start to release',
        '- Quality: change failure rate / bugs reopened',
        '- Outcome: customer-facing goals met (e.g. feature adoption)',
        '',
        'Use them for team learning, not individual bonuses.',
        'Review a sample of work each month — numbers miss context.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'strategic-call': {
    quiz: [
      {
        q: 'Why include “do nothing” as an option?',
        o: [
          'It is usually the best choice',
          'It gives a baseline: each real option must beat the current path',
          'To make the matrix longer',
          'Because leaders prefer to wait'
        ],
        a: 1,
        why: 'Doing nothing is a real choice with its own costs and benefits. Comparing against it stops you choosing “something” just to act.'
      },
      {
        q: 'When should the team agree the criteria <b>weights</b>?',
        o: [
          'After scoring, to see which option wins',
          'Before scoring any option',
          'Only if the scores are close',
          'Never — weights add bias'
        ],
        a: 1,
        why: 'Weights set after seeing the scores tend to be tuned towards a favourite option.'
      },
      {
        q: 'Option B: 60% chance of +$900k, 40% chance of −$300k. What is its expected value?',
        o: ['+$600k', '+$420k', '+$540k', '+$300k'],
        a: 1,
        why: '0.6 × 900 − 0.4 × 300 = 540 − 120 = +$420k. Then check you can survive the −$300k case.'
      },
      {
        q: 'Your preferred option was not chosen after an open discussion. What does “disagree and commit” ask of you?',
        o: [
          'Keep arguing until the decision changes',
          'Support the decision fully, while the agreed review points stay in place',
          'Quietly work on your own option instead',
          'Leave the project'
        ],
        a: 1,
        why: 'Dissent belongs before the decision. After it, everyone commits — and kill criteria give a fair route to revisit if the data turns.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team must choose between building an in-house reporting tool, buying a ready-made one, or keeping spreadsheets. Sketch the 9-step process in short notes: frame, options, criteria, score, odds, pre-mortem, door, decide, journal.',
      hint: 'Keep each step to one or two lines. Weights add up to 100. For the door step, ask how you could make the choice reversible (trial, short contract).',
      solution: [
        '# Model answer',
        '1. Frame: “How do we get weekly reports with less effort?”',
        '   Decider: ops lead · by end of quarter · budget $30k',
        '2. Options: build · buy · keep spreadsheets (baseline)',
        '3. Criteria: time saved 40 · cost 25 · fit 20 · speed 15',
        '4. Score 1–5 → buy 3.9 · build 3.1 · spreadsheets 2.6',
        '5. Odds: buy 70% saves 10 h/week; 30% poor fit',
        '6. Pre-mortem: “It failed” → data import breaks,',
        '   nobody trained → test import, plan training',
        '7. Door: 3-month trial, monthly contract = two-way',
        '   Kill if import fails twice or < 5 h/week saved',
        '8. Decide + memo: what, why, kill criteria;',
        '   builders’ concerns logged, then commit',
        '9. Journal: 70% confident · review after the trial'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
