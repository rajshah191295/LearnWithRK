/* Consumer Goods & FMCG track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. Rules are general notes, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Consumer goods maker', 'メーカー mēkā · makes and markets branded goods'],
        ['Wholesaler', '卸 oroshi / 問屋 ton’ya · buys from makers, delivers mixed loads to stores'],
        ['Trade spend', '販促費 hansokuhi · discounts, rebates and fees paid to the trade'],
        ['Rebate', 'リベート ribēto · payment after the sale, tied to volume or conditions'],
        ['Buyer meeting', '商談 shōdan · the maker presents products and terms to a retail buyer'],
        ['Shelf change', '棚替え tanagae · the retailer resets the shelf, usually spring and autumn'],
        ['Private brand', 'PB / プライベートブランド · a retailer’s own brand'],
        ['Best-before / use-by', '賞味期限 shōmi kigen / 消費期限 shōhi kigen'],
        ['Specified allergens', '特定原材料 tokutei genzairyō · the eight that must be labelled'],
        ['One-third rule', '3分の1ルール · deliver within the first third of shelf life'],
        ['Sales and operations planning', 'S&OP / 需給調整 jukyū chōsei · one agreed demand and supply plan']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Net sales', 'gross sales − trade spend · growing faster than gross, not slower'],
        ['Gross margin %', '(net sales − cost of goods) ÷ net sales · stable or rising after price moves'],
        ['Trade spend % of gross', 'trade spend ÷ gross sales · known, controlled, earning a return'],
        ['Promotion ROI', '(net extra cases × gross profit − cost) ÷ cost · positive for most deals'],
        ['Weeks of cover', 'trade stock ÷ weekly sell-out · steady; rising cover means loading'],
        ['Numeric / weighted distribution', 'stores stocking ÷ all stores · their category sales ÷ all · weighted high'],
        ['Market share', 'our sales ÷ category sales (value and volume) · stable or rising'],
        ['Forecast accuracy and bias', '1 − Σ|F − A| ÷ ΣA · (ΣF − ΣA) ÷ ΣA · high accuracy, bias near zero'],
        ['OTIF', 'orders on time and in full ÷ all orders · high, as agreed with each retailer']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['ERP', 'orders, production, stock, invoices, accounting · sell-in and the official numbers'],
        ['EDI', 'orders, delivery notes, invoices with wholesalers and retailers · as structured data'],
        ['TPM / TPO', 'plan, book and settle promotions · predict which deals pay'],
        ['Demand planning', 'statistical forecast, demand review, S&OP · forecasts by SKU and week'],
        ['Retailer POS feeds', 'shopper sales by store and item · sell-out'],
        ['Market panel data', 'category sales including rivals · market share'],
        ['Data platform / BI', 'joins everything on one product master · KPI dashboards']
      ]
    },
    {
      h: 'Formulas to remember',
      rows: [
        ['Gross-to-net', 'net = gross − trade spend'],
        ['Net extra volume', 'uplift − post-promotion dip − cannibalisation'],
        ['Promotion cost', 'discount × all promoted cases + fees'],
        ['Trade stock', 'start + sell-in − sell-out'],
        ['Price for a target margin', 'price = cost ÷ (1 − margin)'],
        ['Fair share', 'share of shelf vs share of category sales']
      ]
    },
    {
      h: 'Japan market notes',
      rows: [
        ['Shoppers', 'population falling since the late 2000s · nearly 3 in 10 aged 65 or older'],
        ['Channels', 'supermarkets, convenience stores, drugstores (growing in food), e-commerce'],
        ['Delivery dates', 'one-third rule as custom · some categories moving to one-half · year-month dates'],
        ['Logistics', 'from April 2024 drivers’ overtime capped at 960 hours a year · shared trucks, longer lead times'],
        ['Labels and claims', 'Food Labeling Act · 景品表示法 (stealth marketing covered since Oct 2023)'],
        ['Prices', 'makers may suggest, not force, shelf prices (Antimonopoly Act)']
      ]
    }
  ],
  project: {
    title: 'Brand Health and Promotion Review for a Fictional Snack Maker',
    intro: 'You are a new analyst at “Kaze Foods” (fictional), which sells one snack brand to three retail chains. Using the figures below, you will build the gross-to-net bridge, judge two promotions, check trade stock, and write a one-page plan for the next buyer meetings, the way a key-account analyst would.',
    steps: [
      '<b>Build the P&amp;L.</b> From the starter figures, compute net sales, gross profit and operating profit, and trade spend as a % of gross sales.',
      '<b>Check sell-in vs sell-out.</b> For each chain, compute trade stock at quarter end and weeks of cover. Which chain was loaded?',
      '<b>Score the two promotions.</b> Net extra cases (uplift − dip − cannibalisation), cost, gain and ROI. Which one should be repeated?',
      '<b>Compute distribution and share.</b> Numeric and weighted distribution from the store list, and market share from the panel figure.',
      '<b>Price check.</b> Costs rise ¥8 a bag. Compare doing nothing with a ¥10 list price increase and 4% volume loss.',
      '<b>Write the plan.</b> One page: three actions for the next quarter, each with an owner, a KPI and a target, plus your ask for the biggest chain’s buyer.'
    ],
    starter: [
      '# Kaze Foods: one brand, three chains, one quarter (13 weeks)',
      'List price per case: ¥2,000 · cost of goods per case: ¥1,100 · cases shipped: 30,000',
      'Trade spend: ¥12,000,000 · A&P: ¥5,000,000 · selling & admin: ¥4,000,000',
      '',
      '# Sell-in / sell-out by chain (cases) · start stock',
      'Chain A: 14,000 / 12,400 · start 2,000',
      'Chain B: 9,000 / 9,100 · start 1,400',
      'Chain C: 7,000 / 6,900 · start 1,000',
      '',
      '# Promotions (gross profit per case ¥500)',
      'P1 at Chain A: baseline 900/wk, promoted 1,800, dip 300, cannibalised 100, ¥200 off a case, fee ¥100,000',
      'P2 at Chain B: baseline 700/wk, promoted 1,100, dip 50, cannibalised 0, ¥80 off a case, fee ¥60,000',
      '',
      '# Distribution and share',
      'Stores: 120 in total; brand stocked in 84; those stores make 85% of category sales',
      'Panel: category sales in our region ¥400M a quarter',
      '',
      '# Hand in',
      '- P&L and gross-to-net table',
      '- Cover by chain, promotion ROI table, KPI table',
      '- Price comparison and the one-page plan'
    ].join('\n'),
    done: [
      'Net sales are ¥48,000,000 and trade spend is 20% of gross sales.',
      'Weeks of cover are computed for all three chains, and Chain A is named as loaded (3,600 cases, about 3.8 weeks).',
      'Both promotions have net extra cases, cost, gain and ROI; P2 is recommended and P1 is redesigned or dropped.',
      'Numeric distribution (70%) and weighted distribution (85%) are both reported, with what they mean.',
      'The price comparison is in profit, not sales, and the plan has an owner, a KPI and a target for each action.'
    ],
    stretch: [
      'Redesign P1 so that its ROI turns positive, and show the numbers.',
      'Draft a joint business plan for Chain A with goals, shelf, promotions, service and data sharing.',
      'Add a fourth chain in a new channel (e-commerce) and describe the route to market and pack sizes you would use.'
    ]
  }
};
