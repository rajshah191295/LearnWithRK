/* ERP Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Hoshi Cycle Co. is fictional). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'what-is-erp': {
    quiz: [
      { q: 'What makes a system an <b>ERP</b> rather than a set of separate tools?', o: [
        'It runs in the cloud',
        'Its modules share one database, so data is entered once and every team sees it',
        'It has a report for every department',
        'It is sold by a large vendor'], a: 1,
        why: 'Integration on shared data is the core idea. Cloud or on-premises, big or small vendor: none of that makes it ERP.' },
      { q: 'Hoshi Cycle gets 1,200 orders a month; each is typed 3 more times at 2 minutes each. How many hours a month does re-keying cost?', o: ['40 hours', '72 hours', '120 hours', '360 hours'], a: 2,
        why: '1,200 × 3 × 2 = 7,200 minutes = 120 hours of work that adds no value, and creates chances for typos.' },
      { q: 'Sales reports ¥57,600,000 but Accounting booked ¥55,200,000. What is the most likely cause in a spreadsheet world?', o: [
        'Accounting uses a different currency',
        'Sales counts quotes as revenue',
        'Some orders never reached Accounting’s copy of the data',
        'The bank has not paid yet'], a: 2,
        why: 'With separate copies, hand-overs get lost (here 50 orders × ¥48,000 = ¥2,400,000). With one database both reports read the same invoices.' },
      { q: 'Which statement about ERP is <b>false</b>?', o: [
        'It can run in the cloud or on-premises',
        'It covers selling, buying, making, storing, paying and reporting',
        'It automatically fixes a badly designed business process',
        'Small companies use ERP too'], a: 2,
        why: 'ERP makes a process faster and more consistent; a broken process stays broken. That is why process design comes first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend runs a small furniture maker: sales in a CRM, stock in a spreadsheet, accounts in accounting software. List three symptoms you would look for that show they need an ERP, and one reason they might not need it yet.',
      hint: 'Think about re-typing, numbers that disagree, and questions nobody can answer quickly. Then think about size and cost.',
      solution: [
        '# Symptoms',
        '- Orders are re-typed from the CRM into the stock sheet',
        '- Stock in the sheet and stock on the shelf differ',
        '- Month-end takes days because sales and accounts disagree',
        '- Nobody can say "can we deliver 30 chairs by Friday?"',
        '',
        '# Maybe not yet',
        '- Very few orders a month and one person does everything:',
        '  a good accounting tool plus discipline may be enough for now'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'erp-modules': {
    quiz: [
      { q: 'Sakura orders 50 bikes, 30 are free in stock, and each bike needs 2 wheels. With 10 wheels in stock, how many wheels must Purchasing buy?', o: ['20', '30', '40', '100'], a: 1,
        why: 'Build 50 − 30 = 20 bikes → 20 × 2 = 40 wheels needed; 40 − 10 in stock = 30 to buy.' },
      { q: 'Which module holds the <b>bill of material</b>?', o: ['Sales', 'Finance', 'Production', 'HR'], a: 2,
        why: 'The BOM (parts list) belongs to Production; MRP uses it to turn demand into work orders and purchase needs.' },
      { q: 'Why do almost all modules post into <b>Finance</b>?', o: [
        'Because finance staff approve every document',
        'Because almost every business event changes the value of something: stock, payables, receivables, revenue',
        'Because Finance is the only module with a database',
        'Only for the yearly audit'], a: 1,
        why: 'Goods receipts, deliveries, invoices and payments all have a money effect, and ERP records it automatically at the moment of posting.' },
      { q: 'A trading company buys and resells goods but makes nothing. Which module is it most likely to <b>skip</b>?', o: ['Purchasing', 'Inventory', 'Finance', 'Production'], a: 3,
        why: 'With no manufacturing, there are no BOMs or work orders. Buying, stock and finance are still essential.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A restaurant chain with a central kitchen and 12 shops wants an ERP. Pick the modules for phase 1 and say why, and name one module that can wait.',
      hint: 'Follow the money and the food: buying ingredients, making meals, sending them to shops, paying staff and suppliers.',
      solution: [
        '# Phase 1',
        '- Purchasing: ingredients from many suppliers',
        '- Inventory: stock in the kitchen and in each shop',
        '- Production: recipes = BOMs, daily cooking = work orders',
        '- Finance: payables, shop sales, cost per meal',
        '',
        '# Can wait',
        '- Sales order management: walk-in customers pay at the till;',
        '  the till system sends daily totals to Finance'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'master-vs-transaction': {
    quiz: [
      { q: 'Which of these is <b>master data</b>?', o: ['Invoice INV-7781', 'A goods receipt on 3 June', 'Material M-200, City Bike C1', 'Payment from Sakura Bike Shop'], a: 2,
        why: 'A material record is long-lived and reused by many documents. Invoices, receipts and payments are dated events: transactions.' },
      { q: 'The price of M-200 is typed as ¥4,800 instead of ¥48,000. What is the loss on one order of 20 bikes?', o: ['¥43,200', '¥96,000', '¥864,000', '¥960,000'], a: 2,
        why: '20 × 48,000 = ¥960,000 should be billed; 20 × 4,800 = ¥96,000 is billed; the gap is ¥864,000, on every order until someone notices.' },
      { q: 'A posted invoice has the wrong quantity. What is the right way to correct it?', o: [
        'Edit the quantity on the posted invoice',
        'Delete it from the database',
        'Post a credit note or reversal, then a new correct invoice',
        'Change the material master'], a: 2,
        why: 'Posted documents stay as the audit trail; a correction is a new, visible document.' },
      { q: 'Why does a sales order store the <b>customer ID</b> rather than copying the full address?', o: [
        'To save paper',
        'So one change in the master is used by every new order, and data cannot drift',
        'Because addresses are secret',
        'IDs are required by tax law'], a: 1,
        why: 'Pointing to one master record keeps data consistent. (Posted documents still keep what was true when they were posted.)' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these into master data or transaction data, and say who should own each master: customer Kita Cycles, purchase order PO-3001, material "brake set", supplier Tanaka Parts, goods receipt GR-88, G/L account 5100 "cost of sales".',
      hint: 'Ask: is it a thing we deal with again and again, or an event with a date?',
      solution: [
        '# Master data (owner)',
        '- Customer Kita Cycles: sales / credit team',
        '- Material brake set: product or supply-chain data team',
        '- Supplier Tanaka Parts: purchasing, with finance for bank data',
        '- G/L account 5100: finance (chart of accounts)',
        '',
        '# Transactions',
        '- PO-3001, GR-88: dated events that point to the masters'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'one-database': {
    quiz: [
      { q: 'Hoshi ships 20 bikes with a standard cost of ¥30,000. What happens to the inventory value in Finance?', o: ['It rises by ¥600,000', 'It falls by ¥600,000', 'It falls by ¥960,000', 'Nothing until month-end'], a: 1,
        why: '20 × ¥30,000 = ¥600,000 leaves stock (and becomes cost of sales) at the moment the delivery is posted.' },
      { q: 'The finance part of a delivery posting fails because the period is closed. What does ERP do with the stock change?', o: [
        'Keeps it and fixes finance later',
        'Rolls it back: the whole posting is saved or nothing is',
        'Saves it in a separate queue',
        'Sends an e-mail and keeps both'], a: 1,
        why: 'A posting is one database transaction: all or nothing. That is why stock and the books never disagree about the same event.' },
      { q: 'A delivery is posted at 8:00 and the nightly batch to finance runs at 02:00. For how many hours do the systems disagree?', o: ['2', '6', '18', '24'], a: 2,
        why: 'From 8:00 to 24:00 is 16 hours, plus 2 more to 02:00: 18 hours of stale numbers.' },
      { q: 'What is the main <b>risk</b> of one tightly integrated database?', o: [
        'Data is entered twice',
        'Reports are always late',
        'A bad change or bad data spreads to every module at once',
        'Modules cannot talk to each other'], a: 2,
        why: 'Integration multiplies good and bad alike, so ERP needs change control, testing and data ownership.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A customer returns 5 bikes (standard cost ¥30,000, price ¥48,000) and the warehouse posts the return. List every view that should change at that moment, with the numbers.',
      hint: 'Run the delivery lesson backwards: stock, inventory value, cost of sales, the customer’s balance.',
      solution: [
        '# One posting: customer return of 5 bikes',
        '- Stock: on hand +5',
        '- Finance: inventory +¥150,000, cost of sales −¥150,000',
        '- Sales: a return order; a credit note of 5 × ¥48,000 = ¥240,000',
        '  reduces what the customer owes (receivable)',
        '- Planning: 5 more bikes free to promise (if they pass inspection)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
