/* Power Grid & Transmission track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Japan facts as of the mid-2020s. People, companies and figures in cases are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-50-60': {
    quiz: [
      { q: 'Which area runs at 50 Hz?', o: ['Kansai', 'Kyushu', 'Tohoku', 'Chubu'], a: 2,
        why: 'Hokkaido, Tohoku and Tokyo are 50 Hz; Chubu, Hokuriku, Kansai, Chugoku, Shikoku, Kyushu and Okinawa are 60 Hz.' },
      { q: 'Why do power transfers between eastern and western Japan need converter stations?', o: ['50 Hz and 60 Hz AC grids cannot be connected directly', 'The voltages are different', 'The east uses DC', 'It is required only for undersea cables'], a: 0,
        why: 'Two AC grids at different frequencies cannot run in step, so stations convert AC → DC → AC.' },
      { q: 'About how much east–west converter capacity has there been since 2021?', o: ['About 300 MW', 'About 1,000 MW', 'About 10,000 MW', 'About 2,100 MW'], a: 3,
        why: 'Sakuma 300 + Shin-Shinano 600 + Higashi-Shimizu 300 + Hida-Shinano 900 = about 2,100 MW, with expansion to about 3,000 MW planned.' },
      { q: 'What limited help from the west after the March 2011 earthquake?', o: ['The west had no spare power', 'Only about 1 GW of converter capacity linked the two frequencies', 'Okinawa\'s grid was too small', 'JEPX was closed'], a: 1,
        why: 'The west had spare capacity, but the converters were the bottleneck, and the Tokyo area had rolling outages.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A factory is moving machines from a plant in Osaka to a new site in Sendai. Write a short checklist for the electrical side of the move.',
      hint: 'Osaka is 60 Hz and Sendai is 50 Hz. Think about motors, clocks, drives and labels.',
      solution: '1. List every machine and check its nameplate: 50/60 Hz dual rating or 60 Hz only.\n2. Motors run about 17% slower on 50 Hz (fan, pump and conveyor speeds change); check the process.\n3. Use inverters (VFDs) or replace 60 Hz-only equipment.\n4. Re-set timers and clocks that count mains cycles.\n5. Confirm the voltage and the contract with the local grid company (Tohoku area) and the new retailer.',
      lang: 'notes'
    }
  },
  'japan-market': {
    quiz: [
      { q: 'Since when can every household in Japan choose its electricity retailer?', o: ['2000', '2005', '2020', 'April 2016'], a: 3,
        why: 'Retail opened in steps: large users from 2000, most businesses by 2005, and all customers including homes from April 2016.' },
      { q: 'What did legal unbundling in April 2020 change?', o: ['The large regional utilities\' grids became separate companies', 'Generation was nationalised', 'JEPX was closed', 'Retail prices were fixed by law'], a: 0,
        why: 'Grid businesses were moved into separate companies so they treat all generators and retailers equally.' },
      { q: 'Sora Denki planned 50 MWh and its customers used 54 MWh in a slot. At an example ¥40/kWh, what is the imbalance charge?', o: ['¥40,000', '¥160,000', '¥2,160,000', '¥16,000'], a: 1,
        why: 'Shortfall 4 MWh = 4,000 kWh × ¥40 = ¥160,000.' },
      { q: 'Which body plans the grid across areas and runs the supplier-switching system?', o: ['JEPX', 'Each retailer', 'OCCTO', 'The capacity market'], a: 2,
        why: 'OCCTO (2015) coordinates across areas, including interconnector use, emergency support and switching.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new retailer\'s imbalance charges are high every summer evening. As its IT consultant, propose three changes and the data each one needs.',
      hint: 'Look at forecasting, flexibility and the 30-minute plan cycle.',
      solution: '1. Better demand forecasts: 30-minute smart meter history + weather forecasts per customer group.\n2. Intraday updates: re-plan and trade closer to delivery using live data and JEPX intraday prices.\n3. Flexibility: a demand response programme or battery contracts for evening slots, with metered baselines.\nTrack imbalance MWh and cost per slot to prove the change works.',
      lang: 'notes'
    }
  },
  'client-case': {
    quiz: [
      { q: 'How many readings a day does Minato Grid\'s MDMS receive?', o: ['2,500,000', '48', '60,000', '120,000,000'], a: 3,
        why: '2,500,000 meters × 48 slots = 120,000,000 readings a day.' },
      { q: 'At 06:00 on day 3, 98.0% had arrived. How many readings were missing?', o: ['2,400,000', '60,000', '240,000', '24,000,000'], a: 0,
        why: '2% of 120,000,000 = 2,400,000.' },
      { q: 'What should happen to the 60,000 readings filled by VEE?', o: ['Treated as real and never changed', 'Deleted', 'Flagged as estimated and replaced when real reads arrive', 'Sent only to the old MDMS'], a: 2,
        why: 'Estimates keep settlement on time, but the flag and the later replacement keep the data auditable.' },
      { q: 'Which monitoring would have caught the incident earliest?', o: ['Server CPU', 'Queue lag and data completeness', 'Disk space on the meters', 'Website uptime'], a: 1,
        why: 'The servers looked healthy; the growing queue and falling completeness were the real signal.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft the first-day report (第一報) to Minato Grid at 07:00 on day 3: what happened, impact, what you are doing now, and when the next update will come.',
      hint: 'Facts only, numbers from the lesson, no guesses about the cause yet.',
      solution: 'What: from 00:10 to 02:10 the queue between the HES and the new MDMS stopped.\nImpact: at 06:00, 98.0% of readings received; 2,400,000 missing. No data lost: meters still hold them.\nNow: the queue is restarted; re-collect is running, then VEE for any rest, flagged as estimated.\nNext update: 10:00, with the read rate after re-collect. A full incident report (障害報告書) will follow.',
      lang: 'notes'
    }
  }
});
