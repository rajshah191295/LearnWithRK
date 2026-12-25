/* E-commerce track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples.
 * Rules are described as of 2025: general education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ecom-rules-security': {
    quiz: [
      { q: 'What is the most effective way for a small shop to shrink its PCI DSS scope?',
        o: ['Encrypt the card numbers in its own database', 'Use the PSP’s hosted fields or payment page so card data never reaches its servers', 'Store only the last four digits and the security code', 'Ask shoppers to e-mail their card details'], a: 1,
        why: 'If card data goes straight to the PSP and the shop keeps only tokens, most PCI DSS requirements no longer apply to the shop’s systems. Encrypting stored cards still keeps them in scope, and the security code must never be stored.' },
      { q: 'A Japanese shop sells an item at ¥7,500 before the 10% consumption tax. Which price must it show to consumers?',
        o: ['¥7,500 + tax', '¥7,500', '¥8,250 (tax included)', 'Either, as long as the tax appears at checkout'], a: 2,
        why: 'Japan’s total price display rule (総額表示, since April 2021) requires the tax-inclusive price: ¥7,500 × 1.1 = ¥8,250.' },
      { q: 'A Japanese online shop shows no returns policy at all. What can a buyer do?',
        o: ['Nothing: online orders have no right to return', 'Cancel within 8 days of the order, with the shop paying shipping', 'Return within 30 days for a full refund', 'Return within 8 days of delivery, paying the return shipping'], a: 3,
        why: 'Online (mail-order) sales in Japan have no cooling-off period, but if the shop states no returns policy, the buyer may return within 8 days of receiving the goods at their own cost. Always show a clear policy.' },
      { q: 'Which design breaks the spirit of privacy rules such as GDPR and APPI?',
        o: ['A marketing checkbox that is ticked for the shopper', 'A short notice explaining why the address is needed', 'Asking for consent before sending offers', 'Deleting data that is no longer needed'], a: 0,
        why: 'Consent must be a clear, active choice. A pre-ticked box is not a real opt-in.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client will launch an online shop in Japan next month. Write a one-page compliance checklist for the checkout, grouped by price, payment, consumer rules and personal data.',
      hint: 'Walk down the checkout page from the lesson: price, card field, bank check, consent box, seller info and returns, final screen.',
      solution: [
        '# Model answer · Japan checkout checklist (as of 2025)',
        'Price: tax-inclusive prices; shipping and fees shown before the last step',
        'Payment: PSP hosted fields (no card data on our servers);',
        '  EMV 3-D Secure on card payments; tokens only',
        'Consumer: 特商法 page (seller name, address, contact, fees,',
        '  delivery time, returns policy); clear final check screen',
        '  (items, price, payment, delivery, cancellation);',
        '  no hidden subscription',
        'Personal data: privacy notice with purposes (APPI);',
        '  unticked opt-in for marketing; access control and',
        '  a breach response plan',
        'Owner: legal reviews before launch, then once a year'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ecom-fraud': {
    quiz: [
      { q: 'With the “allow all” policy, 50 fraud orders each cost ¥9,500 as chargebacks. What is the monthly cost?',
        o: ['¥95,000', '¥475,000', '¥237,500', '¥50,000'], a: 1,
        why: '50 × ¥9,500 = ¥475,000. Nothing is declined or reviewed, so every fraud order becomes a chargeback.' },
      { q: 'Why did “decline 60+” cost more than allowing everything?',
        o: ['It let more fraud through', 'Manual reviews were too expensive', 'It turned away 250 good orders, losing ¥600,000 of margin', 'Chargeback fees went up'], a: 2,
        why: 'It blocked 40 fraud orders, but also 200 + 50 = 250 good ones at ¥2,400 each. Lost good orders are a real cost.' },
      { q: 'What usually happens after a successful 3-D Secure check on a payment that later proves to be fraud?',
        o: ['Fraud liability usually shifts from the shop to the issuer', 'The shop always pays double', 'The payment cannot be disputed at all', 'The PSP pays the shopper directly'], a: 0,
        why: 'Authenticated payments usually move fraud liability to the issuer (the liability shift). Disputes for other reasons, such as “item not received”, are still possible.' },
      { q: 'Reviewing the 60–79 band costs ¥300 per order for 215 orders. Which total did the best policy reach?',
        o: ['¥357,500', '¥64,500', '¥215,000', '¥279,500'], a: 3,
        why: 'Review cost 215 × ¥300 = ¥64,500, plus 50 good orders declined at 80+ (¥120,000), plus 10 low-score fraud orders as chargebacks (¥95,000) = ¥279,500.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next month Sorano Home sells a limited game-console bundle, a favourite of fraudsters. Propose a fraud setup for the launch week and the numbers you will watch daily.',
      hint: 'Think about rules for this product only, 3-D Secure, review capacity, and what counts as success besides “no fraud”.',
      solution: [
        '# Model answer · console launch week',
        'Rules: limit 1 per customer and address; extra score',
        '  for new accounts and mismatched addresses',
        'Always ask for 3-D Secure on this product',
        'Review band (e.g. 60–79) with enough staff to clear',
        '  it within 2 hours, so good buyers are not delayed',
        'Decline 80+; ship only to verified addresses',
        'Watch daily: fraud rate, false declines (customer',
        '  complaints), review queue time, chargebacks, CVR',
        'Retune thresholds after the first 2 days'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ecom-recs-ai': {
    quiz: [
      { q: '1,000 orders had the duvet cover; 400 of them also had a pillowcase. What is the confidence of “duvet cover → pillowcase”?',
        o: ['4%', '400%', '10%', '40%'], a: 3,
        why: 'Confidence = orders with both ÷ orders with the duvet cover = 400 ÷ 1,000 = 40%.' },
      { q: 'The mug is in 15% of all orders but only 2% of duvet-cover orders. What does its lift of about 0.1 mean?',
        o: ['Duvet-cover buyers are less likely than average to buy the mug', 'The mug is the best recommendation', 'The data is wrong', 'Mugs should be removed from the shop'], a: 0,
        why: 'Lift = 2% ÷ 15% ≈ 0.13, well below 1. The mug is popular in general, but not with this item, so it is a poor “goes well with” pick.' },
      { q: 'Group A earns ¥180 per session and group B ¥202.5. What is the lift in revenue per session?',
        o: ['+22.5%', '+12.5%', '+11.1%', '+2.25%'], a: 1,
        why: '(202.5 − 180) ÷ 180 = 22.5 ÷ 180 = 0.125 = +12.5%.' },
      { q: 'An AI tool drafts product descriptions. What is the most important control?',
        o: ['Publish only on weekends', 'Use the longest text it writes', 'A person checks facts such as size, material and care before publishing', 'Translate it into five languages first'], a: 2,
        why: 'Language models can invent specs. A wrong size or material leads to returns, complaints and possibly legal risk.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sorano Home will launch a new candle collection with no sales history. How would you recommend it on product pages from day one, and how would you switch to data-based recommendations later?',
      hint: 'Cold start: what do you know about a product before anyone buys it? When is there enough data for lift?',
      solution: [
        '# Model answer',
        'Day one (cold start): recommend by attributes',
        '  - same collection, colour or scent family',
        '  - editor picks for each bedroom product',
        'Collect data: views, add-to-carts, orders with ids',
        'After enough orders (e.g. 200+ with the candle):',
        '  compute confidence and lift; switch the widget',
        '  to high-lift items',
        'Prove it: A/B test revenue per session,',
        '  guardrails: page speed, return rate'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
