/* Elderly & Nursing Care track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ec-rules': {
    quiz: [
      { q: 'How often is a care service licence (指定) renewed?', o: ['Every year', 'Every 3 years', 'Never', 'Every 6 years'], a: 3,
        why: 'Licences are given per service by the prefecture or city and renewed every 6 years.' },
      { q: 'An intensive care home has 60 residents. What is the minimum care and nursing staff?', o: ['20 full-time equivalents', '10', '30', '60'], a: 0,
        why: 'At least 1 care or nursing staff per 3 residents: 60 ÷ 3 = 20 full-time equivalents.' },
      { q: 'Kaze Day Service claimed 150,000 units a month while short of staff. What should it have claimed?', o: ['150,000', '45,000', '105,000', '135,000'], a: 2,
        why: 'Short of staff, the fee falls to 70%: 150,000 × 70% = 105,000. The overpaid 45,000 a month goes back.' },
      { q: 'What starts an audit (監査), as opposed to guidance?', o: ['A new manager', 'Signs of fraud, abuse or serious breaches', 'The end of the year', 'A fee revision'], a: 1,
        why: 'Guidance is planned; an audit is started by signs of serious problems and can lead to penalties.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the new manager of a day service. Guidance is in two months. List five records you would check first.',
      hint: 'Think about what officials compare: staff, plans, care given and add-ons.',
      solution: '1. Staff rotas against the staff standard for every day, not just on average.\n2. Staff qualifications and training records.\n3. Signed care plans and service plans for every user.\n4. Daily care records that match each claim.\n5. Proof for every add-on claimed (e.g. bathing, rehab, staff pay).\nFix gaps now; report and correct any past overpayment.',
      lang: 'notes'
    }
  },
  'ec-risk': {
    quiz: [
      { q: 'Sakura Home: 12 incidents in 2,400 resident-days. What is the rate per 1,000 resident-days?', o: ['12.0', '2.4', '0.5', '5.0'], a: 3,
        why: '12 ÷ 2,400 × 1,000 = 5.0. A rate lets you compare months and homes of different sizes.' },
      { q: 'Which is NOT one of the conditions for physical restraint?', o: ['The family asks for it', 'Urgent', 'No alternative', 'Temporary'], a: 0,
        why: 'All three of urgent, no alternative and temporary must be true. A family request alone is not enough.' },
      { q: 'What became required for every provider in April 2024?', o: ['A care robot', 'Abuse prevention measures and a BCP', 'A nurse on every shift', 'Video cameras in rooms'], a: 1,
        why: 'Abuse prevention (committee, guideline, training, a person in charge) and a BCP for infection and disaster; missing them reduces the fee.' },
      { q: 'A staff member suspects a colleague is rough with residents. What must they do?', o: ['Wait for proof', 'Talk only to the colleague', 'Report it to the city', 'Ask the family first'], a: 2,
        why: 'The Elder Abuse Prevention Act requires people in care who suspect abuse to report it to the municipality.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Half of Sakura Home’s falls happen between 01:00 and 05:00 on the way to the toilet. Propose four changes.',
      hint: 'Change the cause, not just the person: light, timing, equipment, staffing.',
      solution: '1. Night lights and clear paths between bed and toilet.\n2. Offer a toilet visit before sleep and at a set time at night.\n3. Bed sensors for residents with repeated falls, so staff arrive in time.\n4. Check medicines that cause dizziness with the doctor.\nTrack the fall rate by hour each month to see if it works.',
      lang: 'notes'
    }
  },
  'ec-tech': {
    quiz: [
      { q: 'Night checks fall from 200 to 62. By how much?', o: ['31%', '62%', '69%', '138%'], a: 2,
        why: '(200 − 62) ÷ 200 = 69% fewer room visits.' },
      { q: 'When is a bed-sensor pilot a success?', o: ['Fewer checks and no rise in falls', 'More alerts every night', 'Staff walk more', 'It costs less than ¥1M'], a: 0,
        why: 'Fewer checks help only if residents stay as safe; watch falls, sleep and staff time together.' },
      { q: 'What is the right role for an AI fall-risk score?', o: ['Decide care automatically', 'Replace the care plan', 'Rank staff performance', 'Flag people for the care team to review'], a: 3,
        why: 'AI suggests; the care team checks why, decides what to change and records it.' },
      { q: 'Voice input saves 20 minutes per shift across 24 shifts. How much a day?', o: ['240 minutes', '480 minutes', '44 minutes', '20 minutes'], a: 1,
        why: '(50 − 30) × 24 = 480 minutes, or 8 hours a day back for care.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A care home director wants “AI” because a neighbour home has it. Write a one-page pilot plan.',
      hint: 'Start from a measured problem, keep people in charge, and decide in advance how you will judge it.',
      solution: '1. Problem: measure night checks, falls and record time for two weeks.\n2. Choose one tool for that problem (e.g. bed sensors) and one floor.\n3. Explain it to residents, families and staff; get consent; limit who sees data.\n4. Run 3 months; staff decide on every alert.\n5. Judge: fewer checks, no more falls, staff opinion.\n6. Scale with training, or stop.',
      lang: 'notes'
    }
  }
});
