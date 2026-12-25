/* Contracts & IT Law Basics track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons. People and companies are fictional. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'oss-licences': {
    quiz: [
      { q: 'Kumo Booking has 40 MIT, 5 BSD, 12 Apache-2.0, 2 GPL-3.0 and 1 AGPL-3.0 components. How many need a copyleft review?', o: ['1', '3', '15', '60'], a: 1,
        why: 'GPL-3.0 (2) + AGPL-3.0 (1) = 3. The other 57 are permissive.' },
      { q: 'What is the main duty when you use an MIT-licensed library?', o: ['Publish your own source code', 'Pay a fee', 'Keep the copyright and licence notice', 'Ask the author for permission'], a: 2,
        why: 'MIT is permissive: keep the notice with copies of the software.' },
      { q: 'You run a GPL-3.0 component only on your own servers for a SaaS product, and ship nothing. Usually…', o: ['GPL duties do not start, because nothing is distributed', 'You must publish all your code', 'You must stop using it at once', 'You need the PPC’s approval'], a: 0,
        why: 'GPL duties are triggered by distribution. AGPL is different: it also covers users who interact over a network.' },
      { q: 'What does Apache-2.0 add compared with MIT?', o: ['Nothing', 'A strong copyleft', 'A ban on commercial use', 'An explicit patent licence and a NOTICE file'], a: 3,
        why: 'Apache-2.0 is permissive, with an explicit patent licence from contributors and a NOTICE file to keep.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A developer wants to add an AGPL-3.0 PDF library to your SaaS product next week. Write a short decision note for the tech lead.',
      hint: 'What triggers AGPL duties? What are the options?',
      solution: [
        '# Decision note',
        'AGPL covers users who reach the software over a network.',
        'Our SaaS users would be entitled to the source of the modified program.',
        'Options: 1) pick a permissive library; 2) buy a commercial licence;',
        '3) comply on purpose (publish our changes) after legal review.',
        'Recommendation: option 1 or 2. Add the library to the SBOM either way.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ukeoi-junin': {
    quiz: [
      { q: 'Under <b>ukeoi</b>, what does the client pay for?', o: ['Hours worked', 'The finished result', 'Each engineer’s salary', 'Advice only'], a: 1,
        why: 'Ukeoi (contract for work) pays for a completed result, and the vendor must fix nonconformity.' },
      { q: 'On a jun-inin project, the client PM assigns daily tasks to vendor engineers directly. What is the risk?', o: ['None: it is efficient', 'The vendor must lower its price', 'Disguised contracting: in fact it is dispatch without the rules', 'The contract becomes ukeoi'], a: 2,
        why: 'Under ukeoi and jun-inin the vendor directs its own staff. Direct orders from the client point to disguised contracting (偽装請負).' },
      { q: 'A project has requirements for ¥2.4M (jun-inin) and design-to-test for ¥9.6M (ukeoi). What is the build total?', o: ['¥12.0M', '¥9.6M', '¥7.2M', '¥2.4M'], a: 0,
        why: '¥2.4M + ¥9.6M = ¥12.0M. Monthly support is billed separately.' },
      { q: 'Why is jun-inin often used for requirements definition?', o: ['It is always cheaper', 'It has no contract', 'The law requires it', 'The result is still unclear, so paying for work fits better'], a: 3,
        why: 'When the goal is not yet fixed, a “result” cannot be defined. Paying for skilled work with due care fits better.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client wants a new web system: unclear requirements, then a build, then 2 years of support. Propose the contract type for each phase and one rule about instructions.',
      hint: 'Which phases have a clear result? Who should talk to the engineers?',
      solution: [
        '# Proposal',
        'Requirements (3 months): jun-inin. The goal is still being shaped.',
        'Design → test: ukeoi, with an acceptance test and a fixed scope.',
        'Support (2 years): jun-inin, monthly, with a service description.',
        'Rule: client requests go to the vendor’s lead, never straight to engineers.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'personal-data': {
    quiz: [
      { q: 'A leak affects 1,250 customers’ names and e-mails (no sensitive data). Under the APPI, is a report to the PPC required?', o: ['No, only for sensitive data', 'No, only above 5,000 people', 'Only if the press finds out', 'Yes: it is over 1,000 people'], a: 3,
        why: 'More than 1,000 people is one of the conditions. Others include sensitive data, risk of money loss and attacks.' },
      { q: 'Minato gives addresses to a delivery firm only to deliver Minato’s orders. What is this?', o: ['Entrustment: no consent needed, but Minato must supervise', 'Third-party provision needing consent', 'A breach', 'Not personal data'], a: 0,
        why: 'Sharing data with a vendor to do your work is entrustment (委託). You stay responsible for supervising it.' },
      { q: 'Minato wants to give its customer list to an ad partner for the partner’s own marketing. What is needed in principle?', o: ['Nothing', 'Only a contract with the partner', 'The customers’ consent', 'A notice in the newspaper'], a: 2,
        why: 'This is third-party provision (第三者提供). In principle it needs consent, with limited exceptions set by law.' },
      { q: 'How fast does the EU’s GDPR expect a breach report to the regulator?', o: ['Within 30 days', 'Within 72 hours', 'Within 1 year', 'Only if asked'], a: 1,
        why: 'GDPR: within 72 hours where feasible. Japan: a quick report in a few days, then a full report within 30 days.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team wants to send app usage logs (with user IDs and e-mails) to an analytics vendor in the US. List the APPI questions to answer first.',
      hint: 'Purpose, type of sharing, overseas rules, security.',
      solution: [
        '# APPI questions',
        'Is this use within our stated purpose? If not, update or get consent.',
        'Entrustment (vendor works for us) or third-party provision (own use)?',
        'Overseas: consent with info on US rules, or equivalent safeguards by contract.',
        'Security: what do we send? Can we remove e-mails or use pseudonyms?',
        'Contract: no reuse, breach notice deadline, deletion at the end.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
