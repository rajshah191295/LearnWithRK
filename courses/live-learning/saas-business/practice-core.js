/* SaaS Business track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (fictional companies and example prices). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'subscription-model': {
    quiz: [
      { q: 'A customer signs a ¥2.4M annual contract, paid up front. How much does it add to MRR?', o: ['¥2.4M', '¥200k', '¥2.4M in month 1, then nothing', '¥600k a quarter'], a: 1,
        why: 'MRR is always the monthly value: ¥2.4M ÷ 12 = ¥200k. When the cash arrives does not change MRR.' },
      { q: 'Tsubame Works charges a ¥500k one-off setup fee this month. How is it treated?', o: ['Added to MRR this month', 'Added to ARR as ¥6M', 'Real revenue, but not MRR', 'Ignored completely'], a: 2,
        why: 'A setup fee will not repeat, so it is not recurring. It is still revenue, but it stays out of MRR and ARR.' },
      { q: 'MRR is ¥5,200k. What is ARR?', o: ['¥5,200k', '¥43,333k', '¥15,600k', '¥62,400k'], a: 3,
        why: 'ARR = MRR × 12 = ¥62,400k (¥62.4M).' },
      { q: 'Why does a software firm moving from licenses to subscriptions often see revenue drop at first?', o: ['Subscriptions spread the same value over many months', 'Subscriptions are always cheaper in total', 'Customers stop paying for maintenance', 'Tax rules delay subscription revenue'], a: 0,
        why: 'A license brings one big payment; a subscription earns the value month by month, so it takes a few years to catch up.' }
    ],
    tryit: {
      task: '<b>Work out MRR.</b> A small SaaS has 120 customers on Basic at ¥10k a month, 30 on Pro at ¥40k, and 4 on Enterprise at ¥300k paid yearly (¥3.6M each). This month it also earned ¥800k in training fees. What are MRR and ARR?',
      hint: 'Turn every plan into a monthly value, and leave one-off fees out.',
      solution: 'Basic 120 × ¥10k = ¥1,200k. Pro 30 × ¥40k = ¥1,200k. Enterprise 4 × (¥3.6M ÷ 12 = ¥300k) = ¥1,200k. MRR = ¥3,600k; ARR = ¥43,200k. The ¥800k training fee is revenue but not MRR.',
      lang: 'notes'
    }
  },
  'mrr-movements': {
    quiz: [
      { q: 'Start MRR ¥5,200k; new ¥300k, expansion ¥260k, contraction ¥60k, churn ¥110k. What is the end MRR?', o: ['¥5,760k', '¥5,590k', '¥5,370k', '¥5,030k'], a: 1,
        why: '5,200 + 300 + 260 − 60 − 110 = ¥5,590k.' },
      { q: 'A customer moves from a ¥250k plan to a ¥80k plan but stays. Which movement is that?', o: ['Churn of ¥250k and new of ¥80k', 'Churn of ¥170k', 'Contraction of ¥170k', 'No movement: the customer stayed'], a: 2,
        why: 'The customer stays but pays less, so it is contraction of ¥170k. Booking it as churn plus new inflates both.' },
      { q: 'Gains are ¥560k and losses ¥170k. What is the quick ratio?', o: ['About 3.3', '¥390k', 'About 0.3', '1.0'], a: 0,
        why: 'Quick ratio = (new + expansion) ÷ (contraction + churn) = 560 ÷ 170 ≈ 3.3.' },
      { q: 'Why report all four movements instead of only end MRR?', o: ['Investors require exactly four lines', 'It makes the total larger', 'Each movement has a different owner and fix, and strong sales can hide rising churn', 'End MRR cannot be calculated otherwise'], a: 2,
        why: 'New is a sales number, expansion and churn belong to customer success, contraction often to product and pricing. The total alone hides problems.' }
    ],
    tryit: {
      task: '<b>Build a bridge.</b> November starts at ¥5,590k. New customers add ¥240k, expansion ¥180k, contraction is ¥90k and churn ¥250k. Write the bridge, the net new MRR, gross MRR churn and the quick ratio. What would you tell the team?',
      hint: 'Gross MRR churn = (contraction + churn) ÷ start MRR.',
      solution: 'End = 5,590 + 240 + 180 − 90 − 250 = ¥5,670k; net new ¥80k (+1.4%). Gross churn = 340 ÷ 5,590 ≈ 6.1%. Quick ratio = 420 ÷ 340 ≈ 1.2. Growth almost stalled: churn more than doubled, so look at who cancelled and why before spending more on new sales.',
      lang: 'notes'
    }
  },
  'pricing-models': {
    quiz: [
      { q: 'Which pricing model makes the bill hardest for a customer’s finance team to predict?', o: ['Per seat', 'A fixed tier', 'Pure usage-based', 'An annual flat fee'], a: 2,
        why: 'With pure usage pricing the bill moves with busy and quiet months, which is hard to budget. Hybrids add a fixed base to soften this.' },
      { q: 'What is a value metric?', o: ['The billing unit that grows as the customer gets more value', 'The list price of the top tier', 'The discount given to large customers', 'The cost to serve one customer'], a: 0,
        why: 'Good pricing charges for the unit that tracks value, such as jobs scheduled or invoices processed.' },
      { q: 'A product is used by many casual users in each company. What is the main risk of per-seat pricing?', o: ['Bills become too unpredictable', 'Customers share logins and limit seats, which blocks adoption', 'It cannot be used with annual contracts', 'It is illegal in some markets'], a: 1,
        why: 'When every user costs money, customers keep seats low, and the product spreads less inside the account.' },
      { q: 'A freemium plan has 10,000 free users and 2% upgrade. What else must you check?', o: ['Only the number of signups', 'Nothing else: 2% is always good', 'The colour of the upgrade button', 'What serving the free users costs compared with the MRR from upgrades'], a: 3,
        why: 'Free users still cost hosting and support. Freemium works only if upgrades pay for the free base and there is a clear upgrade trigger.' }
    ],
    tryit: {
      task: '<b>Choose a model.</b> You sell an invoice-processing SaaS. Customers range from a 5-person accounting office (200 invoices a month) to a 300-person firm (20,000 invoices). Propose a pricing model and two example bills.',
      hint: 'What grows when the customer gets more value: people, or invoices?',
      solution: 'Invoices processed is the value metric. A hybrid works: a ¥10k monthly platform fee plus ¥20 per invoice. Small office: 10,000 + 200 × 20 = ¥14k. Large firm: 10,000 + 20,000 × 20 = ¥410k, with volume tiers and an annual commitment option so its finance team can budget.',
      lang: 'notes'
    }
  }
});
