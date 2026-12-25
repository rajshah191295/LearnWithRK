/* Water & Utilities track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'water-cycle': {
    quiz: [
      { q: 'In the lesson\'s loop, what comes straight after the customers?', o: ['The treatment plant', 'The distribution reservoirs', 'The sewers', 'The river'], a: 2,
        why: 'Used water leaves buildings through sewers, goes to the wastewater plant and only then returns to the river.' },
      { q: 'Why do water utilities build reservoirs on high ground?', o: ['To store treated water and use gravity to keep pressure in the mains', 'To let sunlight disinfect the water', 'Because the law forbids storing water near homes', 'To collect rainwater for the treatment plant'], a: 0,
        why: 'A reservoir evens out daily peaks, and its height gives pressure to the network with less pumping.' },
      { q: 'In the example bill (20 m³, ¥6,000), how much is the sewerage charge?', o: ['¥3,300', '¥6,000', '¥300', '¥2,700'], a: 3,
        why: 'Water is ¥3,300 and sewerage ¥2,700; together ¥6,000, about ¥300 per m³.' },
      { q: 'About what share of the water bureau\'s costs grows with the volume of water it sells?', o: ['About 90%', 'About 10%: power and chemicals', 'About 50%', 'All of it'], a: 1,
        why: 'Depreciation, repairs, staff and interest stay the same when sales fall. Only power and chemicals (10% here) follow the volume.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A city council member asks: "Our town uses 20% less water than 20 years ago, so why can\'t the water bureau cut its costs by 20%?" Write a three-sentence answer using the lesson\'s loop and cost split.',
      hint: 'Which parts of the loop still have to exist even if every customer uses less? Which costs follow the volume?',
      solution: 'Model answer:\n1. Every street still needs its main, and the plants, reservoirs and sewers must still run, so the network is the same size.\n2. About 90% of our costs (depreciation, repairs, staff, interest) come from that network, and only about 10% (power and chemicals) falls with volume.\n3. So 20% less water saves only about 2% of cost; real savings need a smaller or shared network, not just less water.',
      lang: 'notes'
    }
  },
  'tariffs': {
    quiz: [
      { q: 'Using the lesson\'s tariff, what does a household using 12 m³ in a month pay?', o: ['¥2,000', '¥2,160', '¥2,360', '¥1,200'], a: 2,
        why: 'Basic ¥1,000 + 10 × ¥100 + 2 × ¥180 = ¥2,360. Each block is charged only for the m³ inside it.' },
      { q: 'The utility\'s cost per m³ is ¥180 and the average price is ¥171. What is the cost recovery ratio?', o: ['95%', '105%', '9%', '171%'], a: 0,
        why: '171 ÷ 180 = 0.95. Below 100% means charges do not cover the cost of supply.' },
      { q: 'Billed volume falls 10%. Why does cost fall only 1%?', o: ['Because tariffs rise automatically', 'Because leaks increase', 'Because the basic charge goes up', 'Because 90% of cost is fixed, so only the 10% variable part falls by 10%'], a: 3,
        why: '0.9 + 0.1 × 0.9 = 0.99, so cost falls just 1% while revenue falls 10%.' },
      { q: 'In the lesson, why does the single person pay the highest price per m³ (¥225)?', o: ['They are in the top block', 'The fixed basic charge is spread over very few m³', 'Small users pay a higher block price', 'Their meter is larger'], a: 1,
        why: 'The ¥1,000 basic charge divided over only 8 m³ adds ¥125 per m³. The blocks themselves are cheapest for small users.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The council refuses a tariff rise above 10%. Using the lesson\'s "volume falls 10%" case (cost ¥6,237M, 31.5M m³, average price ¥171), how much cost must the utility cut to break even with a 10% rise?',
      hint: 'Work out the new average price, multiply by the billed volume to get revenue, and compare with the cost.',
      solution: 'New price = 171 × 1.10 = ¥188.1 per m³.\nRevenue = 31.5M m³ × ¥188.1 = ¥5,925M.\nCost ¥6,237M − revenue ¥5,925M ≈ ¥312M to cut (about 5% of cost), for example by sharing a plant with a neighbour or slowing renewals of low-risk pipes.',
      lang: 'notes'
    }
  },
  'water-balance': {
    quiz: [
      { q: 'In the lesson\'s balance, what is non-revenue water?', o: ['11,500 m³ a day: the water losses', '9,000 m³ a day: the real losses', '13,000 m³ a day: input minus billed consumption', '1,500 m³ a day: unbilled use'], a: 2,
        why: 'NRW = 100,000 − 87,000 = 13,000. It includes losses (11,500) plus unbilled authorized use (1,500).' },
      { q: 'An old customer meter reads 5% low. Where does the missing water belong?', o: ['Real losses', 'Unbilled authorized consumption', 'Billed authorized consumption', 'Apparent losses'], a: 3,
        why: 'The water reached the customer but was not paid for: an apparent (commercial) loss, not a leak.' },
      { q: 'Why are the 2,500 m³ of apparent losses worth more a year (¥156M) than the 9,000 m³ of real losses (¥131M)?', o: ['Apparent losses are valued at the price (¥171), real losses at the production cost (¥40)', 'Apparent losses are larger in volume', 'Real losses are paid back by insurance', 'Leaks are repaired for free'], a: 0,
        why: 'An unpaid m³ loses the full price; a leaked m³ only wastes what it cost to make, unless water is scarce.' },
      { q: 'Water used by the fire brigade from hydrants, with no bill, is…', o: ['A real loss', 'Unbilled authorized consumption', 'An apparent loss', 'Billed unmetered consumption'], a: 1,
        why: 'It was allowed but not billed, so it counts in NRW but not in losses.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A neighbouring utility reports: input 50,000 m³/day, billed 44,000, unbilled authorized 500, apparent losses 1,000. Build its water balance: real losses, NRW in m³ and %, and say what to tackle first.',
      hint: 'Real losses are what is left after billed, unbilled and apparent are taken from the input.',
      solution: 'Authorized = 44,000 + 500 = 44,500; losses = 50,000 − 44,500 = 5,500.\nReal losses = 5,500 − 1,000 = 4,500 m³/day.\nNRW = 50,000 − 44,000 = 6,000 m³/day = 12%.\nReal losses are 75% of the losses, so start with leak detection (district metering, night flow), while checking that the apparent-loss estimate is not hiding meter problems.',
      lang: 'notes'
    }
  }
});
