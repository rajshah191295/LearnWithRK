/* Productivity & Habits track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons (Foundations → Real world). General education; not medical advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Habits',
      rows: [
        ['Habit loop', 'Cue (the trigger) → routine (the behaviour) → reward (the payoff); each loop makes the link stronger'],
        ['Five common cues', 'Time · place · feeling · other people · the action just before'],
        ['Change a habit', 'Keep the cue and the reward, swap the routine for a better one'],
        ['Build a habit', 'Anchor it (“After I ___, I will ___”), start tiny (2 minutes), make it easy, reward it right away'],
        ['Break a habit', 'Add friction: hide it, log out, put it in another room'],
        ['How long', 'One study (Lally et al., 2010): 18–254 days, median about 66; missing one day did not undo progress']
      ]
    },
    {
      h: 'Priorities & time',
      rows: [
        ['Eisenhower matrix', 'Do (urgent + important) · schedule (important) · delegate or batch (urgent) · drop (neither)'],
        ['Quadrant 2', 'Planning, learning, relationships: important but never urgent — book time for it or urgent work wins'],
        ['Urgency trap', 'Urgent tasks feel important; ask “what happens if this waits a day?”'],
        ['Top 3', 'Pick three outcomes a day (or a week), at least one from quadrant 2'],
        ['Time-blocking', 'Fixed events first → best hours for the most important task → batch shallow work → leave a buffer'],
        ['Planning fallacy', 'We often underestimate; add 25–50% to estimates and re-plan when the day changes']
      ]
    },
    {
      h: 'Focus & energy',
      rows: [
        ['Deep work', 'Hard thinking with no distractions (Cal Newport) — one task, 60–90 min, at your high-energy hours'],
        ['Attention residue', 'After a switch, part of your mind stays on the last task (Sophie Leroy); fewer switches, more focus'],
        ['Remove distractions', 'Phone in another room, notifications off, chat and email closed, a “focusing until…” status'],
        ['Energy sources', 'Body (sleep, food, movement) · emotions · mind (one thing at a time) · purpose'],
        ['Match task to energy', 'High: hard, creative work · medium: meetings · low: email and admin'],
        ['Work in waves', 'Focus 60–90 min, then a real break: walk, water, daylight']
      ]
    },
    {
      h: 'Boundaries',
      rows: [
        ['Why say no', 'Every yes spends time you can’t use twice; a kind no protects your top priorities'],
        ['Pause first', '“Let me check and come back to you by 3 pm” — then check your priorities'],
        ['Positive no', 'Yes (to what you protect) → no (to the request) → yes (an alternative) — William Ury'],
        ['Trade-offs', 'Ask your manager: “I can do X if Y moves to next week — which matters more?”'],
        ['Avoid', 'Long excuses, white lies, and a vague “maybe” that turns into a late no'],
        ['Meetings too', 'Decline or ask for the agenda; offer to read the notes instead']
      ]
    },
    {
      h: 'Task systems & the weekly review',
      rows: [
        ['Capture', 'Everything into one inbox you always carry — get open loops out of your head'],
        ['Clarify', 'Not actionable → trash, reference, someday/maybe · actionable → the very next action'],
        ['2-minute rule', 'If it takes under 2 minutes, do it now; else delegate, calendar it, or put it on the next-actions list'],
        ['Projects', 'Anything with 2+ steps; every project needs one next action written as a verb'],
        ['Weekly review', 'Get clear (inboxes to zero, mind sweep) → get current (look back, look ahead 2 weeks, projects, waiting-for) → get creative (someday, top 3, block time) → reflect'],
        ['Make it stick', 'Same 30–60 min slot each week, protected like a meeting']
      ]
    },
    {
      h: 'Procrastination & burnout',
      rows: [
        ['Procrastination', 'Mostly mood repair: escaping a task that feels bad — not laziness'],
        ['Motivation formula', '(Expectancy × Value) ÷ (Impulsiveness × Delay) — Piers Steel; pull the weakest lever'],
        ['Fixes', 'Shrink the first step · set a closer mini-deadline · pair it with something enjoyable · add friction to distractions · “If it is 9:00, then I open the report”'],
        ['Burnout signs', 'Exhaustion, cynicism, less efficacy — demands outweighing resources for months (WHO ICD-11: a work-related phenomenon)'],
        ['Six areas', 'Workload · control · reward · community · fairness · values (Maslach & Leiter) — find the mismatch, fix the work'],
        ['Get help', 'If signs last weeks or sleep and mood suffer, see a doctor, counsellor or your EAP; if you feel unsafe, get urgent help now']
      ]
    },
    {
      h: 'Meetings',
      rows: [
        ['The test', 'Meet to decide, create or connect; status and FYI → write it instead'],
        ['Cost', 'People × hours = person-hours (8 people × 1 h = 8 h a week ≈ 368 h a year)'],
        ['Audit', 'Each recurring meeting: keep · shorten · make async · drop; default 25 / 50 min'],
        ['Design', 'One-line purpose ending in a decision · timed agenda sent 2 days before · invite only deciders and contributors'],
        ['Run', 'Start on time, restate the outcome, a timekeeper, a parking lot, capture decisions + owners + dates live'],
        ['Follow through', 'Notes the same day (within 24 h); re-audit the calendar every quarter']
      ]
    },
    {
      h: 'Your personal system',
      rows: [
        ['Parts', 'Inbox (capture) → clarify → tasks · calendar (fixed-time + focus blocks) · reference · trash'],
        ['One home', 'Every item lives in exactly one place; fewer tools beat more features'],
        ['Daily', '10-min morning plan (calendar, top 3, focus blocks) + 10-min shutdown (capture, glance at tomorrow, “done”)'],
        ['Weekly & quarterly', 'Weekly review (45 min) · quarterly goals and roles check — what to start, keep, stop'],
        ['Make it easy', 'Clear cue, low friction for the right action, small reward; more friction for distractions'],
        ['Test like a product', 'Run it for a week, log friction without blame, keep what works, fix one thing, repeat']
      ]
    }
  ],
  project: {
    title: 'Design and run a one-week personal productivity system',
    intro: 'Put the whole track into practice. You will design a simple personal system on one page, run it for five working days, track what actually happened, and finish with a weekly review that decides the one change you make next. The starter below is a fill-in template; replace every <code>[ ]</code>. Keep it small: a system you actually use beats a perfect one you abandon.',
    steps: [
      '<b>Brain dump.</b> Spend 15 minutes writing every open loop you can think of — work, home, people, ideas. Count them and note where they currently live (email flags, apps, notes, your head).',
      '<b>Design the parts.</b> Choose one capture inbox you always carry, one task list, the calendar (fixed-time items and focus blocks only) and one place for reference notes. Write down which tools you will <i>stop</i> using for tasks.',
      '<b>Clarify and prioritise.</b> Process the brain dump: trash, reference, someday/maybe, or a next action written as a verb. Sort the actions with the Eisenhower matrix and pick the week’s top 3 outcomes (at least one important-but-not-urgent).',
      '<b>Time-block the week.</b> Place fixed events first, then focus blocks for the top 3 at your high-energy hours, slots for email and chat, and a daily buffer. Pad estimates by 25–50%.',
      '<b>Design two habits.</b> A 10-minute morning plan and a 10-minute shutdown. For each: the cue, how you make it easy, and the reward. Add friction to your biggest distraction.',
      '<b>Protect the week.</b> Audit your recurring meetings (keep / shorten / async / drop) and prepare one kind “no” or trade-off sentence for new requests.',
      '<b>Run it and track it.</b> Each day, tick: inbox to zero, top 3 written, focus block kept, shutdown done. Log friction in one line — no blame, just data. Note your energy (1–5) morning and afternoon.',
      '<b>Weekly review.</b> On day 5, run a 45-minute review: get clear, get current, get creative, reflect. Calculate your completion rates, keep what worked, and choose <b>one</b> change for next week.'
    ],
    starter: [
      '# 1. Brain dump',
      'Open loops: [count]   Places they live: [list]',
      '',
      '# 2. My system',
      'Capture inbox: [e.g. phone notes widget + paper pad]',
      'Task list: [one app or notebook]',
      'Calendar: fixed-time items + focus blocks only',
      'Reference: [notes app / folder]',
      'Stop using for tasks: [tools]',
      '',
      '# 3. This week’s top 3 outcomes',
      '1. [outcome] — quadrant [1/2]',
      '2. [outcome]',
      '3. [outcome]',
      '',
      '# 4. Time blocks',
      'Mon [time]–[time] focus: [outcome]',
      'Tue [time]–[time] focus: [outcome]',
      'Email + chat slots: [times]   Buffer: [time]',
      '',
      '# 5. Habits',
      'Morning plan · cue: [ ] · easy: [ ] · reward: [ ]',
      'Shutdown · cue: [ ] · easy: [ ] · reward: [ ]',
      'Friction for my top distraction: [ ]',
      '',
      '# 6. Protect the week',
      'Meeting audit: [meeting] → keep / shorten / async / drop',
      'My kind no: “[ ]”',
      '',
      '# 7. Tracker (✓ / ✗)          Mon Tue Wed Thu Fri',
      'Inbox to zero                 [ ] [ ] [ ] [ ] [ ]',
      'Top 3 written                 [ ] [ ] [ ] [ ] [ ]',
      'Focus block kept              [ ] [ ] [ ] [ ] [ ]',
      'Shutdown done                 [ ] [ ] [ ] [ ] [ ]',
      'Energy am/pm (1–5)            [ ] [ ] [ ] [ ] [ ]',
      'Friction log: [day] [what got in the way]',
      '',
      '# 8. Weekly review',
      'What went well: [ ]',
      'What got in the way: [ ]',
      'Keep: [ ]   Fix one thing: [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Week two:</b> run the system again with your one change and compare the tracker rates — did the change help?',
      '<b>Energy map:</b> use your 1–5 energy scores to move your focus blocks to your real peak hours.',
      '<b>Team version:</b> agree with your team where tasks live, which meetings stay, and when people are “focusing — reply later”.',
      '<b>Quarterly check:</b> after a month, spend two hours on goals and roles: what to start, keep and stop. If you notice signs of burnout that last for weeks, talk to your manager and a professional.'
    ]
  }
};
