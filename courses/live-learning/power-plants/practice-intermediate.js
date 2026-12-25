/* Power Generation & Power Plants track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (intermediate.js). All companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pp-control-room': {
    quiz: [
      { q: 'A unit ramps at 5 MW per minute. How long does it take to go from 350 to 450 MW?', o: ['5 minutes', '20 minutes', '50 minutes', '100 minutes'], a: 1,
        why: '100 MW ÷ 5 MW per minute = 20 minutes.' },
      { q: 'What belongs in a good shift handover?', o: ['Only the current MW', 'A list of who is on holiday', 'The plant\'s yearly budget', 'Unit status, alarms being watched and open work such as live permits'], a: 3,
        why: 'The next crew must know the state of the unit, what is being watched and which equipment is isolated or under work.' },
      { q: 'Why is a cold start slower than a hot start?', o: ['Thick metal must be heated slowly to avoid thermal stress', 'The grid does not allow it', 'Fuel is more expensive at night', 'The operators are fewer'], a: 0,
        why: 'Heating thick turbine and boiler parts too fast causes stress and cracks, so a cold unit is warmed carefully. Every start uses up some part life.' },
      { q: 'During an alarm flood of 140 alarms, what helps the operator most?', o: ['A louder horn', 'Turning off all alarms', 'Clear priorities that put the few critical alarms first, each with an action', 'Printing the alarm list'], a: 2,
        why: 'Alarm management ranks alarms so the critical few stand out, and regular reviews remove nuisance alarms.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Dispatch asks Unit 2 to go from 200 MW to 450 MW at 07:00 and wants full load by 07:40. The unit ramps at 5 MW/min. Can it make it? What do you tell dispatch?',
      hint: 'Compute the ramp time, then compare with the 40 minutes available.',
      solution: 'Ramp: (450 − 200) ÷ 5 = 50 minutes, so full load at 07:50, not 07:40.\nTell dispatch at once: "We can reach 450 MW at 07:50; at 07:40 we will be at 400 MW." Then they can cover the 50 MW gap with another unit. Do not ramp faster than the unit allows.',
      lang: 'notes'
    }
  },
  'pp-scada-dcs': {
    quiz: [
      { q: 'What is the main job of the DCS in a power plant?', o: ['Running the control loops that keep the unit at its setpoints', 'Sending customer bills', 'Storing ten years of data for analytics', 'Tripping the unit when a limit is passed, independently'], a: 0,
        why: 'The DCS runs the unit\'s many control loops. Tripping on limits is the job of the separate safety system; long-term storage is the historian\'s.' },
      { q: 'Why is the safety system (SIS) kept separate from the DCS?', o: ['It is cheaper', 'So a fault or bad change in control cannot stop the protection from working', 'It runs faster on a cloud server', 'Regulators forbid screens'], a: 1,
        why: 'Independence is the point: the protection layer must work even if the control system misbehaves.' },
      { q: 'A historian stores 25,000 tags once a second. About how many values a day?', o: ['25 million', '216 million', '2.16 billion', '86,400'], a: 2,
        why: '25,000 × 86,400 seconds = 2,160,000,000 values a day.' },
      { q: 'A new cloud analytics tool needs plant data. Where should it connect?', o: ['Directly to the DCS controllers', 'To the field sensors', 'To the safety system', 'To a copy of historian data through the DMZ, one way'], a: 3,
        why: 'Office and cloud systems get data from the upper levels through a DMZ, so nothing from outside can reach the controls.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor proposes an AI tool that reads sensor data and "writes the best setpoints straight into the DCS over the internet". Sketch a safer data flow.',
      hint: 'Think in layers: where does data leave, which way does it flow, and who makes the change?',
      solution: 'Sensors → DCS → historian (Level 3) → DMZ (firewall or one-way gateway) → cloud AI.\nThe AI sends advice back to operators (a screen or report on the office side), not to the DCS.\nOperators decide and change setpoints through the normal DCS, under change control. No inbound path from the internet to Levels 0–2.',
      lang: 'notes'
    }
  },
  'pp-kpis': {
    quiz: [
      { q: 'A 400 MW unit makes 2,277,000 MWh in a year of 8,760 h. What is its capacity factor?', o: ['93.2%', '65.0%', '57.0%', '75.0%'], a: 1,
        why: '2,277,000 ÷ (400 × 8,760 = 3,504,000) = 0.65, so 65.0%.' },
      { q: 'A unit is 93% available but has a 40% capacity factor. What is the most likely reason?', o: ['It breaks down often', 'Its heat rate is very low', 'Its meters are wrong', 'It was ready but cheaper plants were used first'], a: 3,
        why: 'High availability means it could run; low use means it was not called on, usually for economic reasons.' },
      { q: 'A unit has a heat rate of 7,200 kJ/kWh. What is its efficiency?', o: ['50%', '72%', '36%', '60%'], a: 0,
        why: 'Efficiency = 3,600 ÷ 7,200 = 0.5, so 50%.' },
      { q: 'Which KPI measures how often a unit failed when it was needed?', o: ['Capacity factor', 'Heat rate', 'Forced outage rate', 'Availability factor'], a: 2,
        why: 'Forced outage rate = forced outage hours ÷ (running hours + forced outage hours).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Unit 4 (300 MW) ran 5,000 h, was on standby 2,900 h, had a 720 h planned outage and 140 h of forced outage, and made 1,350,000 MWh. Work out its capacity factor, availability factor and forced outage rate, and say what you would look into.',
      hint: 'First check that the hours add to 8,760. Available hours = running + standby.',
      solution: 'Hours: 5,000 + 2,900 + 720 + 140 = 8,760 ✓\nCapacity factor = 1,350,000 ÷ (300 × 8,760 = 2,628,000) ≈ 51.4%\nAvailability factor = (5,000 + 2,900) ÷ 8,760 ≈ 90.2%\nForced outage rate = 140 ÷ (5,000 + 140) ≈ 2.7%\nLook into: the forced outages (what failed?), and whether the long planned outage could be shorter. Low use is mostly economics.',
      lang: 'notes'
    }
  }
});
