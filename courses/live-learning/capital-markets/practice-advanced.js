/* Capital Markets & Trading track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (fictional companies and figures). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'market-risk-var': {
    quiz: [
      { q: 'With 40 days of history and 95% confidence, how many days may be worse than the VaR?', o: ['1', '2', '4', '5'], a: 1,
        why: '5% of 40 days is 2 days, so VaR is read at the next day in line, the 3rd worst.' },
      { q: 'The two worst simulated losses are ¥72 m and ¥62 m. What is the expected shortfall?', o: ['¥67 m', '¥134 m', '¥62 m', '¥72 m'], a: 0,
        why: 'ES averages the tail beyond VaR: (72 + 62) ÷ 2 = ¥67 m.' },
      { q: 'VaR is ¥65 m against a limit of ¥60 m. What should happen?', o: ['Nothing until month end', 'Raise the limit quietly', 'Delete the worst day from the history', 'Cut the position or get a temporary increase approved, and report the breach'], a: 3,
        why: 'A breach is cut or formally approved the same day, logged and reported. Changing the data or limit quietly hides risk.' },
      { q: 'Over 250 days, a 95% VaR model was beaten on 14 days. What does that suggest?', o: ['The model is badly broken', 'The firm made a loss every day', 'About 12.5 were expected, so the model looks fair', 'VaR should be beaten on half the days'], a: 2,
        why: '5% of 250 is 12.5; 14 is close. Far more would mean the model underestimates risk.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The desk position is ¥3 bn. The three worst daily moves in your 40-day history are −3.6%, −3.1% and −2.6%. Work out the 95% one-day VaR and the expected shortfall, and say whether a ¥60 m limit is breached.',
      hint: 'Loss = position × move. With 40 days, VaR is the 3rd-worst loss; ES is the average of the 2 worst.',
      solution: 'Losses: ¥108 m, ¥93 m, ¥78 m. VaR (3rd worst) = ¥78 m; ES = (108 + 93) ÷ 2 = ¥100.5 m. ¥78 m is 130% of the ¥60 m limit, so it is a breach: cut the position to about ¥2.3 bn (60 ÷ 2.6%) or get approval.',
      lang: 'notes'
    }
  },
  'market-abuse-surveillance': {
    quiz: [
      { q: 'Which pattern points to spoofing?', o: ['A fund buys steadily all day', 'Large orders placed and cancelled within seconds, just after a fill on the other side', 'A trader buys after public results', 'A market maker quotes both sides'], a: 1,
        why: 'Spoofing uses orders meant to be cancelled to create a false signal, then trades on the other side.' },
      { q: 'X placed 90,000 shares of bids, sold 5,000 and cancelled all bids. What share of the size placed was cancelled?', o: ['95%', '90%', '5%', '100%'], a: 0,
        why: '90,000 ÷ (90,000 + 5,000) = 94.7%, about 95%.' },
      { q: 'Which data does trade surveillance need to spot spoofing?', o: ['End-of-day positions only', 'Monthly P&L', 'Every order, change and cancel with timestamps', 'Client addresses'], a: 2,
        why: 'Spoofing lives in orders and cancels; trades alone do not show it.' },
      { q: 'In Japan, which body investigates market abuse for the FSA?', o: ['JASDEC', 'JSCC', 'The Bank of Japan', 'The SESC'], a: 3,
        why: 'The Securities and Exchange Surveillance Commission (SESC), part of the FSA, investigates abuse under the FIEA.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your spoofing rule raised 1,500 alerts last month and analysts could review only 120. Propose three changes to find real abuse faster without simply turning the rule off.',
      hint: 'Think about thresholds by product, combining signals into a score, and checking changes against known cases.',
      solution: '1. Set thresholds per stock liquidity, so busy stocks do not flood the queue. 2. Combine signals (cancel ratio, time to cancel, opposite-side fill, repeat behaviour) into a risk score and review the highest first. 3. Test every change against past confirmed cases so real abuse still alerts, and record the reasons for the change.',
      lang: 'notes'
    }
  },
  'algo-controls-ai': {
    quiz: [
      { q: 'A VWAP algo puts 25% of a 300,000-share order in the first slot. How many shares is that?', o: ['25,000', '30,000', '75,000', '45,000'], a: 2,
        why: '300,000 × 25% = 75,000 shares.' },
      { q: 'The last trade was ¥2,000 and the price collar is ±3%. Which order price is rejected?', o: ['¥2,150', '¥1,950', '¥2,004', '¥2,050'], a: 0,
        why: 'The band is ¥1,940–¥2,060; ¥2,150 is 7.5% above the last trade.' },
      { q: 'Who should own the pre-trade limits for an algorithm?', o: ['The developer who wrote the algo', 'The trader who uses it', 'The client', 'An independent risk function'], a: 3,
        why: 'Controls need an owner who is not paid on the algo\'s results.' },
      { q: 'Which is a good use of AI on a trading floor?', o: ['Letting a model report abuse to the regulator with no review', 'Ranking surveillance alerts so analysts see the riskiest first', 'Removing the kill switch', 'Changing limits automatically without logs'], a: 1,
        why: 'AI works best where it suggests and a person decides, with its outputs logged.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design the pre-trade controls for a new algo that trades Japanese shares. Give four controls with an example setting each, and say how you would test the kill switch.',
      hint: 'Size, price, credit or position, message rate. Base settings on each stock\'s normal volume and price.',
      solution: 'Max order size: e.g. 5% of the stock\'s average daily volume. Price collar: ±3% of the last trade (and inside the daily price limit). Credit limit per client and gross position limit per algo. Message rate: e.g. 100 messages a second. Kill switch: a quarterly drill in the test system and a controlled production test, measuring the time from button to all orders cancelled.',
      lang: 'notes'
    }
  }
});
