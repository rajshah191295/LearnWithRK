/* Financial Investing Basics track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. General education, not financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'diversify': {
    quiz: [
      { q: 'Hana spreads ¥1,000,000 equally over 20 companies. One falls 80%. How much does she lose on it?',
        o: ['¥800,000', '¥40,000', '¥50,000', '¥200,000'], a: 1,
        why: 'Each company holds ¥50,000. 80% of ¥50,000 = ¥40,000, about 4% of her money, instead of ¥800,000 if it were all in one.' },
      { q: 'Which pair diversifies <b>best</b>?',
        o: ['Two car makers in the same country', 'Two funds that track the same index', 'An umbrella shop and an ice-cream shop', 'Two shares of the same bank'], a: 2,
        why: 'They react to the weather in opposite ways, so one’s bad year tends to be the other’s good year. The other pairs move together.' },
      { q: 'What can diversification <b>not</b> remove?',
        o: ['A market-wide fall that hits almost everything', 'The risk of one company failing', 'The risk of one industry slumping', 'The impact of one scandal'], a: 0,
        why: 'Spreading money removes most company and industry risk, but in a market-wide fall almost everything drops together (−25% in the lesson).' },
      { q: 'Your colleague keeps 70% of his savings in your employer’s shares “because he knows the company”. What is the main concern?',
        o: ['Employer shares pay no dividends', 'It is illegal in Japan', 'He will pay higher tax', 'His job and most of his savings depend on the same company'], a: 3,
        why: 'If the company struggles, he could lose income and savings at the same time. Knowing a company does not make it safe.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Saki (fictional) holds three funds: a Japan large-company fund, a fund of the 225 biggest Japanese companies, and a “Japan Top 100” fund. She says she is well diversified. Is she? Suggest how to diversify better.',
      hint: 'Look at what is <b>inside</b> each fund, not the number of funds.',
      solution: 'Not really. All three hold mostly the same large Japanese companies, so they rise and fall together: three funds, one bet on one country.\nBetter: spread across countries (for example a global stock fund), and if she wants less swing, add some bonds. Count what the funds hold, not how many funds she has.',
      lang: 'notes'
    }
  },
  'index-funds': {
    quiz: [
      { q: 'In the mini index, Asahi Motors is 30% of the index. An index fund receives ¥1,000,000. How much goes into Asahi Motors?',
        o: ['¥200,000', '¥100,000', '¥500,000', '¥300,000'], a: 3,
        why: 'An index fund copies the weights: 30% of ¥1,000,000 = ¥300,000.' },
      { q: '¥1,000,000 grows 5% a year before costs for 30 years. What is the gap between a 0.1% fee and a 1.5% fee?',
        o: ['About ¥1.39M', 'About ¥14,000', 'About ¥420,000', 'Nothing: fees are tiny'], a: 0,
        why: '¥4,200,149 vs ¥2,806,794. The fee is taken every year from a growing balance, so it compounds against you.' },
      { q: 'How is a Japanese fund’s yearly fee (信託報酬) usually paid?',
        o: ['A bill once a year', 'Taken out of the fund’s assets every day, inside the unit price', 'Only when you sell', 'From your bank account each month'], a: 1,
        why: 'It is deducted from fund assets day by day, so you never see a bill. That is why comparing fee rates matters.' },
      { q: 'Which is the <b>best</b> first check when choosing between two funds that track the same index?',
        o: ['Which went up more last month', 'Which has the nicer name', 'The yearly fee, any sales fee, and the fund size', 'Which one the salesperson prefers'], a: 2,
        why: 'Same index means nearly the same return before costs, so the cheaper, well-established fund usually wins.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At a bank (fictional), you are offered “Star Selection Fund”: 3.3% sales fee, 1.65% yearly fee, strong returns in the last 2 years. Your other option is a no-load global index fund with a 0.1% yearly fee. You plan to invest ¥1,000,000 for 20 years. Write what you would ask and how you would compare them.',
      hint: 'Put the costs in yen: day one, and per year. Then ask how the fund did over 10+ years compared with its index.',
      solution: 'Costs in yen: the sales fee takes about ¥33,000 on day one. The yearly fee is about ¥16,500 vs ¥1,000 on ¥1,000,000, and it grows with the balance.\nQuestions: What does it hold, and which index does it compare itself with? How did it do over 10+ years against that index, after all fees? Why should two good years continue?\nUnless it can show a long record of beating its index after costs, the cheap index fund has a large head start. General education, not advice.',
      lang: 'notes'
    }
  },
  'monthly-investing': {
    quiz: [
      { q: 'Yuto invests ¥10,000 when a unit costs ¥500. How many units does he get?',
        o: ['5', '50', '20', '10'], a: 2,
        why: '¥10,000 ÷ ¥500 = 20 units: twice as many as in a ¥1,000 month.' },
      { q: 'After 6 months Yuto paid ¥60,000 for 73 units. What is his average cost per unit?',
        o: ['About ¥822', 'About ¥892', '¥1,000', '¥1,250'], a: 0,
        why: '¥60,000 ÷ 73 ≈ ¥822. That is below the average price of ¥892, because cheap months bought more units.' },
      { q: 'In a market that rises steadily, which usually ends higher?',
        o: ['Monthly investing, always', 'They are always equal', 'Neither: both lose', 'Investing the whole amount at the start'], a: 3,
        why: 'In the lesson’s steady rise, a lump sum gave ¥75,000 vs ¥67,055 monthly. Money invested earlier has more time in a rising market.' },
      { q: 'Prices fall 20% three months after Yuto starts. What does the lesson suggest?',
        o: ['Stop until prices recover', 'Keep the plan going: the same yen now buy more units', 'Sell everything to avoid more losses', 'Switch to whatever rose most'], a: 1,
        why: 'A fall is when monthly purchases are cheapest. Stopping skips those months, like skipping month 3 in the lesson.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rina (fictional) just received a ¥1,200,000 inheritance and has her own salary for living costs. She is nervous that prices will fall right after she invests. Describe two ways she could invest it and the trade-off between them.',
      hint: 'Compare putting it in at once with spreading it over a set period. Think about expected result and regret.',
      solution: 'Option 1: invest it all now. In a rising market this usually ends higher, because the money is invested longer.\nOption 2: split it, for example ¥100,000 a month for 12 months on a fixed day. It may end a little lower if prices rise, but it lowers the regret if prices fall soon after.\nEither way: decide the plan in writing first, automate it, and do not stop in a fall. General education, not advice.',
      lang: 'notes'
    }
  }
});
