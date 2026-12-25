/* Contracts & IT Law Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * General education, not legal advice: laws change, so check the official source (as of 2026). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Contract basics',
      rows: [
        ['Offer + acceptance', 'Same terms on both sides = a contract'],
        ['Counter-offer', 'Changes the terms; ends the first offer'],
        ['Form (Japan)', 'Agreement alone forms most contracts; writing is proof'],
        ['Consideration', 'Common law only: each side gives something of value'],
        ['Remedies', 'Demand performance, claim damages, terminate']
      ]
    },
    {
      h: 'Japanese IT contract terms (JP / EN)',
      rows: [
        ['請負 ukeoi', 'Contract for a result; vendor fixes nonconformity'],
        ['準委任 jun-inin', 'Contract for work done with due care'],
        ['派遣 haken', 'Worker dispatch; client directs; licensed agency only'],
        ['偽装請負', 'Disguised contracting: client directs a vendor’s staff'],
        ['検収 kenshu', 'Acceptance test that confirms delivery'],
        ['契約不適合', 'Nonconformity; notify within 1 year of finding it (ukeoi)']
      ]
    },
    {
      h: 'IP and licences',
      rows: [
        ['Copyright', 'Automatic; expression, not ideas; life + 70 years'],
        ['Patent', 'Apply and pass examination; 20 years from filing'],
        ['Trademark', 'Registered names and logos; 10 years, renewable'],
        ['Trade secret', 'Secret, useful, not public, managed as secret'],
        ['Assignment (Japan)', 'Name Art. 27 + 28 rights; moral rights: agree not to exercise'],
        ['MIT / Apache / GPL / AGPL', 'Notice / + patent licence / share source if distributed / + network users']
      ]
    },
    {
      h: 'Personal data (APPI)',
      rows: [
        ['Purpose', 'Specify it; notify or publish it; new purpose → consent'],
        ['Entrustment (委託)', 'No consent needed; supervise the vendor'],
        ['Third party (第三者提供)', 'Consent first, with legal exceptions'],
        ['Overseas', 'Consent with country info, or equivalent safeguards'],
        ['Breach', '>1,000 people, sensitive data, money risk or attack → report'],
        ['Deadlines', 'Quick report in days (about 3–5); full report in 30 (60 for attacks)']
      ]
    },
    {
      h: 'Risk clauses and numbers',
      rows: [
        ['Cap', 'Often 12 months of fees: ¥1.5M × 12 = ¥18.0M'],
        ['Super-cap', 'Higher ceiling for data breaches, e.g. 3 × cap'],
        ['Indemnity', 'Vendor defends and pays IP claims, often outside the cap'],
        ['SLA 99.9%', '43.2 minutes down allowed in a 30-day month'],
        ['Service credit', 'A discount; often the only remedy; claim in time'],
        ['Exit', 'Data back in a usable format, then deleted']
      ]
    }
  ],
  project: {
    title: 'Review a Contract and Write a Risk Memo',
    intro: 'Take a real public SaaS terms page (or the sample below) and review it like an in-house team would. You produce a one-page risk memo with scores, asks and a recommendation.',
    steps: [
      '<b>Pick the contract.</b> Use the terms of a SaaS tool you know, or the sample in the starter. Note who the parties are and what is being bought.',
      '<b>Find the nine clauses.</b> Parties, scope and acceptance, price, term and exit, warranty and SLA, liability, data, IP, law and disputes. Quote the key sentence of each.',
      '<b>Score the risk.</b> Give each clause 1 (low), 2 (medium) or 3 (high) for your company, with one line of reasoning. Add up the total.',
      '<b>Check the numbers.</b> Compute the cap in yen from the fees, and the downtime the SLA allows per month.',
      '<b>Check data and Japan points.</b> Where is data stored? Is it entrustment or third-party provision? Is there a breach notice deadline? Who owns what you create?',
      '<b>Write the asks.</b> Must-fix (every 3), should-fix (key 2s), and what you will give.',
      '<b>Recommend.</b> Sign, sign after changes, or do not sign, in three sentences for a busy manager.'
    ],
    starter: [
      '# Sample terms (fictional): CloudNote Pro, ¥200,000 a month',
      '1. Term: 1 year, renews unless cancelled 60 days before the end.',
      '2. SLA: 99.5% monthly uptime; credits are the sole remedy.',
      '3. Liability: limited to fees paid in the previous 1 month.',
      '4. Data: stored in any region we choose; we may use it to improve our services.',
      '5. IP: we own all feedback and any templates you create.',
      '6. Law: State of Delaware; courts of Delaware.',
      '7. Breach notice: “without undue delay”.',
      '',
      '# Your memo',
      'Clause | key sentence | score 1–3 | why',
      'Cap in yen: ...   Allowed downtime per month: ...',
      'Must-fix: ...   Should-fix: ...   Give: ...',
      'Recommendation: ...'
    ].join('\n'),
    done: [
      'All nine clause areas are listed with a quote and a score',
      'The cap is computed in yen and the SLA in minutes per month',
      'Data location, data reuse and breach notice are each addressed',
      'Must-fix, should-fix and give lists are written',
      'The recommendation fits in three sentences',
      'The memo says it is general education and points to the official sources'
    ],
    stretch: [
      'Write fallback positions for each must-fix ask.',
      'Compare the same clauses in two competing vendors’ terms.',
      'Add an APPI check for any overseas data transfer.',
      'Turn your asks into a reusable clause checklist for your team.'
    ]
  }
};
