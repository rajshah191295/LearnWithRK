/* Healthcare & Hospitals track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hc-ehr-orders': {
    quiz: [
      { q: 'What is the main difference between an <b>EMR</b> and an <b>EHR</b>?', o: ['An EMR is on paper; an EHR is electronic', 'An EMR is one organisation’s record; an EHR is shared across care settings', 'An EMR is for doctors; an EHR is for nurses', 'There is no difference in any context'], a: 1,
        why: 'Both are electronic. The EMR serves one organisation; the EHR follows the patient across hospitals, clinics and pharmacies, which needs exchange standards.' },
      { q: 'Five potassium tests took 62, 52, 78, 59 and 69 minutes. What is the <b>median</b> TAT?', o: ['64 minutes', '78 minutes', '59 minutes', '62 minutes'], a: 3,
        why: 'Sorted: 52, 59, 62, 69, 78 — the middle value is 62. (The mean would be 64.)' },
      { q: 'In the lesson, which step of the lab loop was the <b>slowest</b>?', o: ['Collection of the sample', 'Analysis in the lab', 'Transport and receiving', 'Printing the result'], a: 0,
        why: 'Median collection was 30 minutes versus 22 for analysis and 10 for transport. The analyser is steady; collection varies with nurse workload.' },
      { q: 'A potassium result of 6.8 is above the critical limit of 6.0. What should happen?', o: ['Wait for the doctor to see it on the next round', 'Email the result to the ward', 'The lab phones the doctor at once and logs the call', 'Repeat the test next morning'], a: 2,
        why: 'Critical values are pushed to a responsible clinician immediately, with the call logged and read back. Relying on someone to notice it on screen is a known safety risk.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Doctors at Aozora General say lab results “take forever”. Design a small turnaround-time report: which timestamps, which numbers, which breakdowns.',
      hint: 'Split the loop into its states and measure each gap, not just order-to-result.',
      solution: 'Timestamps per order: ordered, collected, received in lab, resulted, acknowledged. Report the median and 90th percentile for each gap (order→collect, collect→receive, receive→result, result→read), split by priority (urgent/routine), ward and hour of day. Show the trend by week. The first look usually shows collection or transport, not the analyser, as the slow and variable step.',
      lang: 'notes'
    }
  },
  'hc-hl7-fhir': {
    quiz: [
      { q: 'How many point-to-point interfaces do 8 systems need if each connects to every other?', o: ['8', '16', '28', '64'], a: 2,
        why: 'n × (n − 1) ÷ 2 = 8 × 7 ÷ 2 = 28. With an interface engine, each system connects once: 8 links.' },
      { q: 'Which HL7 v2 event means a patient was <b>admitted</b>?', o: ['ORU^R01', 'ADT^A01', 'ADT^A03', 'MSH-12'], a: 1,
        why: 'ADT^A01 is admit; ADT^A03 is discharge; ORU^R01 carries results; MSH-12 is the version field of the header.' },
      { q: 'In <code>PV1|1|I|W5^512^1</code>, what does the <b>I</b> in PV1-2 mean?', o: ['Inpatient', 'Insurance', 'ICU', 'Invalid'], a: 0,
        why: 'PV1-2 is the patient class; I = inpatient (O would be outpatient, E emergency). PV1-3 is the location: ward ^ room ^ bed.' },
      { q: 'Which statement about FHIR is right?', o: ['It replaced HL7 v2 everywhere in 2019', 'It only works inside one hospital', 'It uses pipe-delimited text like v2', 'It exposes resources such as Patient over a REST API with JSON'], a: 3,
        why: 'FHIR is resource-based and web-friendly (REST, JSON). Most hospitals still run v2 inside and add FHIR for apps and sharing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Aozora General will replace its lab system. Write the interface list you would prepare, with the columns and the first three rows.',
      hint: 'For each flow: which message, from where to where, what triggers it, and how many per day.',
      solution: 'Columns: interface, message type, direction, trigger, volume per day, code mapping needed, owner, test status. Rows: (1) ADT → LIS: ADT^A01/A02/A03/A08, on admit/transfer/discharge/update, ~60/day, ward codes, IT. (2) EHR → LIS: lab orders (ORM/OML), on order entry, ~1,200/day, test codes, lab. (3) LIS → EHR: ORU^R01 results, on verification, ~1,240/day, result codes and units, lab. Each row is tested end to end before go-live.',
      lang: 'notes'
    }
  },
  'hc-kpis': {
    quiz: [
      { q: '300 beds, 30 days, 7,830 occupied bed-days. What is the bed occupancy?', o: ['78.3%', '87.0%', '96.0%', '26.1%'], a: 1,
        why: '7,830 ÷ (300 × 30) = 7,830 ÷ 9,000 = 87.0%.' },
      { q: '7,830 inpatient days and 580 discharges. What is the ALOS?', o: ['13.5 days', '7.4 days', '26.1 days', '580 days'], a: 0,
        why: 'ALOS = inpatient days ÷ discharges = 7,830 ÷ 580 = 13.5 days.' },
      { q: 'Nine ER waits: 12, 18, 20, 22, 25, 27, 30, 35 and 190 minutes. Which number best describes the <b>typical</b> patient?', o: ['The mean, 42 minutes', 'The maximum, 190 minutes', 'The median, 25 minutes', 'The minimum, 12 minutes'], a: 2,
        why: 'The median is the middle value, 25. One 190-minute case pulls the mean up to 42; report the median and study the long cases separately.' },
      { q: 'About 19.3 patients are admitted per day and ALOS falls from 13.5 to 12.5 days. Roughly how many beds are freed?', o: ['1', '13', '29', '19'], a: 3,
        why: 'Patients in beds = admissions per day × ALOS. 19.3 × 1 day ≈ 19 fewer patients in beds on an average day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The board of Aozora General wants “one page of KPIs” each month. Pick five KPIs, give each a formula, a target and an owner.',
      hint: 'Cover beds, stay, waits, and one quality measure; check that each has data you can actually get.',
      solution: '1) Bed occupancy = occupied bed-days ÷ (beds × days); target 85–90%; bed manager. 2) ALOS = inpatient days ÷ discharges; target 12.0 days; discharge planning lead. 3) ER door-to-doctor, median and 90th percentile; target ≤ 30 min median; ER lead. 4) Outpatient wait from check-in to consult, median; target ≤ 45 min; outpatient manager. 5) 30-day readmission rate = readmissions ÷ discharges; target below last year; quality committee. Data from ADT events, ER and clinic timestamps, joined nightly in the data warehouse.',
      lang: 'notes'
    }
  }
});
