/* Renewable Energy track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons' data. Japan facts at the level of structure, as of 2026.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rnw-storage': {
    quiz: [
      { q: 'A battery is rated 20 MW / 80 MWh. What is its duration?', o: ['0.25 hours', '4 hours', '20 hours', '100 hours'], a: 1,
        why: 'Duration = energy ÷ power = 80 ÷ 20 = 4 hours at full power.' },
      { q: 'It takes in 80 MWh with 88% round-trip efficiency. How much comes back out?', o: ['70.4 MWh', '80 MWh', '88 MWh', '90.9 MWh'], a: 0,
        why: '80 × 0.88 = 70.4 MWh. Losses happen in charging, storage and conversion.' },
      { q: 'Why does a battery owner “stack” revenues?', o: ['To pay less tax', 'Because the grid requires three contracts', 'Because wide arbitrage spreads happen only on some days, so other services make income steadier', 'To avoid degradation'], a: 2,
        why: 'Balancing services, capacity payments and avoided curtailment add income beyond energy trading.' },
      { q: 'Which is a real risk to a battery’s business case?', o: ['Batteries cannot charge from solar', 'Spreads shrink as more batteries join the market', 'Batteries raise the solar plant’s capacity factor', 'Batteries need fuel deliveries'], a: 1,
        why: 'More storage flattens the price curve. Degradation and fire safety are the other key risks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client wants to add a 2-hour battery to a solar park mainly to sell evening energy. Prices: ¥3/kWh at noon, ¥15/kWh at 19:00, round trip 85%. Is one daily cycle worth it per MWh charged? Then list two more revenue sources to check.',
      hint: 'Per MWh charged: cost at noon vs revenue for 0.85 MWh in the evening.',
      solution: 'Charge 1 MWh for ¥3,000; sell 0.85 MWh × ¥15,000 = ¥12,750; margin ≈ ¥9,750 per MWh charged, before degradation and fees. Only on days with that spread, so check how many such days there are. Also check balancing-service income and capacity payments, and the value of storing energy that would otherwise be curtailed.',
      lang: 'notes'
    }
  },
  'rnw-curtailment': {
    quiz: [
      { q: 'When is solar curtailment most likely?', o: ['Hot summer weekday afternoons', 'Cold winter evenings', 'Sunny days with low demand, such as spring and autumn holidays', 'Rainy days'], a: 2,
        why: 'Strong sun plus low demand means supply can exceed what the grid can use or send to other areas.' },
      { q: 'The plant could make 272 MWh; 52 MWh were curtailed. What share was lost?', o: ['5.2%', '19.1%', '23.5%', '52%'], a: 1,
        why: '52 ÷ 272 = 19.1% of that day’s potential.' },
      { q: 'In Japan’s priority order, what is reduced <b>before</b> solar and wind?', o: ['Nuclear, hydro and geothermal', 'Only rooftop solar', 'Nothing: solar is always cut first', 'Thermal output, with pumped hydro and other areas absorbing power, then biomass'], a: 3,
        why: 'Thermal turns down and pumped hydro charges first, then power goes to other areas, then biomass; solar and wind come after; long-term fixed sources like nuclear, hydro and geothermal come last.' },
      { q: 'What is a “non-firm” connection?', o: ['A connection that may be curtailed when lines are congested, in exchange for connecting sooner', 'A connection without a meter', 'A connection for batteries only', 'A temporary connection during construction'], a: 0,
        why: 'Instead of waiting for grid upgrades, the plant connects now and accepts curtailment when lines are full.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An investor wants to buy an operating solar plant in an area with frequent curtailment. List four questions you would ask before valuing it.',
      hint: 'Think history, contract terms, the future, and options to reduce the loss.',
      solution: '1) How many MWh were curtailed each year, by month, and is it rising? 2) What do the connection agreement and the revenue scheme say about curtailment and any compensation? 3) What new solar, demand and grid lines are planned in the area? 4) Could a battery or a buyer with midday demand absorb the curtailed energy, and at what cost?',
      lang: 'notes'
    }
  },
  'rnw-ppa-fit-fip': {
    quiz: [
      { q: 'When did Japan introduce FIP?', o: ['July 2012', 'April 2016', 'April 2022', 'It has not yet'], a: 2,
        why: 'FIT began in July 2012; FIP was added in April 2022.' },
      { q: 'Base price ¥10/kWh, reference price ¥7/kWh. What is the premium?', o: ['¥3/kWh', '¥7/kWh', '¥10/kWh', '¥17/kWh'], a: 0,
        why: 'Premium = base price − reference price = 10 − 7 = ¥3/kWh.' },
      { q: 'Under FIP, an evening slot sells at ¥9/kWh. With the ¥3 premium, what does the plant earn per kWh?', o: ['¥3', '¥9', '¥10', '¥12'], a: 3,
        why: '9 + 3 = ¥12, above the base price: FIP rewards producing when prices are high.' },
      { q: 'What is the key difference of a virtual PPA?', o: ['No contract is signed', 'It settles the price difference financially, while the power is sold in the market', 'It only lasts one year', 'Power is delivered by truck'], a: 1,
        why: 'A virtual PPA is a financial contract; certificates move to the buyer. A physical PPA delivers power through a retailer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The owner of a FIT solar plant asks whether to switch to FIP. List what changes for them and two things that would make switching attractive.',
      hint: 'Think price, timing, balancing and environmental value.',
      solution: 'Changes: income becomes market price + premium instead of a fixed price; timing matters; they take on forecasting and balancing (usually through an aggregator); they can sell the environmental value. Attractive if they can shift output with a battery to high-price hours, or if a buyer will pay well for the environmental value through a PPA.',
      lang: 'notes'
    }
  },
  'rnw-ai-anomaly': {
    quiz: [
      { q: 'Why compare inverters with their peers?', o: ['Peers share the same sky, so weather and sensor errors cancel out', 'It is required by FIT rules', 'Because inverters cannot be modelled', 'To set the sale price'], a: 0,
        why: 'A unit that falls behind neighbours under the same sunlight most likely has its own problem.' },
      { q: 'The median is 4.095 kWh/kWp and INV-05 made 3.62. About how far below is it?', o: ['−3.5%', '−5.0%', '−8.2%', '−11.6%'], a: 3,
        why: '3.62 ÷ 4.095 − 1 ≈ −11.6%, past the −5% limit.' },
      { q: 'INV-08 is only −3.5% today, but falling 0.5% a day. Which rule catches it first?', o: ['The −5% limit', 'A trend rule on the slope', 'The availability KPI', 'The LCOE'], a: 1,
        why: 'The slope reveals a slow loss (soiling, creeping damage) days before it crosses the fixed limit.' },
      { q: 'What should come first before trusting an anomaly alert?', o: ['A bigger ML model', 'More alerts per day', 'Data quality checks for frozen or missing sensor values', 'A new dashboard'], a: 2,
        why: 'Bad data produces false alerts or hides real ones. Check the data, then the model.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your anomaly system raised 120 alerts last month; technicians found real problems in only 15. Propose a plan to make alerts more useful.',
      hint: 'Look at precision, data quality, thresholds and feedback.',
      solution: '1) Review the 105 false alerts: how many came from frozen or missing data, curtailment or known outages? Filter those first. 2) Rank alerts by estimated lost MWh and send only those above a value threshold. 3) Attach a likely cause and a suggested check. 4) Record each technician’s finding as a label and use it to tune limits and train the model. Track precision monthly.',
      lang: 'notes'
    }
  }
});
