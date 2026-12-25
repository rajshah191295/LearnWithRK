/* Financial Investing Basics track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. Tax rules as of 2026.
 * General education, not financial or tax advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'allocation': {
    quiz: [
      { q: 'Fumi starts at 60/40 with ¥1,000,000. Stocks rise 30%, bonds 2%. What is the stock share now?',
        o: ['60%', 'About 65.7%', '70%', 'About 78%'], a: 1,
        why: 'Stocks ¥780,000, bonds ¥408,000, total ¥1,188,000. ¥780,000 ÷ ¥1,188,000 ≈ 65.7%.' },
      { q: 'To rebalance back to 60/40, what does Fumi do?',
        o: ['Sell about ¥67,200 of stocks and buy bonds', 'Buy more stocks', 'Sell all bonds', 'Nothing: drift fixes itself'], a: 0,
        why: 'The target stock amount is 60% of ¥1,188,000 = ¥712,800, so ¥780,000 − ¥712,800 = ¥67,200 moves to bonds.' },
      { q: 'What is the main purpose of rebalancing?',
        o: ['To beat the market every year', 'To avoid all losses', 'To keep the portfolio at the risk level you chose', 'To reduce fund fees'], a: 2,
        why: 'Without it, a portfolio drifts towards more stocks after good years, just when a fall would hurt most. It can lower returns in a long rise.' },
      { q: 'Which is usually the cheapest way to fix drift in a taxable account?',
        o: ['Sell the winners every month', 'Switch funds often', 'Move everything to cash', 'Direct new money to the part that is under target'], a: 3,
        why: 'New money can rebalance without selling, so there are no sales costs and no tax on gains.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Taro (fictional), 45, chose 70% stocks / 30% bonds. After a strong year he has ¥8,000,000 in stocks and ¥2,000,000 in bonds, and he adds ¥100,000 a month. His rule: rebalance when more than 5 points off. What is his mix, is he outside the band, and how could he fix it?',
      hint: 'Work out the stock share, compare it with 65–75%, then think about where the monthly ¥100,000 should go.',
      solution: 'Total ¥10,000,000; stocks 80%. That is 10 points above the 70% target, outside the 65–75% band.\nTarget stocks = ¥7,000,000, so about ¥1,000,000 would move to bonds.\nOptions: sell about ¥1,000,000 of stocks and buy bonds now (check tax if taxable), or put new money into bonds and sell a smaller amount. New money alone (¥100,000 a month) would take many months, so a one-off move plus new money is reasonable.',
      lang: 'notes'
    }
  },
  'market-falls': {
    quiz: [
      { q: 'A portfolio falls 35%. What gain is needed to get back to where it started?',
        o: ['35%', 'About 53.8%', '70%', '100%'], a: 1,
        why: '1 ÷ (1 − 0.35) − 1 ≈ 53.8%. Gains work on a smaller base than the loss did.' },
      { q: 'Daiki holds through the fall; Kaito sells at the bottom and buys back in month 19. In month 24, how much less does Kaito have?',
        o: ['¥160,000', 'Nothing', '¥756,000', '¥1,300,000'], a: 2,
        why: 'Daiki ¥2,160,000 vs Kaito ¥1,404,000. Selling turned a paper loss into a real one, and he missed the recovery.' },
      { q: 'Which is the best defence to set up <b>before</b> a fall?',
        o: ['An emergency fund in cash, so you never have to sell to pay bills', 'Checking prices every hour', 'Following investment tips on social media', 'Borrowing to buy more during the fall'], a: 0,
        why: 'Most forced selling comes from needing cash at the wrong moment. A cushion and a written plan prevent it.' },
      { q: 'What does <b>loss aversion</b> mean?',
        o: ['Avoiding all investments', 'Selling only at a profit', 'Losing money on purpose for tax', 'Losses feel stronger than gains of the same size'], a: 3,
        why: 'It is why a ¥100,000 fall feels worse than a ¥100,000 rise feels good, and why people sell in falls.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a one-page “fall plan” for yourself or a fictional investor, Ami, 30, who invests ¥40,000 a month for retirement. Cover: what she does if the market falls 30%, what she will not do, and what must be true beforehand.',
      hint: 'Think: before (cushion, automation), during (actions and non-actions), and when she would change the plan.',
      solution: 'Before: emergency fund of about 6 months of costs in cash; the ¥40,000 monthly purchase runs automatically; the mix matches her comfort.\nIn a 30% fall: keep the monthly purchase; rebalance only if the mix is more than 5 points off; check the account once a month at most.\nWill not: sell because of headlines, stop the plan, or borrow to buy more.\nChange the plan only if her life changes (job, goals, date she needs the money), not because prices moved.',
      lang: 'notes'
    }
  },
  'tax-accounts': {
    quiz: [
      { q: 'In a Japanese taxable account, what is the tax on a ¥500,000 gain (as of 2026)?',
        o: ['¥50,000', '¥75,000', '¥150,000', '¥101,575'], a: 3,
        why: '20.315% × ¥500,000 = ¥101,575: 15% income tax, 0.315% reconstruction surtax and 5% resident tax.' },
      { q: 'What does a 特定口座 with withholding (源泉徴収あり) do?',
        o: ['Makes gains tax-free', 'Lets the broker calculate and withhold the tax', 'Locks money until 60', 'Removes the yearly fund fee'], a: 1,
        why: 'The broker works out the tax on gains and withholds it, so usually no tax return is needed for that income.' },
      { q: 'Which is <b>true</b> about losses inside NISA?',
        o: ['They cannot be offset against gains in other accounts', 'They are refunded by the tax office', 'They can be carried forward three years', 'They lower your iDeCo fees'], a: 0,
        why: 'NISA gains are tax-free, but in exchange NISA losses do not count for tax purposes.' },
      { q: 'Kenta pays ¥20,000 a month into iDeCo. At example rates of 10% income tax and 10% resident tax, about how much less tax does he pay a year?',
        o: ['¥20,000', '¥24,000', '¥48,000', '¥240,000'], a: 2,
        why: '¥240,000 a year deducted × 20% ≈ ¥48,000. His real figure depends on his income and tax rate; the money is locked until 60 in principle.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Mio (fictional), 29, has ¥30,000 a month to invest. She may buy a flat in about 5 years and wants some long-term retirement saving too. Using this lesson, explain how she might think about a taxable account, NISA and iDeCo. Note what she should check on official sites.',
      hint: 'Compare the three on tax, access and limits. The flat money may be needed before 60.',
      solution: 'NISA first for flexible long-term money: tax-free growth, and she can withdraw for the flat if needed (though money for a purchase in 5 years is safer in deposits).\niDeCo only for money she is sure she will not need before 60: the deduction lowers her tax each year, but it is locked.\nA taxable account is for amounts above the NISA limits; gains there are taxed at 20.315%.\nCheck: the FSA NISA pages, the official iDeCo site for her contribution limit (it depends on her job and pension), and the National Tax Agency for tax details.',
      lang: 'notes'
    }
  }
});
