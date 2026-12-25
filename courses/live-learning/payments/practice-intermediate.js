/* Payments & Cards track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (intermediate.js). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pay-psp-stack': {
    quiz: [
      { q: 'Why does the shop’s server send an idempotency key with each payment request?', o: ['To encrypt the card number', 'So a retried request can never charge the customer twice', 'To choose the acquirer', 'To speed up the issuer'], a: 1,
        why: 'If the same key arrives again, the PSP returns the first result instead of creating a second payment.' },
      { q: 'In the latency budget of 720 ms, where is most of the time spent?', o: ['In the risk engine', 'In the PSP’s router', 'Acquirer → network → issuer and back', 'In the shop’s checkout page'], a: 2,
        why: 'About 620 ms of the 720 ms is outside the PSP, at the acquirer, network and issuer.' },
      { q: 'What is the ledger’s job in a PSP?', o: ['A double-entry record of every amount owed, fee and refund', 'Storing card numbers', 'Sending webhooks', 'Scoring fraud'], a: 0,
        why: 'The message flow must be fast; the ledger must be exact. Payouts, reconciliation and reports all read from it.' },
      { q: 'Why does the router send foreign cards to acquirer B?', o: ['B is always cheaper', 'Foreign cards cannot use acquirer A by law', 'B stores the tokens', 'B is better for foreign cards and also serves as a backup route'], a: 3,
        why: 'Routing picks the acquirer by cost, approval rate and health. Here B handles foreign cards well and takes traffic if A is unhealthy.' }
    ],
    tryit: {
      task: '<b>Draw it.</b> In six boxes, sketch the path of one online card payment at a PSP, from the shopper’s browser to the shop’s order being marked paid. Name what each box does in a few words.',
      hint: 'Two halves: the fast message flow, then what happens after the answer.',
      solution: '1 Checkout with hosted fields → card goes to the token vault. 2 API gateway: checks the shop, idempotency key, input. 3 Risk engine: fraud score. 4 Router: picks acquirer A or B, which asks the issuer through the network. 5 Ledger: records the result in double entry. 6 Webhook: tells the shop’s server, which marks the order paid. Later: settlement files, reconciliation and payouts.',
      lang: 'notes'
    }
  },
  'pay-tokens': {
    quiz: [
      { q: 'What is the main benefit of a PSP token for the shop?', o: ['It works at every PSP', 'It survives a reissued card', 'It removes the need for 3-D Secure', 'Card numbers stay in the PSP’s vault, so far fewer of the shop’s systems fall under PCI DSS'], a: 3,
        why: 'The shop stores only the token; a stolen token is useless outside that PSP.' },
      { q: 'Aoi’s card is replaced with a new number. Which token keeps working without her doing anything?', o: ['A network token', 'A PSP token', 'Both stop working', 'Neither: tokens never expire'], a: 0,
        why: 'The card network relinks its network token to the new card. A PSP token still points to the old number.' },
      { q: 'Hinoki Beans has 10,000 renewals: 600 fail with cards on file, 350 with network tokens, ¥2,400 each. How much is kept a month?', o: ['¥840,000', '¥600,000', '¥1,440,000', '¥250,000'], a: 1,
        why: '600 − 350 = 250 more renewals succeed; 250 × ¥2,400 = ¥600,000 a month.' },
      { q: 'Which operation must be tightly limited to the vault, with access control and logs?', o: ['Creating a token', 'Charging a token', 'Detokenisation: turning a token back into a card number', 'Showing the last four digits'], a: 2,
        why: 'Detokenisation brings back the real card number, so it is the most sensitive step.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A subscription box company stores card numbers in its own database “to make renewals easy”. Write a short plan to change this, in three steps.',
      hint: 'Think about who should hold the card numbers and which kind of token helps renewals most.',
      solution: '1 Move to the PSP’s vault: send the stored numbers to the PSP through its secure migration process and keep only tokens, then delete the numbers and the backups that held them. 2 Ask the PSP for network tokens on all saved cards, so reissued cards keep renewing. 3 Shrink PCI scope: use hosted fields for new cards so numbers never reach your servers, and limit who can ask for detokenisation.',
      lang: 'notes'
    }
  },
  'pay-recon': {
    quiz: [
      { q: 'Order #106 is marked paid but is not in the settlement file. What is the likely cause?', o: ['A chargeback', 'It was authorised but never captured, so the hold expired', 'A refund', 'The bank was late'], a: 1,
        why: 'Without capture, a sale is never cleared or settled, so it never appears in the file.' },
      { q: 'Sales ¥38,000, fees ¥1,235, a ¥4,000 chargeback and a ¥1,500 fee. What is the payout?', o: ['¥36,765', '¥32,765', '¥38,000', '¥31,265'], a: 3,
        why: '¥38,000 − ¥1,235 − ¥4,000 − ¥1,500 = ¥31,265, which matches the bank deposit.' },
      { q: 'Why should finance book card sales gross, not just the net deposit?', o: ['Booking only the net hides the real card fee and chargeback costs', 'It makes the bank balance higher', 'Tax law forbids net amounts', 'The PSP requires it'], a: 0,
        why: 'Sales, fees and chargebacks as separate lines show what payments really cost.' },
      { q: 'What does a daily match rate of 80% with 2 open breaks tell you?', o: ['20% of the money is lost', 'The PSP made errors', 'Some items are not yet explained; each break needs an owner and a deadline', 'Nothing; only monthly totals matter'], a: 2,
        why: 'Breaks are not necessarily losses, but unexplained ones age into money nobody can find.' }
    ],
    tryit: {
      task: '<b>Reconcile it.</b> Orders: #201 ¥5,000, #202 ¥7,000, #203 ¥3,000. The settlement file shows sales #201 and #203, a refund of ¥2,000 for #188, and fees of 3.25%. The bank shows ¥5,740. Is the cash matched, and what are the breaks?',
      hint: 'Fees apply to the sales in the file. Then subtract the refund.',
      solution: 'File sales: ¥5,000 + ¥3,000 = ¥8,000. Fees: 3.25% = ¥260. Refund: −¥2,000. Payout: ¥8,000 − ¥260 − ¥2,000 = ¥5,740, which matches the bank, so cash is matched. Breaks: #202 (¥7,000) is not in the file: check whether it was captured. The refund for #188 has no record in the orders system: check who issued it and book it.',
      lang: 'notes'
    }
  },
  'pay-kpis': {
    quiz: [
      { q: '20,000 attempts, 18,400 approved first time, 300 more won back by smart retries. What is the approval rate after retries?', o: ['92.0%', '93.5%', '94.0%', '91.5%'], a: 1,
        why: '(18,400 + 300) ÷ 20,000 = 18,700 ÷ 20,000 = 93.5%.' },
      { q: 'Which declines should never be retried?', o: ['Hard declines, such as a stolen or closed card', 'Soft declines', 'Timeouts with the same idempotency key', 'Declines from a busy issuer'], a: 0,
        why: 'Hard declines will not succeed, and networks penalise merchants that keep retrying them.' },
      { q: 'Fraud losses of ¥299,200 on ¥149,600,000 of volume are how many basis points?', o: ['2 bps', '200 bps', '0.2 bps', '20 bps'], a: 3,
        why: '1 bp = 0.01%. ¥299,200 ÷ ¥149,600,000 = 0.2% = 20 bps.' },
      { q: 'The team tightens fraud rules and fraud bps falls. What should they check next?', o: ['Nothing; lower fraud is always better', 'The uptime', 'The approval rate, because good customers may now be declined', 'The MDR'], a: 2,
        why: 'Fraud and approvals pull against each other. Read them together, with cost of acceptance.' }
    ],
    tryit: {
      task: '<b>Build a dashboard.</b> Choose the six KPIs you would put on a payments dashboard for an online shop, with a formula and a “good looks like” note for each.',
      hint: 'Cover revenue, cost, risk and engineering.',
      solution: 'Approval rate = approved ÷ attempts (watch by issuer, card type, acquirer). Cost of acceptance = (fees + fraud + dispute fees) ÷ volume. Fraud bps = fraud losses ÷ volume × 10,000. Chargeback ratio = chargebacks ÷ sales, well below the network thresholds. p95 latency of the payment call, under about a second. Uptime of the payment path, such as 99.95% or better. Read approval next to fraud and cost.',
      lang: 'notes'
    }
  }
});
