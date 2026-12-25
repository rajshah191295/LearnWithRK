/* Business Analysis & Requirements track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Contract notes are general education, not legal advice. Companies are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The role and the problem',
      rows: [
        ['Business analysis', 'Find needs and recommend changes that deliver value'],
        ['Problem first', 'Treat “we need an app” as a solution; ask why until the problem is clear and measured'],
        ['Need statement', 'The problem to solve, written without naming a solution'],
        ['Five kinds of requirement', 'Business · stakeholder · solution (functional, non-functional) · transition'],
        ['Value of the problem', 'Size × cost, e.g. 18 lost orders × ¥2,400 = ¥43,200 a week; payback = cost ÷ weekly value']
      ]
    },
    {
      h: 'Stakeholders and elicitation',
      rows: [
        ['Power / interest grid', 'Manage closely · keep satisfied · keep informed · monitor'],
        ['RACI', 'Responsible does · Accountable signs off (one person) · Consulted before · Informed after'],
        ['Techniques', 'Interview (depth) · workshop · observation (real work) · survey (reach) · documents · prototype'],
        ['Good questions', 'Open, about real events: “Tell me about the last time…”; avoid leading questions'],
        ['Playback', 'Send notes back within 24 hours: “did we understand you right?”']
      ]
    },
    {
      h: 'Writing and modelling requirements',
      rows: [
        ['Functional / non-functional', 'What the system does / how well (performance, security, usability…)'],
        ['Quality check', 'Clear · testable · necessary · feasible · single (one need per line)'],
        ['Swimlane process model', 'One lane per role; measure lead time vs hands-on work; as-is before to-be'],
        ['BPMN shapes', '○ event · ▭ task · ◇ gateway · → sequence flow'],
        ['Use case', 'Actor + goal + main flow + alternate flows'],
        ['User story + criteria', 'As a … I want … so that … · Given / When / Then · INVEST']
      ]
    },
    {
      h: 'Priority, traceability and rules',
      rows: [
        ['MoSCoW', 'Must · Should · Could · Won’t (this time); test a Must with “would we delay launch without it?”'],
        ['Must share', 'DSDM guidance: Musts at most about 60% of the effort; Coulds are the contingency'],
        ['Traceability (RTM)', 'Goal → requirement → design → test; coverage = tested requirements ÷ all'],
        ['Change control', 'Change request → impact analysis via trace links → owner decides → new baseline'],
        ['Decision table', 'n yes/no conditions → 2ⁿ columns; merge with “–”; each column is a test'],
        ['Rule catalogue', 'One place per rule, with owner and source; ask the owner about gaps']
      ]
    },
    {
      h: 'Real work and Japan',
      rows: [
        ['根回し nemawashi', 'One-to-one groundwork before a meeting, so nobody is surprised'],
        ['Fair workshops', 'Timeboxed agenda · silent writing · affinity groups · dot vote · same-day minutes (議事録)'],
        ['SI phase chain', '企画 → 要件定義 → 基本設計 → 詳細設計 → 製造 → テスト → 受入・検収'],
        ['準委任 / 請負', 'Broadly: paid for effort / paid for a finished result (education only: check the official source)'],
        ['非機能要求グレード', 'IPA’s non-functional framework: availability, performance, operation, migration, security, environment'],
        ['UAT and go/no-go', 'Real users, business scenarios, exit criteria agreed in advance, owner signs the decision']
      ]
    }
  ],
  project: {
    title: 'Requirements Pack for a Small Booking System',
    intro: 'Write a compact requirements pack for a fictional yoga studio, Hikari Yoga (2 studios, 600 members), which loses members because booking is by phone and LINE messages. The pack should let a developer team estimate and build release 1, and let the owner approve it.',
    steps: [
      '<b>Problem and need.</b> Write the request, ask “why” three times, size the problem with numbers (for example missed bookings a week × fee) and write a need statement without a solution.',
      '<b>Stakeholders.</b> List at least six stakeholders, score power and interest, place them on the grid and write a RACI line for “approve the requirements”.',
      '<b>Elicitation plan.</b> Choose three techniques, who you use them with, and the questions you would ask; note how you will play results back.',
      '<b>Process.</b> Draw the as-is booking process in swimlanes with wait times, mark two pain points, then draw the to-be process.',
      '<b>Requirements.</b> Write 8–12 requirements: at least three non-functional, each passing the quality check. Write two user stories with three Given / When / Then criteria each.',
      '<b>Rules and priority.</b> Build a decision table for the cancellation rule (late cancel? member type? class full?) and sort all items with MoSCoW against 30 person-days, Musts ≤ 60%.',
      '<b>Traceability.</b> Make a small trace table (goal → requirement → test) and show the impact of one change request.'
    ],
    starter: [
      '# Hikari Yoga · requirements pack (release 1)',
      '## 1. Problem and need',
      'Request: “We want an app like the big gyms.”',
      'Why? →',
      'Size: ___ missed bookings a week × ¥___',
      'Need:',
      '## 2. Stakeholders (power, interest) · RACI',
      '## 3. Elicitation plan',
      '## 4. As-is / to-be process (lanes, waits)',
      '## 5. Requirements · stories · criteria',
      '## 6. Decision table · MoSCoW (30 person-days)',
      '## 7. Trace table · change impact'
    ].join('\n'),
    done: [
      'The need statement names a measured problem and no solution',
      'Six or more stakeholders are on the grid, with one Accountable person for approval',
      'The as-is model shows lanes, waits and a total lead time',
      'Every requirement is testable; at least three are non-functional',
      'Each story has three Given / When / Then criteria, including an unhappy path',
      'The decision table covers all 2ⁿ cases with no overlaps',
      'Musts are at most 60% of 30 person-days and the plan fits',
      'The trace table links every requirement to a goal and a test'
    ],
    stretch: [
      'Add a one-page business case: cost of each option and payback in weeks.',
      'Write the pack in English and Japanese, with a glossary of 10 terms.',
      'Plan UAT: 15 business scenarios and the exit criteria you would agree with the owner.'
    ]
  }
};
