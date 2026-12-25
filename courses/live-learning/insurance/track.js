/* Insurance track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 14 lessons. Companies and figures are fictional examples; Japan facts in outline as of 2026.
 * General education, not legal or financial advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Life insurance', '生命保険 seimei hoken · covers people: death, survival, savings, annuities'],
        ['Non-life insurance', '損害保険 songai hoken · covers things and liability: motor, fire, liability, marine'],
        ['Third sector', '第三分野 daisan bunya · medical, cancer and nursing-care cover'],
        ['Premium', '保険料 hokenryō · what the customer pays for cover'],
        ['Claim / claim payment', '保険金請求 / 保険金 hokenkin · the request and the money paid'],
        ['Underwriting', '引受 hikiuke · deciding whether, at what price and on what terms to accept a risk'],
        ['Duty of disclosure', '告知義務 kokuchi gimu · answering the insurer’s questions truthfully'],
        ['Reinsurance', '再保険 saihoken · insurance bought by insurers'],
        ['Reserves', '責任準備金 / 支払備金 · reserves for future benefits / for claims not yet paid'],
        ['Appointed actuary', '保険計理人 hoken keirinin · confirms reserves and key calculations']
      ]
    },
    {
      h: 'Business model',
      rows: [
        ['Risk pooling', 'Many similar risks share the cost of the few losses; the law of large numbers makes it predictable'],
        ['Premium', 'Pure premium (frequency × severity) + expenses + margin'],
        ['Value chain', 'Product → distribution → underwriting → policy admin → claims; reinsurance and investment behind'],
        ['Two profit engines', 'Underwriting result (premiums − claims − expenses) + investment income on the float'],
        ['Adverse selection / moral hazard', 'Riskier people buy more / insured people take less care']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Loss ratio', 'Incurred losses ÷ earned premium · stable and in line with pricing; varies by line'],
        ['Expense ratio', 'Expenses ÷ premium · lower is better; check earned vs written definition'],
        ['Combined ratio', 'Loss ratio + expense ratio · below 100% = underwriting profit; read by line and over years'],
        ['Persistency (life)', 'Policies in force at month 13 / 25 ÷ policies sold · high and stable by channel'],
        ['Retention (non-life)', 'Policies renewed ÷ policies due · high, without heavy discounts'],
        ['Claims cycle time / STP share', 'FNOL to payment in days / share with no human touch · fast, with leakage under control'],
        ['Solvency margin ratio (Japan)', 'Margin ÷ (total risk × ½) · well above the 200% early corrective action line']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Channels', 'Agent portal, web and app, call centre · quotes, applications, FNOL'],
        ['Rating engine', 'Calculates prices from rating factors and rules · rate tables, rules, versions'],
        ['Policy admin system (PAS)', 'System of record for products and policies · policy versions, parties, cover, dates'],
        ['Billing', 'Collects premiums, refunds, instalments · payment plans, bank transfers'],
        ['Claims system', 'FNOL to payment · claims, reserves, payments, recoveries, documents'],
        ['Reinsurance system', 'Cessions and recoveries · treaties, layers, bordereaux'],
        ['Data warehouse', 'Reporting, actuarial, regulator returns · triangles, KPIs, exposure']
      ]
    },
    {
      h: 'Risk transfer, actuarial & regulation',
      rows: [
        ['Quota share', 'Reinsurer takes a fixed % of every premium and loss; pays a ceding commission'],
        ['Excess of loss', 'Reinsurer pays above the retention up to a limit (e.g. 2,000 xs 1,000)'],
        ['Chain ladder', 'Development factors from a loss triangle project ultimate claims; reserve = ultimate − paid'],
        ['Fraud detection', 'Rules + model score + network links → SIU; precision vs recall; a person decides'],
        ['Japan regulator', 'FSA (金融庁) under the Insurance Business Act (保険業法); moving to an economic value-based solvency ratio (ESR)'],
        ['Selling rules (Japan, 2016)', 'Grasp customer intent (意向把握) and give the information needed to decide (情報提供)']
      ]
    }
  ],
  project: {
    title: 'Insurance KPI and Claims Review for a Fictional Insurer',
    intro: 'You are a business analyst at the fictional Kaede General Insurance. Using the small dataset below, you compute the core KPIs by line, review the claims process, and write a one-page recommendation for the head of claims and the CFO.',
    steps: [
      '<b>Read the data.</b> Copy the starter table into a spreadsheet (or a notes file): earned premium, paid claims, change in reserves and expenses by line, plus the claims process numbers.',
      '<b>Compute incurred losses.</b> For each line, incurred = paid + change in reserves.',
      '<b>Compute the ratios.</b> Loss ratio, expense ratio and combined ratio for each line and for the total.',
      '<b>Find the problem line.</b> Which line loses money? Is it the loss ratio or the expense ratio?',
      '<b>Review claims.</b> Compute the average cycle time from the three lanes, and the STP share.',
      '<b>Price the fix.</b> If STP rises from 10% to 30% (STP costs ¥4,000, manual ¥19,000), what is the yearly saving on 50,000 claims?',
      '<b>Write the one-pager.</b> Findings, two recommendations with the KPI that proves each, and two risks with responses.'
    ],
    starter: 'Kaede General Insurance · last year (¥ billion; example figures)\n\nLine       Earned premium  Paid claims  Change in reserves  Expenses\nMotor            50              33              +2              15\nFire             20               8              +1               7\nLiability        10               5              +3               4\n\nClaims process (motor, last month)\nLane          Claims   Average days\nFast track       100        2\nAdjuster         800       18\nSIU              100       40\n\nYour one-pager:\n1. KPIs by line (loss / expense / combined ratio):\n2. Problem line and why:\n3. Claims: average cycle time, STP share:\n4. Saving if STP goes from 10% to 30%:\n5. Recommendations + KPI for each:\n6. Risks + responses:',
    done: [
      'Incurred losses: motor 35, fire 9, liability 8; total 52',
      'Combined ratios: motor 100%, fire 80%, liability 120%, total 97.5%',
      'Liability named as the problem line, with the reason (loss ratio 80% plus expense ratio 40%)',
      'Average motor cycle time = (100 × 2 + 800 × 18 + 100 × 40) ÷ 1,000 = 18.6 days; STP share 10%',
      'Saving: cost falls from ¥17,500 to ¥14,500 per claim; × 50,000 = ¥150,000,000 a year',
      'Each recommendation has a KPI and each risk has a response'
    ],
    stretch: [
      'Add a 3 × 3 paid-claims triangle for liability and estimate the reserve with the chain ladder.',
      'Design a quota share or excess of loss treaty for the liability line and show its effect on the net combined ratio.',
      'Rewrite the one-pager for a Japanese steering committee: a short summary first, decisions requested, and who was consulted (根回し).'
    ]
  }
};
