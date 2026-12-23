/* AI Product Management track — "Check yourself" quizzes and "What would you do?" scenarios
 * for the Advanced lessons (builder B). All companies, prices and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ai-roadmap': {
    quiz: [
      {
        q: 'Why does a classic “feature + date” roadmap often fail for AI features?',
        o: [
          'AI teams are slower than other teams',
          'Nobody knows in advance whether the model will reach a good-enough quality',
          'Roadmaps are not allowed to mention AI',
          'AI features never need deadlines'
        ],
        a: 1,
        why: 'Model quality is discovered by building and measuring. A fixed date plus fixed scope turns into a guess, and usually quality is what gets sacrificed.'
      },
      {
        q: 'What is a <b>quality bar</b> on an AI roadmap?',
        o: [
          'The design style guide for the feature',
          'A measured level on an agreed eval set at which a given scope can ship',
          'The maximum price of the model',
          'The number of engineers on the team'
        ],
        a: 1,
        why: 'For example: 75% of CRM fields right → ship assist mode; 90% → automate. Each bar is tied to a scope.'
      },
      {
        q: 'The eval score went 62 → 71 → 77 → 80 → 81 → 81.5 and the time-box has ended. The automate bar is 90%. What is the best move?',
        o: [
          'Extend the spike “two more weeks” until it reaches 90%',
          'Ship automation anyway; users will forgive mistakes',
          'Decide: ship the assist scope that met its bar, pivot to a narrower automation, or stop — and note what would re-open it',
          'Remove the feature from the roadmap and never mention it again'
        ],
        a: 2,
        why: 'The curve has flattened (+0.5 in the last sprint). A time-box forces a decision instead of drift; a fallback scope still delivers value.'
      },
      {
        q: 'Bet A: 80% chance × 30 points. Bet B: 20% chance × 120 points. What are the expected values?',
        o: ['A 24, B 24', 'A 30, B 120', 'A 24, B 96', 'A 38, B 22'],
        a: 0,
        why: '0.8 × 30 = 24 and 0.2 × 120 = 24. Same expected value, very different risk — which is why a portfolio mixes them.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your CEO wants “AI writes the monthly report for every customer” on the public roadmap for March. A prototype does not exist yet. Write how you would show this on the roadmap instead, and what you would tell the CEO.',
      hint: 'Problem + quality bar, a time-boxed spike, a fallback scope, Now/Next/Later with confidence.',
      solution: [
        '# Model answer',
        'Roadmap item (Next · confidence: low):',
        '  Problem: account managers spend 2 days',
        '  a month writing customer reports.',
        '  Bar: 80% of report sections need only',
        '  light edits (on 30 past reports).',
        '',
        'Plan:',
        '1. 2-week spike: prototype on 30 reports.',
        '2. Exit bar met → beta with 5 managers.',
        '3. Fallback scope: AI drafts only the',
        '   numbers summary; people write the rest.',
        '',
        'To the CEO:',
        '"I can promise the problem and a decision',
        'date (end of the spike), not March for',
        'the full feature. We update the roadmap',
        'every sprint with what we learn."'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'ai-pricing': {
    quiz: [
      {
        q: 'A request uses 6,000 input tokens at $0.002 per 1k and 800 output tokens at $0.008 per 1k (fictional prices). What does it cost?',
        o: ['$0.0120', '$0.0064', '$0.0184', '$0.0800'],
        a: 2,
        why: '6 × 0.002 = 0.012 and 0.8 × 0.008 = 0.0064; together $0.0184.'
      },
      {
        q: 'Why is the <b>average</b> margin on an AI add-on misleading?',
        o: [
          'Averages cannot be calculated for prices',
          'Usage is uneven: a small group of heavy users can make most of the cost and be unprofitable',
          'Light users always cost more than heavy users',
          'Margins do not matter for AI features'
        ],
        a: 1,
        why: 'In the lesson, 10% of users caused about 66% of the cost, and their margin at a flat $8 was only 8%.'
      },
      {
        q: 'Which statement about price is best?',
        o: [
          'Price = cost + 10%',
          'Cost is the floor; the value to the customer is the ceiling',
          'Always price below cost to win the market',
          'Price should change every day with model cost'
        ],
        a: 1,
        why: 'The price should sit well below the value (e.g. hours saved) and well above the cost to serve.'
      },
      {
        q: 'Routing 70% of requests to a cheaper model cut the cost per summary by 61%. What must you check next?',
        o: [
          'Nothing — cheaper is always better',
          'That quality on the routed requests is still good enough',
          'That the model provider has a nice logo',
          'That the price is raised at the same time'
        ],
        a: 1,
        why: 'A cheap wrong answer is not a saving. Measure quality on the routed slice before and after.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your AI translation add-on costs about $0.03 per document (fictional). Most users translate 20 documents a month, but 5% translate 1,000. You plan a flat $10/month price. Check the risk and propose a better plan.',
      hint: 'Cost per user type, margin at $10, then a model that caps the tail and a way to avoid bill shock.',
      solution: [
        '# Model answer',
        'Typical: 20 × $0.03 = $0.60 → 94% margin',
        'Heavy: 1,000 × $0.03 = $30 → loss of $20',
        '',
        'Plan: hybrid',
        '- $10 includes 200 documents',
        '- then $0.05 per document',
        '- heavy: $10 + 800 × $0.05 = $50',
        '  cost $30 → 40% margin',
        '',
        'Also:',
        '- usage meter + warning at 80%',
        '- admin spend limit for teams',
        '- test a smaller model for short docs'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'staged-launch': {
    quiz: [
      {
        q: 'When should the launch <b>gates</b> (limits for quality, safety, latency, cost) be agreed?',
        o: [
          'After the launch, once you see the numbers',
          'Before day 1, with an owner for each gate',
          'Only if something goes wrong',
          'Never — trust the dashboard'
        ],
        a: 1,
        why: 'In the moment, everyone wants to keep going. A limit written in advance turns “should we stop?” into a fact.'
      },
      {
        q: 'At the 25% rung, the thumbs-down rate is 11.5% and the gate is ≤ 8%. What happens?',
        o: [
          'Go to 100% quickly so more users can give feedback',
          'Roll back to the last green rung, find the cause, fix, re-test, then climb again',
          'Delete the feature',
          'Change the gate to 12%'
        ],
        a: 1,
        why: 'A red gate means stop or roll back. Moving the limit after the fact defeats the purpose of a gate.'
      },
      {
        q: 'What makes a <b>kill switch</b> useful?',
        o: [
          'It needs a full deploy and a meeting to approve',
          'One flag turns the AI path off instantly, and named owners may pull it',
          'It deletes the model',
          'It is only tested after a real incident'
        ],
        a: 1,
        why: 'Speed matters in an incident: one flag, named owners, no meeting. And it must be tested before launch.'
      },
      {
        q: 'The AI is switched off. What should the customer see?',
        o: [
          'An error page',
          'A fallback: a smaller model, plain FAQ links or search — the page keeps working',
          'The same AI answers as before',
          'Nothing; the whole site goes offline'
        ],
        a: 1,
        why: 'A fallback chain degrades step by step to safer paths so the product still works without the AI.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are launching an AI “explain my bill” feature in a utility company’s app. Write the rollout ladder, four gates with limits, who can pull the kill switch, and the fallback.',
      hint: 'Rungs with hold times; quality, safety, latency, cost; named owners; what users see when the AI is off.',
      solution: [
        '# Model answer (fictional limits)',
        'Ladder: staff (1 wk) → 1% (3 days)',
        '  → 10% (1 wk) → 50% (1 wk) → 100%',
        '',
        'Gates (agreed before day 1):',
        '- thumbs-down ≤ 10%',
        '- wrong amount quoted: 0 in sample check',
        '- p95 latency ≤ 4 s',
        '- cost ≤ $0.02 per explanation',
        '',
        'Kill switch: on-call PM or support lead,',
        '  one flag, no meeting needed.',
        '',
        'Fallback: show the bill breakdown table',
        '  + "Contact us" link; no AI text.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
