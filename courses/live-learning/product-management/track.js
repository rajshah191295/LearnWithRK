/* Product Management track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons: Foundations, Intermediate, Advanced and Real world. Builder B.
 * Products, companies and figures are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The role',
      rows: [
        ['Job', 'Help the team build the <b>right</b> thing — where users, business and technology meet'],
        ['Four risks', 'Value (will they choose it?) · usability (can they use it?) · feasibility (can we build it?) · viability (does it work for the business?)'],
        ['Product trio', 'PM, designer and tech lead decide together; the PM owns <b>why</b> and <b>what</b>, the team owns <b>how</b>'],
        ['Outcomes > outputs', 'Output = features shipped. Outcome = a change in what users do'],
        ['Not', 'the team’s boss, a project manager, or a ticket-taker — a PM leads by influence and evidence']
      ]
    },
    {
      h: 'Discovery & interviews',
      rows: [
        ['Continuous discovery', 'Talk to customers every week; learn what to build before building it'],
        ['Opportunity solution tree', 'Outcome → opportunities (needs, pains) → several solutions each → tests of the riskiest assumptions (Teresa Torres)'],
        ['Assumption tests', 'Test the important assumptions with the least evidence; set the pass line <b>before</b> you look'],
        ['Good interview questions', 'Ask about the past (“Tell me about the last time…”), don’t pitch, dig with “why?” and “what did it cost?” (The Mom Test style)'],
        ['Signal vs noise', 'Signal: real stories, workarounds, costs, commitments. Noise: compliments, “I would…”, wish lists'],
        ['Sample', '5–6 people per segment, including people who left; look for patterns, not percentages']
      ]
    },
    {
      h: 'Prioritising & roadmaps',
      rows: [
        ['RICE', 'Reach × Impact × Confidence ÷ Effort — a start for a conversation, not an oracle'],
        ['Kano', 'Must-be (missing = angry) · performance (more is better) · attractive (delight) · indifferent'],
        ['Outcome roadmap', 'Now · Next · Later columns of <b>problems</b>, not dated feature lists; detail fades with distance'],
        ['Dates', 'Commit dates only for work already in delivery; keep a separate release plan'],
        ['Not-now list', 'Publish what you are not doing, with reasons']
      ]
    },
    {
      h: 'PRDs & feature requests',
      rows: [
        ['PRD', '1–3 pages: problem & evidence · goals & metrics · non-goals · requirements (must/should/could) · risks & open questions · launch plan'],
        ['Shared, not a contract', 'Write it with the trio; review with support, sales and legal; keep a change log'],
        ['Request flood', 'One inbox → ask for the problem → group by problem → weigh (accounts, revenue, strategy fit) → now / next / later / no'],
        ['Close the loop', 'Tell the requester what you decided and why — and again when it ships'],
        ['Traps', 'Loudest voice · one-customer builds · forgetting silent leavers (they never send requests)']
      ]
    },
    {
      h: 'Metrics',
      rows: [
        ['North star', 'One number for the value users get; moves within weeks and leads revenue (e.g. weekly active planning teams)'],
        ['Input metrics', 'The levers under it that one team can own: activation, invite rate, depth of use'],
        ['Vanity metric', 'Totals that only go up (sign-ups, downloads) — they never warn you'],
        ['Funnel', 'Step rate = this step ÷ the step before; compare each with its own benchmark; fix the biggest leak you can affect'],
        ['Retention', 'Compare cohorts; a curve that <b>flattens</b> above zero is a good sign, a curve to zero is a leaky bucket'],
        ['Counter-metrics', 'Pair every push with what it could damage: unsubscribes, tickets, quality']
      ]
    },
    {
      h: 'Experiments (PM side)',
      rows: [
        ['Hypothesis', '“If we …, then … will rise, because …” — the because comes from discovery'],
        ['Primary metric', 'One, chosen before the start'],
        ['Guardrails', 'Must not get worse: speed, errors, support load, revenue'],
        ['Plan the run', 'Size from the smallest lift worth shipping; whole weeks; no stopping on a peek'],
        ['Decision table', 'Win + guardrails OK → ship · win + guardrail broken → iterate · no clear win → stop. Agree it in advance'],
        ['Traps', 'Segment fishing (20 slices ≈ 64% chance of a fluke) · novelty lifts that fade. Statistics: Data Science track']
      ]
    },
    {
      h: 'Pricing & packaging',
      rows: [
        ['Three anchors', 'Cost to serve (floor) · alternatives (what feels fair) · value to the customer (ceiling)'],
        ['Value metric', 'Charge for a unit that grows with value, is easy to predict and fair to small customers (e.g. active members)'],
        ['Good–better–best', 'Free to try · Team for the core product · Business for control and scale'],
        ['Fences', 'Limits and features that move the right segment up (member limits, single sign-on, audit logs)'],
        ['Revenue maths', 'MRR = accounts × members × price. Break-even churn for a rise from p₀ to p₁ = 1 − p₀/p₁'],
        ['Changing prices', 'New customers first, early honest notice, a grace period for existing customers; watch conversion, downgrades, churn']
      ]
    },
    {
      h: 'Launch & strategy',
      rows: [
        ['Launch ≠ deploy', 'Shipped + known + supported + measured'],
        ['Launch plan', 'Tier from a quick score · success criteria first · readiness review per function (one red → fix or move the date) · staged rollout with gates · review at day 7 and day 30 · short retro'],
        ['One-page strategy', 'Diagnosis (with evidence) · who we serve (and don’t) · how we win · three bets with metrics · non-goals · metrics'],
        ['Kernel', 'Diagnosis · guiding policy · coherent actions (Rumelt)'],
        ['Test it', 'A goal is not a strategy; if any rival could sign the page it is too vague; a good one helps a team say no']
      ]
    }
  ],
  project: {
    title: 'Run a mini discovery: 3 interviews, an opportunity tree and a prioritised backlog',
    intro: 'Put the whole track to work on a small real problem — at work, in a club, or for an app you use. Pick <b>one outcome</b> you want to move, talk to three people, map what you learn as an opportunity solution tree, and finish with a short, prioritised backlog and a test plan. If you have no product, use the fictional <b>PlanPal</b> (team planning) and interview friends about how their team plans the week. The starter is a fill-in template; replace every <code>[ ]</code>. Use first names or initials only.',
    steps: [
      '<b>Choose the outcome.</b> Write one measurable outcome (a change in behaviour, not a feature), e.g. “more new teams finish a first weekly plan”. Note the metric and today’s value if you have it.',
      '<b>Plan the interviews.</b> Pick 3 people who have the problem (include one who gave up or left). Write 5 questions about the past — “Tell me about the last time you…” — and no pitch.',
      '<b>Run them.</b> 20–30 minutes each, one person asks and one writes if you can. Capture stories, workarounds, costs (time, money) and quotes. Ask before recording.',
      '<b>Find opportunities.</b> Turn notes into needs and pains. Group them, and count how many of the 3 people mentioned each. Keep the user’s words.',
      '<b>Draw the tree.</b> Outcome at the top → 3–5 opportunities → 2–3 solution ideas under the most important opportunity → the riskiest assumption for each idea.',
      '<b>Prioritise.</b> Score the solution ideas with RICE (be honest about confidence), then sort them into Now / Next / Later / No with one-line reasons.',
      '<b>Plan one test.</b> For the top Now item, write a hypothesis (if / then / because), one primary metric, one guardrail and the pass line — before you run it.'
    ],
    starter: [
      '# 1. Outcome',
      'Outcome: [behaviour change]',
      'Metric: [name] · today: [value]',
      '',
      '# 2. Interview plan',
      'People: [A] · [B] · [C, who left]',
      'Q1 Tell me about the last time you…',
      'Q2 What did you do then? Why?',
      'Q3 What did it cost (time, money)?',
      'Q4 What have you tried instead?',
      'Q5 [your question]',
      '',
      '# 3. Notes (one block per person)',
      '[A] story: [ ]',
      '    workaround: [ ] · cost: [ ]',
      '    quote: “[ ]”',
      '',
      '# 4. Opportunities (who said it)',
      '- [need or pain] · [A, B]',
      '- [need or pain] · [C]',
      '',
      '# 5. Opportunity solution tree',
      'Outcome: [ ]',
      '└ Opportunity: [ ]',
      '   ├ Idea: [ ] · risk: [ ]',
      '   └ Idea: [ ] · risk: [ ]',
      '',
      '# 6. Backlog',
      'Idea · R · I · C · E · RICE',
      '[ ] · [ ] · [ ] · [ ] · [ ] · [ ]',
      'Now: [ ] — because [ ]',
      'Next: [ ] · Later: [ ] · No: [ ]',
      '',
      '# 7. First test',
      'If [ ], then [ ], because [ ]',
      'Primary: [ ] · guardrail: [ ]',
      'Pass line (set now): [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Write a one-page PRD</b> for the top Now item: problem and evidence, goals and metrics, non-goals, must/should/could requirements, open questions with owners.',
      '<b>Draft a north star and inputs:</b> name the north star for the product, three input metrics, and one counter-metric for each push you plan.',
      '<b>One-page strategy:</b> using what you learned, write a diagnosis, who you serve (and don’t), how you win, three bets and the non-goals.',
      '<b>Close the loop:</b> send each interviewee a short thank-you and tell them what you decided to try first.'
    ]
  }
};
