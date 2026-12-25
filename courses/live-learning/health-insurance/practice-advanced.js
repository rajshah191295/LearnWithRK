/* Health Insurance & Claims track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples; Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hik-review': {
    quiz: [
      { q: 'What does a 突合 check compare?',
        o: ['One patient’s claims across several months', 'A clinic’s claim with the pharmacy claim from its prescription', 'Two clinics in the same town', 'The claim with the patient’s tax record'], a: 1,
        why: '突合 matches the clinic’s claim with the pharmacy’s. Checking one patient across months is 縦覧.' },
      { q: 'Of 10,000 claims, computer checks flag 600. People then reduce 120 and return 60. What share of all claims was reduced?',
        o: ['20%', '6%', '1.2%', '0.6%'], a: 2,
        why: '120 ÷ 10,000 = 1.2%. 20% is 120 ÷ 600, the share of flagged claims; 0.6% is the return rate.' },
      { q: 'Clinic K orders test T at 46% of visits; similar clinics are near 12%. What is the best next step?',
        o: ['Ask for the reason and look at records before deciding', 'Report it as fraud at once', 'Reduce all of its claims for test T', 'Ignore it, because each claim passed'], a: 0,
        why: 'An outlier raises a question. It may have special patients or a process mistake; compare with truly similar clinics and ask first.' },
      { q: 'Which body can give guidance to providers and audit them?',
        o: ['The patient’s employer', 'The national tax office', 'Private insurers', 'The regional health bureaus (地方厚生局)'], a: 3,
        why: 'The regional health bureaus carry out guidance (指導) and audits (監査) of insured providers; serious cases can lose the right to bill insurance.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You help a clinic set up its own pre-check before claims go out by the 10th. List four rules it should run, one for each kind of check in the lesson, with a one-line example each.',
      hint: 'Use the four checks: basics, medical rules, matching with pharmacy claims, and checks across months.',
      solution: '1. Basics: every claim has a valid insurer number, member number and a diagnosis; block if missing.\n2. Medical rules: every drug and test has a diagnosis it is approved for; flag items with none.\n3. Matching (突合): every prescription issued fits a diagnosis on the clinic’s own claim.\n4. Across months (縦覧): a test limited to once in a set period is not billed again too soon for the same patient.',
      lang: 'notes'
    }
  },
  'hik-digital': {
    quiz: [
      { q: 'Since when have new paper health insurance cards no longer been issued?',
        o: ['October 2021', 'April 2023', 'December 2024', 'They are still issued'], a: 2,
        why: 'New paper cards stopped in December 2024, and the last old ones expired by December 2025. The linked My Number card is now the normal way.' },
      { q: 'A person has no My Number card linked for insurance. How do they prove cover?',
        o: ['With a 資格確認書 sent by their insurer', 'They lose their insurance', 'They must pay in full and claim later every time', 'With their driver’s licence'], a: 0,
        why: 'Insurers send a certificate of eligibility (資格確認書). Insurance does not depend on having the card.' },
      { q: 'Aozora’s eligibility returns fell from 12 to 4 per 1,000 claims. By how much did they fall?',
        o: ['8%', '33%', '75%', 'About 67%'], a: 3,
        why: '(12 − 4) ÷ 12 ≈ 67%. 8 is the fall in claims per 1,000, not a percentage.' },
      { q: 'What was the main lesson of the 2023 cases of records linked to the wrong person?',
        o: ['Paper cards are safer', 'Match on several keys and treat linking as a controlled process', 'Patients should not give consent', 'Clinics should stop online checks'], a: 1,
        why: 'Wrong links came partly from manual entry and weak matching. Strong matching, data-quality checks and controls are the fix.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The card reader at Aozora Clinic’s reception stops working on a busy Monday morning. Write the clinic’s 4-step fallback procedure.',
      hint: 'Think about how to confirm cover without the reader, how to bill, and what to do once it works again.',
      solution: '1. Ask for other proof of cover: the patient’s 資格確認書, or the details shown in the My Number app if available.\n2. Record the insurer and member details by hand and treat the patient as normal, charging the usual co-payment.\n3. Report the fault to the vendor at once and note which patients were seen without an online check.\n4. When the reader works again, run online checks for those patients before the monthly claims go out, and fix any wrong insurer details.',
      lang: 'notes'
    }
  },
  'hik-ai': {
    quiz: [
      { q: 'The model flags 300 claims and 80 of them are really wrong. What is its precision?',
        o: ['About 27%', '80%', '3%', '30%'], a: 0,
        why: 'Precision = caught ÷ flagged = 80 ÷ 300 ≈ 27%. 80% is the recall (80 of the 100 wrong claims).' },
      { q: 'With the looser threshold the model flags 600 and catches 92 of 100 wrong claims. What happens?',
        o: ['Both precision and recall rise', 'Precision rises, recall falls', 'Recall rises to 92%, precision falls to about 15%', 'Nothing changes'], a: 2,
        why: 'Flagging more catches more wrong claims (92%) but most flags are false alarms: 92 ÷ 600 ≈ 15%.' },
      { q: 'Why can a model trained on past review decisions be biased?',
        o: ['Computers cannot read Japanese', 'It repeats what past reviewers chose to look at and missed', 'Past decisions are always correct', 'Bias only affects image models'], a: 1,
        why: 'Labels come from past reviews. If reviewers rarely checked some clinic types, the model learns that blind spot.' },
      { q: 'Who should make the final decision to reduce a claim the model flagged?',
        o: ['The model, to save time', 'The patient', 'The IT vendor', 'A human reviewer who can see the reason and overrule'], a: 3,
        why: 'The model ranks where to look; a person decides and must be able to explain the decision to the clinic.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your review team can check 300 flagged claims a month. A manager wants the looser threshold “to catch more”. Using the lesson’s table, write 3–4 sentences recommending a threshold.',
      hint: 'Compare the number of flags at each threshold with the team’s capacity, and what happens to the flags nobody checks.',
      solution: 'The looser threshold makes 600 flags, twice what the team can check, so half would be left unchecked and only about 15% of flags are real. The chosen threshold gives 300 flags, exactly our capacity, with 27% precision and 80% recall. I recommend keeping it, sorting flags by score so the riskiest are checked first, and asking for more reviewers if the business wants higher recall.',
      lang: 'notes'
    }
  }
});
