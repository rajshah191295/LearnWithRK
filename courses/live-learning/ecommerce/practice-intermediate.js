/* E-commerce track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ecom-catalogue-search': {
    quiz: [
      { q: 'A duvet cover comes in 3 sizes and 2 colours. How many SKUs does it have?',
        o: ['1', '5', '6', '3'], a: 2,
        why: 'Each size-and-colour combination is its own stock item: 3 × 2 = 6 SKUs, all under one product page.' },
      { q: 'Out of 1,200 searches a day, 96 return nothing. What is the zero-result rate?',
        o: ['8%', '0.8%', '12.5%', '96%'], a: 0,
        why: '96 ÷ 1,200 = 0.08 = 8%. Each of these searches is a shopper told “we do not have it”, even when you might.' },
      { q: 'Ranking used score = (6 × relevance + 3 × sales + 100 × in stock) ÷ 10. Why did the linen pillowcase (relevance 55, sales 80) rank last?',
        o: ['Its relevance was the lowest of all', 'It was out of stock, so it got no stock bonus', 'Pillowcases are filtered out', 'Its sales were the lowest'], a: 1,
        why: '(330 + 240 + 0) ÷ 10 = 57. With stock it would have scored 67, above the cotton cover (61). The stock bonus keeps unbuyable items off the top.' },
      { q: 'Why does one clean product record in a PIM matter for marketplaces and ads?',
        o: ['Marketplaces ignore product data', 'It makes the site faster', 'It is only needed for printing catalogues', 'The same record feeds every channel, so a fix is made once'], a: 3,
        why: 'Feeds to marketplaces and shopping ads come from the same data. Wrong attributes in the PIM become wrong listings everywhere.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The top zero-result queries last week were: “quilt cover”, “linnen sheet”, “king size duvet”, “gift card”. For each, say what kind of fix it needs.',
      hint: 'Ask for each one: is it a synonym, a typo, a missing attribute or size, or a product you do not sell?',
      solution: [
        '# Model answer',
        '“quilt cover” → synonym: map to duvet cover',
        '“linnen sheet” → typo tolerance (linnen → linen)',
        '“king size duvet” → check the size attribute: do we',
        '   sell king? if yes, fix the data; if no, show the',
        '   closest sizes and tell the buying team',
        '“gift card” → a product we do not sell: a content',
        '   page or a business decision',
        'Then re-check the zero-result rate next week.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ecom-checkout-payments': {
    quiz: [
      { q: 'After a successful authorisation, what has happened to the ¥7,500?',
        o: ['It is on the shop’s bank account', 'It is held on the card, but not yet moved', 'It is refunded', 'Nothing: authorisation only checks the address'], a: 1,
        why: 'Authorisation checks the card and holds the amount. The money moves only after capture and settlement.' },
      { q: 'The PSP charges 3.6% on a ¥7,500 payment. What is the payout?',
        o: ['¥7,500', '¥7,230', '¥7,270', '¥7,236'], a: 1,
        why: 'Fee = 3.6% × ¥7,500 = ¥270; payout = ¥7,500 − ¥270 = ¥7,230.' },
      { q: 'What does the shop store when it uses the PSP’s hosted fields?',
        o: ['The full card number, encrypted', 'The card number and security code', 'A token that stands for the card', 'Nothing at all about the payment'], a: 2,
        why: 'The card data goes straight to the PSP; the shop keeps only a token and the payment result. That keeps its security scope small.' },
      { q: 'Why do many shops capture the payment when the parcel ships, not at checkout?',
        o: ['So they never charge for goods they cannot send', 'Because banks forbid capture at checkout', 'To avoid 3-D Secure', 'Because capture is free only after shipping'], a: 0,
        why: 'If an item turns out to be out of stock, an uncaptured authorisation can simply be released, instead of charging and then refunding.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Support says: “Customers complain they were charged for an item we then cancelled as out of stock.” Using the payment flow, explain what went wrong and propose a fix.',
      hint: 'When is the money captured today? When does the shop know the item can ship?',
      solution: [
        '# Model answer',
        'Today: capture at checkout → money taken at once.',
        'Stock problem found later → cancel → refund.',
        'The customer sees a charge and a refund (and waits).',
        'Fix:',
        '- authorise at checkout, capture at shipment',
        '- release the authorisation if the item cannot ship',
        '- reserve stock at checkout so this happens rarely',
        '- tell the customer at once if an item is cancelled'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ecom-fulfilment-returns': {
    quiz: [
      { q: 'A SKU has 40 on hand, 12 reserved for open orders and a safety buffer of 3. How many can you show as available?',
        o: ['40', '28', '37', '25'], a: 3,
        why: 'Available to sell = 40 − 12 − 3 = 25. Showing “on hand” (40) would sell units that already belong to other orders.' },
      { q: 'A marketplace still shows 30 units when only 25 are available. What can happen?',
        o: ['Up to 5 units are sold twice and orders must be cancelled', 'Nothing, the OMS will block it', 'The warehouse makes 5 more units', 'The PSP refuses the payment'], a: 0,
        why: 'A stale stock count on another channel can oversell by the difference (30 − 25 = 5). Fix with faster sync, buffers and reservation.' },
      { q: '80 of 1,000 shipped orders came back. What is the return rate?',
        o: ['80%', '0.8%', '8%', '12.5%'], a: 2,
        why: 'Return rate = returned ÷ shipped = 80 ÷ 1,000 = 8%.' },
      { q: 'Handling costs ¥1,000 per return, and 10 of the 80 returns (cost ¥2,400 each) are written off. What do returns cost this month?',
        o: ['¥80,000', '¥104,000', '¥24,000', '¥192,000'], a: 1,
        why: '80 × ¥1,000 = ¥80,000 handling, plus 10 × ¥2,400 = ¥24,000 written off: ¥104,000.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Before a big sale, Sorano Home sells the same SKUs on its own site and two marketplaces. Stock syncs to the marketplaces every 30 minutes. Write three changes to avoid overselling.',
      hint: 'Think about the source of truth, reservations, buffers and how quickly each channel learns about a sale.',
      solution: [
        '# Model answer',
        '1. One source of truth: the OMS owns available-to-sell',
        '2. Reserve stock when checkout starts (with a timeout)',
        '3. Per-channel safety buffer for fast sellers (e.g. 3 units)',
        '4. Push stock changes on each order (events),',
        '   not every 30 minutes',
        '5. If a channel cannot update fast, give it a fixed',
        '   allocation of units instead of the shared pool'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ecom-systems-kpis': {
    quiz: [
      { q: 'Marketing spent ¥2,400,000 and won 600 new customers. What is the CAC?',
        o: ['¥400', '¥2,400', '¥6,000', '¥4,000'], a: 3,
        why: 'CAC = marketing spend ÷ new customers = ¥2,400,000 ÷ 600 = ¥4,000.' },
      { q: 'AOV ¥7,500, margin 40%, 2.5 orders a year, 2 years. What is the LTV?',
        o: ['¥15,000', '¥37,500', '¥7,500', '¥3,000'], a: 0,
        why: 'LTV = ¥7,500 × 40% × 2.5 × 2 = ¥3,000 × 5 = ¥15,000 of margin over the customer’s life.' },
      { q: 'Which system creates the order and tells the warehouse what to ship?',
        o: ['The PIM', 'The OMS', 'The CDP', 'The PSP'], a: 1,
        why: 'Checkout hands the order to the OMS, which tracks its states and sends it to the WMS for picking.' },
      { q: 'Why should LTV be calculated on margin, not on revenue?',
        o: ['Revenue is hard to measure', 'Margin is always higher', 'CAC is paid from margin, so comparing it with revenue overstates what a customer is worth', 'Accounting rules require it'], a: 2,
        why: 'A customer who brings ¥37,500 of revenue may only bring ¥15,000 of margin. Only the margin can pay back the ¥4,000 spent to win them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client asks for a dashboard with CVR, AOV, CAC, LTV and return rate. List the events and fields each KPI needs, and which system sends them.',
      hint: 'For each KPI write its formula, then ask: which events give the numerator and the denominator?',
      solution: [
        '# Model answer',
        'CVR: session_start (storefront), order_placed (OMS)',
        'AOV: order_placed with order value (OMS)',
        'CAC: marketing spend by channel (ad platforms)',
        '     + first order per customer id (OMS / CRM)',
        'LTV: all orders per customer id over time + margin',
        '     per item (OMS + product cost from ERP)',
        'Return rate: order_shipped and return_received (OMS/WMS)',
        'Agree one customer id and one order id across systems.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
