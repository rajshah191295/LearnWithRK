/* Hydrogen & Decarbonisation track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Kinoe Chemicals, example factors and costs). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hgx-pathways': {
    quiz: [
      { q: 'Why does efficiency usually come first in a decarbonisation pathway?',
        o: ['It is the only lever regulators accept', 'It is often the cheapest and makes every later lever smaller', 'It removes CO2 from the air', 'It needs no investment at all'], a: 1,
        why: 'Using less energy is often cheap or even profitable, and it shrinks what you later have to electrify, buy as clean power or replace with hydrogen.' },
      { q: 'Kinoe Chemicals starts at 1,000 kt and its five levers cut 920 kt. What are its residual emissions?',
        o: ['920 kt', '0 kt', '80 kt', '1,920 kt'], a: 2,
        why: '1,000 − 920 = 80 kt remain. Removals of the same 80 kt bring the net to zero.' },
      { q: 'Why is hydrogen used for some heat instead of electricity?',
        o: ['Very high-temperature heat is hard to supply with electricity', 'Hydrogen is always cheaper than electricity', 'Electricity cannot be made from renewables', 'Hydrogen burning releases less water'], a: 0,
        why: 'Above about 400 °C, electric options get hard or costly, so a clean fuel such as hydrogen or ammonia replaces gas in furnaces and kilns.' },
      { q: 'What role do removals play in a credible net-zero plan?',
        o: ['They replace the need for any cuts', 'They are counted before the baseline', 'They only apply to Scope 3', 'They balance the residual emissions left after every practical lever'], a: 3,
        why: 'Removals are for what cannot be cut. A plan that leans on removals or offsets instead of cutting is not credible.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A plant manager wants to buy carbon credits for the whole 1,000 kt and call the site “net zero” this year. Write 3–4 sentences on why that is weak and what to propose instead.',
      hint: 'Think about the order of the levers and what removals are for.',
      solution: 'Credits do not change the plant’s own emissions, so the claim would not hold up with customers or regulators. Propose a pathway: efficiency first, then electrification with clean power, a fuel switch for high heat and capture where needed. Set a 2030 milestone (here −40%) and report against the same baseline each year. Keep removals for the small residual, about 80 kt in this example.',
      lang: 'notes'
    }
  },
  'hgx-colours': {
    quiz: [
      { q: 'Where does the CO2 linked to hydrogen mainly come from?',
        o: ['From burning hydrogen in a turbine', 'From how the hydrogen is produced', 'From storing it in tanks', 'From the water it makes'], a: 1,
        why: 'Hydrogen makes only water at the point of use. The CO2 comes from production, such as natural gas reforming or fossil-based power.' },
      { q: 'An electrolyser uses 52 kWh per kg on a grid at 0.45 kg CO2 per kWh. About how much CO2e per kg of hydrogen?',
        o: ['0.5 kg', '3 kg', '10 kg', '23.4 kg'], a: 3,
        why: '52 × 0.45 = 23.4 kg CO2e per kg: more than twice the grey example of 10 kg. Electrolysis is only clean on clean power.' },
      { q: 'Why is blue hydrogen not zero-carbon?',
        o: ['Capture never catches all the CO2, and methane leaks upstream', 'It uses electricity from the grid', 'Its colour is only a label', 'It releases CO2 when burned'], a: 0,
        why: 'Capture plants catch most CO2, not all, and methane leaked while producing and moving gas adds more.' },
      { q: 'What should a purchase contract use instead of a colour?',
        o: ['The name of the producing country', 'The price per kg', 'A measured carbon intensity, kg CO2e per kg, with a clear boundary', 'The type of electrolyser'], a: 2,
        why: 'A carbon-intensity number with a stated boundary and certificate can be checked against an agreed limit; a colour cannot.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A supplier offers “green hydrogen” from an electrolyser connected to the normal grid. Write the three questions you would ask before you sign.',
      hint: 'Where does the power come from, what is the number, and who checked it?',
      solution: '1. What is the carbon intensity in kg CO2e per kg, and over which boundary (for example well-to-gate)? 2. How is the power matched to renewable sources: a PPA, certificates, or hour-by-hour matching? On an average fossil-heavy grid it could be over 20 kg per kg. 3. Is there a certificate checked by an independent third party, and what happens if a batch misses the limit?',
      lang: 'notes'
    }
  },
  'hgx-value-chain': {
    quiz: [
      { q: 'Why is hydrogen usually converted into a carrier for long-distance transport?',
        o: ['Carriers burn hotter than hydrogen', 'Hydrogen gas is very light, so it takes a lot of space', 'Carriers remove the need for production', 'It is required to make it green'], a: 1,
        why: 'Hydrogen is the lightest gas. Liquid hydrogen, ammonia or MCH hold far more hydrogen per cubic metre for shipping.' },
      { q: 'In the lesson, steps cost ¥600 + ¥150 + ¥120 + ¥40 + ¥130 per kg. What is the delivered cost?',
        o: ['¥600', '¥910', '¥790', '¥1,040'], a: 3,
        why: '600 + 150 + 120 + 40 + 130 = ¥1,040 per kg delivered. Production is only part of the cost.' },
      { q: 'Local grey hydrogen costs ¥250 per kg. What is the price gap for the ¥1,040 delivered kg?',
        o: ['¥790', '¥1,290', '¥250', '¥530'], a: 0,
        why: '1,040 − 250 = ¥790 per kg. Offtake contracts, premium buyers and policy support have to close it.' },
      { q: 'A power plant can burn ammonia directly. Why does that help the cost?',
        o: ['Ammonia is free', 'It avoids carbon accounting', 'It skips the reconversion step', 'It removes the shipping cost'], a: 2,
        why: 'Skipping cracking saves ¥130 in the example: ¥910 instead of ¥1,040. The cheapest kg skips steps.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A board member asks why imported low-carbon hydrogen costs about four times local grey hydrogen. Explain in 3–4 sentences, using the lesson’s numbers.',
      hint: 'Walk through the steps of the chain and the price gap.',
      solution: 'Production is only ¥600 of the ¥1,040 per kg. Converting to a carrier, shipping, storing and reconverting add another ¥440. Local grey hydrogen is about ¥250, so the gap is ¥790 per kg. We can shrink it by skipping steps (using ammonia directly saves ¥130) and close the rest with a long offtake contract, customers who pay a premium and policy support.',
      lang: 'notes'
    }
  }
});
