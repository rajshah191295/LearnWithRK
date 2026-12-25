/* Renewable Energy track: "Check yourself" quizzes and "What would you do?" tasks for the Real world cases.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rnw-case-pr': {
    quiz: [
      { q: 'Energy fell from 57,400 to 52,136 MWh. Irradiation fell 2%. What part was the weather?', o: ['−5,264 MWh', '−4,116 MWh', '−1,148 MWh', '0 MWh'], a: 2,
        why: 'Weather effect = (1,372 − 1,400) × 50 × 0.82 = −1,148 MWh. The other −4,116 MWh is the plant.' },
      { q: 'PR fell from 82% to 76%. How many PR points must the causes explain?', o: ['6', '7.3', '8.2', '76'], a: 0,
        why: '82 − 76 = 6 points: soiling 2.5 + inverter downtime 2.0 + string faults 1.5.' },
      { q: 'Soiling costs 1,715 MWh a year at ¥32/kWh. What is that worth?', o: ['About ¥5.5M', 'About ¥17M', 'About ¥549M', 'About ¥54.9M'], a: 3,
        why: '1,715,000 kWh × ¥32 = ¥54.88M, about ¥54.9M a year.' },
      { q: 'Why was cleaning ranked first?', o: ['It is the cheapest fix', 'It recovers the most yen per yen spent (4.6×)', 'The board asked for it', 'It fixes the inverters'], a: 1,
        why: 'Cleaning recovers ¥54.9M for ¥12M (4.6×), ahead of the string repair (4.1×) and the inverter plan (2.2×).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the one-slide summary for Aozora Energy’s board: the finding, the cause split and the recommendation, in 5 bullet points or fewer.',
      hint: 'Lead with the answer: weather or plant? Then numbers, then the plan.',
      solution: '• Revenue fell 9.2%; most of it is the plant, not the weather. • Weather: −1,148 MWh (2% less sun). Plant: −4,116 MWh (PR 82% → 76%). • Causes: soiling 2.5 pts, inverter downtime 2.0, string faults 1.5 ≈ ¥131.7M a year. • 90-day plan: cleaning (4.6× return), string repair (4.1×), inverter spares + faster SLA (2.2×). • We will report weather-corrected PR monthly.',
      lang: 'notes'
    }
  },
  'rnw-case-fip': {
    quiz: [
      { q: 'The project makes 39,420 MWh and loses 2,400 to curtailment. At ¥8 + ¥3 premium, what is revenue?', o: ['About ¥315M', 'About ¥407M', 'About ¥434M', 'About ¥118M'], a: 1,
        why: '37,020 MWh × ¥11/kWh = ¥407.2M. (Simplified: a fixed example premium per kWh.)' },
      { q: 'Why is solar’s capture price (¥8) below the average market price?', o: ['Solar is paid in a different currency', 'FIP lowers the price by law', 'All solar produces at the same hours, pushing midday prices down', 'The premium is subtracted from it'], a: 2,
        why: 'Price cannibalisation: the more solar, the lower the prices in solar hours.' },
      { q: 'Battery capex ¥2,200M, revenue ¥241.8M a year. Payback?', o: ['About 9.1 years', 'About 5 years', 'About 12.1 years', 'About 24 years'], a: 0,
        why: '2,200 ÷ 241.8 ≈ 9.1 years. If balancing income halves, it stretches to about 12.1 years.' },
      { q: 'What is the biggest weakness of this battery case?', o: ['Arbitrage is too large', 'The battery is too small to charge', 'Curtailment will disappear tomorrow', 'About three quarters of revenue depends on balancing and capacity markets, whose rules and prices can change'], a: 3,
        why: '¥180M of ¥241.8M comes from balancing and capacity. Firm contracts or a downside test are needed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The investment committee asks for one more sensitivity on the battery. Pick the input you think matters most after balancing income, compute the new payback, and say what you would do about it.',
      hint: 'Try capacity payments, or a lower shifting spread. Use payback = capex ÷ yearly revenue.',
      solution: 'Example: capacity payments fall to zero. Revenue 241.8 − 60 = ¥181.8M; payback 2,200 ÷ 181.8 ≈ 12.1 years, near the end of the battery’s life once degradation is included. I would seek a long-term capacity contract or an aggregator agreement with a floor price before committing.',
      lang: 'notes'
    }
  },
  'rnw-case-ppa': {
    quiz: [
      { q: 'The factory uses 60,000 MWh. Rooftop makes 2,190 MWh and the PPA farm 28,032 MWh. What share is renewable?', o: ['3.7%', '46.7%', '50.4%', '60%'], a: 2,
        why: '(2,190 + 28,032) ÷ 60,000 = 30,222 ÷ 60,000 = 50.4%.' },
      { q: 'In a physical PPA, who usually delivers the power to the factory?', o: ['A retailer', 'The factory’s own generator', 'The bank', 'Nobody: no power moves'], a: 0,
        why: 'Power flows over the grid and a retailer supplies it with its green value.' },
      { q: 'PPA ¥14/kWh, grid price falls to ¥12/kWh, PPA volume 28,032 MWh. What happens?', o: ['The factory saves ¥56M', 'Nothing changes', 'The factory saves ¥224M', 'The PPA costs about ¥56M more that year'], a: 3,
        why: '(14 − 12) × 28,032,000 kWh = ¥56M extra. A PPA is a hedge: it gives up gains when prices fall.' },
      { q: 'Which risk comes from solar’s output shape?', o: ['The farm makes most power at midday while the factory runs 24 hours', 'The certificate is worth less at night', 'Solar farms cannot sign PPAs', 'The retailer will raise the PPA price'], a: 0,
        why: 'Annual MWh may match the goal while hourly coverage does not; the rest still comes from the grid.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede’s CFO asks: “Will this PPA definitely save us money?” Write a 3–4 line answer.',
      hint: 'Use today’s saving and both price scenarios.',
      solution: 'Not definitely. At today’s grid price of ¥18/kWh it saves about ¥112M a year; if grid prices rise to ¥22 it saves about ¥224M, but if they fall to ¥12 it costs about ¥56M more. What it does guarantee is a fixed price for 20 years and 50% renewable power from new capacity: it is a hedge plus a decarbonisation tool.',
      lang: 'notes'
    }
  }
});
