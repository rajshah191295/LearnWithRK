/* Power Grid & Transmission track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Japan facts as of the mid-2020s, in outline. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Generation', '発電 hatsuden · making power in plants'],
        ['Transmission', '送電 sōden · high-voltage bulk transport (up to 500 kV AC in Japan)'],
        ['Distribution', '配電 haiden · local network, 6.6 kV down to 100/200 V'],
        ['Substation', '変電所 hendensho · changes voltage, switches and protects'],
        ['Network (wheeling) charge', '託送料金 takusō ryōkin · fee retailers pay to use the grid'],
        ['Frequency', '周波数 shūhasū · 50 Hz east, 60 Hz west'],
        ['Reserve / balancing capacity', '調整力 chōseiryoku · capacity held ready to fix imbalances'],
        ['Demand response', 'デマンドレスポンス · paying customers to shift or cut use'],
        ['Curtailment', '出力制御 shutsuryoku seigyo · ordering renewables to reduce output'],
        ['Outage / blackout', '停電 teiden · loss of supply'],
        ['Balancing group rule', '計画値同時同量 · 30-minute plan must equal actual'],
        ['Smart meter', 'スマートメーター · 30-minute interval meter, read remotely']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['SAIDI', 'customer-minutes of outage ÷ customers served · lower is better; Japan is very low in normal years'],
        ['SAIFI', 'customer interruptions ÷ customers served · lower is better'],
        ['CAIDI', 'SAIDI ÷ SAIFI = minutes per interruption · shows restoration speed'],
        ['T&D losses', 'energy lost ÷ energy sent · a few percent is typical'],
        ['Reserve margin', '(available capacity − peak demand) ÷ peak demand · enough to cover the largest loss and forecast errors'],
        ['Load factor', 'average demand ÷ peak demand · higher means assets are used more evenly'],
        ['Forecast error (MAE)', 'mean |forecast − actual| · smaller means less reserve needed'],
        ['Meter read rate', 'readings received on time ÷ readings due · aim for 99.9% or better'],
        ['Imbalance', '|plan − actual| per 30-min slot · small and unbiased']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['SCADA', 'telemetry and remote control of substations · MW, kV, breaker states every few seconds'],
        ['EMS', 'transmission control: state estimation, AGC, contingency (N-1) checks · network model, telemetry'],
        ['ADMS / DMS', 'distribution switching, voltage, FLISR · feeder model, switch states'],
        ['OMS', 'outage management and crews · last gasps, calls, alarms, customer links'],
        ['GIS', 'the network and asset model shared by the others · lines, poles, transformers'],
        ['HES → MDMS', 'collect, validate (VEE) and store meter readings · 48 values per meter per day'],
        ['Billing / settlement', 'network charges, imbalance settlement, retailer data · 30-min energy by customer'],
        ['Forecasting', 'demand and solar forecasts · weather, meter history, satellite data']
      ]
    },
    {
      h: 'Frequency and reserves',
      rows: [
        ['Inertia', 'first seconds · spinning machines slow the change'],
        ['Primary reserve (一次調整力)', 'seconds · automatic governor response'],
        ['Secondary reserve (二次調整力)', 'minutes · AGC / LFC brings frequency back'],
        ['Tertiary reserve (三次調整力)', 'tens of minutes · replaces the fast reserves'],
        ['UFLS', 'last defence · automatic load shedding on low frequency'],
        ['N-1', 'stay within limits after losing any single element']
      ]
    },
    {
      h: 'Japan in outline',
      rows: [
        ['Ten areas', 'each with a grid company; Okinawa is not interconnected'],
        ['50 Hz / 60 Hz', 'east (Hokkaido, Tohoku, Tokyo) / west and Okinawa; boundary roughly Fuji River – Itoigawa'],
        ['Converter stations', 'about 2.1 GW east–west since 2021; expansion to about 3 GW planned'],
        ['OCCTO', '2015 · cross-area planning, emergency support, switching system'],
        ['JEPX', '2005 · wholesale exchange, 30-minute slots'],
        ['Retail opening', '2000 large users → 2016 every customer'],
        ['Legal unbundling', 'April 2020 · grids of the large regional utilities become separate companies'],
        ['Newer markets', 'balancing market (2021), capacity market (delivery from FY2024), non-fossil value trading']
      ]
    }
  ],
  project: {
    title: 'A grid health brief for a fictional area',
    intro: 'You are the new analyst at Hoshizora Grid, a fictional grid company. Using one day of data, write a one-page brief for the control-room manager: how the day looked, where the risks are, and what you would change.',
    steps: [
      '<b>Load curve.</b> From the starter data, find the peak, the valley, the daily energy (MWh) and the load factor.',
      '<b>Net load.</b> Subtract solar from demand for every hour. Find the lowest net load and the steepest 3-hour evening rise.',
      '<b>Merit order.</b> Stack the plants by running cost. For 03:00, 12:00 and 18:00, name the marginal plant and the price.',
      '<b>Margin.</b> At the evening peak, compute spare capacity in MW and %. Is it enough to cover the largest plant tripping?',
      '<b>Curtailment.</b> Where net load falls below the must-run level, compute the MWh that would be curtailed.',
      '<b>N-1.</b> The main city is fed by two 500 MW lines. Check whether the peak is N-1 secure.',
      '<b>Recommendations.</b> Propose three actions (for example a DR programme, a battery, a third line or better forecasts), each with the number it improves.'
    ],
    starter: 'Hoshizora Grid · one weekday · MW by hour (00 … 23)\ndemand: 540 520 510 505 510 540 600 680 740 770 780 790 785 790 800 810 840 900 950 930 870 780 680 600\nsolar:    0   0   0   0   0   0  15 100 250 380 470 520 540 500 420 300 150  40   0   0   0   0   0   0\nplants (MW available, example running cost ¥/kWh):\n  hydro 120 @1 · coal 380 @8 · LNG CC 300 @12 · LNG peaker 120 @20 · oil 80 @30 · solar as above @0\nmust-run minimum: 280 MW · largest single plant: 380 MW (coal)\ncity supply: 2 lines × 500 MW, city peak 760 MW',
    done: [
      'Peak, valley, daily energy and load factor are computed and match the data',
      'Net load is listed for every hour, with its minimum and the evening ramp',
      'The marginal plant and price are named for 03:00, 12:00 and 18:00',
      'The peak margin is compared with the largest plant, and the N-1 check for the city has a clear yes/no',
      'Curtailment MWh is computed, and each recommendation names the number it improves'
    ],
    stretch: [
      'Add a 50 MW / 200 MWh battery and recompute curtailment and the evening margin.',
      'Write the same brief in Japanese for a Japanese client, using the glossary terms.',
      'Turn the brief into a small dashboard with the load curve, net load and merit order.'
    ]
  }
};
