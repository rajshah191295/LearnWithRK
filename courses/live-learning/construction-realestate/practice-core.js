/* Construction & Real Estate track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cr-money-chain': {
    quiz: [
      { q: 'Kitamura Construction signs a ¥2,400M contract, pays ¥2,040M to subcontractors and spends ¥216M on its own site costs. What is its margin?', o: ['¥360M (15%)', '¥144M (6%)', '¥216M (9%)', '¥2,040M (85%)'], a: 1,
        why: '¥2,400M − ¥2,040M − ¥216M = ¥144M, which is 6% of the contract. ¥360M (15%) forgets the GC’s own site costs.' },
      { q: 'Who usually holds the main construction contract with the owner?', o: ['The architect', 'Each specialist subcontractor separately', 'The general contractor', 'The property manager'], a: 2,
        why: 'The GC (元請) signs one contract with the owner and then buys the trades from subcontractors. The architect is hired separately for design.' },
      { q: 'On a lump-sum contract, subcontract prices rise 5% (from ¥2,040M to ¥2,142M) and the price to the owner cannot change. What happens?', o: ['The margin falls from ¥144M to ¥42M', 'The owner pays the extra ¥102M', 'The margin stays ¥144M because subs absorb it', 'The contract becomes cost-plus'], a: 0,
        why: 'A lump-sum price puts cost risk on the contractor: ¥2,400M − ¥2,142M − ¥216M = ¥42M. Only owner-requested changes would be priced as change orders.' },
      { q: 'Why can a profitable contractor still run short of cash?', o: ['Because margins are always negative', 'Because the owner pays everything at handover by law', 'Because subcontractors never invoice', 'Because it may pay subs and staff before the owner’s monthly payment arrives'], a: 3,
        why: 'Money flows owner → GC → subs with delays at each step. If the GC pays out before it is paid, it needs working capital even when the project makes a profit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You advise Kitamura Construction on a new ¥1,000M lump-sum bid. Subcontracts are expected to cost ¥860M and site costs ¥90M. Work out the margin in yen and percent, then the margin if subcontract prices rise 3%. Would you add anything to the bid or the contract?',
      hint: 'Margin = contract − subcontracts − site costs. A 3% rise applies to the ¥860M only.',
      solution: 'Margin: ¥1,000M − ¥860M − ¥90M = ¥50M (5%).\nSubs +3%: ¥860M × 1.03 = ¥885.8M → margin ¥24.2M (2.4%).\nA 3% price move halves the margin. Options: add a priced contingency, ask for a price-adjustment (escalation) clause for steel and labour, lock key subcontract prices before signing, and make sure owner changes go through change orders.',
      lang: 'notes'
    }
  },
  'cr-phases': {
    quiz: [
      { q: 'In which phase does the owner have the most influence on the final cost at the least cost of change?', o: ['Handover', 'Design', 'Build', 'The defects period'], a: 1,
        why: 'During design a change is a drawing change. Once concrete is poured, the same change means demolition, delay and rework.' },
      { q: 'The owner’s estimate is ¥2,380M. GC C bids ¥2,150M, about 9.7% below. What should the owner do first?', o: ['Award to GC C at once', 'Reject GC C without reading the bid', 'Check GC C’s exclusions, assumptions and capacity before deciding', 'Ask GC A and B to match ¥2,150M'], a: 2,
        why: 'A bid far below a sound estimate often leaves out scope or relies on later claims. Compare it line by line first; it may still be valid.' },
      { q: 'What is a change order?', o: ['An agreed change to scope, price or dates during the build', 'A question from the site to the designer', 'The list of small defects at handover', 'The monthly payment claim'], a: 0,
        why: 'A change order formally changes the contract. A site question is an RFI; small defects go on the punch list; the monthly claim is the progress payment.' },
      { q: 'Which item belongs to a good handover, not only to the end of construction?', o: ['The tender package', 'The schematic design', 'The owner’s cost estimate', 'As-built drawings and O&amp;M manuals for the people who will run the building'], a: 3,
        why: 'Handover gives the operators what they need: as-built drawings, operation and maintenance manuals, training, asset data and the keys.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small clinic owner wants to open in 18 months and asks whether to use design-bid-build or design-build. They have no in-house construction staff and care most about the opening date. Write a short recommendation with two risks and how you would manage them.',
      hint: 'Think about speed, who is responsible when design and site disagree, and how the owner checks the price without its own experts.',
      solution: 'Recommendation: design-build. One firm designs and builds, so work can overlap and the clinic has one point of responsibility, which suits a tight date and a client with no construction staff.\nRisk 1: less price competition. → Ask 2–3 design-build firms for proposals on the same brief and hire an independent cost consultant to review the price.\nRisk 2: the builder makes design choices that cut cost but hurt the clinic (finishes, equipment space). → Write a clear performance brief (rooms, medical gas, infection-control finishes) and approve each design stage.',
      lang: 'notes'
    }
  },
  'cr-property-life': {
    quiz: [
      { q: 'Aoba Square cost ¥4,000M to develop and sells for ¥5,000M. What is the profit on cost?', o: ['20%', '25%', '80%', '125%'], a: 1,
        why: 'Profit ¥1,000M ÷ cost ¥4,000M = 25%. 20% is profit on the sale price (¥1,000M ÷ ¥5,000M), a different measure.' },
      { q: 'A tenant’s air-conditioning fails. Whose job is it to get it repaired?', o: ['The asset manager', 'The leasing agent', 'The developer', 'The facility / building manager'], a: 3,
        why: 'FM/BM runs the building’s equipment. The PM handles the tenant relationship and budget, and may instruct the FM, but the repair is facility work.' },
      { q: 'Which cost is a soft cost?', o: ['Design and permit fees', 'The land price', 'Concrete and steel', 'The facade subcontract'], a: 0,
        why: 'Soft costs are everything except land and physical construction: design, permits, legal, finance and marketing.' },
      { q: 'Who usually earns money mainly from steady fees rather than from taking development risk?', o: ['The developer', 'The land seller', 'The property manager', 'The equity investor in a new development'], a: 2,
        why: 'PMs, AMs and FMs earn fees for service. The developer and equity investors take the risk and the upside.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A developer looks at a smaller site: land ¥600M, construction ¥1,500M, soft costs ¥300M. It expects to sell the finished building for ¥2,880M. Work out total cost, profit and profit on cost. Then name two things that could wipe out the profit before the sale.',
      hint: 'Total cost = land + construction + soft costs. Profit on cost = profit ÷ total cost.',
      solution: 'Total cost: ¥600M + ¥1,500M + ¥300M = ¥2,400M.\nProfit: ¥2,880M − ¥2,400M = ¥480M.\nProfit on cost: ¥480M ÷ ¥2,400M = 20%.\nRisks: slow lease-up (empty space earns nothing while interest runs), construction cost overrun, higher interest rates or cap rates that cut the sale price, permit delays.',
      lang: 'notes'
    }
  }
});
