/* Communication & Influence track — "Check yourself" quizzes and "What would you do?" scenarios for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'difficult-conversations': {
    quiz: [
      {
        q: 'According to Stone, Patton & Heen, which <b>three conversations</b> sit under every difficult conversation?',
        o: [
          'Opening, middle and close',
          'What happened, feelings, and identity',
          'Facts, opinions and decisions',
          'Problem, solution and next steps'
        ],
        a: 1,
        why: 'Each hard talk mixes a “what happened?” conversation, a feelings conversation and an identity conversation (“what does this say about me?”).'
      },
      {
        q: 'A teammate’s late work cost you an evening. What does <b>intent ≠ impact</b> remind you to do?',
        o: [
          'Assume they meant to cause trouble',
          'Ignore the impact, since they meant well',
          'Share the real impact on you, and ask about their intent instead of assuming it',
          'Wait until it happens again'
        ],
        a: 2,
        why: 'The impact on you is real and worth saying. Their intent is hidden in their head — ask about it rather than guessing the worst.'
      },
      {
        q: 'What is a good <b>“third story”</b> opening?',
        o: [
          '“You clearly don’t care about deadlines.”',
          '“The notes have arrived after the date three times. I’d like to understand your side and share mine.”',
          '“Everyone on the team is annoyed with you.”',
          '“I’m sure it’s not a big deal, but…”'
        ],
        a: 1,
        why: 'A third story describes the gap the way a neutral observer would, then invites the other person in. It neither blames nor downplays.'
      },
      {
        q: 'Why move from <b>blame</b> to <b>contribution</b>?',
        o: [
          'So nobody has to change anything',
          'So the manager can decide who was wrong',
          'Because contribution asks what each person did, so each can change something going forward',
          'Because feelings should be left out of work'
        ],
        a: 2,
        why: 'Blame looks back and makes people defend. Contribution makes it safe for both sides to own their part and fix it.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A peer, Mina, often interrupts you in team meetings, and you feel your ideas get lost. You decide to talk to her. Write a short plan: your view of the three conversations, your opening line, and one question to invite her view.',
      hint: 'What might Mina’s story be? What do you feel? What does this touch in your identity? Then open with a neutral “third story”.',
      solution: [
        '# Model answer',
        'What happened: in the last 3 meetings I was cut off mid-point.',
        '  Her story may be: “I was excited / short on time.”',
        '  My contribution: I speak slowly and never said anything.',
        'Feelings: frustrated, a bit invisible.',
        'Identity: “Am I not worth listening to?” — ground myself:',
        '  one habit of hers ≠ my value.',
        '',
        'Opening (third story):',
        '  “In the last few meetings we’ve often talked over each other,',
        '   and I’ve lost my point a few times. Can we talk about it?”',
        'Invite:',
        '  “How do those meetings feel from your side?”',
        'Then: listen, paraphrase, share my feeling (“I felt unheard”),',
        'and agree one change — e.g. “let me finish, then jump in”.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'influence-without-authority': {
    quiz: [
      {
        q: 'On a power–interest grid, how should you treat someone with <b>high power but low interest</b>?',
        o: ['Manage closely', 'Keep satisfied', 'Keep informed', 'Ignore them'],
        a: 1,
        why: 'They can block or fund you but don’t care much yet: keep them satisfied with short, relevant updates and don’t overload them.'
      },
      {
        q: 'What does “pay in <b>their currency</b>” mean?',
        o: [
          'Offer money for support',
          'Explain your idea in the terms you care about most',
          'Offer what the other person values — time saved, information, credit, visibility',
          'Promise a favour later in return for a yes now'
        ],
        a: 2,
        why: 'Cohen & Bradford’s “currencies”: people say yes when the idea gives them something they value. An engineer may value time; a support lead may value being heard.'
      },
      {
        q: 'Which is the best way to use <b>reciprocity</b> ethically?',
        o: [
          'Do someone a favour, then remind them they owe you',
          'Give genuine help first, with no hidden conditions',
          'Only help people who can approve your idea',
          'Hide parts of the plan until people commit'
        ],
        a: 1,
        why: 'Real, unconditional help builds trust, and people tend to return it. Keeping score or hiding things turns influence into manipulation.'
      },
      {
        q: 'You have two allies. What is a good <b>next step</b> for your coalition?',
        o: [
          'Ask the whole company to vote',
          'Win one key sponsor and let supporters bring in others',
          'Skip the remaining stakeholders',
          'Ask for a permanent budget straight away'
        ],
        a: 1,
        why: 'A senior sponsor lends credibility, and early supporters are often the best messengers to their own peers.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want three other teams to adopt a shared code-review checklist, but you lead none of them. Write a short influence plan: map the key people, name each one’s currency, say what you will give first, and write your ask.',
      hint: 'Power × interest for each person; what each cares about; a genuine first gift; a small, time-boxed ask.',
      solution: [
        '# Model answer',
        'Map (power, interest):',
        '- Head of Eng (high, low) → keep satisfied',
        '- Team lead A (high, high) → manage closely, sponsor?',
        '- QA lead (low, high) → keep informed, likely ally',
        '- New joiners (low, low) → monitor',
        '',
        'Currencies:',
        '- Head of Eng: fewer production bugs',
        '- Team lead A: faster reviews, less back-and-forth',
        '- QA lead: visibility for issues QA keeps finding',
        '',
        'Give first: share a list of the top 5 review misses,',
        '  credit QA for spotting them.',
        'Coalition: QA lead (ally) → Team lead A (sponsor).',
        'Ask: “Could each team try the checklist for 2 sprints,',
        '  then we look at the bug numbers together?”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'handling-objections': {
    quiz: [
      {
        q: 'What is the order of the objection-handling loop in this lesson?',
        o: [
          'Respond, explore, acknowledge, check',
          'Acknowledge, explore, respond, check',
          'Explore, respond, close, thank',
          'Acknowledge, respond, argue, check'
        ],
        a: 1,
        why: 'Acknowledge first (show you heard it), explore (ask before answering), respond to the real concern, then check it is answered.'
      },
      {
        q: 'Someone says “It’s too expensive.” What is the best <b>first</b> move after acknowledging?',
        o: [
          'Cut the price straight away',
          'Explain why they are wrong',
          'Ask what worries them most about the cost',
          'Change the subject to benefits'
        ],
        a: 2,
        why: 'The first objection is often not the real one. Exploring can surface a hidden concern, like a past failed rollout.'
      },
      {
        q: 'Why is “<b>Yes, but…</b>” risky?',
        o: [
          'It is too informal',
          'Listeners often hear the “but” as cancelling the “yes”',
          'It takes too long to say',
          'It agrees too much'
        ],
        a: 1,
        why: 'The “but” erases the acknowledgement. “That’s fair — and here is how we could handle it” keeps both parts.'
      },
      {
        q: 'An objection points to a <b>real drawback</b> of your plan. What should you do?',
        o: [
          'Deny it confidently',
          'Admit it, show the trade-off, and explain how you will limit it',
          'Ignore it and move on',
          'Ask the person to raise it later in private'
        ],
        a: 1,
        why: 'Honesty about real costs builds trust. People usually know the drawback already; pretending otherwise weakens everything else you say.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You propose moving the weekly team meeting to a 15-minute stand-up. A senior colleague says: “That will never work — we’ll miss important discussions.” Write your response using the loop: acknowledge, explore, respond, check.',
      hint: 'Do not defend at once. Ask what discussions they worry about. Offer evidence, an option or a small trial. Then check.',
      solution: [
        '# Model answer',
        'Acknowledge:',
        '  “That’s a fair point — some of our best decisions come',
        '   out of those discussions.”',
        'Explore:',
        '  “Which discussions are you most worried we’d lose?”',
        '  (Answer: planning the next sprint and cross-team issues.)',
        'Respond:',
        '  “What if the stand-up stays short, and we keep a',
        '   30-minute planning slot every second week for exactly',
        '   those topics? We could try it for one month.”',
        'Check:',
        '  “Would that cover what you’re worried about?”',
        'Avoid: “Yes, but…”, or saying the concern doesn’t matter.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
