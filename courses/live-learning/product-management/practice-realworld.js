/* Product Management track — "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons (builder B).
 * All products, people, customers and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pd-launch': {
    quiz: [
      {
        q: 'Why is “the code is merged and deployed” not the same as a launch?',
        o: [
          'Because code is never really finished',
          'Customers must know about it, support must be ready, and someone must measure results',
          'Because launches always need a press release',
          'Because deploys happen only at night'
        ],
        a: 1,
        why: 'A launch = shipped + known + supported + measured. Deploying is only the first part.'
      },
      {
        q: 'A feature scores 2 (reach), 3 (strategic value) and 1 (risk). Tiers: ≥7 Tier 1, ≥5 Tier 2, ≥3 Tier 3. Which tier?',
        o: ['Tier 1', 'Tier 2', 'Tier 3', 'No launch needed'],
        a: 1,
        why: '2 + 3 + 1 = 6, which is ≥ 5 but < 7: a medium Tier 2 launch (in-app tip, segment email, blog post).'
      },
      {
        q: 'In the readiness review, support is red: nobody is trained. What is a sensible response?',
        o: [
          'Launch anyway; support will learn from the tickets',
          'Fix it or move the date — e.g. two days later, after a short training',
          'Remove support from the readiness review',
          'Cancel the feature'
        ],
        a: 1,
        why: 'One red item means fix it or move the date. A short delay is cheaper than a wave of confused customers.'
      },
      {
        q: 'On day 7, adoption is ahead of pace but support tickets are above the guardrail. What should happen?',
        o: [
          'Nothing — adoption is what matters',
          'Find the top ticket reason and fix it; keep watching the guardrail',
          'Turn the feature off for everyone at once',
          'Change the guardrail so it passes'
        ],
        a: 1,
        why: 'Guardrails exist to catch problems like this. Here the cause was time zones; a fix shipped on day 9 and tickets fell.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> <b>ShopCo</b> (fictional) is launching “save for later” in the shopping cart. Write a short launch plan: tier (with a score), two success criteria and one guardrail, the readiness owners, the rollout stages, and the day-30 review question.',
      hint: 'Score reach, strategic value and risk. What adoption would make it worth it? What could get worse (checkout conversion, page speed)?',
      solution: [
        '# Launch plan: save for later',
        'Tier: reach 3, strategic 2, risk 1',
        '= 6 → Tier 2 (in-app tip, email)',
        '',
        'Success criteria (30 days):',
        '- 15% of carts use save for later',
        '- 25% of saved items bought later',
        'Guardrail: checkout conversion',
        '  must not drop more than 0.5 pt',
        '',
        'Readiness owners:',
        '- Eng: flag + dashboard (Lee)',
        '- Support: help article (Ana)',
        '- Marketing: tip + email (Joe)',
        '',
        'Rollout: 5% → 25% → 100%,',
        'gate = guardrail OK for 3 days',
        '',
        'Day 30: did it meet the criteria?',
        'Iterate, invest more, or move on?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'pd-request-flood': {
    quiz: [
      {
        q: 'Sales asks for an “Excel export”. What is the best first question?',
        o: [
          '“Which Excel version?”',
          '“What are they trying to do with the export?”',
          '“How many columns do they need?”',
          '“Can they pay extra?”'
        ],
        a: 1,
        why: 'A request is a solution someone imagined. Asking what they are trying to do reveals the problem — here, a weekly status report that takes an hour by hand.'
      },
      {
        q: 'Why weigh requests instead of only counting them?',
        o: [
          'Counting takes too long',
          'A problem asked for by a few high-value accounts that fits the strategy can matter more than a popular one',
          'The most requested feature is always wrong',
          'Weighing lets you ignore support'
        ],
        a: 1,
        why: 'In the case, permissions had only 8 requests but came from 3 accounts worth $6,400 MRR — counting alone would miss it.'
      },
      {
        q: 'Which reply best “closes the loop” for a request you will not build now?',
        o: [
          '“It’s on the list.”',
          'No reply',
          '“Not this year, because we are focusing on X. We will look again in July — here is a workaround.”',
          '“Maybe next sprint.”'
        ],
        a: 2,
        why: 'A clear “not now, because…” with a date to revisit builds more trust than vague promises or silence.'
      },
      {
        q: 'What is the “silent leavers” trap?',
        o: [
          'Users who leave do not send requests, so their problems are missing from the inbox',
          'Engineers who leave the company',
          'Requests that are deleted by mistake',
          'Customers who never log in but keep paying'
        ],
        a: 0,
        why: 'Requests come from people who stayed. Read cancel reasons and exit surveys too — a kind of survivorship bias.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You run <b>FitLog</b> (fictional), a class-booking app for gyms. This month: 12 asks for “Instagram integration”, 6 for “waitlists”, 3 for “multi-site admin” (from your 3 biggest chains), 2 for a new font. Your strategy: “grow with independent studios”. Sort them into now / next / later / no, and write one closing-the-loop reply.',
      hint: 'Ask what problem each request hides. Which fits the strategy? What would you check before deciding?',
      solution: [
        '# Model answer',
        'Problems behind the asks:',
        '- Instagram → studios want more',
        '  bookings from social posts',
        '- Waitlists → full classes lose',
        '  people and money',
        '',
        'Now: waitlists (clear problem,',
        '  fits independent studios)',
        'Next: social booking links —',
        '  interview 5 studios first',
        'Later: multi-site admin (chains',
        '  are not our focus this year)',
        'No: new font',
        '',
        'Reply to a chain:',
        '“Thanks — multi-site admin is not',
        'in this year’s plan, because we',
        'are focused on single studios.',
        'We will review it in Q3 and tell',
        'you either way.”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'pd-strategy': {
    quiz: [
      {
        q: 'Which of these is a <b>goal</b>, not a strategy?',
        o: [
          '“Be the number one planning tool.”',
          '“Serve 10–50 person teams; win by needing no setup; no enterprise suite this year.”',
          '“Diagnosis: big teams leave because we lack admin features.”',
          '“Three bets, each with a metric.”'
        ],
        a: 0,
        why: 'A goal says what you want. A strategy explains how, from a diagnosis, with choices — including what you won’t do.'
      },
      {
        q: 'Why include <b>non-goals</b> on the page?',
        o: [
          'To fill space',
          'They make the choices real and help teams say no to requests',
          'Legal teams require them',
          'They list features that failed'
        ],
        a: 1,
        why: 'Non-goals end debates before they start: “Enterprise sign-on? Not this year — see the strategy.”'
      },
      {
        q: 'In the case, 10–50 person teams bring $29,000 of $50,000 MRR. What share is that?',
        o: ['29%', '50%', '58%', '71%'],
        a: 2,
        why: '29,000 ÷ 50,000 = 0.58 = 58%. Together with low churn, that is the evidence for the diagnosis.'
      },
      {
        q: 'What are the three parts of Rumelt’s “kernel” of strategy?',
        o: [
          'Vision, mission, values',
          'Diagnosis, guiding policy, coherent actions',
          'Goals, budget, timeline',
          'Product, price, promotion'
        ],
        a: 1,
        why: 'Diagnosis (what is going on), guiding policy (how we will deal with it) and coherent actions (the bets).'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a one-page strategy for <b>RecipeBox</b> (fictional meal-planning app). Data: families with children are 60% of paying users and churn least; students sign up a lot but rarely pay. Use the six sections: diagnosis, who, how we win, three bets, non-goals, metrics.',
      hint: 'Let the data drive the diagnosis. Who will you not build for? Each bet needs a metric.',
      solution: [
        '# RecipeBox strategy (one page)',
        '1 Diagnosis: families are 60% of',
        '  paying users and stay longest;',
        '  students rarely pay. We build',
        '  for both and win with neither.',
        '2 Who: parents planning family',
        '  dinners. Not: students, chefs.',
        '3 How we win: dinner for the week',
        '  planned in 10 minutes, kids’',
        '  tastes included.',
        '4 Bets: ① weekly plan in 3 taps',
        '  ② picky-eater swaps',
        '  ③ shared family shopping list',
        '5 Non-goals: no restaurant',
        '  features, no student plan',
        '6 Metrics: ★ families cooking',
        '  ≥ 3 planned dinners a week;',
        '  one input metric per bet'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
