/* Managing Teams track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons
 * (merging teams, onboarding, team health check, cross-functional teams). Companies and people are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tm-merging-teams': {
    quiz: [
      { q: 'Atlas (5 people) and Birch (4 people) are merged into <b>one team of 9</b>. How many lines of communication does it have?', o: ['16', '36', '45', '81'], a: 1,
        why: 'n(n−1)/2 = 9 × 8 / 2 = 36, more than double the 10 + 6 = 16 the two teams had apart.' },
      { q: 'In Option B, why does each squad take people from <b>both</b> old teams?', o: ['It gives fewer lines of communication', 'So nobody has to learn new code', 'To stop “us vs them” and spread knowledge of both systems', 'Because squads must have an odd number of people'], a: 2,
        why: 'Mixed squads build new relationships from day one. Keeping the old teams intact keeps the old camps.' },
      { q: 'The two teams have different code review rules. What does the case recommend?', o: ['The bigger team’s rule wins', 'The manager picks one and says nothing', 'Keep both rules, one per old team', 'Pick one openly, trial it for 4 weeks, review it at the retro'], a: 3,
        why: 'Deciding openly with a trial and a review date is fair to both teams and lets real results settle it.' },
      { q: 'The merged group finished 14 items a week before; in week 1 after the merge it finished 9. What is the best reading?', o: ['An expected dip while the group storms; keep measuring weekly', 'The merge failed and should be undone', 'Add more people to catch up', 'Stop measuring until things settle'], a: 0,
        why: 'A new group goes back to storming. Plan for the dip and watch the trend; here output was back above 14 by week 5.' }
    ],
    tryit: {
      task: '<b>Plan a merge.</b> Team Cedar (6 people, Scrum, 2 approvals per review, own on-call rota) and team Delta (3 people, Kanban, 1 approval, own rota) will own one product together. Count the lines of communication for: today, one team of 9, and two mixed squads (5 + 4) with one lead link. Pick a shape, decide the three practice clashes, and say how many weeks a year each person is on call before and after.',
      hint: 'Lines = n(n−1)/2. On-call weeks a year ≈ 52 ÷ the number of people in the rota.',
      solution: [
        'Lines today: 6×5/2 + 3×2/2 = 15 + 3 = 18',
        'One team of 9: 9×8/2 = 36',
        'Two mixed squads: 10 + 6 + 1 = 17  ← choose',
        '- Each squad gets people from Cedar and Delta',
        'Clashes (trial 4 weeks, review at retro):',
        '- Planning: Kanban flow + review every 2 weeks',
        '- Code review: 1 approval, pair on risky changes',
        '- On-call: one shared rota of 9',
        'On-call weeks a year per person:',
        '- Cedar: 52 ÷ 6 ≈ 9 · Delta: 52 ÷ 3 ≈ 17',
        '- After: 52 ÷ 9 ≈ 6',
        'Tell leaders: expect a dip for a few weeks;',
        'track items finished per week.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'tm-onboarding': {
    quiz: [
      { q: 'With no plan, Mia’s output over weeks 1–8 is 0, 10, 20, 30, 40, 50, 60, 70% of a full teammate. How much output is lost, in person-weeks?', o: ['0.7', '2.75', '3.5', '5.2'], a: 3,
        why: 'Lost each week = 100% − ramp. Sum: 100 + 90 + 80 + 70 + 60 + 50 + 40 + 30 = 520% = 5.2 person-weeks.' },
      { q: 'Who makes the best onboarding buddy?', o: ['A peer on the team, with time set aside for it', 'The new person’s manager', 'Whoever happens to be free that day', 'Someone from HR'], a: 0,
        why: 'A peer can answer the everyday “how do we do this here?” questions, and named time means it actually happens.' },
      { q: 'Why give a new engineer a small, real starter task in week 1?', o: ['To keep them busy while others work', 'Shipping a real change early builds confidence and walks them through the whole path to production', 'It saves reviewers’ time', 'It is a test they are expected to fail'], a: 1,
        why: 'One small change touches the repo, tests, review and deploy, so they learn the whole path and get an early win.' },
      { q: 'Ken spends 4 hours a week for 4 weeks as a buddy. With a 40-hour week, how many person-weeks is that?', o: ['0.1', '0.2', '0.4', '1.6'], a: 2,
        why: '4 × 4 = 16 hours; 16 ÷ 40 = 0.4 person-weeks — small next to the 2.45 person-weeks of output the plan wins back.' }
    ],
    tryit: {
      task: '<b>Write an onboarding plan.</b> A new tester, Rin, joins your team in two weeks. Write a one-page plan: what must be ready before day 1, who the buddy is and how much time they get, a starter task, 30 · 60 · 90-day goals, and three questions for the week-2 check-in.',
      hint: 'Use the lesson’s order: before day 1 → week 1 → 30/60/90 → check-in. Make each goal something you could see happen.',
      solution: [
        '# Onboarding plan · Rin (tester)',
        'Before day 1:',
        '- Laptop, accounts, test tools, repo access',
        '- Buddy: Sam, 4 h a week for 4 weeks',
        '- Starter task: automate 1 manual smoke test',
        'Week 1:',
        '- Pair with Sam; starter task merged by day 3',
        '- Walk through the release process once',
        '30 days: run the regression suite alone',
        '60 days: own testing for one feature',
        '90 days: join the release rota',
        'Week-2 check-in questions:',
        '- What confused you most so far?',
        '- Which doc was wrong or missing?',
        '- What would have helped on day 1?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'tm-health-check': {
    quiz: [
      { q: 'Seven people vote on one area: 1 green, 3 amber, 3 red. Using (2 × green + amber) ÷ (2 × 7), what is the score?', o: ['14%', '29%', '36%', '50%'], a: 2,
        why: '(2 × 1 + 3) ÷ 14 = 5 ÷ 14 ≈ 36%. This is the “Easy to release” row in the lesson.' },
      { q: 'Why are the votes anonymous?', o: ['It makes counting faster', 'So the manager can read them in private', 'It is required by law', 'So people vote honestly without fear of how it looks'], a: 3,
        why: 'The check is only useful if the colours are honest. Anonymous votes make it safe to vote red.' },
      { q: 'The check shows two areas are low. How many areas should the team act on this quarter?', o: ['At most two, each action with an owner and a date', 'All six areas at once', 'None until the next check', 'Only the ones the manager chooses'], a: 0,
        why: 'Focus gets things done. One or two owned actions, then check the same areas again next quarter.' },
      { q: 'A director wants a league table of every team’s health-check scores. What is the main risk?', o: ['None: more data is always better', 'People vote green to look good, and the check stops telling the truth', 'Scores will go down', 'The survey will take longer to run'], a: 1,
        why: 'Goodhart’s law: when a measure becomes a target, it stops being a good measure. Compare a team only with its own past.' }
    ],
    tryit: {
      task: '<b>Score a health check.</b> Six people voted [green, amber, red]. Last quarter: Pace [3,3,0], Teamwork [4,2,0], Learning [2,3,1], Tools [2,2,2]. This quarter: Pace [1,3,2], Teamwork [4,2,0], Learning [3,2,1], Tools [1,3,2]. Work out each score and its change, pick the areas to act on, and write one action for each with an owner and a date.',
      hint: 'Score = (2 × green + amber) ÷ (2 × 6) = (2g + a) ÷ 12, as a percentage. Round to whole numbers before you subtract.',
      solution: [
        'Score = (2g + a) ÷ 12',
        '          last → now    change',
        '- Pace      75% → 42%     −33',
        '- Teamwork  83% → 83%       0',
        '- Learning  58% → 67%      +9',
        '- Tools     50% → 42%      −8',
        'Biggest drop: Pace. Lowest two: Pace, Tools.',
        'First ask the team why, then act on two:',
        '- Pace: cut WIP to 3 items · Mei · 31 Oct',
        '- Tools: fix the slow test build · Joe · 15 Nov',
        'Check the same areas next quarter.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'tm-cross-functional': {
    quiz: [
      { q: 'A feature passes design → backend → frontend → QA. Waits before each are 4, 6, 5 and 4 days; work takes 3, 5, 4 and 2 days. What is the lead time for this first pass?', o: ['14 days', '19 days', '33 days', '39 days'], a: 2,
        why: 'Work 14 + waiting 19 = 33 days. The bug bouncing back to backend then pushed it to 39.' },
      { q: 'What is a team’s <b>bus factor</b>?', o: ['The fewest people who hold any one key skill', 'The number of teams a feature passes through', 'The number of handoffs in a release', 'How many people are on holiday at once'], a: 0,
        why: 'It is how many people could leave before a skill is gone. At 1, a single absence can stop the team.' },
      { q: 'With the same six people, why is the cross-functional team so much faster?', o: ['They work longer hours', 'They type faster', 'They have fewer meetings', 'There are no queues between teams, and parts of the work run in parallel'], a: 3,
        why: 'Most of the 39 days was waiting between teams. Removing handoffs removes the waits and the slow rework loop.' },
      { q: 'Your company has one security expert and five product teams. What is the sensible set-up?', o: ['Put the expert in the most important team', 'Keep the expert shared, and have teams book them early', 'Have each team hire its own security expert now', 'Skip security reviews to avoid waiting'], a: 1,
        why: 'Rare experts cannot sit in every team. Shared and booked early, they help all teams without becoming a surprise queue.' }
    ],
    tryit: {
      task: '<b>Build a skills matrix.</b> A five-person team needs design, backend, frontend, QA and data skills. Ana: backend, data. Bo: backend. Cy: frontend. Di: frontend, design. Ed: QA, backend. Count the people per skill, give the bus factor, and plan pairing so that every skill has at least two people.',
      hint: 'Bus factor = the smallest count in the “people” column. Pair each single-person skill with someone who has spare capacity in a well-covered skill.',
      solution: [
        'Skill      Ana Bo Cy Di Ed   people',
        'design              ●          1',
        'backend    ●   ●        ●      3',
        'frontend          ●  ●         2',
        'QA                      ●      1',
        'data       ●                   1',
        'Bus factor = 1 (design, QA, data)',
        'Pairing plan (one skill each):',
        '- Cy pairs with Di → design 2',
        '- Bo pairs with Ed → QA 2',
        '- Ed pairs with Ana → data 2',
        'Bus factor after = 2'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
