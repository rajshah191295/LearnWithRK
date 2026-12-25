/* Healthcare & Hospitals track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hc-money': {
    quiz: [
      { q: 'In most health systems, who pays the <b>largest share</b> of a hospital bill?', o: ['The patient, at the desk', 'The insurer (public or private)', 'The doctor’s department', 'The pharmacy'], a: 1,
        why: 'The patient receives the care, but the insurer pays most of the bill after checking the hospital’s claim. The patient usually pays only a copay.' },
      { q: 'A visit costs ¥10,000 and the copay is 30%. How much does the insurer pay?', o: ['¥3,000', '¥10,000', '¥7,000', '¥1,000'], a: 2,
        why: 'The patient pays 30% = ¥3,000 at the desk; the insurer pays the other 70% = ¥7,000, usually a month or two later.' },
      { q: 'Under <b>per-case</b> payment (one price per diagnosis group), what happens if a stay runs much longer than usual?', o: ['The hospital is paid more for each extra day', 'The hospital carries most of the extra cost', 'The patient pays the extra days', 'Nothing changes for anyone'], a: 1,
        why: 'A fixed price per case rewards efficient care: the extra days cost the hospital money. Under fee-for-service, by contrast, more items mean more revenue.' },
      { q: 'Aozora General earns ¥900 million in a month and spends ¥882 million. What is its margin?', o: ['2.0%', '18%', '98%', '0.2%'], a: 0,
        why: '900 − 882 = ¥18 million, and 18 / 900 = 2.0%. Thin margins are why hospitals focus on using beds and staff well.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new IT manager at Aozora General asks why the billing team panics at month end. Explain in 4–5 lines how the hospital gets paid and why a missing test result or note can delay revenue.',
      hint: 'Follow the value chain to its last step: the claim. What does the insurer need to see before it pays?',
      solution: 'Most revenue comes from insurers, not patients: the patient pays a copay (e.g. 30%) and the hospital claims the rest. Claims are sent monthly and must match the documented care — diagnoses, orders, results, procedures. If a note or result is missing, the item cannot be claimed or the claim is reduced or returned, and payment slips by a month or more. With margins around 2%, that delay hurts cash flow, so complete data before month end matters.',
      lang: 'notes'
    }
  },
  'hc-patient-flow': {
    quiz: [
      { q: 'In the outpatient morning, how much of the 140 minutes was <b>waiting</b>?', o: ['30 minutes (21%)', '25 minutes (18%)', '140 minutes (100%)', '85 minutes (61%)'], a: 3,
        why: 'Waiting for the doctor (55) plus waiting for results (30) = 85 minutes, 61% of the visit. Care itself was only 30 minutes.' },
      { q: 'Patient A (level 4) arrives at 09:02 and Patient B (level 2) at 09:05. Who sees a doctor first?', o: ['Patient A, because they came first', 'Patient B, because level 2 is more urgent', 'Whoever has insurance', 'Both at once'], a: 1,
        why: 'Triage sorts by urgency, not arrival time. On JTAS level 1 is the most urgent, so level 2 goes before level 4.' },
      { q: 'What is <b>boarding</b>?', o: ['An admitted patient waiting in the ER for a ward bed', 'Checking in at the outpatient desk', 'Moving a patient between two wards', 'A patient going home after discharge'], a: 0,
        why: 'Boarding happens when wards are full: the patient is admitted but stays in the ER, which then has less room for new arrivals.' },
      { q: 'Wards have 20 free beds and 26 patients need one today. What helps the ER most?', o: ['Hiring more ER receptionists', 'Asking ambulances to drive faster', 'Discharging ready patients earlier in the day', 'Opening the outpatient clinic later'], a: 2,
        why: 'The bottleneck is ward beds. Earlier discharges free beds before the ER fills up; changes inside the ER alone do not create beds.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Patients complain about long outpatient waits at Aozora General. You have one week. List the data you would collect and the first two things you would look at.',
      hint: 'Think of each step as a timestamp: when does the hospital system record the patient arriving, being called, tested, and paying?',
      solution: 'Collect timestamps per visit for one or two weeks: check-in, called in, consult end, test ordered, sample taken, result ready, second consult, payment. Compute waiting versus care time per step, by clinic and by hour. First look at (1) the biggest waiting step — often waiting for the doctor or for results — and (2) arrival peaks versus doctor schedules, e.g. everyone booked at 9:00. Then test one change, such as staggered appointment times or ordering tests before the consult.',
      lang: 'notes'
    }
  },
  'hc-departments': {
    quiz: [
      { q: 'Which group is usually the <b>largest</b> staff group in a hospital?', o: ['Doctors', 'Administration', 'Nurses', 'Pharmacists'], a: 2,
        why: 'At Aozora General nurses are 280 of 500 staff (56%). Nurses cover the bedside 24 hours a day in shifts.' },
      { q: 'Lab, radiology and pharmacy belong to which group?', o: ['Clinical support (中央診療部門)', 'Clinical departments (診療科)', 'Administration (事務部)', 'Nursing (看護部)'], a: 0,
        why: 'Clinical support departments serve every specialty and work from doctors’ orders.' },
      { q: 'What does <b>medical affairs</b> (医事課) mainly do?', o: ['Diagnoses patients', 'Registration, billing and insurance claims', 'Dispenses medicines', 'Runs the operating room'], a: 1,
        why: 'Medical affairs handles registration, billing and the monthly insurance claims — the last step of the value chain.' },
      { q: 'Why are hand-offs between departments risky?', o: ['Departments use different languages', 'They are illegal without a doctor present', 'Patients dislike moving', 'Information or time can be lost at each hand-off'], a: 3,
        why: 'Each hand-off passes an order, result or note. If it is missing or late, care is delayed or goes wrong; a shared record makes hand-offs safer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You will lead a project to replace the hospital’s order system. List the departments you must interview and one question you would ask each.',
      hint: 'Follow one order from the doctor to the result and the bill. Who touches it on the way?',
      solution: 'Clinical departments: “Which orders do you place most, and what slows you down?” Nursing: “How do you see and carry out orders on the ward, day and night?” Laboratory and radiology: “How do orders arrive, and how do results go back?” Pharmacy: “How are drug orders checked before dispensing?” Medical affairs: “Which order data do you need for claims?” Health records and IT: “Which codes, masters and interfaces must stay the same?”',
      lang: 'notes'
    }
  }
});
