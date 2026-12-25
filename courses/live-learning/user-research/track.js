/* User Research track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People and companies are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Why and when',
      rows: [
        ['User research', 'Learning about users’ goals, problems and behaviour to guide product decisions'],
        ['Riskiest assumption', 'The guess that would sink the idea if wrong; test it first'],
        ['Generative', 'Finds problems worth solving (interviews, field visits)'],
        ['Evaluative', 'Checks whether a design works (usability tests, A/B tests)'],
        ['Continuous', 'Small, regular contact with users beats one big study a year']
      ]
    },
    {
      h: 'Pick a method',
      rows: [
        ['Say + why', 'Interviews'],
        ['Say + how many', 'Surveys'],
        ['Do + why', 'Usability tests, field observation'],
        ['Do + how many', 'Analytics, A/B tests'],
        ['Say–do gap', 'People predict their behaviour badly; prefer what they did']
      ]
    },
    {
      h: 'Interviews',
      rows: [
        ['Good questions', 'Neutral · about the past · open · one thing at a time'],
        ['Avoid', 'Leading (“Don’t you love…”), future guesses (“Would you pay…”), yes/no'],
        ['Probe', '“Why was that?” · “Can you show me?” · a few seconds of silence'],
        ['Five parts', 'Welcome and consent → warm-up → main story → deep dive → wrap-up'],
        ['Talk ratio', 'Participant about 80%, moderator about 20%; a second person takes notes']
      ]
    },
    {
      h: 'Tests and surveys',
      rows: [
        ['Usability task', 'A goal in the user’s words, not the click path'],
        ['Think aloud', 'Participants say what they look for; you do not help'],
        ['Five users', 'About 84% of issues for one user group (31% per user on average); then fix and retest'],
        ['Survey questions', 'One idea each, balanced scale, no leading words'],
        ['Margin of error', '≈ 1.96 × √(p(1−p)/n); 400 replies ≈ ±4.9 points; it ignores non-response bias']
      ]
    },
    {
      h: 'Synthesis and ethics',
      rows: [
        ['Affinity map', 'One observation per note, group bottom-up, name groups with sentences'],
        ['Count people', '“6 of 8 people”, not “lots of notes”'],
        ['Insight', 'What we saw + why it happens + so what for the product'],
        ['Bias', 'Mixed sample, a second reader, write down what would prove you wrong'],
        ['Consent and data', 'Clear consent, P-codes not names, delete raw recordings on a set date; in Japan the APPI applies (check the official guidance)']
      ]
    },
    {
      h: 'Real projects',
      rows: [
        ['Plan', 'Decision → research questions → smallest study → dates on one page, signed'],
        ['Recruit', 'Screen by behaviour; over-recruit (book 8 for 6); start on day 1'],
        ['Japan', 'Polite script, one-to-one sessions, watch behaviour, indirect questions, phones first, 謝礼 stated up front'],
        ['Prioritise', 'Score = severity × reach, then sort by effort: fix now / plan it / backlog'],
        ['Close the loop', 'Readout with clips → decision log with owners → measure after release']
      ]
    }
  ],
  project: {
    title: 'A Mini Research Study, Start to Decision',
    intro: 'Run a small, real study on an app or website you use (or a friend’s product): plan it, talk to five people, test one flow, and turn what you learn into ranked recommendations. It takes about a week of part-time work.',
    steps: [
      '<b>Pick the decision.</b> Write one decision the study will support (for example “Should the gym app add class reminders?”).',
      '<b>List assumptions.</b> Write 3–5 assumptions behind it and mark the riskiest.',
      '<b>Write the one-page plan.</b> Research questions, method, who you will talk to, dates and risks.',
      '<b>Recruit five people.</b> Screen by recent behaviour; book one extra in case someone cancels.',
      '<b>Interview and test.</b> 30 minutes each: the story of the last time they had the problem, then 2–3 usability tasks with think-aloud.',
      '<b>Synthesise.</b> One observation per note, group them, count people per theme, write 2–3 insights (what + why + so what).',
      '<b>Prioritise and recommend.</b> Score issues by severity × reach, sort by effort, and write one recommendation per top finding.'
    ],
    starter: [
      '# Research plan',
      'Decision: ...',
      'Riskiest assumption: ...',
      'Research questions:',
      '- ...',
      'Method: 5 interviews (30 min) + 3 usability tasks',
      'Participants: people who ... in the last 30 days',
      'Dates: recruit day 1–2 · sessions day 3–5 · synthesis day 6 · readout day 7',
      'Consent: what is recorded, who sees it, stop any time',
      '',
      '# Findings',
      '| # | Finding | Severity (1-3) | Reach % | Score | Effort | Recommendation |'
    ].join('\n'),
    lang: 'notes',
    done: [
      'The plan names one decision and at least two research questions.',
      'Five sessions are done with consent, and notes use P1–P5, not names.',
      'Every interview question is neutral, open and about the past.',
      'Each insight has what + why + so what and says how many of the 5 people showed it.',
      'The findings table has scores, effort and one recommendation per top finding.'
    ],
    stretch: [
      'Add a short survey to measure how common your top finding is, and state its margin of error.',
      'Repeat the usability tasks with three new people after a fix, and compare success rates.',
      'Run one session in Japanese, or with an older participant, and note what you changed in your approach.'
    ]
  }
};
