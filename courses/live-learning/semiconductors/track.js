/* Semiconductors & Electronics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Semiconductor', '半導体 handōtai · a material (mostly silicon) used to make chips'],
        ['Wafer', 'ウェーハ wēha · thin silicon disc, 300 mm in most new fabs'],
        ['Die', 'ダイ dai · one copy of the chip on the wafer'],
        ['Front-end', '前工程 mae-kōtei · wafer fabrication'],
        ['Back-end', '後工程 ato-kōtei · dicing, packaging and final test'],
        ['Yield', '歩留まり budomari · share of good dies or wafers'],
        ['Foundry', 'ファウンドリ · makes wafers to other companies’ designs'],
        ['Fabless', 'ファブレス · designs and sells chips, owns no fab'],
        ['Quality assurance', '品質保証 hinshitsu hoshō · proving and keeping quality'],
        ['4M change', '4M変更 · notice before changing Man, Machine, Material, Method']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Die yield', 'good dies ÷ gross dies · high and rising as a process matures'],
        ['Cost per good die', 'wafer cost ÷ good dies · falling over a product’s life'],
        ['Cycle time', 'WIP ÷ throughput (Little’s law) · short and predictable'],
        ['X-factor', 'cycle time ÷ raw process time · lower means less waiting'],
        ['OEE', 'availability × performance × quality · high on bottleneck tools'],
        ['On-time delivery', 'orders shipped on the promised date ÷ all orders · close to 100%'],
        ['Precision / recall', 'caught ÷ flagged / caught ÷ all real · recall high for killer defects']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['MES', 'runs the fab floor · lots, routes, tool states, holds'],
        ['Equipment automation (SECS/GEM)', 'tools talk to host software · status, alarms, sensor data'],
        ['Recipe management', 'approved tool settings · versions, approvals'],
        ['SPC / FDC', 'control charts and fault detection · measurements, sensor traces'],
        ['YMS', 'yield analysis · test results, wafer maps, fab history'],
        ['AMHS', 'moves wafer pods · locations and moves'],
        ['ERP and planning', 'orders, costs, wafer starts · money and plans'],
        ['Data lake', 'all history joined by lot ID and wafer ID']
      ]
    },
    {
      h: 'Formulas to remember',
      rows: [
        ['Gross dies per wafer', '≈ π·r²/S − π·d/√(2·S) · d = wafer diameter, S = die area'],
        ['Poisson yield', 'Y = e^(−D0·A) · D0 per cm², A in cm²'],
        ['Little’s law', 'WIP = throughput × cycle time'],
        ['Waiting factor', 'u ÷ (1 − u) · explodes as a tool nears 100% busy'],
        ['Control limits', 'mean ± 3σ of the stable process'],
        ['Break-even volume', 'extra up-front cost ÷ gain per unit']
      ]
    },
    {
      h: 'Rules and the Japan market',
      rows: [
        ['Export controls', 'item, destination, recipient, end use · Japan: 外為法; US: EAR'],
        ['Product content', 'RoHS (hazardous substances) · conflict minerals (tin, tantalum, tungsten, gold)'],
        ['Car chips', 'AEC-Q100 · IATF 16949 · ISO 26262 · PCN before any change'],
        ['Japan strengths', 'materials, several kinds of fab equipment, image sensors, power chips, NAND flash'],
        ['New fabs', 'Kumamoto (production from 2024) · Hokkaido (Rapidus, 2 nm aimed for around 2027)'],
        ['Note', 'general education, not legal advice']
      ]
    }
  ],
  project: {
    title: 'Yield and Cost Review for a Fictional Chip',
    intro: 'You are the new analyst at “Kitsune Logic” (fictional), a fabless chip company. Using the figures below, you will compute the cost of its next chip, size the yield problem at its foundry, and write a one-page recommendation, the way a semiconductor consultant would.',
    steps: [
      '<b>Compute gross dies.</b> Use the dies-per-wafer formula for both die sizes in the starter.',
      '<b>Compute yield and good dies.</b> Use the Poisson model at today’s defect density and at the target.',
      '<b>Compute the cost per chip.</b> Wafer cost ÷ good dies, then add test and packaging.',
      '<b>Size the yield gap.</b> How much would reaching the target D0 save per year at the planned volume?',
      '<b>Check the fab’s flow.</b> Use Little’s law to find the cycle time today and the WIP needed for the target.',
      '<b>Write the recommendation.</b> One page: the numbers, the two biggest risks, and three actions with an owner and a date.'
    ],
    starter: [
      '# Kitsune Logic (fictional) · chip KL-9',
      'Wafer price at Hoshi Foundry: $9,000 per 300 mm wafer',
      'Die option 1: 60 mm² · Die option 2: 120 mm²',
      'Defect density today: 0.3 per cm² · target: 0.15 per cm²',
      'Test and packaging: $1.20 per chip',
      'Planned volume: 10M chips a year',
      'Foundry line: WIP 30,000 wafers · output 600 wafers a day',
      'Customer asks for a 40-day cycle time'
    ].join('\n'),
    lang: 'notes',
    done: [
      'Gross dies: 1,092 (60 mm²) and 528 (120 mm²), with the working shown.',
      'Yield at D0 0.3: 83.5% and 69.8%; at 0.15: 91.4% and 83.5%.',
      'Cost per chip for the 60 mm² die: about $11.07 today (912 good dies) and $10.22 at the target D0 (998 good dies), wafer share plus $1.20.',
      'Yearly saving at 10M chips from reaching the target D0: about $8.5M for the 60 mm² die.',
      'Cycle time 50 days today; WIP of 24,000 wafers for 40 days at the same output.'
    ],
    stretch: [
      'Repeat the cost model with a clustered-defect yield model and compare.',
      'Add a second foundry with a higher wafer price but lower risk, and score both in a risk register.',
      'Write the summary in Japanese for a Japanese customer (歩留まり, 前工程, 品質保証 where they fit).'
    ]
  }
};
