/* Coaching & Mentoring track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'listening-levels': {
    quiz: [
      {
        q: 'While your colleague talks, you are planning what to say next. Which <b>level of listening</b> is that?',
        o: ['Level 1: internal', 'Level 2: focused', 'Level 3: global', 'It is not listening at all'],
        a: 0,
        why: 'Level 1 is attention on yourself: your opinions, your story, your next reply.'
      },
      {
        q: 'Which response best shows <b>Level 2</b> listening?',
        o: [
          '“That happened to me too, let me tell you…”',
          '“So the deadline moved twice, and you feel stuck. Is that right?”',
          '“You should talk to your manager.”',
          '“Don’t worry, it will be fine.”'
        ],
        a: 1,
        why: 'A paraphrase in your own words, with a check, keeps the focus on them and shows you heard.'
      },
      {
        q: 'At <b>Level 3</b> you notice someone’s energy drops when a topic comes up. What is a good way to use it?',
        o: [
          'Tell them they are clearly afraid of it',
          'Ignore it: only words count',
          'Offer it lightly: “I noticed your energy dropped there. What’s going on?”',
          'Change the subject to protect them'
        ],
        a: 2,
        why: 'Level 3 observations are guesses. Share them as an observation, then let the person say what it means.'
      },
      {
        q: 'Which is a sign you have slipped back to <b>Level 1</b>?',
        o: [
          'There is a five-second silence',
          'You give advice in the first minute',
          'The other person talks most of the time',
          'You summarise what they said'
        ],
        a: 1,
        why: 'Quick advice usually comes from your own experience, not from understanding theirs. Interrupting and telling your own story are other signs.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a one-to-one, a team member says: “I’m fine with the new project… I guess. It’s just a lot.” They look down and speak quietly. You feel the urge to reassure them and list ways to cut their workload. Write what you would actually say next, and name the listening level.',
      hint: 'Hold the advice. First paraphrase (Level 2), then share what you noticed lightly (Level 3), and end with an open question.',
      solution: '# Model answer\n- Notice the pull to fix it (Level 1) and pause\n- Paraphrase (Level 2):\n  “So you’re OK with it, but it feels like a lot.”\n- Share what you noticed (Level 3):\n  “You said ‘I guess’ quite quietly.”\n- Open question:\n  “What’s behind the ‘I guess’?”\n- Then stay quiet and let them answer',
      lang: 'notes'
    }
  },

  'feedforward': {
    quiz: [
      {
        q: 'What is the main difference between <b>feedback</b> and <b>feedforward</b>?',
        o: [
          'Feedback is written; feedforward is spoken',
          'Feedback looks at what already happened; feedforward asks for ideas for the future',
          'Feedforward is only for managers',
          'There is no difference'
        ],
        a: 1,
        why: 'Feedforward focuses on what could help next time, which people can act on and rarely need to defend against.'
      },
      {
        q: 'In the feedforward exercise, how should you respond to each idea?',
        o: [
          'Explain why it will not work',
          'Rate it from 1 to 10',
          'Say “thank you” and note it down',
          'Ask the person to prove it works'
        ],
        a: 2,
        why: 'You only listen and thank. Judging or defending turns it back into a debate and people stop offering ideas.'
      },
      {
        q: 'Which is a good behaviour to ask feedforward about?',
        o: [
          '“Be a better person”',
          '“Run shorter, more focused meetings”',
          '“Everything about my job”',
          '“Why my last project failed”'
        ],
        a: 1,
        why: 'One clear, specific behaviour makes it easy for people to suggest concrete ideas.'
      },
      {
        q: 'You collected six ideas. What is the best next step?',
        o: [
          'Try all six at once',
          'Ignore them; the exercise was the point',
          'Choose one or two, tell people which, and check back later',
          'Ask the same people for six more'
        ],
        a: 2,
        why: 'A small, visible choice plus a later check-in is what turns ideas into change.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want to get better at giving clear updates in stand-up. Plan a feedforward round: who will you ask, what exact question, and what will you do after you hear the ideas?',
      hint: 'One specific behaviour, two ideas each, “thank you” only, then choose and follow up.',
      solution: '# Model answer\n- Behaviour: “clear 60-second stand-up updates”\n- Ask 3 people: a teammate, my lead, a tester\n- Question: “Could you give me two ideas\n  to make my updates clearer next time?”\n- Listen, write it down, say only “Thank you”\n- Pick 2 ideas (e.g. lead with blockers,\n  one sentence per task)\n- Tell them what I picked; check back in 3 weeks',
      lang: 'notes'
    }
  },

  'goal-setting': {
    quiz: [
      {
        q: 'A coachee says: “My manager wants me to stop being disorganised.” What is the <b>biggest</b> problem with this goal?',
        o: [
          'It is too short',
          'It is not their own, and it moves away from something instead of toward it',
          'It mentions a manager',
          'It has no numbers in it, so it can never be used'
        ],
        a: 1,
        why: 'Goals stick best when the coachee owns them and they point toward something positive. Then you make them specific.'
      },
      {
        q: 'Which goal is most <b>within the coachee’s control</b>?',
        o: [
          '“Get promoted this year”',
          '“Make my boss like my report”',
          '“Send a one-page summary to the team every Friday”',
          '“Have everyone agree with my plan”'
        ],
        a: 2,
        why: 'Sending the summary depends only on them. The others depend on other people’s decisions or reactions.'
      },
      {
        q: '“Rehearse out loud twice a week” is which kind of goal?',
        o: ['End goal', 'Performance goal', 'Process goal', 'Avoidance goal'],
        a: 2,
        why: 'A process goal is what you do regularly. It supports the performance goal (a clear talk) and the end goal (e.g. a lead role).'
      },
      {
        q: 'The coachee rates their commitment <b>5 out of 10</b>. What should the coach do?',
        o: [
          'Say “that’s fine” and move on',
          'Ask what would raise it, or help make the goal smaller',
          'Tell them to try harder',
          'Pick a new goal for them'
        ],
        a: 1,
        why: 'A low score is useful information. Adjust the goal or the support; the coachee still decides.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A mentee tells you: “I want to be better at Japanese.” Using questions only, help turn it into a goal that sticks. Write the questions you would ask and an example of the final goal, a weekly process goal and an if–then plan.',
      hint: 'Check: owned, positive, specific (what, how much, by when), in their control. Then a weekly action, an if–then plan, and a 1–10 commitment check.',
      solution: '# Model answer\n- “Why does this matter to you now?” (owned)\n- “What would you be able to do?” (positive)\n- “How would you know, and by when?” (specific)\n- “Which parts are up to you?” (control)\n- Goal: pass JLPT N4 in the July test\n- Process goal: 20 min of kanji review, 5 days a week\n- If–then: “If I sit down on the train home,\n  then I open my review app.”\n- “On 1–10, how committed?” → below 8? adjust',
      lang: 'notes'
    }
  }
});
