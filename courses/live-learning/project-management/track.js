/* Project Management track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons (core + intermediate by builder A, advanced + real world by builder B). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Projects & the charter',
      rows: [
        ['Project', 'Temporary (clear start and end) and unique; produces a product, service or result. Operations = ongoing, repeating work'],
        ['Triple constraint', 'Scope, time, cost — with quality inside. Change one and the others move; a fixed date means trading scope or cost'],
        ['Process groups (PMI)', 'Initiate · plan · execute · close, with monitor & control running throughout'],
        ['Charter', 'Why, goal, sponsor, PM, budget, dates, success criteria — signed by the sponsor as the go-ahead'],
        ['Baseline', 'The approved scope, schedule and cost that progress is measured against']
      ]
    },
    {
      h: 'Scope & estimating',
      rows: [
        ['WBS', 'Break ALL scope into deliverables (nouns): project → major deliverables → work packages'],
        ['100% rule · 8/80 rule', 'Children add up to exactly the parent · work packages of roughly 8–80 hours'],
        ['WBS dictionary', 'Per package: scope, owner, “done when”. Include project management work itself'],
        ['Three-point', 'Optimistic O, most likely M, pessimistic P · triangular (O+M+P)/3 · PERT (O+4M+P)/6'],
        ['Spread', 'σ ≈ (P − O)/6; along a path means add and variances (σ²) add · mean + 1σ ≈ 84%, + 2σ ≈ 98%'],
        ['Habits', 'Estimate with the people doing the work, write assumptions down, re-estimate as you learn']
      ]
    },
    {
      h: 'Schedule & critical path',
      rows: [
        ['Forward pass', 'ES = latest EF of predecessors · EF = ES + duration'],
        ['Backward pass', 'LF = earliest LS of successors · LS = LF − duration'],
        ['Float', 'LS − ES: how far a task can slip without delaying the end'],
        ['Critical path', 'Float = 0; the longest path sets the end date — late on it means the project is late'],
        ['Compress', 'Crash (add people to critical tasks, costs more) · fast-track (overlap tasks, more risk) · watch near-critical paths']
      ]
    },
    {
      h: 'Risks & stakeholders',
      rows: [
        ['Risk vs issue', 'Risk: uncertain future event (cause → risk → effect) · issue: already happened'],
        ['Score', 'Probability × impact (1–5): 15+ red · 8–14 amber · ≤ 7 green · review weekly, watch triggers'],
        ['Responses', 'Threats: avoid · transfer · mitigate · accept · opportunities: exploit · share · enhance · accept'],
        ['Reserve', 'Expected value = probability × cost, for the risks you accept'],
        ['Power × interest', 'Manage closely · keep satisfied · keep informed · monitor'],
        ['Communication plan', 'Who, what, how, how often, owner · interactive, push and pull channels · revisit monthly']
      ]
    },
    {
      h: 'Earned value',
      rows: [
        ['PV · EV · AC', 'Planned value (work scheduled) · earned value (budget of work done) · actual cost (what it cost)'],
        ['Variances', 'SV = EV − PV · CV = EV − AC (negative = bad)'],
        ['Indexes', 'SPI = EV / PV · CPI = EV / AC (below 1 = bad)'],
        ['Forecasts', 'EAC = BAC / CPI · ETC = EAC − AC · VAC = BAC − EAC · TCPI = (BAC − EV) / (BAC − AC)'],
        ['Example', 'BAC 100, PV 50, EV 40, AC 48 → SPI 0.80, CPI ≈ 0.83, EAC ≈ 120'],
        ['Honest EV', 'Credit finished packages only (0/100 or 50/50) and report in a plain sentence with a proposal']
      ]
    },
    {
      h: 'Change & quality',
      rows: [
        ['Change flow', 'Request in writing → log with an ID → impact (scope, time, cost, risk, quality) → options → decide → update baseline → tell'],
        ['Thresholds', 'Agreed at kickoff: e.g. ≤ 1 day and no cost → PM; bigger → sponsor or change board'],
        ['Scope creep · gold plating', 'Unlogged “quick favours” · extras nobody asked for — neither is quality'],
        ['Measurable criteria', '“Fast” → 95% of pages in ≤ 2 s · “easy” → 9 of 10 test users succeed alone'],
        ['QA vs QC', 'QA checks the process (reviews, audits) · QC checks the product (tests, inspection)'],
        ['Cost of quality', 'Good: prevention + appraisal · poor: internal + external failure · Pareto the causes, fix the process']
      ]
    },
    {
      h: 'Real-world playbooks',
      rows: [
        ['Rescue', 'Facts (re-estimate vs real capacity) → causes, not culprits → options → MoSCoW triage → sponsor decision → visible recovery'],
        ['Brooks’s law', 'Adding people to a late project often slows it down first'],
        ['Fixed-price kickoff', 'Clarify vague SOW words · assumptions & exclusions · acceptance criteria · price = cost + reserve + margin · change process & rate card · roles & escalation'],
        ['Kickoff meeting', 'Goals, scope in/out, milestones, roles, ways of working, top risks, acceptance, next steps'],
        ['Closure', 'Acceptance sign-off → handover → plan vs actual → lessons (what, why, action, owner) → admin → thank people → benefits review']
      ]
    }
  ],
  project: {
    title: 'Plan a small real project',
    intro: 'Pick a small real project you care about — moving house, a club event, a small app or website, a team process change — and plan it the way the track teaches: a <b>WBS</b>, <b>three-point estimates</b>, the <b>critical path</b> and a <b>risk register</b>, plus a one-paragraph charter and how you will track it. Aim for 10–20 work packages. The starter is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Charter.</b> In five lines: why, goal, sponsor (who says “done”), deadline and budget, and 2–3 measurable success criteria.',
      '<b>WBS.</b> Break the whole scope into 3–5 deliverables, then work packages (nouns). Check the 100% rule: nothing missing, nothing extra — and include the project management work.',
      '<b>Estimates.</b> For each work package write O, M and P (in hours or days) and compute the PERT mean (O + 4M + P) / 6 and σ ≈ (P − O) / 6. Note one assumption per estimate.',
      '<b>Schedule and critical path.</b> List dependencies, run the forward and backward pass, mark float, and highlight the critical path. Sum the PERT means along it, add the variances, and state a date you are about 84% confident in (mean + 1σ).',
      '<b>Risk register.</b> Write at least 5 risks as cause → risk → effect, score probability × impact (1–5), choose a response and an owner, and set a small reserve for the risks you accept.',
      '<b>Stakeholders and change.</b> Map 4–6 stakeholders on power × interest, write a one-line communication plan for each, and agree a change threshold (what you may decide alone).',
      '<b>Track it.</b> Each week, record PV, EV and AC (or a simple burndown) and write a two-sentence status. At the end, write a short closure note: plan vs actual and three lessons with actions.'
    ],
    starter: [
      '# Charter',
      'Why: [ ]',
      'Goal: [ ]',
      'Sponsor: [ ] · Deadline: [ ]',
      'Budget: [ ]',
      'Success: [measurable criterion 1, 2]',
      '',
      '# WBS (deliverable → work packages)',
      '1 [deliverable]',
      '  1.1 [package] · owner [ ]',
      '  1.2 [package] · owner [ ]',
      '2 [deliverable]',
      '  2.1 [package] · owner [ ]',
      '3 Project management',
      '',
      '# Estimates (days)',
      'id   O   M   P   PERT   sigma',
      '1.1  [ ] [ ] [ ] [ ]    [ ]',
      '1.2  [ ] [ ] [ ] [ ]    [ ]',
      '',
      '# Schedule',
      'id   depends on   ES  EF  LS  LF  float',
      '1.1  -            [ ] [ ] [ ] [ ] [ ]',
      'Critical path: [ ] → [ ] → [ ]',
      'Mean [ ] d, sigma [ ] d → 84% date: [ ]',
      '',
      '# Risk register',
      'ID  cause → risk → effect   P  I  score',
      'R1  [ ]                     [ ][ ] [ ]',
      '    response: [ ] · owner: [ ]',
      'Reserve: [ ]',
      '',
      '# Stakeholders',
      '[name] · power [H/L] · interest [H/L]',
      '  → [how and how often]',
      'Change threshold: I decide up to [ ]',
      '',
      '# Weekly tracking',
      'week  PV  EV  AC  SPI  CPI  status',
      '[ ]   [ ] [ ] [ ] [ ]  [ ]  [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Monte Carlo lite:</b> draw random durations between O and P for each critical-path task 20 times (a spreadsheet works) and see how often you hit your date.',
      '<b>Compress the plan:</b> imagine the deadline moves one week earlier. Which tasks would you crash or fast-track, and what new risks does that add?',
      '<b>Quality plan:</b> turn two vague goals (e.g. “nice”, “smooth”) into measurable criteria and add one QA and one QC check to the plan.',
      '<b>Change drill:</b> invent a mid-project change request and run it through the full flow: log, impact, options, decision, new baseline, message.'
    ]
  }
};
