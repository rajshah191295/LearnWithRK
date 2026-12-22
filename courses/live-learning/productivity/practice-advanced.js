/* Productivity & Habits track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'task-systems': {
    quiz: [
      { q: 'What is the main job of the <b>capture</b> step?', o: ['Decide what each item means', 'Get every open loop out of your head into one trusted inbox', 'Put tasks on the calendar', 'Finish the easiest tasks first'], a: 1,
        why: 'Capture only collects. Deciding comes next, in clarify. The goal is that nothing lives only in your head.' },
      { q: 'An item needs action and takes about 90 seconds. What does the method suggest?', o: ['Add it to next actions', 'Put it on the calendar', 'Do it now', 'Move it to someday/maybe'], a: 2,
        why: 'The two-minute rule: if it takes less than two minutes, doing it is faster than tracking it.' },
      { q: 'Which is a good <b>next action</b> for the project “Plan Q3 offsite”?', o: ['Offsite', 'Think about the offsite', 'Send a date poll to the team', 'Make the offsite great'], a: 2,
        why: 'A next action is a concrete, visible step that starts with a verb and can be done now.' },
      { q: 'What should go on the <b>calendar</b>?', o: ['Everything you hope to do this week', 'Only things tied to a fixed date or time', 'All next actions, in order', 'Ideas for later'], a: 1,
        why: 'Keep the calendar for fixed times. If it fills with “hope to” items, you stop trusting it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> It is Monday morning. Your head and inbox hold: a client asking for a quote, a reminder that the car needs a service, a team member who promised you test results, a conference idea for next year, a 1-minute reply to HR, a dentist appointment on Thursday at 16:00, and “prepare the Q4 roadmap”. Clarify each item: where does it go, and what is the next action?',
      hint: 'For each one ask: actionable? If no: trash, reference or someday. If yes: under 2 minutes, someone else’s job, fixed date, or next actions? Is it a project needing a first step?',
      solution: [
        'Client quote → next actions: “draft quote for Ana”',
        'Car service → next actions: “call garage to book”',
        'Test results (promised by Raj) → waiting for',
        'Conference idea → someday / maybe',
        'HR reply (1 min) → do it now',
        'Dentist Thu 16:00 → calendar',
        'Q4 roadmap → project; next action:',
        '  “list last quarter’s open items (30 min)”',
        'Then: inbox empty, and review it all on Friday.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'procrastination': {
    quiz: [
      { q: 'What does research mostly say procrastination is?', o: ['Laziness', 'Poor time management only', 'A way to escape bad feelings about a task, at a later cost', 'A sign of low intelligence'], a: 2,
        why: 'Researchers such as Sirois and Pychyl describe it as short-term mood repair: we avoid how the task makes us feel.' },
      { q: 'In the rough formula, why does motivation jump just before a deadline?', o: ['Value goes up', 'Delay gets very small', 'Impulsiveness disappears', 'Expectancy drops'], a: 1,
        why: 'Delay is in the denominator. In the lesson, the report went from 1.1 to 12 as the deadline arrived.' },
      { q: 'With E = 8, V = 6, I = 2 and D = 1, what is the report’s motivation score?', o: ['12', '16', '24', '48'], a: 2,
        why: '(8 × 6) ÷ (2 × 1) = 48 ÷ 2 = 24. Shrinking the first step and setting a mini-deadline did it.' },
      { q: 'You missed your planned start again. Which response helps most next time?', o: ['“I’m hopeless, I always do this”', '“It happened, that’s human. 10 minutes now.”', 'Wait until you feel motivated', 'Move the deadline later'], a: 1,
        why: 'Self-forgiveness lowers the bad feeling that fuels avoidance; harsh self-talk feeds the loop.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have been putting off your tax paperwork for three weeks. It is due in a month. The folder is a mess, you are not sure what forms you need, and every evening you end up watching shows. Use the four levers (expectancy, value, delay, distraction) and one if–then plan to get started this week.',
      hint: 'What makes it feel bad? Make the first step tiny and certain. Bring a payoff closer. Make the dull part nicer. Put friction on the shows. Then write “If [time and place], then I [first step].”',
      solution: [
        'Feeling: confused and a bit anxious about mistakes.',
        'Expectancy: first step = “sort papers into 3 piles,',
        '  15 minutes”. Nothing else.',
        'Delay: tell a friend I will send a photo of the',
        '  piles by Wednesday 20:00.',
        'Value: favourite podcast only while doing taxes.',
        'Distraction: log out of the streaming app on weekdays.',
        'If–then: “If it is Tuesday after dinner, then I open',
        '  the folder at the kitchen table.”',
        'If I slip: “That’s human. 15 minutes tomorrow.”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'burnout-prevention': {
    quiz: [
      { q: 'Which three dimensions does the WHO (ICD-11) use to describe burnout?', o: ['Anger, sadness, fear', 'Exhaustion, cynicism or mental distance, reduced efficacy', 'Long hours, low pay, bad boss', 'Insomnia, headaches, back pain'], a: 1,
        why: 'ICD-11 lists burnout as an occupational phenomenon with exhaustion, mental distance or cynicism, and reduced professional efficacy.' },
      { q: 'In the demands–resources view, which is a <b>resource</b>?', o: ['Always-on chat', 'Unclear priorities', 'Support from your manager', 'Tight deadlines'], a: 2,
        why: 'Resources such as support, control and recovery protect energy. The others are demands.' },
      { q: 'Leila’s six-areas check showed mismatches in workload and control. What fits best?', o: ['Change jobs immediately', 'Take more yoga classes and change nothing else', 'Agree priorities and reply hours with her manager', 'Work harder to catch up'], a: 2,
        why: 'Fix the work where the mismatch is: fewer competing priorities and more control over her time.' },
      { q: 'When should you go beyond self-help and see a professional?', o: ['Never, burnout is just stress', 'When signs last for weeks, or sleep and mood suffer', 'Only after you quit', 'Only if your manager agrees'], a: 1,
        why: 'Lasting signs, sleep or mood problems need a doctor, counsellor or EAP. If you feel unsafe, get urgent help right away.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For the last six weeks you have answered chat until 22:00, weekends no longer feel restful, and you have started thinking “what’s the point?” about a project you used to enjoy. Write a short plan: what you notice, which of the six areas look mismatched, what you will ask your manager, how you will recover, and when you would get professional help.',
      hint: 'Name the signs first. Then go through workload, control, reward, community, fairness, values. Pick one ask for the manager and two recovery habits. Be clear about your “get help” trigger.',
      solution: [
        'Notice: exhaustion (weekends don’t help), cynicism',
        '  (“what’s the point?”), late-night chat.',
        'Mismatches: workload (too much) and control',
        '  (no say over priorities or hours).',
        'Ask manager: “Can we agree my top 3 for this month',
        '  and team reply hours of 9:00–18:00?”',
        'Recover: laptop shut at 18:30; one evening a week',
        '  for a hobby; a real lunch break.',
        'Check in 2 weeks. If signs last, or sleep and mood',
        '  get worse, see a doctor or the EAP.',
        'If I ever feel unsafe: urgent help, the same day.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
