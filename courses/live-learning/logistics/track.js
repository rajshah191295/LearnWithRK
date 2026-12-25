/* Logistics & Warehousing track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Rules are stated as of 2026 in general terms: general education, not legal advice.
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Shipper', '荷主 (ninushi) · owns the goods and buys logistics services'],
        ['3PL', 'サードパーティー・ロジスティクス · runs warehousing (and often transport) for clients'],
        ['Distribution centre (DC)', '物流センター · stores stock and ships orders'],
        ['Receiving / inspection', '入荷・検品 · unload and check against the ASN'],
        ['Put-away', '格納 · move stock to a storage location and scan it'],
        ['Picking', 'ピッキング · take ordered items from their locations'],
        ['Packing / shipping', '梱包・出荷 · box, label, sort by carrier, load before the cut-off'],
        ['Stocktake / cycle count', '棚卸・循環棚卸 · full count once vs a few locations every day'],
        ['Fill rate', '積載率 · load used ÷ vehicle capacity'],
        ['Last mile', 'ラストワンマイル · final leg to the customer'],
        ['Redelivery', '再配達 · second attempt after nobody was home'],
        ['Leave at door', '置き配 · delivery without a signature at an agreed place'],
        ['Waiting at the dock', '荷待ち · truck waiting before loading or unloading'],
        ['Relay transport', '中継輸送 · drivers swap loads halfway and both return home'],
        ['Modal shift', 'モーダルシフト · moving long legs from trucks to rail or ship']
      ]
    },
    {
      h: 'Warehouse flow',
      rows: [
        ['Receive', 'Unload, count, check against the ASN; record shortages and damage at once'],
        ['Put-away', 'WMS directs the location; scan location + item to confirm'],
        ['Store', 'Reserve stock refills the pick faces; FIFO or FEFO by lot and expiry'],
        ['Pick', 'Discrete, batch, zone or wave; walking is often most of the time'],
        ['Pack', 'Right box, weight check, label; dimensions decide the freight price'],
        ['Ship', 'Sort by carrier and route; plan the day backwards from each cut-off']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['On-time delivery', 'on-time orders ÷ orders · often 95–99%, set by the SLA'],
        ['Order accuracy', 'error-free orders ÷ orders · 99.5% or better is common'],
        ['Pick rate', 'lines picked ÷ picking hours · compare only similar order profiles'],
        ['Cost per order', 'total cost ÷ orders · falls with productivity and order size'],
        ['Inventory accuracy', 'matching locations ÷ counted locations · many sites aim for 99%+'],
        ['Dock-to-stock', 'stored time − arrival time · hours, not days'],
        ['Fill rate (積載率)', 'load ÷ capacity · higher means fewer trips per unit'],
        ['First-attempt delivery', 'delivered first time ÷ parcels · drives last-mile cost']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['OMS', 'Takes and routes customer orders · orders, customers, promised dates'],
        ['ERP', 'Item master, purchasing, finance, billing · items, prices, invoices'],
        ['WMS (倉庫管理システム)', 'Stock by location and warehouse tasks · locations, lots, scans'],
        ['TMS (輸配送管理システム)', 'Load and route planning, carrier booking, tracking · shipments, rates, events'],
        ['Carrier systems', 'Labels, tracking events, proof of delivery (POD)'],
        ['Messages', 'Order, ASN, shipment, booking, tracking event, POD, freight invoice']
      ]
    },
    {
      h: 'Japan’s 2024 problem (as of 2026)',
      rows: [
        ['Overtime cap', '960 h a year for truck drivers from April 2024 (720 h for most workers)'],
        ['Working-time standards', '改善基準告示: restraint time ~3,300 h a year; a day basically ≤13 h; rest ≥11 h aim, never <9 h'],
        ['Capacity gap', 'Government estimate if nothing changes: ~14% short in 2024, ~34% by 2030'],
        ['Responses', 'Cut 荷待ち, pallets, 中継輸送, modal shift, joint delivery, fair rates'],
        ['Law', 'Revised logistics laws put duties on shippers and carriers; large shippers appoint a 物流統括管理者'],
        ['Note', 'General education, not legal advice; check current official guidance']
      ]
    }
  ],
  project: {
    title: 'Diagnose and Fix a Warehouse',
    intro: 'You are the consultant for a fictional e-commerce DC that misses its carrier cut-off and has stock errors. Using a small data set you make yourself, you measure the problem, find the causes, and write a phased improvement plan with KPIs and a Japan transport check.',
    steps: [
      '<b>Set up the case.</b> Invent a DC: orders per day, carrier cut-off, opening hours, number of pickers, pick rate, lines per order. Write the client’s goal in one sentence (for example "98% on time before the peak").',
      '<b>Make the order curve.</b> Write orders arriving per hour (8–10 hours) and picking capacity per hour (pickers × pick rate ÷ lines per order). Compute the backlog at the end of each hour and the orders still waiting at the cut-off.',
      '<b>Compute the KPIs.</b> On-time %, pick rate, cost per order (use an example hourly wage), and inventory accuracy from a 20-location count you invent (with at least two mismatches).',
      '<b>Find three causes.</b> One about staffing versus the curve, one about slotting or picking method, one about the dock or transport. Back each with a number from your data.',
      '<b>Plan in phases.</b> Three phases of 2–4 weeks, one cause each, with the expected KPI change. Recompute the backlog with your new capacity curve.',
      '<b>Check the transport side.</b> For one long-haul lane, list the driver day (waiting, loading, driving, breaks) and say how slots, pallets or relay transport keep it within the Japanese working-time standards.',
      '<b>Hand over.</b> Write the risks (peak, temp staff, change on the floor), the SOPs to leave behind and the weekly KPI review agenda.'
    ],
    starter: [
      '# 1. Case',
      'Client: [fictional name] · DC in [city]',
      'Orders a day: [ ] · cut-off: [hh:mm] · pickers: [ ] · pick rate: [ ] lines/h · lines per order: [ ]',
      'Goal: [ ]',
      '',
      '# 2. Order curve',
      'Hour      Arriving   Capacity   Backlog',
      '[07:00]   [ ]        [ ]        [ ]',
      '[08:00]   [ ]        [ ]        [ ]',
      '…',
      'Waiting at cut-off: [ ] → on time = [ ]%',
      '',
      '# 3. KPIs',
      'On-time [ ]% · pick rate [ ] · cost per order ¥[ ] · inventory accuracy [ ] / 20 = [ ]%',
      '',
      '# 4. Causes (with a number each)',
      '1. Staffing: [ ]',
      '2. Slotting / picking: [ ]',
      '3. Dock / transport: [ ]',
      '',
      '# 5. Plan',
      'Phase 1 ([weeks]): [change] → expected [KPI]',
      'Phase 2 ([weeks]): [change] → expected [KPI]',
      'Phase 3 ([weeks]): [change] → expected [KPI]',
      'New backlog at cut-off: [ ] → on time [ ]%',
      '',
      '# 6. Transport check (one lane)',
      'Driver day: check [ ] + wait [ ] + load [ ] + drive [ ] + breaks [ ] + unload [ ] = [ ] h',
      'Fix: [slots / pallets / relay / modal shift] → [ ] h',
      '',
      '# 7. Hand-over',
      'Risks: [ ] · SOPs: [ ] · weekly review: [agenda]'
    ].join('\n'),
    lang: 'notes',
    done: [
      'The backlog table adds up: arriving − processed = change in backlog each hour.',
      'Every KPI has a formula and a number from your own data.',
      'Each cause is backed by at least one number.',
      'The plan has three phases, each fixing one cause with an expected KPI change.',
      'The new capacity curve reaches the goal (or you explain the gap).',
      'The driver day stays within about 13 hours after your fix, and you note "as of" the year of the rules you used.'
    ],
    stretch: [
      '<b>Slotting:</b> rank 20 SKUs by picks, mark A/B/C, and draw where the A items go.',
      '<b>Last mile:</b> add a delivery area and compute cost per parcel before and after lockers.',
      '<b>Automation case:</b> write a one-page business case for goods-to-person robots with a payback period and a fallback plan.',
      '<b>Japanese version:</b> write the plan summary in Japanese using 入荷, 格納, ピッキング, 出荷, 荷待ち and 積載率.'
    ]
  }
};
