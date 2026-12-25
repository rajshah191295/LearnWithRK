/* Asset & Wealth Management track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match intermediate.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'front-to-back': {
    quiz: [
      { q: 'Where is a fund\'s single-company limit checked before an order reaches the market?', o: ['In the custodian\'s settlement system', 'In the OMS, by pre-trade compliance', 'In the ABOR at month end', 'By the broker after execution'], a: 1,
        why: 'Pre-trade compliance in the OMS blocks orders that would break fund or legal limits, before anything is traded.' },
      { q: 'Japanese shares bought on a Monday normally settle on which day?', o: ['Monday (T+0)', 'Tuesday (T+1)', 'Wednesday (T+2)', 'Friday (T+4)'], a: 2,
        why: 'Japanese shares settle two business days after the trade date: T+2.' },
      { q: 'What is the main purpose of daily reconciliation?', o: ['To pick the best broker', 'To prove our positions and cash agree with the custodian\'s', 'To calculate the sales charge', 'To approve new funds'], a: 1,
        why: 'Reconciliation compares the manager\'s books with the custodian\'s. A break must be explained and fixed before it becomes a loss.' },
      { q: 'Why do many managers keep both an IBOR and an ABOR?', o: ['Traders need live positions; the official NAV needs a controlled end-of-day book', 'One is for equities, one for bonds', 'The law requires two copies of every trade', 'One is in yen, one in dollars'], a: 0,
        why: 'The IBOR shows positions as trades happen; the ABOR is the controlled book of record used for the NAV and accounts.' }
    ],
    tryit: {
      task: '<b>Trace a break.</b> The fund\'s IBOR shows 20,000 Kitahama Robotics shares, but on T+2 the custodian reports 16,000. List the likely causes in order and who you would contact first.',
      hint: 'Think along the chain: execution, matching, settlement. Which step could leave 4,000 shares missing?',
      solution: '1. Partial settlement: one fill (4,000 shares) failed to settle, for example the broker could not deliver. Check the settlement status with the custodian first.\n2. Matching problem: one of the three fills was confirmed with different details and did not settle. Check with the broker.\n3. Booking error: a fill booked twice or to the wrong account in our IBOR.\nAction: open a break ticket, contact the custodian, then the broker; record the cause and fix the booking or chase delivery.',
      lang: 'notes'
    }
  },
  'onboarding': {
    quiz: [
      { q: 'Five risk answers score 4, 3, 3, 4 and 2. With bands 14–17 = Balanced, which band applies?', o: ['Cautious', 'Balanced', 'Growth', 'Adventurous'], a: 1,
        why: '4 + 3 + 3 + 4 + 2 = 16, which falls in 14–17: Balanced.' },
      { q: 'A client scores Growth on the questionnaire but has no emergency savings. What should the adviser do?', o: ['Use Growth: the client chose it', 'Move up to Adventurous for higher returns', 'Refuse to advise at all', 'Use a lower band, because capacity for loss is low'], a: 3,
        why: 'When willingness and capacity disagree, use the lower. A client who cannot afford a loss should not hold a high-risk portfolio.' },
      { q: 'Which check belongs to KYC rather than to the risk profile?', o: ['Source of funds and sanctions screening', 'Reaction to a 20% fall', 'Investment horizon', 'Share of savings invested'], a: 0,
        why: 'KYC is about who the client is and where the money comes from (anti-money-laundering). The others measure risk.' },
      { q: 'What must a suitability record show?', o: ['Only the client\'s signature', 'The adviser\'s sales target', 'The facts, the profile, the product and why it suits the client', 'The fund\'s past five years of returns'], a: 2,
        why: 'A record must explain the reasoning: who the client is, their profile, what was recommended and why it fits.' }
    ],
    tryit: {
      task: '<b>Profile a client.</b> Mr Sato, 62, retires in 3 years and has ¥30 m and a company pension. Answers: horizon 3 years (score 1), has held funds (3), "would sell after a 20% fall" (1), income steady until retirement (3), invests about 30% of savings (4). Bands as in the lesson. Which band and model, and what would you record?',
      hint: 'Add the scores and find the band. Then think about the short horizon as capacity for loss.',
      solution: 'Score 1 + 3 + 1 + 3 + 4 = 12: Cautious (10–13).\nCapacity: he needs part of the money in 3 years, so keep that part in cash or short bonds; Cautious fits, nothing higher.\nRecord: goal (income from 65), horizon, score 12, Cautious model, the reason (short horizon, would sell after a fall), costs in yen, the review date and a new check at retirement.',
      lang: 'notes'
    }
  },
  'perf-attribution': {
    quiz: [
      { q: 'Fund weights 70 / 30 return 10% and 2%. What is the fund\'s return?', o: ['6.0%', '7.6%', '12.0%', '8.4%'], a: 1,
        why: '70% × 10 + 30% × 2 = 7 + 0.6 = 7.6%.' },
      { q: 'The fund held 10% more equity than the benchmark, and equity beat the total benchmark. Which effect does this create?', o: ['A positive allocation effect', 'A negative selection effect', 'No effect at all', 'A currency effect'], a: 0,
        why: 'Allocation rewards being overweight in segments that beat the total benchmark: +10% × (8.0 − 6.0) = +0.2%.' },
      { q: 'Which return should you use to judge the manager, whatever the timing of client deposits?', o: ['Money-weighted return', 'Gross dividend yield', 'Time-weighted return', 'The best single month'], a: 2,
        why: 'A time-weighted return removes the effect of client flows. Money-weighted shows one client\'s actual experience.' },
      { q: 'The fund made 7.6% before a 0.8% fee; the benchmark made 6.0%. How far ahead were clients?', o: ['1.6%', '0.8%', '2.4%', '0%'], a: 1,
        why: 'Clients earn the net return: 7.6 − 0.8 = 6.8%, which is 0.8% ahead of the benchmark.' }
    ],
    tryit: {
      task: '<b>Explain a result.</b> A fund held equity 50% / bonds 50% against a 60 / 40 benchmark. Fund segment returns: equity 9%, bonds 3%. Index returns: equity 10%, bonds 2%. Work out the fund return, the benchmark return, and the allocation, selection and interaction effects.',
      hint: 'Benchmark total first. Allocation uses (fund w − bench w) × (index return − total bench). Selection uses bench w × (fund − index).',
      solution: 'Fund: 50% × 9 + 50% × 3 = 6.0%. Benchmark: 60% × 10 + 40% × 2 = 6.8%. Excess −0.8%.\nAllocation: equity −10% × (10 − 6.8) = −0.32; bonds +10% × (2 − 6.8) = −0.48; total −0.80.\nSelection: equity 60% × (9 − 10) = −0.60; bonds 40% × (3 − 2) = +0.40; total −0.20.\nInteraction: equity −10% × −1 = +0.10; bonds +10% × +1 = +0.10; total +0.20.\nCheck: −0.80 − 0.20 + 0.20 = −0.80. Being underweight equity in a strong equity year cost the most.',
      lang: 'notes'
    }
  }
});
