/* Power Grid & Transmission track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'merit-order': {
    quiz: [
      { q: 'At night (500 MW, no sun), which plant is marginal in the lesson?', o: ['Hydro', 'LNG combined cycle', 'Coal', 'Oil'], a: 2,
        why: 'Hydro (100 MW) + coal (400 MW) = 500 MW exactly, so coal is the last plant needed and sets the price at ¥8.' },
      { q: 'Why does the price fall at noon even though demand is higher than at night?', o: ['Solar enters at zero running cost and pushes expensive plants out', 'Coal plants are switched off by law at noon', 'Demand is lower at noon', 'The grid stores night power for noon'], a: 0,
        why: 'Solar\'s 300 MW sits at the bottom of the merit order. Demand is 820 MW, yet LNG CC (¥12) is marginal instead of the peaker or oil.' },
      { q: 'In a single-price auction, what does a coal plant earn when oil sets the price at ¥30?', o: ['Its own cost, ¥8', 'The average of all bids', '¥30 for every accepted kWh', 'Nothing, since it was not marginal'], a: 2,
        why: 'Every accepted seller receives the clearing price. The gap above its own cost helps pay its fixed costs.' },
      { q: 'At 18:00 demand turns out 30 MW higher than forecast. What happens to the spare margin in the lesson?', o: ['It grows to 120 MW', 'It falls from 90 MW to 60 MW', 'It stays at 90 MW', 'It falls to zero'], a: 1,
        why: 'Reserves cover the extra 30 MW, so only 60 MW remains spare.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Using the lesson\'s plants, a cold winter evening has demand of 1,000 MW and no solar. Which plants run, which one is marginal, what is the price, and how much spare is left? What would you tell the control room?',
      hint: 'Stack hydro, coal, LNG CC, peaker and oil in order until you reach 1,000 MW.',
      solution: 'Hydro 100 + coal 400 + LNG CC 300 + peaker 150 = 950 MW; oil adds the last 50 MW.\nMarginal plant: oil → price ¥30/kWh. Spare: 1,050 − 1,000 = 50 MW (5%).\nAdvice: margin is thin; line up demand response, check interconnector imports and avoid planned maintenance that evening.',
      lang: 'notes'
    }
  },
  'frequency': {
    quiz: [
      { q: 'Frequency in an area is falling. What does it tell you?', o: ['Supply is larger than demand', 'Voltage is too high', 'A transmission line is overloaded', 'Demand is larger than supply right now'], a: 3,
        why: 'When load exceeds generation, machines slow down and frequency drops. Voltage and line loading are separate quantities.' },
      { q: 'Which response acts first after a plant trip, before any controller decides?', o: ['Inertia of spinning machines', 'Tertiary reserve', 'AGC / LFC', 'A market auction'], a: 0,
        why: 'Inertia acts instantly and physically; governors follow within seconds, AGC within minutes, tertiary later.' },
      { q: 'In the lesson, what was the low point (nadir) of frequency?', o: ['49.88 Hz', '49.97 Hz', '49.74 Hz', '49.50 Hz'], a: 2,
        why: 'Frequency fell to 49.74 Hz about 6 s after the trip, then primary response held it near 49.88 Hz.' },
      { q: 'What is the job of the tertiary reserve?', o: ['To stop the first seconds of the fall', 'To take over so the fast reserves are ready again', 'To switch off customers', 'To change the area from 50 Hz to 60 Hz'], a: 1,
        why: 'Slower tertiary reserve replaces the energy from primary and secondary, freeing them for the next event.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your area has 600 MW of primary reserve and the largest plant is 1,000 MW. Explain the risk to a manager in three sentences and suggest two fixes.',
      hint: 'Compare the largest single loss with the fastest reserve, and think about what UFLS means for customers.',
      solution: 'If the 1,000 MW unit trips, primary reserve can replace only 600 MW, so frequency may keep falling. That can trigger automatic load shedding (UFLS) and outages for customers. Fixes: buy more primary reserve (for example batteries), limit that unit\'s output during low-demand hours, or share reserves with neighbouring areas.',
      lang: 'notes'
    }
  },
  'grid-systems': {
    quiz: [
      { q: 'Which system validates and stores the 30-minute smart meter readings?', o: ['SCADA', 'MDMS', 'EMS', 'GIS'], a: 1,
        why: 'The head-end collects readings; the meter data management system validates, stores and shares them for billing and settlement.' },
      { q: 'Aozora Grid has 1,000,000 customers and 3,280,000 customer-minutes of outage. What is SAIDI?', o: ['49.8 min', '0.066', '3,280 min', '3.28 min'], a: 3,
        why: 'SAIDI = customer-minutes ÷ customers served = 3.28 minutes per customer.' },
      { q: 'What does the OMS use a meter "last gasp" for?', o: ['To find where an outage is and which customers are out', 'To bill the customer', 'To raise the frequency', 'To forecast solar'], a: 0,
        why: 'Many last gasps from one area point to the faulty section, so crews can be sent faster.' },
      { q: 'Why should ADMS, OMS and GIS share one network model?', o: ['It makes the screens look the same', 'It is required for billing', 'So switching, outage and asset decisions use the same, current picture of the grid', 'It lowers frequency'], a: 2,
        why: 'Separate copies drift apart, and a wrong model can mean a wrong switching order.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next year Aozora Grid has one typhoon outage: 80,000 customers for 300 minutes, plus the same four small outages as this year. Compute SAIDI with and without the typhoon, and say how you would report it.',
      hint: '80,000 × 300 customer-minutes, added to this year\'s 3,280,000, divided by 1,000,000.',
      solution: 'Typhoon: 24,000,000 customer-minutes.\nWith it: (3,280,000 + 24,000,000) ÷ 1,000,000 = 27.28 min. Without: 3.28 min.\nReport both: normal-condition SAIDI to track the network, and the major-event figure separately with its cause, as many regulators do.',
      lang: 'notes'
    }
  }
});
