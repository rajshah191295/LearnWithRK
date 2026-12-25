/* Healthcare Data & Privacy track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hdp-why-special': {
    quiz: [
      { q: 'Why is a leaked diagnosis worse than a leaked password?', o: ['Diagnoses are longer, so they take more storage', 'A password can be reset, but a diagnosis stays true for life', 'Passwords are never stolen in health systems', 'Diagnoses are always encrypted'], a: 1,
        why: 'Most leaked data can be made useless again (new password, new card). Health facts cannot be changed, so the harm can only be prevented, not undone.' },
      { q: 'Hana takes a genetic test. Who else can the result say something about?', o: ['Only Hana', 'Only her doctor', 'Her relatives, such as parents, siblings and children', 'Nobody, because genes are random'], a: 2,
        why: 'Relatives share much of their DNA, so one person’s genetic result also reveals something about family members who never agreed to the test.' },
      { q: 'Which flow of Hana’s diagnosis breaks the context it was shared in?', o: ['Her doctor sends a prescription to the pharmacist', 'A researcher studies it with a legal basis and safeguards', 'The clinic sends a claim to her public insurer', 'The clinic tells her employer'], a: 3,
        why: 'Privacy is about context. Care and billing are expected flows. Her employer has no care role, so that flow breaks her trust.' },
      { q: 'What is health data called under Japan’s APPI?', o: ['要配慮個人情報 (special care-required personal information)', '匿名加工情報 (anonymously processed information)', 'Public information', 'Business information'], a: 0,
        why: 'Medical history and health check results are 要配慮個人情報. Getting this kind of data generally needs the person’s prior consent.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A product manager wants to add a “share my health summary” button that posts a user’s conditions to social media by default. List three reasons, from this lesson, to change the design.',
      hint: 'Think about what cannot be undone, who else is affected, and context.',
      solution: '1. A posted diagnosis can never be taken back: once copied, it stays true and public for life.\n2. Context: friends, employers and insurers may see it, which can lead to discrimination or stigma.\n3. It is 要配慮個人情報, so sharing by default is wrong: make it off by default, let users choose exactly what to share, and show a preview before posting.',
      lang: 'notes'
    }
  },
  'hdp-data-journey': {
    quiz: [
      { q: 'Which of these is primary use of Hana’s record?', o: ['A pharma company studies diabetes drugs', 'The clinic sends her monthly claim to her insurer', 'An AI firm trains a model', 'A university builds a registry'], a: 1,
        why: 'Primary use is the reason the data was collected: treating the patient and billing for that treatment. The others are secondary use.' },
      { q: 'In the lesson, one visit created 30 data points. Which group was the largest?', o: ['Vital signs (5)', 'Claim lines (8)', 'Lab results (12)', 'Prescriptions (3)'], a: 2,
        why: 'Lab results were 12 of the 30 points. Small visits still create many records across several systems.' },
      { q: 'Why does every extra copy of a record matter?', o: ['Each copy is another place it can leak or be misused', 'Copies make the original record less accurate', 'Copies are always illegal', 'It only matters for paper records'], a: 0,
        why: 'Every hop and copy is a risk point. Each one needs a legal basis, a contract and security, and fewer copies means less risk.' },
      { q: 'What is real-world data (RWD)?', o: ['Data from a clinical trial', 'Made-up data for testing', 'Data from routine care, claims or devices', 'Data published by the government only'], a: 2,
        why: 'RWD comes from everyday care, claims and devices, unlike data collected under a trial protocol. Pharma companies license it, usually de-identified.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draw (in text) the journey of one blood test at Aoba Clinic, from the order to the data warehouse. Mark each hop as primary or secondary use.',
      hint: 'Start at the doctor’s order, then the lab, the result in the EHR, the claim, and the warehouse copy.',
      solution: 'Doctor orders the test in the EHR → lab receives sample + ID (primary: care) → result returns to the EHR (primary) → test appears on the monthly claim to the insurer (primary: billing) → nightly copy to the hospital warehouse (secondary: quality and management reports) → any research extract from the warehouse (secondary: needs its own basis and safeguards).',
      lang: 'notes'
    }
  },
  'hdp-identifiers': {
    quiz: [
      { q: 'Which value is a quasi-identifier?', o: ['Insurance number', 'Full name', 'Birth date', 'My Number'], a: 2,
        why: 'Many people share a birth date, but combined with sex and postcode it often points to one person. The other three are direct identifiers.' },
      { q: 'In the six-row table, how many rows were unique on birth year + sex?', o: ['6', '4', '2', '0'], a: 1,
        why: 'With exact birth dates all 6 rows were unique; with birth year + sex, 4 still were; with the decade, only 2.' },
      { q: 'A team removed names and insurance numbers. What is the main remaining risk?', o: ['The file is too large', 'Diagnoses become inaccurate', 'Nothing: the data is anonymous', 'Quasi-identifiers can be linked to a public source to put names back'], a: 3,
        why: 'This is a linkage attack: joining on birth date, sex and postcode with a newsletter or other public list can recover the name.' },
      { q: 'Where can identifiers hide even after columns are cleaned?', o: ['In free-text notes and images', 'Only in the name column', 'In the table header', 'Nowhere'], a: 0,
        why: 'Doctors write names, places and jobs into notes, scans can show faces, and device data carries serial numbers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Classify each column of this export as direct identifier, quasi-identifier or sensitive attribute: patient name, age, postcode, visit date, phone, HbA1c, job, doctor’s note.',
      hint: 'Ask: does it name one person alone? Does it help in combination? Is it the private fact?',
      solution: 'Direct: patient name, phone.\nQuasi: age, postcode, visit date, job.\nSensitive: HbA1c.\nDoctor’s note: treat as both, it can contain identifiers and sensitive facts; remove it or review it by hand before sharing.',
      lang: 'notes'
    }
  },
  'hdp-roles': {
    quiz: [
      { q: 'A cloud EHR vendor runs the hospital’s system for the hospital’s purpose. In Japan this is…', o: ['Third-party provision', 'Entrustment (委託)', 'Joint use', 'Anonymisation'], a: 1,
        why: 'Handing data to a vendor for your own purpose is entrustment. It does not need patient consent for the handover, but the hospital must supervise the vendor.' },
      { q: 'The same vendor wants to use the data to train its own AI product. What changes?', o: ['Nothing, the contract already covers it', 'Only the price changes', 'It is now the vendor’s own purpose, so it is no longer entrustment', 'The regulator must run the training'], a: 2,
        why: 'Using data for its own product goes beyond the hospital’s purpose. That needs another legal route, such as consent or properly anonymised data.' },
      { q: 'Which route is NOT allowed for giving health data to a third party in Japan?', o: ['The person’s consent', 'Properly anonymised data', 'A special law such as the Next-Generation Medical Infrastructure Act', 'The APPI opt-out route'], a: 3,
        why: 'For 要配慮個人情報, the APPI opt-out route for third-party provision is not allowed.' },
      { q: 'Which body is Japan’s privacy regulator?', o: ['The Personal Information Protection Commission (PPC)', 'The Ministry of Finance', 'The national police', 'The Japan Medical Association'], a: 0,
        why: 'The PPC (個人情報保護委員会) supervises the APPI and receives reports when health data leaks. The health ministry adds guidelines for medical systems.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Aoba Clinic has four flows: (1) a lab company tests samples, (2) a sister clinic in the same group, announced in advance, sees shared records, (3) a university wants records for its own study, (4) a billing vendor wants to sell trend reports. Name the route for each.',
      hint: 'Whose purpose is it? Was the partner announced in advance?',
      solution: '(1) Entrustment: the lab works for the clinic’s purpose; supervise with a contract.\n(2) Joint use, if partners, items, purpose and the responsible party were announced in advance.\n(3) Third-party provision: needs consent or another legal route such as research rules or anonymised data.\n(4) Not allowed under the entrustment contract: it is the vendor’s own purpose; stop it or find a lawful route.',
      lang: 'notes'
    }
  }
});
