/* Human Resources & HR Tech track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'payroll-migration': {
    quiz: [
      { q: 'Why did Hoshino Logistics avoid December for its payroll go-live?',
        o: ['Banks are closed in December', 'The year-end tax adjustment makes December the riskiest payroll month', 'Cloud vendors do not work in December', 'December has no payday'], a: 1,
        why: 'December pay usually settles the whole year’s income tax. A new system should have normal months behind it first.' },
      { q: 'Run 1: 46 of 1,200 payslips differ. What is the match rate?',
        o: ['96.2%', '3.8%', '95.4%', '99.1%'], a: 0,
        why: '(1,200 − 46) ÷ 1,200 = 96.2%. 99.1% is run 2 with 11 differences.' },
      { q: 'Why must year-to-date pay and tax be migrated in an October go-live?',
        o: ['To fill the new system’s reports', 'The bank needs them', 'The year-end adjustment covers January to December, including months paid by the old system', 'They are needed for the next April'], a: 2,
        why: 'Without January–September figures, December’s tax settlement would be wrong for every employee.' },
      { q: 'Which is NOT a go/no-go check in the lesson?',
        o: ['0 unexplained differences', 'Bank file accepted by the bank', 'Client payroll lead signs off', 'Every employee has logged in to the new system'], a: 3,
        why: 'The checks were zero unexplained differences, bank file, accounting journal and client sign-off. Employee logins are nice to have, not a payroll gate.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Another client, 800 employees, wants to go live with new payroll in January. Write a short reply: is January a good choice, and what would you propose instead?',
      hint: 'Think about what happens in December and January in Japanese payroll.',
      solution: 'January is risky: December’s year-end adjustment and January’s reports (tax slips, pay reports to cities by 31 January) would run across two systems. Starting in January does mean no year-to-date figures to move, but the team is at its busiest. Propose May or October instead, with three parallel runs before go-live, or January only if the old system finishes all year-end work and the new one is fully tested by November.',
      lang: 'notes'
    }
  },
  'japan-hr-year': {
    quiz: [
      { q: 'In which month do new resident tax amounts usually start in pay?',
        o: ['April', 'January', 'October', 'June'], a: 3,
        why: 'Cities send the new amounts in May, and they start with June pay, running to the next May.' },
      { q: 'What does the July social insurance report (算定基礎届) do?',
        o: ['Reports April–June pay to set standard monthly pay for social insurance', 'Settles yearly income tax', 'Registers new graduates', 'Reports overtime hours to the labour office'], a: 0,
        why: 'The April–June pay sets each person’s grade, which applies from September.' },
      { q: 'By when must pay reports go to cities?',
        o: ['31 March', '31 January', '10 July', '1 October'], a: 1,
        why: 'Pay reports (給与支払報告書) go to cities by 31 January and are used to set the next resident tax.' },
      { q: 'Which month is the safest of these for an HR system go-live?',
        o: ['April', 'December', 'September', 'July'], a: 2,
        why: 'April, July and December are peaks. September falls in a quieter window, though the new insurance grades must be tested.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign head office asks Kumo Foods’ HR team for a big new performance system launch on 1 April. Write three sentences explaining the risk and proposing a better date.',
      hint: 'Who is busy in April, and what else happens then?',
      solution: 'April is the busiest month for HR in Japan: new graduates join on 1 April, transfers and pay raises take effect, and many rates change. A launch then would compete with onboarding and payroll changes, and managers would have little time for training. We propose a launch in late May or in September, with training before and a review cycle starting in October.',
      lang: 'notes'
    }
  },
  'payroll-incident': {
    quiz: [
      { q: 'What should payroll do FIRST after confirming the rule is wrong?',
        o: ['Pay Ken back in cash', 'Find who made the mistake', 'Email all employees', 'Fix the rule before the next run and freeze other rule changes'], a: 3,
        why: 'Containment comes first: stop new wrong payslips, then repair the old ones.' },
      { q: '86 h of overtime at ¥2,500 was paid all at 1.25. How much is Ken short?',
        o: ['¥16,250', '¥32,500', '¥65,000', '¥12,500'], a: 0,
        why: '26 h × 2,500 × (1.5 − 1.25) = ¥16,250.' },
      { q: 'Why was the rule fixed with an effective date of 1 April?',
        o: ['It looks better in the audit log', 'So the system can recalculate April to June correctly', 'Because the law changed on 1 April this year', 'So the July payslip shows no adjustment'], a: 1,
        why: 'The effective date tells the system which periods the rule applies to, so the back pay can be computed.' },
      { q: 'Which is the best prevention step?',
        o: ['Tell payroll staff to be more careful', 'Stop paying overtime', 'A regression test with 61 h of overtime and a four-eyes review of rule changes', 'Check only payslips that employees ask about'], a: 2,
        why: 'Tests and reviews change the process. Asking people to be careful does not.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the short note Kumo Foods sends to each affected employee (use Ken’s figures: ¥16,250 for April). Include what happened, the amount, when it will be paid, and who to contact.',
      hint: 'Keep it short, factual and apologetic. No blame on a person.',
      solution: 'Subject: Correction to your overtime pay. Dear Ken, we found that overtime beyond 60 hours a month was paid at 1.25 instead of 1.5 for April. You are owed ¥16,250 for April. We have fixed the rule, and the amount will be paid with your July pay as “Overtime adjustment Apr–Jun”, with tax and insurance worked out as usual. We are sorry for the error. If you have questions, please contact the payroll team at extension 2040.',
      lang: 'notes'
    }
  }
});
