/* Legal & LegalTech track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Kitsune Foods, Aoba Law). People, companies and figures are fictional examples.
 * General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'legal-buyers': {
    quiz: [
      { q: 'Kitsune Foods sends 1,200 legal requests a year and 60 go to law firms. Who handles the rest?',
        o: ['The business units themselves', 'The in-house legal team', 'A LegalTech vendor', 'The courts'], a: 1,
        why: 'The in-house team handles 1,140 of 1,200 requests. Only matters needing special skill or extra hands go to outside counsel.' },
      { q: 'Outside counsel is ¥150M of a ¥300M legal budget but only 5% of matters. What does that tell you?',
        o: ['Law firms are overpaid and should be dropped', 'Tools are the biggest cost line', 'A few big matters drive most of the spend, so managing them matters most', 'In-house staff are too expensive'], a: 2,
        why: '50% of the money for 5% of the matters: big deals and disputes dominate spend. Tools and data that help manage those matters can save far more than they cost.' },
      { q: 'Which product is most typically sold to an in-house legal team rather than to a law firm?',
        o: ['Contract lifecycle management (CLM)', 'Time-recording for billable hours', 'Law-firm billing software', 'Court e-filing for litigators'], a: 0,
        why: 'In-house teams buy workflow tools such as CLM, e-signature and compliance. Billing and time recording serve firms that sell hours.' },
      { q: 'In a Japanese company, what is true of the 法務部 (homubu)?',
        o: ['Every member must be an admitted lawyer', 'It is an outside law firm on retainer', 'It only handles court cases', 'It often includes legal specialists who are not admitted lawyers'], a: 3,
        why: 'Many 法務部 staff are legal specialists without bar admission; in-house 弁護士 are a growing but smaller group. Tools must suit both.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A LegalTech start-up asks you: “Should we sell our contract tool to law firms or to companies?” Using the lesson, write 3–4 sentences to help them decide.',
      hint: 'Think about who handles most contract work day to day, and how each buyer earns money.',
      solution: 'Most day-to-day contract work sits with in-house teams, who handle the large majority of requests and own the legal budget, so a workflow tool that helps them do more with the same team fits them best. Law firms sell hours, so a tool that cuts hours can reduce their revenue unless they bill fixed fees. Start with in-house teams, show time saved and fewer matters sent out, and later offer a version for firms that price work as fixed fees.',
      lang: 'notes'
    }
  },
  'billing-models': {
    quiz: [
      { q: 'An associate has 2,000 available hours and bills 1,600. What is the utilisation?',
        o: ['125%', '80%', '90%', '72%'], a: 1,
        why: '1,600 ÷ 2,000 = 80%. 90% was the realisation in the lesson, and 72% is 80% × 90%, a different measure.' },
      { q: 'Aoba Law bills 1,600 hours but collects only 1,440. What is this measure called?',
        o: ['Utilisation', 'Leverage', 'Realisation', 'Margin'], a: 2,
        why: 'Realisation = collected ÷ billed = 90%. It falls when clients refuse to pay for some hours.' },
      { q: 'An AI first pass cuts a review from 10 to 4 hours. Under an hourly rate of ¥30,000, what happens to the firm’s revenue for that job?',
        o: ['It falls from ¥300,000 to ¥120,000', 'It stays at ¥300,000', 'It rises because the work is better', 'It falls to ¥250,000'], a: 0,
        why: 'Hourly revenue is hours × rate: 4 × ¥30,000 = ¥120,000. The client keeps the saving. Under the ¥250,000 fixed fee the firm would keep it as margin.' },
      { q: 'Under a fixed fee, who carries the risk that the work takes longer than planned?',
        o: ['The client', 'The court', 'The LegalTech vendor', 'The law firm'], a: 3,
        why: 'The price is fixed, so extra hours cost the firm. In the lesson an overrun to 14 hours cut the margin from ¥160,000 to ¥124,000.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Aoba Law reviews about 200 supply agreements a year by the hour. A partner asks whether to switch them to a fixed fee and buy an AI review tool. Give a short recommendation with numbers from the lesson.',
      hint: 'Compare the margin per review under each model, with and without the AI first pass, and think about scope.',
      solution: 'Hourly today: 10 h × ¥30,000 = ¥300,000 revenue, ¥210,000 margin. With AI under hourly billing revenue drops to ¥120,000 and margin to ¥84,000, so the tool would hurt. Under a ¥250,000 fixed fee with AI (4 h, cost ¥36,000) the margin is ¥214,000, about what the firm earns hourly today, while the client pays less and knows the price. Recommend a fixed fee plus the tool, with a clear scope (one draft, two rounds of comments) so overruns stay rare.',
      lang: 'notes'
    }
  },
  'legal-value-chain': {
    quiz: [
      { q: 'Which order matches the legal value chain in the lesson?',
        o: ['Sign → draft → advise → negotiate → manage → resolve', 'Advise → draft → negotiate → sign → manage → resolve disputes', 'Draft → sign → advise → manage → negotiate → resolve', 'Advise → sign → draft → manage → resolve → negotiate'], a: 1,
        why: 'Work follows the life of a deal: advice first, then the contract is drafted, negotiated and signed, then managed; only some deals end in a dispute.' },
      { q: 'An in-house lawyer spends 18 of 40 weekly hours on contracts. Why does that matter for LegalTech?',
        o: ['It shows contracts are the least important work', 'It means research tools sell best to in-house teams', 'Contracts are the biggest share of hours, so contract tools (CLM) are the biggest category', 'It proves lawyers work too few hours'], a: 2,
        why: '45% of the week goes to contracts, and the work repeats, so templates, workflow and automation save the most time there.' },
      { q: 'What is a “playbook” in legal work?',
        o: ['The team’s rules for each clause: what to accept, what to refuse', 'A list of all past court cases', 'The law firm’s pricing sheet', 'A marked-up draft from the other side'], a: 0,
        why: 'A playbook sets the preferred position, fallbacks and red lines per clause. A marked-up draft is a redline.' },
      { q: 'Which tool serves the “Resolve disputes” step?',
        o: ['A clause library', 'E-signature', 'An obligations tracker', 'E-discovery and matter management'], a: 3,
        why: 'Disputes are run as matters with deadlines and budgets, and evidence is found with e-discovery tools. The others serve drafting, signing and managing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kitsune Foods’ legal team uses only email, Word and a shared drive. Map their work onto the six steps of the value chain and suggest which step to improve first, and why.',
      hint: 'For each step, note what they use today. Then look at where the hours go.',
      solution: 'Advise: email and memory, no knowledge base. Draft: old Word files copied from email. Negotiate: redlines by email. Sign: paper and seal, posted. Manage: PDFs on a shared drive, renewals tracked by nobody. Resolve: outside counsel’s own systems. Start with draft-to-sign (templates, a clause library, e-signature), because contracts take the most hours (45% of the week) and repeat, then add a repository with renewal alerts.',
      lang: 'notes'
    }
  }
});
