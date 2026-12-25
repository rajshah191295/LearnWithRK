/* Transportation & Railways track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples; Japan rules in general terms. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rw-rules': {
    quiz: [
      { q: 'How are railway fares controlled in Japan?',
        o: ['Operators set any fare without approval', 'MLIT approves an upper limit; operators set fares at or below it by notification', 'Fares are set by local towns each year', 'All railways must charge the same fare per km'], a: 1,
        why: 'Under upper-limit approval (上限認可), the ceiling is approved and actual fares below it are notified.' },
      { q: 'What is the main purpose of the Japan Transport Safety Board’s investigations?',
        o: ['To decide who is punished', 'To set fares after an accident', 'To find causes and recommend changes that prevent repeats', 'To license new railways'], a: 2,
        why: 'The JTSB looks for causes and makes safety recommendations; it does not decide blame or punishment.' },
      { q: 'A risk has likelihood 3 and impact 5. A control cuts likelihood to 1. What is the new score?',
        o: ['5', '15', '3', '1'], a: 0,
        why: '1 × 5 = 5. The impact stays at 5 because the consequence of the event has not changed.' },
      { q: 'Which control mainly reduces the likelihood of falls from platforms?',
        o: ['Quake sensors', 'Network separation', 'Duplicate signal equipment', 'Platform doors'], a: 3,
        why: 'Platform doors physically stop people from falling onto the track.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshino’s board has ¥3bn for safety this year. Options: platform doors at 2 busy stations (platform-fall risk 16 → 8), removing one level crossing (crash risk 15 → 5), or a cyber monitoring centre (cyber risk 12 → 6). Each costs about ¥3bn. Which do you recommend, and what else would you check?',
      hint: 'Compare the risk score reduced per yen, then think about what the scores do not show.',
      solution: 'Risk reduced: doors 8 points, crossing 10 points, cyber 6 points. On scores alone, <b>removing the level crossing</b> wins. But check: how many people use each station and crossing, whether a cheaper obstacle detector could cover the crossing, whether the doors would serve far more riders, and whether the cyber risk is growing faster than its score suggests. Present the ranking and these questions to the board, and plan the other two for next year.',
      lang: 'notes'
    }
  },
  'rw-signal': {
    quiz: [
      { q: 'In fixed-block signalling, what does a yellow signal usually mean?',
        o: ['Proceed at full speed', 'Be ready to stop at the next signal', 'The block is closed for maintenance', 'Reverse the train'], a: 1,
        why: 'Yellow warns the driver that the next signal is red, so the train must be ready to stop.' },
      { q: 'A headway of 80 seconds gives how many trains an hour?',
        o: ['45', '30', '40', '80'], a: 0,
        why: '3600 ÷ 80 = 45 trains an hour.' },
      { q: 'What does ATS do?',
        o: ['Sells tickets automatically', 'Plans the timetable', 'Counts riders at the gates', 'Brakes a train automatically if it passes a red signal'], a: 3,
        why: 'Automatic train stop is a protection system; ATC also keeps the train under the speed limit.' },
      { q: 'After moving to CBTC, the 40-second station stop is half of the 80-second headway. What does that mean?',
        o: ['Signalling is now the only limit', 'Stops should be made longer', 'Station stops now limit capacity, so doors and crowd flow matter most', 'The line needs fewer stations'], a: 2,
        why: 'Once the running gap shrinks, the stop dominates the headway; shorter stops add the most capacity.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshino plans CBTC to go from 30 to 45 trains an hour. Before approving it, the board asks what else must change. List four things to check.',
      hint: 'Follow the headway sum: running gap, station stop, margin. Then think about what happens at the ends of the line.',
      solution: '(1) <b>Station stops</b>: can the busiest station keep stops at 40 s (wide doors, platform doors, staff to guide crowds)? (2) <b>Turnbacks</b> at the terminals must handle a train every 80 s. (3) <b>Fleet and crews</b>: 50% more trains an hour needs more trains and drivers (cycle ÷ headway). (4) <b>Power supply</b> and depots for the extra trains, plus a safe migration plan on a live line.',
      lang: 'notes'
    }
  },
  'rw-predict': {
    quiz: [
      { q: 'What is the main drawback of time-based maintenance?',
        o: ['Parts are never checked', 'Good parts are replaced too early along with worn ones', 'It needs sensors on every part', 'It always causes failures in service'], a: 1,
        why: 'A fixed schedule ignores condition, so some parts are replaced with life left in them.' },
      { q: 'A model raised 20 alerts, of which 15 were real faults. What is its precision?',
        o: ['15%', '88%', '75%', '25%'], a: 2,
        why: 'Precision = real faults among alerts = 15 ÷ 20 = 75%.' },
      { q: 'There were 17 real faults and the model caught 15. What is its recall?',
        o: ['About 88%', '75%', '15%', '100%'], a: 0,
        why: 'Recall = faults caught ÷ all real faults = 15 ÷ 17 ≈ 88%.' },
      { q: 'Door 12’s opening time crosses the 3.4 s alert line. What should happen next?',
        o: ['Take the train out of service at once in the peak', 'Ignore it until the door fails', 'Delete the data point as noise', 'Raise a work order and repair it in a planned night slot'], a: 3,
        why: 'The alert gives time to fix the door at night, before it fails in service.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshino wants to extend predictive maintenance from doors to air-conditioning units. Outline the pilot: what data, what alert rule, and how you will judge success.',
      hint: 'Copy the door example: a measure that drifts before failure, a threshold, a link to the maintenance system, and the two model numbers.',
      solution: 'Data: cooling output vs outside temperature, compressor current and run time per unit, uploaded at the depot. Alert rule: cooling falls below a set level for the outside temperature for 3 days in a row. Each alert creates a <b>work order</b> for a night slot. Judge after one summer: <b>precision</b> (alerts that found a real problem), <b>recall</b> (failures caught before passengers complained) and cost versus the old schedule.',
      lang: 'notes'
    }
  }
});
