/* Agriculture & AgriTech track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['10a (one tan)', '10a・反 tan · 1,000 m²; Japan\'s usual unit for farm area and yield'],
        ['Yield', '収量 shūryō · harvest per area, e.g. kg per 10a'],
        ['Agricultural cooperative', '農協 nōkyō (JA) · collects, grades and sells members\' produce; supplies inputs'],
        ['Wholesale market', '卸売市場 oroshiuri shijō · daily price finding by auction or deal'],
        ['Heading', '出穂 shussui · the rice ear comes out; cold here leaves grains empty'],
        ['Revenue insurance', '収入保険 shūnyū hoken · covers a fall in a farm\'s sales (since 2019)'],
        ['Pesticide residue limit', '残留基準 zanryū kijun · the highest residue allowed in a food'],
        ['Positive list system', 'ポジティブリスト制度 · default 0.01 ppm where no limit is set (since 2006)'],
        ['Farmland Bank', '農地中間管理機構 · rents land from owners and leases it in blocks'],
        ['Farm company', '農業法人 nōgyō hōjin · a farm run as a corporation'],
        ['Abandoned farmland', '荒廃農地 kōhai nōchi · land left unworked until it cannot be farmed without restoring it'],
        ['Sixth industry', '6次産業化 · farming + processing + sales by the same farm']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Yield', 'kg ÷ area (10a) · steady year to year, near the region\'s best'],
        ['Cost per kg', 'total costs ÷ kg · well below the price per kg'],
        ['Labour per 10a', 'work hours ÷ area · falling as fields are joined and machines grow'],
        ['Margin per 10a', '(revenue − costs) ÷ area · positive in a bad year too'],
        ['Working capital need', 'lowest point of cumulative cash · covered before planting'],
        ['Farmer\'s share', 'farm-gate price ÷ shelf price · higher with direct or contract sales'],
        ['Payback period', 'investment ÷ yearly net gain · inside the owner\'s limit (often 3–5 years)'],
        ['Precision / recall', 'true flags ÷ all flags / true flags ÷ all cases · set by the cost of a miss']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['FMIS', 'fields, crops, jobs, inputs, harvests, costs · the system of record'],
        ['Soil and weather sensors', 'moisture, temperature, rain, wind · over LPWA or mobile, buffered at the edge'],
        ['GNSS on machines', 'position, track, applied rates · auto-steer and variable rate'],
        ['Drone and satellite images', 'NDVI and other indices · zone maps, scouting'],
        ['Prescription map', 'a rate per zone · sent to the tractor terminal (ISOBUS)'],
        ['Climate computer', 'vents, heating, screens, CO₂ · greenhouse control from sensors'],
        ['Lot and traceability records', 'fields → lot → buyers · one step back, one step forward']
      ]
    },
    {
      h: 'Rules of thumb',
      rows: [
        ['Fixed costs', 'make profit swing much harder than revenue'],
        ['Records', 'no record means no cost per field and no proof for buyers'],
        ['Data', 'one field ID joins every source; missing data must look missing'],
        ['Maps', 'low NDVI shows that a zone is weak, not why: check on the ground'],
        ['Pilots', 'measure against a control, then recompute the business case'],
        ['Peaks', 'price the peak before buying machines for it']
      ]
    }
  ],
  project: {
    title: 'A Smart-Farming Business Case for One Farm',
    intro: 'You advise a fictional rice farm that is offered a smart-farming package (sensors, a farm app and drone spraying). Build a one-page business case from its numbers, with a pilot plan and a clear yes / no rule, as you would for a real client.',
    steps: [
      '<b>Profile the farm.</b> Area, fields, yield, price, variable and fixed costs; compute revenue, profit and cost per kg.',
      '<b>Map the cash.</b> Monthly cash out and in; find the low point and the working capital the farm needs.',
      '<b>Find the problem.</b> Using the KPIs, name the one or two weakest numbers (e.g. labour hours or cost per kg in one field).',
      '<b>Size the package.</b> List costs (one-off and yearly) and the expected gains per field; compute payback.',
      '<b>Stress-test it.</b> Recompute with a bad season (−15% yield) and with half the promised gain.',
      '<b>Design the pilot.</b> Which field gets the package, which is the control, what is measured and when.',
      '<b>Write the decision rule.</b> "Scale if the measured gain gives a payback under N years"; add data ownership and rules (drones, spray labels).'
    ],
    starter: [
      '# Farm profile (fictional)',
      'Farm: ____ · area: ____ ha (= ____ × 10a) · crop: rice',
      'Yield: ____ kg/10a · price: ¥____ /kg · revenue: ¥____',
      'Variable costs: ¥____ · fixed costs: ¥____ · profit: ¥____',
      'Cost per kg: ¥____ · labour: ____ h/10a',
      '',
      '# Cash',
      'Lowest cumulative cash: ¥____ in ____ (working capital need)',
      '',
      '# Package',
      'One-off cost: ¥____ · yearly cost: ¥____',
      'Expected gain: ____ (kg, hours or inputs) → ¥____ a year',
      'Payback: ____ years · bad season: ____ · half gain: ____',
      '',
      '# Pilot',
      'Pilot field: ____ · control field: ____ · measured: ____',
      'Decision rule: scale if ____'
    ].join('\n'),
    done: [
      'Revenue, costs, profit and cost per kg add up and are checked',
      'The working capital need comes from a monthly cash table',
      'The payback is shown for the plan, a bad season and half the gain',
      'The pilot has a control field and named measurements',
      'There is a written yes / no rule and a note on data ownership and rules'
    ],
    stretch: [
      'Compare buying the drone with using a drone spraying service at a price per 10a.',
      'Add a field-by-field cost per kg and suggest which rented field to give back.',
      'Write the one-slide summary for the farmer in plain language, in English and Japanese.'
    ]
  }
};
