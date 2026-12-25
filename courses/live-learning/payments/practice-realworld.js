/* Payments & Cards track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (realworld.js). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pay-outage': {
    quiz: [
      { q: 'Why did the error-rate alert not fire when acquirer A started timing out?', o: ['The alert was switched off', 'Timeouts were returned to shops as declines, so errors looked normal', 'Acquirer A sent no traffic', 'Errors are only counted daily'], a: 1,
        why: 'Many payment failures look like declines. An alert on approval rate per acquirer caught it.' },
      { q: 'A payment timed out. What is its status?', o: ['Declined', 'Approved', 'Refunded', 'Unknown: the issuer may have approved it'], a: 3,
        why: 'Treat it as unknown: query or reverse it, and retry only with the same idempotency key.' },
      { q: '7 minutes at 200 payments a minute with approvals down from 93% to 61%. How many payments failed?', o: ['448', '1,400', '268', '854'], a: 0,
        why: '7 × 200 × (0.93 − 0.61) = 1,400 × 0.32 = 448.' },
      { q: 'What does a blameless review focus on?', o: ['Which engineer made the mistake', 'Refunding every customer', 'System causes and actions with owners', 'Changing acquirers for good'], a: 2,
        why: 'It asks why the system allowed the failure, and fixes that: failover rules, safe retries, practice.' }
    ],
    tryit: {
      task: '<b>Write the alert.</b> Write one alert rule and one automatic action that would have cut this outage from 7 minutes to about 2.',
      hint: 'What should be measured, per what, for how long, and what should the router do?',
      solution: 'Alert: approval rate per acquirer, over a 1-minute window, compared with the same hour last week; fire when it is more than 15 points lower for 2 minutes in a row, and page on-call. Action: the router moves new traffic for that acquirer to the backup acquirer at once, keeps a small share on the first one as a probe, and moves traffic back in steps when the probe recovers.',
      lang: 'notes'
    }
  },
  'pay-japan': {
    quiz: [
      { q: 'Which card brand is Japan’s own international brand?', o: ['Visa', 'JCB', 'Mastercard', 'UnionPay'], a: 1,
        why: 'JCB is a Japanese brand accepted internationally, and common on Japanese cards.' },
      { q: 'In a merchant-presented (MPM) QR payment…', o: ['the shopper shows a code to a scanner', 'the shop taps an IC card', 'the shop shows a code and the shopper scans it with the wallet app', 'the shopper pays at a convenience store'], a: 2,
        why: 'MPM suits small shops: a printed code is cheap. In CPM the shopper shows the code.' },
      { q: 'What is konbini payment for an online order?', o: ['The shopper pays cash at a convenience store with a payment number', 'A card payment at a store terminal', 'A QR wallet top-up', 'Cash paid to the courier'], a: 0,
        why: 'The shop is told when the payment is made, so it should hold stock until then or until the deadline.' },
      { q: 'What cashless goal did Japan’s government set in 2018?', o: ['20% by 2020', '80% by 2025', '100% by 2030', '40% by 2025'], a: 3,
        why: 'The 2018 goal was 40% of consumer spending cashless by 2025, with a higher long-term ambition.' }
    ],
    tryit: {
      task: '<b>Advise a client.</b> A European fashion brand opens a Japanese online shop with cards only. Write a short note on which payment methods to add and why.',
      hint: 'Think about shoppers who prefer not to type a card online.',
      solution: 'Keep credit cards, including JCB, with EMV 3-D Secure. Add a popular QR code wallet, konbini payment for shoppers who prefer cash (hold stock until paid, with a deadline), and consider cash on delivery and carrier billing for younger or careful buyers. Use the Japanese names shoppers know, show any fees up front, and pick a PSP that offers these methods in one integration.',
      lang: 'notes'
    }
  },
  'pay-psp-choice': {
    quiz: [
      { q: 'On ¥1,000,000,000 of attempts, PSP B approves 94% at about 2.5%. What are its yearly fees?', o: ['¥25,000,000', '¥27,600,000', '¥23,500,000', '¥9,100,000'], a: 2,
        why: 'Approved: 94% × ¥1,000,000,000 = ¥940,000,000. Fees: 2.5% = ¥23,500,000.' },
      { q: 'Why are the ¥20,000,000 of extra approved sales counted as only ¥5,000,000 of gain?', o: ['Only their margin (25%) is profit', 'Tax takes 75%', 'The PSP keeps the rest', 'Half are refunded'], a: 0,
        why: 'Extra sales also bring cost of goods. Their value to the business is the gross margin.' },
      { q: 'A yearly gain of ¥9,100,000 and a one-off cost of ¥6,000,000 give a payback of about…', o: ['3 months', '12 months', '18 months', '8 months'], a: 3,
        why: '12 × 6.0 ÷ 9.1 ≈ 7.9, so about 8 months.' },
      { q: 'What is the safest way to move saved cards to the new PSP?', o: ['Export them to a spreadsheet', 'A vault-to-vault token migration under PCI DSS', 'Ask every customer to re-enter the card', 'Keep charging through the old PSP forever'], a: 1,
        why: 'PSPs move card data securely between vaults, so subscribers keep paying without re-entering cards.' }
    ],
    tryit: {
      task: '<b>Run the numbers.</b> A third offer, PSP C, charges a blended 2.7% and approves 93% of the same ¥1,000,000,000 of attempts. Compare it with PSP A (92%, 3.0%) using a 25% margin.',
      hint: 'Compute approved sales, fees, the fee saving and the margin on extra sales.',
      solution: 'C approves ¥930,000,000; fees 2.7% = ¥25,110,000. A: ¥920,000,000 approved, fees ¥27,600,000. Fee saving ¥2,490,000. Extra sales ¥10,000,000 × 25% = ¥2,500,000 margin. Gain about ¥4,990,000 a year, less than PSP B’s ¥9,100,000, so B is still the better offer if it meets the must-haves.',
      lang: 'notes'
    }
  }
});
