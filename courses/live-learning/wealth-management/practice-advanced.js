/* Asset & Wealth Management track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match advanced.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'conduct-fees': {
    quiz: [
      { q: 'A ¥10 m client switches funds every year with a 3.3% sales charge and a 1.65% ongoing fee. What is the yearly cost, ignoring markets?', o: ['¥165,000', '¥330,000', '¥495,000', '¥1,485,000'], a: 2,
        why: '3.3% + 1.65% = 4.95% of ¥10 m = ¥495,000 a year. ¥1,485,000 is the three-year total.' },
      { q: 'Which pay plan is most likely to create a conflict of interest for advisers?', o: ['Bonus based on sales charges collected', 'Fixed salary plus a client-satisfaction bonus', 'Pay linked to client assets kept over years', 'Team bonus tied to low complaint levels'], a: 0,
        why: 'Pay tied to sales charges rewards switching, whether or not it helps the client.' },
      { q: 'What is churning?', o: ['Rebalancing back to target', 'Frequent trading or switching that mainly earns the seller fees', 'Moving from active to index funds', 'Paying distributions monthly'], a: 1,
        why: 'Churning (回転売買) is excessive switching for the seller\'s benefit. Rebalancing follows the client\'s plan.' },
      { q: 'Which KPI do many Japanese distributors publish to show customer-oriented conduct?', o: ['Number of new funds launched', 'Total sales charges collected', 'Share of clients with a gain on their funds', 'Number of branches'], a: 2,
        why: 'Outcome KPIs, such as the share of clients in profit, show whether clients are better off, not how much was sold.' }
    ],
    tryit: {
      task: '<b>Review a file.</b> A 70-year-old client moved ¥5 m between three active funds in 14 months, each time with a 3.3% sales charge. The file says "client requested". Write the three questions compliance should ask and the possible outcomes.',
      hint: 'Think suitability, disclosure in yen, and who benefited. Elderly clients need extra care.',
      solution: 'Questions:\n1. Suitability: what client goal did each switch serve, and was it recorded at the time?\n2. Disclosure: was the cost shown in yen (about ¥165,000 per switch) before each trade?\n3. Conflict: did the adviser\'s pay rise with these sales, and was a second person involved, given the client\'s age?\nOutcomes: if the reasons are weak, refund the charges, retrain or discipline the adviser, and add an alert for repeated switching by elderly clients.',
      lang: 'notes'
    }
  },
  'portfolio-risk': {
    quiz: [
      { q: 'Equity volatility is 20% and bonds 5%. With correlation +1, what is a 60 / 40 portfolio\'s volatility?', o: ['12.6%', '14.0%', '11.1%', '25.0%'], a: 1,
        why: 'Only with correlation +1 does portfolio volatility equal the weighted average: 60% × 20 + 40% × 5 = 14.0%.' },
      { q: 'A one-year 95% VaR is ¥20 m. What does that mean?', o: ['The portfolio can never lose more than ¥20 m', 'The average loss is ¥20 m', 'In about one year in twenty, the loss could be ¥20 m or more', 'The portfolio will lose ¥20 m this year'], a: 2,
        why: 'VaR is a threshold, not a worst case. Losses beyond it happen about 5% of the time, and can be much larger.' },
      { q: 'A portfolio rose to ¥115 m, fell to ¥92 m, then recovered to ¥110 m. What was the maximum drawdown?', o: ['−20%', '−8%', '−4%', '−23%'], a: 0,
        why: '(115 − 92) ÷ 115 = 20%. Drawdown is measured from the peak, not from the start.' },
      { q: 'Why are stress tests used alongside VaR?', o: ['They are required instead of VaR', 'They capture rare, extreme scenarios that VaR can hide', 'They measure fees', 'They remove the need for limits'], a: 1,
        why: 'VaR leans on normal-looking history. Stress tests ask "what if?" about crashes and correlation breakdowns.' }
    ],
    tryit: {
      task: '<b>Explain risk to a client.</b> A client holds ¥50 m at 60 / 40 (volatility about 12.6%). Write three short sentences for the client: a normal bad year, a crisis scenario (equity −30%, bonds +2%), and what drawdown means.',
      hint: 'Use yen. VaR 95% ≈ 1.645 × volatility. Stress loss = 60% × −30 + 40% × +2.',
      solution: '1. "In about one year in twenty, the portfolio could fall about 21% (around ¥10 m) or more."\n2. "In a crash with equity −30% and bonds +2%, it would fall about 17.2%, about ¥8.6 m."\n3. "Drawdown is the fall from the highest point: if it reaches ¥60 m and drops to ¥48 m, that is a 20% drawdown, even if you are still above what you put in."',
      lang: 'notes'
    }
  },
  'robo-ai': {
    quiz: [
      { q: 'A ¥1,000,000 account at 60 / 40 sees equity rise 30% and bonds stay flat. What is the new equity weight?', o: ['60.0%', '78.0%', '66.1%', '63.0%'], a: 2,
        why: 'Equity ¥780,000 of ¥1,180,000 total = 66.1%, outside a ±5-point band.' },
      { q: 'To rebalance that account to 60 / 40, how much equity should be sold?', o: ['¥72,000', '¥180,000', '¥60,000', '¥108,000'], a: 0,
        why: 'Target equity = 60% × ¥1,180,000 = ¥708,000. Sell ¥780,000 − ¥708,000 = ¥72,000 and buy bonds.' },
      { q: 'Which AI use case is the lowest risk to start with in a wealth firm?', o: ['Sending AI-written advice straight to clients', 'Letting AI choose products for each client', 'Drafting meeting summaries that the adviser checks', 'Approving accounts automatically'], a: 2,
        why: 'Internal drafts reviewed by a person save time without letting an unchecked model give advice.' },
      { q: 'Why do robo-advisers use a tolerance band instead of rebalancing every day?', o: ['Regulators forbid daily trading', 'To avoid trading costs and tax on tiny moves', 'Because funds price weekly', 'To increase revenue'], a: 1,
        why: 'Small drifts hardly change risk; trading them away would cost more than it helps.' }
    ],
    tryit: {
      task: '<b>Write an AI policy.</b> A wealth firm wants advisers to use a generative AI tool for meeting notes and client e-mails. Write five rules for its usage policy.',
      hint: 'Think: who approves, what data may go in, logging, testing, and what the AI must never do.',
      solution: '1. Only the firm-approved tool, inside firm systems; no client data in public AI services.\n2. A licensed adviser reviews and approves every note and client message before saving or sending.\n3. The AI never recommends products or gives advice on its own; suitability stays with the adviser.\n4. Prompts and outputs are logged for audit and complaints.\n5. Before each release the tool is tested on past cases; an owner reviews errors and overrides every month.',
      lang: 'notes'
    }
  }
});
