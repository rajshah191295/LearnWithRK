/* Fashion & Apparel track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' fixed data (fictional companies and figures). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rfid-project': {
    quiz: [
      { q: 'Why does the pilot use 5 control stores without RFID?', o: ['To save money on readers', 'To separate RFID’s effect from the season and other changes', 'Because suppliers could not tag enough items', 'To train staff first'], a: 1,
        why: 'Control stores live through the same weeks; the difference between groups is the effect of RFID.' },
      { q: 'Readers cost ¥180M once and the net benefit is ¥309M a year. What is the payback?', o: ['About 3 months', 'About 7 months', 'About 14 months', 'About 2 years'], a: 1,
        why: '180 ÷ 309 × 12 ≈ 7 months.' },
      { q: 'What is source tagging?', o: ['Tagging items in the store stockroom', 'Reading tags at the till', 'Attaching the RFID tag at the factory, so items arrive tagged', 'Printing barcodes on boxes'], a: 2,
        why: 'Tagging at source saves store labour and means every item can be counted from the first day.' },
      { q: 'Which cost must not be left out of the RFID business case?', o: ['The yearly cost of tags', 'The cost of the pilot stores’ rent', 'Store music licences', 'Head-office coffee'], a: 0,
        why: 'Tags are a running cost for every item: ¥60M a year in the lesson.' }
    ],
    tryit: {
      task: '<b>Check the business case.</b> A smaller client has 40 stores with ¥200M sales each. A pilot showed +1% sales; margin is 50%. Readers cost ¥1.2M a store; tags cost ¥8 each for 1.5M items a year. Ignore labour. What is the payback?',
      hint: 'Benefit = total sales × uplift × margin. Net = benefit − tag cost. Payback = one-off cost ÷ net × 12.',
      solution: 'Sales = 40 × ¥200M = ¥8B. Benefit = 8B × 1% × 50% = ¥40M a year. Tags = 1.5M × ¥8 = ¥12M. Net ¥28M.\nReaders = 40 × ¥1.2M = ¥48M. Payback = 48 ÷ 28 × 12 ≈ 21 months. Still positive, but adding labour savings from faster counts would make the case stronger.',
      lang: 'notes'
    }
  },
  'shoka-shiire': {
    quiz: [
      { q: 'Under 消化仕入 (shōka shiire), when does the store record its purchase?', o: ['When the goods arrive at the store', 'At the start of the season', 'At the moment the customer buys', 'At the month-end close'], a: 2,
        why: 'The store’s purchase and the customer’s sale happen in the same moment; until then the stock is the brand’s.' },
      { q: 'A customer pays ¥30,000. The store’s rate (歩率) is 30%. How much does the brand receive?', o: ['¥9,000', '¥21,000', '¥27,000', '¥30,000'], a: 1,
        why: 'The store keeps 30% = ¥9,000, so the brand receives ¥21,000 after the monthly close.' },
      { q: 'Under shōka shiire, who usually carries the unsold stock risk?', o: ['The department store', 'The customer', 'The bank', 'The brand'], a: 3,
        why: 'The brand owns the stock until it sells, and often staffs the counter too.' },
      { q: 'What is 締め日 (shimebi)?', o: ['The closing day of a billing period', 'The first sale of the year', 'A tax-free sale', 'A stock-count day'], a: 0,
        why: 'On the closing day, sales and invoices for the period are matched and the store pays the brand.' }
    ],
    tryit: {
      task: '<b>Compare two counters.</b> Counter A (shōka shiire): sales ¥8M, store rate 32%, goods ¥2.4M, staff ¥1.1M, logistics ¥0.4M. Counter B (outright purchase, 買取): the store buys ¥3.6M of goods from the brand, which costs the brand ¥2.4M to make. Which earns the brand more this month, and what risk does each carry?',
      hint: 'A: sales − store rate − goods − staff − logistics. B: the store’s purchase price − the brand’s cost of goods.',
      solution: 'A: 8.0 − 2.56 − 2.4 − 1.1 − 0.4 = ¥1.54M, but the brand also holds the unsold stock and pays the staff.\nB: 3.6 − 2.4 = ¥1.2M with no stock risk after the sale to the store.\nA earns more this month but carries the risk; B is safer but gives the brand less control of the counter and the range.',
      lang: 'notes'
    }
  },
  'season-review': {
    quiz: [
      { q: 'Kumo Apparel bought 10,000 coats and sold 4,500. What is the sell-through?', o: ['4.5%', '45%', '55%', '70%'], a: 1,
        why: '4,500 ÷ 10,000 = 45%, against a plan of 70%.' },
      { q: 'Why carry over the classic navy and black coats?', o: ['They keep their value next year, so storing them earns more than half price now', 'Storage is free', 'Jobbers will not buy them', 'Markdowns are not allowed in winter'], a: 0,
        why: 'In the lesson, carry-over brings ¥36.40M for the classics versus ¥18.60M from a markdown now.' },
      { q: 'What does the mixed plan bring in?', o: ['¥51.15M', '¥63.35M', '¥36.40M', '¥68.95M'], a: 3,
        why: 'Carry over classics (¥36.40M) + mark down fashion colours now (¥32.55M) = ¥68.95M.' },
      { q: 'Which change most directly prevents the same problem next year?', o: ['Blame the weather in the report', 'Hold part of the budget open for chases and change the range mix', 'Buy more heavy coats', 'Cancel the New Year sale'], a: 1,
        why: 'Weather triggered it, but spending 90% up front on a 70% heavy-coat mix made it expensive.' }
    ],
    tryit: {
      task: '<b>Decide for a third group.</b> 1,000 puffer jackets in a neutral colour are also left. Ticket ¥20,000. A: 50% off now sells 75%, the rest to a jobber at ¥2,500. B: carry over at ¥1,000 each; next year 40% sell at full price, 40% at half, 20% to a jobber. Which option, and by how much?',
      hint: 'A = units sold × half price + rest × jobber price. B = (full + half + jobber sales) − holding cost.',
      solution: 'A: 750 × 10,000 = ¥7.5M + 250 × 2,500 = ¥0.625M → ¥8.125M.\nB: 400 × 20,000 = ¥8M + 400 × 10,000 = ¥4M + 200 × 2,500 = ¥0.5M − ¥1M holding → ¥11.5M.\nCarry over wins by about ¥3.4M, if the style is truly neutral. Check warehouse space and the risk that next winter is warm too.',
      lang: 'notes'
    }
  }
});
