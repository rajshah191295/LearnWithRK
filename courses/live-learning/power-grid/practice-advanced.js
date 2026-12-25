/* Power Grid & Transmission track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'demand-response': {
    quiz: [
      { q: 'How often does a Japanese smart meter record usage?', o: ['Every 30 minutes', 'Once a month', 'Every second', 'Once a day'], a: 0,
        why: 'Smart meters in Japan record 30-minute values (48 a day), the same slot length used for planning and settlement.' },
      { q: 'Which route sends smart meter data to the customer\'s own energy management system?', o: ['A route', 'C route', 'B route', 'D route'], a: 2,
        why: 'The A route goes to the grid company, the B route to the customer\'s own EMS (for example a HEMS), the C route to third parties through the grid company.' },
      { q: 'Kawana Foods\' baseline was 820 kW and its actual use 600 kW in one slot. What was the cut?', o: ['600 kW', '1,420 kW', '200 kW', '220 kW'], a: 3,
        why: 'Cut = baseline − actual = 820 − 600 = 220 kW. The commitment (200 kW) is the promise, not the result.' },
      { q: 'What is the main risk of a baseline built only from "similar past days"?', o: ['It cannot be computed', 'Customers can inflate it by using more on those days', 'It always under-pays customers', 'It needs a 1-second meter'], a: 1,
        why: 'If past days set the baseline, using extra power then raises future payments. Good schemes add checks and adjustments.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An office building commits to cut 100 kW from 13:00 to 15:00. Its baseline is 400 kW in every slot and its actual use is 310, 300, 320 and 330 kW. Work out the cut per slot, the energy cut and whether it met the commitment.',
      hint: 'Subtract each actual from 400, then multiply each cut by 0.5 h.',
      solution: 'Cuts: 90, 100, 80, 70 kW → average 85 kW.\nEnergy cut: (90 + 100 + 80 + 70) × 0.5 = 170 kWh.\nDelivered 85% of the 100 kW commitment: short. Next time pre-cool the building before 13:00 and stagger the chillers.',
      lang: 'notes'
    }
  },
  'outages': {
    quiz: [
      { q: 'What does the N-1 rule require?', o: ['At most one outage per year', 'One spare line for every city', 'The grid stays within limits after losing any single element', 'Each line runs below 50%'], a: 2,
        why: 'N-1 is checked for every single contingency: any one line, transformer or unit can fail without overloading the rest.' },
      { q: 'Two lines rated 600 MW carry 450 MW each. Line A trips. What happens to line B?', o: ['It carries 900 MW, 150% of its rating', 'It carries 450 MW', 'It carries 600 MW exactly', 'It also trips at once from the lightning'], a: 0,
        why: 'All 900 MW moves to line B, which overloads, and its protection may trip it: a cascade.' },
      { q: 'After FLISR, how many of the 3,400 customers wait for the repair?', o: ['3,400', '2,100', '600', '700'], a: 3,
        why: 'Upstream sections (2,100) are fed again from the substation and the last section (600) from the next feeder; only the faulty section\'s 700 wait.' },
      { q: 'What is a black-start plant?', o: ['A plant that runs only at night', 'A plant that can start without power from the grid', 'A coal plant', 'A plant that has been shut down for good'], a: 1,
        why: 'After a full blackout, black-start units (often hydro) start on their own and energise the first parts of the grid.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A substation has two transformers rated 40 MVA each. Peak load is 60 MVA. Is it N-1 secure? Give two options to fix it and one quick operational measure for this summer.',
      hint: 'If one transformer fails, can the other carry the whole peak?',
      solution: 'Not secure: with one transformer out, 60 MVA on a 40 MVA unit is 150%.\nFixes: add a third transformer or larger units; move some feeders to a neighbouring substation.\nThis summer: prepare switching plans to shift load to neighbours, and agree demand response with large customers on that feeder.',
      lang: 'notes'
    }
  },
  'renewables-ai': {
    quiz: [
      { q: 'What is net load?', o: ['Demand plus solar', 'Demand minus variable renewables', 'The load on one line', 'The peak of the day'], a: 1,
        why: 'Net load is what controllable plants and storage must cover once solar and wind are subtracted.' },
      { q: 'In the lesson, why was solar curtailed at noon?', o: ['Net load (170 MW) fell below the 300 MW that must keep running', 'Solar panels overheat at noon', 'Demand was at its peak', 'The battery was full all day'], a: 0,
        why: 'Supply cannot exceed what the grid can absorb; with must-run plants at 300 MW, 380 MWh of solar had nowhere to go.' },
      { q: 'How much did the 100 MW / 400 MWh battery reduce curtailment?', o: ['From 380 to 0 MWh', 'From 380 to 280 MWh', 'From 380 to 35 MWh', 'It did not change it'], a: 2,
        why: 'Charging at up to 100 MW each hour soaked up 345 MWh, leaving 35 MWh in the hour when the surplus exceeded 100 MW.' },
      { q: 'Why can a forecast with a small average error still be costly?', o: ['Average error is always zero', 'Forecasts are not used for reserves', 'Solar has no errors', 'Rare large misses decide how much reserve must be held'], a: 3,
        why: 'Reserves are sized for the bad cases, so the worst misses (60 MW here) matter as much as the mean (34 MW).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An area operator asks whether a 50 MW / 200 MWh battery or a better solar forecast is the better first investment. Using the lesson, list what each one improves and one number you would ask for before deciding.',
      hint: 'Think about curtailment, the evening ramp and the reserve held for forecast errors.',
      solution: 'Battery: absorbs midday surplus (less curtailment), helps the evening ramp, can sell reserves. Ask: how many MWh are curtailed per year?\nForecast: shrinks the reserve held for errors and cuts last-minute costs every day. Ask: how much reserve is held today because of solar forecast error?\nOften the forecast is cheaper and comes first; the battery follows where curtailment is large.',
      lang: 'notes'
    }
  }
});
