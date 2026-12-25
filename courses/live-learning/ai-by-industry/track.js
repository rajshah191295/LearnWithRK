/* AI Use Cases by Industry track: cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The five use-case types',
      rows: [
        ['Predict', 'estimate a future number or outcome → demand, churn, failure, credit risk'],
        ['Detect', 'flag the unusual or faulty case → fraud, defects, findings in scans'],
        ['Recommend', 'rank options for one person → products, offers, next best action'],
        ['Generate', 'create a first draft → replies, descriptions, notes, code; a person checks it'],
        ['Automate', 'finish a task end to end → invoices, simple claims; needs guardrails'],
        ['No AI', 'if you can write the rule, write the rule']
      ]
    },
    {
      h: 'Signature use cases by industry',
      rows: [
        ['Retail & e-commerce', 'demand forecasting (POS, calendar, weather) · recommendations (clicks, orders)'],
        ['Finance & insurance', 'card fraud detection (labelled payments) · claims triage (forms, photos, policy)'],
        ['Healthcare', 'imaging triage (specialist-labelled scans) · visit-note drafting (consented audio)'],
        ['Manufacturing', 'predictive maintenance (sensors + failure log) · camera inspection (labelled images)'],
        ['Energy', 'demand forecasting per 30-minute slot (past demand, weather)'],
        ['Logistics', 'routing = optimisation solver + ML travel-time predictions']
      ]
    },
    {
      h: 'Choosing use cases',
      rows: [
        ['Value levers', 'grow revenue · cut cost · lower risk; say by how much a year'],
        ['Score', 'value (1–5) × feasibility (1–5); quick wins first, big bets later'],
        ['Risk gate', 'high risk → redesign (human review, limits) before ranking'],
        ['Data readiness', 'exists · accessible · labelled · quality · history · right to use; readiness = weakest'],
        ['Build vs buy', 'buy common needs; platform or build where your own data is the edge; compare 3-year TCO']
      ]
    },
    {
      h: 'Measuring and piloting',
      rows: [
        ['Net effect', 'pilot change − control change'],
        ['ROI', '(value − cost) ÷ cost over a stated period'],
        ['Payback', 'months until cumulative net value covers the build cost'],
        ['Recall / precision', 'share of real cases caught / share of alerts that are real'],
        ['Shadow mode', 'model runs on live data and logs, nobody acts yet'],
        ['Leading signs', 'adoption and model error, before the business KPI moves']
      ]
    },
    {
      h: 'Japan notes (JP / EN)',
      rows: [
        ['PoC疲れ · PoC fatigue', 'many proofs of concept, few reaching production'],
        ['稟議 · ringi', 'consensus approval; write go / no-go criteria and the production budget into it'],
        ['現場 · genba', 'the frontline; involve it from the first workshop'],
        ['SIer', 'system integrator; keep know-how in-house with joint teams'],
        ['スモールスタート · small start', 'start in real production with a small scope'],
        ['個人情報保護法 · APPI', 'use personal data for its stated purpose; new purposes generally need consent']
      ]
    }
  ],
  project: {
    title: 'An AI Use-Case Portfolio for One Company',
    intro: 'Pick a real-looking company in an industry you know (or invent one) and build a one-page AI portfolio: a long list of ideas, a scored shortlist and a pilot plan built to reach production. It is the document a consultant would bring to a steering committee.',
    steps: [
      '<b>Frame the business.</b> Write how the company makes money, its value chain in 4–6 stages, and where money or time leaks.',
      '<b>Long list.</b> Write at least 12 ideas from the leaks, and tag each with its type (predict, detect, recommend, generate, automate) or “no AI”.',
      '<b>Score.</b> Give each idea value (1–5) and feasibility (1–5), compute value × feasibility, and mark high-risk ideas with a redesign.',
      '<b>Check data.</b> For the top two ideas, score the six data checks and name the weakest link and its fix.',
      '<b>Source.</b> Decide buy, platform or build for each of the two, with a 3-year TCO in made-up but consistent numbers.',
      '<b>Business case.</b> Estimate yearly value with one line of arithmetic, then ROI and payback.',
      '<b>Pilot plan.</b> Owner, KPI with baseline, control group, go / no-go criteria, shadow-mode period and the budget for production.'
    ],
    starter: [
      '# AI portfolio: <company>',
      '## Business: how it makes money; value chain; leaks',
      '## Long list (12+): idea · type · lever',
      '## Shortlist: idea · V · F · V×F · risk · redesign',
      '## Data checks (top 2): six scores · weakest · fix',
      '## Sourcing: buy / platform / build · 3-year TCO',
      '## Business case: value a year · cost · ROI · payback',
      '## Pilot plan: owner · KPI · control · go/no-go · budget'
    ].join('\n'),
    lang: 'notes',
    done: [
      'At least 12 ideas, each tagged with a type or “no AI”',
      'A ranked shortlist with value × feasibility and a risk gate',
      'Six data checks for the top two, with the weakest link named',
      'A buy / platform / build choice with 3-year TCO',
      'ROI and payback computed from stated numbers',
      'A pilot plan with owner, KPI, control group and go / no-go criteria'
    ],
    stretch: [
      'Add one industry-specific rule or law that affects your top idea (state only what you can verify).',
      'Write the 稟議-style one-page approval request in Japanese for the first pilot.',
      'Plan the second wave: which ideas become feasible once the first pilot’s data is fixed?'
    ]
  }
};
