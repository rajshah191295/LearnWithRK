/* Economics Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'elasticity': {
    quiz: [
      {
        q: 'A latte goes from ¥500 to ¥550 (+10%) and daily cups fall from 400 to 300 (−25%). What is the price elasticity of demand?',
        o: ['0.4', '2.5', '25', '0.25'],
        a: 1,
        why: '% change in quantity ÷ % change in price = 25 ÷ 10 = 2.5. Above 1 means elastic: buyers react strongly.'
      },
      {
        q: 'Demand for salt has an elasticity of 0.2. What happens to revenue if the supermarket raises the price?',
        o: ['Revenue rises', 'Revenue falls', 'Revenue stays exactly the same', 'Revenue cannot be predicted from elasticity'],
        a: 0,
        why: 'Inelastic demand (below 1): quantity falls less than price rises. In the lesson, ¥100,000 became ¥107,800.'
      },
      {
        q: 'Which product is most likely to have <b>elastic</b> demand?',
        o: ['Tap water at home', 'A prescription medicine with no alternative', 'Petrol in the week you must drive to work', 'One brand of bottled tea among many in a store'],
        a: 3,
        why: 'Close substitutes make demand elastic: if one brand gets dearer, buyers pick another. Needs with no alternatives are inelastic.'
      },
      {
        q: 'A café cuts its price and sales rise a lot. Revenue goes up. What does that suggest?',
        o: ['Demand is inelastic', 'Demand is elastic', 'Supply is elastic', 'Elasticity is exactly 1'],
        a: 1,
        why: 'With elastic demand, a price cut raises quantity by a larger percentage, so revenue rises. With inelastic demand, a cut would lower revenue.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A gym charges ¥8,000 a month and has 500 members. Last year a ¥400 rise (+5%) lost 30 members (−6%). The owner wants another +5%. Estimate the elasticity, predict members and revenue, and give a recommendation.',
      hint: 'Elasticity = 6 ÷ 5. Apply it to the next +5%: members fall by elasticity × 5%. Compare revenue before and after.',
      solution: [
        '# Model answer',
        'Elasticity ≈ 6% ÷ 5% = 1.2 (elastic)',
        'Now: ¥8,000 × 500 = ¥4,000,000 a month',
        '+5% → ¥8,400; members −6% → 470',
        'Revenue: ¥8,400 × 470 = ¥3,948,000 (−1.3%)',
        '',
        'Recommendation: do not raise the price across the board.',
        'Try a premium plan or an off-peak plan instead,',
        'and check costs: fewer members may also lower costs.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'gdp-measure': {
    quiz: [
      {
        q: 'A farmer sells wheat for ¥100, a mill sells flour for ¥150, a bakery sells bread for ¥250. How much do these add to GDP?',
        o: ['¥500', '¥250', '¥150', '¥400'],
        a: 1,
        why: 'Only final goods count, or the sum of value added: 100 + 50 + 100 = ¥250. Adding every sale (¥500) counts the wheat three times.'
      },
      {
        q: 'Natsu Island has C = 300, I = 80, G = 100, X = 70, M = 50 (¥ billion). What is GDP?',
        o: ['¥600 billion', '¥550 billion', '¥500 billion', '¥480 billion'],
        a: 2,
        why: 'GDP = C + I + G + (X − M) = 300 + 80 + 100 + 20 = ¥500 billion. Imports are subtracted because they were made abroad.'
      },
      {
        q: 'Which of these is <b>counted</b> in Japan’s GDP this year?',
        o: ['A pension paid to a retired teacher', 'A used car sold between two people', 'Cooking dinner at home for your family', 'A new house built and sold this year'],
        a: 3,
        why: 'New production counts. Pensions are transfers, used goods were counted when made, and unpaid home work is not measured.'
      },
      {
        q: 'Nominal GDP rose 8% and prices rose 5%. Roughly what was real growth?',
        o: ['About 3%', '13%', '8%', 'About −3%'],
        a: 0,
        why: 'Real growth removes price changes: 1.08 ÷ 1.05 ≈ 1.029, about 2.9%. Most of the nominal rise came from higher prices.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A news headline says: “Country A’s GDP is twice Country B’s, so people in A are richer.” Write three questions you would ask before agreeing, and explain why each matters.',
      hint: 'Think about population, prices and what GDP leaves out.',
      solution: [
        '# Model answer',
        '1. What is GDP per person? A may simply have more people.',
        '2. Is it real, at comparable prices? Price levels and',
        '   exchange rates differ (use purchasing power parity).',
        '3. How is income shared, and what about free time,',
        '   health and the environment? GDP ignores these.',
        '',
        'Better comparison: real GDP per person, plus other',
        'measures such as life expectancy and income inequality.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'inflation-cpi': {
    quiz: [
      {
        q: 'The Mori basket cost ¥65,000 in year 1 and ¥66,950 in year 2. What is the inflation rate?',
        o: ['1.95%', '3.0%', '6.95%', '30%'],
        a: 1,
        why: '66,950 ÷ 65,000 = 1.03, so the index goes from 100 to 103.0 and inflation is 3.0%.'
      },
      {
        q: 'Rice rose 30% but added less than 1 point to inflation. Why?',
        o: ['Rice is not in the CPI basket', 'Rice prices are measured differently', 'Rice is a small share of the basket, so its weight is low', 'Other prices fell by 30%'],
        a: 2,
        why: 'Rice was ¥2,000 of ¥65,000: about 3% of spending. Its ¥600 rise adds 600 ÷ 65,000 ≈ 0.92 point. Big items move the index most.'
      },
      {
        q: 'Your wage rises 2% and prices rise 3%. What happened to your real wage?',
        o: ['It rose about 5%', 'It rose about 1%', 'It stayed the same', 'It fell about 1%'],
        a: 3,
        why: 'Real wage ≈ wage growth − inflation = 2% − 3% = −1% (exactly 1.02 ÷ 1.03 − 1 ≈ −0.97%). Your pay buys less.'
      },
      {
        q: 'Which is an example of <b>cost-push</b> inflation?',
        o: ['Energy import prices jump, and firms raise prices to cover them', 'Households spend more after a tax cut', 'People expect prices to rise, so they buy early', 'The central bank cuts interest rates'],
        a: 0,
        why: 'Cost-push starts with higher costs (energy, wages, a weak currency). Extra spending is demand-pull; expectations are a separate channel.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build your own mini basket: list 4 things you buy every month with a price last year and today (estimates are fine). Compute your personal inflation rate and say which item drives it most.',
      hint: 'Total last year, total today, divide and subtract 1. For each item, its change ÷ last year’s total gives its points.',
      solution: [
        '# Model answer (example numbers)',
        'Rent      ¥80,000 → ¥80,000   +0 pt',
        'Food      ¥40,000 → ¥42,000   +1.4 pt',
        'Transport ¥12,000 → ¥12,000   +0 pt',
        'Energy    ¥10,000 → ¥11,000   +0.7 pt',
        'Total    ¥142,000 → ¥145,000  → +2.1%',
        '',
        'Food drives it most: big weight and a 5% rise.',
        'Rent is the biggest item but did not change.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'interest-compound': {
    quiz: [
      {
        q: '¥1,000,000 earns 3% a year, compounded. Roughly what is it worth after 10 years?',
        o: ['¥1,300,000', '¥1,030,000', '¥1,343,916', '¥2,000,000'],
        a: 2,
        why: '1,000,000 × 1.03¹⁰ ≈ ¥1,343,916. Simple interest would give ¥1,300,000; the extra comes from interest on interest.'
      },
      {
        q: 'Using the rule of 72, how long does money take to double at 6% a year?',
        o: ['About 6 years', 'About 12 years', 'About 24 years', 'About 72 years'],
        a: 1,
        why: '72 ÷ 6 = 12 years. At 3% it is about 24 years.'
      },
      {
        q: 'A deposit pays 3% and inflation is 2%. What is the approximate <b>real</b> interest rate?',
        o: ['5%', '3%', '1.5%', '1%'],
        a: 3,
        why: 'Real rate ≈ nominal − inflation = 3% − 2% = 1%. That is the gain in buying power.'
      },
      {
        q: 'A ¥3,000,000 five-year loan at 4% instead of 2%: what happens to the total interest?',
        o: ['It roughly doubles (about ¥155,000 → ¥315,000)', 'It rises by 2%', 'It stays the same; only the monthly payment changes', 'It rises tenfold'],
        a: 0,
        why: 'Interest grows with the rate: about ¥155,000 at 2% and ¥314,974 at 4%. The monthly payment rises from ¥52,583 to ¥55,250.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend wants a ¥300,000 laptop now. Option 1: a shop credit plan at 15% a year for 2 years. Option 2: save ¥25,000 a month for 12 months and buy then. Compare the costs and give advice.',
      hint: 'Estimate the interest on option 1 (roughly half the loan is owed on average over two years). For option 2, the cost is waiting.',
      solution: [
        '# Model answer',
        'Option 1: ~15% × ¥300,000 × 2 years × ½ ≈ ¥45,000 interest',
        '(a precise loan formula gives about ¥49,000)',
        'Option 2: no interest; cost = a year without the laptop',
        '',
        'Advice: if the laptop is needed for income now (work,',
        'study), compare ¥45,000+ with what it earns.',
        'Otherwise save, or buy a cheaper model now.',
        'Card and shop credit rates are high: compounding works against you.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
