/* Power Grid & Transmission track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'value-chain': {
    quiz: [
      { q: 'In the lesson\'s chain, at which stage does the voltage drop to 6.6 kV?', o: ['At the power plant\'s step-up transformer', 'On the high-voltage transmission lines', 'At the substations, before the local network', 'At the customer\'s socket'], a: 2,
        why: 'Substations step the voltage down in stages (154 kV, 66 kV) to 6.6 kV for local distribution lines; pole transformers then make 100/200 V.' },
      { q: 'Which part of the chain is a regulated monopoly?', o: ['Transmission and distribution', 'Generation', 'Retail', 'All three, as one company'], a: 0,
        why: 'Building two sets of wires would waste money, so one grid company runs them under regulated charges. Generation and retail are open to competition.' },
      { q: 'In the example bill (300 kWh, ¥9,300), what share goes to the grid company as the network charge?', o: ['About 13%', 'About 48%', 'About 10%', 'About 29%'], a: 3,
        why: '¥2,700 ÷ ¥9,300 ≈ 29%. Energy is the largest part (48%); retail costs and margin are 13% and the surcharge 10%.' },
      { q: 'A household switches to a cheaper retailer. What changes physically?', o: ['A new line is built to the house', 'Nothing: the same wires and grid company deliver the power', 'The voltage at the socket changes', 'The house is moved to another area\'s grid'], a: 1,
        why: 'Every retailer uses the same network. Switching changes who buys energy and bills you, not the wires.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend\'s monthly bill is 400 kWh for ¥12,400. Using the lesson\'s split (energy 48%, network 29%, retail 13%, surcharge 10%), estimate how many yen go to each party and the price per kWh.',
      hint: 'Multiply the total by each share, then divide the total by the kWh.',
      solution: 'Per kWh: ¥12,400 ÷ 400 = ¥31.\nEnergy ≈ ¥5,950 (48%) → generators\nNetwork ≈ ¥3,600 (29%) → grid company\nRetail ≈ ¥1,610 (13%) → retailer\nSurcharge ≈ ¥1,240 (10%) → renewables support\n(Rounded; shares from the lesson\'s example, not a real tariff.)',
      lang: 'notes'
    }
  },
  'high-voltage': {
    quiz: [
      { q: 'Sending 100 MW at 50 kV through 5 Ω, what is the current in the lesson\'s simple model?', o: ['200 A', '2,000 A', '1,000 A', '20,000 A'], a: 1,
        why: 'I = P ÷ V = 100,000,000 W ÷ 50,000 V = 2,000 A.' },
      { q: 'If the current halves, the resistive loss becomes…', o: ['a quarter', 'half', 'the same', 'double'], a: 0,
        why: 'Loss = I² × R, so halving I divides the loss by 2² = 4. That is why going from 50 kV to 100 kV cut the loss from 20 MW to 5 MW.' },
      { q: 'At 500 kV, how much of the 100 MW reaches the city?', o: ['80 MW', '95 MW', '99.8 MW', '100 MW exactly'], a: 2,
        why: 'Current is 200 A, loss = 200² × 5 = 0.2 MW, so 99.8 MW arrives. Some loss always remains.' },
      { q: 'Why don\'t grids run every line at the highest possible voltage?', o: ['High voltage increases current', 'Losses rise with voltage', 'Customers need high voltage anyway', 'Towers, clearances, insulation and transformers get more expensive'], a: 3,
        why: 'Higher voltage cuts current and losses, but equipment cost and space grow, and customers need low voltage, so grids step down in stages.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 50 MW wind farm sends its power over a line with R = 4 Ω. Compare the loss at 66 kV and at 154 kV with the lesson\'s simple model, and say which you would choose and why.',
      hint: 'I = P ÷ V, then loss = I² × R. Compare the two losses with the cost of a bigger transformer.',
      solution: '66 kV: I = 50,000,000 ÷ 66,000 ≈ 758 A → loss ≈ 758² × 4 ≈ 2.3 MW (4.6%).\n154 kV: I ≈ 325 A → loss ≈ 0.42 MW (0.8%).\n154 kV saves about 1.9 MW for as long as the wind blows. Over 20+ years that usually pays for the costlier transformer, unless the line is very short.',
      lang: 'notes'
    }
  },
  'load-curve': {
    quiz: [
      { q: 'A heater uses 2 kW for 3 hours. How much energy is that?', o: ['2 kWh', '6 kW', '6 kWh', '1.5 kWh'], a: 2,
        why: 'Energy = power × time = 2 kW × 3 h = 6 kWh. "6 kW" mixes up power and energy.' },
      { q: 'Midori City used 17,690 MWh in a day with a 960 MW peak. What is its load factor?', o: ['77%', '96%', '51%', '18%'], a: 0,
        why: 'Average = 17,690 ÷ 24 ≈ 737 MW; 737 ÷ 960 ≈ 77%.' },
      { q: 'What does the area under the load curve represent?', o: ['The peak demand', 'The energy used over the day', 'The number of power plants', 'The price of power'], a: 1,
        why: 'Each hour\'s MW × 1 hour is MWh; adding them up is the area, which is the day\'s energy.' },
      { q: 'Why is the capacity above 900 MW expensive per kWh?', o: ['It uses more fuel per kWh by law', 'It is always solar', 'Customers pay a higher tariff at night', 'It is built for the peak but used only about 3 hours a day'], a: 3,
        why: 'Fixed costs are spread over very few kWh when equipment runs only a few hours a day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small office uses 30 kW from 09:00 to 18:00 and 5 kW for the other hours. Work out its daily energy, peak and load factor, and suggest one way to raise the load factor.',
      hint: 'Energy = 30 kW × 9 h + 5 kW × 15 h. Load factor = average ÷ peak.',
      solution: 'Energy = 270 + 75 = 345 kWh. Peak = 30 kW. Average = 345 ÷ 24 ≈ 14.4 kW. Load factor ≈ 48%.\nTo raise it: move flexible loads (EV charging, water heating, batch jobs) to the night, or cut the peak (stagger air-conditioning start times).',
      lang: 'notes'
    }
  }
});
