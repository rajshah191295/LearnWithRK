/* Agile Coaching & Scrum Master track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'coaching-grow': {
    quiz: [
      { q: 'What does <b>GROW</b> stand for?', o: ['Goal, Results, Outcome, Win', 'Goal, Reality, Options, Will', 'Growth, Review, Options, Work', 'Goal, Risk, Owner, When'], a: 1,
        why: 'Goal, Reality, Options, Will: a coaching structure popularised by John Whitmore.' },
      { q: 'Which is an <b>open</b> coaching question?', o: ['“Don’t you think you should pair more?”', '“Did the pairing work?”', '“What else could you try?”', '“Why didn’t you ask me first?”'], a: 2,
        why: 'Open questions start with what or how. The first hides advice, the second is yes/no, and the last sounds like blame.' },
      { q: 'Why does the coach ask for the person’s <b>own</b> goal first?', o: ['Their own goal gives them energy and ownership', 'It saves time', 'The Scrum Guide requires it', 'So the coach can judge it'], a: 0,
        why: 'People commit to what they chose. A goal imposed from outside gets compliance at best.' },
      { q: 'In the <b>Reality</b> step, what helps most?', o: ['The coach’s opinion of the person', 'A list of solutions', 'Comparing them to other teams', 'Concrete facts, without blame'], a: 3,
        why: 'Facts such as “11 of 14 bugs” let the person see the pattern themselves.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Product Owner says: “Stakeholders keep adding urgent items mid-Sprint and I can’t say no.” Write four GROW questions you would ask her, one per step.',
      hint: 'Goal: what she wants. Reality: what happens now, with facts. Options: what else. Will: one step and a date.',
      solution: 'Goal: “What would a good month look like for you with these stakeholders?” Reality: “How many urgent items arrived last Sprint, and what happened to the Sprint Goal?” Options: “What could you try? What else?” (for example a weekly slot to review requests, a visible ordered backlog, an agreed rule for true emergencies). Will: “Which one will you try first, and when will we check how it went?”',
      lang: 'notes'
    }
  },
  'flow-metrics': {
    quiz: [
      { q: 'A team has 12 items in progress and finishes 4 per week. By Little’s Law, what is the average cycle time?', o: ['4 weeks', '3 weeks', '12 weeks', '0.33 weeks'], a: 1,
        why: 'Average cycle time = WIP ÷ throughput = 12 ÷ 4 = 3 weeks.' },
      { q: 'Cycle times: 2, 3, 3, 4, 5, 5, 6, 7, 9, 14 days. What is the 85th percentile (nearest rank)?', o: ['5.8 days', '7 days', '14 days', '9 days'], a: 3,
        why: 'Rank = 85% × 10 = 8.5, rounded up to 9; the 9th value is 9 days. 9 of 10 items finished within it.' },
      { q: 'Why is a <b>WIP limit</b> useful?', o: ['It makes people busier', 'It replaces Sprint Planning', 'With the same throughput, fewer items in progress means each finishes sooner', 'It raises velocity points'], a: 2,
        why: 'Little’s Law: lower WIP with steady throughput gives a shorter cycle time.' },
      { q: 'A stakeholder asks “when will these 20 items be done?” Weekly throughput ranges from 3 to 6. Best answer?', o: ['“In about 4 to 7 weeks; I’ll update it weekly.”', '“In exactly 5 weeks.”', '“We cannot say.”', '“In 2 weeks if we work harder.”'], a: 0,
        why: '20 ÷ 6 ≈ 4 weeks, 20 ÷ 3 ≈ 7 weeks. A range based on data is honest and useful.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team has 18 items in progress for 6 people, throughput is 6 a week, and one item is 25 days old. Work out the average cycle time and suggest three changes.',
      hint: 'Use Little’s Law, then think about WIP, old items and visibility.',
      solution: 'Average cycle time = 18 ÷ 6 = 3 weeks. Changes: agree a WIP limit (for example 6, one per person or less, then pair); look at the 25-day item first at every Daily Scrum and swarm on it; show item age on the board so old items are visible. Measure cycle time again after two Sprints.',
      lang: 'notes'
    }
  },
  'scaling-carefully': {
    quiz: [
      { q: 'How many communication paths do 10 people have?', o: ['20', '100', '90', '45'], a: 3,
        why: 'n × (n − 1) ÷ 2 = 10 × 9 ÷ 2 = 45.' },
      { q: 'What is a <b>feature team</b>?', o: ['A team that builds whole features end to end, with all the skills needed', 'A team that only does UI work', 'A team that writes feature specifications', 'A temporary team for one feature'], a: 0,
        why: 'Feature teams are cross-functional and long-lived, so features do not need hand-offs between layer teams.' },
      { q: 'Four teams work on one product. How many Product Backlogs should there be?', o: ['Four, one per team', 'One per Sprint', 'One', 'None; each team uses its own list'], a: 2,
        why: 'One product, one Product Backlog and one Product Owner, so the teams share one ordering of value.' },
      { q: 'Leaders want a scaling framework because one team keeps missing its Sprint Goals. What is the best first step?', o: ['Roll out SAFe to all teams', 'Help that one team deliver a Done Increment first', 'Add a second Scrum Master', 'Double the team size'], a: 1,
        why: 'Scaling a team that does not deliver multiplies its problems. Fix the base first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A product has three component teams (front end, back end, QA). Every feature needs all three and takes 4 Sprints. Propose a change and one way to measure if it worked.',
      hint: 'Think about hand-offs, team shape and one backlog.',
      solution: 'Re-form into three cross-functional feature teams, each with front end, back end and testing skills, all pulling from one Product Backlog with one Product Owner and one Definition of Done. Measure the cycle time of features (from start to Done) before and after: the goal is one Sprint or less for most features.',
      lang: 'notes'
    }
  }
});
