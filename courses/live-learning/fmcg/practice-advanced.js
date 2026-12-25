/* Consumer Goods & FMCG track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. Rules are described in general terms, not as legal advice.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'labels-recalls': {
    quiz: [
      { q: 'Which of these is one of the eight allergens that must be labelled in Japan?', o: ['Soybean', 'Walnut', 'Sesame', 'Banana'], a: 1,
        why: 'The eight mandatory items are shrimp, crab, walnut, wheat, buckwheat, egg, milk and peanut. Soybean and sesame are among the recommended items.' },
      { q: 'An influencer is paid to praise Karin Chips but the post does not say it is an ad. Under which law is this a problem?', o: ['Food Labeling Act', 'Food Sanitation Act only', 'Act against Misleading Representations (景品表示法)', 'No law covers it'], a: 2,
        why: 'Since October 2023, undisclosed advertising (stealth marketing) counts as a misleading representation under 景品表示法.' },
      { q: '6,000 cases were made: 1,500 at the factory, 1,600 in DCs, 1,300 on shelves, 1,600 sold. What share never reached a shopper?', o: ['25%', '48%', '27%', '73%'], a: 3,
        why: '1,500 + 1,600 + 1,300 = 4,400; 4,400 ÷ 6,000 = 73%.' },
      { q: 'What is the main benefit of lot codes in a recall?', o: ['Only the affected lot is recalled, not a whole month of production', 'They replace the allergen label', 'They let the maker skip reporting', 'They make shoppers trust the brand more'], a: 0,
        why: 'In the lesson, lot codes kept the recall to 6,000 cases instead of 40,000.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A supplier changes the oil in your seasoning to one that contains a small amount of wheat. Your label does not mention wheat. Write the steps your company should have in place so this cannot reach stores, and what to do if it already has.',
      hint: 'Think about supplier change notices, recipe sign-off, label checks at the line, and the recall steps from the lesson.',
      solution: 'Prevent: suppliers must report any change in advance; every recipe or supplier change triggers a label review signed off by quality; the line checks the label film code against the recipe before each run.\nIf it reached stores: stop shipping the affected lots; trace them by lot code; block factory and DC stock; ask retailers to pull it; publish a notice with lot numbers and a refund route; report the recall to the authorities; fix the change process and check other products using the same seasoning.',
      lang: 'notes'
    }
  },
  'cost-inflation': {
    quiz: [
      { q: 'The cost of a bag rises from ¥75 to ¥87 and the price stays ¥130. What happens to profit per bag?', o: ['It falls from ¥55 to ¥43', 'It stays ¥55', 'It falls from ¥55 to ¥12', 'It rises because volume rises'], a: 0,
        why: '¥130 − ¥75 = ¥55 before; ¥130 − ¥87 = ¥43 now.' },
      { q: 'Option B: price ¥142, volume 94 bags per 100, cost ¥87. What is profit per 100 bags?', o: ['¥5,500', '¥4,300', '¥5,170', '¥4,802'], a: 2,
        why: '94 × (¥142 − ¥87) = 94 × ¥55 = ¥5,170, the best of the three options.' },
      { q: 'Under Japan’s Antimonopoly Act, what may a maker generally NOT do?', o: ['Suggest a shelf price', 'Raise its own list price', 'Explain its costs to a buyer', 'Force retailers to sell at a fixed price'], a: 3,
        why: 'Resale price maintenance (forcing the retailer’s selling price) is generally prohibited. Suggesting a price is allowed.' },
      { q: 'What does hedging oil and currency mainly do?', o: ['Removes the cost increase for good', 'Fixes costs for a period, buying time', 'Lowers the list price', 'Moves the cost to the retailer'], a: 1,
        why: 'Hedging locks today’s price for some months. When the contract ends, the new market price applies.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A ¥300 bottle of shampoo costs ¥180 to make; costs rise by ¥24. You expect volume to fall 5% if you raise the price to ¥324 and 1% if you cut the bottle from 500 ml to 450 ml at ¥300 (saving ¥15 of cost). Compare profit per 100 bottles for doing nothing, option B and option C, and recommend one.',
      hint: 'Profit per 100 = units × (price − cost). Work out the new cost first.',
      solution: 'New cost = ¥204.\nDo nothing: 100 × (300 − 204) = ¥9,600 (was ¥12,000).\nB, ¥324: 95 × (324 − 204) = 95 × 120 = ¥11,400.\nC, 450 ml: cost ¥189 → 99 × (300 − 189) = 99 × 111 = ¥10,989.\nRecommend B: the most profit and no trust risk. Back it with cost evidence for buyers and give notice early. If C is ever used, say so openly on the pack and in the news release.',
      lang: 'notes'
    }
  },
  'ai-demand': {
    quiz: [
      { q: 'Actual sales total 5,080 cases and the absolute errors total 880. What is the weighted error?', o: ['8.8%', '17.3%', '82.7%', '5.1%'], a: 1,
        why: '880 ÷ 5,080 = 17.3%. The AI forecast in the lesson had 460 ÷ 5,080 = 9.1%.' },
      { q: 'Why does a 4-week moving average miss hot weeks?', o: ['It only looks at the past, not at what causes demand', 'It uses too much data', 'It is only for new products', 'It ignores sell-in'], a: 0,
        why: 'An average of past weeks lags every change and knows nothing about weather or promotions.' },
      { q: 'Which case is hardest for a demand-sensing model?', o: ['A hot week in summer', 'A promotion that runs every year', 'A brand-new product with no sales history', 'Golden Week'], a: 2,
        why: 'Models learn from history. New products need similar items as a guide and more human judgement.' },
      { q: 'What does forecast value added (FVA) measure?', o: ['The value of stock in the warehouse', 'How fast the model runs', 'The share of sales from promotions', 'Whether each step, such as a planner override, made the forecast better'], a: 3,
        why: 'FVA compares error before and after each step, so you keep only changes that help.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers an AI forecasting tool and says it will cut your error in half. Write a one-page test plan to check the claim before you buy.',
      hint: 'Fair baseline, enough history, separate results for promotions and new items, and a live pilot.',
      solution: '1. Data: two years of weekly sell-out by SKU and region, plus promotion calendar and weather.\n2. Back-test: the vendor forecasts the last 26 weeks without seeing them; compare weighted error and bias with our current method on the same weeks.\n3. Break down results: top SKUs, promotion weeks, new items, each region.\n4. Pilot: run both methods in parallel for 8–12 weeks on two categories; measure error, stock and stockouts.\n5. Decide: buy only if error and stock fall clearly, the model can be explained to planners, and there is a fallback if data feeds fail.',
      lang: 'notes'
    }
  }
});
