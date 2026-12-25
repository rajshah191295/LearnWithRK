/* Semiconductors & Electronics track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'semi-fab-systems': {
    quiz: [
      { q: 'Which system decides which lot runs next on which tool, and blocks wrong moves?', o: ['ERP', 'MES', 'YMS', 'Data lake'], a: 1,
        why: 'The MES runs the shop floor: lot tracking, routes, tool states and holds.' },
      { q: 'What is SECS/GEM?', o: ['A yield model', 'A wafer size', 'The standard interface between fab tools and host software', 'A type of photomask'], a: 2,
        why: 'SECS/GEM are SEMI standards for how tools send status, alarms and data and receive commands.' },
      { q: 'Test results arrive weeks after the fab steps. Which system joins them with each wafer’s fab history?', o: ['YMS', 'AMHS', 'Recipe management', 'ERP'], a: 0,
        why: 'The yield management system joins test results, wafer maps and fab history to find causes.' },
      { q: 'Which keys join data from every fab system?', o: ['Tool names typed by operators', 'Customer names', 'Shift and date only', 'Lot ID and wafer ID'], a: 3,
        why: 'Lot and wafer IDs follow each wafer through every system, so data can be joined reliably.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fab wants a dashboard that shows, for each low-yield wafer, which tools and chambers it ran on. List the systems you would pull data from and the keys you would join on.',
      hint: 'Think: where do test results live, where does the route history live, and where are tool and chamber details?',
      solution: 'Sources:\n1. YMS / test data: yield and wafer maps per wafer.\n2. MES: route history, the tool and chamber for each step, times, holds.\n3. Equipment data (SECS/GEM) and SPC: sensor values and measurements.\n4. Recipe management: recipe versions used.\nJoin keys: lot ID + wafer ID, then step, tool, chamber and time window.',
      lang: 'notes'
    }
  },
  'semi-fab-kpis': {
    quiz: [
      { q: 'A line has 60,000 wafers of WIP and ships 1,000 wafers a day. What is the average cycle time?', o: ['6 days', '60 days', '600 days', '16 days'], a: 1,
        why: 'Little’s law: CT = WIP ÷ TH = 60,000 ÷ 1,000 = 60 days.' },
      { q: 'Cycle time is 60 days and raw process time is 15 days. What is the X-factor?', o: ['0.25', '45', '4.0', '75'], a: 2,
        why: 'X-factor = CT ÷ raw process time = 60 ÷ 15 = 4.0. Wafers spend most of their time waiting.' },
      { q: 'A tool goes from 85% busy to 95% busy. Roughly what happens to waiting time?', o: ['It more than triples', 'It rises by 10%', 'It does not change', 'It falls'], a: 0,
        why: 'The waiting factor u ÷ (1 − u) goes from 5.7 to 19.0: more than three times as long.' },
      { q: 'A tool is up 90% of the time, runs at 95% speed and gives 99% good output. What is its OEE?', o: ['95.0%', '90.0%', '99.0%', '84.6%'], a: 3,
        why: 'OEE = 0.90 × 0.95 × 0.99 ≈ 84.6%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A plant manager wants a 30-day cycle time. The line ships 800 wafers a day and holds 36,000 wafers of WIP. What is the cycle time today, and what WIP target would you set?',
      hint: 'Use Little’s law twice: once for today, once rearranged for the target WIP.',
      solution: 'Today: CT = 36,000 ÷ 800 = 45 days.\nTarget: WIP = TH × CT = 800 × 30 = 24,000 wafers.\nPlan: release fewer new wafers until WIP falls to about 24,000, while protecting the bottleneck so output stays at 800 a day.',
      lang: 'notes'
    }
  },
  'semi-spc-maps': {
    quiz: [
      { q: 'Target 100 nm, σ = 1.0 nm. Where are the usual control limits?', o: ['99 and 101 nm', '97 and 103 nm', '90 and 110 nm', 'At the customer’s spec'], a: 1,
        why: 'Control limits are usually the mean ± 3σ: 100 ± 3 = 97 to 103 nm. Spec limits are a different thing.' },
      { q: 'All points are inside the limits, but the last 8 are above the centre line. What should happen?', o: ['Nothing: all points are in control', 'Adjust the tool after every point', 'Scrap the last 8 lots', 'Treat it as a drift and investigate the tool'], a: 3,
        why: 'A run of 8 on one side is a classic rule for a small, steady shift, caught before any point leaves the limits.' },
      { q: 'A wafer map shows failing dies in a ring near the edge. What is a likely place to look?', o: ['Processes with poor uniformity at the wafer edge', 'The photomask', 'The package', 'The customer’s board'], a: 0,
        why: 'Edge rings often come from chamber edge effects in etch, deposition or cleaning.' },
      { q: '11 of 12 low-yield lots and 4 of 30 normal lots ran on chamber B. What does this suggest?', o: ['Chamber B is fine', 'The test program is wrong', 'Chamber B is a strong suspect', 'Nothing, because 12 is too few'], a: 2,
        why: 'Commonality analysis: 92% of bad lots versus 13% of normal lots share chamber B. Hold it and check.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are given SPC data for a tool and wafer maps for last week. Low yield shows a centre spot. Describe the steps you would take to find the cause.',
      hint: 'Start with the pattern, then compare bad and good lots, then check the tools’ charts and history.',
      solution: '1. Confirm the pattern on all low-yield wafers (centre spot).\n2. Commonality: list the tools and chambers the bad lots share that good lots do not.\n3. For the suspect tools, check SPC charts, alarms and maintenance logs in that time window.\n4. Hold the suspect chamber if the evidence is strong; run a test wafer.\n5. Confirm the fix with the next lots’ wafer maps.',
      lang: 'notes'
    }
  }
});
