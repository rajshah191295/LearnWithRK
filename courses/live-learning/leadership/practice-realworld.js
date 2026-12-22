/* Leadership & Strategy track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'first-90-days': {
    quiz: [
      {
        q: 'Maya was the best engineer and is now team lead. What does “<b>promote yourself</b>” mean?',
        o: [
          'Ask for a bigger title and salary straight away',
          'Let go of the old job: her value is now the team’s results, not her own code',
          'Keep doing the hardest code so the team respects her',
          'Announce a new strategy in the first week'
        ],
        a: 1,
        why: 'A new role needs a new way of adding value. Many new leaders stay in the old job because it feels productive — and the team waits for them.'
      },
      {
        q: 'Why ask <b>everyone the same three questions</b> on a listening tour?',
        o: [
          'It is faster than preparing different questions',
          'So answers can be compared and themes found, not just the loudest opinion',
          'Because HR requires a standard form',
          'So nobody can complain about the questions'
        ],
        a: 1,
        why: 'Same questions → comparable answers. Seven of twelve people mentioning slow releases is a theme; one person wanting a rewrite is a data point.'
      },
      {
        q: 'The team ships fine today but gets slower each month, and most people don’t see a problem. Which <b>STARS</b> situation is it?',
        o: ['Start-up', 'Turnaround', 'Realignment', 'Sustaining success'],
        a: 2,
        why: 'Realignment: drifting toward trouble while many people feel things are OK. The first job is to make the need for change visible.'
      },
      {
        q: 'Which is the best <b>early win</b>?',
        o: [
          'Rewrite the whole service (high impact, very high effort)',
          'A new team logo (easy, but nobody cares)',
          'Fix flaky release tests, owned by the team (high impact, low effort)',
          'Fix every bug yourself over a weekend'
        ],
        a: 2,
        why: 'A good early win is visible, cares about what the team cares about, is achievable soon — and is won with the team, so it builds the right habits.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You start as team lead of a 6-person team in two weeks. Your new boss says, “Just make the team better.” Write your plan for the first 30 days in 5–7 short lines.',
      hint: 'Think: who you will talk to and what you will ask, how you will agree clear goals with your boss, and how you will choose an early win.',
      solution: [
        '# My first 30 days',
        'Week 1: 1:1 with each of the 6 engineers — same 3 questions:',
        '  what works? what doesn’t? what would you change?',
        'Weeks 1–3: 1:1s with my boss, 3 peer leads and 2 key customers',
        'Week 2: first expectations talk with my boss: situation,',
        '  goals for day 90, how they like updates, resources',
        'Week 3: list the top themes; diagnose the situation (STARS)',
        'Week 4: write 3 day-90 goals, agree them with my boss in writing',
        'Week 4: pick 1–2 early wins with the team — they own the fix'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'crisis-leadership': {
    quiz: [
      {
        q: 'A big outage starts and five people are all fixing things at once. What should the leader do <b>first</b>?',
        o: [
          'Join in and fix the database personally',
          'Name one incident lead and split roles: fixers, communicator, scribe',
          'Wait until the cause is known before saying anything',
          'Find out whose change caused it'
        ],
        a: 1,
        why: 'Clear roles stop duplicated and risky work. One lead decides, fixers fix, one person communicates, one keeps the log.'
      },
      {
        q: 'What belongs in a good <b>status update</b> during an incident?',
        o: [
          'A guess at the cause, to sound confident',
          'Only good news',
          'What we know, what we don’t know yet, what we’re doing, and the time of the next update',
          'The name of the person who made the mistake'
        ],
        a: 2,
        why: 'Honest, plain facts plus a time for the next update. Then keep that promise — even if the update is “no news yet”.'
      },
      {
        q: 'Two options to stop the harm: roll back yesterday’s release, or edit payment records by hand. Which first?',
        o: [
          'Edit records by hand — it is more direct',
          'Roll back: it is reversible (a two-way door) and low risk',
          'Do both at the same time',
          'Neither — wait for a full analysis'
        ],
        a: 1,
        why: 'Under pressure, move fast on what you can undo. A one-way change like editing data by hand needs more care and a second pair of eyes.'
      },
      {
        q: 'What makes a post-incident review <b>blameless</b>?',
        o: [
          'Nobody is allowed to mention what went wrong',
          'It looks at the system and conditions that allowed the failure, so people share facts openly',
          'Only managers attend',
          'It is skipped if the outage was short'
        ],
        a: 1,
        why: 'Blameless does not mean “no accountability”: it means fixing the system (tests, rollouts, alerts) instead of punishing a person — so the next problem is reported early.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> 20 minutes into an outage, your CEO messages you: “What is going on?? Customers are angry.” You don’t know the cause yet. Write your reply (4–6 short lines).',
      hint: 'Calm, plain words. Known / not known / doing / next update time. No guessing, no blame.',
      solution: [
        'Hi — I’m leading the incident.',
        'Known: since 09:12 about 38% of card payments fail. No data lost so far.',
        'Not known yet: the cause.',
        'Doing: rolling back yesterday’s release (safe, reversible).',
        'Kai is updating customers on the status page.',
        'Next update from me at 09:55, even if there is no news.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'leadership-pipeline': {
    quiz: [
      {
        q: 'In the <b>leadership pipeline</b>, what changes at each “turn” to a new level?',
        o: [
          'Only the job title and salary',
          'Skills, how you use your time, and what you value as real work',
          'Nothing — good leaders lead the same way at every level',
          'Only the number of people you manage'
        ],
        a: 1,
        why: 'Each turn needs new skills, a new use of time and new work values — for example, valuing others’ results as much as your own.'
      },
      {
        q: 'Ravi, a new lead, spends 60% of his week coding: “It’s faster if I do it.” What is the risk?',
        o: [
          'None — leads should always code the most',
          'He stays in the old job: the team doesn’t grow and he becomes the bottleneck',
          'The code quality will drop',
          'HR will complain'
        ],
        a: 1,
        why: 'This is the most common trap at turn 1. Faster today, slower every day after — because nobody else learns.'
      },
      {
        q: 'What does <b>70-20-10</b> suggest for a development plan?',
        o: [
          '70% courses, 20% reading, 10% practice',
          'Mostly stretch work, then coaching and feedback, then courses',
          '70% of people get promoted',
          'Spend 70% of the week on training'
        ],
        a: 1,
        why: 'A rule of thumb: most growth comes from real, challenging work, supported by coaching and feedback, with courses adding a smaller part.'
      },
      {
        q: 'What is a fair way to use the <b>9-box</b> grid?',
        o: [
          'As a final label that decides promotions on its own',
          'As a conversation starter, with evidence, calibration with peers and a check for bias',
          'Keep it secret and never talk about it',
          'Rate potential by how confident people sound'
        ],
        a: 1,
        why: 'Potential ratings are opinions. Use evidence, compare across managers, watch for “people like us” bias, and talk with the person about their goals.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Lina is a strong engineer who says she wants to become a team lead in a year. Write a one-quarter development plan (5–7 short lines) using 70-20-10 and a safety net.',
      hint: 'Stretch tasks that grow step by step, who coaches her and how often, one small course, and how you check in without taking the work back.',
      solution: [
        '# Lina · Q1 growth plan',
        'Goal: ready to lead a small team in about 12 months',
        '70% stretch: run stand-ups (wk 1), retros (wk 3),',
        '  lead the checkout migration (wk 6), mentor a new joiner (wk 9)',
        '20% coaching: mentor every 2 weeks; feedback after each demo',
        '10% courses: one short leadership course',
        'Safety net: 30-min check-in each week — I ask, I don’t take over',
        'Review at the end of the quarter: what grew, what is next'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
