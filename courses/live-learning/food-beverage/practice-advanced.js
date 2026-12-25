/* Food & Beverage track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'haccp-food-safety': {
    quiz: [
      { q: 'For karaage, which step is the critical control point?', o: ['Receiving the delivery', 'Frying, where heat kills the bacteria', 'Serving the plate', 'Storing in the fridge'], a: 1,
        why: 'The CCP is the step where control removes the hazard: frying to a safe core temperature. The other steps rely on everyday hygiene rules.' },
      { q: 'A batch reads 71 °C and the limit is 75 °C for 1 minute. What is the right action?', o: ['Serve it: 71 °C is close enough', 'Write 75 °C in the log', 'Keep frying, probe again, and log both readings', 'Throw away the whole day’s chicken'], a: 2,
        why: 'The corrective action is planned in advance: fry on, re-probe until the limit is met, and record it. Discard only if safety cannot be confirmed.' },
      { q: 'Which of these is NOT one of the 7 HACCP principles?', o: ['Set critical limits', 'Keep records', 'Verify the plan works', 'Buy from the cheapest supplier'], a: 3,
        why: 'The 7 principles: hazard analysis, CCPs, critical limits, monitoring, corrective action, verification, records. Supplier price is not one of them.' },
      { q: 'Why is the probe thermometer tested in ice water every week?', o: ['A wrong probe makes every logged reading worthless', 'The law asks for ice water', 'To clean it', 'To cool it between batches'], a: 0,
        why: 'Verification: if the probe reads 3 °C too high, a batch logged as 76 °C may really be 73 °C. In ice water it should read about 0 °C.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tsubame adds a new dish: chicken tsukune (minced chicken skewers), grilled to order. Write a short HACCP note: steps from delivery to table, the hazard at each step, the CCP, its limit, how it is monitored, the corrective action and the record.',
      hint: 'Minced meat carries bacteria all the way through, not just on the surface. Which step removes them?',
      solution: 'Steps: receive (chilled ≤ 10 °C, check temperature) → store (fridge, check twice a day) → prep (mince, shape: separate boards and gloves for raw chicken) → grill (CCP) → serve (clean hands and plates).\nCCP: grilling. Limit: core 75 °C for at least 1 minute.\nMonitor: probe the thickest skewer of each batch, write time and temperature.\nCorrective action: grill longer and re-probe; if unsure, discard.\nRecord: grill log signed by the cook, checked daily by the manager; probe checked weekly in ice water.',
      lang: 'notes'
    }
  },
  'allergen-control': {
    quiz: [
      { q: 'How many ingredients must be labelled on packaged food in Japan?', o: ['7', '28', '14', '8'], a: 3,
        why: 'Eight: shrimp, crab, walnut, wheat, buckwheat, egg, milk and peanut. Walnut was added in 2023, so older lists show 7.' },
      { q: 'A new sesame dressing contains soy sauce. Which allergen does the tofu salad now contain?', o: ['Wheat', 'Milk', 'Egg', 'None of the eight'], a: 0,
        why: 'Ordinary soy sauce is made with wheat, so the tofu salad now contains wheat. Soybean is on the recommended list as well.' },
      { q: 'Karaage is fried in the same oil as shrimp tempura. What should the chart show?', o: ['Nothing: karaage has no shrimp', 'Shrimp as a full ingredient', 'A “may contain shrimp” warning for cross-contact', 'Remove karaage from the menu'], a: 2,
        why: 'Shared oil can carry shrimp protein: that is cross-contact. The chart warns guests so they can decide.' },
      { q: 'What is the strongest control against a supplier change breaking the chart?', o: ['Staff remember the recipes', 'No new product enters the kitchen until its spec is checked and the chart updated', 'Update the chart once a year', 'Ask guests to check'], a: 1,
        why: 'Spec checks belong in purchasing. Supplier changes and stock-out swaps are the usual way charts go wrong.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A guest books a party of 6 and says one guest has a severe milk allergy. The course has: edamame, cream croquette, karaage, sashimi, and a matcha ice cream dessert. Plan what you change and how the kitchen and floor make sure it works on the night.',
      hint: 'Check every dish against milk, then think about shared fryers, tools and the moment the plates go out.',
      solution: 'Check the chart: cream croquette and ice cream contain milk; karaage batter and marinade must be checked against their specs (and the fryer is shared with the croquette).\nChange: replace croquette with grilled vegetables, ice cream with fruit; for karaage, check the spec and fry in clean oil, or swap it.\nOn the night: allergy note on the booking and the POS order; the kitchen lead confirms each dish; the allergy guest’s plates are made first, with clean tools, and marked; one named staff member serves them and confirms with the guest.',
      lang: 'notes'
    }
  },
  'demand-forecast-ai': {
    quiz: [
      { q: 'Saturday: actual 360 covers, forecast 300. What is the absolute percentage error for that day?', o: ['60%', '16.7%', '20%', '6.0%'], a: 1,
        why: '|360 − 300| ÷ 360 = 60 ÷ 360 ≈ 16.7%. MAPE averages this over every day.' },
      { q: 'Why did the 4-week average miss Friday and Saturday so badly?', o: ['The POS was broken', 'Averages are always too high', 'There were too many staff', 'It only looks back, so it could not know about the street festival'], a: 3,
        why: 'An average of past weekdays has no idea of tomorrow’s event, weather or holiday. The model used those signals.' },
      { q: 'At 15 covers per staff hour, how many staff hours does a forecast of 345 covers call for?', o: ['23 h', '20 h', '24 h', '34.5 h'], a: 0,
        why: '345 ÷ 15 = 23 hours. The night needed 24 (360 ÷ 15); the old average called for only 20.' },
      { q: 'A manager knows about a school sports day the model does not. What should happen?', o: ['Ignore it: the model knows best', 'Turn off the model', 'Override the forecast and log the reason', 'Wait to see what happens'], a: 2,
        why: 'People stay in the loop. Logged overrides also show which new features the model should learn.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Last week a café had actual covers 100, 120, 80, 150 and its forecasts were 110, 114, 100, 135. Work out the MAPE. Then list three signals you would add to the model for this café, and one rule for when the manager may override.',
      hint: 'For each day, |actual − forecast| ÷ actual, then average the four results.',
      solution: 'Errors: 10/100 = 10%, 6/120 = 5%, 20/80 = 25%, 15/150 = 10%. MAPE = 50% ÷ 4 = 12.5%.\nThe 80-cover day had the biggest miss: find out why (rain? a holiday?).\nSignals: weather (rain, temperature), local events and school calendar, bookings and office holidays nearby.\nOverride rule: the manager may change a day’s forecast by up to ±20% with a written reason; bigger changes need the area manager. Reasons are reviewed monthly.',
      lang: 'notes'
    }
  }
});
