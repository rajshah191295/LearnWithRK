/* Mindfulness & Wellbeing track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * General education, not medical advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'stress-response': {
    quiz: [
      {
        q: 'An urgent email arrives and your heart starts racing. What is happening?',
        o: [
          'A sign that something is medically wrong',
          'The fight-or-flight response: adrenaline is preparing you to act',
          'Rest-and-digest mode switching on',
          'Cortisol slowing your heart down'
        ],
        a: 1,
        why: 'The brain’s alarm treats the deadline like a threat. Adrenaline raises heart rate and breathing within seconds.'
      },
      {
        q: 'According to the inverted-U (Yerkes–Dodson) idea, when is performance usually best?',
        o: ['With no pressure at all', 'With the most pressure possible', 'With moderate, manageable pressure', 'It does not depend on pressure'],
        a: 2,
        why: 'Too little pressure tends to mean boredom; too much means overwhelm. The middle is often best, though it is a rough guide.'
      },
      {
        q: 'What most clearly turns normal stress into chronic stress?',
        o: [
          'Having one very hard day',
          'Feeling nervous before a talk',
          'Demands keep coming with no recovery in between',
          'Drinking one coffee'
        ],
        a: 2,
        why: 'Short stress followed by recovery is normal. Chronic stress is when the system never switches off.'
      },
      {
        q: 'Stress has affected your sleep and mood for several weeks. What is the best next step?',
        o: [
          'Wait for it to pass by itself',
          'Talk to a doctor or a mental-health professional',
          'Work longer hours to clear the backlog',
          'Avoid telling anyone'
        ],
        a: 1,
        why: 'When stress lasts for weeks or stops you coping, professional support helps. Asking early is a strength.'
      }
    ],
    tryit: {
      task: 'What would you do? You have had three crunch weeks in a row. You sleep badly and snap at teammates. Another big deadline is in two weeks. Write a short plan: what you notice, two recovery gaps you add, and when you would get help.',
      hint: 'Name the signs first. Then pick small, daily recovery gaps (not just “a holiday later”). Finish with a clear point at which you would talk to someone.',
      solution:
        'Notice: poor sleep + irritability = my alarm isn’t switching off.\n' +
        'Recovery gap 1: a 10-minute walk after lunch, every day.\n' +
        'Recovery gap 2: laptop closed by 19:00 on weekdays.\n' +
        'Talk: ask my manager to move one task after the deadline.\n' +
        'Get help: if sleep or mood are still poor in 2–3 weeks,\n' +
        '  book a doctor or use the company support line.',
      lang: 'notes'
    }
  },
  'breathing-attention': {
    quiz: [
      {
        q: 'You breathe in for 4 seconds and out for 6. About how many breaths is that per minute?',
        o: ['4', '6', '10', '15'],
        a: 1,
        why: 'Each breath takes 4 + 6 = 10 seconds, so 60 ÷ 10 = 6 breaths a minute.'
      },
      {
        q: 'Which part of the breath is often most helpful for settling down?',
        o: ['A long, slow out-breath', 'A very fast in-breath', 'Holding the breath as long as possible', 'Breathing through the mouth quickly'],
        a: 0,
        why: 'Heart rate tends to dip a little on the out-breath, so a longer, slower exhale often feels calming.'
      },
      {
        q: 'During a 3-minute practice your mind wanders many times. What does that mean?',
        o: [
          'You are bad at mindfulness and should stop',
          'You need a quieter room before trying again',
          'It is normal; each return to the anchor is a rep of training',
          'You should hold your breath to focus'
        ],
        a: 2,
        why: 'Minds wander a lot. Noticing and coming back, kindly, is the exercise itself.'
      },
      {
        q: 'You feel dizzy during box breathing. What should you do?',
        o: ['Breathe faster', 'Hold longer to push through', 'Stop and breathe normally', 'Lie down and keep counting'],
        a: 2,
        why: 'Keep it gentle. Stop, breathe normally, and skip the holds next time. See a doctor about any breathing or heart concerns.'
      }
    ],
    tryit: {
      task: 'What would you do? You have a tense call with an unhappy customer in 5 minutes and your shoulders are up by your ears. Write a 1-minute routine you could do at your desk.',
      hint: 'Use the slow pace (about 4 in, 6 out), pick an anchor, and decide what you do when your mind jumps to the call.',
      solution:
        'Feet on the floor, shoulders down.\n' +
        '6 slow breaths: in through the nose ~4 s, out ~6 s (= 1 minute).\n' +
        'Anchor: the air at the nose.\n' +
        'Mind jumps to the call? Name it, “planning”, and come back.\n' +
        'Last breath: choose my first sentence for the call.',
      lang: 'notes'
    }
  },
  'sleep-basics': {
    quiz: [
      {
        q: 'How much sleep do most adults need?',
        o: ['About 4–5 hours', 'About 5–6 hours', 'About 7–9 hours', 'At least 10 hours'],
        a: 2,
        why: 'Most adults need about 7–9 hours; guidelines say at least 7.'
      },
      {
        q: 'Which two things mainly time our sleep?',
        o: [
          'Diet and exercise',
          'Sleep pressure and the body clock (circadian rhythm)',
          'Room temperature and noise',
          'Screens and caffeine'
        ],
        a: 1,
        why: 'Sleep pressure builds while awake; the body clock sets a ~24-hour rhythm. Habits work by supporting these two.'
      },
      {
        q: 'You slept 6 h every weeknight but need 7.5 h. Which is true?',
        o: [
          'A 10-hour Saturday cancels the whole debt',
          'Short nights add up (here 7.5 h of debt), and one lie-in won’t fully fix it',
          'Sleep debt does not exist',
          'You only need 6 h after a while'
        ],
        a: 1,
        why: '5 nights × 1.5 h = 7.5 h of debt. A lie-in repays only part and can shift the body clock.'
      },
      {
        q: 'You have lain awake for about 20 minutes. What often helps?',
        o: [
          'Stay in bed and try harder to sleep',
          'Check your phone until you feel tired',
          'Get up, do something calm in dim light, then go back when sleepy',
          'Have a coffee to reset'
        ],
        a: 2,
        why: 'Getting up keeps the bed linked with sleep, not with lying awake. If it happens for weeks, talk to a doctor.'
      }
    ],
    tryit: {
      task: 'What would you do? A friend goes to bed at random times, drinks coffee at 17:00, scrolls in bed until 01:00 and sleeps until 11:00 at weekends. They feel tired every Monday. Suggest three changes to try for two weeks, and say when they should see a doctor.',
      hint: 'Start with the body clock (a steady wake time), then caffeine timing, then the last hour before bed. Keep the suggestions small and kind.',
      solution:
        '1. Same wake-up time every day (e.g. 07:30), weekends too;\n' +
        '   get outside in daylight in the morning.\n' +
        '2. Last coffee by about 14:00.\n' +
        '3. Phone charges outside the bedroom; dim lights from 23:00.\n' +
        'See a doctor if poor sleep lasts for weeks and hurts the day,\n' +
        '  or if there is loud snoring with pauses in breathing.',
      lang: 'notes'
    }
  }
});
