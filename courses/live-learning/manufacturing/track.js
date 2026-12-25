/* Manufacturing track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. People, companies and figures are fictional examples; prices are example prices. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Bill of materials (BOM)', '部品表 · what a product is made of, with quantities'],
        ['Routing', '工程表 · the ordered steps, work centers and times to make it'],
        ['Lead time', 'リードタイム · time from order or start to finish; mostly waiting'],
        ['Takt time', 'タクトタイム · available time ÷ customer demand'],
        ['Changeover / setup', '段取り替え · switching a machine from one product to the next'],
        ['Genba', '現場 · the real place where work happens'],
        ['Kaizen', '改善 · small, continuous improvement by the people doing the work'],
        ['Jidoka', '自働化 · stop at the first abnormality so defects do not flow on'],
        ['Kanban', 'かんばん · a card or signal that authorizes making or moving a fixed quantity'],
        ['Monozukuri', 'ものづくり · the craft of making things well']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['OEE', 'availability × performance × quality = good × ideal cycle ÷ planned time · 85% is often quoted as world class'],
        ['Availability', 'run time ÷ planned production time · Line 3: 360 ÷ 400 = 90%'],
        ['Performance', 'ideal cycle × total count ÷ run time · minor stops and slow cycles hide here'],
        ['First-pass yield', 'good the first time ÷ started · higher is better; rework hides in the gap'],
        ['Takt time', 'available time ÷ demand · cycle time must stay below it'],
        ['Lead time', 'order or start → finish · shorter means less WIP and faster response'],
        ['MTBF / MTTR', 'running time ÷ failures / repair time ÷ failures · up / down'],
        ['On-time delivery', 'orders delivered on time ÷ all orders · car makers expect close to 100%']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['ERP (level 4)', 'orders, stock, purchasing, costs, MRP · item master, BOMs, routings'],
        ['MES (level 3)', 'dispatch, actuals, quality, genealogy · work orders, lots, operators'],
        ['SCADA / HMI (level 2)', 'supervise the process · alarms, set points'],
        ['PLC (level 1)', 'control a machine in milliseconds · signals, counts'],
        ['Historian', 'store time-series data · temperatures, vibration, speeds'],
        ['PLM · QMS · WMS', 'designs and engineering BOMs · inspections and corrective actions · warehouse stock'],
        ['Integration', 'ISA-95 levels; OPC UA or MQTT for machine data; an edge gateway between OT and IT']
      ]
    },
    {
      h: 'Planning and lean',
      rows: [
        ['MTS / ATO / MTO / ETO', 'where the order meets the flow: earlier stock = faster delivery, more inventory risk'],
        ['MRP', 'gross = MPS × BOM; net = gross − on hand − scheduled receipts; round to lot; release one lead time early'],
        ['TPS house', 'goal on top; pillars Just-in-Time and jidoka; base heijunka, standard work, kaizen'],
        ['7 wastes', 'overproduction, waiting, transport, over-processing, inventory, motion, defects'],
        ['SMED', 'move setup work outside the machine stop; quick clamps, carts'],
        ['5S', 'sort, set in order, shine, standardize, sustain']
      ]
    },
    {
      h: 'Quality and risk',
      rows: [
        ['Control limits', 'process mean ± 3σ; not the drawing tolerance'],
        ['Cp / Cpk', 'spec width ÷ 6σ / distance from mean to the nearest limit ÷ 3σ; many car makers ask for ≥ 1.33'],
        ['Pareto + 5 Whys', 'start with the biggest cause; ask why until you reach a system you can fix'],
        ['ISO 9001 / IATF 16949', 'quality management systems; IATF 16949 adds automotive requirements (as of 2026)'],
        ['Genealogy', 'lot → work order → finished lot → shipment; makes recalls small'],
        ['IEC 62443', 'security for industrial automation and control systems']
      ]
    }
  ],
  project: {
    title: 'Loss analysis and improvement plan for one line',
    intro: 'Take one shift of a fictional (or your own) production line, calculate its OEE, find the biggest losses and write a one-page improvement plan, the way a consultant would present it to a Japanese plant manager.',
    steps: [
      '<b>Describe the line.</b> Product, routing (3–5 steps with cycle times), the bottleneck and takt time from demand and available time.',
      '<b>Log one shift.</b> Planned time, every stop with its reason and minutes, total count, good count and the ideal cycle time.',
      '<b>Compute OEE.</b> Availability, performance, quality and OEE; cross-check with good × ideal cycle ÷ planned time.',
      '<b>Build the loss Pareto.</b> Sort losses in minutes (changeovers, breakdowns, minor stops, slow cycles, defects).',
      '<b>Find a root cause.</b> For the biggest loss, write a 5 Whys chain that ends in something the plant can change.',
      '<b>Plan countermeasures.</b> For the top two losses, a PDCA plan: what, who, by when, and the expected new A, P or Q.',
      '<b>Show before and after.</b> Projected OEE and good parts a shift; compare with the demand and with buying a new machine.',
      '<b>Plan to sustain.</b> Standard work, a daily KPI board and who reviews it.'
    ],
    starter: 'Line: ______  Product: ______  Demand per shift: ______\nPlanned time (min): ___   Ideal cycle (min): ___\nStops (reason · min):\n- \n- \nTotal count: ___   Good count: ___\nA = ___  P = ___  Q = ___  OEE = ___  (check: good × ideal ÷ planned = ___)\nLoss Pareto (min): \n5 Whys (biggest loss): \nCountermeasures (PDCA): \nSustain: ',
    done: [
      'Takt time and the bottleneck are stated, and the bottleneck cycle is below takt (or the gap is explained)',
      'A × P × Q equals good × ideal cycle ÷ planned time',
      'The losses in the Pareto add up to planned time minus good-part time',
      'The 5 Whys ends in a cause the plant can change, not “operator error”',
      'Each countermeasure has an owner, a date and an expected effect on A, P or Q',
      'The plan says whether the improvement covers the demand or a machine is still needed'
    ],
    stretch: [
      'Add a simple MRP for one component of the product over four weeks.',
      'Design the MES data you would need to compute OEE automatically every shift.',
      'Write the plan as a short ringi-style proposal in Japanese.'
    ]
  }
};
