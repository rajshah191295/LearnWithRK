/* Oil & Gas track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons (Kaze refinery, compressor K-101, Sakura Oil). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'og-process-safety': {
    quiz: [
      { q: 'In a bow-tie diagram, what sits in the centre?',
        o: ['The consequences', 'The top event, such as a loss of containment', 'The list of threats', 'The safety budget'], a: 1,
        why: 'The top event is the moment control is lost. Threats and preventive barriers are on the left; consequences and mitigating barriers on the right.' },
      { q: 'Which of these is a mitigating barrier, not a preventive one?',
        o: ['Inspecting pipe walls for corrosion', 'A permit-to-work check', 'A pressure relief valve', 'Gas detectors that trigger an emergency shutdown'], a: 3,
        why: 'Gas detection and shutdown act after gas has escaped, to limit the harm. The others try to stop the leak happening.' },
      { q: 'A site has 3 recordable injuries in 2,000,000 hours worked. What is its TRIR?',
        o: ['0.3', '3.0', '1.5', '0.15'], a: 0,
        why: 'TRIR = 3 × 200,000 ÷ 2,000,000 = 0.3.' },
      { q: 'TRIR is very low, but 4 of 30 safety-critical barrier tests are overdue. What is the best reading?',
        o: ['The site is safe: injuries are low', 'Overdue tests do not matter if nothing has happened', 'Personal safety looks good, but process safety barriers are weakening', 'TRIR should be recalculated'], a: 2,
        why: 'Injury rates look back at frequent small events. Overdue barrier tests are a leading sign that the rare, severe accident is getting more likely.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> To save money, a maintenance supervisor wants to test relief valves every 4 years instead of every 2. Write 3–4 sentences on how this should be handled.',
      hint: 'Which process exists exactly for changes like this, and what would it look at?',
      solution: 'This is a change to a safety-critical barrier, so it must go through management of change before anything is done. The review should look at the valves\' test history, the service they are in and what the bow-tie says depends on them. If the data shows they rarely fail, a longer interval may be fine for some valves, but it must be approved, recorded and monitored. Simply stretching the interval without review is how barriers quietly decay.',
      lang: 'notes'
    }
  },
  'og-predictive': {
    quiz: [
      { q: 'The model alerts on day 7 and the fixed alarm fires on day 13. How much lead time does the model give?',
        o: ['13 days', '7 days', '20 days', '6 days'], a: 3,
        why: '13 − 7 = 6 days: enough to order parts and plan a short stop.' },
      { q: 'A model raised 20 alerts; 14 were real faults. What is its precision?',
        o: ['70%', '14%', '88%', '30%'], a: 0,
        why: 'Precision = true alerts ÷ all alerts = 14 ÷ 20 = 70%.' },
      { q: 'An unplanned trip loses 2 days of 12,000 boe/day; a planned repair loses half a day. At $70 a barrel, how much does one early warning save?',
        o: ['$420,000', '$1,680,000', '$1,260,000', '$840,000'], a: 2,
        why: 'Trip: 12,000 × 2 × 70 = $1,680,000. Planned: 12,000 × 0.5 × 70 = $420,000. Saving: $1,260,000.' },
      { q: 'Why can a predictive model fail to save any money even if it is accurate?',
        o: ['Because sensors are too precise', 'Because nobody turns its alerts into planned work in time', 'Because compressors never fail', 'Because the historian deletes old data'], a: 1,
        why: 'Value appears only when an alert leads to a decision: an engineer checks it, a work order books parts and the repair fits a planned stop.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> After six months, engineers say they ignore the model because "it cries wolf". Precision is 40%. Write 3–4 sentences on what you would do.',
      hint: 'Think about the threshold, the explanation given with each alert, and the feedback loop.',
      solution: 'First I would look at the false alerts with the engineers to see what triggered them, such as start-ups or sensor faults the model should ignore. Then I would raise the alert threshold or add rules to filter known cases, accepting slightly lower recall for much higher precision. Each alert should show which signals moved, so engineers can judge it quickly. Finally, every alert outcome should be recorded and fed back to retrain the model.',
      lang: 'notes'
    }
  },
  'og-emissions': {
    quiz: [
      { q: 'Emissions from customers burning gasoline sold by an oil company fall under which scope?',
        o: ['Scope 1', 'Scope 2', 'Scope 3', 'None: they are the customer\'s problem only'], a: 2,
        why: 'Use of sold products is part of scope 3, and for oil and gas companies it is by far the largest share.' },
      { q: 'Scope 1 is 6 Mt, scope 2 is 1 Mt and production is 120 million boe. What is the carbon intensity?',
        o: ['About 58 kg CO2e per boe', 'About 830 kg CO2e per boe', 'About 5.8 kg CO2e per boe', 'About 50 kg CO2e per boe'], a: 0,
        why: '7,000,000,000 kg ÷ 120,000,000 boe ≈ 58 kg CO2e per boe.' },
      { q: 'With a carbon price of $50 a tonne, which option does NOT pay for itself?',
        o: ['Fixing leaks at −$10/t', 'Electrifying compressors at $40/t', 'Both of these', 'Carbon capture at $90/t'], a: 3,
        why: 'Options cheaper than the carbon price pay. Carbon capture at $90/t costs more than $50, so it needs a higher price or support.' },
      { q: 'Why is methane often the first target for oil and gas companies?',
        o: ['It is the largest part of scope 3', 'It traps far more heat than CO2 in the short term, and many leaks are cheap to fix', 'It is not counted in any rules', 'It can only be reduced with carbon capture'], a: 1,
        why: 'Methane has a strong short-term warming effect, and fixing leaks often pays because the saved gas can be sold.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura Oil\'s board asks for a first-year emissions plan with a limited budget. Using the abatement options, write 3–4 sentences.',
      hint: 'Start with what pays, then what the carbon price covers, and say what you will measure.',
      solution: 'Start with a leak detection and repair programme: it saves about 0.8 Mt a year and pays for itself through gas that can be sold. Next, plan compressor electrification (1.2 Mt at $40/t), which pays at a $50 carbon price. Carbon capture at $90/t should be studied, not funded yet, unless support or a higher price appears. Track scope 1 and 2 and methane with measured data, and report intensity per boe each year.',
      lang: 'notes'
    }
  }
});
