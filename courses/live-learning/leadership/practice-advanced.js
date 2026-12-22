/* Leadership & Strategy track — "Check yourself" quizzes and "What would you do?" scenarios for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'leading-change': {
    quiz: [
      {
        q: 'According to Kotter, what is the <b>first</b> step in leading change?',
        o: [
          'Buy and launch the new tool quickly',
          'Create a sense of urgency',
          'Celebrate a short-term win',
          'Change the hiring process'
        ],
        a: 1,
        why: 'Without urgency, people see no reason to leave the comfortable status quo. Kotter found complacency to be the most common reason change stalls.'
      },
      {
        q: 'Which <b>guiding coalition</b> is strongest?',
        o: [
          'Only the senior managers, so decisions are fast',
          'Only volunteers, so it feels grassroots',
          'A mix of authority, expertise and people others trust — including front-line voices',
          'One outside consultant who owns the plan'
        ],
        a: 2,
        why: 'A coalition needs enough position, expertise, credibility and leadership. Trusted front-line members make the change believable to their peers.'
      },
      {
        q: 'A pilot cut reply time in half. The manager announces “Change complete!” What is the risk?',
        o: [
          'None — the data proves it worked',
          'People may relax and old habits return before the change is part of the culture',
          'The team will expect a pay rise',
          'Customers will complain about the new tool'
        ],
        a: 1,
        why: 'Declaring victory too early is a classic failure. Use the win’s credibility to keep going (step 7) and anchor the change in routines (step 8).'
      },
      {
        q: 'A respected senior team member openly doubts the change. What is the best first move?',
        o: [
          'Remove them from the project',
          'Ignore them; they will come round',
          'Meet them 1:1, ask what worries them and look for the useful information in it',
          'Announce the change again, louder'
        ],
        a: 2,
        why: 'Resistance often holds real information about gaps in the plan. Listening first can turn a sceptic into a strong champion.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team of 12 must move from weekly status meetings to a written async update. Most people like the meeting. Sketch how you would lead this change using Kotter’s 8 steps — one line per step.',
      hint: 'Start with a real reason to change (urgency), find allies, keep the vision short, plan a quick win, and think about what will make it stick.',
      solution: [
        '# Model answer',
        '1. Urgency: show the cost — 12 people × 1 hour/week, and',
        '   remote colleagues in other time zones keep missing it.',
        '2. Coalition: me + two respected team members + one sceptic.',
        '3. Vision: “Everyone knows the status in 5 minutes, any time.”',
        '4. Volunteers: explain in a team meeting, invite 3 people to',
        '   try a written update for two weeks.',
        '5. Barriers: a simple template; a fixed slot to write it;',
        '   keep a 15-min call for real discussion only.',
        '6. Quick win: after 2 weeks, share time saved + feedback.',
        '7. Sustain: move the whole team; improve the template.',
        '8. Make it stick: add it to onboarding and the team charter.',
        'Throughout: ask what people would miss from the meeting',
        '(often: social time) and keep that part on purpose.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'strategy-basics': {
    quiz: [
      {
        q: 'Which of these is a <b>strategy</b>, not just a goal?',
        o: [
          'Grow revenue by 20% next year',
          'Be the best in the market',
          'Serve small shops by being the easiest tool to set up, and stop chasing large firms',
          'Work harder and smarter than our rivals'
        ],
        a: 2,
        why: 'It makes choices: where to play (small shops), how to win (easiest setup) and what not to do (large firms). The others are goals or wishes.'
      },
      {
        q: 'In <b>Playing to Win</b>, which choice comes right after “where to play”?',
        o: [
          'Management systems',
          'How to win',
          'Winning aspiration',
          'Capabilities'
        ],
        a: 1,
        why: 'The cascade is aspiration → where to play → how to win → capabilities → management systems. Where and how must fit together.'
      },
      {
        q: 'What are the three parts of Rumelt’s <b>kernel</b> of good strategy?',
        o: [
          'Mission, vision, values',
          'Strengths, weaknesses, opportunities',
          'Diagnosis, guiding policy, coherent actions',
          'Plan, do, check'
        ],
        a: 2,
        why: 'An honest diagnosis of the challenge, one guiding policy for dealing with it, and actions that support each other.'
      },
      {
        q: 'Your strategy says “We value quality.” What does the <b>opposite test</b> tell you?',
        o: [
          'It is a strong strategy because everyone agrees',
          'It is not a real choice — nobody would choose “we value poor quality”',
          'You need to measure quality monthly',
          'You should add more values'
        ],
        a: 1,
        why: 'If the opposite of a statement is absurd, it does not choose anything. A real choice has a sensible opposite that someone else might pick.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a small internal IT team that gets requests from every department and does a bit of everything. Write a one-page team strategy: aspiration, where to play, how to win, one capability, one measure — and two things you will say no to.',
      hint: 'Pick the users where you add the most value. Then say why they would choose you over doing it themselves or using an outside vendor.',
      solution: [
        '# Model answer',
        'Diagnosis: we are spread thin; everything is half done.',
        'Aspiration: be the team sales and support rely on',
        '  to automate their daily work.',
        'Where to play: sales + support workflows (70% of value),',
        '  internal tools only, not customer-facing products.',
        'How to win: we know their data and ship small fixes',
        '  in days, not months like an outside vendor.',
        'Capability: low-code automation + a shared data model.',
        'Measure: hours saved per month; request lead time < 2 weeks.',
        'We say no to:',
        '  ✗ one-off reports any team can build in the BI tool',
        '  ✗ hardware purchasing (move to the facilities team)',
        'Opposite test: “serve every department equally” is also',
        '  sensible → so this is a real choice.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'influence-politics': {
    quiz: [
      {
        q: 'Which power sources are <b>personal</b> (earned) in French &amp; Raven’s model?',
        o: [
          'Legitimate and reward',
          'Expert and referent',
          'Coercive and legitimate',
          'Reward and coercive'
        ],
        a: 1,
        why: 'Expert power (skills people need) and referent power (people like and trust you) are earned. Legitimate, reward and coercive power come with the role.'
      },
      {
        q: 'A stakeholder has <b>high power</b> but <b>low interest</b> in your project. What is the usual approach?',
        o: [
          'Manage closely — weekly meetings',
          'Keep satisfied — short, timely updates and no surprises',
          'Monitor only — they don’t care',
          'Keep informed with every detail'
        ],
        a: 1,
        why: 'They can still block the decision, so keep them satisfied without overloading them. Manage closely is for high power and high interest.'
      },
      {
        q: 'Why did Dev talk to Rosa <b>first</b>?',
        o: [
          'She is Dev’s manager',
          'She controls the budget',
          'She is a hub in the informal network — many people ask her for advice',
          'She was the easiest to convince'
        ],
        a: 2,
        why: 'Rosa has no formal authority over the others, but many people trust her judgement. Her support (and her concerns) shape how others react.'
      },
      {
        q: 'Which behaviour is a sign of <b>healthy</b> organisational politics?',
        o: [
          'Raising a brand-new proposal for the first time in a big meeting',
          'Sharing information only with your allies',
          'Building relationships before you need them and sharing credit',
          'Letting rumours spread so others look bad'
        ],
        a: 2,
        why: 'Healthy politics is open, reciprocal and keeps promises. Surprises, secrecy and gossip damage trust.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want to introduce shared code-review standards across three teams. You manage none of them. Make a short influence plan: list 5 stakeholders, place each on the power × interest grid, and write who you will talk to first and why.',
      hint: 'Look for formal decision makers and informal hubs (people others ask for advice). Plan 1:1 conversations before any big meeting.',
      solution: [
        '# Model answer',
        'Stakeholders (power, interest):',
        '- Head of engineering (high, medium) → keep satisfied,',
        '  then manage closely once it reaches a decision',
        '- Ana, staff engineer everyone asks (high, high) → manage closely',
        '- Three team leads (high, high) → manage closely',
        '- Junior developers (low, high) → keep informed',
        '- QA team (low, low) → monitor; share the result',
        'Order of 1:1 talks:',
        '1. Ana first — informal hub; ask what she would change',
        '2. Each team lead — hear concerns, adjust the draft',
        '3. Head of engineering — short proposal, already backed',
        'Power I use: expertise (examples of bugs reviews caught)',
        '  and trust (I credit Ana and the leads for the draft).'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
