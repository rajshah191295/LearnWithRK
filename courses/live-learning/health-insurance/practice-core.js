/* Health Insurance & Claims track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples; Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hik-kaiho': {
    quiz: [
      { q: 'Haruto leaves a large company with its own society and joins a 30-person startup with no society. Which insurer covers him now?',
        o: ['His old society, until the end of the year', 'Kyokai Kenpo', 'His town’s National Health Insurance', 'The late-stage elderly system'], a: 1,
        why: 'Staff of firms without their own society join Kyokai Kenpo (協会けんぽ). His old society’s cover ended the day he left.' },
      { q: 'A freelance designer lives with her husband and their child. How are they insured under National Health Insurance?',
        o: ['She is insured; the others are dependants with no premium', 'Only the person with the highest income is insured', 'They must each join a different insurer', 'Each of them is an insured member; the household pays one premium'], a: 3,
        why: 'NHI has no dependants (被扶養者). Every household member is insured, and the household pays the premium.' },
      { q: 'At what age does everyone move to the late-stage elderly system?',
        o: ['75', '65', '70', 'When they retire'], a: 0,
        why: 'Everyone aged 75 and over is in the 後期高齢者医療制度, whatever plan they had before. It started in 2008.' },
      { q: 'Why do job changes matter so much for claims?',
        o: ['Premiums are paid twice that month', 'The patient’s co-payment rate changes', 'Eligibility moves to a new insurer on that day, so a claim to the old one is returned', 'Clinics must re-register the patient with the city'], a: 2,
        why: 'Claims must go to the insurer that covered the patient on the day of care. Out-of-date insurer details are a top reason for returned claims.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new employee, Mei, asks HR: “I was on my father’s insurance as a student. Do I need to do anything now that I work here?” Your company has its own health insurance society. Write 3–4 sentences for HR to send her.',
      hint: 'Think about which insurer covers her from her first day, what changes for her father’s insurer, and what she should bring to a clinic.',
      solution: 'From your first day you are an insured member of our company’s health insurance society, and the premium is shared between you and the company through payroll. Your cover as a dependant on your father’s insurance ends, so your father should tell his employer so you are removed. Until your new details show up, tell the clinic you have changed insurer; with your My Number card the clinic can check your current insurer online. Do not use your father’s old details for visits after your start date.',
      lang: 'notes'
    }
  },
  'hik-money-flow': {
    quiz: [
      { q: 'Roughly what share of Japan’s national medical spending comes from premiums?',
        o: ['About a tenth', 'About half', 'About three quarters', 'All of it'], a: 1,
        why: 'Premiums fund about half, public funds (taxes) almost 4 in 10, and patients’ co-payments about 1 in 8 (rounded).' },
      { q: 'Sakura Systems society has 12,000 members, average pay ¥400,000 a month and a 9% rate. What is its yearly premium income (monthly pay only)?',
        o: ['¥432 million', '¥518 million', '¥5,184 million', '¥43,200 million'], a: 2,
        why: '12,000 × ¥400,000 × 9% × 12 = ¥5,184 million. ¥432 million is one month only.' },
      { q: 'Which outflow of a health insurance society does NOT pay for its own members’ care?',
        o: ['Contributions that support the elderly systems', 'Benefits', 'Specific health check-ups', 'High-cost medical expense benefits'], a: 0,
        why: 'Support contributions help fund the 75+ system and spread the cost of people aged 65–74. For Sakura they are ¥2,100 million, 40.5% of premium income.' },
      { q: 'Benefits rise 5% while pay stays flat. What does a society usually do?',
        o: ['Pay a dividend to shareholders', 'Lower the co-payment rate', 'Stop paying elderly support', 'Use reserves and raise its premium rate'], a: 3,
        why: 'A public insurer aims to balance the year. When spending grows faster than income, it draws on reserves and raises the rate; some societies have closed instead.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are on the board of Sakura Systems society. Next year benefits are forecast at ¥2,730 million (+5%); everything else stays the same, and income is ¥5,184 million at a 9% rate. Write 3–4 sentences recommending what to do, with numbers.',
      hint: 'Add up spending with the new benefits, compare it with income, then think about how much one extra point of premium rate brings in.',
      solution: 'Spending would be ¥2,730 + ¥2,100 + ¥250 + ¥150 = ¥5,230 million against income of ¥5,184 million, a ¥46 million deficit. One extra point of rate brings in about ¥576 million (12,000 × ¥400,000 × 1% × 12), so even 0.1 point (about ¥58 million) closes the gap. I would cover this year from reserves, propose a small rate rise of about 0.1 point, and fund prevention (check-ups and guidance) to slow future benefit growth.',
      lang: 'notes'
    }
  },
  'hik-copay': {
    quiz: [
      { q: 'What share of the cost does a 45-year-old normally pay at the counter?',
        o: ['10%', '20%', '30%', 'Nothing; the insurer pays everything'], a: 2,
        why: 'From school age to 69 the co-payment is 30%. Young children and people aged 70 and over pay less.' },
      { q: 'Aoi (middle band, under 70) has a ¥800,000 month. Using ¥80,100 + (total − ¥267,000) × 1%, what does she pay?',
        o: ['¥80,100', '¥85,430', '¥240,000', '¥154,570'], a: 1,
        why: '¥80,100 + ¥533,000 × 1% = ¥85,430. ¥240,000 is 30% before the cap; ¥154,570 is the high-cost benefit the insurer adds.' },
      { q: 'Which of these counts toward the monthly high-cost cap?',
        o: ['Private-room charges', 'Hospital meals', 'Uninsured treatments', 'The co-payment for insured care'], a: 3,
        why: 'Only co-payments for insured care count. Meals, private-room charges and uninsured care are paid on top.' },
      { q: 'A hospital stay runs from 25 May to 5 June. Why can it cost the patient more than a stay of the same length within one month?',
        o: ['The cap is per calendar month, so the stay can hit two caps', 'Co-payments rise in June', 'Stays across months are not insured', 'The insurer only pays for the first month'], a: 0,
        why: 'The high-cost cap applies per calendar month, so one stay split across two months can reach two caps.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Ken, 52, middle income band, has knee surgery planned in a hospital in July. The total insured cost will be about ¥600,000, and he wants a private room. Write 3–4 sentences telling him what he will pay and what to do before admission.',
      hint: 'Work out 30% and the cap with the formula from the lesson, then think about what is not counted and how to avoid paying the full 30% first.',
      solution: '30% of ¥600,000 would be ¥180,000, but the monthly cap for your band is ¥80,100 + (¥600,000 − ¥267,000) × 1% = ¥83,430, so for insured care you pay about ¥83,430. The private room and meals are not capped, so ask the hospital for those prices. Use your My Number card at admission (or get a limit certificate) so the hospital charges only the cap instead of the full 30%. If possible, keep the stay within July so it falls under one monthly cap.',
      lang: 'notes'
    }
  }
});
