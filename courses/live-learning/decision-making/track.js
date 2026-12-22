/* Decision Making & Critical Thinking track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons (Foundations, Intermediate, Advanced, Real world). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'How we think · biases',
      rows: [
        ['System 1 / System 2', 'Fast, automatic intuition vs slow, effortful reasoning (Kahneman). System 1 runs most of the day and is often right'],
        ['Anchoring', 'The first number pulls your estimate → make your own estimate before you look'],
        ['Confirmation bias', 'We notice what agrees with us → ask “what would prove me wrong?”'],
        ['Availability', 'Vivid, recent events feel more likely → check the base rate'],
        ['When to slow down', 'Big, costly or hard-to-undo choices: name the bias, use a checklist or a second opinion']
      ]
    },
    {
      h: 'Reasoning clearly',
      rows: [
        ['First principles', 'State the goal (not a solution) → list assumptions → ask “why?” until you reach facts → rebuild options from the facts'],
        ['Argument parts', 'Claim · evidence · reasoning — check each one'],
        ['Check the evidence', 'Relevant? Enough? Compared with a baseline? Correlation is not causation'],
        ['Common fallacies', 'Ad hominem · straw man · false dilemma · appeal to popularity · hasty generalisation'],
        ['Argue fairly', 'Steelman the other side first; attack ideas, not people']
      ]
    },
    {
      h: 'Choosing between options',
      rows: [
        ['Weighted matrix', 'Must-haves first → 3–6 criteria → weights (sum 100) BEFORE scoring → score 1–5 → total = Σ(weight × score) ÷ 100'],
        ['Sensitivity', 'Move 10 points between weights; if the winner flips, it is a close call'],
        ['Expected value', 'EV = Σ(probability × outcome); the chances must add up to 100%'],
        ['Avoid ruin', 'EV is a long-run average — check you can survive the worst case'],
        ['Buy information', 'A small pilot can remove the worst outcome before you commit']
      ]
    },
    {
      h: 'Consequences & risk',
      rows: [
        ['Second-order thinking', 'Ask “and then what?” three times; who else reacts? 10 days, 10 months, 10 years?'],
        ['Pre-mortem (Gary Klein)', '“It is 6 months later and it failed — why?” Write alone, share, score likelihood × impact, fix the top risks'],
        ['Red team', 'A separate group attacks the plan (never the people); the owner answers or changes it'],
        ['One-way door', 'Hard to undo: slow down, more options and voices, pre-mortem'],
        ['Two-way door', 'Easy to undo: decide fast with ~70% of the info; turn one-way into two-way with pilots and exit options']
      ]
    },
    {
      h: 'Deciding in groups',
      rows: [
        ['Groupthink (Janis)', 'Wanting agreement more than the best answer: leader speaks first, silence read as yes, doubts kept private'],
        ['Healthy dissent', 'Leader speaks last · everyone writes a view first · rotating devil’s advocate · outside view'],
        ['Disagree and commit', 'Argue openly before the decision, then all in; log the concerns and review them later'],
        ['Kill criteria', 'Agree in advance what result would make you stop or revisit']
      ]
    },
    {
      h: 'Learning from decisions',
      rows: [
        ['Decision journal', 'Before the outcome: decision · options · expectation + why · confidence % · your state · review date'],
        ['Resulting', 'Judging a decision only by its outcome. Good call + bad luck is still a good call'],
        ['Calibration', 'Your 70% calls should come true about 70% of the time; below the diagonal = overconfident'],
        ['Brier score', 'Average of (forecast − outcome)²; 0 is perfect, always saying 50% scores 0.25'],
        ['Habit', 'Log only big or repeated decisions; review monthly for patterns']
      ]
    },
    {
      h: 'Data & metric traps',
      rows: [
        ['Decision first', 'Ask what would change your mind, then fetch only that data'],
        ['Goodhart’s law', '“When a measure becomes a target, it ceases to be a good measure” → pair each target with a counter-metric'],
        ['Survivorship bias', 'You only see what survived (Wald’s bombers) → ask where the failures are'],
        ['Simpson’s paradox', 'A trend in every group can flip in the total → compare like with like, segment first'],
        ['30-second check', 'What decision will it change? What is missing? How could it be gamed? Cause or correlation?']
      ]
    },
    {
      h: 'A strategic call, end to end',
      rows: [
        ['1–3', 'Frame (question, decider, deadline, scope) · options (3+ and “do nothing”) · criteria with weights'],
        ['4–5', 'Score in a weighted matrix · expected value and downside of the top two'],
        ['6–7', 'Pre-mortem → safeguards · one-way or two-way door? Pilot it, set kill criteria'],
        ['8–9', 'Decide and explain why + kill criteria · journal entry with confidence and review date']
      ]
    }
  ],
  project: {
    title: 'Make and document one real decision',
    intro: 'Choose one real decision you face in the next few weeks — for example a tool to buy, a course to take, a project to start or a job offer. Work through it with a <b>weighted matrix</b>, <b>expected value</b> and a <b>pre-mortem</b>, then record it in a <b>decision journal</b> and review it later. The starter below is a fill-in template; replace every <code>[ ]</code>. Keep it to two pages.',
    steps: [
      '<b>Frame it.</b> Write the question as a goal, not a solution. Name the decider, the deadline, the budget and what is out of scope.',
      '<b>Check your thinking.</b> List two biases that could affect this choice (for example anchoring on the first price you saw, or confirmation bias towards your favourite) and one check against each.',
      '<b>Options.</b> List at least three real options plus “do nothing”. Drop any that fail a must-have.',
      '<b>Weighted matrix.</b> Choose 3–6 criteria, set weights that add up to 100 <i>before</i> scoring, score each option 1–5 with a one-line reason, and compute the totals. Move 10 points between two weights: does the winner change?',
      '<b>Expected value.</b> For the top two options, list 2–3 outcomes each with a probability (summing to 100%) and a value. Compute EV and note the worst case. Can you survive it?',
      '<b>Pre-mortem and door.</b> Imagine it is six months later and the decision failed. Write three reasons and one safeguard each. Is it a one-way or two-way door? If you can, turn it into a trial or pilot and set kill criteria.',
      '<b>Decide and journal.</b> Write a short decision note (what, why, what would make you stop) and a journal entry with your confidence as a number and a review date. On the review date, compare the outcome with your expectation — and judge the decision separately from the result.'
    ],
    starter: [
      '# 1. Frame',
      'Question (a goal): [ ]',
      'Decider: [ ] · Deadline: [ ] · Budget: [ ]',
      'Out of scope: [ ]',
      '',
      '# 2. Bias check',
      '- [bias] → check: [ ]',
      '- [bias] → check: [ ]',
      '',
      '# 3. Options',
      'A [ ] · B [ ] · C [ ] · D do nothing',
      'Must-haves: [ ]',
      '',
      '# 4. Weighted matrix (weights sum to 100)',
      'Criteria:  [c1] [w] · [c2] [w] · [c3] [w] · [c4] [w]',
      'A: [s s s s] → total [ ]',
      'B: [s s s s] → total [ ]',
      'C: [s s s s] → total [ ]',
      'D: [s s s s] → total [ ]',
      'Sensitivity: move 10 points [from → to] → winner [ ]',
      '',
      '# 5. Expected value (top two)',
      '[option]: [p]% → [value] · [p]% → [value] → EV [ ]',
      '[option]: [p]% → [value] · [p]% → [value] → EV [ ]',
      'Worst case: [ ] · Can I survive it? [ ]',
      '',
      '# 6. Pre-mortem + door',
      '“It is [date] and it failed because…”',
      '- [reason] → safeguard [ ]',
      '- [reason] → safeguard [ ]',
      '- [reason] → safeguard [ ]',
      'Door: one-way / two-way · pilot: [ ]',
      'Kill criteria: stop if [ ]',
      '',
      '# 7. Decision journal',
      'Decision: [ ] (date [ ])',
      'Expect: [ ] because [ ]',
      'Confidence: [ ]%',
      'State: [ ]',
      'Review on: [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Get a red team:</b> ask a friend or colleague to argue against your chosen option for 15 minutes. Write down what changed.',
      '<b>Second-order effects:</b> for your chosen option, ask “and then what?” three times and note one effect after 10 days, 10 months and 10 years.',
      '<b>Calibrate yourself:</b> keep journal entries for five decisions over a few months, then compare your confidence numbers with what happened.',
      '<b>Pick your metric carefully:</b> choose one number that will tell you whether the decision is working, then add a counter-metric that would reveal if it is being gamed or is misleading.'
    ]
  }
};
