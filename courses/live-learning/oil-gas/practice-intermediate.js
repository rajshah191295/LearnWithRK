/* Oil & Gas track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (Hikari field, Minato platform). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'og-upstream': {
    quiz: [
      { q: 'A field has 600 million barrels in place and a recovery factor of 30%. What are its reserves?',
        o: ['600 million bbl', '180 million bbl', '420 million bbl', '30 million bbl'], a: 1,
        why: '600 × 0.30 = 180 million barrels. Oil in place is not the same as reserves: only the part that can be produced counts.' },
      { q: 'What makes a trap that holds oil?',
        o: ['Source rock alone', 'A pipeline under the sea', 'Porous reservoir rock with a tight seal above it', 'A deep dry hole'], a: 2,
        why: 'Oil moves up through porous rock and stays only where a tight seal, such as shale or salt, stops it escaping.' },
      { q: 'A field holds a plateau of 40,000 bbl/day. About how much does it produce in a year?',
        o: ['14.6 million bbl', '1.46 million bbl', '40 million bbl', '146 million bbl'], a: 0,
        why: '40,000 × 365 = 14,600,000 barrels, or 14.6 million a year.' },
      { q: 'Which of these does NOT slow a field\'s decline?',
        o: ['Infill wells', 'Water injection', 'Workovers', 'Plugging and abandoning the wells'], a: 3,
        why: 'Plug and abandon ends production. Infill wells, injection and workovers all add barrels from the same field.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A start-up founder asks why an oil company would spend billions years before earning anything. Explain the upstream life cycle in 4–5 sentences.',
      hint: 'Walk through explore, appraise, develop, produce and decommission, and where the money goes in each.',
      solution: 'First the company explores with seismic surveys and drills exploration wells, and many of those find nothing. If it finds oil, appraisal wells size the find, so it knows the reserves. Then it takes a final investment decision and spends years building wells, platforms and pipelines before first oil. Production then pays back that spending over 20 to 30 years as output builds up, holds a plateau and declines. At the end it must still pay to plug the wells and remove the facilities.',
      lang: 'notes'
    }
  },
  'og-ops-kpis': {
    quiz: [
      { q: 'Potential is 50,000 boe/day and actual is 43,500. What is the production efficiency?',
        o: ['87%', '13%', '115%', '43.5%'], a: 0,
        why: '43,500 ÷ 50,000 = 0.87, so 87%. The 13% is the share lost.' },
      { q: 'Opex is $120 million a year and production is 15,877,500 boe. What is the lifting cost?',
        o: ['$12.00 per boe', '$0.13 per boe', '$7.56 per boe', '$75.60 per boe'], a: 2,
        why: '$120,000,000 ÷ 15,877,500 ≈ $7.56 per boe.' },
      { q: 'Why does cutting unplanned losses lower the lifting cost?',
        o: ['It lowers the oil price', 'Most operating costs are fixed, so more barrels share the same cost', 'It reduces taxes', 'It removes the need for maintenance'], a: 1,
        why: 'Crews, leases and contracts cost about the same whatever the output, so more barrels mean a lower cost per barrel.' },
      { q: 'A company produced 15.9 million boe and added 18.0 million boe of reserves. What does its reserves replacement ratio tell you?',
        o: ['It is shrinking', 'It produced too much', 'Nothing: the ratio only applies to gas', 'It added more than it produced, so its reserves grew'], a: 3,
        why: '18.0 ÷ 15.9 ≈ 113%. Above 100% means the reserve base grew in the year.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The platform manager has budget for one improvement project. Unplanned losses are: compressor 1,800, power supply 700, instruments 500 boe/day. Write 3–4 sentences on where to start and why.',
      hint: 'Rank by size, then think about what a fix is worth per year.',
      solution: 'Start with the gas compressor: it causes 60% of unplanned losses. Halving those trips would add about 900 boe a day, which at $70 is about $23 million a year, with almost no extra operating cost, so lifting cost falls too. I would study the trip history in the historian and the work orders in ERP to find the main failure mode. Power supply comes next if budget allows.',
      lang: 'notes'
    }
  },
  'og-systems': {
    quiz: [
      { q: 'Which system stores every plant reading over time?',
        o: ['ERP', 'The historian', 'The safety instrumented system', 'The trading system'], a: 1,
        why: 'The historian is a time-series database fed by the control system. ERP holds work orders, purchasing and finance.' },
      { q: 'Why does a plant have a separate safety instrumented system (SIS)?',
        o: ['So that one failure cannot disable both normal control and the safety shutdown', 'To store sensor data cheaply', 'To run payroll for operators', 'To send data to the cloud'], a: 0,
        why: 'The SIS is independent of the DCS, so if normal control fails the plant can still shut down safely.' },
      { q: 'Well tests add up to 45,000 boe/day but the export meter reads 43,500. Well A tested at 15,000. What is its allocated production?',
        o: ['15,000', '15,517', '13,500', '14,500'], a: 3,
        why: 'Allocation factor = 43,500 ÷ 45,000 ≈ 0.967. 15,000 × 0.967 ≈ 14,500 boe/day.' },
      { q: 'What is the main job of the DMZ between OT and IT?',
        o: ['To speed up the control system', 'To store backups', 'To let data flow out to IT without opening a way back into the plant', 'To replace the firewall'], a: 2,
        why: 'The DMZ is a guarded zone so business systems can read plant data while attackers cannot reach the control systems.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A data scientist wants to connect a cloud AI tool directly to the platform\'s DCS to get live data. Reply in 3–4 sentences with a safer plan.',
      hint: 'Where should the data come from, and which boundary must it cross?',
      solution: 'We should not connect anything from outside straight to the DCS, because an attack or a mistake there can stop production or hurt people. Instead, take the data from the historian copy that sits in the DMZ or on the IT side, where it already flows out one way. Agree tag names and the asset hierarchy first, so the model gets clean, labelled data. Any later step that sends advice back to operators should go through a human, not into the control system.',
      lang: 'notes'
    }
  }
});
