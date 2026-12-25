/* Water & Utilities track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'treatment': {
    quiz: [
      { q: 'What does the coagulant (PAC) do in a conventional treatment plant?', o: ['It kills germs', 'It makes tiny particles stick together so they can settle and be filtered', 'It softens the water', 'It removes chlorine before the water leaves'], a: 1,
        why: 'Coagulation neutralises the charge on fine particles so they clump into flocs; disinfection comes later, with chlorine.' },
      { q: 'In the lesson, turbidity goes 15 → 2.0 → 0.05. Which stage takes it from 2.0 to 0.05?', o: ['Sedimentation', 'Coagulation', 'Chlorination', 'The rapid sand filter'], a: 3,
        why: 'Sedimentation removes most flocs (15 → 2.0); the sand filter traps the finest particles (2.0 → 0.05).' },
      { q: 'Free chlorine is 1.2 mg/L at the plant and 0.3 mg/L at the far tap. Why does it fall?', o: ['It reacts with organic matter, pipe walls and biofilm during the journey', 'Customers filter it out', 'The meter removes it', 'The plant switches dosing off at night'], a: 0,
        why: 'Chlorine is used up over time and distance. The plant doses enough that the far tap still has at least 0.1 mg/L.' },
      { q: 'After a storm, raw turbidity jumps from 15 to 120. What did the operators do in the lesson?', o: ['Stopped chlorination', 'Closed the sand filters', 'Raised the coagulant dose from 20 to 45 mg/L', 'Sent raw water straight to the reservoir'], a: 2,
        why: 'More particles need more coagulant. Filtered turbidity then stays at 0.05, so the barriers hold.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At 02:10 the online sensor shows filtered-water turbidity rising from 0.05 to 0.4 at one of six sand filters, while the other five stay at 0.05. Write the first four actions of the shift operator, in order.',
      hint: 'Think "contain, check, fix, record". Which barrier has failed, and can the plant keep running without it?',
      solution: 'Model answer:\n1. Take the failing filter out of service and send its output to waste, so it cannot reach the clear-water tank.\n2. Check the other five filters and the settled-water turbidity to see if the cause is upstream (coagulant dose) or local (filter breakthrough, damaged media).\n3. Backwash the filter, check its media and underdrain, and return it only when its turbidity is back near 0.05.\n4. Log the event with SCADA trends, tell the water-quality section, and take extra samples (including for Cryptosporidium indicators) as the plant\'s rules require.',
      lang: 'notes'
    }
  },
  'night-flow': {
    quiz: [
      { q: 'What is a district metered area (DMA)?', o: ['A billing district with its own tariff', 'A zone of the network closed off by valves and fed through one or two metered inlets', 'The area around a treatment plant', 'A group of customers with smart meters'], a: 1,
        why: 'Closing the boundary valves means every m³ entering the zone passes a meter, so its inflow can be studied.' },
      { q: 'Why is the minimum night flow (MNF) read at around 3 a.m.?', o: ['Pressure is lowest then', 'Meters are most accurate at night', 'Customer use is lowest and most predictable, so leakage is the biggest share', 'Billing systems run at night'], a: 2,
        why: 'Almost everyone is asleep, so after subtracting known night use, the flow left is mostly leakage.' },
      { q: 'Hinode-3: MNF 22 m³/h, legitimate night use 6 m³/h, night-day factor 20 h. What is daily leakage?', o: ['320 m³', '440 m³', '384 m³', '16 m³'], a: 0,
        why: '(22 − 6) × 20 = 320 m³ a day. The factor is under 24 because daytime pressure, and so leakage, is lower.' },
      { q: 'Which zone should get the leak crew first?', o: ['Hinode-2: it has the most connections', 'Hinode-1: it is the smallest', 'All three equally', 'Hinode-3: 160 L per connection per day, about three times the others'], a: 3,
        why: 'Ranking by litres per connection per day compares zones of different sizes fairly; Hinode-3 stands out.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> DMA Minato-5 has 1,200 homes and a small factory using 1.0 m³/h at night. Its MNF is 9.0 m³/h. Assume 1.7 L per home per hour of night use and a night-day factor of 20 h. Work out daily leakage and litres per connection per day (count the factor as one connection), and say whether it beats Hinode-3.',
      hint: 'Legitimate night use = homes × 1.7 L/h ÷ 1,000 + the factory. Leakage per hour = MNF − legitimate use.',
      solution: 'Legitimate night use = 1,200 × 1.7 ÷ 1,000 + 1.0 = 3.04 m³/h.\nLeakage = 9.0 − 3.04 = 5.96 m³/h × 20 = about 119 m³/day.\nPer connection = 119,200 L ÷ 1,201 ≈ 99 L per connection per day.\nBetter than Hinode-3 (160) but worse than Hinode-1 and -2 (40, 55), so it is the second zone to survey.',
      lang: 'notes'
    }
  },
  'water-systems': {
    quiz: [
      { q: 'Which system holds the location and details of every pipe, valve and hydrant?', o: ['GIS', 'SCADA', 'MDM', 'Billing (CIS)'], a: 0,
        why: 'The GIS is the asset register on a map; SCADA watches flows in real time and the billing system holds customers.' },
      { q: 'What does the historian next to SCADA do?', o: ['It forecasts demand', 'It prints customer bills', 'It keeps every reading over time, so trends can be studied later', 'It controls pumps'], a: 2,
        why: 'SCADA shows the live state; the historian stores the readings, for example the night flow of each DMA over months.' },
      { q: 'Why does SCADA sit on its own OT network, with only a one-way copy of data leaving through a DMZ?', o: ['To make it faster', 'Because it controls physical equipment, so an attack could stop pumps or dose chemicals wrongly', 'Because the GIS cannot read its data', 'To save licence costs'], a: 1,
        why: 'Separation limits what an intruder in the office IT network can reach.' },
      { q: 'You want leakage per connection per DMA. Which join do you need?', o: ['SCADA flows by pump ID only', 'GIS pipes by street name', 'Billing amounts by tariff block', 'Inlet flows and connection counts joined by DMA ID'], a: 3,
        why: 'Flows come from SCADA, connection counts from billing or GIS; a shared DMA ID is what lets you join them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The fictional Kawanami Water Bureau wants one dashboard with NRW %, leakage per connection and breaks per 100 km, by DMA. List the source system for each number and the one ID field each table must carry.',
      hint: 'For each KPI, ask where the numerator and the denominator come from.',
      solution: 'NRW %: system input from SCADA (inlet meters) and billed volume from billing or the MDM, both by DMA ID.\nLeakage per connection: night flow from the SCADA historian, connection count from billing (or GIS), by DMA ID.\nBreaks per 100 km: repair records from work management and main length from GIS, joined by asset ID, then rolled up by DMA ID.\nSo every table needs a DMA ID, and pipe-level tables also need the asset ID.',
      lang: 'notes'
    }
  }
});
