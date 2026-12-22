/* Productivity & Habits track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'weekly-review': {
    quiz: [
      {
        q: 'What are the three main phases of a GTD-style <b>weekly review</b>?',
        o: [
          'Plan, do, check',
          'Get clear, get current, get creative',
          'Urgent, important, delegate',
          'Capture, delete, forget'
        ],
        a: 1,
        why: 'Get clear (empty inboxes, mind sweep), get current (calendars, projects, waiting-for) and get creative (someday/maybe, top outcomes). Many people add a short reflection at the end.'
      },
      {
        q: 'During the review you find a project, “Office move”, with no next action. What should you write?',
        o: [
          '“Office move” again, in bold',
          '“Think about the office move”',
          'A concrete visible step, e.g. “Email Lee for 2 quotes”',
          'Nothing — it will come back when it is urgent'
        ],
        a: 2,
        why: 'A next action is the very next physical step you could do. Vague items like “think about” tend to sit on the list untouched.'
      },
      {
        q: 'Why look at the <b>next two weeks</b> of the calendar, not just next week?',
        o: [
          'To find deadlines that need preparation this week',
          'To delete meetings you don’t like',
          'Because GTD forbids planning further ahead',
          'To count how many meetings you have'
        ],
        a: 0,
        why: 'A board deck due next Thursday needs an outline this week. Looking ahead turns future deadlines into today’s prep tasks.'
      },
      {
        q: 'You chose three outcomes for the week. What makes them much more likely to happen?',
        o: [
          'Writing them in capital letters',
          'Adding seven more outcomes as backup',
          'Blocking calendar time for them around existing meetings',
          'Telling yourself to try harder'
        ],
        a: 2,
        why: 'Time-blocking turns a goal into a plan. If an outcome has no time on the calendar, other work usually fills that time.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> It is Friday at 15:00. You have 45 minutes, 52 unread emails, three sticky notes on your desk, a project “Website refresh” with no next action, and a big client presentation on Wednesday. Plan your weekly review, step by step, with rough times.',
      hint: 'Follow the phases: clear (inboxes + mind sweep), current (look back, look ahead, projects, waiting-for), creative (top 3 + time blocks), then reflect.',
      solution: [
        '# Model answer · 45 minutes',
        '15:00  Get clear (15 min)',
        '- Emails: delete/archive most, do 2-min replies,',
        '  delegate, defer the rest into my task list',
        '- Sticky notes → task list; mind sweep for the rest',
        '15:15  Get current (15 min)',
        '- Last week’s calendar: any follow-ups to send?',
        '- Next 2 weeks: client presentation Wed',
        '  → prep task “draft slides by Mon”',
        '- “Website refresh” next action:',
        '  “Book 30 min with Ana to agree the scope”',
        '- Waiting-for: chase anything older than ~5 days',
        '15:30  Get creative (10 min)',
        '- Top 3: presentation ready · scope agreed · ...',
        '- Block Mon 9–11 and Tue 9–10 for the slides',
        '15:40  Reflect (5 min)',
        '- What went well, what got in the way,',
        '  one small change for next week'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'meeting-hygiene': {
    quiz: [
      {
        q: 'A weekly status meeting has 8 people and lasts 1 hour. What does it cost each week?',
        o: ['1 hour', '8 person-hours', '16 person-hours', 'Nothing, it is in the calendar anyway'],
        a: 1,
        why: 'People × hours: 8 × 1 = 8 person-hours a week — about 368 hours over 46 working weeks.'
      },
      {
        q: 'Which purpose is the best reason to hold a meeting?',
        o: [
          'Reading out everyone’s status updates',
          'Sharing an FYI that nobody needs to discuss',
          'Deciding between two launch dates with the people who own the risks',
          'Keeping the slot because it has always been there'
        ],
        a: 2,
        why: 'Meet to decide, create or connect. Status and FYI usually work better written, so people can read them in a few minutes.'
      },
      {
        q: 'Someone raises an important but off-topic question in your decision meeting. What do you do?',
        o: [
          'Discuss it now until it is solved',
          'Ignore it',
          'Put it on the parking lot and agree when it will be handled',
          'End the meeting early'
        ],
        a: 2,
        why: 'A parking lot keeps the point without derailing the agenda. Add it to the notes with an owner or a follow-up slot.'
      },
      {
        q: 'Why do many teams default to <b>25 or 50</b> minute meetings?',
        o: [
          'Calendar tools cannot show 30 minutes',
          'It leaves a short break to move, rest and prepare, and keeps meetings focused',
          'It makes meetings look more important',
          'People talk faster in short meetings'
        ],
        a: 1,
        why: 'Back-to-back 30- and 60-minute meetings leave no gap. Shorter defaults give a few minutes of breathing room and push the meeting to stay on purpose.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team of 6 has a daily 30-minute stand-up, a 60-minute weekly status meeting and a 90-minute “brainstorm” every Friday that often ends without decisions. Propose a new meeting plan and say how you would run the brainstorm.',
      hint: 'For each meeting: keep, shorten, make async or drop. Then design the one you keep: purpose, outcome, agenda with times, who attends, notes.',
      solution: [
        '# Model answer',
        'Audit',
        '- Stand-up: shorten to 15 min (blockers only)',
        '- Weekly status: make async — a written update',
        '  in a shared doc by Thursday noon',
        '- Friday brainstorm: shorten to 50 min, with a goal',
        '',
        'Brainstorm design',
        '- Purpose: “Choose 2 ideas to test next sprint”',
        '- Pre-read: problem statement sent Wednesday',
        '- Agenda: 10 silent idea writing · 20 share + group',
        '  · 15 vote + decide · 5 owners and dates',
        '- Timekeeper + parking lot',
        '- Notes with decisions, owners, dates the same day',
        '',
        'Result: 300 → 125 min a week per person;',
        'review the plan again next quarter'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'personal-system': {
    quiz: [
      {
        q: 'What does “every item has <b>exactly one home</b>” mean?',
        o: [
          'Keep every task in at least two apps, as a backup',
          'Each task, appointment or note lives in one agreed place, so you always know where to look',
          'Only work from home',
          'Write everything on one sticky note'
        ],
        a: 1,
        why: 'When tasks live in chat, email, sticky notes and two apps, none of them is trusted. One home per item means one place to check.'
      },
      {
        q: 'What belongs on the <b>calendar</b> in a simple personal system?',
        o: [
          'Every task you hope to do someday',
          'Only things fixed to a time, plus focus blocks you protect',
          'Nothing — calendars are for managers',
          'Your full reading list'
        ],
        a: 1,
        why: 'Fixed-time items and protected focus blocks. Filling the calendar with “should do” tasks makes it something you stop trusting.'
      },
      {
        q: 'You keep skipping your morning plan. Using habit design, what is a good first fix?',
        o: [
          'Promise to be more disciplined',
          'Add three more apps for planning',
          'Tie it to a clear cue and make it easier, e.g. plan tomorrow during the evening shutdown',
          'Give up planning'
        ],
        a: 2,
        why: 'Cue, easy routine, small reward. Moving the plan to a moment that already happens reliably often works better than willpower.'
      },
      {
        q: 'How should you improve your system after the first week?',
        o: [
          'Rebuild it from scratch in a new tool',
          'Keep what works, change one thing, and check it again next week',
          'Change everything at once',
          'Stop tracking so you don’t see the misses'
        ],
        a: 1,
        why: 'Treat it like a product: small, tested changes. Changing many things at once makes it hard to see what helped.'
      }
    ],
    tryit: {
      task: '<b>Design it.</b> Sketch your own personal system on one page: where you capture, where each kind of item lives, your daily, weekly and quarterly rhythms, and one habit you will make easier. Then name one thing you will measure in your test week.',
      hint: 'Parts: inbox → clarify → tasks / calendar / reference / trash. Rhythms: daily plan + shutdown, weekly review, quarterly check. Use cue → easy routine → reward.',
      solution: [
        '# Model answer (one example)',
        'Capture: notes widget on my phone + a paper pad',
        'Clarify: twice a day, after lunch and at shutdown',
        'Tasks: one to-do app, lists by project',
        'Calendar: meetings, deadlines, 2 focus blocks a day',
        'Reference: one notes app, searchable',
        '',
        'Rhythms',
        '- Daily: 8:30 plan (10 min) · 17:20 shutdown (10 min)',
        '- Weekly: Friday 15:00 review (45 min)',
        '- Quarterly: goals, roles, what to stop (2 h)',
        '',
        'Make it easy',
        '- Cue: laptop opens → task list opens at login',
        '- Chat closed during focus blocks',
        '',
        'Test week: count days with inbox to zero and',
        'a written top 3; log friction; fix one thing'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
