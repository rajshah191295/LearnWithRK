/* Smart Cities track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons (Aokawa City, fictional). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sc-data-platform': {
    quiz: [
      { q: '1,200 devices each send a message every 15 minutes. How many messages a day?', o: ['28,800', '57,600', '115,200', '1,152,000'], a: 2,
        why: '24 hours × 4 messages = 96 a day per device; 1,200 × 96 = 115,200.' },
      { q: 'Which part of the hub tells you which sensors are dead and who owns them?', o: ['The asset register', 'The API gateway', 'The open data portal', 'The LPWA network'], a: 0,
        why: 'The asset register lists every device: type, place, owner, install date and battery, so health can be tracked.' },
      { q: 'Why should services read data through APIs rather than their own links to devices?', o: ['APIs make sensors cheaper', 'Every new service can reuse the hub, with keys, quotas and logs', 'APIs remove the need for networks', 'Devices cannot send data any other way'], a: 1,
        why: 'Build the hub once; each new app or system reads the same data through managed APIs instead of new wiring.' },
      { q: 'River level and bin fill send small messages a few times an hour on battery. Which network fits best?', o: ['Fibre', 'Video-grade mobile', 'LPWA', 'Satellite TV'], a: 2,
        why: 'LPWA (low-power wide-area) is made for small, infrequent messages from battery devices.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The city adds 800 parking sensors that send 100-byte messages every 5 minutes. Size the extra daily messages and data, and say which catalog tier the data belongs in.',
      hint: '24 × 12 messages a day per sensor. Parking status of a public spot says nothing about who parked.',
      solution: '800 × 288 = 230,400 messages a day; × 100 bytes ≈ 23 MB a day, about 8.4 GB a year. Live free/occupied status per spot is not personal: publish it as open data. Raw logs with times for private car parks can be "shared" with the operator only.',
      lang: 'notes'
    }
  },
  'sc-interop': {
    quiz: [
      { q: 'With custom links, how many integrations do 5 systems and 4 services need?', o: ['9', '20', '25', '45'], a: 1,
        why: 'Custom links grow as systems × services: 5 × 4 = 20.' },
      { q: 'With a common data model and one open API, how many adapters do the same 5 systems and 4 services need?', o: ['9', '20', '4', '5'], a: 0,
        why: 'Each side connects once to the hub: 5 + 4 = 9.' },
      { q: 'What is NGSI-LD?', o: ['A Japanese privacy law', 'An open API and information model standard from ETSI used by city platforms', 'A brand of parking sensor', 'A mobile network type'], a: 1,
        why: 'NGSI-LD is an open standard many smart city platforms use to describe and exchange data about things.' },
      { q: 'In a data space, who sets the rules for how shared data may be used?', o: ['Whoever downloads it first', 'The national government only', 'The cloud provider', 'The data owner, through a usage policy'], a: 3,
        why: 'Data spaces let organisations share while the owner keeps control: purpose, who, how long, no resale.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write three tender clauses that stop a new smart parking system from becoming another silo.',
      hint: 'Think about the data shape, the interface and what happens when the contract ends.',
      solution: '1) Data must follow the city\'s common data model for parking spots (or an agreed open standard such as NGSI-LD). 2) The supplier provides a documented open API and pushes data to the city hub; no private-only format. 3) The city owns the data and can export all of it at any time and at contract end, in an open format, at no extra fee.',
      lang: 'notes'
    }
  },
  'sc-waste-routes': {
    quiz: [
      { q: 'Rule 1 collects bins at 75% or more. A bin is at 70% and rises 25% a day. Does Rule 2 (fill + daily rise ≥ 90%) collect it?', o: ['No, it is under 75%', 'Yes, 70 + 25 = 95 ≥ 90', 'Only if it is a weekend', 'No, Rule 2 ignores daily rise'], a: 1,
        why: 'Rule 2 looks ahead: 70% today plus 25% tomorrow would overflow, so it is collected now.' },
      { q: 'The fixed round is 14.5 km and the sensor route 10.2 km. About how much shorter is it?', o: ['10%', '20%', '30%', '43%'], a: 2,
        why: '1 − 10.2 ÷ 14.5 ≈ 0.30, about 30% shorter.' },
      { q: 'A bin sensor sends nothing today. What should the route planner assume?', o: ['The bin is empty', 'The bin was removed', 'Skip it for a week', 'The bin is due: collect it'], a: 3,
        why: 'A silent sensor must never mean "empty". Treat it as due and fall back to the fixed route if many fail.' },
      { q: 'Besides kilometres, which KPI shows that service quality did not drop?', o: ['Number of sensors installed', 'Overflows and resident complaints', 'Average bin colour', 'Truck fuel brand'], a: 1,
        why: 'Fewer km is worthless if bins overflow. Track overflows and complaints before and after.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tomorrow is a festival in the park. Fill rates near the stage usually triple. How do you change the collection rules for that day?',
      hint: 'The look-ahead rule uses the usual daily rise. What if that number is wrong for one day?',
      solution: 'Use an event calendar: for bins near the stage, multiply the daily rise by 3 so Rule 2 catches them early (for example 30% + 3 × 15% = 75%, collect). Add a second afternoon run for the busiest bins, and watch live fill during the day. Afterwards, compare overflows with the last festival.',
      lang: 'notes'
    }
  },
  'sc-outcomes': {
    quiz: [
      { q: '"40 smart crossings installed" is an example of what?', o: ['An output', 'An outcome', 'An impact', 'A baseline'], a: 0,
        why: 'An output is what we did. Outcomes (drivers slow down) and impacts (fewer children hurt) are what changed.' },
      { q: 'Crashes fell 25% in the pilot district and 10% in a similar district. What is the effect, roughly?', o: ['25 points', '35 points', '15 points', '10 points'], a: 2,
        why: 'Difference in differences: −25% − (−10%) = −15 points. The rest would have happened anyway.' },
      { q: 'Why add average speed near schools as a KPI?', o: ['Speed is easier to fake', 'It is a leading indicator that moves faster than rare crash counts', 'Crash data is secret', 'It replaces the need for a baseline'], a: 1,
        why: 'Crashes are rare and noisy; a leading KPI shows change within weeks, while crash counts need years.' },
      { q: 'When should you choose the comparison area?', o: ['After seeing which area looks best', 'Only if the result is bad', 'Never, before-after is enough', 'Before the project starts, before looking at results'], a: 3,
        why: 'Choosing it after seeing results lets you pick a flattering comparison. Fix it in advance.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A smart parking pilot claims "search time down 30%". Write the evaluation plan you would ask for.',
      hint: 'Output, outcome, impact; baseline; comparison area; leading and lagging KPIs; cost per outcome.',
      solution: 'Output: sensors and app live. Outcome KPI: average time to find a space, measured the same way before and after. Impact: less traffic and fewer complaints in the area. Baseline: 3 months before launch, same months as after. Comparison: a similar street without sensors, chosen in advance. Leading KPI: share of spots found via the app; lagging: traffic counts. Report method, data and cost per minute saved.',
      lang: 'notes'
    }
  }
});
