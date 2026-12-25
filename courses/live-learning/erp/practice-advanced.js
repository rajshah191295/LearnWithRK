/* ERP Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons (all companies and figures are fictional). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'erp-integrations': {
    quiz: [
      { q: 'The web shop times out and re-sends order WEB-88123. What should the ERP do?', o: [
        'Create a second order; the customer can cancel one',
        'Reject both orders',
        'Recognise the external reference and return the existing order',
        'Hold both until month-end'], a: 2,
        why: 'Idempotency: the same message (same unique reference) must have the same effect as once. No duplicate order, no double shipment.' },
      { q: 'With 6 systems linked point-to-point, how many interfaces may you need at most?', o: ['6', '12', '15', '36'], a: 2,
        why: 'n × (n − 1) ÷ 2 = 6 × 5 ÷ 2 = 15. Through a hub each system connects once: 6.' },
      { q: 'One line in a 120-order EDI file has an unknown item code. What is the best behaviour?', o: [
        'Reject the whole file',
        'Skip the line silently',
        'Post the 119 good orders and put the bad one in an error queue with an alert',
        'Replace the item with a default material'], a: 2,
        why: 'Good orders flow, the bad one is visible and owned, and after a mapping fix it is re-processed.' },
      { q: 'Kita Mart orders 2 cases (CS); one case holds 12 pieces. What must the mapping send to the ERP if it sells in pieces?', o: ['2 pieces', '12 pieces', '24 pieces', '2 cases, unchanged'], a: 2,
        why: '2 × 12 = 24 pieces. Unit-of-measure mapping errors are a classic cause of wrong deliveries and invoices.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A carrier wants to send delivery status updates ("picked up", "delivered") to your ERP. Write a short integration spec: format, trigger, IDs, error handling and monitoring.',
      hint: 'Use the five rules from the lesson.',
      solution: [
        '# Delivery status interface',
        '- Format: REST API, JSON {deliveryId, status, time, eventId}',
        '- Trigger: carrier calls on each status change (real time)',
        '- IDs: our delivery number; eventId is unique → idempotent',
        '- Errors: unknown delivery → error queue + alert to logistics',
        '- Monitor: updates per day; deliveries with no update after 48 h'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'fit-to-standard': {
    quiz: [
      { q: 'Setting a 15% discount approval limit using the ERP’s own settings is…', o: ['a core modification', 'configuration', 'an extension', 'data migration'], a: 1,
        why: 'It uses vendor-provided settings, with no code. Configuration survives upgrades.' },
      { q: 'In what order should a team try to close a gap?', o: [
        'Modify, extend, configure, adopt',
        'Configure, modify, adopt, extend',
        'Adopt the standard, configure, extend outside the core, modify last',
        'Extend first, because it is flexible'], a: 2,
        why: 'Each step down the ladder adds cost and upgrade risk. Modify only with a strong business case.' },
      { q: 'The old system had 400 modifications at about 1.5 person-days of retest each. What is the retest effort per upgrade?', o: ['150', '400', '600', '1,500'], a: 2,
        why: '400 × 1.5 = 600 person-days, every upgrade. The clean design (4 × 1.5 + 12 × 0.5) needs about 12.' },
      { q: 'What is different about a <b>Fit to Standard</b> workshop?', o: [
        'Users write all requirements on a blank sheet first',
        'Users see the standard process running first, then raise real gaps',
        'Only IT attends',
        'It happens after go-live'], a: 1,
        why: 'Starting from a working standard keeps requests to genuine gaps instead of re-creating the old system.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these requests into adopt / configure / extend / modify, with one reason each: (a) a new payment term "Net 45", (b) the old invoice layout "because customers are used to it", (c) a dealer portal where bike shops check order status, (d) change how the standard tax calculation rounds.',
      hint: 'Ask: is there a setting? can it live outside the core? is it a real must?',
      solution: [
        '# Answers',
        '(a) Configure: payment terms are settings',
        '(b) Adopt (or configure the standard form): habit, not a need',
        '(c) Extend: a separate portal using ERP APIs',
        '(d) Avoid modifying: check the legal need and the standard',
        '    rounding options first; modify only with a business case'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'data-migration': {
    quiz: [
      { q: 'The legacy system has 5,200 customers; 340 are duplicates and 1,260 inactive. How many should be migrated?', o: ['3,600', '3,940', '4,860', '5,200'], a: 0,
        why: '5,200 − 340 − 1,260 = 3,600. Migrating less is the cheapest data quality there is.' },
      { q: 'Which is usually <b>not</b> migrated into the new ERP?', o: ['Open customer invoices', 'Supplier master data', 'Closed orders from ten years ago', 'Ledger balances'], a: 2,
        why: 'Closed history stays in an archive or a read-only legacy system. Masters, open items and balances are needed to run.' },
      { q: 'Why load customers before open invoices?', o: [
        'Customers are smaller files',
        'An open invoice refers to its customer, which must already exist',
        'Auditors require alphabetical order',
        'It does not matter'], a: 1,
        why: 'Transactions point to masters. The load order is masters → open items → balances.' },
      { q: 'Mock 2 loaded 1,447 of 1,450 open items. What should the team do?', o: [
        'Accept it: 99.8% is good enough',
        'Type the 3 items by hand on go-live day',
        'Find the root cause (here: blocked customers skipped), fix the rule, and prove it in the next mock',
        'Delete the 3 items in the legacy system'], a: 2,
        why: 'Every difference is explained and fixed at its cause; the next mock must reconcile to zero in count and value.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You must migrate 12,000 materials. Write a one-page plan: what to cleanse, the key mappings, the load order and how you will reconcile.',
      hint: 'Think of duplicates, units of measure, inactive items and stock values.',
      solution: [
        '# Material migration plan',
        '- Cleanse: duplicates, items with no movement for 3 years,',
        '  missing units or weights',
        '- Map: old number → new, unit codes, material groups, valuation',
        '- Load: materials → prices → stock (qty + value) by location',
        '- Reconcile: counts per group; stock qty and value per plant',
        '- Rehearse in 3 mocks; owners sign off'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'period-end-close': {
    quiz: [
      { q: 'A machine cost ¥36,000,000 and is depreciated straight-line over 120 months. What is the monthly depreciation?', o: ['¥30,000', '¥300,000', '¥360,000', '¥3,000,000'], a: 1,
        why: '36,000,000 ÷ 120 = ¥300,000 a month, posted by the depreciation run.' },
      { q: 'A payable of USD 50,000 was booked at 145 yen; the month-end rate is 150. What is the revaluation result?', o: ['Gain ¥250,000', 'Loss ¥250,000', 'Loss ¥50,000', 'No effect until paid'], a: 1,
        why: '50,000 × 150 = ¥7,500,000 vs ¥7,250,000 booked: we owe ¥250,000 more in yen, an unrealised loss.' },
      { q: 'Goods leave the warehouse on 31 March but the delivery is posted on 1 April. What is the problem?', o: [
        'None, as long as the invoice is right',
        'A cut-off error: revenue and cost fall in the wrong period',
        'The customer will pay late',
        'Stock will be double-counted forever'], a: 1,
        why: 'Each event belongs to the period it happened in. Cut-off controls make sure the last day’s shipments are posted that day.' },
      { q: 'The AR sub-ledger shows ¥48,600,000 but the control account shows ¥48,630,000. What is a likely cause?', o: [
        'A customer paid early',
        'A manual journal was posted directly to the control account',
        'The exchange rate changed',
        'Depreciation was posted twice'], a: 1,
        why: 'Control accounts should only be fed by the sub-ledger. A direct manual posting creates exactly this kind of difference.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your company takes 9 working days to close. Propose five changes that could bring it to 5, and say which day each one saves.',
      hint: 'Move work before month-end, automate, and remove manual journals.',
      solution: [
        '# From 9 to 5 days',
        '- Daily bank and AR/AP reconciliation (saves the D+2/D+3 crunch)',
        '- Automatic GR/IR and intercompany matching',
        '- Accrual and revaluation jobs scheduled for D+1 morning',
        '- Block direct posting to control accounts',
        '- One close checklist with owners and times, reviewed daily'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
