/* E-commerce track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples;
 * fee rates are example values. Rules are described as of 2025: general education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ecom-case-returns': {
    quiz: [
      { q: 'Sorano Wear’s return reasons were size 60%, quality 20%, changed mind 15%, damaged 5%. Why start with size?',
        o: ['It is the largest cause, and the shop can fix it with better information', 'It is the cheapest to ignore', 'Size returns are not counted in the return rate', 'Customers prefer size returns'], a: 0,
        why: 'Size causes most returns and better size guides, fit quizzes and review tags can reduce it without hurting sales.' },
      { q: 'Margin per order is ¥3,015, customers order 2 times a year for 2 years, and CAC is ¥5,000. What is LTV : CAC?',
        o: ['0.6', '1.2', '2.4', '3.0'], a: 2,
        why: 'LTV = ¥3,015 × 2 × 2 = ¥12,060; ¥12,060 ÷ ¥5,000 ≈ 2.4.' },
      { q: 'Why was charging for returns rejected?',
        o: ['It is illegal everywhere', 'It would cut returns but also cut orders, so the total could fall', 'It costs too much to build', 'It would raise the return rate'], a: 1,
        why: 'Return fees discourage buying in the first place, especially in fashion. The fit tools attack the cause without that trade-off.' },
      { q: 'The project costs ¥6,000,000 and adds ¥1,548,000 of margin a month. What is the payback period?',
        o: ['About 1.5 months', 'About 6 months', 'About 2.6 months', 'About 3.9 months'], a: 3,
        why: '¥6,000,000 ÷ ¥1,548,000 ≈ 3.9 months.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> After the fit project, Sorano Wear’s LTV : CAC is 2.7. Write a short plan (three moves) to reach 3 : 1 within six months, and the number each move should change.',
      hint: 'LTV : CAC rises if LTV goes up (more orders, more margin, fewer returns) or CAC goes down.',
      solution: [
        '# Model answer · from 2.7 to 3.0+',
        '1. Repeat orders: welcome and size-memory emails,',
        '   target 2.0 → 2.3 orders a year',
        '   (LTV ¥13,608 → about ¥15,650)',
        '2. CAC: move budget to the channels with the best',
        '   first-order margin; target ¥5,000 → ¥4,600',
        '3. Returns: extend fit tags to shoes, target 24% → 22%',
        'Move 1 alone: ¥15,650 ÷ ¥5,000 ≈ 3.1; move 2 alone:',
        '¥13,608 ÷ ¥4,600 ≈ 3.0; both together ≈ 3.4.',
        'Report monthly in margin, not percentages.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ecom-japan-marketplaces': {
    quiz: [
      { q: 'What is the main difference between a mall-type marketplace (e.g. 楽天市場) and a catalogue-type one (e.g. Amazon.co.jp)?',
        o: ['Mall-type marketplaces do not take fees', 'In a mall each seller has its own store page; in a catalogue sellers share one page per product', 'Catalogue marketplaces only sell books', 'Malls do not allow points'], a: 1,
        why: 'Mall-type marketplaces host each seller’s branded store. Catalogue-type marketplaces show one page per product and choose which seller’s offer gets the sale.' },
      { q: 'With example rates, Mall A leaves ¥1,300 an order normally and ¥850 in a points ×10 sale. Why does the margin fall?',
        o: ['The shop pays for the extra points', 'The product cost rises during sales', 'Shipping is free for the shop', 'The commission drops'], a: 0,
        why: 'Extra campaign points are usually funded by the shop: 10% instead of 1% of ¥5,000 = ¥450 more per order (¥1,300 − ¥450 = ¥850).' },
      { q: 'Normal week: 100 orders × ¥1,300. Sale week: 400 orders × ¥850. Which week earns more margin?',
        o: ['The normal week, because margin per order is higher', 'Both earn the same', 'The sale week: ¥340,000 vs ¥130,000', 'It cannot be known'], a: 2,
        why: '100 × ¥1,300 = ¥130,000; 400 × ¥850 = ¥340,000. Lower margin per order can still win if the volume is large enough, and stock and delivery can handle it.' },
      { q: 'Why keep an own site (自社EC) when marketplaces bring more traffic?',
        o: ['Marketplaces forbid selling elsewhere', 'Own sites never pay for ads', 'Own sites have no fees at all', 'The shop owns the customer relationship and data, which drive repeat orders and LTV'], a: 3,
        why: 'Marketplace buyers mostly stay the platform’s customers. The own site lets the shop build CRM, loyalty and higher LTV.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A European homeware brand will enter Japan. Recommend a channel plan for the first year: which channels, in what order, and which numbers decide whether to join a big points sale.',
      hint: 'Reach first or loyalty first? And for a sale: margin per order with the extra points, expected volume, stock and delivery capacity.',
      solution: [
        '# Model answer',
        'Months 1–3: one mall-type marketplace for reach and',
        '  trust; a Japanese 特商法 page and tax-inclusive prices',
        'Months 3–6: a catalogue-type marketplace for best-sellers',
        'From month 1: own site in Japanese, CRM and LINE / email',
        '  to win repeat buyers',
        'Behind all: one PIM and one OMS, stock buffers per channel',
        'Join a points sale only if:',
        '  sale volume × sale margin > normal volume × normal margin,',
        '  and stock and carriers can handle the peak'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ecom-japan-payments': {
    quiz: [
      { q: 'When should a shop ship a konbini-payment order?',
        o: ['As soon as the order is placed', 'After the PSP notifies that the shopper has paid', 'On the deadline day, paid or not', 'After the shopper sends a photo of the receipt'], a: 1,
        why: 'Konbini payment is prepaid in cash: the shop waits for the PSP’s payment notice, then ships.' },
      { q: '12 of 100 konbini orders were never paid. What should the system do at the deadline?',
        o: ['Keep the stock reserved for another week', 'Ship anyway and send a bill', 'Cancel the orders and release the reserved stock', 'Charge the shopper’s card'], a: 2,
        why: 'Unpaid orders are cancelled automatically, and their stock goes back on sale.' },
      { q: 'What does a deferred-payment (後払い) provider do for the shop?',
        o: ['It pays the shop and takes the risk that the shopper never pays, for a fee', 'It delivers the parcels', 'It replaces 3-D Secure', 'It sets the shop’s prices'], a: 0,
        why: 'The shopper pays later by slip or app; the provider pays the shop and carries the non-payment risk.' },
      { q: 'What is the “2024 problem” in Japanese logistics?',
        o: ['A new tax on parcels', 'A ban on cash on delivery', 'A rule that every parcel needs a locker', 'An overtime cap for truck drivers from April 2024 that tightened delivery capacity'], a: 3,
        why: 'Limits on drivers’ overtime from April 2024 reduced capacity, so delivery became slower and more expensive in places. Lockers, konbini pick-up and 置き配 help cut redelivery.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client’s Japanese shop offers only credit cards and has many abandoned checkouts. Propose payment and delivery options to add, and the order-state changes the OMS needs.',
      hint: 'Which shoppers cannot or will not pay by card? What does konbini payment add to the order flow? How can delivery reduce redelivery?',
      solution: [
        '# Model answer',
        'Add: konbini payment, a QR wallet, deferred payment (後払い);',
        '  COD if the customer group expects it',
        'OMS states: “awaiting payment” (konbini) with reserved',
        '  stock and a deadline → paid → allocate → ship;',
        '  auto-cancel and release stock when unpaid',
        'Delivery: time slots, locker and konbini pick-up, 置き配',
        'Keep: EMV 3-D Secure for cards, tax-inclusive prices,',
        '  特商法 page, clear final check screen',
        'Measure: checkout completion by payment method'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
