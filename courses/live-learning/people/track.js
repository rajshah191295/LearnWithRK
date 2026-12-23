/* Managing People track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Leading each person',
      rows: [
        ['Situational Leadership', 'Match your style to the person’s development <b>on this task</b>: Directing → Coaching → Supporting → Delegating'],
        ['Directive vs supportive', 'Directive = tell what, how and when. Supportive = listen, encourage, involve'],
        ['Mismatches', 'Directing an expert = micromanaging. Delegating to a novice = abandoning'],
        ['Five delegation levels', 'Do as told → research and report → recommend → decide and inform → full ownership'],
        ['Choosing the level', 'Low skill or high risk → a lower level. High skill, low risk → a higher level. Check-ins shrink as trust grows'],
        ['Skill and will map', 'Low skill + keen → direct; low + low → coach; able but unsure → support; able and keen → delegate']
      ]
    },
    {
      h: 'Conversations',
      rows: [
        ['SBI feedback', '<b>Situation</b> (when, where) · <b>Behavior</b> (what you saw) · <b>Impact</b> (the effect), then ask for their view'],
        ['Feedback timing', 'Soon, while it is fresh. Criticism in private; praise the way the person likes'],
        ['One-on-ones', 'Weekly or every two weeks, 30 min, rarely moved. <b>Their</b> agenda first, yours last'],
        ['1:1 topics', 'Wins, blockers, growth, wellbeing, and feedback both ways; actions with an owner and a date'],
        ['Active listening', 'Get curious, reflect, name the feeling as a question, ask and pause, summarise and check'],
        ['Talk share', 'In a 1:1, aim to talk for less than half the time']
      ]
    },
    {
      h: 'Hard conversations & coaching',
      rows: [
        ['Three conversations', 'What happened (facts, blame) · feelings · identity (“Am I good at my job?”)'],
        ['Open well', 'Neutral and specific: facts, no labels, then “Can we talk about it?”'],
        ['Acknowledge', 'Say the feeling out loud. Acknowledging is not agreeing'],
        ['Blame → contribution', 'Ask what each of you did that led here; then agree next steps with owners and a review date'],
        ['GROW', '<b>G</b>oal → <b>R</b>eality → <b>O</b>ptions (“What else?”) → <b>W</b>ill (step, date, confidence 1–10)'],
        ['Tell ↔ ask', 'Default to asking. Tell when it is urgent, a safety issue, or the person is brand new']
      ]
    },
    {
      h: 'Motivation, goals & recognition',
      rows: [
        ['Herzberg', '<b>Hygiene</b> (pay, policies, conditions) stops dissatisfaction; <b>motivators</b> (achievement, recognition, growth) create drive'],
        ['SMART', 'Specific · Measurable · Achievable · Relevant · Time-bound'],
        ['OKRs', 'One inspiring objective + 2–4 measurable key results; team OKRs ladder up to the company’s'],
        ['KR score', '<code>(end − start) / (target − start)</code>, 0.0–1.0; about 0.7 on a stretch OKR is good'],
        ['Recognition', 'Specific (person, action, impact), timely, fitted to the person, and fairly spread, including invisible work']
      ]
    },
    {
      h: 'Hiring & reviews',
      rows: [
        ['Structured interview', 'Start from 3–4 competencies; ask every candidate the same past-behaviour questions'],
        ['Anchored scale', '1 no example · 2 vague · 3 clear, own actions · 4 clear with a measured result'],
        ['Debrief', 'Everyone submits scores first, then discuss the biggest gaps with evidence'],
        ['Recency bias', 'Rating from the last few weeks. Fix it with a monthly evidence log'],
        ['Calibration', 'Managers compare ratings and evidence side by side to correct lenient and harsh raters'],
        ['No surprises', 'Every issue in the review was already raised when it happened']
      ]
    },
    {
      h: 'Conflict',
      rows: [
        ['Thomas–Kilmann', 'Competing · Accommodating · Avoiding · Compromising · Collaborating (assertive × cooperative)'],
        ['Which style when', 'Competing: emergencies · Accommodating: it matters more to them · Avoiding: trivial or cool off · Compromising: time pressure · Collaborating: important, time to talk'],
        ['Interests, not positions', 'Ask what matters behind each demand; it is “us versus the problem”'],
        ['Between teams', 'Manager to manager in private first; agree the facts; escalate together, not alone'],
        ['Load', '<code>demand ÷ capacity</code>; above 100% the queue grows whatever people do']
      ]
    },
    {
      h: 'Real-world playbooks',
      rows: [
        ['Underperformance', 'Facts over weeks → can’t, won’t or blocked? → support plan with a number and a date → the trend decides'],
        ['Support plan', 'One target (e.g. 85% of the team median), real help, weekly check-ins, a clear close; HR only after real support'],
        ['Reorg news', 'Impact map → most affected first, in private → squads → everyone → written FAQ, all on one day'],
        ['Decided vs open', '“Not decided yet; we will tell you by Friday” beats a guess'],
        ['Inheriting a team', 'Week 1: a 1:1 with everyone (the internal candidate first) → map skill and will → approach and hours per person'],
        ['Time budget', 'Add up the hours each approach needs; if it does not fit, use mentors and delegation, not cancelled 1:1s']
      ]
    }
  ],
  project: {
    title: 'Write a people plan for one real team',
    intro: 'Put the whole track to work on a team you know: your own, one you used to be in, or a team you imagine leading. You will build a short, practical people plan: how you lead each person, how you hold 1:1s and give feedback, the team’s goals, and how you will handle one hard situation. The starter is a fill-in template; replace every <code>[ ]</code>. Use first names or initials only, and keep it private.',
    steps: [
      '<b>List the team.</b> For each person, write their main task for the next quarter.',
      '<b>Map skill and will.</b> Score each person 0–100 on skill and on will for that task. Choose an approach (directing, coaching, supporting or delegating) and the delegation level you will use.',
      '<b>Check the time budget.</b> Give each approach an hour value (for example 2 / 1.5 / 1 / 0.5 h a week). Add them up and compare with the people time you really have. Fix any gap with mentoring or delegation.',
      '<b>Design the 1:1s.</b> Choose the cadence and length, and write a shared agenda template: wins, blockers, growth, wellbeing and feedback both ways.',
      '<b>Prepare one piece of feedback.</b> Write one SBI for praise and one for something to change. Read them aloud: no labels, only what you saw and its impact.',
      '<b>Set goals.</b> Write one team objective and 2–3 key results with a start and a target. Note how you will score them.',
      '<b>Plan recognition.</b> For each person, write how they like to be thanked, and one piece of “invisible work” you will notice this month.',
      '<b>Pick one hard situation.</b> An underperformance case, a conflict, a reorg or a difficult conversation. Plan it with the steps from the lesson: facts, diagnosis, opening sentence, options with numbers, next steps and a review date.',
      '<b>Review in 4 weeks.</b> Move people on the map, update the hours, and write what worked and what you will change.'
    ],
    starter: [
      '# 1. Team and approach',
      'Name · main task · skill/will · approach · delegation level · h/week',
      '[ ] · [ ] · [ ]/[ ] · [ ] · [1–5] · [ ]',
      '[ ] · [ ] · [ ]/[ ] · [ ] · [1–5] · [ ]',
      'Total: [ ] h a week · available: [ ] h · fix: [ ]',
      '',
      '# 2. One-on-ones',
      'Cadence: [weekly / every 2 weeks] · Length: [ ] min',
      'Agenda: their topics · wins · blockers · growth · wellbeing · feedback ⇄',
      '',
      '# 3. Feedback (SBI)',
      'Praise: In [situation], you [behavior]; [impact].',
      'Change: In [situation], you [behavior]; [impact]. How did it look to you?',
      '',
      '# 4. Goals (OKR)',
      'Objective: “[ ]”',
      'KR1: [ ] → [ ] · KR2: [ ] → [ ] · KR3: [ ] → [ ]',
      '',
      '# 5. Recognition',
      '[Name]: likes [public / private / a new challenge] · invisible work: [ ]',
      '',
      '# 6. One hard situation',
      'Facts: [ ]',
      'Cause: [can’t / won’t / blocked / interests: ]',
      'Opening sentence: “[ ]”',
      'Options with numbers: A [ ] · B [ ] · C [ ]',
      'Next steps (owner, date): [ ] · Review on: [ ]',
      '',
      '# 7. Four-week review',
      'Moved on the map: [ ] · Hours now: [ ] · Keep / change: [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Ask for feedback on you:</b> in your next 1:1s ask “What could I do better for you?” and write down the answers without arguing. Pick one change and tell people you are making it.',
      '<b>Run a calibration:</b> rate each person’s year against their goals, then compare your ratings with another manager’s and adjust where the evidence says so.',
      '<b>Practise a structured interview:</b> write 4 competencies and one past-behaviour question for each, with an anchored 1–4 scale, for a role on your team.',
      '<b>Measure one thing:</b> pick a number your plan should move (waiting time, a satisfaction score, a team health check) and track it for a quarter.'
    ]
  }
};
