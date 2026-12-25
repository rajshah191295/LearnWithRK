/* Industry Regulations Overview track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 16 lessons. People, companies and figures are fictional examples.
 * General education, not legal advice; facts as of 2026. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Foundations',
      rows: [
        ['Personal data', 'Any information about a person who is identified or identifiable, alone or combined with other data'],
        ['Special data', 'GDPR special categories (health, biometrics, beliefs…) and APPI 要配慮個人情報: extra protection, usually consent'],
        ['Pseudonymised vs anonymous', 'Pseudonymised can be re-linked with a key (still personal); anonymous cannot single anyone out'],
        ['Controller / processor', 'Controller decides why and how; processor acts only on the controller’s orders, under a contract'],
        ['Valid consent', 'Freely given, specific, informed, a clear action; as easy to withdraw as to give; keep proof'],
        ['Rights', 'Access, rectification, erasure, restriction, portability, objection; GDPR answer within one month']
      ]
    },
    {
      h: 'Laws and standards at a glance',
      rows: [
        ['GDPR (EU)', 'Law since 2018; 7 principles, 6 lawful bases; covers non-EU firms serving people in the EU; fines up to €20M or 4%'],
        ['APPI (Japan)', '個人情報保護法, regulator PPC; published purpose of use, consent for third-party provision, breach reports since 2022'],
        ['HIPAA (US health)', 'Covered entities + business associates (BAA); PHI, minimum necessary, three safeguard types'],
        ['PCI DSS (cards)', 'Industry standard by contract, v4.0.1; never store CVV after authorization; shrink scope with tokens'],
        ['ISO/IEC 27001', 'ISMS requirements; risk-driven; Annex A has 93 controls; 3-year certificate with yearly audits'],
        ['SOC 2', 'CPA attestation report on Trust Services Criteria; Type I (design, one date) vs Type II (operation over a period)']
      ]
    },
    {
      h: 'Clocks to remember',
      rows: [
        ['GDPR breach', 'Supervisory authority without undue delay, within 72 hours of awareness where feasible'],
        ['APPI breach', 'Quick report (速報) to the PPC promptly, final report (確報) within 30 days, 60 for wrongful-purpose cases'],
        ['HIPAA breach', 'People no later than 60 days after discovery; 500+ in a state: media and HHS too'],
        ['GDPR rights', 'One month, extendable by two more for complex or many requests'],
        ['CCPA rights', '45 days, extendable'],
        ['PCI DSS logs', 'Keep audit logs at least 12 months, 3 months at hand']
      ]
    },
    {
      h: 'Building it in',
      rows: [
        ['Data map', 'What, whose, where, why, who receives it, how long: the first item on every checklist'],
        ['Transfers', 'Every cross-border flow needs a legal route; remote access from abroad counts'],
        ['Audit trails', 'Who, what, when (UTC), where, outcome; no secrets; append-only and hash-chained'],
        ['Retention', 'A schedule per data type; delete everywhere incl. vendors; backups expire or crypto-shred'],
        ['Multi-jurisdiction', 'One strict baseline + local deltas as configuration; an owner per region'],
        ['Breach response', 'Contain, keep evidence, assess, notify on every clock, tell people plainly, fix the root cause']
      ]
    },
    {
      h: 'JP / EN terms',
      rows: [
        ['個人情報 / 個人データ', 'Personal information / personal data (in a database)'],
        ['利用目的', 'Purpose of use'],
        ['要配慮個人情報', 'Special care-required personal information'],
        ['第三者提供 / 委託', 'Third-party provision / outsourcing to a contractor'],
        ['漏えい等報告', 'Breach report (to the PPC)'],
        ['開示請求', 'Disclosure request (access request)']
      ]
    },
    {
      h: 'Note',
      rows: [
        ['Not legal advice', 'This track is general education, as of 2026. Laws change: check current texts and ask your legal or privacy team']
      ]
    }
  ],
  project: {
    title: 'A Compliance Pack for a New Feature',
    intro: 'Pick a feature that uses personal data (real or made up, e.g. KumoCart’s “refer a friend” or a clinic booking app) and build the pack a privacy lead would ask for before launch. You practise turning rules into concrete requirements, owners and evidence.',
    steps: [
      '<b>Map the data.</b> List every field, whose it is, where it is stored, who receives it and why (one row per field).',
      '<b>Find the rules.</b> Decide which laws and standards apply (where users are, where you are, health or card data?) and say why.',
      '<b>Purpose and basis.</b> For each use, write the purpose and the lawful basis (GDPR) or the purpose of use (APPI).',
      '<b>Design the screens.</b> Sketch the notice and any consent choices: one per purpose, nothing pre-ticked, easy to withdraw.',
      '<b>Plan the lifecycle.</b> Write a retention schedule, the deletion path through every copy, and the rights-request steps.',
      '<b>Plan for failure.</b> Write a one-page breach playbook with the clocks that apply and a draft customer message.',
      '<b>Checklist.</b> Turn it all into a go / no-go checklist with an owner and evidence link per item.'
    ],
    starter: '# Compliance pack: [feature]\n## 1. Data map\n| field | whose | where | who receives | why | keep for |\n## 2. Rules that apply (and why)\n## 3. Purposes and bases\n## 4. Notice and consent sketch\n## 5. Retention and deletion\n## 6. Rights requests\n## 7. Breach playbook (clocks)\n## 8. Go / no-go checklist (owner, evidence)',
    done: [
      'Every field in the data map has a purpose and a retention period',
      'Each applicable law or standard is named with a one-line reason',
      'No consent box is pre-ticked or bundled; withdrawal is one click',
      'Deletion reaches every copy, including vendors and backups',
      'The playbook lists each clock (e.g. 72 hours, PPC quick and final reports)',
      'Every checklist item has a named owner and an evidence link'
    ],
    stretch: [
      'Add a second region and express the differences as a rules table (config), not separate code.',
      'Write the audit events the feature should emit, with fields and what must never be logged.',
      'Run a 30-minute tabletop exercise of your breach playbook with a friend or colleague.'
    ]
  }
};
