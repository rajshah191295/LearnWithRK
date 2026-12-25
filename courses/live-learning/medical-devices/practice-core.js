/* Medical Devices track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not regulatory advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'md-money': {
    quiz: [
      { q: 'Kumo Medical earns ¥100 billion from four lines. Which line brings the most revenue?',
        o: ['Equipment', 'Service', 'Consumables', 'Software'], a: 2,
        why: 'Consumables bring ¥42 billion, more than equipment (¥36 billion). Single-use items are bought every day for every installed device.' },
      { q: 'A pump costs ¥300,000 and uses 2 sets a day at ¥500. Over 6 years, how do the sets compare with the pump price?',
        o: ['About 7.3 times the pump price', 'About the same as the pump price', 'About half the pump price', 'About 2 times the pump price'], a: 0,
        why: '2 × 365 × ¥500 = ¥365,000 a year; × 6 years = ¥2,190,000, which is 7.3 × ¥300,000. That is the razor-and-blade model.' },
      { q: 'Why does a device maker care so much about its installed base?',
        o: ['Because regulators tax each installed device', 'Because each installed device keeps generating consumables, service and software revenue', 'Because installed devices can never be replaced by a rival', 'Because equipment always has the highest margin'], a: 1,
        why: 'The installed base drives repeat revenue for years. Equipment often has the lowest margin (40% in the lesson) because of tender price pressure.' },
      { q: 'When a hospital buys an infusion pump, who usually pays for the patient’s care that uses it?',
        o: ['The clinician who uses it', 'The device maker', 'The dealer who delivered it', 'An insurer or the public health system'], a: 3,
        why: 'Buyer (hospital), user (clinician), beneficiary (patient) and payer (insurer or public system) are different parties with different needs.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A start-up plans to sell a glucose monitor at a low price and earn on sensors. Write four bullet points on what you would check before trusting this business model.',
      hint: 'Think about how many sensors each user needs, whether rivals’ sensors fit, who pays, and what the margin is on each line.',
      solution: '• Sensor use per patient per year and the sensor price → yearly repeat revenue per device. • Lock-in: do only our sensors work, and for how long will users stay? • Payer: will insurers reimburse the sensors, or must patients pay themselves? • Margins: monitor vs sensors vs software, and the cost of service and support for the installed base.',
      lang: 'notes'
    }
  },
  'md-classes': {
    quiz: [
      { q: 'What single idea do device regulators everywhere use to set the level of control?',
        o: ['The higher the risk if it fails, the tighter the control', 'The higher the price, the tighter the control', 'Imported devices get tighter control than local ones', 'Newer devices always need less control'], a: 0,
        why: 'Classification is risk-based: how invasive, how long in contact, whether active, and how bad a failure would be.' },
      { q: 'In Japan, which class covers implants such as a pacemaker or an artificial heart valve?',
        o: ['Class I', 'Class II', 'Class III', 'Class IV'], a: 3,
        why: 'Class IV is the highest risk, where failure can be fatal. Class III (such as a ventilator or dialyser) is also highly controlled.' },
      { q: 'A device is Class II in Japan. What can you say about its class in the EU?',
        o: ['It is always Class II', 'It is always Class IIa', 'You must classify it under the EU’s own rules', 'It is always one class lower'], a: 2,
        why: 'Each market has its own rules and class names (the EU uses I, IIa, IIb, III), so you classify per market.' },
      { q: 'Kumo Medical sells 40 products: 14, 18, 6 and 2 by class I–IV. What share is Class I or II?',
        o: ['45%', '80%', '35%', '20%'], a: 1,
        why: '(14 + 18) ÷ 40 = 80%. The few high-class products take most of the regulatory work.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team plans to add a feature that “warns of a possible heart problem” to a fitness band that today only counts steps. Write three bullet points to your manager on what this means.',
      hint: 'What changes when the claim changes? Think class, route and timeline.',
      solution: '• The new claim is a medical purpose, so the band (or that function) becomes a medical device. • It must be classified in each target market; a heart-rhythm function is likely above the lowest class, so a third party or the regulator will review it. • Budget time for evidence, a quality system and a submission before we can make the claim; until then, marketing must not use it.',
      lang: 'notes'
    }
  },
  'md-lifecycle': {
    quiz: [
      { q: 'Which statement decides whether a phone app is a medical device?',
        o: ['The phone it runs on', 'Its intended use: what the maker claims it is for', 'How many people download it', 'Whether it uses a camera'], a: 1,
        why: 'A step counter for fitness is not a device; an app that claims to detect an irregular heart rhythm is. The claim is what is regulated.' },
      { q: 'What is the difference between verification and validation?',
        o: ['Verification is done by the regulator, validation by the maker', 'They are two names for the same test', 'Verification: built it right (meets specs); validation: built the right thing (meets user needs)', 'Verification is for software, validation for hardware'], a: 2,
        why: 'Verification checks outputs against inputs (bench and software tests). Validation checks the finished device against user needs, for example in usability tests.' },
      { q: 'In the fictional plan, how long does the Class II device take from idea to first sale?',
        o: ['12 months', '21 months', '9 months', '33 months'], a: 3,
        why: '3 + 12 + 6 + 9 + 3 = 33 months. Submission and review (9 months) are often on the critical path.' },
      { q: 'What does the production identifier (PI) part of a UDI tell you?',
        o: ['Which unit or lot it is, such as a serial number', 'Which country approved it', 'Which hospital bought it', 'The model name only'], a: 0,
        why: 'UDI = device identifier (the model) + production identifier (lot, serial, expiry). Together they make every unit traceable.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A product manager wants to start building a new monitor tomorrow and “sort out regulatory later”. Write four bullet points explaining what should happen first.',
      hint: 'Think about intended use, class, who joins the team and what the plan must include.',
      solution: '• Write and agree the intended use: what, for whom, by whom, where. • Classify it in each target market; this sets the route, evidence and timeline. • Bring regulatory affairs and quality in now, and run design under design controls from day one. • Build a plan with realistic time for verification, validation and review, plus post-market duties after launch.',
      lang: 'notes'
    }
  }
});
