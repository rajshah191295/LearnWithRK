/* Oil & Gas track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (example prices in $/bbl). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'og-value-chain': {
    quiz: [
      { q: 'Which segment of the chain earns mainly a fee for each barrel it moves?',
        o: ['Upstream', 'Downstream', 'Midstream', 'Retail stations'], a: 2,
        why: 'Pipelines, ships and terminals are paid to move and store oil and gas, so their income follows volume, not the price.' },
      { q: 'Crude sells at $75 and the lifting cost is $15. What does the producer keep per barrel, before tax and royalties?',
        o: ['$60', '$90', '$15', '$75'], a: 0,
        why: '$75 − $15 = $60. Taxes and royalties then take part of it.' },
      { q: 'Crude falls from $75 to $55 while product prices fall by the same amount. What happens to the refiner\'s margin?',
        o: ['It falls by $20', 'It roughly stays the same', 'It rises by $20', 'It turns negative'], a: 1,
        why: 'The refiner earns the spread between products and crude. If both fall together, the spread, and so the margin, holds.' },
      { q: 'About how many litres are in one barrel of oil?',
        o: ['100', '200', '42', '159'], a: 3,
        why: 'One barrel is about 159 litres (42 US gallons). 42 is the number of gallons, not litres.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client says: "Oil prices just dropped 25%, so every oil company will have a terrible year." Using the value chain, write 3–4 sentences to correct this.',
      hint: 'Think about how each segment earns its money: price, fee or spread.',
      solution: 'It depends on where the company sits. Upstream producers earn the crude price minus their costs, so they are hit hardest. Midstream companies earn fees on volume, so their income barely moves unless flows fall. Refiners earn the spread between products and crude; if product prices fall as much as crude, their margin holds. Integrated companies see the upstream hit softened by the other segments.',
      lang: 'notes'
    }
  },
  'og-benchmarks': {
    quiz: [
      { q: 'A cargo of medium sour crude is priced at "Dubai minus $1.20" with Dubai at $76. What is the cargo price?',
        o: ['$77.20', '$74.80', '$76.00', '$75.20'], a: 1,
        why: '$76 − $1.20 = $74.80. A minus differential means the grade is worth less than the marker, here because it is more sour.' },
      { q: 'Which crude marker matters most for refiners in Japan?',
        o: ['WTI', 'Henry Hub', 'Dubai / Oman', 'TTF'], a: 2,
        why: 'Japan buys most of its crude from the Middle East, which is priced off Dubai and Oman. Henry Hub and TTF are gas prices.' },
      { q: 'Which crude usually sells at the highest price?',
        o: ['Light and sweet', 'Heavy and sour', 'Heavy and sweet', 'Light and sour'], a: 0,
        why: 'Light crude gives more high-value fuels and sweet crude needs less sulfur removal, so light sweet crude earns a premium.' },
      { q: 'Why can\'t you compare an oil price of $78 per barrel with a gas price of $12 per MMBtu directly?',
        o: ['Gas is always cheaper', 'They are in different currencies', 'Oil is priced weekly and gas daily', 'They use different units: you must convert to the same energy basis first'], a: 3,
        why: 'One barrel holds about 5.8 MMBtu, so $78 a barrel is about $13.4 per MMBtu. Only then can the two be compared.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese utility asks why its LNG bill rose although spot LNG (JKM) fell last month. Explain in 3–4 sentences what to check.',
      hint: 'Many Japanese LNG contracts are not linked to JKM. Which price are they linked to, and with what timing?',
      solution: 'First check what the contract is linked to: many long-term Japanese LNG contracts follow JCC, the average price of crude imported into Japan, not the spot JKM price. JCC often uses averages of past months, so a crude price rise a few months ago can still be feeding through. Then check volumes and the yen exchange rate, since the bill is paid in yen. Only spot cargoes would follow JKM directly.',
      lang: 'notes'
    }
  },
  'og-midstream': {
    quiz: [
      { q: 'A pipeline carries 300,000 bbl/day at a tariff of $1.50. What is its daily tariff income?',
        o: ['$450,000', '$200,000', '$45,000', '$4,500,000'], a: 0,
        why: '300,000 × $1.50 = $450,000 a day, or about $164 million a year.' },
      { q: 'What hurts a pipeline owner\'s income most?',
        o: ['A fall in the oil price', 'Less oil flowing through the line', 'A rise in product prices', 'A stronger contango'], a: 1,
        why: 'Tariff income is volume × fee. A declining field or a long outage cuts volume, and with it income. The oil price itself does not change the fee.' },
      { q: 'Why is natural gas turned into LNG before shipping?',
        o: ['To remove all its energy', 'To make it safe to burn', 'Because ships can only carry liquids by law', 'As a liquid it takes about 1/600 of the space'], a: 3,
        why: 'Cooling gas to about −162 °C makes it liquid and shrinks it about 600 times, which makes shipping across oceans worthwhile.' },
      { q: 'Spot crude is $70, the 6-month future is $73.50, and storage plus financing costs $2. What is the contango profit per barrel?',
        o: ['$3.50', '$5.50', '$1.50', '$2.00'], a: 2,
        why: '$73.50 − $70 − $2 = $1.50 per barrel. If the gap narrows below the storage cost, the trade stops paying.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An investor asks whether a pipeline company is a safe bet in a falling oil market. Give a balanced answer in 3–4 sentences.',
      hint: 'Separate price risk from volume risk, and think about contract types.',
      solution: 'A pipeline earns tariffs on volume, so a lower oil price does not cut its income directly. The real risk is volume: if low prices make producers drill less, the fields feeding the line decline and flows fall. Long-term ship-or-pay contracts protect income even if shippers send less. So it is safer than upstream, but check how much capacity is under such contracts and how healthy the connected fields are.',
      lang: 'notes'
    }
  },
  'og-refining': {
    quiz: [
      { q: 'Crude $75, gasoline $93, diesel $102. What is the 3-2-1 crack spread?',
        o: ['$18', '$27', '$21', '$24'], a: 2,
        why: '(2 × 93 + 102 − 3 × 75) ÷ 3 = (186 + 102 − 225) ÷ 3 = 63 ÷ 3 = $21 per barrel of crude.' },
      { q: 'What does a cracker add to a refinery?',
        o: ['It removes sulfur from diesel', 'It turns heavy residue into lighter, higher-value fuels', 'It heats crude for distillation', 'It stores finished products'], a: 1,
        why: 'Crackers break heavy molecules into gasoline and diesel. Hydrotreaters remove sulfur; the furnace heats crude.' },
      { q: 'Why is the crack spread not the refinery\'s profit?',
        o: ['It ignores operating costs such as energy, staff and maintenance', 'It counts crude twice', 'It is measured in litres, not barrels', 'It includes taxes on fuel'], a: 0,
        why: 'The crack spread is a gross margin. Energy, people, catalysts and maintenance still have to be paid from it.' },
      { q: 'Diesel falls from $102 to $90 while crude and gasoline stay the same. What is the new 3-2-1 spread?',
        o: ['$21', '$9', '$12', '$17'], a: 3,
        why: '(2 × 93 + 90 − 225) ÷ 3 = 51 ÷ 3 = $17. One product falling cuts the spread even with crude unchanged.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A refinery manager says: "Crude went up $10, we are in trouble." Write 3–4 sentences on what you would check before agreeing.',
      hint: 'What actually sets a refiner\'s margin?',
      solution: 'First check product prices: if gasoline and diesel rose by a similar amount, the crack spread, and so the margin, may be unchanged. Then check the refinery\'s own crude diet and product slate, since a 3-2-1 spread is only a rough guide. Look at utilisation too, because fixed costs per barrel rise if the plant runs below capacity. Only if the spread has narrowed is the refinery really in trouble.',
      lang: 'notes'
    }
  }
});
