/* Government & Public Services track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, places and figures are fictional examples; Japan facts are as of 2026.
 * General education, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Budget · general account', '予算 yosan · 一般会計 ippan kaikei · the main yearly budget voted by the assembly'],
        ['Local allocation tax', '地方交付税 chihou koufuzei · money the nation shares to even out local tax bases'],
        ['Settlement', '決算 kessan · the actual result of the fiscal year'],
        ['Multi-year commitment', '債務負担行為 saimu futan koui · budget approval to commit future years'],
        ['Specification', '仕様書 shiyousho · what the buyer requires, written before bidding'],
        ['Tender · acceptance', '入札 nyuusatsu · 検収 kenshuu · competition for a contract · confirming delivery'],
        ['Comprehensive evaluation', '総合評価落札方式 · winner chosen on quality and price together'],
        ['My Number · My Number Card', '個人番号 · マイナンバーカード · the 12-digit number · the optional photo ID'],
        ['Once only · digital first', 'ワンスオンリー · デジタルファースト · principles of the Digital Procedure Act'],
        ['Standardisation · Government Cloud', '自治体システム標準化 · ガバメントクラウド · standard local systems on shared cloud'],
        ['Fit and gap · cut-over', 'フィット＆ギャップ · 本番切替 · compare with the standard · switch to the new system']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Online completion rate', 'Procedures finished fully online ÷ all procedures · rising every year, with assisted help kept'],
        ['Fields typed again', 'Fields residents re-enter that the government already holds · falling towards zero'],
        ['Counter trips per life event', 'Visits needed for one event (moving, birth) · one or none'],
        ['IT share of spending', 'IT spending ÷ total spending · know it; compare value, not just size'],
        ['Five-year cost (TCO)', 'Build + yearly operation × years · compare bids on this, not build price'],
        ['Bidders per tender', 'Valid bids received · more than one; one bidder signals lock-in'],
        ['Running cost vs baseline', '(Cost now − FY2018 baseline) ÷ baseline · national goal for standard systems: −30%'],
        ['Error rate (AI, migration)', 'Errors found ÷ items checked · below a target set before the pilot or rehearsal']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Resident register system', 'Who lives where · the base most other local systems read'],
        ['Tax systems', 'Resident tax, fixed asset tax, light vehicle tax · assessments, bills, payments'],
        ['Welfare and benefits', 'National Health Insurance, child allowance, care insurance · eligibility, payments'],
        ['Mynaportal (マイナポータル)', 'Online portal for procedures and one’s own records · login with the card'],
        ['Information-sharing network', 'Agencies exchange data using codes, not the number itself'],
        ['Government Cloud', 'Cloud services selected by the Digital Agency · hosts standard local systems'],
        ['Three-layer network', 'My Number layer · LGWAN layer · internet layer through a prefecture security cloud']
      ]
    },
    {
      h: 'The yearly calendar (Japan)',
      rows: [
        ['1 April', 'Fiscal year starts · tender notices begin'],
        ['By end of August', 'Ministries send budget requests (概算要求) to the Ministry of Finance'],
        ['Autumn', 'Local departments request next year’s budget'],
        ['December', 'Cabinet decides the national draft budget'],
        ['February–March', 'Diet and local assemblies vote budgets'],
        ['By 31 March', 'Acceptance and payment; unspent money does not roll over']
      ]
    },
    {
      h: 'Rules and risks (structure, as of 2026)',
      rows: [
        ['APPI (個人情報保護法)', 'One personal information law; covers local governments since April 2023'],
        ['My Number Act', 'Number used only where the law allows: social security, tax, disaster response'],
        ['ISMAP', 'Cloud services assessed and listed for government use'],
        ['Digital Procedure Act (2019)', 'Digital first, once only, connected one-stop'],
        ['Standardisation law (2021)', '20 core local businesses follow national standard specifications'],
        ['Main risks', 'Big-bang failure · vendor lock-in · wrong recipients · payment errors · unchecked AI output']
      ]
    }
  ],
  project: {
    title: 'Service and Procurement Plan for One Life Event',
    intro: 'Pick one life event (moving house, having a baby, or a death in the family) in fictional Hoshizora City (82,000 residents). You will map the current journey, redesign it with the once-only principles, and write a short buying plan for the system change, as a city digital team would.',
    steps: [
      '<b>Map today’s journey.</b> List every form, counter and department involved; count forms, trips, minutes and fields typed again.',
      '<b>Find the owners.</b> For each step, note which level owns the law, who pays and who serves the resident.',
      '<b>Redesign it.</b> Apply digital first, once only and connected one-stop; mark what still needs a visit and why.',
      '<b>Check the data rules.</b> For each data share, write the legal basis, the minimum fields and who can see them.',
      '<b>Set KPIs.</b> Choose 3–4 measures with before and target values, including one for residents who need help.',
      '<b>Write the buying plan.</b> Lots, evaluation method (quality + price), data and exit clauses, and a budget-calendar timeline.',
      '<b>List the risks.</b> Top five risks (for example lock-in, migration errors, payment mistakes) with one control each.'
    ],
    starter: [
      '# Life event: ____________________',
      '',
      '## Today (forms · trips · minutes · fields typed again)',
      '- Step 1: ...',
      '',
      '## Owners (law · money · counter)',
      '',
      '## Redesign (digital first · once only · one-stop · still in person)',
      '',
      '## Data rules (basis · minimum fields · who sees)',
      '',
      '## KPIs (before → target)',
      '',
      '## Buying plan (lots · evaluation · data and exit · timeline)',
      '',
      '## Top five risks and controls'
    ].join('\n'),
    done: [
      'The current journey has counted numbers: forms, trips, minutes and fields typed again.',
      'Every step names the level that owns the law, the money and the counter.',
      'The redesign uses all three principles and keeps a non-digital route.',
      'Every data share has a legal basis and a minimum field list.',
      'The buying plan has lots, a scoring method, data and exit clauses, and dates that fit the April–March year.',
      'Five risks each have one concrete control.'
    ],
    stretch: [
      'Estimate the five-year cost (build + operation) of two options and compare them.',
      'Add one low-risk AI use for staff, with a review sample size and an error target.',
      'Write a one-page plain-language explanation of the change for residents.'
    ]
  }
};
