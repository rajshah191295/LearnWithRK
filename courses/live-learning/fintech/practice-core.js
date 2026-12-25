/* FinTech & Digital Banking track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fintech-business-models': {
    quiz: [
      { q: 'A BNPL provider\'s main income usually comes from…', o: ['interest charged to shoppers who pay on time', 'a fee paid by the merchant on each purchase', 'a monthly subscription paid by shoppers', 'selling shoppers\' data to advertisers'], a: 1,
        why: 'The merchant pays because pay-later brings more and bigger sales. Shoppers who pay on time often pay no interest at all.' },
      { q: 'In embedded finance, who usually owns the customer relationship?', o: ['The licensed partner bank', 'The card network', 'The BaaS provider', 'The non-financial brand whose app the customer uses'], a: 3,
        why: 'The brand owns the screen and the customer. The BaaS provider supplies APIs and the bank holds the licence and the money in the background.' },
      { q: 'Which money engine earns more but can also lose money in a bad year?', o: ['Credit risk taken on loans', 'Fees on activity', 'Interest on balances', 'Subscriptions'], a: 0,
        why: 'Lending earns interest and fees, but when borrowers default the losses can wipe out the profit. Fees and balances do not carry that loss risk directly.' },
      { q: 'A stablecoin issuer earns mainly from…', o: ['the price of the coin rising', 'mining new coins', 'interest on the safe assets held as reserves', 'fees for opening wallets'], a: 2,
        why: 'A stablecoin aims to stay at a fixed value, so it does not rise. The issuer holds reserves such as deposits or short-term bonds and earns their interest.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend\'s start-up "lets freelancers get paid early on their invoices for a 2% fee". Answer the three questions from the lesson (licence, customer, revenue) and name its main money engine.',
      hint: 'Getting paid early means someone advances money before the client pays. Who carries the risk if the client never pays?',
      solution: 'Licence: it advances money, so it is lending (or invoice buying) and needs the matching licence or a licensed partner. Customer: the freelancer, through the start-up\'s app. Revenue: the 2% fee on each invoice. Main engine: credit, because it loses money when a client does not pay, so its loss rate decides profit.',
      lang: 'notes'
    }
  },
  'neobank-unit-revenue': {
    quiz: [
      { q: 'Tsubame Money has 1,000,000 sign-ups and 400,000 active users. Per whom should revenue be counted?', o: ['Per sign-up, because it is the biggest number', 'Per paying subscriber', 'Per active user', 'Per app download'], a: 2,
        why: 'Only active users bring revenue. Per sign-up looks too small and per subscriber too big; per active user can be compared across companies.' },
      { q: 'Revenue is ¥9,000 and cost to serve is ¥5,400 per active user a year. Fixed costs are ¥1.8 billion. How many active users to break even?', o: ['200,000', '333,000', '400,000', '500,000'], a: 3,
        why: 'Contribution is 9,000 − 5,400 = ¥3,600 per user. ¥1.8 billion ÷ ¥3,600 = 500,000 active users.' },
      { q: 'Rates fall and the deposit margin drops from ¥3,600 to ¥600 per user. What happens to break-even?', o: ['It rises to 3,000,000 active users', 'It stays the same, because deposits are not revenue', 'It falls, because costs fall too', 'It rises a little, to 600,000'], a: 0,
        why: 'Contribution falls from ¥3,600 to ¥600, so break-even becomes ¥1.8 billion ÷ ¥600 = 3,000,000. Deposit income is very sensitive to rates.' },
      { q: 'Why do neobanks push customers to have their salary paid in?', o: ['It is required by law', 'Balances, card spend and loyalty all rise with a primary account', 'It removes the need for KYC', 'Salary payments earn interchange'], a: 1,
        why: 'Salary makes the account primary: more money stays in it, more spending goes through the card and the customer is less likely to leave.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tsubame\'s CEO wants to cut the premium plan price from ¥500 to ¥300 a month, hoping that 35% of active users (instead of 20%) will take it. Does subscription revenue per active user go up or down?',
      hint: 'Revenue per active user = share who pay × monthly price × 12. Compare both cases.',
      solution: 'Today: 20% × ¥500 × 12 = ¥1,200 per active user a year. After: 35% × ¥300 × 12 = ¥1,260. It goes up slightly (+¥60), but only if 35% really sign up; at 33% or less it falls. Test it with a small group before changing the price for everyone.',
      lang: 'notes'
    }
  },
  'cac-ltv-payback': {
    quiz: [
      { q: 'Marketing spend ¥28.8M won 12,000 new active customers. What is the CAC?', o: ['¥1,200', '¥2,400', '¥3,600', '¥24,000'], a: 1,
        why: '¥28,800,000 ÷ 12,000 = ¥2,400 per active customer.' },
      { q: 'Monthly contribution ¥300, monthly churn 2%. What is the simple LTV?', o: ['¥6,000', '¥600', '¥15,000', '¥3,600'], a: 2,
        why: 'Average lifetime is 1 ÷ 2% = 50 months, so LTV = ¥300 × 50 = ¥15,000.' },
      { q: 'Why does the payback period get longer once churn is counted?', o: ['Some customers leave before they have paid back their CAC', 'CAC rises over time', 'Contribution per customer falls each month', 'Churn raises the marketing budget'], a: 0,
        why: 'Each month a few customers leave, so the group brings in less than the full contribution. In the lesson payback went from 8 to 9 months.' },
      { q: 'Social ads have LTV : CAC of 2.5, referrals 16.7. What should the growth team do?', o: ['Nothing: the blended ratio is 6.25, which is healthy', 'Stop referrals, because they are too cheap to be real', 'Move budget from social ads towards referrals and the partner app', 'Raise the price for customers from referrals'], a: 2,
        why: 'A healthy blended ratio can hide a weak channel. Shift budget towards the channels with the best ratio, and keep checking as they grow.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new channel, TV ads, costs ¥15M and brings 3,000 active customers with a monthly churn of 2.5%. Contribution is ¥300 a month. Work out CAC, LTV, LTV : CAC and simple payback, and say whether to scale it.',
      hint: 'CAC = spend ÷ customers. LTV = monthly contribution ÷ monthly churn. Payback = CAC ÷ monthly contribution.',
      solution: 'CAC = ¥15,000,000 ÷ 3,000 = ¥5,000. LTV = ¥300 ÷ 2.5% = ¥12,000. LTV : CAC = 2.4, below the common rule of 3. Simple payback = 5,000 ÷ 300 ≈ 17 months. Do not scale it yet; test cheaper formats or better targeting first.',
      lang: 'notes'
    }
  },
  'take-rate-value-chain': {
    quiz: [
      { q: 'On a ¥10,000 card payment the merchant fee is 3.0% and interchange is ¥200. How much goes to the acquirer and network side?', o: ['¥300', '¥200', '¥40', '¥100'], a: 3,
        why: 'The merchant fee is ¥300. Interchange of ¥200 goes to the issuer side, so ¥100 is left for the acquirer, processor and network (¥70 + ¥30 in the lesson).' },
      { q: 'The brand keeps ¥110 per ¥10,000 of card spend. What is its take rate?', o: ['1.1%', '11%', '0.11%', '3.0%'], a: 0,
        why: '¥110 ÷ ¥10,000 = 1.1%. On ¥12 billion of yearly spend that is ¥132 million.' },
      { q: 'Why does the partner bank get a share of interchange in an embedded card?', o: ['It designed the brand\'s app', 'It is the legal issuer and carries the licence, the money and the compliance duty', 'It runs the card network', 'It finds the shoppers'], a: 1,
        why: 'Each layer is paid for the risk or work it carries. The bank is responsible to the regulator and holds the customer money.' },
      { q: 'A wealth app takes 0.9% and a card programme 1.1%. Which statement is right?', o: ['The card programme earns more on the same customer', 'They cannot be compared at all', 'The wealth fee repeats every year on the same assets, so the volumes are different kinds', 'The wealth app must have higher costs'], a: 2,
        why: 'A card take rate is charged once per payment; a wealth fee is charged every year on assets. Always say what the volume is before you compare.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Mochi Market wants to give shoppers 1.5% cashback on its card to win more spend. Using the lesson\'s split, is that affordable from its interchange share? Suggest a better design.',
      hint: 'Compare the cashback rate with the brand\'s take rate on each payment.',
      solution: 'The brand keeps ¥110 per ¥10,000, a 1.1% take rate. Paying 1.5% cashback loses 0.4% on every payment, so more spend means bigger losses. Better: 0.5% back paid as Mochi points that can only be spent in its shop, or higher rewards only on its own products, where it also earns the shop margin.',
      lang: 'notes'
    }
  }
});
