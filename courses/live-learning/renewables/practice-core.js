/* Renewable Energy track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rnw-money': {
    quiz: [
      { q: 'Where does most of a solar park’s lifetime cost fall?', o: ['Fuel bought every year', 'Capex paid before the first kWh is sold', 'Opex in the last five years', 'Grid fees paid per kWh'], a: 1,
        why: 'Sun and wind are free, so the build cost (capex) dominates and is paid up front. Opex is small by comparison.' },
      { q: 'Hikari Solar Park sells 52,560 MWh a year at ¥14/kWh. What is its yearly revenue?', o: ['About ¥53M', 'About ¥140M', 'About ¥736M', 'About ¥7,360M'], a: 2,
        why: '52,560 MWh = 52,560,000 kWh; × ¥14 = ¥735.8M, about ¥736M. Remember 1 MWh = 1,000 kWh.' },
      { q: 'What is the “offtaker”?', o: ['The buyer of the plant’s power', 'The contractor that builds the plant', 'The bank that lends the money', 'The grid operator that curtails output'], a: 0,
        why: 'The offtaker buys the power: a utility, a retailer, a company under a PPA, or the market.' },
      { q: 'Cumulative cash turns positive in year 12. What does that tell you?', o: ['The plant is unprofitable', 'The project earns 12% a year', 'The plant must be rebuilt after 12 years', 'The build cost has been earned back: the payback point'], a: 3,
        why: 'Payback is when total net cash has covered the capex. It ignores the time value of money, so investors also look at returns and LCOE.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend says: “Our 40 MW solar park makes ¥736M revenue, so it must be very profitable.” In 3–4 lines, explain what else you need to know before agreeing.',
      hint: 'Think about what was paid before any revenue came in, what is paid each year, and how long the plant lasts.',
      solution: 'Revenue is not profit. I would ask: the capex (here about ¥6,400M) and how it was financed (interest), the yearly opex (about ¥160M), and the plant’s life. Net cash is about ¥576M a year, so payback takes about 12 years of a 20-year life. Only then can we judge profitability.',
      lang: 'notes'
    }
  },
  'rnw-solar': {
    quiz: [
      { q: 'What does the inverter do?', o: ['Stores energy for the evening', 'Turns light into DC power', 'Converts DC from the panels into grid AC', 'Raises the voltage to transmission level'], a: 2,
        why: 'Modules make DC; the inverter makes AC and keeps the modules at their best operating point. The transformer raises the voltage.' },
      { q: 'A plant has 50 MWp of modules and 40 MW of inverters. What is the DC/AC ratio?', o: ['0.8', '1.25', '10', '90'], a: 1,
        why: '50 ÷ 40 = 1.25: more panel capacity than inverter capacity, a common design choice.' },
      { q: 'On the clear day in the lesson, 11 of 339 MWh were clipped. Why is that acceptable?', o: ['The extra panels add more energy in the mornings, evenings and cloudy hours than clipping loses', 'Clipped energy is stored in the inverter for later', 'The grid pays for clipped energy anyway', 'Clipping only happens at night'], a: 0,
        why: 'Clipping costs about 3.2% on the best days, but oversizing raises output at all other times, and panels are cheaper than inverters and grid capacity.' },
      { q: 'Which of these does <b>not</b> lower a solar plant’s output?', o: ['High panel temperature', 'Dust on the modules', 'A cold, clear, sunny day', 'Shade from a new building'], a: 2,
        why: 'Cold and sunny is ideal: panels are more efficient when cool. Heat, soiling and shade all reduce output.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client asks why their new plant has “only” 40 MW of inverters for 50 MWp of panels, and whether this wastes energy. Write a short answer (3–4 lines).',
      hint: 'Compare how often output is above 40 MW with how often the extra panels help.',
      solution: 'It is deliberate. Output only goes above 40 MW for a few hours on the clearest days, and that small part is clipped (about 3% on a clear day in our example, less over a year). The rest of the time, the extra panels raise output, especially mornings, evenings and cloudy days. Inverters and grid capacity cost more than panels, so this lowers the cost per MWh.',
      lang: 'notes'
    }
  },
  'rnw-wind': {
    quiz: [
      { q: 'Wind speed doubles from 5 to 10 m/s. How much more power is in the wind?', o: ['2 times', '4 times', '6 times', '8 times'], a: 3,
        why: 'Power in the wind grows with speed cubed: 2³ = 8.' },
      { q: 'What happens below the cut-in speed (3 m/s in the lesson)?', o: ['The turbine makes no power', 'The turbine makes full power', 'The turbine stops for safety', 'The blades pitch to spill wind'], a: 0,
        why: 'There is too little energy to turn the generator usefully. Stopping for safety happens above cut-out.' },
      { q: 'Why does output stay flat at 4 MW between 12 and 25 m/s?', o: ['The wind stops changing', 'The blades pitch to spill extra wind above rated speed', 'The grid limits all turbines to 4 MW', 'The cube law stops working'], a: 1,
        why: 'Above rated speed, pitch control keeps output at the generator’s rating and protects the machine.' },
      { q: 'What is the Betz limit?', o: ['The highest safe wind speed', 'The legal height limit for turbines', 'The most (59.3%) of wind energy any rotor can capture', 'The share of time a turbine is available'], a: 2,
        why: 'Betz showed no rotor can take more than 59.3% of the energy in the wind; real turbines reach roughly 45–50% at best.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two sites have the same average wind speed, 7 m/s. At site A the wind is steady; at site B it swings between calm and strong gusts. Which would you expect to give more energy, and what data would you ask for?',
      hint: 'Think about the shape of the power curve: what happens below cut-in, and the cube law below rated speed.',
      solution: 'The average alone cannot tell. Site B loses energy in calm spells below cut-in and is capped at rated speed in gusts, but gains from the cube law in between. I would ask for at least a year of wind measurements at hub height (the speed distribution, not just the average), then multiply the hours at each speed by the turbine’s power curve.',
      lang: 'notes'
    }
  },
  'rnw-capacity-factor': {
    quiz: [
      { q: 'A 40 MW plant runs at full power for 3 hours. How much energy is that?', o: ['13.3 MWh', '43 MWh', '120 MW', '120 MWh'], a: 3,
        why: 'Energy = power × time: 40 MW × 3 h = 120 MWh. MW is a rate; MWh is an amount.' },
      { q: 'Hikari Solar Park (40 MW) makes 52,560 MWh a year. What is its capacity factor?', o: ['15%', '25%', '40%', '52%'], a: 0,
        why: 'Most possible = 40 × 8,760 = 350,400 MWh. 52,560 ÷ 350,400 = 15%.' },
      { q: 'Why can a 30 MW wind farm make more energy than a 40 MW solar park?', o: ['Wind power is sold at a higher price', 'Its capacity factor is higher, because wind can blow day and night', 'Wind turbines never need maintenance', 'MW for wind are measured differently'], a: 1,
        why: '30 × 8,760 × 25% = 65,700 MWh beats 40 × 8,760 × 15% = 52,560 MWh.' },
      { q: 'Which is <b>not</b> a reason a capacity factor is below 100%?', o: ['Night time for solar', 'Calm days for wind', 'Curtailment by the grid operator', 'The plant’s nameplate MW'], a: 3,
        why: 'Nameplate MW is the denominator, not a loss. Night, calm, maintenance and curtailment reduce actual output.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A news headline says “New 100 MW solar park will power 100,000 homes.” Using the lesson, check whether the claim makes sense. Assume an example household uses 4 MWh a year and the solar capacity factor is 15%.',
      hint: 'Turn MW into MWh a year first, then divide by one household’s use.',
      solution: '100 MW × 8,760 h × 15% = 131,400 MWh a year. 131,400 ÷ 4 MWh ≈ 32,850 homes on a yearly-energy basis. So “100,000 homes” only works with a much higher capacity factor or much smaller households. It also ignores that solar makes nothing at night, so the homes still need other power then.',
      lang: 'notes'
    }
  }
});
