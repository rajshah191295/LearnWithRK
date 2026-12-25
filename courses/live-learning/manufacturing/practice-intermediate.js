/* Manufacturing track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mfg-mps-mrp': {
    quiz: [
      { q: 'The MPS says 300 brackets in week 3, and each bracket needs 2 arms. What is the gross requirement for arms in week 3?',
        o: ['300', '600', '150', '1,000'], a: 1,
        why: 'Gross requirement = MPS × quantity per bracket = 300 × 2 = 600. 1,000 is the lot size, not the requirement.' },
      { q: 'Week 3 is short 600 arms and the lot size is 1,000. What does MRP plan?',
        o: ['A receipt of 600', 'Nothing: it waits for week 4', 'A receipt of 1,600', 'A receipt of 1,000, leaving 400 in stock'], a: 3,
        why: 'The net requirement is rounded up to the lot size: 1,000 arrive and 400 are left over for week 4.' },
      { q: 'Arms take 1 week to make and are needed in week 4. When must the order be released?',
        o: ['Week 3', 'Week 4', 'Week 5', 'Week 1'], a: 0,
        why: 'The lead-time offset moves the release one lead time earlier than the need: week 4 − 1 = week 3.' },
      { q: 'MRP keeps ordering parts that are already on the shelf. What is the most likely cause?',
        o: ['The MPS is too low', 'The lot size is too small', 'Inventory records in the system do not match the shelf', 'The lead time is zero'], a: 2,
        why: 'MRP nets against the recorded stock. If receipts or issues are not booked, it believes stock is missing and orders again.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The car maker adds 200 brackets to week 4 (MPS: 400, 500, 300, 800). Arms: 2 per bracket, 1,200 on hand, 600 arriving in week 2, lot size 1,000, lead time 1 week. Redo the MRP for arms in weeks 1–4: gross, projected on hand, net, planned receipts and releases.',
      hint: 'Only week 4 changes: gross 1,600 instead of 1,200. Start from 400 in stock at the end of week 3 and round the shortage up to lots of 1,000.',
      solution: 'Gross: 800, 1,000, 600, 1,600.\nOn hand: W1 400, W2 0, W3 400 (after 1,000 arrives).\nW4: 400 − 1,600 = −1,200 → net 1,200 → two lots: 2,000 planned → 800 left.\nPlanned receipts: W3 1,000, W4 2,000. Releases (1 week earlier): W2 1,000, W3 2,000.\nCheck capacity: can the press make 2,000 arms in week 3? If not, split the lot or pull some forward.',
      lang: 'notes'
    }
  },
  'mfg-mes-stack': {
    quiz: [
      { q: 'Which system records which steel lot and which operator went into work order WO-4471?',
        o: ['MES', 'PLC', 'PLM', 'CRM'], a: 0,
        why: 'The MES records execution data: actual quantities, lots and people. This genealogy links materials to finished parts.' },
      { q: 'In the ISA-95 levels, what runs at level 1?',
        o: ['ERP', 'Machine control such as PLCs', 'The warehouse system', 'Business intelligence dashboards'], a: 1,
        why: 'Level 1 is sensing and control (PLCs), level 2 supervision (SCADA/HMI), level 3 MES, level 4 business systems such as ERP.' },
      { q: 'WO-4471 planned 500 and produced 488 good parts and 12 scrap. What is the yield?',
        o: ['100%', '97.6%', '2.4%', '102.5%'], a: 1,
        why: '488 ÷ 500 = 97.6%. 2.4% is the scrap rate (12 ÷ 500).' },
      { q: 'Why is connecting ERP directly to machine PLCs usually a bad idea?',
        o: ['PLCs cannot send data at all', 'ERP cannot store numbers', 'It is forbidden by ISA-95', 'They work on very different time scales and failure modes; the MES layer translates'], a: 3,
        why: 'ERP plans in days, PLCs act in milliseconds. ISA-95 is a reference model, not a law; an MES (or edge layer) buffers, contextualizes and checks the data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Minato’s plant manager asks: “Why do we need an MES? We already have ERP.” Write a 5-line answer using Line 3 as the example.',
      hint: 'Think about what ERP knows (orders, stock, cost, in days) and what it does not know (what is happening on Line 3 right now, and which lot went into which part).',
      solution: '1. ERP knows we must make 500 SB-100 this week; it does not know what Line 3 is doing now.\n2. MES dispatches WO-4471 to Line 3 and shows operators the right instructions.\n3. It records actuals in minutes: 488 good, 12 scrap, the steel lot and the operator.\n4. That genealogy lets us answer a customer complaint in minutes instead of days.\n5. It sends accurate actuals back to ERP, so stock and cost are right.',
      lang: 'notes'
    }
  },
  'mfg-oee-kpis': {
    quiz: [
      { q: 'Planned time is 400 min and the line is down for 40 min. What is availability?',
        o: ['10%', '83.3%', '90%', '95%'], a: 2,
        why: 'Availability = run time ÷ planned time = 360 ÷ 400 = 90%.' },
      { q: 'Run time 360 min, ideal cycle 0.5 min, 600 parts made. What is performance?',
        o: ['83.3%', '60%', '120%', '90%'], a: 0,
        why: 'Ideal time for 600 parts = 300 min; 300 ÷ 360 = 83.3%. The other 60 min are speed losses such as minor stops.' },
      { q: 'Which is the quickest correct way to check an OEE of 71.25%?',
        o: ['Availability + performance + quality', 'Good parts × ideal cycle time ÷ planned time', 'Good parts ÷ planned time', 'Total parts ÷ good parts'], a: 1,
        why: '570 × 0.5 = 285 minutes of perfect production; 285 ÷ 400 = 71.25%. Adding the factors gives nonsense.' },
      { q: 'An operator clears a jammed feeder ten times a shift for a few seconds each time. Where does this loss show in OEE?',
        o: ['Quality', 'Availability, as a breakdown', 'It does not affect OEE', 'Performance, as minor stops'], a: 3,
        why: 'Short stops are rarely logged as downtime, so they appear as running slower than the ideal cycle: a performance loss.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The next shift on Line 3: planned 400 min, down 20 min, 680 parts made, 646 good, ideal cycle 0.5 min. Compute availability, performance, quality and OEE, and say which factor to attack next.',
      hint: 'Run time = 400 − 20. Ideal time = 680 × 0.5. Check with good × 0.5 ÷ 400.',
      solution: 'A = 380 ÷ 400 = 95%.\nP = 340 ÷ 380 = 89.5%.\nQ = 646 ÷ 680 = 95%.\nOEE = 95% × 89.5% × 95% ≈ 80.8% (check: 646 × 0.5 = 323; 323 ÷ 400 = 80.75%).\nPerformance is now the lowest factor: look at minor stops and slow cycles first.',
      lang: 'notes'
    }
  },
  'mfg-tps-lean': {
    quiz: [
      { q: 'Available time is 450 min a shift and the customer needs 900 brackets. What is takt time?',
        o: ['2 min', '0.5 min (30 s)', '450 s', '900 s'], a: 1,
        why: 'Takt = available time ÷ demand = 450 ÷ 900 = 0.5 min. It is the customer’s pace, not the machine’s cycle time.' },
      { q: 'What does a kanban card returning to the press mean?',
        o: ['The press must stop', 'A box was rejected for quality', 'Make exactly one more box to replace what was used', 'Order steel from the supplier'], a: 2,
        why: 'Kanban is a pull signal: production is authorized only to replace what the next process took.' },
      { q: 'With 3 kanban cards of 50 parts each, what is the most stock that can sit between press and weld?',
        o: ['150', '50', '3', 'No limit'], a: 0,
        why: '3 × 50 = 150. The number of cards caps the work in process.' },
      { q: 'Which idea is jidoka?',
        o: ['Leveling the product mix over the week', 'Making parts in large batches to save setups', 'Keeping safety stock at every step', 'Stopping the machine or line at the first abnormality so defects do not flow on'], a: 3,
        why: 'Jidoka builds quality in: detect, stop, call for help (andon), fix the cause. Leveling is heijunka.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Demand at Minato rises from 900 to 1,080 brackets a shift, with the same 450 minutes available. The weld cycle is 0.4 min a part. What is the new takt, can welding keep up, and what would you check next?',
      hint: 'Takt = 450 ÷ 1,080. Compare the cycle time with the takt time: the cycle must be shorter than takt.',
      solution: 'New takt = 450 ÷ 1,080 ≈ 0.417 min (25 s). Weld cycle 0.4 min (24 s) is just under takt, so it can keep up only if it almost never stops: there is only about 1 s of slack a part. Check weld availability and minor stops, level the schedule (heijunka), and plan a kaizen on the weld cycle or a second shift for safety.',
      lang: 'notes'
    }
  }
});
