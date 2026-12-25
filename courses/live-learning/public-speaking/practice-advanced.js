/* Public Speaking track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'impromptu': {
    quiz: [
      {
        q: 'What do the letters <b>PREP</b> stand for?',
        o: ['Plan, Rehearse, Edit, Present', 'Point, Reason, Example, Point', 'Problem, Result, Evidence, Proposal', 'Pause, Repeat, Explain, Pause'],
        a: 1,
        why: 'Point, Reason, Example, Point: the answer first, one reason, one concrete example, then the answer again.'
      },
      {
        q: 'Yuki’s PREP answer uses 10 + 15 + 25 + 10 seconds. Which part takes the most time?',
        o: ['The first point', 'The reason', 'The final point', 'The example'],
        a: 3,
        why: 'The example gets 25 of the 60 seconds: a concrete case is what the room remembers.'
      },
      {
        q: 'Why repeat the question before an off-the-cuff answer?',
        o: ['It buys a few seconds and sounds thoughtful', 'It makes the answer longer', 'It shows the question was badly asked', 'It is required in formal meetings'],
        a: 0,
        why: 'Repeating the question and taking one breath gives you time to pick your answer before you start.'
      },
      {
        q: 'Which shape fits “How is the migration going?” best?',
        o: ['Point, reason, example, point, with no dates', 'A list of every task', 'Past, present, future', 'Problem, solution, benefit'],
        a: 2,
        why: 'A status question is about time: what we did, where we are now, what comes next.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In an interview you are asked: “Should teams work from the office three days a week?” Write a <b>60-second PREP answer</b> and label each part.',
      hint: 'Pick your view first. One reason only, one concrete example, then say your view again in different words.',
      solution: 'P: “I think a fixed number of days matters less than agreeing which days the team meets.”\nR: “The value of the office comes from being there together, not from the count of days.”\nE: “In my last team we all came in on Tuesdays and Thursdays. Planning took half the time it used to, and the other days stayed quiet for focus work.”\nP: “So I would agree shared office days per team rather than a company-wide three.”',
      lang: 'notes'
    }
  },
  'attention': {
    quiz: [
      {
        q: 'In the attention model, where is attention <b>lowest</b>?',
        o: ['At the very start', 'In the long middle', 'When the speaker says “to finish”', 'During a story'],
        a: 1,
        why: 'Attention is high at the start and rises again near the end; it sags in the middle, here to 42 around minute 12.'
      },
      {
        q: 'Which statement about the “ten-minute rule” is most accurate?',
        o: ['Science proves everyone stops listening after exactly 10 minutes', 'It only applies to online talks', 'It means talks should never be longer than 10 minutes', 'It is a rule of thumb; the evidence for an exact number is weak'],
        a: 3,
        why: 'Use it as a reminder to plan resets, not as a measured law. Real attention depends on the room, the topic and the speaker.'
      },
      {
        q: 'Which is <b>not</b> one of the four story beats in the lesson?',
        o: ['Who', 'Trouble', 'Disclaimer', 'Result'],
        a: 2,
        why: 'Who, trouble, turn, result. A disclaimer slows a story down instead of moving it.'
      },
      {
        q: 'Why does Emi’s story end with “9 calls became 1 message”?',
        o: ['A concrete number makes the result easy to picture and repeat', 'Numbers are required in every sentence', 'It makes the story longer', 'Managers only care about phones'],
        a: 0,
        why: 'A concrete result with a number is the part people remember and retell.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have a 25-minute training session on a new expense tool. Plan <b>three resets</b> (when and what), and write a four-beat story to use as one of them.',
      hint: 'Spread the resets through the middle. For the story, pick one person, one problem, what they tried, and a result with a number.',
      solution: 'Resets:\n- Minute 7: story (below)\n- Minute 14: hands-up question: “Who has lost a receipt this year?”\n- Minute 20: live demo: photograph a receipt and submit it in 30 seconds\n\nStory:\nWho: Taro, a sales rep who travels every week.\nTrouble: each month he spent an evening matching 40 paper receipts.\nTurn: he started snapping each receipt with the app right after paying.\nResult: his monthly claim now takes 10 minutes instead of 3 hours.',
      lang: 'notes'
    }
  },
  'mic-room-online': {
    quiz: [
      {
        q: 'How far from your mouth should a handheld mic usually be?',
        o: ['Touching your lips', 'At chest height, pointing forward', 'About a fist away, pointed at the mouth', 'As far as your arm reaches'],
        a: 2,
        why: 'Close enough for a clear level, not so close that it booms and pops. Keep it pointed at your mouth as you move.'
      },
      {
        q: 'Sora turns to the screen while holding a handheld mic. What should the mic do?',
        o: ['Turn with her mouth', 'Stay pointing at the audience', 'Go down to her side', 'Be passed to someone else'],
        a: 0,
        why: 'If the mic stays behind when the head turns, the voice drops away mid-sentence.'
      },
      {
        q: 'On a video call, a bright window is behind you. What is the effect?',
        o: ['Your face looks brighter', 'The camera focuses better', 'The audio improves', 'You appear as a dark silhouette'],
        a: 3,
        why: 'The camera exposes for the bright window. Put the light in front of you instead.'
      },
      {
        q: 'Why move to a different spot on stage for each main point?',
        o: ['To use up time', 'It marks the change of topic for the room', 'To stay close to the exit', 'Microphones work better when you move'],
        a: 1,
        why: 'Purposeful movement acts like a spoken signpost: new spot, new point.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next week you give the same 15-minute talk twice: once in a 200-seat hall with a handheld mic, once as a webinar from home. Write a <b>check-list</b> for each setting.',
      hint: 'For the hall: the mic, the sound, the stage. For home: camera, light, audio and how you will get reactions.',
      solution: 'Hall:\n- Arrive early; sound-check from the back row\n- Handheld mic about a fist away, turning with my mouth\n- Bigger gestures, a slightly slower pace\n- One stage spot per main point; water within reach\n\nWebinar:\n- Laptop raised so the camera is at eye level; look at the lens\n- Window or lamp in front of me, not behind\n- Headset or external mic; notifications off\n- Ask for reactions in the chat; pause a beat after each question for the delay',
      lang: 'notes'
    }
  }
});
