/* Emotional Intelligence track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'eq-leadership': {
    quiz: [
      {
        q: 'Why does a leader’s mood matter more than a team member’s?',
        o: [
          'Leaders have stronger emotions than other people',
          'People watch the leader closely, so the leader’s mood tends to spread through the team',
          'Only leaders can feel stress at work',
          'It does not matter — moods do not affect work'
        ],
        a: 1,
        why: 'Emotional contagion: people pick up the moods around them, and the leader is the person everyone watches most. Calm spreads, and so does panic.'
      },
      {
        q: 'In Goleman’s research, which two styles often <b>hurt</b> team climate when used for long?',
        o: [
          'Visionary and coaching',
          'Affiliative and democratic',
          'Pacesetting and commanding',
          'Coaching and democratic'
        ],
        a: 2,
        why: 'Pacesetting (“do as I do, now”) and commanding (“do what I tell you”) have their moments — a skilled team’s short sprint, a real crisis — but overused they tend to damage climate.'
      },
      {
        q: 'A new hire is unsure how to start their first task. Which style fits best?',
        o: [
          'Commanding — tell them exactly what to do and move on',
          'Coaching — help them try, reflect and grow',
          'Pacesetting — show them how fast you can do it',
          'Affiliative — focus only on making them feel welcome'
        ],
        a: 1,
        why: 'Coaching (“try this”) builds the person’s skill for the long term. A little affiliative warmth helps too, but the need here is growth.'
      },
      {
        q: 'You must tell the team a project is cancelled. What should come <b>first</b>?',
        o: [
          'Announce it quickly before you change your mind',
          'Regulate yourself: pause, breathe, then plan what to say',
          'Tell everyone it is great news',
          'Wait until all questions have answers'
        ],
        a: 1,
        why: 'Your mood will spread, so steady yourself first. Then name feelings, share what is known and unknown, give a next step with an owner, and follow up 1:1.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a team of six. Leadership has just told you that next quarter’s budget is cut and the team’s favourite project, “Orion”, is paused. You have a team meeting in one hour. Plan what you will do and say, using the five steps from the lesson.',
      hint: 'Pause first. Then: name what people may feel, separate known from unknown, give one clear next step with an owner, and plan your 1:1 follow-ups.',
      solution: [
        '# Model answer',
        '1. Regulate: 5 minutes alone. Name my own feeling',
        '   (disappointed, a bit anxious). Slow breaths.',
        '   Write the key facts on one card.',
        '2. Name feelings: “This is hard news. Many of you',
        '   put months into Orion — it is OK to feel let down.”',
        '3. Facts and unknowns:',
        '   Known: Orion is paused from Monday; no job cuts.',
        '   Not yet known: whether it restarts in Q3 —',
        '   I will update you by the 15th.',
        '4. Next step + owner: “Kai will write a short',
        '   hand-over note so Orion can restart cleanly. Due Friday.”',
        '5. Follow up 1:1 this week, starting with the two people',
        '   who worked on Orion the most.',
        'Style: affiliative + visionary today; not commanding.',
        'Avoid: false cheer (“this is great!”), blaming leadership.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'psychological-safety': {
    quiz: [
      {
        q: 'What is <b>psychological safety</b> (Amy Edmondson)?',
        o: [
          'A rule that nobody may criticise anyone',
          'A shared belief that it is safe to take interpersonal risks in the team',
          'Job security for every team member',
          'A policy that removes deadlines'
        ],
        a: 1,
        why: 'It is about feeling safe to ask questions, admit mistakes and raise concerns without being embarrassed or punished — not about removing standards.'
      },
      {
        q: 'A team has <b>high standards but low safety</b>. Which zone is it in?',
        o: ['Comfort', 'Apathy', 'Anxiety', 'Learning'],
        a: 2,
        why: 'High bar + fear of speaking up = anxiety. The goal is the learning zone: keep the bar, add safety.'
      },
      {
        q: 'Someone tells you they made a costly mistake. Which response builds safety?',
        o: [
          '“Who else knew about this?”',
          '“Thank you for telling us fast. Let’s fix it together, then see how to prevent it.”',
          '“Don’t worry, it doesn’t matter at all.”',
          'Say nothing in the meeting and raise it at their review'
        ],
        a: 1,
        why: 'Thank first, then fix and learn. Blame hides the next mistake; pretending it does not matter lowers standards.'
      },
      {
        q: 'Which is a useful <b>signal</b> that safety is low?',
        o: [
          'People sometimes disagree in meetings',
          'Bad news reaches the leader late, and the same few people do all the talking',
          'The team sets ambitious goals',
          'Someone asks a basic question'
        ],
        a: 1,
        why: 'Late bad news and uneven airtime suggest people do not feel safe to speak. Open disagreement and basic questions are healthy signs.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have just taken over a team. In your first two meetings nobody asked a question, and last week a bug the team knew about for days reached a customer. Plan your next two weeks to build psychological safety — without lowering the bar.',
      hint: 'Use the four leader moves: frame work as learning, admit your own gaps, ask real questions, respond well to bad news. Add one or two signals you will watch.',
      solution: [
        '# Model answer',
        'Frame: in the next meeting say “This product is complex;',
        '  we will find problems. I want to hear them early —',
        '  that is part of the job, not a failure.”',
        'Admit gaps: “I’m new and I will miss things.',
        '  Please tell me when I do.”',
        'Ask real questions: name people — “Mei, what risk',
        '  do you see in this plan?” Add a silent 2-min',
        '  written round so quieter people can contribute.',
        'Respond well: run a blameless review of the bug —',
        '  what happened, why it stayed hidden, what we change.',
        '  Thank the first person who raises the next issue.',
        'Keep the bar: same quality and deadline goals,',
        '  stated clearly.',
        'Signals: who speaks (tally airtime) and how many',
        '  days from “someone knew” to “issue raised”.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'eq-habits': {
    quiz: [
      {
        q: 'Why does the plan focus on small daily reps instead of reading more about EQ?',
        o: [
          'Reading about EQ is harmful',
          'Under stress, people fall back on well-practised reactions — practice builds new ones',
          'EQ cannot be learned at all',
          'Daily reps are only needed for children'
        ],
        a: 1,
        why: 'Knowing is not doing. Repeating a small behaviour in real situations is what gradually changes your default reaction.'
      },
      {
        q: 'What is the focus of <b>week 2</b> in the plan?',
        o: [
          'Notice: three emotion check-ins a day',
          'Pause: one breath between the trigger and your reply',
          'Understand: one curious question a day',
          'Respond: an if–then plan for one trigger'
        ],
        a: 1,
        why: 'Week 1 notices, week 2 pauses, week 3 understands, and days 22–30 practise a planned new response.'
      },
      {
        q: 'Which is a well-formed <b>if–then plan</b>?',
        o: [
          '“I will be calmer from now on.”',
          '“If a message makes me angry, then I wait 10 minutes and ask one question first.”',
          '“I should never feel angry at work.”',
          '“Then I will try harder.”'
        ],
        a: 1,
        why: 'An implementation intention names a specific trigger (if) and a specific action (then). Vague goals and “never feel” rules do not.'
      },
      {
        q: 'You completed 24 of 30 days. How should you see it?',
        o: [
          'A failure — the plan only works if every day is done',
          'A good result — aim for most days, review, and keep going',
          'A reason to restart from day 1',
          'Proof that habits do not work for you'
        ],
        a: 1,
        why: '24 / 30 = 80%. Occasional missed days are normal; giving up after a miss is the real risk. Use the weekly review to adjust.'
      }
    ],
    tryit: {
      task: '<b>Try it:</b> Pick one real situation at work that often triggers a strong reaction in you. Write (1) a one-line emotion log entry for the last time it happened, and (2) an if–then plan for next time.',
      hint: 'Log: time · situation · emotion (one precise word) · intensity 1–10 · what you did · what you will try. Plan: “If [specific trigger], then [small, specific action].”',
      solution: [
        '# Model answer',
        'Log entry:',
        '  16:30 · my manager moved my deadline forward',
        '  in the group chat · emotion: resentful · 7/10',
        '  did: replied “fine.” and went quiet',
        '  next time: ask for 5 minutes to understand why',
        '',
        'If–then plan:',
        '  If a deadline changes without warning,',
        '  then I take one slow breath, write down',
        '  what I need (time? scope?), and ask',
        '  “Can we talk for 5 minutes about the trade-offs?”',
        '',
        'Rehearse it twice this week; review on Friday.',
        'Note: if strong emotions feel unmanageable for a long',
        'time, talking to a professional is a good step.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
