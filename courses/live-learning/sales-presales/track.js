/* Sales & Pre-sales for Engineers track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 14 lessons. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Roles and the funnel',
      rows: [
        ['Account executive (AE)', 'Owns the relationship, the deal, the forecast and the price'],
        ['Pre-sales engineer (SE)', 'Owns the technical win: discovery, demo, proof, scope and estimate'],
        ['Funnel', 'Lead → qualified → demo → proposal → won; every stage loses deals'],
        ['Win rate', 'Won ÷ deals at a named stage, e.g. 4 ÷ 10 proposals = 40%'],
        ['Trust', '“I don’t know, I’ll check” beats a wrong yes; never promise what delivery cannot build']
      ]
    },
    {
      h: 'Discovery and qualification',
      rows: [
        ['Dig in order', 'Situation → problem → impact (money, hours) → outcome'],
        ['Good questions', 'Open (“Walk me through…”), follow-up (“For example?”), quantify (“How many?”)'],
        ['Playback', 'Summarise what you heard; agree the next step with a date'],
        ['BANT', 'Budget, Authority, Need, Timing; score 0–2 each, pursue at 6+ of 8'],
        ['MEDDICC', 'Metrics, Economic buyer, Decision criteria, Decision process, Identify pain, Champion, Competition']
      ]
    },
    {
      h: 'Value and demos',
      rows: [
        ['Value ladder', 'Feature (what it is) → benefit (what changes) → value (what it is worth)'],
        ['Value formulas', 'Hours saved × cost per hour; errors avoided × cost per error; use their numbers'],
        ['Payback', 'Cost ÷ monthly value, e.g. ¥2.64M ÷ ¥0.72M ≈ 3.7 months'],
        ['Tell, show, tell', 'Tell their pain → show 2–3 moments that fix it → tell the value'],
        ['Demo safety', 'Their data, a rehearsal, a backup recording, pauses for questions']
      ]
    },
    {
      h: 'Proof, estimates and proposals',
      rows: [
        ['PoC rules', 'Written measurable criteria, a timebox, people and data, the next step if it passes'],
        ['PERT', 'Expected = (O + 4M + P) ÷ 6; add testing, meetings and a contingency'],
        ['Present a range', 'Low, high and expected, with the assumptions and the biggest driver'],
        ['Proposal order', 'Summary, understanding, solution, scope, plan, price, next steps'],
        ['Scope', 'In, out and assumptions; a broken assumption becomes a change request']
      ]
    },
    {
      h: 'Objections, pricing and bids',
      rows: [
        ['Five steps', 'Listen → acknowledge → clarify → respond → confirm'],
        ['Cost of doing nothing', 'What the current problem keeps costing every month'],
        ['T&M vs fixed price', 'T&M: customer carries scope risk. Fixed: vendor carries it, adds a margin'],
        ['Subscription vs licence', 'Compare total cost over 3 years, not year one'],
        ['RFP', 'Bid/no-bid score first; compliance matrix: comply, partial (how and when), not comply']
      ]
    },
    {
      h: 'Japan and handover (JP / EN)',
      rows: [
        ['SIer / エスアイヤー', 'System integrator that resells, integrates and supports; win its engineers too'],
        ['根回し nemawashi', 'Building agreement one by one before the formal meeting'],
        ['稟議書 ringi-sho', 'Approval request written by the champion, stamped by each manager'],
        ['見積書 · 発注書 · 検収', 'Quotation · purchase order · acceptance; many firms budget for an April–March year'],
        ['Mutual action plan', 'Shared tasks, owners and dates on both sides, up to signing'],
        ['Handover pack', 'Scope as signed, every promise, assumptions and risks, key people; SE joins the kick-off']
      ]
    }
  ],
  project: {
    title: 'A Pre-sales Pack for One Deal',
    intro: 'Pick a fictional customer with a real-looking problem, such as a clinic, a warehouse or a school, and a product you know. Build the pack a pre-sales engineer would bring from first call to handover.',
    steps: [
      '<b>Discovery notes.</b> Write the situation, problem, impact and outcome, with at least two numbers from the customer.',
      '<b>Qualify.</b> Score the deal with BANT (0–2 each) and write one line on the champion and the economic buyer.',
      '<b>Value case.</b> Climb the ladder for two features and compute the value per month and the payback period.',
      '<b>Demo plan.</b> A 30-minute tell-show-tell agenda with minutes, one moment per pain.',
      '<b>PoC rules.</b> Three measurable criteria, a timebox and the agreed next step.',
      '<b>Estimate.</b> Four to six tasks with O/M/P, PERT values, testing, contingency and a range.',
      '<b>One-page proposal.</b> Executive summary, scope in/out, assumptions, price and next step.',
      '<b>Objections and handover.</b> Answer the two objections you expect, then write the handover pack.'
    ],
    starter: '# Pre-sales pack: <customer>\n## 1. Discovery\n- Situation:\n- Problem (with a number):\n- Impact (money or hours):\n- Outcome:\n## 2. Qualification (BANT 0–2)\n- Budget:  Authority:  Need:  Timing:  Total: /8\n## 3. Value\n- Feature → benefit → value per month:\n- Payback = cost ÷ monthly value:\n## 4. Demo agenda (30 min)\n## 5. PoC criteria + timebox\n## 6. Estimate (O / M / P / PERT)\n## 7. Proposal summary + scope\n## 8. Objections + handover pack',
    done: [
      'Discovery notes contain at least two customer numbers and a clear outcome',
      'The BANT total is shown and the pursue / nurture decision follows the bar',
      'Value per month and payback are computed and the arithmetic checks out',
      'The demo agenda adds up to 30 minutes and every moment maps to a pain',
      'Every PoC criterion has a number and a way to measure it',
      'The estimate shows PERT values, contingency and a low–high range with assumptions',
      'The proposal lists what is out of scope, and the price matches in every place',
      'The handover pack lists every promise and marks whether it is in the contract'
    ],
    stretch: [
      'Rewrite the pack for a Japanese enterprise sold through an SIer: who does nemawashi, and what goes into the ringi-sho?',
      'Price the same scope as T&M, fixed price with a risk margin, and a 3-year subscription, and compare who carries the risk.',
      'Ask a friend to play the buyer and raise three objections; record how you used the five steps.'
    ]
  }
};
