/* Managing Teams track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 17 lessons: Foundations, Intermediate, Advanced and Real world. Companies and people are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Team dynamics',
      rows: [
        ['Tuckman stages', 'Forming → storming → norming → performing (1965); adjourning added in 1977. Change can send a team back a stage'],
        ['Leader style by stage', 'Direct → coach → support → delegate: from telling to trusting'],
        ['Psychological safety', 'A shared belief that the team is safe for interpersonal risk-taking (Edmondson, 1999); the top factor in Google’s Project Aristotle'],
        ['Building safety', 'Frame work as learning, admit your own mistakes, ask questions, respond well to bad news'],
        ['Five dysfunctions', 'Lencioni, bottom-up: absence of trust → fear of conflict → lack of commitment → avoidance of accountability → inattention to results'],
        ['Disagree and commit', 'Argue the idea fully, then back the decision as if it were yours']
      ]
    },
    {
      h: 'Structure & size',
      rows: [
        ['Lines of communication', '<code>n(n−1)/2</code>: 5 people → 10, 9 → 36, 15 → 105, 30 → 435'],
        ['Brooks’s law', '“Adding manpower to a late software project makes it later” — ramp-up time plus more lines'],
        ['Team size', 'About 5–9 people (two-pizza); keep teams long-lived and bring the work to them'],
        ['RACI', 'Responsible does it, Accountable owns it (exactly one A), Consulted before, Informed after'],
        ['Team Topologies', 'Stream-aligned, platform, enabling, complicated-subsystem; teams talk through a clear “team API”'],
        ['Dunbar’s number', '~150 stable relationships (rough); group teams into units below it']
      ]
    },
    {
      h: 'Process & decisions',
      rows: [
        ['Scrum roles', 'Product Owner (value), Scrum Master (coach, blockers), Developers (build the increment)'],
        ['Scrum events', 'Sprint (≤ 1 month) · planning · Daily Scrum (15 min) · review · retrospective'],
        ['Decision styles', 'Autocratic, consultative, consensus, consent, delegated — pick one before deciding (speed vs buy-in)'],
        ['DACI', 'Driver runs it, Approver decides (one), Contributors advise, Informed are told'],
        ['Write it down', 'Every decision: what, why, who decided, when']
      ]
    },
    {
      h: 'Team habits',
      rows: [
        ['Retrospective', 'Set the stage → gather data → generate insights → decide 1–2 actions → close; review last actions first'],
        ['Team charter', 'One page written together: purpose, customers, goals with numbers, scope in and out, roles, ways of working'],
        ['Effective meetings', 'Purpose and outcome in the invite, timed agenda, only the people needed, decisions and owners read back'],
        ['Meeting cost', 'People × hours, every week; share status in writing and audit recurring meetings each quarter'],
        ['Working agreements', 'Specific, observable, written by the team; agree by consent (fist of five); review in retros']
      ]
    },
    {
      h: 'Distributed teams',
      rows: [
        ['Overlap', 'Map everyone’s working hours in UTC and protect the shared window'],
        ['Sync vs async', 'Status and decisions in writing; meet for debate, 1:1s and connection'],
        ['Reply-time norms', 'Chat within the day, docs and reviews within 24 h, urgent = call'],
        ['Hybrid rule', 'If one person dials in, everyone dials in; rotate awkward meeting times fairly']
      ]
    },
    {
      h: 'Real-world playbooks',
      rows: [
        ['Merging teams', 'Choose the shape with numbers (one team of 9 = 36 lines; mixed squads 5 + 4 = 17), decide each habit clash openly, expect a dip'],
        ['Onboarding', 'Ready before day 1, a named buddy, a small real starter task, 30-60-90 goals, a week-2 “what confused you?” check-in'],
        ['Ramp cost', 'Lost output = Σ(100% − ramp) over the weeks; compare with the buddy’s hours'],
        ['Health check', 'Score = (2 × green + amber) ÷ (2 × people); compare with the team’s own past, act on at most two areas'],
        ['Goodhart’s law', 'When a measure becomes a target it stops being a good measure — never rank teams by health scores'],
        ['Cross-functional team', 'Every skill a feature needs, one backlog, no queues between teams'],
        ['Bus factor', 'The fewest people holding any key skill; aim for ≥ 2 with a skills matrix and pairing']
      ]
    }
  ],
  project: {
    title: 'Write a one-page playbook for your team',
    intro: 'Put the whole track to work on one team — your real team, or a practice one such as the fictional <b>Kumo Apps</b> mobile team of 7. You will diagnose where the team is, settle who does what and how it decides, write its working habits, and set up a health check and an onboarding plan. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Where are we?</b> Name the team’s Tuckman stage and give one piece of evidence. Then rate psychological safety from 1 to 5 and say why.',
      '<b>Size and shape.</b> Count the people and the lines of communication with n(n−1)/2. If there are more than 9 people, propose a split and count the lines again.',
      '<b>Charter.</b> Write the purpose in one sentence, two goals with a number, and one thing that is out of scope.',
      '<b>Who does what.</b> Build a RACI for one real deliverable. Check: exactly one A per task, at least one R.',
      '<b>How we decide.</b> For one upcoming decision, pick a style (for example consultative) and fill in DACI.',
      '<b>Working agreements.</b> Write 3–5 agreements that are specific and observable, based on real friction.',
      '<b>Meetings.</b> List the recurring meetings with their cost in people × hours per week. Cut or shorten at least one.',
      '<b>Health check.</b> Choose 5–6 areas, run one round of green / amber / red votes, compute the scores and pick at most two actions with an owner and a date.',
      '<b>Onboarding and skills.</b> Draw a skills matrix, find the bus factor, and write a short onboarding plan for the next hire.'
    ],
    starter: [
      '# Team playbook · [team name]',
      'Stage (Tuckman): [ ] · evidence: [ ]',
      'Psych safety 1–5: [ ] · because: [ ]',
      '',
      '# Size',
      'People: [n] → lines n(n−1)/2 = [ ]',
      'Split (if > 9): [ ] → lines: [ ]',
      '',
      '# Charter',
      'Purpose: [one sentence]',
      'Goal 1: [from baseline] → [target] by [date]',
      'Goal 2: [ ]',
      'Out of scope: [ ]',
      '',
      '# RACI · deliverable: [ ]',
      'Task        | R | A | C | I',
      '[task]      | [ ] | [ ] | [ ] | [ ]',
      '',
      '# Decision: [ ] · style: [ ]',
      'Driver [ ] · Approver [ ] · Contributors [ ] · Informed [ ]',
      '',
      '# Working agreements',
      '1. [specific, observable]',
      '2. [ ]',
      '3. [ ]',
      '',
      '# Meetings (people × hours a week)',
      '[meeting]: [ ] × [ ] h = [ ] · keep / cut / shorten',
      '',
      '# Health check (score = (2g + a) ÷ 2n)',
      '[area]: [g/a/r] → [ ]%',
      'Actions (max 2): [action] · [owner] · [date]',
      '',
      '# Skills & onboarding',
      'Bus factor: [ ] · at risk: [ ]',
      'Before day 1: [ ] · buddy: [ ] · starter task: [ ]',
      '30 / 60 / 90: [ ] / [ ] / [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Run a real retro</b> using your playbook’s first month as the topic, and change one agreement based on it.',
      '<b>Distributed check:</b> map every member’s working hours in UTC, find the overlap, and write reply-time norms.',
      '<b>Five dysfunctions:</b> for each layer of the pyramid, write one sign you see in the team and one action.',
      '<b>Repeat the health check</b> next quarter and compare each area only with the team’s own past scores.'
    ]
  }
};
