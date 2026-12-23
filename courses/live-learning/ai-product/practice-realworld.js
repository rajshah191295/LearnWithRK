/* AI Product Management track — "Check yourself" quizzes and "What would you do?" scenarios
 * for the Real world case lessons (builder B). All companies, prices and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ap-writing-assistant': {
    quiz: [
      {
        q: 'Why did MailNest start with <b>draft</b> rather than <b>auto-send</b>?',
        o: [
          'Drafts are cheaper to generate',
          'A person still checks every message, so one invented promise does not go straight to a customer',
          'Auto-send is not technically possible',
          'Agents asked for more work'
        ],
        a: 1,
        why: 'Each step up the autonomy ladder needs a higher quality bar. Draft gives a big time saving while a person stays responsible for what is sent.'
      },
      {
        q: 'In the beta, 360 drafts were sent as is, 540 with light edits, 180 with heavy edits and 120 dropped. What is the acceptance rate?',
        o: ['30%', '45%', '75%', '90%'],
        a: 2,
        why: '(360 + 540) / 1,200 = 75%. Heavy edits and drops are tracked separately — they show where the model struggles.'
      },
      {
        q: 'Drafts invented order numbers when the ticket had none. Which fix fits best?',
        o: [
          'Ask agents to be more careful',
          'Facts only from the ticket or order system; unknown facts become a placeholder the agent must fill — and add the cases to the eval set',
          'Hide order numbers from all replies',
          'Switch to auto-send so the model learns faster'
        ],
        a: 1,
        why: 'A grounding guardrail plus visible placeholders fixes the pattern; new eval cases stop it from coming back.'
      },
      {
        q: 'Which metric acts as the <b>guardrail</b> in this case?',
        o: ['Number of drafts generated', 'CSAT must not drop', 'Agent logins per day', 'Model size'],
        a: 1,
        why: 'Time saved is the success metric; customer satisfaction is the guardrail that must not get worse.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> An HR team wants AI drafts for answers to employee questions about leave and benefits. Choose the autonomy level, three success/guardrail metrics, one likely failure and its guardrail.',
      hint: 'How bad is a wrong answer? What can the AI invent? Where do the facts have to come from?',
      solution: [
        '# Model answer',
        'Autonomy: draft. An HR person checks and',
        '  sends; wrong policy answers hurt trust.',
        '',
        'Metrics:',
        '- acceptance ≥ 60% (sent as is / light)',
        '- time to answer: 2 days → same day',
        '- guardrail: corrections after sending',
        '  must not rise',
        '',
        'Likely failure: invented numbers',
        '  (days of leave, amounts).',
        'Guardrail: numbers only from the policy',
        '  text, with a link to the section;',
        '  unknown → [check policy] placeholder.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'ap-not-good-enough': {
    quiz: [
      {
        q: 'The model is 89.7% accurate; the bar is 99%. Why is “launch and fix it later” a bad idea here?',
        o: [
          'Because launching is always risky',
          'Errors are expensive: ~1,026 wrong decisions a month would cost far more than human reviews',
          'Because 89.7% is a bad number in every product',
          'Because the team is tired'
        ],
        a: 1,
        why: 'Weigh errors by their cost. A wrong claim approval costs far more than a review, so the average accuracy is not enough.'
      },
      {
        q: 'How can a model with 89.7% overall accuracy still be useful for automation?',
        o: [
          'Round it up to 90% and call it done',
          'Slice by confidence: automate only a slice that already meets the bar (here 99.2% on 45% of claims)',
          'Lower the bar to 85%',
          'Automate the low-confidence slice first'
        ],
        a: 1,
        why: 'An average hides differences. If a slice meets the bar, automate that slice and spot-check it.'
      },
      {
        q: 'What does “change the job the AI does” mean in this case?',
        o: [
          'Use the model for marketing instead',
          'The AI prepares the case (summary, red flags) and a person decides',
          'Replace the claims team',
          'Let customers approve their own claims'
        ],
        a: 1,
        why: 'Moving from deciding to preparing still saves time (12 → 9 min per claim) without needing 99% accuracy.'
      },
      {
        q: 'What makes kill criteria effective?',
        o: [
          'They are decided after the re-test result is known',
          'A date, a measurable bar on a fixed eval set and an owner — written before the result is known',
          'They are kept secret from stakeholders',
          'They only apply if the budget runs out'
        ],
        a: 1,
        why: 'Writing them early, while nobody is attached to the result, prevents sunk-cost drift.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> An AI that routes customer emails to the right team is 82% accurate. Misrouted emails wait an extra day. The team wants 97%. List your options and what you would recommend.',
      hint: 'Look at slices, the cost of a wrong route, a person in the loop, a different job for the AI, and kill criteria.',
      solution: [
        '# Model answer',
        '1. Slice: by team and by confidence.',
        '   Maybe "billing" is 98% → route those',
        '   automatically, spot-check 5%.',
        '2. Person in the loop: for the rest, the',
        '   AI suggests a team; staff confirm.',
        '3. Change the job: add a 1-line summary',
        '   so triage is faster even if unsure.',
        '4. Data: label 1,000 misrouted emails;',
        '   re-test in 6 weeks.',
        '5. Kill criteria: if a slice is < 97% at',
        '   the re-test, it stays manual.',
        'Recommend 1 + 2 + 3 now, 4 next.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'ap-prd': {
    quiz: [
      {
        q: 'Which section is specific to an <b>AI</b> PRD (not usually in a classic PRD)?',
        o: ['Problem & users', 'Quality bar on a fixed eval set', 'Release date', 'Stakeholder list'],
        a: 1,
        why: 'AI output is probabilistic, so the PRD must say how “good enough” is measured before launch.'
      },
      {
        q: 'Why put good and bad <b>examples</b> in the PRD?',
        o: [
          'To make the document longer',
          'Examples make “good” concrete for engineers and reviewers, and seed the eval set',
          'Because legal requires them',
          'To train the model directly from the PRD'
        ],
        a: 1,
        why: 'Examples beat adjectives: “clear and accurate” means little; a bad example with an invented pool is unmistakable.'
      },
      {
        q: 'StayEasy expects 20,000 drafts a month at a fictional $0.02 each. What is the monthly cost budget?',
        o: ['$40', '$400', '$4,000', '$200'],
        a: 1,
        why: '20,000 × $0.02 = $400. A cost budget belongs in the metrics section next to success and guardrail metrics.'
      },
      {
        q: 'What should happen when the model is down or switched off?',
        o: [
          'Hosts see an error and cannot publish',
          'A fallback such as a fill-in template, so hosts can still write and publish',
          'Listings are published without a description',
          'The whole site is paused'
        ],
        a: 1,
        why: 'An AI PRD always describes the fallback path; the kill switch should lead somewhere that works.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the AI-specific parts of a one-page PRD for “AI suggests a reply time slot” in a fictional clinic booking app (it reads the patient’s message and proposes 3 slots). Cover: in → out, one bad example, quality bar, two guardrails, fallback.',
      hint: 'What does the AI read and produce? What must it never do? How will you test it? What happens if it fails?',
      solution: [
        '# Model answer (fictional)',
        'In: patient message + free slots list.',
        'Out: 3 slots from the list + 1 line why.',
        'Staff confirm; the AI never books.',
        '',
        'Bad example: offers Sunday 9:00 —',
        '  not in the free-slots list.',
        '',
        'Quality bar (100 sample messages):',
        '- 0 slots outside the list',
        '- ≥ 85% match the asked day/time',
        '',
        'Guardrails:',
        '- slots only from the list',
        '- no medical advice in the text',
        '',
        'Fallback: show the plain calendar.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
