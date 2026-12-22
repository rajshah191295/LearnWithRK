/* Negotiation track — "Check yourself" quizzes and "What would you do?" scenarios for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'negotiation-basics': {
    quiz: [
      {
        q: 'What is your <b>BATNA</b>?',
        o: [
          'The best price you hope to get',
          'What you will actually do if this negotiation ends without a deal',
          'The first offer you make',
          'The average of both sides’ offers'
        ],
        a: 1,
        why: 'BATNA = Best Alternative To a Negotiated Agreement: your real plan B. The best price you hope for is your target.'
      },
      {
        q: 'A seller will not go below 7,000. A buyer will not pay more than 9,500. What is the <b>ZOPA</b>?',
        o: ['0 – 7,000', '7,000 – 9,500', '9,500 – 12,000', 'There is no ZOPA'],
        a: 1,
        why: 'The ZOPA runs from the seller’s minimum to the buyer’s maximum. Any price inside it is better for both than walking away.'
      },
      {
        q: 'The buyer’s maximum is <b>6,800</b> and the seller’s minimum is <b>7,000</b>. What is the best outcome?',
        o: [
          'Meet in the middle at 6,900',
          'The seller should accept 6,800 to close the deal',
          'No deal — each side does better with its BATNA',
          'Keep negotiating until someone gives in'
        ],
        a: 2,
        why: 'With no overlap there is no ZOPA. Unless new information changes a BATNA, walking away is the right result, not a failure.'
      },
      {
        q: 'Which move most <b>strengthens</b> your position before you negotiate?',
        o: [
          'Telling the other side your walk-away number',
          'Getting a real competing offer',
          'Setting a lower target so a deal is easier',
          'Deciding your walk-away during the conversation'
        ],
        a: 1,
        why: 'A better BATNA raises your walk-away point and lets you say no with confidence. Revealing your walk-away usually weakens you.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are selling an old laptop. A shop offers you 300 for it today. A friend says they might pay “around 350”. A stranger online offers 280. Work out your BATNA and reservation point, set a target, and decide what you say if the friend offers 290.',
      hint: 'Your BATNA is the best real option without this deal. Your reservation point follows from it. Is 290 inside the ZOPA?',
      solution: [
        '# Model answer',
        'BATNA: the shop’s offer of 300 (real and available today).',
        'Reservation point: 300 — I will not sell to my friend for less.',
        'Target: 350 — ambitious but realistic, based on what the friend said.',
        '',
        'Friend offers 290:',
        '- 290 is below my walk-away, so I say no kindly:',
        '  “Thanks! The shop has offered me 300, so I can’t go lower.',
        '   Could you do 330?”',
        '- If they can’t reach 300, I sell to the shop.',
        '  No deal with a friend is fine when there is no ZOPA.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'interests-positions': {
    quiz: [
      {
        q: 'Which one is an <b>interest</b>, not a position?',
        o: [
          '“I want 25,000.”',
          '“The deadline must be 1 March.”',
          '“I need predictable income next quarter.”',
          '“We will not pay more than 20,000.”'
        ],
        a: 2,
        why: 'Positions are demands (numbers, dates, conditions). Interests are the needs behind them — here, the need for predictable income.'
      },
      {
        q: 'What is a good first question to uncover someone’s interests?',
        o: [
          '“Why are you being so difficult?”',
          '“Help me understand what matters most to you here?”',
          '“Is that your final offer?”',
          '“Can we just split the difference?”'
        ],
        a: 1,
        why: 'An open, curious question invites them to explain the why. “Why are you…?” can sound like an accusation.'
      },
      {
        q: 'Why is <b>splitting the difference</b> often a weak solution?',
        o: [
          'It is always illegal',
          'It ignores interests, so it may meet few of them and leave value unused',
          'It takes too long',
          'It always favours the buyer'
        ],
        a: 1,
        why: 'A split feels fair but only moves along one number. Options built on interests (timing, scope, credit, terms) can leave both sides better off.'
      },
      {
        q: 'According to Fisher & Ury, what helps an agreement feel <b>fair</b> rather than forced?',
        o: [
          'Whoever talks longest wins',
          'Objective criteria such as market rates or past deals',
          'Keeping your interests secret',
          'Making the first offer very extreme'
        ],
        a: 1,
        why: 'Using independent standards moves the talk from “my will against yours” to “what is reasonable”, which protects the relationship.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two teams both want the only large meeting room every Friday afternoon. Sales says: “We need it 2–5 pm.” Design says: “We booked it first.” Write two questions you would ask each team, then propose one option that could meet both sides’ interests.',
      hint: 'Ask why they need the room and what would happen without it. Look for differences in timing, equipment or space that one team cares about more.',
      solution: [
        '# Model answer',
        'Questions for Sales:',
        '- “What do you use the room for on Fridays?”  → client demo, needs the big screen',
        '- “Which part of 2–5 pm is the demo itself?” → really 2–3:30',
        'Questions for Design:',
        '- “What makes this room important for you?”   → whiteboards for a workshop',
        '- “Does it have to be Friday afternoon?”       → after lunch is best, any day',
        '',
        'Option: Sales gets the room Friday 2–3:30 for demos;',
        'Design moves its workshop to Thursday 2–5, with the whiteboards.',
        'Test: Sales has the screen for clients, Design has space and time.',
        'Both teams’ key interests are met — no one “lost” the room.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'preparation': {
    quiz: [
      {
        q: 'Your rival quote is 44,000 and switching would cost 3,000. What is your <b>walk-away</b> price for the current vendor?',
        o: ['41,000', '44,000', '47,000', '48,000'],
        a: 2,
        why: 'The true cost of your BATNA is 44,000 + 3,000 = 47,000. Paying more than that to stay would be worse than switching.'
      },
      {
        q: 'Why list <b>all</b> the issues, not just price?',
        o: [
          'To make the meeting longer',
          'To find things cheap for you to give but valuable to them, and the other way round',
          'To confuse the other side',
          'Because price never matters'
        ],
        a: 1,
        why: 'Several issues let you trade on different priorities, which creates value. With one issue, every gain for one side is a loss for the other.'
      },
      {
        q: 'You rank contract length at 5 points and guess the vendor ranks it at 35. What does that suggest?',
        o: [
          'Never mention contract length',
          'Contract length is a good thing to <b>give</b> in return for something you value',
          'Demand a shorter contract',
          'Your ranking must be wrong'
        ],
        a: 1,
        why: 'Something that costs you little but matters a lot to them is ideal to trade, for example for a lower price or better support.'
      },
      {
        q: 'Which belongs in the <b>logistics</b> part of your preparation?',
        o: [
          'Your target price',
          'Their likely interests',
          'Who decides on their side, when and how you will meet',
          'The ranking of issues'
        ],
        a: 2,
        why: 'Logistics covers authority, timing and channel (call, video, in person) — and a short rehearsal with a colleague.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> Your team lead asks you to take on a big new project next month. You would like to do it, but you are already busy. Fill in a short prep sheet: goal, target, BATNA, their interests, three issues you could trade, an opening line and two questions.',
      hint: 'Think beyond “yes” or “no”: deadlines, help from others, dropping other work, training, recognition. What does your lead need most?',
      solution: [
        '# Model answer',
        'Goal: take the project without burning out.',
        'Target: start in 6 weeks, with one task moved to a colleague.',
        'BATNA: say no for now and keep my current work (OK, but I miss a chance).',
        'Their interests: a reliable owner, a launch before the quarter ends.',
        '',
        'Issues to trade:',
        '- start date (they care a lot, I care a little)',
        '- moving my weekly report to someone else (I care a lot)',
        '- a training course on the new tool (cheap for them, valuable for me)',
        '',
        'Opening: “I’d like to lead it. To do it well, can we move the weekly',
        '          report to Kai and start on the 15th?”',
        'Questions: “Which date really matters for the launch?”',
        '           “What would success look like for you in three months?”'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
