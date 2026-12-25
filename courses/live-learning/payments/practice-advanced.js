/* Payments & Cards track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (advanced.js). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pay-3ds': {
    quiz: [
      { q: 'In a frictionless 3-D Secure flow, what does the shopper see?', o: ['A one-time code', 'Nothing extra: the issuer authenticates from the data', 'A bank app prompt', 'A CAPTCHA from the shop'], a: 1,
        why: 'The issuer scores the device, browser and order data and approves silently when the risk is low.' },
      { q: 'An authenticated 3DS payment later turns out to be fraud. Who usually bears the loss?', o: ['The merchant', 'The card network', 'The issuer', 'The shopper'], a: 2,
        why: 'That is the liability shift: authentication moves fraud liability from the merchant to the issuer in most cases.' },
      { q: 'If 15% of challenged shoppers give up, how many of 10,000 are lost when everyone is challenged, and when only 8% are?', o: ['1,500 and 120', '1,500 and 800', '800 and 120', '150 and 12'], a: 0,
        why: 'Everyone: 15% × 10,000 = 1,500. Risk-based: 15% × 800 = 120.' },
      { q: 'Which dispute is usually NOT covered by the 3DS liability shift?', o: ['A stolen card used online', 'A fraud chargeback on an authenticated payment', 'A card-not-present fraud claim', 'Goods not received'], a: 3,
        why: 'The shift is about fraud. Service disputes such as “not received” still land on the merchant.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese online shop has no 3-D Secure and its challenge-everything trial lost many shoppers. Propose a 3DS setup in three points.',
      hint: 'Data quality, who gets challenged, and what you measure.',
      solution: '1 Turn on EMV 3DS for all online card payments, as the Japanese card security guidelines ask, and send full device, address and account data so issuers can approve frictionlessly. 2 Let the issuer decide on risk rather than forcing challenges; use your own fraud score to request a challenge only for risky orders. 3 Measure the frictionless rate, the challenge rate and the drop-off at challenge by issuer, plus fraud chargebacks, every week.',
      lang: 'notes'
    }
  },
  'pay-fraud-ml': {
    quiz: [
      { q: 'A missed fraud costs ¥9,500 and a blocked good order ¥2,400. “Block 90+” stops 30 of 50 frauds and blocks 20 good orders. What is the total cost?', o: ['¥285,000', '¥190,000', '¥238,000', '¥48,000'], a: 2,
        why: 'Missed: 20 × ¥9,500 = ¥190,000. Blocked good: 20 × ¥2,400 = ¥48,000. Total ¥238,000.' },
      { q: 'Why is accuracy a poor way to judge this fraud model?', o: ['With 0.5% fraud, approving everything is already 99.5% accurate', 'Accuracy cannot be computed for scores', 'Accuracy ignores the threshold', 'Regulators forbid it'], a: 0,
        why: 'Rare events make accuracy misleading. Judge the model by the cost of its mistakes at a chosen cut.' },
      { q: 'What does the middle band (70–89) do in the three-band design?', o: ['Blocks the order', 'Approves without checks', 'Sends it to manual review only', 'Sends it to a 3DS challenge, which fraudsters usually fail'], a: 3,
        why: 'Challenging instead of blocking keeps most good shoppers and stops most fraud, cutting the cost to ¥181,600.' },
      { q: 'Why is a fraud model hard to monitor?', o: ['Scores change every second', 'Fraud labels arrive weeks later as chargebacks, and patterns drift', 'Models cannot be retrained', 'Reason codes hide the score'], a: 1,
        why: 'Late labels and changing fraud tactics mean the model and its cut must be re-checked regularly.' }
    ],
    tryit: {
      task: '<b>Work it out.</b> For “Block 80+” the model stops 38 of the 50 frauds and blocks 70 good orders. Using ¥9,500 per missed fraud and ¥2,400 per blocked good order, is it better than “Block 90+” (¥238,000)?',
      hint: 'Count the missed frauds first.',
      solution: 'Missed fraud: 50 − 38 = 12 × ¥9,500 = ¥114,000. Blocked good: 70 × ¥2,400 = ¥168,000. Total ¥282,000, which is worse than ¥238,000 for Block 90+. A middle band with a 3DS challenge is still the better design.',
      lang: 'notes'
    }
  },
  'pay-disputes': {
    quiz: [
      { q: 'What is representment?', o: ['The cardholder’s first complaint', 'The merchant’s answer to a chargeback, with evidence', 'A refund', 'The network’s final ruling'], a: 1,
        why: 'The merchant sends evidence that answers the reason code, before the network’s deadline.' },
      { q: 'Hinoki Beans had 40 disputes on 12,000 sales. What is its chargeback ratio?', o: ['0.33%', '3.3%', '0.04%', '33%'], a: 0,
        why: '40 ÷ 12,000 = 0.0033 = 0.33%.' },
      { q: 'Why can a quick refund be better than waiting for a chargeback?', o: ['Refunds are free of interchange', 'Refunds hide the sale from finance', 'A refund has no chargeback fee and does not count towards the chargeback ratio', 'A refund can be reversed later'], a: 2,
        why: 'Chargebacks cost a fee and hurt the ratio that networks monitor. A fair refund avoids both.' },
      { q: 'What usually causes “friendly fraud”?', o: ['Stolen card numbers', 'A data breach', 'A PSP outage', 'A real buyer who forgot, regrets, or whose family member bought'], a: 3,
        why: 'Clear statement descriptors and easy contact pages cut these disputes.' }
    ],
    tryit: {
      task: '<b>Write the evidence pack.</b> A customer disputes a ¥12,000 order with reason “goods not received”. List the evidence you would send.',
      hint: 'Answer the reason code itself, not every possible doubt.',
      solution: 'Order details with date, amount and shipping address; the carrier’s tracking record showing delivery to that address, with date and a delivery photo or signature; proof the address matches the customer’s past successful orders; any messages with the customer after delivery; and the shop’s delivery terms. Send it before the deadline, and keep it short and clearly labelled.',
      lang: 'notes'
    }
  },
  'pay-regulation': {
    quiz: [
      { q: 'Who sets PCI DSS?', o: ['Japan’s Financial Services Agency', 'The European Union', 'The PCI Security Standards Council, founded by the card brands', 'Each PSP for itself'], a: 2,
        why: 'PCI DSS is an industry standard enforced through card brand and acquirer contracts, not a law.' },
      { q: 'A shop uses the PSP’s hosted fields, so card data never touches its servers. Which self-assessment usually fits?', o: ['SAQ A', 'SAQ D', 'A full on-site audit', 'No PCI DSS duties at all'], a: 0,
        why: 'SAQ A is for merchants that fully outsource card data entry. Duties shrink but do not disappear.' },
      { q: 'Under EU PSD2, strong customer authentication asks for…', o: ['A password and a username', 'A signature on the receipt', 'Three passwords', 'Two of three factors: knowledge, possession and inherence'], a: 3,
        why: 'Something you know, something you have, something you are: any two, with exemptions such as low value or low risk.' },
      { q: 'Which Japanese law covers prepaid payment instruments and funds transfer services, and so most QR wallets?', o: ['The Installment Sales Act', 'The Payment Services Act', 'The Banking Act only', 'The APPI'], a: 1,
        why: 'The Installment Sales Act covers credit card transactions; the Payment Services Act covers prepaid instruments and funds transfer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A start-up wants to accept cards on its new Japanese online shop. List four compliance points to plan for before launch.',
      hint: 'Card data, authentication, the law for card merchants, and personal data.',
      solution: '1 PCI DSS: use the PSP’s hosted fields and tokens so card numbers never touch your servers (SAQ A), and never log full numbers. 2 Authentication: EMV 3-D Secure for online card payments, as the card security guidelines ask. 3 Installment Sales Act: do not keep card numbers, cooperate with the acquirer’s merchant screening and fraud measures. 4 Privacy: follow the APPI, collect only needed data, and mask card numbers on screens and in logs.',
      lang: 'notes'
    }
  }
});
