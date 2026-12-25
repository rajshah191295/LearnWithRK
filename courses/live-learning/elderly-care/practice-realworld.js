/* Elderly & Nursing Care track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ec-pro-rollout': {
    quiz: [
      { q: 'Why did the project start with a time study?', o: ['To choose a vendor', 'To set a measured baseline for the business case', 'To find staff to dismiss', 'The law requires it'], a: 1,
        why: 'Minutes per task (105 per shift) proved the problem and later proved the result (50 per shift).' },
      { q: 'Net saving ¥400,000 a month, set-up ¥8,000,000. What is the payback?', o: ['20 months', '8 months', '40 months', '12 months'], a: 0,
        why: '¥8,000,000 ÷ ¥400,000 = 20 months.' },
      { q: 'Night staff said the sensors were to watch them. What worked?', o: ['Ignoring it', 'Making the sensors optional for residents', 'Limiting who sees data and stating it is never for blame', 'Paying a bonus'], a: 2,
        why: 'Answering each fear with a concrete change, and floor champions teaching their teams, built trust.' },
      { q: 'Which go-live timing is worst?', o: ['A Tuesday in mid-month', 'After the pilot review', 'A quiet week in June', 'Just before Golden Week, in the first ten days of the month'], a: 3,
        why: 'Long holidays leave few experts on site, and the first ten days are claim week.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Midori asks you to roll out to a 7th home that has weak Wi-Fi and two new managers. Write your go/no-go checklist.',
      hint: 'Think about network, people, records, claims and fallback.',
      solution: '1. Wi-Fi tested in every room and on every floor at night.\n2. A floor champion trained on each floor; managers trained first.\n3. All residents’ plans and levels loaded and checked.\n4. Paper fallback sheets printed and a drill done.\n5. Not before a holiday or in claim week.\n6. Two weeks of paper and tablets side by side; claims checked against plans.',
      lang: 'notes'
    }
  },
  'ec-pro-market': {
    quiz: [
      { q: 'What is the “2025 problem”?', o: ['The next fee revision', 'A new tax', 'All baby boomers are 75 or older', 'The end of care insurance'], a: 2,
        why: 'The large post-war generation (団塊の世代) all passed 75 by 2025, when care needs rise sharply.' },
      { q: 'About how many more care workers does the ministry estimate are needed by 2040 than in 2022?', o: ['About 570,000', 'About 57,000', 'About 2.7 million', 'None'], a: 0,
        why: 'About 2.72 million needed in 2040 versus about 2.15 million working in 2022: roughly 570,000 more.' },
      { q: 'The average monthly premium for 65+ went from ¥2,911 to ¥6,225. About how many times higher?', o: ['1.5×', '3×', '4×', '2.1×'], a: 3,
        why: '6,225 ÷ 2,911 ≈ 2.1.' },
      { q: 'Community-based integrated care aims to provide services within about…', o: ['5 minutes', '30 minutes', '2 hours', 'one prefecture'], a: 1,
        why: 'Housing, medical care, care, prevention and daily-life support within about 30 minutes of home.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An IT company wants to enter Japan’s care market. Suggest three product ideas and the main risk of each.',
      hint: 'Start from the scarce resource: people’s time. Remember prices for insured care are fixed.',
      solution: '1. Voice-first care records → risk: accuracy and privacy; needs strong testing in Japanese.\n2. Shift and route planning for home help → risk: small offices have little budget; price per user.\n3. Japanese-learning and onboarding app for foreign care workers → risk: must fit each visa route and care vocabulary.\nIn all: sell time saved, not features.',
      lang: 'notes'
    }
  },
  'ec-pro-incident': {
    quiz: [
      { q: 'Returned lines jump from 432 to 3,240. How many extra?', o: ['3,240', '2,808', '432', '3,672'], a: 1,
        why: '3,240 − 432 = 2,808 extra returned lines.' },
      { q: 'Why is a billing bug so serious for care providers?', o: ['Their cash arrives a month later, on top of the normal two-month wait', 'They must close for a day', 'Users stop paying copays', 'Staff lose their licence'], a: 0,
        why: '2,808 lines × ¥60,000 ≈ ¥168M arrives a month late; small offices may struggle to pay wages.' },
      { q: 'What is the recovery deadline for corrected claims?', o: ['The end of the year', 'The next fee revision', 'Within 24 hours', 'The next 10th'], a: 3,
        why: 'Claims go to the federation by the 10th; missing it delays cash another month.' },
      { q: 'What was the root cause found by the five whys?', o: ['A careless engineer', 'The federation', 'A release process that did not test every tier', 'The clients'], a: 2,
        why: 'The mapping bug was the trigger; the process gap let it through. A blameless review fixes the process.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the first message to Tsubasa’s 300 clients, in five short lines.',
      hint: 'Own the error, be specific, give the date money arrives and a contact.',
      solution: '1. We made an error in our fee table after the revision; some claims were returned.\n2. You can see your affected claims on the “Returned” screen today.\n3. Press “Rebuild and resend” before the 10th; we will call if you need help.\n4. Corrected claims will be paid one month later than usual.\n5. We apologise; we are adding tests for every tier and will share our review.',
      lang: 'notes'
    }
  }
});
