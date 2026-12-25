/* Electricity Markets & Retail track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Hoshizora Denki, example prices). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'em-money': {
    quiz: [
      { q: 'Hoshizora Denki owns no power plants and no wires. What does it actually sell?',
        o: ['Electricity it generates at night', 'Use of the grid company\'s wires', 'A supply contract: it buys power, the grid delivers it, and it bills the customer', 'Shares in the regional utility'], a: 2,
        why: 'A retailer buys energy on the market or by contract, pays the grid company to deliver it, and earns its living from the customer relationship and the bill.' },
      { q: 'Of the ¥34 average price per kWh, which slice is the largest?',
        o: ['Wholesale energy, ¥14', 'Wheeling charge, ¥9', 'The retailer\'s own costs, ¥4', 'The margin, ¥2'], a: 0,
        why: 'Energy bought on JEPX or by contract is the biggest single cost. Wheeling is second; the margin is the smallest slice.' },
      { q: 'The retail price stays ¥34 but wholesale rises from ¥14 to ¥18. What happens to the margin?',
        o: ['It stays ¥2.0, because the price did not change', 'It falls to ¥1.0', 'It rises, because customers use more', 'It falls from ¥2.0 to −¥2.0, a loss'], a: 3,
        why: 'All other costs stay the same, so the extra ¥4 of energy cost comes straight out of the ¥2 margin: 2 − 4 = −2 per kWh.' },
      { q: 'Why is the renewable surcharge called a pass-through cost?',
        o: ['The retailer keeps it as profit', 'The retailer collects it from customers and hands it on to the national scheme', 'The grid company pays it to the retailer', 'It is only charged to new customers'], a: 1,
        why: 'The retailer bills the surcharge but does not keep it: it is passed on. Counting it as revenue makes the business look bigger than it is.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A start-up plans a fixed menu at ¥33 per kWh with the same cost stack as Hoshizora (energy ¥14, wheeling ¥9, surcharge ¥3.5, capacity ¥1, imbalance ¥0.5, own costs ¥4). Work out its margin per kWh, and what happens if wholesale rises to ¥16.',
      hint: 'Add up all six costs first, then subtract from the price. Only the energy line changes in the second case.',
      solution: 'Costs = 14 + 9 + 3.5 + 1 + 0.5 + 4 = ¥32, so the margin is 33 − 32 = <b>¥1.0 per kWh</b> (about 3%). At ¥16 wholesale costs become ¥34 and the margin is <b>−¥1.0</b>: a loss on every kWh. The start-up needs a higher price, lower own costs or a hedge before it launches.',
      lang: 'notes'
    }
  },
  'em-slots': {
    quiz: [
      { q: 'How many 30-minute slots does a day have in Japan\'s market?',
        o: ['24', '48', '96', '1, priced as a daily block'], a: 1,
        why: '24 hours × 2 = 48 slots. Each is bought, priced, metered and settled on its own.' },
      { q: 'Homes draw 11,200 kW on average for one 30-minute slot. How much energy is that?',
        o: ['11,200 kWh', '22,400 kWh', '5,600 kWh', '560 kWh'], a: 2,
        why: 'Energy = average kW × hours = 11,200 × 0.5 = 5,600 kWh, or 5.6 MWh.' },
      { q: 'Hoshizora paid ¥12.7 per kWh over the day, but the plain average of the 48 prices was ¥11.8. Why?',
        o: ['JEPX charged it a fee', 'It bought too much energy', 'The meters were wrong', 'Its demand is highest in the slots where the price is highest'], a: 3,
        why: 'The volume-weighted price counts each slot by how much was bought. Evening peaks in both demand and price pull it above the plain average.' },
      { q: 'With 20,000 smart meters, how many 30-minute readings arrive each day?',
        o: ['960,000', '20,000', '48,000', '480,000'], a: 0,
        why: '20,000 meters × 48 readings = 960,000 values a day, each used for settlement and billing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two customers each use 300 kWh a month. Aiko uses most of hers in the evening slots; Kenji runs his heat-pump water heater at night. Explain in 3–4 sentences which one costs Hoshizora more to supply, and what menu idea that suggests.',
      hint: 'Think about the price in the slots each one uses, not the monthly total.',
      solution: 'Aiko costs more: her kWh fall in the evening slots where the JEPX price is highest, so her volume-weighted cost is above the average. Kenji\'s night use is in cheap slots. The same monthly kWh can mean very different supply costs. A <b>time-of-use menu</b> with a lower night rate would reward customers like Kenji and price evening use closer to its real cost.',
      lang: 'notes'
    }
  },
  'em-bill': {
    quiz: [
      { q: 'A home on a 30 A contract uses 0 kWh in a month. What does it still pay?',
        o: ['Nothing', 'The basic charge', 'The fuel cost adjustment', 'The tier 1 energy charge'], a: 1,
        why: 'The basic charge depends on the contract size, not on use. Every per-kWh line is zero at 0 kWh.' },
      { q: 'With tiers at 120 and 300 kWh, how are 260 kWh split?',
        o: ['260 kWh at the tier 2 rate', '120 kWh tier 1 and 140 kWh tier 3', '120 kWh tier 1 and 140 kWh tier 2', '130 kWh in each tier'], a: 2,
        why: 'The first 120 kWh are billed at tier 1, the next 140 kWh (up to 260) at tier 2. Tier 3 starts only above 300 kWh.' },
      { q: 'Which part of the bill can a retailer set freely to compete?',
        o: ['Its menu: the basic charge and energy rates', 'The renewable surcharge rate', 'The wheeling charge', 'The national consumption tax'], a: 0,
        why: 'The renewable surcharge is one national rate and wheeling is regulated. The retailer competes on its own menu and service.' },
      { q: 'A bill rose though no menu price changed and use was the same. What is the most likely cause?',
        o: ['A new basic charge was added', 'The meter reading date moved', 'Tier 1 was removed', 'The fuel cost adjustment rose after fuel import prices went up'], a: 3,
        why: 'The fuel cost adjustment follows average fuel import prices from earlier months, so it can push the bill up with no change in the menu.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Using the lesson\'s rates (basic ¥900; tier 1 ¥30.00 up to 120 kWh; tier 2 ¥36.50 to 300 kWh; tier 3 ¥40.00; fuel adjustment +¥1.50; surcharge ¥3.50), work out the bill for a home that used 350 kWh.',
      hint: 'Split 350 kWh into the three tiers first: 120, 180 and 50.',
      solution: 'Basic ¥900. Tier 1: 120 × 30.00 = ¥3,600. Tier 2: 180 × 36.50 = ¥6,570. Tier 3: 50 × 40.00 = ¥2,000. Fuel adjustment: 350 × 1.50 = ¥525. Surcharge: 350 × 3.50 = ¥1,225. <b>Total ¥14,820</b>, about ¥42.3 per kWh.',
      lang: 'notes'
    }
  }
});
