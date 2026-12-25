/* Hydrogen & Decarbonisation track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons (Seto Glassworks, Kaga Precision). Japan policy facts as of 2026; companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hgx-furnace-case': {
    quiz: [
      { q: 'The furnace burns 200,000 GJ of gas at 0.05 t CO2 per GJ. What is the baseline?',
        o: ['1,000 t', '10,000 t', '100,000 t', '4,000 t'], a: 1,
        why: '200,000 × 0.05 = 10,000 t CO2 a year.' },
      { q: 'Why did the team choose a hydrogen blend first, not 100% hydrogen?',
        o: ['Gas stays as a fallback, changes are smaller, and glass quality can be tested', 'Blends need no permits', 'Hydrogen cannot reach furnace temperatures', 'The customer asked for a blend'], a: 0,
        why: 'A blend lowers technical and supply risk and lets the plant prove product quality before going further.' },
      { q: 'Extra fuel cost is ¥210M a year for 3,000 t cut. What is the cost per tonne?',
        o: ['¥7,000', '¥700', '¥70,000', '¥4,000'], a: 2,
        why: '¥210,000,000 ÷ 3,000 = ¥70,000 per tonne, far above a ¥4,000 carbon price.' },
      { q: 'After avoided allowances (¥12M), support (¥150M) and a premium (¥36M), what is the net cost?',
        o: ['¥0', '¥48M', '¥198M', '¥12M'], a: 3,
        why: '210 − 12 − 150 − 36 = ¥12M a year, about ¥4,000 per tonne: small enough to approve as a pilot.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The customer will only pay a ¥18M premium, not ¥36M. Recalculate the net cost and suggest two ways to keep the project alive.',
      hint: 'Redo the gap sum, then think about cost, support and scope.',
      solution: 'Net = 210 − 12 − 150 − 18 = ¥30M a year, ¥10,000 per tonne. Options: (1) start with a smaller blend or one furnace line to cut the yearly gap while still learning; (2) negotiate a cheaper or longer hydrogen supply contract, or a longer premium contract; (3) bring in other customers who value low-carbon glass; (4) time the full switch for when the carbon price or support rises. Present the board both cases and what each depends on.',
      lang: 'notes'
    }
  },
  'hgx-japan-gx': {
    quiz: [
      { q: 'What are Japan’s national emission targets against FY2013?',
        o: ['−46% by FY2030, −60% by FY2035, −73% by FY2040', '−30% by FY2030, −50% by FY2040', '−80% by FY2030', 'Net zero by FY2035'], a: 0,
        why: 'Japan targets −46% by FY2030, −60% by FY2035 and −73% by FY2040, on the way to net zero by 2050.' },
      { q: 'From FY2026, what changes with Japan’s GX-ETS?',
        o: ['It closes', 'It becomes mandatory for large emitters', 'It only covers households', 'It becomes a carbon tax'], a: 1,
        why: 'The GX-ETS started as a voluntary scheme in the GX League and is mandatory for large emitters from FY2026.' },
      { q: 'What does the 2024 Hydrogen Society Promotion Act mainly offer projects?',
        o: ['A ban on grey hydrogen', 'Free electrolysers', 'Support for part of the price gap for 15 years, plus help for hubs', 'Tax-free imports of natural gas'], a: 2,
        why: 'It supports low-carbon hydrogen and ammonia by paying part of the gap with the fuel they replace, for 15 years.' },
      { q: 'Why does Japan focus on imported hydrogen carriers such as ammonia?',
        o: ['Ammonia has no safety rules', 'Japan has banned electrolysers', 'Carriers avoid all costs', 'It imports most of its energy and expects much low-carbon supply to come from abroad'], a: 3,
        why: 'With limited cheap renewable land, Japan expects to import much of its low-carbon hydrogen, often as ammonia or other carriers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A European client with a large chemical plant in a Japanese coastal industrial complex asks: “What GX changes hit us before 2030?” Write a 4-bullet briefing.',
      hint: 'Think about carbon pricing steps, support schemes and customer demands.',
      solution: '• GX-ETS: if the plant’s direct emissions make it a large emitter, it must take part from FY2026, so you need verified data and an allowance strategy. • Carbon levy on fossil fuel importers from FY2028 will raise fuel costs through suppliers. • Hydrogen Society Promotion Act support (15 years) can fund part of a switch to low-carbon hydrogen or ammonia, often through hub projects in your complex. • Customers and investors will ask for Scope 1–3 data and targets, so build an MRV system now.',
      lang: 'notes'
    }
  },
  'hgx-macc': {
    quiz: [
      { q: 'On a MACC, what does the width of each bar show?',
        o: ['The cost per tonne', 'The tonnes of CO2 the measure cuts', 'The time to build it', 'The number of sites'], a: 1,
        why: 'Width = tonnes cut a year; height = cost per tonne. The area is the yearly cost.' },
      { q: 'What does a bar below the axis mean?',
        o: ['The measure increases emissions', 'The data is missing', 'The measure saves more money than it costs', 'The measure is not allowed'], a: 2,
        why: 'Negative cost means lifetime savings exceed the cost, as with LED lighting or fixing air leaks.' },
      { q: 'Kaga needs 1,500 t. LED 200 + air leaks 300 + solar 600 + electric furnace 400 = ?',
        o: ['1,500 t: the target is met', '1,100 t: short by 400', '1,800 t: over by 300', '1,200 t'], a: 0,
        why: '200 + 300 + 600 + 400 = 1,500 t. The hydrogen burner (300 t) is not needed for the 2030 target.' },
      { q: 'What is a key limit of a MACC?',
        o: ['It cannot show negative costs', 'It only works for Scope 3', 'It needs hydrogen in it', 'It hides interactions: after efficiency, later measures cut fewer tonnes'], a: 3,
        why: 'Measures overlap; for example less power use shrinks what a solar PPA covers. Check the chosen set as a package.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The customer raises its demand to −36% by 2030. Using Kaga’s MACC (5,000 t base; LED 200 t at −¥5,000, air 300 t at −¥2,000, solar 600 t at ¥1,000, furnace 400 t at ¥8,000, hydrogen 300 t at ¥70,000), what is the cheapest way to meet it, and what does it cost a year?',
      hint: '−36% of 5,000 t is how many tonnes? Take measures in cost order.',
      solution: '36% × 5,000 = 1,800 t. The first four give 1,500 t, so you need 300 t more: the hydrogen burner (300 t at ¥70,000 = ¥21M). Yearly cost = −1.0 − 0.6 + 0.6 + 3.2 + 21 = ¥23.2M. Before agreeing, look for cheaper new measures (more efficiency, a bigger PPA, waste-heat use), ask the customer to share the cost, or check for support, because the last 300 t cost almost ten times the first 1,500.',
      lang: 'notes'
    }
  }
});
