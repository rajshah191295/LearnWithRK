/* Healthcare Data & Privacy track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hdp-case-rwd': {
    quiz: [
      { q: 'Hikari Pharma asked for 12 fields. What should happen first?', o: ['Send them all under a strong contract', 'Ask what question they want answered and drop fields it does not need', 'Encrypt the file and send it', 'Refuse the request'], a: 1,
        why: 'Start from the question. Here 7 of 12 fields were needed, and 3 of those were coarsened.' },
      { q: 'The weighted totals were 25, 23 and 28. Which route won?', o: ['Consent', 'In-house anonymised', 'Opt-out', 'Certified producer'], a: 3,
        why: 'The certified producer route scored 28: lawful, wide coverage and enough detail. Consent scored well on trust but poorly on coverage.' },
      { q: 'Why did consent score low on coverage?', o: ['Most past patients cannot be reached to ask', 'Consent is not allowed in Japan', 'Consent forms are too short', 'Pharma companies cannot receive consented data'], a: 0,
        why: 'For five years of past records, asking every patient is slow and reaches only some of them.' },
      { q: 'The client asks to add doctors’ notes “because our AI can read them”. Best reply?', o: ['Yes, AI makes it safe', 'Yes, if the file is encrypted', 'No: free text holds identifiers and is not needed for the question', 'Only on weekends'], a: 2,
        why: 'Free-text notes often contain names, places and jobs. Push back with the reason, and offer what does answer the question.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An insurer asks a hospital group for claims and lab data to price a new diabetes product. Write the first three questions you ask, and one reason you might say no.',
      hint: 'Purpose, minimum data, legal route, and whether the use could harm patients.',
      solution: 'Questions: (1) What exact question do you need answered, and can aggregate statistics answer it? (2) Which fields are truly needed, at what level of detail? (3) Which legal route do you propose, and will you accept contract limits and audits?\nReason to say no: using patients’ own health data to price insurance could lead to discrimination against them, which breaks the context the data was given in; offer published aggregate statistics instead.',
      lang: 'notes'
    }
  },
  'hdp-japan-dx': {
    quiz: [
      { q: 'What replaced new issuance of old-style health insurance cards in Japan from December 2024?', o: ['Paper letters from the city', 'The My Number card used as the insurance card', 'A smartphone app only', 'Fingerprint scans'], a: 1,
        why: 'The My Number card works as the insurance card. People without that setup get a certificate to confirm eligibility.' },
      { q: 'When does the doctor see a patient’s past medicines through the national system?', o: ['Always, automatically', 'Only if the patient agrees at the terminal', 'Only for patients over 75', 'Never'], a: 1,
        why: 'The terminal asks the patient each visit whether to share past medicines and check-up results with this clinic.' },
      { q: 'At fictional Aoba Clinic, 840 of 1,200 visits used the card, and 714 of those agreed to share. What share agreed?', o: ['85%', '70%', '60%', '59%'], a: 0,
        why: '714 ÷ 840 = 85%. (And 840 ÷ 1,200 = 70% used the card.)' },
      { q: 'What did the 2023 wrong-link cases teach?', o: ['Cards should not have photos', 'Paper is always safer', 'National systems are illegal', 'Data quality is privacy: a wrong link shows one person’s data to another'], a: 3,
        why: 'Wrong matching exposes health data to the wrong person. Match on several fields and check manual entries.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas company wants to sell its patient-intake tablet app to small Japanese clinics. List five things it must get right for this market.',
      hint: 'Think about guidelines, standards, language, clinic size and national services.',
      solution: '1. Follow the security guidelines for vendors (METI/MIC) and help clinics meet the MHLW guideline.\n2. Use standard formats such as HL7 FHIR where possible, and fit with online eligibility checks at reception.\n3. Clear, plain Japanese for consent and privacy text.\n4. Simple setup and Japanese-language support for clinics with no IT staff.\n5. Access logs, data stored and deleted as the contract says, and no reuse of patient data for its own purposes without a lawful route.',
      lang: 'notes'
    }
  },
  'hdp-pia': {
    quiz: [
      { q: 'In the PIA, how was each risk scored?', o: ['Likelihood + impact', 'Number of users', 'Likelihood × impact, 1–3 each', 'Cost of the fix'], a: 2,
        why: 'Each risk gets likelihood × impact on a 1–3 scale, so scores run from 1 to 9; 6 or more counts as high.' },
      { q: 'Which risk scored highest before controls?', o: ['Advert SDK sending data out (3 × 3 = 9)', 'Lost phone (2 × 2 = 4)', 'Data kept forever (3 × 2 = 6)', 'AI coach advice (2 × 3 = 6)'], a: 0,
        why: 'Ad and analytics libraries in a health app can reveal a condition to outside networks.' },
      { q: 'What happened to the total score after controls?', o: ['31 → 24', '31 → 11', '11 → 31', 'It stayed the same'], a: 1,
        why: 'The five scores fell from 9, 6, 6, 4, 6 (31) to 3, 2, 3, 2, 1 (11), and no risk stayed high.' },
      { q: 'When should the PIA be reviewed?', o: ['Never, once signed', 'Only after a lawsuit', 'Every ten years', 'When the data, purpose or a vendor changes, or after an incident'], a: 3,
        why: 'A PIA is a living document. Review triggers keep it true to the product as it changes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A clinic wants to send appointment reminders by LINE message that include the department name (for example “Psychiatry, 10:00”). List two risks, score them (likelihood × impact, 1–3), and give one control for each.',
      hint: 'Who else might see a phone’s message preview? What does a department name reveal?',
      solution: 'R1: message preview on a lock screen reveals a sensitive department to family or colleagues. 3 × 3 = 9. Control: no department or doctor name in the message, only “You have an appointment tomorrow at 10:00”, with details after login. After: 1 × 2 = 2.\nR2: message sent to the wrong account after a number change. 2 × 3 = 6. Control: confirm the account at each visit and let patients opt out of message reminders. After: 1 × 2 = 2.',
      lang: 'notes'
    }
  }
});
