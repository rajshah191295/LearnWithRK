/* Coaching & Mentoring track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'coaching-session': {
    quiz: [
      {
        q: 'What should happen <b>first</b> in a coaching session?',
        o: [
          'The coach gives their view of the problem',
          'A short contract: time, confidentiality, roles — then the goal for today',
          'The coachee lists every problem they have',
          'The coach sets homework'
        ],
        a: 1,
        why: 'Contracting makes the session safe and focused. Then GROW starts with the coachee’s goal for this session.'
      },
      {
        q: 'Leo goes quiet after “What else?”. What does the coach do?',
        o: [
          'Fill the gap with a suggestion',
          'Ask two more questions to keep things moving',
          'Wait — silence often means the coachee is thinking',
          'End the session early'
        ],
        a: 2,
        why: 'Allowing silence gives room for new insight. In the lesson, Leo noticed he never sends an agenda only after the pause.'
      },
      {
        q: 'The coach has a good idea. What is the best way to share it?',
        o: [
          '“Can I offer an idea?” — then share it as one option the coachee may reject',
          'Tell them it is the best option',
          'Never share ideas in coaching',
          'Wait and tell their manager instead'
        ],
        a: 0,
        why: 'Advice with permission, offered lightly, keeps the coachee in charge of the choice.'
      },
      {
        q: 'Which close best ends a session?',
        o: [
          '“Great chat, see you next month.”',
          'A specific action with a date and first step, a 1–10 confidence check, and “What was useful?”',
          'The coach summarises what the coachee did wrong',
          'A long list of everything discussed'
        ],
        a: 1,
        why: 'A clear Will (what, when, first step) plus a confidence check makes action likely and shows if the plan needs resizing.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague, Priya, asks for 30 minutes of coaching: “I want to speak up more in leadership meetings.” Plan the session: write your contract line and one question for each GROW stage, plus your closing question.',
      hint: 'Keep each question short and open. Use a 1–10 scale in Reality, and ask “What else?” in Options.',
      solution: [
        '# Model answer · 30 minutes',
        'Contract: “We have 30 minutes, this stays between us,',
        '  you choose the focus — I’ll mostly ask questions.”',
        'Goal: “What would you like to leave with today?”',
        'Reality: “What happens now when you want to speak?”',
        '  “On 1–10, how often do you say what you think?”',
        'Options: “What could you try at the next meeting?”',
        '  “What else?” (wait) — offer an idea only if asked',
        'Will: “Which one will you do, at which meeting?”',
        '  “What is your first step?”',
        'Close: “How confident are you, 1–10?”',
        '  “What was useful today?”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'peer-coaching': {
    quiz: [
      {
        q: 'What are the two core <b>ground rules</b> of a peer coaching circle?',
        o: [
          'Seniors speak first; juniors take notes',
          'Confidentiality, and questions rather than advice',
          'Every challenge must be solved in the meeting',
          'Only one person may ask questions'
        ],
        a: 1,
        why: 'Confidentiality makes people bring real problems; questions-not-advice keeps the presenter thinking.'
      },
      {
        q: 'During the <b>clarifying</b> step, which question fits best?',
        o: [
          '“Have you thought about firing them?”',
          '“How many people are on the team, and since when?”',
          '“Why didn’t you fix this earlier?”',
          '“What would your ideal career look like?”'
        ],
        a: 1,
        why: 'Clarifying questions gather facts. Open coaching questions come in the next step.'
      },
      {
        q: 'One round has four steps: share 5, clarify 5, coach 10, reflect 5 minutes. With a 10-minute check-in and two rounds, how long is the meeting?',
        o: ['35 minutes', '50 minutes', '60 minutes', '75 minutes'],
        a: 2,
        why: '5 + 5 + 10 + 5 = 25 minutes a round; 10 + 2 × 25 = 60 minutes.'
      },
      {
        q: 'A peer says, “You should just set stricter deadlines.” What does the timekeeper do?',
        o: [
          'Let it go — it is a good idea',
          'Ask them to turn it into a question, such as “What would make deadlines feel shared?”',
          'Remove them from the circle',
          'Ask the presenter to agree'
        ],
        a: 1,
        why: 'Turning advice into a question keeps to the rule without embarrassing anyone.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want to start a peer coaching circle for six new team leads in your company. Write a short invitation that explains the format, the ground rules and the time commitment.',
      hint: 'Cover: who (peers, no reporting lines), how often, how long, the round structure, the two ground rules, and rotating roles.',
      solution: [
        '# Model answer · invitation',
        'Subject: Join a peer coaching circle for new team leads',
        '',
        'Who: 6 team leads — no managers in the room.',
        'When: every 2 weeks, 60 minutes, for 3 meetings to start.',
        'Format: 10-min check-in, then 2 rounds of 25 minutes:',
        '  share a real challenge → clarifying questions →',
        '  coaching questions → the presenter picks one action.',
        'Ground rules: confidential; questions, not advice.',
        'Roles rotate: presenter, coaches, timekeeper —',
        '  everyone presents once every 3 meetings.',
        'Reply by Friday if you would like to join.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'measuring-growth': {
    quiz: [
      {
        q: 'Why take a <b>baseline</b> at the start of coaching?',
        o: [
          'To grade the coachee',
          'So later change can be seen and compared',
          'To decide the coach’s fee',
          'Because HR requires a number'
        ],
        a: 1,
        why: 'Without a starting point you cannot tell if anything changed.'
      },
      {
        q: 'Four raters score Listening 4, 5, 4 and 5. What is the others’ average?',
        o: ['4.0', '4.5', '5.0', '18'],
        a: 1,
        why: '(4 + 5 + 4 + 5) / 4 = 18 / 4 = 4.5.'
      },
      {
        q: 'At week 6 Leo’s self-rating for Listening drops, but others’ rating rises. What is a likely reading?',
        o: [
          'Coaching has failed',
          'The raters are being kind',
          'Leo’s awareness has grown, so he judges himself more strictly',
          'The scale is broken'
        ],
        a: 2,
        why: 'Self-scores often dip as people learn what “good” looks like. Discuss it — a number starts a conversation.'
      },
      {
        q: 'Which is a <b>leading</b> signal?',
        o: [
          'The team ships on time more often',
          'Others rate Leo higher at week 12',
          'Leo delegated one task a week in 10 of 12 weeks',
          'Leo got promoted'
        ],
        a: 2,
        why: 'Leading signals are habits and actions that move first; ratings and results are lagging signals.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are coaching Sam, whose goal is “run calmer, shorter team meetings”. Design a simple 12-week way to measure growth: baseline, leading signal, lagging signal, review points and one story question.',
      hint: 'Use a 1–10 self-rating plus 3–5 raters, one weekly habit, the same questions at weeks 0, 6 and 12, and a “What did you see change?” question.',
      solution: [
        '# Model answer · 12-week growth plan for Sam',
        'Baseline (week 0): Sam rates “calm, focused meetings” 1–10.',
        '  Mini 360: manager + 3 team members rate the same item.',
        'Leading (weekly): agenda sent a day before — yes/no;',
        '  meeting ended on time — yes/no.',
        'Lagging: others’ ratings; average meeting length.',
        'Review: weeks 6 and 12 — same question, same raters.',
        'Story question: “What did you see change in our meetings?”',
        'Read it wisely: look at the trend; a self-score dip',
        '  can mean more awareness; discuss, don’t judge.',
        'End: celebrate progress, then reset the goal.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
