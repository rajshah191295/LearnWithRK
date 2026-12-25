/* Retail track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'store-money': {
    quiz: [
      { q: 'Hikari Mart sells a ¥1,000 basket that cost ¥700 to buy. What is the gross margin?', o: ['¥30, the operating profit', '¥300, or 30% of sales', '¥700, the cost of goods', '¥270, the running costs'], a: 1,
        why: 'Gross margin is sales minus cost of goods sold: ¥1,000 − ¥700 = ¥300 (30%). Running costs and profit come after it.' },
      { q: 'Which is usually the biggest running cost in a store?', o: ['Rent', 'Card fees', 'Staff wages', 'Packaging'], a: 2,
        why: 'Staff wages took ¥140 of every ¥1,000 at Hikari Mart, more than rent (¥80) or all other costs (¥50) together.' },
      { q: 'Hikari Mart sells ¥30,000,000 a month and keeps ¥900,000 as operating profit. What is the operating margin?', o: ['3%', '30%', '9%', '0.3%'], a: 0,
        why: '¥900,000 ÷ ¥30,000,000 = 3%. 30% is the gross margin, before running costs.' },
      { q: 'Sales fall 10% but rent and staff stay the same. What happens to Hikari Mart’s profit?', o: ['It falls 10%, like sales', 'It does not change, because margin % is the same', 'It rises, because fewer goods are bought', 'It falls to about zero'], a: 3,
        why: 'Gross margin drops from ¥9.0M to ¥8.1M, exactly the running costs. Fixed costs make profit fall much faster than sales.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A store sells ¥20,000,000 a month at 28% gross margin. Running costs are ¥5,200,000. The owner wants ¥500,000 more profit a month. Show two different ways to get it, with the numbers.',
      hint: 'Start from profit = sales × margin − running costs. Then try changing one input at a time: margin points, sales, or a cost.',
      solution: 'Today: ¥20M × 28% = ¥5.6M gross margin − ¥5.2M = ¥400,000 profit.\nWay 1, margin: +2.5 points (30.5%) → ¥6.1M − ¥5.2M = ¥900,000. Better buying, fewer markdowns, less waste.\nWay 2, costs: cut running costs by ¥500,000 (e.g. shift planning, energy) → ¥5.6M − ¥4.7M = ¥900,000.\n(Sales alone would need +¥1.79M a month, about +9%, at the same margin.)',
      lang: 'notes'
    }
  },
  'value-chain': {
    quiz: [
      { q: 'In the lesson, which flows go back UP the chain, from customer towards the maker?', o: ['Goods only', 'Money and sales data', 'Goods and money', 'Nothing: the chain only flows down'], a: 1,
        why: 'Goods flow down to the customer; money and POS sales data flow back up to the wholesaler and the maker.' },
      { q: 'An item sells for ¥1,000. The store bought it from the wholesaler for ¥700. How much does the store keep before its own costs?', o: ['¥100', '¥150', '¥300', '¥450'], a: 2,
        why: '¥1,000 − ¥700 = ¥300, the store’s gross margin. ¥100 is the wholesaler’s share and ¥150 the maker’s.' },
      { q: 'What is the main job of a distribution centre (DC) for a store chain?', o: ['Combine many supplier deliveries into a few trucks per store', 'Set shelf prices', 'Make the products', 'Run the store’s tills'], a: 0,
        why: 'In the lesson, 40 supplier trucks became 3 combined trucks (ambient, chilled, frozen) per store per day.' },
      { q: 'Why would a retailer share POS sales data with a supplier?', o: ['It is required by law', 'So the supplier can plan production and avoid waste and empty shelves', 'To raise the shelf price', 'To replace the DC'], a: 1,
        why: 'Real sales data lets the supplier plan what to make and send. Without it, the supplier forecasts blind.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A bakery supplies 30 konbini directly, each by its own van, once a day. The chain asks it to deliver through the chain’s DC instead. List two gains and two costs for the bakery.',
      hint: 'Think of trucks and drivers, delivery times, fees, and what the bakery learns (or no longer sees) about each store.',
      solution: 'Gains: one drop at the DC instead of 30 store drops (fewer vans and drivers); the chain may order more because deliveries are easier for stores.\nCosts: the DC charges a fee; earlier cut-off times (bread must reach the DC before store trucks leave); less direct contact with store staff, so the bakery depends on shared POS data to know what sells.',
      lang: 'notes'
    }
  },
  'store-formats': {
    quiz: [
      { q: 'An item costs ¥700 and sells for ¥1,000. What is its margin?', o: ['42.9%', '70%', '30%', '¥300 ÷ ¥700'], a: 2,
        why: 'Margin divides by price: ¥300 ÷ ¥1,000 = 30%. ¥300 ÷ ¥700 = 42.9% is the markup, which divides by cost.' },
      { q: 'One T-shirt comes in 3 colours and 4 sizes. How many SKUs is that?', o: ['1', '7', '12', '3'], a: 2,
        why: 'Each colour-and-size variant is its own SKU: 3 × 4 = 12. Each has its own stock, sales and code.' },
      { q: 'The ¥1,000 item (cost ¥700) is marked down to ¥800. How many must you sell to earn the margin one full-price sale earned?', o: ['3', '2', '1.25', '4'], a: 0,
        why: 'Each sale now earns ¥100 instead of ¥300, so you need 3 sales. Markdowns eat margin fast.' },
      { q: 'What is 消化仕入 (consignment buying) in a Japanese department store?', o: ['A discount at the end of the season', 'The store records the purchase only when the item sells', 'The store buys all stock up front', 'A gift-wrapping service'], a: 1,
        why: 'Under shōka shiire the brand owns the stock until a customer buys it, so the store carries little stock risk (and earns a lower margin).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A buyer says: “This mug costs ¥600; we add 40%, so we make a 40% margin.” Check the claim, then find the price that really gives a 40% margin.',
      hint: 'Adding 40% to cost is a markup. Margin divides by the selling price. Price = cost ÷ (1 − margin).',
      solution: 'Price with a 40% markup: ¥600 × 1.4 = ¥840. Margin = ¥240 ÷ ¥840 ≈ 28.6%, not 40%.\nFor a 40% margin: price = ¥600 ÷ (1 − 0.40) = ¥1,000. Check: ¥400 ÷ ¥1,000 = 40% (a markup of 66.7%).',
      lang: 'notes'
    }
  }
});
