/* Health & Fitness Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. General education, not medical advice. People are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hf-desk-day': {
    quiz: [
      {
        q: 'Ken sits 12 hours a day and has no exercise. Which change does the lesson start with?',
        o: [
          'Join a gym and train hard five days a week',
          'Break up long sitting: stand and move 2 minutes every 30 minutes',
          'Stop sitting completely and stand all day',
          'Sleep less to make time for exercise'
        ],
        a: 1,
        why: 'Small, repeatable changes come first. Breaking up sitting is easy to start; standing all day or cutting sleep creates new problems.'
      },
      {
        q: 'With a 2-minute break every 30 minutes, how many minutes of movement does an 8-hour desk day add?',
        o: ['16', '24', '32', '60'],
        a: 2,
        why: '8 h × 60 ÷ 30 = 16 breaks, and 16 × 2 = 32 minutes.'
      },
      {
        q: 'Why is “I go to the gym three times a week” not the whole story for a desk worker?',
        o: [
          'Long unbroken sitting is linked to health risks even in people who exercise',
          'Exercise has no health benefit if you sit at work',
          'Gyms are only useful for athletes',
          'Three times a week is always too much'
        ],
        a: 0,
        why: 'Exercise helps a lot, but sitting time matters on its own. That is why WHO 2020 added advice to sit less.'
      },
      {
        q: 'Ken’s new day has 7.5 h sleep, 9.5 h sitting, 6.5 h light activity and some exercise. How much exercise fits in a 24-hour day?',
        o: ['0 minutes', '15 minutes', '1 hour', '30 minutes'],
        a: 3,
        why: '7.5 + 9.5 + 6.5 = 23.5 hours, so 0.5 hours (30 minutes) is left for the brisk walk.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write down yesterday in four blocks: sleep, sitting, light activity and exercise (hours, adding up to 24). Then plan <b>two small changes</b> for next week and show the new mix.',
      hint: 'Count commuting, meals and evening screens as sitting if you sat. Pick changes you could do even on a busy day.',
      solution: '# Model answer\nYesterday: sleep 6.5 · sitting 11.5 · light 6 · exercise 0 = 24 h\n\nChange 1: 2-min walk every 30 min at work (timer on the watch)\nChange 2: in bed 30 min earlier (phone charging outside the bedroom)\n\nNew mix: sleep 7 · sitting 10.5 · light 6.5 · exercise 0 = 24 h\nNext: add a 20-min walk at lunch once the first two feel normal.',
      lang: 'notes'
    }
  },
  'hf-sleep': {
    quiz: [
      {
        q: 'About how long is one sleep cycle?',
        o: ['20 minutes', 'About 90 minutes (often 70–120)', 'Exactly 3 hours', 'It depends only on bedtime'],
        a: 1,
        why: 'A cycle through light, deep and REM sleep takes about 90 minutes, with natural variation.'
      },
      {
        q: 'In the sample night, cutting sleep from 7.5 h to 6 h removed 20% of the time. What share of REM sleep was lost?',
        o: ['About 5%', 'About 20%', 'About 35%', 'None'],
        a: 2,
        why: 'REM is longest in the last cycles, so losing the last cycle removed 40 of 115 REM minutes: about 35%.'
      },
      {
        q: 'Caffeine’s half-life is about 5 hours. A 100 mg coffee at 15:00: roughly how much is left at 20:00?',
        o: ['About 50 mg', 'About 0 mg', 'About 90 mg', 'About 25 mg'],
        a: 0,
        why: 'One half-life (5 hours) halves the amount: 100 → 50 mg. After another 5 hours it is about 25 mg.'
      },
      {
        q: 'Which habit helps most to keep the body clock steady?',
        o: [
          'Sleeping very late on weekends to catch up',
          'A nightcap to fall asleep faster',
          'Coffee in the late afternoon to avoid an evening slump',
          'The same wake-up time every day, with daylight soon after waking'
        ],
        a: 3,
        why: 'A fixed wake time and morning light anchor the circadian rhythm. Weekend lie-ins shift it; alcohol and late caffeine disturb sleep.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Mio needs to wake at 6:30, sleeps about 6 hours, and drinks coffee at 9:00, 13:00 and 16:30. Write a two-week sleep plan with a bedtime, a caffeine rule and one morning habit.',
      hint: 'Work back from the fixed wake time to get 7+ hours. Which coffee leaves the most caffeine at bedtime?',
      solution: '# Model answer\nWake 6:30 (also on weekends, ±1 h at most)\nLights out 23:00 → about 7.5 h in bed, 7+ h sleep\nCaffeine: keep 9:00 and 13:00, drop 16:30 (switch to decaf or tea without caffeine)\nMorning: 10 minutes outside after waking (walk to the station)\nCheck after 2 weeks: how sleepy at 15:00? Adjust bedtime by 15 min if needed.',
      lang: 'notes'
    }
  },
  'hf-move': {
    quiz: [
      {
        q: 'What weekly aerobic target does WHO (2020) give adults aged 18–64?',
        o: [
          '30 minutes once a week',
          '150–300 minutes moderate, or 75–150 minutes vigorous, or a mix',
          '10,000 steps every day, nothing else counts',
          '60 minutes of vigorous exercise every day'
        ],
        a: 1,
        why: 'WHO gives a range in minutes per week, with vigorous minutes counting about double.'
      },
      {
        q: 'Mia does 110 moderate minutes and a 25-minute run in a week. How many moderate-equivalent minutes is that?',
        o: ['135', '110', '160', '185'],
        a: 2,
        why: '25 vigorous minutes ≈ 50 moderate minutes, so 110 + 50 = 160: above the 150 lower target.'
      },
      {
        q: 'You can talk but not sing while walking. What intensity is that?',
        o: ['Moderate', 'Light', 'Vigorous', 'Maximal'],
        a: 0,
        why: 'The talk test: moderate if you can talk but not sing; vigorous if only a few words come out.'
      },
      {
        q: 'What else does the WHO guideline ask for besides aerobic minutes?',
        o: [
          'Stretching every morning for one hour',
          'Only cardio; strength work is optional for athletes',
          'A daily fasting window',
          'Muscle-strengthening activities on 2 or more days a week'
        ],
        a: 3,
        why: 'Strength work for the major muscle groups on 2+ days a week is part of the adult guideline.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Plan a realistic week for a desk worker who now does only 40 minutes of walking. Reach at least 150 moderate-equivalent minutes and 2 strength days. Show the sum.',
      hint: 'Use the commute and lunch breaks. Remember that vigorous minutes count about double.',
      solution: '# Model answer\nMon  brisk walk at lunch 20 + walk from the station 10 = 30\nTue  strength 20 min (not counted as aerobic)\nWed  brisk walk 30\nThu  strength 20 min\nFri  brisk walk 30\nSat  easy jog 20 min (vigorous) = 40 moderate-equivalent\nSun  walk with family 25\n\nTotal: 30 + 30 + 30 + 40 + 25 = 155 moderate-equivalent min ✓\nStrength: Tue + Thu ✓',
      lang: 'notes'
    }
  }
});
