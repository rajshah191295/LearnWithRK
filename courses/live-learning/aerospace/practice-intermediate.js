/* Aerospace & Defence Basics track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aero-digital-thread': {
    quiz: [
      { q: 'What does the mBOM add that the eBOM usually does not show?', o: ['The 3D model', 'Kits, consumables and the order of work by station', 'The selling price', 'The customer\'s name'], a: 1,
        why: 'The mBOM is arranged for building: by station and order of work, with items like fastener kits and sealant.' },
      { q: 'A change applies from MSN 105 and MSN 101–110 are in work. How many retrofits are needed?', o: ['4', '5', '6', '10'], a: 0,
        why: 'MSN 101, 102, 103 and 104 were built before the change: 105 − 101 = 4 retrofits.' },
      { q: 'Which system shows mechanics their work steps and records their stamps on the shop floor?', o: ['PLM', 'CRM', 'MES', 'Payroll'], a: 2,
        why: 'The manufacturing execution system (MES) holds digital work instructions and sign-offs.' },
      { q: 'What does configuration management keep in step?', o: ['Prices and discounts', 'Shift plans and holidays', 'Suppliers and invoices', 'As-designed, as-built and as-maintained'], a: 3,
        why: 'Every aircraft must match its approved design, part by part, for its whole life.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Engineering changes bracket B210 from rev A to rev B, effective from MSN 58. MSN 52–63 are in work, and the factory has 30 rev A brackets in stock. List the systems that must change and the questions you would ask.',
      hint: 'Follow the change from left to right through the chain of systems, then think about aircraft already built and stock.',
      solution: 'Systems: PLM (new revision and drawing) → eBOM → mBOM → ERP (stop buying rev A, order rev B) → MES (new work instruction) → as-built records.\nAircraft: MSN 52–57 (6 aircraft) were built before the change. Do they need a retrofit, or is rev A still acceptable for them?\nStock: can the 30 rev A brackets be used on MSN 52–57, reworked to rev B, or must they be scrapped?\nRecords: every retrofit is recorded against its MSN.',
      lang: 'notes'
    }
  },
  'aero-assembly-line': {
    quiz: [
      { q: 'A line must deliver 10 aircraft in 20 working days. What is the takt time?', o: ['10 days', '2 days', '0.5 days', '20 days'], a: 1,
        why: 'Takt = available time ÷ demand = 20 ÷ 10 = 2 days per station.' },
      { q: 'With 5 stations and a 2-day takt, how long is each aircraft on the line?', o: ['10 days', '5 days', '2 days', '7 days'], a: 0,
        why: 'Flow time = stations × takt = 5 × 2 = 10 days.' },
      { q: 'What is travelled work?', o: ['Work done by a supplier abroad', 'Moving the aircraft to the paint shop', 'Work not finished at its station and done later down the line', 'Engineers travelling to a customer'], a: 2,
        why: 'When a part is late the line keeps moving, so the job travels. It is slower and riskier to do later.' },
      { q: '460 of 500 deliveries arrived on time. What is the supplier OTD?', o: ['46%', '96%', '8%', '92%'], a: 3,
        why: '460 ÷ 500 = 92%. Most lines want it well above 95%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Management wants to raise the rate from 10 to 12 aircraft a month (20 working days). Supplier OTD is 92% and travelled work is rising. What is the new takt, and what would you check before agreeing?',
      hint: 'Calculate the new takt first, then think about what has to finish faster at every station and who feeds the line.',
      solution: 'New takt: 20 ÷ 12 ≈ 1.67 days per station, so every station must finish its work about 17% faster.\nCheck first:\n1. Can each station finish in 1.67 days (people, tools, shifts)?\n2. Can suppliers ship 20% more, given OTD is already only 92%?\n3. Why is travelled work rising? Fix those causes before speeding up.\n4. Plan the ramp in steps, with clear KPIs (OTD, travelled work, first-pass yield) as go / no-go gates.',
      lang: 'notes'
    }
  },
  'aero-mro-systems': {
    quiz: [
      { q: 'Which system sits at the centre of an airline\'s maintenance IT in the sample architecture?', o: ['Crew rostering', 'The M&E system', 'The website', 'The fuel system'], a: 1,
        why: 'The maintenance and engineering system holds the programme, due tasks and records; the others feed it or read from it.' },
      { q: '3,000 flights had 24 technical delays. What is the dispatch reliability?', o: ['99.2%', '97.6%', '92.4%', '99.8%'], a: 0,
        why: '(3,000 − 24) ÷ 3,000 = 99.2%.' },
      { q: 'Why do technical records matter so much?', o: ['They replace the need for inspections', 'They are only needed for tax', 'They are the legal proof of airworthiness and affect the aircraft\'s value', 'They are used to plan crew meals'], a: 2,
        why: 'The authority can audit them, and missing records can ground an aircraft or cut its value at sale or lease return.' },
      { q: 'What does a release certificate show?', o: ['That the mechanic has finished the shift', 'That the aircraft has been cleaned', 'That the invoice is paid', 'That a part is airworthy and may be fitted'], a: 3,
        why: 'No certificate, no fitting: every part comes with proof of its airworthy condition.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Last month a fictional airline flew 4,200 flights with 63 technical delays, and its C-check took 25 days against 21 planned. Work out the KPIs and suggest which system data you would look at first.',
      hint: 'Calculate dispatch reliability and the TAT overrun, then think about which systems would explain each.',
      solution: 'Dispatch reliability: (4,200 − 63) ÷ 4,200 = 98.5%.\nC-check TAT: 25 − 21 = +4 days (about 19% over).\nFirst look at:\n- Health monitoring and technical records for the delays: which parts and faults repeat?\n- Planning and ERP/parts for the C-check: were parts late, or did inspections find more work than planned?',
      lang: 'notes'
    }
  }
});
