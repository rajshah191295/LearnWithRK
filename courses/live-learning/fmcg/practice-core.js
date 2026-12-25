/* Consumer Goods & FMCG track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'maker-pnl': {
    quiz: [
      { q: 'Hoshino invoices ¥1,000 at list price and gives ¥200 back as trade spend. What are its net sales?', o: ['¥1,000', '¥1,200', '¥800', '¥400'], a: 2,
        why: 'Net sales = gross sales − trade spend = ¥1,000 − ¥200 = ¥800. That is the real top line.' },
      { q: 'Which cost is aimed at shoppers rather than at the trade?', o: ['Advertising and promotion (A&P)', 'Listing fees', 'Volume rebates', 'Off-invoice discounts'], a: 0,
        why: 'A&P (media, sampling, coupons) pulls shoppers to the shelf. The other three are trade spend paid to wholesalers and retailers.' },
      { q: 'Net sales are ¥800 and operating profit is ¥120. What is the operating margin?', o: ['12%', '15%', '20%', '50%'], a: 1,
        why: '¥120 ÷ ¥800 = 15%. Margins are usually quoted on net sales, not on list-price value (¥120 ÷ ¥1,000 = 12%).' },
      { q: 'Gross sales grew 5% but trade spend grew 20%. What most likely happened to net sales?', o: ['They grew more than 5%', 'They grew exactly 5%', 'Nothing can be said', 'They grew less than 5%, or even fell'], a: 3,
        why: 'Trade spend is deducted from gross sales. When it grows faster, the gross-to-net gap widens and net sales grow more slowly than gross.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A drinks maker invoices ¥2,000M at list price. Trade spend is 25% of gross sales, cost of goods is ¥750M, A&P ¥250M and selling & admin ¥300M. Work out net sales, gross profit and operating profit, then say which single number you would ask about first.',
      hint: 'Go down the waterfall: gross → trade spend → net → cost of goods → gross profit → A&P and S&A → operating profit.',
      solution: 'Trade spend = 25% × ¥2,000M = ¥500M → net sales ¥1,500M.\nGross profit = ¥1,500M − ¥750M = ¥750M (50% of net).\nOperating profit = ¥750M − ¥250M − ¥300M = ¥200M (13.3% of net).\nAsk first about trade spend: at ¥500M it is twice the A&P budget, so even a small improvement in how it is spent moves profit a lot.',
      lang: 'notes'
    }
  },
  'brand-portfolio': {
    quiz: [
      { q: 'A brand has a large share of a slowly shrinking category. What is its usual job?', o: ['Build: invest heavily ahead of sales', 'Defend and fund: protect it efficiently and use its profit elsewhere', 'Exit at once', 'Launch it in every new category'], a: 1,
        why: 'Strong brands in slow categories are the earners. Protect shelf, price and quality, and use the profit to build brands in growing categories.' },
      { q: 'What is the main risk of a flanker such as Karin Light?', o: ['It takes sales mostly from the flagship instead of from rivals', 'It cannot use the same brand name', 'Retailers never list flankers', 'It always has a lower margin'], a: 0,
        why: 'A flanker should win shoppers from rivals or private brands. If it only moves shoppers from Karin Chips, it adds cost without growth.' },
      { q: 'Pika Protein Bar makes 4% of sales but gets 20% of the A&P budget. Why can that be right?', o: ['Because A&P should follow last year’s sales', 'Because small brands always deserve more', 'Because its category grows fast, so it is a deliberate build bet', 'Because its margin is the highest'], a: 2,
        why: 'Money follows the role. A small brand in a fast-growing category gets investment ahead of sales, with a date to judge whether it worked.' },
      { q: 'Hoshino’s six brands make ¥48bn and Karin Chips makes ¥18bn. What share is that?', o: ['18%', '30%', '48%', '37.5%'], a: 3,
        why: '¥18bn ÷ ¥48bn = 37.5%. A portfolio that depends this much on one brand must defend it carefully.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You manage four brands: a big tea brand in a flat category, a small sparkling water brand growing 15% a year, a mid-size coffee brand losing share in a shrinking category, and a tea flanker. Give each a role and say how you would split a ¥1bn A&P budget.',
      hint: 'Place each brand by share of its category and category growth, then let the role decide the money, not last year’s sales.',
      solution: 'Big tea: defend and fund, about ¥400M, enough to hold share efficiently.\nSparkling water: build, about ¥350M, ahead of sales, with a 2-year check on share gains.\nTea flanker: about ¥150M, only if it brings new shoppers; track cannibalisation.\nCoffee: fix or exit, about ¥100M while a fix is tested; if it does not work, sell or retire it.\nThe split is a judgement; the point is that the roles differ and the money follows them.',
      lang: 'notes'
    }
  },
  'route-to-market': {
    quiz: [
      { q: 'Six makers and eight retailers trade directly. How many trading links are needed?', o: ['14', '48', '8', '96'], a: 1,
        why: '6 × 8 = 48 links. Through one wholesaler it is 6 + 8 = 14.' },
      { q: 'Which is NOT a usual job of a wholesaler?', o: ['Setting the retailer’s shelf price', 'Mixing many makers’ goods into one delivery', 'Giving credit to retailers', 'Holding stock close to stores'], a: 0,
        why: 'The retailer sets its own shelf price. Wholesalers combine deliveries, give credit, hold stock and pass on data.' },
      { q: 'One bag: maker price ¥130, wholesale price ¥140, shelf price ¥200. How much does the retailer keep before its costs?', o: ['¥10', '¥70', '¥60', '¥130'], a: 2,
        why: '¥200 − ¥140 = ¥60 (30% of the shelf price). It must pay rent, staff and waste out of this.' },
      { q: 'Why does a long route to market make planning harder?', o: ['Each link adds tax', 'Shelf prices must be the same everywhere', 'Wholesalers forbid POS data', 'The maker sees real shopper demand later'], a: 3,
        why: 'Every link holds stock and orders in batches, so the demand signal reaching the maker is delayed and smoothed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign snack brand wants to enter Japan and sell in supermarkets, convenience stores and online. It has no sales team in Japan. Sketch its route to market for each channel and name one risk for each.',
      hint: 'Ask who can reach thousands of stores, who gives credit, and where the brand can talk to shoppers directly.',
      solution: 'Supermarkets and convenience stores: through a large wholesaler (or an importer plus wholesaler), which handles delivery, credit and listings. Risk: little control over shelf and price, and slow demand data.\nOnline: the brand’s own store plus a big marketplace, shipped from a third-party warehouse. Risk: delivery cost per order and price clashes with stores.\nNeeded in all cases: Japanese labels, a small key-account team for the biggest chains, and an agreement to receive sell-out data.',
      lang: 'notes'
    }
  },
  'sell-in-sell-out': {
    quiz: [
      { q: 'What does sell-out measure?', o: ['What shoppers buy at the till', 'What the maker ships to the trade', 'Stock in the maker’s warehouse', 'Orders not yet delivered'], a: 0,
        why: 'Sell-out is shopper purchases, read from retailer POS data. Sell-in is what the maker ships and invoices.' },
      { q: 'Over 8 weeks, sell-in is 880 cases and sell-out 840, starting with 200 cases in stock. How much stock is in the trade at the end?', o: ['160', '200', '240', '40'], a: 2,
        why: 'Stock = 200 + 880 − 840 = 240 cases. The extra 40 shipped cases are not sales yet.' },
      { q: 'Stock is 240 cases and weekly sell-out is 100. What are the weeks of cover?', o: ['0.4', '2.4', '24', '1.0'], a: 1,
        why: 'Weeks of cover = stock ÷ weekly sell-out = 240 ÷ 100 = 2.4 weeks.' },
      { q: 'Sell-in jumps in the last week of a quarter while sell-out stays flat. What is the likely effect?', o: ['The brand is growing fast', 'Retailers will order more next quarter', 'Nothing: it evens out in a week', 'Weaker orders next quarter as trade stock is used up'], a: 3,
        why: 'Loading the trade pulls sales into this quarter. The retailer sits on more cover and orders less afterwards.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your sales director reports +12% sell-in for a new drink in its first quarter. Retail POS shows +3% sell-out and weeks of cover rising from 2 to 4. Write three sentences for the monthly review.',
      hint: 'Separate what the trade bought from what shoppers bought, then say what happens next.',
      solution: 'Sell-in rose 12%, but shoppers bought only 3% more, so most of the growth is stock building up in the trade.\nCover has doubled to 4 weeks, so expect lower orders next quarter while retailers sell through.\nWe should plan with sell-out, review the launch support that drives shopper purchases, and avoid pushing more stock until cover returns to about 2 weeks.',
      lang: 'notes'
    }
  }
});
