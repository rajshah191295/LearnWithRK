/* Automotive track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons (example figures). People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aut-safety-cyber': {
    quiz: [
      { q: 'Which three factors decide the ASIL of a hazard under ISO 26262?',
        o: ['Cost, weight and supplier', 'Severity, exposure and controllability', 'Speed, distance and time', 'Probability, price and penalty'], a: 1,
        why: 'Each hazard is rated for how bad the harm could be, how often the situation occurs and how well a driver could control it.' },
      { q: 'What does UN R156 require?',
        o: ['A managed software update process, including OTA', 'Crash tests for new car types', 'A certified cybersecurity management system', 'Emission limits for petrol cars'], a: 0,
        why: 'R156 covers software update management. R155 covers the cybersecurity management system.' },
      { q: 'A software defect affects 80,000 cars. A dealer fix costs ¥25,000 per car; an OTA fix ¥1,500. How much does OTA save?',
        o: ['¥120M', '¥2bn', '¥23,500', '¥1.88bn'], a: 3,
        why: '¥2bn − ¥120M = ¥1.88bn. ¥23,500 is the saving per car, not the total.' },
      { q: 'An OTA update fixes a safety defect. Is it still a recall?',
        o: ['No, recalls are only for physical parts', 'Only if more than half the cars are affected', 'Yes, it must still be reported to the regulator', 'Only in Europe'], a: 2,
        why: 'The method of repair does not change the duty to report a safety defect. OTA only saves the dealer visit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A team wants to ship a new lane-keeping feature to existing cars by OTA next month. Write 3–4 sentences on what must be in place first.',
      hint: 'Think of safety, cybersecurity and the update process, and whether the approved car type changes.',
      solution: 'Lane-keeping can steer the car, so its hazards need a full safety analysis, likely up to ASIL D, with the matching tests and reviews. The update must go through the managed software update process (R156): versions, compatibility with each car, approval and the ability to roll back. Cybersecurity risks of the new function must be assessed under the R155 management system. If it changes what the car type was approved for, the type approval must be checked or updated before release.',
      lang: 'notes'
    }
  },
  'aut-ev-economics': {
    quiz: [
      { q: 'A 60 kWh battery costs ¥15,000 per kWh. What does the pack cost?',
        o: ['¥600,000', '¥750,000', '¥900,000', '¥1,100,000'], a: 2,
        why: '60 × ¥15,000 = ¥900,000. Add ¥200,000 for motor and inverter and the EV powertrain is ¥1,100,000.' },
      { q: 'Petrol costs ¥11 per km and electricity ¥5 per km. A driver covers 15,000 km a year. What is the yearly saving?',
        o: ['¥90,000', '¥60,000', '¥75,000', '¥165,000'], a: 0,
        why: '(¥11 − ¥5) × 15,000 = ¥90,000. The more someone drives, the faster an EV pays back.' },
      { q: 'Battery prices fall to ¥10,000 per kWh. What is the new cost gap against the ¥600,000 petrol powertrain?',
        o: ['¥500,000', '¥300,000', '¥0', '¥200,000'], a: 3,
        why: '60 × ¥10,000 = ¥600,000, plus ¥200,000 = ¥800,000. ¥800,000 − ¥600,000 = ¥200,000.' },
      { q: 'Why does selling EVs help a maker meet a fleet-average CO₂ target?',
        o: ['EVs are taxed less', 'The target is averaged over all cars sold, and EVs count as 0 g/km at the tailpipe', 'EVs are not counted at all', 'EV buyers pay the penalties'], a: 1,
        why: 'One EV among three 130 g/km petrol cars brings the average down to 97.5 g/km.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora must decide between a 60 kWh and a 45 kWh battery for the Breeze EV sold in Japanese cities. Using ¥15,000 per kWh, write 3–4 sentences on the trade-off.',
      hint: 'How much does the smaller pack save per car? What do city drivers really need?',
      solution: 'The 45 kWh pack costs ¥675,000 instead of ¥900,000, saving ¥225,000 per car and almost halving the cost gap with petrol. Range is shorter, but many city drivers cover short daily distances and can charge at home or work. The risk is buyers who worry about long trips and resale value. I would test both with customers, and perhaps offer 45 kWh as the city version and 60 kWh as an option.',
      lang: 'notes'
    }
  },
  'aut-sdv-ai': {
    quiz: [
      { q: 'What is a zonal architecture?',
        o: ['One ECU per function, spread around the car', 'Zone controllers by location, linked to a central computer', 'Separate networks for each supplier', 'A charging network divided into zones'], a: 1,
        why: 'Zone controllers connect the sensors and motors in each area of the car to a few central computers, replacing many separate ECUs.' },
      { q: '400,000 connected cars, 15% buy a feature at ¥10,000 a year. What is the yearly revenue?',
        o: ['¥400M', '¥60M', '¥600M', '¥150M'], a: 2,
        why: '400,000 × 15% = 60,000 buyers × ¥10,000 = ¥600M a year.' },
      { q: 'Inspectors catch 90% of defects; a camera model 98%. Per 10,000 defects, how many escape with the model?',
        o: ['200', '1,000', '800', '98'], a: 0,
        why: '2% of 10,000 = 200, compared with 1,000 escapes with inspectors alone.' },
      { q: 'A car has level 2 driver assistance. Who is responsible for watching the road?',
        o: ['The car', 'The car maker', 'Nobody when the system is on', 'The driver'], a: 3,
        why: 'At level 2 the system can steer and brake, but the driver must supervise at all times.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Marketing wants to sell heated seats as a ¥1,000-a-month subscription on the Breeze NX, with the hardware fitted to every car. Write 3–4 sentences giving your view.',
      hint: 'Think of the revenue, the cost of hardware in every car, and how customers may react.',
      solution: 'Software subscriptions can earn money after the sale, but here every car carries the hardware cost while only some buyers pay. Many customers feel they already paid for hardware fitted to their car, so the plan could harm trust and reviews. I would test it against simpler options, such as a one-time unlock or including it in a higher trim. Subscriptions fit better for features that keep improving, like navigation or driver assistance updates.',
      lang: 'notes'
    }
  }
});
