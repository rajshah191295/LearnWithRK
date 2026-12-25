/* Accounting, Audit & Tax for System Builders track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. People, companies and figures are fictional examples; Japan facts are structural, as of December 2026.
 * General education, not accounting, tax or legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Journal entry', '仕訳 shiwake · one event as lines whose debits equal credits'],
        ['Debit / credit', '借方 karikata / 貸方 kashikata · left / right side of an account'],
        ['General ledger', '総勘定元帳 sōkanjō motochō · all lines grouped by account'],
        ['Trial balance', '試算表 shisanhyō · one balance per account; debits = credits'],
        ['Balance sheet / P&L', '貸借対照表 / 損益計算書 · position at a date / result for a period'],
        ['Chart of accounts', '勘定科目表 kanjō kamoku hyō · the list of accounts'],
        ['Accrual basis', '発生主義 hassei shugi · revenue when earned, cost when incurred'],
        ['Month-end close', '月次決算 getsuji kessan · cut-off, reconcile, adjust, review, lock'],
        ['Consumption tax', '消費税 shōhizei · 10% standard, 8% reduced'],
        ['Qualified invoice', '適格請求書 tekikaku seikyūsho · needed to deduct input tax since Oct 2023'],
        ['Internal control reporting', '内部統制報告制度 (J-SOX) · for listed companies'],
        ['Year-end adjustment', '年末調整 nenmatsu chōsei · employer settles employees\' annual income tax']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Days to close', 'Working days from month-end to locked numbers · about 3–5 is strong; 10+ needs work'],
        ['DSO', 'Receivables ÷ sales × days · lower is better; compare with your payment terms'],
        ['DPO', 'Payables ÷ purchases × days · close to agreed terms; not late, not early'],
        ['Adjustments after lock', 'Count of entries into closed periods · near zero'],
        ['Manual journal share', 'Manual entries ÷ all entries · low; most entries come from rules'],
        ['Reconciliations on time', 'Done by the deadline ÷ total · 100% for key accounts'],
        ['Auto-coding accuracy', 'Correct AI suggestions in a sample ÷ sample · above the agreed limit, re-tested monthly']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Source systems', 'Billing, purchasing, payroll, expenses, bank feeds · business events with detail'],
        ['Master data', 'Chart of accounts, tax codes, customers and suppliers (with registration numbers)'],
        ['Posting engine', 'Rules turn events into balanced lines · 自動仕訳'],
        ['General ledger', 'journal_entry + journal_line (signed amount, account, dimensions) · balances are sums'],
        ['Subledgers', 'AR and AP detail · totals equal GL control accounts 1200 / 2100'],
        ['Interfaces', 'Unique event id + count and amount control totals on every batch'],
        ['Reporting', 'Statements and tax extracts generated from the GL with checks; never re-keyed']
      ]
    },
    {
      h: 'Checks to build in',
      rows: [
        ['Every entry', 'Debits = credits (signed lines sum to 0); reject otherwise'],
        ['Every batch', 'Sent count and amount = received count and amount'],
        ['Every close', 'Bank and subledger reconciliations; flux review; period lock'],
        ['Every invoice', 'Required items; tax once per rate; registration number'],
        ['Every change', 'Ticket, test, approval, deploy (ITGC); roles without conflicting pairs'],
        ['Every fix', 'Reverse with a reference; never delete posted lines']
      ]
    },
    {
      h: 'Japan: tax and law (structure, as of December 2026)',
      rows: [
        ['Consumption tax rates', '10% standard (7.8% national + 2.2% local); 8% for food and drink to take away and subscribed newspapers'],
        ['Invoice system', 'Since 1 Oct 2023 · issuer number T + 13 digits · tax rounded once per rate per invoice'],
        ['Unregistered suppliers', 'Input tax deductible 80% to Sep 2026, 50% to Sep 2029, then 0%'],
        ['Electronic Bookkeeping Act', 'Since Jan 2024 electronic transaction data stays electronic; unaltered and searchable by date, amount, partner'],
        ['J-SOX', 'Financial Instruments and Exchange Act · management assesses, auditor audits the report'],
        ['Calendar (March year-end)', 'Tax returns within 2 months · securities report within 3 · withholding by the 10th · year-end adjustment in December']
      ]
    }
  ],
  project: {
    title: 'A mini ledger with a month-end close check',
    intro: 'Build a tiny double-entry ledger for Kumo Labs (fictional) in any language or a spreadsheet. It should post balanced entries, produce a trial balance and statements, compute consumption tax the qualified-invoice way, and run the close checks from this track.',
    steps: [
      '<b>Model the data.</b> Tables or lists for accounts (code, name, type), journal entries (id, date, memo, source id) and lines (entry id, account, signed amount in yen, office).',
      '<b>Post with a rule.</b> Write post(entry) that rejects an entry whose lines do not sum to 0, uses an unknown account, falls in a locked period, or repeats a source id.',
      '<b>Load a month.</b> Post at least ten events: owner investment, invoices, a customer payment, rent, hosting accrual, a prepaid insurance, depreciation and a supplier bill with input tax.',
      '<b>Report.</b> Generate the trial balance, P&amp;L and balance sheet from the lines, and check: debits = credits, and assets = liabilities + equity (with profit).',
      '<b>Tax the invoice way.</b> Write invoice_tax(lines) that groups lines by rate (8% / 10%), rounds once per rate, and shows the difference from per-line rounding on a sample invoice.',
      '<b>Close the month.</b> Reconcile a sample bank statement with your cash account (list each reconciling item), then lock the period and prove a back-dated posting is rejected.'
    ],
    starter: 'A repository or spreadsheet with: the data model, post(), the sample month, the three reports, invoice_tax(), a bank reconciliation table, and a README listing the checks and how to run them.',
    done: [
      'An unbalanced entry, an unknown account, a repeated source id and a posting into a locked month are all rejected with a clear message.',
      'The trial balance, P&L and balance sheet are generated from lines, and all three checks pass.',
      'invoice_tax() rounds once per rate and the README shows one invoice where per-line rounding differs.',
      'The bank reconciliation explains every yen of difference, and book-side items have entries.'
    ],
    stretch: [
      'Add dimensions (office, project) and a report of expenses by office.',
      'Add an accrual schedule generator that spreads a contract over months and puts the rounding remainder in the last month.',
      'Add an import with count and amount control totals and a safe rerun (skip known source ids).',
      'Produce a simple consumption tax summary by tax code: output, qualified input, unregistered input at 50%.'
    ]
  }
};
