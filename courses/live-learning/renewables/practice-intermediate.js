/* Renewable Energy track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rnw-forecast': {
    quiz: [
      { q: 'Why does a renewable plant need a forecast at all?', o: ['To decide the plant’s FIT price', 'Because the grid must balance supply and demand every moment, so output is planned ahead', 'Because inverters need a forecast to start', 'To calculate the capacity factor'], a: 1,
        why: 'Power is traded and scheduled ahead (day-ahead, then intraday). The forecast becomes the plan the plant is measured against.' },
      { q: 'In the lesson, the forecast was 288 MWh and the actual 238 MWh. Short slots totalled 54 MWh. How much was long?', o: ['0 MWh', '4 MWh', '50 MWh', '104 MWh'], a: 1,
        why: 'Net gap = 288 − 238 = 50 MWh = short − long, so long = 54 − 50 = 4 MWh. Slot errors do not cancel out in imbalance.' },
      { q: 'What is the imbalance cost in the lesson’s example?', o: ['54 MWh × ¥20/kWh = ¥1.08M', '50 MWh × ¥20/kWh = ¥1.0M', '288 MWh × ¥20/kWh = ¥5.76M', '4 MWh × ¥20/kWh = ¥0.08M'], a: 0,
        why: 'Short energy is bought at the imbalance price: 54,000 kWh × ¥20 = ¥1.08M.' },
      { q: 'Which change would <b>most directly</b> reduce imbalance on cloudy days?', o: ['Bigger inverters', 'A longer FIT contract', 'Intraday forecast updates using satellite and sky-camera data', 'Cleaning the panels more often'], a: 2,
        why: 'Updates close to delivery see the clouds coming. Cleaning and bigger inverters change output, not forecast error.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A trader shows you a forecast whose daily total is within 1% of the meter every day, and calls it “excellent”. Yet imbalance costs are high. Explain what is going on and what score you would use instead.',
      hint: 'Think about errors in each slot, and whether they cancel when you add them up.',
      solution: 'Daily totals hide slot errors: short at noon and long in the afternoon cancel in the total but are both settled as imbalances. I would score the forecast per slot, with the mean absolute error (MAE) divided by capacity, and look at errors in the most expensive slots.',
      lang: 'notes'
    }
  },
  'rnw-monitoring': {
    quiz: [
      { q: 'What does SCADA do at a plant?', o: ['Prints the monthly invoice', 'Reads devices every few seconds and sends setpoints back', 'Stores ten years of data for analytics', 'Plans the technicians’ holidays'], a: 1,
        why: 'SCADA = supervisory control and data acquisition: it watches and controls the equipment on site. Long-term storage is the historian’s job.' },
      { q: '1,000 tags are logged once a minute. How many points is that per day?', o: ['24,000', '60,000', '1,440,000', '86,400,000'], a: 2,
        why: '1,000 × 1,440 minutes = 1,440,000 points a day. Once a second would be 86,400,000.' },
      { q: 'Which system turns an alarm into a technician’s job?', o: ['The historian', 'The weather API', 'The revenue meter', 'The CMMS (maintenance management system)'], a: 3,
        why: 'The CMMS holds work orders, spare parts and repair history.' },
      { q: 'Why keep OT and IT networks separate?', o: ['To limit what an attacker or an office IT problem can reach in plant control', 'Because OT data cannot be stored in a database', 'To make dashboards faster', 'Because grid rules forbid any data leaving the plant'], a: 0,
        why: 'Plant control moves physical equipment. One guarded gateway with data flowing out keeps the control network safer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An owner gets 600 alarms a day from 10 plants, and the control room has started ignoring them. Suggest three changes.',
      hint: 'Think about which alarms matter in MWh or safety, and what happens after an alarm.',
      solution: '1) Rank alarms by impact (lost MWh, safety) and suppress repeats or ones that clear by themselves. 2) Group related alarms into one event (a grid trip should not fire 40 inverter alarms). 3) Link the important ones to CMMS work orders with an owner and a target time, and review monthly which alarms led to real fixes.',
      lang: 'notes'
    }
  },
  'rnw-kpis': {
    quiz: [
      { q: 'A 50 MWp plant received 150 kWh/m² in June and metered 6,150 MWh. What is its PR?', o: ['12%', '41%', '75%', '82%'], a: 3,
        why: 'Reference yield = 50 × 150 = 7,500 MWh. PR = 6,150 ÷ 7,500 = 82%.' },
      { q: 'Why is PR better than energy alone for judging a plant month to month?', o: ['PR divides out the weather', 'PR includes the sale price', 'PR is always above 90%', 'PR ignores downtime'], a: 0,
        why: 'Energy rises and falls with the sun; PR compares actual output with what that month’s sun allowed.' },
      { q: '40 inverters × 360 hours = 14,400 inverter-hours; 115 were lost. What is availability?', o: ['92.0%', '98.4%', '99.2%', '99.9%'], a: 2,
        why: '1 − 115 ÷ 14,400 = 0.992, or 99.2%.' },
      { q: 'LCOE is ¥12.8/kWh and the plant sells at ¥14/kWh. What does that mean?', o: ['The plant loses ¥1.2 per kWh', 'Over its life, each kWh costs less to make than it sells for', 'The plant’s PR is 12.8%', 'The capex is ¥12.8M'], a: 1,
        why: 'LCOE spreads capital (with interest) and opex over the energy made; staying below the sale price means the plant pays.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> July energy at a plant fell 10% from June. The owner wants to replace the O&M company. You have irradiation and meter data. What do you check first, and what would change your answer?',
      hint: 'Compute the KPI that removes the weather.',
      solution: 'Compute PR for both months. If irradiation also fell about 10% and PR stayed near 82%, the plant is fine: it was the weather. If PR fell (say from 82% to 75%), look at the loss causes: downtime (availability), soiling, inverter faults. Only a PR drop caused by poor O&M response would justify changing the contractor.',
      lang: 'notes'
    }
  }
});
