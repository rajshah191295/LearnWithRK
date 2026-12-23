/* AI Safety track — "Check yourself" quizzes and "What would you do?" scenarios for the Intermediate lessons.
 * All companies and people are fictional. The layered-defence material is defensive only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'guardrails': {
    quiz: [
      {
        q: 'A harassment classifier blocks at score ≥ 0.5. You lower the threshold to 0.3. What usually happens?',
        o: [
          'Fewer harmful messages caught, fewer false alarms',
          'More harmful messages caught, and more safe messages blocked',
          'Nothing changes; thresholds do not matter',
          'The classifier becomes more accurate'
        ],
        a: 1,
        why: 'A lower threshold blocks more of everything: misses go down, false alarms go up. The classifier itself is unchanged.'
      },
      {
        q: 'Where should an <b>action check</b> sit?',
        o: [
          'After the user has seen the reply',
          'Before any tool does something in the world, such as sending an email',
          'Only inside the model’s training data',
          'In the monthly report'
        ],
        a: 1,
        why: 'Actions leave the screen and can be hard to undo, so they get their own check before the tool runs.'
      },
      {
        q: 'Which threshold plan fits the lesson?',
        o: [
          'One threshold for all harms, to keep it simple',
          'Block severe harms early (accept more false alarms); be more lenient on low-severity ones',
          'Block only what users report',
          'Set every threshold to 0.99 to avoid false alarms'
        ],
        a: 1,
        why: 'Severity decides how many false alarms are worth paying. Write the reason next to each number.'
      },
      {
        q: 'What does it mean to <b>fail well</b> when a check blocks a message?',
        o: [
          'Show a generic error code',
          'Silently drop the message',
          'Say briefly why, offer a safe next step, and let the user appeal',
          'Ban the user at once'
        ],
        a: 2,
        why: 'A clear, kind refusal with a safe path keeps trust; appeals tell you when the block was wrong and give you labelled data.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kofi’s team at the fictional bank Harbourline is adding guardrails to “Penny”, a chat assistant that can also schedule payments. Sketch where the checks sit, which categories need the lowest thresholds, and what you would measure each month.',
      hint: 'Input, output, and action checks. Which harms are severe (money, personal data)? Which are mild? What are misses, false alarms and appeals for your case?',
      solution: [
        '# Where checks sit',
        'Input: scam/fraud patterns, other',
        '  customers’ data requests',
        'Output: no account numbers in replies',
        'Action: every payment → confirm amount',
        '  and payee with the customer first',
        '',
        '# Thresholds (low = block early)',
        'Payment to a new payee: 0.3 + confirm',
        'Personal data in replies: 0.4',
        'Rude language: 0.7',
        '',
        '# Monthly, on fresh labelled chats',
        '- Miss rate per category',
        '- False-alarm rate per category',
        '- Appeals upheld; reasons'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'layered-defence': {
    quiz: [
      {
        q: 'Why is a single strong filter not enough against jailbreak attempts?',
        o: [
          'Filters are illegal in some countries',
          'Every check has gaps, and people adapt to a fixed check over time',
          'Filters always block everything',
          'Because models cannot be trained to decline'
        ],
        a: 1,
        why: 'Each layer misses some attempts, and a fixed check gets weaker as its gaps become known. Several different layers make a bypass much harder.'
      },
      {
        q: 'Four layers miss 20%, 30%, 25% and 40% when tested alone. Measured together, 3% get through — more than the 0.6% you get by multiplying. Why?',
        o: [
          'The maths is wrong',
          'The layers share blind spots, so their failures are not independent',
          'Testing together always adds 2.4%',
          'Because only the first layer counts'
        ],
        a: 1,
        why: 'Multiplying assumes independent failures. Layers built on similar data often fail on the same inputs — so measure the whole stack end to end.'
      },
      {
        q: 'Which defence best fits the “many-turn pressure” category?',
        o: [
          'Check each message on its own only',
          'Judge the whole conversation, not just the latest message',
          'Turn off the model at night',
          'Make replies shorter'
        ],
        a: 1,
        why: 'When pressure builds slowly over many turns, each single message can look fine. A conversation-level check looks at the whole thread.'
      },
      {
        q: 'A user reports a way around the assistant’s rules. What is the best first sequence?',
        o: [
          'Post the example publicly so others can test it',
          'Block that exact phrase and close the ticket',
          'Log it, triage severity, patch the weakest layer, add it to the private test set, re-run all tests',
          'Ignore it unless it happens again'
        ],
        a: 2,
        why: 'Fix the weakness, not just one phrase, and turn the case into a regression test. Keep test cases in a private, access-controlled set.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Lena leads safety for “Quill”, a writing assistant at the fictional company Inkwell that can read web pages users paste in. Design a layered defence plan: list the layers, what each is for, how you would test the whole stack, and what monitoring you would add. Describe categories only — no attack examples.',
      hint: 'Training, input and output checks, conversation-level checks, limits, monitoring. Pasted web pages bring the “indirect” category. How do you measure end to end?',
      solution: [
        '# Layers',
        '1. Model training: declines clearly',
        '   harmful requests',
        '2. Input classifier: harmful requests',
        '3. Pasted pages = data, never orders;',
        '   strip hidden text before the model',
        '4. Output classifier: harmful content',
        '5. Whole-chat check: slow pressure',
        '6. Limits: no tools that send or buy;',
        '   rate limits per account',
        '',
        '# Test the whole stack',
        '- Private red-team set, by category',
        '- Measure end to end before release',
        '',
        '# Monitoring',
        '- Flagged attempts per week, by category',
        '- Spike → review, patch, add a test'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'human-oversight': {
    quiz: [
      {
        q: 'An AI acts on its own while a person watches a dashboard and can pause it. Which pattern is this?',
        o: ['Human-in-the-loop', 'Human-on-the-loop', 'Human-in-command', 'No oversight'],
        a: 1,
        why: 'On the loop: the AI acts, a person monitors and can intervene. In the loop would mean approving each decision before it takes effect.'
      },
      {
        q: 'Which decision most clearly needs <b>human-in-the-loop</b>?',
        o: [
          'Choosing the wording of a homework hint',
          'A student’s final grade',
          'Suggesting a study timetable',
          'Picking a colour theme'
        ],
        a: 1,
        why: 'A final grade is high severity and hard to undo, so a person should approve each one.'
      },
      {
        q: 'Reviewers caught 9 of 20 planted errors when shown the AI’s answer first, and 16 of 20 when they decided first. What is this effect called?',
        o: ['Automation bias', 'Overfitting', 'Data drift', 'Rate limiting'],
        a: 0,
        why: 'Automation bias is the tendency to over-trust automated suggestions. Asking for the person’s view first reduces anchoring.'
      },
      {
        q: '288 items a week need review, at 5 minutes each. Each reviewer has 8 hours a week for this. How many reviewers?',
        o: ['1', '2', '3', '6'],
        a: 2,
        why: '288 × 5 = 1,440 minutes = 24 hours; 24 ÷ 8 = 3 reviewers. If the queue outgrows the team, review turns into rubber-stamping.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Dev’s team at the fictional insurer Meridian uses an AI to suggest claim decisions: about 2,000 claims a week, 10% with low confidence, and every claim over a set amount must be checked. Design the oversight: patterns, routing rules, a rough team size, and how you will guard against automation bias.',
      hint: 'Which decisions are severe or hard to undo? Who is in command? Add spot checks of automatic decisions. Pick a minutes-per-claim figure and do the maths.',
      solution: [
        '# Patterns',
        'In the loop: rejections, large claims',
        'On the loop: small approvals, with a',
        '  dashboard and a pause button',
        'In command: claims head owns limits',
        '  and the off switch',
        '',
        '# Routing (per week)',
        'Low confidence: 10% × 2,000 = 200',
        'Large claims (say): 100',
        'Spot checks: 5% of the rest (1,700)',
        '  = 85',
        'Total: 385 × 6 min = 2,310 min',
        '  ≈ 38.5 h → 5 reviewers at 8 h',
        '',
        '# Against automation bias',
        '- Reviewer decides first, then sees AI',
        '- Show evidence, not just a verdict',
        '- Plant known cases each month',
        '- Log every decision and reason'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
