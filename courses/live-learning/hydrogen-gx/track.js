/* Hydrogen & Decarbonisation track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Factors and prices are rounded example values; Japan policy facts are as of 2026.
 * People, companies and figures are fictional examples. General education, not legal or investment advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Decarbonisation', '脱炭素 datsutanso · cutting CO2 and other greenhouse gases'],
        ['Net zero', 'カーボンニュートラル kābon nyūtoraru · emissions − removals = 0'],
        ['Green transformation (GX)', 'グリーントランスフォーメーション · Japan’s policy to cut emissions while growing industry'],
        ['Hydrogen', '水素 suiso · energy carrier that makes only water when used'],
        ['Ammonia', 'アンモニア · hydrogen carrier (NH3); can be burned directly'],
        ['Electrolyser', '水電解装置 mizu denkai sōchi · splits water into hydrogen and oxygen'],
        ['Emission factor', '排出係数 haishutsu keisū · CO2e per unit of activity'],
        ['Scope 1 / 2 / 3', 'スコープ1・2・3 · direct / bought energy / value chain'],
        ['Emissions trading', '排出量取引 haishutsuryō torihiki · cap and tradable allowances'],
        ['Third-party verification', '第三者検証 daisansha kenshō · independent check of reported data']
      ]
    },
    {
      h: 'Key numbers and formulas (example values)',
      rows: [
        ['Emissions', 'activity data × emission factor (e.g. 2,000,000 m³ × 2.2 kg = 4,400 t)'],
        ['Grid electrolysis', '52 kWh/kg × 0.45 kg CO2/kWh = 23.4 kg CO2e per kg H2'],
        ['Carbon bill', '(emissions − free allowances) × allowance price'],
        ['Abate or buy', 'abate if cost per tonne < expected carbon price'],
        ['Cost of abatement', 'extra yearly cost ÷ tonnes cut a year'],
        ['Hydrogen heat', 'about 0.12 GJ per kg (LHV): ¥600/kg ≈ ¥5,000/GJ']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Carbon intensity of H2', 'kg CO2e ÷ kg H2, stated boundary · as low as possible, under the agreed limit'],
        ['Emissions vs baseline', '(this year − baseline) ÷ baseline · on or ahead of the pathway milestone'],
        ['Data completeness', 'records received ÷ records expected · close to 100%, gaps flagged'],
        ['Delivered cost of H2 (LCOH + logistics)', 'sum of every chain step per kg · falling, gap to fossil shrinking'],
        ['Capacity factor', 'running hours ÷ total hours · high enough to spread fixed cost'],
        ['Risk score', 'likelihood × impact · falling after controls, every risk owned']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Meters, IoT, CEMS', 'Energy and stack readings · kWh, m³, flow, every 30 minutes or less'],
        ['ERP and invoices', 'Fuel and power bills, purchase spend · activity data for Scopes 1–3'],
        ['Emissions data platform', 'Validation, factor library, calculation engine, audit trail'],
        ['Supplier portal', 'Supplier and product footprints · replaces spend-based estimates'],
        ['Electrolyser control + scheduler', 'Power price forecasts, run plan, storage level'],
        ['Reporting outputs', 'Dashboards, GX-ETS and regulator reports, customer and CBAM data']
      ]
    },
    {
      h: 'Policy and market (as of 2026)',
      rows: [
        ['Japan targets', '−46% FY2030, −60% FY2035, −73% FY2040 vs FY2013; net zero 2050'],
        ['GX Promotion Act (2023)', 'About ¥20 trillion GX transition bonds; carbon pricing plan'],
        ['GX-ETS', 'Voluntary in the GX League; mandatory for large emitters from FY2026'],
        ['Carbon levy / power auctions', 'Levy on fossil fuel importers from FY2028; paid auctions for power from FY2033'],
        ['Hydrogen Society Promotion Act (2024)', '15-year price-gap support for low-carbon hydrogen and ammonia, plus hubs'],
        ['EU CBAM', 'Importers pay for embedded CO2 in steel, cement, aluminium, fertilisers, hydrogen, electricity']
      ]
    }
  ],
  project: {
    title: 'A Decarbonisation Plan for a Fictional Factory',
    intro: 'You are the consultant for Hikari Components, a fictional parts maker that must cut CO2 by 30% by 2030 for a major customer. You build its baseline, a costed MACC and a one-page plan the board could approve, using only the methods from this track.',
    steps: [
      '<b>Set the boundary.</b> One factory, operational control, Scopes 1 and 2, plus Scope 3 category 1 (raw materials).',
      '<b>Build the baseline.</b> Use the starter data: activity × factor for every row. Report Scope 2 both location- and market-based.',
      '<b>Check data quality.</b> Mark which rows are measured and which are estimated or spend-based, and the completeness.',
      '<b>List 5–6 measures.</b> For each: tonnes cut a year and cost per tonne (include at least one that saves money and one hydrogen option).',
      '<b>Draw the MACC.</b> Sort by cost per tonne, add the target line at −30% of Scope 1+2, and pick the cheapest set that reaches it.',
      '<b>Test the carbon price.</b> At an allowance price of ¥4,000 and of ¥9,000 a tonne, which extra measures become worth doing?',
      '<b>Write the risk register.</b> Five risks with likelihood, impact, owner, control and score after control.',
      '<b>Write the one-page plan.</b> Target, chosen measures, yearly cost, milestones for 2027 and 2030, and what you will ask the customer for.'
    ],
    starter: [
      '# Hikari Components (fictional) · one year · example factors',
      'Natural gas, furnaces:        1,500,000 m3   x 2.2 kg CO2e/m3',
      'LPG, forklifts:                  40,000 kg    x 3.0 kg CO2e/kg',
      'Electricity (grid):              9,000 MWh   x 0.45 t CO2e/MWh',
      'Raw materials (spend):           ¥2,000M     x 2.5 t CO2e/¥M',
      '',
      '# Candidate measures (t CO2 a year, ¥ per t)',
      'Compressor and air-leak programme:   250 t   at -¥3,000',
      'LED and smart lighting:              150 t   at -¥4,000',
      'Rooftop solar + PPA:               1,200 t   at  ¥1,500',
      'Heat pump for washing line:          300 t   at  ¥6,000',
      'Hydrogen blend in one furnace:       500 t   at  ¥65,000'
    ].join('\n'),
    done: [
      'Scope 1 = 3,420 t, Scope 2 = 4,050 t (location-based), Scope 1+2 = 7,470 t; Scope 3 cat. 1 = 5,000 t shown separately.',
      'The −30% target is 2,241 t, and the chosen measures reach it in cost order.',
      'The MACC has width = tonnes, height = cost per tonne, and a target line.',
      'Every number traces back to a starter row, and estimated rows are flagged.',
      'The risk register has five risks, each with an owner and a score before and after.',
      'The one-page plan states the yearly cost, the milestones and the ask to the customer.'
    ],
    stretch: [
      'Add a market-based Scope 2 figure for a contract that covers half the electricity with renewable power at zero.',
      'Replace the spend-based raw-materials row with supplier data for the two biggest suppliers and show the change.',
      'Design the MRV data flow for this factory: sources, validation, factor library, audit trail and outputs.',
      'Write the same one-page plan in Japanese for the Japanese customer’s purchasing team.'
    ]
  }
};
