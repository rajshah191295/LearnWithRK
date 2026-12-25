/* Economics Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. General education, not financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cost-pass-through': {
    quiz: [
      {
        q: 'Komorebi Coffee’s cup cost rose from ¥180 to ¥220. At ¥480 and 10,000 cups, what is monthly gross profit now?',
        o: ['¥3,000,000', '¥2,600,000', '¥2,200,000', '¥4,800,000'],
        a: 1,
        why: '(¥480 − ¥220) × 10,000 = ¥2,600,000, down from ¥3,000,000 before the cost rise.'
      },
      {
        q: 'With elasticity 1.2, raising the price to ¥520 (+8.3%) cuts cups by about how much?',
        o: ['8.3%', '1.2%', '10%', '20%'],
        a: 2,
        why: '% change in cups ≈ elasticity × % change in price = 1.2 × 8.3% ≈ 10%, so 9,000 cups and a profit of ¥2,700,000.'
      },
      {
        q: 'At ¥520 the margin is ¥300 a cup. How far can cups fall before Option A earns less than holding the price (¥2.6M)?',
        o: ['About 13.3%', 'About 8.3%', 'About 20%', 'About 30%'],
        a: 0,
        why: '¥2,600,000 ÷ ¥300 ≈ 8,667 cups, a fall of about 13.3% from 10,000. That break-even makes a good stop rule for the pilot.'
      },
      {
        q: 'Why should the pilot include <b>control</b> stores that keep ¥480?',
        o: ['To make customers in those stores happy', 'Because the law requires two prices', 'To sell more coffee overall', 'To separate the effect of the price from weather, holidays and other changes'],
        a: 3,
        why: 'Sales move for many reasons. Comparing with similar stores over the same weeks shows how much of the change is caused by the price.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A bakery sells 6,000 loaves a month at ¥400. Flour and energy raise the cost per loaf from ¥250 to ¥280. The owner thinks elasticity is between 0.8 and 1.5. Compare holding ¥400 with raising to ¥440, for both elasticities, and recommend a plan.',
      hint: 'Profit = (price − ¥280) × loaves. A +10% price cuts loaves by elasticity × 10%. Also compute the break-even loaves at ¥440.',
      solution: [
        '# Model answer',
        'Hold ¥400: (400 − 280) × 6,000 = ¥720,000',
        '¥440, e 0.8: loaves −8% → 5,520; (160) × 5,520 = ¥883,200',
        '¥440, e 1.5: loaves −15% → 5,100; (160) × 5,100 = ¥816,000',
        'Break-even at ¥440: 720,000 ÷ 160 = 4,500 loaves (−25%)',
        '',
        'Raising wins in both cases, with a wide safety margin.',
        'Plan: announce two weeks ahead with the reason,',
        'keep a smaller loaf at ¥400, and track weekly sales.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'weak-yen': {
    quiz: [
      {
        q: 'The rate moves from ¥110 to ¥150 per dollar. Has the yen become stronger or weaker?',
        o: ['Stronger: the number went up', 'Weaker: each dollar now costs more yen', 'Neither: only the dollar changed', 'Stronger for exporters, weaker for importers'],
        a: 1,
        why: 'More yen per dollar means each yen buys less: a weaker yen (円安).'
      },
      {
        q: 'Minato Robotics sells a machine for $50,000. At ¥150 per dollar, how many yen does it receive?',
        o: ['¥5.5M', '¥5.0M', '¥7.5M', '¥15M'],
        a: 2,
        why: '$50,000 × 150 = ¥7,500,000, up from ¥5.5M at ¥110, for the same machine.'
      },
      {
        q: 'Sakura Foods locks ¥140 per dollar with a forward contract. Six months later the spot rate is ¥130. What happened?',
        o: ['It pays ¥28M a month, more than the ¥26M it would have paid unhedged', 'It pays ¥26M because the contract follows the market', 'It pays nothing for six months', 'It earns a profit of ¥2M'],
        a: 0,
        why: 'A forward fixes the rate whatever happens: $200,000 × 140 = ¥28M. Hedging buys certainty, not a better price.'
      },
      {
        q: 'Which business usually <b>gains</b> from a weaker yen?',
        o: ['A supermarket chain that imports most of its food', 'A household paying for imported fuel', 'A café that buys imported beans', 'A hotel in Kyoto that serves many overseas visitors'],
        a: 3,
        why: 'A weak yen makes Japan cheaper for visitors, so tourism businesses tend to gain. The others buy in dollars and pay more.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You advise a Japanese online shop that buys $100,000 of goods from the US each month and sells only in Japan with a 20% margin. Show what a move from ¥140 to ¥155 does to its yen costs, and suggest three responses.',
      hint: 'Cost in yen = dollars × rate. Compare the extra cost with the margin. Think: price, supplier, hedge.',
      solution: [
        '# Model answer',
        'Cost: $100,000 × 140 = ¥14.0M → × 155 = ¥15.5M (+¥1.5M a month, +10.7%)',
        'With a 20% margin, most of the profit is at risk.',
        '',
        '1. Hedge part of the next 3–6 months of purchases',
        '2. Raise prices on items with less price-sensitive buyers',
        '3. Add Japanese or Asian suppliers paid in yen',
        'Plan with a range (¥130–¥160), not one forecast;',
        'check hedging products and rules with the bank.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'rate-rise': {
    quiz: [
      {
        q: 'Tanaka Metal has a ¥100M variable loan. The rate goes from 1.0% to 1.5%. What is the yearly interest now?',
        o: ['¥1.0M', '¥1.05M', '¥15M', '¥1.5M'],
        a: 3,
        why: '¥100M × 1.5% = ¥1.5M a year, up ¥0.5M from ¥1.0M.'
      },
      {
        q: 'Operating profit is ¥6M and interest is ¥1.5M. What is the interest cover?',
        o: ['4.0×', '6.0×', '1.5×', '9.0×'],
        a: 0,
        why: 'Interest cover = profit ÷ interest = 6 ÷ 1.5 = 4.0×. Banks watch this ratio to judge how safely a firm can pay.'
      },
      {
        q: 'The loan rate moved from 1.0% to 1.5%. Which description is correct?',
        o: ['A 0.5% rise in the interest bill', 'A 1.5 percentage point rise', 'A 0.5 percentage point rise, which is a 50% rise in the interest bill', 'No change in the interest bill'],
        a: 2,
        why: 'Rates differ by 0.5 percentage point, but the interest bill grows by 50% (from ¥1.0M to ¥1.5M).'
      },
      {
        q: 'A variable home loan contract delays payment changes. What does that mean for the extra interest?',
        o: ['It is forgiven by the bank', 'It is still owed: more of each payment goes to interest, and a balance may remain later', 'It is paid by the government', 'It is turned into a fixed rate automatically'],
        a: 1,
        why: 'Delayed is not forgiven. Payment rules differ by contract, so borrowers should read theirs and check with the lender.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small design studio has a ¥20M variable loan at 1.2%, operating profit of ¥3M, and wants to buy ¥5M of equipment expected to earn 3% a year. Run a stress test at 2.2% and give advice on the loan and the purchase.',
      hint: 'Interest = loan × rate. Cover = profit ÷ interest. Compare the equipment’s 3% return with the borrowing rate plus a margin for risk.',
      solution: [
        '# Model answer',
        'Now: ¥20M × 1.2% = ¥240,000 → cover 3M ÷ 0.24M = 12.5×',
        'Stress: ¥20M × 2.2% = ¥440,000 → cover ≈ 6.8× (still healthy)',
        'Equipment: earns 3%; borrowing at 2.2% leaves only 0.8 point.',
        '',
        'Advice: the loan is safe even at +1 point.',
        'Buy the equipment only if its return is reliable or it',
        'brings new clients; otherwise wait, lease, or pay cash.',
        'Consider fixing part of the loan if rates keep rising.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
