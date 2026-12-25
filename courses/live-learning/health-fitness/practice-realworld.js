/* Health & Fitness Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. General education, not medical, legal or HR advice; check the official source.
 * People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hf-health-check': {
    quiz: [
      {
        q: 'Takeshi is 1.72 m tall and weighs 78 kg. What is his BMI?',
        o: ['22.1', '26.4', '29.8', '45.3'],
        a: 1,
        why: '78 ÷ (1.72 × 1.72) = 78 ÷ 2.96 ≈ 26.4.'
      },
      {
        q: 'How does Japan’s obesity society (JASSO) classify a BMI of 26.4?',
        o: ['Normal', 'Underweight', 'Obesity (grade 1)', 'Only “overweight”, as WHO says'],
        a: 2,
        why: 'JASSO treats BMI 25 or more as obesity, because related diseases rise from that level in Japanese people. WHO calls 25–29.9 overweight.'
      },
      {
        q: 'In Japan’s metabolic-syndrome screening, which waist sizes are flagged?',
        o: ['Men 85 cm or more, women 90 cm or more', 'Men 90 cm, women 85 cm', 'Anyone over 100 cm', 'Waist is not used in Japan'],
        a: 0,
        why: 'The Japanese criteria use 85 cm for men and 90 cm for women.'
      },
      {
        q: 'Since 2024, what does specific health guidance mainly count as success?',
        o: [
          'A normal BMI within one month',
          'Taking blood-pressure medicine',
          'Visiting a gym 3 times a week',
          'About 2 cm off the waist and 2 kg off body weight'
        ],
        a: 3,
        why: 'The programme now looks mainly at outcomes: −2 cm waist and −2 kg. Check the official source for details.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague (50, 1.65 m, 75 kg, waist 92 cm, blood pressure 138/88) shows you their health check and asks what it means. Calculate the BMI, note which lines are crossed, and write three questions they could bring to the doctor.',
      hint: 'BMI = kg ÷ m². Compare with JASSO 25, the 85 cm waist line for men (90 cm for women) and the JSH 2019 bands. You are not the doctor.',
      solution: '# Model answer\nBMI = 75 ÷ 1.65² = 75 ÷ 2.72 ≈ 27.5 → above 25 (JASSO: obesity grade 1)\nWaist 92 cm → above 85 (men) and 90 (women)\nBP 138/88 → “elevated” band (130–139 / 80–89)\nLikely offered specific health guidance (age 40–74).\nQuestions for the doctor:\n1. Which of these results worries you most?\n2. What target for waist and weight makes sense for me?\n3. When should I recheck my blood pressure, and how?\n(I am not a doctor: please ask the occupational physician or your clinic.)',
      lang: 'notes'
    }
  },
  'hf-crunch-week': {
    quiz: [
      {
        q: 'Sora needs 7.5 h and sleeps 6, 5, 4.5, 5 and 6 h from Monday to Friday. What is the sleep debt by Friday?',
        o: ['4 h', '7 h', '9 h', '11 h'],
        a: 3,
        why: '1.5 + 2.5 + 3 + 2.5 + 1.5 = 11 hours.'
      },
      {
        q: 'Why is a 10-hour weekend lie-in not a full fix?',
        o: [
          'It repays only part of the debt and shifts the body clock',
          'Sleep at weekends does not count',
          'It repays exactly the debt, so it is a full fix',
          'Long sleep is dangerous'
        ],
        a: 0,
        why: 'Some debt remains (7 h in the lesson), and late wake-ups make Monday feel like jet lag.'
      },
      {
        q: 'What is a “sleep floor”?',
        o: [
          'Sleeping on the office floor during a crunch',
          'A minimum number of hours protected every night, even in busy weeks',
          'The deepest sleep stage',
          'A company rule to start work later'
        ],
        a: 1,
        why: 'With a 6.5-hour floor the debt stayed at 4 hours by Friday instead of 11.'
      },
      {
        q: 'In Japan, what is the overtime limit in principle?',
        o: ['20 h a month', 'No limit with a contract', '45 h a month and 360 h a year', '100 h a month'],
        a: 2,
        why: 'The principle limits are 45 h a month and 360 h a year; special clauses allow more within upper limits. Check your company’s agreement with HR.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a team of 6 with a release in 10 days. Write the crunch plan you would send on day 1: sleep, messages, food, movement, and what happens after the release.',
      hint: 'Pick rules that a tired team can follow. Include a hand-off so not everyone stays late, and book the recovery in advance.',
      solution: '# Model answer\nTeam, our release is on the 15th. For the next 10 days:\n- Sleep floor: 6.5 h for everyone; tell me if you cannot keep it\n- Late rota: max 2 people after 19:00, a written hand-off at 21:30\n- No messages after 22:00 unless production is down\n- Caffeine before 14:00; a 10-minute walk after lunch\n- Dinner is ordered for the late rota, not instant noodles\nAfter the release: a half-day off in lieu for everyone, then a calm retro on why we needed a crunch.\nOvertime will stay within our agreement; I will check hours with HR weekly.',
      lang: 'notes'
    }
  },
  'hf-team-plan': {
    quiz: [
      {
        q: 'Why must the programme handle step and sleep data carefully?',
        o: [
          'It is not personal data, so there is no issue',
          'Health data is sensitive personal data under Japan’s APPI and needs consent',
          'Only medical doctors may see step counts',
          'It must be published to motivate everyone'
        ],
        a: 1,
        why: 'Health information is special care-required personal information. Use opt-in with consent and report only at group level.'
      },
      {
        q: '78 of 120 staff joined. What is the participation rate?',
        o: ['45%', '54%', '65%', '78%'],
        a: 2,
        why: '78 ÷ 120 = 0.65 = 65%.'
      },
      {
        q: '54 of the 78 joiners were still active in week 12. What is the retention among joiners?',
        o: ['69%', '45%', '54%', '72%'],
        a: 0,
        why: '54 ÷ 78 ≈ 69%. (54 ÷ 120 = 45% is the share of all staff.)'
      },
      {
        q: 'Which design choice best avoids shaming people?',
        o: [
          'A public leaderboard of each person’s steps',
          'Sending managers each person’s data weekly',
          'Prizes only for the top 3 walkers',
          'Team step totals where any activity counts'
        ],
        a: 3,
        why: 'Team totals keep it social without ranking individuals, and counting any activity welcomes people who are not already fit.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client with 300 office staff in Osaka asks for a 12-week wellness programme. Write a one-page outline: goal, privacy rules, three levers, what you measure and how you report.',
      hint: 'Follow the lesson: baseline, privacy first, three levers people feel, a funnel of participation, group-level results and pitfalls.',
      solution: '# Model answer\nGoal: more daily movement and better sleep in 12 weeks\nPrivacy: opt-in with consent; data only in groups of 10+; no individual data to managers\nBaseline: anonymous survey (steps, sleep, breakfast)\nLevers:\n- Move: team step totals, walking 1:1s, stairs campaign\n- Sleep: no work messages after 21:00, no meetings before 9:30\n- Food: healthier options in the office shop\nMeasure: participation, retention, average steps, self-reported sleep\nReport: group-level trends to HR every 4 weeks; a final report with next steps\nPitfalls: no rankings, managers take part, any activity counts.',
      lang: 'notes'
    }
  }
});
