/* E-commerce track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ecom-money': {
    quiz: [
      { q: 'A marketplace lists other sellers’ goods and keeps 10% of each sale. On a ¥6,000 sale, what does it earn?',
        o: ['¥6,000, because the whole sale goes through it', '¥600', '¥2,400', '¥3,600'], a: 1,
        why: 'A third-party (3P) marketplace earns its fee, the take rate: 10% × ¥6,000 = ¥600. The rest belongs to the seller, so GMV is not the marketplace’s revenue.' },
      { q: 'In the lesson, the ¥6,000 order left ¥1,204. What is that amount called?',
        o: ['Gross margin', 'Net profit', 'Contribution margin', 'GMV'], a: 2,
        why: 'Contribution margin is what is left after all variable costs of the order. Net profit also subtracts fixed costs such as staff, rent and software.' },
      { q: 'Which cost was the largest after the product itself?',
        o: ['Marketing per order (¥1,200)', 'Payment fee (¥216)', 'Shipping and packing (¥800)', 'Returns allowance (¥180)'], a: 0,
        why: 'Marketing cost ¥1,200 per order, more than shipping (¥800). Acquiring shoppers is often the biggest controllable cost in e-commerce.' },
      { q: 'What is the main risk of the retailer (1P) model?',
        o: ['Sellers with poor quality', 'Customers cancelling every month', 'Card fraud only', 'Unsold stock it has already paid for'], a: 3,
        why: 'A 1P retailer buys stock first, so unsold items tie up cash and may be sold at a loss. Poor sellers are the marketplace’s risk; cancellations (churn) are the subscription’s.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sorano Home wants free shipping on every order. A typical small order is ¥3,000 with product cost ¥1,200, payment fee 3.6%, shipping and packing ¥800, marketing ¥600 and returns ¥90. Is free shipping on this order a good idea? Suggest a better rule.',
      hint: 'Work out the contribution margin of the ¥3,000 order first. Then think about a minimum order value.',
      solution: [
        '# Model answer',
        'Payment fee: 3.6% × ¥3,000 = ¥108',
        'Costs: 1,200 + 108 + 800 + 600 + 90 = ¥2,798',
        'Contribution: ¥3,000 − ¥2,798 = ¥202 (about 7%)',
        '→ Free shipping leaves almost nothing on a small order.',
        'Better rule: free shipping above a threshold a bit',
        'over today’s average order (e.g. ¥6,000+),',
        'so shoppers add an item instead of costing margin.',
        'Then test it: watch AOV, CVR and margin per order.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ecom-value-chain': {
    quiz: [
      { q: 'Which system tells warehouse staff what to pick and pack?',
        o: ['PIM', 'WMS', 'CRM', 'PSP'], a: 1,
        why: 'The warehouse management system (WMS) knows where stock is and creates pick lists. The PIM holds product data, the CRM customer data and the PSP payments.' },
      { q: 'Why does a shop use a PSP instead of talking to every card company itself?',
        o: ['A PSP connects it to many payment methods and keeps card data off its servers', 'A PSP ships parcels', 'A PSP is required to have a website', 'A PSP writes the product descriptions'], a: 0,
        why: 'The payment service provider connects the shop to cards, wallets and other methods, handles the card data, and pays out the money.' },
      { q: 'Which two stages of the value chain usually cost the most money?',
        o: ['Catalogue and pay', 'Source and retain', 'Fulfil and pay', 'Attract and deliver'], a: 3,
        why: 'Ads and promotions (attract) and parcels, especially the last mile (deliver), are usually the biggest variable costs after the goods themselves.' },
      { q: 'What does the “retain” stage do for the business?',
        o: ['It replaces the warehouse', 'It brings customers back, so later orders need no new ad spend', 'It sets the prices', 'It only handles complaints'], a: 1,
        why: 'Support, easy returns and good follow-up bring customers back. A repeat order skips the expensive attract step.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A customer says: “I paid three days ago and my order still says <i>processing</i>.” List which stages and systems you would check, in order, to find where the order is stuck.',
      hint: 'Follow the order along the chain after “Pay”. Which system owns each state?',
      solution: [
        '# Model answer · where is order #1042?',
        '1. PSP: was the payment really approved?',
        '2. OMS: was the order created and allocated?',
        '   (stock reserved? any error or hold?)',
        '3. WMS: did a pick list go out? picked? packed?',
        '4. Carrier: was a tracking number created and scanned?',
        '5. CRM: were status emails sent to the customer?',
        'Most “stuck” orders sit at a hand-off',
        '(e.g. paid in the PSP but never sent to the OMS).'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ecom-funnel': {
    quiz: [
      { q: 'A shop had 20,000 sessions and 480 orders. What is its conversion rate (CVR)?',
        o: ['4.8%', '24%', '2.4%', '0.24%'], a: 2,
        why: 'CVR = orders ÷ sessions = 480 ÷ 20,000 = 2.4%.' },
      { q: '1,600 carts were created and 480 orders placed. What is the cart abandonment rate?',
        o: ['30%', '70%', '48%', '16%'], a: 1,
        why: 'Abandonment = 1 − orders ÷ carts = 1 − 480 ÷ 1,600 = 1 − 0.3 = 70%.' },
      { q: 'GMV was ¥3,600,000 from 480 orders. What is the AOV?',
        o: ['¥7,500', '¥750', '¥4,800', '¥3,600'], a: 0,
        why: 'AOV = GMV ÷ orders = ¥3,600,000 ÷ 480 = ¥7,500.' },
      { q: 'Next month sessions stay at 20,000 and AOV at ¥7,500, but CVR rises to 3.0%. What is the new revenue?',
        o: ['¥3,600,000', '¥4,800,000', '¥4,200,000', '¥4,500,000'], a: 3,
        why: 'Revenue = sessions × CVR × AOV = 20,000 × 3.0% × ¥7,500 = 600 orders × ¥7,500 = ¥4,500,000.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Last month: 20,000 sessions, 9,000 product views, 1,600 carts, 800 checkouts started, 480 orders. You can fund one project. Which step of the funnel would you fix first, and how would you measure success?',
      hint: 'Compute each step-to-step rate and compare it with what a shopper would expect. Where is the biggest drop that a project could change?',
      solution: [
        '# Model answer',
        'Step rates: views 45% · cart 17.8% · checkout 50% · order 60%',
        'Candidates:',
        '- cart → checkout (50%): half of carts never start checkout;',
        '  check surprise shipping costs shown only in the cart',
        '- checkout → order (60%): long forms, forced sign-up,',
        '  Missing payment methods',
        'Pick one, e.g. show shipping cost on product pages',
        'and add guest checkout.',
        'Measure: checkout completion and CVR in an A/B test,',
        'with AOV watched so it does not fall.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
