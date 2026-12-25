/* Accounting, Audit & Tax for System Builders track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Kumo Labs K.K., Aoba Clinic). People, companies and figures are fictional examples.
 * General education, not accounting or tax advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'double-entry-data': {
    quiz: [
      { q: 'Kumo Labs buys a ¥300,000 server, paying ¥100,000 now and owing the rest. Which entry is right?',
        o: ['Debit Equipment 300,000 · Credit Cash 300,000', 'Debit Equipment 300,000 · Credit Cash 100,000 · Credit Accounts payable 200,000', 'Debit Cash 100,000 · Debit Payable 200,000 · Credit Equipment 300,000', 'Debit Equipment 100,000 · Credit Cash 100,000'], a: 1,
        why: 'The asset grows by the full 300,000 (debit). Two things pay for it: cash falls by 100,000 and a 200,000 debt appears (both credits). Debits 300,000 = credits 300,000.' },
      { q: 'Which account type increases on the credit side?',
        o: ['Assets', 'Expenses', 'Revenue', 'Prepaid expenses'], a: 2,
        why: 'Liabilities, equity and revenue increase on the credit side. Assets and expenses (prepaid expenses are an asset) increase on the debit side.' },
      { q: 'Lines are stored as signed amounts (debit +, credit −). Which SQL finds broken entries?',
        o: ['SELECT entry_id FROM journal_line GROUP BY entry_id HAVING SUM(amount) <> 0', 'SELECT * FROM journal_line WHERE amount < 0', 'SELECT entry_id FROM journal_entry WHERE memo IS NULL', 'SELECT SUM(amount) FROM journal_line'], a: 0,
        why: 'A balanced entry sums to zero. Grouping by entry and keeping sums that are not zero lists exactly the unbalanced ones. A grand total of zero can hide two errors that cancel out.' },
      { q: 'An entry debits rent 200,000 and credits cash 20,000. What should the posting service do?',
        o: ['Save it and flag it for month-end', 'Add a 180,000 line to a suspense account automatically', 'Post the smaller amount on both sides', 'Reject it: debits and credits differ by 180,000'], a: 3,
        why: 'An unbalanced entry must never reach the ledger. Auto-plugging a suspense line hides the typo; rejecting it shows the user the 180,000 difference at once.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design the two tables for journal entries in a small accounting app, and write the rule that keeps them balanced. Say where the rule is enforced.',
      hint: 'One table per event, one per account line. Think about the type you use for money and what "balanced" means with signed amounts.',
      solution: 'journal_entry (id, entry_date, memo, source, source_id, created_by, created_at) and journal_line (id, entry_id, account_code, amount BIGINT in yen, debit +, credit −, plus dimensions such as office or project). Rule: for each entry, SUM(amount) = 0 and at least two lines. Enforce it in the posting service inside one transaction (validate, then insert header and lines together), and add a database check or nightly query that lists any entry whose lines do not sum to zero. Never store balances by hand: compute them from lines.',
      lang: 'notes'
    }
  },
  'journal-to-statements': {
    quiz: [
      { q: 'What is the difference between the journal and the general ledger?',
        o: ['The journal lists entries by date; the ledger groups the same lines by account', 'The journal holds estimates; the ledger holds actual amounts', 'The ledger is only for cash; the journal is for everything else', 'There is none: they are two names for one report'], a: 0,
        why: 'Same facts, two orders. The journal answers "what happened on 12 April?"; the ledger answers "what happened to cash this month?".' },
      { q: 'The trial balance balances. What does that prove?',
        o: ['Every entry used the right account', 'No transaction is missing', 'Total debits equal total credits', 'The financial statements are correct'], a: 2,
        why: 'It proves arithmetic only. A cost posted to the wrong account, or a bill never recorded, still leaves debits equal to credits.' },
      { q: 'Kumo Labs earns revenue of 1,100,000 in April with expenses of 300,000. Where does the 800,000 profit appear on the 30 April balance sheet?',
        o: ['As a current asset', 'In equity, next to capital', 'As a liability to the tax office', 'It does not appear: profit is only on the P&L'], a: 1,
        why: 'Profit belongs to the owners, so it joins equity. Without it, assets would not equal liabilities plus equity.' },
      { q: 'Your balance sheet does not balance but the trial balance does. What is the most likely cause?',
        o: ['An unbalanced journal entry', 'A rounding error in the bank feed', 'The trial balance is out of date', 'An account is missing from, or mapped twice in, the statement mapping'], a: 3,
        why: 'If the trial balance balances, the entries are fine. The break is in mapping accounts to lines, or in not carrying current profit into equity.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A manager wants a monthly P&amp;L in a spreadsheet, built by copying numbers from the accounting screens. Propose a better way in 3–4 sentences.',
      hint: 'Think about where the numbers come from, how they are grouped, and what checks should run.',
      solution: 'Build the report from the ledger, not by copying: sum journal lines by account for the month (the trial balance), then map accounts to P&amp;L lines with a mapping table. Run the checks automatically: journal debits = credits, trial balance debits = credits, and the balance sheet balances with profit in equity. Publish only when all checks pass. The spreadsheet can still be the output format, but it is generated, so it always ties back to the ledger.',
      lang: 'notes'
    }
  },
  'chart-of-accounts': {
    quiz: [
      { q: 'Sales wants revenue by product for 30 products. What is the better design?',
        o: ['One revenue account per product (30 accounts)', 'One revenue account and a product dimension on each line', 'A separate ledger per product', 'Put the product name in the memo and search it'], a: 1,
        why: 'A dimension keeps the chart small and stable. Revenue by product becomes a GROUP BY. Memo text cannot be grouped reliably.' },
      { q: 'With 40 expense accounts and 4 offices, how many master items do you maintain with an office dimension instead of one account per office?',
        o: ['44', '160', '40', '4'], a: 0,
        why: '40 accounts + 4 office values = 44. One account per office would need 40 × 4 = 160 accounts, plus their mappings and budgets.' },
      { q: 'A cash account shows a credit balance. What does that usually suggest?',
        o: ['The company is very profitable', 'Normal: cash is a credit account', 'An error or missing entry, worth an alert', 'The account is a header account'], a: 2,
        why: 'Cash is an asset with a normal debit balance. Below zero usually means a missing receipt, a wrong account or an overdraft that belongs elsewhere.' },
      { q: 'Code 5250 meant "Software licences" last year. Travel now needs an account. What should you do?',
        o: ['Rename 5250 to Travel', 'Use 5250 for both and split them in reports', 'Delete 5250 and its history', 'Keep 5250 for software (or end-date it) and open a new code for travel'], a: 3,
        why: 'Codes are forever. Reusing one makes every year-on-year report compare two different costs. Retire with an end date; open a new code for a new meaning.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Labs opens offices in Sapporo and Sendai and plans to track spend by project. List the changes to the chart of accounts and the journal line model.',
      hint: 'What changes in the account list, and what changes in the fields on each line?',
      solution: 'No new accounts are needed. Add "Sapporo" and "Sendai" as values of the office dimension, and add a project dimension (or new project values) to journal lines. Make office required on expense accounts and project optional or required where it matters. Update reports to group by account and office or project. The chart stays the same; codes, mappings and history are untouched.',
      lang: 'notes'
    }
  },
  'accruals': {
    quiz: [
      { q: 'Aoba Clinic pays ¥1,200,000 on 1 April for 12 months of support. What is Kumo Labs\' April revenue on an accrual basis?',
        o: ['¥1,200,000', '¥0', '¥100,000', '¥600,000'], a: 2,
        why: '1,200,000 ÷ 12 = 100,000 a month is earned in April. The other 1,100,000 sits in deferred revenue, a liability, until it is earned.' },
      { q: 'April hosting worth about ¥120,000 was used, but the bill arrives in May. What is booked on 30 April?',
        o: ['Nothing until the bill arrives', 'Debit hosting expense, credit accrued expenses 120,000', 'Debit prepaid expenses, credit cash 120,000', 'Debit cash, credit hosting expense 120,000'], a: 1,
        why: 'The cost belongs to April, when the service was used. With no bill yet, it is an accrued expense (a liability), using a sound estimate.' },
      { q: 'Insurance of ¥240,000 is paid in April for one year. What is the balance of prepaid expenses at the end of April?',
        o: ['¥220,000', '¥240,000', '¥20,000', '¥0'], a: 0,
        why: 'One month (240,000 ÷ 12 = 20,000) is used up and expensed. 220,000 of future cover remains as an asset.' },
      { q: 'Which case is "value before cash" that creates a liability?',
        o: ['Deferred revenue', 'Prepaid expense', 'Accrued revenue', 'Accrued expense'], a: 3,
        why: 'An accrued expense: the service was used first and will be paid later, so the company owes money. Accrued revenue is value before cash too, but it is an asset.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Labs signs a ¥1,000,000 contract for 3 months of work starting 1 May, paid up front. Design the schedule and list the entries, including how to handle the remainder.',
      hint: '1,000,000 ÷ 3 is not a whole number of yen. Where does the leftover yen go?',
      solution: 'On receipt: debit cash 1,000,000, credit deferred revenue 1,000,000. Schedule: May 333,333, June 333,333, July 333,334 (the remainder goes to the last month), total 1,000,000, checked in code. At each month-end: debit deferred revenue, credit revenue for that month\'s amount. Deferred revenue is 0 after July. If the contract changes, change the schedule and let the job post the new amounts; never hand-edit past months.',
      lang: 'notes'
    }
  }
});
