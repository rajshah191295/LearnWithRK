/* Accounting, Audit & Tax for System Builders track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons (Hoshino Trading, Minato Logistics). Japan facts as of December 2026.
 * People, companies and figures are fictional examples. General education, not accounting, tax or legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'invoice-readiness-case': {
    quiz: [
      { q: 'Replaying one month of 18,000 invoices, 540 differ by one or two yen. What share is that?',
        o: ['0.3%', '5.4%', '30%', '3%'], a: 3,
        why: '540 ÷ 18,000 = 3%. Replaying real data shows the size of the change before customers see it.' },
      { q: 'Why did the postponed gap G5 (rebates and returns) come back during hypercare?',
        o: ['A customer rejected a rebate credit note that was not a qualified return invoice', 'The tax office audited the client', 'The rounding fix broke it', 'The supplier check found errors'], a: 0,
        why: 'Returns, discounts and rebates need qualified return invoices. Rare in count, large in value: a big customer noticed at once.' },
      { q: 'Hoshino buys ¥33,000,000 a year (tax included) from unregistered suppliers. From October 2026, how much tax does it lose each year?',
        o: ['¥600,000', '¥1,500,000', '¥3,000,000', '¥3,300,000'], a: 1,
        why: 'Tax inside 33,000,000 is 3,000,000 (1/11). With 50% deductible, 1,500,000 is lost. Until September 2026 only 20% (600,000) was lost.' },
      { q: 'What is the best way to keep supplier registration data correct?',
        o: ['Check once at go-live', 'Ask suppliers to email any change', 'Re-check against the public register on a schedule', 'Only check suppliers above ¥1 million a year'], a: 2,
        why: 'Registrations can start or end and names change. A recurring check (the register offers downloads and an API) keeps the master true.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have three weeks left before a legal go-live and one requirement (qualified return invoices) is not built. Write the options you would give the client.',
      hint: 'Is there a minimal compliant version? Who owns the risk if it is postponed?',
      solution: 'Option 1: build it now and move two non-legal features to phase 2. Option 2: a minimal compliant version: a manual return-invoice template with the required items, issued by finance until the automated version is ready. Option 3: postpone, only with the volume and value of returns and rebates measured, big customers informed, and a named risk owner in the minutes. Recommend option 1 or 2: the law is fixed, and large customers will reject non-compliant documents.',
      lang: 'notes'
    }
  },
  'year-end-duplicate-incident': {
    quiz: [
      { q: 'The workflow shows ¥210,000,000 unpaid; ERP payables show ¥256,800,000. What is the gap?',
        o: ['¥210,000,000', '¥256,800,000', '¥46,800,000', '¥23,400,000'], a: 2,
        why: '256,800,000 − 210,000,000 = 46,800,000, exactly the 312 duplicated invoices at ¥150,000 each.' },
      { q: 'What should happen first after the gap is found?',
        o: ['Contain: pause the interface, freeze postings and hold the payment run', 'Delete the duplicates in the database', 'Write the postmortem', 'Find out who reran the batch'], a: 0,
        why: 'Containment stops the damage (a ¥46.8 million double payment). Investigation and fixes come next; blame never helps.' },
      { q: 'How should the duplicate entries be removed?',
        o: ['Delete them, since they should never have existed', 'Edit the amounts to zero', 'Leave them and adjust next year', 'Reverse them with entries that reference the originals'], a: 3,
        why: 'Reversals keep the audit trail: anyone can see what happened and how it was fixed. Deleting or editing rewrites history.' },
      { q: 'Which action prevents the same failure in future?',
        o: ['Remind operators to be careful', 'A unique source invoice id that ERP rejects if repeated', 'Run the interface less often', 'Move the payment run to the morning'], a: 1,
        why: 'Making the interface idempotent means a rerun cannot post twice, whatever the operator does.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a five-line runbook for "the GL interface failed or timed out" that an operator can follow at 3 a.m.',
      hint: 'Check before acting; rerun only what is missing; know when to call someone.',
      solution: '1) Do not rerun yet: open the batch status and compare sent vs posted (count and amount). 2) If posted = sent, mark the batch complete and stop. 3) If some are missing, resend only the missing event ids (the GL rejects duplicates). 4) If counts are higher than sent, or status is unclear, pause the interface, hold any payment run and call the on-call accountant. 5) Record what you saw and did in the incident log.',
      lang: 'notes'
    }
  },
  'japan-accounting-calendar': {
    quiz: [
      { q: 'A company\'s year ends on 31 March 2026. By when are its corporate and consumption tax returns due, without extension?',
        o: ['30 April 2026', '31 May 2026', '30 June 2026', '31 March 2027'], a: 1,
        why: 'Both are due within two months of the year-end: 31 May. Corporate tax is often extended by one month, to 30 June.' },
      { q: 'By when must a listed company with a March year-end file its securities report?',
        o: ['Within three months, by 30 June', 'Within one month', 'Within six months', 'With the December payroll'], a: 0,
        why: 'The securities report (有価証券報告書) is due within three months of the year-end, around the June shareholders\' meeting.' },
      { q: 'What is the year-end adjustment (年末調整)?',
        o: ['The final journal entries of the fiscal year', 'An audit adjustment proposed by the CPA', 'The employer settling each employee\'s annual income tax, usually in December', 'A change of the company\'s year-end'], a: 2,
        why: 'Employers recalculate each employee\'s annual income tax and refund or collect the difference with the December (or last) salary.' },
      { q: 'Why avoid a finance-system go-live in May for a March year-end company?',
        o: ['Banks are closed in May', 'e-Tax does not work in May', 'Golden Week makes servers slower', 'It falls between the year-end close, the audit and the tax returns'], a: 3,
        why: 'April to June is the busiest time: close, audit, tax returns, the shareholders\' meeting and the securities report. A go-live adds risk exactly then.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design the settings and generated dates a finance system needs so that deadlines are never hard-coded. Use a March year-end as the example.',
      hint: 'Which single setting drives the others, and which dates depend on it or on the month?',
      solution: 'Setting: fiscal year-end (e.g. 31 March), plus whether a corporate-tax extension applies. Generated: tax returns at year-end + 2 months (31 May) or + 3 months with extension (30 June); securities report + 3 months for listed companies; period locks per month; monthly withholding payment by the 10th; year-end adjustment run in December; reminders two weeks before each. Store the rules, compute the dates for each year, and show them on a close calendar.',
      lang: 'notes'
    }
  }
});
