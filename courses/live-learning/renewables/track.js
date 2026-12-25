/* Renewable Energy track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 14 lessons. Japan facts at the level of structure, as of 2026; general education, not legal or
 * financial advice. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Renewable energy', '再生可能エネルギー (再エネ) · power from sun, wind, water, biomass, geothermal'],
        ['Solar PV', '太陽光発電 · panels turn light into DC power'],
        ['Wind power (onshore / offshore)', '風力発電 (陸上 / 洋上) · turbines turn wind into power'],
        ['Inverter', 'パワーコンディショナ (パワコン) · converts DC to AC'],
        ['Battery storage', '蓄電池 · stores energy to use later'],
        ['Curtailment (output control)', '出力制御 · the grid operator caps output'],
        ['Grid connection', '系統連系 · linking a plant to the power grid'],
        ['Feed-in tariff / premium', 'FIT 固定価格買取制度 / FIP · fixed price / market price + premium'],
        ['Imbalance', 'インバランス · gap between planned and actual energy in a slot'],
        ['Power purchase agreement', '電力購入契約 (PPA) · long contract to buy a plant’s power'],
        ['Non-fossil certificate', '非化石証書 · certificate for the zero-carbon value of power']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Capacity factor', 'MWh ÷ (MW × 8,760) · example values: solar about 15%, onshore wind 25%, offshore 35%'],
        ['Performance ratio (PR)', 'actual MWh ÷ (MWp × irradiation ÷ 1 kW/m²) · about 80% or more for a modern plant'],
        ['Availability', 'hours ready ÷ hours possible · above 99%; contracts define what counts'],
        ['Specific yield', 'kWh ÷ kWp · compare inverters or plants under the same sky'],
        ['LCOE', '(yearly capital cost + opex) ÷ yearly MWh · below the price you can sell at'],
        ['Forecast error (nMAE)', 'mean |forecast − actual| ÷ capacity · lower is better; compare slot by slot'],
        ['Curtailment rate', 'curtailed MWh ÷ potential MWh · watch the trend by area and month']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['SCADA', 'reads devices every few seconds, sends setpoints · power, status, faults'],
        ['Data logger / gateway', 'collects site data and sends it out one way · tags, timestamps'],
        ['Historian', 'time-series database · years of tag values'],
        ['Met station', 'irradiance, temperature, wind on site · the reference for PR'],
        ['Revenue meter', 'counts the MWh sold · 30-minute values in Japan'],
        ['Forecast service', 'weather models + ML → MW per slot · day-ahead and intraday'],
        ['CMMS', 'work orders, spare parts, repair history · downtime, causes'],
        ['Trading / aggregator platform', 'bids, balancing, settlement under FIP · prices, imbalances']
      ]
    },
    {
      h: 'Ways to sell power (Japan, as of 2026)',
      rows: [
        ['FIT', 'fixed price per kWh for a long period · since July 2012 · funded by a surcharge on bills'],
        ['FIP', 'market price + premium (base − reference price) · since April 2022 · the plant handles balancing'],
        ['Corporate PPA', 'agreed price for 10–20 years · physical (via a retailer) or virtual (financial + certificates)'],
        ['Market (merchant)', 'sell on the power exchange in 30-minute slots · full price risk'],
        ['Check the rules', 'prices, thresholds and terms change by year, size and technology: read the current rules']
      ]
    },
    {
      h: 'Rules of thumb',
      rows: [
        ['MW vs MWh', 'power (a rate) vs energy (an amount): 40 MW × 3 h = 120 MWh'],
        ['Cube law', 'wind power ∝ speed³: twice the speed, 8 times the power'],
        ['DC/AC ratio', 'more panels than inverter (e.g. 1.25): a little clipping, more energy overall'],
        ['Battery duration', 'MWh ÷ MW: 80 MWh ÷ 20 MW = 4 hours'],
        ['Weather vs plant', 'split any energy change into irradiation (weather) and PR (plant) first']
      ]
    }
  ],
  project: {
    title: 'A Yearly Review for a Solar Park',
    intro: 'You are the asset manager of a fictional 50 MWp solar park in Japan. Build a one-page yearly review from a small data set: energy, KPIs, losses, revenue under FIT or FIP, and a ranked action plan.',
    steps: [
      '<b>Set up the data.</b> In a spreadsheet, enter 12 months of irradiation (kWh/m²) and metered energy (MWh). Invent realistic values: more sun in May–August, less in winter.',
      '<b>Compute the KPIs.</b> Add reference yield (50 × irradiation), PR per month, and the yearly capacity factor (yearly MWh ÷ (40 MW AC × 8,760)).',
      '<b>Find the weak months.</b> Mark months where PR is below 78%. Write a likely cause for each (soiling in a dry spell, an inverter outage, snow).',
      '<b>Value the losses.</b> For each weak month, compute the MWh lost against an 82% PR and its value at an example price of ¥14/kWh.',
      '<b>Compare FIT and FIP.</b> Assume FIT pays ¥14/kWh. For FIP, assume a midday capture price of ¥9 plus a ¥3 premium, and 3% of energy curtailed. Which pays more, and what would change that?',
      '<b>Rank the actions.</b> List three fixes with a cost and the yearly yen they recover; rank them by return.',
      '<b>Write the page.</b> One page: headline finding, KPI table, loss chart, revenue comparison, action plan.'
    ],
    starter: 'A spreadsheet with columns: month, irradiation (kWh/m²), energy (MWh), reference yield, PR, lost MWh, lost ¥; and a one-page review.',
    done: [
      'Monthly PR is computed from irradiation and energy, and every weak month has a likely cause',
      'Yearly capacity factor and total lost MWh and yen are shown',
      'The FIT vs FIP comparison shows the numbers and one condition that would flip the answer',
      'Three actions are ranked by yen recovered per yen spent',
      'All companies and figures are labelled as fictional examples'
    ],
    stretch: [
      'Add a 10 MW / 40 MWh battery and estimate its yearly value from shifting midday energy to the evening.',
      'Add a curtailment column by month and show which months a battery would help most.',
      'Write the same review as a short email to a Japanese client, in English and Japanese.'
    ]
  }
};
