/* ERP Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (Hoshi Cycle Co. is fictional). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'order-to-cash': {
    quiz: [
      { q: 'Sakura’s credit limit is ¥5,000,000 and it already owes ¥4,700,000. A new order is worth ¥480,000. What happens?', o: [
        'The order is rejected and deleted',
        'The order is saved but credit-blocked until credit control releases it',
        'The order ships and the invoice is held',
        'Nothing: credit is only checked at payment'], a: 1,
        why: '4,700,000 + 480,000 = 5,180,000 is over the limit. The order exists, but no delivery can be created until someone with credit authority decides.' },
      { q: 'Which O2C document makes the customer <b>owe</b> us money?', o: ['Quote', 'Sales order', 'Delivery', 'Invoice'], a: 3,
        why: 'The invoice posts the receivable and the revenue. A quote and an order are promises; the delivery moves stock.' },
      { q: 'Receivables are ¥67,200,000 and monthly revenue is ¥57,600,000. What is DSO (30-day month)?', o: ['30 days', '35 days', '86 days', '1.17 days'], a: 1,
        why: '67.2 ÷ 57.6 × 30 = 35 days. With 30-day terms, some customers are paying late.' },
      { q: 'What does <b>clearing</b> an invoice mean?', o: [
        'Deleting it after payment',
        'Matching a payment to the open invoice so both are closed',
        'Approving it for sending',
        'Removing tax from it'], a: 1,
        why: 'Clearing links the payment to the open item; the receivable drops to zero and both documents stay for the audit trail.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Finance says revenue is ¥3,000,000 lower than the warehouse’s shipments suggest. Using the O2C document flow, describe how you would find the cause.',
      hint: 'Look for chains that stop half-way.',
      solution: [
        '# Find broken chains',
        '- List deliveries with goods issue posted but no invoice',
        '  ("delivered, not billed")',
        '- Check billing blocks on those orders (price missing? credit?)',
        '- Check invoices created but not released to accounting',
        '# Fix',
        '- Bill them, remove the cause (price master, block reason)',
        '- Add a daily "delivered not billed" report'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'procure-to-pay': {
    quiz: [
      { q: 'PO: 30 wheels at ¥4,000. Goods receipt: 30. Invoice: 30 at ¥4,400. With a 2% tolerance, what happens?', o: [
        'The invoice is paid; the difference is small',
        'The invoice is blocked: the price is 10% over',
        'The goods receipt is reversed',
        'The PO is changed automatically to ¥4,400'], a: 1,
        why: '(4,400 − 4,000) ÷ 4,000 = 10%, far over 2%. The invoice is blocked for payment until the buyer resolves it.' },
      { q: 'What are the three documents in a <b>three-way match</b>?', o: [
        'Requisition, PO, payment',
        'Quote, order, invoice',
        'Purchase order, goods receipt, supplier invoice',
        'Contract, invoice, bank statement'], a: 2,
        why: 'What we ordered (PO), what arrived (goods receipt) and what we are asked to pay (invoice) must agree.' },
      { q: 'Which pair of duties should <b>not</b> be done by the same person?', o: [
        'Raising a requisition and receiving goods',
        'Creating supplier bank details and running payments',
        'Posting a goods receipt and counting stock',
        'Reading a report and exporting it'], a: 1,
        why: 'Whoever can add or change supplier bank details and also pay could send money to themselves. This is classic segregation of duties.' },
      { q: 'At goods receipt, what does Finance already know?', o: [
        'Nothing until the invoice arrives',
        'That stock rose and we owe for goods received (via GR/IR)',
        'That the supplier has been paid',
        'Only the PO value'], a: 1,
        why: 'The receipt posts inventory and a GR/IR liability; the invoice later turns it into a payable.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A supplier e-mails: "Our bank has changed, please pay future invoices to this new account." You work in accounts payable. Write the steps you would take.',
      hint: 'This is a well-known fraud pattern. How do you check the request really comes from the supplier?',
      solution: [
        '# Treat as possible fraud',
        '- Do not reply to that e-mail or use numbers in it',
        '- Call the supplier on the number in the master record',
        '- Ask for a signed letter or bank confirmation',
        '- A second person approves the master change (four eyes)',
        '- Watch the first payment to the new account'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'inventory-valuation': {
    quiz: [
      { q: 'Opening 10 @ ¥4,000, receipt 30 @ ¥4,400. Under FIFO, what do the first 25 wheels issued cost?', o: ['¥100,000', '¥106,000', '¥107,500', '¥110,000'], a: 1,
        why: 'Oldest first: 10 × 4,000 + 15 × 4,400 = 40,000 + 66,000 = ¥106,000.' },
      { q: 'Same data with moving average: what is the average price after the receipt?', o: ['¥4,000', '¥4,200', '¥4,300', '¥4,400'], a: 2,
        why: '(10 × 4,000 + 30 × 4,400) ÷ 40 = 172,000 ÷ 40 = ¥4,300.' },
      { q: 'Under standard cost (¥4,000), 30 wheels are bought at ¥4,400. Where does the ¥12,000 difference go?', o: [
        'Into the stock value',
        'Into a purchase price variance account in profit and loss',
        'Nowhere; it is ignored',
        'To the supplier as a credit'], a: 1,
        why: 'Stock stays at standard; the difference is booked as a price variance, which shows buying performance.' },
      { q: 'Why do all three methods end with the same ¥265,000 in total?', o: [
        'Because rounding hides the differences',
        'Because every yen paid goes either to cost of sales, closing stock or a variance',
        'Because the auditor adjusts them',
        'They do not; FIFO is always higher'], a: 1,
        why: 'Valuation only splits the cost between this month’s profit and stock (or variance). It cannot create or lose money.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Opening 20 bolts @ ¥100, receipt 20 @ ¥130, then an issue of 30. Work out cost of sales and closing stock with FIFO and with moving average.',
      hint: 'FIFO: oldest 20 first, then 10 from the next layer. Average: one price for all 40.',
      solution: [
        '# FIFO',
        '- Issue: 20 × 100 + 10 × 130 = 3,300',
        '- Closing: 10 × 130 = 1,300  (total 4,600)',
        '# Moving average',
        '- Average: (2,000 + 2,600) ÷ 40 = 115',
        '- Issue: 30 × 115 = 3,450; closing: 10 × 115 = 1,150'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'record-to-report': {
    quiz: [
      { q: 'Which journal does a <b>goods issue</b> for a customer delivery create?', o: [
        'Dr Receivables, Cr Revenue',
        'Dr Cost of sales, Cr Inventory',
        'Dr Inventory, Cr GR/IR',
        'Dr Bank, Cr Receivables'], a: 1,
        why: 'Stock leaves, so inventory goes down (credit) and its cost becomes cost of sales (debit). Revenue comes later, at billing.' },
      { q: 'What does a balance on the <b>GR/IR</b> account usually mean?', o: [
        'Goods received but not yet invoiced (or invoiced but not received)',
        'Cash in the bank',
        'Revenue not yet earned',
        'A rounding difference'], a: 0,
        why: 'GR/IR bridges receipt and invoice. Old balances point to missing invoices or wrong receipts and need clearing.' },
      { q: 'Revenue ¥480,000 and cost of sales ¥300,000. What is the gross profit?', o: ['¥120,000', '¥180,000', '¥300,000', '¥780,000'], a: 1,
        why: '480,000 − 300,000 = ¥180,000, the same amount by which equity grew on the balance sheet.' },
      { q: 'Who chooses the G/L accounts when a warehouse worker posts a goods receipt?', o: [
        'The warehouse worker, from a list',
        'The accountant, the next day',
        'Account determination rules set up in configuration',
        'The supplier'], a: 2,
        why: 'Rules map the event and item type to accounts, so users post business documents and the books stay consistent.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the journal entries for: (1) buy a ¥200,000 machine on credit, (2) pay the supplier, (3) a customer returns goods: credit note ¥48,000, and the bike (cost ¥30,000) goes back into stock.',
      hint: 'Every entry balances. Returns run the sales entries backwards.',
      solution: [
        '# Journals',
        '1. Dr Fixed assets 200,000 · Cr Payables 200,000',
        '2. Dr Payables 200,000 · Cr Bank 200,000',
        '3a. Dr Revenue (or Returns) 48,000 · Cr Receivables 48,000',
        '3b. Dr Inventory 30,000 · Cr Cost of sales 30,000'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
