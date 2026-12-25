/* Digital Health & Telemedicine track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. General education, not medical or legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dh-pro-clinic': {
    quiz: [
      { q: 'Hikari Clinics sees 9,000 chronic patients a month and 30% live more than 30 minutes away. How many is that?', o: ['900', '1,500', '2,700', '3,000'], a: 2,
        why: '9,000 × 30% = 2,700. The target of 1,500 online follow-ups is a little over half of this group.' },
      { q: 'Which part did the team decide to build rather than buy?', o: ['The video platform', 'The link to the clinic records and booking rules', 'The cloud servers', 'The patients’ phones'], a: 1,
        why: 'Buy what is common and proven; build only what makes the client different, here the link to its own records and booking rules.' },
      { q: 'In the pilot, 600 visits were booked and 552 held. What share was held?', o: ['88%', '90%', '92%', '95%'], a: 2,
        why: '552 ÷ 600 = 92%. The other 48 visits each have a cause to find and fix before scaling.' },
      { q: 'What did the team find made the pilot work best?', o: ['A faster video codec', 'Front-desk staff who explained, booked and ran test calls', 'A bigger marketing budget', 'Removing in-person visits'], a: 1,
        why: 'The people around the doctor drive adoption: they explain the service, book the next visit online and help older patients test the call.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hikari asks you to add online visits for a 9th clinic in a rural town where 60% of its 1,200 chronic patients live far away. Write the target, the pilot plan and two success measures for the go/no-go review.',
      hint: 'Use the same method: size the far-away group, set a share as the target, keep the pilot short, agree measures in advance.',
      solution: 'Far away: 1,200 × 60% = 720 patients. Target: about half, 360 online follow-ups a month, reached gradually. Pilot: 8 weeks with two doctors and one trained front-desk person; test calls for every first-time patient, family welcome. Success measures agreed before the pilot: at least 90% of booked online visits held, and no-shows lower than in person. Also watch switches to in-person care and patient feedback. Review at week 8, then decide.',
      lang: 'notes'
    }
  },
  'dh-pro-japan': {
    quiz: [
      { q: 'Roughly what share of people in Japan are 65 or older?', o: ['About 1 in 10', 'About 3 in 10', 'About half', 'About 7 in 10'], a: 1,
        why: 'About 3 in 10 people in Japan are 65 or older, one of the highest shares in the world.' },
      { q: 'A working-age adult has a covered visit that costs ¥10,000. What do they usually pay at the counter?', o: ['¥1,000', '¥2,000', '¥3,000', '¥10,000'], a: 2,
        why: 'Working-age adults usually pay 30%: ¥3,000. Insurance pays the other ¥7,000.' },
      { q: 'What sets the price of covered care in Japan?', o: ['Each clinic freely', 'The national fee schedule (診療報酬)', 'The patient’s employer', 'App stores'], a: 1,
        why: 'The national fee schedule sets what clinics are paid for each covered service and is revised every two years.' },
      { q: 'Which building block lets a clinic check a patient’s insurance online?', o: ['The My Number card used as the insurance card', 'A paper referral letter', 'A fax from the insurer', 'The patient’s bank card'], a: 0,
        why: 'The My Number card works as the health insurance card (マイナ保険証), so eligibility can be checked online.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign sleep-coaching app wants to launch in Japan next year. Write a one-page entry plan: who could pay, what to localise, which rules to check, and one partner type.',
      hint: 'Walk through the lesson: payers in Japan, older users, data rules, the medical device question, partners.',
      solution: 'Payers: health insurance societies and employers (B2B2C prevention programmes), with self-pay as a second channel; covered care only if it becomes an approved prescription app. Localise: Japanese screens, content and phone support; larger text and family help for older users. Rules: APPI (sleep and health data are sensitive; get consent), the security guidelines for medical information if working with clinics, and a check of every claim so it stays wellness unless approval is planned. Partner: a health insurance society or an occupational health provider that already reaches employees.',
      lang: 'notes'
    }
  },
  'dh-pro-incident': {
    quiz: [
      { q: 'Video calls fail in every clinic. What should happen within the first 15 minutes?', o: ['Wait for the vendor to email', 'Declare an incident, name one lead and switch clinics to the fallback', 'Cancel all appointments for the week', 'Start the postmortem'], a: 1,
        why: 'A named lead makes fast decisions, and the fallback keeps patients cared for while the cause is found.' },
      { q: 'The outage ran from 09:10 to 10:05. How long was it?', o: ['45 minutes', '50 minutes', '55 minutes', '65 minutes'], a: 2,
        why: 'From 09:10 to 10:05 is 55 minutes.' },
      { q: 'Why did the team call 6 rebooked patients the same day?', o: ['To sell them a new plan', 'They had under a week of medicine, so rebooking alone could harm them', 'To test the new certificate', 'Because the law requires calling all patients'], a: 1,
        why: 'An outage is a care problem first. A clinical risk check finds patients who cannot wait, such as those about to run out of medicine.' },
      { q: 'Which is the best postmortem action?', o: ['Tell the engineer to be more careful', 'A certificate list with owners and alerts 30 days before expiry', 'Switch vendors at once', 'Stop online visits'], a: 1,
        why: 'Good actions fix the system that allowed the mistake, have an owner and a date, and prevent the whole class of problem.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a one-page runbook for clinic staff for the next time online visits fail. Include who to call, what to tell waiting patients, how to decide who cannot wait, and when to tell patients it is fixed.',
      hint: 'Think of the first 15 minutes from a front-desk view, then the clinical risk check, then recovery.',
      solution: '1) Notice: if two calls fail in 5 minutes, call the IT help desk, which declares the incident. 2) Waiting patients: call each one; offer to wait 30 minutes, rebook with a priority slot, or come in; use the prepared script and apologise. 3) Who cannot wait: the doctor checks today’s list for red-flag symptoms, under a week of medicine, or test results due; call them first. 4) Updates: the incident lead sends a status every 15 minutes. 5) Recovery: after a real test call works, message patients still waiting, and log every affected visit for the postmortem.',
      lang: 'notes'
    }
  }
});
