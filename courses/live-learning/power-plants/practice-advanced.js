/* Power Generation & Power Plants track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (advanced.js). All companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pp-maintenance': {
    quiz: [
      { q: 'Which strategy acts when measured signals show a part is getting worse?', o: ['Run to failure', 'Time-based maintenance', 'Condition-based maintenance', 'Corrective maintenance'], a: 2,
        why: 'Condition-based maintenance watches vibration, oil, temperature and other signals and acts on the trend.' },
      { q: 'Vibration is 4.8 mm/s, rising 0.9 mm/s a week, with a trip limit of 7.0. About how long until it reaches the limit?', o: ['About 5 days', 'About 17 days', 'About 2 months', 'It never will'], a: 1,
        why: '(7.0 − 4.8) ÷ 0.9 ≈ 2.4 weeks ≈ 17 days, if the trend holds.' },
      { q: 'Why are major planned outages usually put in spring or autumn?', o: ['Demand is lower, so losing the unit costs less and the grid is safer', 'Workers prefer the weather', 'Fuel is cheaper then', 'Regulators forbid summer work'], a: 0,
        why: 'Peaks come in summer and winter. Outages in low-demand months cost less margin and keep enough reserve on the grid.' },
      { q: 'A planned bearing change costs ¥4M. A failure would mean 2 days off line at ¥30M a day plus a ¥25M repair. What is the failure cost?', o: ['¥34M', '¥59M', '¥60M', '¥85M'], a: 3,
        why: '2 × ¥30M + ¥25M = ¥85M, about twenty times the planned fix.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A cooling-water pump\'s vibration readings over five weeks are 2.0, 2.0, 2.1, 2.9, 3.8 mm/s. The site alert is 4.5 and the trip limit 7.0. Write the note you would send to the maintenance planner.',
      hint: 'Look at the last two steps of the trend, estimate time to alert and to trip, and propose an action and a check.',
      solution: 'Trend: flat, then +0.8 and +0.9 mm/s a week: a fault is developing.\nAt about +0.9 a week: alert (4.5) in under a week; trip (7.0) in about 3.5 weeks (≈ 25 days).\nNote: "CW pump 2 vibration rising fast (3.8 mm/s, +0.9/week). Please raise a work order: oil sample and a detailed vibration check this week; plan a bearing change on the standby pump switch-over within 2 weeks. Raise reading frequency to daily."',
      lang: 'notes'
    }
  },
  'pp-safety': {
    quiz: [
      { q: 'What is the purpose of lock-out / tag-out?', o: ['To record who worked overtime', 'To lock the control room', 'To make sure isolated equipment cannot be switched back on while people work on it', 'To tag spare parts in the store'], a: 2,
        why: 'Each worker puts a personal lock on each isolation point, so nobody can restore energy while they are exposed.' },
      { q: 'After isolating a valve, what must happen before the pipe is opened?', o: ['Prove zero energy, e.g. check the pressure is zero', 'Wait one hour', 'Tell the dispatch centre', 'Open the breaker of the generator'], a: 0,
        why: 'Isolations can be wrong or leak. Testing for zero pressure or voltage confirms it is safe.' },
      { q: 'Which organisation regulates nuclear safety in Japan?', o: ['The Electricity and Gas Market Surveillance Commission', 'OCCTO', 'The plant\'s own board', 'The Nuclear Regulation Authority (NRA)'], a: 3,
        why: 'The NRA, set up in 2012, reviews reactors against the new regulatory standards in force since 2013.' },
      { q: 'Risk A has likelihood 3 and consequence 4; risk B has likelihood 1 and consequence 5. Which should come first?', o: ['B, because its consequence is higher', 'A, because its score (12) is higher than B\'s (5)', 'Both are equal', 'Neither: only fix risks that already happened'], a: 1,
        why: 'Ranking by likelihood × consequence gives A = 12 and B = 5. Severe but rare risks still need controls, but A is the bigger risk.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A contractor needs to replace a valve on a hot-water line next to a running pump. List the steps from permit to "safe to open", in order.',
      hint: 'Permit → isolate → lock → drain/vent → prove → open. Who signs?',
      solution: '1. Permit to work: job, hazards (hot water, pressure), isolations, signed by the shift supervisor and the contractor.\n2. Isolate: close the valves on both sides; stop the pump and open its breaker.\n3. Lock and tag each isolation with personal locks.\n4. Drain and vent the section between the valves.\n5. Prove zero energy: gauge reads 0, drain stays open, no flow.\n6. Only then open the line; keep the permit live until the work is finished and handed back.',
      lang: 'notes'
    }
  },
  'pp-digital-ai': {
    quiz: [
      { q: 'In anomaly detection, what is the residual?', o: ['The actual value minus the value the model predicted', 'The sensor\'s calibration error', 'The fuel left in the tank', 'The model\'s training time'], a: 0,
        why: 'The model predicts what the reading should be for current conditions; a large gap between actual and predicted is the warning sign.' },
      { q: 'Why can a model flag a problem before a fixed alarm at 80°C?', o: ['It uses a lower fixed limit', 'It reads the sensor faster', 'It compares the reading with what is normal for the current load, so it sees drift early', 'It ignores the load'], a: 2,
        why: 'A fixed limit is set for the worst case. The model knows the expected value now, so a few degrees of unusual rise already stands out.' },
      { q: 'Which is a sound guardrail for AI in a plant?', o: ['Let the model write setpoints to the DCS at night', 'Keep it advisory: it suggests, operators decide', 'Turn off the safety system while the model learns', 'Train it only on failure data'], a: 1,
        why: 'Advisory mode keeps people in control; data should leave OT one way and models should not write to the control system.' },
      { q: 'A model shows "all normal" for a bearing, but the sensor has read exactly 63.0°C for six hours. What is the likely problem?', o: ['The bearing is perfect', 'The model is overtrained', 'The plant is off line', 'A frozen sensor: bad data fooling the model'], a: 3,
        why: 'Real readings move a little. A flat value usually means a stuck sensor or a broken data link, so check data quality first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The plant manager asks: "Should we let the new combustion AI change the air settings itself?" Write a short answer with a safer rollout plan.',
      hint: 'Think in stages: advisory, then limited trials, with operators and safety reviews.',
      solution: 'Not yet. Plan:\n1. Advisory for 3 months: the AI suggests settings; operators apply them or not, and we log the result.\n2. Measure: heat-rate gain, emissions, any alarms or trips.\n3. If proven, consider limited closed-loop control inside the DCS, with tight limits and operator override, after a safety and OT-security review (management of change).\nThe safety system stays independent throughout.',
      lang: 'notes'
    }
  }
});
