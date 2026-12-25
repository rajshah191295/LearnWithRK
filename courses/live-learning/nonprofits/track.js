/* Non-profits & NGOs track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. People, organisations and figures are fictional examples; Japan facts are structural,
 * as of 2026. General education, not legal or tax advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Donation', '寄付 kifu · a gift with nothing given back'],
        ['Grant', '助成金 joseikin · money for a set project and period, with a report'],
        ['Contracted service', '委託事業 itaku jigyou · paid to deliver a service the payer defines'],
        ['Membership fee', '会費 kaihi · yearly fee from members'],
        ['Restricted gift', '指定寄付 shitei kifu · tied to a purpose or a time'],
        ['Overhead (core costs)', '管理費 kanrihi · rent, finance, IT, governance, fundraising'],
        ['Board / trustee', '理事会 rijikai / 理事 riji · steers and checks the organisation'],
        ['Conflict of interest', '利益相反 rieki souhan · declare it and step out'],
        ['Beneficiary', '受益者 juekisha · the people the organisation serves'],
        ['Yearly activity report', '事業報告書 jigyou houkokusho · what was done, filed and published']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Income concentration', 'Largest payer ÷ total income · lower is safer; above about 25% is a warning'],
        ['Free reserves in months', 'Unrestricted, uncommitted reserves ÷ monthly spending · a board-set target, often 3–6 months'],
        ['Donor retention', 'Donors who give again ÷ last year’s donors · higher is better; first-year donors retain least'],
        ['Cost per donor acquired', 'Campaign cost ÷ new donors · compare with lifetime value, not the first gift'],
        ['Lifetime value', 'Yearly giving ÷ (1 − retention) · monthly donors are worth far more'],
        ['Cost per outcome', 'Programme cost ÷ outcomes (minus what would happen anyway) · compare programmes fairly'],
        ['Volunteer retention', 'Active after 3 months ÷ sign-ups · watch the drop before the first shift']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Donor CRM', 'System of record for supporters · gifts, consent, receipts, contact history'],
        ['Accounting', 'Books by fund code · restricted and unrestricted money kept apart'],
        ['Payment provider', 'Takes card and bank payments · hosted page for peaks; no card data at the charity'],
        ['Volunteer app', 'Availability, rosters, hours, screening dates'],
        ['Case management', 'Records about the people served · strict access; never copied to the CRM'],
        ['Reporting dashboard', 'KPIs from every system · counts and totals, no names']
      ]
    },
    {
      h: 'Funds, impact and governance',
      rows: [
        ['Restricted vs unrestricted', 'Restricted money follows the giver’s purpose; unrestricted pays core costs'],
        ['Full cost recovery', 'Price every project to include its fair share of core costs'],
        ['Theory of change', 'Inputs → activities → outputs → outcomes → impact, with assumptions written down'],
        ['Output vs outcome', 'What you delivered vs what changed for people'],
        ['Counterfactual', 'What would have happened anyway; estimate it with a comparison group'],
        ['Risk register', 'Likelihood × impact, an owner, controls and a review date for each top risk']
      ]
    },
    {
      h: 'Japan: legal forms (structural, check current rules)',
      rows: [
        ['NPO法人', 'Specified non-profit corporation · approved by the prefecture or designated city'],
        ['認定NPO法人', 'Certified NPO · donors get a tax benefit'],
        ['一般社団法人 / 一般財団法人', 'General association / foundation · founded by registration alone'],
        ['公益社団法人 / 公益財団法人', 'Public-interest association / foundation · approved by the national or a prefectural government'],
        ['社会福祉法人', 'Social welfare corporation · runs care homes, nurseries and other welfare services']
      ]
    }
  ],
  project: {
    title: 'A one-page health check for a fictional non-profit',
    intro: 'You will write a one-page health check for a small fictional non-profit of your choice, as if for its board. It brings the whole track together: money, impact, people, systems, risk and the Japan context.',
    steps: [
      '<b>Pick the organisation.</b> Invent a small non-profit (for example a food bank or a tutoring club): its mission, legal form and yearly income of about ¥30–80M.',
      '<b>Map the funding mix.</b> List 4–5 income sources with amounts, mark each restricted or unrestricted, and compute income concentration.',
      '<b>Check the reserves.</b> Add core costs and the overhead funders allow, then compute free reserves in months.',
      '<b>Write a theory of change.</b> One line each for inputs, activities, outputs, outcomes and impact, plus two assumptions and one indicator per box.',
      '<b>Pick five KPIs.</b> Include donor retention, cost per outcome and volunteer retention, with a formula and a target for each.',
      '<b>Sketch the systems.</b> Name the systems, the main data in each, and the rule that keeps beneficiary data out of the CRM.',
      '<b>Top three risks.</b> Score them (likelihood × impact), give each an owner and a control.'
    ],
    starter: [
      '# Health check: [name] (fictional)',
      'Mission: ...   Legal form: ...   Income: ¥...M',
      '',
      '## Funding mix',
      '| Source | ¥M | Restricted? |',
      'Largest payer share: ...%',
      '',
      '## Reserves',
      'Free reserves ¥...M ÷ ¥...M a month = ... months',
      '',
      '## Theory of change',
      'Inputs → Activities → Outputs → Outcomes → Impact',
      'Assumptions: 1) ...  2) ...',
      '',
      '## KPIs (formula · target)',
      '## Systems and data',
      '## Top 3 risks (L × I · owner · control)',
      '## Three recommendations for the board'
    ].join('\n'),
    done: [
      'Income sources add up to the stated total, and income concentration is computed.',
      'Free reserves exclude restricted money and are given in months.',
      'The theory of change separates outputs from outcomes and names at least two assumptions.',
      'Each KPI has a formula and a target.',
      'Beneficiary data is kept out of the donor CRM in the systems sketch.',
      'Each of the three risks has a score, an owner and a control.'
    ],
    stretch: [
      'Add a comparison group to one outcome and compute the cost per extra outcome.',
      'Write the surplus rule you would put in the organisation’s next emergency appeal.',
      'Draft a five-line AI use policy for its staff.'
    ]
  }
};
