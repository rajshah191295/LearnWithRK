/* Retail track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Gross margin', '粗利 arari · sales − cost of goods sold'],
        ['Order / ordering', '発注 hacchū · placing an order with a supplier or the DC'],
        ['Stock, inventory', '在庫 zaiko · goods held to sell'],
        ['Stockout', '欠品 keppin · the shelf is empty while customers want the item'],
        ['Waste', '廃棄 haiki · goods thrown away (expired, damaged)'],
        ['Stocktake', '棚卸 tanaoroshi · counting physical stock to correct the books'],
        ['Wholesaler', '卸 oroshi / 問屋 ton’ya · buys from makers, sells to stores'],
        ['Consignment buying', '消化仕入 shōka shiire · the store books the purchase only when the item sells'],
        ['Tax-inclusive price display', '総額表示 sōgaku hyōji · prices shown to consumers include tax'],
        ['Hypothesis ordering', '仮説発注 kasetsu hacchū · orders based on a stated reason, checked later']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Gross margin %', '(sales − COGS) ÷ sales · stable or rising, by category'],
        ['Sales per m²', 'sales ÷ selling area · above similar stores of the same format'],
        ['Sell-through', 'units sold ÷ units received · high by the end of the season, few markdowns'],
        ['Shrink %', '(book − physical stock) ÷ sales · low and falling; know it by cause'],
        ['Stock turnover', 'COGS ÷ average stock at cost · fast for food, slower for durable goods'],
        ['GMROI', 'gross margin ÷ average stock at cost · well above 1; compare categories'],
        ['Forecast error (MAPE) and bias', 'average |actual − forecast| ÷ actual · low error, bias near zero'],
        ['On-shelf availability', '1 − stockout rate · high on the items customers came for']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['POS', 'scans, prices, takes payment · transaction log (store, till, time, items, member ID)'],
        ['Item / price master (MD system)', 'one record per SKU · code, name, price, tax, supplier, case size'],
        ['EDI', 'orders, delivery notes and invoices between companies · as data'],
        ['DC / WMS', 'receives, stores, picks and ships to stores · stock by location'],
        ['E-commerce / OMS', 'online orders, routing, pickups · available to promise'],
        ['CRM / loyalty', 'members and points · ID-POS (sales linked to a member)'],
        ['Data warehouse / BI', 'every sale, every store · reports, forecasts, KPIs'],
        ['ERP / accounting', 'sales, costs, payables, stock value · the official numbers']
      ]
    },
    {
      h: 'Formulas to remember',
      rows: [
        ['Margin vs markup', 'margin = profit ÷ price · markup = profit ÷ cost (30% margin = 42.9% markup)'],
        ['Price for a target margin', 'price = cost ÷ (1 − margin)'],
        ['Reorder point', 'daily demand × lead time + safety stock'],
        ['Available to promise', 'on hand − reserved − buffer'],
        ['Critical ratio', 'under-cost ÷ (under-cost + over-cost)'],
        ['KPI tree', 'sales = customers × average basket']
      ]
    },
    {
      h: 'Japan market notes',
      rows: [
        ['Konbini', 'over 55,000 stores (mid-2020s) · small, dense, several deliveries a day'],
        ['Department stores', 'depachika food halls · gift seasons お中元 / お歳暮 · consignment'],
        ['Supermarkets', 'staff shortage → semi-self and self-checkout'],
        ['Payments and points', 'cash, cards, IC cards, QR apps · point cards at nearly every till'],
        ['Data rules', 'APPI for member data · PCI DSS for card data (general education, not legal advice)']
      ]
    }
  ],
  project: {
    title: 'Store Health Review for a Fictional Supermarket',
    intro: 'You are the new analyst at “Midori Market” (fictional), one 500 m² supermarket. Using the yearly figures below, you will compute its key KPIs, find its two biggest problems and propose a 90-day plan, the way a retail consultant would.',
    steps: [
      '<b>Compute the P&L.</b> Gross margin (¥ and %) and operating profit from the starter figures.',
      '<b>Compute the KPIs.</b> Sales per m², stock turnover, GMROI, shrink % of sales and the sell-through of the seasonal line.',
      '<b>Break down sales.</b> Use the KPI tree: customers per day × average basket. Which part fell compared with last year?',
      '<b>Check replenishment.</b> For the top item, compute the reorder point and compare it with what the store uses today.',
      '<b>Find the two biggest problems.</b> Rank them by yen impact, not by how visible they are.',
      '<b>Write a 90-day plan.</b> Three actions, each with an owner, a KPI and a target, plus one risk and how you will handle it.'
    ],
    starter: [
      '# Midori Market (fictional) · last 12 months',
      'Sales ¥600M (last year ¥630M) · open 360 days',
      'Cost of goods sold ¥438M',
      'Running costs ¥150M (staff ¥90M, rent ¥36M, other ¥24M)',
      'Selling area 500 m²',
      'Average stock at cost ¥30M',
      'Book stock ¥31.8M · physical count ¥30.0M',
      'Customers per day 2,000 (last year 2,000)',
      'Seasonal line: received 4,000 · sold 2,600',
      'Top item: sells 40 a day · lead time 2 days · store reorders at 60'
    ].join('\n'),
    lang: 'notes',
    done: [
      'Gross margin = ¥162M (27%) and operating profit = ¥12M (2%), shown with the working.',
      'Sales per m² ¥1.2M, turnover 14.6×, GMROI 5.4, shrink 0.3%, sell-through 65%.',
      'The KPI tree shows that the average basket fell (¥875 → ¥833) while customers held steady.',
      'Reorder point for the top item with a stated safety stock (e.g. 40 × 2 + 40 = 120), and why 60 causes stockouts.',
      'A 90-day plan with three actions, each with an owner, a KPI and a target.'
    ],
    stretch: [
      'Add a forecast for the top item by weekday and measure its MAPE on four weeks of your own example data.',
      'Design a fair pilot for one action: pilot stores or weeks, a control, and the success measure.',
      'Write the plan’s summary in Japanese for the store manager (発注, 欠品, 廃棄 where they fit).'
    ]
  }
};
