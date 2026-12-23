/* AI Product Management track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons (core, intermediate, advanced, real world). All companies, prices and figures are fictional.
 * Privacy and data notes are general education, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The AI PM & when to use AI',
      rows: [
        ['What changes', 'Same input can give different output · “done” = good enough, often enough · quality is a curve, not a checkbox'],
        ['Extra jobs', 'Define “good” with real examples · price each kind of error · plan the data · choose model & vendor · design for when the AI is wrong'],
        ['Four questions', 'Too fuzzy for rules? · can users live with some wrong answers? · do we have data? · does it clearly beat a simple baseline?'],
        ['Simple thing first', 'Rules, search, a template or a form — AI must beat it by a clear margin'],
        ['Cost of errors', 'error rate × cost per error; “wrong and trusted” costs far more than “wrong but caught”'],
        ['Good / poor fits', '✓ drafts a person reviews, sorting, tagging, ranking · ✗ exact answers (money, dosages, law) with no human check']
      ]
    },
    {
      h: 'Designing for uncertain output',
      rows: [
        ['Set expectations', 'Say what it can and cannot do; label AI content clearly'],
        ['Confidence → action', 'High: fill in + Undo · medium: suggest, let the user pick · low: ask, don’t guess (bands set from test data)'],
        ['Show confidence', 'Words (“Likely”) usually beat “87.3%”'],
        ['Easy to fix', 'Edit in place, undo, try again; show the source so users can check'],
        ['Autonomy ladder', 'suggest → draft → auto-send; each step up needs a higher bar and stronger guardrails'],
        ['Fail gracefully', 'Always a useful fallback, never a dead end']
      ]
    },
    {
      h: 'Metrics & feedback loops',
      rows: [
        ['Three layers', 'Model (is it right?) · user (do people use and keep it?) · business (does it move the goal?)'],
        ['Model quality', 'Precision vs recall; choose the threshold by the cost of each error'],
        ['User signals', 'Acceptance · edit rate · override / undo (a silent “no”) · dropped drafts'],
        ['Guardrails', 'Must not get worse: CSAT, wrong-and-sent rate, cost per task, p95 latency'],
        ['Flywheel', 'Use → signals → better model → more use; log input, output, action, model version; respect consent'],
        ['Loop traps', 'You only learn about what you showed · popular gets more popular · bad labels teach bad habits — explore a little, sample labels']
      ]
    },
    {
      h: 'Build, buy or partner',
      rows: [
        ['Three paths', 'Buy (product or model API) · partner (specialist builds with you) · build (own or open model, hosted)'],
        ['Edge test', 'Core to how you win → lean build; the same for everyone → buy'],
        ['Score it', 'Weight what matters, score each option 1–5'],
        ['Volume', 'API: pay per call, cheap to start · self-host: fixed cost, cheap per call — find the crossover'],
        ['Ask vendors', 'Is our data used for training? Can we pin a model version?'],
        ['Keep an exit', 'A thin layer between app and model + your own test set to compare models']
      ]
    },
    {
      h: 'Roadmaps & pricing',
      rows: [
        ['Plan problems, not dates', 'Each row = a problem + a quality bar (e.g. 75% → assist, 90% → automate)'],
        ['Stage gates', 'Explore → Prototype → Beta → GA; each with a time-box and an exit bar'],
        ['Quality curve', 'Fast early gains, then a plateau; at the time-box: ship smaller, pivot or stop'],
        ['Bets', 'Expected value = chance × value; mix a safe bet, a medium bet and a moonshot; Now / Next / Later + confidence'],
        ['Unit cost', 'tokens in × input price + tokens out × output price — check margin per user type, not the average'],
        ['Price & levers', 'Value is the ceiling, cost the floor · hybrid plans cap the heavy tail · route to smaller models, cache, trim — then re-check quality · usage meters, no bill shock']
      ]
    },
    {
      h: 'Launching safely',
      rows: [
        ['Rollout ladder', 'staff → 1% → 5% → 25% → 100%; hold each rung long enough to learn'],
        ['Gates', 'Agreed before day 1, each with an owner: quality (thumbs-down), safety (flagged per 10k), p95 latency, cost per task'],
        ['Red gate', 'Roll back to the last green rung (or pull the kill switch), add the failures to the eval set, fix, re-test, climb again'],
        ['Kill switch', 'One flag, no deploy, named owners, tested before launch'],
        ['Fallback chain', 'Big model → small model → non-AI path (template, FAQ, search) → hide the feature; the page still works'],
        ['Runbook', 'Dashboards, on-call names, who may pull the switch, support briefed, status message ready']
      ]
    },
    {
      h: 'Cases & the AI PRD',
      rows: [
        ['Writing assistant', 'Start with draft + human review · define success first · log kept / edited / dropped · ground facts in the ticket; unknowns → [placeholder]'],
        ['Not good enough', 'Five options: narrow the scope · person in the loop · change the job (summarise, flag) · invest in data and re-test · stop clearly'],
        ['Slices', 'An average can hide a slice that already meets the bar — automate only that slice, and spot-check it'],
        ['Kill criteria', 'A date, a bar on a fixed eval set and an owner — written before the result is known'],
        ['AI PRD sections', 'Problem & users · in → out · good/bad examples · quality bar + eval set · guardrails · UX + fallback · metrics (success, guardrail, cost) · data & privacy · launch + kill switch · risks'],
        ['PRD habits', 'One page, details linked · examples beat adjectives · every number has an owner']
      ]
    }
  ],
  project: {
    title: 'Write a one-page AI PRD with metrics, guardrails and a launch plan',
    intro: 'Put the whole track together by writing a one-page PRD for an AI feature — at work, or the fictional example <b>“AI trip summaries”</b> for a travel app called <b>Wayfare</b> (it turns a booking and the traveller’s notes into a one-screen trip summary). You will decide whether AI is the right tool, define what good looks like, set a quality bar, guardrails, metrics and a cost budget, and plan a staged launch with a kill switch. The starter is a fill-in template; replace every <code>[ ]</code>. Use fictional numbers if you have no real ones, and label them.',
    steps: [
      '<b>Is AI the right tool?</b> Answer the four questions (fuzzy pattern, tolerance for errors, data, beats a baseline) and name the simple baseline you would compare against.',
      '<b>Problem, users, in → out.</b> One line each: who has the problem, what the AI reads, what it produces, and who has the final say.',
      '<b>Examples.</b> Write 3 good and 3 bad outputs. Each bad one should show a different failure (invented fact, wrong tone, unsafe claim).',
      '<b>Quality bar + eval set.</b> Choose 30–50 sample inputs, how they will be judged, and the bar per scope (e.g. assist vs automate).',
      '<b>Guardrails & UX.</b> List what it must never do and how each rule is enforced; describe the confidence-based UI (fill / suggest / ask) and the fallback when the model is down.',
      '<b>Metrics & cost.</b> One success metric, one guardrail metric, one cost budget (requests × cost per request), each with an owner.',
      '<b>Launch plan.</b> A rollout ladder with hold times, 3–4 gates agreed in advance, who can pull the kill switch, and kill criteria for the whole feature.'
    ],
    starter: [
      '# AI PRD: [feature] · v0.1 · owner [name]',
      '',
      '## 0. Is AI the right tool?',
      'Fuzzy pattern? [yes/no — why]',
      'Wrong answers OK if [caught by whom]',
      'Data: [where it comes from]',
      'Baseline to beat: [rules / template]',
      '',
      '## 1. Problem & users',
      '[who] spends [time] on [task]',
      '',
      '## 2. In → out',
      'In: [inputs]',
      'Out: [outputs]; final say: [who]',
      '',
      '## 3. Examples',
      '✓ [good output]',
      '✗ [bad output] — [why it is bad]',
      '',
      '## 4. Quality bar',
      'Eval set: [N] samples, judged by [who]',
      'Assist bar: [x%] · automate bar: [y%]',
      '',
      '## 5. Guardrails',
      'Never: [rule] → enforced by [check]',
      '',
      '## 6. UX + fallback',
      'High / medium / low conf: [fill/suggest/ask]',
      'Model down → [fallback]',
      '',
      '## 7. Metrics (owner each)',
      'Success: [metric ≥ target]',
      'Guardrail: [metric must not rise]',
      'Cost: [N] × $[cost] = $[budget]/mo',
      '',
      '## 8. Data & privacy',
      'To the model: [data] · kept: [days]',
      '',
      '## 9. Launch',
      'staff → [x%] → [y%] → 100%',
      'Gates: [quality] [safety] [p95] [cost]',
      'Kill switch: [who] → [fallback]',
      'Kill criteria: [date] + [bar]',
      '',
      '## 10. Risks & open questions',
      '- [risk] → [mitigation]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Price it:</b> estimate cost per user for light, typical and heavy users and propose a plan that keeps the heavy tail profitable.',
      '<b>Plan for “not good enough”:</b> if the eval set comes back below the bar, which of the five options would you use first, and why?',
      '<b>Design the flywheel:</b> list the signals you will log (accept, edit, undo, thumbs) and one way the loop could become biased.',
      '<b>Build or buy:</b> score two model options on 4 weighted criteria and note your exit plan.'
    ]
  }
};
