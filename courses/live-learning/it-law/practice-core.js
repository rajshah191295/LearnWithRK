/* Contracts & IT Law Basics track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons. People and companies are fictional. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'contract-basics': {
    quiz: [
      { q: 'Kumo offers to build an app for ¥3.6M. Sora replies “yes, if it is ¥3.2M”. What is Sora’s reply?', o: ['An acceptance at ¥3.6M', 'A counter-offer that ends the first offer', 'A binding contract at ¥3.2M', 'An invitation with no legal effect'], a: 1,
        why: 'Changing the terms is a counter-offer. The first offer is gone, and a contract forms only when Kumo accepts ¥3.2M.' },
      { q: 'Under Japanese law, is a contract agreed by phone binding?', o: ['Never: contracts must be written', 'Only if a lawyer was present', 'Often yes: agreement alone forms most contracts; writing is proof', 'Only for amounts under ¥1M'], a: 2,
        why: 'Japan’s Civil Code forms most contracts by agreement alone. A few, such as a guarantee, must be in writing. Writing mainly helps you prove the deal.' },
      { q: 'What is <b>consideration</b>?', o: ['Each side giving something of value, a common-law requirement', 'Being polite in negotiations', 'A Japanese rule that every contract needs a stamp', 'The time allowed to accept an offer'], a: 0,
        why: 'Common-law systems (UK, US) ask that each side gives something of value. Japanese law does not require it.' },
      { q: 'Kumo misses the 30 June delivery. Which is <b>not</b> a usual remedy for Sora?', o: ['Demand delivery', 'Claim damages', 'Terminate the contract', 'Take ownership of Kumo’s other products'], a: 3,
        why: 'Typical remedies are performance, damages and termination. A breach does not give the client rights over unrelated property.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client e-mails: “Sounds good, but can you finish by May instead of June, same price?” Your offer said June. Is there a contract? Write your reply and say what you would put in writing.',
      hint: 'Did the client accept the same terms? What happens to your original offer?',
      solution: [
        '# Model answer',
        'No contract yet: changing the date is a counter-offer.',
        'My original offer (June) is no longer open.',
        'Reply: accept May, offer May at a higher price, or re-offer June.',
        'In writing: scope, price, delivery date, payment terms,',
        'and who accepts the work. One signed order, not an e-mail chain.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'contract-anatomy': {
    quiz: [
      { q: 'Fees are ¥1.0M a month and the cap is 12 months of fees. A loss of ¥30.0M happens. How much can the client claim?', o: ['¥30.0M', '¥18.0M', '¥1.0M', '¥12.0M'], a: 3,
        why: 'Cap = ¥1.0M × 12 = ¥12.0M. The client recovers ¥12.0M and carries the other ¥18.0M.' },
      { q: 'Which clause settles disputes about whether the work is “done”?', o: ['Scope and acceptance', 'Governing law', 'Confidentiality', 'Price and payment'], a: 0,
        why: 'A clear scope plus an acceptance test (検収) with a deadline defines “done”.' },
      { q: 'A contract renews each year unless cancelled 3 months ahead. You decide to leave 1 month before the end. What happens?', o: ['It ends anyway', 'The vendor must agree to end it', 'It probably renews for another year', 'It becomes month to month'], a: 2,
        why: 'The notice date has passed, so the auto-renewal clause applies. Diary the notice date, not the end date.' },
      { q: 'Why does the governing law clause matter?', o: ['It sets the price', 'It decides which country’s law interprets the contract', 'It lists the deliverables', 'It is only decoration'], a: 1,
        why: 'The same words can have different effects under different laws. Pair it with a court or arbitration clause.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You get a 12-page SaaS contract an hour before a meeting. List the clauses you read first, and one “what if?” question for each.',
      hint: 'Use the nine clauses. Which ones decide money, exit and data?',
      solution: [
        '# Model answer: first read',
        'Scope + acceptance: what if the service lacks a feature we need?',
        'Price: what if they raise the price next year?',
        'Term + exit: what if we want to leave early?',
        'SLA: what if it is down for a day?',
        'Liability cap: what if a breach costs more than the fees?',
        'Data: what if they leak or reuse our data?',
        'IP: who owns our reports and configurations?',
        'Law + disputes: which law, which court?'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ip-basics': {
    quiz: [
      { q: 'How does software code get copyright protection?', o: ['Automatically when it is written', 'By registering with the Japan Patent Office', 'Only after publication', 'By adding a © symbol'], a: 0,
        why: 'Copyright arises automatically. A notice is useful but not required.' },
      { q: 'Which tool protects a product <b>name and logo</b>?', o: ['Copyright', 'Patent', 'Trademark', 'Trade secret'], a: 2,
        why: 'Trademarks protect names and logos used in trade. In Japan they are registered with the JPO for 10 years, renewable.' },
      { q: 'A freelancer wrote your app under a contract with no IP clause. Who owns the copyright?', o: ['You, because you paid', 'The freelancer, unless it is assigned in writing', 'Nobody', 'The app store'], a: 1,
        why: 'Payment does not transfer copyright. You need an assignment clause, ideally signed before work starts.' },
      { q: 'Your pricing model is kept in a shared folder anyone can open, with no NDA. Is it a protected trade secret?', o: ['Yes, all business data is', 'Yes, if it is valuable', 'Only if it is patented', 'Probably not: it is not managed as secret'], a: 3,
        why: 'A trade secret must be managed as secret, useful and not public. Open access and no NDA undermine the first condition.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your startup has: app source code, a new matching algorithm, the brand name “Tsumugi”, and a customer list. For each, name the IP tool and one action to take this month.',
      hint: 'Four assets, four tools. Think: automatic, apply, register, keep secret.',
      solution: [
        '# Model answer',
        'Source code: copyright. Check every contributor assigned their rights.',
        'Matching algorithm: maybe a patent. Talk to a patent attorney before publishing.',
        '“Tsumugi”: trademark. Search existing marks, then register.',
        'Customer list: trade secret. Limit access, mark it confidential, use NDAs.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
