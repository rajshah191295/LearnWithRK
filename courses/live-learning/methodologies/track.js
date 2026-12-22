/* Software Development Methodologies track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 16 lessons. Every method fits some contexts; none is always best. Companies are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'SDLC & plan-driven methods',
      rows: [
        ['SDLC', 'Plan → requirements → design → build → test → deploy & maintain; a methodology decides the order and rhythm'],
        ['Waterfall', 'Each phase once, in order, with a review and sign-off gate between phases; named after the diagram in Royce (1970), who warned a single pass is risky'],
        ['Cost of late change', 'A change found late touches every earlier output, so it costs far more than the same change found early'],
        ['V-Model', 'Waterfall bent into a V: each test level mirrors a design level (requirements ↔ acceptance … module design ↔ unit test)'],
        ['Verification / validation', 'Did we build it right (vs the spec)? / Did we build the right thing (vs real needs)?'],
        ['Good fit', 'Stable requirements, fixed contracts, regulated or safety-critical work, strong audit needs']
      ]
    },
    {
      h: 'Iterative, incremental & Agile values',
      rows: [
        ['Iterative', 'Build, get feedback, improve, repeat — a rough version of everything, then refine'],
        ['Incremental', 'Deliver the system slice by slice, each slice usable; most teams combine both'],
        ['Roots', 'Spiral model (Boehm, 1986), Unified Process (1990s) → Agile Manifesto (2001)'],
        ['Agile Manifesto (2001)', 'Individuals & interactions · working software · customer collaboration · responding to change — valued over processes & tools, comprehensive documents, contract negotiation, following a plan'],
        ['12 principles', 'Early, frequent delivery · business and developers together · sustainable pace · simplicity · reflect and adjust'],
        ['Misreadings', '✗ no documents · ✗ no plan · ✗ faster with no trade-offs → ✓ just enough docs, a plan you expect to change']
      ]
    },
    {
      h: 'Scrum & estimation',
      rows: [
        ['Scrum Guide 2020', 'A light framework built on empiricism: transparency, inspection, adaptation'],
        ['Accountabilities', 'Product Owner (value, orders the backlog) · Scrum Master (helps everyone use Scrum well) · Developers (a usable Increment each Sprint)'],
        ['Events', 'Sprint (≤ 1 month) · Sprint Planning (≤ 8 h) · Daily Scrum (15 min) · Sprint Review (≤ 4 h) · Retrospective (≤ 3 h)'],
        ['Artefacts → commitments', 'Product Backlog → Product Goal · Sprint Backlog → Sprint Goal · Increment → Definition of Done'],
        ['User story', 'As a &lt;who&gt;, I want &lt;what&gt;, so that &lt;why&gt; · INVEST · acceptance criteria as Given / When / Then'],
        ['Points, velocity, burndown', 'Relative size (1, 2, 3, 5, 8, 13) · velocity = points Done per Sprint · forecast a range · never compare teams by velocity']
      ]
    },
    {
      h: 'Kanban & Lean',
      rows: [
        ['Kanban (Anderson)', 'Start with what you do now · visualise · limit WIP · manage flow · make policies explicit'],
        ['WIP limits', '“Stop starting, start finishing” — pull new work only when a slot is free'],
        ['Little’s Law', 'Lead time = WIP ÷ throughput (10 items ÷ 2 per day = 5 days)'],
        ['Lean (Toyota)', 'Value = what the customer would pay for; 無駄 muda (waste) = everything else'],
        ['7 software wastes', 'Partially done work · extra features · relearning · handoffs · delays · task switching · defects'],
        ['Value-stream map', 'Follow one request from idea to customer; flow efficiency = work time ÷ lead time; attack the biggest wait first; 改善 kaizen']
      ]
    },
    {
      h: 'Scaling, hybrid & DevOps',
      rows: [
        ['Why scaling is hard', 'Paths between n teams = n × (n − 1) ÷ 2; reduce dependencies before adding coordination'],
        ['Feature teams', 'One team delivers end to end; one product backlog and one Product Owner for many teams (LeSS idea)'],
        ['Sync many teams', 'Shared cadence, joint planning (e.g. PI Planning in SAFe), program board, Scrum of Scrums, one system demo'],
        ['Water-Scrum-Fall', 'Big upfront plan + sprints inside dev + a long test and release at the end — feedback arrives too late'],
        ['A hybrid that works', 'Light upfront (vision, risks, budget range), release to pilots every few sprints, gates that check outcomes'],
        ['DORA four keys', 'Deployment frequency · lead time for changes · change failure rate · time to restore; measure the system, never rank people']
      ]
    },
    {
      h: 'Choosing a method & contracts',
      rows: [
        ['Weighted matrix', 'Traits weighted 1–5 for the project × methods scored 1–5 per trait → total = Σ weight × score'],
        ['Sense-check', 'Same scores, new weights → new winner · a gap under ~10% is a close call · also weigh skills, culture, contract'],
        ['Iron triangle', 'Scope · time · cost (quality inside). Plan-driven fixes scope; agile fixes time and cost and flexes scope'],
        ['請負 ukeoi', 'Fixed price for a finished result; vendor carries the risk (and adds a buffer); change → change request (変更管理 henkou kanri)'],
        ['準委任 jun-inin', 'Pay for work done with due care (e.g. per sprint); the client carries the risk and must steer'],
        ['Agile-friendly', 'Price per sprint or release · capped T&amp;M · swap clause (new item in, same size out) · early exit after any sprint']
      ]
    },
    {
      h: 'The Japanese SI process',
      rows: [
        ['Phases', '要件定義 youken teigi (requirements) → 基本設計 kihon sekkei (basic design) → 詳細設計 shousai sekkei (detailed design) → 製造 seizou (build)'],
        ['Test levels', '単体テスト tantai (unit) → 結合テスト ketsugou (integration) → 総合テスト sougou (system) → 受入テスト ukeire (client acceptance)'],
        ['検収 kenshuu', 'The client’s formal acceptance (検収書); under 請負 it usually triggers payment'],
        ['V pairings', '単体 ↔ 詳細設計 · 結合 ↔ 基本設計 · 総合 ↔ 要件定義 · 受入 ↔ business need; companies with a separate プログラム設計 shift each pair by one'],
        ['レビュー rebyuu', 'Every document is reviewed (peers, then client); findings (指摘 shiteki) per page are recorded and closed'],
        ['品質指標 hinshitsu shihyou', 'Test density = cases ÷ KLOC · bug density = bugs ÷ KLOC, vs a baseline from past projects; too few bugs is a warning too']
      ]
    },
    {
      h: 'Changing how a team works',
      rows: [
        ['Start with why', 'Agree the problem and a measurable goal (e.g. lead time from 180 to under 30 days) before choosing a method'],
        ['Pilot', 'One willing team, a real Product Owner from the business, a trained Scrum Master, the manager as coach'],
        ['Expect a dip', 'Velocity often drops for a few sprints (a J-curve) while habits change'],
        ['Fix the habits', 'Definition of Done includes testing; testers work inside the sprint; a retrospective every sprint'],
        ['Keep what adds value', 'Architecture notes, audit and security sign-off, client acceptance — per release instead of once'],
        ['Measure, then spread', 'Compare DORA-style measures before and after; spread team by team; not every team needs Scrum']
      ]
    }
  ],
  project: {
    title: 'Choose a methodology and write a one-page delivery plan',
    intro: 'Put the whole track to work on one project — a real one from your job, or a practice one such as the fictional <b>ShopCo</b> store app or a <b>Sakura Bank</b> reporting system. You will describe the project, choose a methodology with a weighted matrix, pick a contract model, and write a one-page delivery plan that a manager or client could approve. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Describe the project.</b> In 3–5 lines: the goal, the users, the deadline, the budget range, the team (size, skills, location) and any regulation or audit needs.',
      '<b>List 4–6 traits that drive the choice.</b> For example: how often requirements will change, how often you must release, how available the customer is, audit and document needs, fixed scope or date, type of work (planned vs interrupt-driven).',
      '<b>Weight and score.</b> Weight each trait 1–5 for this project. Score Waterfall/V-Model, Scrum, Kanban and a hybrid 1–5 on each trait. Compute Σ weight × score and the gap between the top two.',
      '<b>Sense-check.</b> Change the two biggest weights by ±1: does the winner change? Consider team experience, company culture and how you will be paid. Write one sentence on why the winner fits.',
      '<b>Pick a contract model.</b> Fixed price (請負), time and materials (準委任), or a middle ground (price per sprint, cap, swap clause). Say who carries which risk and how a change will be handled.',
      '<b>Write the delivery plan.</b> Phases or cadence, roles, key events and reviews, the Definition of Done, the quality gates or test levels, and the first three milestones with dates.',
      '<b>Choose your measures.</b> Pick 3 measures you will report (e.g. lead time, deployment frequency, change failure rate, or for SI projects test and bug density), and when you will revisit the method.'
    ],
    starter: [
      '# 1. Project',
      'Goal: [ ]',
      'Users: [ ] · Deadline: [ ] · Budget range: [ ]',
      'Team: [size, skills, location]',
      'Regulation / audit: [ ]',
      '',
      '# 2–3. Weighted matrix (weights and scores 1–5)',
      'Trait (weight)          Waterfall  Scrum  Kanban  Hybrid',
      '[trait 1] ([w])            [ ]       [ ]     [ ]     [ ]',
      '[trait 2] ([w])            [ ]       [ ]     [ ]     [ ]',
      '[trait 3] ([w])            [ ]       [ ]     [ ]     [ ]',
      '[trait 4] ([w])            [ ]       [ ]     [ ]     [ ]',
      'Σ weight × score           [ ]       [ ]     [ ]     [ ]',
      'Gap between top two: [ ] of [max] = [ ]%',
      '',
      '# 4. Decision',
      'Chosen: [method] — because [one sentence]',
      'Sensitivity: [does the winner change if weights move ±1?]',
      '',
      '# 5. Contract',
      'Model: [請負 / 準委任 / per sprint / capped T&M]',
      'Risk carried by: [client / vendor / shared]',
      'How change is handled: [change request / swap clause / re-prioritise]',
      '',
      '# 6. Delivery plan',
      'Cadence or phases: [e.g. 2-week sprints / 要件定義 → 基本設計 → …]',
      'Roles: [Product Owner, Scrum Master, PM, testers …]',
      'Reviews and gates: [sprint review / design review / 検収]',
      'Definition of Done: [coded, tested, reviewed, documented]',
      'Milestones: 1. [date] [ ]  2. [date] [ ]  3. [date] [ ]',
      '',
      '# 7. Measures and review',
      'We will report: [measure 1], [measure 2], [measure 3]',
      'We will revisit the method on: [date or milestone]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Second project:</b> run the same matrix for a very different project (e.g. a regulated system vs a new consumer app) and explain why the winner changes.',
      '<b>Value-stream map:</b> map one real request from idea to users in your team today, mark work time and wait time, and name the biggest waste.',
      '<b>Japanese SI version:</b> rewrite the plan with the SI phases (要件定義 → … → 検収), the document produced in each phase, and a 品質指標 baseline for 結合テスト.',
      '<b>Transformation pitch:</b> if your team is plan-driven today, write a six-month pilot proposal: the problem, the pilot team, what you will keep, and the before/after measures.'
    ]
  }
};
