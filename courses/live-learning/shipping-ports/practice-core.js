/* Shipping & Ports track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples; prices are example prices. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sp-ship-types': {
    quiz: [
      { q: 'A steel mill imports 70,000 t of iron ore in one shipment. Which ship and market does it most likely use?', o: ['A container ship on a liner service', 'A dry bulk carrier hired in the tramp market', 'A tanker on a liner service', 'A car carrier'], a: 1,
        why: 'Iron ore is loose cargo carried in bulk carriers, usually hired for one cargo or a period (tramp). Containers suit finished goods from many shippers.' },
      { q: 'What best describes liner shipping?', o: ['One charterer decides where the ship goes', 'Ships wait in port until a cargo is found', 'A published route and timetable, with cargo from many shippers on each ship', 'Only liquids are carried'], a: 2,
        why: 'Liners work like a bus service: fixed port rotation and schedule, open to any shipper who books space.' },
      { q: 'MV Aozora earns $1,260,000 and spends $420,000 on fuel, $160,000 on ports and $350,000 on ship cost. What is the voyage result?', o: ['$330,000', '$840,000', '$1,260,000', '$930,000'], a: 0,
        why: '420,000 + 160,000 + 350,000 = 930,000 of cost; 1,260,000 − 930,000 = 330,000 left.' },
      { q: 'Under a time charter, how is the ship owner mainly paid?', o: ['Per container lifted', 'A share of the cargo’s sale price', 'Per tonne of cargo delivered', 'A daily hire for the period'], a: 3,
        why: 'A time charter hires the ship for a period at a daily rate; the charterer directs the ship. Freight per tonne belongs to a voyage charter.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Fuel for MV Aozora’s next coal voyage rises from $420,000 to $560,000, and the freight rate drops from $18 to $16 per tonne. Cargo, port costs and the 25 days at $14,000 stay the same. Work out the new voyage result and say whether the owner should take the cargo.',
      hint: 'Revenue is tonnes × rate. Add the three costs, then subtract. Ask what the ship would earn if it sat idle instead.',
      solution: 'Revenue: 70,000 × $16 = $1,120,000.\nCost: $560,000 + $160,000 + $350,000 = $1,070,000.\nResult: $50,000.\nThe ship cost ($350,000) is paid even if the ship waits, so the voyage still covers it and adds $50,000. Take it unless a better cargo is likely soon, and check whether slower steaming could cut the fuel bill.',
      lang: 'notes'
    }
  },
  'sp-teu-loops': {
    quiz: [
      { q: 'A ship carries 3,000 forty-foot and 2,000 twenty-foot containers. How many TEU is that?', o: ['5,000 TEU', '8,000 TEU', '7,000 TEU', '10,000 TEU'], a: 1,
        why: 'Forty-foot boxes count as 2 TEU: 3,000 × 2 + 2,000 × 1 = 8,000 TEU.' },
      { q: 'A loop takes 56 days round trip. How many ships give a weekly service?', o: ['7', '56', '4', '8'], a: 3,
        why: 'One ship must leave each port every 7 days, so 56 ÷ 7 = 8 ships spaced a week apart.' },
      { q: 'The ship has 14,000 TEU capacity and 11,900 TEU booked. What is the utilisation?', o: ['85%', '15%', '118%', '75%'], a: 0,
        why: '11,900 ÷ 14,000 = 0.85. The other 2,100 TEU of space sail empty and earn nothing.' },
      { q: 'Three lines share ships on one loop under a vessel sharing agreement. What do they still do separately?', o: ['Nothing: they merge into one company', 'Sell space and set prices to their own customers', 'Own the port terminals together', 'Run one shared booking website'], a: 1,
        why: 'Partners share ships and port calls, but each sells and prices its own space. Merging into one company would be a joint venture, not a VSA.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Line plans a new weekly loop. At normal speed the round trip is 56 days; if the ships slow down to save fuel it becomes 70 days. Kumo owns 5 suitable ships. Work out how many ships each option needs and suggest how Kumo could still offer the service.',
      hint: 'Ships needed = round-trip days ÷ 7. Compare with the 5 ships Kumo owns, and remember the lesson’s last idea.',
      solution: 'Normal speed: 56 ÷ 7 = 8 ships. Slow steaming: 70 ÷ 7 = 10 ships.\nKumo owns only 5, so it cannot run either option alone.\nOptions: find partners for a vessel sharing agreement (e.g. Kumo 5 + partners 3 at normal speed, or 5 + 5 slow), or charter in extra ships. Slow steaming saves fuel but needs two more ships, so compare the fuel saved with the cost of those ships.',
      lang: 'notes'
    }
  },
  'sp-port-money': {
    quiz: [
      { q: 'In a landlord port, who usually runs the quay cranes?', o: ['The port authority', 'Customs', 'A terminal operator that leases the terminal', 'The shipper'], a: 2,
        why: 'The authority owns the land and quays and leases terminals; private operators buy the cranes and run the work.' },
      { q: 'Who usually pays the terminal for each box lifted on or off a ship?', o: ['The shipping line', 'The port authority', 'The trucker', 'The government'], a: 0,
        why: 'The line contracts the terminal and pays per lift, then recovers the cost from cargo owners as a terminal handling charge (THC).' },
      { q: 'Free time is 7 days and storage is ¥3,000 per box per day after that. The box leaves on day 10. What is the storage charge?', o: ['¥30,000', '¥21,000', '¥3,000', '¥9,000'], a: 3,
        why: 'Only the days after the free time count: 10 − 7 = 3 days × ¥3,000 = ¥9,000.' },
      { q: 'Why does a terminal want faster cranes when it is paid per box, not per hour?', o: ['Faster cranes raise the fee per lift', 'Most cost is fixed, so finishing sooner lets more ship calls and lifts fit into the same berth week', 'Customs charges by the hour', 'Faster cranes remove the need for a yard'], a: 1,
        why: 'Lease, cranes and staff cost about the same each week. More calls per berth spread that fixed cost over more paid lifts.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Minato Container Terminal is offered a new weekly call of 1,500 lifts at ¥16,000 per lift. The extra labour and power for each call cost ¥14M; lease and cranes are already paid. Should it accept, and what would you check first?',
      hint: 'Compare the extra revenue with the extra cost only. Then think about whether the berth has room.',
      solution: 'Extra revenue: 1,500 × ¥16,000 = ¥24M per call.\nExtra cost: ¥14M.\nIt adds ¥10M per call to cover fixed costs, so it is worth taking.\nCheck first: is there a berth window that does not delay current customers, enough yard space for the boxes, and enough crane drivers? A lower price may also lead existing lines to ask for the same rate.',
      lang: 'notes'
    }
  }
});
