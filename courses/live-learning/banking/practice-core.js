/* Banking track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Kaede Bank, ¥ billion). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'bank-balance-sheet': {
    quiz: [
      { q: 'On a bank\'s balance sheet, where does your savings deposit appear?',
        o: ['As an asset, because the bank holds the cash', 'As a liability, because the bank owes it back to you', 'As equity, because savers fund the bank', 'Nowhere: deposits are kept off the balance sheet'], a: 1,
        why: 'A deposit is the bank\'s promise to repay you, so it is a liability. The cash it brought in is an asset, and most of it has been lent out.' },
      { q: 'Kaede Bank has total assets of 1,000 and equity of 80. What is its equity ratio?',
        o: ['80%', '12.5%', '0.8%', '8%'], a: 3,
        why: '80 ÷ 1,000 = 8%. The inverse, 1,000 ÷ 80 = 12.5, is the leverage multiple, not the ratio.' },
      { q: 'Loans are 650 and deposits are 800. What is the loan-to-deposit ratio?',
        o: ['About 81%', 'About 123%', '65%', '150%'], a: 0,
        why: '650 ÷ 800 = 81.25%. 123% is deposits ÷ loans, the ratio the wrong way round.' },
      { q: 'Why is maturity transformation both useful and risky?',
        o: ['It lets the bank avoid holding any cash', 'Long loans earn less than short deposits', 'Short-term deposits fund long-term loans, so a sudden run of withdrawals is hard to meet', 'It is only a risk for banks with no equity'], a: 2,
        why: 'Funding long loans with deposits that can leave at any time serves the economy, but it creates liquidity risk: hence cash and securities buffers and liquidity rules.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend says: "My bank has ¥1 trillion in assets, so my deposit is perfectly safe." Using Kaede Bank\'s balance sheet, write 3–4 sentences on what actually protects a depositor.',
      hint: 'Think about what sits between loan losses and depositors\' money, and what the bank holds in cash and securities.',
      solution: 'Size alone does not protect you. Losses on loans are absorbed first by equity (only 8% of assets at Kaede Bank), so loan quality and capital matter. Cash and securities (35% of assets here) let the bank pay out withdrawals. On top of that come regulators\' capital and liquidity rules and deposit insurance (in Japan, up to ¥10 million principal plus interest per depositor per bank for ordinary deposits).',
      lang: 'notes'
    }
  },
  'net-interest-margin': {
    quiz: [
      { q: 'Kaede Bank earns 15.1 in interest and pays 2.2. What is its net interest income?',
        o: ['17.3', '12.9', '15.1', '1.29'], a: 1,
        why: 'NII = interest earned − interest paid = 15.1 − 2.2 = 12.9. 1.29 is the NIM in percent, after dividing by earning assets.' },
      { q: 'How is net interest margin (NIM) calculated?',
        o: ['NII ÷ interest-earning assets', 'NII ÷ deposits', 'Loan rate − deposit rate on new business only', 'Interest earned ÷ interest paid'], a: 0,
        why: 'NIM spreads NII over the whole base of earning assets, so banks of different sizes can be compared. The loan-deposit rate gap is only one part of it.' },
      { q: 'In the lesson, the policy rate rises 0.25 pt. Why does NIM go up from 1.29% to 1.37%?',
        o: ['Because the bank sells all its bonds', 'Because deposits shrink', 'Because fees rise with rates', 'Because floating loans reprice faster than deposit rates'], a: 3,
        why: 'Loans moved +0.20 pt while deposits moved only +0.05 pt (a low deposit beta), so earned interest grew faster than interest paid.' },
      { q: 'Which is a real downside of rising rates for a bank?',
        o: ['NII always falls immediately', 'Fixed-rate bonds bought earlier lose market value', 'Deposit insurance stops applying', 'Loan balances fall automatically'], a: 1,
        why: 'Bond prices move opposite to rates, so a portfolio of low-yield bonds shows losses. Deposit costs also catch up and some borrowers struggle.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede Bank\'s treasurer asks: "If we raise our ordinary deposit rate by 0.10 pt more than planned (to 0.35% instead of 0.25%), what happens to NII and NIM?" Use the lesson\'s after-rise figures (NII 13.7, deposits 800, earning assets 1,000).',
      hint: 'Extra cost = deposit balance × extra rate. Subtract it from NII, then divide by earning assets.',
      solution: 'Extra cost = 800 × 0.10% = 0.8 (¥ billion). NII falls from 13.7 to 12.9, and NIM from 1.37% to 1.29%, back to where it was before the rise. The bank must weigh this against the risk of losing deposits to competitors that pay more.',
      lang: 'notes'
    }
  },
  'fees-and-profit': {
    quiz: [
      { q: 'Kaede Bank: NII 12.9, fees 4.6, expenses 11.0. What is the cost-income ratio?',
        o: ['85%', '63%', '37%', '24%'], a: 1,
        why: 'Revenue = 12.9 + 4.6 = 17.5; 11.0 ÷ 17.5 = 63%. 85% is 11.0 ÷ 12.9, which forgets fee income.' },
      { q: 'What are credit costs?',
        o: ['The interest a bank pays on its borrowing', 'Fees charged on credit cards', 'Provisions and write-offs for loans that will not be fully repaid', 'The cost of credit-rating agencies'], a: 2,
        why: 'Credit costs are money set aside for expected loan losses plus loans written off. They rise sharply in recessions.' },
      { q: 'Why do banks value fee income?',
        o: ['It does not depend much on interest rates and needs little capital', 'It is tax-free', 'Regulators require at least half of revenue from fees', 'Fees have no costs attached'], a: 0,
        why: 'Fees steady revenue through the rate cycle. They still have costs (staff, systems) and conduct risks such as mis-selling.' },
      { q: 'Revenue 17.5, expenses 11.0, credit costs 1.5. What is pretax profit?',
        o: ['6.5', '16.0', '4.6', '5.0'], a: 3,
        why: '17.5 − 11.0 = 6.5 pre-provision profit; minus 1.5 credit costs = 5.0. 6.5 stops one step too early.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede Bank\'s board wants the cost-income ratio under 60% next year. Revenue is 17.5 and expenses 11.0. Propose two concrete levers and show the numbers for one of them.',
      hint: 'The ratio has two parts: you can lower the top (expenses) or raise the bottom (revenue). Work out the expense level that gives 60% at today\'s revenue.',
      solution: 'At revenue 17.5, 60% means expenses of 10.5, so costs must fall by 0.5 (about 5%), for example by merging branches or moving paper processes to digital. Or keep expenses at 11.0 and lift revenue above 18.3 (11.0 ÷ 0.60 ≈ 18.33), for example by growing fee income from wealth sales by about 0.9. A mix of both is usually more realistic.',
      lang: 'notes'
    }
  },
  'accounts-and-ledgers': {
    quiz: [
      { q: 'Tanaka Foods pays ¥50,000 cash into its account. What is the bank\'s journal entry?',
        o: ['Debit cash, credit Tanaka\'s deposit', 'Debit Tanaka\'s deposit, credit cash', 'Credit cash, credit Tanaka\'s deposit', 'Debit interest expense, credit cash'], a: 0,
        why: 'Cash (an asset) rises with a debit; the deposit (a liability for the bank) rises with a credit. Debits equal credits.' },
      { q: 'Aoki transfers ¥30,000 to Mori at the same bank. What happens to the GL control account for customer deposits?',
        o: ['It rises by ¥30,000', 'It falls by ¥30,000', 'It does not change', 'It rises by ¥60,000'], a: 2,
        why: 'One deposit is debited and another credited by the same amount, so the total of all deposits stays at ¥995,000.' },
      { q: 'What is the daily interest accrual on ¥1,045,000 at 0.2% a year (365-day basis)?',
        o: ['About ¥2,090', 'About ¥57.3', 'About ¥0.57', 'About ¥5.73'], a: 3,
        why: '1,045,000 × 0.002 ÷ 365 ≈ 5.73. ¥2,090 is the full year\'s interest.' },
      { q: 'At end of day the GL shows ¥1,055,000 but the sub-ledger totals ¥1,045,000. What should operations do?',
        o: ['Edit the GL balance down to match', 'Find the cause of the ¥10,000 break and post an approved correcting entry', 'Ignore it if it is under 1%', 'Wait for next month\'s close'], a: 1,
        why: 'A break must be explained and corrected with a new, approved entry that leaves an audit trail, never by editing balances.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the journal entries for these two events at Kaede Bank: (1) Mori Ken withdraws ¥20,000 at the bank\'s own ATM; (2) the bank pays Aoki Yui ¥90 of interest into her account. Then say whether the GL deposits total goes up or down for each.',
      hint: 'Ask for each line: is this an asset or a liability for the bank, and is it going up or down?',
      solution: '(1) Debit deposit · Mori ¥20,000 / credit cash ¥20,000: deposits go down by ¥20,000 and so does cash. (2) Debit interest payable (or interest expense) ¥90 / credit deposit · Aoki ¥90: deposits go up by ¥90. In both, debits equal credits.',
      lang: 'notes'
    }
  }
});
