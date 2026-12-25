/* Personal Finance Basics track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons (realworld.js). Japan rules as of 2026: education only, check the official source.
 * People and figures are fictional examples. Not financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pf-first-salary': {
    quiz: [
      { q: 'Why is Haruto’s resident tax ¥0 in his first year of work?',
        o: ['New graduates never pay resident tax', 'His employer pays it for him', 'It is based on last year’s income, when he was a student', 'It is paid only once, in December'], a: 2,
        why: 'Resident tax is charged on the previous year’s income and is taken from salary from June. Little student income means little or no tax.' },
      { q: 'Gross ¥250,000, social insurance ¥36,500, income tax ¥5,500, resident tax ¥0. What is take-home pay?',
        o: ['¥208,000', '¥213,500', '¥244,500', '¥198,000'], a: 0,
        why: '250,000 − 36,500 − 5,500 = 208,000. ¥198,000 is year 2, once ¥10,000 of resident tax starts.' },
      { q: 'What happens in the <b>year-end adjustment</b> (年末調整)?',
        o: ['Your salary for next year is set', 'Your employer settles the year’s income tax', 'Your resident tax is refunded', 'You must file a tax return'], a: 1,
        why: 'In December the employer recalculates the year’s income tax and refunds or collects the difference. Most simple salary earners need no tax return.' },
      { q: 'What is the best way for Haruto to handle the year-2 drop?',
        o: ['Ask for a raise in June', 'Use a card to cover the gap', 'Ignore it, it is small', 'Budget on year-2 take-home from day one and save the difference'], a: 3,
        why: 'If the plan already works on ¥198,000, the drop changes nothing, and the extra ¥10,000 in year 1 goes to savings.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Nana starts work with gross pay of ¥230,000. Social insurance is ¥34,000 and income tax ¥5,000; resident tax will be ¥9,000 a month from June of year 2. Work out take-home in year 1 and year 2, and set a monthly plan with a rent limit.',
      hint: 'Year 1: gross minus social insurance minus income tax. Year 2: also minus resident tax. Plan on the lower number.',
      solution: 'Year 1: 230,000 − 34,000 − 5,000 = ¥191,000.\nYear 2: 191,000 − 9,000 = ¥182,000.\nPlan on ¥182,000, for example: needs ¥110,000 (rent up to about ¥65,000), wants ¥45,000, savings ¥27,000 (≈15%).\nIn year 1 the extra ¥9,000 a month also goes to the emergency fund.\nPayday automation: emergency fund first until 3 months of essentials, then a small NISA tsumitate.\nFigures are examples; read your own payslip.',
      lang: 'notes'
    }
  },
  'pf-bonus': {
    quiz: [
      { q: 'Mika has a ¥150,000 card balance at 15% and a bonus. Why pay the card first?',
        o: ['Cards are illegal to keep', 'Paying it is a sure 15% saving, about ¥22,500 a year', 'It improves her salary', 'Investing is always a bad idea'], a: 1,
        why: 'Interest avoided on 15% debt is guaranteed; investment returns are not. 15% of ¥150,000 is ¥22,500 a year.' },
      { q: 'Her emergency fund is ¥200,000 with a ¥450,000 target. How much of the bonus fills it?',
        o: ['¥200,000', '¥450,000', '¥250,000', '¥50,000'], a: 2,
        why: '450,000 − 200,000 = 250,000. After that the fund is full and new money can go to investing.' },
      { q: 'Why does the plan include ¥30,000 of guilt-free fun?',
        o: ['Plans with no room for fun are often dropped', 'Fun spending is tax-free', 'Banks require it', 'To use up the bonus faster'], a: 0,
        why: 'A small planned treat makes the whole plan easier to keep. It is assigned on purpose, not left over by accident.' },
      { q: 'Which is the riskiest choice for a worker in Japan?',
        o: ['Saving part of each bonus', 'Treating bonuses as extra, not as salary', 'Building an emergency fund', 'A car loan with large bonus-month repayments'], a: 3,
        why: 'Bonuses depend on company results and can be cut. Fixed loan payments are still due when a bonus shrinks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kenta’s bonus is ¥360,000 after deductions. He owes ¥80,000 on a card at 15%, his emergency fund is ¥300,000 of a ¥420,000 target, he has no NISA yet, and he wants new headphones for ¥40,000. Assign every yen.',
      hint: 'Use the ladder: high-rate debt, emergency fund to target, investing, fun. Check that your buckets add up to ¥360,000.',
      solution: '1. Card debt: ¥80,000 (saves about ¥12,000 interest a year).\n2. Emergency fund: ¥120,000 to reach ¥420,000.\n3. NISA: ¥120,000 to start a long-term fund.\n4. Fun: ¥40,000 for the headphones, paid in cash.\nTotal: 80,000 + 120,000 + 120,000 + 40,000 = ¥360,000.\nNext time he could set a sinking fund for big wants instead of waiting for a bonus.',
      lang: 'notes'
    }
  },
  'pf-freelance': {
    quiz: [
      { q: 'What changes about health insurance and pension when Yuki leaves her company?',
        o: ['Nothing, her old employer keeps paying', 'She moves to National Health Insurance and the National Pension and pays them herself', 'Freelancers do not need health insurance', 'The tax office pays them'], a: 1,
        why: 'Self-employed people join National Health Insurance (run by the city) and pay the National Pension themselves, with no employer share.' },
      { q: 'Yuki earns ¥2,400,000 in 6 months and puts 25% of each payment in a tax pot. How much is in the pot?',
        o: ['¥250,000', '¥400,000', '¥600,000', '¥1,800,000'], a: 2,
        why: '25% of 2,400,000 is 600,000. Keeping it apart stops a big month from being spent before the tax bill arrives.' },
      { q: 'Why does Yuki pay herself a fixed ¥280,000 a month?',
        o: ['To make irregular income feel like a steady salary', 'Because the law requires it', 'To pay less tax', 'To avoid filing a tax return'], a: 0,
        why: 'A fixed personal pay keeps her budget steady; the buffer takes the surplus in good months and covers the thin ones.' },
      { q: 'When is the yearly tax return (確定申告) usually filed?',
        o: ['Every month', 'In December, through the employer', 'Only when you earn over ¥10M', 'Mid-February to mid-March, for the previous year'], a: 3,
        why: 'The usual filing period is mid-February to mid-March. The year-end adjustment through an employer is for salaried workers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Daisuke, a freelance translator, earned ¥300,000, ¥700,000, ¥100,000 and ¥500,000 in four months. His fixed living costs are ¥220,000 a month and he has a ¥500,000 buffer. Design his three rules and show the buffer each month.',
      hint: 'Pick a tax-pot share (for example 25%) and a fixed pay at or above his costs. Buffer change = income − tax pot − fixed pay.',
      solution: 'Rules: 25% of each payment to the tax pot; fixed pay ¥240,000; the buffer absorbs the rest.\nMonth 1: 300,000 − 75,000 − 240,000 = −15,000 → buffer ¥485,000.\nMonth 2: 700,000 − 175,000 − 240,000 = +285,000 → ¥770,000.\nMonth 3: 100,000 − 25,000 − 240,000 = −165,000 → ¥605,000.\nMonth 4: 500,000 − 125,000 − 240,000 = +135,000 → ¥740,000.\nTax pot: ¥400,000. Keep books and receipts for the tax return, and check the right pot size with the tax office or an accountant.',
      lang: 'notes'
    }
  }
});
