/* Hydrogen & Decarbonisation track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons (Kurogane Metals, Nagisa H2, the 5.2 MW electrolyser). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hgx-carbon-price': {
    quiz: [
      { q: 'In an emissions trading scheme, what is fixed by the government?',
        o: ['The price of each allowance', 'The total cap on emissions', 'Each company’s profit', 'The cost of abatement'], a: 1,
        why: 'An ETS fixes the quantity (the cap). Trading sets the price. A tax or levy does the opposite.' },
      { q: 'Kurogane emits 300 kt and gets 240 kt of free allowances at ¥4,000 per tonne. What does buying the shortfall cost?',
        o: ['¥960M', '¥24M', '¥240M', '¥1,200M'], a: 2,
        why: 'Shortfall 60 kt = 60,000 t × ¥4,000 = ¥240 million.' },
      { q: 'Heat recovery cuts 20 kt at ¥2,500 per tonne. What happens to the yearly bill?',
        o: ['It falls to ¥210M, saving ¥30M', 'It stays at ¥240M', 'It rises because abatement costs money', 'It falls to ¥160M'], a: 0,
        why: '¥50M to abate + 40 kt × ¥4,000 = ¥160M, so ¥210M in total, ¥30M less than buying everything.' },
      { q: 'What does the EU’s CBAM do?',
        o: ['Gives free allowances to EU exporters', 'Bans imports of steel', 'Sets Japan’s carbon price', 'Makes importers pay for the CO2 embedded in goods such as steel and cement'], a: 3,
        why: 'CBAM puts a carbon cost on imports of covered goods (steel, cement, aluminium, fertilisers, hydrogen, electricity), so exporters need embedded-emissions data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The allowance price is forecast to rise from ¥4,000 to ¥9,000 a tonne. Kurogane’s list: heat recovery 20 kt at ¥2,500/t, an electric boiler 15 kt at ¥7,000/t, a hydrogen burner 30 kt at ¥60,000/t. Which do you start now, which do you plan, and why?',
      hint: 'Compare each cost per tonne with today’s price and the expected future price.',
      solution: 'Start heat recovery now: ¥2,500 is below today’s ¥4,000. Plan the electric boiler: ¥7,000 is above today’s price but below the expected ¥9,000, so order it to be ready when the price rises (or use an internal carbon price of about ¥9,000 in the business case). The hydrogen burner at ¥60,000 still costs far more than either price; keep it in the roadmap and revisit it if price-gap support or a customer premium appears.',
      lang: 'notes'
    }
  },
  'hgx-safety-risk': {
    quiz: [
      { q: 'Where should hydrogen gas detectors and vents usually go in a building?',
        o: ['Near the floor', 'High up, near the roof', 'Outside only', 'Anywhere; hydrogen does not move'], a: 1,
        why: 'Hydrogen is the lightest gas and rises fast, so it collects high up. Vents and sensors go near the top.' },
      { q: 'Why does a hydrogen site rely on sensors rather than people noticing a problem?',
        o: ['The flame is almost invisible in daylight and the gas has no smell', 'Hydrogen is toxic to breathe', 'Sensors are cheaper than staff', 'Regulations forbid staff on site'], a: 0,
        why: 'People cannot see a hydrogen flame well or smell a leak, so flame and gas detectors do the job.' },
      { q: 'Nagisa H2’s five risks score 9, 6, 4, 6 and 3. What is the total before controls?',
        o: ['16', '24', '28', '30'], a: 2,
        why: '9 + 6 + 4 + 6 + 3 = 28. After the contracts and the warranty it falls to 16, about 43% lower.' },
      { q: 'Which control best reduces the risk that the buyer walks away?',
        o: ['A bigger electrolyser', 'More gas sensors', 'A higher carbon price', 'A long-term offtake contract with a creditworthy buyer'], a: 3,
        why: 'A signed offtake contract makes revenue predictable, which also lets banks finance the plant.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add one new risk to Nagisa H2’s register: “Grid connection delayed by 12 months”. Give it a likelihood and impact (1–3), a score, an owner, a control and the score after the control.',
      hint: 'Think about what the delay would do to revenue and the offtake contract, and what you can do now.',
      solution: 'Grid connection delayed: likelihood 2, impact 3, score 6. Owner: project director. Controls: apply for the connection early and track milestones with the grid operator monthly; agree a start-date window in the offtake contract; plan a temporary supply for the buyer. After controls: likelihood 2, impact 2, score 4. Review it at every steering meeting.',
      lang: 'notes'
    }
  },
  'hgx-ai-dispatch': {
    quiz: [
      { q: 'Running 24 hours at an average ¥10 per kWh and 52 kWh per kg, what is the power cost per kg?',
        o: ['¥52', '¥416', '¥620', '¥520'], a: 3,
        why: '52 kWh × ¥10 = ¥520 per kg of hydrogen.' },
      { q: 'Running only 16 hours, why does fixed cost per kg rise from ¥100 to ¥150?',
        o: ['The same ¥240,000 a day is spread over 1,600 kg instead of 2,400 kg', 'Power is more expensive at night', 'The model costs money', 'Fixed costs rise when prices fall'], a: 0,
        why: '¥240,000 ÷ 2,400 = ¥100; ¥240,000 ÷ 1,600 = ¥150. Fewer running hours means fewer kg to share the fixed cost.' },
      { q: 'What makes an AI forecast worth using here?',
        o: ['It is more accurate than any person', 'It changes a decision: when to run the electrolyser', 'It removes the need for staff', 'It makes the hydrogen green'], a: 1,
        why: 'A forecast pays only if it changes what you do. Here it picks the cheap blocks, saving ¥54 per kg.' },
      { q: 'Which is a sensible guardrail for the AI scheduler?',
        o: ['Run only the single cheapest block', 'Hide the forecast from operators', 'A fallback rule and a buffer tank for the buyer', 'Retrain the model every hour'], a: 2,
        why: 'When the forecast fails, a simple fallback rule keeps the plant sensible, and stored hydrogen keeps the buyer supplied.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague suggests running only the 2 cheapest blocks (¥5 and ¥6 per kWh). Using the lesson’s numbers (52 kWh/kg, 100 kg/h, 4-hour blocks, fixed ¥240,000 a day), is that better than the 4-block plan at ¥566 per kg?',
      hint: 'Work out kg per day, average power price, power per kg and fixed cost per kg.',
      solution: '2 blocks = 8 hours = 800 kg a day. Average price (5 + 6) ÷ 2 = ¥5.5, so power = 52 × 5.5 = ¥286 per kg. Fixed = 240,000 ÷ 800 = ¥300 per kg. Total ¥586 per kg: worse than ¥566, and it makes only half the hydrogen, so the buyer may go short. The 4-block plan stays the better choice.',
      lang: 'notes'
    }
  }
});
