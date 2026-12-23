/* Managing Teams track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'retrospectives': {
    quiz: [
      {
        q: 'What is the right order of the five retro phases?',
        o: [
          'Gather data → set the stage → decide → generate insights → close',
          'Decide what to do → gather data → close → set the stage → generate insights',
          'Set the stage → gather data → generate insights → decide what to do → close',
          'Generate insights → set the stage → gather data → close → decide what to do'
        ],
        a: 2,
        why: 'Derby and Larsen’s order: make it safe first, collect facts, find causes, then pick actions, and close. Jumping straight to “what should we do?” skips the causes.'
      },
      {
        q: 'The anonymous safety check averages 3.5, but one person gives a <b>2</b>. What does the lesson suggest?',
        o: [
          'Start gently with what went well and keep names out',
          'Ask who voted 2 so you can talk to them',
          'Ignore it: the average is fine',
          'Cancel the retro'
        ],
        a: 0,
        why: 'A low score means someone does not feel safe. Keep it anonymous, start with easier topics and focus on the system, not people. Asking who voted 2 destroys the safety you are trying to build.'
      },
      {
        q: 'Six people each get 3 dots. “Late scope changes” has 7. What happens next?',
        o: [
          'The team writes 7 actions for it',
          'The note is removed because it is negative',
          'The manager decides whether it matters',
          'The team asks “why?” until it reaches a cause it can change'
        ],
        a: 3,
        why: 'The dot vote only picks the topic. Asking why leads past the symptom (requests arrive mid-sprint) to a cause the team can act on (no fixed planning slot).'
      },
      {
        q: 'Last quarter, 12 actions were made and 2 were done. Which change helped most in the lesson?',
        o: [
          'Writing longer action descriptions',
          'Fewer actions, each with an owner and date, reviewed at the start of the next retro',
          'Holding the retro less often',
          'Letting the manager pick all actions'
        ],
        a: 1,
        why: 'Six actions reviewed first gave 5 done (83%) versus 2 of 12 (17%). Owners, dates and a check at the next retro make follow-through visible.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Plan a 60-minute retrospective for a team at Copperleaf Studio that just missed a release date. Write the five phases with minutes, the activity for each, and what you will do with last retro’s actions.',
      hint: 'Use the five phases from the notes. Which activity makes it safe? How will you collect data quietly? How do you pick one cause? How many actions? How do you close?',
      solution: '# Model answer · 60 min\n0. Review last retro’s 2 actions: done? (2 min, part of the opening)\n1. Set the stage (5): Prime Directive + anonymous safety check 1–5\n2. Gather data (15): build a timeline of the sprint together,\n   then silent notes: what helped, what hurt\n3. Generate insights (20): group notes, 3 dots each,\n   ask “why?” on the top cluster until you find a cause\n4. Decide (15): 1–2 actions, each with owner, date, check\n   → put them on the sprint board\n5. Close (5): ROTI vote 1–5; ask what would make it a 5',
      lang: 'notes'
    }
  },
  'team-charter': {
    quiz: [
      {
        q: 'Five people on the new team give five different answers to “what is this team for?”. What does that tell you?',
        o: [
          'The team is too big',
          'There is no shared purpose yet — a charter is needed',
          'Everyone is wrong except the manager',
          'The team should split into five teams'
        ],
        a: 1,
        why: 'Different answers mean different unspoken goals, which turn into conflicts over priorities later. Agreeing the purpose together is the charter’s first job.'
      },
      {
        q: 'Which goal is written the way the lesson recommends?',
        o: [
          'Make onboarding much better',
          'Delight our customers',
          'Be the best payments team',
          'Days from sign-up to first payment: 5 → 1'
        ],
        a: 3,
        why: 'A charter goal has a baseline and a target, so everyone can see whether the team is winning.'
      },
      {
        q: 'Why does the charter include an <b>out of scope</b> list?',
        o: [
          'It makes it easy to say no to requests that do not fit',
          'It lists work the team failed to finish',
          'It is required by law',
          'It shows which people are leaving'
        ],
        a: 0,
        why: 'Writing “card readers, loans, large enterprise clients — not now” in advance stops scope creep. When those requests arrive, the team points to the agreed list.'
      },
      {
        q: 'The skills map shows that nobody knows fraud rules. What is the best response?',
        o: [
          'Ignore it until a fraud problem happens',
          'Remove fraud from the team’s purpose',
          'Plan for it now, e.g. borrow an expert from the Risk team one day a week',
          'Ask the newest member to learn it over a weekend'
        ],
        a: 2,
        why: 'The point of mapping skills on day one is to see gaps early and plan for them: borrow, hire or train, before the gap blocks the work.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Write a one-page charter for a new four-person “Internal Tools” team at Halden Logistics, which builds tools for the warehouse staff. Cover all six sections.',
      hint: 'Purpose in one sentence; who the customers are; 2–3 goals with a baseline → target; an in and out list; who does what and one gap; stakeholders and how often you talk.',
      solution: '# Charter · Internal Tools · v1\n1. Purpose: warehouse staff spend their time moving goods,\n   not fighting screens\n2. Customers: pickers, shift leads, the stock control office\n3. Goals: time to log a delivery 6 min → 2 min\n   · tool-related help requests 40/month → 15/month\n4. Scope in: scanning app, shift planner\n   Scope out (for now): finance reports, the public website\n5. Roles: 2 developers, 1 designer, 1 product lead\n   Gap: no one knows the old stock database → pair with IT\n6. Ways of working: weekly demo with shift leads;\n   working agreements in the team channel\nReview: each quarter or when a member changes',
      lang: 'notes'
    }
  },
  'effective-meetings': {
    quiz: [
      {
        q: 'A weekly meeting has 10 people for 60 minutes. What does it cost each week?',
        o: ['1 person-hour', '6 person-hours', '60 person-hours', '10 person-hours'],
        a: 3,
        why: 'Cost = people × hours = 10 × 1 = 10 person-hours every week, or 520 a year. Seeing the number makes it easier to cut.'
      },
      {
        q: 'Which purpose is best handled <b>without</b> a meeting?',
        o: [
          'Deciding between two launch dates',
          'Solving a tricky production problem together',
          'Sharing everyone’s weekly status',
          'Building trust in a new team'
        ],
        a: 2,
        why: 'Status is one-way information, so a written update works and saves everyone’s time. Meet when you need to decide, solve or build relationships.'
      },
      {
        q: 'Someone raises a new logo idea in the launch-date meeting. What does the facilitator do?',
        o: [
          'Discuss it now, since it is a good idea',
          'Put it in the parking lot and return to the agenda',
          'Ignore it and move on without noting it',
          'End the meeting early'
        ],
        a: 1,
        why: 'The parking lot keeps the idea without letting it take over the meeting. It gets its own time later.'
      },
      {
        q: 'What should happen in the last few minutes of the meeting?',
        o: [
          'Read back the decisions and each action with an owner and a date',
          'Book the next meeting and leave',
          'Ask whether anyone has any other business',
          'Let the most senior person summarise from memory later'
        ],
        a: 0,
        why: 'Reading back makes sure everyone heard the same decision. Owners and dates turn talk into action, and notes go out the same day.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> At Westbrook Health, a 90-minute “weekly update” has 12 people, no agenda and rarely decides anything. Redesign it: what moves to writing, who attends, the new agenda with time boxes, the roles, and the new weekly cost.',
      hint: 'Start with the cost today: people × hours. Ask what needs a live discussion. Keep only the people who decide or contribute. Agenda items need minutes that add up.',
      solution: '# Today: 12 people × 1.5 h = 18 person-hours a week\n# Move to writing: each team’s status, posted by Monday noon\n# Meeting: “Decide this week’s top risks” · 30 min · 5 people\n  (product lead, tech lead, 2 team leads, ops)\nAgenda:\n- Top risks from the written updates · 10 min\n- Decide owners for the top 2 · 15 min\n- Read back decisions + actions · 5 min\nRoles: facilitator, timekeeper, note-taker\nNew cost: 5 × 0.5 h = 2.5 person-hours (saves 15.5 h a week)\nReview the change after one month',
      lang: 'notes'
    }
  },
  'working-agreements': {
    quiz: [
      {
        q: 'Which is a good working agreement by the lesson’s three tests?',
        o: [
          'Review pull requests within 1 working day',
          'Be responsive',
          'Respect each other',
          'Communicate better'
        ],
        a: 0,
        why: 'It is specific (what and how fast), observable (you can check the dates) and the team can own it. The others are values nobody can check.'
      },
      {
        q: 'In a fist-of-five vote, one person shows <b>1</b>. What should the team do?',
        o: [
          'Adopt it anyway: the majority agreed',
          'Stop, hear the concern and amend the agreement',
          'Ask the person to leave the vote',
          'Drop the topic for good'
        ],
        a: 1,
        why: 'A 1 or 2 is a block. Kai’s late working day showed a real problem with the rule; amending it gave a version everyone could live with (all 3 or above).'
      },
      {
        q: 'How many agreements does the lesson suggest keeping?',
        o: ['As many as needed, 20 or more', 'Exactly one', 'About 5–7, visible where the team works', 'None — agreements should be unwritten'],
        a: 2,
        why: 'A short list that fits on one screen is remembered and used. A long list fades.'
      },
      {
        q: 'A pull request has waited two days. What does the lesson show a teammate doing?',
        o: [
          'Reporting the reviewer to the manager',
          'Waiting until the next retro to mention it',
          'Rewriting the agreement alone',
          'Pointing kindly to the agreement and offering to help'
        ],
        a: 3,
        why: 'Agreements work when anyone can refer to them in the moment, kindly and with help. Repeated problems then go to the retro, where the team can change the agreement or the system.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> A team at Oakridge Software has three complaints: builds break and nobody notices for hours, people are late to the daily stand-up, and urgent questions get lost in chat. Write one agreement for each, and say how you will check them at the next retro.',
      hint: 'Make each agreement specific and observable. How would you see if it happened? Plan a fist-of-five vote and a measure for each.',
      solution: '# Draft agreements\n1. A broken main build is fixed or reverted within 30 min;\n   whoever broke it posts in the team channel\n2. The stand-up starts at 09:30 sharp; late? read the notes\n3. Urgent = call the on-call person; chat is for non-urgent\n# Agree: fist of five; any 1 or 2 → hear it, amend\n# Check at the next retro\n- Time from build break to fix (from the CI history)\n- Stand-up start time over 2 weeks\n- Urgent issues missed in chat: count them\nKeep what works; change or drop the rest',
      lang: 'notes'
    }
  }
});
