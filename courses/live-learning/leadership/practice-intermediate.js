/* Leadership & Strategy track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'delegation': {
    quiz: [
      {
        q: 'Which job should a team lead usually <b>keep</b> rather than delegate?',
        o: ['The weekly status report', 'Pay reviews for the team', 'Preparing a sprint demo', 'Routine vendor follow-ups'],
        a: 1,
        why: 'Pay, people issues and sensitive calls stay with the leader. Repeatable and stretch work are good to hand off.'
      },
      {
        q: 'Leo is new to a task. Which delegation level fits best at first?',
        o: ['Level 5: own it, no report needed', 'Level 4: decide, then tell me', 'Level 2: you propose, I decide', 'No delegation at all'],
        a: 2,
        why: 'Match the level to experience with <b>this</b> task. Start lower, then raise the level as skill and trust grow.'
      },
      {
        q: 'A team member brings a problem and asks “What should I do?”. What helps avoid upward delegation?',
        o: ['Solve it quickly yourself', 'Ask “What do you suggest?”', 'Take the task back', 'Tell them to work it out alone'],
        a: 1,
        why: 'Asking for their suggestion keeps the problem (the “monkey”) with them, with your support.'
      },
      {
        q: 'After you delegate a task, who is accountable for the result?',
        o: ['Only the person doing it', 'Nobody until it is done', 'You still are', 'Whoever reviews it last'],
        a: 2,
        why: 'You hand off the work and authority, not the accountability. They get the credit; you own the outcome.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a team of four and work 55 hours a week. You still write the monthly client report yourself, and Priya, a capable analyst, wants more responsibility. Write the hand-off you would give Priya.',
      hint: 'Use the five lines: outcome, why, limits, authority level, check-ins. Which level fits someone capable but new to this report?',
      solution: '# Model answer\n- Outcome: client report sent by the 3rd, 2 pages\n- Why: the client sets next month’s budget from it\n- Limits: same template; no new metrics without asking\n- Authority: level 3 for the first month\n  (Priya decides after checking with me), level 4 after\n- Check-ins: outline on the 28th, draft on the 1st\n- Credit: Priya presents it on the client call',
      lang: 'notes'
    }
  },
  'decision-rights': {
    quiz: [
      {
        q: 'In RACI, what does <b>A</b> (Accountable) mean?',
        o: ['The person who does the work', 'The person who owns the result and gives the final yes or no', 'Anyone asked for advice', 'Anyone told afterwards'],
        a: 1,
        why: 'R does the work; A owns the result. Each row needs exactly one A.'
      },
      {
        q: 'What is the difference between <b>C</b> and <b>I</b>?',
        o: ['C is told after; I is asked before', 'There is no real difference', 'C is asked before (two-way); I is told after (one-way)', 'C is senior; I is junior'],
        a: 2,
        why: 'Consulted people give input before the decision. Informed people are simply told the outcome.'
      },
      {
        q: 'A row in your grid has two As. What is the problem?',
        o: ['Nothing, it shares the load', 'Nobody clearly decides, so conflict and delay are likely', 'The work will be done twice', 'It needs more Cs'],
        a: 1,
        why: 'Two owners usually means no owner. Pick one A and make the other a C with a real say.'
      },
      {
        q: 'One person is A on most rows of the grid. What does that suggest?',
        o: ['A well-run team', 'A possible bottleneck', 'They should also be R everywhere', 'Too many people are informed'],
        a: 1,
        why: 'Many As in one column means decisions queue behind one person. Push some As down to the people closest to the work.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your design lead and your engineering lead keep arguing about who decides when a feature is “ready to ship”. Sketch the RACI row for that decision and say how you would agree it.',
      hint: 'Exactly one A. Who does the work of checking readiness (R)? Who must be asked before (C), and who just needs to know (I)?',
      solution: '# Model answer\nDecision: feature ready to ship\n- R: QA lead (runs the release checklist)\n- A: product manager (final yes/no)\n- C: design lead, engineering lead\n- I: support team, marketing\n# How to agree it\n- Meet with both leads, show the draft row\n- Agree what each C can block (e.g. a failed check)\n- Share the grid; review after two releases',
      lang: 'notes'
    }
  },
  'coaching-style': {
    quiz: [
      {
        q: 'What does GROW stand for?',
        o: ['Goal, Reality, Options, Way forward', 'Guide, Review, Order, Wait', 'Goal, Results, Outcomes, Work', 'Growth, Reflection, Ownership, Wins'],
        a: 0,
        why: 'Goal, Reality, Options, Way forward (or Will), made popular by John Whitmore.'
      },
      {
        q: 'When is <b>telling</b> usually better than coaching?',
        o: ['When someone capable is stuck', 'During a 1:1 about career goals', 'During a crisis or with someone new to the task', 'Whenever you know the answer'],
        a: 2,
        why: 'In a crisis people need clear direction, and beginners need teaching. Coaching suits capable people who are stuck.'
      },
      {
        q: 'Why is “And what else?” a useful coaching question?',
        o: ['It ends the conversation quickly', 'It often brings out a better second or third idea', 'It lets the manager give the answer', 'It checks the deadline'],
        a: 1,
        why: 'The first idea is rarely the only one. A simple follow-up widens the options.'
      },
      {
        q: 'A coaching chat ends with good ideas but no next step. Which part of GROW was skipped?',
        o: ['Goal', 'Reality', 'Options', 'Way forward'],
        a: 3,
        why: 'W turns options into a commitment: what they will do, and by when.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tom, an experienced developer, tells you in a 1:1: “Code reviews take me forever and I’m falling behind.” Write the four GROW questions you would ask, one for each letter.',
      hint: 'Open questions (what, how) that Tom answers. Save your own ideas for later, as options.',
      solution: '# Model answer\n- G: “What would a good week of reviews look like?”\n- R: “Where does the time go now? What have you tried?”\n- O: “What could you change? …And what else?”\n- W: “Which will you try this week, and how will we know?”\n- Only if asked: offer an idea as one more option',
      lang: 'notes'
    }
  }
});
