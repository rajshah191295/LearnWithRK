/* Consumer Goods & FMCG track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'trade-promotion': {
    quiz: [
      { q: 'Baseline is 100 cases. The promotion week sells 220, the next two weeks 80 and 90, and own-brand cannibalisation is 15. What is the net extra volume?', o: ['120', '75', '90', '105'], a: 1,
        why: 'Uplift 120 − dip 30 (20 + 10) − cannibalisation 15 = 75 cases.' },
      { q: 'Why is the discount on baseline cases a cost with no return?', o: ['Those cases would have sold anyway at full price', 'Baseline cases are never delivered', 'The retailer pays it back later', 'It is counted twice in the P&L'], a: 0,
        why: 'The ¥360 a case is paid on all 220 cases. The 100 baseline cases would have sold without it, so ¥36,000 buys nothing.' },
      { q: 'Cost ¥109,200, gain ¥58,500. What is the ROI?', o: ['+46%', '−54%', '−46%', '+87%'], a: 2,
        why: '(¥58,500 − ¥109,200) ÷ ¥109,200 = −46%. The deal lost ¥50,700.' },
      { q: 'Which value should you multiply the net extra cases by to get the gain?', o: ['List price per case', 'Shelf price per case', 'Net sales per case', 'Gross profit per case'], a: 3,
        why: 'The gain is the extra profit: net extra cases × gross profit per case (¥780 in the lesson), not sales value.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A drinks promotion: baseline 500 cases a week, ¥200 off a case, promoted volume 800 cases, a dip of 100 cases afterwards, no cannibalisation, a ¥40,000 display fee and ¥600 gross profit per case. Does it pay? Then suggest one change.',
      hint: 'Net extra = (800 − 500) − dip. Cost = discount × all 800 cases + fee. ROI = (gain − cost) ÷ cost.',
      solution: 'Net extra = 300 − 100 = 200 cases. Gain = 200 × ¥600 = ¥120,000.\nCost = 800 × ¥200 + ¥40,000 = ¥200,000. ROI = (120,000 − 200,000) ÷ 200,000 = −40%.\nChange: halve the discount to ¥100 and keep the display. If volume is still about 750 with an 80-case dip: net extra 170 → gain ¥102,000; cost 750 × ¥100 + ¥40,000 = ¥115,000 → ROI about −11%. Better, but still test whether the display alone, or a different week, pays.',
      lang: 'notes'
    }
  },
  'sop-planning': {
    quiz: [
      { q: 'Forecasts total 2,300 cases, actuals 2,400, and the absolute errors add up to 300. What is the weighted accuracy?', o: ['87.5%', '95.8%', '12.5%', '75%'], a: 0,
        why: 'Accuracy = 1 − 300 ÷ 2,400 = 87.5%.' },
      { q: 'Same numbers. What is the bias?', o: ['+4.2%', '0%', '−12.5%', '−4.2%'], a: 3,
        why: 'Bias = (2,300 − 2,400) ÷ 2,400 = −4.2%: forecasts were too low in total.' },
      { q: 'In which S&OP step do sales and marketing add promotions to the forecast?', o: ['Supply review', 'Demand review', 'Executive S&OP', 'Statistical forecast'], a: 1,
        why: 'The demand review starts from the statistical forecast and adds known events: promotions, listings and price changes, each with a reason.' },
      { q: 'Demand is 2,500 cases and capacity is 2,300. What should reach the executive meeting?', o: ['Just the gap, so leaders can discuss it', 'A request for a new factory', 'Options with costs, such as an early build and overtime', 'Nothing until next month'], a: 2,
        why: 'Pre-S&OP turns a gap into options with costs, so the executives can decide rather than argue.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Last month: SKU A forecast 500, actual 600; SKU B forecast 300, actual 250; SKU C forecast 200, actual 150. Compute weighted accuracy and bias, then say what pattern you see.',
      hint: 'Add the absolute errors and divide by total actual. For bias, compare total forecast with total actual.',
      solution: 'Errors: 100 + 50 + 50 = 200. Total actual = 1,000. Accuracy = 1 − 200 ÷ 1,000 = 80%.\nTotal forecast = 1,000, so bias = 0%.\nPattern: zero bias hides a split. The big SKU A was under-forecast; the smaller B and C were over-forecast. Track bias by SKU group, not only in total.',
      lang: 'notes'
    }
  },
  'maker-systems': {
    quiz: [
      { q: 'Which system holds orders, invoices, stock and the official financial numbers?', o: ['BI dashboards', 'The market panel', 'ERP', 'Retailer POS'], a: 2,
        why: 'The ERP is the system of record. Sell-in is known there at once.' },
      { q: 'A product is in 6 of 10 stores; those stores make ¥36M of ¥50M category sales. What is weighted distribution?', o: ['72%', '60%', '36%', '83%'], a: 0,
        why: 'Weighted distribution = ¥36M ÷ ¥50M = 72%. Numeric distribution is 6 ÷ 10 = 60%.' },
      { q: 'Of 200 orders, 184 arrived on time and in full. What is OTIF?', o: ['8%', '100%', '84%', '92%'], a: 3,
        why: '184 ÷ 200 = 92%. The other 16 were late or short.' },
      { q: 'Why does a maker need panel data to know its market share?', o: ['The ERP is too slow', 'Its own systems never see rivals’ sales', 'POS data is illegal to use', 'Panel data replaces the ERP'], a: 1,
        why: 'Share = our sales ÷ category sales. Only outside data (panels, shared POS) shows the whole category.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sketch the data flow you would build so that a brand manager sees, every Monday, last week’s sell-in, sell-out, weeks of cover and promotion results for each key account. Name the sources and one data-quality risk.',
      hint: 'Think: ERP for shipments, retailer POS for shopper sales, TPM for promotions, and one product master to join them.',
      solution: 'Sources: ERP (shipments by account and SKU), retailer POS feeds (sales by store and SKU), TPM (promotion dates, cost, mechanics), panel data (category and share).\nFlow: daily loads into a data platform → map retailer item codes to our SKU master → compute cover = trade stock ÷ weekly sell-out → join promotions by account and week → a BI dashboard refreshed on Monday morning.\nRisk: retailer item codes or store lists that do not match our master, so sales fall out of the report. Fix with a mapping table and a weekly check of unmapped sales.',
      lang: 'notes'
    }
  }
});
