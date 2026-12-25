/* Logistics & Warehousing track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lg-money': {
    quiz: [
      { q: 'Hikari Logistics billed Sakura Foods ¥6,300,000 in June and spent ¥6,000,000 to serve it. What was the margin?', o: ['About 48%', 'About 4.8%', 'About 0.5%', 'About 95%'], a: 1,
        why: 'Profit is ¥300,000; ¥300,000 ÷ ¥6,300,000 ≈ 4.8%. Thin margins of a few percent are common in logistics services.' },
      { q: 'Which line is usually the biggest cost in a 3PL warehouse?', o: ['IT systems', 'Electricity', 'Packaging material', 'Labour'], a: 3,
        why: 'People unload, put away, pick, pack and load every carton. In the example, labour is ¥2,500,000 of ¥6,000,000 (42%).' },
      { q: 'A forwarder books space on a shipping line and resells it to a shipper. How does it mainly earn money?', o: ['From the spread between what it pays and what it charges', 'From storage fees per pallet', 'From owning the ship', 'From fuel surcharges it keeps'], a: 0,
        why: 'Many forwarders own few or no vehicles. They buy capacity, add service and paperwork, and earn the difference.' },
      { q: 'Wages rise 10% and Hikari cannot change its prices yet. What happens to the ¥300,000 profit?', o: ['It rises, because staff work harder', 'It stays the same', 'It falls to about ¥50,000', 'It falls to zero exactly'], a: 2,
        why: 'Labour cost goes from ¥2,500,000 to ¥2,750,000, so profit falls by ¥250,000 to ¥50,000 (0.8%). A small cost change wipes out most of a thin margin.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura Foods wants a second month at the same rates but expects 15,000 orders instead of 12,000, with the same 400 pallets. Each extra order needs about ¥120 of extra labour and material. Work out the new revenue and the new profit, and say whether Hikari should welcome the growth.',
      hint: 'Only the handling line and the per-order costs change. Extra orders × ¥150 is extra revenue; extra orders × ¥120 is extra cost.',
      solution: 'Extra orders: 3,000.\nExtra revenue: 3,000 × ¥150 = ¥450,000 → revenue ¥6,750,000.\nExtra cost: 3,000 × ¥120 = ¥360,000 → cost ¥6,360,000.\nProfit: ¥390,000 (about 5.8%), up from ¥300,000.\nYes, welcome it: each extra order adds ¥30 of profit, as long as the site has the people and dock time for the peak. Check that the ¥120 still holds if overtime is needed.',
      lang: 'notes'
    }
  },
  'lg-value-chain': {
    quiz: [
      { q: 'Which leg usually has the highest cost per item?', o: ['First mile', 'Middle mile', 'Last mile', 'Storage in the DC'], a: 2,
        why: 'The last mile makes one stop per parcel, so drivers, vans and time are spread over very few items per stop.' },
      { q: 'A pallet holds 48 cases and a case holds 24 bottles. How many bottles are on 2 pallets?', o: ['1,152', '2,304', '96', '576'], a: 1,
        why: '48 × 24 = 1,152 bottles per pallet, so 2 pallets hold 2,304. Always check the unit of measure on an order.' },
      { q: 'In the chain, which way does the customer’s order travel?', o: ['Down the chain, with the goods', 'Only to the carrier', 'It does not travel; the DC guesses', 'Up the chain: customer → DC (→ factory as a reorder)'], a: 3,
        why: 'Goods flow down to the customer; orders and stock data flow up. The DC’s reorders then go to the factory.' },
      { q: 'The legs take 6, 10, 4 and 8 hours. Line haul is cut to 7 hours. What is the new lead time?', o: ['25 hours', '28 hours', '21 hours', '31 hours'], a: 0,
        why: 'Lead time is the sum of the legs: 6 + 7 + 4 + 8 = 25 hours, three hours less than the original 28.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick a product you bought online recently. Draw its chain from factory to your door: the nodes, the three legs, the unit of measure on each leg, and where your order’s information travelled. Mark the leg you think adds the most cost per item and the leg that adds the most time.',
      hint: 'Use the four nodes: factory, DC, hub, customer. Ask yourself on which leg the goods were in pallets, in cases and as a single parcel.',
      solution: 'Example (a 2 kg bag of rice):\n- Factory → DC (first mile): full pallets by truck.\n- DC: pallets broken into single bags; my order picked and packed.\n- DC → hub (middle mile): cages of parcels on a night truck.\n- Hub → my door (last mile): one parcel in a van.\n- Information: my order went from the shop to the DC; the DC’s reorder went to the factory.\n- Most cost per item: last mile (one stop for one bag).\n- Most time: often the middle mile or waiting for a cut-off.',
      lang: 'notes'
    }
  },
  'lg-warehouse-flow': {
    quiz: [
      { q: 'The truck arrived at 08:00 and the stock was stored at 10:40. What is the dock-to-stock time?', o: ['40 minutes', '120 minutes', '160 minutes', '220 minutes'], a: 2,
        why: 'Dock-to-stock is stored time minus arrival time: 10:40 − 08:00 = 2 h 40 min = 160 minutes.' },
      { q: 'What is an ASN used for at receiving?', o: ['To check what arrived against what the supplier says it sent', 'To print shipping labels', 'To pay the driver', 'To choose a storage location'], a: 0,
        why: 'The advance shipping notice lists what is on the truck. Checking against it finds shortages, like the 1 missing carton, while they can still be claimed.' },
      { q: 'Order #4471 is loaded at 14:40 and the carrier’s cut-off is 15:00. Which statement is true?', o: ['It misses today’s collection', 'Release-to-ship was 100 minutes and it made the cut-off with 20 minutes spare', 'Release-to-ship was 160 minutes', 'Cut-off does not matter for parcels'], a: 1,
        why: 'Released at 13:00, loaded at 14:40: 100 minutes. Loaded 20 minutes before the 15:00 cut-off, so it leaves today.' },
      { q: 'A worker puts a pallet in rack A-03-2 but forgets to scan the location. What is the most likely result?', o: ['Nothing; the system guesses the location', 'The pallet is automatically counted twice', 'The carrier refuses the pallet', 'The system cannot find the stock, so picks fail or stock looks missing'], a: 3,
        why: 'The system only knows what was scanned. An unscanned move makes the record wrong, so pickers are sent to the wrong place.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A site must load all outbound orders by the 15:00 cut-off. Picking takes 25 minutes, packing 15 minutes and sorting plus loading 60 minutes per wave. What is the latest time an order can be released and still make the cut-off? Add a safety buffer and explain why.',
      hint: 'Work backwards from 15:00: subtract load, pack and pick times. Then decide how much buffer you want for problems.',
      solution: 'Work backwards: 15:00 − 60 min (sort and load) = 14:00 − 15 min (pack) = 13:45 − 25 min (pick) = 13:20.\nLatest release without buffer: 13:20.\nWith a 20-minute buffer for mis-picks, a slow pack station or a late truck: release by 13:00.\nOrders that arrive after that go to tomorrow’s first wave, or to a later carrier if one exists.',
      lang: 'notes'
    }
  }
});
