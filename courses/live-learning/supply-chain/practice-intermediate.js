/* Supply Chain Management track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'scm-forecast': {
    quiz: [
      { q: 'Actual sales total 6,000 and the absolute errors total 600. What is the WMAPE?', o: ['6%', '90%', '10%', '60%'], a: 2,
        why: 'WMAPE = Σ|A − F| ÷ ΣA = 600 ÷ 6,000 = 10%. Forecast accuracy is then 90%.' },
      { q: 'The forecast totals 5,700 and actual sales 6,000. What is the bias?', o: ['−5%: the forecast is too low', '+5%: the forecast is too high', '0%: no bias', '−10%: the forecast is too low'], a: 0,
        why: 'Bias = (ΣF − ΣA) ÷ ΣA = (5,700 − 6,000) ÷ 6,000 = −5%. A negative bias means shelves tend to run empty.' },
      { q: 'Why is a forecast per SKU and month more accurate than per SKU, store and day?', o: ['Monthly data is cleaner', 'Planners spend more time on it', 'Random ups and downs cancel out when you add up', 'Stores report sales late'], a: 2,
        why: 'Adding stores and days together lets random noise cancel. That is why you forecast at the level where you decide.' },
      { q: 'The model has WMAPE 10%; after sales overrides it is 12%. What does forecast value add tell you?', o: ['Overrides added 2 points of value', 'The model should be switched off', 'Nothing: FVA only compares with last year', 'Overrides made the forecast 2 points worse'], a: 3,
        why: 'FVA compares each step with the one before. Overrides that raise error from 10% to 12% destroy value; keep only overrides with a real reason.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Three months of a shampoo: actual 500, 600, 400; forecast 450, 550, 500. Work out WMAPE and bias, and say what each number tells the planner.',
      hint: 'Absolute errors: |500 − 450| and so on. Bias uses the totals with signs.',
      solution: 'Errors: 50, 50, 100 → Σ|A − F| = 200. ΣA = 1,500. WMAPE = 200 ÷ 1,500 ≈ 13%.\nΣF = 1,500, ΣA = 1,500 → bias 0%.\nThe forecast is off by about 13% each month, but not always in one direction, so the planner should look at noise (safety stock, timing) rather than a level shift.',
      lang: 'notes'
    }
  },
  'scm-inventory': {
    quiz: [
      { q: 'Demand is 40 a day, lead time 9 days and safety stock 59. What is the reorder point?', o: ['360', '599', '419', '540'], a: 2,
        why: 'Reorder point = d × L + SS = 40 × 9 + 59 = 419. 360 is the demand during the lead time without any buffer.' },
      { q: 'σ is 12 a day, lead time 9 days and z = 1.65. What is the safety stock?', o: ['59', '178', '20', '108'], a: 0,
        why: 'SS = z × σ × √L = 1.65 × 12 × 3 ≈ 59. The square root of 9 days is 3.' },
      { q: 'What does the EOQ formula balance?', o: ['Service level against stockouts', 'The cost of ordering against the cost of holding stock', 'Forecast error against bias', 'Supplier price against freight cost'], a: 1,
        why: 'Ordering often costs more orders; ordering rarely means more stock on average. EOQ (about 540 here) minimises the sum.' },
      { q: 'Moving from 99% to 99.9% cycle service raises safety stock from 84 to 111. What is the best lesson?', o: ['Always aim for 99.9%', 'Service level does not affect stock', 'Only cut lead time, never service', 'The last points of service are the most expensive: set targets by item importance'], a: 3,
        why: '27 more units buy under one point of service. Segment items: very high service for critical items, lower for the rest.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A spare part sells 20 a day (σ 6), the supplier needs 4 days, and you want 95% cycle service (z = 1.65). Find safety stock and reorder point. Then say what happens if the supplier moves to 1-day delivery.',
      hint: 'SS = z × σ × √L; ROP = d × L + SS. Recalculate with L = 1.',
      solution: '4 days: SS = 1.65 × 6 × 2 ≈ 20; ROP = 20 × 4 + 20 = 100.\n1 day: SS = 1.65 × 6 × 1 ≈ 10; ROP = 20 × 1 + 10 = 30.\nShorter lead time halves the safety stock and cuts the stock needed while waiting, for the same service.',
      lang: 'notes'
    }
  },
  'scm-sop': {
    quiz: [
      { q: 'What is the correct order of a monthly S&OP cycle?', o: ['Demand review, executive meeting, data, supply review, pre-S&OP', 'Data, demand review, supply review, pre-S&OP, executive S&OP', 'Supply review, data, demand review, executive S&OP, pre-S&OP', 'Executive S&OP, data, pre-S&OP, demand review, supply review'], a: 1,
        why: 'Close the data, agree demand, check supply against it, prepare options, then leaders decide.' },
      { q: 'Demand is 10,000, 11,000 and 12,600; capacity 10,400 a month. What is the gap over the quarter?', o: ['2,400 short', '2,800 short', '600 short', '400 spare'], a: 0,
        why: 'Gaps: +400, −600, −2,200. Net over the quarter: 2,400 short. The 400 spare in month 1 can be used to pre-build.' },
      { q: 'What is the main job of the pre-S&OP step?', o: ['Present last month\'s sales', 'Approve the budget', 'Prepare options with costs so leaders can decide', 'Send purchase orders'], a: 2,
        why: 'Planners settle what they can and bring the rest as clear options: pre-build, overtime, move a promotion or accept lost sales.' },
      { q: 'After the meeting, sales keeps its own higher forecast for bonuses. What is the problem?', o: ['None, if finance agrees', 'Sales should forecast lower instead', 'The factory will produce too little', 'There is no longer one plan: buying, making and selling drift apart'], a: 3,
        why: 'The point of S&OP is one number. A second "real" plan means the factory, buyers and sales work to different targets.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A toy maker\'s demand for Oct–Dec is 8,000, 12,000 and 15,000; capacity is 11,000 a month and overtime adds up to 1,500 a month. Build a supply plan and say what goes to the executive meeting.',
      hint: 'Use October\'s spare capacity to pre-build, then add overtime. Check whether a gap remains.',
      solution: 'Gaps: Oct +3,000, Nov −1,000, Dec −4,000 (net 2,000 short).\nPlan: pre-build 3,000 in October. November uses 1,000 of it (2,000 left). December needs 4,000 = 2,000 pre-build + 1,500 overtime, and 500 are still short.\nTo the executive meeting: accept 500 lost sales, move a December promotion, or approve more overtime or a subcontractor, each with its cost.',
      lang: 'notes'
    }
  },
  'scm-systems': {
    quiz: [
      { q: 'Which system is the system of record for orders, stock and invoices?', o: ['APS', 'ERP', 'TMS', 'Control tower'], a: 1,
        why: 'The ERP records the transactions and master data. The APS plans with that data; execution systems do the physical work.' },
      { q: 'On hand 1,000, allocated 700. A retailer orders 240. What does available-to-promise say?', o: ['300 free: the order can be promised', 'Only 240 free', '1,000 free', '0 free: order must wait'], a: 0,
        why: 'ATP = 1,000 − 700 = 300, which covers 240. Promising from on-hand stock alone would double-sell the 700 already allocated.' },
      { q: 'What does an ASN tell the customer?', o: ['The invoice amount', 'The sales forecast', 'What is coming, before the truck arrives', 'The supplier\'s capacity'], a: 2,
        why: 'An advance shipping notice lists what was shipped and when it will arrive, so the receiving dock can prepare.' },
      { q: 'The ERP says a carton holds 20 pans, but it really holds 24. What breaks first?', o: ['Only the invoice', 'Nothing, the WMS corrects it', 'Only the forecast', 'Picking, truck booking and billing all use the wrong number'], a: 3,
        why: 'Master data feeds every system: the WMS picks 12 cartons instead of 10, the TMS books the wrong space and invoices mismatch.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client says "our stock numbers never match". Using the systems map, list three questions you would ask to find out why.',
      hint: 'Think about which system owns stock, how updates travel, and master data.',
      solution: '1. Which system is the record for stock: ERP, WMS or both? Two records drift apart.\n2. How and how often do goods receipts, picks and adjustments flow from the WMS to the ERP (real time, batch, manual)?\n3. Are units of measure and pack sizes the same in every system, and who owns that master data?',
      lang: 'notes'
    }
  }
});
