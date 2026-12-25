/* IT Services & System Integration track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 15 lessons. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['System integrator (SIer)', 'エスアイヤー · builds, connects and runs systems for clients'],
        ['Contract development', '受託開発 (jutaku kaihatsu) · building a system to a client’s order'],
        ['Maintenance & operations', '保守運用 (hoshu unyou) · keeping a live system running, usually a monthly fee'],
        ['Contract for a result', '請負 (ukeoi) · vendor completes a deliverable, paid at acceptance'],
        ['Quasi-mandate', '準委任 (jun-inin) · vendor performs work with professional care (善管注意義務)'],
        ['Worker dispatch', '派遣 (haken) · the client directs the staff; needs a dispatch licence'],
        ['Disguised contracting', '偽装請負 (gisou ukeoi) · client directs vendor staff under 請負 / 準委任: illegal'],
        ['Acceptance', '検収 (kenshuu) · client confirms the result; the invoice follows'],
        ['Person-month · rate', '人月 (ningetsu) · 単価 (tanka) · effort unit and the price per unit'],
        ['Requirements · basic · detailed design', '要件定義 · 基本設計 · 詳細設計'],
        ['Unit · integration · system · acceptance test', '単体 · 結合 · 総合 · 受入テスト'],
        ['Upstream · downstream', '上流工程 · 下流工程'],
        ['Prime contractor · subcontractor', '元請け · 下請け; 多重下請け = many layers'],
        ['Bridge SE', 'ブリッジSE · links a Japan team and an offshore team'],
        ['Staged contract', '多段階契約 · a separate contract and price per phase'],
        ['Change control', '変更管理 · request → impact → approval → new plan and price'],
        ['Project on fire · loss-making project', '炎上 · 赤字プロジェクト'],
        ['In-house development', '内製化 (naiseika) · clients building their own teams']
      ]
    },
    {
      h: 'Pricing & contracts',
      rows: [
        ['Time & materials (T&M)', 'Client pays effort used × rate; the client carries overrun risk'],
        ['Fixed price', 'One price for an agreed scope; the vendor carries overrun risk and adds a buffer'],
        ['Break-even effort', 'Fixed price ÷ cost per person-month (¥23M ÷ ¥0.7M ≈ 32.9 person-months)'],
        ['Typical split', 'Requirements under 準委任 → design to test under 請負 → maintenance under 準委任'],
        ['契約不適合責任', '請負 liability when a result does not match the contract: repair, price cut, damages (2020 Civil Code reform)'],
        ['Milestone payments', 'Invoice per accepted deliverable to shrink the cash gap (¥18M → ¥6M in the lesson)']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Utilisation (稼働率)', 'Billable ÷ available hours · many firms aim for roughly 75–85%'],
        ['Gross margin', '(Revenue − direct cost) ÷ revenue · watch it per project and per service line'],
        ['Revenue per head', 'Revenue ÷ engineers · rises with rate and utilisation'],
        ['Recurring revenue share', 'Maintenance + outsourcing ÷ total revenue · higher = steadier business'],
        ['Win rate', 'Proposals won ÷ submitted · bid where you can win'],
        ['CPI · SPI', 'EV ÷ AC · EV ÷ PV · below 0.9 = escalate'],
        ['Defect density', 'Defects ÷ KLOC (or function points) · compare with your own baseline'],
        ['On-time milestones · CSAT', 'Share of milestones met · client satisfaction score']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['CRM', 'Leads, opportunities, pipeline · won deal → project code'],
        ['HR & skills database', 'Skills, certifications, availability · feeds staffing'],
        ['PSA / project management', 'Plans, staffing, timesheets · hours per project code'],
        ['ERP / accounting', 'Billing, cost, revenue recognition · invoices from hours and milestones'],
        ['Data warehouse + BI', 'Joins all systems · utilisation, margin and pipeline dashboards'],
        ['Key data rule', 'One project code everywhere; close timesheets weekly']
      ]
    },
    {
      h: 'Delivery & risk',
      rows: [
        ['Estimate', 'Items × unit effort + PM & QA + contingency; cross-check by analogy; give a range'],
        ['Cone of uncertainty', 'About ×0.5–×2 at the RFP, ×0.67–×1.5 after requirements, ×0.8–×1.25 after design'],
        ['Offshore', 'Real saving = rate gap − bridge SE − translation − rework − travel (60% → 40% in the lesson)'],
        ['Multi-layer subcontracting', 'Each layer keeps a margin and blurs requirements; keep chains short'],
        ['Subcontract Act (下請法)', 'Protects smaller subcontractors, e.g. pay on time, no unjust price cuts; strengthened from 2026'],
        ['Modernisation options', 'Rehost · replatform · refactor · rebuild · replace (SaaS)'],
        ['AI and 人月', 'Less effort means less effort-based revenue → move to outcome and value pricing']
      ]
    }
  ],
  project: {
    title: 'Proposal and Business Case for a Fictional SI Deal',
    intro: 'You are the proposal lead at Sakura Systems answering an RFP from Hoshi Clinic Group (fictional) for an appointment and billing system across 12 clinics. You will produce a one-page proposal summary and a small business case that a delivery head could approve.',
    steps: [
      '<b>Read the RFP.</b> Write the brief yourself: 12 clinics, online booking, billing, a staff app; go-live in 12 months; budget range ¥35–50M. List five things that are unclear.',
      '<b>Bid or no-bid.</b> Score fit, relationship, capacity and win chance (1–5 each) and decide; write two lines of reasons.',
      '<b>Estimate.</b> Build a bottom-up table (screens, interfaces, batch jobs, reports × unit effort), add 20% PM & QA and a contingency, and cross-check with one analogy. Give a range for the RFP stage.',
      '<b>Contract design.</b> Split the work into stages (準委任 / 請負 / monthly maintenance) and price each at ¥1,000,000 per person-month with a cost of ¥750,000.',
      '<b>Delivery model.</b> Decide what, if anything, goes offshore or nearshore; include bridge SE, translation and rework in the cost.',
      '<b>Business case.</b> Show stage-by-stage revenue, cost and margin, the cash gap with and without milestones, and three years of maintenance revenue.',
      '<b>Risks.</b> List the top five risks with an owner and a response, and the early-warning KPIs (CPI, SPI, defect curve) you will report monthly.'
    ],
    starter: 'A one-page proposal summary + a table with the estimate, prices, margins and cash per month (a spreadsheet or a Markdown table).',
    done: [
      'The estimate adds up item by item, includes PM & QA and contingency, and shows a range',
      'Each stage has a contract type (請負 or 準委任) with a one-line reason',
      'Margins and the largest cash gap are calculated and checked',
      'Offshore or nearshore costs include the hidden costs',
      'Five risks, each with an owner, a response and a warning sign'
    ],
    stretch: [
      'Add a rival bid and score both with a weighted evaluation table.',
      'Rewrite the pricing as an outcome-based offer (per clinic live, or per month of service) and compare the margins.',
      'Translate the one-page summary into business Japanese with the glossary terms.'
    ]
  }
};
