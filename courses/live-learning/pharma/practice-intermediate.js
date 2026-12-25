/* Pharmaceuticals track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (HP-205 trial, Kofu plant). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ph-trial-ops': {
    quiz: [
      { q: 'Sites screened 2,250 people and enrolled 1,800. What is the screen-failure rate?',
        o: ['80%', '25%', '20%', '45%'], a: 2,
        why: '2,250 − 1,800 = 450 failures; 450 ÷ 2,250 = 20%. 25% would be 450 ÷ 1,800, the wrong base.' },
      { q: 'A trial needs 2,400 patients. 1,800 are enrolled and sites now enrol 200 a month. How many more months are needed?',
        o: ['3 months', '9 months', '12 months', '6 months'], a: 0,
        why: '600 patients left ÷ 200 a month = 3 months.' },
      { q: 'What does a monitor (CRA) mainly do?',
        o: ['Approves the protocol for ethics', 'Randomises patients', 'Writes the statistical analysis', 'Checks trial data against the hospital’s source records'], a: 3,
        why: 'Monitors verify that what is in EDC matches the patient’s records and that the site follows the protocol and GCP.' },
      { q: 'Why does the time from last patient visit to database lock matter so much?',
        o: ['It is the only time queries can be raised', 'It sits on the critical path to the result and the filing', 'Patients are still being treated', 'Regulators set a fixed limit for it'], a: 1,
        why: 'Nothing can be analysed until the data is locked, so every week here delays the topline result and the filing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a 100-site trial, country A has 20 sites and enrols 0.8 patients per site per month; the plan assumed 2.0. Other countries are on plan. Write a short note to the study manager: the size of the problem and three actions.',
      hint: 'Compare actual and planned patients per month for country A, then think about sites, patients and criteria.',
      solution: 'Country A: 20 × 0.8 = 16 patients a month against 20 × 2.0 = 40 planned, a gap of 24 a month.\nActions: 1) ask the sites why (screen-failure reasons, staff, competing trials); 2) help find patients through referral networks and registries; 3) add sites in faster countries if country A does not improve within a set time.\nAlso check whether one criterion excludes many patients without a safety reason, and re-forecast the end date.',
      lang: 'notes'
    }
  },
  'ph-gmp-supply': {
    quiz: [
      { q: 'A plant made 200 batches; 24 had a deviation. What is right first time?',
        o: ['76%', '88%', '12%', '92%'], a: 1,
        why: '(200 − 24) ÷ 200 = 176 ÷ 200 = 88%.' },
      { q: 'Who decides whether a finished batch is released?',
        o: ['The production supervisor', 'The wholesaler', 'QA, after reviewing records, QC results and deviations', 'The QC lab alone, from its test results'], a: 2,
        why: 'QC provides test results, but QA owns the release decision after reviewing the whole batch story.' },
      { q: 'Of 5,000 orders, 4,700 arrived on time and in full. What is OTIF?',
        o: ['94%', '96%', '6%', '4,700'], a: 0,
        why: '4,700 ÷ 5,000 = 94%. OTIF counts only orders that are both on time and complete.' },
      { q: 'A mixer ran 5 minutes short because its screen was unclear. Which is the preventive action?',
        o: ['Re-test the batch', 'Reject the batch', 'Record the deviation', 'Redesign the screen and train operators'], a: 3,
        why: 'Re-testing or rejecting deals with this batch (correction). Changing the screen and training stops it happening again.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Release lead time is 14 days (10 days QC testing, 4 days QA review) against a target of 10. Propose two changes and estimate the new lead time.',
      hint: 'Look at each part separately: can lab work start earlier, and can review focus on exceptions?',
      solution: 'Change 1: plan QC lab capacity with the production schedule and test in-process samples earlier, cutting QC from 10 to 7 days.\nChange 2: review by exception with electronic batch records, cutting QA review from 4 to 2 days.\nNew lead time: 7 + 2 = 9 days, under the 10-day target. Check that right first time does not drop.',
      lang: 'notes'
    }
  },
  'ph-systems': {
    quiz: [
      { q: 'Which system randomises patients and sends drug kits to trial sites?',
        o: ['CTMS', 'IRT', 'EDC', 'RIM'], a: 1,
        why: 'IRT (interactive response technology) assigns treatments and manages trial drug supply. EDC holds patient data and CTMS tracks the trial.' },
      { q: 'In the lesson’s map, how many of the 10 systems are GxP?',
        o: ['8', '10', '5', '2'], a: 0,
        why: 'All but the ELN and the sales CRM affect patient safety, product quality or trial data, so 8 of 10 are GxP.' },
      { q: 'Why does a drug company need a product master?',
        o: ['To set NHI prices', 'To replace ERP', 'To store patient records', 'So every system means the same product and data can be joined'], a: 3,
        why: 'Without one code per product, site and country, you cannot join sales, supply and safety data or trace a batch.' },
      { q: 'A GxP system moves to a vendor’s cloud. Who is responsible for its validation?',
        o: ['Only the vendor', 'Nobody: cloud systems are exempt', 'The user company, using the vendor’s evidence where it can', 'The regulator'], a: 2,
        why: 'The company using the system stays accountable. It can rely on vendor documentation, but must validate for its own intended use.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Management wants one dashboard showing, per product: monthly sales, stock on hand and the number of serious adverse event cases. List the source systems, the key that joins them, and one GxP point to watch.',
      hint: 'Sales and stock come from one lane, safety from another. What code must match in both?',
      solution: 'Sources: ERP for sales and stock; the safety database for case counts.\nJoin key: the product code from the product master (and month).\nGxP point: the dashboard copies safety data, so access must be controlled and the numbers must be traceable to the validated safety database. The dashboard itself must not become the place where safety decisions are made.',
      lang: 'notes'
    }
  }
});
