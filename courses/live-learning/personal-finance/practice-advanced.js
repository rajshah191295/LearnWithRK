/* Personal Finance Basics track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons (advanced.js). Japan tax figures as of 2026: education only, check the official source.
 * People and figures are fictional examples. Not financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pf-income-tax': {
    quiz: [
      { q: 'Taxable income is ¥5,000,000. Using Japan’s national brackets, what is the income tax (before the surtax)?',
        o: ['¥1,000,000', '¥250,000', '¥572,500', '¥340,000'], a: 2,
        why: '¥97,500 (5%) + ¥135,000 (10%) + ¥340,000 (20%) = ¥572,500. ¥1,000,000 would be 20% of everything, which is not how brackets work.' },
      { q: 'In that example, what is the <b>average</b> rate?',
        o: ['11.45%', '20%', '5%', '15%'], a: 0,
        why: '572,500 ÷ 5,000,000 = 11.45%. 20% is the marginal rate, the rate on the next yen.' },
      { q: 'A raise moves Ken from the 10% bracket into the 20% bracket. What happens?',
        o: ['All his income is now taxed at 20%', 'Only the income above the bracket line is taxed at 20%', 'His take-home pay falls', 'His resident tax doubles'], a: 1,
        why: 'Only the slice above the line pays the higher rate. A raise never lowers take-home pay through brackets.' },
      { q: 'At a 20% marginal rate, about how much income tax does a ¥100,000 deduction save?',
        o: ['¥100,000', '¥5,000', '¥11,450', '¥20,000'], a: 3,
        why: 'A deduction lowers taxable income, so it saves its amount × the marginal rate: ¥100,000 × 20% = ¥20,000 (plus some resident tax).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Yui’s taxable income is ¥3,000,000. Work out her national income tax slice by slice, her average and marginal rate, and what a ¥50,000 deduction would save.',
      hint: 'First slice up to ¥1,950,000 at 5%, then up to ¥3,300,000 at 10%. She does not reach the 20% bracket.',
      solution: 'Slice 1: 1,950,000 × 5% = ¥97,500.\nSlice 2: (3,000,000 − 1,950,000) × 10% = ¥105,000.\nTotal: ¥202,500 (before the 2.1% surtax). Check: 3,000,000 × 10% − 97,500 = ¥202,500.\nAverage: 202,500 ÷ 3,000,000 = 6.75%. Marginal: 10%.\nA ¥50,000 deduction saves about ¥5,000 income tax (plus about ¥5,000 resident tax at 10%).\nRates as of 2026: check the National Tax Agency for current rules.',
      lang: 'notes'
    }
  },
  'pf-nisa-ideco': {
    quiz: [
      { q: 'A ¥1,000,000 gain in a normal (taxable) account. About how much tax is due?',
        o: ['¥100,000', '¥203,150', '¥0', '¥300,000'], a: 1,
        why: 'Gains are taxed at 20.315%: 15.315% income tax including surtax plus 5% resident tax. Inside NISA it would be ¥0.' },
      { q: 'How much can you invest in the new NISA in one year at most?',
        o: ['¥1.2M', '¥2.4M', '¥18M', '¥3.6M'], a: 3,
        why: '¥1.2M in the tsumitate frame plus ¥2.4M in the growth frame. ¥18M is the lifetime limit.' },
      { q: 'What is the main catch of iDeCo?',
        o: ['Money is generally locked until about age 60', 'Gains are taxed at 45%', 'You must buy single company shares', 'It has no tax benefit'], a: 0,
        why: 'Contributions cut your tax, but you generally cannot withdraw before 60, and there are account fees.' },
      { q: 'Riku has no emergency fund yet and wants to start investing. What is a sensible order?',
        o: ['iDeCo first, for the biggest tax cut', 'Growth frame first, all at once', 'Emergency fund, then NISA, then iDeCo if it fits', 'Skip the emergency fund: NISA can be sold any time'], a: 2,
        why: 'Cash comes first so a bad month does not force a sale. NISA is flexible; iDeCo is locked, so it comes once the basics are in place.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Saki (28) has a full emergency fund and can invest ¥40,000 a month. Her marginal income tax rate is 20%. Suggest how to split the money between NISA and iDeCo, and explain the trade-off.',
      hint: 'Think about when she might need the money (a home, study, a career break) and what each account gives: flexibility or a tax cut now.',
      solution: 'One reasonable plan: ¥30,000 a month to NISA (tsumitate frame, a low-cost index fund) and ¥10,000 to iDeCo.\nNISA: gains are tax-free and she can sell any time, so it covers goals before 60.\niDeCo: ¥120,000 a year is deducted from taxable income, about ¥36,000 less tax at 20% + 10%, but the money is generally locked until 60 and has fees.\nShe can raise the iDeCo share later if she is sure she will not need the money. iDeCo limits depend on her job: check the official source.',
      lang: 'notes'
    }
  },
  'pf-invest-basics': {
    quiz: [
      { q: 'Mika invests ¥30,000 a month. The price drops from ¥10,000 to ¥6,000. How many units does she buy that month?',
        o: ['3', '5', '6', '1.8'], a: 1,
        why: '30,000 ÷ 6,000 = 5 units. At ¥10,000 the same amount buys 3. Low prices buy more units.' },
      { q: 'Why does her average cost (≈ ¥8,696) end below the average price (¥9,200)?',
        o: ['The fund gave her a discount', 'Fees lowered the price', 'She bought more units when prices were low', 'Prices only went up'], a: 2,
        why: 'A fixed yen amount buys more units at low prices and fewer at high prices, which pulls the average cost down.' },
      { q: 'Same plan for 20 years at 5% before fees. A 1.5% fee instead of 0.1% costs about how much?',
        o: ['¥140,000', '¥420,000', '¥10.4M', '¥1.78M'], a: 3,
        why: 'About ¥12.19M vs ¥10.41M, a gap of ¥1,783,558. Fees come out every year, so they compound.' },
      { q: 'What does diversification protect against?',
        o: ['One company collapsing and taking most of your money', 'The whole market falling', 'Inflation', 'Paying any tax'], a: 0,
        why: 'Spreading money over many companies limits the damage from one failure. A broad market fall still hits a diversified fund.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaito wants to invest ¥20,000 a month. A friend suggests putting it all in one exciting company; a bank offers a fund with a 1.8% yearly fee; a third option is a broad index fund with a 0.1% fee. What would you tell him?',
      hint: 'Compare the three on diversification and on fees, and think about what happens to his plan in a bad year.',
      solution: 'One company: no diversification, a single bad result can wipe out much of his money.\n1.8% fund: the fee comes out every year and compounds; over 20 years it can cost a large share of the growth.\nBroad index fund at 0.1%: many companies, low cost, simple to buy every month.\nAdvice: the broad low-cost fund, bought monthly (ideally inside NISA), after he has an emergency fund. Expect falls along the way and do not panic-sell. Returns are not guaranteed.',
      lang: 'notes'
    }
  }
});
