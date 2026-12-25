/* Environment & ESG Reporting track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Standards described at the level of structure as of 2026; general education, not legal advice.
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Sustainability disclosure', 'サステナビリティ開示 · ESG information a company publishes for readers to judge it'],
        ['Materiality', '重要性 · whether a topic matters enough to report (financial, impact or double)'],
        ['Greenhouse gas (GHG) emissions', '温室効果ガス排出量 · measured in t CO2e'],
        ['Scope 1 / 2 / 3', 'スコープ1・2・3 · direct / purchased energy / rest of the value chain'],
        ['Supply chain emissions', 'サプライチェーン排出量 · Scope 1 + 2 + 3 together'],
        ['Emission factor', '排出係数 · CO2e per unit of activity (kWh, litre, m³, yen)'],
        ['Annual securities report', '有価証券報告書 (yūhō) · the yearly filing to the FSA, with a sustainability section'],
        ['Assurance', '保証 · an independent check: limited (限定的保証) or reasonable (合理的保証)'],
        ['Scenario analysis', 'シナリオ分析 · testing strategy against several possible futures'],
        ['Greenwashing', 'グリーンウォッシュ · claims that look greener than the evidence supports']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Scope 1 + 2 emissions', 'Σ activity × factor · falling on or ahead of the target path'],
        ['Emissions intensity', 'emissions ÷ output (t made, sales) · falling, and shown next to absolute tonnes'],
        ['Renewable electricity share', 'renewable kWh ÷ all kWh · rising each year'],
        ['Scope 3 supplier-data coverage', 'tonnes based on supplier data ÷ category tonnes · rising, starting with the biggest suppliers'],
        ['Data completeness', 'values received ÷ values expected (site × month) · 100% before sign-off'],
        ['LTIFR', 'lost-time injuries × 1,000,000 ÷ hours worked · low and falling'],
        ['Target progress', 'actual vs straight-line path from base year to target year · at or below the path']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['ERP / accounting', 'spend, fuel and energy invoices, entities · the boundary and the financial link'],
        ['Meters and utility bills', 'kWh, m³, litres by site and month · the main activity data'],
        ['HR system', 'headcount, hours, injuries, pay data · social metrics'],
        ['Procurement / supplier portal', 'spend by category and supplier, supplier questionnaires · Scope 3'],
        ['ESG data platform', 'data store, calculation engine, factor library, workflow, audit trail, period lock'],
        ['BI dashboard', 'KPIs vs targets for management · reads the locked data']
      ]
    },
    {
      h: 'Frameworks at a glance',
      rows: [
        ['ISSB: IFRS S1 / S2', 'investors · financial materiality · general and climate · June 2023'],
        ['SSBJ (Japan)', 'based on IFRS S1 / S2 · issued March 2025 · for the yūhō, phased in by size'],
        ['CSRD / ESRS (EU)', 'EU law + standards · double materiality · assurance required'],
        ['GRI', 'all stakeholders · impact materiality · voluntary'],
        ['GHG Protocol', 'how to count emissions · Scopes 1, 2, 3 · 15 Scope 3 categories'],
        ['TCFD', 'four pillars (governance, strategy, risk management, metrics and targets) · now inside IFRS S2']
      ]
    },
    {
      h: 'Formulas to remember',
      rows: [
        ['Emissions', 'activity data × emission factor (kg) ÷ 1,000 = t CO2e'],
        ['Target', 'base × (1 − cut %) · yearly step = (base − target) ÷ years'],
        ['Carbon cost', 'tonnes × carbon price'],
        ['Expected loss', 'damage × yearly probability'],
        ['Restate?', 'error ÷ corrected figure > policy threshold (e.g. 5%)']
      ]
    }
  ],
  project: {
    title: 'Build a Carbon Inventory and KPI Pack for a Small Company',
    intro: 'You build the first Scope 1, 2 and 3 inventory for Midori Bakery, a fictional bakery chain with 3 bakeries and 12 shops, and a one-page KPI pack for its board. It practises the whole chain: boundary, data, calculation, checks, targets and an honest disclosure.',
    steps: [
      '<b>Boundary.</b> Write down which sites count (3 bakeries, 12 shops, 1 office) and the reporting year (April to March).',
      '<b>Activity data.</b> Make a table per site and month: gas m³, electricity kWh, diesel litres for the 4 vans. Use the starter numbers.',
      '<b>Factors.</b> Put each factor in one table with its source, year and version. Use the starter’s illustrative factors.',
      '<b>Calculate.</b> Activity × factor ÷ 1,000 for Scope 1 and 2 (location-based and market-based). Check the units twice.',
      '<b>Scope 3 estimate.</b> Use spend × factor per ¥ for flour, butter, packaging and transport. Find the biggest category.',
      '<b>Checks.</b> Add a completeness check (site × month) and a range check (±50% vs the same month last year). Fix what it finds.',
      '<b>Target and KPIs.</b> Set a base year, a −40% target for Scope 1 + 2 by 2030, the straight-line path, and three more KPIs.',
      '<b>Board page.</b> One page: totals by scope, the chart vs the path, the KPIs, what is measured vs estimated, and next steps.'
    ],
    starter: [
      '# Midori Bakery: starter data (fictional, illustrative factors)',
      'Year: April to March · Sites: 3 bakeries, 12 shops, 1 office',
      '',
      'Gas (bakery ovens):  bakery A 180,000 m³ · B 150,000 m³ · C 120,000 m³',
      'Electricity:         bakeries 1,600,000 kWh · shops 900,000 kWh · office 60,000 kWh',
      'Renewable contract:  shops only (900,000 kWh, factor 0)',
      'Diesel (4 vans):     48,000 L',
      '',
      'Factors: gas 2.2 kg/m³ · electricity 0.45 kg/kWh · diesel 2.6 kg/L',
      '',
      'Spend for Scope 3 (¥M) and factor (t per ¥M):',
      '  flour 220 × 2.0 · butter and dairy 160 × 4.0 · packaging 60 × 1.5 · transport 40 × 1.2',
      '',
      'Hand in: the inventory table, the checks you ran, the target chart and the one-page board summary.'
    ].join('\n'),
    done: [
      'Scope 1 = 1,114.8 t (gas 990 t + diesel 124.8 t), Scope 2 location-based = 1,152 t and market-based = 747 t, and you can explain why the two Scope 2 numbers differ',
      'Scope 3 estimate = 1,218 t, with butter and dairy (640 t) as the biggest category, labelled as spend-based',
      'Every factor has a source, year and version; every number traces to a starter line',
      'A completeness and a range check ran, and their results are written down',
      'The board page shows absolute and intensity numbers, the target path and what is estimated'
    ],
    stretch: [
      'Map each number to the IFRS S2 / SSBJ climate metrics it would answer.',
      'Write a provable product claim for one bread, and one claim you would refuse to print.',
      'Price the Scope 1 + 2 total at ¥10,000 and ¥20,000 per tonne and show the effect on a ¥150M operating profit.'
    ]
  }
};
