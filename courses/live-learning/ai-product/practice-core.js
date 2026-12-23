/* AI Product Management track — "Check yourself" quizzes and "What would you do?" scenarios for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ai-pm-role': {
    quiz: [
      {
        q: 'What is the biggest difference between a classic feature and an AI feature, from a PM’s point of view?',
        o: [
          'AI features never need a specification',
          'The same input can give different outputs, so quality is a rate, not a yes/no',
          'AI features are always more expensive to build',
          'AI features do not need user testing'
        ],
        a: 1,
        why: 'AI output is probabilistic. “Done” means reaching a quality target over many cases — good enough, often enough.'
      },
      {
        q: 'Which is the best way to define “good” for an AI ticket summary?',
        o: [
          '“The summary should be accurate and helpful.”',
          '“The model should score above 0.9.”',
          'A short rule plus labelled examples of good, vague and wrong summaries',
          'Let each reviewer decide on their own'
        ],
        a: 2,
        why: 'Real examples with labels make “good” testable and consistent. Adjectives like “accurate” mean different things to different people.'
      },
      {
        q: 'A missed urgent ticket costs $40; a false alarm costs $0.50. What should the PM push for?',
        o: [
          'Fewer alarms, even if more urgent tickets are missed',
          'Catching more urgent tickets, even with more false alarms',
          'Equal numbers of both errors',
          'Remove the flag; errors are unavoidable'
        ],
        a: 1,
        why: 'A miss costs 80× a false alarm, so trading a few extra alarms for fewer misses lowers the total cost.'
      },
      {
        q: 'Quality rose 62 → 71 → 78 → 83 → 86 → 88 over six weeks. What does this tell the PM?',
        o: [
          'The team will soon reach 100%',
          'Gains are shrinking; decide what “good enough” is and when to launch',
          'The model is broken',
          'Quality does not matter after launch'
        ],
        a: 1,
        why: 'Diminishing returns are normal. Agree on a launch target early, then keep improving after launch with real data.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You become PM of “Smart Reply”, an AI that drafts answers for a support team. The team has a demo but no spec. List the first five things you would put in place before launch.',
      hint: 'Think about the five extra jobs: define good, price errors, data, model/vendor, design for wrong. Who do you need to talk to?',
      solution: [
        '# Model answer',
        '1. Define good: 40 real tickets, each with',
        '   a “good” reply; rubric: correct, polite,',
        '   short.',
        '2. Price errors: wrong fact sent to a',
        '   customer (high) vs weak draft an agent',
        '   rewrites (low).',
        '3. Data: past replies we may use (privacy?),',
        '   plus agent edits as new examples.',
        '4. Model/vendor: start with an API; keep our',
        '   own test set to compare options later.',
        '5. Design for wrong: “AI draft” label, edit,',
        '   try again, write my own, thumbs down.',
        '+ Launch target (e.g. 85% good) agreed with',
        '  ML, engineering, design and legal.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'is-ai-right': {
    quiz: [
      {
        q: 'Which idea is usually the <b>poorest</b> fit for AI?',
        o: [
          'Suggesting tags for support tickets',
          'Drafting replies that an agent reviews',
          'Calculating an exact refund from a written policy',
          'Ranking help articles by relevance'
        ],
        a: 2,
        why: 'An exact answer from clear rules, with money at stake and no human check, is best done with rules.'
      },
      {
        q: 'What should an AI feature be compared against?',
        o: [
          'Doing nothing at all',
          'A competitor’s AI demo',
          'The simplest non-AI baseline that could work (rules, search, templates)',
          'A perfect, error-free system'
        ],
        a: 2,
        why: 'AI adds cost and risk, so it must clearly beat the simple baseline — not just beat nothing.'
      },
      {
        q: 'An AI tagger is wrong on 11% of 1,000 tickets; each wrong tag costs $2. Rules are wrong on 29%. What are the costs of errors?',
        o: [
          'AI $22, rules $58',
          'AI $220, rules $580',
          'AI $110, rules $290',
          'AI $2,200, rules $5,800'
        ],
        a: 1,
        why: '110 errors × $2 = $220 for AI; 290 errors × $2 = $580 for rules. AI wins here.'
      },
      {
        q: 'Why is a “wrong but caught” error cheaper than a “wrong and trusted” one?',
        o: [
          'Because caught errors are rarer',
          'Because a person fixes it before it reaches the customer or the books',
          'Because the model learns from it automatically',
          'It is not; all errors cost the same'
        ],
        a: 1,
        why: 'A human check turns an expensive mistake into a small cost (the time to fix it). That is why “drafts a person reviews” is a good fit.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A hotel chain wants AI to (a) set tonight’s room prices automatically, (b) suggest answers to guest chat messages, (c) check that passport numbers have the right format. Run the four questions on each and give a verdict.',
      hint: 'Q1 fuzzy pattern? Q2 can we tolerate or catch errors? Q3 data? Q4 does it beat a simple baseline once error costs count?',
      solution: [
        '# Model answer',
        '(a) Prices: fuzzy (demand) ✓, errors cost',
        '    real money ✗ unless a manager approves,',
        '    data ✓. → AI suggests, a person',
        '    approves; compare with simple seasonal',
        '    rules first.',
        '(b) Chat: fuzzy ✓, staff review drafts ✓,',
        '    past chats ✓, beats canned replies?',
        '    test it.',
        '    → good AI fit (drafts + human check).',
        '(c) Passport format: exact rule ✗ fuzzy.',
        '    → use a format check, not AI.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'uncertain-ux': {
    quiz: [
      {
        q: 'The model is <b>highly</b> confident about a receipt category. What should the UI do?',
        o: [
          'Ask the user to choose from all categories',
          'Fill it in automatically, with a visible Undo',
          'Hide the category until the user confirms by email',
          'Show “Confidence: 0.9612” and nothing else'
        ],
        a: 1,
        why: 'High-confidence guesses are usually right, so acting saves effort — but Undo keeps the user in control for the rare miss.'
      },
      {
        q: 'How should the confidence thresholds (bands) be chosen?',
        o: [
          'By the designer’s taste',
          'From labelled test data: how often each band is actually right',
          'Always 50% and 90%',
          'Copied from a competitor'
        ],
        a: 1,
        why: 'Check calibration on test data: if the high band is right 98% of the time, auto-fill is safe; if the low band is right only half the time, ask instead.'
      },
      {
        q: 'Which is usually the better way to show confidence to everyday users?',
        o: [
          '“87.3% confident”',
          'A plain word or level tied to an action, like “Likely: Meals” with options',
          'A detailed probability chart',
          'Nothing; never show uncertainty'
        ],
        a: 1,
        why: 'Most users can’t act on a decimal. Words, levels and the UI action itself (filled / suggested / asked) communicate better.'
      },
      {
        q: 'The AI service goes down. What is the graceful way to fail?',
        o: [
          'Show an error page until it is back',
          'Hide the expenses screen',
          'Let users categorise by hand and save their work',
          'Guess randomly so the screen looks normal'
        ],
        a: 2,
        why: 'A useful fallback keeps the product working. Random guesses would destroy trust; a dead end blocks the user.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You design an AI that suggests a meeting time from email threads. Sketch the UI for high, medium and low confidence, one fix action, and the fallback when the AI is unavailable.',
      hint: 'Fill / suggest / ask. How does the user undo or change it? What still works if the AI is off?',
      solution: [
        '# Model answer',
        'High: pre-fill “Tue 10:00” in the invite,',
        '      label “suggested from email”, Undo.',
        'Medium: “Likely Tue 10:00 or Wed 14:00”',
        '        — two buttons, user picks.',
        'Low: “I couldn’t find a time — pick one”',
        '     with the normal calendar picker.',
        'Fix: click the time to edit; “Why?” shows',
        '     the email line it used.',
        'Fallback: AI off → normal picker, no error.',
        'Signals: log undo / edits / picks + version.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
