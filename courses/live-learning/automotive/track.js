/* Automotive track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['OEM', '完成車メーカー · designs, assembles and brands the car'],
        ['Tier 1 / Tier 2 / Tier 3', '一次 / 二次 / 三次サプライヤー · systems / components / materials'],
        ['Dealer', '販売店（ディーラー） · sells, services and finances cars'],
        ['After-sales', 'アフターサービス · service, parts, inspections, warranty work'],
        ['SOP / EOP', '量産開始 / 量産終了 · start / end of production'],
        ['Platform', 'プラットフォーム · shared base under several models'],
        ['Takt time', 'タクトタイム · available time ÷ demand'],
        ['Kanban / Andon', 'かんばん / アンドン · pull signal / stop-the-line call'],
        ['Recall', 'リコール · fixing a safety or regulatory defect, reported to MLIT in Japan'],
        ['Kei car', '軽自動車 · up to 660 cc and 3.4 × 1.48 × 2.0 m'],
        ['Shaken', '車検 · road-worthiness inspection: after 3 years, then every 2']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Operating margin', 'Operating profit ÷ revenue · car makers often single digits'],
        ['OEE', 'Availability × performance × quality · around 85% is often called world class'],
        ['First pass yield', 'Units OK without rework ÷ units built · higher is better'],
        ['Hours per vehicle', 'Labour hours ÷ cars built · lower is better'],
        ['Claims per 1,000 (3 MIS)', 'Warranty claims per 1,000 cars at 3 months in service · lower is better'],
        ['Days of supply', 'Stock ÷ daily sales · enough to sell, not so much it needs discounts'],
        ['Service absorption', 'Service and parts gross profit ÷ dealer fixed costs · 100% means the workshop pays all fixed costs']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['PLM', 'Designs, BOM, engineering changes · part numbers, versions'],
        ['ERP', 'Orders, purchasing, stock, cost, finance · purchase orders, prices'],
        ['EDI', 'Data exchange with suppliers · forecasts, call-offs, delivery notes'],
        ['MES', 'Plant floor execution · build sequence, checks, part lots by VIN'],
        ['DMS', 'Dealer system · sales, service orders, warranty claims'],
        ['Connected-car cloud', 'Vehicle data over the air · fault codes, mileage, OTA updates'],
        ['Data platform', 'Joins all of the above · keyed by the VIN']
      ]
    },
    {
      h: 'Rules and standards',
      rows: [
        ['Type approval', 'Approval of a car type before sale; MLIT in Japan'],
        ['ISO 26262', 'Functional safety; ASIL A (lowest) to D (highest)'],
        ['UN R155', 'Cybersecurity management system'],
        ['UN R156', 'Software update management, including OTA'],
        ['PPAP', 'Supplier proves a part and its process before supply starts']
      ]
    },
    {
      h: 'Quick formulas',
      rows: [
        ['R&D per car', 'Programme cost ÷ cars over the model’s life'],
        ['Takt time', 'Available seconds ÷ cars demanded'],
        ['Payback', 'Extra cost ÷ yearly saving'],
        ['Fleet average CO₂', 'Sum of g/km of cars sold ÷ number of cars']
      ]
    }
  ],
  project: {
    title: 'A One-Page Business Review of a Car Model',
    intro: 'Write a one-page review of a fictional car model, the kind a product manager brings to a steering meeting. You will connect its profit, its supply risks, its plant KPIs and one digital opportunity, using the methods from this track.',
    steps: [
      '<b>Pick the model.</b> Invent a car (name, segment, price, yearly volume, programme cost). Keep the numbers round and fictional.',
      '<b>Price waterfall.</b> Split the price into dealer margin, bought parts, assembly, R&D per car, sales and overhead, and profit, as in the first lesson.',
      '<b>Volume test.</b> Recalculate profit per car at 80% of the planned volume. Say what you would do if that happened.',
      '<b>Supplier risk map.</b> List five critical parts with their Tier 1 and, where known, Tier 2. Mark single-source parts and give each a risk action.',
      '<b>Plant KPIs.</b> Set targets for takt, OEE, first pass yield and claims per 1,000, and explain which one you would watch weekly.',
      '<b>One digital idea.</b> Choose OTA features, AI inspection or predictive maintenance. Estimate its yearly value with one simple formula.',
      '<b>Japan check.</b> In three lines, say how the model would fit the Japan market (size, powertrain, service).'
    ],
    starter: '# Business review: <model name>\n\n## 1. The model\n- Segment, price, volume per year, programme cost\n\n## 2. Price waterfall (per car)\n- Dealer · parts · assembly · R&D · overhead · profit\n\n## 3. Volume test (80%)\n- Profit per car:\n- Action:\n\n## 4. Supplier risks\n| Part | Tier 1 | Tier 2 | Single source? | Action |\n\n## 5. Plant KPIs\n| KPI | Target | Why |\n\n## 6. Digital idea\n- Formula and yearly value:\n\n## 7. Japan fit\n-',
    done: [
      'The price waterfall adds up exactly to the price.',
      'The volume test shows the new R&D per car and the new profit per car.',
      'At least one single-source part has a concrete action.',
      'Every KPI has a target and a reason.',
      'The digital idea has a formula with numbers, not just words.'
    ],
    stretch: [
      'Add an EV version and compare powertrain cost and payback with the petrol model.',
      'Write a short chip-shortage allocation rule for your model range.',
      'Translate the one-page review into Japanese for a Japanese steering meeting.'
    ]
  }
};
