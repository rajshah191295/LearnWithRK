/* Human Resources & HR Tech track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; Japan facts are structural, as of 2026.
 * General education, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Employee lifecycle', '従業員ライフサイクル · hire, onboard, develop, pay, retain, leave'],
        ['HRIS', '人事システム · the system of record for people, jobs and contracts'],
        ['ATS', '採用管理システム · openings, candidates, interviews, offers'],
        ['Headcount / FTE', '人数 / 常勤換算 · people counted vs work time in full-time units'],
        ['Gross / net pay', '総支給額 / 差引支給額 · before and after deductions'],
        ['Standard monthly pay', '標準報酬月額 · the grade social insurance premiums are based on'],
        ['Resident tax', '住民税 · set by the city from last year’s income, deducted from June'],
        ['36 agreement', '36協定 · labour-management agreement needed before any overtime'],
        ['Year-end adjustment', '年末調整 · the employer settles each person’s yearly income tax'],
        ['My Number', 'マイナンバー · personal number used only for tax and social security procedures']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Turnover rate', 'Leavers ÷ average headcount · compare with your industry; rising is a warning'],
        ['Conversion per stage', 'Next stage ÷ this stage · find the biggest leak and fix it first'],
        ['Time to hire', 'Days from job opened to offer accepted · shorter keeps good candidates'],
        ['Cost per hire', 'All hiring costs (with internal time) ÷ hires · falling as referrals grow'],
        ['Offer acceptance', 'Offers accepted ÷ offers made · high; ask every decliner why'],
        ['Payroll accuracy', 'Payslips with no correction ÷ all payslips · as close to 100% as possible'],
        ['Full cost ratio', 'Full cost of employment ÷ salary · know it before budgeting a hire']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['HRIS (core HR)', 'System of record · employee ID, job, grade, manager, contract'],
        ['ATS', 'Recruiting · requisitions, candidates, stages, scorecards, offers'],
        ['Identity system', 'Accounts and access · joiner, mover, leaver events from the HRIS'],
        ['Attendance', 'Clock-in, shifts, leave · hours and overtime checks for payroll'],
        ['Payroll', 'Gross to net · rates with effective dates, bank file, journal, filings'],
        ['Talent and learning', 'Goals, reviews, training · org data from the HRIS'],
        ['People analytics', 'Turnover, hiring and pay reports · copies of HR data, access-controlled']
      ]
    },
    {
      h: 'Rules to code (Japan, structure as of 2026)',
      rows: [
        ['Overtime caps', '45 h a month, 360 h a year; special clause: under 100 h a month, 80 h or less on 2–6 month average, 720 h a year, over 45 h in at most 6 months'],
        ['Overtime premium', 'At least 25%; at least 50% beyond 60 h in a month'],
        ['Health data', 'Special care-required personal information · need to know only'],
        ['My Number', 'Collect only for tax and social insurance procedures; store apart; log access'],
        ['AI in hiring', 'Test selection rates by group (four-fifths guide), keep a person deciding; EU AI Act: high-risk']
      ]
    },
    {
      h: 'The HR year (April to March)',
      rows: [
        ['April', 'New graduates join on 1 April; pay raises and new rates'],
        ['June–July', 'New resident tax in June pay; social insurance pay report by 10 July; labour insurance renewal'],
        ['September–October', 'New insurance grades from September; offers for next April on 1 October'],
        ['November–January', 'Year-end adjustment; tax slips and pay reports to cities by 31 January'],
        ['Project rule', 'No go-live in a peak month; parallel runs until every difference is explained']
      ]
    }
  ],
  project: {
    title: 'An HR systems blueprint for Midori Café',
    intro: 'Midori Café (fictional) runs 12 cafés in Osaka with 180 staff, 120 of them part-time, and does HR on spreadsheets. You write a short blueprint for its first HR systems: what to buy, how the data flows, which KPIs to watch and when to go live.',
    steps: [
      '<b>Count the people.</b> Assume 60 full-timers at 40 h and 120 part-timers at 20 h. Work out headcount and FTE, and say which number each system’s price would use.',
      '<b>Map the systems.</b> Draw the HRIS in the middle with ATS, identity, attendance, payroll and accounting around it. Label each interface real time or batch.',
      '<b>Own the fields.</b> For employee ID, job, salary, bank account, hours and leaving date, name the one owner system.',
      '<b>Set the access roles.</b> Make a roles × fields grid (store manager, HR, payroll, health staff) and justify every open cell.',
      '<b>Code the rules.</b> List the overtime limits the attendance system must check, and when it warns a store manager.',
      '<b>Pick KPIs.</b> Choose four from the cheat sheet, with formula, current guess and target.',
      '<b>Plan the go-live.</b> Choose a month using the HR calendar, plan three parallel runs, and write the go/no-go checks.'
    ],
    starter: [
      '# Midori Café: HR systems blueprint',
      '## 1. People: headcount ___ · FTE ___',
      '## 2. Systems map (HRIS in the middle)',
      '- ATS → HRIS: ___ (real time / batch)',
      '## 3. Field owners',
      '| Field | Owner system |',
      '## 4. Access grid (roles × fields)',
      '## 5. Overtime alerts',
      '## 6. KPIs: name · formula · now · target',
      '## 7. Go-live month ___ · parallel runs ___ · go/no-go checks'
    ].join('\n'),
    done: [
      'Headcount is 180 and FTE is 120, and each is used for the right purpose.',
      'Every interface on the map is labelled real time or batch, and leavers flow in real time.',
      'Every field has exactly one owner system.',
      'Every open cell in the access grid has a one-line reason; My Number is open only to payroll.',
      'All five overtime limits appear, with a warning before each one.',
      'The go-live month is not April, June–July or November–January, and the go/no-go list has at least four checks.'
    ],
    stretch: [
      'Estimate the yearly software cost at ¥900 PEPM and compare it with the hours HR saves.',
      'Add an AI helpdesk bot for staff questions and write its guardrails.',
      'Write the incident playbook for a payroll error, using the five steps from the incident lesson.'
    ]
  }
};
