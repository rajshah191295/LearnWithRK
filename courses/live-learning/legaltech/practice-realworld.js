/* Legal & LegalTech track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons (Sakura Seiki, Hoshi Review, Kitsune Foods). People, companies and figures are fictional
 * examples; prices are example prices. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'clm-rollout-case': {
    quiz: [
      { q: 'Why did the Sakura Seiki project pilot with NDAs?',
        o: ['NDAs are the most valuable contracts', 'NDAs are frequent, simple and low-risk, so quick wins come early', 'NDAs cannot be signed on paper', 'Law firms handle all other contracts'], a: 1,
        why: 'High volume and low risk make NDAs ideal for proving the flow; after 8 weeks 60% needed no lawyer.' },
      { q: 'People checked 800 of 8,000 migrated contracts and found 24 errors. What is the error rate?',
        o: ['0.3%', '24%', '3%', '10%'], a: 2,
        why: '24 ÷ 800 = 3%. 10% is the sample size as a share of all contracts.' },
      { q: 'Sales staff keep emailing drafts instead of using the new form. What fixed this in the case?',
        o: ['Making the new way the easy way: a request button in the sales tool, champions, and “no contract number, no PO”', 'Sending weekly reminder emails', 'Blocking email for the sales team', 'Buying a second CLM tool'], a: 0,
        why: 'Adoption comes from convenience and simple rules, not more reminders.' },
      { q: 'Some counterparties insist on paper and seals. What does the case recommend?',
        o: ['Refuse to sign with them', 'Keep a paper route, scan into the same repository, and track the share', 'Let them use their own system', 'Stop the project until all agree'], a: 1,
        why: 'A paper route keeps those contracts inside the system; the paper share fell from 85% to 30%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese trading company with 1,500 staff asks for a CLM proposal. Write the first four weeks of your plan: what you measure, whom you interview, and what you will present at the end.',
      hint: 'Copy the case’s “measure first” idea: which baseline numbers, which stakeholders, and what decision does week 4 support?',
      solution: 'Weeks 1–2: baseline from a sample of about 200 recent contracts: volume by type, paper share, median cycle time, and a findability test (find 40 named contracts). Interview legal, sales, purchasing, IT (SSO, security review) and finance (stamp duty paid). Weeks 3–4: map the current flow and its waiting points, list legacy contracts to migrate, and pick a pilot (NDAs or a high-volume standard contract). Week 4 deliverable: baseline, target numbers, phased plan with go/no-go gates, and a pilot scope for a decision.',
      lang: 'notes'
    }
  },
  'japan-legaltech-market': {
    quiz: [
      { q: 'Which LegalTech segment spread first and widest in Japan after 2020?',
        o: ['E-discovery', 'Legal research', 'E-contracts (cloud signing)', 'Law-firm billing'], a: 2,
        why: 'Remote work made printing and stamping seals a visible problem, and e-contracts also avoid stamp duty on paper documents.' },
      { q: 'Hoshi Review ran 24 trials and won 9 customers. What is the trial win rate?',
        o: ['About 38%', '4.5%', '9%', '24%'], a: 0,
        why: '9 ÷ 24 ≈ 38%. 4.5% is the win rate from the first list of 200 target companies.' },
      { q: 'What is a 稟議 (ringi) in a Japanese company?',
        o: ['A security questionnaire', 'A company seal', 'A type of contract', 'A written proposal approved in turn by several managers'], a: 3,
        why: 'Ringi spreads a decision across departments; it explains part of the long sales cycle.' },
      { q: 'Why must an AI review vendor in Japan think about Article 72 of the Attorney Act?',
        o: ['It sets the price of legal services', 'It limits legal work for others by non-lawyers, which shapes what the service may offer', 'It bans cloud software', 'It requires all contracts to be in Japanese'], a: 1,
        why: 'Vendors design the service to support customers’ own legal staff, and the Ministry of Justice published guidance on AI review in 2023.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshi Review has budget for only 10 more trials next year. Write a short plan to choose them and raise the win rate above 38%.',
      hint: 'Look at what made the 9 wins different from the 15 losses, and at what you prepare before a trial starts.',
      solution: 'Choose companies similar to the 9 wins (industry, size, a 法務部 with a named champion) and ask the 9 to act as references. Before each trial agree success criteria in writing (recall on key clauses, minutes saved per contract), a 4–8 week window, a named legal and IT owner, and a decision date. Prepare the security check sheet answers and Japanese playbooks in advance. Review each lost trial to fix the product or the targeting.',
      lang: 'notes'
    }
  },
  'ai-review-incident': {
    quiz: [
      { q: 'What was the root cause of the missed liability clause?',
        o: ['The reviewer was not qualified', 'The contract was not signed electronically', 'The clause had only a Japanese heading, so the model never classified it and no rule ran', 'The vendor’s servers were down'], a: 2,
        why: 'The model relied on English headings. The clause was never labelled, and the tool reported “no issues” instead of “clause not found”.' },
      { q: '340 contracts must be re-reviewed at 15 minutes each. How long does that take?',
        o: ['34 hours', '85 hours', '51 hours', '340 hours'], a: 1,
        why: '340 × 15 = 5,100 minutes = 85 hours.' },
      { q: 'Why could the team find all affected contracts quickly?',
        o: ['The CLM logged which model version reviewed each contract', 'All contracts were on paper', 'The vendor sent a list', 'They re-reviewed every contract ever signed'], a: 0,
        why: 'A model version log made containment possible. Without it, every past contract would need checking.' },
      { q: 'Which change makes “silence” from the tool safe?',
        o: ['Hiding the flag count from reviewers', 'Using a bigger model', 'Reviewing only contracts with flags', 'Making “expected clause not found” a flag, plus an always-check list'], a: 3,
        why: 'If a required clause is missing or unrecognised, the tool must say so; high-risk clauses are read by a person regardless.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the “Actions” section of the postmortem: four actions, each with an owner and a due date, covering tool, process, tests and people.',
      hint: 'Fix the system, not the person. Each layer gets one concrete action someone can finish.',
      solution: 'Tool: vendor adds Japanese and bilingual heading recognition and a “clause not found” flag; owner: vendor via legal-ops lead; due day 30. Process: always-check list (liability, indemnity, IP, governing law) built into the review screen; owner: head of legal; due day 21. Tests: 120-clause bilingual test set, run before any model version goes live; owner: legal-ops lead; due day 30. People: short training on automation bias and the new checks for all reviewers; owner: legal manager; due day 45.',
      lang: 'notes'
    }
  }
});
