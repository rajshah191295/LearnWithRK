/* Agriculture & AgriTech track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ag-farm-records': {
    quiz: [
      { q: 'What is the right order of a crop season?', o: ['Plant → plan → prepare → harvest → manage', 'Plan → prepare → plant → manage → harvest', 'Prepare → plan → harvest → plant → manage', 'Plan → plant → harvest → prepare → manage'], a: 1,
        why: 'The plan comes first (crop, variety, field, inputs), then soil work, planting, in-season management and harvest.' },
      { q: 'Field B has ¥1,520,000 of direct costs, a ¥2,720,000 share of fixed costs and a harvest of 21,600 kg. What is its cost per kg?', o: ['About ¥70', 'About ¥126', 'About ¥250', 'About ¥196'], a: 3,
        why: '(¥1,520,000 + ¥2,720,000) ÷ 21,600 kg ≈ ¥196 per kg. ¥70 would leave out the fixed costs.' },
      { q: 'Product K may be used at most twice a season. The log shows three uses on Field C. What should happen?', o: ['Hold Field C\'s crop and check with the co-op before it ships', 'Nothing; records are only for costs', 'Delete the third row', 'Ship it and mention it next year'], a: 0,
        why: 'Using a product beyond its label is a breach. The record is what catches it before the crop reaches a buyer.' },
      { q: 'Why should every record use a fixed field ID?', o: ['It looks more professional', 'Because names are not allowed', 'So jobs, harvests, sensor data and costs can be joined to the same field year after year', 'To save storage'], a: 2,
        why: 'Names like "the one by the river" change; a fixed ID is the key every system uses to join data to a field.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design the job-record screen for a farm phone app used in the field, often with gloves on. List the fields it needs, which ones can be filled in automatically, and one check it should run before saving.',
      hint: 'Think about what the phone already knows (time, position) and what an auditor will ask for.',
      solution: 'Fields: field ID, date and time, task, product or input, amount and unit, area covered, hours, worker.\nAutomatic: date and time (clock), field (GPS position matched to the field map), worker (login), last used product as a default.\nBig buttons and a short task list for gloves.\nCheck before saving: for a spray, compare with the label (allowed crop, rate, number of uses this season, pre-harvest interval) and warn if anything is over.',
      lang: 'notes'
    }
  },
  'ag-data-arch': {
    quiz: [
      { q: 'Why do field sensors often use an LPWA network such as LoRaWAN?', o: ['It streams video', 'It is the only legal network', 'It sends small readings far on little battery power', 'It needs no gateway'], a: 2,
        why: 'Soil sensors send a few bytes every few minutes from far fields; LPWA trades speed for range and battery life.' },
      { q: '24 soil sensors each send one reading every 10 minutes. How many readings arrive per day?', o: ['3,456', '1,440', '240', '14,400'], a: 0,
        why: '24 hours × 6 readings an hour = 144 per sensor; × 24 sensors = 3,456.' },
      { q: 'Which system is usually the system of record in a farm data platform?', o: ['The weather station', 'The drone', 'The data lake', 'The FMIS, with fields, crops and jobs'], a: 3,
        why: 'Sensor data and images are only useful once joined to a field and a crop, and the FMIS holds those.' },
      { q: 'A sensor\'s link is down for 3 hours. What should the platform do with the gap?', o: ['Store zeros', 'Buffer at the edge, mark the gap as missing, and store late data by the time it was measured', 'Delete the sensor', 'Copy yesterday\'s values'], a: 1,
        why: 'Zeros and copied values look like real readings and mislead alerts and models. Missing must look missing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fruit grower wants a frost alert on the phone. Sketch the data flow from sensor to alert, and list two ways it could fail and how you would protect against each.',
      hint: 'Follow the reading: sensor → network → cloud → rule → message. Then ask "what if this link breaks?" at each arrow.',
      solution: 'Flow: temperature sensor at blossom height → LPWA gateway → IoT hub → rule "below 1 °C for 10 minutes" → push message and phone call.\nFailure 1: the sensor or gateway goes silent on a cold night. Protection: a "no data for 30 minutes" alert, so silence is never read as "all fine".\nFailure 2: one sensor drifts or sits in a warm spot. Protection: two sensors per block and an alert when they disagree; yearly check against a reference thermometer.\nAlso: test the alert before the season, and let the grower set the threshold.',
      lang: 'notes'
    }
  },
  'ag-farm-kpis': {
    quiz: [
      { q: 'Sato Agri harvests 156,000 kg at total costs of ¥27,000,000. What is its cost per kg?', o: ['About ¥173', 'About ¥194', 'About ¥250', 'About ¥58'], a: 0,
        why: '¥27,000,000 ÷ 156,000 kg ≈ ¥173 per kg, the best of the four farms.' },
      { q: 'Kawase has the highest yield (580 kg/10a) but a margin of only ¥15,000 per 10a. What explains it?', o: ['Its price is lower', 'It sells less rice', 'Its costs per 10a are high on small, scattered fields, so the extra yield does not pay', 'Yield and margin are the same thing'], a: 2,
        why: 'Kawase spends ¥130,000 per 10a and needs 26 hours per 10a. Margin and cost per kg show this; yield does not.' },
      { q: 'Which KPI is computed as work hours ÷ area?', o: ['Yield', 'Labour per 10a', 'Cost per kg', 'Margin per 10a'], a: 1,
        why: 'Labour per 10a = hours ÷ area. It falls with bigger machines and joined-up fields.' },
      { q: 'Midori produces 54,000 kg at about ¥194 per kg; the best farm is at about ¥173. Roughly how much would Midori save at the best cost per kg?', o: ['About ¥21,000', 'About ¥3,000,000', 'About ¥10,500,000', 'About ¥1,150,000'], a: 3,
        why: '(¥194.4 − ¥173.1) × 54,000 kg ≈ ¥1,153,846 a year.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A co-op asks you to design a one-page yearly report for each member farm. Which four KPIs would you put on it, how would you show the farm\'s place in the group, and what one warning would you add for fair comparison?',
      hint: 'Use the four KPIs from the lesson and think about what makes two farms not comparable.',
      solution: 'KPIs: yield (kg/10a), cost per kg (with the price per kg next to it), labour hours per 10a, margin per 10a.\nPlace in the group: for each KPI, the farm\'s value, the group median and the best quarter, as a dot on a line; plus the change from last year.\nWarning: compare only the same crop and region; note the farm size and whether family labour is counted, because both change cost per kg a lot.',
      lang: 'notes'
    }
  }
});
