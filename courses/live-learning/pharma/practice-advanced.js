/* Pharmaceuticals track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. Rules as of 2026. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ph-gxp': {
    quiz: [
      { q: 'Which GxP area covers clinical trials?',
        o: ['GLP', 'GMP', 'GCP', 'GDP'], a: 2,
        why: 'GCP (Good Clinical Practice) protects trial patients and the reliability of trial data.' },
      { q: 'Two analysts share one login. Which ALCOA principle is broken?',
        o: ['Attributable', 'Legible', 'Enduring', 'Available'], a: 0,
        why: 'With a shared login you cannot tell who did the work, so the record is not attributable.' },
      { q: 'An audit samples 40 records and finds 6 with problems. What share is clean?',
        o: ['15%', '6%', '94%', '85%'], a: 3,
        why: '(40 − 6) ÷ 40 = 34 ÷ 40 = 85%.' },
      { q: 'What must an audit trail record for each change?',
        o: ['Only the new value', 'Who, when, the old and new values, and why', 'Only the date of the last change', 'Only changes made by managers'], a: 1,
        why: 'A complete audit trail lets anyone rebuild the history of a record, including the reason for each change.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a QC lab audit you find that failed test runs are deleted and the test is repeated until it passes. Write the finding, the ALCOA+ principle it breaks, and a CAPA.',
      hint: 'Think about which principle requires every result to be kept, and how a system setting could enforce it.',
      solution: 'Finding: failed runs are deleted and tests repeated until they pass ("testing into compliance").\nPrinciple: Complete (and Original): every result, including failures, must be kept.\nCorrective: investigate affected batches; restore deleted data from backups where possible.\nPreventive: remove delete rights from analysts, make the audit trail mandatory and reviewed, require a documented investigation before any retest, and train staff. Check effectiveness with a re-audit after 3 months.',
      lang: 'notes'
    }
  },
  'ph-pv': {
    quiz: [
      { q: 'Which of these is NOT one of the four minimum items of a valid case?',
        o: ['An identifiable patient', 'A suspect drug', 'A confirmed diagnosis by a specialist', 'An adverse event'], a: 2,
        why: 'The four items are an identifiable patient, an identifiable reporter, a suspect drug and an adverse event. More detail is gathered in follow-up.' },
      { q: 'An MR hears of a serious, unexpected reaction on day 0. By when must it reach the regulator?',
        o: ['Within 15 days', 'Within 30 days', 'Within 90 days', 'At the next periodic report'], a: 0,
        why: 'Serious, unexpected reactions follow the 15-day rule, and the clock starts when anyone in the company first learns of the case.' },
      { q: 'Vertigo is 9 of 600 reports for HP-101 and 60 of 20,000 for other drugs. What is the PRR?',
        o: ['0.2', '1.5', '3', '5'], a: 3,
        why: '9 ÷ 600 = 1.5%; 60 ÷ 20,000 = 0.3%; 1.5 ÷ 0.3 = 5.' },
      { q: 'A severe headache did not need a hospital stay or threaten life. Is it serious?',
        o: ['Yes, because it is severe', 'Not by itself: seriousness is about the outcome, not the intensity', 'Yes, all headaches are serious', 'Only if it is unexpected'], a: 1,
        why: 'Serious means an outcome such as death, danger to life, a hospital stay or disability. Severe describes intensity.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A screen flags liver injury for HP-101 with PRR 2.4 based on 4 cases. Your manager asks: “Do we change the label?” Write your answer in three steps.',
      hint: 'A flag is the start of the signal process, not the end.',
      solution: '1) Validate: check the 4 cases are real, not duplicates, and have enough detail (timing, dose, other causes such as alcohol or other drugs).\n2) Assess: medical review of each case, the literature, trial data and how the drug works; decide whether a causal link is likely.\n3) Act only if the risk is confirmed: update the label, inform doctors, and report as required. Until then, keep monitoring and document the decision.',
      lang: 'notes'
    }
  },
  'ph-ai': {
    quiz: [
      { q: '3,600 cases a year go from 60 to 25 minutes each. How many hours are saved per year?',
        o: ['1,500', '3,600', '2,100', '35'], a: 2,
        why: '3,600 × (60 − 25) ÷ 60 = 3,600 × 35 ÷ 60 = 2,100 hours.' },
      { q: 'An AI pre-fills safety cases correctly 97% of the time. What should happen to the human review?',
        o: ['Keep it: a trained person still checks and owns each case', 'Remove it, because 97% is high', 'Review only cases the AI marks as wrong', 'Review once a year'], a: 0,
        why: 'Errors in 3% of cases can include serious ones, and decisions on seriousness and reporting stay with a named, trained person.' },
      { q: 'Accuracy drops to 91% after a new report form is introduced. What is this called?',
        o: ['Bias', 'Overfitting', 'Validation', 'Drift'], a: 3,
        why: 'Drift is a change in model performance as the input data changes over time. Monitoring with an alarm catches it.' },
      { q: 'Which step comes first when validating an AI tool for GxP use?',
        o: ['Buying more data', 'Defining the intended use and the accuracy needed', 'Training staff to trust it', 'Turning off the audit trail'], a: 1,
        why: 'Validation tests a system against its intended use, so the use and the acceptance criteria must be defined first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The medical writing team wants to use a generative AI tool to draft parts of a clinical study report. Write four rules for its use.',
      hint: 'Think about sources, checking, records and data protection.',
      solution: '1) Draft only from approved, traceable sources (protocol, analysis outputs); keep the source of each statement.\n2) A qualified writer checks every fact, number and conclusion before use.\n3) Record which sections were drafted with AI and which version of the tool was used.\n4) Never enter patient-level or confidential data into a tool that is not approved and access-controlled.',
      lang: 'notes'
    }
  }
});
