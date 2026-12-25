/* Agriculture & AgriTech track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies, towns and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ag-greenhouse-case': {
    quiz: [
      { q: 'Why did the pilot use a control bay?', o: ['To save money on sensors', 'So the effect of the package could be separated from the effect of the season', 'Because the owner asked for two bays', 'To grow a different variety'], a: 1,
        why: 'The control ran at the same time with everything else the same. The control itself improved a little, which a comparison with last year would have hidden.' },
      { q: 'The full package costs ¥30M and nets ¥6M a year at the measured gain. What is the payback?', o: ['2.5 years', '3 years', '6 years', '5 years'], a: 3,
        why: '¥30M ÷ ¥6M a year = 5 years, beyond the owner\'s limit of 3 years.' },
      { q: 'What caused the week-6 incident?', o: ['A humidity sensor reading 8 points high, so vents opened at night', 'A broken heater', 'A power cut', 'A disease outbreak'], a: 0,
        why: 'The climate computer trusted one drifting sensor. Two sensors per bay and a disagreement alert prevent a repeat.' },
      { q: 'Why was the core package the better decision?', o: ['It had the biggest yield gain', 'The client did not like lighting', 'It delivered most of the gain for less money: payback 2.25 years', 'It needed no sensors'], a: 2,
        why: '¥18M in, ¥8M a year net: payback 2.25 years, inside the 3-year limit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You present the pilot result to Aozora Farm\'s owner, who was promised +7 kg/m² and saw +5. Write the three key messages of your first slide.',
      hint: 'Be honest about the gap, show the money, and offer a clear next step.',
      solution: '1. The measured effect is +5.0 kg/m² against the control bay, not the +7 we expected; the control also improved, so the season helped.\n2. At +5 the full package pays back in 5 years, beyond your 3-year limit, so we do not recommend it as is.\n3. CO₂ and humidity control gave about +4 kg for ¥18M: payback 2.25 years. We propose to scale that now and test lighting as its own pilot next year.',
      lang: 'notes'
    }
  },
  'ag-japan-farmland': {
    quiz: [
      { q: 'In Kitasato Town, how much land stops being farmed by its current households in 10 years?', o: ['56 ha', '224 ha', '280 ha', '600 ha'], a: 2,
        why: 'All of the 75+ group (180 ha) and half of 65–74 (100 ha): 280 ha, almost half the town.' },
      { q: 'What does the Farmland Bank (農地中間管理機構) do?', o: ['Rents land from owners and leases it in larger blocks to farms that will work it', 'Lends money to farms', 'Buys rice from farmers', 'Insures crops'], a: 0,
        why: 'It is a public body in each prefecture that helps consolidate scattered plots into workable blocks.' },
      { q: 'At 12 hours per 10a, how many full-time workers (1,800 h a year) does 224 ha need?', o: ['About 60', 'About 32', 'About 8', 'About 15'], a: 3,
        why: '224 ha = 2,240 units × 12 h = 26,880 h ÷ 1,800 ≈ 14.9, so 15 workers (32 at 25 h per 10a).' },
      { q: 'Who are the main buyers of farm software and smart machines in this picture?', o: ['Tourists', 'Farm companies and larger farms that take over the land', 'Retiring farmers', 'Supermarkets only'], a: 1,
        why: 'Land moves to fewer, larger operators who must manage many plots with few people.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An FMIS start-up wants to enter the Japanese market. Using the lesson, describe its first target customer, the main problem it solves for them, and one partner that could help it reach small farms too.',
      hint: 'Follow the land: who is growing, and what do they struggle with?',
      solution: 'Target: farm companies and large family farms of 20–100 ha that have taken over many scattered plots.\nProblem: planning and recording work across hundreds of plots with few staff: which plot, which job, who, and the cost per plot.\nFeatures that matter: plot map with fixed IDs, job planning and logging on the phone, cost per plot, GAP-ready records.\nPartner: the local cooperative (JA), which serves the remaining small farms and can offer the tool or its outputs as a member service.',
      lang: 'notes'
    }
  },
  'ag-drone-service': {
    quiz: [
      { q: 'Fixed costs are ¥1,600,000 a season and each 10a earns ¥1,700 after variable costs. What is the break-even volume?', o: ['About 942 units', 'About 94 units', 'About 1,600 units', 'About 3,000 units'], a: 0,
        why: '¥1,600,000 ÷ ¥1,700 ≈ 941.2, so 942 units of 10a.' },
      { q: 'Why is season capacity 3,000 units and not 4,500 (150 a day × 30 days)?', o: ['The drone is slow', 'Farmers refuse to book', 'Rain and wind leave only about 20 flyable days', 'The law allows only 20 days'], a: 2,
        why: 'Field services are capped by the weather: 150 × 20 flyable days = 3,000.' },
      { q: 'A second drone for the peak costs ¥1,300,000 and earns ¥663,000. What should the provider do?', o: ['Buy it anyway', 'Shift demand with an early-booking discount instead', 'Raise the price for everyone', 'Stop the service'], a: 1,
        why: 'The extra drone loses ¥637,000. A ¥200 discount that moves 390 units keeps ¥585,000.' },
      { q: 'Which is NOT a requirement or risk named for drone spraying in Japan?', o: ['Drone registration', 'Flight approval', 'Using only products labelled for drone use', 'A food hygiene permit for the pilot'], a: 3,
        why: 'Registration, flight approval and drone-use labels apply, plus care with drift; a food hygiene permit is not part of it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tsubasa Drone wants to add field mapping (drone images for NDVI) sold outside the spraying peak. Mapping is priced at ¥500 per 10a with ¥50 variable cost, uses the same drone and pilot, and could sell 2,000 units a season. What does it add to profit, and why is it a good fit?',
      hint: 'The drone and its insurance are already paid; count only the extra pilot days and variable costs.',
      solution: 'Margin: ¥500 − ¥50 = ¥450 per 10a × 2,000 = ¥900,000.\nExtra pilot days: mapping flies fast, say 400 units a day → 5 days × ¥30,000 = ¥150,000.\nExtra profit ≈ ¥750,000, with no new drone.\nGood fit: it uses idle capacity outside the spraying peak, and the maps lead to variable-rate spraying jobs later.',
      lang: 'notes'
    }
  }
});
