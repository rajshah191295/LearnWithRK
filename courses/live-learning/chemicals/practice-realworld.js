/* Chemicals & Materials track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons (realworld.js). People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'chm-soft-sensor-case': {
    quiz: [
      { q: 'Reworked batches fell from 10 to 6 a month, at ¥1.5 M each. What is the yearly saving?', o: ['¥6 M', '¥180 M', '¥72 M', '¥48 M'], a: 2,
        why: '4 fewer a month × 12 = 48 a year; 48 × ¥1.5 M = ¥72 M.' },
      { q: 'Why join historian data to LIMS results by the sample time?', o: ['The sample shows the material at that moment; the test happens later', 'LIMS has no test time', 'The historian stores only sample times', 'It makes the dataset smaller'], a: 0,
        why: 'Using the test time links the result to process minutes that did not produce that sample.' },
      { q: 'The model’s error is ±12 against a spec window of 60. What is the right use in the pilot?', o: ['Release batches without lab tests', 'Turn off the SIS', 'Replace operators', 'Advice on the HMI to steer the batch'], a: 3,
        why: 'Good enough to steer early, not to replace the lab test that releases a batch.' },
      { q: 'Which is needed before rollout?', o: ['A bigger reactor', 'MOC, model monitoring and a fallback to lab tests', 'A new ERP', 'Removing the alarm on viscosity'], a: 1,
        why: 'A model in operations is a change: it needs review, monitoring for drift and a safe fallback.' }
    ],
    tryit: {
      task: '<b>Write the one-page proposal.</b> A fictional client has 90 reworked batches a year at ¥2 M each on one line, and lab tests every 6 hours. Outline the phases, the data you need, what the pilot measures and a realistic value target if rework falls by a third.',
      hint: 'Use the lesson’s phases: problem, discovery, model, pilot, rollout. Value = batches avoided × cost each.',
      solution: '<b>Problem</b>: 90 × ¥2 M = ¥180 M a year. <b>Discovery</b> (3 weeks): gemba walk with operators and lab; join historian and LIMS data by sample time. <b>Model</b>: predict the quality value every minute. <b>Pilot</b> (advice on HMI): measure reworked batches per month against the same products before. <b>Target</b>: a third fewer = 30 batches = <b>¥60 M a year</b>. <b>Rollout</b>: MOC, monitoring, fallback to lab tests.',
      lang: 'notes'
    }
  },
  'chm-japan-market': {
    quiz: [
      { q: 'What is a kombinat?', o: ['A Japanese trading company', 'A type of batch reactor', 'A coastal complex where refineries, crackers and chemical plants share pipes and utilities', 'A government safety agency'], a: 2,
        why: 'Kombinats link several plants, often of several companies, by pipelines and shared utilities.' },
      { q: 'Three 500 kt crackers serve 960 kt of demand. After one closes, what is the utilisation of the other two?', o: ['96%', '64%', '100%', '75%'], a: 0,
        why: '960 ÷ (2 × 500) = 0.96.' },
      { q: 'Why do long customer approvals help a specialty supplier?', o: ['They make prices public', 'They shorten R&D', 'They remove the need for quality control', 'Once qualified, the supplier is hard to replace'], a: 3,
        why: 'Switching means a new, long approval for the customer, which protects a qualified supplier.' },
      { q: 'What usually comes before a ringi approval in a Japanese client?', o: ['A big-bang rollout', 'Nemawashi: building agreement informally', 'A public tender', 'A press release'], a: 1,
        why: 'Consensus is built first, so the written approval passes smoothly.' }
    ],
    tryit: {
      task: '<b>Frame a proposal.</b> A fictional Japanese chemical client runs a cracker at 68% and has a growing electronic-materials unit. Suggest two project themes that fit the Japan market, and how you would plan the decision process.',
      hint: 'Think of the three themes: consolidation, specialties, carbon. Then nemawashi, ringi and a pilot.',
      solution: 'Theme 1: <b>cracker cost and consolidation</b>: model utilisation scenarios with kombinat neighbours, energy and CO₂ per tonne. Theme 2: <b>specialty growth</b>: quality data and traceability for electronic materials to speed customer approvals. Process: meet each stakeholder early (<b>nemawashi</b>), prepare a clear written proposal for <b>ringi</b>, and start with a <b>pilot</b> on one line before any rollout.',
      lang: 'notes'
    }
  },
  'chm-moc-incident': {
    quiz: [
      { q: 'In the lesson, what was the root cause of the near miss?', o: ['The operator was slow', 'The SIS tripped too late', 'The alarm was set too high', 'A catalyst change was made without MOC'], a: 3,
        why: 'The cheaper grade was treated as “the same product”, so nobody reviewed its effect on reaction speed and cooling.' },
      { q: 'Where did the review team get the exact timeline?', o: ['The historian trends', 'The ERP invoice', 'The SDS', 'Memory of the night shift only'], a: 0,
        why: 'The historian records every tag over time, so the timeline is based on facts.' },
      { q: 'Which layer finally stopped the event?', o: ['The DCS alarm', 'The lab test', 'The SIS trip at 105 °C', 'The purchasing team'], a: 2,
        why: 'The alarm and full cooling were not enough; the independent SIS trip stopped the feed.' },
      { q: 'What is a just culture?', o: ['Firing the person who made the mistake', 'People are not blamed for honest mistakes, so they report early', 'Only managers report incidents', 'Hiding near misses from other sites'], a: 1,
        why: 'Without blame, people report near misses, which reveal weak layers before an accident.' }
    ],
    tryit: {
      task: '<b>Review a change.</b> Maintenance plans to replace a reactor’s agitator motor with a “similar” cheaper model from a new supplier. Write the MOC questions you would ask before approving it.',
      hint: 'Think about what the motor does for mixing and heat transfer, the hazard study, and the people who must know.',
      solution: 'Is it like-for-like (power, speed, torque, area classification for flammable atmospheres)? Does lower mixing change heat transfer or reaction rate? Does the HAZOP node or any SIS function rely on agitation (e.g. an agitator-stop interlock)? Are drawings, spare parts and procedures updated? Are operators trained? Who approves, and is a pre-start check done? If any answer is unclear, it needs a full MOC review.',
      lang: 'notes'
    }
  }
});
