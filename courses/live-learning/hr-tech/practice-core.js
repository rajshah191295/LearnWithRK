/* Human Resources & HR Tech track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hr-lifecycle': {
    quiz: [
      { q: 'Which order matches the employee lifecycle?',
        o: ['Onboard → hire → pay → develop → leave → retain', 'Hire → onboard → develop → pay → retain → leave', 'Hire → pay → onboard → retain → develop → leave', 'Develop → hire → onboard → pay → leave → retain'], a: 1,
        why: 'A person is hired, onboarded, developed and paid while they work, kept through retention efforts, and finally leaves.' },
      { q: 'Kumo Foods starts the year with 400 people, hires 60 and loses 48. What is its turnover?',
        o: ['12.0%', '15.0%', '11.8%', '10.0%'], a: 2,
        why: 'End of year = 412, average headcount = (400 + 412) ÷ 2 = 406, turnover = 48 ÷ 406 = 11.8%. 12.0% uses the start count instead of the average.' },
      { q: 'Which system usually owns the hire stage?',
        o: ['The applicant tracking system (ATS)', 'Payroll', 'The identity system', 'Accounting'], a: 0,
        why: 'The ATS holds job openings, candidates, interviews and offers. Once the offer is accepted, the person moves into the HRIS.' },
      { q: 'When should a leaver’s system access be removed?',
        o: ['At the next monthly access review', 'When their final pay is sent', 'A week after the last day, in case they need files', 'On their last working day'], a: 3,
        why: 'Access left open after someone leaves is a security risk. Offboarding removes it on the last day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new manager at Kumo Foods says: “New hires wait three days for a laptop and accounts.” List which lifecycle stage this is, which systems are involved, and two changes that would fix it.',
      hint: 'Think about the moment a candidate accepts the offer, and which system could start the work automatically.',
      solution: 'It is the onboard stage. Systems: the ATS (offer accepted), the HRIS (new employee record with a start date) and the identity system (accounts), plus IT asset management (laptop). Fixes: (1) send the hire from the ATS to the HRIS as soon as the offer is accepted, so the start date is known early; (2) let the HRIS trigger account creation and a laptop order automatically a week before day one, instead of waiting for an IT ticket.',
      lang: 'notes'
    }
  },
  'hr-money': {
    quiz: [
      { q: 'An HR suite costs ¥900 per employee per month. What does a 400-person company pay a year?',
        o: ['¥360,000', '¥4,320,000', '¥10,800', '¥3,600,000'], a: 1,
        why: '900 × 400 × 12 = ¥4,320,000. ¥360,000 is one month.' },
      { q: 'Why is payroll software seen as a sticky product?',
        o: ['Payroll vendors forbid exports of data', 'It is always the cheapest module', 'Switching risks a wrong payday, so customers stay for years', 'The law requires one vendor per company'], a: 2,
        why: 'Moving payroll means months of parallel runs and the risk that every employee is paid wrongly, so customers rarely switch.' },
      { q: 'An agency charges 35% of first-year pay. The hire earns ¥5,000,000. What is the fee?',
        o: ['¥1,750,000', '¥350,000', '¥3,500,000', '¥175,000'], a: 0,
        why: '0.35 × 5,000,000 = ¥1,750,000 for one hire.' },
      { q: 'What does a BPO payroll provider sell?',
        o: ['Job advertisements', 'Only software licences', 'Candidate success fees', 'Its own staff running your payroll process'], a: 3,
        why: 'Business process outsourcing means the vendor’s people run the process, usually priced per payslip.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Foods’ CFO wants to cut HR spend of ¥17,320,000 (suite ¥4,320,000, job boards ¥2,500,000, agencies ¥10,500,000). Suggest where to look first and estimate the saving if half of the six agency hires came through referrals instead, with a ¥100,000 referral bonus each.',
      hint: 'Agencies cost ¥1,750,000 per hire. Three hires move to referrals.',
      solution: 'Look at agencies first: they are 61% of the spend. Moving 3 of 6 hires to referrals saves 3 × ¥1,750,000 = ¥5,250,000 and costs 3 × ¥100,000 = ¥300,000 in bonuses, a net saving of ¥4,950,000. Cutting the HR suite would save far less and hurt payroll.',
      lang: 'notes'
    }
  },
  'hr-cost': {
    quiz: [
      { q: 'A team has 10 people at 40 h, 12 at 20 h and 4 at 10 h a week. What is its FTE (40 h = 1 FTE)?',
        o: ['26', '17', '22', '13'], a: 1,
        why: '10 × 1 + 12 × 0.5 + 4 × 0.25 = 10 + 6 + 1 = 17 FTE. 26 is the headcount.' },
      { q: 'Which number should a budget for work time use?',
        o: ['Headcount', 'The number of payslips', 'FTE', 'The number of managers'], a: 2,
        why: 'FTE measures work time in full-time units. Headcount is for things counted per person, such as contracts and reviews.' },
      { q: 'Salary ¥4,800,000, employer social insurance 15%, benefits ¥180,000. What is the full yearly cost?',
        o: ['¥5,700,000', '¥4,980,000', '¥5,520,000', '¥4,800,000'], a: 0,
        why: '4,800,000 + 720,000 + 180,000 = ¥5,700,000, about 1.19× salary.' },
      { q: 'How is the turnover rate calculated?',
        o: ['Leavers ÷ year-end headcount', 'Hires ÷ leavers', 'Leavers ÷ hires', 'Leavers ÷ average headcount'], a: 3,
        why: 'The average headcount over the period is the fair base; the year-end count moves with hiring.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Foods plans a new store with 6 full-time staff (40 h) and 8 part-timers at 20 h. Full-timers earn ¥4,000,000 a year; use 15% employer social insurance and ¥150,000 benefits per full-timer. Give the headcount, FTE and the full yearly cost of the full-timers.',
      hint: 'FTE = 6 + 8 × 20/40. Full cost per full-timer = salary × 1.15 + benefits.',
      solution: 'Headcount = 14. FTE = 6 + 4 = 10. Full cost per full-timer = 4,000,000 + 600,000 + 150,000 = ¥4,750,000; for 6 people ¥28,500,000 a year. The part-timers’ cost would be added on top.',
      lang: 'notes'
    }
  }
});
