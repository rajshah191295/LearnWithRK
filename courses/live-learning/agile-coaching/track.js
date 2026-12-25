/* Agile Coaching & Scrum Master track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Contract and labour points are education only: check the official source. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Scrum in one table',
      rows: [
        ['Accountabilities', 'Product Owner (value, backlog order) · Scrum Master (Scrum works, team improves) · Developers (a Done Increment each Sprint)'],
        ['Events', 'Sprint (≤ 1 month) · Sprint Planning · Daily Scrum (15 min) · Sprint Review · Sprint Retrospective'],
        ['Timeboxes (one-month Sprint)', 'Planning ≤ 8 h · Review ≤ 4 h · Retro ≤ 3 h; usually shorter for shorter Sprints'],
        ['Artifacts → commitments', 'Product Backlog → Product Goal · Sprint Backlog → Sprint Goal · Increment → Definition of Done'],
        ['Empiricism', 'Transparency → inspection → adaptation; values: commitment, focus, openness, respect, courage'],
        ['Unfinished work', 'Not part of the Increment; it returns to the Product Backlog. Sprints are never extended']
      ]
    },
    {
      h: 'Scrum Master stances',
      rows: [
        ['Teacher', 'Knowledge is missing: explain what and why'],
        ['Facilitator', 'A group must decide: give structure, time-box, keep it neutral'],
        ['Coach', 'The answer is in them: ask open questions, listen, let them choose'],
        ['Mentor', 'Share your own experience as one option, not the rule'],
        ['Impediment remover', 'The block is beyond the team: make it visible, propose, escalate with data'],
        ['Change agent', 'The system causes it: work with managers on structure and policy']
      ]
    },
    {
      h: 'Facilitating the events',
      rows: [
        ['Planning', 'Goal first → forecast = average velocity × availability → select for the goal → Developers plan tasks'],
        ['Daily Scrum', 'Sprint Goal visible · walk the board right to left · blocked items first · parking lot'],
        ['Retro phases', 'Set the stage · gather data · generate insights · decide what to do · close'],
        ['Retro actions', 'One or two, each with an owner and a check date, in the next Sprint Backlog'],
        ['Review', 'Working software and a conversation about what next, not a slide show']
      ]
    },
    {
      h: 'Coaching and flow',
      rows: [
        ['GROW', 'Goal · Reality (facts, no blame) · Options (“what else?”) · Will (step + date)'],
        ['Open questions', 'What…? How…? What else…? Avoid “Don’t you think…?” and “Why didn’t you…?”'],
        ['Little’s Law', 'Average cycle time = average WIP ÷ average throughput (stable system)'],
        ['85th percentile', '85% of items finished within this many days; better than an average for promises'],
        ['Forecast', 'Remaining items ÷ throughput range → “4 to 7 weeks”, updated weekly'],
        ['Stop starting', 'A WIP limit: new work starts only when something finishes']
      ]
    },
    {
      h: 'Scaling, stakeholders and Japan',
      rows: [
        ['Paths', 'n × (n − 1) ÷ 2: 7 people → 21, 30 people → 435'],
        ['Descale first', 'Feature teams, one Product Backlog, one Definition of Done, one integrated Increment'],
        ['Frameworks', 'Nexus (3–9 teams) · LeSS (one PO and backlog, up to 8 teams) · SAFe (trains of about 50–125 people)'],
        ['Goodhart’s law', 'A measure that becomes a target stops measuring: never compare velocity across teams'],
        ['Contracts in Japan', '請負 = finished result · 準委任 = skilled work; IPA agile model contract (2020) uses 準委任. Education only: check official sources'],
        ['Japanese habits', '報連相 → Review, Daily Scrum, refinement · 根回し before big decisions, decide in the open · agree PO decision rights vs 稟議']
      ]
    }
  ],
  project: {
    title: 'A 30-day Scrum Master plan for a struggling team',
    intro: 'You join a team of 6 at a fictional company as its new Scrum Master. Their Sprints often miss the goal, Retros produce no change and a manager compares their velocity with other teams. Write a practical plan for your first 30 days, with the evidence you will collect and the changes you will try.',
    steps: [
      '<b>Observe first (week 1).</b> Attend every event without changing anything. Note timeboxes, who speaks, whether the Sprint Goal is mentioned, and how work flows on the board.',
      '<b>Collect numbers.</b> From the last 3–5 Sprints: Sprint Goals met, items Done, WIP, cycle times (median and 85th percentile), Retro actions done, and open impediments with their age.',
      '<b>Talk one to one.</b> Meet the Product Owner, each Developer and the manager. Use open questions: what works, what frustrates you, what would a great Sprint look like?',
      '<b>Pick three focus areas.</b> For example: a WIP limit, a new Daily Scrum format, and a forecast the manager can use instead of velocity. Write why, using your numbers.',
      '<b>Design experiments.</b> For each focus area: what changes, for how long (1–2 Sprints), how you will measure it and how to stop if it does not help.',
      '<b>Plan the stakeholder conversation.</b> Write how you will find the manager’s real need behind the velocity comparison and what you will offer instead.',
      '<b>Review on day 30.</b> Compare the numbers before and after, and list what you will keep, change or drop.'
    ],
    starter: [
      '# 30-day Scrum Master plan · Team ____',
      '',
      '## What I observed (week 1)',
      '- Planning:',
      '- Daily Scrum:',
      '- Review / Retro:',
      '',
      '## Numbers (last 3–5 Sprints)',
      '| Sprint | Goal met? | Items Done | Avg WIP | 85th pct cycle time | Retro actions done |',
      '|---|---|---|---|---|---|',
      '',
      '## Focus areas and experiments',
      '1. Problem: ____  Experiment: ____  Measure: ____  Duration: ____',
      '2.',
      '3.',
      '',
      '## Stakeholder plan',
      '- Their real need:',
      '- What I will offer:',
      '',
      '## Day-30 review',
      '- Keep / change / drop:'
    ].join('\n'),
    done: [
      'The plan starts with at least one week of observation before any change',
      'It uses at least four numbers from real Sprints (goals met, items Done, cycle time, actions done)',
      'Each of the three experiments has a duration, a measure and a way to stop',
      'The stakeholder plan names the manager’s real need and an alternative to velocity comparison',
      'At least one change is chosen by the team itself, for example through a Retrospective'
    ],
    stretch: [
      'Add a short GROW conversation plan for the Product Owner.',
      'Write a one-page forecast for the next release, with a range, using throughput.',
      'Adapt the plan for a Japanese client project: contract type, decision rights and 報連相.'
    ]
  }
};
