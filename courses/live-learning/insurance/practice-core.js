/* Insurance track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'risk-pooling': {
    quiz: [
      { q: '1,000 households each have a 1% yearly chance of a ¥3,000,000 fire. What is the <b>pure premium</b> per household?',
        o: ['¥3,000', '¥30,000', '¥42,000', '¥300,000'], a: 1,
        why: 'Expected loss = 1,000 × 1% × ¥3,000,000 = ¥30,000,000; split across 1,000 households that is ¥30,000. ¥42,000 is the full premium after expenses and margin.' },
      { q: 'Why does a pool of 1,000 households give more <b>predictable</b> results than a pool of 10?',
        o: ['Large pools have fewer fires per household', 'The law of large numbers: actual results stay closer to the average', 'Large pools can charge higher premiums', 'Regulators require large pools'], a: 1,
        why: 'The chance of a fire is the same for each household. With many independent risks, the yearly total stays close to the expected value, so the cost per member barely moves.' },
      { q: 'Which three parts make up the premium in the lesson?',
        o: ['Claims, taxes and dividends', 'Deductible, limit and exclusions', 'Pure premium, expenses and margin', 'Commission, reserves and capital'], a: 2,
        why: 'Premium = pure premium (expected claims) + expenses (sales, admin, claims handling) + margin (profit and a cushion).' },
      { q: 'Low-risk households leave the pool because ¥42,000 feels too expensive. What is this called?',
        o: ['Moral hazard', 'Indemnity', 'Reinsurance', 'Adverse selection'], a: 3,
        why: 'Adverse selection: the people who stay are the riskier ones, so prices must rise. Moral hazard is different: insured people taking less care.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A bicycle co-op of 2,000 members wants theft cover. About 3% of bikes are stolen each year, and the average bike costs ¥60,000. Expenses are ¥600 per member and the co-op wants a ¥300 margin. Work out the premium, and say one risk to the pool.',
      hint: 'Start with the expected number of thefts, then the expected loss, then divide by members. Then think about who is most eager to join.',
      solution: 'Expected thefts = 2,000 × 3% = 60. Expected loss = 60 × ¥60,000 = ¥3,600,000. Pure premium = ¥3,600,000 ÷ 2,000 = ¥1,800. Premium = ¥1,800 + ¥600 + ¥300 = ¥2,700 a year.\nRisk: adverse selection. Members who park in risky places or own expensive bikes join first. Fixes: a higher price for bikes over a value, a lock requirement (moral hazard) and a small deductible.',
      lang: 'notes'
    }
  },
  'life-vs-non-life': {
    quiz: [
      { q: 'Which product belongs to <b>non-life</b> (損害保険) insurance?',
        o: ['Term life', 'Fire insurance on a home', 'An individual annuity', 'Whole life'], a: 1,
        why: 'Non-life covers things and liability: motor, fire, liability, marine. Term life, whole life and annuities are life insurance.' },
      { q: 'A motor claim: repair ¥400,000, deductible ¥50,000, limit ¥10,000,000. What does the insurer pay?',
        o: ['¥400,000', '¥450,000', '¥350,000', '¥10,000,000'], a: 2,
        why: 'Payment = min(loss − deductible, limit) = min(¥350,000, ¥10,000,000) = ¥350,000.' },
      { q: 'What does the <b>indemnity</b> principle mean?',
        o: ['The insured is put back where they were, no better off', 'The insurer always pays the full sum insured', 'The customer pays the first part of every claim', 'Claims must be paid within 30 days'], a: 0,
        why: 'Non-life cover pays the actual loss so nobody profits from a claim. Life cover pays an agreed sum instead, because a life cannot be valued.' },
      { q: 'In Japan, what is the <b>third sector</b> (第三分野)?',
        o: ['Reinsurance between insurers', 'Government earthquake cover', 'Insurance sold by banks', 'Medical, cancer and nursing-care cover that both kinds of insurer may sell'], a: 3,
        why: 'The third sector sits between life and non-life: it covers people’s health and care, and both life and non-life insurers may sell it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend owns a car and a flat, is 35, has a child, and asks “Which insurance do I need, and which kind is each?” List 3–4 covers, mark each life / non-life / third sector, and say what each pays.',
      hint: 'Think about the things they own, the harm they could cause to others, and what happens to the family if they die or fall ill.',
      solution: '1. Motor insurance (non-life): damage to others (liability) and to their own car, minus any deductible.\n2. Home fire insurance (non-life): rebuilds or repairs the flat and contents up to the sum insured. Earthquake cover in Japan is a separate add-on.\n3. Term life (life): a fixed sum to the family if they die during the term, while the child is young.\n4. Medical cover (third sector): a daily amount or lump sum for hospital stays or surgery.',
      lang: 'notes'
    }
  },
  'insurer-value-chain': {
    quiz: [
      { q: 'Which order matches the insurance <b>value chain</b>?',
        o: ['Claims → product → distribution → underwriting', 'Product → distribution → underwriting → policy admin → claims', 'Underwriting → product → claims → distribution', 'Distribution → claims → product → policy admin'], a: 1,
        why: 'Design the product, sell it, decide whether to accept each risk, administer the policy, and finally pay claims. Reinsurance and investment work behind the chain.' },
      { q: 'What is the <b>float</b>?',
        o: ['Money the insurer holds between receiving premiums and paying claims', 'The insurer’s profit for the year', 'The deductible the customer pays', 'Money borrowed from a reinsurer'], a: 0,
        why: 'Premiums arrive before claims are paid. That money belongs to future claims, and the insurer invests it safely in the meantime.' },
      { q: 'Premiums ¥100bn, claims ¥65bn, expenses ¥30bn. What is the <b>underwriting result</b>?',
        o: ['+¥35bn', '+¥9bn', '−¥5bn', '+¥5bn'], a: 3,
        why: 'Underwriting result = 100 − 65 − 30 = +5. Adding investment income of 4 gives a profit of 9, but that is not the underwriting result.' },
      { q: 'An insurer cuts prices to grow fast, expecting investment income to cover underwriting losses. What is the main risk?',
        o: ['None: investment income always covers it', 'Commission rates will fall', 'A bad claims year or weak markets leave it with losses it cannot cover', 'Reinsurers must pay the losses'], a: 2,
        why: 'Investment income is small compared with premiums (4 vs 100 in the lesson). A combined ratio of 110% wipes it out. Price for risk first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join a new insurer as a business analyst. Draw its value chain on one page and, for each step, write one system and one KPI the step owns.',
      hint: 'Use the five steps of the lesson, then add reinsurance and investment underneath. A KPI should be a number the step’s team can move.',
      solution: 'Product: product/pricing tool; KPI: profit margin per product.\nDistribution: agent portal, CRM; KPI: new premium per channel, commission ratio.\nUnderwriting: rating and rules engine; KPI: quote-to-bind rate, loss ratio of new business.\nPolicy admin: policy administration system, billing; KPI: renewal rate, cost per policy.\nClaims: claims system; KPI: claims cycle time, customer satisfaction, loss ratio.\nBehind: reinsurance system (KPI: cost of reinsurance), investment system (KPI: investment yield).',
      lang: 'notes'
    }
  }
});
