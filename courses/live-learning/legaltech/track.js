/* Legal & LegalTech track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; Japan facts are structural,
 * as of 2026. General education, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['In-house legal team', '法務部 homubu · the company’s own legal department'],
        ['In-house lawyer', '組織内弁護士 soshikinai bengoshi · an admitted lawyer employed by a company'],
        ['Outside counsel', '外部弁護士 gaibu bengoshi · a law firm hired for a matter'],
        ['Retainer', '顧問契約 komon keiyaku · a monthly fee for ongoing advice'],
        ['Contract', '契約書 keiyakusho · the signed agreement document'],
        ['Liability / damages clause', '損害賠償条項 songai baishō jōkō · who pays for losses, and how much'],
        ['Company seal', '印鑑 / はんこ inkan, hanko · the traditional way to sign in Japan'],
        ['Electronic contract', '電子契約 denshi keiyaku · a contract signed online'],
        ['Stamp duty', '印紙税 inshizei · a tax on certain paper documents'],
        ['Approval request', '稟議 ringi · a proposal approved in turn by several managers'],
        ['Matter', '案件 anken · one case, deal or project'],
        ['Privilege', '秘匿特権 hitoku tokken · protection of lawyer–client communications; narrower in Japan']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Contract cycle time', 'Median days from request to signed and filed · falling; under 10 days for standard contracts'],
        ['Self-service rate', 'Standard documents made without lawyer time ÷ all of that type · 50%+ for NDAs'],
        ['Outside counsel vs budget', 'Actual ÷ budget · at or under 100%, with every overrun explained'],
        ['Invoice lines cut', 'Lines rejected under billing guidelines ÷ lines reviewed · low and falling as firms learn'],
        ['Utilisation (law firm)', 'Billable ÷ available hours · steady, without burning people out'],
        ['Realisation (law firm)', 'Collected ÷ billed · high; low means clients dispute bills'],
        ['AI review recall', 'Issues caught ÷ all issues on your own test set · high on liability, IP and governing law']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Intake portal', 'One front door for requests · request type, requester, value, urgency'],
        ['CLM + repository', 'Draft, negotiate, approve, store · contracts, versions, dates, obligations'],
        ['E-signature', 'Sign online, seal the file · signed PDF, audit trail'],
        ['Matter management', 'Disputes and advice · parties, deadlines, documents, budget'],
        ['E-billing', 'Law-firm invoice review · invoice lines (often LEDES), task codes'],
        ['E-discovery platform', 'Collect, process, review, produce · documents, tags, privilege log'],
        ['Shared keys', 'Counterparty ID (from CRM/ERP) and matter ID link every record']
      ]
    },
    {
      h: 'Rules in Japan (outline, as of 2026)',
      rows: [
        ['Attorney Act Art. 72', 'Non-lawyers may not handle legal matters for others for a fee as a business; MOJ guidance on AI review (2023)'],
        ['APPI', 'Personal data: purpose of use, security, third-party and cross-border rules'],
        ['Electronic Signature Act', 'A qualifying e-signature supports a presumption that the document is genuine'],
        ['Stamp duty', 'Applies to certain paper documents; electronic contracts are not taxed'],
        ['Electronic Books Maintenance Act', 'E-contracts kept as electronic data, searchable and protected from silent edits']
      ]
    },
    {
      h: 'AI contract review checklist',
      rows: [
        ['Playbook first', 'Preferred position, fallback and red line for each clause'],
        ['Test on your contracts', 'Japanese, English and bilingual; measure recall and precision'],
        ['Silence is a flag', '“Expected clause not found” must be reported'],
        ['Always-check list', 'A person reads liability, indemnity, IP and governing law in full'],
        ['Data and versions', 'No training on your data, known data location, every model version re-tested and logged']
      ]
    }
  ],
  project: {
    title: 'Design a Contract Intake and Review Flow',
    intro: 'Midori Trading (fictional, 1,500 staff, a 法務部 of 6) handles 1,800 contracts a year by email and paper. You design a contract intake and review flow on paper: the form, the routing rules, where AI review fits, and the KPIs that prove it works.',
    steps: [
      '<b>Baseline.</b> Assume: 1,800 contracts a year (900 NDAs, 600 supply, 300 other), median cycle time 18 days, 80% on paper. Write down which numbers you would check first and how.',
      '<b>Intake form.</b> List 6–8 fields the requester fills in, and which come automatically from CRM or ERP.',
      '<b>Routing rules.</b> Write an approval matrix by contract type, value and playbook deviation (e.g. under ¥10M on playbook → legal manager).',
      '<b>Playbook.</b> For an NDA, write preferred, fallback and red-line positions for liability, term and governing law.',
      '<b>AI review step.</b> Decide where AI does a first pass, what a lawyer always reads, and how “clause not found” is handled.',
      '<b>Sign and store.</b> Choose the e-signature route and a paper route, and the repository fields with a renewal alert rule.',
      '<b>KPIs.</b> Pick four KPIs with a definition, target and the decision each drives.',
      '<b>Risk register.</b> Score five risks (likelihood × impact) and add one control each.'
    ],
    starter: [
      '# Midori Trading: contract intake and review flow',
      '## Baseline (what I will measure, how)',
      '- ',
      '## Intake form fields (source: user / CRM / ERP)',
      '- ',
      '## Approval matrix',
      '| Contract | Condition | Approver |',
      '## NDA playbook (preferred / fallback / red line)',
      '- Liability:',
      '- Term:',
      '- Governing law:',
      '## AI review step and always-check list',
      '- ',
      '## Sign, store, renewal alerts',
      '- ',
      '## KPIs (definition · target · decision)',
      '- ',
      '## Risk register (risk · L × I · control)',
      '- '
    ].join('\n'),
    done: [
      'The intake form has 6–8 fields and marks which come from CRM or ERP',
      'The approval matrix covers type, value and playbook deviation, with no gaps',
      'The NDA playbook has preferred, fallback and red-line positions for three clauses',
      'AI review has an always-check list and treats “clause not found” as a flag',
      'Four KPIs each have a definition, a target and a decision',
      'Five risks are scored and each has a control'
    ],
    stretch: [
      'Estimate yearly hours saved if 60% of NDAs become self-service (assume 1 hour each today).',
      'Estimate stamp duty saved if the paper share falls from 80% to 30% (use an example average duty per taxable contract).',
      'Draw the systems diagram: intake, CLM, e-signature, CRM/ERP, warehouse, with the shared IDs marked.'
    ]
  }
};
