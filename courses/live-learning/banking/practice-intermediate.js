/* Banking track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'loan-lifecycle': {
    quiz: [
      { q: 'Hinode Bakery borrows ¥12,000,000 at 2.4% a year, paid monthly. What is the interest part of the first payment?',
        o: ['¥288,000', '¥212,440', '¥24,000', '¥2,400'], a: 2,
        why: '12,000,000 × 2.4% ÷ 12 = 24,000. ¥288,000 is a full year of interest; ¥212,440 is the whole monthly payment.' },
      { q: 'With equal monthly payments, what happens to the principal part over time?',
        o: ['It grows, because the interest part shrinks as the balance falls', 'It stays the same every month', 'It shrinks, because interest grows', 'It is paid only in the last month'], a: 0,
        why: 'Interest is charged on a falling balance, so a fixed payment puts more toward principal each month: 188,440 → 188,817 → 189,195.' },
      { q: 'Kaede Bank has 9 (¥ bn) of loans 90+ days late out of a 650 book. What is the NPL ratio?',
        o: ['0.9%', '7.2%', '9%', '1.4%'], a: 3,
        why: '9 ÷ 650 = 1.38%, about 1.4%. Only the 90+ bucket counts here; adding the 1–90 day buckets would mix arrears with NPLs.' },
      { q: 'A scorecard gives 62 points with cut-offs 70+ approve, 50–69 refer, below 50 decline. What happens?',
        o: ['Automatic approval', 'The application goes to a credit officer to decide', 'Automatic decline', 'The loan is booked at a higher rate automatically'], a: 1,
        why: 'The refer band sends borderline cases to a person, who can look at things the scorecard does not see.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You run collections at Kaede Bank. Last month 25 (¥ bn) of loans were 1–30 days late; this month 10 of them moved to 31–60 days. Propose a simple early-warning measure and two actions for the 1–30 day bucket.',
      hint: 'Think about the share that "rolls" to the next bucket, and what contact works best early.',
      solution: 'Track the roll rate: 10 ÷ 25 = 40% of the 1–30 day bucket rolled forward, which is high. Actions: (1) contact every 1–30 day borrower within a few days by SMS, call or the relationship manager, and offer a short payment plan; (2) flag business borrowers with falling deposits or late tax payments before they miss a payment. Report the roll rate monthly next to the NPL ratio.',
      lang: 'notes'
    }
  },
  'core-banking-architecture': {
    quiz: [
      { q: 'Which system is the system of record for account balances?',
        o: ['The CRM', 'The mobile app', 'The data warehouse', 'The core banking system'], a: 3,
        why: 'The core holds the official balances. The app shows them, the data warehouse keeps a copy for analysis, and the CRM holds relationship data.' },
      { q: 'What is the main job of the integration layer (API gateway / ESB)?',
        o: ['To store customer balances', 'To route, secure and translate requests between channels and back-end systems', 'To run the end-of-day batch', 'To replace the general ledger'], a: 1,
        why: 'It decouples channels from the core, handling security, routing and format conversion in one place.' },
      { q: 'Which task typically runs in the end-of-day batch?',
        o: ['Daily interest accrual and GL updates', 'Checking an ATM PIN', 'Showing a balance in the app', 'Approving a card payment at a shop'], a: 0,
        why: 'Bulk jobs such as interest, fees, ledger posting and statements run at night; the others are online, real-time tasks.' },
      { q: 'In a Japanese bank, what does 情報系 (jouhoukei) refer to?',
        o: ['The core accounting system', 'Links to external networks such as Zengin', 'Data and analytics systems such as the data warehouse', 'Branch and ATM channels'], a: 2,
        why: '勘定系 is the core, 対外系 the external links, 情報系 the data and information systems, チャネル系 the channels.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede Bank wants to give a fintech partner read-only access to customers\' balances (with consent). Sketch where the new API sits in the architecture and list three things it must handle.',
      hint: 'Do not connect the partner to the core directly. Think about security, consent and load.',
      solution: 'Expose the API through the integration layer (API gateway), which calls the core\'s balance service. It must handle: (1) strong authentication of the partner and the customer\'s consent (for example OAuth tokens with scopes and expiry); (2) rate limits and caching so partner traffic cannot slow the core; (3) logging and monitoring for audit, and versioning so the core can change behind a stable interface.',
      lang: 'notes'
    }
  },
  'payments-and-clearing': {
    quiz: [
      { q: 'Yamada sees Ito\'s ¥80,000 within seconds. When do Kaede Bank and Minato Bank actually settle?',
        o: ['Before Ito\'s account is debited', 'At the same instant, always', 'Later, through their accounts at the central bank', 'Never: banks do not pay each other'], a: 2,
        why: 'The customer credit happens first; interbank settlement happens later (or at once with RTGS) across central-bank accounts.' },
      { q: 'Gross payments between three banks total 1,900 (¥ million); net settlement moves 100. How much less is that?',
        o: ['95% less', '19% less', '5% less', '100% less'], a: 0,
        why: '1 − 100 ÷ 1,900 ≈ 0.947, so about 95% less money has to move.' },
      { q: 'What is the main trade-off of RTGS compared with deferred net settlement?',
        o: ['RTGS is slower for customers', 'RTGS removes settlement risk but needs more liquidity', 'RTGS cannot handle large payments', 'RTGS needs no central bank'], a: 1,
        why: 'Each payment settles individually and finally, so there is no risk between banks, but each one needs funds at the moment it is sent.' },
      { q: 'What does the Zengin system do?',
        o: ['It issues bank notes', 'It sets interest rates', 'It supervises banks', 'It carries domestic interbank credit transfers in Japan'], a: 3,
        why: 'Zengin clears domestic transfers between banks; settlement is through BOJ-NET. The BOJ sets policy rates and the FSA supervises.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add one more payment to the lesson: Hikari Bank pays Kaede Bank 120 (¥ million). Work out the new net position of each bank and the total that moves at settlement.',
      hint: 'Only Kaede and Hikari change. Received adds, paid subtracts. Net positions must still sum to zero.',
      solution: 'Kaede: −50 + 120 = +70. Minato: −50 (unchanged). Hikari: +100 − 120 = −20. Check: 70 − 50 − 20 = 0. At settlement Minato pays 50 and Hikari pays 20; Kaede receives 70. Total moved: 70.',
      lang: 'notes'
    }
  },
  'banking-kpis': {
    quiz: [
      { q: 'Kaede Bank has net profit of 3.5 and equity of 80 (¥ bn). What is its ROE?',
        o: ['0.35%', '6.3%', '4.4%', '22.9%'], a: 2,
        why: '3.5 ÷ 80 = 4.375%, about 4.4%. 0.35% is ROA (3.5 ÷ assets of 1,000).' },
      { q: 'Minato Bank has a cost-income ratio of 72% and Kaede 63%. What does that tell you?',
        o: ['Minato is more profitable', 'Kaede spends less of each yen of revenue on running costs', 'Kaede has fewer bad loans', 'Minato has more capital'], a: 1,
        why: 'Cost-income measures efficiency only. Bad loans show in the NPL ratio, capital in the capital ratio.' },
      { q: 'Which KPI is mainly about safety rather than profitability?',
        o: ['Capital ratio', 'NIM', 'ROE', 'Cost-income ratio'], a: 0,
        why: 'The capital ratio measures the loss-absorbing cushion against risk-weighted assets. NIM, ROE and cost-income are profitability measures.' },
      { q: 'A bank reports a very high loan-to-deposit ratio of 140%. What is the main concern?',
        o: ['It has too much idle cash', 'Its NIM must be low', 'Its capital ratio is too high', 'It depends heavily on market funding that can dry up'], a: 3,
        why: 'Loans larger than deposits must be funded elsewhere, often by short-term market borrowing, which can disappear in stress.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a three-sentence summary of Kaede Bank\'s KPIs for its board, using the lesson\'s dashboard and the Minato comparison. Say one strength, one weakness and one thing to watch.',
      hint: 'Group the KPIs into profitability and safety, then pick the most important number in each.',
      solution: 'Strength: Kaede is safer and more efficient than its peer, with an NPL ratio of 1.4% (Minato 2.1%), a 10.5% capital ratio and a 63% cost-income ratio (Minato 72%). Weakness: ROE of 4.4% is below a typical cost of capital, because the margin is thin (NIM 1.29%) and costs are still high. Watch: NIM as rates rise, and the cost-income ratio as we invest in IT.',
      lang: 'notes'
    }
  }
});
