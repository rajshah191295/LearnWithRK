/* Electricity Markets & Retail track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; Japan facts are structural. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Retailer', '小売電気事業者 · registered company that sells power to end users'],
        ['Grid company', '一般送配電事業者 · runs the wires and meters in one area, neutral to all retailers'],
        ['Wheeling charge', '託送料金 · regulated fee a retailer pays the grid company to deliver power'],
        ['Slot', 'コマ · one 30-minute period; a day has 48'],
        ['Day-ahead market', 'スポット市場 · JEPX auction for tomorrow\'s 48 slots; bids close at 10:00'],
        ['Intraday market', '時間前市場 · trading until gate closure, one hour before the slot'],
        ['Imbalance', 'インバランス · metered use minus plan in a slot, settled at the imbalance price'],
        ['Balancing group', 'バランシンググループ · the unit a retailer plans and settles'],
        ['Fuel cost adjustment', '燃料費調整額 · per-kWh plus or minus that follows past fuel import prices'],
        ['Renewable surcharge', '再エネ賦課金 · national per-kWh rate funding renewables'],
        ['Supply point ID', '供給地点特定番号 · 22-digit key for each supply point, used in switching']
      ]
    },
    {
      h: 'Money and the bill',
      rows: [
        ['Cost stack (example)', 'Energy ¥14 + wheeling ¥9 + surcharge ¥3.5 + capacity ¥1 + imbalance ¥0.5 + own ¥4 = ¥32 of ¥34'],
        ['Margin per kWh', 'Price − all costs · ¥2.0 here, about 6%'],
        ['Household bill', 'Basic charge + tiered energy charge + fuel adjustment + renewable surcharge'],
        ['kW vs kWh', 'kWh = average kW × hours; one slot is 0.5 h'],
        ['Volume-weighted price', 'Total cost ÷ total kWh · above the plain average when demand peaks with price']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Margin per kWh', 'Price − all costs · positive even in a stressed month'],
        ['Churn', 'Customers lost ÷ customers at start · lower is better; track by channel and menu'],
        ['LTV', 'Monthly margin per customer ÷ monthly churn · well above CAC'],
        ['LTV ÷ CAC', 'Lifetime value ÷ acquisition cost · about 3 is healthy; near 1 means growth barely pays'],
        ['Forecast error', 'Sum of absolute slot misses ÷ actual kWh · lower is better, judged on peak slots too'],
        ['Procurement premium', 'Paid per kWh ÷ plain market average − 1 · small and stable'],
        ['Bad debt', 'Unpaid bills ÷ billed · as low as possible; watch after price rises']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['CIS / CRM', 'Customers, contracts, menus, supply point IDs · system of record for who'],
        ['Meter data platform', '30-minute readings from the grid company · system of record for what was used'],
        ['Billing', 'Menu × kWh at each meter reading date · invoices, adjustments'],
        ['Forecast & trading (ETRM)', 'Demand forecasts, JEPX bids, hedges, positions'],
        ['OCCTO links', 'Plans before gate closure; switching requests'],
        ['Payments & collection', 'Bank debit, card, convenience store · dunning for unpaid bills']
      ]
    },
    {
      h: 'Risk and the Japan market',
      rows: [
        ['Hedge', 'Fix the price of part of the volume ahead · forwards with generators or exchange futures'],
        ['Volume risk', 'Cold days raise demand and price together · the open share grows when it hurts'],
        ['Liberalisation', 'Large users 2000 · high voltage 2005 · households April 2016 · grid unbundling April 2020'],
        ['Areas and frequency', '10 areas; east 50 Hz, west 60 Hz; Okinawa not linked; 9 areas on JEPX'],
        ['Market splitting', 'Area prices differ from the system price when interconnections are full']
      ]
    }
  ],
  project: {
    title: 'Design and stress-test a new retail menu',
    intro: 'You are launching a fixed-price household menu for a fictional retailer in one area of Japan. Build its cost stack, a sample bill, a KPI view and a winter stress test, and write a one-page recommendation for the launch decision.',
    steps: [
      '<b>Pick the area and customer.</b> Choose one JEPX area and a typical home (contract size, monthly kWh, a 48-slot daily profile for winter and summer).',
      '<b>Build the cost stack.</b> Estimate energy cost per kWh from the profile and example slot prices (volume-weighted), then add wheeling, surcharge, capacity, imbalance and own costs.',
      '<b>Set the menu.</b> Choose a basic charge and energy rates (tiers or time-of-use) that leave a margin of ¥1.5–2.5 per kWh in an average month.',
      '<b>Write a sample bill.</b> Show every line for 250 kWh and 400 kWh, including fuel adjustment and surcharge, and the average ¥ per kWh.',
      '<b>Add the KPIs.</b> Assume a CAC and churn; compute margin per customer, LTV, LTV ÷ CAC and payback.',
      '<b>Hedge and stress-test.</b> Pick a hedge ratio and forward price; run a cold week with daily spot prices up to ¥120 and compute the extra cost and cash need.',
      '<b>Recommend.</b> One page: launch or not, the price, the hedge ratio, the risk limits and what to watch in the first three months.'
    ],
    starter: [
      '# Menu design: (retailer), (area)',
      'Customer: 30 A, 250 kWh a month, winter evening peak',
      '',
      '# Cost stack (¥/kWh)',
      'Energy (volume-weighted):',
      'Wheeling:          Surcharge:          Capacity:',
      'Imbalance:         Own costs:',
      'Total:             Price:              Margin:',
      '',
      '# Menu',
      'Basic charge:      Energy rates:',
      '',
      '# KPIs',
      'CAC:   Churn:   Margin per customer:   LTV:   LTV ÷ CAC:',
      '',
      '# Stress test (cold week)',
      'Hedge ratio:   Forward price:   Open MWh a day:',
      'Daily spot: 15 13 12 40 90 120 60 22  →  extra cost:',
      '',
      '# Recommendation'
    ].join('\n'),
    done: [
      'The cost stack adds up and leaves a stated margin per kWh',
      'The sample bills show every line and their totals are correct',
      'LTV, LTV ÷ CAC and payback are computed from stated assumptions',
      'The stress test shows the extra cost and the cash needed for the cold week',
      'The recommendation names a price, a hedge ratio and at least two risk limits'
    ],
    stretch: [
      'Compare a time-of-use version of the menu for a home with a heat-pump water heater.',
      'Add a demand-response reward and show how many events a year it takes to pay for itself.',
      'Repeat the cost stack for a second area and explain the difference using area prices.'
    ]
  }
};
