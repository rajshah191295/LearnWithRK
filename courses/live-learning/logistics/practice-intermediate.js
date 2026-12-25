/* Logistics & Warehousing track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lg-wms': {
    quiz: [
      { q: 'What does the location address B-02-1 mean in this warehouse?', o: ['Building B, floor 2, room 1', 'Aisle B, bay 02, level 1', 'Batch B, lot 02, pallet 1', 'Bay B, aisle 02, zone 1'], a: 1,
        why: 'A location address is built from aisle, bay (the section along the aisle) and level (height). The format differs by site, but each part is fixed.' },
      { q: 'A-01-1 holds TEA-500 expiring 2027-03; B-02-1 holds TEA-500 expiring 2027-09. Under FEFO, which is picked first?', o: ['B-02-1, because it arrived last', 'Whichever is closer to packing', 'A-01-1, because it expires first', 'Half from each'], a: 2,
        why: 'FEFO means first expired, first out. The 2027-03 stock in A-01-1 goes first, so less stock expires on the shelf.' },
      { q: 'TEA-500 total was 64. A picker takes 6 from A-01-1 and scans it. What does the WMS show for TEA-500 in total?', o: ['58', '64', '70', '18'], a: 0,
        why: '64 − 6 = 58 in total. A-01-1 itself drops from 24 to 18; B-02-1 stays at 40.' },
      { q: 'Why does the handheld block a pick when the wrong location is scanned?', o: ['To slow pickers down for safety', 'Because the battery is low', 'Because the WMS cannot store two scans', 'To stop a wrong item before it reaches a customer and the stock record'], a: 3,
        why: 'Checking the location scan against the task catches the error at once, instead of as a customer complaint and a wrong stock record later.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new 3PL client sends 3 pallets of shampoo with lot numbers and expiry dates. Write the WMS steps from the ASN to the first pick, naming the task, the scan and the record change at each step.',
      hint: 'Use the order from the lesson: ASN → receive task → directed put-away → scan → allocation → pick task → scan.',
      solution: '1. ASN arrives: 3 pallets, SKU, lot, expiry → WMS creates a receive task.\n2. Receive: count and check against the ASN; record lot and expiry; stock status "received".\n3. Directed put-away: WMS proposes empty locations that fit a pallet.\n4. Worker scans the location and the pallet label → stock now "available" in that location.\n5. An order arrives → WMS allocates by FEFO (earliest expiry lot first).\n6. Pick task → scan location and item → quantity in that location goes down; the order line is marked picked.',
      lang: 'notes'
    }
  },
  'lg-picking': {
    quiz: [
      { q: 'A line takes 40 s of walking, 15 s picking and scanning and 5 s other. What is the pick rate?', o: ['90 lines per hour', '120 lines per hour', '60 lines per hour', '240 lines per hour'], a: 2,
        why: '40 + 15 + 5 = 60 s per line, and 3,600 s ÷ 60 s = 60 lines per hour.' },
      { q: 'In the example, which share of the time per line is walking before any change?', o: ['About 67%', 'About 25%', 'About 8%', 'About 50%'], a: 0,
        why: '40 s of 60 s is about 67%. That is why the biggest gains come from cutting travel, not from picking faster.' },
      { q: 'The top 2 of 10 SKUs make 800 of 1,000 weekly picks. What should you do with them?', o: ['Put them at the far end so pickers get exercise', 'Slot them near packing at waist height', 'Store them on the top level to save floor space', 'Spread them across every aisle'], a: 1,
        why: 'These A items cause 80% of the walks. Placing them close to packing in easy-to-reach locations cuts most of the walking.' },
      { q: 'What is the main purpose of wave picking?', o: ['To pick each order twice for accuracy', 'To let pickers choose their own orders', 'To avoid using a WMS', 'To release orders in groups timed to carrier cut-offs and routes'], a: 3,
        why: 'Waves group orders so the right orders are packed before each carrier’s collection time, and so work can be balanced across the day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A site picks 9,000 lines a day at 60 lines per hour. With batch picking and slotting it reaches 120 lines per hour. How many picking hours a day are saved, and how would you use them during the peak season?',
      hint: 'Hours = lines ÷ pick rate. Compare the two numbers.',
      solution: 'Before: 9,000 ÷ 60 = 150 picking hours a day.\nAfter: 9,000 ÷ 120 = 75 hours a day.\nSaved: 75 hours a day (about 9 people on 8-hour shifts).\nIn peak: keep the same team and absorb up to double the lines, or move people to packing and receiving, which become the new bottleneck. Re-check slotting before the peak because the A items change.',
      lang: 'notes'
    }
  },
  'lg-systems-kpis': {
    quiz: [
      { q: 'Which system usually sends the shipment details (weight, size, address) to the TMS?', o: ['The WMS, after packing', 'The customer', 'The carrier', 'The supplier'], a: 0,
        why: 'Once an order is packed, the WMS knows the real weight and size. It sends the shipment to the TMS, which books a carrier.' },
      { q: '4,750 of 5,000 orders were delivered on time. What is on-time delivery?', o: ['99.5%', '97.0%', '95.0%', '90.0%'], a: 2,
        why: '4,750 ÷ 5,000 = 95.0%, below the example target of 98%.' },
      { q: 'Total cost for the week was ¥3,000,000 for 5,000 orders. What is the cost per order?', o: ['¥6,000', '¥600', '¥60', '¥1,500'], a: 1,
        why: '¥3,000,000 ÷ 5,000 = ¥600 per order.' },
      { q: 'Pickers often move stock without scanning. Which KPI becomes untrustworthy first?', o: ['Cost per order', 'On-time delivery', 'Dock-to-stock', 'Inventory accuracy'], a: 3,
        why: 'Unscanned moves make the WMS location records wrong, so inventory accuracy falls (and later order accuracy and on-time delivery suffer too).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draw the systems map for a small online shop that uses a 3PL: name each system, which one owns which data (orders, items, stock by location, shipments, tracking) and the messages between them. Then choose three KPIs for the weekly meeting with the 3PL and write each formula.',
      hint: 'Start from the order: OMS → WMS → TMS → carrier, then add ERP (items, money) and the events coming back.',
      solution: 'Systems: OMS (orders), ERP (item master, invoices), WMS at the 3PL (stock by location, tasks), TMS or carrier portal (shipments, labels, tracking), carrier (events, POD).\nMessages: order OMS→WMS; item master ERP→WMS; ASN supplier→WMS; shipment WMS→TMS; booking TMS→carrier; tracking and POD carrier→TMS→OMS; stock levels WMS→OMS.\nKPIs: on-time delivery = on-time orders ÷ orders; order accuracy = error-free orders ÷ orders; cost per order = 3PL invoice ÷ orders.',
      lang: 'notes'
    }
  }
});
