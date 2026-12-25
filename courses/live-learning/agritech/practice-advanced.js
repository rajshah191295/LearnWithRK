/* Agriculture & AgriTech track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies, products and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ag-precision': {
    quiz: [
      { q: 'A zone reflects NIR 0.50 and Red 0.08. What is its NDVI?', o: ['0.42', 'About 0.72', '0.58', 'About 6.25'], a: 1,
        why: 'NDVI = (NIR − Red) ÷ (NIR + Red) = 0.42 ÷ 0.58 ≈ 0.72.' },
      { q: 'Hoshi Farm uses 1,200 kg of nitrogen at a uniform rate and 1,105 kg with variable rate. At ¥200 per kg, what is saved?', o: ['¥1,900', '¥221,000', '¥95,000', '¥19,000'], a: 3,
        why: '1,200 − 1,105 = 95 kg × ¥200 = ¥19,000, just above the ¥15,000 mapping service.' },
      { q: 'Where does most of the business case for variable rate usually come from in the lesson?', o: ['The yield gain', 'Fertiliser savings', 'Lower machinery costs', 'Selling the maps'], a: 0,
        why: 'Savings were ¥19,000; a 2% yield gain added ¥48,000, giving a net of ¥52,000.' },
      { q: 'A zone has low NDVI. What should happen before it gets more fertiliser?', o: ['Nothing, low NDVI always means low nitrogen', 'Spray it twice', 'Check on the ground why it is weak, e.g. waterlogging, pests or soil', 'Leave it out of the map'], a: 2,
        why: 'NDVI shows that a zone is weak, not why. The fix depends on the cause.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A farmer wants proof that variable-rate fertiliser works on his 10 ha before paying for it every year. Design a simple one-season trial that gives a fair answer.',
      hint: 'You need a comparison made in the same field, same season, and a way to measure yield by strip or zone.',
      solution: 'Split the field into alternating strips: half variable rate, half the usual uniform rate, so both see the same soil and weather.\nRecord the fertiliser used on each strip (the spreader log).\nMeasure yield per strip with a yield-mapping combine, or weigh the grain from each strip.\nCompare: (yield gain × price) + fertiliser saved − service cost, per ha.\nRepeat in a second season before deciding, because one year can mislead.',
      lang: 'notes'
    }
  },
  'ag-ai-pests': {
    quiz: [
      { q: 'At threshold 0.5 the model flags 140 photos, of which 80 are really sick. What is its precision?', o: ['80%', '14%', 'About 57%', '8%'], a: 2,
        why: 'Precision = true flags ÷ all flags = 80 ÷ 140 ≈ 57.1%.' },
      { q: 'There are 100 sick leaves and the model catches 80. What is its recall?', o: ['80%', '57%', '20%', '100%'], a: 0,
        why: 'Recall = true flags ÷ all sick leaves = 80 ÷ 100 = 80%. The other 20 are missed.' },
      { q: 'A miss costs ¥30,000 and a false alarm ¥2,000. At 0.3 there are 10 misses and 150 false alarms. What is the cost of mistakes?', o: ['¥300,000', '¥450,000', '¥720,000', '¥600,000'], a: 3,
        why: '10 × ¥30,000 + 150 × ¥2,000 = ¥300,000 + ¥300,000 = ¥600,000, lower than ¥720,000 at 0.5.' },
      { q: 'The model was trained in one region. In a new region its recall falls. What is this called and what helps?', o: ['Overfitting; use a bigger model', 'Data drift; check samples regularly and retrain with local photos', 'Underfitting; lower the price', 'Latency; buy faster phones'], a: 1,
        why: 'Real data differs from the training data (variety, light, camera). Monitor with samples and retrain.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A greenhouse grower will use a camera model to spot a fast-spreading disease. One missed plant costs about ¥50,000; checking a false alarm costs ¥1,000. Should the threshold be set for high precision or high recall? How would you choose the exact value?',
      hint: 'Compare the cost of the two mistakes, then test several thresholds on photos where you know the truth.',
      solution: 'A miss costs 50 times a false alarm, so favour <b>high recall</b>: catch nearly every case and accept more checks.\nChoose the value: on a labelled test set, compute misses and false alarms at thresholds such as 0.2, 0.3, 0.4, 0.5; cost = misses × ¥50,000 + false alarms × ¥1,000; pick the lowest.\nCheck the work: the number of flags must fit the scouts\' time.\nKeep a person confirming before spraying, and re-check recall each month.',
      lang: 'notes'
    }
  },
  'ag-traceability': {
    quiz: [
      { q: 'What is the pre-harvest interval (PHI)?', o: ['The minimum days between the last spray and harvest', 'The days between planting and harvest', 'The time a lot may stay in storage', 'The time to test a residue sample'], a: 0,
        why: 'The label sets a PHI so residues fall below the limit by harvest. Field 3 harvested 3 days after spraying against a PHI of 7.' },
      { q: 'Under Japan\'s positive list system, what applies when no residue limit is set for a crop and chemical?', o: ['No limit at all', 'The EU limit', 'A default limit of 0.01 ppm', 'A limit of 1 ppm'], a: 2,
        why: 'Since 2006, residues of chemicals without a set limit must stay at or below a default of 0.01 ppm.' },
      { q: 'Lot L2 (1,200 kg) fails a test. The day\'s total was 4,000 kg. With lot codes, how much is recalled?', o: ['4,000 kg', '1,200 kg', '2,800 kg', '400 kg'], a: 1,
        why: 'Only L2 is recalled: 1,200 kg, 30% of the day. Without lot codes all 4,000 kg would come back.' },
      { q: 'What does "one step back, one step forward" mean in traceability?', o: ['Recall half the lots', 'Move the harvest one day', 'Test every second lot', 'Know where each lot came from and where it went'], a: 3,
        why: 'Each business keeps its direct suppliers (fields) and direct customers (buyers) for each lot, so a problem can be traced both ways fast.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small packhouse mixes produce from 12 farms into one lot per day. Propose three changes that would make a future recall smaller and faster, and say what each costs the packhouse.',
      hint: 'Think about lot size, labels and the records that connect fields to buyers.',
      solution: '1. Smaller lots: one lot per farm per day (or per field). Cost: more labels and sorting time.\n2. Lot code on every box, scanned at dispatch, so each buyer\'s deliveries are known. Cost: printer, scanner, a little time per pallet.\n3. Spray records checked before harvest booking (PHI and label), held digitally with the lot. Cost: an app or form and training for farmers.\nResult: a problem traces to one farm and a few buyers in an hour instead of recalling a whole day.',
      lang: 'notes'
    }
  }
});
