/* AI Product Management track — "Check yourself" quizzes and "What would you do?" scenarios for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ai-metrics': {
    quiz: [
      {
        q: 'An urgent-ticket flag makes 120 flags; 80 are really urgent. There are 100 urgent tickets in total. What are precision and recall?',
        o: [
          'Precision 80%, recall 67%',
          'Precision 67%, recall 80%',
          'Precision 80%, recall 80%',
          'Precision 120%, recall 100%'
        ],
        a: 1,
        why: 'Precision = 80 / 120 ≈ 67% (how many flags were right). Recall = 80 / 100 = 80% (how many urgent tickets were found).'
      },
      {
        q: 'A false alarm costs $1 and a missed urgent ticket costs $20. Threshold A: 40 false alarms, 20 misses. Threshold B: 10 false alarms, 40 misses. Which is cheaper?',
        o: [
          'B, because it has fewer false alarms',
          'A: $440 vs B: $810',
          'They cost the same',
          'B: $410 vs A: $440'
        ],
        a: 1,
        why: 'A = 40 × $1 + 20 × $20 = $440. B = 10 × $1 + 40 × $20 = $810. Misses are expensive, so A wins.'
      },
      {
        q: 'Agents use 64% of AI reply suggestions, but time to resolve a ticket has not changed. What does this tell you?',
        o: [
          'The feature is a success; acceptance is high',
          'User metrics look good but the business outcome has not moved — dig into why (e.g. heavy edits)',
          'The model is broken',
          'Stop measuring time to resolve'
        ],
        a: 1,
        why: 'Each layer can look fine while another fails. High acceptance with no business gain may mean drafts need so many edits that they save no time.'
      },
      {
        q: 'Which is a <b>guardrail</b> metric for an AI feature?',
        o: [
          'Number of features shipped',
          'p95 latency, which must stay under its limit',
          'Number of meetings about AI',
          'Model size in parameters'
        ],
        a: 1,
        why: 'Guardrails are things that must not get worse when you ship: cost per task, latency, harmful or wrong-and-sent rate.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team launched an AI that writes product descriptions for an online shop. Leaders ask “Is it working?”. Write a one-page scorecard: one or two metrics per layer (model, user, business) and three guardrails, each with a target.',
      hint: 'Model: is the text correct? User: do sellers keep it? Business: does it change sales or time to list? Guardrails: cost, speed, harm.',
      solution: [
        '# Model answer',
        'Model: 90% “good” on 100 labelled products',
        '  (facts right, no invented features).',
        'User: acceptance ≥ 60%; avg edit < 20% of',
        '  the text; regenerate rate tracked.',
        'Business: time to list a product −30%;',
        '  conversion not lower than control.',
        'Guardrails:',
        '- cost per description < $0.01',
        '- p95 latency < 3 s',
        '- wrong-fact reports < 0.5% of listings',
        'Review weekly; one red guardrail = pause.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'data-flywheel': {
    quiz: [
      {
        q: 'Which is an <b>implicit</b> feedback signal?',
        o: [
          'A thumbs-down button',
          'A 1–5 star rating',
          'The user edits the AI’s suggestion before sending it',
          'A written complaint'
        ],
        a: 2,
        why: 'Implicit signals come from normal use (accept, edit, undo, ignore). They are plentiful but noisier than explicit ratings.'
      },
      {
        q: 'Templates D and E are never shown, so they get no clicks. Retraining on clicks will…',
        o: [
          'learn that D and E are bad, even though it never tested them',
          'automatically try D and E',
          'remove the bias by itself',
          'have no effect'
        ],
        a: 0,
        why: 'This is feedback bias: you only learn about what you showed. Exploring a small share of slots fixes it.'
      },
      {
        q: 'Which field is most important to log with each feedback event, so you can compare model changes later?',
        o: [
          'The user’s full name',
          'The model and prompt version',
          'The colour of the button',
          'The user’s home address'
        ],
        a: 1,
        why: 'Without the version you can’t tell which change helped or hurt. Personal details are not needed and add privacy risk.'
      },
      {
        q: 'A sample of 200 user corrections shows 18 are wrong. What should you do before training on them?',
        o: [
          'Train on all of them; more data is always better',
          'Throw away all user feedback forever',
          'Treat it as ~9% label noise: clean or down-weight noisy sources and keep sampling',
          'Ignore it; 18 is a small number'
        ],
        a: 2,
        why: 'Bad labels teach bad habits. Check samples regularly, fix the sources of noise and write a simple labelling guide.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You manage an AI that suggests tags for photos in a team photo library. Design its feedback loop: which signals you capture, what you log, how you respect consent, and two checks that keep the loop healthy.',
      hint: 'Explicit vs implicit signals; the log record; opt-out; feedback bias; label quality.',
      solution: [
        '# Model answer',
        'Signals: tag accepted, removed, added by',
        '  hand (implicit); “wrong tag” report.',
        'Log: photo id, suggested tags, final tags,',
        '  action, model version, time. No faces',
        '  or names beyond what the user typed.',
        'Consent: workspace setting “help improve',
        '  tags”, off = no training use.',
        'Healthy:',
        '- 10% of suggestions from less-used tags',
        '- review 150 random corrections monthly',
        '- watch: do a few tags take over?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'build-buy': {
    quiz: [
      {
        q: 'When does building or deeply customising your own model make most sense?',
        o: [
          'Whenever a competitor has one',
          'When the AI is core to how you win, you have unique data and skills, and volume makes it cheaper',
          'For any commodity task, to save money',
          'Never; always buy'
        ],
        a: 1,
        why: 'Build where AI is a real edge. For commodity tasks, buying is usually faster and good enough.'
      },
      {
        q: 'An API costs $0.002 per call. Self-hosting costs $6,000 a month plus $0.0002 per call. Roughly where do they cross?',
        o: [
          'About 300,000 calls a month',
          'About 3.3 million calls a month',
          'About 30 million calls a month',
          'They never cross'
        ],
        a: 1,
        why: '$6,000 ÷ ($0.002 − $0.0002) = $6,000 ÷ $0.0018 ≈ 3.33 million calls a month. Remember to add the people cost of self-hosting too.'
      },
      {
        q: 'The vendor releases a new “latest” model. On your own test set it scores 81% vs 86% for your pinned version. What do you do?',
        o: [
          'Switch now; newer is always better',
          'Keep the pinned version, share the results with the vendor, and re-test later versions',
          'Cancel the contract immediately',
          'Stop testing models'
        ],
        a: 1,
        why: 'Generally better is not always better for your task. Pin versions in production and switch only when a version wins on your test set.'
      },
      {
        q: 'What is the main purpose of a thin “model adapter” layer in your code?',
        o: [
          'To make the app slower',
          'To let you switch or mix models without rewriting the product',
          'To hide costs from finance',
          'To train the model'
        ],
        a: 1,
        why: 'An adapter gives one interface, logs and fallback, so you can move between vendors or to your own model when the decision changes.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small legal-tech start-up wants AI to summarise contracts for its clients. Should it buy, partner or build? Make the decision with a short weighted scorecard, two vendor questions, and an exit plan.',
      hint: 'Is AI their edge? Speed, cost at scale, control, data privacy, skills. Contracts are confidential — what must the vendor promise?',
      solution: [
        '# Model answer',
        'Edge: summaries are useful but similar',
        '  across tools; edge = their legal workflow.',
        'Weights: speed .3 cost .2 control .2',
        '  privacy .3. Scores (same order):',
        '  buy 5/4/2/3 = 3.6, partner 3/3/4/4',
        '  = 3.5, build 1/3/5/5 = 3.4.',
        'Close → decide on the riskiest point:',
        '  privacy terms. Buy only if they hold.',
        'Vendor questions:',
        '- No training on our clients’ documents?',
        '- Data region, retention, deletion on exit?',
        'Exit: adapter layer, 50-contract test set,',
        '  second vendor tested; revisit yearly.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
