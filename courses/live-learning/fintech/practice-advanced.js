/* FinTech & Digital Banking track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. Laws as of 2026, by structure only; general education, not legal advice.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-fintech-licences': {
    quiz: [
      { q: 'A wallet lets users top up and spend in shops, with no cash-out and no sending to others. Which category fits best in Japan?', o: ['Funds transfer service', 'Prepaid payment instrument', 'Bank licence', 'Electronic payment agency'], a: 1,
        why: 'Stored value that can be spent but not cashed out is a prepaid payment instrument under the Payment Services Act. Cash-out or sending money would make it a funds transfer service.' },
      { q: 'A prepaid issuer has ¥300M of unused balance on the base date. How much must be protected?', o: ['¥10M', '¥300M', '¥290M', 'At least ¥150M'], a: 3,
        why: 'Once the unused balance is over ¥10 million, at least half of it must be protected: ¥150M, by cash deposit, a bank guarantee or a trust.' },
      { q: 'Which change makes a prepaid wallet need funds transfer registration?', o: ['Adding cash-out to a bank account', 'Adding a points programme', 'Adding a dark mode', 'Accepting more shops'], a: 0,
        why: 'Moving money out to a bank or to other people is a funds transfer. Points and more shops do not change the function.' },
      { q: 'Which law sets the AML duties (identity checks, records, reports) for these businesses?', o: ['The Installment Sales Act', 'The Banking Act only', 'The Act on Prevention of Transfer of Criminal Proceeds', 'The Payment Services Act only'], a: 2,
        why: 'Japan\'s main anti-money laundering law applies across banks, funds transfer firms, prepaid issuers, crypto exchanges and more.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A gym chain wants an app where members (1) buy class credits, (2) send credits to friends, (3) get refunds in cash when they leave. Map each feature to a likely category and say which one you would question first with lawyers.',
      hint: 'Ask of each feature: is it stored value, sending, or cash-out?',
      solution: '(1) Class credits spent only at the gym look like prepaid payment instruments (or a simple service prepayment; lawyers confirm). (2) Sending credits to friends may stay inside prepaid if credits cannot be cashed out, but check the design. (3) Cash refunds are the key issue: prepaid refunds in cash are mostly not allowed, so a general refund feature may need funds transfer registration or a narrow exception. Question (3) first.',
      lang: 'notes'
    }
  },
  'open-banking-apis': {
    quiz: [
      { q: 'What is the main risk of screen scraping?', o: ['It is slower than an API', 'The app holds the user\'s bank password, which can be stolen and used to move money', 'Banks charge more for it', 'It only works on phones'], a: 1,
        why: 'Scraping needs the real login. A leak exposes credentials, and the bank cannot tell the app from the user.' },
      { q: 'A budget app only needs to show spending. Which scopes should it ask for?', o: ['Read balances and read transactions', 'Read, write and payments, just in case', 'Payments only', 'Everything the bank offers'], a: 0,
        why: 'Ask only for what the feature needs. Extra scopes put users off and add risk.' },
      { q: '50,000 users sync on opening the app (1.5 times a day) and once nightly. How many calls a day?', o: ['75,000', '1,200,000', '50,000', '125,000'], a: 3,
        why: '50,000 × (1.5 + 1) = 125,000 calls, about 90% fewer than syncing every hour (1,200,000).' },
      { q: 'The API suddenly answers "unauthorised" for one user. What is the best response?', o: ['Retry every minute until it works', 'Ask the user for their bank password instead', 'Stop syncing, tell the user calmly and offer to reconnect', 'Delete the user\'s account'], a: 2,
        why: 'The consent was probably revoked or expired. Handle it as a normal case: stop, explain, offer to reconnect, and delete data you may no longer keep.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the consent screen text (title plus three lines) that Kakeibo+ should ask the bank to show when it requests read access for 12 months of transactions.',
      hint: 'Say who is asking, exactly what they can see, for how long, and how to stop it.',
      solution: 'Title: "Allow Kakeibo+ to read your Minato Bank data?" Lines: "Kakeibo+ can see your balances and transactions from the last 12 months." "It cannot move money or change your account." "This lasts until you turn it off in Minato Bank settings, or for 90 days, then we will ask again." (The 90 days is an example; follow the bank\'s rules.)',
      lang: 'notes'
    }
  },
  'fraud-aml-monitoring': {
    quiz: [
      { q: 'A cut-off of 0.9 gives 1,000 alerts and catches 120 of 200 frauds. What is the precision?', o: ['12%', '60%', '20%', '1.2%'], a: 0,
        why: 'Precision = fraud caught ÷ alerts = 120 ÷ 1,000 = 12%. Recall is 120 ÷ 200 = 60%.' },
      { q: 'Why is accuracy a poor measure for fraud detection?', o: ['It is hard to calculate', 'Fraud is so rare that "never fraud" is 99.98% accurate', 'Regulators forbid it', 'It only works for card payments'], a: 1,
        why: 'With 200 frauds in 1,000,000 payments, a model that never alerts is almost always right and useless. Use precision and recall.' },
      { q: 'The team can review 2,000 alerts a day. A cut-off of 0.7 creates 4,000. What is the main problem?', o: ['Recall is too low', 'Precision is too high', 'Half the alerts will not be reviewed, so real fraud waits in the queue', 'There is no problem'], a: 2,
        why: 'Unreviewed alerts protect nobody. Choose a cut-off the team can handle, or add capacity, or improve the model.' },
      { q: 'In a money laundering case, what must the analyst not do?', o: ['Write notes on the case', 'Ask a colleague for a second opinion', 'File a suspicious transaction report', 'Tell the customer they are being investigated'], a: 3,
        why: 'Warning the customer ("tipping off") can let criminals move the money and is forbidden in most countries.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At cut-off 0.8 the team catches 150 of 200 frauds a day, average loss ¥60,000. A new model would catch 170 with the same 2,000 alerts. Estimate the yearly value of the new model.',
      hint: 'Extra frauds caught per day × average loss × days in a year.',
      solution: '20 more frauds caught a day × ¥60,000 = ¥1.2M a day, about ¥438M a year (365 days). Precision also rises from 7.5% to 8.5%, so analysts waste less time. Before switching, test it on recent data and run it side by side for a few weeks.',
      lang: 'notes'
    }
  },
  'ai-credit-scoring': {
    quiz: [
      { q: 'PD 4%, loan ¥300,000, loss given default 80%. What is the expected loss per loan?', o: ['¥12,000', '¥9,600', '¥4,000', '¥24,000'], a: 1,
        why: 'Expected loss = 4% × ¥300,000 × 80% = ¥9,600.' },
      { q: 'Income ¥36,000 and costs ¥6,000 per loan. Above which PD does a loan lose money (with 80% LGD on ¥300,000)?', o: ['8%', '16%', '12.5%', '10%'], a: 2,
        why: 'The margin is ¥30,000. Losses reach it when PD × 240,000 = 30,000, so PD = 12.5%.' },
      { q: 'A declined shop owner asks why. What should Kumo Lend give?', o: ['The main factors behind the decision, in plain words', 'The full model code', 'Nothing: models are secret', 'A random reason'], a: 0,
        why: 'Reason codes from the model\'s top factors explain the decision without giving away the model, and let staff check it.' },
      { q: 'Real defaults in band D double from 8% to 16%. What should happen?', o: ['Nothing until the yearly review', 'Approve more in band D to make up the volume', 'Stop all lending', 'Move the cut-off so band D is declined, and retrain the model'], a: 3,
        why: 'At 16% PD each band D loan loses ¥8,400. Monitoring caught the drift; act on it now and update the model.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Lend wants to charge band E a higher price instead of declining it. What income per loan would make band E break even, with PD 16%, ¥300,000 loans, 80% LGD and ¥6,000 cost?',
      hint: 'Income must cover cost plus expected loss.',
      solution: 'Expected loss = 16% × 300,000 × 80% = ¥38,400. Break-even income = 38,400 + 6,000 = ¥44,400 per loan, about 14.8% of the loan. Check that such a price is legal and fair, and that it does not attract only the riskiest borrowers (adverse selection).',
      lang: 'notes'
    }
  }
});
