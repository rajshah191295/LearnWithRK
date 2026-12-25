/* Accounting, Audit & Tax for System Builders track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (Kumo Labs K.K., Hikari Supply). People, companies and figures are fictional examples.
 * General education, not accounting or tax advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'order-to-cash': {
    quiz: [
      { q: 'At which step of order-to-cash is the first journal entry usually made?',
        o: ['When the sales order is saved', 'When the customer signs the quote', 'When the work is delivered and invoiced', 'When the cash is applied'], a: 2,
        why: 'An order is only a promise. Revenue and a receivable are recorded when value is delivered and invoiced; the cash step then clears the receivable.' },
      { q: 'Receivables are ¥1,200,000 and monthly sales are ¥1,800,000 (30 days). What is DSO?',
        o: ['15 days', '20 days', '45 days', '1.5 days'], a: 1,
        why: 'DSO = 1,200,000 ÷ 1,800,000 × 30 = 20 days. 45 would be sales ÷ receivables × 30, the ratio the wrong way round.' },
      { q: 'PO says 10 monitors, the goods receipt says 10, the invoice says 12. What happens?',
        o: ['The invoice is paid and the 2 extra are written off', 'The PO is changed to 12', 'The receipt is changed to 12', 'The invoice is blocked until it matches'], a: 3,
        why: 'The three-way match fails on quantity, so the invoice is held. Changing the PO or receipt to fit the invoice defeats the control.' },
      { q: 'The AR subledger totals ¥1,200,000 but GL account 1200 shows ¥1,288,000. What is a likely cause?',
        o: ['A manual journal posted straight to the control account', 'DSO is too high', 'The aging buckets are wrong', 'Revenue was recognised too late'], a: 0,
        why: 'Control accounts should only be fed by the subledger. A direct manual posting makes the GL differ from the detail. Block direct posting to control accounts.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Finance says cash application takes two days each month because many customers pay without an invoice number. Suggest three changes.',
      hint: 'Think about what the customer sees, what the bank sends, and what the system can match on.',
      solution: '1) Put a clear payment reference (invoice number or a customer-specific code) on every invoice and ask customers to quote it. 2) Give large customers virtual account numbers so each payment identifies the payer. 3) Add matching rules: exact amount + payer name (katakana) + open invoice, then amount combinations; send only the rest to a person, and age unapplied cash so it is never forgotten.',
      lang: 'notes'
    }
  },
  'accounting-systems-map': {
    quiz: [
      { q: 'What does the posting engine do?',
        o: ['Turns business events into balanced journal lines by rule', 'Stores the chart of accounts', 'Prints the financial statements', 'Pays suppliers'], a: 0,
        why: 'It is the bridge between source systems and the GL: an "invoice issued" event becomes debit receivable, credit revenue, with dimensions.' },
      { q: 'Billing sent 128 invoices worth ¥18,400,000; the GL received 127 worth ¥18,250,000. What is the best next step?',
        o: ['Post a ¥150,000 adjustment to suspense', 'Wait for the month-end reconciliation', 'Resend the missing event by its id; the GL skips ids it already has', 'Rerun the whole batch'], a: 2,
        why: 'The control total shows exactly one event is missing. Resending by unique id fixes it without risking duplicates; a full rerun without ids could post 127 twice.' },
      { q: 'Where should customer-level detail of receivables live?',
        o: ['In one GL account per customer', 'In the source system or AR subledger, with the GL holding the total', 'In the reporting spreadsheet', 'In the master data system only'], a: 1,
        why: 'Sources keep detail; the GL keeps totals in control accounts. A drill-down id links them.' },
      { q: 'Why should reports read from the GL instead of re-keying numbers?',
        o: ['Re-keying is slower but more accurate', 'Auditors forbid spreadsheets', 'The GL cannot export data', 'So every report ties back to the book of record'], a: 3,
        why: 'Re-keyed numbers drift from the ledger and nobody can prove which is right. Generated reports always agree with the GL.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are designing the interface from a new expense app to the GL. List the fields each event must carry and the checks the interface must run.',
      hint: 'Think about identity, amounts, accounts, tax and what proves completeness.',
      solution: 'Each event: unique event id, event type, date, employee, amount, currency, expense category (mapped to an account by rule), tax code, office or project, and a link to the receipt file. Checks: every event maps to an active account and tax code; the generated lines balance; each batch carries a count and amount control total compared on both sides; event ids are unique so resends are skipped; failures alert someone the same day.',
      lang: 'notes'
    }
  },
  'month-end-close': {
    quiz: [
      { q: 'Work for a customer was delivered on 31 May and invoiced on 2 June. Which month gets the revenue?',
        o: ['June, the invoice date', 'May, when the work was delivered', 'Split between May and June', 'Whichever month closes later'], a: 1,
        why: 'Cut-off follows the event date. The work happened in May, so May gets the revenue (an accrued receivable until invoiced).' },
      { q: 'The bank shows ¥2,350,000. A deposit of ¥300,000 is in transit and a ¥120,000 payment has not cleared. What is the adjusted bank balance?',
        o: ['¥2,170,000', '¥2,770,000', '¥2,530,000', '¥2,350,000'], a: 2,
        why: '2,350,000 + 300,000 − 120,000 = 2,530,000. That must equal the book balance after its own adjustments.' },
      { q: 'Which reconciling item needs a journal entry in the books?',
        o: ['A bank charge not yet recorded in the GL', 'A deposit in transit', 'A payment not yet cleared by the bank', 'All of them'], a: 0,
        why: 'Only book-side items create entries. Timing items on the bank side clear themselves when the bank processes them.' },
      { q: 'What does locking a period in the system achieve?',
        o: ['It speeds up reports', 'It deletes draft entries', 'It sends reports to the tax office', 'It stops later postings from changing numbers already reported'], a: 3,
        why: 'After the lock, postings dated in that month are rejected; corrections go into the next open period with a reference.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client closes in 9 working days. Propose a plan to reach 5, with two KPIs to track progress.',
      hint: 'What can move before month-end, what can be automated, and what must stay a human review?',
      solution: 'Map the current tasks and dependencies. Move work into the month: daily bank and subledger reconciliations, accrual schedules prepared in advance. Automate subledger postings, depreciation and control-total checks. Set flux thresholds so reviewers only explain big changes. Lock periods in the system on the target day. KPIs: days to close and number of adjustments after lock (quality); optionally the share of manual journal entries.',
      lang: 'notes'
    }
  }
});
