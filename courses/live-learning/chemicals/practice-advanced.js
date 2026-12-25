/* Chemicals & Materials track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons (advanced.js). People, companies and figures are fictional. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'chm-regulation': {
    quiz: [
      { q: 'Under REACH, from what yearly amount per company must a substance be registered?', o: ['10 kg', '100 tonnes', '1,000 tonnes', '1 tonne'], a: 3,
        why: 'REACH registration applies from 1 tonne a year per manufacturer or importer; dossiers go to ECHA.' },
      { q: 'What does “no data, no market” mean?', o: ['Without registration, the substance cannot be made or sold in the EU', 'Products need a sales forecast', 'Every SDS must contain market data', 'Only listed companies may sell chemicals'], a: 0,
        why: 'Under REACH, a substance that should be registered but is not may not be placed on the EU market.' },
      { q: 'Which US law asks for a pre-manufacture notice for a new substance?', o: ['REACH', 'CSCL', 'TSCA', 'GHS'], a: 2,
        why: 'TSCA is run by the EPA; new substances need a pre-manufacture notice before production.' },
      { q: 'How many sections does a GHS safety data sheet have?', o: ['8', '16', '12', '20'], a: 1,
        why: 'The GHS SDS has 16 sections, from identification and hazards to transport and other information.' }
    ],
    tryit: {
      task: '<b>Plan the launch.</b> A fictional new additive BX-5 will sell 3 t a year in the EU and 20 t in Japan, starting in nine months. List the regulatory steps per market and the documents every shipment needs.',
      hint: 'Inventory check first; then registration or notification; then SDS and label in each language.',
      solution: 'For both: check the substance against each <b>inventory</b>; it is new, so start now. <b>EU</b>: 3 t ≥ 1 t, so a <b>REACH registration</b> with ECHA before sale, and check it is not an SVHC. <b>Japan</b>: a new-substance <b>notification under the CSCL</b> and wait for the review before making or importing. Every shipment: a <b>GHS SDS</b> (16 sections) and label in the local language. Put the steps in the launch plan with owners and dates.',
      lang: 'notes'
    }
  },
  'chm-process-safety': {
    quiz: [
      { q: 'In HAZOP, what is “More” + “temperature”?', o: ['A safeguard', 'A deviation', 'A consequence', 'A SIL rating'], a: 1,
        why: 'A guide word plus a parameter gives a deviation, which the team then studies for causes and consequences.' },
      { q: 'An event happens 0.1 times a year. A DCS alarm fails 1 in 10 and an SIS fails 1 in 100. What frequency gets past both?', o: ['0.001 a year', '0.01 a year', '0.0001 a year', '0.11 a year'], a: 2,
        why: '0.1 × 0.1 × 0.01 = 0.0001 a year, if the layers are truly independent.' },
      { q: 'Why can two protection layers that share one temperature sensor not both be counted?', o: ['They are not independent: one failure disables both', 'Sensors are not allowed in LOPA', 'Only relief valves count', 'Two layers are always too many'], a: 0,
        why: 'LOPA multiplies failure chances only for independent layers; a shared sensor is a common cause.' },
      { q: 'What keeps the LOPA numbers true over years?', o: ['Running the HAZOP once', 'Adding more alarms', 'Raising the trip limit', 'Testing trips, inspecting relief valves and MOC for every change'], a: 3,
        why: 'Layers only have their assumed reliability if they are tested, maintained and not changed without review.' }
    ],
    tryit: {
      task: '<b>Run a small LOPA.</b> A feed valve sticks open about 0.2 times a year, which could overfill a tank. Layers: a DCS high-level alarm with operator (fails 1 in 10) and an independent SIS high-level trip (fails 1 in 100). The target is below 0.0001 a year. Is it met? If not, what would you add?',
      hint: 'Multiply the start frequency by each layer’s failure chance, then compare with the target.',
      solution: '0.2 × 0.1 × 0.01 = <b>0.0002 a year</b>, above the 0.0001 target, so <b>not met</b>. Options: raise the SIS to a higher integrity (e.g. SIL 2 at the better end, 1 in 1,000 → 0.00002) or add an independent layer such as an overflow line to a safe place (1 in 100 → 0.000002). Check every layer is independent.',
      lang: 'notes'
    }
  },
  'chm-digital-ai': {
    quiz: [
      { q: 'Which use case predicts a lab value every minute from process data?', o: ['Predictive maintenance', 'Generative AI', 'Materials informatics', 'Soft sensor'], a: 3,
        why: 'A soft sensor estimates a hard-to-measure value, such as viscosity, from data the historian already has.' },
      { q: 'A line uses 300 kt of feed a year. Yield rises by 0.5 point. How much more product is that?', o: ['150 t', '1,500 t', '15,000 t', '500 t'], a: 1,
        why: '300,000 t × 0.5% = 1,500 t of extra product from the same feed.' },
      { q: 'What is the safe role for a model in the plant at first?', o: ['It advises; the DCS and SIS still decide', 'It replaces the SIS', 'It writes set points with no limits', 'It releases batches without lab tests'], a: 0,
        why: 'Advice first, inside limits, with MOC and a fallback, keeps the safety layers independent.' },
      { q: 'Which use case is often high value but low readiness because data is scattered?', o: ['Generative AI for SDS drafts', 'Soft sensor', 'Materials informatics', 'Energy dashboards'], a: 2,
        why: 'Past R&D experiments often sit in notebooks and spreadsheets, so data work comes first.' }
    ],
    tryit: {
      task: '<b>Rank three use cases.</b> A fictional plant offers: (A) predictive maintenance on 4 compressors, each failure costing ¥40 M about once a year in total; (B) a soft sensor for a product with ¥150 M of rework a year, with 3 years of clean historian and LIMS data; (C) materials informatics for a new product line, with data in old lab notebooks. Rank them and say why.',
      hint: 'Score each on value in yen and on data readiness; start where both are high.',
      solution: '1. <b>B, soft sensor</b>: the biggest value (¥150 M) and ready data. 2. <b>A, predictive maintenance</b>: ¥40 M a year, but vibration data may need new sensors. 3. <b>C, materials informatics</b>: possibly high value but low readiness: first digitise the notebooks. Keep all models advisory with MOC.',
      lang: 'notes'
    }
  }
});
