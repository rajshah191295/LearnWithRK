/* Emotional Intelligence track — "Check yourself" quizzes and "What would you do?" scenarios for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'conflict-eq': {
    quiz: [
      {
        q: 'In the middle of a heated argument you notice your heart racing and your voice getting louder. What is the <b>best first move</b>?',
        o: [
          'Make your strongest point quickly before you lose the chance',
          'Notice and name the feeling, breathe, and suggest a short break if needed',
          'Stay silent and agree to whatever they want',
          'Leave the room without saying anything'
        ],
        a: 1,
        why: 'When the “alarm” takes over (an amygdala hijack), careful thinking narrows. Naming the feeling and pausing gives your thinking brain time to catch up. Walking out silently can feel like an attack to the other person.'
      },
      {
        q: 'Which sentence is a real <b>I-statement</b>?',
        o: [
          '“I feel that you are lazy.”',
          '“You never tell me anything.”',
          '“When the report came after the deadline, I felt anxious — I need it by Thursday. Can we plan for that?”',
          '“I think everyone agrees you’re the problem.”'
        ],
        a: 2,
        why: 'It names an observation, a feeling, a need and a request. “I feel that you are lazy” starts with “I” but is still a label about the other person.'
      },
      {
        q: 'What does “soft on the person, hard on the problem” (Fisher & Ury) mean?',
        o: [
          'Let the person off, so the relationship stays good',
          'Be firm about the issue while staying respectful to the person',
          'Be tough on the person so the problem gets fixed faster',
          'Avoid talking about the problem at all'
        ],
        a: 1,
        why: 'You can be clear and firm about the late handoff (the problem) and still treat the colleague as a partner (the person).'
      },
      {
        q: 'A colleague says: “Your test plan is too strict!” What is the <b>most useful</b> reply?',
        o: [
          '“No it isn’t.”',
          '“What is making the plan hard for you right now?”',
          '“Talk to my manager.”',
          '“Fine, we’ll skip testing.”'
        ],
        a: 1,
        why: 'The words are a position. A curious question helps you find the need underneath (here: late spec changes and worry about the demo) — that is where solutions are.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In a team chat, a colleague writes: “Again your team broke the build. Do you even test anything?” You feel your face get hot. Write what you do in the next hour, and the first message you send.',
      hint: 'Pause first. Then: move it out of the public chat, use an I-statement (observation, feeling, need, request), and ask about their need.',
      solution: [
        '# Model answer',
        '1. Don’t reply right away. Name it: “I’m angry and embarrassed.”',
        '   Breathe, get a coffee, come back in 10–15 minutes.',
        '2. Check the facts: did our change break the build? Fix it if so.',
        '3. Short public reply: “Looking at it now — will update here.”',
        '4. Then a 1:1 message or call:',
        '   “When the message said ‘do you even test anything’ in the',
        '   team channel, I felt embarrassed. I want us to catch these',
        '   early too. Can we talk for 10 minutes about what happened?”',
        '5. Listen: “What has the broken build cost you today?”',
        '6. Agree a next step (e.g. a pre-merge check) and who owns it.',
        '7. If I was sharp anywhere, repair: “I was short with you. Sorry.”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'hard-feedback': {
    quiz: [
      {
        q: 'Which is the clearest <b>Behaviour</b> in an SBI message?',
        o: [
          '“You were rude to the client.”',
          '“You don’t care about clients.”',
          '“You interrupted Ana three times while she was explaining the budget.”',
          '“You always do this.”'
        ],
        a: 2,
        why: 'Behaviour is what a camera would record: specific and observable. “Rude” and “don’t care” are labels or guesses about intent.'
      },
      {
        q: 'Why is the “praise sandwich” (praise, criticism, praise) often a problem?',
        o: [
          'It takes too long',
          'The real message gets lost, and later praise starts to sound like a warning',
          'Praise is never useful',
          'It is only allowed in writing'
        ],
        a: 1,
        why: 'Many people hear only the praise. Give honest praise on its own, and give the hard message clearly, with care.'
      },
      {
        q: 'Kim Scott’s “Radical Candor” means…',
        o: [
          'Saying whatever you think, however it lands',
          'Caring personally <b>and</b> challenging directly',
          'Only giving feedback in public',
          'Avoiding hard messages to protect the relationship'
        ],
        a: 1,
        why: 'Care without challenge is “ruinous empathy”; challenge without care is “obnoxious aggression”. You need both together.'
      },
      {
        q: 'You receive feedback that feels unfair. What is a good <b>first</b> response?',
        o: [
          'Explain right away why they are wrong',
          'Say nothing and avoid them for a week',
          'Breathe, thank them, and ask for a specific example',
          'Agree with everything so it ends quickly'
        ],
        a: 2,
        why: 'Stone & Heen: notice your trigger (truth, relationship or identity). Asking for an example helps you understand before you decide what to use.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate, Ravi, keeps joining the daily stand-up 10 minutes late, and others now wait or repeat updates. You are the team lead. Write the feedback conversation using SBI, then the next step you agree.',
      hint: 'Situation (when), Behaviour (what you saw), Impact (what it caused). Then ask for his view. End with one next step and a check-in.',
      solution: [
        '# Model answer',
        'Setting: a private 1:1, the same day.',
        'Situation: “In the last three stand-ups this week…”',
        'Behaviour: “…you joined about 10 minutes after we started.”',
        'Impact: “The team waited or repeated their updates, so the',
        '  15-minute meeting ran to 25.”',
        'Ask: “How do you see it? Is something getting in the way?”',
        '  (Maybe a clash with another meeting, school run, etc.)',
        'Agree: one change — e.g. move his clashing call, or he posts',
        '  a written update if he will be late.',
        'Check-in: “Let’s see how next week goes and talk on Friday.”',
        'Avoid: “You’re always late”, or hiding it between two compliments.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'resilience-motivation': {
    quiz: [
      {
        q: 'Which thought shows a <b>growth mindset</b> after a failed exam?',
        o: [
          '“I’m just not a technical person.”',
          '“The exam was unfair, so it doesn’t matter.”',
          '“I’m not there yet — networking was my weak part, so I’ll start there.”',
          '“I’ll never try a certification again.”'
        ],
        a: 2,
        why: 'Growth mindset (Carol Dweck) treats ability as something that grows, and a setback as information about what to change.'
      },
      {
        q: 'Seligman’s “3 Ps” describe a <b>helpful</b> way to explain a setback. Which is it?',
        o: [
          'Personal, pervasive, permanent: “I’m useless at everything, always.”',
          'Specific, limited and temporary: “This part, this exam, this time.”',
          'Blame someone else every time',
          'Don’t think about it at all'
        ],
        a: 1,
        why: 'Explaining a setback as personal, pervasive and permanent makes it heavier. Specific, limited and temporary explanations help people recover faster.'
      },
      {
        q: 'According to Self-Determination Theory (Deci & Ryan), lasting motivation is supported by…',
        o: [
          'Money, deadlines and competition',
          'Autonomy, competence and relatedness',
          'Talent, luck and timing',
          'Fear of failure'
        ],
        a: 1,
        why: 'Having some choice (autonomy), seeing yourself improve (competence) and feeling connected to others (relatedness) help motivation last.'
      },
      {
        q: 'You have felt low and unable to cope for several weeks after a setback. What is the <b>best</b> step?',
        o: [
          'Keep it to yourself; resilience means handling it alone',
          'Work longer hours to forget it',
          'Talk to someone you trust and consider a doctor or counsellor',
          'Wait — it will always pass by itself'
        ],
        a: 2,
        why: 'Resilience includes asking for help. Low mood that lasts for weeks is a good reason to talk to someone you trust and to a professional. (This lesson is general education, not medical advice.)'
      }
    ],
    tryit: {
      task: '<b>A short exercise.</b> Think of a recent setback (a rejected idea, a failed test, a missed target). Write: (1) your first thought, (2) a “not yet” reframe using the 3 Ps, (3) your inner “why”, and (4) one small win you can get this week.',
      hint: 'Make the explanation specific, limited and temporary. Ask “why?” two or three times to reach a reason you care about. A small win should take under an hour.',
      solution: [
        '# Model answer (example)',
        'Setback: my proposal for a new dashboard was rejected.',
        '1. First thought: “I’m bad at selling ideas.”',
        '2. Reframe (3 Ps):',
        '   Personal → “The cost section was weak”, not “I’m bad”.',
        '   Pervasive → “This proposal”, not “all my ideas”.',
        '   Permanent → “This time — I can resubmit next quarter.”',
        '3. Why? → better dashboards → faster decisions →',
        '   my team spends less time on manual reports. I care about that.',
        '4. Small win this week: ask the approver for 15 minutes of',
        '   feedback, and rewrite the cost section.',
        'If the low mood lasts for weeks, talk to someone.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
