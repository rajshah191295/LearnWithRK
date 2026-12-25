/* Environment & ESG Reporting track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. Emission factors are rounded, illustrative values.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'esg-ghg-scopes': {
    quiz: [
      { q: 'Diesel burned in Hoshizora’s own delivery trucks is in which scope?', o: ['Scope 2', 'Scope 3, transport', 'Scope 1', 'Not counted'], a: 2,
        why: 'Fuel burned in vehicles the company owns or controls is a direct emission: Scope 1. Contract hauliers would be Scope 3.' },
      { q: 'Why does Hoshizora show 18,000 t and 13,500 t for Scope 2?', o: ['Location-based uses the grid average; market-based uses its own power contracts', 'One is last year and one is this year', 'One includes Scope 1', 'One is an estimate, the other is audited'], a: 0,
        why: 'The GHG Protocol asks for both. The market-based number is lower because part of its electricity is renewable.' },
      { q: 'Scope 3 is 136,000 t of a 160,000 t total. What share is that?', o: ['58%', '15%', '72%', '85%'], a: 3,
        why: '136,000 ÷ 160,000 = 0.85 = 85%. Most of the footprint sits outside the company’s own gate.' },
      { q: 'How many Scope 3 categories does the GHG Protocol define?', o: ['3', '15', '8', '42'], a: 1,
        why: '15 categories: 8 upstream (e.g. purchased goods, transport) and 7 downstream (e.g. use and end of life of products sold).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these for a coffee chain into Scope 1, 2 or 3: gas for the roasting ovens, electricity in the cafés, coffee beans bought, staff commuting, company-owned delivery vans, disposal of used cups by customers.',
      hint: 'Own fuel = 1, bought energy = 2, everything else in the value chain = 3.',
      solution: 'Scope 1: roasting gas, company-owned vans.\nScope 2: café electricity.\nScope 3: coffee beans (purchased goods), staff commuting, used cups (end of life of sold products).\nExpect the beans to be the biggest line.',
      lang: 'notes'
    }
  },
  'esg-carbon-calc': {
    quiz: [
      { q: 'Plant 3 burned 1,200,000 m³ of gas at 2.2 kg CO2e per m³. How many tonnes is that?', o: ['2,640 t', '264 t', '26,400 t', '2,640,000 t'], a: 0,
        why: '1,200,000 × 2.2 = 2,640,000 kg; ÷ 1,000 = 2,640 t.' },
      { q: 'Which is the best evidence for activity data on diesel?', o: ['A guess from last year', 'An industry average', 'Fuel-card statements', 'The truck catalogue'], a: 2,
        why: 'Activity data should come from records an assurer can check, like fuel-card statements, invoices and meters.' },
      { q: 'Someone types 20,000 MWh into a kWh field. Electricity shows 9 t instead of 9,000 t. What control catches it?', o: ['A longer report', 'A higher emission factor', 'Asking the rating firm', 'A range check against previous months and last year'], a: 3,
        why: 'A 1,000× drop is far outside the usual range for that site, so a range or trend check flags it for the data owner.' },
      { q: 'Plant 3 emitted 12,420 t and made 54,000 t of snacks. What is its intensity?', o: ['4.35 t per t', '0.23 t per t', '2.3 t per t', '0.023 t per t'], a: 1,
        why: '12,420 ÷ 54,000 = 0.23 t CO2e per tonne of product.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A warehouse used 500,000 kWh of electricity (factor 0.45 kg/kWh) and 20,000 L of diesel for forklifts (factor 2.6 kg/L). Calculate emissions in tonnes, and say which scope each belongs to.',
      hint: 'Activity × factor gives kg; divide by 1,000 for tonnes.',
      solution: 'Electricity: 500,000 × 0.45 = 225,000 kg = 225 t (Scope 2).\nDiesel: 20,000 × 2.6 = 52,000 kg = 52 t (Scope 1, own forklifts).\nTotal: 277 t. Record the factor source and version next to each line.',
      lang: 'notes'
    }
  },
  'esg-data-platform': {
    quiz: [
      { q: 'This month 24 of 1,200 values were missing. What share is complete?', o: ['98%', '76%', '2%', '99.8%'], a: 0,
        why: '1,200 − 24 = 1,176 complete; 1,176 ÷ 1,200 = 98%.' },
      { q: 'What is a period lock for?', o: ['To stop the platform at night', 'To hide data from investors', 'To stop data changing after sign-off without a logged reopening', 'To speed up calculations'], a: 2,
        why: 'Once a period is signed off, numbers must not move silently. A lock plus a logged reopening keeps it auditable.' },
      { q: 'Why keep emission factors in a versioned library?', o: ['Factors never change', 'So you can see which results move when a factor changes, and explain it', 'Because the law requires one vendor', 'To make the report longer'], a: 1,
        why: 'Versioned factors let you reproduce old results and explain year-on-year changes caused by new factors.' },
      { q: 'A new customer questionnaire arrives. In a good architecture, what is the work?', o: ['A new data collection from every plant', 'A new spreadsheet for this customer', 'Buying a second platform', 'A new mapping from the existing metric list'], a: 3,
        why: 'With one metric list and a mapping table, a new framework or questionnaire is mostly a mapping exercise.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora collects plant energy data by email in spreadsheets. List five controls you would add before the first assurance, and which system or step each lives in.',
      hint: 'Think about owners, templates, checks at load time, logs and sign-off.',
      solution: '1. Named owner and deputy per site and metric (governance).\n2. One fixed upload template per source with units fixed (ingest).\n3. Load checks: completeness per site × month, ranges, units (ingest).\n4. Audit trail of every change with who and when (platform).\n5. Approval by owner, then period lock after sign-off (workflow).',
      lang: 'notes'
    }
  },
  'esg-kpi-targets': {
    quiz: [
      { q: 'Base year 30,000 t, target −42% by FY2030. What is the target?', o: ['12,600 t', '17,400 t', '18,000 t', '28,740 t'], a: 1,
        why: '30,000 × (1 − 0.42) = 17,400 t. The cut itself is 12,600 t.' },
      { q: 'The straight-line path falls 1,575 t a year from 30,000 t in FY2022. Where should FY2025 be?', o: ['25,275 t', '28,425 t', '24,000 t', '26,850 t'], a: 0,
        why: 'Three years after the base: 30,000 − 3 × 1,575 = 25,275 t. Actual was 24,000 t, ahead of the path.' },
      { q: 'Intensity fell from 0.60 to 0.40 t per tonne made. Can absolute emissions still rise?', o: ['No, never', 'Only for Scope 3', 'Only if the factor changes', 'Yes, if production grows fast enough'], a: 3,
        why: 'Intensity is emissions ÷ output. If output grows faster than intensity falls, total tonnes go up. Report both.' },
      { q: '3 lost-time injuries in 2,400,000 hours. What is the LTIFR per million hours?', o: ['0.8', '12.5', '1.25', '7.2'], a: 2,
        why: '3 × 1,000,000 ÷ 2,400,000 = 1.25.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A company emitted 50,000 t in its base year FY2023 and sets −30% by FY2030. In FY2026 it emits 45,000 t. Is it on track? Show the path and the gap.',
      hint: 'Target = base × 0.7. Yearly step = (base − target) ÷ 7 years. Path for FY2026 = base − 3 steps.',
      solution: 'Target: 50,000 × 0.7 = 35,000 t. Step: 15,000 ÷ 7 ≈ 2,143 t a year.\nPath FY2026: 50,000 − 3 × 2,143 ≈ 43,571 t.\nActual 45,000 t is about 1,429 t above the path: behind. Explain why and show the actions to catch up.',
      lang: 'notes'
    }
  }
});
