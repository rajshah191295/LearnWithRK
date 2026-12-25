/* FinTech & Digital Banking track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'digital-onboarding-funnel': {
    quiz: [
      { q: '40,000 people started signing up and 25,000 submitted their ID. What is the step conversion?', o: ['31.25%', '62.5%', '37.5%', '160%'], a: 1,
        why: 'Step conversion = next step ÷ this step = 25,000 ÷ 40,000 = 62.5%. The 15,000 who stopped are the biggest leak in the funnel.' },
      { q: 'Which change raises eKYC completion without adding risk?', o: ['Skipping the selfie for small accounts', 'Approving everyone and checking later', 'Removing sanctions screening on weekends', 'Camera guidance and a chip-reading option'], a: 3,
        why: 'Make the check easier to complete, not weaker. Screening and fraud rules stay the same, so risk does not rise.' },
      { q: 'ID submission rises from 25,000 to 30,000, and later step rates stay at 80%, 80% and 75%. How many are active at day 30?', o: ['14,400', '12,000', '15,000', '18,000'], a: 0,
        why: '30,000 × 0.8 = 24,000 approved, × 0.8 = 19,200 with first money in, × 0.75 = 14,400 active: 2,400 more than before.' },
      { q: 'After making onboarding smoother, what should you watch most closely?', o: ['App store rating', 'Number of installs', 'The fraud rate of new accounts', 'The colour of the sign-up button'], a: 2,
        why: 'A smoother flow must not let more fraudsters in. Watch fraud on new accounts and the manual review queue alongside conversion.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a new month, 40,000 start sign-up, 30,000 submit ID, but only 18,000 are approved (60%). List three likely causes and the data you would check for each.',
      hint: 'Think about what happens between "submitted" and "approved": the vendor, the rules, and the people who review.',
      solution: '1) The KYC vendor rejects more good IDs: check its reject reasons and a sample of rejected images. 2) A new fraud or screening rule is too strict: check which rule declines most and its false positives. 3) The manual review queue is backed up: check queue size and time to decision; "not yet approved" may be waiting, not failed.',
      lang: 'notes'
    }
  },
  'embedded-card-architecture': {
    quiz: [
      { q: 'A card payment is approved. What happens in the ledger at that moment?', o: ['The money is moved to the shop', 'A hold is placed on the balance', 'Nothing until the month ends', 'The partner bank closes the account'], a: 1,
        why: 'Approval places a hold that lowers the spendable balance. Settlement the next day turns it into a posting and the money moves.' },
      { q: 'Where is the customers\' real money kept in this model?', o: ['In the brand\'s company account', 'In the card network', 'In a pooled account at the partner bank', 'In the KYC vendor\'s system'], a: 2,
        why: 'The partner bank holds one pooled account. The ledger records how much of it belongs to each customer, and the two must agree every day.' },
      { q: 'The fraud engine does not answer within the time limit. What should happen?', o: ['A fallback rule decides, for example approve small amounts', 'The shopper waits until it answers', 'The payment is always approved', 'The card is cancelled'], a: 0,
        why: 'The shopper is waiting at the till, so every hop needs a time limit and a fallback rule agreed in advance.' },
      { q: 'Which system turns events into KPIs, reports and the reconciliation?', o: ['The card processor', 'The auth service', 'The brand app', 'The data warehouse'], a: 3,
        why: 'Events flow from the ledger and other systems into the warehouse, where reports for the brand, the bank and the regulator are built.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At 12:10 on a Saturday, many Mochi Market card payments are declined. Using the diagram, list the boxes you would check, in order, and one sign for each that it is the cause.',
      hint: 'Follow the payment path from the shop to the decision, and remember the time budget.',
      solution: '1) Card network and processor status pages: are other issuers affected? 2) Auth service: error rate and response time. 3) Fraud engine: is it slow, so the fallback declines, or did a new rule start declining? 4) Ledger: are balance checks failing or slow? 5) Recent changes or releases. Tell the brand and the partner bank early, using the owners in the contract.',
      lang: 'notes'
    }
  },
  'fintech-kpis': {
    quiz: [
      { q: 'Fraud losses are ¥19.2M on ¥16,000M of card spend. How many basis points is that?', o: ['1.2 bp', '120 bp', '12 bp', '0.12 bp'], a: 2,
        why: '19.2 ÷ 16,000 = 0.0012 = 0.12%, and one basis point is 0.01%, so 12 bp.' },
      { q: 'Primary users bring ¥1,800 a month and others ¥400. Primary share is 25%. What is ARPU?', o: ['¥750', '¥1,100', '¥550', '¥820'], a: 0,
        why: '25% × 1,800 + 75% × 400 = 450 + 300 = ¥750. At a 30% primary share it would be ¥820.' },
      { q: 'Why should the active rate use the same "active" definition every month?', o: ['Regulators publish the definition', 'Otherwise a change in the trend may just be a change in counting', 'Because the app store requires it', 'So that it always looks better'], a: 1,
        why: 'If the definition moves, the number moves without anything real happening. Fix one definition and keep it.' },
      { q: 'Two tiles are red every month and nothing changes. What is most likely missing?', o: ['More KPIs', 'A brighter red colour', 'Daily instead of monthly data', 'An owner who must act on each tile'], a: 3,
        why: 'A KPI helps only when someone owns it and is expected to act. More numbers do not fix missing ownership.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Contacts per 1,000 active users are 60 against a target of 50. Write a one-week plan to bring it down, with the data you would use.',
      hint: 'Start from the reasons people contact support, then fix the biggest ones in the app.',
      solution: 'Day 1: export last month\'s contacts with their reasons and rank them. Day 2: pick the top three reasons (for example "card declined", "where is my top-up", "change phone"). Days 3–4: design fixes: clear decline messages with next steps, a live top-up status, self-service phone change. Day 5: agree owners and a target per reason; re-measure contacts per 1,000 each week.',
      lang: 'notes'
    }
  }
});
