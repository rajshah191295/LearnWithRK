/* Digital Health & Telemedicine track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. General education, not medical or legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dh-rules': {
    quiz: [
      { q: 'Which three sets of rules does almost every online health feature meet?', o: ['Tax, labour and trade', 'Medical practice, medical devices and health data', 'Advertising, pricing and contracts', 'Hardware, networks and cloud'], a: 1,
        why: 'Ask of every feature: is a doctor practising through it, does it make a medical claim, and what health data does it touch?' },
      { q: 'In the IMDRF grid, software that treats or diagnoses a critical condition is in which category?', o: ['I', 'II', 'III', 'IV'], a: 3,
        why: 'Category IV is the highest: a wrong output can directly harm a patient in a critical state, so it needs the most evidence and review.' },
      { q: 'A pulse app adds the claim “flags a possible irregular rhythm for your doctor”. The code is unchanged. What happens?', o: ['Nothing: only code changes matter', 'The intended use changes, so it may now be a regulated medical device', 'It becomes a wellness app', 'Only the price must change'], a: 1,
        why: 'The intended use, shown in the claim, decides whether software is a medical device. The same code can fall on either side.' },
      { q: 'Under Japan’s APPI, what is generally needed before collecting health data such as a diagnosis?', o: ['Nothing, if the data is stored in Japan', 'The person’s consent', 'A doctor’s signature', 'Approval from the Ministry'], a: 1,
        why: 'Health data is “special care-required personal information” (要配慮個人情報), which generally needs the person’s consent to collect, with limited exceptions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sora Health plans three new features: a medication reminder, an AI that suggests a likely diagnosis from symptoms, and sharing step counts with an employer’s wellness challenge. For each, answer the three questions (practice, device, data) and name the first expert you would ask.',
      hint: 'Look at what each feature claims to do for health, whether a doctor is involved, and who receives the data.',
      solution: 'Reminder: practice no; device usually no if it only reminds what the doctor prescribed (check the claim); data yes, medicines are health data. First ask: privacy officer. Diagnosis suggestion: practice, it touches medical judgement; device yes, it is meant to diagnose, so likely regulated software with a risk category and evidence; data yes. First ask: regulatory expert, with a doctor. Employer sharing: practice no; device no; data yes, and sharing with an employer needs separate, freely given consent and only the minimum (e.g. team totals). First ask: privacy officer and legal.',
      lang: 'notes'
    }
  },
  'dh-privacy': {
    quiz: [
      { q: 'Why is a leaked diagnosis worse than a leaked password?', o: ['Diagnoses are longer', 'A diagnosis cannot be changed or reset, and can harm the person for years', 'Passwords are never valuable', 'Diagnoses are always public anyway'], a: 1,
        why: 'You can reset a password. A diagnosis stays true and can affect work, insurance and family life.' },
      { q: 'Names are kept in one store and clinical data in another, linked by an ID. What is this called?', o: ['Encryption', 'Anonymisation', 'Pseudonymisation', 'Backup'], a: 2,
        why: 'Pseudonymised data can be linked back with the key, so it is still personal data, but a leak of one store alone does far less harm.' },
      { q: 'At Sora Health, 3,000 of 12,000 exposed records had diagnoses. What share is that?', o: ['12%', '25%', '30%', '40%'], a: 1,
        why: '3,000 ÷ 12,000 = 25%. Those records drive the risk assessment and how the people affected are told.' },
      { q: 'What should happen first when a data leak is found?', o: ['Notify every customer by email', 'Contain it, for example by closing public access, and keep evidence', 'Delete all logs', 'Wait for the weekly meeting'], a: 1,
        why: 'Contain first to stop more harm, keep evidence for the assessment, then assess, notify within the legal deadlines and fix the cause.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new symptom-diary app asks for name, birth date, address, phone contacts, location all day and daily symptoms. Cut the data to what the purpose needs and design the access roles for doctor, support staff and engineers.',
      hint: 'Start from the purpose: a doctor reviews the symptom diary. Which fields does that need? Who needs to see names?',
      solution: 'Keep: name and birth date (to match the patient), daily symptoms, and a contact method for the clinic. Drop: phone contacts and all-day location, which the purpose does not need; ask for the address only if something is shipped. Store identity apart from the diary, linked by an ID. Roles: doctor sees the diaries of their own patients; support sees name and contact details but not symptoms; engineers see no patient data in production, only pseudonymised test data. Log every access and review unusual ones weekly.',
      lang: 'notes'
    }
  },
  'dh-ai': {
    quiz: [
      { q: 'Of 100 truly urgent messages, the AI flags 95. What is its sensitivity?', o: ['5%', '38%', '92%', '95%'], a: 3,
        why: 'Sensitivity = caught ÷ all urgent = 95 ÷ 100 = 95%. The other 5 urgent patients would be missed.' },
      { q: 'The AI flags 250 messages and 95 are truly urgent. What is its precision?', o: ['25%', '38%', '62%', '95%'], a: 1,
        why: 'Precision = true flags ÷ all flags = 95 ÷ 250 = 38%. Low precision is common when the event is rare.' },
      { q: 'In message triage, why might a team accept more false alarms?', o: ['False alarms are free', 'A missed emergency costs far more than a nurse checking an extra message', 'Nurses like more work', 'It makes the model faster'], a: 1,
        why: 'The threshold balances misses against false alarms. In triage the harm of a miss is greater, as long as nurses can handle the extra flags.' },
      { q: 'An AI scribe adds a drug that the doctor never prescribed. Which guardrail catches this?', o: ['A faster model', 'The doctor reads and edits every draft before signing', 'More recording time', 'Deleting the audio'], a: 1,
        why: 'AI drafts, a person decides. Tracking how often drafts need fixing also shows whether the tool is getting worse.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers Sora a new triage model: 2,000 test messages, 100 urgent, it flags 400 and catches 99. Compute sensitivity and precision, compare with the current model (95%, 38%), and say what you would ask before switching.',
      hint: 'Sensitivity = caught ÷ urgent; precision = caught ÷ flagged. Then think about nurse workload.',
      solution: 'New model: sensitivity = 99 ÷ 100 = 99%, precision = 99 ÷ 400 ≈ 25%. It misses 1 urgent message instead of 5, but nurses check 400 flags instead of 250, 150 more. Before switching ask: can the nurses review 400 flags in time, or will slower reviews delay the real urgent ones? What was the 1 miss? Was the test data like our patients? How will drift be monitored after launch? A short pilot with both models side by side would settle it.',
      lang: 'notes'
    }
  }
});
