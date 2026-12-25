/* Pharmaceuticals track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; rules as of 2026.
 * General education, not legal or medical advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Originator / generic maker', '新薬メーカー / 後発品メーカー · invents new drugs / copies them after exclusivity'],
        ['Generic / biosimilar', '後発医薬品 / バイオシミラー · bioequivalent copy / highly similar copy of a biologic'],
        ['NHI drug price', '薬価 · national list price of a reimbursed drug in Japan'],
        ['Price revision', '薬価改定 · yearly change of list prices, usually downward'],
        ['Clinical trial notification', '治験届 · filed with the regulator before a trial in Japan'],
        ['Ethics review board', '治験審査委員会 (IRB) · reviews whether a trial is safe and fair'],
        ['Marketing authorisation holder', '製造販売業者 (MAH) · answers for a product on the market'],
        ['Re-examination period', '再審査期間 · years after approval before generics can be approved'],
        ['Early post-marketing vigilance', '市販直後調査 (EPPV) · active safety collection in the first 6 months'],
        ['Adverse event', '有害事象 · any harmful event in a patient taking a drug'],
        ['Deviation / CAPA', '逸脱 / 是正措置・予防措置 · a departure from procedure / the fix and prevention'],
        ['Wholesaler / MR', '卸 / 医薬情報担当者 · delivers medicines / informs doctors']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['R&D ratio', 'R&D ÷ revenue · often 15–25% for originators'],
        ['Likelihood of approval', 'Approved ÷ entered Phase I · often under 10%; varies by disease'],
        ['Cost per approved drug', 'All spend (including failures) ÷ approvals · lower is better'],
        ['Enrolment vs plan', 'Enrolled ÷ planned to date · 100% or more; below 90% needs action'],
        ['Screen-failure rate', 'Failed screening ÷ screened · as planned; a rise points to strict criteria'],
        ['LPLV to database lock', 'Weeks from last visit to lock · shorter is better, quality unchanged'],
        ['Right first time', 'Batches with no deviation ÷ all batches · higher is better; trend minor deviations'],
        ['Release lead time', 'Days from end of production to release · at or under target'],
        ['OTIF', 'Orders on time and in full ÷ all orders · higher is better'],
        ['On-time safety reports', '15-day reports sent in time ÷ all due · the target is 100%']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['ELN / LIMS', 'Lab notebook / lab samples and results · experiments, test data'],
        ['CTMS', 'Runs the trial · sites, visits, milestones'],
        ['EDC', 'Trial database · patient visit data, queries, audit trail'],
        ['IRT', 'Randomisation and trial drug supply · treatment codes, kits'],
        ['RIM / eCTD', 'Regulatory records and submissions · approvals, labels per country'],
        ['MES / ERP', 'Batch execution / planning and finance · batch records, stock, orders'],
        ['Safety database', 'Adverse event cases · coded with MedDRA, reported on clocks'],
        ['CRM', 'Medical rep activity · visits, information requests, safety hand-offs'],
        ['Data platform', 'Joins data for reports · product master, access control']
      ]
    },
    {
      h: 'GxP and rules',
      rows: [
        ['GLP · GCP · GMP · GDP · GVP', 'Good practice for lab studies, trials, plants, distribution, safety'],
        ['GQP (Japan)', 'Quality assurance duties of the MAH, including release to the market'],
        ['ALCOA+', 'Attributable, legible, contemporaneous, original, accurate + complete, consistent, enduring, available'],
        ['Electronic records', 'US 21 CFR Part 11 · EU Annex 11 · Japan ER/ES guideline'],
        ['Expedited safety reports', 'Serious and unexpected: 15 days; unexpected deaths or life-threatening reactions in trials: 7 days'],
        ['Patent', '20 years from filing; extension of up to 5 years for time lost in trials and review']
      ]
    },
    {
      h: 'Japan market in one table',
      rows: [
        ['Insurance', 'Universal; patients usually pay 10–30% by age and income, with a monthly cap'],
        ['Pricing', 'Set by the state; new drugs priced against similar drugs or from costs'],
        ['Price revisions', 'Every year, toward actual market prices'],
        ['Generics', 'Around 80% of volume where a generic exists'],
        ['Channel', 'A few large wholesalers; MRs inform doctors and collect safety reports'],
        ['Drug lag / drug loss', 'Late arrival / no development for Japan; answer: join global trials early']
      ]
    }
  ],
  project: {
    title: 'A pipeline and patent-cliff brief for Hoshi Pharma',
    intro: 'Hoshi Pharma (fictional) will lose exclusivity on its top product HP-101 in three years. Using the starter figures, write a two-page brief for the board: the size of the revenue gap, how much the pipeline can fill after risk, the health of its key trial and plant, and three recommendations.',
    steps: [
      '<b>Size the cliff.</b> HP-101 sells ¥240bn a year and is expected to lose 80% of that within two years of exclusivity ending. Work out the yearly gap and its share of total revenue.',
      '<b>Risk-adjust the pipeline.</b> Use the lesson’s success rates (Phase I→II 50%, II→III 30%, III→filing 60%, filing→approval 8 of 9) to get each candidate’s chance of approval, then multiply by its peak sales.',
      '<b>Compare.</b> Add up the risk-adjusted peak sales and compare them with the gap. How much is still missing?',
      '<b>Check the key trial.</b> HP-205’s enrolment is 1,800 of 2,400 at month 12 and now runs at 200 a month. Forecast the end of enrolment and the effect on filing.',
      '<b>Check supply.</b> Read the plant figures (right first time, release lead time, OTIF) and say whether supply is ready for a launch.',
      '<b>Japan view.</b> Add one paragraph on Japan: yearly price revisions, generics and the risk of drug lag for the pipeline.',
      '<b>Recommend.</b> Write three recommendations, each with a reason and a first step (for example: speed up HP-205, in-license a late-stage drug, cut release lead time).'
    ],
    starter: [
      '# Hoshi Pharma (fictional) · ¥ billion',
      'Revenue 600 · HP-101 sales 240 · exclusivity ends in year 3 · sales −80% within 2 years after',
      'Pipeline: HP-205 Phase III, peak sales 150 · HP-310 Phase II, peak 200 · HP-412 Phase I, peak 300',
      'Success rates: I→II 50% · II→III 30% · III→filing 60% · filing→approval 8 of 9',
      'HP-205 trial: 2,400 planned · 1,800 enrolled at month 12 · now 200 a month · lock 8 weeks after LPLV',
      'Kofu plant: 200 batches, 24 with deviations · release lead time 14 days (target 10) · OTIF 94%',
      'Japan: list prices about −4% a year · generics about 80% of volume'
    ].join('\n'),
    done: [
      'Gap computed with the formula shown (check: ¥192bn a year, 32% of revenue)',
      'Chance of approval per candidate (check: HP-205 53%, HP-310 16%, HP-412 8%)',
      'Risk-adjusted peak sales and the shortfall (check: 80 + 32 + 24 = ¥136bn; ¥56bn still missing)',
      'Enrolment forecast (check: 3 more months, enrolment ends in month 15)',
      'Plant readiness judged from RFT 88%, lead time 14 vs 10 days and OTIF 94%, with one action',
      'A Japan paragraph and three recommendations, each with a reason and a first step'
    ],
    stretch: [
      'Add timing: discount each candidate’s sales by the year it could launch, and show the gap year by year.',
      'Add a safety view: which systems and processes (PV, EPPV in Japan) must be ready for the HP-205 launch.',
      'Write the summary page in Japanese using the glossary terms.'
    ]
  }
};
