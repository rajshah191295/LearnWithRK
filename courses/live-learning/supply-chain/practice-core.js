/* Supply Chain Management track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'scm-money': {
    quiz: [
      { q: 'Kumo has DIO 91, DSO 55 and DPO 52. What is its cash-to-cash cycle?', o: ['198 days', '94 days', '146 days', '36 days'], a: 1,
        why: 'Cash-to-cash = DIO + DSO − DPO = 91 + 55 − 52 = 94 days. 146 is DIO + DSO, which forgets that Kumo pays its supplier later.' },
      { q: 'Kumo holds ¥2,100 million of stock and holding cost is 20% a year. What does keeping that stock cost?', o: ['¥210 million', '¥2,100 million', '¥420 million', '¥138 million'], a: 2,
        why: '20% × ¥2,100 million = ¥420 million a year: capital, storage, obsolescence, insurance and loss together.' },
      { q: 'Which three things does a supply chain usually trade off against each other?', o: ['Price, brand and marketing', 'Suppliers, factories and stores', 'Speed, quality and safety', 'Service level, cost and inventory'], a: 3,
        why: 'Better service usually needs more stock or more cost. Good planning moves the whole triangle instead of trading one corner for another.' },
      { q: 'Kumo cuts 30 days of stock at the same service. Which result is right?', o: ['Cash freed ¥690 million once, holding cost saved ¥138 million a year', 'Revenue rises by ¥690 million', 'Holding cost saved ¥690 million a year', 'Gross margin rises from 30% to 36%'], a: 0,
        why: '30 days of cost of goods = 8,400 × 30 ÷ 365 ≈ ¥690 million, freed once. At 20% holding cost that saves about ¥138 million every year. Sales do not change.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A drinks maker has cost of goods of ¥3,650 million a year, inventory of ¥600 million, DSO 40 days and DPO 30 days. Work out its DIO and cash-to-cash cycle, and the cash freed if DIO falls by 20 days.',
      hint: 'DIO = inventory ÷ cost of goods × 365. Cash freed = cost of goods × days cut ÷ 365.',
      solution: 'DIO = 600 ÷ 3,650 × 365 = 60 days.\nCash-to-cash = 60 + 40 − 30 = 70 days.\nCutting 20 days frees 3,650 × 20 ÷ 365 = ¥200 million of cash, and at a 20% holding rate saves about ¥40 million a year.',
      lang: 'notes'
    }
  },
  'scm-scor': {
    quiz: [
      { q: 'Which SCOR process balances demand and supply for the whole chain?', o: ['Source', 'Plan', 'Deliver', 'Make'], a: 1,
        why: 'Plan sits above the others: it sets how much to buy, make and ship so that supply meets demand.' },
      { q: 'Kumo plans 10,000 pans against capacity of 10,400. How loaded are its lines?', o: ['96%', '104%', '90%', '100%'], a: 0,
        why: '10,000 ÷ 10,400 ≈ 96%. A plan above 100% would need overtime or a second source.' },
      { q: 'Retailers complain about late deliveries, but Kumo\'s supplier OTIF is only 94% and material often arrives late. Which box should you look at first?', o: ['Deliver only', 'Return', 'Source (and Plan)', 'Marketing'], a: 2,
        why: 'Late customer deliveries are a symptom. Name the box first: here the root cause may sit in Source, or in a Plan that ignores supplier reliability.' },
      { q: 'What does "chain of chains" mean in SCOR?', o: ['Each company has one big warehouse', 'All companies use the same ERP', 'Suppliers must copy their customers\' processes', 'One company\'s Deliver is the next company\'s Source'], a: 3,
        why: 'Every company runs its own Plan, Source, Make, Deliver and Return, linked to its neighbours. Delays pass along those links.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A bakery chain says: "Our stores run out of bread every afternoon." List one possible cause in each SCOR box (Plan, Source, Make, Deliver), so the team can check them one by one.',
      hint: 'Ask for each box: could this box alone cause empty shelves in the afternoon?',
      solution: 'Plan: the forecast for afternoons is too low, or the plan ignores the weekday pattern.\nSource: flour or packaging arrives late, so baking starts late.\nMake: the ovens cannot bake enough in the morning slot; one line was down.\nDeliver: the second delivery reaches stores after lunch, or trucks are routed badly.\nThen check data for each, before choosing a fix.',
      lang: 'notes'
    }
  },
  'scm-bullwhip': {
    quiz: [
      { q: 'Shoppers raise demand by 20%. In the lesson, how much did the factory\'s plan swing?', o: ['+20%', '+30%', '+68%', '+45%'], a: 2,
        why: 'Each tier ordered what it saw plus half the change. The store peaked at +30%, the wholesaler at +45% and the factory at +68%.' },
      { q: 'What is the root cause of the bullwhip in the lesson?', o: ['Each tier forecasts from the orders it receives, not from real sales', 'Shoppers change their minds every week', 'The factory is too small', 'Prices are too high'], a: 0,
        why: 'The wholesaler and the factory never see shoppers\' sales. They react to orders, which already contain the tier below\'s reaction.' },
      { q: 'Which is NOT a classic cause of the bullwhip effect?', o: ['Order batching', 'Price promotions', 'Shortage gaming', 'Sharing point-of-sale data'], a: 3,
        why: 'Sharing POS data is a cure: it lets every tier plan from real demand. Batching, promotions and gaming all make swings bigger.' },
      { q: 'When the factory plans from shoppers\' POS data, what happens to its swing?', o: ['It grows to +101%', 'It shrinks to the real +20%', 'It disappears completely', 'It stays at +68%'], a: 1,
        why: 'Planning from real sales removes the amplification. The factory still sees the real 20% rise, but no extra noise.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A drinks maker runs a big price promotion every March. Its factory works overtime in February and is idle in April. Write three changes that would calm the swings.',
      hint: 'Think about prices, information sharing and order size.',
      solution: '1. Replace one deep promotion with smaller, steadier price offers (or everyday low prices).\n2. Share retailers\' POS data with the factory so it plans from real sales, not from promotion orders.\n3. Ask retailers to order smaller amounts more often, and agree promotion volumes in S&OP months in advance.',
      lang: 'notes'
    }
  }
});
