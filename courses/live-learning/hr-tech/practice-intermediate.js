/* Human Resources & HR Tech track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples; rates are example rates. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hr-systems': {
    quiz: [
      { q: 'Payroll says Aiko is in Sales, the talent system says Marketing. Which one wins?',
        o: ['The one updated most recently', 'The HRIS, the system of record', 'Payroll, because it pays her', 'Whichever her manager prefers'], a: 1,
        why: 'The HRIS is the system of record for people. The other systems copy from it, so the fix is made there and flows out.' },
      { q: 'Which data flow should run in real time rather than in a monthly batch?',
        o: ['Payroll results to accounting', 'Hours from attendance to payroll', 'A leaver event from the HRIS to the identity system', 'Training history to the data warehouse'], a: 2,
        why: 'A leaver’s access must close on the last day, so that event should flow at once. Payroll results and hours can move in batches.' },
      { q: 'What does “field ownership” mean?',
        o: ['Each field is edited in one system only; the others read it', 'Every employee owns their own data', 'Each vendor owns the data in its product', 'Only HR can read any field'], a: 0,
        why: 'If each field has one owner system, copies cannot drift apart and everyone knows where to make a change.' },
      { q: 'What does payroll send to accounting each month?',
        o: ['Candidate lists', 'Leave balances', 'Account passwords', 'A journal of salary costs and amounts owed'], a: 3,
        why: 'The payroll journal puts salary cost, tax and insurance owed into the ledger, usually by department.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At Kumo Foods, ex-staff sometimes keep email access for a week after leaving. Using the systems map, explain the likely cause and a better design.',
      hint: 'Which system knows the leaving date, and how does it tell the identity system today?',
      solution: 'Likely cause: leavers are sent to the identity system by a weekly batch or by a manual IT ticket. Better design: the HRIS is the source of the leaving date and sends a leaver event to the identity system in real time (or on a daily schedule at the latest), which disables accounts at the end of the last day. Add monitoring so a failed event raises an alert.',
      lang: 'notes'
    }
  },
  'hiring-funnel': {
    quiz: [
      { q: '600 applied and 150 passed screening. What is the screening conversion?',
        o: ['4.0%', '15.0%', '25.0%', '40.0%'], a: 2,
        why: '150 ÷ 600 = 25%. Conversion is the next stage divided by this stage.' },
      { q: 'Referrals: 60 applicants, 3 hires. Job boards: 500 applicants, 3 hires. What does this show?',
        o: ['Referrals yield far more hires per applicant', 'Job boards are better because they bring more applicants', 'Both channels perform the same', 'Referrals cost more per hire'], a: 0,
        why: 'Referrals: 3 ÷ 60 = 5%. Job boards: 3 ÷ 500 = 0.6%. Same hires, far less screening work.' },
      { q: 'Hiring costs are ¥5,000,000 for 8 hires. What is the cost per hire?',
        o: ['¥400,000', '¥500,000', '¥5,000,000', '¥625,000'], a: 3,
        why: '5,000,000 ÷ 8 = ¥625,000. Include internal recruiter time, or the figure looks better than it is.' },
      { q: 'Why should rejection reasons come from a fixed list?',
        o: ['To make the ATS faster', 'So they can be counted and checked for bias', 'Because free text is illegal', 'So candidates never see them'], a: 1,
        why: 'Fixed reasons can be counted per stage and per group; free text cannot be analysed reliably.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Foods’ time to hire is 38 days, and interviews take 18 of them. Two of ten offered candidates declined. Propose two changes and the KPI you would watch for each.',
      hint: 'Long waits between interviews push candidates to accept other offers.',
      solution: '(1) Book all interviews in one week with fixed interview slots each week; watch days in the interview stage (target: from 18 to under 10) and time to hire. (2) Ask every candidate who declines why, and give feedback faster; watch the offer acceptance rate (now 80%). Both changes also cut agency use, so cost per hire should fall.',
      lang: 'notes'
    }
  },
  'gross-to-net': {
    quiz: [
      { q: 'Base salary ¥320,000 for 160 h. What is 10 h of overtime at 1.25?',
        o: ['¥20,000', '¥25,000', '¥32,000', '¥40,000'], a: 1,
        why: 'Hourly rate 320,000 ÷ 160 = ¥2,000; 10 × 2,000 × 1.25 = ¥25,000.' },
      { q: 'Which deduction does payroll NOT calculate itself, but takes as an amount sent by the city?',
        o: ['Income tax', 'Employment insurance', 'Pension', 'Resident tax'], a: 3,
        why: 'The city calculates resident tax from last year’s income and tells the employer the monthly amount to deduct.' },
      { q: 'Gross ¥360,000, deductions ¥76,682. What is net pay?',
        o: ['¥283,318', '¥436,682', '¥293,318', '¥360,000'], a: 0,
        why: '360,000 − 76,682 = ¥283,318. Net + deductions must equal gross on every payslip.' },
      { q: 'Why are payroll rates stored with an effective date?',
        o: ['To make the database smaller', 'Because rates never change', 'So each period uses the rule valid then, and old payslips can be re-run', 'So employees can choose their rate'], a: 2,
        why: 'Rates change over time. With dates, back pay and audits use the right rule for each month.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Aiko works 20 h of overtime next month instead of 10. Base ¥320,000 (160 h), commuting ¥15,000. Work out her new gross pay, and say which deductions change.',
      hint: 'Overtime = 20 × ¥2,000 × 1.25. Resident tax is fixed.',
      solution: 'Overtime = 20 × 2,000 × 1.25 = ¥50,000. Gross = 320,000 + 50,000 + 15,000 = ¥385,000. Income tax and employment insurance change with this month’s pay. Health insurance and pension use the standard monthly pay grade, so they normally stay the same until the grade is revised. Resident tax does not change.',
      lang: 'notes'
    }
  }
});
