/* FinTech & Digital Banking track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples, except published market figures. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-fintech-market': {
    quiz: [
      { q: 'By METI\'s count, roughly what was Japan\'s cashless payment ratio in 2024?', o: ['About 20%', 'About 30%', 'About 43%', 'About 80%'], a: 2,
        why: 'It reached 42.8% in 2024, passing the government\'s goal of 40% by 2025. 80% is the long-term aim, not today\'s level.' },
      { q: 'Since April 2023, what is newly allowed in Japan?', o: ['Salary paid into an approved funds transfer account, with the worker\'s consent', 'Banks paying no interest on deposits', 'Crypto as legal tender', 'Credit cards without identity checks'], a: 0,
        why: 'Digital salary payment lets employers pay into approved wallets if the worker agrees. It lets wallets compete for the primary account.' },
      { q: 'Which is the best reason points ecosystems matter to a new entrant?', o: ['Points are taxed heavily', 'Points can only be used for phone bills', 'Points are banned for new firms', 'Customers are tied to a whole group of services, not just one app'], a: 3,
        why: 'A new wallet competes with shopping, phone, card and investing rewards together, which makes switching costly for customers.' },
      { q: 'Wave Remit assumes 5% of about 3.8 million foreign residents, 10 transfers a year and ¥800 a transfer. What is the yearly revenue?', o: ['¥152 million', '¥1.52 billion', '¥15.2 billion', '¥3.04 billion'], a: 1,
        why: '190,000 users × 10 × ¥800 = ¥1,520 million = ¥1.52 billion. Each input is an assumption to test.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas neobank asks for a one-page Japan entry plan. Write five bullet points: licence, partners, product, people, first-year goal.',
      hint: 'Use the lesson\'s list of what shapes the market and what Japanese customers expect.',
      solution: 'Licence: start with a partner bank or a funds transfer registration, depending on features; AML set-up first. Partners: one bank for accounts and Zengin access, plus a points or retail partner for reach. Product: one clear use case (for example payments abroad for travellers), excellent Japanese UX, chip-based eKYC. People: local compliance lead and Japanese-speaking support, phone included. Goal: for example 50,000 active users and a fraud loss under target, reviewed after 12 months.',
      lang: 'notes'
    }
  },
  'embedded-wallet-case': {
    quiz: [
      { q: 'Why is a prepaid wallet the right first step for Hikari Mart?', o: ['It allows cash-out', 'It lets Hikari lend money', 'Top-up and pay only at Hikari fits the lightest licence', 'It needs no customer support'], a: 2,
        why: 'No cash-out and no sending means a prepaid payment instrument, not a funds transfer service: faster and simpler to launch.' },
      { q: '300,000 wallets each move ¥25,000 a month from cards. Card fees saved are 1.5%. What is the yearly benefit?', o: ['¥1,350M', '¥112.5M', '¥450M', '¥135M'], a: 0,
        why: '300,000 × ¥25,000 = ¥7.5 billion a month; × 12 × 1.5% = ¥1,350 million a year. ¥112.5M is the monthly figure.' },
      { q: 'Unused balances average ¥6,000 on 300,000 wallets. How much must be protected?', o: ['¥1,800M', '¥600M', '¥10M', '¥900M'], a: 3,
        why: 'Unused balance is ¥1,800M, and half of it, ¥900M, must be protected by cash, a guarantee or a trust.' },
      { q: 'Why does the plan have go/no-go reviews between phases?', o: ['The law requires three phases', 'To prove adoption before spending more on the next phase', 'To give the team holidays', 'Because the partner charges per phase'], a: 1,
        why: 'Phase 1 must show that members really use the wallet before money goes into bank top-up, pay-later and offers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The CFO says points at 0.5% are too expensive and wants 0.2%. Recalculate the net benefit and name the risk of the change.',
      hint: 'Points cost = spend moved per year × points rate. Keep the other numbers the same.',
      solution: 'Spend moved is ¥7.5B a month, ¥90B a year. Points at 0.2% cost ¥180M instead of ¥450M, so net benefit rises from ¥556M to ¥826M. Risk: fewer members adopt the wallet, and the card-fee saving shrinks. Test both rates in a few stores before deciding.',
      lang: 'notes'
    }
  },
  'ledger-break-incident': {
    quiz: [
      { q: 'The ledger shows ¥2,450,000,000 and the bank account ¥2,449,280,000. What does this mean?', o: ['Customers appear to own ¥720,000 more than the bank holds', 'The bank holds ¥720,000 too much', 'Everything is fine within normal limits', 'The processor file is wrong by ¥7.2M'], a: 0,
        why: 'The ledger total is higher, so the recorded customer balances are not fully backed by real money. Any break is an incident.' },
      { q: 'What caused the duplicate refunds?', o: ['A dishonest employee', 'The partner bank posted them twice', 'A retry after a timeout, sent without an idempotency key', 'A currency conversion error'], a: 2,
        why: 'The first call had succeeded, but the timeout made Kumo retry. Without a key, the ledger treated the retry as a new refund.' },
      { q: 'How should the wrong entries be fixed?', o: ['Delete them from the database', 'Edit the amounts to zero', 'Wait for customers to complain', 'Post correcting entries that reverse them, keeping the history'], a: 3,
        why: 'Correcting entries keep a full audit trail. Deleting or editing history hides what happened from auditors and the bank.' },
      { q: 'Three customers had already spent the extra money. What did Kumo do first?', o: ['Freeze their accounts at once', 'Paid in ¥96,000 itself so no balance went below zero', 'Asked the partner bank to cover it', 'Ignored it because the amount is small'], a: 1,
        why: 'Customer money must be whole first. Kumo may ask for the money back politely later, but it was Kumo\'s error.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the short message to the 15 customers whose balance was simply corrected. Keep it under 80 words.',
      hint: 'What happened, what it means for them, what you did, who to contact. No jargon, no blame.',
      solution: '"On 12 May a system error added a refund of ¥40,000 to your Mochi Market account twice. We have removed the duplicate, so your balance now shows the correct amount. You do not need to do anything, and no other money was affected. We are sorry for the confusion. If you have questions, reply to this message or call support." (The date and names are examples.)',
      lang: 'notes'
    }
  }
});
