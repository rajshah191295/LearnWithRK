/* Retail track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples.
 * General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'demand-forecast': {
    quiz: [
      { q: 'Why did the 7-day average forecast (34 a day) do badly in week 2?', o: ['It used too little data', 'It ignored the weekly shape: weekends sell far more', 'It forecast too high on Saturday', 'MAPE cannot measure it'], a: 1,
        why: 'A flat line misses the weekday pattern, so it was far too low on Saturday (48 sold) and too high on Tuesday (27 sold). MAPE was 15.1%.' },
      { q: 'Both forecasts had a bias of −9 bento for the week. What does that mean?', o: ['They forecast 9 fewer bento than were sold', 'They forecast 9 more than were sold', 'Each day was 9 off', 'The MAPE was 9%'], a: 0,
        why: 'Bias = total forecast − total actual = 238 − 247 = −9: a steady under-forecast, because demand grew.' },
      { q: 'A bento costs ¥300 and sells for ¥500. What is the critical ratio, and what does it suggest?', o: ['60%: order above the average forecast', '40%: order a little below the average forecast', '50%: order exactly the average', '25%: order half the forecast'], a: 1,
        why: 'Under-cost ÷ (under + over) = 200 ÷ (200 + 300) = 40%. Waste costs more than a lost sale here, so order a little below the mean.' },
      { q: 'What is 仮説発注 (hypothesis ordering)?', o: ['Ordering exactly what the system suggests', 'A legal limit on orders', 'Staff set orders from a stated reason (event, weather) and check the result later', 'Ordering by the supplier'], a: 2,
        why: 'Staff add local knowledge to the forecast as a hypothesis, then check sales and waste to learn.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A store sold onigiri Mon–Sun: 50, 48, 52, 49, 55, 70, 64. Next Saturday a local festival is expected. Write a forecast for next Saturday and explain each step.',
      hint: 'Start from a baseline that keeps the weekly shape, then adjust for the known driver. State your assumption so you can check it later.',
      solution: 'Baseline: same weekday last week → Saturday 70.\nTrend: last week looked normal; keep 70.\nDriver: the festival brings more walkers past the store. Assume +20% (a hypothesis from past festivals) → 84.\nCost of error: onigiri waste costs more than a lost sale, so order slightly below, about 80, and note the reason so it can be checked on Sunday.',
      lang: 'notes'
    }
  },
  'omnichannel': {
    quiz: [
      { q: 'On hand 8, reserved 2, buffer 2. How many units can be promised online?', o: ['8', '6', '2', '4'], a: 3,
        why: 'Available to promise = on hand − reserved − buffer = 8 − 2 − 2 = 4.' },
      { q: 'With 95% stock record accuracy, how many of 100 click & collect orders are likely to fail?', o: ['5', '95', '0', '2'], a: 0,
        why: '100 × (1 − 0.95) = 5 orders where the item is not really there. At 98% accuracy it falls to 2.' },
      { q: 'What is the main trade-off of a larger safety buffer for online orders?', o: ['Higher delivery costs', 'More failed pickups', 'Fewer failures, but less stock offered online', 'Lower prices'], a: 2,
        why: 'A buffer of 2 over 400 SKUs keeps 800 units off the web shop. Fewer failures, fewer online sales.' },
      { q: 'Which system decides where each online order is fulfilled (DC, store pickup, ship from store)?', o: ['POS', 'OMS (order management system)', 'ERP', 'WMS only'], a: 1,
        why: 'The OMS captures orders and routes each one to the best place to fulfil it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fashion chain launches click & collect. In the first month 6% of pickups fail because items are missing. Propose three actions, and say how you will know they worked.',
      hint: 'Failures come from record accuracy and from how much stock is promised. Think counting, buffers and the pick process.',
      solution: '1. Measure and raise accuracy: daily cycle counts of the most-ordered SKUs (RFID tags if possible). Track accuracy % per store.\n2. Set buffers per SKU: higher for fast sellers with poor accuracy. Track failed-pickup rate per SKU.\n3. Pick early: pick and hold the item when the order arrives, not when the customer comes. Track time to “ready”.\nSuccess: failure rate below 2% within two months, without a big drop in items offered online.',
      lang: 'notes'
    }
  },
  'risk-and-ai': {
    quiz: [
      { q: 'Which standard sets security rules for handling payment card data?', o: ['APPI', 'JAN', 'PCI DSS', 'EDI'], a: 2,
        why: 'PCI DSS (Payment Card Industry Data Security Standard) covers anyone who stores, processes or sends card data. APPI is Japan’s personal data law.' },
      { q: 'What does Japan’s 総額表示 rule require (since April 2021)?', o: ['Prices shown to consumers include consumption tax', 'All stores accept cashless payment', 'Point cards must be free', 'Food must be sold before 20:00'], a: 0,
        why: 'Total-price display: the price shown to consumers must include tax. ESL and POS prices must follow it too.' },
      { q: 'At Kita store, shoplifting is ¥630,000 and admin and price errors ¥540,000 of ¥1.8M shrink. What is a sensible first step?', o: ['Buy AI cameras for every aisle', 'Fix receiving and pricing processes, which are cheaper to address', 'Ignore it: shrink is normal', 'Close the store'], a: 1,
        why: 'Errors are 30% of shrink and usually cheaper to fix than theft. Measure by cause before buying technology.' },
      { q: '8 bento are left at 20:00. Full price sells 3; 20% off (¥400) sells 7. Why is the markdown better?', o: ['It raises the price', 'It sells fewer units', 'It is required by law', 'More money comes in (¥2,800 vs ¥1,500) and waste falls from 5 to 1'], a: 3,
        why: 'The cost is already spent, so compare money in and waste: ¥2,800 vs ¥1,500, and 1 thrown away instead of 5.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A supermarket wants to use shelf cameras to spot empty shelves. Write a one-paragraph go/no-go checklist covering value, effort and privacy.',
      hint: 'How big is the problem today? What would it cost to run? What personal data could the cameras capture, and how would you handle it?',
      solution: 'Value: measure today’s stockout rate and lost sales on the target shelves; go only if the expected gain beats the yearly cost.\nEffort: cameras, network, model upkeep, and a clear staff action when an alert fires.\nPrivacy (APPI): point cameras at shelves, not faces; blur people; tell customers with notices; keep images briefly; state the purpose.\nPilot in 2–3 stores with a control group and a success measure before any rollout. (General education, not legal advice.)',
      lang: 'notes'
    }
  }
});
