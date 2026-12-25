/* Agile Coaching & Scrum Master track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sprint-planning': {
    quiz: [
      { q: 'Velocity over three Sprints was 24, 19 and 23. Availability this Sprint is 42 of 50 days. About how many points is a sensible forecast?', o: ['22', '24', '18', '30'], a: 2,
        why: 'Average 22 × 42/50 (84%) ≈ 18. Planning at the plain average ignores that people are away.' },
      { q: 'Which question comes <b>first</b> in Sprint Planning?', o: ['Why is this Sprint valuable?', 'How many points can we take?', 'Who does which task?', 'What did we finish last Sprint?'], a: 0,
        why: 'The Sprint Goal (why) guides what is selected and how it is planned.' },
      { q: 'Who decides how much work the Developers take into the Sprint?', o: ['The Product Owner', 'The Scrum Master', 'The line manager', 'The Developers'], a: 3,
        why: 'The Product Owner proposes and clarifies, but only the Developers can judge what they can finish.' },
      { q: 'Mid-Sprint the team learns an item is much bigger. What should happen?', o: ['Work overtime to keep the promise', 'Renegotiate scope with the Product Owner, keeping the Sprint Goal', 'Cancel the Sprint at once', 'Hide it until the Review'], a: 1,
        why: 'The selection is a forecast. Scope can be clarified and renegotiated; the Sprint Goal stays.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Velocity: 30, 26, 28. Next Sprint includes a national holiday (1 of 10 days for everyone) and one of 6 Developers is away for 5 days. Work out a forecast and say how you would use it.',
      hint: 'Average first. Then person-days available ÷ normal person-days.',
      solution: 'Average = 28. Normal days = 6 × 10 = 60. Available = 6 × 9 − 5 = 49 (the absent person is away on 5 of the 9 working days). 49 ÷ 60 ≈ 82%, so 28 × 0.82 ≈ 23 points. Use it as a guide: agree a Sprint Goal that fits, pull items in order while they serve it, and let the Developers confirm.',
      lang: 'notes'
    }
  },
  'daily-scrum': {
    quiz: [
      { q: 'What is the purpose of the Daily Scrum?', o: ['To report status to the Scrum Master', 'To solve every technical problem', 'To inspect progress toward the Sprint Goal and adapt the plan', 'To update the burndown chart'], a: 2,
        why: 'It is a planning event for the Developers, focused on the Sprint Goal.' },
      { q: 'Why walk the board <b>right to left</b>?', o: ['Items nearest Done get attention first, so work finishes', 'It is the Scrum Guide rule', 'Managers read that way', 'It keeps To-do items hidden'], a: 0,
        why: 'Starting near Done focuses the team on finishing before starting more.' },
      { q: 'A design discussion starts during the Daily Scrum. Best move?', o: ['Let it run; it is important', 'Stop it and forbid the topic', 'Ask the Scrum Master to decide', 'Put it in a parking lot for the people who need it, right after'], a: 3,
        why: 'Keep the event to 15 minutes; only the people involved stay for the detailed talk.' },
      { q: 'Must the Scrum Master attend the Daily Scrum?', o: ['Yes, to run it', 'No; it is for the Developers, though the Scrum Master makes sure it happens', 'Yes, to take notes for management', 'No, Scrum Masters are not allowed'], a: 1,
        why: 'The Scrum Master ensures it takes place and teaches the team to keep it in its timebox, but the Developers own it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s Daily Scrum is a round of “yesterday / today” that takes 25 minutes, and a blocked item went unnoticed for three days. Write your plan for the next week.',
      hint: 'Change the focus (goal, board), the order (finish first) and your own role.',
      solution: 'Raise it in the Retro with the facts (25 minutes, 3-day block) and let the team pick a new format. Suggest: Sprint Goal visible, walk the board right to left, blocked items first, detailed talks to a parking lot. I stop being the audience: I stand at the side, and after a few days I only step in if the event loses focus.',
      lang: 'notes'
    }
  },
  'retrospective': {
    quiz: [
      { q: 'What is the right order of the five retrospective phases?', o: ['Gather data, set the stage, decide, insights, close', 'Set the stage, gather data, generate insights, decide what to do, close', 'Decide, gather data, insights, close, set the stage', 'Set the stage, decide, gather data, insights, close'], a: 1,
        why: 'Each phase prepares the next: you cannot find causes before you have data, or decide before you understand.' },
      { q: '5 people each get 3 dots. How many dots are there in total?', o: ['8', '10', '15', '35'], a: 2,
        why: '5 × 3 = 15. In the lesson they split 7, 5 and 3.' },
      { q: 'Last three Retros: 18 actions, 3 done. What should the team try?', o: ['Fewer actions, each with an owner and a check date', 'More actions, so some get done', 'Skip Retros until there is time', 'Let the Scrum Master do the actions'], a: 0,
        why: 'Fewer, owned actions get done: in the lesson 4 of 5 (80%) versus 3 of 18 (17%).' },
      { q: 'An anonymous safety check gives mostly 1s and 2s. What now?', o: ['Carry on with the normal agenda', 'Ask people to explain their low scores in public', 'Cancel the Retro', 'Make it safer first, for example talk about the low safety itself or change who is in the room'], a: 3,
        why: 'Without safety the data will be thin. Address safety before digging into problems.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Plan a 60-minute Retrospective for a team whose last three Retros felt boring and produced no change. Give the five phases with a time and one activity each.',
      hint: 'Spend the most time on data and insights; keep decide to one or two actions.',
      solution: 'Set the stage (5 min): purpose plus a 1–5 safety check. Gather data (15 min): a timeline of the Sprint, everyone adds events and feelings silently. Generate insights (20 min): cluster, dot-vote, then “5 whys” on the top cluster. Decide (10 min): one action with an owner and a check date, added to the next Sprint Backlog. Close (5 min): appreciations and “how could this Retro be better?”. Leave 5 minutes of buffer.',
      lang: 'notes'
    }
  }
});
