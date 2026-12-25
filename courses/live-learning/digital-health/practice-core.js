/* Digital Health & Telemedicine track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. General education, not medical or legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dh-models': {
    quiz: [
      { q: 'An employer pays for a sleep app that its employees use for free. Which business model is this?', o: ['B2C', 'Provider tools', 'B2B2C', 'Fee-for-service'], a: 2,
        why: 'In B2B2C a business (the employer or insurer) pays, and its members or employees use the product. In B2C the user pays; provider tools are sold to clinics.' },
      { q: 'An app costs ¥980 a month and users stay 5 months on average. Ads cost ¥6,000 per paying user. What is the result per paying user?', o: ['A profit of ¥4,900', 'A loss of ¥1,100', 'A loss of ¥6,000', 'A profit of ¥5,020'], a: 1,
        why: 'LTV = ¥980 × 5 = ¥4,900. LTV − CAC = ¥4,900 − ¥6,000 = −¥1,100: every new paying user loses money.' },
      { q: 'An employer pays ¥600,000 a month for 2,000 employees, and 600 of them enrol. What does it pay per enrolled member?', o: ['¥300', '¥600', '¥1,000', '¥3,000'], a: 2,
        why: '¥600,000 ÷ 600 enrolled = ¥1,000 per enrolled member a month. Buyers look at this number, which is why enrolment drives renewals.' },
      { q: 'A clinic pays a monthly fee for online-visit software. How does the clinic mainly earn back that fee?', o: ['By selling patient data', 'By charging the software vendor', 'From the visits it bills to patients and insurance, and from staff time saved', 'From advertising inside the app'], a: 2,
        why: 'In the provider-tools model the clinic is paid for the care it gives. The software is a cost that must pay off through more visits, fewer no-shows or saved staff time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A founder wants to sell a stress-coaching app at ¥1,200 a month. Users stay 4 months; ads cost ¥5,500 per paying user. Check the unit economics and suggest one other model, with the first question its buyer will ask.',
      hint: 'Compute LTV = price × months and compare with CAC. Then think about who else gains when stress falls.',
      solution: 'LTV = ¥1,200 × 4 = ¥4,800, below the CAC of ¥5,500: each paying user loses about ¥700, before any other cost. B2C alone does not work unless retention or price rises a lot. Option: B2B2C, sold to employers per employee per month, because they gain from fewer sick days and less staff turnover. The buyer’s first question: how many employees will enrol and keep using it, and is there evidence it lowers absence or stress?',
      lang: 'notes'
    }
  },
  'dh-visit': {
    quiz: [
      { q: 'Which step comes right after booking in a typical online visit?', o: ['The video consult', 'Checking identity and insurance', 'Delivering the medicine', 'Sending the prescription'], a: 1,
        why: 'Before any care, the clinic confirms who the patient is and that their insurance is valid. Online, this replaces looking at a card at the front desk.' },
      { q: 'An in-person follow-up takes 120 minutes for the patient; the online one takes 25. Where does most of the saving come from?', o: ['A shorter consult with the doctor', 'Travel and waiting time', 'Faster payment', 'Fewer questions in the intake'], a: 1,
        why: 'Travel (40 min) disappears and waiting falls from 50 to 10 minutes. The consult itself is almost the same length (10 vs 8 minutes).' },
      { q: 'A patient sends a photo of a rash, and the doctor answers the next morning. What kind of telemedicine is this?', o: ['Synchronous', 'Asynchronous (store and forward)', 'Remote patient monitoring', 'Digital therapeutics'], a: 1,
        why: 'Asynchronous means the information is sent now and reviewed later. Synchronous means live interaction, such as a video call.' },
      { q: 'During a video consult the patient describes sudden chest pain. What should a well-designed service do?', o: ['Finish the video consult as booked', 'Send an e-prescription for pain relief', 'Switch to urgent in-person care right away', 'Ask the patient to book another online slot'], a: 2,
        why: 'Red-flag symptoms need urgent care, not a video call. Planning this exit from the online path is part of designing the service.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Midori Clinic’s online visits get bad reviews: “the doctor joined late and I never got my medicine”. List the chain steps you would check and one measure for each.',
      hint: 'Walk the seven steps from booking to delivery. Where can time be lost, and who owns each step?',
      solution: 'Booking: % of slots that start on time. ID and insurance: % of checks done before the slot. Intake: % completed before the call (late intake delays the doctor). Video: connection failures and minutes the patient waits in the virtual waiting room; is a staff member watching it? Prescription: time from the end of the call to the pharmacy receiving it. Pharmacy video: time to the explanation call. Delivery: % delivered by the promised day. Then fix the slowest step first, and give each step an owner.',
      lang: 'notes'
    }
  },
  'dh-landscape': {
    quiz: [
      { q: 'Which statement about telehealth and telemedicine is right?', o: ['They are two names for exactly the same thing', 'Telemedicine is the wider term', 'Telehealth is wider; telemedicine is diagnosis and treatment at a distance', 'Telehealth only means phone calls'], a: 2,
        why: 'Telemedicine is clinical care at a distance. Telehealth also covers remote education, monitoring and admin.' },
      { q: 'A smartphone programme that treats insomnia, tested in trials and prescribed by doctors, is best called…', o: ['A wellness app', 'A PHR', 'Digital therapeutics (DTx)', 'Clinical software'], a: 2,
        why: 'Digital therapeutics are software that treats a disease, backed by clinical evidence and usually approved like a medical device.' },
      { q: 'Two watches use the same pulse sensor. Which one is most likely regulated as a medical device?', o: ['The one sold in more countries', 'The one that claims to detect an irregular heart rhythm', 'The one with the bigger screen', 'The one that also counts steps'], a: 1,
        why: 'The intended use and its claims decide, not the hardware. A claim to detect a heart rhythm problem is a medical claim.' },
      { q: 'What is a PHR?', o: ['A hospital’s billing system', 'A personal health record the patient controls', 'A rule for prescriptions', 'A type of wearable sensor'], a: 1,
        why: 'A personal health record is the patient’s own collection of their health data, such as check-up results, medicines and readings.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client’s diet app plans this store text: “Lose weight and reverse type 2 diabetes in 12 weeks.” Place the app on the map before and after this text, and say what you would advise.',
      hint: 'Which part of the sentence is a wellness claim, and which part is a claim to treat a disease?',
      solution: '“Lose weight” fits a wellness app: bottom left, used by consumers. “Reverse type 2 diabetes” is a claim to treat a disease, which moves the app above the line, where it may count as a medical device that needs evidence and approval. Advice: either remove the disease claim and keep wellness wording, or plan a regulated product with clinical evidence. Have product, marketing and a regulatory expert review every claim, including ads and app-store text.',
      lang: 'notes'
    }
  }
});
