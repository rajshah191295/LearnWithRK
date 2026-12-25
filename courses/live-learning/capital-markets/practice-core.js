/* Capital Markets & Trading track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (fictional companies and figures). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'primary-secondary': {
    quiz: [
      { q: 'Hoshi Robotics sells 8,000,000 new shares at ¥1,250 with a 4% underwriting fee. How much does Hoshi receive?', o: ['¥10 bn', '¥9.6 bn', '¥0.4 bn', '¥12.5 bn'], a: 1,
        why: '8,000,000 × ¥1,250 = ¥10 bn raised; the 4% fee (¥0.4 bn) goes to the underwriter, so Hoshi keeps ¥9.6 bn.' },
      { q: 'The day after the IPO, investor A sells 1,000 Hoshi shares to investor B at ¥1,400. How much cash does Hoshi get?', o: ['¥1.4 m', '¥140,000', '¥0', 'The fee on the trade'], a: 2,
        why: 'This is a secondary trade between two investors. The company is not a party, so it receives nothing.' },
      { q: 'Which is a primary market deal?', o: ['A pension fund buys listed shares on the exchange', 'Two banks trade an old government bond', 'A dealer sells a client some FX', 'A listed company sells new shares in a follow-on offering'], a: 3,
        why: 'Any sale of NEW securities by the issuer is primary, including follow-on share offerings and new bonds.' },
      { q: 'Why does a liquid secondary market help the primary market?', o: ['Investors pay more for new issues they know they can sell later', 'It lets the company collect a fee on every trade', 'It removes all price risk for buyers', 'It means underwriters no longer take any risk'], a: 0,
        why: 'Liquidity lets buyers exit, so they accept a higher price for new issues. Price risk and underwriting risk remain.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend says: "Minato Foods\' share price doubled this year, so the company now has twice as much money to invest." Write three short sentences that correct this, using the words primary market, secondary market and market capitalisation.',
      hint: 'Ask who the cash goes to when shares change hands on the exchange, and what market capitalisation actually measures.',
      solution: 'The price doubled in the secondary market, where investors trade with each other, so Minato Foods received no new cash. Its market capitalisation (shares × price) doubled, but that is a valuation, not money in the bank. The company would only raise money by selling new shares or bonds in the primary market, which the higher price would make cheaper.',
      lang: 'notes'
    }
  },
  'asset-classes': {
    quiz: [
      { q: 'You hold a ¥1,000,000 bond with a 1.2% coupon. What do you receive each year?', o: ['¥1,200', '¥120,000', '¥12,000', 'Nothing until maturity'], a: 2,
        why: '¥1,000,000 × 1.2% = ¥12,000 a year, plus the face value back at maturity.' },
      { q: 'A futures position worth ¥5 m needs ¥250,000 of margin. The price moves 2% against you. What share of your margin is lost?', o: ['2%', '40%', '5%', '20%'], a: 1,
        why: '2% of ¥5 m is ¥100,000, which is 40% of the ¥250,000 margin. That is leverage at work.' },
      { q: 'Where are most bonds, FX and swaps traded?', o: ['Over the counter, between dealers and clients', 'Only on stock exchanges', 'Only through central banks', 'On the same order book as shares'], a: 0,
        why: 'Most bonds, FX and swaps are OTC: a dealer quotes its client. Shares and listed futures trade on exchanges.' },
      { q: 'Why do existing bond prices usually fall when interest rates rise?', o: ['The issuer stops paying coupons', 'Bonds are removed from the exchange', 'Exchange fees go up', 'New bonds pay more, so old fixed coupons are worth less'], a: 3,
        why: 'An old bond\'s fixed coupon looks poor next to new, higher-paying bonds, so its price drops until its yield matches the market.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new joiner must sort these into asset classes and say where each mostly trades (exchange or OTC): Sora Air shares, a 10-year Japanese government bond, USD/JPY, gold futures, a 5-year interest rate swap.',
      hint: 'Use the five families from the lesson. Remember that most bonds, FX and swaps are OTC.',
      solution: 'Sora Air shares: equity, exchange. 10-year government bond: fixed income, mostly OTC between dealers. USD/JPY: FX, OTC. Gold futures: commodity (through a derivative), exchange. Interest rate swap: derivative, OTC, though standard swaps are often centrally cleared.',
      lang: 'notes'
    }
  },
  'value-chain': {
    quiz: [
      { q: 'Which of these is on the buy side?', o: ['A market maker', 'A pension fund', 'An exchange', 'A clearing house'], a: 1,
        why: 'Pension funds, asset managers and insurers invest money: the buy side. The others sell services or run infrastructure.' },
      { q: 'A ¥20 m order pays ¥22,600 in total fees and costs. How many basis points is that?', o: ['1.13 bp', '113 bp', '0.113 bp', '11.3 bp'], a: 3,
        why: '¥22,600 ÷ ¥20 m = 0.113% = 11.3 bp, since 1 bp is 0.01%.' },
      { q: 'How does a market maker mainly earn money?', o: ['From the spread between its bid and ask', 'From listing fees', 'From safekeeping fees', 'From dividends on client shares'], a: 0,
        why: 'It buys at the bid and sells at the ask. In return it carries inventory risk.' },
      { q: 'Which job belongs to the custodian, not the clearing house?', o: ['Standing between buyer and seller', 'Netting trades between members', 'Holding securities and handling dividends', 'Collecting margin from members'], a: 2,
        why: 'The custodian keeps assets safe and processes corporate events. The clearing house guarantees and nets trades and collects margin.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura Pension Fund wants to buy ¥50 m of Minato Foods shares. Using the example fees from the lesson (commission 0.05%, half-spread ¥1 on a ¥2,000 share, exchange 0.002%, clearing 0.001%, custody 0.01% a year), estimate each fee and the total in basis points.',
      hint: '¥50 m ÷ ¥2,000 = 25,000 shares. The spread cost is shares × half-spread.',
      solution: 'Commission ¥25,000; spread 25,000 × ¥1 = ¥25,000; exchange ¥1,000; clearing ¥500; custody ¥5,000 a year. Total ¥56,500 = 0.113% = 11.3 bp, the same rate as the lesson, because every fee is a fixed share of the order.',
      lang: 'notes'
    }
  }
});
