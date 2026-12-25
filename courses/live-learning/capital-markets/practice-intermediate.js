/* Capital Markets & Trading track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (fictional companies and figures). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'order-book': {
    quiz: [
      { q: 'Sora Air\'s best bid is 1,000 and best ask is 1,001. What is the spread?', o: ['¥1', '¥1,000', '¥2', '¥0.5'], a: 0,
        why: 'Spread = best ask − best bid = 1,001 − 1,000 = ¥1.' },
      { q: 'A market buy for 600 shares meets asks of 200 at 1,001 and 500 at 1,002. What is the average price paid?', o: ['¥1,001.00', '¥1,002.00', '¥1,001.67', '¥1,001.50'], a: 2,
        why: '200 × 1,001 + 400 × 1,002 = ¥601,000; ÷ 600 = ¥1,001.67.' },
      { q: 'Two buy orders sit at 999. Which one fills first under price-time priority?', o: ['The larger one', 'The one from the bigger firm', 'The one placed first', 'They always fill in equal parts'], a: 2,
        why: 'At the same price, the earlier order has priority (on most stock exchanges).' },
      { q: 'When is a limit order usually the better choice?', o: ['When you must trade this second whatever the price', 'When the book is thin or volatile and price matters more than speed', 'When you want to pay the spread on purpose', 'When the market is closed'], a: 1,
        why: 'A limit order fixes your worst price, but it may not fill. Use it when price matters more than certainty of a fill.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client wants to sell 900 Sora Air shares now. The bids are 400 at 1,000, 600 at 999 and 300 at 998. Work out the fills and average price of a market sell, and suggest one way to get a better price.',
      hint: 'A sell order sweeps the bids from the highest price down.',
      solution: 'Fills: 400 at 1,000 and 500 at 999. Proceeds 400,000 + 499,500 = ¥899,500, average ¥999.44. To do better, sell with a limit order at 1,000 and wait, or split the order over time (for example with an algorithm) so it does not walk down the book.',
      lang: 'notes'
    }
  },
  'order-lifecycle': {
    quiz: [
      { q: 'A ¥40 m order arrives against a client credit limit of ¥50 m. What does the pre-trade check show?', o: ['80% used: pass', '125% used: reject', '40% used: pass', '50% used: reject'], a: 0,
        why: '¥40 m ÷ ¥50 m = 80% of the limit, so the order passes.' },
      { q: 'Kitsune bought 50,000 shares and sold 42,000 of the same stock today. What settles at the CCP?', o: ['Both trades in full', 'Receive 8,000 shares and pay the net cash', 'Deliver 8,000 shares', 'Nothing, the trades cancel out'], a: 1,
        why: 'Netting leaves one position: 50,000 − 42,000 = 8,000 shares to receive, against the net cash.' },
      { q: 'What does DvP (delivery versus payment) protect against?', o: ['Market price moves', 'Typing errors', 'Late market data', 'Handing over shares without getting the cash, or the reverse'], a: 3,
        why: 'Shares and cash move together, so neither side can deliver and then not be paid.' },
      { q: 'Japanese shares settle on T+2. What does that mean?', o: ['Two business days after the trade date', 'Two hours after the trade', 'Two calendar days, including weekends', 'Two days before the trade'], a: 0,
        why: 'Settlement happens two business days after trade date (T), so holidays and weekends are skipped.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> List the six steps of a share order from client to settlement, and name the system or body that owns each one.',
      hint: 'Follow the lesson: capture, check, route and match, report, clear, settle.',
      solution: '1. Order captured in the broker\'s OMS. 2. Pre-trade risk check (risk engine inside the order path). 3. Router sends it to the exchange, whose matching engine fills it. 4. Execution report back and trade capture in the booking system. 5. Clearing at the CCP, which becomes the counterparty and nets positions. 6. Settlement at the CSD, shares against cash (DvP).',
      lang: 'notes'
    }
  },
  'three-offices': {
    quiz: [
      { q: 'Kitsune processed 12,000 trades, 11,640 straight through. What is the STP rate?', o: ['3%', '97%', '360', '99.7%'], a: 1,
        why: '11,640 ÷ 12,000 = 97%. The other 360 needed manual work.' },
      { q: 'Which team belongs to the middle office?', o: ['Sales', 'Settlement', 'Product control', 'Research'], a: 2,
        why: 'Product control (daily P&L and prices), risk and compliance check the front office: the middle office.' },
      { q: 'Why must the middle office be independent of traders?', o: ['Traders are paid on P&L and could mark positions in their own favour', 'Traders do not use computers', 'Regulators forbid traders from seeing risk numbers', 'It makes settlement faster'], a: 0,
        why: 'Independent prices and reporting lines stop hidden losses and conflicts of interest.' },
      { q: 'What does reconciliation in the back office do?', o: ['Prices new bonds', 'Sends orders to the exchange', 'Approves new clients', 'Compares the firm\'s records with outside records and fixes differences'], a: 3,
        why: 'It matches internal books against custodians, CCPs and counterparties, so errors are found early.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kitsune\'s settlement fails rose from 24 to 60 a day. Write three questions you would ask the front, middle and back office, one each.',
      hint: 'Think about where wrong data can start: at trade entry, at checking, or at settlement.',
      solution: 'Front: did trade entry change (new product, new screen, new client) so details are booked wrongly? Middle: are trades missing from confirmations or P&L checks, so errors reach settlement unseen? Back: which causes dominate the fails (instructions, late allocations, lack of shares) and which counterparties?',
      lang: 'notes'
    }
  },
  'market-data-fix': {
    quiz: [
      { q: 'What does Level 2 market data show that Level 1 does not?', o: ['The last trade price', 'Depth: several prices and sizes on each side', 'The company\'s profits', 'Only the best bid'], a: 1,
        why: 'Level 1 is best bid, best ask and last trade; Level 2 adds the depth of the book.' },
      { q: 'In FIX, what does 35=D mean?', o: ['An execution report', 'A cancel request', 'A new order', 'A market data snapshot'], a: 2,
        why: '35 is the message type; D is a new single order and 8 is an execution report.' },
      { q: 'A latency budget is 30 µs, of which data in (8) and order out (10) are network legs. What share is network?', o: ['60%', '33%', '18%', '40%'], a: 0,
        why: '(8 + 10) ÷ 30 = 60%, which is why fast firms place servers next to the exchange (colocation).' },
      { q: 'Who usually needs microsecond speed the most?', o: ['A pension fund rebalancing once a month', 'A retail investor using an app', 'A custodian processing dividends', 'A market maker updating quotes'], a: 3,
        why: 'Market makers and arbitrage traders must update quotes before others trade against stale prices.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Read this FIX message and explain it in plain words: <code>35=D | 55=SORA | 54=2 | 38=500 | 40=2 | 44=1002</code>.',
      hint: 'Use the tag list in the notes: 55 symbol, 54 side (1 buy, 2 sell), 38 quantity, 40 type (2 limit), 44 price.',
      solution: 'A new order (35=D) to sell (54=2) 500 shares (38=500) of SORA (55) as a limit order (40=2) at 1,002 (44).',
      lang: 'notes'
    }
  }
});
