/* Oil & Gas track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Upstream (E&amp;P)', '上流（探鉱・開発・生産） · finding and producing oil and gas'],
        ['Midstream', '中流 · pipelines, ships, terminals and storage'],
        ['Downstream', '下流（精製・販売） · refining and selling fuels'],
        ['Crude oil', '原油 · oil as it comes out of the ground'],
        ['Refinery', '製油所 · plant that turns crude into fuels'],
        ['LNG', '液化天然ガス · gas cooled to about −162 °C to ship it'],
        ['Reserves', '埋蔵量（可採埋蔵量） · oil and gas that can be produced'],
        ['Crack spread', 'クラックスプレッド · product value minus crude cost'],
        ['Stockpile', '備蓄 · oil stored for supply emergencies'],
        ['Service station', 'サービスステーション（SS） · where drivers buy fuel']
      ]
    },
    {
      h: 'Units and prices',
      rows: [
        ['Barrel (bbl)', 'About 159 litres of oil'],
        ['MMBtu', 'One million British thermal units: the unit gas is priced in'],
        ['boe', 'Barrel of oil equivalent; 1 bbl ≈ 5.8 MMBtu'],
        ['Brent · WTI · Dubai/Oman', 'Crude markers: global · US · Middle East for Asia'],
        ['Henry Hub · TTF · JKM · JCC', 'Gas markers: US · Europe · Asian LNG spot · Japan crude import average'],
        ['Cargo price', 'Benchmark ± differential for quality and location']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Production efficiency', 'Actual ÷ potential production · high and stable; 87% in the lesson leaves room to improve'],
        ['Lifting cost', 'Operating cost ÷ boe produced · low versus peers ($7.56 in the lesson)'],
        ['Reserves replacement ratio', 'Reserves added ÷ produced · 100% or more over several years'],
        ['3-2-1 crack spread', '(2 × gasoline + diesel − 3 × crude) ÷ 3 · above the refinery\'s cash cost'],
        ['TRIR', 'Recordable injuries × 200,000 ÷ hours · low, read with barrier health'],
        ['Overdue barrier tests', 'Overdue ÷ safety-critical tests · close to 0%'],
        ['Carbon intensity', '(Scope 1 + 2) ÷ boe · falling year on year']
      ]
    },
    {
      h: 'Systems &amp; data',
      rows: [
        ['DCS / SCADA', 'Controls the plant or pipeline · live values, alarms, commands'],
        ['SIS', 'Independent automatic shutdown · trip settings, test records'],
        ['Historian', 'Stores plant readings · time series per tag'],
        ['ERP / EAM', 'Maintenance, purchasing, finance · work orders, parts, costs'],
        ['Production accounting', 'Splits metered totals to wells and owners · well tests, allocation'],
        ['LP planning model', 'Plans crude choice and unit runs · yields, prices, constraints'],
        ['Trading / ETRM', 'Buys crude and sells products · deals, prices, cargoes'],
        ['Data platform', 'Joins OT and IT data · dashboards, models']
      ]
    },
    {
      h: 'Safety and emissions',
      rows: [
        ['Bow-tie', 'Threats → preventive barriers → top event → mitigating barriers → consequences'],
        ['HAZOP · PTW · MOC', 'Design review · permit to work · management of change'],
        ['Scope 1 · 2 · 3', 'Own operations · bought energy · value chain (mostly customers)'],
        ['LDAR', 'Leak detection and repair for methane'],
        ['Abatement curve', 'Cuts ranked by $ per tonne; below the carbon price they pay']
      ]
    }
  ],
  project: {
    title: 'An Asset Performance Brief for a Fictional Oil Company',
    intro: 'You are a new analyst at fictional Aozora Energy, which owns one offshore platform and one refinery. Write a two-page brief, with a simple spreadsheet, that tells management how both assets are doing and which one improvement to fund first.',
    steps: [
      '<b>Map the business.</b> Draw Aozora\'s value chain and mark which segment each asset is in and how it earns money (price, fee or spread).',
      '<b>Platform KPIs.</b> Potential 30,000 boe/day; losses: planned 1,500, unplanned 2,400 (compressor 1,500, power 600, instruments 300), wells 600. Opex $80 million a year. Work out actual output, production efficiency and lifting cost.',
      '<b>Refinery margin.</b> Crude $74, gasoline $90, diesel $98, crude run 80,000 bbl/day. Work out the 3-2-1 crack spread and the daily gross margin.',
      '<b>Safety and emissions.</b> 2 recordable injuries in 1,600,000 hours; 3 of 40 barrier tests overdue; scope 1 + 2 of 0.9 Mt for 10 million boe. Work out TRIR, the overdue share and the carbon intensity.',
      '<b>Pick one project.</b> Compare halving compressor trips with a leak-repair programme (0.1 Mt a year at −$10/t). Estimate the yearly value of each at $70 oil and a $50 carbon price.',
      '<b>Write the brief.</b> One page of numbers (a KPI table), one page of recommendation: what to fund, why, the risks and how you will measure success.'
    ],
    starter: [
      '# Aozora Energy · asset performance brief',
      '',
      '## Value chain',
      '- Platform: segment = ..., earns from ...',
      '- Refinery: segment = ..., earns from ...',
      '',
      '## Platform',
      '- Actual output = 30,000 − ... = ... boe/day',
      '- Production efficiency = ... %',
      '- Lifting cost = $80M ÷ (... × 365) = $... per boe',
      '',
      '## Refinery',
      '- 3-2-1 crack spread = (2 × 90 + 98 − 3 × 74) ÷ 3 = $...',
      '- Daily gross margin = ... × 80,000 = $...',
      '',
      '## Safety and emissions',
      '- TRIR = ... · overdue barrier tests = ... % · intensity = ... kg CO2e per boe',
      '',
      '## Recommendation',
      '- Fund: ...',
      '- Why (value per year): ...',
      '- Risks and how we measure success: ...'
    ].join('\n'),
    done: [
      'Actual output is 25,500 boe/day and production efficiency is 85%',
      'Lifting cost is about $8.60 per boe',
      'The crack spread is $18.67 and the daily gross margin is about $1.49 million',
      'TRIR is 0.25, 7.5% of barrier tests are overdue, and carbon intensity is 90 kg CO2e per boe',
      'The recommendation names one project with a yearly value, an owner, a risk and a success measure'
    ],
    stretch: [
      'Add a sensitivity: how do lifting cost and the crack spread change if oil moves ±$10 and products follow?',
      'Draw the platform\'s systems map (sensors → DCS → historian → DMZ → data platform → ERP) and mark where your KPI data comes from.',
      'Write a 5-line Japanese summary for the Tokyo head office, using the glossary terms.'
    ]
  }
};
