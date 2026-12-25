/* Time & Energy Management track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People and figures are fictional examples. The Japan rules are general education as of 2026; check the official source. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'See where the time goes',
      rows: [
        ['Time audit', 'Log one normal week as you go, in 4–6 categories; compare with your plan'],
        ['Biggest gap', 'The category furthest from plan is your first target'],
        ['Leak', 'Time a category gained without anyone deciding it'],
        ['Shape', 'Count focus blocks of 2 h or more, not only total hours'],
        ['One fix', 'Change one habit per week, then audit again']
      ]
    },
    {
      h: 'Energy',
      rows: [
        ['Energy curve', 'Rate your energy 1–10 each hour for a week to find your peak and dip'],
        ['Match the task', 'Hard thinking → peak · routine → dip · people and ideas → second wind'],
        ['Four sources', 'Body, emotion, mind, meaning (a model from Loehr and Schwartz)'],
        ['Cycles', 'Pomodoro 25 + 5, a long break after 4; 50/10 or 90/20 for deep work'],
        ['Real break', 'Move, water, look away; a feed is not a rest']
      ]
    },
    {
      h: 'Priorities and planning',
      rows: [
        ['Urgent / important', 'Do now · schedule · delegate or batch · drop'],
        ['Box 2 first', 'Book important, not urgent work before the week fills up'],
        ['Weekly review', '30 minutes on Friday: look back, pick 3 outcomes, plan'],
        ['Big rocks', 'Block outcomes first, then small tasks, then a buffer of about 20%'],
        ['Planning fallacy', 'We underestimate our own tasks; plan with your real ratio (actual ÷ estimate)']
      ]
    },
    {
      h: 'Focus and flow',
      rows: [
        ['Cost of a ping', 'Reply time + refocus time; the refocus is the big part'],
        ['Attention residue', 'Part of your mind stays on the last task after a switch'],
        ['Guard the block', 'Notifications off, visible status, batch messages at set times'],
        ['Little’s Law', 'Lead time = WIP ÷ throughput (averages, stable system)'],
        ['WIP limit', 'Pull new work only when a slot frees up: stop starting, start finishing']
      ]
    },
    {
      h: 'Capacity and boundaries',
      rows: [
        ['Capacity check', 'Meetings + focus + reactive work must fit your real hours'],
        ['Meeting rules', 'No agenda, no meeting · info only → written · join your part · delegate'],
        ['Meeting cost', 'People × hours × cost per person-hour'],
        ['“No, but…”', 'Decline and offer what you can do instead'],
        ['Maker / manager', 'Cluster meetings into set afternoons; protect half-days for making'],
        ['Cut scope, not sleep', 'MoSCoW: plan Must + Should with a buffer; crunch hours leak into rework']
      ]
    },
    {
      h: 'Japan: work-style basics (as of 2026)',
      rows: [
        ['36 Agreement (サブロク協定)', 'Needed before staff work overtime'],
        ['Cap in principle', '45 h a month, 360 h a year'],
        ['Special clause', 'Above 45 h in at most 6 months a year; under 100 h a month, 80 h average over 2–6 months, 720 h a year'],
        ['Paid leave', 'Staff given 10+ days a year must take at least 5'],
        ['Check the source', 'General education only: read the official MHLW pages and your company rules']
      ]
    }
  ],
  project: {
    title: 'Redesign One Real Week',
    intro: 'You audit one real week of your own, then redesign the next one around your priorities and your energy. At the end you compare the two weeks with the same log, so you can see what worked.',
    steps: [
      '<b>Audit.</b> Log a normal week as you go, in 4–6 categories, in 30- or 60-minute blocks. Rate your energy 1–10 every hour too.',
      '<b>Find the gaps.</b> Compare actual hours with what you wanted. Write down the biggest gap, the leaks, and how many focus blocks of 2 h or more you had.',
      '<b>Draw your energy curve.</b> Average the hourly ratings and mark your peak and your dip.',
      '<b>Sort your tasks.</b> Put next week’s tasks into the four urgent / important boxes. Decide what to delegate, batch or drop.',
      '<b>Plan the week.</b> Pick 3 outcomes. Block them first in your peak hours, then small tasks, then about 20% buffer. Use your estimate ratio.',
      '<b>Cut the meeting load.</b> Apply the four meeting rules to your recurring meetings. Write one “No, but…” message.',
      '<b>Protect focus.</b> Choose your focus blocks and message batch times, and agree an urgent path with your team.',
      '<b>Run it and compare.</b> Live the new week, log it the same way, and compare: focus hours, focus blocks, overtime, energy.'
    ],
    starter: [
      '# My week redesign',
      '',
      '## Audit (week 1)',
      '- Categories:',
      '- Planned vs actual hours:',
      '- Biggest gap:',
      '- Leaks:',
      '- Focus blocks of 2 h or more:',
      '- Energy peak / dip:',
      '',
      '## Plan (week 2)',
      '- 3 outcomes:',
      '- Rock blocks (day, time):',
      '- Buffer (hours):',
      '- Meetings changed (rule used):',
      '- Focus blocks and message batch times:',
      '- Urgent path:',
      '',
      '## Compare',
      '- Focus hours: week 1 → week 2',
      '- What I keep, what I change next'
    ].join('\n'),
    done: [
      'A one-week log with planned vs actual hours per category',
      'Your energy curve with peak and dip marked',
      'Next week’s 3 outcomes blocked in the calendar before small tasks, with a buffer',
      'At least one recurring meeting changed using a named rule',
      'A comparison of week 1 and week 2 using the same log'
    ],
    stretch: [
      'Track your estimate ratio (actual ÷ estimate) for a month and plan with it.',
      'Add a WIP limit to your task board and measure lead time before and after.',
      'Run the same exercise with your team: one shared focus block and one meeting-free afternoon.'
    ]
  }
};
