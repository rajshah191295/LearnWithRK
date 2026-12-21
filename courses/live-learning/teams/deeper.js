/* Managing Teams track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'tuckman-stages': {
    facts: [
      ['Origin', 'Bruce Tuckman, 1965: <b>forming → storming → norming → performing</b>'],
      ['Fifth stage', '<b>Adjourning</b>, added by Tuckman &amp; Jensen in 1977 (the team disbands)'],
      ['Leader style', 'direct while forming, coach while storming, support while norming, delegate while performing'],
      ['Not one-way', 'a new member, new goal or reorg can send a team back to storming']
    ],
    pitfalls: [
      'Treating storming as failure and suppressing conflict, so the team never reaches real norms.',
      'Assuming a group of strong individuals starts at performing.',
      'Adding or swapping people often and expecting the same output the next week.',
      'Skipping adjourning: no retrospective, no recognition, lessons lost.'
    ],
    uses: [
      'Planning onboarding and kickoff for a brand-new team.',
      'Explaining a dip in velocity after a reorg or new hire.',
      'Choosing how hands-on to be as a lead at each phase.'
    ],
    interview: [
      { q: 'Your new team is arguing constantly. What do you do?', a: 'Recognise it as <b>storming</b>, not failure. Make conflict about the work, agree working norms together (how we decide, review, communicate), clarify roles and goals, and coach people through it rather than shutting it down.' },
      { q: 'How does your leadership change as a team matures?', a: 'From <b>directing</b> (clear goals and structure) to <b>coaching</b> during conflict, then <b>supporting</b> and finally <b>delegating</b> once the team is performing — stepping back as ownership grows.' }
    ]
  },

  'psychological-safety': {
    facts: [
      ['Definition', 'a shared belief that the team is safe for interpersonal risk-taking (Amy Edmondson, 1999)'],
      ['Project Aristotle', 'Google’s 2012–2015 study of 180 teams: psychological safety was the <b>#1</b> factor in team effectiveness'],
      ['Other factors', 'dependability, structure &amp; clarity, meaning, impact'],
      ['Not the same as', 'being nice or lowering standards — high safety <b>and</b> high accountability is the goal']
    ],
    pitfalls: [
      'Reacting to bad news with blame, so people stop reporting problems early.',
      'Confusing safety with comfort and avoiding hard feedback.',
      'The leader always speaking first, anchoring everyone else.',
      'Asking “any questions?” instead of inviting specific dissent.'
    ],
    uses: [
      'Blameless post-mortems after incidents.',
      'Retrospectives where the lead shares their own mistake first.',
      'Meetings where quieter members are asked for input by name.'
    ],
    interview: [
      { q: 'How do you build psychological safety?', a: 'Frame work as learning, model fallibility (“I might be missing something”), respond to bad news with curiosity, thank people for raising risks, and run blameless reviews. Measure it with short anonymous surveys.' },
      { q: 'Does psychological safety mean low standards?', a: 'No. Edmondson separates safety from accountability: the <b>learning zone</b> needs both. Low standards with high safety is the comfort zone.' }
    ]
  },

  'raci': {
    facts: [
      ['R — Responsible', 'does the work; can be several people'],
      ['A — Accountable', 'owns the outcome and signs off; exactly <b>one</b> per task'],
      ['C — Consulted', 'gives input before/during the work (two-way)'],
      ['I — Informed', 'told about progress or decisions (one-way)'],
      ['Variants', 'RASCI (adds Supportive), DACI (Driver, Approver, Contributors, Informed)']
    ],
    pitfalls: [
      'More than one <b>A</b> on a task — shared ownership becomes no ownership.',
      'Tasks with no <b>R</b>, or one person who is R on everything (a bottleneck).',
      'Too many Cs, which slows every decision.',
      'Building the chart once and never revisiting it as the project changes.'
    ],
    uses: [
      'Project kickoffs and cross-team initiatives.',
      'Handoffs between teams (who approves a release, who is on call).',
      'Clearing up “I thought you were doing that” confusion.'
    ],
    interview: [
      { q: 'Why only one Accountable person?', a: 'So there is a single owner who makes the final call and answers for the outcome. Two As lead to gaps or conflicts where each assumes the other decided.' },
      { q: 'What’s the difference between Consulted and Informed?', a: 'Consulted is two-way: their input shapes the work before it’s done. Informed is one-way: they are told the result.' }
    ]
  },

  'communication-channels': {
    facts: [
      ['Formula', 'n people → <b>n(n−1)/2</b> channels: 5 → 10, 10 → 45, 20 → 190'],
      ['Growth', 'roughly quadratic — doubling the team about quadruples the channels'],
      ['Brooks’s law', '“Adding manpower to a late software project makes it later” — Fred Brooks, <i>The Mythical Man-Month</i> (1975)'],
      ['Why', 'new people need ramp-up time and add communication overhead']
    ],
    pitfalls: [
      'Adding people to a late project and expecting an immediate speed-up.',
      'Defaulting to “everyone in every meeting”.',
      'No single source of truth, so the same question is answered in five chats.',
      'Ignoring the cost of onboarding on the existing team.'
    ],
    uses: [
      'Arguing for small teams and clear interfaces.',
      'Planning a communication plan: who needs what, how often.',
      'Explaining why a late project should cut scope rather than add people.'
    ],
    interview: [
      { q: 'A project is late. Should you add people?', a: 'Usually not late in the project: ramp-up and extra channels (n(n−1)/2) slow things first. Prefer cutting scope, removing blockers, or adding people early to separable work.' },
      { q: 'How many communication channels in a team of 8?', a: '8 × 7 / 2 = <b>28</b>.' }
    ]
  },

  'scrum': {
    facts: [
      ['Roles (accountabilities)', '<b>Product Owner</b> (what &amp; why, owns the backlog), <b>Scrum Master</b> (process, removes impediments), <b>Developers</b> (how, build the increment)'],
      ['Events', 'Sprint, Sprint Planning, Daily Scrum (≤15 min), Sprint Review, Sprint Retrospective'],
      ['Artifacts', 'Product Backlog, Sprint Backlog, Increment (each with a commitment: goal, sprint goal, Definition of Done)'],
      ['Sprint length', 'one month or less; two weeks is common'],
      ['Team size', 'usually 10 or fewer (Scrum Guide 2020)']
    ],
    pitfalls: [
      'The daily stand-up becomes a status report to the manager.',
      'Changing sprint scope constantly so the sprint goal means nothing.',
      'Skipping the retrospective when busy — the one event that improves the rest.',
      'A Product Owner without authority to decide priorities.'
    ],
    uses: [
      'Product teams building in short, inspectable increments.',
      'Work with uncertain requirements that benefit from frequent feedback.',
      'Teams that need a regular rhythm for planning and improvement.'
    ],
    interview: [
      { q: 'What is the difference between the Sprint Review and the Retrospective?', a: 'The <b>Review</b> inspects the product increment with stakeholders and adapts the backlog. The <b>Retrospective</b> inspects how the team worked and picks improvements.' },
      { q: 'What does a Scrum Master do?', a: 'Coaches the team and organisation in Scrum, facilitates events, and removes impediments. They serve the team — they are not its manager or task assigner.' }
    ]
  },

  'decision-making': {
    facts: [
      ['Spectrum', 'autocratic → consultative → democratic (vote) → consensus → consent ("no strong objection")'],
      ['DACI', '<b>D</b>river, <b>A</b>pprover (one), <b>C</b>ontributors, <b>I</b>nformed'],
      ['RAPID', 'Bain: <b>R</b>ecommend, <b>A</b>gree, <b>P</b>erform, <b>I</b>nput, <b>D</b>ecide'],
      ['Disagree and commit', 'debate openly, then everyone backs the decision fully (popularised by Intel and Amazon)'],
      ['One-way vs two-way doors', 'irreversible decisions deserve care; reversible ones should be fast']
    ],
    pitfalls: [
      'Not saying up front <b>how</b> a decision will be made, then surprising people.',
      'Seeking consensus on everything, so decisions stall.',
      '“Consulting” people after the decision is already made.',
      'Decisions not written down, so they are re-argued next month.'
    ],
    uses: [
      'Urgent incidents: autocratic and fast.',
      'Team working agreements: consensus or consent.',
      'Cross-team technical choices: DACI with a written decision record.'
    ],
    interview: [
      { q: 'How do you choose a decision-making style?', a: 'Weigh urgency, reversibility, expertise and how much buy-in is needed. Fast and reversible → decide or delegate; high impact and needing buy-in → consult or consent. Say which method you are using before you start.' },
      { q: 'What does “disagree and commit” mean?', a: 'Everyone voices disagreement during the debate, but once the decision is made they commit fully and don’t undermine it — while staying open to revisiting if new evidence appears.' }
    ]
  },

  'remote-teams': {
    facts: [
      ['Overlap', 'the hours when working days in different time zones meet; often only 2–4 h, sometimes none'],
      ['Sync', 'meetings, calls, live chat — best for debate, relationship and sensitive topics'],
      ['Async', 'docs, threads, recorded video — best for status, proposals and decisions that need thought'],
      ['Written by default', 'decisions logged with owner, date and reasoning in one searchable place'],
      ['Hybrid rule', 'if one person is remote, everyone joins on their own screen ("remote-first")']
    ],
    pitfalls: [
      'Always scheduling at the HQ’s convenient time, so the same people take late calls.',
      'Status meetings that could be a written update.',
      'Decisions made in hallway chats that remote colleagues never hear about.',
      'No agreed response times, so people feel they must be online all the time.',
      'Dropping social time, then wondering why trust is low.'
    ],
    uses: [
      'Teams spread across continents.',
      'Hybrid offices where some days people are in and some are not.',
      'Any team whose calendar is full of status meetings.'
    ],
    interview: [
      { q: 'How do you run a team across several time zones?', a: 'Map working hours and protect the overlap for things that need live time (1:1s, debates). Move status and proposals to async written updates, write decisions down, agree response-time norms, and rotate any recurring meeting time so the inconvenience is shared.' },
      { q: 'How do you build trust in a fully remote team?', a: 'Intentionally: regular 1:1s, scheduled social time, visible recognition, meeting in person occasionally if possible, and reliable follow-through — being dependable in writing builds trust too.' }
    ]
  },

  'five-dysfunctions': {
    facts: [
      ['Source', 'Patrick Lencioni, <i>The Five Dysfunctions of a Team</i> (2002), a leadership fable'],
      ['Order (bottom → top)', 'absence of trust → fear of conflict → lack of commitment → avoidance of accountability → inattention to results'],
      ['Trust here means', '<b>vulnerability-based</b> trust: admitting mistakes, weaknesses and needing help'],
      ['Artificial harmony', 'the symptom of fear of conflict — meetings look calm but real concerns go unspoken']
    ],
    pitfalls: [
      'Fixing the top (results dashboards) while the base (trust) is broken.',
      'A leader who never admits mistakes, so nobody else will either.',
      'Leaving accountability only to the manager instead of peers.',
      'Mistaking quiet meetings for agreement.'
    ],
    uses: [
      'Diagnosing a team that has talent but poor results.',
      'Off-sites and team-health workshops.',
      'Coaching a leadership team whose members put their own departments first.'
    ],
    interview: [
      { q: 'Why is trust the base of the pyramid?', a: 'Without trust people won’t risk honest conflict; without conflict there’s no real buy-in, so no commitment; without commitment nobody holds peers accountable; and then people drift toward personal goals over team results.' },
      { q: 'Your team meetings are quiet and everyone agrees. Is that good?', a: 'Not necessarily — it may be <b>artificial harmony</b>. I would invite dissent explicitly (“what could go wrong?”), ask quieter people directly, model disagreement myself, and make it safe to challenge ideas.' }
    ]
  },

  'scaling-teams': {
    facts: [
      ['Channels', 'n(n−1)/2: 6 → 15, 12 → 66, 30 → 435'],
      ['Two-pizza team', 'Amazon’s rule of thumb: small enough to feed with two pizzas, roughly 5–9 people'],
      ['Team Topologies', 'Skelton &amp; Pais (2019): <b>stream-aligned</b>, <b>platform</b>, <b>enabling</b>, <b>complicated-subsystem</b>'],
      ['Interaction modes', 'collaboration, X-as-a-service, facilitating'],
      ['Dunbar’s number', '~150 stable relationships (Robin Dunbar) — a rough, approximate limit, not an exact law'],
      ['Conway’s law', 'systems tend to mirror the communication structure of the organisation that builds them']
    ],
    pitfalls: [
      'Growing one team past ~10 people instead of splitting it.',
      'Reshuffling teams every quarter so they never become stable or reach performing.',
      'Splitting by skill (front-end team, database team) so every feature needs many handoffs.',
      'Platform teams that act as ticket queues instead of self-service products.',
      'Treating Dunbar’s number as precise.'
    ],
    uses: [
      'A start-up growing from one team to several.',
      'Designing team boundaries around products or value streams.',
      'Reducing cross-team dependencies and waiting time.'
    ],
    interview: [
      { q: 'Your team has grown to 20 people. What do you do?', a: 'Split it into 2–3 small, long-lived teams aligned to products or streams, each owning its work end to end. Define clear interfaces between them, keep a lightweight sync between leads, and avoid splitting by technical layer.' },
      { q: 'What are the four team types in Team Topologies?', a: '<b>Stream-aligned</b> (owns a flow of value), <b>platform</b> (self-service internal services), <b>enabling</b> (coaches others then steps back) and <b>complicated-subsystem</b> (deep specialist component).' },
      { q: 'Why keep teams long-lived?', a: 'Teams take time to form, storm and norm. Stable teams keep that trust and context; bring the work to the team rather than rebuilding teams for each project.' }
    ]
  }
};
