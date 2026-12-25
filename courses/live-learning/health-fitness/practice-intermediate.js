/* Health & Fitness Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons; food values are approximate examples. General education, not medical or nutrition advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hf-plate': {
    quiz: [
      {
        q: 'In the plate model, what fills <b>half</b> the plate?',
        o: ['Rice or bread', 'Meat or fish', 'Vegetables (and some fruit)', 'Dessert'],
        a: 2,
        why: 'Half vegetables and fruit, a quarter protein, a quarter grains. Vegetables add fibre and volume for few calories.'
      },
      {
        q: 'At the common baseline of 0.8 g per kg, how much protein does a 70 kg adult need a day?',
        o: ['56 g', '70 g', '28 g', '140 g'],
        a: 0,
        why: '70 × 0.8 = 56 g. Active or older people may need more; health conditions change it.'
      },
      {
        q: 'Yui eats 13 g of protein at breakfast, 23 g at lunch and 28 g at dinner. What is her total, and is it enough for 56 g?',
        o: ['54 g, just short', '64 g, enough', '51 g, too little', '74 g, too much'],
        a: 1,
        why: '13 + 23 + 28 = 64 g, above 56 g, and spread across three meals.'
      },
      {
        q: 'Which meal pattern is the Japanese version of a balanced plate?',
        o: [
          'Ramen with a side of fried rice',
          'Only rice and pickles',
          'A bento of fried food with no vegetables',
          'Ichiju-sansai: rice, soup, one main dish and two sides'
        ],
        a: 3,
        why: 'Ichiju-sansai covers grains (rice), protein (main) and vegetables (sides). Watch the salt in soups and pickles.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Shun (65 kg) eats a sweet bun and coffee for breakfast, a convenience-store pasta for lunch and a big meat dinner. Rebuild his day with the plate model and check his protein target.',
      hint: 'Target = 65 × 0.8. Add a protein to breakfast and lunch, and add vegetables to every meal.',
      solution: '# Model answer\nTarget: 65 × 0.8 = 52 g a day\nBreakfast: 2 eggs (12 g) + whole-grain toast + tomato\nLunch: salad chicken (23 g) + bagged salad + onigiri\nDinner: grilled fish (18 g) + 2 vegetable sides + rice + miso soup\nTotal ≈ 53 g ✓, spread over 3 meals\nHalf of each plate is now vegetables.',
      lang: 'notes'
    }
  },
  'hf-desk-setup': {
    quiz: [
      {
        q: 'Where should the top of the screen be for most people?',
        o: [
          'Well above the eyes so you look up',
          'At or a little below eye level',
          'At desk level, as with a laptop',
          'It does not matter'
        ],
        a: 1,
        why: 'At or slightly below eye level keeps the head balanced instead of tipping forward and down.'
      },
      {
        q: 'What does the 20-20-20 rule say?',
        o: [
          'Every 20 minutes, look about 6 m (20 ft) away for 20 seconds',
          'Work 20 minutes, rest 20 minutes, 20 times a day',
          'Sit 20 cm from the screen at 20° tilt',
          '20 push-ups every 20 minutes'
        ],
        a: 0,
        why: 'A short look into the distance relaxes the eye muscles that focus on near screens.'
      },
      {
        q: 'You work on a laptop all day at home. Which two changes help most?',
        o: [
          'A brighter screen and a softer sofa',
          'A bigger laptop and a darker room',
          'A standing desk and nothing else',
          'Raise the screen and use a separate keyboard and mouse'
        ],
        a: 3,
        why: 'A laptop forces you to choose between a good screen height and a good hand position; a stand plus a separate keyboard and mouse solves both.'
      },
      {
        q: 'In a 4-hour morning with a stand-up every 30 minutes, how many breaks are there between blocks?',
        o: ['4', '8', '7', '12'],
        a: 2,
        why: '4 hours = 8 blocks of 30 minutes, with 7 breaks between them (12 is the number of 20-20-20 looks).'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate says their neck hurts after working from a café on a laptop. Write a short message with a desk check of 4 points and a break routine. Add one line on when to see a professional.',
      hint: 'Screen height, distance, elbows, feet and back; then eyes and movement. Pain that lasts is not a furniture problem.',
      solution: '# Model answer\nHi Aya, a quick desk check that may help:\n1. Screen top at or a bit below eye level (stand or books + separate keyboard)\n2. Screen about an arm’s length away\n3. Elbows near 90°, shoulders relaxed\n4. Feet flat, lower back supported\nBreaks: 20-20-20 for the eyes, stand and walk every 30 min.\nIf the pain lasts or keeps coming back, please see a doctor or physio.',
      lang: 'notes'
    }
  },
  'hf-strength': {
    quiz: [
      {
        q: 'Which set of patterns covers the major muscle groups?',
        o: [
          'Biceps curls, chest flies, crunches',
          'Squat, hinge, push, pull and core',
          'Running, cycling, swimming',
          'Stretching only'
        ],
        a: 1,
        why: 'The five patterns train legs, hips, back, chest, shoulders, arms and trunk together.'
      },
      {
        q: 'Push-ups go from 3×6 in week 1 to 3×12 in week 4. By how much did the reps per session grow?',
        o: ['+50%', '+200%', '+25%', '+100%'],
        a: 3,
        why: '18 → 36 reps per session is double: (36 − 18) ÷ 18 = +100%.'
      },
      {
        q: 'What does “2 reps in reserve” mean?',
        o: [
          'You stopped the set when you could still do about 2 more good reps',
          'You do 2 extra sets at the end',
          'You rest 2 minutes between sets',
          'You failed on the last 2 reps'
        ],
        a: 0,
        why: 'Ending sets with 1–3 reps in reserve is hard enough to progress and keeps form and recovery good.'
      },
      {
        q: 'The reps are now easy. What is the best next step in progressive overload?',
        o: [
          'Stop training: the goal is reached',
          'Do 100 reps per set',
          'Switch to a harder variant and build the reps up again',
          'Train the same muscles every day'
        ],
        a: 2,
        why: 'Making the movement harder (for example floor instead of desk push-ups) keeps the challenge rising without endless reps.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design a 4-week, 2-days-a-week home routine for a beginner with no equipment. Use all five patterns and show how it progresses each week.',
      hint: 'One exercise per pattern, start easy (3×6–8), add reps each week, and change one variant in week 4.',
      solution: '# Model answer\nDays: Mon + Thu, 20–25 min\nSquat: chair squat · Hinge: glute bridge · Push: desk push-up\nPull: towel row at a door (anchored safely) · Core: plank 20 s\nWeek 1: 3×6 each, plank 3×20 s\nWeek 2: 3×8, plank 3×25 s\nWeek 3: 3×10, plank 3×30 s\nWeek 4: harder variants (floor push-up, single-leg bridge) 3×6\nEvery set ends with 1–3 reps in reserve; stop if anything hurts.',
      lang: 'notes'
    }
  }
});
