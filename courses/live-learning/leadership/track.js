/* Leadership & Strategy track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons (core, mid, adv, pro). Models are named after their usual authors; all examples are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Leading vs managing',
      rows: [
        ['Kotter’s split', 'Management copes with complexity (plan, organise, control); leadership copes with change (set direction, align, motivate)'],
        ['You need both', 'Over-managed, under-led → orderly but stuck · over-led, under-managed → exciting chaos'],
        ['When change hits', 'Management keeps today’s plan running; leadership asks “is it still the right plan?”'],
        ['Check your week', 'Look at where your hours go; protect time to lead, not just to run things']
      ]
    },
    {
      h: 'Vision, purpose & OKRs',
      rows: [
        ['Three layers', 'Purpose (why we exist, who we help) → Vision (a clear picture of the future, by when) → Plan (this year)'],
        ['Good vision', 'A picture you can see · why it matters · a date · short to remember · linked to daily work; write it with the team'],
        ['Line of sight', 'Can each person say how their work helps? (Sinek: start with why)'],
        ['OKRs', 'Objective = qualitative, inspiring · 2–5 Key Results = measurable outcomes “from X to Y by a date”, not tasks'],
        ['Scoring', '(actual − start) ÷ (target − start), 0.0–1.0; about 0.7 is healthy for stretch goals; keep scores separate from pay'],
        ['Check-ins', 'Weekly progress + confidence; change the initiatives, not the goal']
      ]
    },
    {
      h: 'Delegation & decision rights',
      rows: [
        ['Delegate outcomes', 'Outcome (what “done” looks like) · why · deadline and limits · authority level · check-in points'],
        ['Five levels', '1 Tell · 2 Recommend · 3 Consult · 4 Act & inform · 5 Own it — match the level to the person'],
        ['Traps', 'Dumping (no context) · micromanaging (taking it back) · upward delegation → ask “What do you suggest?”'],
        ['RACI', 'R does the work · A owns the result (final yes/no) · C asked before · I told after'],
        ['RACI checks', 'Exactly one A and at least one R per row · few Cs · too many Rs in a column = overload'],
        ['Similar tools', 'DACI, RAPID — agree it together, revisit when the team changes']
      ]
    },
    {
      h: 'Coaching style',
      rows: [
        ['Goleman’s six styles', 'Directive, visionary, affiliative, democratic, pacesetting, coaching — coaching is often the least used'],
        ['GROW (Whitmore)', 'Goal “What would a good result be?” · Reality · Options “What else?” · Way forward “What will you do, and when?”'],
        ['Tell instead when…', 'A crisis or safety issue · someone new who lacks the skill · a quick fact they just need'],
        ['Habits', 'Ask first, advise later · stay quiet a little longer · offer ideas as options, not orders']
      ]
    },
    {
      h: 'Change, strategy & influence',
      rows: [
        ['Kotter’s 8 steps', 'Urgency · guiding coalition · strategic vision · volunteer army · remove barriers · short-term wins · sustain acceleration · make it stick'],
        ['Why change fails', 'No urgency · announced, never explained · victory declared too early; listen to resistance — it often holds information'],
        ['Playing to Win', 'Lafley & Martin: winning aspiration · where to play · how to win · capabilities · management systems'],
        ['Rumelt’s kernel', 'Diagnosis → guiding policy → coherent actions; a goal (“grow 20%”) is not a strategy'],
        ['Test a strategy', 'What will we NOT do? Is the opposite also sensible? Then it is a real choice'],
        ['Power & politics', 'French & Raven: positional (legitimate, reward, coercive) vs personal (expert, referent) · map stakeholders by power × interest · talk 1:1 before the big meeting']
      ]
    },
    {
      h: 'Your first 90 days',
      rows: [
        ['Promote yourself', 'Let go of the old job: your value is now the team’s results (Watkins, The First 90 Days)'],
        ['Learn fast', 'Listening tour: 1:1s with team, boss, peers, customers — same 3 questions; look for themes, not one loud voice'],
        ['STARS', 'Start-up · Turnaround · Accelerated growth · Realignment · Sustaining success — each needs a different first move'],
        ['Your boss', 'Talk about situation, expectations, style, resources, your growth; write down 3 goals for day 90'],
        ['Early wins', '1–2 visible problems the team cares about; high impact ÷ effort; won with the team, not as a hero'],
        ['30-60-90', 'Days 1–30 learn · 31–60 first wins · 61–90 build the team and systems']
      ]
    },
    {
      h: 'Leading through a crisis',
      rows: [
        ['Priorities', 'People and safety → stop the harm → restore → explain and learn'],
        ['Take charge', 'One incident lead · roles: fixers, communicator, scribe · one channel, one log'],
        ['Status update', 'Known · not known yet · doing · time of the next update — and keep it, even with no news'],
        ['Decide fast, safely', 'Reversible moves (two-way doors) fast; slow down on one-way doors; in chaos: act → sense → respond (Cynefin)'],
        ['People', 'Shifts of a few hours with written handovers · breaks and food · show calm, name the stress'],
        ['Afterwards', 'Blameless review: what happened, why, what changes (owners + dates) · thank people · fix the system, not the person']
      ]
    },
    {
      h: 'Growing future leaders',
      rows: [
        ['Leadership pipeline', 'Charan, Drotter & Noel: each turn (self → others → managers → function) needs new skills, time use and values'],
        ['Biggest trap', 'New leads still doing the old job — faster today, a bottleneck forever'],
        ['Spot potential', '✓ learns fast, good judgement, lifts others, wants the role · ✗ loudest voice, best coder, “looks like us”'],
        ['9-box', 'Performance × potential — a conversation starter: bring evidence, calibrate with peers, check for bias'],
        ['70-20-10', 'Most growth from stretch work, then coaching and feedback, then courses (a rule of thumb)'],
        ['Succession', 'At least one “ready soon” person per key role; ask people about their goals — offer an expert path too']
      ]
    }
  ],
  project: {
    title: 'Write a one-page vision, 3 OKRs and a 90-day plan for your team',
    intro: 'Put the whole track together for a real team you lead (or would like to lead) — or for the fictional <b>Checkout team at ShopCo</b>. You will write a short purpose and vision, turn it into three OKRs, decide who decides what, and plan your first 90 days, including how you will grow people and handle a bad day. The starter below is a fill-in template; replace every <code>[ ]</code>. Keep the whole thing to one page.',
    steps: [
      '<b>Listen first.</b> Before writing anything, have 3–5 short 1:1s (team members, your manager, a customer of your team). Ask the same three questions: what works, what doesn’t, what would you change? Note the top 2–3 themes.',
      '<b>Diagnose.</b> Pick the STARS situation that fits best and write one sentence on why. Note what this means for your first move.',
      '<b>Purpose and vision.</b> Write one line of purpose (why the team exists, who it helps) and a 2–3 line vision: a picture of the future you can see, with a date. Test it: could each person say how their work helps?',
      '<b>Three OKRs.</b> For each objective, write 2–3 key results as outcomes “from X to Y by [date]” — not tasks. Add one or two initiatives you will try. Decide when you will check in weekly.',
      '<b>Who decides.</b> List 3–4 key decisions and make a tiny RACI: exactly one A per row. Pick a delegation level (1–5) for one task you will hand off, and who it will grow.',
      '<b>90-day plan.</b> Days 1–30 learn, 31–60 first wins (1–2, owned by the team), 61–90 build. Include one strategic choice: what will the team NOT do this quarter?',
      '<b>People and resilience.</b> Name one person to stretch (70-20-10) and one coaching habit for yourself (e.g. GROW in 1:1s). Write your first three moves if a crisis hits: lead, roles, first update.',
      '<b>Share and adjust.</b> Show the page to your team and manager, ask what is unclear or wrong, and change it. Agree the day-90 goals with your manager in writing.'
    ],
    starter: [
      '# 0. What I heard (3–5 conversations)',
      '- Theme 1: [ ]',
      '- Theme 2: [ ]',
      'Situation (STARS): [ ] because [ ]',
      '',
      '# 1. Purpose and vision',
      'Purpose: we exist to [ ] for [who]',
      'Vision (by [date]): [a picture you can see]',
      '',
      '# 2. OKRs for [quarter]',
      'O1: [inspiring objective]',
      '- KR1: [metric] from [X] to [Y] by [date]',
      '- KR2: [metric] from [X] to [Y] by [date]',
      '- Initiative: [ ]',
      'O2: [ ]',
      'O3: [ ]',
      'Weekly check-in: [day] · progress + confidence',
      '',
      '# 3. Who decides (RACI)',
      '- [decision]: A [ ] · R [ ] · C [ ] · I [ ]',
      '- [decision]: A [ ] · R [ ] · C [ ] · I [ ]',
      'Delegating: [task] to [name] at level [1–5]',
      '',
      '# 4. 90-day plan',
      'Days 1–30 learn: [ ]',
      'Days 31–60 first wins: [win A] · [win B] — owned by [names]',
      'Days 61–90 build: [ ]',
      'We will NOT: [ ]',
      '',
      '# 5. Growing people',
      'Stretch for [name]: 70% [ ] · 20% [ ] · 10% [ ]',
      'My coaching habit: [ ]',
      '',
      '# 6. If a crisis hits',
      'Incident lead: [ ] · communicator: [ ] · first update within [ ] min'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Score yourself:</b> at the end of the quarter, score each key result with (actual − start) ÷ (target − start). Around 0.7 on stretch goals is healthy; all 1.0 may mean the goals were too safe.',
      '<b>Change plan:</b> if your vision needs a real change, map it to Kotter’s first four steps — who is your guiding coalition, and how will you create urgency without fear?',
      '<b>Stakeholder map:</b> place 6–8 stakeholders on a power × interest grid and plan one 1:1 with each high-power person before you present the plan.',
      '<b>Fire drill:</b> run a 20-minute practice incident with the team: name a lead, split roles and write the first status update together.',
      '<b>Succession check:</b> for your own role, who could be “ready soon”? Write one stretch step for them this month.'
    ]
  }
};
