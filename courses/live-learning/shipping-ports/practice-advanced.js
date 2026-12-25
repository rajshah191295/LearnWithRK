/* Shipping & Ports track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples; prices and rates are examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sp-docs-customs': {
    quiz: [
      { q: 'Which role of the bill of lading lets the holder of the original claim the cargo from the line?', o: ['Receipt', 'Evidence of the contract', 'Customs declaration', 'Document of title'], a: 3,
        why: 'An original negotiable B/L is a document of title: whoever lawfully holds it can claim the goods.' },
      { q: 'Under CIF Tokyo, where does risk pass from seller to buyer?', o: ['On board the ship at the load port', 'When the ship arrives in Tokyo', 'At the buyer\'s warehouse', 'When customs releases the goods'], a: 0,
        why: 'CIF makes the seller pay freight and insurance to Tokyo, but risk passes once the goods are on board at the load port.' },
      { q: 'Goods FOB ¥4,000,000, freight ¥300,000, insurance ¥20,000, duty 5%. What duty is due in Japan?', o: ['¥200,000', '¥216,000', '¥215,000', '¥432,000'], a: 1,
        why: 'Japan uses a CIF value: 4,000,000 + 300,000 + 20,000 = 4,320,000. 5% of that is ¥216,000.' },
      { q: 'Why does the HS code on a declaration matter so much?', o: ['It sets the ship\'s berth', 'It is the box number', 'It decides the duty rate and any import rules for the goods', 'It replaces the B/L'], a: 2,
        why: 'The HS code classifies the goods. The tariff rate, trade-agreement rates and controls all depend on it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura Living is offered the same tableware on DAP Tokyo warehouse terms for ¥4,500,000, or on FOB Shanghai for ¥4,000,000 (freight ¥300,000 and insurance ¥20,000 extra, paid by Sakura). Duty is 5% and consumption tax 10% in both cases. Which offer is cheaper, and what else would you weigh?',
      hint: 'Under DAP the seller pays freight to the warehouse, but duty and tax are still the buyer\'s. Customs value is still based on CIF.',
      solution: 'FOB: goods + freight + insurance = ¥4,320,000, plus local delivery to the warehouse paid by Sakura.\nDAP: ¥4,500,000 including freight and delivery.\nDuty and tax are paid by Sakura either way and are based on a CIF value, so they are about the same.\nSo FOB is cheaper if local trucking costs less than ¥180,000. Also weigh: under FOB Sakura carries risk from on board and must book the ship; under DAP the seller carries risk to the warehouse and handles the booking.',
      lang: 'notes'
    }
  },
  'sp-decarb': {
    quiz: [
      { q: 'Using the cube rule, a ship burning 100 t a day at 18 knots slows to 15 knots. About how much does it burn per day?', o: ['83 t', '69 t', '58 t', '42 t'], a: 2,
        why: '(15 ÷ 18)³ = 0.579, so about 58 t a day.' },
      { q: 'Why does fuel per voyage fall less than fuel per day when a ship slows down?', o: ['The voyage takes more days', 'Fuel gets cheaper at low speed', 'The ship carries more cargo', 'Port costs rise'], a: 0,
        why: 'Per day falls with the cube of speed, but the voyage takes longer, so per voyage falls roughly with the square.' },
      { q: 'What does the IMO CII give each large ship every year?', o: ['A sulphur limit', 'A speed limit', 'A list of ports it may visit', 'An A–E rating of its carbon intensity'], a: 3,
        why: 'CII rates operational carbon intensity from A to E. Poor ratings require a corrective plan.' },
      { q: 'A weekly loop has 35 sea days and 21 port days at 18 knots. At 15 knots, sea days become 42. How many ships are needed now?', o: ['8', '10', '9', '7'], a: 2,
        why: 'Round trip: 42 + 21 = 63 days. 63 ÷ 7 = 9 ships, one more than the 8 needed at 18 knots.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Line asks you to compare 18 and 15 knots on its Asia–Europe loop. Per voyage, slowing saves about 637 t of fuel. Fuel costs $600 per tonne (example), CO₂ is fuel × 3.114, and the EU ETS cost at 50% scope is €75 per tonne (example). The extra ship costs about $25,000 a day. Is slowing down worth it for one voyage of about 25 days?',
      hint: 'Add fuel saved and carbon cost saved, then compare with the cost of the extra ship over the voyage. Keep dollars and euros apart, or state your exchange rate.',
      solution: 'Fuel saved: 637 × $600 ≈ $382,000.\nCO₂ saved: 637 × 3.114 ≈ 1,984 t; ETS at 50% × €75 ≈ €74,000.\nExtra ship: the slower loop needs one more ship, paid every day; over the same 25 days that is 25 × $25,000 = $625,000.\nSo by these example numbers, savings (about $382,000 + €74,000) do not fully cover the extra ship. The answer moves with fuel and allowance prices, charter rates and what customers will pay for greener service, so show the break-even fuel price.',
      lang: 'notes'
    }
  },
  'sp-disruption-ai': {
    quiz: [
      { q: 'A loop grows from 56 to 70 days after a diversion. How many ships keep a weekly service?', o: ['8', '9', '10', '14'], a: 2,
        why: '70 ÷ 7 = 10 ships, two more than the 8 needed for 56 days.' },
      { q: 'Seven of ten ships arrived within one day of schedule. What is schedule reliability?', o: ['70%', '30%', '7%', '100%'], a: 0,
        why: 'Reliability = on-time arrivals ÷ all arrivals = 7 ÷ 10 = 70%.' },
      { q: 'Which step best protects a terminal against ransomware stopping the TOS for days?', o: ['A faster TOS server', 'Backups on the same network for quick access', 'Removing the gate cameras', 'Offline backups, a separate operations network and a tested manual fallback'], a: 3,
        why: 'Attackers encrypt what they can reach. Offline backups, network separation and a drilled manual mode shorten the outage.' },
      { q: 'How should you judge whether an ETA model is useful?', o: ['By how new the algorithm is', 'By comparing its average error with the schedule\'s on the same past voyages', 'By the number of input fields', 'By testing it on one voyage'], a: 1,
        why: 'Here the model\'s average error is 5 hours against 18 for the schedule, on the same ships. Test unusual periods too.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The terminal manager asks for a one-page disruption playbook for “ships arrive in bunches after a canal closure”. List the triggers, the first three actions, and who must be told.',
      hint: 'Think berth, yard and gate in that order, and use the ETA forecast as the trigger.',
      solution: 'Trigger: ETA forecast shows 3 or more ships within 24 hours, or berth occupancy above 85% for the next 3 days.\nActions: 1) agree a revised berth sequence with the lines, using waiting hours and contracts; 2) free yard space: move empties to depots, warn importers to collect early, adjust export cut-offs; 3) extend gate hours and open extra truck appointment slots.\nTell: lines (new berth times), forwarders and truckers (cut-offs, slots), yard and gang planners, and the port management body if anchorage fills.\nReview the playbook after each use.',
      lang: 'notes'
    }
  }
});
