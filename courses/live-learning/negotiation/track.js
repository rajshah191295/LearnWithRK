/* Negotiation track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons (Foundations, Intermediate, Advanced, Real world). Styles described are common patterns, not rules. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The basics: BATNA, walk-away, ZOPA',
      rows: [
        ['BATNA', 'Best Alternative To a Negotiated Agreement (Fisher & Ury): what you will do if there is no deal. Improve it before you negotiate'],
        ['Reservation point', 'Your walk-away: the worst deal you would still accept. Never reveal it'],
        ['Target', 'An ambitious but defensible goal, set before you start'],
        ['ZOPA', 'Zone of possible agreement: the overlap between both walk-away points. No overlap → no deal is better'],
        ['Their BATNA', 'Estimate it too — it shows how much power each side really has']
      ]
    },
    {
      h: 'Interests & preparation',
      rows: [
        ['Positions vs interests', 'A position is what people ask for; an interest is why they want it. Ask “why?” and “what would that give you?”'],
        ['Principled negotiation', 'Separate people from the problem, focus on interests, invent options, use objective criteria'],
        ['Prepare', 'Your interests, theirs, BATNAs, walk-away, target, options to trade, objective data (market prices, benchmarks)'],
        ['Questions', 'Plan open questions to learn priorities; listen more than you talk'],
        ['Plan B', 'Decide in advance what you will do if they say no']
      ]
    },
    {
      h: 'Anchors, offers & concessions',
      rows: [
        ['Anchor', 'The first number often pulls the final result toward it. If well prepared, consider making the first offer'],
        ['Their anchor', 'Don’t argue with an extreme number — re-anchor with your own, backed by data'],
        ['Precise numbers', '$48,500 sounds researched; $50,000 sounds rounded and easier to push'],
        ['Concessions', 'Start with room, move in shrinking steps (10 → 5 → 2), and never give without getting'],
        ['If… then…', '“If you can do X, then we can do Y” — every give gets a get']
      ]
    },
    {
      h: 'Creating value',
      rows: [
        ['Expand the pie', 'Add issues (timing, scope, terms, risk) so both sides can win more'],
        ['Different priorities', 'Trade what is cheap for you but valuable to them, and the reverse (logrolling)'],
        ['Package offers', 'Negotiate several issues together rather than one at a time'],
        ['Multiple offers', 'Present 2–3 equal-value options (MESOs) and see which one they prefer'],
        ['Contingent deals', '“If sales pass X, the price rises to Y” — bets can bridge different forecasts']
      ]
    },
    {
      h: 'Tough tactics & how to respond',
      rows: [
        ['Extreme anchor', 'Name it calmly, don’t counter at once; re-anchor with data'],
        ['Good cop / bad cop', 'Recognise it; deal with the decision-maker and the facts'],
        ['Deadline pressure', 'Check if it is real; ask “what happens after Friday?”'],
        ['Nibble', 'A small extra after the deal: answer with a trade or a polite no'],
        ['Silence or anger', 'Pause, breathe, summarise; take a break if needed. Name the tactic, not the person'],
        ['Ethics', 'Don’t lie about facts; you may keep your walk-away private']
      ]
    },
    {
      h: 'Multi-party & across cultures',
      rows: [
        ['Coalitions', 'Map who decides, who influences and who can block; talk to them before the big meeting'],
        ['Process', 'Agree the agenda, roles and decision rule (vote, consensus, sponsor decides) first'],
        ['Direct vs indirect', 'Some cultures say “no” plainly; others signal it softly (“that may be difficult”)'],
        ['Japanese business styles', '根回し nemawashi (agree one by one beforehand), consensus decisions, patience; often slow to agree, fast to execute'],
        ['Relationship first', 'In many cultures trust comes before the deal — invest time in meals and small talk'],
        ['Avoid stereotypes', 'Use patterns as a starting point; individuals and companies differ']
      ]
    },
    {
      h: 'Real deals: salary & vendors',
      rows: [
        ['Salary', 'Research 3+ sources · enthusiasm first · one number + a reason · then pause'],
        ['The package', 'Base, bonus, equity, signing bonus, start date, remote days, title, learning budget'],
        ['Vendor TCO', 'Compare total cost over the contract: setup + yearly fees + increases + exit costs'],
        ['Vendor levers', 'Term, volume, prepay, renewal cap, setup, training, SLA credits'],
        ['Protect', 'SLA with service credits, exit clause, data export, security terms']
      ]
    },
    {
      h: 'Closing & the agreement',
      rows: [
        ['Signals', 'Concessions shrink; questions move to dates, people and next steps'],
        ['Closing moves', 'Summarise → trial close (“anything stopping us today?”) → final trade'],
        ['Write it', 'Parties, scope, price, dates, changes, exit, disputes — no vague words'],
        ['Check', 'Read it back against your notes; both sign the same version; get legal review for big contracts'],
        ['After', 'Thank them, book the kickoff, review the deal after ~90 days']
      ]
    }
  ],

  project: {
    title: 'Prepare a full negotiation plan for a real or practice deal',
    intro: 'Put the whole track into practice on one negotiation: a salary or pay review, a vendor renewal, a freelance contract, a car or a flat — or a practice case such as <b>ShopCo</b> buying support software from <b>CloudNest</b>. You will prepare the numbers, map interests, plan your opening and concessions, get ready for tough tactics, and write the agreement summary. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Pick the deal.</b> Write one sentence: who, what, and by when. Choose something real if you can — or role-play it with a friend.',
      '<b>Your numbers.</b> Improve and write down your BATNA, then your walk-away and an ambitious target. Estimate the other side’s BATNA and walk-away, and the likely ZOPA.',
      '<b>Interests.</b> List your interests and theirs behind the positions. Write three open questions to learn their priorities.',
      '<b>Value to trade.</b> List every issue (price, timing, scope, terms, risk …), rate each for you (H/M/L) and guess for them. Mark trades that are cheap for you and valuable for them.',
      '<b>Opening and concessions.</b> Decide your first offer and its reason, and a plan of shrinking concessions, each phrased “if … then …”.',
      '<b>Tough moments.</b> Write a calm reply for an extreme anchor, a deadline, a nibble and a flat “no”. If other people or another culture are involved, plan who to talk to beforehand (nemawashi) and how long it may take.',
      '<b>Close and write it.</b> Draft the agreement summary in precise words — numbers, dates, owners — plus changes and exit. After the real negotiation, compare the result with your target, walk-away and BATNA, and note one thing to do differently.'
    ],
    starter: [
      '# 1. The deal',
      'Me: [name/role] · Them: [name/role]',
      'What: [what is being agreed] · Deadline: [date]',
      '',
      '# 2. Numbers',
      'My BATNA: [what I do with no deal]',
      'My walk-away: [ ] · My target: [ ]',
      'Their BATNA (guess): [ ] · Their walk-away (guess): [ ]',
      'Likely ZOPA: [ ] to [ ]',
      '',
      '# 3. Interests',
      'Mine: [ ], [ ], [ ]',
      'Theirs (guess): [ ], [ ], [ ]',
      'Questions: [open question 1] / [2] / [3]',
      '',
      '# 4. Issues to trade   (value to me · to them)',
      '- [price]   [H · H]',
      '- [timing]  [L · H]  → trade candidate',
      '- [scope]   [M · L]',
      '',
      '# 5. Opening and concessions',
      'First offer: [ ] because [reason / data]',
      'Step 1: If [they give], then [I give]',
      'Step 2: If [ ], then [ ] (smaller)',
      '',
      '# 6. Tough moments',
      'Extreme anchor → [my calm reply]',
      'Deadline → [question to test it]',
      'Nibble → [trade or polite no]',
      '',
      '# 7. Agreement summary',
      'Parties: [ ] · Scope: [ ]',
      'Price & payment: [ ] · Dates: [ ]',
      'Changes: [ ] · Exit: [ ] · Owners: [ ]',
      '',
      '# Review afterwards',
      'Result vs target / walk-away / BATNA: [ ]',
      'One thing to do differently: [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Role-play both sides:</b> swap roles with a friend and prepare the other side’s plan too — what surprised you about their interests?',
      '<b>Value creation:</b> design three equal-value packages (MESOs) and note which one you would offer first.',
      '<b>Across cultures:</b> if the other side works in a different culture (for example a Japanese company), add a nemawashi plan and adjust your timeline and how you ask for “no”.',
      '<b>Decision record:</b> one month later, check whether the agreement is working for both sides and what you would write more precisely next time.'
    ]
  }
};
