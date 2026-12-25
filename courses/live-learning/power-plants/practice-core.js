/* Power Generation & Power Plants track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (core.js). All companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pp-value-chain': {
    quiz: [
      { q: 'A 500 MW unit runs at full output for 10 hours. How much energy does it make?', o: ['500 MWh', '50 MWh', '5,000 MWh', '5,000 MW'], a: 2,
        why: 'Energy = power × time: 500 MW × 10 h = 5,000 MWh. MW is a rate; MWh is an amount.' },
      { q: 'In a merit-order market, which unit usually sets the price in a given hour?', o: ['The last (most expensive) unit needed to meet demand', 'The cheapest unit running', 'The largest unit in the region', 'The unit with the newest equipment'], a: 0,
        why: 'Units are used from the cheapest running cost upward; the last one needed is the marginal unit, and its cost sets the price paid to all.' },
      { q: 'The price is ¥9/kWh and coal runs at ¥6/kWh. What does a 1,500 MW coal fleet earn above its running cost in one hour?', o: ['¥4.5 million', '¥13.5 million', '¥9 million', '¥450,000'], a: 0,
        why: '(¥9 − ¥6) = ¥3/kWh × 1,500 MW × 1,000 kWh/MWh = ¥4.5 million an hour.' },
      { q: 'A peaker runs only 300 hours a year. Which income stream matters most to keep it open?', o: ['Energy sales in off-peak hours', 'Capacity payments for being available at the peak', 'Selling its spare land', 'Retail electricity bills'], a: 1,
        why: 'A peaker makes little energy, so it depends on being paid for being available when the system is tight, plus high peak prices.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Demand rises from 5,000 MW to 6,000 MW in the lesson\'s merit order. Which unit now sets the price, and how much more does the LNG CCGT fleet (cost ¥9/kWh, 2,000 MW) earn per hour than before?',
      hint: 'Add up the MW in merit order until you pass 6,000. Before, LNG set the price, so it earned nothing above its cost.',
      solution: 'Cumulative MW: 1,200 → 2,200 → 3,700 → 5,700 → 6,500. At 6,000 MW the oil peaker (¥20/kWh) is the marginal unit and sets the price.\nBefore: LNG set the price at ¥9, so its margin was ¥0.\nNow: (¥20 − ¥9) × 2,000 MW × 1,000 = ¥22 million an hour.\nLesson: the cheaper units earn most when an expensive unit is needed.',
      lang: 'notes'
    }
  },
  'pp-thermal': {
    quiz: [
      { q: 'In a steam plant, where does the largest part of the fuel energy usually go?', o: ['Out as electricity', 'Up the stack', 'Into the cooling water at the condenser', 'Into the feed pump'], a: 2,
        why: 'Turning heat into work always rejects heat at the cold end. In the example, about 50 of 100 units leave in the cooling water and about 40 become electricity.' },
      { q: 'What makes a combined-cycle (CCGT) plant more efficient than a gas turbine alone?', o: ['It burns a cleaner gas', 'It runs at a higher voltage', 'It has no condenser', 'It uses the hot exhaust to make steam for a second turbine'], a: 3,
        why: 'The gas turbine\'s exhaust is still very hot; a heat-recovery boiler turns it into steam for a steam turbine, so one fuel drives two turbines.' },
      { q: 'A unit is 40% efficient. What is its heat rate?', o: ['9,000 kJ/kWh', '1,440 kJ/kWh', '4,000 kJ/kWh', '6,000 kJ/kWh'], a: 0,
        why: 'Heat rate = 3,600 ÷ efficiency = 3,600 ÷ 0.40 = 9,000 kJ of fuel per kWh.' },
      { q: 'What does the feed pump do in the water–steam loop?', o: ['Cools the steam', 'Sends condensed water back to the boiler', 'Spins the generator', 'Removes ash from the boiler'], a: 1,
        why: 'The condenser turns steam back into water; the feed pump pushes that water back into the boiler at high pressure, closing the loop.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A utility will replace an old 38% steam unit with a 60% combined-cycle unit making the same 2,000,000 MWh a year. Roughly how much less fuel energy (in GJ) will it burn each year?',
      hint: 'Fuel = energy out ÷ efficiency. 1 MWh = 3.6 GJ.',
      solution: 'Energy out: 2,000,000 MWh × 3.6 = 7,200,000 GJ.\nOld unit: 7,200,000 ÷ 0.38 ≈ 18,947,000 GJ of fuel.\nNew unit: 7,200,000 ÷ 0.60 = 12,000,000 GJ.\nSaving ≈ 6,950,000 GJ a year, about 37% less fuel, and CO₂ falls even more because gas emits less than coal or oil per GJ.',
      lang: 'notes'
    }
  },
  'pp-nuclear-hydro': {
    quiz: [
      { q: 'What do control rods do in a reactor?', o: ['Carry steam to the turbine', 'Cool the fuel after shutdown', 'Absorb neutrons to slow or stop the chain reaction', 'Hold the fuel pellets together'], a: 2,
        why: 'Control rods soak up neutrons. Inserting them slows the reaction; full insertion (a scram) stops it.' },
      { q: 'Why must a reactor keep cooling after it is shut down?', o: ['Decay heat keeps coming from the fuel', 'The turbine keeps spinning', 'To keep the grid frequency stable', 'Control rods give off heat'], a: 0,
        why: 'Radioactive decay in used fuel keeps releasing heat for a long time after fission stops; losing cooling can damage the fuel.' },
      { q: 'A dam has 80 m³/s of flow, 250 m of head and 90% efficiency. About how much power?', o: ['18 MW', '1,766 MW', '72 MW', '177 MW'], a: 3,
        why: '1,000 × 9.81 × 80 × 250 × 0.9 ≈ 176,600,000 W ≈ 177 MW.' },
      { q: 'A pumped-storage plant uses 1,000 MWh to pump and returns 750 MWh. Why build it?', o: ['It produces extra energy', 'It moves energy from cheap hours to peak hours and helps balance the grid', 'It needs no water', 'It replaces transmission lines'], a: 1,
        why: 'It loses about a quarter of the energy, but buys cheap or surplus power and gives it back when it is worth most, and it responds fast.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small hydro site has a head of 40 m and a flow of 15 m³/s. Estimate its power at 85% efficiency, and say whether it could run at that level all year.',
      hint: 'P = 1,000 × 9.81 × Q × H × η, in watts. Then think about rain and seasons.',
      solution: 'P = 1,000 × 9.81 × 15 × 40 × 0.85 ≈ 5,000,000 W ≈ 5.0 MW.\nNot all year: flow changes with rain, snowmelt and dry seasons, so the yearly energy depends on the flow record, not just the peak flow.',
      lang: 'notes'
    }
  }
});
