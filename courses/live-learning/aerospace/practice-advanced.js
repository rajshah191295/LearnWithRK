/* Aerospace & Defence Basics track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'aero-certification': {
    quiz: [
      { q: 'What does a type certificate approve?', o: ['One finished aircraft', 'The design of the aircraft', 'An airline\'s routes', 'A mechanic\'s licence'], a: 1,
        why: 'The type certificate shows the design meets the airworthiness rules; each aircraft then gets its own airworthiness certificate.' },
      { q: 'Which authority is Japan\'s civil aviation regulator?', o: ['EASA', 'FAA', 'JCAB', 'ATLA'], a: 2,
        why: 'JCAB is the Civil Aviation Bureau of Japan. ATLA buys defence equipment.' },
      { q: 'A fleet of 1,000 aircraft flies 3,000 hours each a year. At 10⁻⁹ per flight hour, how many events would you expect a year?', o: ['0.003', '3', '0.3', '0.00003'], a: 0,
        why: '1,000 × 3,000 = 3,000,000 hours × 10⁻⁹ = 0.003 a year, about 1 in 333 years.' },
      { q: 'Which software level is used for code whose failure could be catastrophic?', o: ['Level E', 'Level C', 'Level B', 'Level A'], a: 3,
        why: 'Design assurance levels follow the severity scale: A for catastrophic, down to E for no safety effect.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fictional airline imports a used aircraft built in another country. List the approvals and documents you would check before it can fly in its new country.',
      hint: 'Think about the four approvals in the lesson, and what the new authority must accept.',
      solution: '1. Type certificate: is the type certified, or validated, by the new country\'s authority?\n2. Production: was the aircraft built under an approved production system (shown by its original records)?\n3. Airworthiness certificate: the new authority issues one after checking the aircraft and its records.\n4. Continuing airworthiness: complete maintenance records, airworthiness directives done, life-limited parts with their history.\nAlso: modifications made by earlier owners need their own approvals.',
      lang: 'notes'
    }
  },
  'aero-quality-risk': {
    quiz: [
      { q: 'What is the first thing to do with a suspect part?', o: ['Fit it and inspect it later', 'Tag it and put it in quarantine', 'Send it back to the customer', 'Throw it away at once'], a: 1,
        why: 'Quarantine stops it being used by mistake while the MRB decides.' },
      { q: 'Which disposition brings a part back to its drawing?', o: ['Rework', 'Repair', 'Use as is', 'Scrap'], a: 0,
        why: 'Rework restores the drawing. Repair makes the part safe in a different, approved way.' },
      { q: '2,000 parts were inspected and 50 were nonconforming. What is the rate?', o: ['0.25%', '25%', '2.5%', '5%'], a: 2,
        why: '50 ÷ 2,000 = 2.5%.' },
      { q: 'Why can export control matter even inside one company?', o: ['It sets the price of parts', 'It decides the paint colour', 'It only applies to finished aircraft', 'Showing controlled data to some foreign nationals can need a licence'], a: 3,
        why: 'Rules such as ITAR, EAR and Japan\'s 外為法 cover technical data, so IT systems must limit who can see it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A customer finds a fitting from your plant with a hole drilled 0.3 mm out of position. Write the steps you would take, from the first phone call to closing the case.',
      hint: 'Think: contain, decide, find the cause, prevent, record.',
      solution: '1. Contain: quarantine all suspect fittings at your plant, in transit and at the customer; check other lots made on the same machine.\n2. Decide: the MRB judges each part (use as is with engineering approval, rework, repair or scrap).\n3. Root cause: 5 whys or an 8D (worn drill jig? unclear drawing? missed inspection?).\n4. Corrective action: fix the process and inspection, and confirm it works on the next lots.\n5. Record and report: nonconformance report, the escape counted in KPIs, and the customer informed.',
      lang: 'notes'
    }
  },
  'aero-ai-maintenance': {
    quiz: [
      { q: 'What does EGT margin measure?', o: ['How much fuel is left', 'How far exhaust gas temperature is below its limit', 'The engine\'s weight', 'How loud the engine is'], a: 1,
        why: 'As the engine wears it runs hotter, so the margin shrinks; at the limit it must come off for a shop visit.' },
      { q: 'With 1,500 cycles left and 5 cycles a day, how long until the limit?', o: ['300 days', '150 days', '30 days', '1,500 days'], a: 0,
        why: '1,500 ÷ 5 = 300 days, enough time to plan a removal at a good moment.' },
      { q: 'Why is a planned engine removal cheaper than an unplanned one?', o: ['Planned shops use cheaper parts', 'Unplanned removals are not allowed', 'It avoids cancellations, rushed logistics and overtime', 'Insurance pays for planned ones'], a: 2,
        why: 'In the lesson, $2.0M unplanned vs $1.4M planned: $0.6M saved by planning.' },
      { q: 'Who makes the final airworthiness decision when AI flags a problem?', o: ['The AI model', 'The airline\'s IT team', 'The passengers', 'A certified person'], a: 3,
        why: 'AI supports the decision; a certified person reviews the evidence and signs the release.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An engine\'s EGT margin is 40 °C today and falls about 8 °C every 1,000 cycles. The limit is 16 °C and it flies 6 cycles a day. When should the airline plan the removal, and what could make the estimate wrong?',
      hint: 'Find the cycles to the limit, turn them into days, then think about why a straight line can mislead.',
      solution: 'Margin to lose: 40 − 16 = 24 °C. At 8 °C per 1,000 cycles: 3,000 cycles. At 6 a day: 500 days.\nPlan the removal at a convenient shop slot well before day 500, with a safety buffer.\nRisks: wear can speed up near the end, a single event (bird strike, sand) can drop the margin suddenly, and sensor or data errors. Keep monitoring and update the plan.',
      lang: 'notes'
    }
  }
});
