/* Digital Health & Telemedicine track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. General education, not medical or legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dh-erx': {
    quiz: [
      { q: 'With an electronic prescription, what does the patient usually take to the pharmacy?', o: ['A printed list of every drug', 'A key, such as an ID card or a code, that opens the prescription', 'Nothing: the doctor picks the pharmacy', 'A photo of the doctor’s note'], a: 1,
        why: 'The prescription itself sits in the central service. The patient gives the chosen pharmacy a key so that only it can open the prescription.' },
      { q: 'Kaede Pharmacy fills 1,200 prescriptions a month and 480 are electronic. Each saves 2 minutes of retyping. How much time is saved?', o: ['8 hours', '16 hours', '40 hours', '960 hours'], a: 1,
        why: '480 × 2 minutes = 960 minutes = 16 hours a month, before counting the errors that retyping can add.' },
      { q: 'Why can a central service flag a duplicate drug that paper never could?', o: ['Because electronic prescriptions use bigger fonts', 'Because prescriptions and dispensing records from different clinics meet in one place', 'Because the courier checks the parcel', 'Because patients must list their medicines'], a: 1,
        why: 'The check needs all recent prescriptions together. With paper, each clinic and pharmacy only sees its own slips.' },
      { q: 'Out of 18 duplicate alerts, 12 led to a change in the order. What is the main risk if this share falls to 1 in 10?', o: ['The pharmacy earns less', 'Pharmacists start clicking past alerts, and miss the real ones', 'Patients cannot choose a pharmacy', 'The prescription can no longer be signed'], a: 1,
        why: 'When most alerts are not useful, people learn to ignore them (alert fatigue). Tuning alerts so most of them matter keeps the real ones visible.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A clinic chain asks you to plan its switch from paper to electronic prescriptions. Pharmacies nearby are only partly connected. Write the four things you would check first and one KPI for each.',
      hint: 'Think of the whole loop: issuing, the patient’s choice of pharmacy, dispensing and the record that comes back.',
      solution: '1) Signing: do all doctors have a working electronic signature? KPI: % of prescriptions issued electronically. 2) Pharmacies: which pharmacies patients use are connected? KPI: % of patients whose usual pharmacy can receive e-prescriptions; keep paper as a fallback for the rest. 3) Dispensing data: does the dispensed record come back? KPI: % of e-prescriptions with a dispensing record. 4) Alerts: are duplicate and interaction alerts useful? KPI: % of alerts that lead to a change. Start with one clinic, review weekly, then roll out.',
      lang: 'notes'
    }
  },
  'dh-rpm': {
    quiz: [
      { q: 'In the sample RPM architecture, where are readings compared with the patient’s limits?', o: ['On the home device', 'In the rules engine in the cloud', 'In the EHR', 'On the nurse’s phone only'], a: 1,
        why: 'The rules engine checks each reading against thresholds set per patient, then sends alerts to the nurse dashboard. The EHR receives a summary.' },
      { q: 'Aoba Hospital’s programme raised 60 alerts in a month and 15 needed action. What share was actionable?', o: ['15%', '25%', '40%', '75%'], a: 1,
        why: '15 ÷ 60 = 25%. Three alerts in four were noise, which is a reason to review and tune the thresholds.' },
      { q: '20 of 150 patients sent no readings for a week. What is the best response?', o: ['Ignore them: no data means no problem', 'Remove them from the programme', 'Treat silence as a signal and contact them', 'Lower everyone’s thresholds'], a: 2,
        why: 'Missing data can mean a flat battery, a lost device or a patient too unwell to measure. A “no data for N days” rule catches this.' },
      { q: 'Why does the EHR usually receive a summary instead of every reading?', o: ['EHRs cannot store numbers', 'Thousands of raw readings would bury the record that doctors read', 'It is cheaper to delete readings', 'Readings are not medical data'], a: 1,
        why: 'Doctors need the trend and the events that mattered. The raw readings stay in the monitoring platform if anyone needs them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A clinic wants to monitor 300 patients with high blood pressure at home. They have budget for devices but have not planned staff. Estimate the nurse time, using Aoba Hospital’s figures, and list two other things to decide before launch.',
      hint: 'Aoba used about 20 nurse hours a month for 150 patients. Scale it, then think about weekends and patients who stop measuring.',
      solution: 'Aoba needed 20 hours for 150 patients, about 8 minutes per patient a month. For 300 patients that is roughly 40 nurse hours a month, more at first while thresholds are tuned. Decide before launch: 1) who answers alerts at weekends and holidays, and the response time for a red alert; 2) the thresholds per patient and the “no data for N days” rule. Also decide what goes into the EHR (a weekly summary) and how to help patients who struggle with the device.',
      lang: 'notes'
    }
  },
  'dh-engagement': {
    quiz: [
      { q: 'Out of 10,000 downloads, 4,000 finish onboarding. What is the activation rate?', o: ['4%', '16%', '40%', '60%'], a: 2,
        why: 'Activation = finished onboarding ÷ downloads = 4,000 ÷ 10,000 = 40%.' },
      { q: 'An app has 500 daily and 2,000 monthly active users. What is DAU/MAU?', o: ['4%', '25%', '40%', '400%'], a: 1,
        why: '500 ÷ 2,000 = 25%: on an average day, one monthly user in four opens the app.' },
      { q: 'An employer client asks whether the sleep programme worked. Which number answers best?', o: ['Total downloads', 'Average minutes in the app', 'Change in sleep and sick days among those offered the programme', 'App-store rating'], a: 2,
        why: 'Payers buy outcomes. Engagement explains how the result happened but does not replace it.' },
      { q: 'People who completed the programme improved more than those who did not. Why is this weak evidence that the app works?', o: ['Because completion is hard to measure', 'Because people who complete may differ from the start, e.g. more motivated', 'Because improvement is always random', 'Because the sample is too large'], a: 1,
        why: 'This is selection bias. A fair test compares similar groups, ideally randomised, and counts everyone who was offered the programme.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshi Sleep’s renewal meeting with an employer is next month. The current report shows downloads and minutes. Rewrite the report outline: which three sections would you show, and which number goes in each?',
      hint: 'Go from reach, to dose, to outcome. Use the cohort and the 25% who reached the dose.',
      solution: '1) Reach: of eligible employees, how many enrolled and onboarded (e.g. 4,000 onboarded, 40% of downloads). 2) Dose: how many reached the programme’s dose of 3 sessions a week for 6 weeks (1,000, 25% of onboarded), with the retention curve to show where people leave. 3) Outcome: change in sleep scores and sick days, compared with a fair baseline, for everyone offered the programme. End with one action to raise the dose, for example a reminder in week 2, where most people leave.',
      lang: 'notes'
    }
  }
});
