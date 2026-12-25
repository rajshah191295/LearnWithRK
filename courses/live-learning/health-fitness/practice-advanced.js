/* Health & Fitness Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. General education, not medical advice. People are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hf-energy': {
    quiz: [
      {
        q: 'Which part of daily energy use is usually the largest?',
        o: ['Planned exercise', 'Digestion', 'BMR: the body at rest', 'Thinking hard at work'],
        a: 2,
        why: 'BMR is often 60–70% of daily energy use; for Ren it was 1,600 of 2,400 kcal (67%).'
      },
      {
        q: 'Ren needs 2,400 kcal and eats 2,100 kcal a day. By the old 7,700 kcal rule, about how much would he lose in 30 days?',
        o: ['0.3 kg', '1.2 kg', '3.0 kg', '9.0 kg'],
        a: 1,
        why: '300 × 30 = 9,000 kcal; 9,000 ÷ 7,700 ≈ 1.2 kg. It is a rough rule that gets worse over longer periods.'
      },
      {
        q: 'Why does the straight-line 7,700 rule overestimate weight loss over a year?',
        o: [
          'As the body gets lighter it needs less energy, so the daily gap shrinks',
          'Calories stop counting after three months',
          'Muscle weighs more than fat, so the scale lies',
          'The rule is exact; people just cheat'
        ],
        a: 0,
        why: 'A smaller body burns less, so the same habit gives a smaller gap each month. In the illustrative model a year gave about 8.8 kg, not 14.2.'
      },
      {
        q: 'For a desk worker, which part of energy use is often easiest to raise?',
        o: ['BMR', 'Digestion', 'Sleep', 'NEAT: walking, standing, stairs and chores'],
        a: 3,
        why: 'NEAT can differ by hundreds of kcal a day between people and is easy to change with walking calls, stairs and breaks.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend wants to “lose 10 kg in a month” by eating 800 kcal a day. Write a calm reply that explains energy balance and suggests a safer plan.',
      hint: 'Explain the parts of energy use, why crash diets backfire, and what a small, steady gap looks like. Add when to see a doctor.',
      solution: '# Model answer\nEnergy out = BMR (the biggest part) + digestion + NEAT + exercise.\nVery low intake is hard to keep, can cost muscle, and is risky without medical support.\nA small gap of about 300 kcal a day is easier to keep for months:\n- protein at every meal, half the plate vegetables\n- strength training 2× a week to keep muscle\n- more NEAT: walk calls, stairs, a walk after lunch\nJudge the trend over weeks. Talk to a doctor first, especially with any health condition.',
      lang: 'notes'
    }
  },
  'hf-heart': {
    quiz: [
      {
        q: 'Using 220 − age, what is the estimated maximum heart rate at age 40?',
        o: ['200 bpm', '160 bpm', '140 bpm', '180 bpm'],
        a: 3,
        why: '220 − 40 = 180 bpm. It is only a population estimate; real values can differ by 10 bpm or more.'
      },
      {
        q: 'With a maximum of 180 bpm, about what is the moderate zone (64–76%)?',
        o: ['115–137 bpm', '90–110 bpm', '139–167 bpm', '160–180 bpm'],
        a: 0,
        why: '0.64 × 180 ≈ 115 and 0.76 × 180 ≈ 137. 139–167 is the vigorous zone.'
      },
      {
        q: 'Kenji spent 21 minutes in the moderate zone and 4 in the vigorous zone. How many moderate-equivalent minutes?',
        o: ['25', '29', '33', '42'],
        a: 1,
        why: 'Vigorous minutes count about double: 21 + 2 × 4 = 29.'
      },
      {
        q: 'Your watch shows a low heart rate but you are breathing hard and cannot talk. What do you trust?',
        o: [
          'The watch: devices are always right',
          'Neither: stop exercising forever',
          'How you feel (talk test, RPE): sensors and the 220 − age formula can be wrong',
          'Speed up until the watch shows the vigorous zone'
        ],
        a: 2,
        why: 'Perceived effort is a good cross-check. Some medicines also lower heart rate. Chest pain or dizziness means stop.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Plan a 30-minute session for a 50-year-old desk worker with no health problems: warm-up, steady part, a few short intervals and a cool-down. Give the heart-rate range for each part.',
      hint: 'Max ≈ 220 − 50. Moderate ≈ 64–76% of max, vigorous ≈ 77–93%. Add a talk-test check.',
      solution: '# Model answer\nMax ≈ 220 − 50 = 170 bpm\nModerate ≈ 109–129 bpm · Vigorous ≈ 131–158 bpm\n0–5 min   warm-up, easy → about 105 bpm\n5–20 min  steady brisk walk or cycle, 110–125 bpm (can talk, not sing)\n20–26 min 3 × (1 min hard ~135 bpm, 1 min easy)\n26–30 min cool-down, easy\nStop on chest pain, dizziness or faintness. With any heart condition, ask a doctor first.',
      lang: 'notes'
    }
  },
  'hf-habits': {
    quiz: [
      {
        q: 'What are the three parts of the habit loop?',
        o: ['Goal, plan, review', 'Cue, routine, reward', 'Motivation, willpower, result', 'Morning, noon, night'],
        a: 1,
        why: 'A cue triggers a routine, and a reward reinforces it. Change the routine while keeping cue and reward.'
      },
      {
        q: 'Which is a good if-then plan?',
        o: [
          '“I will be healthier this year.”',
          '“I will exercise more when I feel motivated.”',
          '“I will try not to snack.”',
          '“If it is 15:00, then I walk to the window and drink water.”'
        ],
        a: 3,
        why: 'It names a clear cue (15:00) and a specific action. Vague goals and “when I feel motivated” have no trigger.'
      },
      {
        q: 'In the study by Lally and colleagues, how long did habits take to become automatic?',
        o: ['A median of 66 days, ranging from 18 to 254', 'Exactly 21 days for everyone', 'About one week', 'At least one year'],
        a: 0,
        why: 'The median was 66 days with a wide range. The popular “21 days” has no good evidence behind it.'
      },
      {
        q: 'Daichi misses one day of his new walking habit. What does the lesson suggest?',
        o: [
          'Start again from day 1 with a bigger goal',
          'Give up: the chain is broken',
          'Carry on the next day; missing once did not undo progress, so never miss twice',
          'Do double the next day as punishment'
        ],
        a: 2,
        why: 'In the study a single missed day did not materially hurt habit formation. Long gaps are what matter.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick one habit you want (or want to replace). Write its cue, routine and reward, an if-then plan, a tiny first version and one change to your environment.',
      hint: 'Keep the cue and reward if you are replacing a habit. “Tiny” means you could do it on your worst day.',
      solution: '# Model answer\nOld loop: cue 22:30 in bed · routine scroll the phone for 1 h · reward relax\nNew routine: read a paper book for 10 minutes\nIf-then: If I plug in the phone at 22:15, then I take the book to bed.\nTiny version: read 1 page.\nEnvironment: charger in the living room, book on the pillow.\nTrack: a tick on a paper calendar; if I miss a day, never miss twice.',
      lang: 'notes'
    }
  }
});
