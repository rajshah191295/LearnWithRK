/* Insurance track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'reinsurance': {
    quiz: [
      { q: 'Under a 40% <b>quota share</b>, a ¥4,000m loss happens. How much does the reinsurer pay?',
        o: ['¥1,600m', '¥2,000m', '¥2,400m', '¥3,000m'], a: 0,
        why: 'Quota share is proportional: 40% of ¥4,000m = ¥1,600m. The cedant keeps ¥2,400m.' },
      { q: 'Under a <b>¥2,000m xs ¥1,000m</b> excess of loss, a ¥500m loss happens. What does the reinsurer pay?',
        o: ['¥200m', '¥500m', 'Nothing', '¥1,000m'], a: 2,
        why: 'The loss is below the ¥1,000m retention, so the cedant keeps all of it. Excess of loss only pays above the retention.' },
      { q: 'A typhoon causes ¥30bn of claims. The cat cover is 20 xs 5 (¥ billion). What is the insurer’s <b>net</b> loss?',
        o: ['¥5bn', '¥10bn', '¥20bn', '¥25bn'], a: 1,
        why: 'Recovery = min(30 − 5, 20) = 20. Net = 30 − 20 = 10: the first 5 plus the 5 above the top of the layer.' },
      { q: 'Tsuru Re cannot pay a recovery it owes. What happens to Kaede’s customers’ claims?',
        o: ['They are cancelled', 'The customers must claim from Tsuru Re', 'The government pays them', 'Kaede must still pay them in full'], a: 3,
        why: 'The policy is between Kaede and its customer. Reinsurance is a separate contract, so the reinsurer’s failure is Kaede’s problem: counterparty risk.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede’s board says “Reinsurance costs ¥3bn a year and we rarely recover that much. Cancel it.” Write a short reply with two arguments and one compromise.',
      hint: 'Think about what the board is really buying, and about capital and the solvency ratio from the regulation lesson.',
      solution: 'Arguments: (1) Reinsurance pays off in rare years: one typhoon like last year’s would cost ¥30bn gross but only ¥10bn net; without cover, one event could wipe out several years of profit. (2) It frees capital: without it the solvency ratio falls and Kaede would need more capital, which also costs money.\nCompromise: raise the retention (keep more of the smaller losses, which are predictable) and keep the catastrophe layers. Review the price of each layer against how often it is likely to pay.',
      lang: 'notes'
    }
  },
  'actuarial-basics': {
    quiz: [
      { q: '500 claims from 10,000 policies, total cost ¥200,000,000. What is the <b>pure premium</b>?',
        o: ['¥20,000', '¥400,000', '¥40,000', '¥2,000'], a: 0,
        why: 'Frequency 0.05 × severity ¥400,000 = ¥20,000. ¥400,000 is the severity, the average cost per claim.' },
      { q: 'Pure premium ¥20,000, fixed cost ¥3,000, variable costs 15%, profit 5%. What is the <b>gross premium</b>?',
        o: ['¥23,000', '¥27,600', '¥28,750', '¥24,000'], a: 2,
        why: '(¥20,000 + ¥3,000) ÷ (1 − 0.20) = ¥28,750. Adding 20% to ¥23,000 (¥27,600) is a common mistake: the percentages are of the final premium.' },
      { q: 'In a loss triangle, paid claims grow from 60 + 64 at 12 months to 90 + 96 at 24 months. What is the 12→24 <b>development factor</b>?',
        o: ['1.1', '1.5', '2.0', '0.67'], a: 1,
        why: '(90 + 96) ÷ (60 + 64) = 186 ÷ 124 = 1.5.' },
      { q: 'Why is the chain ladder estimate weakest for the newest accident year?',
        o: ['It has no premium yet', 'The factors are always 1.0', 'Regulators forbid it', 'It has the least paid data, and every factor is multiplied onto it'], a: 3,
        why: 'The newest year has only one data point; small errors in it and in each factor multiply. Actuaries often blend in other methods for recent years.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Repair costs are rising 6% a year. Last year’s severity was ¥400,000 and frequency 0.05. Next year’s policies start in 12 months. Estimate the new pure premium and name one more thing you would check.',
      hint: 'Trend the severity forward to the period the new price will cover, then multiply by frequency.',
      solution: 'Trend severity: ¥400,000 × 1.06 ≈ ¥424,000 (one year forward; a stricter actuary would trend to the middle of the new policy period, roughly 1.5 years).\nPure premium ≈ 0.05 × ¥424,000 = ¥21,200.\nAlso check: is frequency changing too (new safety features in cars lower it; more severe weather raises it)? And were there any very large claims in last year’s data that should be capped?',
      lang: 'notes'
    }
  },
  'fraud-detection': {
    quiz: [
      { q: 'A customer adds old scratches to a genuine accident claim. What is this?',
        o: ['Hard fraud', 'Soft fraud', 'Subrogation', 'Adverse selection'], a: 1,
        why: 'Soft fraud exaggerates a real claim. Hard fraud invents or stages the loss itself.' },
      { q: 'The model flags 400 claims; 150 of them are fraud. There were 200 fraudulent claims in total. What is the <b>recall</b>?',
        o: ['37.5%', '50%', '75%', '150%'], a: 2,
        why: 'Recall = fraud caught ÷ all fraud = 150 ÷ 200 = 75%. Precision is 150 ÷ 400 = 37.5%.' },
      { q: 'Raising the threshold from 0.3 to 0.6 usually…',
        o: ['raises precision and lowers recall', 'raises both precision and recall', 'lowers both', 'changes nothing'], a: 0,
        why: 'Fewer claims are flagged, so the flagged ones are more likely to be fraud (precision up), but more fraud slips through (recall down): 37.5% → 55% and 75% → 55% in the lesson.' },
      { q: 'What should happen when a claim gets a high fraud score?',
        o: ['Decline it automatically', 'Cancel the customer’s policy', 'Report the customer to the police at once', 'Refer it to investigators, who decide on evidence'], a: 3,
        why: 'A score is a reason to look, not proof. Investigators gather evidence and decide; this is fairer and easier to explain.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede’s new fraud model refers customers from one area of a city three times as often as others. The model does not use nationality. Write what you would investigate and do.',
      hint: 'A feature can stand in for a protected trait. Also ask whether the difference is real fraud or a pattern in the training labels.',
      solution: 'Investigate: (1) Which features drive the scores for that area: postcode, repair shops, names? Postcode may be a proxy for nationality or income. (2) Compare precision there with elsewhere: if referrals there are confirmed as fraud much less often, the model is over-flagging. (3) Check the labels: were investigators historically focused on that area?\nAct: remove or constrain proxy features, retrain on better labels, set fairness checks on false-positive rates by area, and document the change for the model risk committee.',
      lang: 'notes'
    }
  },
  'regulation-solvency': {
    quiz: [
      { q: 'Margin ¥600bn, total risk ¥400bn. What is Kaede’s <b>solvency margin ratio</b>?',
        o: ['150%', '300%', '67%', '200%'], a: 1,
        why: '600 ÷ (400 × ½) = 600 ÷ 200 = 300%.' },
      { q: 'What can happen in Japan when an insurer’s solvency margin ratio falls <b>below 200%</b>?',
        o: ['Nothing until it reaches 0%', 'Its licence is cancelled at once', 'The FSA can order early corrective action, such as an improvement plan', 'Customers can cancel without notice'], a: 2,
        why: '200% is the early corrective action line: the regulator can require a plan, with stronger measures at lower levels.' },
      { q: 'Which action <b>raises</b> the ratio?',
        o: ['Buying more reinsurance', 'Paying a large dividend', 'Moving investments into riskier shares', 'Writing much more catastrophe business'], a: 0,
        why: 'Reinsurance reduces risk (the denominator). Dividends reduce the margin; riskier assets and more cat business increase the risk.' },
      { q: 'Why is an <b>economic value-based</b> ratio more risk-sensitive?',
        o: ['It ignores interest rates', 'It uses only premium income', 'It is calculated once every ten years', 'It values assets and liabilities consistently with the market, so interest-rate risk shows'], a: 3,
        why: 'Long life liabilities change a lot in value when rates move. A market-consistent valuation makes that visible, as Solvency II and the ICS aim to do.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede wants to use a new AI model to set motor prices. List five controls the model needs before launch.',
      hint: 'Think about what a regulator, a customer and the board would each ask.',
      solution: '1. Owner and inventory entry: who is accountable, what version is live.\n2. Validation by a separate team: accuracy, stability, and a comparison with the current rating.\n3. Fairness: no protected traits or proxies; test price differences across groups.\n4. Explainability: the main factors behind a price can be explained to agents and customers.\n5. Monitoring and rollback: track loss ratio and complaints after launch, with a plan to switch back. Also check personal data use is lawful under 個人情報保護法.',
      lang: 'notes'
    }
  }
});
