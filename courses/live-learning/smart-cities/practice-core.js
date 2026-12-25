/* Smart Cities track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons (Aokawa City, fictional). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sc-what-is': {
    quiz: [
      { q: 'Which is the best sign that a smart city project is working?', o: ['The number of sensors installed', 'A measurable change for residents, owned by a department', 'A new city-wide dashboard', 'A contract with a large vendor'], a: 1,
        why: 'A smart city is judged by outcomes for residents. Sensors, dashboards and vendors are only means.' },
      { q: 'Pilot A cost ¥180 million and had 12 dashboard users a month. What was its main flaw?', o: ['Too few sensors', 'The wrong network', 'No resident problem and no service owner', 'The data was not stored long enough'], a: 2,
        why: 'Pilot A was built tech-first: nobody owned a service that used the data, so nobody\'s work changed.' },
      { q: 'In the four layers, which should you decide first?', o: ['Devices', 'Data', 'Service', 'Problem'], a: 3,
        why: 'Read down: the problem decides the service, the service decides the data, and only then do you choose devices.' },
      { q: 'Why does collecting less data help, beyond cost?', o: ['It lowers privacy risk', 'It makes APIs faster', 'It removes the need for a service owner', 'It avoids the need for a budget'], a: 0,
        why: 'Data you never collect cannot leak or be misused. Pilot B collected only bus positions, nothing about people.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A councillor proposes "200 smart benches with Wi-Fi and sensors" for the shopping street. Rewrite it as a problem-first proposal using the four layers.',
      hint: 'Ask what residents or shop owners struggle with on that street, who would own the service, and what would show it worked.',
      solution: 'Problem: older shoppers have nowhere to rest and footfall is falling. Service: rest points on the busiest walking routes, owned by the commerce department. Data: footfall per hour per block (counts only) to place benches and measure visits. Devices: a few counters, plus benches where the data shows need; Wi-Fi only if a service needs it. KPI: footfall and average visit time against last year and a similar street.',
      lang: 'notes'
    }
  },
  'sc-who-pays': {
    quiz: [
      { q: 'Over five years, the bus-stop programme costs ¥285 million. The grant pays ¥80 million. What share does the city pay?', o: ['28%', '22%', '49%', '72%'], a: 2,
        why: 'The city pays ¥141 million of ¥285 million, about 49%. The grant is only 28% over the whole period.' },
      { q: 'What is the "grant cliff"?', o: ['The year the grant ends and running costs fall on the city budget', 'The maximum size of a national grant', 'A penalty for spending a grant late', 'The fall in device prices after year 1'], a: 0,
        why: 'Grants usually pay for building. From year 3 the city pays ¥22 million a year on its own, every year.' },
      { q: 'Why does the private partner put money into the bus stops?', o: ['It is required by law', 'It earns from ads on the stop displays over a long contract', 'It receives the city\'s tax income', 'It owns the buses'], a: 1,
        why: 'In a PPP the partner invests because it earns from the asset, here advertising, over the contract term.' },
      { q: 'Running costs in years 3–10 are ¥240 million. How does that compare with the build cost of ¥160 million?', o: ['Smaller', 'About the same', 'Larger', 'It cannot be compared'], a: 2,
        why: 'Eight years of ¥30 million running cost add up to more than the build. That is why the running budget must be agreed first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A town can get a grant for half of a ¥60 million flood-sensor build. Running cost is ¥8 million a year. Write the three lines you would add to the plan before applying.',
      hint: 'Think 10 years, by payer, and what happens after the grant.',
      solution: '1) 10-year cost by year: build ¥60M (grant ¥30M, town ¥30M), then ¥8M a year, ¥80M over 10 years. 2) Who pays running cost: a named budget line from year 2, or a share with neighbouring towns. 3) Exit: what happens to devices and data if the service stops, and the result that would justify keeping it.',
      lang: 'notes'
    }
  },
  'sc-value-chain': {
    quiz: [
      { q: 'In the example ¥100 million contract, which part receives the most?', o: ['Devices', 'Network', 'Platform', 'Integration and project management'], a: 3,
        why: 'Integration and project work took ¥30 million, more than devices (¥25 million). Hardware is often a smaller share than people expect.' },
      { q: 'Which cost is recurring for the city every year?', o: ['Sensor purchase', 'Installation', 'Platform licence and network fees', 'System design'], a: 2,
        why: 'Network and platform fees are paid every year. Devices and integration are mostly one-off.' },
      { q: 'What is lock-in?', o: ['A security feature that blocks attackers', 'When changing supplier is too costly because data or interfaces are closed', 'A fixed-price contract', 'A rule that the city must buy local products'], a: 1,
        why: 'If the supplier controls the data and API, the city cannot switch. Open APIs and data export rights prevent it.' },
      { q: 'Why might a bus operator hesitate to share live data with the city?', o: ['Data cannot be sent over LPWA', 'It wants to know the purpose, who sees the data and what it gets back', 'Sharing data is illegal in Japan', 'Its buses have no GPS'], a: 1,
        why: 'Data holders share on agreed terms: purpose, access, format and sometimes fees.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers a parking-sensor system "free for 3 years" if the city uses its app and cloud. List the questions you ask before signing.',
      hint: 'Follow the money and the data: who pays after year 3, who owns the data, can you switch?',
      solution: 'Who owns the parking data, and can we export it in an open format at any time? Is the API documented and open to other apps? What does it cost from year 4, and can prices rise? Can we keep the sensors if we change the platform? What does the vendor do with the data (ads, resale)? What happens to the service if the vendor exits?',
      lang: 'notes'
    }
  },
  'sc-streetlights': {
    quiz: [
      { q: 'How much energy do 8,000 old 120 W lamps use in 4,200 hours?', o: ['403,200 kWh', '4,032,000 kWh', '40,320,000 kWh', '1,176,000 kWh'], a: 1,
        why: 'Lights × watts × hours ÷ 1,000 = 8,000 × 120 × 4,200 ÷ 1,000 = 4,032,000 kWh.' },
      { q: 'The project costs ¥380 million and saves about ¥114 million a year. What is the simple payback?', o: ['About 1.3 years', 'About 2.3 years', 'About 3.3 years', 'About 5 years'], a: 2,
        why: 'Payback = cost ÷ yearly savings = 380 ÷ 113.68 ≈ 3.3 years.' },
      { q: 'Where does the repair saving come from?', o: ['Lamps report their own faults, so no night patrols and fewer truck trips', 'LEDs never fail', 'Residents fix lamps themselves', 'The partner pays all repairs forever'], a: 0,
        why: 'Remote fault alerts replace patrols and let crews plan one trip for several repairs: ¥6,000 → ¥2,500 per light.' },
      { q: 'Under shared savings, who pays the up-front cost?', o: ['The city, from its budget', 'Residents, through a new fee', 'A national grant', 'The partner, repaid from the savings'], a: 3,
        why: 'The partner pays the upgrade and takes most of the savings for a set term; the city pays nothing up front.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Redo the streetlight case at an electricity price of ¥20/kWh instead of ¥30. What happens to the yearly saving and the payback?',
      hint: 'Energy saved stays 2,856,000 kWh; only the price changes. Repairs still save ¥28 million.',
      solution: 'Energy saving = 2,856,000 × ¥20 = ¥57.1M. Total saving = 57.1 + 28 = ¥85.1M a year. Payback = 380 ÷ 85.1 ≈ 4.5 years, still well inside LED life. Always test a low and a high price.',
      lang: 'notes'
    }
  }
});
