/* Food & Beverage track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'restaurant-pl': {
    quiz: [
      { q: 'Izakaya Tsubame spends ¥300 on food and ¥300 on labour for every ¥1,000 of sales. What is its prime cost?', o: ['30%, the food cost', '60%, food plus labour', '70%, food plus labour plus rent', '8%, the profit'], a: 1,
        why: 'Prime cost (the FL cost) is food + labour: ¥600 of ¥1,000 = 60%. Adding rent gives FLR (70%).' },
      { q: 'Which pair of costs can a restaurant manager usually change week by week?', o: ['Rent and depreciation', 'Card fees and rent', 'Interest and tax', 'Food cost and labour'], a: 3,
        why: 'Food (portions, waste, buying) and labour (shift plans) move every week. Rent is fixed by the lease.' },
      { q: 'Sales are ¥8,000,000 a month and profit is ¥640,000. Food cost rises 2 points because of waste. What is the new profit?', o: ['¥480,000', '¥627,200', '¥624,000', '¥560,000'], a: 0,
        why: '2% of ¥8,000,000 = ¥160,000, which comes straight out of profit: ¥640,000 − ¥160,000 = ¥480,000, a quarter less. ¥627,200 is the trap of taking 2% of the profit instead.' },
      { q: 'What does FLR mean?', o: ['Food, labour and repairs as % of sales', 'Floor, lighting and rent', 'Food, labour and rent as % of sales', 'Fixed, labour and revenue'], a: 2,
        why: 'FLR = food + labour + rent. A common rule of thumb is about 70% of sales or less; Tsubame is at exactly 70%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A ramen shop sells ¥4,500,000 a month. Food cost ¥1,530,000, labour ¥1,260,000, rent ¥540,000, other costs ¥900,000. Compute food %, labour %, prime cost %, FLR % and profit. Which cost would you look at first, and why?',
      hint: 'Divide each cost by sales. Compare prime cost with about 60% and FLR with about 70%.',
      solution: 'Food 34%, labour 28%, prime cost 62%, rent 12%, FLR 74%, other 20%. Profit = ¥4.5M − ¥4.23M = ¥270,000 (6%).\nFirst look: food cost at 34% is high for ramen. Check portion sizes (noodles, chashu), waste at closing and supplier prices. Rent at 12% is also heavy; it cannot change soon, so prime cost must stay tight.',
      lang: 'notes'
    }
  },
  'seats-turns': {
    quiz: [
      { q: 'Tsubame has 40 seats and serves 80 lunch covers. How many lunch turns is that?', o: ['0.5', '40', '2.0', '80'], a: 2,
        why: 'Turns = covers ÷ seats = 80 ÷ 40 = 2.0: every seat was used twice.' },
      { q: 'Dinner has 60 covers at a ¥4,000 average check. What are dinner sales?', o: ['¥240,000', '¥160,000', '¥24,000', '¥64,000'], a: 0,
        why: 'Sales = covers × average check = 60 × ¥4,000 = ¥240,000.' },
      { q: 'Lunch earns ¥80,000 over 2 open hours and dinner ¥240,000 over 5. Why use RevPASH to compare them?', o: ['It ignores the number of seats', 'It is required for tax returns', 'It only counts drinks', 'It puts both periods on the same basis: yen per seat per open hour'], a: 3,
        why: 'RevPASH = sales ÷ (seats × hours): ¥1,000 at lunch and ¥1,200 at dinner, a fair comparison despite different lengths.' },
      { q: 'An izakaya is full only on Friday nights. Which lever is most likely to raise sales on a quiet Tuesday?', o: ['Faster table turns', 'A higher average check and more reasons to visit', 'Fewer seats', 'Longer opening hours at lunch only'], a: 1,
        why: 'Faster turns only help when guests are waiting for a table. On a half-empty night, more covers (reasons to come) and a higher check matter.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 30-seat café does 1.8 lunch turns at ¥1,200 and 0.8 dinner turns at ¥2,000, 26 days a month. The owner wants ¥200,000 more sales a month. Compute today’s monthly sales and give two different ways to get there, with numbers.',
      hint: 'Sales = seats × turns × check × days, for each period. Change one input at a time and see how much it moves the month.',
      solution: 'Lunch 54 covers × ¥1,200 = ¥64,800; dinner 24 × ¥2,000 = ¥48,000; day ¥112,800; month ¥2,932,800.\nWay 1, dinner turns: +0.26 turns ≈ +8 covers a day × ¥2,000 × 26 = +¥416,000 (more than enough; +4 covers gives ¥208,000).\nWay 2, lunch check: +¥150 (a drink or dessert set) × 54 × 26 = +¥210,600.\nI would test the lunch check first: lunch is already busy, so the guests are there.',
      lang: 'notes'
    }
  },
  'formats-franchise': {
    quiz: [
      { q: 'In the lesson, quick-service serves 600 covers a day at ¥750. What are its daily sales?', o: ['¥375,000', '¥304,000', '¥750,000', '¥450,000'], a: 3,
        why: '600 × ¥750 = ¥450,000. ¥375,000 is full-service and ¥304,000 the izakaya.' },
      { q: 'Why does the izakaya in the lesson have the lowest food cost %?', o: ['Drinks make up much of the check and cost less to make than food', 'It buys lower-quality ingredients', 'It has fewer staff', 'Rent is included in food cost'], a: 0,
        why: 'Drinks such as beer and highballs usually have a lower cost % than food, so a drinks-heavy check lowers the overall food cost %.' },
      { q: 'A franchise store sells ¥5,000,000 a month. Royalty is 5% and ad fund 2% of sales. What does it pay HQ in total?', o: ['¥250,000', '¥350,000', '¥100,000', '¥500,000'], a: 1,
        why: '7% of ¥5,000,000 = ¥350,000 (¥250,000 royalty + ¥100,000 ad fund). It is paid on sales, even in a month with no profit.' },
      { q: 'What is the main trade-off for a franchisor compared with running company-owned stores?', o: ['It must pay every store’s rent', 'It keeps all store profit', 'It grows faster with less capital, but has less direct control over each store', 'It cannot use a central kitchen'], a: 2,
        why: 'Franchisees invest their own money and run the stores, so HQ grows fast, but quality depends on owners it does not employ.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend is offered a franchise: expected sales ¥4,000,000 a month, profit before fees 9%, royalty 6% of sales, ad fund 1%. They will also repay a ¥12M opening loan at ¥200,000 a month. Should they sign? Show the numbers and two questions to ask HQ.',
      hint: 'Compute the yen left after fees and the loan in a normal month, then try a month with 15% lower sales.',
      solution: 'Normal month: profit ¥360,000 − royalty ¥240,000 − ad ¥40,000 = ¥80,000, minus loan ¥200,000 = −¥120,000. It loses money even in the plan.\nAt −15% sales the gap gets worse, because fees follow sales.\nAnswer: do not sign as offered.\nAsk HQ: (1) real sales and profit of similar stores in their first two years, (2) whether the royalty can be lower in year one or tied to profit.',
      lang: 'notes'
    }
  },
  'food-value-chain': {
    quiz: [
      { q: 'What is the main reason a restaurant chain builds a central kitchen?', o: ['To avoid food safety rules', 'To make sauces and prep once, with the same taste in every store and less skill needed in each kitchen', 'To sell directly to farms', 'To replace delivery apps'], a: 1,
        why: 'A CK centralises prep for consistency and efficiency. The risk: one mistake reaches every store.' },
      { q: 'A ¥1,000 order comes through a delivery app with a 35% fee, ¥300 food cost and ¥50 packaging. What is left?', o: ['¥700', '¥650', '¥350', '¥300'], a: 3,
        why: '¥1,000 − ¥350 − ¥300 − ¥50 = ¥300, against ¥700 for the same food eaten in the restaurant.' },
      { q: 'Which flows go back UP the chain from guest towards the farm?', o: ['Money and orders', 'Only goods', 'Goods and packaging', 'Nothing flows up'], a: 0,
        why: 'Goods flow down to the guest; money and orders (demand) flow back up through each step.' },
      { q: 'What does 業務用 (gyōmu-yō) mean on a food product?', o: ['Imported food', 'Organic food', 'Made for business use, such as restaurants: big packs, steady specs', 'Food for home delivery only'], a: 2,
        why: '業務用 products are made for restaurants, caterers and other businesses rather than home shoppers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your 8-store curry chain gets 25% of orders through delivery apps at the same price as dine-in. The app fee is 35%. Propose a delivery pricing and menu plan, with one number that shows it works.',
      hint: 'Work out what is left from a delivery order today, then try a different price, a smaller menu or your own pickup channel.',
      solution: 'Today a ¥1,000 curry by app leaves ¥300 after fee, food and packaging, versus ¥700 dine-in.\nPlan: (1) delivery price +15% (¥1,150): fee ¥403, food ¥300, pack ¥50 → ¥397 left; (2) a shorter delivery menu of dishes that travel well and use the same prep; (3) promote own pickup orders with no app fee (¥650 left after food and pack).\nCheck monthly: delivery orders, average check and yen left per order.',
      lang: 'notes'
    }
  }
});
