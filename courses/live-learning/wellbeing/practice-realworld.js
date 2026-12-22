/* Mindfulness & Wellbeing track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons.
 * General education, not medical advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'wellbeing-at-work': {
    quiz: [
      {
        q: 'In the job demands–resources view, when does <b>strain</b> usually grow?',
        o: [
          'Whenever work is busy',
          'When demands outrun the resources that help people cope',
          'Only when people work more than 40 hours',
          'When there are no perks such as free snacks'
        ],
        a: 1,
        why: 'Demands are not bad in themselves. Strain grows when they outrun resources such as control, support, clarity and recognition.'
      },
      {
        q: 'In Karasek’s model, which job is in the <b>high-strain</b> corner?',
        o: [
          'Low demands, high control',
          'High demands, high control',
          'High demands, low control',
          'Low demands, low control'
        ],
        a: 2,
        why: 'High demands with little say over how the work is done is the riskiest mix. Support from colleagues and managers can buffer it.'
      },
      {
        q: 'Which is <b>not</b> one of the four recovery experiences described by Sonnentag and Fritz?',
        o: ['Psychological detachment', 'Relaxation', 'Answering emails quickly in the evening', 'Mastery'],
        a: 2,
        why: 'The four are detachment, relaxation, mastery and control. Checking work email in the evening works against detachment.'
      },
      {
        q: 'Your workload has been too high for weeks. What is a good first move?',
        o: [
          'Say nothing and work longer hours until it passes',
          'Bring facts and one concrete request to your manager',
          'Complain to the team in a group chat',
          'Quietly drop the tasks you dislike'
        ],
        a: 1,
        why: 'Facts plus a clear request (“which two projects can wait?”) make it easy to act. Use the EAP or HR for extra support, and see a doctor if symptoms persist.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team of five has had three months of tight deadlines. People skip lunch, answer messages late at night and two have mentioned poor sleep. You are not the manager, but you have a 1:1 with your lead this week. Write what you would bring up and suggest.',
      hint: 'Think demands vs resources: what could reduce demands, what could add resources (control, support, clarity), and what would protect recovery. Remember where people can get professional support.',
      solution: [
        '# Model answer',
        'Opening (facts, not blame):',
        '  “For three months we’ve had back-to-back deadlines.',
        '   People skip lunch and reply late at night.”',
        '',
        'Reduce demands:',
        '- Agree the top 3 priorities; say which work can wait',
        '- Add buffers to the next deadlines',
        '',
        'Add resources:',
        '- Let people plan their own week (more control)',
        '- Pair up for reviews; weekly honest check-ins',
        '',
        'Protect recovery:',
        '- Focus hours without meetings, real lunch breaks',
        '- Team norm: no reply expected after 18:00',
        '',
        'Signpost:',
        '- Remind the team about the EAP (free, confidential)',
        '- Anyone with lasting sleep or mood problems → doctor',
        '',
        'Close with one request:',
        '  “Could we discuss priorities at Monday’s team meeting?”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'daily-routine': {
    quiz: [
      {
        q: 'What is the best foundation for a healthy routine?',
        o: [
          'A strict timetable for every 15 minutes',
          'A few fixed anchors, such as a regular wake time and a wind-down',
          'Changing all your habits on the same Monday',
          'Sleeping in as long as possible at weekends'
        ],
        a: 1,
        why: 'A few anchors are easy to keep and let the rest of the day flex around them.'
      },
      {
        q: 'You go to bed at 23:00. Using a “stop caffeine about 8 hours before bed” rule, when is your last coffee?',
        o: ['20:00', '15:00', '17:00', '21:30'],
        a: 1,
        why: '23:00 − 8 h = 15:00. Caffeine can affect sleep many hours after you drink it.'
      },
      {
        q: 'Which sentence is a <b>habit stack</b>?',
        o: [
          '“I will exercise more this year.”',
          '“After I pour my morning coffee, I will step outside for two minutes.”',
          '“I should really sleep earlier.”',
          '“I’ll go to the gym when I feel motivated.”'
        ],
        a: 1,
        why: 'A habit stack links a new habit to one you already do: “After [current habit], I will [new habit].”'
      },
      {
        q: 'You tracked a tiny habit and did it on 11 of 14 days. What is the most helpful view?',
        o: [
          'It failed — start again from zero',
          'About 79% is a good result; keep going and use a minimum version on bad days',
          'Make the habit much bigger to make up for the missed days',
          'Stop tracking; it only causes guilt'
        ],
        a: 1,
        why: 'Consistency beats perfection. Missing a day is normal; restart the next day and keep a minimum version for hard days.'
      }
    ],
    tryit: {
      task: '<b>Design it.</b> Sketch your own weekday routine with five anchors: sleep window, morning, the work day, movement and wind-down. Then write one habit stack, one if–then plan and a minimum version for bad days.',
      hint: 'Start from your wake time and work out your bedtime for 7–9 hours. Keep each anchor small enough that you would do it even on a busy day.',
      solution: [
        '# Model answer (example)',
        'Sleep window: bed 23:00 → wake 06:30 (7.5 h)',
        '  weekends: wake by 07:30',
        'Morning: daylight + water + 10-min stretch',
        'Work day: three ~90-min focus blocks, short breaks,',
        '  lunch away from the desk, last coffee by 15:00',
        'Movement: 30-min brisk walk at 18:00, 5 days',
        '  = 150 min a week',
        'Wind-down 22:00: phone charges in the kitchen,',
        '  dim lights, read, same order each night',
        '',
        'Habit stack: after I close my laptop,',
        '  I will put on my walking shoes.',
        'If–then: if it rains, then I walk the stairs indoors.',
        'Minimum version: usual wake time, 5-min walk,',
        '  screens off at 22:00.',
        '',
        'Track one habit for 14 days with ✓ marks, then review.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'supporting-others': {
    quiz: [
      {
        q: 'A colleague has seemed withdrawn for weeks. What is a good way to start?',
        o: [
          '“You seem depressed — you should see someone.”',
          'In private: “I’ve noticed you seem quieter lately. How are you doing?”',
          'Ask about it in the team meeting so everyone can help',
          'Wait until they bring it up themselves'
        ],
        a: 1,
        why: 'Choose a private moment, describe what you noticed without diagnosing, and ask an open question. If they say “fine”, gently ask a second time.'
      },
      {
        q: 'Which response is most supportive while listening?',
        o: [
          '“Just think positive.”',
          '“I know exactly how you feel.”',
          '“It sounds like you’ve been carrying a lot on your own.”',
          '“Others have it much worse.”'
        ],
        a: 2,
        why: 'Reflecting back shows you heard them. Quick fixes, comparisons and “I know exactly how you feel” can make people stop talking.'
      },
      {
        q: 'Your colleague says they have hardly slept for a month and feel low. What should you do?',
        o: [
          'Suggest a sleep supplement you like',
          'Tell them it will pass by itself',
          'Listen, then encourage professional help — a doctor or the EAP — and offer to help with the first step',
          'Promise to keep it secret no matter what'
        ],
        a: 2,
        why: 'You are a supporter, not a therapist. Problems lasting weeks deserve professional help; offering to help find the number makes the first step easier.'
      },
      {
        q: 'You worry a colleague may harm themselves. Which is right?',
        o: [
          'Avoid the word “suicide” — asking may give them the idea',
          'Ask directly, stay with them, and contact local emergency services or a crisis line',
          'Send them home alone to rest',
          'Wait a few days to see if things improve'
        ],
        a: 1,
        why: 'Asking directly does not plant the idea and can open the door to help. If there is risk, don’t leave them alone and get urgent professional help.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Leo, a usually cheerful teammate, has missed two deadlines, skips team lunch and snapped at someone in a meeting. You get on well with Leo. Write how you would approach the conversation, what you would say, and how you would follow up.',
      hint: 'Use the steps: notice, ask privately (and ask twice), listen and reflect, signpost to professional help, check for urgent risk, follow up — and look after yourself.',
      solution: [
        '# Model answer',
        'When/where: a quiet moment — a walk or an empty room,',
        '  not in front of the team.',
        '',
        'Ask: “I’ve noticed you’ve seemed quieter lately and',
        '  not quite yourself. How are you doing?”',
        'If “fine”: “Are you sure? How are you, really?',
        '  No pressure — I’m happy to listen.”',
        '',
        'Listen: let Leo talk; reflect back —',
        '  “It sounds like a lot has been piling up.”',
        '  No diagnosing, no quick fixes.',
        '',
        'Signpost: “Would it help to talk to someone trained?',
        '  Our EAP is free and confidential. If sleep or mood',
        '  have been bad for weeks, a doctor can help too.',
        '  Want me to find the number with you?”',
        '  Workload: suggest raising it with the lead.',
        '',
        'If there are signs of risk: ask directly, stay with Leo,',
        '  contact local emergency services or a crisis line.',
        '',
        'Follow up: message in a few days. Keep it private.',
        'Myself: talk to my own support or the EAP if it weighs on me.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
