/* Human Resources & HR Tech track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hr-access': {
    quiz: [
      { q: 'What does “least privilege” mean for an HR system?',
        o: ['Everyone in HR sees everything, others see nothing', 'Each role gets only the fields its tasks need', 'Employees cannot see their own data', 'Only the CEO can grant access'], a: 1,
        why: 'Start from no access and add only what each job needs. One “see all” HR role is the opposite.' },
      { q: 'Which role in the lesson needs to see employees’ My Number?',
        o: ['Managers', 'Health staff', 'Payroll', 'Colleagues'], a: 2,
        why: 'Payroll uses it for tax and social insurance filings. Its use is limited to such procedures.' },
      { q: 'A manager wants her team’s health check results. What is the right answer?',
        o: ['Health staff tell her what work changes are needed, not the results', 'Send her the full results', 'Send the results without names', 'Ask IT to give her read access'], a: 0,
        why: 'Health data needs extra care. The manager needs to know about work arrangements, not the diagnosis.' },
      { q: 'In the target design, 11 of 25 cells are open. What share is that?',
        o: ['11%', '25%', '56%', '44%'], a: 3,
        why: '11 ÷ 25 = 44%. Each open cell is tied to a task.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Foods adds a new role: <b>recruiters</b>. Decide which of the five fields (contact, salary, bank, health, My Number) they may see for current employees, and give one sentence of reason for each.',
      hint: 'Recruiters work mainly with candidates. What do they need about current staff?',
      solution: 'Contact: yes, to arrange interviews with hiring managers and panel members. Salary: generally no, though a pay band for the job may be shared to make offers. Bank: no, payroll pays people. Health: no, it is sensitive and not needed for hiring. My Number: no, it is only for tax and social insurance filings.',
      lang: 'notes'
    }
  },
  'overtime-rules': {
    quiz: [
      { q: 'What is the normal monthly overtime cap under a 36 agreement?',
        o: ['45 h', '60 h', '80 h', '100 h'], a: 0,
        why: 'The normal caps are 45 h a month and 360 h a year. A special clause allows more within further limits.' },
      { q: 'March 72 h, April 86 h. At most how many hours can May have so that April–May stays within the limit?',
        o: ['80 h', '86 h', '74 h', '99 h'], a: 2,
        why: 'The 2-month average must be 80 h or less: 80 × 2 − 86 = 74 h.' },
      { q: 'Which limit must ALWAYS hold, even with a special clause?',
        o: ['Under 45 h every month', 'Under 100 h in any single month, counting holiday work', 'Under 60 h every month', '360 h a year'], a: 1,
        why: 'With a special clause, months can exceed 45 h (at most 6 a year), but a month must stay under 100 h including holiday work.' },
      { q: 'Hourly rate ¥2,500, 86 h of overtime in a month. What is the overtime pay?',
        o: ['¥268,750', '¥322,500', '¥215,000', '¥285,000'], a: 3,
        why: '60 × 2,500 × 1.25 = 187,500, plus 26 × 2,500 × 1.5 = 97,500, total ¥285,000. ¥268,750 pays all hours at 1.25.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the alert rules for Kumo Foods’ attendance system. For each of the five limits, say what the system checks and when it warns the manager.',
      hint: 'Warn before the breach: use the hours so far this month plus the planned shifts.',
      solution: '(1) Normal cap: warn at 35 h of overtime in a month, before 45 h. (2) Special-clause months: count months over 45 h in the year; warn when the 5th is reached. (3) 100 h: block extra shifts once the forecast reaches 90 h. (4) 2–6 month average: every day, compute the most May (or the current month) can have for every window, and warn when the forecast is within 10 h of it. (5) 720 h a year: warn at 600 h. Holiday work is included in (3) and (4).',
      lang: 'notes'
    }
  },
  'ai-hiring': {
    quiz: [
      { q: 'Group A passes at 30%, group B at 17.5%. What is the impact ratio?',
        o: ['0.58', '1.71', '0.83', '12.5'], a: 0,
        why: '17.5 ÷ 30 = 0.58: the lower rate divided by the higher rate.' },
      { q: 'An impact ratio under 0.8 means:',
        o: ['The model is proven to be illegal', 'Nothing, as long as the model never saw the group', 'A red flag that must be investigated', 'The model should hire more of group A'], a: 2,
        why: 'The four-fifths rule is a warning sign, not proof. The team must find out why.' },
      { q: 'Which is most likely a proxy feature?',
        o: ['Food safety certificate', 'Shift availability', 'Years of relevant experience', 'Years since graduation'], a: 3,
        why: 'Years since graduation closely follows age, so it can bring age bias into a model that never sees age.' },
      { q: 'What is the right role for the screening model?',
        o: ['Reject candidates automatically', 'Rank candidates; a recruiter decides', 'Choose the final hire', 'Set salaries'], a: 1,
        why: 'Keep a person in charge of decisions about people. The model saves reading time but does not decide.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers Kumo Foods an AI tool that predicts which employees will leave. Write five questions you would ask before using it.',
      hint: 'Think about data, fairness, who sees the scores, and what action follows.',
      solution: '(1) What data does it use, and is any of it sensitive (health, family)? (2) How was it tested for fairness across groups, and how often will it be re-tested? (3) Who sees the scores? Managers seeing “likely to leave” could treat people unfairly. (4) What action follows a high score: a supportive conversation, never a penalty? (5) Can employees be told about it, and can the vendor share test results and allow audits?',
      lang: 'notes'
    }
  }
});
