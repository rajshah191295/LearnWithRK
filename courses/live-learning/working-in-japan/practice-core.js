/* Working in Japan as an Engineer track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples.
 * General education, not legal or tax advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'wij-visas': {
    quiz: [
      { q: 'What decides which kind of work a foreign engineer may do in Japan?', o: ['The visa stamp in the passport', 'The employment contract', 'The status of residence', 'The JLPT level'], a: 2,
        why: 'The status of residence (在留資格) sets the activities allowed. The visa is only for entry, and a contract cannot widen what the status allows.' },
      { q: 'Who usually applies for the Certificate of Eligibility (COE)?', o: ['The employer in Japan, for the new hire', 'The engineer, at the embassy abroad', 'City hall, after arrival', 'The airport, at landing'], a: 0,
        why: 'The employer (or an agent) applies to Immigration in Japan. The engineer then uses the COE to get the visa abroad.' },
      { q: 'Arun moves into his flat on 1 April. By when must he register his address at city hall?', o: ['Within 3 days', 'Within 30 days', 'Within 3 months', 'Within 14 days'], a: 3,
        why: 'Mid- to long-term residents register their address within 14 days of moving in. Arun did it on day 6.' },
      { q: 'Arun holds the Engineer/Specialist in Humanities/International Services status. Which job is a problem?', o: ['Designing systems for a client', 'A weekend part-time job at a café', 'Writing backend code', 'Reviewing a teammate’s pull request'], a: 1,
        why: 'Café work is outside his status. Work outside the status needs permission, and simple service work does not fit an engineer status.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend has an offer from a Tokyo company and asks what happens between “offer accepted” and “first day”. Write the steps in order, with one line each.',
      hint: 'Think of who acts at each step: the employer in Japan, the embassy abroad, the airport, city hall.',
      solution: '# Model answer\n1. Employer applies to Immigration in Japan for a COE.\n2. COE arrives; take it with your passport to a Japanese embassy for the visa.\n3. Enter Japan within the COE’s validity (3 months).\n4. Get the residence card at a major airport.\n5. Register your address at city hall within 14 days.\n6. Note the period of stay and plan the renewal 3 months before it ends.\nRules change: check the Immigration Services Agency site.',
      lang: 'notes'
    }
  },
  'wij-offer': {
    quiz: [
      { q: 'Mei’s offer says 月給 ¥450,000 including 固定残業代 ¥70,000 for 20 hours. What is her base pay?', o: ['¥450,000', '¥380,000', '¥520,000', '¥430,000'], a: 1,
        why: '450,000 − 70,000 = 380,000. Fixed overtime is part of the monthly figure, not extra.' },
      { q: 'In May she works 26 hours of overtime. What happens to the 6 hours beyond the 20 included?', o: ['Nothing: fixed overtime covers all overtime', 'They become paid leave automatically', 'They must be paid on top of the monthly pay', 'They are paid only at year end as bonus'], a: 2,
        why: 'Fixed overtime covers only the hours it states. Hours beyond them must be paid as normal overtime.' },
      { q: 'With 月給 ¥450,000 and bonuses of 1.5 + 1.5 months of a ¥380,000 base, what is 年収?', o: ['¥6,540,000', '¥5,400,000', '¥6,750,000', '¥6,120,000'], a: 0,
        why: '450,000 × 12 = 5,400,000; bonuses 3 × 380,000 = 1,140,000; total 6,540,000.' },
      { q: 'Which employment type means you are employed by an agency and work at a client’s office?', o: ['正社員', '契約社員', '業務委託', '派遣'], a: 3,
        why: '派遣 (haken) workers are employed by a staffing agency and dispatched to the client. 契約社員 is a direct fixed-term employee.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your offer shows only “年収 700万円”. Write the four questions you would ask the recruiter before you accept.',
      hint: 'Split the number: monthly part, what the monthly part includes, the bonus, and the contract itself.',
      solution: '# Model answer\n1. What is the monthly pay, and how much of it is fixed overtime (and for how many hours)?\n2. How are bonuses decided, and what was paid in the last two years?\n3. Is this 正社員 with no end date, or a fixed-term contract? How long is probation?\n4. Which allowances are on top (commuting, housing), and when will I get the 労働条件通知書?',
      lang: 'notes'
    }
  },
  'wij-payslip': {
    quiz: [
      { q: 'Which payslip column lists social insurance and taxes?', o: ['支給', '控除', '差引支給額', '勤怠'], a: 1,
        why: '控除 (kōjo) is the deductions column. 支給 is earnings and 差引支給額 is the net pay.' },
      { q: 'With an example pension rate of 9.15% on ¥392,000, what is the pension deduction?', o: ['¥19,600', '¥71,736', '¥35,868', '¥2,156'], a: 2,
        why: '392,000 × 9.15% = 35,868. The employer pays the other half of the 18.3% total.' },
      { q: 'Why is Arun’s resident tax zero in his first year?', o: ['It is based on last year’s income, and he had none in Japan', 'Foreigners never pay resident tax', 'His employer pays it for him', 'It is only charged after age 30'], a: 0,
        why: 'Resident tax is charged on the previous year’s income and collected from June, so it starts in the second year.' },
      { q: 'What happens in December with the 年末調整?', o: ['Resident tax is paid for the whole year', 'Pension rates are reset', 'Bonuses are cancelled', 'The employer settles the year’s income tax'], a: 3,
        why: 'The year-end adjustment recalculates income tax for the year; most people get a little back, some pay a little more.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new colleague earns a gross ¥392,000 and asks why only about ¥325,000 arrived. Explain the gap line by line, using the example rates from the lesson.',
      hint: 'List the three social insurance lines, then income tax; add them up and subtract from gross.',
      solution: '# Model answer (example rates)\nGross 392,000\n- Health insurance 5.00%: 19,600\n- Employees’ pension 9.15%: 35,868\n- Employment insurance 0.55%: 2,156\n- Income tax (table): 9,350\nNet = 392,000 − 57,624 − 9,350 = 325,026\nNext June resident tax starts, so net pay will drop again. Check your own rates: they change.',
      lang: 'notes'
    }
  }
});
