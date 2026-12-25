/* Automotive track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aut-chip-shortage': {
    quiz: [
      { q: 'Each car needs one chip. Profit per car: Sora SUV ¥320,000, Breeze ¥180,000, Mame ¥40,000. Which model earns the most per chip?',
        o: ['Breeze', 'Mame', 'Sora SUV', 'All earn the same'], a: 2,
        why: 'With one chip per car, profit per chip equals profit per car, so the Sora SUV earns the most for each scarce chip.' },
      { q: 'Option B earns ¥1.5bn a week and option C ¥1.444bn. Why did the board choose C?',
        o: ['C uses fewer chips', 'C keeps promises to customers who already ordered kei cars, at a small cost', 'C is required by law', 'C has no impact on the Breeze'], a: 1,
        why: 'C gives up ¥56M a week to keep 400 sold kei cars a week. Broken promises can cost more in trust and future sales.' },
      { q: 'Why does a fire at a Tier 2 chip maker hurt an OEM with no contract with it?',
        o: ['Its ECUs from Tier 1s contain that chip', 'The OEM owns shares in it', 'The OEM buys chips directly from it', 'It supplies the OEM’s plant energy'], a: 0,
        why: 'Risk flows up the pyramid: the chip goes into Tier 1 ECUs, and those go into every car.' },
      { q: 'What does "build shy" mean during a shortage?',
        o: ['Building fewer models', 'Moving production to another plant', 'Cutting shifts', 'Building cars without the missing part and fitting it later'], a: 3,
        why: 'Cars are built and parked without the part, then finished when it arrives. It keeps the line running but needs space and rework.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The shortage is over. The CEO asks you for three changes so the next one hurts less. Write them, each with one sentence on why.',
      hint: 'Think of visibility, stock and supply options for the parts that stopped you.',
      solution: '1) Map critical parts down to Tier 3, starting with chips, so we know which suppliers sit behind each ECU. 2) Hold buffer stock of single-source chips, sized to cover the time needed to qualify a second source. 3) Agree an allocation playbook in advance (profit per part, sold orders, key customers), so decisions take hours, not days. A fourth option is to design new ECUs so they can use chips from more than one supplier.',
      lang: 'notes'
    }
  },
  'aut-client-warranty': {
    quiz: [
      { q: 'What is a warranty charge-back?',
        o: ['A refund to the customer', 'A dealer’s fee for warranty work', 'A car maker passing warranty costs back to the supplier at fault', 'A government fine for recalls'], a: 2,
        why: 'When a supplier’s part causes a warranty repair, the car maker recovers the cost from that supplier.' },
      { q: 'Charge-backs are ¥1.2bn a year and fall 25%. The project cost ¥150M. What is the payback?',
        o: ['6 months', '12 months', '3 months', '2 years'], a: 0,
        why: '25% of ¥1.2bn is ¥300M a year, or ¥25M a month. ¥150M ÷ ¥25M = 6 months.' },
      { q: 'What is nemawashi?',
        o: ['A written approval passed around for stamps', 'A monthly steering committee', 'A Japanese quality standard', 'Talking with each stakeholder before a meeting so the decision is prepared'], a: 3,
        why: 'Nemawashi prepares agreement one to one. The ringi is the written approval document.' },
      { q: 'What was the key data step that made the analysis possible?',
        o: ['Buying a bigger server', 'Joining each claim to the seat’s production lot by VIN and serial number', 'Translating the claims into English', 'Asking dealers for more photos'], a: 1,
        why: 'Only when claims are linked to lots can patterns, such as one sub-supplier’s heater mats, be found.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You present the project results to Kumo Seats’ board next week. Plan how you prepare, in 3–4 steps.',
      hint: 'Think about who must agree before the meeting, which numbers to show and which languages to use.',
      solution: '1) Meet the quality, plant and finance heads one by one first (nemawashi) and include their feedback. 2) Prepare a short Japanese deck with an English version: problem, what we found, savings of ¥300M a year, payback of 6 months. 3) Bring one clear example, the heater mat pattern found in 30 days instead of 90. 4) End with a clear request, such as approval to extend to other product lines through the ringi process.',
      lang: 'notes'
    }
  },
  'aut-japan-market': {
    quiz: [
      { q: 'Which of these is a kei car rule?',
        o: ['Engine up to 1,000 cc', 'Engine up to 660 cc', 'Only electric', 'At most 4 m long'], a: 1,
        why: 'A kei car has an engine of at most 660 cc and is at most 3.4 m long, 1.48 m wide and 2.0 m tall.' },
      { q: 'When is a new private passenger car’s first shaken inspection?',
        o: ['After 3 years', 'After 1 year', 'After 2 years', 'After 5 years'], a: 0,
        why: 'The first shaken is after 3 years, then every 2 years: years 3, 5, 7, 9, 11 and 13 for a car kept 13 years.' },
      { q: 'Which fast-charging standard is common in Japan?',
        o: ['Only slow home charging', 'Battery swapping', 'Hydrogen only', 'CHAdeMO'], a: 3,
        why: 'CHAdeMO is the DC fast-charging standard developed in Japan, so a newcomer’s cars must support it.' },
      { q: 'Why does Nordvik need a service network from the start?',
        o: ['Japanese law bans online sales', 'EVs need service every month', 'Customers expect high service, and shaken brings cars back every 2 years', 'Dealers sell many brands'], a: 2,
        why: 'Japanese buyers expect high service and quick parts, and the shaken cycle brings cars to workshops regularly.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Nordvik asks whether to launch its 1.95 m wide SUV or its 1.80 m wide compact EV first in Japan. Write 3–4 sentences of advice.',
      hint: 'Think about cities, car parks, the kei and hybrid mix, and the service network.',
      solution: 'I would start with the 1.80 m compact EV. Many city car parks and narrow streets favour narrower cars, and Japanese buyers already prefer small cars. A wide SUV would be a niche inside a niche, since EVs are still a small share. The compact also fits a careful start with a few dealers and service points in big cities, before expanding.',
      lang: 'notes'
    }
  }
});
