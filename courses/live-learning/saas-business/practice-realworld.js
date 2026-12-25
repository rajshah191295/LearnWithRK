/* SaaS Business track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (fictional companies and example prices). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'churn-rescue': {
    quiz: [
      { q: 'What is the best first step when a client says “our churn is too high”?', o: ['Build the features customers asked for', 'Cut prices for everyone', 'Split churn by behaviour and cohort to find where customers fail', 'Hire more salespeople'], a: 2,
        why: 'Data shows where the problem is. Solutions chosen before the diagnosis often fix the wrong thing.' },
      { q: '40% of customers activate and churn 1%; the rest churn 6%. What is blended monthly churn?', o: ['4.0%', '3.5%', '2.5%', '7.0%'], a: 0,
        why: '0.4 × 1% + 0.6 × 6% = 4.0%.' },
      { q: 'Monthly churn falls from 4.0% to 2.5%. What happens to average customer lifetime?', o: ['25 → 30 months', 'It stays the same', '40 → 25 months', '25 → 40 months'], a: 3,
        why: 'Lifetime ≈ 1 ÷ churn: 1 ÷ 0.04 = 25 months, 1 ÷ 0.025 = 40 months.' },
      { q: 'How do you show the fix worked?', o: ['One strong month of sales', 'Compare cohorts before and after the fix over the same months', 'Ask the sales team', 'Count support tickets only'], a: 1,
        why: 'Cohorts compare like with like. Check that activation moved first, then churn, across several cohorts.' }
    ],
    tryit: {
      task: '<b>Run the diagnosis.</b> A client’s HR SaaS loses 3% of customers a month. You have usage data and can interview ten customers who left. Write your plan for the first two weeks: what you split, what you ask, and what result would prove a fix.',
      hint: 'Look for one early action that separates customers who stay from those who leave.',
      solution: 'Week 1: split cohorts by early actions (employees imported, first payroll run, admins invited) and compare churn. Week 2: interview leavers about the first month. Pick the action with the biggest churn gap as the activation metric, design a fix for it, and agree that success means higher activation and lower churn in two or three new cohorts.',
      lang: 'notes'
    }
  },
  'japan-saas-market': {
    quiz: [
      { q: 'What is ringi (稟議)?', o: ['A Japanese tax form', 'A written proposal approved in turn by several managers', 'A type of reseller contract', 'A government security list'], a: 1,
        why: 'Ringi documents pass through several approvers before a purchase, so sales must supply the cost, effect and risk details they need.' },
      { q: 'Since October 2023, what do Japanese business buyers need on invoices to claim consumption tax credits?', o: ['A hanko stamp', 'A bank logo', 'An English translation', 'The seller’s qualified invoice registration number'], a: 3,
        why: 'Under the qualified invoice system, invoices must carry the issuer’s registration number and required details.' },
      { q: 'A partner keeps 25% of a ¥1,200k deal. What does the vendor net?', o: ['¥900k', '¥300k', '¥1,200k', '¥960k'], a: 0,
        why: '¥1,200k × 75% = ¥900k. Partners cost margin but bring reach and trust.' },
      { q: 'Why can a pitch in February fail even if the buyer likes the product?', o: ['February is a public holiday', 'Japanese law forbids contracts in February', 'Many budgets for an April fiscal year are already set', 'Invoices cannot be issued in February'], a: 2,
        why: 'Many companies set next year’s budget in January to March for an April start. A late pitch may wait a year.' }
    ],
    tryit: {
      task: '<b>Plan a Japan launch.</b> A European project-management SaaS sells by credit card, monthly, in English. Its Japanese trial users rarely pay. List six changes for the next year, and say which partner type you would look for.',
      hint: 'Think how Japanese companies approve, pay and trust a new vendor.',
      solution: '1) Japanese UI, documents and support hours. 2) Invoice and bank-transfer payment with qualified invoices. 3) Yearly contracts timed to April budgets. 4) Ringi-ready materials: cost, effect, security answers. 5) A proof-of-concept package and two local reference customers. 6) Data in a Japan region if asked. Partner: a system integrator or reseller that already sells to the target industry.',
      lang: 'notes'
    }
  },
  'board-tradeoff': {
    quiz: [
      { q: 'Growth is 30% and operating margin −15%. What is the Rule of 40 score?', o: ['45', '−15', '15', '40'], a: 2,
        why: '30 + (−15) = 15, well below 40.' },
      { q: 'Net burn ¥150M; net new ARR ¥300M. What is the burn multiple?', o: ['2.0', '0.5', '150', '0.15'], a: 1,
        why: 'Burn multiple = net burn ÷ net new ARR = 150 ÷ 300 = 0.5. Lower is more efficient.' },
      { q: 'Cash ¥600M; burn ¥400M a year. Runway?', o: ['18 months', '24 months', '6 months', '48 months'], a: 0,
        why: 'Monthly burn ≈ ¥33.3M; 600 ÷ 33.3 = 18 months.' },
      { q: 'Plans B and C both score 30 on the Rule of 40. Why might the board pick C?', o: ['C has the lowest burn', 'C needs no review', 'B is illegal', 'C keeps more growth with long runway, if retention improves; a trigger protects the downside'], a: 3,
        why: 'Equal scores hide different shapes. C keeps growth and runway, and a trigger (NRR by Q2) switches to B if it fails.' }
    ],
    tryit: {
      task: '<b>Advise the board.</b> A SaaS has ARR ¥500M, growth 50%, margin −45%, cash ¥300M. Work out the Rule of 40 score, the burn, the runway and the burn multiple (net new ARR = growth × ARR). Recommend a plan with one trigger.',
      hint: 'Burn ≈ −margin × ¥500M of revenue.',
      solution: 'Rule of 40 = 50 − 45 = 5. Burn ≈ ¥225M a year; runway = 300 ÷ 18.75 = 16 months. Net new ARR ¥250M; burn multiple = 0.9. Efficient growth but a short runway: slow hiring to cut burn toward ¥100M, focus on retention, and set a trigger such as “raise or cut further if runway falls below 12 months”.',
      lang: 'notes'
    }
  }
});
