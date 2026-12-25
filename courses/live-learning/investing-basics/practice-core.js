/* Financial Investing Basics track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. General education, not financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-invest': {
    quiz: [
      { q: 'Prices rise 2% a year. Mika keeps ¥1,000,000 in cash at home for 20 years. What happens?',
        o: ['She still has ¥1,000,000, but it buys about a third less', 'She loses ¥333,000 in yen', 'Nothing: cash has no risk', 'It buys more, because cash is safe'], a: 0,
        why: 'The number of yen stays the same, but the basket that cost ¥1,000 now costs ¥1,486, so the money buys about 673 baskets instead of 1,000.' },
      { q: 'An investment grows 4% in a year while prices rise 2%. What is the rough real return?',
        o: ['6%', '4%', '2%', '−2%'], a: 2,
        why: 'Real return ≈ return − inflation = 4% − 2% = 2%. That is how much more you can actually buy.' },
      { q: 'Which money is the <b>worst</b> fit for investing in shares?',
        o: ['A pension pot for 30 years from now', 'Next spring’s deposit for a new flat', 'A child’s fund for 18 years from now', 'Spare savings with no plan for 15 years'], a: 1,
        why: 'Money needed within a year or two can be hit by a bad year at exactly the wrong time. Keep it in cash or deposits.' },
      { q: 'In the lesson’s example path the average was about 4%, yet 6 of 20 years fell. What does that teach?',
        o: ['The example is wrong', 'Investing is a fixed 4% a year', 'Falls mean you chose badly', 'An average return hides uneven years; the end value is never certain'], a: 3,
        why: 'Average returns describe a long period. Individual years can be far above or below, which is why only long-term money should be invested.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your friend Kenji (fictional) has ¥2,000,000 in a savings account paying almost nothing. He plans a wedding in 18 months (about ¥800,000) and has no other plans for the money. He asks: “Should I invest all of it?” Write a short reply using this lesson. Education, not advice.',
      hint: 'Split the money by <b>when</b> it is needed. Think about an emergency cushion too.',
      solution: 'Split by time, not by mood.\n1. Wedding in 18 months (¥800,000): keep in deposits. A bad year could land right before the wedding.\n2. Emergency cushion (say ¥600,000, a few months of costs): keep in cash.\n3. The rest (about ¥600,000) is long-term money: it could be invested, where inflation would otherwise eat it slowly.\nThis is general education; Kenji should check his own situation and official sources.',
      lang: 'notes'
    }
  },
  'compound': {
    quiz: [
      { q: '¥100,000 grows 5% a year. How much growth does year 2 add?',
        o: ['¥5,000', '¥5,250', '¥10,000', '¥10,250'], a: 1,
        why: 'Year 1 makes it ¥105,000. Year 2 adds 5% of ¥105,000 = ¥5,250. The extra ¥250 is growth on earlier growth.' },
      { q: 'Ren pays ¥30,000 a month for 30 years at 5% and ends with about ¥25.0M. How much did he pay in?',
        o: ['¥25.0M', '¥14.2M', '¥10.8M', '¥3.6M'], a: 2,
        why: '¥30,000 × 12 × 30 = ¥10,800,000. The other ¥14.2M is growth, more than he paid in.' },
      { q: 'Using the Rule of 72, about how long does money take to double at 6% a year?',
        o: ['6 years', '72 years', '7.2 years', '12 years'], a: 3,
        why: '72 ÷ 6 = 12 years. It is a rough guide that works well for rates of a few percent.' },
      { q: 'Sato starts 10 years later than Ren and pays twice as much each month. Why does he still end with less?',
        o: ['His early payments had less time to compound', 'Paying more lowers the rate', 'The Rule of 72 punishes late starters', 'He paid in less money in total'], a: 0,
        why: 'Sato paid ¥14.4M in total and Ren ¥10.8M, so Sato paid more, yet Ren’s money had 30 years to grow instead of 20. Time does more work than the monthly amount.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A seminar flyer (fictional) says: “Our plan doubles your money in 4 years!” Use the Rule of 72 to judge the claim and write two questions you would ask before going further.',
      hint: 'Rearrange the rule: rate ≈ 72 ÷ years to double.',
      solution: '72 ÷ 4 = 18% a year, every year. That is far above what broad markets have usually delivered over long periods, so it suggests high risk, leverage, or a misleading claim.\nQuestions: (1) What exactly does the money buy, and what happens in a bad year? (2) What are all the fees, and is the firm registered with the Financial Services Agency (check the official list)?',
      lang: 'notes'
    }
  },
  'risk-return': {
    quiz: [
      { q: 'In this lesson, what does <b>risk</b> mean?',
        o: ['The chance the fund company disappears', 'How widely returns swing around their average', 'Any investment with a fee', 'Only the risk of losing everything'], a: 1,
        why: 'Here risk means volatility: the size of the ups and downs. Bumpy’s years ranged from −20% to +25%; Steady’s never moved.' },
      { q: 'An investment gains 50% one year and loses 50% the next. ¥1,000,000 becomes…',
        o: ['¥1,000,000', '¥1,250,000', '¥500,000', '¥750,000'], a: 3,
        why: '¥1,000,000 × 1.5 = ¥1,500,000, then × 0.5 = ¥750,000. The average return is 0%, but swings cost growth.' },
      { q: 'Which statement is <b>true</b>?',
        o: ['Higher risk guarantees a higher return', 'Stocks never fall for more than a year', 'Higher risk means a higher expected return, but results can disappoint for years', 'Deposits always beat stocks'], a: 2,
        why: 'Risk is rewarded only on average and over long periods, and never with certainty.' },
      { q: 'Aya (fictional) needs her money for university fees next April. Which fund fits better?',
        o: ['Steady Fund: small, predictable growth', 'Bumpy Fund: higher average', 'Half Bumpy, half borrowed money', 'Whichever went up most last year'], a: 0,
        why: 'With a short horizon, a −20% year could land right before the fees are due. Predictability matters more than a higher average.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You compare two fictional funds over 10 years. Fund A: average +7% a year, worst year −30%. Fund B: average +5% a year, worst year −8%. Your colleague Mei, 28, saves for retirement but sold everything in panic during a 15% fall last year. Which fund would you explain as a better fit for her, and why?',
      hint: 'Think about both her time horizon and her behaviour in a fall.',
      solution: 'Her horizon is long, which on paper favours A. But she sold during a 15% fall, so a −30% year would probably make her sell again and lock in the loss. B’s smaller swings make it more likely she stays invested, and staying invested matters more than a 2-point higher average she would not actually get.\nSuggest B (or a mix), and a written plan for what she does in a fall. General education, not advice.',
      lang: 'notes'
    }
  }
});
