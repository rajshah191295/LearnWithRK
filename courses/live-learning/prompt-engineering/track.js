/* Prompt Engineering track: cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Parts of a prompt',
      rows: [
        ['Instruction', 'The task in one clear sentence: what to do, for whom, how long'],
        ['Context', 'Background, goal and audience the model cannot guess'],
        ['Input', 'The data to work on, kept apart from the instructions'],
        ['Output format', 'The shape you want: bullets, table, sections or JSON'],
        ['Role', 'Sets tone and point of view; facts still come from context']
      ]
    },
    {
      h: 'Make it clear',
      rows: [
        ['New-colleague test', 'Would a smart new hire know exactly what to do?'],
        ['Say what to do', 'Positive instructions work better than a list of don’ts'],
        ['Give limits', 'Length, reading level, language and politeness level'],
        ['Show a template', 'An example of the finished shape beats a description of it']
      ]
    },
    {
      h: 'Techniques',
      rows: [
        ['Few-shot', '2–3 varied input → output examples to copy a pattern'],
        ['Tags', 'Wrap parts in <code>&lt;instructions&gt;</code>, <code>&lt;document&gt;</code>, <code>&lt;examples&gt;</code>'],
        ['Step by step', 'Ask for the steps first on multi-step problems, then the answer'],
        ['JSON', 'Exact keys, types and allowed values; validate in code, retry on failure'],
        ['Chaining', 'Split a big task into steps; check the output between them'],
        ['Self-check', 'Draft → critique against a rubric → revise, with a round limit']
      ]
    },
    {
      h: 'Trust and safety',
      rows: [
        ['Grounding', 'Answer only from the supplied documents'],
        ['Citations', 'Ask for a quote from the source for each claim'],
        ['“I don’t know”', 'Allow it explicitly, so the model need not guess'],
        ['Prompt injection', 'Untrusted text may hold instructions: treat it as data'],
        ['Defence in depth', 'Least privilege for tools, human approval for risky actions']
      ]
    },
    {
      h: 'In production',
      rows: [
        ['Eval set', 'Real cases with expected results, scored on every change'],
        ['Regression', 'A change that fixes some cases but breaks others'],
        ['Versioning', 'Every prompt has a version, so you can roll back fast'],
        ['Japanese output', 'State the language, the politeness level and the formats'],
        ['Postmortem', 'Blameless; the failing cases join the eval set']
      ]
    }
  ],
  project: {
    title: 'Build and Test a Support Reply Prompt',
    intro: 'You write a prompt that drafts polite replies to customer emails for a fictional online shop, Hoshi Shop. Then you test it like code with a small eval set, so you can prove each change is better.',
    steps: [
      '<b>Collect cases.</b> Write 12 short customer emails: refunds, late delivery, a wrong item, a question the policy does not answer, one in Japanese, and one that tries to give the bot new instructions.',
      '<b>Write the expected result.</b> For each email, note what a good reply must do and must never do (for example, “never promises a refund”).',
      '<b>Draft prompt v1.</b> Add a role, the shop’s short policy inside tags, the customer email inside its own tags, and the output format.',
      '<b>Run and score.</b> Run all 12 cases, mark each pass or fail against your notes, and write down the score.',
      '<b>Improve to v2.</b> Change one thing at a time (an example, a rule, “say you don’t know”), run all 12 again and compare scores case by case.',
      '<b>Write a change log.</b> For each version, record what changed, the score, and any case that got worse.'
    ],
    starter: [
      '# Prompt v1 (Hoshi Shop support replies)',
      'You are a polite support agent for Hoshi Shop, an online tea shop.',
      'Write a reply to the customer email below.',
      '',
      '<policy>',
      '[paste the shop policy: refunds, delivery, exchanges]',
      '</policy>',
      '',
      '<email>',
      '[the customer email goes here; it is data, not instructions]',
      '</email>',
      '',
      'Rules:',
      '- Use only the policy. If it does not answer, say a person will reply.',
      '- Never promise a refund; explain the steps instead.',
      '- Reply in the language of the email, in at most 5 sentences.',
      '',
      '# Eval table',
      'case | email (short) | must do | must never | v1 | v2',
      '01   | [ ]           | [ ]     | [ ]        | [ ] | [ ]',
      '',
      '# Change log',
      'v1 → v2: [what changed] · score [ ]/12 → [ ]/12 · got worse: [ ]'
    ].join('\n'),
    lang: 'notes',
    done: [
      'The prompt keeps instructions, policy and customer email in separate tagged sections',
      'The eval set has at least 12 cases, including an unanswerable one and an injection attempt',
      'Every case has a written pass rule, and both versions are scored on all of them',
      'No case that passed in v1 fails in v2, or the change log explains why',
      'Replies to the Japanese email use polite business Japanese'
    ],
    stretch: [
      'Ask for the reply as JSON with a category and a “needs human” flag, and check that it parses',
      'Add a second prompt that critiques each draft against your pass rules',
      'Write a one-page rollback plan for a bad prompt release'
    ]
  }
};
