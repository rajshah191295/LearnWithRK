/* Medical Devices track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not regulatory advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'md-risk': {
    quiz: [
      { q: 'A patient is connected to a line that could flow freely. In ISO 14971 terms, this is a…',
        o: ['hazard', 'harm', 'residual risk', 'hazardous situation'], a: 3,
        why: 'The hazard is too much drug delivered; the hazardous situation is the patient being exposed to it; harm is the resulting injury.' },
      { q: 'Which control should a designer try first?',
        o: ['Inherently safe design', 'A warning in the instructions', 'Extra training for nurses', 'A sticker on the device'], a: 0,
        why: 'The order is safe design, then protective measures, then information for safety. Warnings rely on people never making a mistake.' },
      { q: 'Over-infusion scores severity 5 × probability 3. After controls, probability is 1. What is the residual score?',
        o: ['15', '3', '5', '1'], a: 2,
        why: '5 × 1 = 5, in the green zone. Controls usually lower probability; severity stays 5.' },
      { q: 'An occlusion alarm is added, but it sounds very often. What new risk should the team check?',
        o: ['Higher electricity cost', 'Alarm fatigue: staff start ignoring alarms', 'A higher device class', 'Longer shipping times'], a: 1,
        why: 'Controls can add new risks. Too many alarms teach staff to ignore them, so usability testing with real users is needed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For a home blood-pressure monitor, write one hazard → hazardous situation → harm chain, score it, and propose controls in the right order.',
      hint: 'A wrong reading is a classic hazard. Who is exposed, and what could they do with a wrong number?',
      solution: '• Hazard: reading 20 mmHg too low. • Hazardous situation: a patient with high blood pressure trusts the low reading. • Harm: delayed treatment, stroke risk. • Score: severity 4 × probability 3 = 12 (amber). • Controls: 1 design: validated algorithm and self-check of the cuff fit; 2 protection: error message when the cuff is loose or movement is detected; 3 information: instructions on correct position. • Re-score: severity 4 × probability 1 = 4, acceptable with benefit.',
      lang: 'notes'
    }
  },
  'md-postmarket': {
    quiz: [
      { q: 'Alarm complaints were 6, 5, 7, 6 in the first four months. With a limit of twice the baseline, what is the alert limit?',
        o: ['6', '24', '18', '12'], a: 3,
        why: 'Baseline = 24 ÷ 4 = 6, so the limit is 12. Month 7 (15) is the first month over it.' },
      { q: 'Why is the alert limit set before the data comes in?',
        o: ['So the decision to investigate is objective, not argued afterwards', 'Because regulators set the exact number for each product', 'So the limit can be raised if complaints rise', 'Because limits cannot be calculated later'], a: 0,
        why: 'A limit fixed in advance makes trending systematic and shows auditors the decision was not adjusted to fit the result.' },
      { q: 'Firmware 3.8 runs on 3,600 of 12,000 pumps. What share is in scope for the field action?',
        o: ['12%', '30%', '36%', '100%'], a: 1,
        why: '3,600 ÷ 12,000 = 30%. Only units on the affected version need action.' },
      { q: 'Which field action did Kumo choose for the alarm fault?',
        o: ['A full recall of every pump', 'No action, only monitoring', 'A notice to users plus a software fix', 'Replacing all pumps with a new model'], a: 2,
        why: 'The smallest action that fully controls the risk: a notice with interim steps and a firmware fix.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You run monthly complaint trending for a catheter. Write a short procedure: what you count, how you set limits, and what happens when a limit is crossed.',
      hint: 'Count by type and lot or version, use a baseline period, and define who acts and how fast.',
      solution: '• Count complaints by type and by lot each month, as a rate per million units sold. • Baseline: the average of the last 12 stable months per type; alert limit = 2 × baseline, set in the PMS plan. • Crossing the limit: open an investigation within 5 working days, check lots, suppliers and use conditions. • Assess risk; if needed, decide a field action and report as required. • Record the outcome, open a CAPA and update the risk file.',
      lang: 'notes'
    }
  },
  'md-digital': {
    quiz: [
      { q: 'An app that analyses an ECG on its own, without dedicated hardware, is an example of…',
        o: ['software in a device', 'an accessory', 'non-medical software', 'software as a medical device (SaMD)'], a: 3,
        why: 'SaMD is software that is a medical device by itself. Pump firmware is software in a device. Both follow IEC 62304.' },
      { q: 'Pump dose-control software could contribute to death if it fails. Which IEC 62304 safety class applies?',
        o: ['Class A', 'Class B', 'Class C', 'Class IV'], a: 2,
        why: 'Class C covers software that could contribute to death or serious injury. “Class IV” is a device class, not a software class.' },
      { q: 'What is an SBOM used for?',
        o: ['Listing every software component and version, to find and patch new vulnerabilities fast', 'Billing hospitals for software licences', 'Recording the hardware parts of a device', 'Measuring an AI model’s accuracy'], a: 0,
        why: 'A software bill of materials lets the maker see at once whether a newly published flaw affects its firmware.' },
      { q: 'The ECG model found 180 of 200 AF cases. In the field, with a new sensor, it finds 168 of 200. What happened?',
        o: ['Specificity rose to 95.0%', 'Sensitivity dropped from 90.0% to 84.0%: possible drift to investigate', 'Nothing; the numbers are the same', 'The model was retrained within its change plan'], a: 1,
        why: '168 ÷ 200 = 84.0% versus 90.0% at validation. Changes in sensors or patients can cause drift, which monitoring is meant to catch.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo wants AI to sort incoming complaints and draft regulator reports. Write five rules that keep this safe and compliant.',
      hint: 'Think validation, human decisions, records, monitoring and what happens when the model changes.',
      solution: '• Define the intended use: the AI suggests a category and drafts text; it never decides reportability. • Validate it on past complaints, with the hardest tests on possibly reportable cases. • A trained specialist reviews every suggestion; the decision and reviewer are recorded with an audit trail. • Monitor monthly: share of AI suggestions changed by reviewers, and any missed reportable cases. • Treat model updates as changes: assess, re-test and approve before use.',
      lang: 'notes'
    }
  }
});
