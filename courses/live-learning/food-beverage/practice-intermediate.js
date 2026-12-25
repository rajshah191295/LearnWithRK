/* Food & Beverage track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'menu-engineering': {
    quiz: [
      { q: 'Wagyu tataki sells for ¥1,680 and its food cost is ¥800. What is its contribution margin?', o: ['48%', '¥880', '¥800', '¥1,680'], a: 1,
        why: 'CM = price − food cost per plate = ¥1,680 − ¥800 = ¥880, the highest on Tsubame’s menu, even though its food cost % (48%) is the highest too.' },
      { q: 'A menu has 8 dishes. Using the 70% rule, from what menu mix % is a dish counted as popular?', o: ['12.5%', '70%', '8.75%', '5%'], a: 2,
        why: 'Fair share = 1 ÷ 8 = 12.5%; 70% of that = 8.75%. Dishes at or above 8.75% of plates are popular.' },
      { q: 'Karaage sells 900 of 3,350 plates and has a CM of ¥490; the average CM is ¥523. Which group is it in?', o: ['Star', 'Puzzle', 'Dog', 'Plowhorse'], a: 3,
        why: 'Popular (26.9% ≫ 8.75%) but CM below average: a Plowhorse. Small CM gains on a big seller add up: ¥30 more × 900 plates = ¥27,000 a month.' },
      { q: 'What is the usual first move for a Puzzle (high CM, few sales)?', o: ['Give it a better spot, a photo or a staff tip, then measure again', 'Remove it at once', 'Cut its price until it sells', 'Raise its price'], a: 0,
        why: 'A Puzzle already earns well per plate; the problem is that guests do not notice or choose it. Make it visible first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A ramen shop sells 4 dishes in a month: Shoyu ramen ¥900, food cost ¥270, 1,500 bowls · Miso ramen ¥1,000, ¥330, 700 · Tsukemen ¥1,100, ¥300, 250 · Spicy tantan ¥1,050, ¥420, 150. Find each CM, the average CM, the popularity threshold and the group of each dish. Suggest one action per dish.',
      hint: 'Total bowls 2,600. Threshold = 70% × (1 ÷ 4). Average CM = Σ(CM × bowls) ÷ total bowls.',
      solution: 'CM: shoyu ¥630, miso ¥670, tsukemen ¥800, tantan ¥630. Total CM = 945,000 + 469,000 + 200,000 + 94,500 = ¥1,708,500 ÷ 2,600 = about ¥657 average.\nThreshold 17.5% = 455 bowls.\nShoyu: popular, CM below average → Plowhorse: check the topping cost or add a ¥50 premium topping.\nMiso: popular (700), CM above → Star: keep quality steady.\nTsukemen: 250 bowls, high CM → Puzzle: put it on the ticket machine’s top row with a photo.\nTantan: 150 bowls, low CM → Dog: re-cost it or replace it with a seasonal bowl.',
      lang: 'notes'
    }
  },
  'order-to-kitchen': {
    quiz: [
      { q: 'Which system holds the menu items, prices, open tables and payments, and feeds the others?', o: ['The KDS', 'The BI dashboard', 'The POS', 'The delivery app'], a: 2,
        why: 'The POS is the hub. The KDS, inventory and the HQ data platform all depend on its item data.' },
      { q: 'Six orders had ticket times 9, 11, 14, 10, 16 and 12 minutes. Target is 15. What is the average, and how many were late?', o: ['12.0 min, 1 late', '12.0 min, none late', '13.0 min, 2 late', '11.0 min, 1 late'], a: 0,
        why: 'Sum 72 ÷ 6 = 12.0 minutes. Only the 16-minute order is over 15. Look at that order, not just the good average.' },
      { q: 'Chicken par level is 25 kg and 6 kg is on hand. How much should be ordered?', o: ['25 kg', '31 kg', '6 kg', '19 kg'], a: 3,
        why: 'Order = par − on hand = 25 − 6 = 19 kg, so stock is back at par after the delivery.' },
      { q: 'Why is a direct API link from a delivery app into the POS better than a separate tablet?', o: ['It removes the app fee', 'Orders reach the KDS without re-typing, so fewer errors and full data', 'It makes delivery food cheaper to cook', 'It replaces the need for a POS'], a: 1,
        why: 'Re-typing is slow and error-prone, and those orders miss ticket-time and item data. The app fee stays the same.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 20-store café chain launches a seasonal menu next month: 6 new items, 3 removed, and a new oat-milk option for every drink. List the data changes needed in each system (POS, KDS, inventory, HQ data and BI) so that nothing breaks on launch day.',
      hint: 'Follow one new item from the order screen to the morning report. What must each system know about it?',
      solution: 'POS: new item codes, names in both menus, prices, tax rates, modifier "oat milk" with its price, photos for self-order; retire the 3 old codes on launch date.\nKDS: route each new item to its station (drinks, food), set prep timers.\nInventory: recipes for each new item and for the oat-milk modifier (ml per drink), new ingredients with units, par levels, supplier and lead time.\nHQ data: map new codes to categories so reports group them right.\nBI: add the new items to the menu-mix report; check day-one sales appear.\nTest: ring up every new item in a test store the day before.',
      lang: 'notes'
    }
  },
  'food-cost-gap': {
    quiz: [
      { q: 'Opening stock ¥400,000, purchases ¥1,620,000, closing stock ¥370,000. How much food was used?', o: ['¥2,020,000', '¥1,650,000', '¥1,620,000', '¥1,250,000'], a: 1,
        why: 'Used = opening + purchases − closing = ¥400,000 + ¥1,620,000 − ¥370,000 = ¥1,650,000.' },
      { q: 'What does theoretical food cost use?', o: ['Purchases divided by sales', 'Last year’s food cost %', 'The supplier’s price list only', 'Plates sold from the POS × the cost on each recipe card'], a: 3,
        why: 'Theoretical = Σ plates sold × recipe cost: what the food should have cost if every plate matched its recipe and nothing was lost.' },
      { q: 'Food sales are ¥5,000,000, actual food cost 33.0% and theoretical 30.0%. What is the gap in yen?', o: ['¥150,000', '¥30,000', '¥1,500,000', '¥300,000'], a: 0,
        why: '3.0 points × ¥5,000,000 = ¥150,000 a month, food that was paid for but not sold.' },
      { q: 'Actual food cost rose 2 points but the gap stayed the same. What is the most likely cause?', o: ['More waste in the kitchen', 'Bigger portions', 'Supplier prices went up, and the recipe costs went up with them', 'A wrong stock count'], a: 2,
        why: 'If actual and theoretical both rose, the recipes themselves cost more: a price problem, not a kitchen problem. Waste and portions would widen the gap.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A curry restaurant: food sales ¥3,000,000; opening stock ¥200,000, purchases ¥1,080,000, closing ¥180,000; theoretical cost ¥930,000. Work out the actual %, theoretical %, the gap in points and yen, and plan a two-week check to find the cause.',
      hint: 'Used = opening + purchases − closing. Then divide both used and theoretical by food sales.',
      solution: 'Used = ¥1,100,000 → actual 36.7%. Theoretical ¥930,000 → 31.0%. Gap 5.7 points = ¥170,000: well above 1–2 points.\nTwo-week check:\n1. Daily count of the top items (beef, chicken, rice, roux, oil).\n2. Waste log by the bin, with reason.\n3. Weigh rice and curry portions at lunch peak for 3 days.\n4. Record staff meals.\n5. Check recipe costs against the latest invoices.\nThen compare the daily usage of each top item with what the POS says was sold.',
      lang: 'notes'
    }
  }
});
